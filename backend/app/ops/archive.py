"""Streaming storage archive; only regular files, no links, no path traversal."""

import json
import secrets
import sys
import tarfile
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from sqlalchemy import delete, func, select, text
from sqlalchemy.orm import Session

from app.api.dependencies import SESSION_COOKIE
from app.core.config import settings
from app.core.passwords import hash_password
from app.db import session as db_module
from app.db.models import AuditEvent, DatasetVersion, ModelConfig, Report, User, Workspace
from app.ingestion.storage import storage_root
from app.providers.credentials import decrypt
from app.reports.tools import digest


def http_request(method, path, headers, body=None):
    """(status, Set-Cookie header) from the API in this container."""
    request = Request(
        "http://127.0.0.1:8000/api/v1" + path, data=body, headers=headers, method=method
    )
    try:
        with urlopen(request, timeout=15) as response:  # noqa: S310 -- fixed loopback address
            return response.status, response.headers.get("Set-Cookie", "")
    except HTTPError as error:
        return error.code, ""


def verify_data(send):
    """Sign in to the restored API as a throwaway administrator and read the main lists.

    Data routes need a session, so one account is created for the check and removed afterwards
    together with its sessions and audit entries; the restored data ends up as it was.
    """
    name = "restore-check-" + secrets.token_hex(6)
    password = secrets.token_urlsafe(24)
    with Session(db_module.engine()) as db, db.begin():
        user = User(username=name, password_hash=hash_password(password), role="admin")
        db.add(user)
        db.flush()
        user_id = user.id
    try:
        status, cookie = send(
            "POST",
            "/auth/login",
            {"Content-Type": "application/json", "Origin": settings().origin},
            json.dumps({"username": name, "password": password}).encode(),
        )
        token = SimpleCookie(cookie).get(SESSION_COOKIE)
        if status != 200 or token is None:
            raise SystemExit("FAIL: could not sign in to the restored API")
        # The cookie may be marked Secure; this loopback request passes it explicitly.
        headers = {"Cookie": f"{SESSION_COOKIE}={token.value}"}
        for path in ("/workspace", "/datasets", "/reports"):
            status, _ = send("GET", path, headers)
            if status != 200:
                raise SystemExit(f"FAIL: {path} is not readable in the restored instance")
    finally:
        with Session(db_module.engine()) as db, db.begin():
            db.execute(delete(AuditEvent).where(AuditEvent.target_id == str(user_id)))
            db.execute(delete(User).where(User.id == user_id))  # Sessions go with the user.


def main():
    action = sys.argv[1]
    root = storage_root()
    if action == "pack":
        with tarfile.open(fileobj=sys.stdout.buffer, mode="w|") as archive:
            for path in sorted(root.rglob("*")):
                if path.is_file() and not path.is_symlink():
                    archive.add(path, arcname=path.relative_to(root).as_posix(), recursive=False)
    elif action == "unpack":
        if any(root.iterdir()):
            raise ValueError("Restore requires empty storage")
        total, count = 0, 0
        with tarfile.open(fileobj=sys.stdin.buffer, mode="r|*") as archive:
            for entry in archive:
                path = (root / entry.name).resolve()
                if not entry.isfile() or not path.is_relative_to(root) or path == root:
                    raise ValueError("Unsafe archive member")
                count += 1
                total += entry.size
                if count > 250000 or total > 20 * 1024**3:
                    raise ValueError("Archive limit")
                path.parent.mkdir(parents=True, exist_ok=True)
                with path.open("xb") as output, archive.extractfile(entry) as source:
                    while chunk := source.read(1024 * 1024):
                        output.write(chunk)
    elif action == "inspect":
        with Session(db_module.engine()) as db:
            models = list(db.scalars(select(ModelConfig)))
            for config in models:
                decrypt(config)  # Fail closed if the separately supplied credential key is wrong.
            reports = list(db.scalars(select(Report).order_by(Report.id)))
            result = {
                "schema_revision": db.scalar(text("SELECT version_num FROM alembic_version")),
                "workspaces": db.scalar(select(func.count()).select_from(Workspace)),
                "datasets": db.scalar(select(func.count()).select_from(DatasetVersion)),
                "reports": len(reports),
                "models": len(models),
                "credentials_readable": True,
                "report_digest": digest([r.content for r in reports]),
            }
            print(json.dumps(result))
    elif action == "verify-data":
        verify_data(http_request)
        print("PASS: restored workspace, datasets and reports are readable after signing in")
    elif action == "scan-secrets":
        # Keys never leave the backend. The caller sends logs/build artifacts through stdin.
        with Session(db_module.engine()) as db:
            needles = [decrypt(row).encode() for row in db.scalars(select(ModelConfig))]
        cfg = settings()
        names = [cfg.credential_master_key_file, cfg.database_password_file]
        if cfg.database_readonly_user:
            names.append(cfg.database_readonly_password_file)
        needles += [cfg.secret(name).encode() for name in names]
        needles = [value for value in needles if len(value) >= 12]

        def check(data):
            if any(value in data for value in needles):
                raise SystemExit("FAIL: credential value found; inspect privately")

        check(sys.stdin.buffer.read())
        count = 0
        for directory in (root, Path(__file__).resolve().parents[1]):
            for path in directory.rglob("*"):
                if path.is_file() and not path.is_symlink() and "__pycache__" not in path.parts:
                    check(path.read_bytes())
                    count += 1
        print(
            f"PASS: backend/storage files ({count}) and supplied logs/build "
            "contain no configured secret values"
        )


if __name__ == "__main__":
    main()
