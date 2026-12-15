"""
MediFlow Standard Exceptions and HTTP Error Handlers
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module defines unified operational exceptions for tenant isolation violations,
authentication failures, authorization breaches, and domain-specific errors.
"""

from fastapi import HTTPException, status


class MediFlowException(HTTPException):
    def __init__(self, status_code: int, detail: str):
        super().__init__(status_code=status_code, detail=detail)


class TenantAccessDeniedException(MediFlowException):
    def __init__(self, detail: str = "Access denied: Unauthorized cross-tenant data access attempt."):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail=detail)


class EntityNotFoundException(MediFlowException):
    def __init__(self, entity_name: str, entity_id: str):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{entity_name} with identifier '{entity_id}' was not found in the current tenant scope."
        )


class DuplicateEntityException(MediFlowException):
    def __init__(self, detail: str):
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail=detail)


class InvalidCredentialsException(MediFlowException):
    def __init__(self, detail: str = "Invalid email or password."):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail)


class InactiveUserException(MediFlowException):
    def __init__(self, detail: str = "User account has been deactivated."):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail=detail)
