"""
JWT auth for admin routes.

Default credentials (dev only):
  username: admin
  password: admin123

Set environment variables to override:
  ADMIN_USERNAME, ADMIN_PASSWORD_HASH (bcrypt), JWT_SECRET
"""
import os
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext

# ── config ────────────────────────────────────────────────────────────────────
SECRET_KEY = os.environ.get("JWT_SECRET", "take-ownership-dev-secret-change-in-prod")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 8  # 8 hours

ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME", "admin")

_pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
# Default hash for "admin123" — override with ADMIN_PASSWORD_HASH in production
_DEFAULT_HASH = _pwd.hash("admin123")
ADMIN_PASSWORD_HASH = os.environ.get("ADMIN_PASSWORD_HASH", _DEFAULT_HASH)

# ── helpers ───────────────────────────────────────────────────────────────────
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")


def _create_token(username: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": username, "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)


def get_current_admin(token: str = Depends(oauth2_scheme)) -> str:
    """FastAPI dependency — raises 401 if token is missing or invalid."""
    exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub", "")
        if not username:
            raise exc
    except JWTError:
        raise exc
    return username


# ── router ────────────────────────────────────────────────────────────────────
from fastapi import APIRouter

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/token")
def login(form: OAuth2PasswordRequestForm = Depends()):
    if form.username != ADMIN_USERNAME or not _pwd.verify(form.password, ADMIN_PASSWORD_HASH):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    return {"access_token": _create_token(form.username), "token_type": "bearer"}


@router.get("/me")
def me(username: str = Depends(get_current_admin)):
    return {"username": username}
