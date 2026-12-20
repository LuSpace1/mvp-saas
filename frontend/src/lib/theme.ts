import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'minimenu-theme';

function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // localStorage puede no estar disponible (modo privado/restricciones).
  }
  return null;
}

function getPreferredTheme(): Theme {
  // Por defecto claro; solo se usa oscuro si el usuario lo eligió antes.
  return readStoredTheme() ?? 'light';
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

let currentTheme: Theme = typeof window === 'undefined' ? 'light' : getPreferredTheme();
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function setTheme(nextTheme: Theme, persist = true): void {
  currentTheme = nextTheme;
  applyTheme(nextTheme);
  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Sin persistencia: el tema igual se aplica en esta sesión.
    }
  }
  emit();
}

/** Aplica el tema inicial antes del primer render (evita parpadeo). */
export function initTheme(): void {
  if (typeof window === 'undefined') return;
  applyTheme(currentTheme);

  // Sincroniza entre pestañas abiertas.
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    if (event.newValue === 'light' || event.newValue === 'dark') {
      setTheme(event.newValue, false);
    }
  });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Theme {
  return currentTheme;
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => 'light' as Theme);

  const toggleTheme = () => {
    setTheme(currentTheme === 'dark' ? 'light' : 'dark');
  };

  return { theme, isDark: theme === 'dark', toggleTheme };
}
