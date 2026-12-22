import { useCallback, useEffect, useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { HomeView } from './components/HomeView';
import { ModuleView } from './components/ModuleView';
import { SearchModal } from './components/SearchModal';
import { Sidebar, type ActiveRoute } from './components/Sidebar';
import { GUIDE_MAP, MODULE_MAP } from './data/course';
import {
  loadBool,
  loadCompletedModules,
  loadTheme,
  saveBool,
  saveCompletedModules,
  saveTheme,
  SIDEBAR_COLLAPSED_KEY,
} from './lib/storage';

function parseHashRoute(): ActiveRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { kind: 'home' };
  const [kind, id] = raw.split('/');
  if (kind === 'module' && id && MODULE_MAP[id]) return { kind: 'module', id };
  if (kind === 'guide' && id && GUIDE_MAP[id]) return { kind: 'guide', id };
  return { kind: 'home' };
}

function routeToHash(r: ActiveRoute): string {
  if (r.kind === 'home') return '#/';
  return `#/${r.kind}/${r.id}`;
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(() => parseHashRoute());
  const [completed, setCompleted] = useState<Set<string>>(() => new Set(loadCompletedModules()));
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    loadBool(SIDEBAR_COLLAPSED_KEY, false),
  );
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = useCallback((r: ActiveRoute) => {
    setRoute(r);
    const target = routeToHash(r);
    if (window.location.hash !== target) {
      window.location.hash = target;
    }
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveCompletedModules([...next]);
      return next;
    });
  }, []);

  const toggleSidebarCollapse = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      saveBool(SIDEBAR_COLLAPSED_KEY, next);
      return next;
    });
  }, []);

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--bg-paper)' }}>
      <Sidebar
        route={route}
        completed={completed}
        theme={theme}
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={toggleSidebarCollapse}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile topbar */}
        <header
          className="lg:hidden sticky top-0 z-30 h-13 px-4 flex items-center justify-between border-b backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-paper) 88%, transparent)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--text-ink)' }}
            aria-label="打开菜单"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate({ kind: 'home' })}
            className="font-editorial font-bold text-[0.98rem] cursor-pointer"
          >
            现代计算复杂性理论
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--text-ink)' }}
            aria-label="搜索"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
        </header>

        <main className="flex-1">
          {route.kind === 'home' ? (
            <HomeView completed={completed} onNavigate={navigate} />
          ) : (
            <ModuleView
              route={route}
              completed={completed}
              onToggleComplete={toggleComplete}
              onNavigate={navigate}
            />
          )}
        </main>
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={navigate}
      />
    </div>
  );
}
