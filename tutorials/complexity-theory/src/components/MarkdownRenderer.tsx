import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type { DirectiveKind, DocNode } from '../types';
import { parseCourseMarkdown, slugifyHeading } from '../lib/markdown';
import { remarkCjkStrong } from '../lib/remarkCjkStrong';
import { renderVisualizer } from '../visualizers';

interface DirectiveStyle {
  label: string;
  accent: string;
  bg: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DIRECTIVE_STYLES: Record<DirectiveKind, DirectiveStyle> = {
  definition: {
    label: '定义',
    accent: 'var(--accent-indigo)',
    bg: 'var(--accent-indigo-soft)',
    icon: BookOpen,
  },
  theorem: {
    label: '定理',
    accent: 'var(--accent-plum)',
    bg: 'var(--accent-plum-soft)',
    icon: Sparkles,
  },
  lemma: {
    label: '引理',
    accent: 'var(--accent-plum)',
    bg: 'var(--accent-plum-soft)',
    icon: Sparkles,
  },
  proposition: {
    label: '命题',
    accent: 'var(--accent-plum)',
    bg: 'var(--accent-plum-soft)',
    icon: Sparkles,
  },
  corollary: {
    label: '推论',
    accent: 'var(--accent-plum)',
    bg: 'var(--accent-plum-soft)',
    icon: Sparkles,
  },
  example: {
    label: '示例',
    accent: 'var(--accent-slate)',
    bg: 'var(--accent-slate-soft)',
    icon: FlaskConical,
  },
  'ai-bridge': {
    label: 'AI 时代映射',
    accent: 'var(--accent-teal)',
    bg: 'var(--accent-teal-soft)',
    icon: Cpu,
  },
  warning: {
    label: '易错点 / 边界',
    accent: 'var(--accent-amber)',
    bg: 'var(--accent-amber-soft)',
    icon: AlertTriangle,
  },
  insight: {
    label: '核心直觉',
    accent: 'var(--accent-teal)',
    bg: 'var(--accent-teal-soft)',
    icon: Lightbulb,
  },
  exercise: {
    label: '练习',
    accent: 'var(--accent-slate)',
    bg: 'var(--bg-surface)',
    icon: HelpCircle,
  },
  proof: {
    label: '证明',
    accent: 'var(--accent-slate)',
    bg: 'var(--accent-slate-soft)',
    icon: BookOpen,
  },
  hint: {
    label: '提示',
    accent: 'var(--accent-amber)',
    bg: 'var(--accent-amber-soft)',
    icon: Lightbulb,
  },
  solution: {
    label: '参考解答',
    accent: 'var(--accent-teal)',
    bg: 'var(--accent-teal-soft)',
    icon: Check,
  },
  details: {
    label: '补充推导',
    accent: 'var(--accent-slate)',
    bg: 'var(--bg-muted)',
    icon: BookOpen,
  },
};

function CodeBlock({ children }: { children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);

  const rawText = useMemo(() => {
    const extract = (node: React.ReactNode): string => {
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extract).join('');
      if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
        return extract(node.props.children);
      }
      return '';
    };
    return extract(children).replace(/\n$/, '');
  }, [children]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(rawText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="relative group my-5">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="复制代码"
        className="absolute right-2.5 top-2.5 z-10 px-2 py-1 rounded-md text-[11px] flex items-center gap-1 border opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
        style={{
          backgroundColor: '#252a34',
          borderColor: '#3a4150',
          color: '#e6e4de',
        }}
      >
        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
        {copied ? '已复制' : '复制'}
      </button>
      <pre>{children}</pre>
    </div>
  );
}

function InlineMathTitle({ text }: { text: string }) {
  if (!text.includes('$')) return <>{text}</>;
  return (
    <span className="inline-math-title [&>p]:inline [&>p]:m-0">
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkCjkStrong]}
        rehypePlugins={[[rehypeKatex, { strict: false }]]}
        components={{
          p: ({ children }) => <span>{children}</span>,
        }}
      >
        {text}
      </ReactMarkdown>
    </span>
  );
}

function ProseBlock({
  content,
  slugCounts,
  enableHeadingIds,
}: {
  content: string;
  slugCounts: Map<string, number>;
  enableHeadingIds: boolean;
}) {
  const makeHeadingId = (children: React.ReactNode) => {
    if (!enableHeadingIds) return undefined;
    const extractText = (n: React.ReactNode): string => {
      if (typeof n === 'string' || typeof n === 'number') return String(n);
      if (Array.isArray(n)) return n.map(extractText).join('');
      if (React.isValidElement<{ children?: React.ReactNode }>(n)) {
        return extractText(n.props.children);
      }
      return '';
    };
    const raw = extractText(children);
    const base = slugifyHeading(raw) || 'sec';
    const seen = slugCounts.get(base) ?? 0;
    slugCounts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen}`;
  };

  return (
    <div className="course-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath, remarkCjkStrong]}
        rehypePlugins={[[rehypeKatex, { strict: false }]]}
        components={{
          h2: ({ children }) => <h2 id={makeHeadingId(children)}>{children}</h2>,
          h3: ({ children }) => <h3 id={makeHeadingId(children)}>{children}</h3>,
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
          table: ({ children }) => (
            <div className="course-prose-table-wrap">
              <table>{children}</table>
            </div>
          ),
          a: ({ href, children }) => {
            const isExternal = href && /^https?:\/\//.test(href);
            return (
              <a
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noreferrer' : undefined}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function DirectiveBox({
  node,
  slugCounts,
}: {
  node: Extract<DocNode, { type: 'directive' }>;
  slugCounts: Map<string, number>;
}) {
  const [open, setOpen] = useState(node.collapsible ? node.defaultOpen : true);
  const style = DIRECTIVE_STYLES[node.kind];
  const Icon = style.icon;
  const isExercise = node.kind === 'exercise';
  const isCollapsible = node.collapsible;

  return (
    <div
      className="my-5 rounded-xl overflow-hidden border"
      style={{
        borderColor: isExercise
          ? 'var(--border-strong)'
          : `color-mix(in srgb, ${style.accent} 24%, var(--border-hairline))`,
        borderLeftWidth: isCollapsible ? '3px' : '4px',
        borderLeftColor: style.accent,
        backgroundColor: isCollapsible
          ? `color-mix(in srgb, ${style.bg} 70%, var(--bg-surface))`
          : style.bg,
      }}
    >
      {isCollapsible ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:opacity-90 transition-opacity"
        >
          <span className="flex items-center gap-2 text-[0.9rem] font-semibold">
            {open ? (
              <ChevronDown className="w-4 h-4 shrink-0" style={{ color: style.accent }} />
            ) : (
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: style.accent }} />
            )}
            <span
              className="text-[11px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded font-bold shrink-0"
              style={{
                backgroundColor: `color-mix(in srgb, ${style.accent} 14%, transparent)`,
                color: style.accent,
              }}
            >
              {style.label}
            </span>
            {node.title && (
              <span style={{ color: 'var(--text-ink)' }}>
                <InlineMathTitle text={node.title} />
              </span>
            )}
          </span>
          <span className="text-[11px] shrink-0" style={{ color: 'var(--text-tertiary)' }}>
            {open ? '收起' : '展开'}
          </span>
        </button>
      ) : (
        <div
          className="px-4 py-2.5 flex items-center gap-2 border-b"
          style={{
            borderColor: `color-mix(in srgb, ${style.accent} 15%, var(--border-hairline))`,
          }}
        >
          <span style={{ color: style.accent }} className="shrink-0 flex">
            <Icon className="w-4 h-4" />
          </span>
          <span
            className="text-[11px] uppercase tracking-[0.06em] font-bold shrink-0"
            style={{ color: style.accent }}
          >
            {style.label}
          </span>
          {node.title && (
            <span className="font-editorial font-bold text-[1.01rem]" style={{ color: 'var(--text-ink)' }}>
              <InlineMathTitle text={node.title} />
            </span>
          )}
        </div>
      )}

      {open && (
        <div className="callout-body px-4 sm:px-5 py-4">
          <DocNodeList nodes={node.children} slugCounts={slugCounts} enableHeadingIds={false} />
        </div>
      )}
    </div>
  );
}

function DocNodeList({
  nodes,
  slugCounts,
  enableHeadingIds,
}: {
  nodes: DocNode[];
  slugCounts: Map<string, number>;
  enableHeadingIds: boolean;
}) {
  return (
    <>
      {nodes.map((node, i) => {
        if (node.type === 'prose') {
          return (
            <ProseBlock
              key={i}
              content={node.content}
              slugCounts={slugCounts}
              enableHeadingIds={enableHeadingIds}
            />
          );
        }
        if (node.type === 'viz') {
          return (
            <div key={`${node.id}-${i}`} className="viz-breakout my-6">
              {renderVisualizer(node.id, node.caption)}
            </div>
          );
        }
        return <DirectiveBox key={i} node={node} slugCounts={slugCounts} />;
      })}
    </>
  );
}

export function MarkdownRenderer({ markdown }: { markdown: string }) {
  const nodes = useMemo(() => parseCourseMarkdown(markdown), [markdown]);
  // Fresh map per render to keep heading IDs deterministic with extractToc
  const slugCounts = new Map<string, number>();

  return (
    <div>
      <DocNodeList nodes={nodes} slugCounts={slugCounts} enableHeadingIds />
    </div>
  );
}
