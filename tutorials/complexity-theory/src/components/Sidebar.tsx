import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Compass,
  Map,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { GUIDES, MODULES } from '../data/course';

export type ActiveRoute =
  | { kind: 'home' }
  | { kind: 'module'; id: string }
  | { kind: 'guide'; id: string };

interface SidebarProps {
  route: ActiveRoute;
  completed: Set<string>;
  theme: 'light' | 'dark';
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
  onNavigate: (r: ActiveRoute) => void;
  onOpenSearch: () => void;
  onToggleTheme: () => void;
}

const PHASES = ['地基与验证', '架构与瓶颈', '随机与监督', '平均与边界'] as const;

export function Sidebar({
  route,
  completed,
  theme,
  open,
  collapsed,
  onClose,
  onToggleCollapse,
  onNavigate,
  onOpenSearch,
  onToggleTheme,
}: SidebarProps) {
  const pct = Math.round((completed.size / MODULES.length) * 100);
  const [closedGroups, setClosedGroups] = useState<Set<string>>(() => new Set());

  const toggleGroup = (key: string) => {
    setClosedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const navContent = (
    <div
      className="h-full flex flex-col border-r"
      style={{
        backgroundColor: 'var(--bg-sidebar)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Brand */}
      <div className="px-4 pt-4 pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onNavigate({ kind: 'home' });
              onClose();
            }}
            className="text-left group cursor-pointer min-w-0"
          >
            <div className="flex items-center gap-1.5 mb-0.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-indigo)' }} />
              <span
                className="text-[11px] font-semibold tracking-[0.06em] uppercase"
                style={{ color: 'var(--accent-indigo)' }}
              >
                AI 时代重构版
              </span>
            </div>
            <div
              className="font-editorial font-bold text-[1.05rem] leading-tight group-hover:opacity-80 transition-opacity"
              style={{ color: 'var(--text-ink)' }}
            >
              现代计算复杂性理论
            </div>
          </button>

          {/* Desktop collapse button */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex p-1.5 rounded-lg border hover:opacity-80 transition-opacity cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
            title="折叠左侧课程目录"
            aria-label="折叠左侧课程目录"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1 rounded-md hover:opacity-70 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="关闭侧边栏"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search + theme */}
        <div className="mt-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[0.78rem] transition-colors cursor-pointer min-w-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">搜索定理 / 概念…</span>
            <kbd
              className="ml-auto font-mono-code text-[10px] px-1 rounded border hidden sm:inline shrink-0"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-tertiary)' }}
            >
              ⌘K
            </kbd>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="切换明暗主题"
            title={theme === 'light' ? '切换为暗色主题' : '切换为亮色主题'}
            className="p-1.5 rounded-lg border cursor-pointer hover:opacity-80 shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Progress */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span style={{ color: 'var(--text-secondary)' }}>学习进度</span>
            <span className="font-mono-code font-semibold" style={{ color: 'var(--accent-teal)' }}>
              {completed.size}/{MODULES.length} · {pct}%
            </span>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--border-hairline)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: 'var(--accent-teal)' }}
            />
          </div>
        </div>
      </div>

      {/* Scrollable links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
        <div>
          <button
            type="button"
            onClick={() => {
              onNavigate({ kind: 'home' });
              onClose();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[0.84rem] font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor:
                route.kind === 'home' ? 'var(--accent-indigo-soft)' : 'transparent',
              color: route.kind === 'home' ? 'var(--accent-indigo)' : 'var(--text-ink)',
            }}
          >
            <Map className="w-4 h-4 shrink-0" />
            <span>课程蓝图与依赖图</span>
          </button>
        </div>

        {PHASES.map((phase) => {
          const items = MODULES.filter((m) => m.phase === phase);
          const isGroupClosed = closedGroups.has(phase);
          const doneCount = items.filter((m) => completed.has(m.id)).length;
          return (
            <div key={phase}>
              <button
                type="button"
                onClick={() => toggleGroup(phase)}
                className="w-full px-2 py-1 mb-0.5 rounded-md flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em] cursor-pointer hover:opacity-80 transition-opacity"
                style={{ color: 'var(--text-tertiary)' }}
                aria-expanded={!isGroupClosed}
              >
                <span className="flex items-center gap-1">
                  {isGroupClosed ? (
                    <ChevronRight className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                  {phase}
                </span>
                <span className="font-mono-code text-[10px]">
                  {doneCount}/{items.length}
                </span>
              </button>

              {!isGroupClosed && (
                <div className="space-y-0.5">
                  {items.map((m) => {
                    const isActive = route.kind === 'module' && route.id === m.id;
                    const isDone = completed.has(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onNavigate({ kind: 'module', id: m.id });
                          onClose();
                        }}
                        className="w-full flex items-start gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer"
                        style={{
                          backgroundColor: isActive ? 'var(--accent-indigo-soft)' : 'transparent',
                          color: isActive ? 'var(--accent-indigo)' : 'var(--text-ink)',
                        }}
                      >
                        <span className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckCircle2
                              className="w-3.5 h-3.5"
                              style={{ color: 'var(--accent-teal)' }}
                            />
                          ) : (
                            <Circle
                              className="w-3.5 h-3.5"
                              style={{
                                color: isActive ? 'var(--accent-indigo)' : 'var(--border-strong)',
                              }}
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className="font-mono-code text-[11px] font-bold mr-1.5"
                            style={{
                              color: isActive ? 'var(--accent-indigo)' : 'var(--text-tertiary)',
                            }}
                          >
                            {m.code}
                          </span>
                          <span className="text-[0.83rem] font-medium leading-snug">
                            {m.shortTitle}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <div>
          <button
            type="button"
            onClick={() => toggleGroup('__guides__')}
            className="w-full px-2 py-1 mb-0.5 rounded-md flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em] cursor-pointer hover:opacity-80 transition-opacity"
            style={{ color: 'var(--text-tertiary)' }}
            aria-expanded={!closedGroups.has('__guides__')}
          >
            <span className="flex items-center gap-1">
              {closedGroups.has('__guides__') ? (
                <ChevronRight className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
              工具与参考
            </span>
            <span className="font-mono-code text-[10px]">{GUIDES.length}</span>
          </button>

          {!closedGroups.has('__guides__') && (
            <div className="space-y-0.5">
              {GUIDES.map((g, idx) => {
                const isActive = route.kind === 'guide' && route.id === g.id;
                const Icon = idx === 0 ? Compass : idx === 1 ? Map : BookOpen;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onNavigate({ kind: 'guide', id: g.id });
                      onClose();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-[0.83rem] font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isActive ? 'var(--accent-teal-soft)' : 'transparent',
                      color: isActive ? 'var(--accent-teal)' : 'var(--text-ink)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{g.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      {collapsed ? (
        <div
          className="hidden lg:flex flex-col items-center gap-2 py-3 w-12 shrink-0 sticky top-0 h-screen border-r"
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <button
            type="button"
            onClick={onToggleCollapse}
            title="展开左侧课程目录"
            aria-label="展开左侧课程目录"
            className="p-2 rounded-lg border hover:opacity-80 transition-opacity cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--accent-indigo)',
            }}
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            title="搜索（⌘K）"
            aria-label="搜索"
            className="p-2 rounded-lg border hover:opacity-80 transition-opacity cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'light' ? '切换暗色主题' : '切换亮色主题'}
            aria-label="切换明暗主题"
            className="p-2 rounded-lg border hover:opacity-80 transition-opacity cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      ) : (
        <aside className="hidden lg:block w-[276px] shrink-0 sticky top-0 h-screen">
          {navContent}
        </aside>
      )}

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <div className="relative w-[290px] max-w-[85vw] h-full shadow-xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
