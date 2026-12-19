import { useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  EyeOff,
  FileWarning,
  FlaskConical,
  GitBranch,
  GraduationCap,
  HelpCircle,
  Layers,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type {
  ContentChapterId,
  GuidedProofStep,
  ProofNode,
  RigorBadge,
} from '../types/course';
import { CHAPTERS, getChapterMeta } from '../data/courseMeta';
import { useProgress } from '../context/ProgressContext';
import { MathTex } from './MathTex';

const KIND_BADGE: Record<
  'prerequisite' | 'core-theory' | 'application',
  { label: string; className: string }
> = {
  prerequisite: {
    label: '前置基石',
    className: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  },
  'core-theory': {
    label: '核心理论',
    className: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
  },
  application: {
    label: '前沿应用',
    className: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
};

export function ChapterLayout({
  chapterId,
  children,
}: {
  chapterId: ContentChapterId;
  children: ReactNode;
}) {
  const meta = getChapterMeta(chapterId);
  const {
    navigate,
    completedChapters,
    toggleChapterComplete,
    exploredLabs,
    completedExercises,
  } = useProgress();

  const idx = CHAPTERS.findIndex((c) => c.id === chapterId);
  const prevChapter = idx > 0 ? CHAPTERS[idx - 1] : null;
  const nextChapter = idx >= 0 && idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

  const isDone = Boolean(completedChapters[chapterId]);
  const exploredCount = meta.labIds.filter((id) => exploredLabs[id]).length;
  const solvedCount = meta.exerciseIds.filter((id) => completedExercises[id]).length;
  const kindStyle = KIND_BADGE[meta.kind];

  return (
    <article className="mx-auto w-full max-w-[54rem] px-4 py-8 sm:px-8 sm:py-10 lg:py-12">
      {/* Editorial Chapter Masthead */}
      <header className="mb-10 border-b border-[#E4DFD5] pb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="text-[#5F6B7A]">{meta.partLabel}</span>
          <span className="text-[#D1C9BC]">·</span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium ${kindStyle.className}`}
          >
            {kindStyle.label}
          </span>
          <span className="inline-flex items-center gap-1 text-[#5F6B7A]">
            <Clock className="h-3.5 w-3.5" />
            约 {meta.readTimeMinutes} 分钟
          </span>
        </div>

        <div className="mb-2 flex items-baseline gap-3">
          <span className="font-mono-code text-sm font-semibold tracking-wider text-[#1D4ED8] uppercase">
            CHAPTER {String(meta.number).padStart(2, '0')}
          </span>
          <span className="h-px flex-1 bg-[#E4DFD5]" />
        </div>

        <h1 className="font-serif-sc text-2xl font-bold tracking-tight text-[#171C26] sm:text-3xl lg:text-[2.15rem] lg:leading-[1.28]">
          第 {meta.number} 章 · {meta.title}
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-[#4B5563]">{meta.subtitle}</p>

        {/* Core Question + Prerequisites + Progress */}
        <div className="mt-6 rounded-xl border border-[#E4DFD5] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(23,28,38,0.03)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1D4ED8] uppercase">
                <Compass className="h-3.5 w-3.5" />
                本章核心问题
              </div>
              <p className="text-[14.5px] leading-relaxed font-medium text-[#171C26]">
                {meta.coreQuestion}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleChapterComplete(chapterId)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                isDone
                  ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                  : 'border-[#D1C9BC] bg-[#FAF8F4] text-[#333D4E] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
              }`}
            >
              {isDone ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  已学完本章
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  标记已学完
                </>
              )}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAE0] pt-3.5 text-xs text-[#5F6B7A]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium text-[#333D4E]">先修要求：</span>
              {meta.prerequisites.map((p) => (
                <span
                  key={p}
                  className="rounded-md bg-[#F3EFE7] px-2 py-0.5 text-[#333D4E]"
                >
                  {p}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 font-mono-code">
              <span>
                实验 {exploredCount}/{meta.labIds.length}
              </span>
              <span className="text-[#D1C9BC]">|</span>
              <span>
                习题 {solvedCount}/{meta.exerciseIds.length}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Chapter Body */}
      <div className="space-y-12">{children}</div>

      {/* Chapter Footer Navigation */}
      <footer className="mt-14 border-t border-[#E4DFD5] pt-8">
        <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E4DFD5] bg-[#F3EFE7]/70 p-4 sm:flex-row sm:items-center">
          <div className="text-sm text-[#333D4E]">
            <span className="font-semibold text-[#171C26]">学习进度记录：</span>
            实验已探索 {exploredCount}/{meta.labIds.length}，习题已掌握 {solvedCount}/
            {meta.exerciseIds.length}
          </div>
          <button
            type="button"
            onClick={() => toggleChapterComplete(chapterId)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              isDone
                ? 'border-[#0F766E] bg-[#0F766E] text-white'
                : 'border-[#171C26] bg-[#171C26] text-white hover:bg-[#1D4ED8] hover:border-[#1D4ED8]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isDone ? '本章已标记完成（点击取消）' : '标记第 ' + meta.number + ' 章已学完'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {prevChapter ? (
            <button
              type="button"
              onClick={() => navigate(prevChapter.id)}
              className="group flex items-center gap-3 rounded-xl border border-[#E4DFD5] bg-white p-4 text-left hover:border-[#1D4ED8] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-[#5F6B7A] group-hover:text-[#1D4ED8]" />
              <div className="min-w-0">
                <div className="text-xs text-[#5F6B7A]">上一章</div>
                <div className="truncate font-serif-sc text-sm font-semibold text-[#171C26] group-hover:text-[#1D4ED8]">
                  第 {prevChapter.number} 章 · {prevChapter.title}
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('home')}
              className="group flex items-center gap-3 rounded-xl border border-[#E4DFD5] bg-white p-4 text-left hover:border-[#1D4ED8] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-[#5F6B7A] group-hover:text-[#1D4ED8]" />
              <div className="min-w-0">
                <div className="text-xs text-[#5F6B7A]">返回</div>
                <div className="truncate font-serif-sc text-sm font-semibold text-[#171C26] group-hover:text-[#1D4ED8]">
                  课程全景导览首页
                </div>
              </div>
            </button>
          )}

          {nextChapter ? (
            <button
              type="button"
              onClick={() => navigate(nextChapter.id)}
              className="group flex items-center justify-end gap-3 rounded-xl border border-[#E4DFD5] bg-white p-4 text-right hover:border-[#1D4ED8] cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs text-[#5F6B7A]">下一章</div>
                <div className="truncate font-serif-sc text-sm font-semibold text-[#171C26] group-hover:text-[#1D4ED8]">
                  第 {nextChapter.number} 章 · {nextChapter.title}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#5F6B7A] group-hover:text-[#1D4ED8]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('glossary')}
              className="group flex items-center justify-end gap-3 rounded-xl border border-[#E4DFD5] bg-white p-4 text-right hover:border-[#0F766E] cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs text-[#5F6B7A]">全书参考</div>
                <div className="truncate font-serif-sc text-sm font-semibold text-[#171C26] group-hover:text-[#0F766E]">
                  浏览全书术语与符号索引
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#5F6B7A] group-hover:text-[#0F766E]" />
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

export function Section({
  id,
  number,
  title,
  subtitle,
  children,
}: {
  id?: string;
  number?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-5 border-b border-[#E4DFD5] pb-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          {number && (
            <span className="font-mono-code text-sm font-semibold text-[#1D4ED8]">
              §{number}
            </span>
          )}
          <h2 className="font-serif-sc text-xl font-bold tracking-tight text-[#171C26] sm:text-2xl">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="mt-1.5 text-sm leading-relaxed text-[#5F6B7A]">{subtitle}</p>
        )}
      </div>
      <div className="monograph-prose space-y-5">{children}</div>
    </section>
  );
}

export function PrerequisiteBox({
  title,
  tag = '大一高数/线代衔接',
  defaultOpen = false,
  children,
}: {
  title: string;
  tag?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-[#DDD6CA] bg-[#F5F2EB]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#EFEAE0]/80 cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-[#1D4ED8] border border-[#D8E2F3]">
            <GraduationCap className="h-3.5 w-3.5" />
            {tag}
          </span>
          <span className="font-serif-sc text-[15px] font-semibold text-[#171C26]">
            {title}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5F6B7A] shrink-0">
          {open ? '收起复习' : '展开复习'}
          {open ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </span>
      </button>
      {open && (
        <div className="border-t border-[#E4DFD5] bg-[#FAF8F4] px-5 py-4 text-[14.5px] leading-[1.8] text-[#2B3342] space-y-3">
          {children}
        </div>
      )}
    </div>
  );
}

const THEOREM_STYLES: Record<
  'definition' | 'theorem' | 'lemma' | 'proposition' | 'corollary' | 'remark' | 'counterexample',
  { label: string; border: string; headerBg: string; labelColor: string }
> = {
  definition: {
    label: '定义',
    border: 'border-l-[#0F766E]',
    headerBg: 'bg-[#F0FDFA]/70',
    labelColor: 'text-[#0F766E]',
  },
  theorem: {
    label: '定理',
    border: 'border-l-[#1D4ED8]',
    headerBg: 'bg-[#EFF6FF]/75',
    labelColor: 'text-[#1D4ED8]',
  },
  lemma: {
    label: '引理',
    border: 'border-l-[#3730A3]',
    headerBg: 'bg-[#EEF2FF]/75',
    labelColor: 'text-[#3730A3]',
  },
  proposition: {
    label: '命题',
    border: 'border-l-[#0369A1]',
    headerBg: 'bg-[#F0F9FF]/75',
    labelColor: 'text-[#0369A1]',
  },
  corollary: {
    label: '推论',
    border: 'border-l-[#0D9488]',
    headerBg: 'bg-[#F0FDFA]/65',
    labelColor: 'text-[#0D9488]',
  },
  remark: {
    label: '注记',
    border: 'border-l-[#64748B]',
    headerBg: 'bg-[#F3EFE7]/85',
    labelColor: 'text-[#475569]',
  },
  counterexample: {
    label: '反例',
    border: 'border-l-[#B91C1C]',
    headerBg: 'bg-[#FEF2F2]/75',
    labelColor: 'text-[#B91C1C]',
  },
};

const RIGOR_BADGE_META: Record<
  RigorBadge,
  { label: string; className: string; icon: 'book' | 'shield' | 'file' }
> = {
  classical: {
    label: '经典已确立数学',
    className: 'bg-[#F3EFE7] text-[#333D4E] border-[#DDD6CA]',
    icon: 'book',
  },
  'preprint-lean': {
    label: 'openai/math 预印本 · Lean 顶层已形式化',
    className: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    icon: 'shield',
  },
  'preprint-raw': {
    label: 'openai/math 预印本 · 原始手稿/未形式化',
    className: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    icon: 'file',
  },
};

export function TheoremBox({
  kind,
  title,
  source,
  badge = 'classical',
  children,
  proof,
  proofTitle = '展开严谨证明与推导',
}: {
  kind:
    | 'definition'
    | 'theorem'
    | 'lemma'
    | 'proposition'
    | 'corollary'
    | 'remark'
    | 'counterexample';
  title: string;
  source?: string;
  badge?: RigorBadge;
  children: ReactNode;
  proof?: ReactNode;
  proofTitle?: string;
}) {
  const [showProof, setShowProof] = useState(false);
  const style = THEOREM_STYLES[kind];
  const badgeInfo = RIGOR_BADGE_META[badge];

  return (
    <div
      className={`my-6 overflow-hidden rounded-xl border border-[#E4DFD5] border-l-4 ${style.border} bg-white shadow-[0_1px_3px_rgba(23,28,38,0.04)]`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] px-5 py-3 ${style.headerBg}`}
      >
        <div className="flex flex-wrap items-baseline gap-2">
          <span className={`font-serif-sc text-sm font-bold tracking-wide ${style.labelColor}`}>
            {style.label}
          </span>
          <span className="font-serif-sc text-[15.5px] font-bold text-[#171C26]">
            {title}
          </span>
          {source && (
            <span className="font-mono-code text-xs text-[#5F6B7A]">[{source}]</span>
          )}
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeInfo.className}`}
        >
          {badgeInfo.icon === 'book' && <BookOpen className="h-3 w-3" />}
          {badgeInfo.icon === 'shield' && <ShieldCheck className="h-3 w-3" />}
          {badgeInfo.icon === 'file' && <FileWarning className="h-3 w-3" />}
          {badgeInfo.label}
        </span>
      </div>

      <div className="px-5 py-4 text-[15px] leading-[1.82] text-[#1F2633] space-y-3">
        {children}
      </div>

      {proof && (
        <div className="border-t border-[#EFEAE0] bg-[#FAF8F4]/70">
          <button
            type="button"
            onClick={() => setShowProof((v) => !v)}
            aria-expanded={showProof}
            className="flex w-full items-center justify-between px-5 py-2.5 text-left text-xs font-semibold text-[#333D4E] hover:bg-[#F3EFE7] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              {showProof ? (
                <ChevronDown className="h-3.5 w-3.5 text-[#1D4ED8]" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-[#1D4ED8]" />
              )}
              {showProof ? '收起证明' : proofTitle}
            </span>
            <span className="font-mono-code text-[11px] text-[#5F6B7A]">Proof</span>
          </button>
          {showProof && (
            <div className="border-t border-[#E4DFD5] bg-[#FAF8F4] px-5 py-4 text-[14.5px] leading-[1.82] text-[#2B3342] space-y-3">
              {proof}
              <div className="flex justify-end pt-1 font-serif-sc text-sm text-[#5F6B7A]">
                ∎
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function GuidedProof({
  title,
  subtitle,
  steps,
}: {
  title: string;
  subtitle?: string;
  steps: GuidedProofStep[];
}) {
  const total = steps.length;
  const [revealedCount, setRevealedCount] = useState(() => (total > 0 ? 1 : 0));

  if (total === 0) return null;

  const isComplete = revealedCount >= total;
  const progressPct = Math.round((revealedCount / total) * 100);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-[#D8E2F3] bg-white shadow-[0_2px_10px_-4px_rgba(29,78,216,0.08)]">
      {/* Header */}
      <div className="border-b border-[#E4DFD5] bg-[#F8FAFC] px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] border border-[#BFDBFE]">
                <Layers className="h-3 w-3" />
                交互式分步推导
              </span>
              <span className="font-mono-code text-xs font-semibold text-[#1D4ED8]">
                {revealedCount} / {total}
              </span>
            </div>
            <h3 className="font-serif-sc text-[16.5px] font-bold text-[#171C26]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs leading-relaxed text-[#5F6B7A]">{subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isComplete}
              onClick={() => setRevealedCount((c) => Math.min(total, c + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:bg-[#94A3B8] cursor-pointer"
            >
              推进一步 (Next Step)
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={isComplete}
              onClick={() => setRevealedCount(total)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D1C9BC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#333D4E] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              显示全部步骤
            </button>
            <button
              type="button"
              disabled={revealedCount <= 1}
              onClick={() => setRevealedCount(1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D1C9BC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#5F6B7A] hover:border-[#171C26] hover:text-[#171C26] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              收起重置
            </button>
          </div>
        </div>

        {/* Thin progress bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E4DFD5]">
          <div
            className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Revealed Steps */}
      <div className="divide-y divide-[#EFEAE0] px-5 py-2">
        {steps.slice(0, revealedCount).map((step, index) => {
          const isLatest = index === revealedCount - 1;
          return (
            <div
              key={`${step.label}-${index}`}
              className={`py-4 ${isLatest && revealedCount > 1 ? 'bg-[#FAF8F4]/50 -mx-5 px-5' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono-code text-xs font-semibold ${
                    isLatest
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                  }`}
                >
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif-sc text-sm font-bold text-[#171C26]">
                      {step.label}
                    </span>
                  </div>
                  <div className="text-[14.5px] leading-[1.8] text-[#1F2633]">
                    {step.claim}
                  </div>
                  {step.formula && (
                    <div className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] px-3 py-1.5">
                      <MathTex tex={step.formula} display />
                    </div>
                  )}
                  <div className="rounded-md border-l-2 border-[#0F766E] bg-[#F0FDFA]/60 px-3 py-2 text-[13.5px] leading-relaxed text-[#2B3A39]">
                    <span className="font-semibold text-[#0F766E]">推导依据：</span>
                    {step.reason}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EFEAE0] bg-[#FAF8F4] px-5 py-2.5 text-xs text-[#5F6B7A]">
        {isComplete ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0F766E]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            全部 {total} 步推导已展开 ∎
          </span>
        ) : (
          <span>
            尚余 {total - revealedCount} 步待展开——尝试先在脑中推演下一步，再点击「推进一步」。
          </span>
        )}
        {!isComplete && (
          <button
            type="button"
            onClick={() => setRevealedCount((c) => Math.min(total, c + 1))}
            className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            展开第 {revealedCount + 1} 步 →
          </button>
        )}
      </div>
    </div>
  );
}

const CALLOUT_STYLES: Record<
  'intuition' | 'warning' | 'rigor' | 'bridge',
  {
    bg: string;
    border: string;
    titleColor: string;
    badge: string;
  }
> = {
  intuition: {
    bg: 'bg-[#EFF6FF]/65',
    border: 'border-[#BFDBFE]',
    titleColor: 'text-[#1E40AF]',
    badge: '结构直觉',
  },
  warning: {
    bg: 'bg-[#FEF2F2]/75',
    border: 'border-[#FECACA]',
    titleColor: 'text-[#B91C1C]',
    badge: '误区警示',
  },
  rigor: {
    bg: 'bg-[#FFFBEB]/80',
    border: 'border-[#FDE68A]',
    titleColor: 'text-[#B45309]',
    badge: '严谨边界',
  },
  bridge: {
    bg: 'bg-[#F0FDFA]/75',
    border: 'border-[#99F6E4]',
    titleColor: 'text-[#0F766E]',
    badge: '跨章桥梁',
  },
};

export function Callout({
  type = 'intuition',
  title,
  children,
}: {
  type?: 'intuition' | 'warning' | 'rigor' | 'bridge';
  title: string;
  children: ReactNode;
}) {
  const style = CALLOUT_STYLES[type];

  return (
    <aside
      className={`my-5 rounded-xl border ${style.border} ${style.bg} px-5 py-4 text-[14.5px] leading-[1.8] text-[#242B38]`}
    >
      <div className={`mb-1.5 flex items-center gap-2 font-semibold ${style.titleColor}`}>
        {type === 'intuition' && <Lightbulb className="h-4 w-4 shrink-0" />}
        {type === 'warning' && <AlertTriangle className="h-4 w-4 shrink-0" />}
        {type === 'rigor' && <ShieldCheck className="h-4 w-4 shrink-0" />}
        {type === 'bridge' && <GitBranch className="h-4 w-4 shrink-0" />}
        <span className="font-serif-sc text-[15px]">{title}</span>
      </div>
      <div className="space-y-2">{children}</div>
    </aside>
  );
}

export function InteractiveLab({
  id,
  title,
  subtitle,
  tasks,
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  tasks?: string[];
  children: ReactNode;
}) {
  const { exploredLabs, markLabExplored } = useProgress();
  const isExplored = Boolean(exploredLabs[id]);

  const handleInteract = () => {
    if (!isExplored) {
      markLabExplored(id);
    }
  };

  return (
    <div
      id={id}
      className="my-8 overflow-hidden rounded-2xl border border-[#D8D1C4] bg-white shadow-[0_4px_20px_-8px_rgba(23,28,38,0.08)]"
    >
      <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#0F766E] to-[#1D4ED8]" />
      <div className="border-b border-[#EFEAE0] bg-[#FAF8F4] px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] border border-[#BFDBFE]">
                <FlaskConical className="h-3 w-3" />
                互动数学实验室
              </span>
              <span className="font-mono-code text-[11px] text-[#5F6B7A]">{id}</span>
            </div>
            <h3 className="font-serif-sc text-lg font-bold text-[#171C26]">{title}</h3>
            {subtitle && (
              <p className="mt-1 text-xs leading-relaxed text-[#5F6B7A]">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => markLabExplored(id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
              isExplored
                ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#D1C9BC] bg-white text-[#5F6B7A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isExplored ? '已探索记录' : '操作实验以自动记录'}
          </button>
        </div>

        {tasks && tasks.length > 0 && (
          <div className="mt-3.5 rounded-lg border border-[#E4DFD5] bg-white px-4 py-3">
            <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#5F6B7A] uppercase">
              探索目标
            </div>
            <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#333D4E]">
              {tasks.map((task, idx) => (
                <li key={idx}>{task}</li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div
        className="p-5 sm:p-6"
        onPointerDown={handleInteract}
        onChange={handleInteract}
        onKeyDown={handleInteract}
      >
        {children}
      </div>
    </div>
  );
}

const NODE_ACCENT_STYLES: Record<
  NonNullable<ProofNode['accent']>,
  { active: string; idle: string; badge: string }
> = {
  blue: {
    active: 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A] ring-2 ring-[#1D4ED8]/20',
    idle: 'border-[#E4DFD5] bg-white text-[#333D4E] hover:border-[#93C5FD]',
    badge: 'bg-[#1D4ED8] text-white',
  },
  emerald: {
    active: 'border-[#0F766E] bg-[#F0FDFA] text-[#115E59] ring-2 ring-[#0F766E]/20',
    idle: 'border-[#E4DFD5] bg-white text-[#333D4E] hover:border-[#5EEAD4]',
    badge: 'bg-[#0F766E] text-white',
  },
  amber: {
    active: 'border-[#B45309] bg-[#FFFBEB] text-[#92400E] ring-2 ring-[#B45309]/20',
    idle: 'border-[#E4DFD5] bg-white text-[#333D4E] hover:border-[#FCD34D]',
    badge: 'bg-[#B45309] text-white',
  },
  rose: {
    active: 'border-[#B91C1C] bg-[#FEF2F2] text-[#991B1B] ring-2 ring-[#B91C1C]/20',
    idle: 'border-[#E4DFD5] bg-white text-[#333D4E] hover:border-[#FCA5A5]',
    badge: 'bg-[#B91C1C] text-white',
  },
  slate: {
    active: 'border-[#334155] bg-[#F1F5F9] text-[#0F172A] ring-2 ring-[#334155]/20',
    idle: 'border-[#E4DFD5] bg-white text-[#333D4E] hover:border-[#94A3B8]',
    badge: 'bg-[#334155] text-white',
  },
};

export function ProofMap({
  title,
  nodes,
}: {
  title: string;
  nodes: ProofNode[];
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (nodes.length === 0) return null;

  const safeIndex = Math.min(selectedIndex, nodes.length - 1);
  const current = nodes[safeIndex];
  const currentAccent = NODE_ACCENT_STYLES[current.accent ?? 'blue'];

  return (
    <div className="my-7 overflow-hidden rounded-xl border border-[#E4DFD5] bg-white shadow-[0_1px_4px_rgba(23,28,38,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] bg-[#FAF8F4] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-[#1D4ED8]" />
          <h3 className="font-serif-sc text-[15.5px] font-bold text-[#171C26]">{title}</h3>
        </div>
        <span className="font-mono-code text-xs text-[#5F6B7A]">
          步骤 {safeIndex + 1} / {nodes.length} · 点击节点检视细节
        </span>
      </div>

      {/* Node Chain */}
      <div className="border-b border-[#EFEAE0] bg-[#FAF8F4]/40 px-4 py-4">
        <div className="flex flex-wrap items-center gap-2">
          {nodes.map((node, idx) => {
            const accent = NODE_ACCENT_STYLES[node.accent ?? 'blue'];
            const isSelected = idx === safeIndex;
            return (
              <div key={node.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium cursor-pointer ${
                    isSelected ? accent.active : accent.idle
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono-code text-[11px] font-semibold ${
                      isSelected ? accent.badge : 'bg-[#F3EFE7] text-[#333D4E]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="max-w-[13rem] leading-snug">{node.title}</span>
                </button>
                {idx < nodes.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Node Detail */}
      <div className="px-5 py-5">
        <div className="mb-2 flex items-center gap-2">
          <span
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono-code text-xs font-bold ${currentAccent.badge}`}
          >
            {safeIndex + 1}
          </span>
          <h4 className="font-serif-sc text-base font-bold text-[#171C26]">
            {current.title}
          </h4>
        </div>

        <p className="text-[14.5px] leading-[1.8] text-[#242B38]">{current.summary}</p>

        {current.formula && (
          <div className="my-3 rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] px-3 py-1.5">
            <MathTex tex={current.formula} display />
          </div>
        )}

        {current.detail && (
          <div className="mt-3 border-t border-[#EFEAE0] pt-3 text-[14px] leading-[1.8] text-[#333D4E] space-y-2">
            {current.detail}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-[#EFEAE0] pt-3 text-xs">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 font-medium text-[#5F6B7A] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            上一步
          </button>
          <button
            type="button"
            disabled={safeIndex === nodes.length - 1}
            onClick={() => setSelectedIndex((i) => Math.min(nodes.length - 1, i + 1))}
            className="inline-flex items-center gap-1 font-medium text-[#1D4ED8] hover:underline disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            下一步
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

const DIFFICULTY_META: Record<
  'basic' | 'intermediate' | 'challenge',
  { label: string; className: string }
> = {
  basic: {
    label: '基础巩固',
    className: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
  },
  intermediate: {
    label: '进阶推导',
    className: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  },
  challenge: {
    label: '研究挑战',
    className: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
};

export function ExerciseCard({
  id,
  number,
  difficulty = 'basic',
  title,
  prompt,
  hint,
  solution,
}: {
  id: string;
  number: number;
  difficulty?: 'basic' | 'intermediate' | 'challenge';
  title: string;
  prompt: ReactNode;
  hint?: ReactNode;
  solution: ReactNode;
}) {
  const { completedExercises, toggleExercise } = useProgress();
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const isMastered = Boolean(completedExercises[id]);
  const diff = DIFFICULTY_META[difficulty];

  return (
    <div
      id={id}
      className={`my-5 overflow-hidden rounded-xl border bg-white transition-colors ${
        isMastered ? 'border-[#99F6E4]' : 'border-[#E4DFD5]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] bg-[#FAF8F4] px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-code text-xs font-bold text-[#171C26]">
            习题 {number}
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${diff.className}`}
          >
            {diff.label}
          </span>
          <h4 className="font-serif-sc text-[15px] font-bold text-[#171C26]">{title}</h4>
        </div>

        <button
          type="button"
          onClick={() => toggleExercise(id)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
            isMastered
              ? 'border-[#0F766E] bg-[#0F766E] text-white'
              : 'border-[#D1C9BC] bg-white text-[#333D4E] hover:border-[#0F766E] hover:text-[#0F766E]'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          {isMastered ? '已掌握' : '标记已掌握'}
        </button>
      </div>

      <div className="px-5 py-4">
        <div className="text-[14.5px] leading-[1.82] text-[#1F2633] space-y-2.5">
          {prompt}
        </div>

        {/* Hidden Hint & Hidden Solution Controls */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-2">
          {hint && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              aria-expanded={showHint}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                showHint
                  ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                  : 'border-[#D1C9BC] bg-[#FAF8F4] text-[#333D4E] hover:border-[#B45309] hover:text-[#B45309]'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {showHint ? '隐藏提示' : '查看提示 (Hint)'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowSolution((v) => !v)}
            aria-expanded={showSolution}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              showSolution
                ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
                : 'border-[#D1C9BC] bg-[#FAF8F4] text-[#333D4E] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
            }`}
          >
            {showSolution ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {showSolution ? '隐藏完整解答' : '展开完整解答 (Solution)'}
          </button>
        </div>

        {hint && showHint && (
          <div className="mt-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB]/75 px-4 py-3 text-[14px] leading-[1.78] text-[#451A03] space-y-2">
            <div className="text-xs font-bold text-[#B45309]">解题提示</div>
            {hint}
          </div>
        )}

        {showSolution && (
          <div className="mt-3 rounded-lg border border-[#BFDBFE] bg-[#F8FAFC] px-4 py-3.5 text-[14px] leading-[1.82] text-[#1F2633] space-y-2.5">
            <div className="text-xs font-bold text-[#1D4ED8]">参考解答与严格推导</div>
            {solution}
          </div>
        )}
      </div>
    </div>
  );
}

export function ChapterTakeaway({
  points,
  nextHint,
}: {
  points: ReactNode[];
  nextHint?: string;
}) {
  return (
    <section className="my-10 overflow-hidden rounded-2xl border border-[#D8D1C4] bg-[#F5F2EB]">
      <div className="border-b border-[#E4DFD5] bg-[#171C26] px-6 py-4 text-[#FAF8F4]">
        <h3 className="font-serif-sc text-base font-bold tracking-wide">
          本章核心结论与结构复盘
        </h3>
      </div>
      <div className="px-6 py-5 space-y-4">
        <ol className="space-y-3">
          {points.map((pt, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-[14.5px] leading-[1.8] text-[#1F2633]"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#171C26] font-mono-code text-[11px] font-semibold text-[#FAF8F4]">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">{pt}</div>
            </li>
          ))}
        </ol>

        {nextHint && (
          <div className="mt-4 rounded-xl border border-[#DDD6CA] bg-white px-4 py-3 text-[14px] leading-relaxed text-[#333D4E]">
            <span className="font-semibold text-[#0F766E]">下一章衔接：</span>
            {nextHint}
          </div>
        )}
      </div>
    </section>
  );
}
