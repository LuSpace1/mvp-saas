import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ModulePlaceholderPageProps {
  title: string;
  description: string;
  icon?: LucideIcon;
}

/**
 * Página provisional reutilizable para secciones del panel que aún no tienen
 * su pantalla definitiva. Mantiene la estética minimalista blanco/negro/verde
 * y comunica "Próximamente".
 */
export function ModulePlaceholderPage({
  title,
  description,
  icon: Icon = Sparkles,
}: ModulePlaceholderPageProps) {
  return (
    <section className="mx-auto w-full max-w-3xl">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Sección del panel
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-text sm:text-3xl">{title}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">{description}</p>
      </div>

      <div className="rounded-[2rem] border border-border bg-surface shadow-[0_18px_50px_-30px_rgba(0,0,0,0.22)] dark:shadow-none">
        <div className="px-8 pt-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
        </div>
        <div className="px-8 pb-8 pt-4 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-brand">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Próximamente
          </span>
          <h3 className="mt-4 font-serif text-xl font-bold text-text">
            Estamos construyendo {title}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            {description}
          </p>
        </div>
        <div className="flex items-center justify-center border-t border-border px-8 py-4">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand/40 px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-gold hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
