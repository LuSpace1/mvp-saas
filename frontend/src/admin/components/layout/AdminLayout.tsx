import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminNavbar } from './AdminNavbar';
import { AdminMenu } from './AdminMenu';
import type { MenuPosition, MenuView } from './adminMenuTypes';

interface MenuPrefs {
  view: MenuView;
  position: MenuPosition;
  order: string[];
}

const STORAGE_KEY = 'minimenu-admin-menu-prefs';
const DEFAULT_ORDER = ['general', 'menus', 'modules', 'administration'];

function isMenuView(value: unknown): value is MenuView {
  return value === 'expanded' || value === 'minimized';
}

function isMenuPosition(value: unknown): value is MenuPosition {
  return value === 'top' || value === 'bottom' || value === 'left' || value === 'right';
}

function readPrefs(): MenuPrefs {
  const fallback: MenuPrefs = {
    view: 'expanded',
    position: 'left',
    order: DEFAULT_ORDER,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<MenuPrefs>;
    return {
      view: isMenuView(parsed.view) ? parsed.view : fallback.view,
      position: isMenuPosition(parsed.position) ? parsed.position : fallback.position,
      order:
        Array.isArray(parsed.order) && parsed.order.every((id) => typeof id === 'string')
          ? parsed.order
          : fallback.order,
    };
  } catch {
    return fallback;
  }
}

function readViewport() {
  if (typeof window === 'undefined') return { phone: false, tablet: false };
  return {
    phone: window.innerWidth < 640,
    tablet: window.innerWidth < 1024,
  };
}

/**
 * Shell del panel: menú adaptativo (Panel ↔ Riel, posiciones y orden
 * configurables) + navbar superior + contenido de la ruta activa.
 * El padding del contenido se calcula según el tamaño medido del menú.
 */
export function AdminLayout() {
  const [prefs] = useState<MenuPrefs>(readPrefs);
  const [view, setView] = useState<MenuView>(prefs.view);
  const [position, setPosition] = useState<MenuPosition>(prefs.position);
  const [order, setOrder] = useState<string[]>(prefs.order);
  const [navEl, setNavEl] = useState<HTMLElement | null>(null);
  const [navSize, setNavSize] = useState({ w: 0, h: 0 });
  const [viewport, setViewport] = useState(readViewport);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ view, position, order }));
    } catch {
      // Sin persistencia: las preferencias se mantienen en esta sesión.
    }
  }, [view, position, order]);

  useEffect(() => {
    const handleResize = () => setViewport(readViewport());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useLayoutEffect(() => {
    if (!navEl) return undefined;
    const updateSize = () => {
      const rect = navEl.getBoundingClientRect();
      setNavSize((prev) => {
        const next = { w: Math.round(rect.width), h: Math.round(rect.height) };
        return prev.w === next.w && prev.h === next.h ? prev : next;
      });
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(navEl);
    window.addEventListener('resize', updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [navEl]);

  const handleNavRef = useCallback((node: HTMLElement | null) => {
    setNavEl(node);
  }, []);

  const { phone, tablet } = viewport;
  const verticalSide = position === 'left' || position === 'right';
  const phoneOverlay = phone && view === 'expanded' && verticalSide;
  const sideInset = phone ? 8 : tablet ? 12 : 14;
  const gap = phone ? 10 : tablet ? 12 : 14;

  const padding = { top: 0, right: 0, bottom: 0, left: 0 };
  let stickyOffset = 0;

  if (position === 'left') {
    padding.left = phoneOverlay ? 0 : navSize.w + sideInset + gap;
  } else if (position === 'right') {
    padding.right = phoneOverlay ? 0 : navSize.w + sideInset + gap;
  } else if (position === 'top') {
    const inset = navSize.h + sideInset + gap;
    padding.top = inset;
    stickyOffset = inset;
  } else {
    padding.bottom = navSize.h + sideInset + gap;
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <AdminMenu
        view={view}
        position={position}
        order={order}
        onViewChange={setView}
        onPositionChange={setPosition}
        onOrderChange={setOrder}
        onNavRef={handleNavRef}
      />

      <div
        className="flex min-h-screen min-w-0 flex-col transition-[padding] duration-300 ease-out"
        style={{
          paddingTop: padding.top,
          paddingRight: padding.right,
          paddingBottom: padding.bottom,
          paddingLeft: padding.left,
        }}
      >
        <AdminNavbar stickyOffset={stickyOffset} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
