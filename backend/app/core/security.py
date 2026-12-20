from datetime import datetime, timedelta, timezone
import secrets

import jwt
from pwdlib import PasswordHash

from app.core.config import get_settings

password_hash = PasswordHash.recommended()
ALGORITHM = "HS256"
SESSION_COOKIE = "admin_session"
CSRF_COOKIE = "csrf_token"


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return password_hash.verify(plain_password, hashed_password)
    except Exception:
        return False


def hash_password(plain_password: str) -> str:
    return password_hash.hash(plain_password)


def create_access_token(subject: str) -> str:
    settings = get_settings()
    expires = datetime.now(timezone.utc) + timedelta(hours=8)
    return jwt.encode({"sub": subject, "role": "admin", "exp": expires}, settings.signing_key(), algorithm=ALGORITHM)


def decode_access_token(token: str) -> dict | None:
    settings = get_settings()
    try:
        return jwt.decode(token, settings.signing_key(), algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        return None


def create_csrf_token() -> str:
    return secrets.token_urlsafe(32)