import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Cpu,
  Layers,
  ListTree,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { getGuideContent, getModuleContent } from '../data/content';
import { GUIDE_MAP, MODULES, MODULE_MAP } from '../data/course';
import { extractToc } from '../lib/markdown';
import { loadBool, saveBool, TOC_COLLAPSED_KEY } from '../lib/storage';
import type { TocItem } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import type { ActiveRoute } from './Sidebar';

interface TocGroup {
  item: TocItem;
  children: TocItem[];
}

function groupToc(items: TocItem[]): TocGroup[] {
  const groups: TocGroup[] = [];
  for (const it of items) {
    if (it.level === 2 || groups.length === 0) {
      groups.push({ item: it, children: [] });
    } else {
      groups[groups.length - 1].children.push(it);
    }
  }
  return groups;
}

export function ModuleView({
  route,
  completed,
  onToggleComplete,
  onNavigate,
}: {
  route: { kind: 'module' | 'guide'; id: string };
  completed: Set<string>;
  onToggleComplete: (id: string) => void;
  onNavigate: (r: ActiveRoute) => void;
}) {
  const isModule = route.kind === 'module';
  const moduleMeta = isModule ? MODULE_MAP[route.id] : undefined;
  const guideMeta = !isModule ? GUIDE_MAP[route.id] : undefined;
  const content = isModule ? getModuleContent(route.id) : getGuideContent(route.id);

  const toc = useMemo(() => (content ? extractToc(content) : []), [content]);
  const tocGroups = useMemo(() => groupToc(toc), [toc]);

  const [tocCollapsed, setTocCollapsed] = useState(() => loadBool(TOC_COLLAPSED_KEY, false));
  const [foldedSections, setFoldedSections] = useState<Set<string>>(() => new Set());
  const [activeId, setActiveId] = useState<string>('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const moduleIndex = isModule ? MODULES.findIndex((m) => m.id === route.id) : -1;
  const prevModule = moduleIndex > 0 ? MODULES[moduleIndex - 1] : null;
  const nextModule =
    moduleIndex >= 0 && moduleIndex < MODULES.length - 1 ? MODULES[moduleIndex + 1] : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setFoldedSections(new Set());
    setActiveId(toc[0]?.id ?? '');
    setMobileTocOpen(false);
  }, [route.kind, route.id, toc]);

  useEffect(() => {
    if (toc.length === 0) return;
    const elements = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-72px 0px -70% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc, route.kind, route.id]);

  const toggleTocCollapsed = () => {
    setTocCollapsed((prev) => {
      const next = !prev;
      saveBool(TOC_COLLAPSED_KEY, next);
      return next;
    });
  };

  const toggleSectionFold = (id: string) => {
    setFoldedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const foldAllSections = () => {
    setFoldedSections(
      new Set(tocGroups.filter((g) => g.children.length > 0).map((g) => g.item.id)),
    );
  };

  const expandAllSections = () => setFoldedSections(new Set());

  const scrollToHeading = (id: string) => {
    setActiveId(id);
    setMobileTocOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isDone = isModule && completed.has(route.id);
  const hasAnyChildren = tocGroups.some((g) => g.children.length > 0);
  const allFolded =
    hasAnyChildren &&
    tocGroups.filter((g) => g.children.length > 0).every((g) => foldedSections.has(g.item.id));

  const renderTocTree = () => (
    <ul className="space-y-1 m-0 p-0 list-none">
      {tocGroups.map((group) => {
        const isFolded = foldedSections.has(group.item.id);
        const isParentActive = activeId === group.item.id;
        return (
          <li key={group.item.id}>
            <div className="flex items-start gap-1">
              {group.children.length > 0 ? (
                <button
                  type="button"
                  onClick={() => toggleSectionFold(group.item.id)}
                  aria-label={isFolded ? '展开子节' : '折叠子节'}
                  aria-expanded={!isFolded}
                  className="mt-0.5 p-0.5 rounded hover:opacity-80 cursor-pointer shrink-0"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {isFolded ? (
                    <ChevronRight className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              ) : (
                <span className="w-4.5 shrink-0" />
              )}
              <button
                type="button"
                onClick={() => scrollToHeading(group.item.id)}
                className="flex-1 text-left py-0.5 text-[0.81rem] font-medium leading-snug rounded px-1 transition-colors cursor-pointer hover:opacity-100"
                style={{
                  color: isParentActive ? 'var(--accent-indigo)' : 'var(--text-secondary)',
                  backgroundColor: isParentActive ? 'var(--accent-indigo-soft)' : 'transparent',
                }}
              >
                {group.item.text.replace(/\$/g, '')}
              </button>
            </div>

            {group.children.length > 0 && !isFolded && (
              <ul
                className="ml-5 mt-0.5 mb-1 pl-2.5 space-y-0.5 list-none border-l"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                {group.children.map((sub) => {
                  const isSubActive = activeId === sub.id;
                  return (
                    <li key={sub.id}>
                      <button
                        type="button"
                        onClick={() => scrollToHeading(sub.id)}
                        className="w-full text-left py-0.5 px-1 rounded text-[0.76rem] leading-snug transition-colors cursor-pointer hover:opacity-100"
                        style={{
                          color: isSubActive ? 'var(--accent-indigo)' : 'var(--text-tertiary)',
                          backgroundColor: isSubActive
                            ? 'var(--accent-indigo-soft)'
                            : 'transparent',
                          fontWeight: isSubActive ? 600 : 400,
                        }}
                      >
                        {sub.text.replace(/\$/g, '')}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="max-w-[1260px] mx-auto px-5 sm:px-8 py-8 sm:py-10 flex justify-center gap-10">
      {/* Main reading column */}
      <article className="min-w-0 flex-1 max-w-[840px]">
        {/* Header */}
        <header
          className="pb-6 mb-8 border-b space-y-3"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {moduleMeta && (
                <span
                  className="font-mono-code text-[11.5px] font-bold px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'var(--accent-indigo-soft)',
                    color: 'var(--accent-indigo)',
                  }}
                >
                  {moduleMeta.code} · {moduleMeta.phase}
                </span>
              )}
              {guideMeta && (
                <span
                  className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'var(--accent-teal-soft)',
                    color: 'var(--accent-teal)',
                  }}
                >
                  {guideMeta.badge}
                </span>
              )}
            </div>

            {isModule && (
              <button
                type="button"
                onClick={() => onToggleComplete(route.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[0.8rem] font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: isDone ? 'var(--accent-teal-soft)' : 'var(--bg-surface)',
                  borderColor: isDone ? 'var(--accent-teal)' : 'var(--border-strong)',
                  color: isDone ? 'var(--accent-teal)' : 'var(--text-secondary)',
                }}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Circle className="w-3.5 h-3.5" />
                )}
                {isDone ? '已掌握本模块' : '标记为已掌握'}
              </button>
            )}
          </div>

          <h1
            className="font-editorial text-[1.95rem] sm:text-[2.4rem] font-bold leading-[1.2] tracking-[-0.02em] m-0"
            style={{ color: 'var(--text-ink)' }}
          >
            {moduleMeta?.title ?? guideMeta?.title ?? route.id}
          </h1>

          <p className="text-[1.02rem] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
            {moduleMeta?.subtitle ?? guideMeta?.subtitle}
          </p>

          {moduleMeta && (
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.82rem]">
              <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--accent-plum)' }}>
                <Layers className="w-3.5 h-3.5" />
                <strong>证明原语：</strong>
                {moduleMeta.proofPrimitive}
              </span>
              <span className="inline-flex items-center gap-1.5 flex-wrap" style={{ color: 'var(--accent-teal)' }}>
                <Cpu className="w-3.5 h-3.5" />
                <strong>AI 焦点：</strong>
                {moduleMeta.aiFocus.join(' · ')}
              </span>
            </div>
          )}

          {/* Collapsible inline TOC for screens < xl */}
          {toc.length > 0 && (
            <div
              className="xl:hidden mt-4 rounded-xl border overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <button
                type="button"
                onClick={() => setMobileTocOpen((v) => !v)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-[0.82rem] font-semibold cursor-pointer"
                style={{ color: 'var(--text-ink)' }}
                aria-expanded={mobileTocOpen}
              >
                <span className="inline-flex items-center gap-2">
                  <ListTree className="w-4 h-4" style={{ color: 'var(--accent-indigo)' }} />
                  本页目录（{tocGroups.length} 节）
                </span>
                {mobileTocOpen ? (
                  <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
                ) : (
                  <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
                )}
              </button>
              {mobileTocOpen && (
                <div
                  className="px-3 pb-3 pt-1 border-t max-h-[50vh] overflow-y-auto"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  {renderTocTree()}
                </div>
              )}
            </div>
          )}
        </header>

        {/* Body */}
        {content ? (
          <MarkdownRenderer markdown={content} />
        ) : (
          <div
            className="rounded-2xl border border-dashed p-10 text-center text-[0.94rem]"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            本模块讲义内容尚未生成。
          </div>
        )}

        {/* Footer nav */}
        {isModule && (
          <footer
            className="mt-12 pt-6 border-t grid sm:grid-cols-2 gap-4"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            {prevModule ? (
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'module', id: prevModule.id })}
                className="text-left rounded-xl border p-4 cursor-pointer hover:opacity-85 transition-opacity"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div
                  className="text-[11px] font-medium flex items-center gap-1 mb-1"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  <ArrowLeft className="w-3 h-3" /> 上一模块
                </div>
                <div className="font-editorial font-bold text-[0.98rem]">
                  {prevModule.code}：{prevModule.shortTitle}
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextModule ? (
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'module', id: nextModule.id })}
                className="text-right rounded-xl border p-4 cursor-pointer hover:opacity-85 transition-opacity"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div
                  className="text-[11px] font-medium flex items-center justify-end gap-1 mb-1"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  下一模块 <ArrowRight className="w-3 h-3" />
                </div>
                <div className="font-editorial font-bold text-[0.98rem]">
                  {nextModule.code}：{nextModule.shortTitle}
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'guide', id: 'complexity-atlas' })}
                className="text-right rounded-xl border p-4 cursor-pointer hover:opacity-85 transition-opacity"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div
                  className="text-[11px] font-medium flex items-center justify-end gap-1 mb-1"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  继续查阅 <ArrowRight className="w-3 h-3" />
                </div>
                <div className="font-editorial font-bold text-[0.98rem]">
                  AI 时代复杂性类全景图谱
                </div>
              </button>
            )}
          </footer>
        )}
      </article>

      {/* Right sticky collapsible TOC (xl+) */}
      {toc.length > 0 && (
        <aside className={`hidden xl:block shrink-0 ${tocCollapsed ? 'w-10' : 'w-[252px]'}`}>
          {tocCollapsed ? (
            <div className="sticky top-8 flex flex-col items-center">
              <button
                type="button"
                onClick={toggleTocCollapsed}
                title="展开本页目录"
                aria-label="展开本页目录"
                className="p-2 rounded-lg border hover:opacity-80 transition-opacity cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--accent-indigo)',
                }}
              >
                <PanelRightOpen className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div
              className="sticky top-8 rounded-xl border p-3.5 max-h-[calc(100vh-4rem)] overflow-y-auto"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div
                className="flex items-center justify-between gap-2 pb-2 mb-2 border-b"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.08em] inline-flex items-center gap-1.5"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  <ListTree className="w-3.5 h-3.5" />
                  本页目录
                </span>
                <div className="flex items-center gap-1">
                  {hasAnyChildren && (
                    <button
                      type="button"
                      onClick={allFolded ? expandAllSections : foldAllSections}
                      className="text-[10.5px] px-1.5 py-0.5 rounded hover:opacity-80 cursor-pointer"
                      style={{
                        color: 'var(--text-secondary)',
                        backgroundColor: 'var(--bg-muted)',
                      }}
                    >
                      {allFolded ? '展开' : '折叠'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={toggleTocCollapsed}
                    title="收起本页目录"
                    aria-label="收起本页目录"
                    className="p-1 rounded hover:opacity-80 cursor-pointer"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    <PanelRightClose className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {renderTocTree()}
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
