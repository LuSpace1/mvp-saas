import type { LucideIcon } from 'lucide-react';
import type { NavItem } from '../../config/navigation';

export type MenuView = 'expanded' | 'minimized';
export type MenuPosition = 'top' | 'bottom' | 'left' | 'right';

export interface MenuGroupEntry {
  id: string;
  kind: 'group';
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

export interface MenuLinkEntry {
  id: string;
  kind: 'link';
  label: string;
  icon: LucideIcon;
  to: string;
}

export type MenuEntry = MenuGroupEntry | MenuLinkEntry;

export const POSITION_LABELS: Record<MenuPosition, string> = {
  top: 'Arriba',
  bottom: 'Abajo',
  left: 'Izquierda',
  right: 'Derecha',
};

export const MENU_POSITIONS: MenuPosition[] = ['top', 'bottom', 'left', 'right'];
