import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ExternalLink, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getPageTitle } from '../../config/navigation';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { cn } from '@/lib/utils';

interface AdminNavbarProps {
  stickyOffset?: number;
}

export function AdminNavbar({ stickyOffset = 0 }: AdminNavbarProps) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // El menú se ancla a la ruta actual: al navegar se cierra solo, sin efectos.
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const isMenuOpen = openMenuPath === pathname;
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuPath(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuPath(null);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  if (!user) return null;

  const pageTitle = getPageTitle(pathname);
  const roleLabel = user.role === 'admin' ? 'Administrador' : 'Operador';
  const displayName = user.username ?? user.email ?? 'Usuario';
  const secondaryContact = user.email ?? user.username ?? 'Sin correo';
  const initial = displayName.charAt(0).toUpperCase();
  const publicMenuUrl = `/${user.tenant_slug}`;

  const handleLogout = async () => {
    setOpenMenuPath(null);
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <header
      className="sticky z-30 border-b border-border bg-bg/95 transition-[top] duration-300 ease-out"
      style={{ top: stickyOffset }}
    >
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-serif text-lg font-bold leading-tight text-text sm:text-xl">
            {pageTitle}
          </h1>
        </div>

        <a
          href={publicMenuUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ver carta pública"
          title="Ver carta pública"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-sm font-medium text-text transition-colors hover:border-brand/35 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:px-3.5"
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Ver carta pública</span>
        </a>

        <ThemeToggle />

        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpenMenuPath(isMenuOpen ? null : pathname)}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            aria-label="Abrir menú de cuenta"
            className={cn(
              'flex h-10 items-center gap-2 rounded-full border border-border bg-surface p-1 pr-2 text-left transition-colors hover:border-brand/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:pr-2.5',
              isMenuOpen && 'border-brand/40 ring-2 ring-brand/15',
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
              {initial}
            </span>
            <span className="hidden max-w-[9rem] truncate text-sm font-medium text-text md:inline">
              {displayName}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'h-4 w-4 shrink-0 text-muted transition-transform duration-200',
                isMenuOpen && 'rotate-180',
              )}
            />
          </button>

          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                role="menu"
                aria-label="Menú de cuenta"
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.97 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="absolute right-0 top-[calc(100%+0.55rem)] z-50 w-64 origin-top-right overflow-hidden rounded-[1.5rem] border border-border bg-surface text-text shadow-[0_22px_50px_-20px_rgba(0,0,0,0.25),0_2px_8px_rgba(0,0,0,0.04)]"
              >
                <div className="border-b border-border px-4 py-3.5">
                  <p className="truncate text-sm font-semibold text-text">{displayName}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">{secondaryContact}</p>
                  <span
                    className={cn(
                      'mt-2.5 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em]',
                      user.role === 'admin'
                        ? 'border-brand/25 bg-brand/10 text-brand'
                        : 'border-border bg-text/[0.05] text-text',
                    )}
                  >
                    {roleLabel}
                  </span>
                </div>
                <div className="p-2">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      void handleLogout();
                    }}
                    className="flex w-full items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-text transition-colors hover:bg-text/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Cerrar sesión
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
