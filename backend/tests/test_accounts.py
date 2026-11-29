import io
import sys

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app import cli
from app.core.config import settings
from app.core.passwords import hash_password, verify_password
from app.db.models import User, UserSession
from app.main import app
from tests.conftest import TEST_PASSWORD, sign_in
from tests.test_models import INPUT, KEY, create


@pytest.fixture
def member(database):
    """A second browser, signed in as an ordinary user."""
    with TestClient(app) as browser:
        browser.headers["Origin"] = settings().origin
        sign_in(browser, database, "member", "user")
        yield browser


def login(client, username, password):
    return client.post("/api/v1/auth/login", json={"username": username, "password": password})


def test_every_data_route_needs_a_session(anonymous_client):
    for path in ("/workspace", "/datasets", "/reports", "/model-configs", "/schedules", "/jobs"):
        response = anonymous_client.get("/api/v1" + path)
        assert response.status_code == 401, path
        assert response.json()["error"]["code"] == "AUTH_REQUIRED"
    assert anonymous_client.get("/api/v1/health/ready").status_code == 200


def test_login_cookie_me_and_logout(client):
    cookie = client.cookies.get("shoppulse_session")
    assert cookie and len(cookie) >= 40
    me = client.get("/api/v1/auth/me").json()["data"]
    assert me["username"] == "admin" and me["role"] == "admin"
    assert client.post("/api/v1/auth/logout").status_code == 204
    assert client.get("/api/v1/auth/me").status_code == 401


def test_session_token_is_stored_hashed(client, db):
    token = client.cookies.get("shoppulse_session")
    stored = db.scalars(select(UserSession.token_hash)).all()
    assert stored and token not in stored and all(len(value) == 64 for value in stored)


def test_login_needs_origin_and_locks_after_failures(anonymous_client, database, db):
    sign_in(anonymous_client, database, "locked", "user")
    anonymous_client.headers["Origin"] = "https://untrusted.example"
    assert login(anonymous_client, "locked", TEST_PASSWORD).status_code == 403
    anonymous_client.headers["Origin"] = settings().origin
    for _ in range(5):
        response = login(anonymous_client, "locked", "wrong-password")
        assert response.status_code == 401
        assert response.json()["error"]["code"] == "LOGIN_FAILED"
    response = login(anonymous_client, "locked", TEST_PASSWORD)
    assert response.status_code == 429 and response.json()["error"]["code"] == "LOGIN_LOCKED"
    # Unknown names fail the same way as wrong passwords.
    assert login(anonymous_client, "nobody", TEST_PASSWORD).json()["error"]["code"] == (
        "LOGIN_FAILED"
    )


def test_ordinary_users_cannot_reach_admin_routes(member):
    for method, path in (
        ("get", "/operations/status"),
        ("get", "/operations/audit"),
        ("put", "/operations/settings"),
        ("get", "/users"),
        ("post", "/users"),
    ):
        response = member.request(method.upper(), "/api/v1" + path, json={})
        assert response.status_code == 403, path
        assert response.json()["error"]["code"] == "ADMIN_REQUIRED"


def test_models_are_shared_but_only_admins_change_them(client, member):
    shared = create(client, is_default=True)
    path = f"/api/v1/model-configs/{shared['id']}"
    listed = member.get("/api/v1/model-configs")
    assert [m["id"] for m in listed.json()["data"]] == [shared["id"]]
    assert KEY not in listed.text and member.get(path).status_code == 200
    for response in (
        member.post("/api/v1/model-configs", json=INPUT),
        member.patch(path, json={"revision": 1, "consent": True, "name": "renamed"}),
        member.delete(path),
        member.post(path + "/test"),
        member.post(path + "/consent"),
    ):
        assert response.status_code == 403
        assert response.json()["error"]["code"] == "ADMIN_REQUIRED"
    # Ordinary users still use the shared configuration, for example in a schedule.
    schedule = {"name": "weekly", "title": "Weekly", "model_config_id": shared["id"]}
    created = member.post("/api/v1/schedules", json=schedule)
    assert created.status_code == 201, created.text


def test_admin_manages_users_but_keeps_an_admin(client, db):
    created = client.post(
        "/api/v1/users", json={"username": " Alice ", "password": "alice-password", "role": "user"}
    )
    assert created.status_code == 201, created.text
    alice = created.json()["data"]
    assert alice["username"] == "alice" and alice["active"]
    assert "password" not in created.text
    duplicate = client.post(
        "/api/v1/users", json={"username": "ALICE", "password": "alice-password"}
    )
    assert duplicate.status_code == 409
    for bad in (
        {"username": "a b", "password": "alice-password"},
        {"username": "bob", "password": "short"},
    ):
        assert client.post("/api/v1/users", json=bad).status_code == 422
    me = client.get("/api/v1/auth/me").json()["data"]
    assert (
        client.patch(f"/api/v1/users/{me['id']}", json={"active": False}).json()["error"]["code"]
        == "SELF_CHANGE"
    )
    assert client.patch(f"/api/v1/users/{me['id']}", json={"role": "user"}).status_code == 409
    with TestClient(app) as browser:
        browser.headers["Origin"] = settings().origin
        assert login(browser, "alice", "alice-password").status_code == 200
        reset = client.patch(
            f"/api/v1/users/{alice['id']}", json={"password": "new-alice-password"}
        )
        assert reset.status_code == 200
        # A reset signs the user out everywhere.
        assert browser.get("/api/v1/auth/me").status_code == 401
        client.patch(f"/api/v1/users/{alice['id']}", json={"active": False})
        assert login(browser, "alice", "new-alice-password").status_code == 401
    entries = client.get("/api/v1/operations/audit").json()["data"]
    assert {"user.created", "user.updated"} <= {e["action"] for e in entries}
    assert all(e["actor"] == "admin" for e in entries if e["action"].startswith("user.c"))


def test_password_change_keeps_this_session_only(client, database, db):
    with TestClient(app) as other:
        other.headers["Origin"] = settings().origin
        assert login(other, "admin", TEST_PASSWORD).status_code == 200
        wrong = client.post(
            "/api/v1/auth/password",
            json={"current_password": "wrong-password", "new_password": "another-password"},
        )
        assert wrong.status_code == 422 and wrong.json()["error"]["code"] == "PASSWORD_MISMATCH"
        changed = client.post(
            "/api/v1/auth/password",
            json={"current_password": TEST_PASSWORD, "new_password": "another-password"},
        )
        assert changed.status_code == 204
        assert client.get("/api/v1/auth/me").status_code == 200
        assert other.get("/api/v1/auth/me").status_code == 401
    user = db.scalar(select(User).where(User.username == "admin"))
    db.refresh(user)
    assert verify_password("another-password", user.password_hash)


def test_cli_creates_users_and_resets_passwords(db, monkeypatch, capsys):
    monkeypatch.setattr(sys, "stdin", io.StringIO("owner-password\n"))
    monkeypatch.setattr(
        sys, "argv", ["cli", "create-user", "--username", "Owner", "--role", "admin"]
    )
    cli.main()
    assert "Created admin 'owner'." in capsys.readouterr().out
    owner = db.scalar(select(User).where(User.username == "owner"))
    assert owner.role == "admin" and verify_password("owner-password", owner.password_hash)
    monkeypatch.setattr(sys, "stdin", io.StringIO("short\n"))
    monkeypatch.setattr(sys, "argv", ["cli", "set-password", "--username", "owner"])
    with pytest.raises(SystemExit):
        cli.main()
    monkeypatch.setattr(sys, "stdin", io.StringIO("another-owner-password\n"))
    cli.main()
    db.refresh(owner)
    assert verify_password("another-owner-password", owner.password_hash)


def test_password_hashes_are_salted():
    first, second = hash_password(TEST_PASSWORD), hash_password(TEST_PASSWORD)
    assert first != second and first.startswith("scrypt$")
    assert verify_password(TEST_PASSWORD, first) and not verify_password("other", first)
    assert not verify_password(TEST_PASSWORD, "garbage")
    assert INPUT["api_key"] not in first
