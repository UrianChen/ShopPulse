import hashlib
from dataclasses import dataclass
from uuid import UUID

from fastapi import Depends, Request
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import AppError
from app.db.models import User, UserSession, Workspace, now
from app.db.session import db_session

SESSION_COOKIE = "shoppulse_session"


@dataclass(frozen=True)
class WorkspaceContext:
    workspace_id: UUID
    user_id: UUID | None = None
    username: str | None = None
    role: str | None = None

    @property
    def is_admin(self) -> bool:
        return self.role == "admin"


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def require_origin(request: Request):
    if request.headers.get("origin") != settings().origin:
        raise AppError(403, "ORIGIN_REJECTED", "请求来源不受信任，请从应用页面访问。")


def session_user(request: Request, db: Session) -> User | None:
    token = request.cookies.get(SESSION_COOKIE)
    if not token or len(token) > 128:
        return None
    row = db.execute(
        select(User)
        .join(UserSession, UserSession.user_id == User.id)
        .where(UserSession.token_hash == token_hash(token), UserSession.expires_at > now())
    ).scalar_one_or_none()
    return row if row and row.active else None


def default_workspace_id(db: Session) -> UUID:
    workspace_id = db.scalar(select(Workspace.id).where(Workspace.slug == "default"))
    if workspace_id is None:
        # Concurrent first requests converge on the unique default shop.
        db.execute(
            insert(Workspace)
            .values(slug="default", name="我的店铺", timezone=settings().app_timezone)
            .on_conflict_do_nothing(index_elements=[Workspace.slug])
        )
        db.commit()
        workspace_id = db.scalar(select(Workspace.id).where(Workspace.slug == "default"))
    return workspace_id


def current_workspace(request: Request, db: Session = Depends(db_session)) -> WorkspaceContext:
    """The signed-in user's shop; every data route depends on it, so none is anonymous."""
    user = session_user(request, db)
    if user is None:
        raise AppError(401, "AUTH_REQUIRED", "请先登录。")
    return WorkspaceContext(default_workspace_id(db), user.id, user.username, user.role)


def mutation_workspace(
    _: None = Depends(require_origin),
    workspace: WorkspaceContext = Depends(current_workspace),
) -> WorkspaceContext:
    return workspace


def admin_workspace(workspace: WorkspaceContext = Depends(current_workspace)) -> WorkspaceContext:
    if not workspace.is_admin:
        raise AppError(403, "ADMIN_REQUIRED", "只有管理员可以执行此操作。")
    return workspace


def admin_mutation(
    _: None = Depends(require_origin),
    workspace: WorkspaceContext = Depends(admin_workspace),
) -> WorkspaceContext:
    return workspace


def envelope(request: Request, data):
    return {"data": data, "meta": {"request_id": request.state.request_id}}
