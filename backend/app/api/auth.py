"""Sign-in, sessions and user administration.

Sessions are random tokens in an HttpOnly cookie; only their SHA-256 is stored. Every data route
requires a session through ``current_workspace``; writes also keep the Origin check.
"""

import re
import secrets
import uuid
from datetime import timedelta
from typing import Literal

from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, SecretStr
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.api import responses as out
from app.api.dependencies import (
    SESSION_COOKIE,
    WorkspaceContext,
    admin_mutation,
    admin_workspace,
    current_workspace,
    default_workspace_id,
    envelope,
    mutation_workspace,
    require_origin,
    token_hash,
)
from app.core.config import settings
from app.core.errors import AppError
from app.core.passwords import DUMMY_HASH, hash_password, password_problem, verify_password
from app.db.models import User, UserSession, now
from app.db.session import db_session
from app.ops.audit import audit

router = APIRouter(prefix="/api/v1", default_response_class=JSONResponse)

SESSION_DAYS = 14
MAX_FAILURES = 5
LOCK_MINUTES = 15
USERNAME = re.compile(r"[\w.\-]{2,32}")
Role = Literal["admin", "user"]


def normalize_username(value: str) -> str:
    name = value.strip().casefold()
    if not USERNAME.fullmatch(name):
        raise AppError(
            422,
            "INVALID_USERNAME",
            "用户名需为 2–32 个字符，只能包含字母、数字、点、下划线和横线。",
        )
    return name


def checked_password(value: SecretStr) -> str:
    password = value.get_secret_value()
    problem = password_problem(password)
    if problem:
        raise AppError(422, "INVALID_PASSWORD", problem)
    return password


def user_data(user: User):
    return {
        "id": str(user.id),
        "username": user.username,
        "role": user.role,
        "active": user.active,
        "created_at": user.created_at,
    }


def active_admins(db: Session) -> int:
    return db.scalar(
        select(func.count()).select_from(User).where(User.role == "admin", User.active)
    )


class LoginInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    username: str = Field(min_length=1, max_length=64)
    password: SecretStr = Field(min_length=1, max_length=128)


class PasswordInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    current_password: SecretStr = Field(min_length=1, max_length=128)
    new_password: SecretStr = Field(min_length=1, max_length=128)


class UserInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    username: str = Field(min_length=1, max_length=64)
    password: SecretStr = Field(min_length=1, max_length=128)
    role: Role = "user"


class UserPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")
    role: Role | None = None
    active: bool | None = None
    password: SecretStr | None = Field(default=None, min_length=1, max_length=128)


@router.post("/auth/login", response_model=out.Envelope[out.CurrentUser])
def login(
    payload: LoginInput,
    request: Request,
    response: Response,
    _: None = Depends(require_origin),
    db: Session = Depends(db_session),
):
    name = payload.username.strip().casefold()
    user = db.scalar(select(User).where(User.username == name).with_for_update())
    if user and user.locked_until and user.locked_until > now():
        raise AppError(429, "LOGIN_LOCKED", "登录失败次数过多，请 15 分钟后再试。")
    valid = verify_password(
        payload.password.get_secret_value(), user.password_hash if user else DUMMY_HASH
    )
    if not (valid and user and user.active):
        if user:
            user.failed_logins += 1
            if user.failed_logins >= MAX_FAILURES:
                user.failed_logins = 0
                user.locked_until = now() + timedelta(minutes=LOCK_MINUTES)
            db.commit()
        raise AppError(401, "LOGIN_FAILED", "用户名或密码错误。")
    user.failed_logins = 0
    user.locked_until = None
    db.execute(delete(UserSession).where(UserSession.expires_at <= now()))
    token = secrets.token_urlsafe(32)
    db.add(
        UserSession(
            user_id=user.id,
            token_hash=token_hash(token),
            expires_at=now() + timedelta(days=SESSION_DAYS),
        )
    )
    audit(
        db,
        WorkspaceContext(default_workspace_id(db), user.id, user.username, user.role),
        "user.signed_in",
        user.id,
    )
    db.commit()
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=SESSION_DAYS * 86400,
        httponly=True,
        samesite="lax",
        secure=settings().origin.startswith("https://"),
        path="/",
    )
    return envelope(request, {"id": str(user.id), "username": user.username, "role": user.role})


@router.post("/auth/logout", status_code=204)
def logout(
    request: Request,
    _: None = Depends(require_origin),
    db: Session = Depends(db_session),
):
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        db.execute(delete(UserSession).where(UserSession.token_hash == token_hash(token)))
        db.commit()
    response = Response(status_code=204)
    response.delete_cookie(SESSION_COOKIE, path="/")
    return response


@router.get("/auth/me", response_model=out.Envelope[out.CurrentUser])
def me(request: Request, actor: WorkspaceContext = Depends(current_workspace)):
    return envelope(
        request, {"id": str(actor.user_id), "username": actor.username, "role": actor.role}
    )


@router.post("/auth/password", status_code=204)
def change_password(
    payload: PasswordInput,
    request: Request,
    actor: WorkspaceContext = Depends(mutation_workspace),
    db: Session = Depends(db_session),
):
    user = db.get(User, actor.user_id, with_for_update=True)
    if not verify_password(payload.current_password.get_secret_value(), user.password_hash):
        raise AppError(422, "PASSWORD_MISMATCH", "当前密码不正确。")
    user.password_hash = hash_password(checked_password(payload.new_password))
    user.updated_at = now()
    # Other browsers signed in with the old password are signed out.
    current = token_hash(request.cookies.get(SESSION_COOKIE, ""))
    db.execute(
        delete(UserSession).where(UserSession.user_id == user.id, UserSession.token_hash != current)
    )
    audit(db, actor, "user.password_changed", user.id)
    db.commit()
    return Response(status_code=204)


@router.get("/users", response_model=out.Envelope[list[out.UserAccount]])
def users(
    request: Request,
    _: WorkspaceContext = Depends(admin_workspace),
    db: Session = Depends(db_session),
):
    rows = db.scalars(select(User).order_by(User.created_at)).all()
    return envelope(request, [user_data(row) for row in rows])


@router.post("/users", status_code=201, response_model=out.Envelope[out.UserAccount])
def create_user(
    payload: UserInput,
    request: Request,
    actor: WorkspaceContext = Depends(admin_mutation),
    db: Session = Depends(db_session),
):
    name = normalize_username(payload.username)
    if db.scalar(select(User.id).where(User.username == name)):
        raise AppError(409, "USERNAME_TAKEN", "用户名已存在。")
    user = User(
        id=uuid.uuid4(),
        username=name,
        password_hash=hash_password(checked_password(payload.password)),
        role=payload.role,
    )
    db.add(user)
    audit(db, actor, "user.created", user.id, {"role": user.role})
    db.commit()
    return envelope(request, user_data(user))


@router.patch("/users/{user_id}", response_model=out.Envelope[out.UserAccount])
def update_user(
    user_id: uuid.UUID,
    payload: UserPatch,
    request: Request,
    actor: WorkspaceContext = Depends(admin_mutation),
    db: Session = Depends(db_session),
):
    # Serializes role changes so two admins cannot demote each other at once.
    db.execute(select(User.id).where(User.role == "admin").with_for_update())
    user = db.get(User, user_id, with_for_update=True)
    if not user:
        raise AppError(404, "NOT_FOUND", "用户不存在。")
    if user.id == actor.user_id and (
        payload.active is False or (payload.role and payload.role != user.role)
    ):
        raise AppError(409, "SELF_CHANGE", "不能停用自己或修改自己的角色。")
    if payload.role is not None:
        user.role = payload.role
    if payload.active is not None:
        user.active = payload.active
    if payload.password is not None:
        user.password_hash = hash_password(checked_password(payload.password))
        user.failed_logins = 0
        user.locked_until = None
    db.flush()
    if active_admins(db) == 0:
        raise AppError(409, "LAST_ADMIN", "至少需要保留一个启用的管理员。")
    if payload.active is False or payload.password is not None:
        db.execute(delete(UserSession).where(UserSession.user_id == user.id))
    user.updated_at = now()
    audit(
        db,
        actor,
        "user.updated",
        user.id,
        {
            "role": user.role,
            "active": user.active,
            "password_reset": payload.password is not None,
        },
    )
    db.commit()
    return envelope(request, user_data(user))
