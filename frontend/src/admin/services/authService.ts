import { apiFetch } from '../../lib/apiClient';
import type { AuthUser } from '../types/auth';

/** Login universal: correo o `usuario@slug` + contraseña. */
export function loginWithCredentials(identifier: string, password: string): Promise<AuthUser> {
  return apiFetch<AuthUser>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
    skipAuthRefresh: true,
  });
}

/** Login secundario con Google Identity Services (id_token). */
export function loginWithGoogle(idToken: string): Promise<AuthUser> {
  return apiFetch<AuthUser>('/api/v1/auth/google', {
    method: 'POST',
    body: JSON.stringify({ id_token: idToken }),
    skipAuthRefresh: true,
  });
}

/** Devuelve el usuario de la sesión actual (basado en la cookie HttpOnly). */
export function fetchCurrentUser(): Promise<AuthUser> {
  return apiFetch<AuthUser>('/api/v1/auth/me', { method: 'GET' });
}

/** Cierra la sesión en el servidor (borra la cookie HttpOnly). */
export function logoutSession(): Promise<void> {
  return apiFetch<void>('/api/v1/auth/logout', {
    method: 'POST',
    skipAuthRefresh: true,
  });
}
