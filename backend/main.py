"""Punto de entrada del backend.

Levanta la aplicación FastAPI, configura CORS y monta los routers
de la plataforma SaaS multi-tenant.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from core.config import settings
from routers.auth import router as auth_router

load_dotenv()

app = FastAPI(
    title="SaaS Gastronómico Multi-Tenant - Módulo Menú",
    description="Backend MVP para la gestión de menús e internacionalización",
    version="0.1.0",
)

# CORS: con cookies HttpOnly el origen debe ser explícito (nunca "*").
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

app.include_router(auth_router)


# Endpoint de Health Check
@app.get("/health", tags=["Mantenimiento"])
def health_check():
    """
    Endpoint simple para verificar que el servidor está arriba y respondiendo.
    """
    return {
        "status": "healthy",
        "version": "0.1.0",
        "database": "Configured (Pending connection check)",
    }
