import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  Map as MapIcon,
} from 'lucide-react';
import {
  GUIDES,
  MODULE_MAP,
  MODULES,
  PARADIGM_SHIFTS,
  RESTRUCTURING_MATRIX,
} from '../data/course';
import type { ActiveRoute } from './Sidebar';

function DependencyDag({
  completed,
  onNavigate,
}: {
  completed: Set<string>;
  onNavigate: (r: ActiveRoute) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const selected = hoveredId ? MODULE_MAP[hoveredId] : null;

  const edges: Array<{ from: string; to: string }> = [];
  for (const m of MODULES) {
    for (const dep of m.dependsOn) {
      edges.push({ from: dep, to: m.id });
    }
  }

  return (
    <div
      className="rounded-2xl border p-4 sm:p-6"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: 'var(--accent-indigo)' }}
          >
            课程依赖图 · 点击节点直达模块
          </span>
          <h3 className="font-editorial text-[1.25rem] font-bold m-0 mt-0.5">
            九大模块知识演进拓扑（M0 – M8）
          </h3>
        </div>
        <div className="text-[0.8rem]" style={{ color: 'var(--text-secondary)' }}>
          悬停节点查看依赖与证明原语
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 920 650" className="w-full min-w-[640px] h-auto select-none">
          <defs>
            <marker
              id="dag-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />
            </marker>
            <marker
              id="dag-arrow-active"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-indigo)" />
            </marker>
          </defs>

          {/* Subtle edges */}
          {edges.map(({ from, to }) => {
            const a = MODULE_MAP[from].dagPos;
            const b = MODULE_MAP[to].dagPos;
            const isActive = hoveredId === from || hoveredId === to;
            const dy = b.y - a.y;
            const c1y = a.y + 30 + dy * 0.3;
            const c2y = b.y - 30 - dy * 0.3;
            return (
              <path
                key={`${from}-${to}`}
                d={`M ${a.x} ${a.y + 30} C ${a.x} ${c1y}, ${b.x} ${c2y}, ${b.x} ${b.y - 32}`}
                fill="none"
                stroke={isActive ? 'var(--accent-indigo)' : 'var(--border-strong)'}
                strokeWidth={isActive ? 2.4 : 1.5}
                opacity={hoveredId && !isActive ? 0.3 : 1}
                markerEnd={isActive ? 'url(#dag-arrow-active)' : 'url(#dag-arrow)'}
                className="transition-all duration-150"
              />
            );
          })}

          {/* Nodes */}
          {MODULES.map((m) => {
            const { x, y } = m.dagPos;
            const w = 290;
            const h = 62;
            const isDone = completed.has(m.id);
            const isHighlighted =
              hoveredId === m.id ||
              (hoveredId !== null &&
                (MODULE_MAP[hoveredId].dependsOn.includes(m.id) ||
                  m.dependsOn.includes(hoveredId)));

            const stroke =
              hoveredId === m.id
                ? 'var(--accent-indigo)'
                : isDone
                  ? 'var(--accent-teal)'
                  : isHighlighted
                    ? 'var(--accent-indigo)'
                    : 'var(--border-strong)';

            const fill =
              hoveredId === m.id
                ? 'var(--accent-indigo-soft)'
                : isDone
                  ? 'var(--accent-teal-soft)'
                  : 'var(--bg-surface)';

            return (
              <g
                key={m.id}
                transform={`translate(${x - w / 2}, ${y - h / 2})`}
                className="cursor-pointer"
                opacity={hoveredId && !isHighlighted ? 0.45 : 1}
                onMouseEnter={() => setHoveredId(m.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onNavigate({ kind: 'module', id: m.id })}
              >
                <rect
                  width={w}
                  height={h}
                  rx={12}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={hoveredId === m.id ? 2.2 : 1.4}
                />
                <text
                  x={14}
                  y={24}
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill={isDone ? 'var(--accent-teal)' : 'var(--accent-indigo)'}
                >
                  {m.code}
                  {isDone ? ' · 已完成' : ''}
                </text>
                <text
                  x={14}
                  y={45}
                  fontSize="13.5"
                  fontWeight="650"
                  fill="var(--text-ink)"
                >
                  {m.shortTitle}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live node preview bar */}
      <div
        className="mt-4 rounded-xl px-4 py-3 border text-[0.86rem] min-h-[58px] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {selected ? (
          <>
            <div>
              <strong style={{ color: 'var(--accent-indigo)' }}>{selected.title}</strong>
              <span className="mx-2" style={{ color: 'var(--text-tertiary)' }}>
                ·
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                核心证明原语：{selected.proofPrimitive}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selected.aiFocus.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] px-2 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: 'var(--accent-teal-soft)',
                    color: 'var(--accent-teal)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </>
        ) : (
          <div style={{ color: 'var(--text-secondary)' }}>
            提示：将鼠标悬停在任意模块节点上查看其前置依赖与 AI 理论焦点；点击即可直接进入完整讲义与交互实验台。
          </div>
        )}
      </div>
    </div>
  );
}

export function HomeView({
  completed,
  onNavigate,
}: {
  completed: Set<string>;
  onNavigate: (r: ActiveRoute) => void;
}) {
  return (
    <div className="max-w-[1040px] mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-12">
      {/* Editorial Hero */}
      <header className="space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[0.78rem] font-medium"
          style={{
            backgroundColor: 'var(--accent-indigo-soft)',
            borderColor: 'color-mix(in srgb, var(--accent-indigo) 25%, transparent)',
            color: 'var(--accent-indigo)',
          }}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>TCS × AI 时代完全重构课程 · 9 模块 · 23 交互实验</span>
        </div>

        <h1
          className="font-editorial text-[2.2rem] sm:text-[3rem] font-bold leading-[1.15] tracking-[-0.025em] m-0"
          style={{ color: 'var(--text-ink)' }}
        >
          现代计算复杂性理论
        </h1>

        <p
          className="text-[1.06rem] sm:text-[1.14rem] leading-[1.78] max-w-[70ch] m-0"
          style={{ color: 'var(--text-secondary)' }}
        >
          以<strong>严谨现代理论计算机科学（TCS）</strong>为骨架，以 <strong>AI 时代的核心计算边界</strong>（验证-生成不对称、Transformer/SSM 并行深度与 CoT、Attention 二次墙、双高效交互监督、统计-计算鸿沟、压缩即智能的 <span className="font-editorial italic">K<sup>t</sup></span> 界限）为指南针重构的系统交互式课程。每个承重墙定理均配有完整分步证明、可交互实验台与前沿论文映射。
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'module', id: 'm00' })}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-[0.92rem] text-white cursor-pointer hover:opacity-92 transition-opacity shadow-xs"
            style={{ backgroundColor: 'var(--accent-indigo)' }}
          >
            从 Module 0 开始学习
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'guide', id: 'proof-toolkit' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-[0.9rem] cursor-pointer hover:opacity-85 transition-opacity"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-ink)',
            }}
          >
            <Compass className="w-4 h-4" />
            7 大证明原语手册
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'guide', id: 'complexity-atlas' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-[0.9rem] cursor-pointer hover:opacity-85 transition-opacity"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-ink)',
            }}
          >
            <MapIcon className="w-4 h-4" />
            复杂性类全景图谱
          </button>
        </div>
      </header>

      {/* Interactive DAG */}
      <DependencyDag completed={completed} onNavigate={onNavigate} />

      {/* 6 Paradigm Shifts */}
      <section className="space-y-4">
        <div>
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: 'var(--accent-teal)' }}
          >
            第一性原理诊断
          </span>
          <h2 className="font-editorial text-[1.65rem] font-bold m-0 mt-1">
            AI 出现之后，复杂性理论重构的 6 个维度
          </h2>
        </div>

        <div
          className="rounded-2xl border overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <table className="w-full border-collapse text-[0.9rem] leading-relaxed">
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-muted)' }}>
                <th className="text-left px-4 py-3 border-b font-semibold whitespace-nowrap" style={{ borderColor: 'var(--border-hairline)' }}>
                  维度
                </th>
                <th className="text-left px-4 py-3 border-b font-semibold" style={{ borderColor: 'var(--border-hairline)' }}>
                  传统教材隐含前提
                </th>
                <th className="text-left px-4 py-3 border-b font-semibold" style={{ borderColor: 'var(--border-hairline)' }}>
                  AI 时代的真实图景
                </th>
                <th className="text-left px-4 py-3 border-b font-semibold" style={{ borderColor: 'var(--border-hairline)' }}>
                  本课程重构策略
                </th>
              </tr>
            </thead>
            <tbody>
              {PARADIGM_SHIFTS.map((row) => (
                <tr key={row.axis}>
                  <td
                    className="px-4 py-3 border-b font-semibold whitespace-nowrap align-top"
                    style={{ borderColor: 'var(--border-hairline)', color: 'var(--accent-indigo)' }}
                  >
                    {row.axis}
                  </td>
                  <td
                    className="px-4 py-3 border-b align-top"
                    style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                  >
                    {row.classic}
                  </td>
                  <td className="px-4 py-3 border-b align-top" style={{ borderColor: 'var(--border-hairline)' }}>
                    {row.aiEra}
                  </td>
                  <td
                    className="px-4 py-3 border-b align-top font-medium"
                    style={{ borderColor: 'var(--border-hairline)', color: 'var(--accent-teal)' }}
                  >
                    {row.strategy}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Restructuring Matrix */}
      <section className="space-y-4">
        <div>
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: 'var(--accent-plum)' }}
          >
            取舍原则
          </span>
          <h2 className="font-editorial text-[1.65rem] font-bold m-0 mt-1">
            删减 / 压缩 / 提拔 / 新增矩阵
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {RESTRUCTURING_MATRIX.map((group) => {
            const tone = {
              slate: { accent: 'var(--accent-slate)', bg: 'var(--accent-slate-soft)' },
              amber: { accent: 'var(--accent-amber)', bg: 'var(--accent-amber-soft)' },
              indigo: { accent: 'var(--accent-indigo)', bg: 'var(--accent-indigo-soft)' },
              teal: { accent: 'var(--accent-teal)', bg: 'var(--accent-teal-soft)' },
            }[group.color]!;
            return (
              <div
                key={group.kind}
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderTopWidth: '3px',
                  borderTopColor: tone.accent,
                }}
              >
                <div
                  className="inline-block text-[11.5px] font-bold uppercase tracking-[0.06em] px-2 py-0.5 rounded mb-3"
                  style={{ backgroundColor: tone.bg, color: tone.accent }}
                >
                  {group.kind}
                </div>
                <ul className="space-y-2 m-0 pl-4 list-disc text-[0.9rem] leading-relaxed">
                  {group.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Module Cards */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.08em]"
              style={{ color: 'var(--accent-indigo)' }}
            >
              完整课程目录
            </span>
            <h2 className="font-editorial text-[1.65rem] font-bold m-0 mt-1">
              9 个核心模块与证明螺旋
            </h2>
          </div>
          <span className="text-[0.84rem] font-mono-code" style={{ color: 'var(--text-secondary)' }}>
            已完成 {completed.size} / {MODULES.length}
          </span>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((m) => {
            const isDone = completed.has(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onNavigate({ kind: 'module', id: m.id })}
                className="text-left rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer hover:shadow-sm"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: isDone ? 'var(--accent-teal)' : 'var(--border-hairline)',
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-code text-[11.5px] font-bold px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: isDone ? 'var(--accent-teal-soft)' : 'var(--accent-indigo-soft)',
                        color: isDone ? 'var(--accent-teal)' : 'var(--accent-indigo)',
                      }}
                    >
                      {m.code} · {m.phase}
                    </span>
                    {isDone && (
                      <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-teal)' }} />
                    )}
                  </div>
                  <h3 className="font-editorial text-[1.08rem] font-bold leading-snug m-0">
                    {m.shortTitle}
                  </h3>
                  <p className="text-[0.83rem] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
                    {m.subtitle}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[0.76rem]" style={{ color: 'var(--accent-plum)' }}>
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{m.proofPrimitive}</span>
                  </div>
                  <div className="flex items-center justify-between text-[0.76rem]" style={{ color: 'var(--text-tertiary)' }}>
                    <span>{m.vizIds.length} 个交互实验</span>
                    <span className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--accent-indigo)' }}>
                      进入阅读 <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Guides */}
      <section className="space-y-4 pb-8">
        <div>
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: 'var(--accent-teal)' }}
          >
            配套参考手册
          </span>
          <h2 className="font-editorial text-[1.65rem] font-bold m-0 mt-1">
            随查工具箱与前沿文献路线
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {GUIDES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onNavigate({ kind: 'guide', id: g.id })}
              className="text-left rounded-2xl border p-5 flex flex-col justify-between gap-3 cursor-pointer hover:shadow-sm transition-all"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="space-y-2">
                <span
                  className="inline-block text-[11px] font-bold px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: 'var(--accent-teal-soft)',
                    color: 'var(--accent-teal)',
                  }}
                >
                  {g.badge}
                </span>
                <h3 className="font-editorial text-[1.06rem] font-bold leading-snug m-0">
                  {g.shortTitle}
                </h3>
                <p className="text-[0.83rem] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
                  {g.subtitle}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-[0.8rem] font-medium" style={{ color: 'var(--accent-teal)' }}>
                <BookOpen className="w-3.5 h-3.5" />
                打开手册
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
