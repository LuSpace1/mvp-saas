import { Navigate, Link } from 'react-router-dom';
import { Loader2, LogOut, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Panel temporal de verificación del flujo de sesión.
 * Se reemplazará por el layout real del panel en MVP-26.
 */
export function DashboardPage() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-muted">
          <Loader2 className="w-5 h-5 animate-spin text-gold" aria-hidden="true" />
          <span className="text-sm font-medium">Verificando tu sesión…</span>
        </div>
      </main>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  const roleLabel = user.role === 'admin' ? 'Administrador' : 'Operador';
  const displayName = user.username ?? user.email ?? 'Sin nombre de usuario';

  const handleLogout = () => {
    void logout();
  };

  return (
    <main className="min-h-screen px-4 py-10 sm:py-16">
      <section className="mx-auto w-full max-w-2xl rounded-3xl border border-border bg-surface p-6 sm:p-10 shadow-[0_18px_60px_rgba(46,26,14,0.08)] backdrop-blur">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold">
            <Store className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Sesión activa
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-text break-words">
              Hola, {displayName}
            </h1>
            <p className="mt-1 text-sm text-muted break-words">{user.tenant_name}</p>
          </div>
        </div>

        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-white/40 px-4 py-3">
            <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">
              Negocio
            </dt>
            <dd className="mt-1 text-sm font-medium text-text break-words">
              {user.tenant_name}
            </dd>
          </div>
          <div className="rounded-2xl border border-border bg-white/40 px-4 py-3">
            <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">
              Rol
            </dt>
            <dd className="mt-1 text-sm font-medium text-text">{roleLabel}</dd>
          </div>
          <div className="rounded-2xl border border-border bg-white/40 px-4 py-3">
            <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">
              Usuario
            </dt>
            <dd className="mt-1 text-sm font-medium text-text break-words">
              {user.username ?? '—'}
            </dd>
          </div>
          <div className="rounded-2xl border border-border bg-white/40 px-4 py-3">
            <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">
              Correo
            </dt>
            <dd className="mt-1 text-sm font-medium text-text break-words">
              {user.email ?? '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            Panel temporal de verificación. La interfaz completa llega en MVP-26.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-rose bg-transparent px-5 py-2.5 text-sm font-semibold text-rose transition-all hover:bg-rose hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          <Link to="/" className="font-medium text-gold hover:underline">
            Volver al inicio
          </Link>
        </p>
      </section>
    </main>
  );
}
