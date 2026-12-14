"""Modelos ORM de la base de datos.

Importar este paquete registra todas las tablas en ``Base.metadata`` para que
Alembic pueda autogenerar migraciones.
"""

from .category import Category
from .product import Product
from .tenant import Tenant, TenantStatus
from .tenant_config import TenantConfig
from .tenant_module import TenantModule
from .user import InvitationToken, RefreshToken, User, UserRole

__all__ = [
    "Category",
    "InvitationToken",
    "Product",
    "RefreshToken",
    "Tenant",
    "TenantConfig",
    "TenantModule",
    "TenantStatus",
    "User",
    "UserRole",
]
