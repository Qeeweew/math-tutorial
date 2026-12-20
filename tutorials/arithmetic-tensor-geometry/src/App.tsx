import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Home,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  X,
} from 'lucide-react';
import type { ChapterId } from './types/course';
import {
  ALL_EXERCISE_IDS,
  ALL_LAB_IDS,
  CHAPTERS,
  PART_META,
  PART_ORDER,
} from './data/courseMeta';
import { useProgress } from './context/ProgressContext';
import HomePage from './pages/HomePage';
import GlossaryPage from './pages/GlossaryPage';

const Chapter0 = lazy(() => import('./chapters/Chapter0'));
const Chapter1 = lazy(() => import('./chapters/Chapter1'));
const Chapter2 = lazy(() => import('./chapters/Chapter2'));
const Chapter3 = lazy(() => import('./chapters/Chapter3'));
const Chapter4 = lazy(() => import('./chapters/Chapter4'));
const Chapter5 = lazy(() => import('./chapters/Chapter5'));
const Chapter6 = lazy(() => import('./chapters/Chapter6'));
const Chapter7 = lazy(() => import('./chapters/Chapter7'));
const Chapter8 = lazy(() => import('./chapters/Chapter8'));
const Chapter9 = lazy(() => import('./chapters/Chapter9'));
const Chapter10 = lazy(() => import('./chapters/Chapter10'));

interface ErrorBoundaryProps {
  resetKey: string;
  onReturnHome: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class ChapterErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || '加载章节模块时发生未知错误。',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured by boundary fallback UI
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl px-6 py-16">
          <div className="rounded-2xl border border-[#FECACA] bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-[#B91C1C]">
              <AlertTriangle className="h-5 w-5" />
              <h2 className="font-serif-sc text-lg font-bold">章节渲染受阻</h2>
            </div>
            <p className="text-sm leading-relaxed text-[#333D4E]">
              当前章节组件未能成功加载。请检查开发构建是否已包含该章节模块，或尝试重新加载。
            </p>
            <div className="rounded-lg bg-[#FEF2F2] px-3 py-2 font-mono-code text-xs text-[#991B1B] break-all">
              {this.state.errorMessage}
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重新尝试
              </button>
              <button
                type="button"
                onClick={this.props.onReturnHome}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1C9BC] bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-[#171C26] hover:border-[#1D4ED8] cursor-pointer"
              >
                <Home className="h-3.5 w-3.5" />
                返回导览首页
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ChapterLoadingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[54rem] px-6 py-12 animate-pulse space-y-6">
      <div className="h-4 w-48 rounded bg-[#E4DFD5]" />
      <div className="h-9 w-3/4 rounded bg-[#DDD6CA]" />
      <div className="h-4 w-2/3 rounded bg-[#E4DFD5]" />
      <div className="h-28 w-full rounded-xl bg-[#EFEAE0]" />
      <div className="space-y-3 pt-4">
        <div className="h-4 w-full rounded bg-[#EFEAE0]" />
        <div className="h-4 w-11/12 rounded bg-[#EFEAE0]" />
        <div className="h-4 w-5/6 rounded bg-[#EFEAE0]" />
      </div>
    </div>
  );
}

const KIND_DOT: Record<'prerequisite' | 'core-theory' | 'application', string> = {
  prerequisite: 'bg-[#2563EB]',
  'core-theory': 'bg-[#0F766E]',
  application: 'bg-[#D97706]',
};

function renderPage(current: ChapterId) {
  switch (current) {
    case 'home':
      return <HomePage />;
    case 'glossary':
      return <GlossaryPage />;
    case 'ch0':
      return <Chapter0 />;
    case 'ch1':
      return <Chapter1 />;
    case 'ch2':
      return <Chapter2 />;
    case 'ch3':
      return <Chapter3 />;
    case 'ch4':
      return <Chapter4 />;
    case 'ch5':
      return <Chapter5 />;
    case 'ch6':
      return <Chapter6 />;
    case 'ch7':
      return <Chapter7 />;
    case 'ch8':
      return <Chapter8 />;
    case 'ch9':
      return <Chapter9 />;
    case 'ch10':
      return <Chapter10 />;
  }
}

export default function App() {
  const {
    currentChapter,
    navigate,
    completedChapters,
    exploredLabs,
    completedExercises,
  } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem('atg-sidebar-open');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    setMobileOpen(false);
  }, [currentChapter]);

  useEffect(() => {
    try {
      window.localStorage.setItem('atg-sidebar-open', String(desktopSidebarOpen));
    } catch {
      // ignore storage errors
    }
  }, [desktopSidebarOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '[' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      setDesktopSidebarOpen((prev) => !prev);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const doneChapters = CHAPTERS.filter((c) => completedChapters[c.id]).length;
  const doneLabs = ALL_LAB_IDS.filter((id) => exploredLabs[id]).length;
  const doneExercises = ALL_EXERCISE_IDS.filter((id) => completedExercises[id]).length;

  const totalItems = CHAPTERS.length + ALL_LAB_IDS.length + ALL_EXERCISE_IDS.length;
  const doneTotal = doneChapters + doneLabs + doneExercises;
  const overallPct = Math.round((doneTotal / totalItems) * 100);

  const activeTitle = (() => {
    if (currentChapter === 'home') return '课程全景导览';
    if (currentChapter === 'glossary') return '术语与符号索引';
    const ch = CHAPTERS.find((c) => c.id === currentChapter);
    return ch ? `第 ${ch.number} 章 · ${ch.title}` : '算术张量几何';
  })();

  const handleSelect = (id: ChapterId) => {
    navigate(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F5F2EB] text-[#171C26]">
      {/* Masthead */}
      <div className="border-b border-[#E4DFD5] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#171C26] font-serif-sc text-lg font-bold text-[#FAF8F4] group-hover:bg-[#1D4ED8]">
              Δ
            </span>
            <div>
              <div className="font-serif-sc text-[15px] font-bold leading-tight text-[#171C26] group-hover:text-[#1D4ED8]">
                算术张量几何
              </div>
              <div className="font-mono-code text-[10.5px] text-[#5F6B7A]">
                Interactive Monograph
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setDesktopSidebarOpen(false)}
            aria-label="隐藏目录"
            title="隐藏目录（快捷键 [）"
            className="hidden lg:inline-flex items-center justify-center rounded-lg p-1.5 text-[#5F6B7A] transition-colors hover:bg-[#E4DFD5] hover:text-[#171C26] cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="关闭侧边导航"
            className="rounded-lg p-1.5 text-[#5F6B7A] hover:bg-[#E4DFD5] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Overall Progress */}
        <div className="mt-4 rounded-xl border border-[#E4DFD5] bg-white p-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#333D4E]">全书学习总进度</span>
            <span className="font-mono-code font-bold text-[#1D4ED8]">{overallPct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#0F766E] transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono-code text-[10.5px] text-[#5F6B7A]">
            <span>章 {doneChapters}/{CHAPTERS.length}</span>
            <span>实验 {doneLabs}/{ALL_LAB_IDS.length}</span>
            <span>习题 {doneExercises}/{ALL_EXERCISE_IDS.length}</span>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav
        aria-label="教材目录"
        className="monograph-scroll flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {/* Top-level Pages */}
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-semibold cursor-pointer ${
              currentChapter === 'home'
                ? 'bg-[#171C26] text-[#FAF8F4]'
                : 'text-[#333D4E] hover:bg-[#EAE4D9]'
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>课程导览与依赖图</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelect('glossary')}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-semibold cursor-pointer ${
              currentChapter === 'glossary'
                ? 'bg-[#171C26] text-[#FAF8F4]'
                : 'text-[#333D4E] hover:bg-[#EAE4D9]'
            }`}
          >
            <BookMarked className="h-4 w-4 shrink-0" />
            <span>术语与符号索引</span>
          </button>
        </div>

        {/* 4 Parts Grouping All Chapters */}
        {PART_ORDER.map((partKey) => {
          const part = PART_META[partKey];
          const partChapters = CHAPTERS.filter((c) => c.part === partKey);
          return (
            <div key={partKey} className="space-y-1">
              <div className="px-3 pb-1 text-[11px] font-bold tracking-wide text-[#5F6B7A]">
                {part.shortLabel}
              </div>
              {partChapters.map((ch) => {
                const isActive = currentChapter === ch.id;
                const isDone = Boolean(completedChapters[ch.id]);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelect(ch.id)}
                    className={`group flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#1D4ED8] shadow-xs ring-1 ring-[#D8E2F3]'
                        : 'text-[#2B3342] hover:bg-[#EAE4D9]/80'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${KIND_DOT[ch.kind]}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`font-mono-code text-[10.5px] font-semibold ${
                            isActive ? 'text-[#1D4ED8]' : 'text-[#5F6B7A]'
                          }`}
                        >
                          第 {ch.number} 章
                        </span>
                        {isDone && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                        )}
                      </div>
                      <div
                        className={`text-[12.5px] leading-snug ${
                          isActive ? 'font-bold text-[#171C26]' : 'font-medium text-[#2B3342]'
                        }`}
                      >
                        {ch.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Legend Footer */}
      <div className="border-t border-[#E4DFD5] px-4 py-3 text-[11px] text-[#5F6B7A] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
            前置
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
            核心
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#D97706]" />
            前沿应用
          </span>
        </div>
        {typeof window !== 'undefined' &&
          window.location.pathname.includes('/arithmetic-tensor-geometry') && (
            <a
              href="../"
              className="flex items-center justify-between rounded-lg border border-[#E4DFD5] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#333D4E] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
            >
              <span>← 返回 Math Tutorials 总目录</span>
            </a>
          )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F4] text-[#171C26]">
      {/* Desktop Sticky Collapsible Sidebar */}
      <aside
        aria-hidden={!desktopSidebarOpen}
        className={`hidden lg:block lg:sticky lg:top-0 lg:h-screen lg:self-start lg:shrink-0 overflow-hidden transition-[width] duration-200 ease-out ${
          desktopSidebarOpen
            ? 'lg:w-76 xl:w-80 border-r border-[#E4DFD5]'
            : 'lg:w-0 border-r-0'
        }`}
      >
        <div className="h-full w-76 xl:w-80">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#171C26]/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[86vw] border-r border-[#E4DFD5] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Desktop Collapsed-Sidebar Top Sticky Bar */}
        {!desktopSidebarOpen && (
          <header className="sticky top-0 z-30 hidden lg:flex items-center justify-between gap-4 border-b border-[#E4DFD5] bg-[#FAF8F4]/95 px-6 py-2.5 backdrop-blur-sm">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen(true)}
                aria-label="展开目录"
                title="展开目录（快捷键 [）"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D8D1C4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171C26] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
              >
                <PanelLeftOpen className="h-3.5 w-3.5" />
                <span>展开目录</span>
              </button>
              <span className="h-4 w-px bg-[#E4DFD5]" />
              <span className="truncate font-serif-sc text-sm font-bold text-[#171C26]">
                {activeTitle}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="font-mono-code text-[11px] text-[#5F6B7A]">
                进度 {overallPct}% · 章 {doneChapters}/{CHAPTERS.length}
              </span>
              <button
                type="button"
                onClick={() => handleSelect('glossary')}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D1C4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#333D4E] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>术语索引</span>
              </button>
            </div>
          </header>
        )}
        {/* Mobile / Tablet Top Sticky Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#E4DFD5] bg-[#FAF8F4]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="打开章节目录"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D8D1C4] bg-white text-[#171C26] hover:border-[#1D4ED8] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="truncate font-serif-sc text-sm font-bold text-[#171C26]">
                {activeTitle}
              </div>
              <div className="font-mono-code text-[10.5px] text-[#5F6B7A]">
                进度 {overallPct}% · 章 {doneChapters}/{CHAPTERS.length}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSelect('glossary')}
            aria-label="术语索引"
            className="inline-flex items-center gap-1 rounded-lg border border-[#D8D1C4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#333D4E] cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
            术语
          </button>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1">
          <ChapterErrorBoundary
            resetKey={currentChapter}
            onReturnHome={() => navigate('home')}
          >
            <Suspense fallback={<ChapterLoadingSkeleton />}>
              {renderPage(currentChapter)}
            </Suspense>
          </ChapterErrorBoundary>
        </main>
      </div>
    </div>
  );
}
