"""
MediFlow FastAPI Dependency Injection and Security Guards
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module implements:
- Authentication token extraction from both Authorization Bearer headers and HttpOnly cookies
- Active user resolution and token expiration handling
- Strict Role-Based Access Control (RBAC)
- Multi-Tenant Isolation boundary enforcement (preventing cross-tenant data leakage)
"""

from typing import List, Optional
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_token
from app.models.user import User, UserRole
from app.core.exceptions import (
    InvalidCredentialsException,
    InactiveUserException,
    TenantAccessDeniedException
)

# Optional oauth2 scheme so cookies can also be used seamlessly
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login",
    auto_error=False
)


async def get_token_from_request(
    request: Request,
    header_token: Optional[str] = Depends(oauth2_scheme)
) -> Optional[str]:
    """Extract JWT token from Bearer Header or HttpOnly Cookie."""
    if header_token:
        return header_token
    # Check for session / auth cookie
    cookie_token = request.cookies.get("access_token")
    if cookie_token:
        if cookie_token.startswith("Bearer "):
            return cookie_token[7:]
        return cookie_token
    return None


async def get_current_user(
    db: AsyncSession = Depends(get_db),
    token: Optional[str] = Depends(get_token_from_request)
) -> User:
    """Validate JWT token and resolve active database user."""
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials not provided.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_token(token)
    if not payload:
        raise InvalidCredentialsException("Could not validate credentials or token expired.")

    user_id = payload.get("sub")
    if not user_id:
        raise InvalidCredentialsException("Token payload missing subject identifier.")

    result = await db.execute(select(User).where(User.id == user_id, User.is_active == True))
    user = result.scalars().first()

    if not user:
        raise InvalidCredentialsException("User account associated with token not found.")

    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """Ensure that the authenticated user account is active."""
    if not current_user.is_active:
        raise InactiveUserException()
    return current_user


class RoleChecker:
    """Role-Based Access Control (RBAC) guard callable class."""
    def __init__(self, allowed_roles: List[UserRole]):
        self.allowed_roles = allowed_roles

    def __call__(self, user: User = Depends(get_current_active_user)) -> User:
        if user.role == UserRole.SUPER_ADMIN:
            # Super Admin has global override permission
            return user
        if user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation not permitted for role '{user.role.value}'. Required: {[r.value for r in self.allowed_roles]}."
            )
        return user


def require_roles(*roles: UserRole):
    """Factory helper to enforce specific user roles on endpoints."""
    return Depends(RoleChecker(list(roles)))


def get_tenant_hospital_id(
    current_user: User = Depends(get_current_active_user),
    request: Request = None
) -> str:
    """
    Enforces strict tenant isolation.
    - Standard hospital users are strictly pinned to their hospital_id.
    - Super admins can pass an 'X-Hospital-ID' header or parameter to switch tenant context.
    """
    if current_user.role == UserRole.SUPER_ADMIN:
        # Check header if super admin is operating within a specific hospital
        override_id = request.headers.get("X-Hospital-ID") if request else None
        if override_id:
            return override_id
        if current_user.hospital_id:
            return current_user.hospital_id
        # Fallback to default hospital if none specified
        return "APEX-001"

    if not current_user.hospital_id:
        raise TenantAccessDeniedException("Authenticated user has no associated hospital tenant.")

    return current_user.hospital_id
