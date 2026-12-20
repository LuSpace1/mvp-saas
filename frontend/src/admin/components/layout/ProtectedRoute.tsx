import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/** Pantalla centrada de verificación de sesión. */
function SessionLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 text-muted"
      >
        <Loader2 className="h-5 w-5 animate-spin text-brand" aria-hidden="true" />
        <span className="text-sm font-medium">Verificando tu sesión…</span>
      </div>
    </div>
  );
}

/**
 * Guard de sesión: espera el bootstrap de auth, redirige al login si no hay
 * sesión y delega el resto de la rama protegida a `<Outlet />`.
 */
export function ProtectedRoute() {
  const { isLoading, isAuthenticated, user } = useAuth();

  if (isLoading) return <SessionLoader />;
  if (!isAuthenticated || !user) return <Navigate to="/admin/login" replace />;

  return <Outlet />;
}

/**
 * Guard adicional para rutas exclusivas de administradores. Un operador que
 * intente entrar por URL es devuelto al dashboard.
 */
export function AdminOnlyRoute() {
  const { user } = useAuth();

  if (user?.role !== 'admin') return <Navigate to="/admin/dashboard" replace />;

  return <Outlet />;
}
