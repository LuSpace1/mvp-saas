"""Modelo ORM para la tabla tenants."""

from __future__ import annotations

import enum
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base

# TYPE_CHECKING solo es 'True' para el editor de código o linters (Ruff/etc).
# Al ejecutar la app es 'False', lo que evita el error de "importación circular" (bucle infinito).
if TYPE_CHECKING:
    from models.category import Category
    from models.product import Product
    from models.tenant_config import TenantConfig
    from models.tenant_module import TenantModule
    from models.user import User


class TenantStatus(str, enum.Enum):
    """Estados posibles de un comercio en la plataforma."""

    TRIAL = "trial"
    ACTIVE = "active"
    SUSPENDED = "suspended"
    CANCELLED = "cancelled"


def _status_values(enum_cls: type[enum.Enum]) -> list[str]:
    """Devuelve los valores (no los nombres) del enum para guardarlos en minúscula."""
    return [member.value for member in enum_cls]


class Tenant(Base):
    """Representa un comercio registrado en la plataforma."""

    __tablename__ = "tenants"

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(100))
    status: Mapped[TenantStatus] = mapped_column(
        Enum(TenantStatus, name="tenant_status", values_callable=_status_values),
        default=TenantStatus.TRIAL,
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    config: Mapped["TenantConfig"] = relationship(
        back_populates="tenant", cascade="all, delete-orphan", uselist=False
    )
    modules: Mapped[list["TenantModule"]] = relationship(
        back_populates="tenant", cascade="all, delete-orphan"
    )
    users: Mapped[list["User"]] = relationship(
        back_populates="tenant", cascade="all, delete-orphan"
    )
    categories: Mapped[list["Category"]] = relationship(
        back_populates="tenant", cascade="all, delete-orphan"
    )
    products: Mapped[list["Product"]] = relationship(
        back_populates="tenant", cascade="all, delete-orphan"
    )
