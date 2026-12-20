import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Home,
  Move,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getVisibleNavigation } from '../../config/navigation';
import type { NavItem } from '../../config/navigation';
import { cn } from '@/lib/utils';
import { PositionDialog, ReorderDialog } from './AdminMenuDialogs';
import type { MenuEntry, MenuPosition, MenuView } from './adminMenuTypes';
import './adminMenu.css';

interface AdminMenuProps {
  view: MenuView;
  position: MenuPosition;
  order: string[];
  onViewChange: (view: MenuView) => void;
  onPositionChange: (position: MenuPosition) => void;
  onOrderChange: (order: string[]) => void;
  onNavRef: (node: HTMLElement | null) => void;
}

/** Icono placeholder contextual para "Posicionar": 4 cuadrados direccionales. */
function DpadIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="2.5" width="6" height="5" rx="1.4" />
      <rect x="9" y="16.5" width="6" height="5" rx="1.4" />
      <rect x="2.5" y="9" width="5" height="6" rx="1.4" />
      <rect x="16.5" y="9" width="5" height="6" rx="1.4" />
    </svg>
  );
}

function buildEntries(groups: ReturnType<typeof getVisibleNavigation>, order: string[]): MenuEntry[] {
  const raw: MenuEntry[] = [];

  for (const group of groups) {
    if (group.id === 'general' && group.items.length === 1) {
      const item = group.items[0];
      raw.push({
        id: group.id,
        kind: 'link',
        label: item.label,
        icon: item.icon,
        to: item.to,
      });
    } else {
      raw.push({
        id: group.id,
        kind: 'group',
        label: group.label,
        icon: group.icon,
        items: group.items,
      });
    }
  }

  return raw
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const ai = order.indexOf(a.entry.id);
      const bi = order.indexOf(b.entry.id);
      const av = ai === -1 ? Number.MAX_SAFE_INTEGER : ai;
      const bv = bi === -1 ? Number.MAX_SAFE_INTEGER : bi;
      return av - bv || a.index - b.index;
    })
    .map(({ entry }) => entry);
}

/**
 * Menú adaptativo del panel: Panel expandido (02) ↔ Riel circular (01),
 * con opciones Mover → Reordenar secciones o Posicionar en los 4 lados.
 */
export function AdminMenu({
  view,
  position,
  order,
  onViewChange,
  onPositionChange,
  onOrderChange,
  onNavRef,
}: AdminMenuProps) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [moverOpen, setMoverOpen] = useState(false);
  const [dialog, setDialog] = useState<'positions' | 'reorder' | null>(null);
  const lastPointerType = useRef('mouse');
  const navElRef = useRef<HTMLElement | null>(null);

  const setNavNode = useCallback(
    (node: HTMLElement | null) => {
      navElRef.current = node;
      onNavRef(node);
    },
    [onNavRef],
  );

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (navElRef.current && target && !navElRef.current.contains(target)) {
        setOpenGroup(null);
        setMoverOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenGroup(null);
        setMoverOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const entries = useMemo(() => {
    if (!user) return [];
    return buildEntries(getVisibleNavigation(user), order);
  }, [user, order]);

  if (!user) return null;

  const isVertical = position === 'left' || position === 'right';
  const isHorizontalExpanded = view === 'expanded' && !isVertical;
  const openEntry = entries.find((entry) => entry.id === openGroup);

  const roleLabel = user.role === 'admin' ? 'Administrador' : 'Operador';
  const displayName = user.username ?? user.email ?? 'Usuario';
  const initial = displayName.charAt(0).toUpperCase();

  const isGroupActive = (items: NavItem[]) =>
    items.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  const closeMenus = () => {
    setOpenGroup(null);
    setMoverOpen(false);
  };

  const handleNavigate = () => {
    closeMenus();
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 639px)').matches &&
      view === 'expanded' &&
      (position === 'left' || position === 'right')
    ) {
      onViewChange('minimized');
    }
  };

  const toggleMoverMenu = () => {
    setOpenGroup(null);
    setMoverOpen((prev) => !prev);
  };

  const chooseMoverAction = (action: 'reorder' | 'positions') => {
    setOpenGroup(null);
    setMoverOpen(false);
    setDialog(action);
  };

  const hoverEnter = (id: string) => (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') {
      setOpenGroup(id);
      setMoverOpen(false);
    }
  };

  const hoverLeave = (id: string) => (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') {
      setOpenGroup((prev) => (prev === id ? null : prev));
    }
  };

  const handleTriggerClick = (event: ReactMouseEvent<HTMLButtonElement>, id: string) => {
    const shouldToggle =
      event.detail === 0 ||
      lastPointerType.current === 'touch' ||
      lastPointerType.current === 'pen';
    setMoverOpen(false);
    if (shouldToggle) setOpenGroup((prev) => (prev === id ? null : id));
    else setOpenGroup(id);
  };

  const handleMoveEntry = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= entries.length) return;
    const ids = entries.map((entry) => entry.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    const hidden = order.filter((id) => !ids.includes(id));
    onOrderChange([...ids, ...hidden]);
  };

  /* ---------------- Piezas compartidas ---------------- */

  const tenantLogo = (
    <Link
      to="/admin/dashboard"
      onClick={handleNavigate}
      className="tenant-logo"
      aria-label={`Ir al inicio de ${user.tenant_name}`}
      title={`MiniMenu · ${user.tenant_name}`}
    >
      <span className="logo-circle">
        <Home className="am-ico" aria-hidden="true" />
      </span>
      <span className="logo-dot" aria-hidden="true" />
    </Link>
  );

  const moverPopover = moverOpen ? (
    <div className="mover-pop admin-glass-panel" role="menu" aria-label="Opciones de Mover">
      <p className="menu-pop-label">Mover</p>
      <button
        type="button"
        className="mover-opt"
        role="menuitem"
        onClick={() => chooseMoverAction('reorder')}
      >
        <span className="mini-circle">
          <ArrowUpDown className="am-ico" aria-hidden="true" />
        </span>
        <span className="mover-opt-text">
          <strong>Reordenar</strong>
          <small>Cambiar orden de secciones</small>
        </span>
      </button>
      <button
        type="button"
        className="mover-opt"
        role="menuitem"
        onClick={() => chooseMoverAction('positions')}
      >
        <span className="mini-circle">
          <DpadIcon className="am-ico" />
        </span>
        <span className="mover-opt-text">
          <strong>Posicionar</strong>
          <small>Arriba, abajo, izq. o der.</small>
        </span>
      </button>
    </div>
  ) : null;

  const moverButton = (
    <button
      type="button"
      className={cn('glass-icon-btn', moverOpen && 'is-open')}
      onClick={toggleMoverMenu}
      aria-label="Mover"
      title="Mover"
      aria-haspopup="menu"
      aria-expanded={moverOpen}
    >
      <Move className="am-ico" aria-hidden="true" />
    </button>
  );

  const collapseButton = (
    <button
      type="button"
      className="glass-icon-btn"
      onClick={() => onViewChange('minimized')}
      aria-label="Contraer navbar"
      title="Contraer navbar"
    >
      <ChevronsLeft className="am-ico am-chevron" aria-hidden="true" />
    </button>
  );

  const expandButton = (
    <button
      type="button"
      className="circle-btn circle-btn--sm rail-expand"
      onClick={() => onViewChange('expanded')}
      aria-label="Expandir navbar"
      title="Expandir navbar"
    >
      <ChevronsRight className="am-ico am-chevron" aria-hidden="true" />
    </button>
  );

  const userChip = (
    <span
      className="user-chip"
      title={`${displayName} · ${roleLabel}`}
      aria-label={`${displayName}, ${roleLabel}`}
    >
      {initial}
    </span>
  );

  const renderPopover = (entry: Extract<MenuEntry, { kind: 'group' }>) => (
    <div className="popover-wrap">
      <div className="menu-pop admin-glass-panel">
        <p className="menu-pop-label">{entry.label}</p>
        <ul>
          {entry.items.map((item) => {
            const ItemIcon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={handleNavigate}
                  className={({ isActive }) => cn('menu-option', isActive && 'is-active')}
                >
                  <span className="mini-circle">
                    <ItemIcon className="am-ico" aria-hidden="true" />
                  </span>
                  {item.label}
                  {item.badge && <span className="badge-new">{item.badge}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  /* ---------------- Minimizado (Riel / Dock) ---------------- */

  const minimizedContent = (
    <>
      {tenantLogo}
      <span className="rail-divider" aria-hidden="true" />
      <div className="rail-groups">
        {entries.map((entry) => {
          const Icon = entry.icon;
          if (entry.kind === 'link') {
            return (
              <div className="rail-item" key={entry.id}>
                <NavLink
                  to={entry.to}
                  onClick={handleNavigate}
                  aria-label={entry.label}
                  className={({ isActive }) => cn('circle-btn', isActive && 'is-active')}
                >
                  <Icon className="am-ico" aria-hidden="true" />
                </NavLink>
                <span className="hover-label">{entry.label}</span>
              </div>
            );
          }

          const isOpen = openGroup === entry.id;
          const active = isGroupActive(entry.items);
          return (
            <div
              key={entry.id}
              className={cn('pop-holder rail-item', isOpen && 'is-open')}
              onPointerEnter={hoverEnter(entry.id)}
              onPointerLeave={hoverLeave(entry.id)}
            >
              <button
                type="button"
                className={cn('circle-btn', active && 'is-active')}
                onClick={(event) => handleTriggerClick(event, entry.id)}
                aria-label={entry.label}
                aria-haspopup="true"
                aria-expanded={isOpen}
              >
                <Icon className="am-ico" aria-hidden="true" />
              </button>
              {isOpen && renderPopover(entry)}
            </div>
          );
        })}
      </div>
      <span className="rail-divider" aria-hidden="true" />
      <div className="rail-actions">
        {userChip}
        {expandButton}
      </div>
    </>
  );

  /* ---------------- Expandido vertical (Panel) ---------------- */

  const expandedVertical = (
    <div className="vpanel">
      <div className="vpanel-head">
        <div className="vpanel-brand-wrap">
          {tenantLogo}
          <div className="vpanel-brand">
            <strong>MiniMenu</strong>
            <small title={`${user.tenant_name} · /${user.tenant_slug}`}>
              {user.tenant_name} · /{user.tenant_slug}
            </small>
          </div>
        </div>
        <div className="vpanel-head-actions">
          {moverButton}
          {collapseButton}
          {moverPopover}
        </div>
      </div>

      <div className="vpanel-nav">
        {entries.map((entry) => {
          const Icon = entry.icon;
          if (entry.kind === 'link') {
            return (
              <NavLink
                key={entry.id}
                to={entry.to}
                onClick={handleNavigate}
                className={({ isActive }) => cn('vrow', isActive && 'is-active')}
              >
                <span className="mini-circle">
                  <Icon className="am-ico" aria-hidden="true" />
                </span>
                <span className="vrow-label">{entry.label}</span>
              </NavLink>
            );
          }

          const isOpen = openGroup === entry.id;
          const active = isGroupActive(entry.items);
          return (
            <div
              key={entry.id}
              className={cn('vgroup', isOpen && 'is-open', active && 'is-active')}
              onPointerEnter={hoverEnter(entry.id)}
              onPointerLeave={hoverLeave(entry.id)}
            >
              <button
                type="button"
                className="vrow vtrigger"
                onClick={(event) => handleTriggerClick(event, entry.id)}
                aria-haspopup="true"
                aria-expanded={isOpen}
              >
                <span className="mini-circle">
                  <Icon className="am-ico" aria-hidden="true" />
                </span>
                <span className="vrow-label">{entry.label}</span>
                <ChevronDown className="am-ico chevron" aria-hidden="true" />
              </button>
              <div className="voptions">
                <ul>
                  {entry.items.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          onClick={handleNavigate}
                          className={({ isActive }) => cn('vopt', isActive && 'is-active')}
                        >
                          <span className="mini-circle">
                            <ItemIcon className="am-ico" aria-hidden="true" />
                          </span>
                          <span>{item.label}</span>
                          {item.badge && <span className="badge-new">{item.badge}</span>}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      <div className="vpanel-foot">
        {userChip}
        <div className="vpanel-user">
          <strong>{displayName}</strong>
          <small>{roleLabel}</small>
        </div>
      </div>
    </div>
  );

  /* ---------------- Expandido horizontal (Arriba / Abajo) ---------------- */

  const expandedHorizontal = (
    <>
      <div className="hpanel-head">
        <div className="hpanel-brand">
          {tenantLogo}
          <div className="hpanel-brand-text">
            <strong>MiniMenu</strong>
            <small title={`${user.tenant_name} · /${user.tenant_slug}`}>
              {user.tenant_name} · /{user.tenant_slug}
            </small>
          </div>
        </div>
        <div className="hpanel-actions">
          <span className="user-pill">
            {userChip}
            <span className="user-name">{displayName}</span>
          </span>
          {moverButton}
          {collapseButton}
          {moverPopover}
        </div>
      </div>

      <div className="hpanel-groups">
        {entries.map((entry) => {
          const Icon = entry.icon;
          if (entry.kind === 'link') {
            return (
              <NavLink
                key={entry.id}
                to={entry.to}
                onClick={handleNavigate}
                className={({ isActive }) => cn('hchip', isActive && 'is-active')}
              >
                <span className="mini-circle">
                  <Icon className="am-ico" aria-hidden="true" />
                </span>
                <span>{entry.label}</span>
              </NavLink>
            );
          }

          const isOpen = openGroup === entry.id;
          const active = isGroupActive(entry.items);
          return (
            <button
              key={entry.id}
              type="button"
              className={cn('hchip', active && 'is-active', isOpen && 'is-open')}
              onPointerEnter={hoverEnter(entry.id)}
              onClick={(event) => handleTriggerClick(event, entry.id)}
              aria-haspopup="true"
              aria-expanded={isOpen}
            >
              <span className="mini-circle">
                <Icon className="am-ico" aria-hidden="true" />
              </span>
              <span>{entry.label}</span>
              <ChevronDown className="am-ico hchip-chev" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {openEntry && openEntry.kind === 'group' && (
        <div className="hdropdown-wrap">
          <div className="hdropdown admin-glass-panel">
            <p className="menu-pop-label">{openEntry.label}</p>
            <div className="hdropdown-opts">
              {openEntry.items.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={handleNavigate}
                    className={({ isActive }) => cn('hopt', isActive && 'is-active')}
                  >
                    <span className="mini-circle">
                      <ItemIcon className="am-ico" aria-hidden="true" />
                    </span>
                    {item.label}
                    {item.badge && <span className="badge-new">{item.badge}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="am-shell">
      <nav
        ref={setNavNode}
        key={`${position}-${view}`}
        className="am-menu admin-glass-rail"
        data-position={position}
        data-view={view}
        aria-label="Menú del panel"
        onPointerDown={(event) => {
          lastPointerType.current = event.pointerType || 'mouse';
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setOpenGroup(null);
        }}
      >
        {view === 'minimized'
          ? minimizedContent
          : isHorizontalExpanded
            ? expandedHorizontal
            : expandedVertical}
      </nav>

      {dialog === 'positions' && (
        <PositionDialog
          current={position}
          onSelect={(nextPosition) => {
            onPositionChange(nextPosition);
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === 'reorder' && (
        <ReorderDialog
          entries={entries}
          onMove={handleMoveEntry}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
