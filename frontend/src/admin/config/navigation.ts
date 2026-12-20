import {
  BookOpen,
  ClipboardList,
  Home,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Palette,
  QrCode,
  Settings,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AuthUser, ModuleKey, UserRole } from '../types/auth';

/** Un ítem de navegación del panel, opcionalmente condicionado a módulo o rol. */
export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  badge?: string;
  /** Módulo requerido: solo visible si está activo en `user.modules`. */
  moduleKey?: ModuleKey;
  /** Rol requerido: solo visible para ese rol. */
  role?: UserRole;
}

/** Grupo visual de ítems dentro del sidebar. */
export interface NavGroup {
  id: string;
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

/** Etiquetas legibles para cada módulo contractual del tenant. */
export const MODULE_LABELS: Record<ModuleKey, string> = {
  menus: 'Menús',
  qr_nfc: 'QR y NFC',
  wallet: 'Wallet',
  orders: 'Comandas QR',
};

/**
 * Registro modular de navegación. Los ítems con `moduleKey` se muestran solos
 * cuando el tenant tiene ese módulo activo; los de `role: 'admin'` solo para
 * administradores. Añadir una sección nueva = añadir un ítem aquí.
 */
export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    id: 'general',
    label: 'General',
    icon: Home,
    items: [
      {
        label: 'Inicio',
        to: '/admin/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 'menus',
    label: 'Menús',
    icon: BookOpen,
    items: [
      {
        label: 'Menu Builder',
        to: '/admin/sitebuilder',
        icon: LayoutTemplate,
        badge: 'Nuevo',
        moduleKey: 'menus',
      },
      {
        label: 'Catálogo',
        to: '/admin/catalog',
        icon: UtensilsCrossed,
        moduleKey: 'menus',
      },
      {
        label: 'Identidad y Marca',
        to: '/admin/branding',
        icon: Palette,
        moduleKey: 'menus',
      },
    ],
  },
  {
    id: 'modules',
    label: 'Módulos',
    icon: Layers,
    items: [
      {
        label: 'QR y NFC',
        to: '/admin/qr-nfc',
        icon: QrCode,
        moduleKey: 'qr_nfc',
      },
      {
        label: 'Wallet',
        to: '/admin/wallet',
        icon: Wallet,
        moduleKey: 'wallet',
      },
      {
        label: 'Comandas QR',
        to: '/admin/orders',
        icon: ClipboardList,
        moduleKey: 'orders',
      },
    ],
  },
  {
    id: 'administration',
    label: 'Administración',
    icon: Settings,
    items: [
      {
        label: 'Equipo y Operadores',
        to: '/admin/operators',
        icon: Users,
        role: 'admin',
      },
    ],
  },
];

type UserContext = Pick<AuthUser, 'modules' | 'role'>;

/** Devuelve el conjunto de claves de módulo activas para el usuario. */
export function getActiveModuleKeys(user: Pick<AuthUser, 'modules'>): Set<ModuleKey> {
  return new Set(
    user.modules.filter((tenantModule) => tenantModule.is_active).map((tenantModule) => tenantModule.module_key),
  );
}

/** Indica si el usuario puede ver/entrar a un ítem de navegación. */
export function canAccessNavItem(item: NavItem, user: UserContext): boolean {
  if (item.role && user.role !== item.role) return false;
  if (item.moduleKey) {
    return user.modules.some(
      (tenantModule) => tenantModule.module_key === item.moduleKey && tenantModule.is_active,
    );
  }
  return true;
}

/** Filtra grupos e ítems según los módulos activos y el rol del usuario. */
export function getVisibleNavigation(user: UserContext): NavGroup[] {
  return NAVIGATION_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => canAccessNavItem(item, user)),
  })).filter((group) => group.items.length > 0);
}

/** Resuelve el título legible de la sección actual a partir de la ruta. */
export function getPageTitle(pathname: string): string {
  const items = NAVIGATION_GROUPS.flatMap((group) => group.items);
  const match = items.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
  return match?.label ?? 'Panel';
}
