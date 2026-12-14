// Cliente HTTP centralizado para el panel administrativo.
// Las sesiones viajan exclusivamente por cookies HttpOnly: nunca se guardan
// tokens en localStorage ni sessionStorage.

const DEFAULT_BASE_URL = 'http://127.0.0.1:8000';
const REFRESH_PATH = '/api/v1/auth/refresh';
const LOGIN_PATH = '/api/v1/auth/login';
const GOOGLE_LOGIN_PATH = '/api/v1/auth/google';

// Rutas de autenticación que nunca deben disparar el interceptor de refresh.
const NO_REFRESH_PATHS = new Set<string>([LOGIN_PATH, GOOGLE_LOGIN_PATH, REFRESH_PATH]);

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() || DEFAULT_BASE_URL;

/** Error HTTP con el status de la respuesta y un mensaje legible. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface ApiFetchOptions extends RequestInit {
  /** Evita el interceptor de renovación silenciosa (login, refresh, logout). */
  skipAuthRefresh?: boolean;
}

function resolveUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = API_BASE_URL.replace(/\/+$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

function normalizePath(path: string): string {
  return path.split('?')[0];
}

function buildHeaders(base: HeadersInit | undefined, body: BodyInit | null | undefined): Headers {
  const headers = new Headers(base);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  // Solo enviamos JSON cuando el body es string (FormData viaja con su propio Content-Type).
  if (typeof body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return headers;
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text().catch(() => '');
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function extractMessage(payload: unknown, status: number): string {
  if (typeof payload === 'string' && payload.trim()) return payload.trim();

  if (payload && typeof payload === 'object') {
    const detail = (payload as { detail?: unknown }).detail;

    if (typeof detail === 'string' && detail.trim()) return detail.trim();

    // Errores de validación de FastAPI: detail es una lista de { msg }.
    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) =>
          item && typeof item === 'object' ? (item as { msg?: unknown }).msg : null,
        )
        .filter((msg): msg is string => typeof msg === 'string' && msg.trim().length > 0);
      if (messages.length > 0) return messages.join('. ');
    }

    const message = (payload as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message.trim();
  }

  return status >= 500
    ? 'El servidor no respondió correctamente. Intenta nuevamente en unos minutos.'
    : 'No se pudo completar la solicitud.';
}

// Promesa única compartida: si varias peticiones reciben 401 al mismo tiempo,
// solo se dispara un POST /auth/refresh y todas esperan el mismo resultado.
let refreshPromise: Promise<boolean> | null = null;

async function requestRefresh(): Promise<boolean> {
  try {
    const response = await fetch(resolveUrl(REFRESH_PATH), {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });
    return response.ok;
  } catch {
    return false;
  }
}

function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = requestRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

/**
 * Ejecuta una petición a la API con cookies HttpOnly y renovación silenciosa.
 *
 * Si la respuesta es 401, intenta renovar la sesión una sola vez (excepto en
 * login, google, refresh o con `skipAuthRefresh`), y reintenta la petición
 * original. Si la renovación falla, lanza `ApiError` con status 401.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { skipAuthRefresh = false, headers, ...init } = options;

  const send = (): Promise<Response> =>
    fetch(resolveUrl(path), {
      ...init,
      credentials: 'include',
      headers: buildHeaders(headers, init.body),
    });

  let response = await send();

  const shouldTryRefresh =
    response.status === 401 &&
    !skipAuthRefresh &&
    !NO_REFRESH_PATHS.has(normalizePath(path));

  if (shouldTryRefresh) {
    const refreshed = await refreshSession();
    if (!refreshed) {
      throw new ApiError(401, 'Tu sesión expiró. Vuelve a iniciar sesión.');
    }
    // Reintento único de la petición original con la cookie renovada.
    response = await send();
  }

  if (!response.ok) {
    const errorPayload = await readPayload(response);
    throw new ApiError(response.status, extractMessage(errorPayload, response.status));
  }

  if (response.status === 204) return undefined as T;
  return (await readPayload(response)) as T;
}

export { API_BASE_URL };
