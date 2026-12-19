from contextlib import contextmanager
from functools import lru_cache

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

from app.core.config import settings


@lru_cache
def engine():
    return create_engine(
        settings().database_url,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=5,
        connect_args={"connect_timeout": 5},
        hide_parameters=True,
    )


def db_session():
    with Session(engine(), expire_on_commit=False) as session:
        yield session


@lru_cache
def _readonly_engine():
    return create_engine(
        settings().readonly_database_url,
        pool_pre_ping=True,
        pool_size=1,
        max_overflow=2,
        connect_args={"connect_timeout": 5},
        hide_parameters=True,
    )


def readonly_engine():
    """The SELECT-only account when one is configured, otherwise the application account."""
    return _readonly_engine() if settings().database_readonly_user else engine()


@contextmanager
def readonly_session():
    """For queries made on behalf of a model tool: a transaction that cannot write."""
    with Session(readonly_engine()) as session:
        session.execute(text("SET TRANSACTION READ ONLY"))
        yield session
