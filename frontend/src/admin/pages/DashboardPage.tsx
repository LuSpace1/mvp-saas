import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import {
  ArrowUpRight,
  LayoutTemplate,
  Palette,
  Sparkles,
  Store,
  UtensilsCrossed,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getActiveModuleKeys, MODULE_LABELS } from '../config/navigation';
import { cn } from '@/lib/utils';

function getStatusLabel(status: string): string {
  if (status === 'trial') return 'Prueba (trial)';
  if (status === 'active') return 'Activo';
  return status;
}

function SummaryCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-border bg-surface px-5 py-4 shadow-[0_12px_32px_-22px_rgba(0,0,0,0.22)] dark:shadow-none">
      <div className="flex items-center gap-2 text-muted">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand/10 text-brand">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em]">{title}</p>
      </div>
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

/**
 * Vista de bienvenida del panel: resumen del negocio, módulos activos y
 * accesos rápidos a las herramientas principales. Vive dentro de AdminLayout.
 */
export function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  const roleLabel = user.role === 'admin' ? 'Administrador' : 'Operador';
  const displayName = user.username ?? user.email ?? 'Usuario';
  const activeModules = [...getActiveModuleKeys(user)];
  const statusLabel = getStatusLabel(user.tenant_status);

  const quickLinks = [
    {
      to: '/admin/sitebuilder',
      title: 'Menu Builder',
      description: 'Diseña la estructura de tu carta, secciones y platos destacados.',
      icon: LayoutTemplate,
    },
    {
      to: '/admin/catalog',
      title: 'Catálogo',
      description: 'Administra platillos, precios, alérgenos y disponibilidad.',
      icon: UtensilsCrossed,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[2rem] border border-border bg-surface p-6 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.22)] dark:shadow-none sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Panel de {user.tenant_name}
              </p>
              <h2 className="mt-1 break-words font-serif text-2xl font-bold text-text sm:text-3xl">
                Hola, {displayName}
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-muted">
                Desde aquí gestionas tu carta digital y los módulos activos de tu negocio.
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {roleLabel}
          </span>
        </div>
      </section>

      <section aria-label="Resumen del negocio" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Negocio" icon={Store}>
          <p className="break-words text-base font-semibold text-text">{user.tenant_name}</p>
          <p className="mt-0.5 truncate text-xs text-muted">/{user.tenant_slug}</p>
        </SummaryCard>

        <SummaryCard title="Estado" icon={Sparkles}>
          <p className="text-base font-semibold text-text">{statusLabel}</p>
          <p className="mt-0.5 text-xs text-muted">Plan del tenant</p>
        </SummaryCard>

        <SummaryCard title="Rol" icon={Users}>
          <p className="text-base font-semibold text-text">{roleLabel}</p>
          <p className="mt-0.5 truncate text-xs text-muted">{user.email ?? user.username ?? 'Sin correo'}</p>
        </SummaryCard>

        <SummaryCard title="Módulos activos" icon={Palette}>
          <p className="text-base font-semibold text-text">
            {activeModules.length} {activeModules.length === 1 ? 'módulo' : 'módulos'}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {activeModules.length > 0 ? (
              activeModules.map((moduleKey) => (
                <span
                  key={moduleKey}
                  className="rounded-full bg-brand/10 px-2 py-0.5 text-[0.68rem] font-medium text-brand"
                >
                  {MODULE_LABELS[moduleKey]}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted">Sin módulos activos</span>
            )}
          </div>
        </SummaryCard>
      </section>

      <section aria-label="Accesos rápidos">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-bold text-text">Accesos rápidos</h3>
            <p className="text-sm text-muted">Las herramientas principales de tu carta, a un clic.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className="group block rounded-[1.75rem] outline-none focus-visible:ring-2 focus-visible:ring-brand/45 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <div className="h-full rounded-[1.75rem] border border-border bg-surface p-6 shadow-[0_14px_36px_-24px_rgba(0,0,0,0.24)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-brand/30 dark:shadow-none">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand/10 text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="mt-5 flex items-start justify-between gap-3">
                    <h4 className="font-serif text-lg font-bold text-text">{link.title}</h4>
                    <ArrowUpRight
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 h-4 w-4 shrink-0 text-muted transition-all',
                        'group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand',
                      )}
                    />
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{link.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
