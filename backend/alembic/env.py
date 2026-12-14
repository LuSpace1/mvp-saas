"""Configuración de Alembic para migraciones asíncronas con SQLAlchemy + asyncpg."""

# pylint: disable=no-member, import-error
import asyncio
from logging.config import fileConfig

from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

import models  # noqa: F401  # pylint: disable=unused-import
from alembic import context
from database import DATABASE_URL, Base

config = context.config

# La URL se toma de DATABASE_URL (.env) y nunca del alembic.ini.
config.set_main_option("sqlalchemy.url", DATABASE_URL)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def do_run_migrations(connection: Connection) -> None:
    """Configura el contexto de Alembic y ejecuta las migraciones."""
    context.configure(connection=connection, target_metadata=target_metadata)
    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Crea un engine asíncrono, conecta a PostgreSQL y ejecuta migraciones."""
    connectable = async_engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)
    await connectable.dispose()


def run_migrations_online() -> None:
    """Punto de entrada: ejecuta las migraciones en modo asíncrono."""
    asyncio.run(run_async_migrations())


run_migrations_online()
