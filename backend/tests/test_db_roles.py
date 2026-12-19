"""The restricted database accounts, created for real in the isolated test schema."""

import secrets
import uuid

import psycopg
import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.exc import DBAPIError, ProgrammingError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db import roles
from app.db import session as session_module
from app.db.models import DatasetVersion
from app.reports.service import make_drill
from tests.test_metrics import prepare_dataset, query


def denied(engine, statement):
    """True when the statement fails for lack of privilege or in a read-only transaction."""
    with engine.connect() as connection:
        try:
            connection.execute(text(statement))
            connection.commit()
        except ProgrammingError as error:
            return error.orig.sqlstate == "42501"
        except DBAPIError as error:
            return error.orig.sqlstate == "25006"
    return False


@pytest.fixture
def accounts(database):
    """(app engine, read-only engine, read-only name and password) for two throwaway roles."""
    with database.connect() as connection:
        schema = connection.scalar(text("SELECT current_schema()"))
    suffix = secrets.token_hex(6)
    app = ("test_app_" + suffix, secrets.token_urlsafe(32))
    readonly = ("test_ro_" + suffix, secrets.token_urlsafe(32))
    owner = psycopg.connect(
        settings().database_url.render_as_string(hide_password=False).replace("+psycopg", "")
    )
    roles.provision(owner, app, readonly, schema)
    roles.provision(owner, app, readonly, schema)  # Repeating it changes nothing.
    engines = [
        create_engine(
            settings().database_url.set(username=name, password=password),
            connect_args={"options": f"-csearch_path={schema}"},
        )
        for name, password in (app, readonly)
    ]
    yield engines[0], engines[1], readonly
    for engine in engines:
        engine.dispose()
    with owner.cursor() as cursor:
        for name, _ in (app, readonly):
            cursor.execute(f'DROP OWNED BY "{name}"')
            cursor.execute(f'DROP ROLE "{name}"')
    owner.commit()
    owner.close()


def test_application_account_reads_and_writes_rows_but_cannot_change_the_schema(
    accounts, workspace
):
    app, _, _ = accounts
    with app.begin() as connection:
        assert (
            connection.scalar(text("SELECT rolsuper FROM pg_roles WHERE rolname = current_user"))
            is False
        )
        connection.execute(text("UPDATE workspaces SET name = 'renamed'"))
        assert connection.scalar(text("SELECT name FROM workspaces")) == "renamed"
        connection.execute(text("LOCK TABLE jobs IN SHARE ROW EXCLUSIVE MODE"))
        assert connection.scalar(text("SELECT version_num FROM alembic_version"))
    for statement in (
        "CREATE TABLE intruder (id int)",
        "DROP TABLE order_lines",
        "TRUNCATE order_lines",
        "ALTER TABLE users ADD COLUMN extra int",
        "UPDATE alembic_version SET version_num = 'x'",
        "CREATE ROLE intruder",
    ):
        assert denied(app, statement), statement


def test_readonly_account_only_selects_what_the_drill_down_needs(
    accounts, api_client, isolated_storage
):
    _, readonly, _ = accounts
    dataset_id = prepare_dataset(api_client)
    with readonly.connect() as connection:
        assert connection.scalar(text("SELECT count(*) FROM order_lines")) > 0
        assert connection.scalar(text("SHOW default_transaction_read_only")) == "on"
    for statement in (
        "SELECT * FROM users",
        "SELECT * FROM model_configs",
        "SELECT * FROM alembic_version",
        f"DELETE FROM order_lines WHERE dataset_id = '{dataset_id}'",
        "UPDATE order_lines SET quantity = 0",
        "INSERT INTO workspaces (id, slug, name) VALUES (gen_random_uuid(), 'x', 'x')",
        "CREATE TABLE intruder (id int)",
    ):
        assert denied(readonly, statement), statement
    # Turning the read-only default off still leaves the account without write privileges.
    with readonly.connect() as connection:
        connection.execute(text("SET default_transaction_read_only = off"))
        connection.commit()
        with pytest.raises(ProgrammingError):
            connection.execute(text("UPDATE order_lines SET quantity = 0"))


def test_drill_down_runs_as_the_readonly_account(
    accounts, api_client, db, isolated_storage, monkeypatch
):
    _, readonly, (name, _) = accounts
    dataset_id = prepare_dataset(api_client)
    dataset = db.get(DatasetVersion, uuid.UUID(dataset_id))
    monkeypatch.setattr(settings(), "database_readonly_user", name)
    monkeypatch.setattr(session_module, "_readonly_engine", lambda: readonly)
    with session_module.readonly_session() as session:
        assert session.scalar(text("SELECT current_user")) == name
    payload = make_drill(dataset_id, dataset.snapshot, {**query(), "dataset_id": dataset_id})("A")
    assert payload["sku"] == "A" and payload["current"]["metrics"]


def test_readonly_session_cannot_write_even_without_a_separate_account(database, workspace):
    assert not settings().database_readonly_user
    with session_module.readonly_session() as session:
        assert session.scalar(text("SELECT count(*) FROM workspaces")) == 1
        with pytest.raises(DBAPIError) as error:
            session.execute(text("UPDATE workspaces SET name = 'x'"))
        assert error.value.orig.sqlstate == "25006"
    with Session(database) as session:
        assert session.scalar(text("SELECT name FROM workspaces")) == "Test workspace"


def test_account_names_are_validated_and_the_owner_is_never_demoted(database):
    with database.connect() as connection:
        raw = connection.connection.driver_connection
        for name in ('bad"name', "Upper", "", settings().database_user):
            with pytest.raises(ValueError):
                roles.provision(raw, app=(name, "x" * 32), schema="public")
            raw.rollback()
