"""Least-privilege database accounts, created by the owner account after each migration.

    python -m app.db.roles

Runs as DATABASE_USER (the owner, which also migrates and backs up). It creates or updates
DATABASE_APP_USER for the API and Worker and DATABASE_READONLY_USER for tool queries, and can
be repeated: existing volumes get the accounts on the next start, with no manual SQL.
"""

import re

from psycopg import sql
from sqlalchemy import create_engine

from app.core.config import settings

# Everything a SKU drill-down reads.
READONLY_TABLES = ("dataset_versions", "order_lines")
MIGRATION_TABLE = "alembic_version"
NAME = re.compile(r"[a-z_][a-z0-9_]{0,62}")


def _login(cursor, name, password):
    """A plain login role. Only the SCRAM verifier is sent, so no password reaches server logs."""
    if not NAME.fullmatch(name):
        raise ValueError("Database account names: lowercase letters, digits and underscores")
    cursor.execute("SELECT current_user")
    if cursor.fetchone()[0] == name:
        raise ValueError("The owner account cannot be turned into a restricted account")
    role = sql.Identifier(name)
    cursor.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", (name,))
    if not cursor.fetchone():
        cursor.execute(sql.SQL("CREATE ROLE {} NOLOGIN").format(role))
    verifier = cursor.connection.pgconn.encrypt_password(
        password.encode(), name.encode(), b"scram-sha-256"
    ).decode()
    cursor.execute(
        sql.SQL(
            "ALTER ROLE {} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS "
            "PASSWORD {}"
        ).format(role, sql.Literal(verifier))
    )
    cursor.execute("SELECT current_database()")
    database = sql.Identifier(cursor.fetchone()[0])
    cursor.execute(sql.SQL("GRANT CONNECT ON DATABASE {} TO {}").format(database, role))
    return role


def provision(connection, app=None, readonly=None, schema="public"):
    """`app` and `readonly` are (name, password) pairs; `connection` is a psycopg connection."""
    target = sql.Identifier(schema)
    with connection.cursor() as cursor:
        cursor.execute(sql.SQL("REVOKE CREATE ON SCHEMA {} FROM PUBLIC").format(target))
        for pair in (app, readonly):
            if not pair:
                continue
            role = _login(cursor, *pair)
            # Start from nothing, so a table dropped from the lists below loses its grant.
            for kind in ("TABLES", "SEQUENCES"):
                cursor.execute(
                    sql.SQL("REVOKE ALL ON ALL {} IN SCHEMA {} FROM {}").format(
                        sql.SQL(kind), target, role
                    )
                )
            cursor.execute(sql.SQL("REVOKE ALL ON SCHEMA {} FROM {}").format(target, role))
            cursor.execute(sql.SQL("GRANT USAGE ON SCHEMA {} TO {}").format(target, role))
        if app:
            role = sql.Identifier(app[0])
            cursor.execute(
                sql.SQL(
                    "GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA {} TO {}"
                ).format(target, role)
            )
            cursor.execute(
                sql.SQL("GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA {} TO {}").format(
                    target, role
                )
            )
            cursor.execute(
                sql.SQL("REVOKE INSERT, UPDATE, DELETE ON {}.{} FROM {}").format(
                    target, sql.Identifier(MIGRATION_TABLE), role
                )
            )
        if readonly:
            role = sql.Identifier(readonly[0])
            for table in READONLY_TABLES:
                cursor.execute(
                    sql.SQL("GRANT SELECT ON {}.{} TO {}").format(
                        target, sql.Identifier(table), role
                    )
                )
            cursor.execute(
                sql.SQL("ALTER ROLE {} SET default_transaction_read_only = on").format(role)
            )
    connection.commit()


def main():
    cfg = settings()
    app = readonly = None
    if cfg.database_app_user:
        app = (cfg.database_app_user, cfg.secret(cfg.database_app_password_file))
    if cfg.database_readonly_user:
        readonly = (cfg.database_readonly_user, cfg.secret(cfg.database_readonly_password_file))
    if not (app or readonly):
        print("No restricted database accounts are configured; nothing to do.")
        return
    owner = create_engine(cfg.database_url, connect_args={"connect_timeout": 5})
    try:
        with owner.connect() as connection:
            provision(connection.connection.driver_connection, app, readonly)
    except Exception:  # noqa: BLE001 -- never echo statements that carry credentials
        raise SystemExit(
            "Database accounts could not be set up; check the owner account."
        ) from None
    finally:
        owner.dispose()
    print("Database accounts are up to date: " + ", ".join(p[0] for p in (app, readonly) if p))


if __name__ == "__main__":
    main()
