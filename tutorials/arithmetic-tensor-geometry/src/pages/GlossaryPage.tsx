import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Filter, Search, X } from 'lucide-react';
import type { ContentChapterId, GlossaryEntry } from '../types/course';
import { CHAPTERS } from '../data/courseMeta';
import { GLOSSARY, GLOSSARY_CATEGORIES } from '../data/glossary';
import { useProgress } from '../context/ProgressContext';
import { MathTex } from '../components/MathTex';

type CategoryFilter = 'all' | GlossaryEntry['category'];
type ChapterFilter = 'all' | ContentChapterId;

const CATEGORY_ORDER: GlossaryEntry['category'][] = [
  'multilinear',
  'convex-metric',
  'tensor-geometry',
  'complexity',
  'number-theory',
];

export default function GlossaryPage() {
  const { navigate } = useProgress();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [chapter, setChapter] = useState<ChapterFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (chapter !== 'all' && entry.chapterId !== chapter) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.english.toLowerCase().includes(q) ||
        entry.intuition.toLowerCase().includes(q) ||
        entry.formalDefinition.toLowerCase().includes(q) ||
        (entry.symbol?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, category, chapter]);

  const chapterLabelMap = useMemo(() => {
    const map = new Map<ContentChapterId, { number: number; title: string }>();
    for (const c of CHAPTERS) {
      map.set(c.id, { number: c.number, title: c.title });
    }
    return map;
  }, []);

  const hasActiveFilter = query.trim() !== '' || category !== 'all' || chapter !== 'all';

  return (
    <div className="mx-auto w-full max-w-[64rem] px-4 py-8 sm:px-8 sm:py-10 lg:py-12">
      {/* Page Header */}
      <header className="mb-8 border-b border-[#E4DFD5] pb-6">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0F766E] uppercase">
          <BookOpen className="h-4 w-4" />
          Symbol &amp; Terminology Index
        </div>
        <h1 className="font-serif-sc text-2xl font-bold tracking-tight text-[#171C26] sm:text-3xl">
          全书数学术语与核心符号索引
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5F6B7A]">
          收录全书第 0–10 章共 <strong>{GLOSSARY.length}</strong> 条核心概念与定理符号，按主题领域与出场章节实时检索，点击章节标签可直接跳转至对应正文。
        </p>
      </header>

      {/* Filter & Search Bar */}
      <section className="mb-8 rounded-2xl border border-[#E4DFD5] bg-white p-4 sm:p-5 shadow-[0_1px_4px_rgba(23,28,38,0.04)] space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6B7A]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索中文术语、英文名、符号或定义关键词（如 Fekete、CAT(0)、Witt、Schanuel）…"
              className="w-full rounded-xl border border-[#D8D1C4] bg-[#FAF8F4] py-2.5 pl-10 pr-9 text-sm text-[#171C26] placeholder:text-[#86909C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清空搜索词"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F6B7A] hover:text-[#171C26] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Filter className="h-4 w-4 text-[#5F6B7A]" />
            <select
              value={chapter}
              onChange={(e) => setChapter(e.target.value as ChapterFilter)}
              aria-label="按章节筛选"
              className="rounded-xl border border-[#D8D1C4] bg-[#FAF8F4] px-3 py-2.5 text-xs font-medium text-[#171C26] focus:border-[#1D4ED8] focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="all">全部章节 (Ch 0–10)</option>
              {CHAPTERS.map((c) => (
                <option key={c.id} value={c.id}>
                  第 {c.number} 章 · {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                category === 'all'
                  ? 'border-[#171C26] bg-[#171C26] text-white'
                  : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#333D4E] hover:border-[#171C26]'
              }`}
            >
              全部领域 ({GLOSSARY.length})
            </button>
            {CATEGORY_ORDER.map((cat) => {
              const info = GLOSSARY_CATEGORIES[cat];
              const count = GLOSSARY.filter((e) => e.category === cat).length;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                    active
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#333D4E] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                  }`}
                >
                  {info.shortLabel} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5F6B7A]">
            <span className="font-mono-code">
              显示 {filtered.length} / {GLOSSARY.length}
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                  setChapter('all');
                }}
                className="font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                重置筛选
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Glossary Entries Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E4DFD5] bg-white px-6 py-12 text-center">
          <p className="font-serif-sc text-base font-semibold text-[#171C26]">
            未找到匹配的术语或符号
          </p>
          <p className="mt-1 text-xs text-[#5F6B7A]">
            请尝试缩短关键词或重置领域与章节筛选条件。
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((entry) => {
            const catInfo = GLOSSARY_CATEGORIES[entry.category];
            const chInfo = chapterLabelMap.get(entry.chapterId);
            return (
              <article
                key={`${entry.chapterId}-${entry.term}`}
                className="flex flex-col justify-between rounded-xl border border-[#E4DFD5] bg-white p-5 shadow-[0_1px_3px_rgba(23,28,38,0.03)]"
              >
                <div className="space-y-3">
                  {/* Top row: category & chapter jump */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${catInfo.badgeClass}`}
                    >
                      {catInfo.shortLabel}
                    </span>
                    {chInfo && (
                      <button
                        type="button"
                        onClick={() => navigate(entry.chapterId)}
                        className="inline-flex items-center gap-1 rounded-md bg-[#FAF8F4] px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
                      >
                        第 {chInfo.number} 章
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  {/* Term + English + Symbol */}
                  <div>
                    <h2 className="font-serif-sc text-[17px] font-bold text-[#171C26]">
                      {entry.term}
                    </h2>
                    <div className="mt-0.5 text-xs font-medium text-[#5F6B7A]">
                      {entry.english}
                    </div>
                    {entry.symbol && (
                      <div className="mt-2 inline-block rounded-lg border border-[#EFEAE0] bg-[#FAF8F4] px-2.5 py-1 text-sm">
                        <MathTex tex={entry.symbol} />
                      </div>
                    )}
                  </div>

                  {/* Intuition & Formal Definition */}
                  <div className="space-y-2 text-[13.5px] leading-[1.78] text-[#2B3342]">
                    <p>
                      <span className="font-semibold text-[#0F766E]">直观：</span>
                      {entry.intuition}
                    </p>
                    <p>
                      <span className="font-semibold text-[#171C26]">严格定义：</span>
                      {entry.formalDefinition}
                    </p>
                  </div>
                </div>

                {/* Display Formula */}
                {entry.formula && (
                  <div className="mt-3.5 rounded-lg border border-[#EFEAE0] bg-[#FAF8F4] px-3 py-1">
                    <MathTex tex={entry.formula} display />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
