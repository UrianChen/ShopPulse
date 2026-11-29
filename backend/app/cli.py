import argparse
import getpass
import sys

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.auth import normalize_username
from app.core.config import settings
from app.core.errors import AppError
from app.core.passwords import hash_password, password_problem
from app.db import session as db_session
from app.db.models import User, UserSession, now
from app.providers.credentials import rotate


def read_password(parser):
    """Prompts twice on a terminal; otherwise reads one line from stdin. Never takes an argument."""
    if sys.stdin.isatty():
        password = getpass.getpass("Password: ")
        if getpass.getpass("Repeat password: ") != password:
            parser.exit(1, "Passwords do not match.\n")
    else:
        password = sys.stdin.readline().rstrip("\r\n")
    problem = password_problem(password)
    if problem:
        parser.exit(1, "Password must be 8-128 printable characters without outer spaces.\n")
    return password


def username(parser, value):
    try:
        return normalize_username(value)
    except AppError:
        parser.exit(1, "Username: 2-32 letters, digits, dots, underscores or hyphens.\n")


def create_user(parser, args):
    name = username(parser, args.username)
    password = read_password(parser)
    with Session(db_session.engine()) as db, db.begin():
        if db.scalar(select(User.id).where(User.username == name)):
            parser.exit(1, "Username already exists.\n")
        user = User(username=name, password_hash=hash_password(password), role=args.role)
        db.add(user)
        db.flush()
    print(f"Created {args.role} '{name}'.")


def set_password(parser, args):
    name = username(parser, args.username)
    password = read_password(parser)
    with Session(db_session.engine()) as db, db.begin():
        user = db.scalar(select(User).where(User.username == name))
        if not user:
            parser.exit(1, "No such user.\n")
        user.password_hash = hash_password(password)
        user.failed_logins = 0
        user.locked_until = None
        user.active = True
        user.updated_at = now()
        db.query(UserSession).filter(UserSession.user_id == user.id).delete()
    print(f"Password set for '{name}'; the account is active and its sessions are signed out.")


def main():
    parser = argparse.ArgumentParser(description="ShopPulse maintenance")
    commands = parser.add_subparsers(dest="command", required=True)
    rotation = commands.add_parser("rotate-credentials")
    rotation.add_argument("--dry-run", action="store_true")
    creation = commands.add_parser("create-user", help="create a user; the password is prompted")
    creation.add_argument("--username", required=True)
    creation.add_argument("--role", choices=["admin", "user"], default="user")
    reset = commands.add_parser("set-password", help="reset a password and re-enable the user")
    reset.add_argument("--username", required=True)
    args = parser.parse_args()
    settings().validate_secrets()
    if args.command == "create-user":
        return create_user(parser, args)
    if args.command == "set-password":
        return set_password(parser, args)
    try:
        with Session(db_session.engine()) as db, db.begin():
            count = rotate(db, dry_run=args.dry_run)
    except Exception:
        parser.exit(1, "Rotation failed; check key versions and files.\n")
    print(f"Credentials {'requiring rotation' if args.dry_run else 'rotated'}: {count}")


if __name__ == "__main__":
    main()
