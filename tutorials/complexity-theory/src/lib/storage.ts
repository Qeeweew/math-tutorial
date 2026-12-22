const COMPLETED_KEY = 'complexity-ai-completed-v1';
const THEME_KEY = 'complexity-ai-theme-v1';
const SIDEBAR_COLLAPSED_KEY = 'complexity-ai-sidebar-collapsed-v1';
const TOC_COLLAPSED_KEY = 'complexity-ai-toc-collapsed-v1';

export function loadCompletedModules(): string[] {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCompletedModules(ids: string[]): void {
  try {
    localStorage.setItem(COMPLETED_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadBool(key: string, fallback = false): boolean {
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // ignore
  }
  return fallback;
}

export function saveBool(key: string, val: boolean): void {
  try {
    localStorage.setItem(key, val ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export { SIDEBAR_COLLAPSED_KEY, TOC_COLLAPSED_KEY };
