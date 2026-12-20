import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../../lib/apiClient';
import { ThemeToggle } from '@/components/ui/theme-toggle';

// --- Google Identity Services (tipado mínimo, sin librerías externas) ---

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdConfiguration {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
}

interface GoogleButtonOptions {
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  width?: number;
  locale?: string;
}

interface GoogleAccountsId {
  initialize: (config: GoogleIdConfiguration) => void;
  renderButton: (parent: HTMLElement, options?: GoogleButtonOptions) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

const GIS_SCRIPT_ID = 'google-identity-services';
const GIS_SRC = 'https://accounts.google.com/gsi/client';

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() ?? '';
const IS_GOOGLE_ENABLED = GOOGLE_CLIENT_ID.length > 0;

/** Carga el script de Google Identity Services una sola vez. */
function loadGoogleIdentityServices(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(GIS_SCRIPT_ID) as HTMLScriptElement | null;

    const handleLoad = () => {
      if (window.google?.accounts?.id) {
        resolve();
      } else {
        reject(new Error('Google Identity Services no quedó disponible.'));
      }
    };
    const handleError = () => reject(new Error('No se pudo cargar Google Identity Services.'));

    if (existing) {
      existing.addEventListener('load', handleLoad, { once: true });
      existing.addEventListener('error', handleError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = GIS_SCRIPT_ID;
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });
    document.head.appendChild(script);
  });
}

/** Traduce errores de la API en mensajes amigables para el usuario. */
function describeAuthError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'Credenciales incorrectas. Revisa tu correo o usuario y tu contraseña.';
    }
    if (error.status === 403) {
      return 'Tu cuenta no tiene acceso al panel. Contacta al administrador de tu negocio.';
    }
    if (error.status === 429) {
      return 'Demasiados intentos. Espera un momento antes de volver a intentarlo.';
    }
    return error.message;
  }
  return 'No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.';
}

export function LoginPage() {
  const { login, loginGoogle, isAuthenticated, isLoading } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const googleButtonRef = useRef<HTMLDivElement | null>(null);
  const googleLoginRef = useRef(loginGoogle);

  // Mantenemos el callback de Google apuntando al login más reciente.
  useEffect(() => {
    googleLoginRef.current = loginGoogle;
  }, [loginGoogle]);

  // Carga e inicializa Google Identity Services solo si hay Client ID configurado.
  useEffect(() => {
    if (!IS_GOOGLE_ENABLED || isLoading) return;

    let cancelled = false;

    const setupGoogle = async () => {
      try {
        await loadGoogleIdentityServices();
        if (cancelled) return;

        const googleId = window.google?.accounts?.id;
        if (!googleId) throw new Error('Google Identity Services no quedó disponible.');

        googleId.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            const credential = response.credential;
            if (!credential) {
              setError('Google no devolvió una credencial válida. Intenta nuevamente.');
              return;
            }
            setError(null);
            setIsSubmitting(true);
            googleLoginRef.current(credential).catch((loginError: unknown) => {
              setError(describeAuthError(loginError));
            }).finally(() => {
              setIsSubmitting(false);
            });
          },
        });

        const container = googleButtonRef.current;
        if (container && !cancelled) {
          const width = Math.min(400, Math.max(220, Math.round(container.clientWidth) || 320));
          container.innerHTML = '';
          googleId.renderButton(container, {
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'pill',
            width,
            locale: 'es',
          });
        }
      } catch {
        if (!cancelled) {
          setGoogleError('No se pudo cargar el acceso con Google. Revisa tu conexión.');
        }
      }
    };

    void setupGoogle();

    return () => {
      cancelled = true;
    };
  }, [isLoading]);

  // Sesión ya iniciada (o login recién exitoso): directo al panel.
  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-muted">
          <Loader2 className="w-5 h-5 animate-spin text-brand" aria-hidden="true" />
          <span className="text-sm font-medium">Verificando tu sesión…</span>
        </div>
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier || !password) {
      setError('Completa tu correo o usuario y tu contraseña para continuar.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await login(trimmedIdentifier, password);
    } catch (loginError) {
      setError(describeAuthError(loginError));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center px-4 py-10 sm:py-14">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <header className="mb-8 text-center">
          <Link
            to="/"
            className="inline-block font-serif text-[1.6rem] font-bold tracking-tight text-text hover:text-brand transition-colors"
          >
            MiniMenu
          </Link>
          <h1 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-text">
            Accede a tu panel
          </h1>
          <p className="mt-2 text-sm text-muted">
            Administradores y operadores entran desde aquí.
          </p>
        </header>

        <section className="rounded-[2rem] border border-border bg-surface p-6 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.22)] dark:shadow-none sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-identifier"
                className="mb-1.5 block text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-muted"
              >
                Correo o usuario
              </label>
              <input
                id="login-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="admin@minitnt o tu@correo.cl"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-2xl border border-border bg-bg px-4 py-3 text-sm text-text placeholder:text-muted/60 transition-colors focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-muted"
              >
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Tu contraseña"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-2xl border border-border bg-bg py-3 pl-4 pr-12 text-sm text-text placeholder:text-muted/60 transition-colors focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-xl text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                >
                  {showPassword ? (
                    <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-2xl border border-rose/30 bg-rose/10 px-4 py-3 text-sm font-medium text-rose"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-[1px] hover:shadow-[0_12px_32px_rgba(8,77,11,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Ingresando…
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Iniciar sesión
                </>
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted">
              o
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          {IS_GOOGLE_ENABLED ? (
            <div className="space-y-2">
              <div ref={googleButtonRef} className="flex justify-center min-h-[44px]" />
              {googleError && (
                <p role="alert" className="text-center text-xs font-medium text-rose">
                  {googleError}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border-[1.5px] border-border bg-surface px-5 py-3 text-sm font-semibold text-muted opacity-70"
              >
                Continuar con Google
              </button>
              <p className="text-center text-[0.72rem] leading-snug text-muted">
                Google OAuth disponible al configurar VITE_GOOGLE_CLIENT_ID
              </p>
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-muted">
          ¿Problemas para entrar? Contacta al administrador de tu negocio.
        </p>
      </div>
    </main>
  );
}
