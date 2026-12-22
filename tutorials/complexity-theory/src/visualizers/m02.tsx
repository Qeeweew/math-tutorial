import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, Shuffle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { VizCard, VizSlider, VizButton, StatChip } from './ui';

// Deterministic PRNG (Mulberry32) so renders never flicker with Math.random()
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. circuit-hierarchy-explorer
// ============================================================================

type ClassId = 'AC0' | 'AC0p' | 'TC0' | 'NC1' | 'L' | 'NL' | 'NC' | 'P' | 'Ppoly';

interface ClassSpec {
  id: ClassId;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  labelX: number;
  sepRight?: { x: number; sym: string; proven: boolean; tip: string };
}

const HIERARCHY_CLASSES: ClassSpec[] = [
  {
    id: 'AC0',
    label: 'AC⁰',
    sublabel: '常数深度·无界扇入',
    x: 78,
    y: 147,
    w: 84,
    h: 112,
    labelX: 120,
    sepRight: { x: 162, sym: '⊊', proven: true, tip: '已证严格分离：PARITY ∉ AC⁰ (FSS 1984 / Håstad 1986)' },
  },
  {
    id: 'AC0p',
    label: 'AC⁰[p]',
    sublabel: '+ MODₚ 门 (p 素数)',
    x: 72,
    y: 129,
    w: 184,
    h: 148,
    labelX: 209,
    sepRight: { x: 256, sym: '⊊', proven: true, tip: '已证严格分离：MOD_q ∉ AC⁰[p], q≠p (Razborov-Smolensky 1987)' },
  },
  {
    id: 'TC0',
    label: 'TC⁰',
    sublabel: '+ 阈值 / MAJ 门',
    x: 66,
    y: 111,
    w: 284,
    h: 184,
    labelX: 303,
    sepRight: { x: 350, sym: '?', proven: false, tip: '开放问题：TC⁰ vs NC¹ 是否严格分离尚未证明' },
  },
  {
    id: 'NC1',
    label: 'NC¹',
    sublabel: 'O(log n) 深度·扇入2',
    x: 60,
    y: 93,
    w: 384,
    h: 220,
    labelX: 397,
    sepRight: { x: 444, sym: '?', proven: false, tip: '开放问题：NC¹ vs L 是否严格分离尚未证明' },
  },
  {
    id: 'L',
    label: 'L',
    sublabel: 'O(log n) 确定空间',
    x: 54,
    y: 77,
    w: 482,
    h: 252,
    labelX: 490,
    sepRight: { x: 536, sym: '?', proven: false, tip: '开放问题：L vs NL（确定与非确定对数空间）' },
  },
  {
    id: 'NL',
    label: 'NL',
    sublabel: 'O(log n) 非确定空间',
    x: 48,
    y: 62,
    w: 580,
    h: 282,
    labelX: 582,
    sepRight: { x: 628, sym: '?', proven: false, tip: '已知 NL ⊆ NC² ⊆ NC；是否严格分离开放' },
  },
  {
    id: 'NC',
    label: 'NC',
    sublabel: 'polylog 深度并行',
    x: 42,
    y: 48,
    w: 678,
    h: 310,
    labelX: 674,
    sepRight: { x: 720, sym: '?', proven: false, tip: '开放问题：NC vs P（是否存在本质串行问题）' },
  },
  {
    id: 'P',
    label: 'P',
    sublabel: '多项式时间',
    x: 36,
    y: 35,
    w: 776,
    h: 336,
    labelX: 766,
  },
];

interface TaskBadge {
  id: string;
  label: string;
  kind: 'task' | 'ai';
  primaryClass: ClassId;
  spanClasses: ClassId[];
  forbiddenClasses: ClassId[];
  statusLabel: string;
  rigorTone: 'teal' | 'amber' | 'indigo' | 'plum';
  rigorTag: string;
  placement: string;
  theorem: string;
  reference: string;
  nuance: string;
}

const TASK_BADGES: TaskBadge[] = [
  {
    id: 'parity',
    label: 'PARITY',
    kind: 'task',
    primaryClass: 'AC0p',
    spanClasses: ['AC0p'],
    forbiddenClasses: ['AC0'],
    statusLabel: '∉ AC⁰，∈ AC⁰[2] ⊊ TC⁰',
    rigorTone: 'teal',
    rigorTag: '无条件已证上下界',
    placement: '严格位于 AC⁰ 之外、AC⁰[2] 之内（因此也在 TC⁰ 之内）。',
    theorem: '任意深度为 d 的 AC⁰ 电路计算 n 位 PARITY 均需规模 2^{Ω(n^{1/(d-1)})}（随机限制 + 切换引理 Switching Lemma）。',
    reference: 'Furst-Saxe-Sipser (1984); Ajtai (1983); Håstad (1986).',
    nuance: '因为 PARITY 只是 ⊕ bᵢ，属于阿贝尔群 ℤ₂ 的计数求和，单层阈值门（TC⁰）即可轻松计算，不能用来证明 TC⁰ 的下界。',
  },
  {
    id: 'mod3',
    label: 'MOD₃',
    kind: 'task',
    primaryClass: 'TC0',
    spanClasses: ['AC0p', 'TC0'],
    forbiddenClasses: ['AC0', 'AC0p'],
    statusLabel: '∉ AC⁰[2]，∈ AC⁰[3] ⊊ TC⁰',
    rigorTone: 'teal',
    rigorTag: '无条件已证上下界',
    placement: '严格超出 AC⁰ 与 AC⁰[2]；在 AC⁰[3] 及 TC⁰ 内可常数深度计算（图中高亮 AC⁰[p] 取 p=2 代表被排除层）。',
    theorem: '任意深度 d 的 AC⁰[2] 电路计算 MOD₃（或一般的 MOD_q, q≠p 为素数）需要规模 2^{Ω(n^{1/(2d)})}（𝔽₂ 低次多项式逼近 + 维度计数矛盾）。',
    reference: 'Razborov (1987); Smolensky (1987).',
    nuance: '对合数模 m（如 AC⁰[6] vs TC⁰），是否严格分离至今仍为电路复杂性中的著名开放问题。',
  },
  {
    id: 'majority',
    label: 'MAJORITY / 整数乘法',
    kind: 'task',
    primaryClass: 'TC0',
    spanClasses: ['TC0'],
    forbiddenClasses: ['AC0', 'AC0p'],
    statusLabel: '∉ AC⁰[p] (∀素数 p)，∈ uniform TC⁰',
    rigorTone: 'teal',
    rigorTag: '无条件已证上下界',
    placement: 'TC⁰ 的标志性完备/核心问题：超越所有固定素数模 AC⁰[p]，但位于一致 TC⁰ 之内。',
    theorem: 'MAJ ∉ AC⁰[p]（∀素数 p，Smolensky 1987）；迭代加法与 n 位整数乘法均可在 uniform TC⁰ 内完成。',
    reference: 'Smolensky (1987); Beame-Cook-Hoover (1986); Hesse-Allender-Barrington (2002).',
    nuance: '这解释了为何单层带阈值/Softmax 的网络在理想权重下就能实现计数与基础算术聚合，但仍困在常数深度之内。',
  },
  {
    id: 'nc1-complete',
    label: 'Dyck-k / 公式求值 / S₅ 置换复合',
    kind: 'task',
    primaryClass: 'NC1',
    spanClasses: ['NC1'],
    forbiddenClasses: [],
    statusLabel: 'S₅ 与公式求值 ∈ NC¹-complete',
    rigorTone: 'amber',
    rigorTag: '超越 TC⁰ 需假设 TC⁰ ≠ NC¹',
    placement: '布尔公式求值（BFVP）与非可解群 S₅ 置换复合词问题均为 NC¹-complete（在 AC⁰/TC⁰ 归约下）。',
    theorem: 'Barrington 定理（1989）：宽度为 5、多项式长度的分支程序恰好刻画非一致 NC¹；S₅ 词问题是 NC¹-complete。',
    reference: 'Barrington (1989); Buss (1987).',
    nuance: '精确辨析：k 种括号平衡判定 Dyck-k 本身可借前缀深度与匹配下标查表落在 TC⁰ 内；真正位于 NC¹-complete 的是布尔公式求值（BFVP）及 S₅ 等非可解群状态追踪。',
  },
  {
    id: 'stcon',
    label: '有向图可达性 (STCON)',
    kind: 'task',
    primaryClass: 'NL',
    spanClasses: ['NL'],
    forbiddenClasses: [],
    statusLabel: 'NL-complete（⊆ NC² ⊆ NC）',
    rigorTone: 'amber',
    rigorTag: '超越 TC⁰/L 需对应分离假设',
    placement: 'NL 类的典型完备问题；通过重复平方矩阵乘法可在 O(log² n) 并行深度（NC²）内求解。',
    theorem: 'Immerman-Szelepcsényi 定理给出 NL = coNL；Savitch 定理给出 STCON ∈ DSPACE(log² n)。',
    reference: 'Savitch (1970); Immerman (1988); Szelepcsényi (1988).',
    nuance: '无向图可达性 USTCON 已由 Reingold (2008) 证明属于 L；而有向图 STCON 是否在 L 或 NC¹ 中仍未解决。',
  },
  {
    id: 'cvp',
    label: '电路求值 (CVP)',
    kind: 'task',
    primaryClass: 'P',
    spanClasses: ['P'],
    forbiddenClasses: [],
    statusLabel: 'P-complete',
    rigorTone: 'amber',
    rigorTag: '超越 NC 需假设 NC ≠ P',
    placement: '多项式时间最难问题之一；在 log-space 归约下所有 P 问题均可归约至 CVP。',
    theorem: '若 CVP ∈ NC，则 P = NC（一切多项式时间顺序计算皆可指数级并行加速）。',
    reference: 'Ladner (1975); Greenlaw-Hoover-Ruzzo (1995).',
    nuance: '在 NC ≠ P 假设下，任何固定 polylog 深度的前向网络都无法求解一般规模的 CVP。',
  },
  {
    id: 'transformer-tc0',
    label: 'Log-Precision Transformer (无 CoT)',
    kind: 'ai',
    primaryClass: 'TC0',
    spanClasses: ['TC0'],
    forbiddenClasses: [],
    statusLabel: '已证上界 ⊆ uniform TC⁰',
    rigorTone: 'indigo',
    rigorTag: '已证上界；下界依赖 TC⁰ ≠ NC¹',
    placement: '固定常数层数、O(log n) 精度、无思维链的 Transformer 前向推理被严格限制在 DLOGTIME-uniform TC⁰ 内。',
    theorem: '每一层注意力与 MLP 的对数精度加法/乘法/比较及 Softmax 聚合均可被常数深度多数门电路模拟。',
    reference: 'Merrill & Sabharwal (2023, TACL); Merrill & Sabharwal (2024, DLOGTIME-uniform TC⁰).',
    nuance: '严格区分：上界（⊆ TC⁰）是无条件定理；“无法求解 S₅/CVP 等状态追踪问题”属于在 TC⁰ ≠ NC¹（或 TC⁰ ≠ P）假设下的条件性下界。',
  },
  {
    id: 'linear-ssm',
    label: '线性 SSM (S4 / Mamba)',
    kind: 'ai',
    primaryClass: 'TC0',
    spanClasses: ['TC0'],
    forbiddenClasses: [],
    statusLabel: '已证上界 ⊆ TC⁰ (受限对角/线性转移)',
    rigorTone: 'indigo',
    rigorTag: '已证上界；下界依赖 TC⁰ ≠ NC¹',
    placement: '无输入依赖非对角转移（或对角/实数低精度线性递归）的固定层 SSM（如 S4、基础 Mamba）可被并行扫描压缩进 uniform TC⁰。',
    theorem: '由于对角/阿贝尔递归可通过并行前缀积在 O(1) 阈值深度内计算，固定层数 SSM 同样受困于 TC⁰（“状态幻觉”）。',
    reference: 'Merrill, Petty & Sabharwal (2024), "The Illusion of State in State-Space Models".',
    nuance: '若引入输入依赖的非对角（如置换/Householder 反射）状态转移矩阵（如 DeltaNet 特定机制），则可绕开该阿贝尔限制表达非可解群追踪。',
  },
  {
    id: 'log-depth-transformer',
    label: 'O(log n) 深度 Transformer',
    kind: 'ai',
    primaryClass: 'NC',
    spanClasses: ['TC0', 'NC1', 'L', 'NL', 'NC'],
    forbiddenClasses: [],
    statusLabel: '覆盖 MPC O(log n) 轮问题（⊆ NC）',
    rigorTone: 'indigo',
    rigorTag: '已证仿真上界与表达力跃迁',
    placement: '当层数随上下文长度按 O(log n) 增长时，Transformer 可逐层模拟大规模并行计算（MPC）的 O(log n) 轮协议，突破常数深度 TC⁰ 天花板。',
    theorem: '对任意使用 O(n^δ) 局域显存（δ<1）的 r 轮 MPC 协议，存在 O(r) 层 Transformer 精确模拟它（包括图连通性、k-跳检索等）。',
    reference: 'Sanford, Hsu & Telgarsky (2024, ICML), "Transformers, Parallel Computation, and Logarithmic Depth".',
    nuance: '注意这需要深度随 n 对数增长；若深度固定为常数 L，则退回至 TC⁰。图中跨层覆盖 TC⁰ 至 NC（具体如 O(log n) 深度可达 NC¹/NC² 子类）。',
  },
  {
    id: 'cot-p',
    label: 'Transformer + poly(n) CoT',
    kind: 'ai',
    primaryClass: 'P',
    spanClasses: ['TC0', 'NC1', 'L', 'NL', 'NC', 'P'],
    forbiddenClasses: [],
    statusLabel: '精确刻画 = P（poly(n) 步 CoT）',
    rigorTone: 'plum',
    rigorTag: '已证等价刻画 = P',
    placement: '允许自回归生成 poly(n) 个中间思维链 Token 后，对数精度固定层 Transformer 恰好等价于确定性多项式时间图灵机类 P。',
    theorem: '每一步 CoT 通过注意力读取先前草稿并执行常数级局域转移，串行展开 T=poly(n) 步即可模拟任意 TIME(T) 图灵机。',
    reference: 'Feng et al. (2023, NeurIPS); Merrill & Sabharwal (2024, ICLR); Li et al. (2024, ICLR).',
    nuance: '若 CoT 长度受限为 O(log n) 步，则表达能力仅覆盖 L 的附近子类；时间（CoT 长度）正是将并行 TC⁰ 硬件提升至 P 的核心资源。',
  },
];

const CircuitHierarchyExplorer: React.FC<{ caption?: string }> = ({ caption }) => {
  const [selectedId, setSelectedId] = useState<string>('transformer-tc0');
  const [hoveredClass, setHoveredClass] = useState<ClassId | null>(null);

  const selected = TASK_BADGES.find((b) => b.id === selectedId) ?? TASK_BADGES[0];

  const handleClassClick = (cid: ClassId) => {
    const match = TASK_BADGES.find((b) => b.primaryClass === cid);
    if (match) setSelectedId(match.id);
  };

  const rigorColors = {
    teal: { bg: 'var(--accent-teal-soft)', fg: 'var(--accent-teal)' },
    amber: { bg: 'var(--accent-amber-soft)', fg: 'var(--accent-amber)' },
    indigo: { bg: 'var(--accent-indigo-soft)', fg: 'var(--accent-indigo)' },
    plum: { bg: 'var(--accent-plum-soft)', fg: 'var(--accent-plum)' },
  }[selected.rigorTone];

  return (
    <VizCard
      eyebrow="Module 2 · 并行深度复杂性全景"
      title="电路复杂性层级与现代 AI 架构定位图"
      description={
        caption ||
        '点击任意任务或 AI 模型徽章（或直接点击图中复杂性区域），查看其严格上下界、开放分离问题 (?) 与文献出处。'
      }
      footer={
        <span>
          <strong>试试看：</strong>依次点击 <code>PARITY</code> → <code>MOD₃</code> →{' '}
          <code>Log-Precision Transformer</code> → <code>O(log n) 深度 Transformer</code> →{' '}
          <code>Transformer + poly(n) CoT</code>，观察已证分离（<code>⊊</code>）与依赖假设的开放分离（<code>?</code>）。
        </span>
      }
    >
      {/* Task & AI Badges */}
      <div className="mb-4 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider mr-1"
            style={{ color: 'var(--text-tertiary)' }}
          >
            经典任务
          </span>
          {TASK_BADGES.filter((b) => b.kind === 'task').map((b) => (
            <VizButton
              key={b.id}
              active={b.id === selectedId}
              onClick={() => setSelectedId(b.id)}
            >
              {b.label}
            </VizButton>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider mr-1"
            style={{ color: 'var(--text-tertiary)' }}
          >
            AI 模型
          </span>
          {TASK_BADGES.filter((b) => b.kind === 'ai').map((b) => (
            <VizButton
              key={b.id}
              active={b.id === selectedId}
              onClick={() => setSelectedId(b.id)}
            >
              {b.label}
            </VizButton>
          ))}
        </div>
      </div>

      {/* Nested Staircase SVG */}
      <div
        className="rounded-xl border p-2 overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-paper)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <svg viewBox="0 0 840 406" className="w-full h-auto select-none">
          <defs>
            <pattern
              id="m02-hatch-forbidden"
              width="8"
              height="8"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="8"
                stroke="var(--accent-plum)"
                strokeWidth="1.5"
                strokeOpacity="0.28"
              />
            </pattern>
          </defs>

          {/* Outer Non-uniform P/poly dashed envelope */}
          <rect
            x={14}
            y={12}
            width={812}
            height={380}
            rx={20}
            fill="none"
            stroke="var(--text-tertiary)"
            strokeWidth={1.6}
            strokeDasharray="7 5"
          />
          <text
            x={32}
            y={28}
            fontSize={11.5}
            fontWeight={600}
            fill="var(--text-secondary)"
          >
            P/poly（非一致多项式规模电路，含不可判定一元语言）
          </text>
          <text
            x={810}
            y={28}
            fontSize={10.5}
            textAnchor="end"
            fill="var(--text-tertiary)"
          >
            虚线内展示一致层级：AC⁰ ⊊ AC⁰[p] ⊊ TC⁰ ⊆ NC¹ ⊆ L ⊆ NL ⊆ NC ⊆ P
          </text>

          {/* Draw classes from outermost P down to innermost AC0 */}
          {[...HIERARCHY_CLASSES].reverse().map((cls) => {
            const isPrimary = selected.primaryClass === cls.id;
            const isSpanned = selected.spanClasses.includes(cls.id);
            const isForbidden = selected.forbiddenClasses.includes(cls.id);
            const isHovered = hoveredClass === cls.id;

            let fill = 'var(--bg-surface)';
            let stroke = 'var(--border-strong)';
            let strokeWidth = 1.25;
            if (isForbidden) {
              fill = 'var(--accent-plum-soft)';
              stroke = 'var(--accent-plum)';
              strokeWidth = 1.8;
            } else if (isPrimary) {
              fill =
                selected.kind === 'ai'
                  ? 'var(--accent-indigo-soft)'
                  : 'var(--accent-teal-soft)';
              stroke =
                selected.kind === 'ai'
                  ? 'var(--accent-indigo)'
                  : 'var(--accent-teal)';
              strokeWidth = 2.4;
            } else if (isSpanned) {
              fill = 'color-mix(in srgb, var(--accent-indigo-soft) 68%, var(--bg-surface))';
              stroke = 'var(--accent-indigo)';
              strokeWidth = 1.6;
            } else if (isHovered) {
              fill = 'var(--bg-muted)';
              stroke = 'var(--accent-indigo)';
              strokeWidth = 1.5;
            }

            return (
              <g
                key={cls.id}
                onClick={() => handleClassClick(cls.id)}
                onMouseEnter={() => setHoveredClass(cls.id)}
                onMouseLeave={() => setHoveredClass(null)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={cls.x}
                  y={cls.y}
                  width={cls.w}
                  height={cls.h}
                  rx={12}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                />
                {isForbidden && (
                  <rect
                    x={cls.x}
                    y={cls.y}
                    width={cls.w}
                    height={cls.h}
                    rx={12}
                    fill="url(#m02-hatch-forbidden)"
                    pointerEvents="none"
                  />
                )}
                {/* Class label anchored in its exclusive right strip (or center for AC0) */}
                <text
                  x={cls.labelX}
                  y={cls.id === 'AC0' ? 182 : cls.y + 26}
                  textAnchor="middle"
                  fontSize={isPrimary ? 15.5 : 13.5}
                  fontWeight={700}
                  fill={
                    isForbidden
                      ? 'var(--accent-plum)'
                      : isPrimary
                        ? selected.kind === 'ai'
                          ? 'var(--accent-indigo)'
                          : 'var(--accent-teal)'
                        : 'var(--text-ink)'
                  }
                >
                  {cls.label}
                </text>
                <text
                  x={cls.labelX}
                  y={cls.id === 'AC0' ? 199 : cls.y + 42}
                  textAnchor="middle"
                  fontSize={9.2}
                  fill="var(--text-secondary)"
                >
                  {cls.sublabel.split('·')[0]}
                </text>
                {cls.sublabel.includes('·') && (
                  <text
                    x={cls.labelX}
                    y={cls.id === 'AC0' ? 212 : cls.y + 54}
                    textAnchor="middle"
                    fontSize={9.2}
                    fill="var(--text-secondary)"
                  >
                    {cls.sublabel.split('·')[1]}
                  </text>
                )}
                {isForbidden && (
                  <g>
                    <rect
                      x={cls.labelX - 24}
                      y={229}
                      width={48}
                      height={18}
                      rx={9}
                      fill="var(--accent-plum)"
                    />
                    <text
                      x={cls.labelX}
                      y={241.5}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={700}
                      fill="var(--bg-surface)"
                    >
                      已证 ∉
                    </text>
                  </g>
                )}
                {isPrimary && !isForbidden && (
                  <g>
                    <rect
                      x={cls.labelX - 30}
                      y={cls.y + cls.h - 28}
                      width={60}
                      height={19}
                      rx={9.5}
                      fill={
                        selected.kind === 'ai'
                          ? 'var(--accent-indigo)'
                          : 'var(--accent-teal)'
                      }
                    />
                    <text
                      x={cls.labelX}
                      y={cls.y + cls.h - 15.2}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={700}
                      fill="var(--bg-surface)"
                    >
                      {selected.kind === 'ai' ? '模型定位' : '任务位置'}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Separation Badges on right boundary of each inner class */}
          {HIERARCHY_CLASSES.filter((c) => c.sepRight).map((c) => {
            const sep = c.sepRight!;
            return (
              <g key={`sep-${c.id}`}>
                <title>{sep.tip}</title>
                <circle
                  cx={sep.x}
                  cy={203}
                  r={11}
                  fill={sep.proven ? 'var(--accent-teal-soft)' : 'var(--accent-amber-soft)'}
                  stroke={sep.proven ? 'var(--accent-teal)' : 'var(--accent-amber)'}
                  strokeWidth={1.6}
                />
                <text
                  x={sep.x}
                  y={207.5}
                  textAnchor="middle"
                  fontSize={sep.proven ? 13 : 12.5}
                  fontWeight={800}
                  fill={sep.proven ? 'var(--accent-teal)' : 'var(--accent-amber)'}
                >
                  {sep.sym}
                </text>
              </g>
            );
          })}

          {/* Bottom legend inside P/poly */}
          <g transform="translate(36, 382)">
            <circle cx={6} cy={-3} r={5} fill="var(--accent-teal-soft)" stroke="var(--accent-teal)" strokeWidth={1.4} />
            <text x={16} y={0.5} fontSize={10} fill="var(--text-secondary)">
              ⊊ 已无条件证明严格分离
            </text>
            <circle cx={170} cy={-3} r={5} fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth={1.4} />
            <text x={180} y={0.5} fontSize={10} fill="var(--text-secondary)">
              ? 开放分离问题（悬停查看）
            </text>
            <rect x={352} y={-9} width={16} height={10} rx={2} fill="url(#m02-hatch-forbidden)" stroke="var(--accent-plum)" strokeWidth={1.1} />
            <text x={374} y={0.5} fontSize={10} fill="var(--text-secondary)">
              已证排除区域 (∉)
            </text>
            <rect x={492} y={-9} width={16} height={10} rx={2} fill="var(--accent-indigo-soft)" stroke="var(--accent-indigo)" strokeWidth={1.1} />
            <text x={514} y={0.5} fontSize={10} fill="var(--text-secondary)">
              当前选中模型 / 跨越范围
            </text>
          </g>
        </svg>
      </div>

      {/* Selected Detail Panel */}
      <div
        className="mt-4 rounded-xl border p-4 flex flex-col gap-2.5"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-muted) 45%, var(--bg-surface))',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-editorial text-[1.05rem] font-bold" style={{ color: 'var(--text-ink)' }}>
              {selected.label}
            </span>
            <span
              className="font-mono-code text-[0.78rem] px-2 py-0.5 rounded-md font-semibold"
              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-ink)' }}
            >
              {selected.statusLabel}
            </span>
          </div>
          <span
            className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: rigorColors.bg, color: rigorColors.fg }}
          >
            {selected.rigorTag}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[0.83rem] leading-relaxed">
          <div>
            <div className="text-[11px] font-semibold mb-0.5" style={{ color: 'var(--text-tertiary)' }}>
              严格定位
            </div>
            <div style={{ color: 'var(--text-ink)' }}>{selected.placement}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold mb-0.5" style={{ color: 'var(--text-tertiary)' }}>
              代表定理
            </div>
            <div style={{ color: 'var(--text-ink)' }}>{selected.theorem}</div>
          </div>
        </div>

        <div
          className="pt-2 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[0.78rem]"
          style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
        >
          <span className="flex items-start gap-1.5">
            <Info size={14} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-indigo)' }} />
            <span>{selected.nuance}</span>
          </span>
          <span className="font-mono-code text-[0.72rem] shrink-0" style={{ color: 'var(--text-tertiary)' }}>
            文献：{selected.reference}
          </span>
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// 2. poly-approx-parity
// ============================================================================

// Exact BigInt binomial CDF divided by 2^n, scaled to IEEE-754 double accurately
function computeExactBinomialCdf(n: number): {
  ratios: number[];
  log2Counts: number[];
  twoPowN: bigint;
} {
  const twoPowN = 1n << BigInt(n);
  const SCALE = 1_000_000_000n; // 9 exact decimal digits
  const ratios: number[] = [];
  const log2Counts: number[] = [];

  let binom = 1n;
  let cum = 0n;
  for (let k = 0; k <= n; k++) {
    if (k > 0) {
      binom = (binom * BigInt(n - k + 1)) / BigInt(k);
    }
    cum += binom;
    const scaled = (cum * SCALE) / twoPowN;
    ratios.push(Number(scaled) / 1e9);
    // Exact integer bit-length approximation for log2(cum)
    const bits = cum.toString(2);
    const topBits = bits.length > 16 ? parseInt(bits.slice(0, 16), 2) / Math.pow(2, 16) : 0;
    const log2Val =
      bits.length > 16 ? bits.length + Math.log2(topBits) : Math.log2(Number(cum));
    log2Counts.push(log2Val);
  }
  return { ratios, log2Counts, twoPowN };
}

function formatRatioPct(r: number): string {
  return `${(r * 100).toFixed(2)}%`;
}

function formatBigCount(n: number, ratio: number): string {
  const log10Val = n * Math.LOG10E * Math.LN2 + Math.log10(Math.max(ratio, 1e-30));
  if (log10Val < 6) {
    return Math.round(Math.pow(10, log10Val)).toLocaleString('en-US');
  }
  const exp = Math.floor(log10Val);
  const mant = Math.pow(10, log10Val - exp);
  return `${mant.toFixed(2)}×10^${exp}`;
}

const PolyApproxParity: React.FC<{ caption?: string }> = ({ caption }) => {
  const [n, setN] = useState(100);
  const [degD, setDegD] = useState(6);
  const [goodFrac, setGoodFrac] = useState(0.92);
  const [circuitDepth, setCircuitDepth] = useState(2);

  const maxD = Math.floor(n / 2);
  const effD = Math.min(degD, maxD);
  const maxPolyDeg = Math.min(n, Math.floor(n / 2) + effD);

  const { ratios, log2Counts } = useMemo(() => computeExactBinomialCdf(n), [n]);

  const availRatio = ratios[maxPolyDeg];
  const availLog2 = log2Counts[maxPolyDeg];
  const reqLog2 = n + Math.log2(goodFrac);
  const contradiction = availRatio < goodFrac;
  const sqrtN = Math.sqrt(n);

  // SVG plot geometry for CDF curve
  const W = 560;
  const H = 228;
  const pad = { top: 22, right: 20, bottom: 38, left: 50 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const xOf = (k: number) => pad.left + (k / n) * plotW;
  const yOf = (r: number) => pad.top + (1 - r) * plotH;

  const cdfPath = useMemo(() => {
    const pts: string[] = [];
    for (let k = 0; k <= n; k++) {
      pts.push(`${k === 0 ? 'M' : 'L'} ${xOf(k).toFixed(2)} ${yOf(ratios[k]).toFixed(2)}`);
    }
    return pts.join(' ');
  }, [n, ratios]);

  const areaPath = useMemo(() => {
    const pts: string[] = [`M ${xOf(0).toFixed(2)} ${yOf(0).toFixed(2)}`];
    for (let k = 0; k <= maxPolyDeg; k++) {
      pts.push(`L ${xOf(k).toFixed(2)} ${yOf(ratios[k]).toFixed(2)}`);
    }
    pts.push(`L ${xOf(maxPolyDeg).toFixed(2)} ${yOf(0).toFixed(2)} Z`);
    return pts.join(' ');
  }, [n, ratios, maxPolyDeg]);

  const ellRows = [1, 2, 3, 4, 5, 6, 8];

  return (
    <VizCard
      eyebrow="Module 2 · Razborov-Smolensky 下界"
      title="低次多项式逼近 PARITY 与精确维度计数矛盾"
      description={
        caption ||
        '若次数 ≤ D 的多项式在好集合 G 上与 PARITY 一致，则 G 上任意函数均可被次数 ≤ ⌊n/2⌋ + D 的多线性多项式表示，从而导出精确计数上界。'
      }
      footer={
        <span>
          <strong>试试看：</strong>保持 <code>n = 100</code>、<code>|G|/2ⁿ = 0.92</code>，拖动逼近次数{' '}
          <code>D</code> 跨越 <code>{Math.ceil(0.7 * Math.sqrt(100))}</code>（约 <code>0.7√n</code>），观察可用维度如何精确越过矛盾红线。
        </span>
      }
    >
      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <VizSlider
          label="输入维度 n"
          value={n}
          min={10}
          max={200}
          step={2}
          displayValue={`${n}`}
          onChange={(val) => {
            setN(val);
            if (degD > Math.floor(val / 2)) setDegD(Math.floor(val / 2));
          }}
        />
        <VizSlider
          label={`逼近次数 D (≈ ${(effD / sqrtN).toFixed(2)}√n)`}
          value={effD}
          min={1}
          max={maxD}
          step={1}
          displayValue={`D = ${effD}`}
          onChange={setDegD}
        />
        <VizSlider
          label="好集合比例 |G| / 2ⁿ"
          value={goodFrac}
          min={0.55}
          max={0.99}
          step={0.01}
          displayValue={`${(goodFrac * 100).toFixed(0)}%`}
          onChange={setGoodFrac}
        />
      </div>

      {/* Verdict Banner */}
      <div
        className="mb-4 rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: contradiction ? 'var(--accent-plum-soft)' : 'var(--accent-teal-soft)',
          borderColor: contradiction ? 'var(--accent-plum)' : 'var(--accent-teal)',
        }}
      >
        <div className="flex items-center gap-2">
          {contradiction ? (
            <AlertTriangle size={18} style={{ color: 'var(--accent-plum)' }} />
          ) : (
            <CheckCircle2 size={18} style={{ color: 'var(--accent-teal)' }} />
          )}
          <span
            className="text-[0.88rem] font-bold"
            style={{ color: contradiction ? 'var(--accent-plum)' : 'var(--accent-teal)' }}
          >
            {contradiction
              ? '计数矛盾成立！低次逼近不可能！'
              : '维度上界 ≥ |G|（此参数下暂未触发计数矛盾）'}
          </span>
        </div>
        <span
          className="font-mono-code text-[0.78rem]"
          style={{ color: 'var(--text-ink)' }}
        >
          可用 {formatRatioPct(availRatio)} {contradiction ? '<' : '≥'} 所需 {formatRatioPct(goodFrac)}
        </span>
      </div>

      {/* StatChips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
        <StatChip
          label="所需生成空间下界 |G|/2ⁿ"
          value={formatRatioPct(goodFrac)}
          tone="indigo"
        />
        <StatChip
          label={`可用维度上界 (次数 ≤ ${maxPolyDeg})`}
          value={formatRatioPct(availRatio)}
          tone={contradiction ? 'plum' : 'teal'}
        />
        <StatChip
          label="维度差（bit / log₂）"
          value={`${availLog2 >= reqLog2 ? '+' : ''}${(availLog2 - reqLog2).toFixed(2)}`}
          tone={contradiction ? 'plum' : 'teal'}
        />
        <StatChip
          label="可用多项式基数估计"
          value={formatBigCount(n, availRatio)}
          tone="neutral"
        />
      </div>

      {/* Main Chart + Side Bar Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div
          className="lg:col-span-2 rounded-xl border p-3"
          style={{
            backgroundColor: 'var(--bg-paper)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="text-[0.76rem] font-semibold mb-1.5 flex items-center justify-between" style={{ color: 'var(--text-secondary)' }}>
            <span>精确归一化二项式和：Σₖ₌₀ᵐ C(n, k) / 2ⁿ（BigInt 精确计算）</span>
            <span className="font-mono-code" style={{ color: 'var(--text-tertiary)' }}>n = {n}</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
            {/* Y gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={yOf(tick)}
                  x2={W - pad.right}
                  y2={yOf(tick)}
                  stroke="var(--border-hairline)"
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                />
                <text
                  x={pad.left - 8}
                  y={yOf(tick) + 3.5}
                  textAnchor="end"
                  fontSize={10}
                  fill="var(--text-tertiary)"
                >
                  {(tick * 100).toFixed(0)}%
                </text>
              </g>
            ))}

            {/* Shaded available dimension area */}
            <path
              d={areaPath}
              fill={contradiction ? 'var(--accent-plum-soft)' : 'var(--accent-teal-soft)'}
              opacity={0.9}
            />

            {/* CDF line */}
            <path
              d={cdfPath}
              fill="none"
              stroke="var(--accent-indigo)"
              strokeWidth={2.2}
            />

            {/* Halfway n/2 reference */}
            <line
              x1={xOf(Math.floor(n / 2))}
              y1={pad.top}
              x2={xOf(Math.floor(n / 2))}
              y2={yOf(0)}
              stroke="var(--text-tertiary)"
              strokeWidth={1.1}
              strokeDasharray="3 3"
            />
            <text
              x={xOf(Math.floor(n / 2))}
              y={pad.top - 6}
              textAnchor="middle"
              fontSize={9.5}
              fill="var(--text-tertiary)"
            >
              ⌊n/2⌋={Math.floor(n / 2)}
            </text>

            {/* Required |G|/2^n horizontal dashed line */}
            <line
              x1={pad.left}
              y1={yOf(goodFrac)}
              x2={W - pad.right}
              y2={yOf(goodFrac)}
              stroke="var(--accent-amber)"
              strokeWidth={1.8}
              strokeDasharray="6 4"
            />
            <text
              x={pad.left + 6}
              y={yOf(goodFrac) - 5}
              fontSize={9.8}
              fontWeight={700}
              fill="var(--accent-amber)"
            >
              |G|/2ⁿ = {(goodFrac * 100).toFixed(0)}%
            </text>

            {/* Current degree cutoff m = floor(n/2) + D */}
            <line
              x1={xOf(maxPolyDeg)}
              y1={yOf(availRatio)}
              x2={xOf(maxPolyDeg)}
              y2={yOf(0)}
              stroke={contradiction ? 'var(--accent-plum)' : 'var(--accent-teal)'}
              strokeWidth={1.8}
            />
            <circle
              cx={xOf(maxPolyDeg)}
              cy={yOf(availRatio)}
              r={4.8}
              fill={contradiction ? 'var(--accent-plum)' : 'var(--accent-teal)'}
              stroke="var(--bg-paper)"
              strokeWidth={1.5}
            />
            <text
              x={Math.min(W - pad.right - 4, Math.max(pad.left + 58, xOf(maxPolyDeg) + (maxPolyDeg > n * 0.72 ? -8 : 8)))}
              y={Math.max(pad.top + 14, yOf(availRatio) + 14)}
              textAnchor={maxPolyDeg > n * 0.72 ? 'end' : 'start'}
              fontSize={9.8}
              fontWeight={700}
              fill={contradiction ? 'var(--accent-plum)' : 'var(--accent-teal)'}
            >
              m={maxPolyDeg} ({formatRatioPct(availRatio)})
            </text>

            {/* X-axis ticks */}
            {[0, Math.floor(n / 4), Math.floor(n / 2), Math.floor((3 * n) / 4), n].map((k) => (
              <text
                key={k}
                x={xOf(k)}
                y={H - 16}
                textAnchor="middle"
                fontSize={10}
                fill="var(--text-tertiary)"
              >
                {k}
              </text>
            ))}
            <text
              x={pad.left + plotW / 2}
              y={H - 3}
              textAnchor="middle"
              fontSize={10.2}
              fill="var(--text-secondary)"
            >
              多线性多项式最大允许次数 m = ⌊n/2⌋ + D
            </text>
          </svg>
        </div>

        {/* Direct Normalized Bar Comparison */}
        <div
          className="rounded-xl border p-3.5 flex flex-col justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-paper)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="text-[0.78rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            归一化维度对比（均除以 2ⁿ）
          </div>
          <div className="flex flex-col gap-3.5">
            <div>
              <div className="flex justify-between text-[0.78rem] mb-1">
                <span style={{ color: 'var(--text-ink)' }}>所需下界 |G|/2ⁿ</span>
                <span className="font-mono-code font-bold" style={{ color: 'var(--accent-amber)' }}>
                  {formatRatioPct(goodFrac)}
                </span>
              </div>
              <div className="w-full h-5 rounded-md overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
                <div
                  className="h-full rounded-md transition-all duration-150"
                  style={{
                    width: `${goodFrac * 100}%`,
                    backgroundColor: 'var(--accent-amber)',
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[0.78rem] mb-1">
                <span style={{ color: 'var(--text-ink)' }}>可用多项式维度上界</span>
                <span
                  className="font-mono-code font-bold"
                  style={{ color: contradiction ? 'var(--accent-plum)' : 'var(--accent-teal)' }}
                >
                  {formatRatioPct(availRatio)}
                </span>
              </div>
              <div className="w-full h-5 rounded-md overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
                <div
                  className="h-full rounded-md transition-all duration-150"
                  style={{
                    width: `${Math.min(100, availRatio * 100)}%`,
                    backgroundColor: contradiction ? 'var(--accent-plum)' : 'var(--accent-teal)',
                  }}
                />
              </div>
            </div>
          </div>

          <div
            className="text-[0.76rem] leading-relaxed rounded-lg p-2.5 border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            若 <code>deg(p) ≤ {effD}</code> 且在 <code>G</code> 上拟合{' '}
            <code>∏xᵢ</code>，则任意高次单项式 <code>x_S</code>（<code>|S| &gt; ⌊n/2⌋</code>）均可改写为{' '}
            <code>p(x)·x_&#123;S̄&#125;</code>，次数骤降至 <code>≤ {maxPolyDeg}</code>。
          </div>
        </div>
      </div>

      {/* F_3 OR_k probabilistic polynomial trade-off table */}
      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-[0.8rem] font-semibold" style={{ color: 'var(--text-ink)' }}>
            𝔽₃ 上 ORₖ 概率多项式权衡表：错误率 2⁻ˡ vs 单门度数 2ℓ
          </span>
          <div className="flex items-center gap-1.5 text-[0.75rem]">
            <span style={{ color: 'var(--text-tertiary)' }}>电路深度 d =</span>
            {[2, 3, 4].map((d) => (
              <VizButton
                key={d}
                active={circuitDepth === d}
                onClick={() => setCircuitDepth(d)}
              >
                {d}
              </VizButton>
            ))}
          </div>
        </div>
        <div
          className="overflow-x-auto rounded-xl border"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
        >
          <table className="w-full text-[0.79rem] border-collapse">
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                <th className="py-2 px-3 text-left font-semibold">重复次数 ℓ</th>
                <th className="py-2 px-3 text-left font-semibold">单门错误率 ≤ 2⁻ˡ</th>
                <th className="py-2 px-3 text-left font-semibold">单门度数 2ℓ</th>
                <th className="py-2 px-3 text-left font-semibold">复合深度 d={circuitDepth} 总度数 (2ℓ)ᵈ</th>
                <th className="py-2 px-3 text-left font-semibold">
                  当 D=(2ℓ)ᵈ 时是否触发矛盾 (vs |G|/2ⁿ)
                </th>
              </tr>
            </thead>
            <tbody>
              {ellRows.map((ell) => {
                const err = Math.pow(2, -ell);
                const singleDeg = 2 * ell;
                const totalDeg = Math.pow(singleDeg, circuitDepth);
                const m = Math.min(n, Math.floor(n / 2) + totalDeg);
                const hits = totalDeg <= maxD && ratios[m] < goodFrac;
                return (
                  <tr
                    key={ell}
                    className="border-t"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <td className="py-1.5 px-3 font-mono-code font-semibold" style={{ color: 'var(--text-ink)' }}>
                      ℓ = {ell}
                    </td>
                    <td className="py-1.5 px-3 font-mono-code" style={{ color: 'var(--text-secondary)' }}>
                      1/{Math.pow(2, ell)} ({(err * 100).toFixed(2)}%)
                    </td>
                    <td className="py-1.5 px-3 font-mono-code" style={{ color: 'var(--accent-indigo)' }}>
                      {singleDeg}
                    </td>
                    <td className="py-1.5 px-3 font-mono-code font-semibold" style={{ color: 'var(--text-ink)' }}>
                      {totalDeg.toLocaleString('en-US')}
                    </td>
                    <td className="py-1.5 px-3">
                      <span
                        className="font-mono-code text-[0.74rem] px-2 py-0.5 rounded-full font-semibold"
                        style={{
                          backgroundColor: hits
                            ? 'var(--accent-plum-soft)'
                            : 'var(--bg-muted)',
                          color: hits ? 'var(--accent-plum)' : 'var(--text-tertiary)',
                        }}
                      >
                        {totalDeg > maxD
                          ? `D=${totalDeg} > ⌊n/2⌋`
                          : hits
                            ? `触发矛盾 (C=${formatRatioPct(ratios[m])})`
                            : `未触发 (C=${formatRatioPct(ratios[m])})`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-1.5 text-[0.74rem]" style={{ color: 'var(--text-tertiary)' }}>
          注：构造 qⱼ(x) = (Σᵢ∈Sⱼ xᵢ)² ∈ 𝔽₃，对 x≠0ᵏ 每次随机子集 Sⱼ 命中非零概率 ≥ 1/2，因此 Q(x) = 1 − ∏ⱼ₌₁ˡ(1−qⱼ(x)) 仅在 x≠0ᵏ 时以 ≤ 2⁻ˡ 概率出错，且度数 ≤ 2ℓ。
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// 3. cot-depth-time
// ============================================================================

type Perm5 = [number, number, number, number, number];

const PERM_ALPHABET: Array<{ label: string; perm: Perm5 }> = [
  { label: 'e', perm: [0, 1, 2, 3, 4] },
  { label: '(12)', perm: [1, 0, 2, 3, 4] },
  { label: '(23)', perm: [0, 2, 1, 3, 4] },
  { label: '(123)', perm: [1, 2, 0, 3, 4] },
  { label: '(12345)', perm: [1, 2, 3, 4, 0] },
];

const IDENTITY_5: Perm5 = [0, 1, 2, 3, 4];

// Composition convention: apply prev first, then sigma: result[i] = sigma[prev[i]]
function composeS5(sigma: Perm5, prev: Perm5): Perm5 {
  return [
    sigma[prev[0]],
    sigma[prev[1]],
    sigma[prev[2]],
    sigma[prev[3]],
    sigma[prev[4]],
  ];
}

function formatCycle(p: Perm5): string {
  const visited = [false, false, false, false, false];
  const cycles: string[] = [];
  for (let i = 0; i < 5; i++) {
    if (visited[i] || p[i] === i) continue;
    const cyc: number[] = [];
    let cur = i;
    while (!visited[cur]) {
      visited[cur] = true;
      cyc.push(cur + 1);
      cur = p[cur];
    }
    if (cyc.length > 1) cycles.push(`(${cyc.join('')})`);
  }
  return cycles.length === 0 ? 'e' : cycles.join('');
}

function formatTuple(p: Perm5): string {
  return `[${p.map((v) => v + 1).join(',')}]`;
}

function randomS5Seq(seed: number, len = 6): string[] {
  const rng = mulberry32(seed);
  const pool = PERM_ALPHABET.slice(1); // bias toward non-identity so tracking is rich
  const out: string[] = [];
  for (let i = 0; i < len; i++) {
    out.push(pool[Math.floor(rng() * pool.length)].label);
  }
  return out;
}

function randomBits(seed: number, len = 10): number[] {
  const rng = mulberry32(seed);
  return Array.from({ length: len }, () => (rng() < 0.5 ? 0 : 1));
}

const CotDepthTime: React.FC<{ caption?: string }> = ({ caption }) => {
  const [task, setTask] = useState<'s5' | 'parity'>('s5');
  const [seed, setSeed] = useState(42);
  const [s5Seq, setS5Seq] = useState<string[]>(['(12345)', '(12)', '(123)', '(23)', '(12345)', '(12)']);
  const [bits, setBits] = useState<number[]>([1, 0, 1, 1, 0, 1, 1, 1, 0, 1]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const length = task === 's5' ? s5Seq.length : bits.length;

  // Compute exact ground-truth intermediate states h_0..h_L
  const s5States = useMemo(() => {
    const states: Perm5[] = [IDENTITY_5];
    let cur = IDENTITY_5;
    for (const lbl of s5Seq) {
      const token = PERM_ALPHABET.find((t) => t.label === lbl)?.perm ?? IDENTITY_5;
      cur = composeS5(token, cur);
      states.push(cur);
    }
    return states;
  }, [s5Seq]);

  const parityStates = useMemo(() => {
    const states: number[] = [0];
    let cur = 0;
    for (const b of bits) {
      cur = cur ^ b;
      states.push(cur);
    }
    return states;
  }, [bits]);

  useEffect(() => {
    if (!playing) return;
    if (step >= length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStep((s) => Math.min(length, s + 1));
    }, 850);
    return () => window.clearTimeout(timer);
  }, [playing, step, length]);

  const switchTask = (next: 's5' | 'parity') => {
    setTask(next);
    setStep(0);
    setPlaying(false);
  };

  const handleRandomize = () => {
    const nextSeed = seed + 17;
    setSeed(nextSeed);
    setPlaying(false);
    setStep(0);
    if (task === 's5') {
      setS5Seq(randomS5Seq(nextSeed, 6));
    } else {
      setBits(randomBits(nextSeed, 10));
    }
  };

  const appendS5 = (lbl: string) => {
    if (s5Seq.length >= 8) return;
    setS5Seq((prev) => [...prev, lbl]);
    setPlaying(false);
    setStep(0);
  };

  const removeLastS5 = () => {
    if (s5Seq.length <= 4) return;
    setS5Seq((prev) => prev.slice(0, -1));
    setPlaying(false);
    setStep(0);
  };

  const toggleBit = (idx: number) => {
    setBits((prev) => prev.map((b, i) => (i === idx ? 1 - b : b)));
    setPlaying(false);
    setStep(0);
  };

  const changeBitLen = (delta: number) => {
    setBits((prev) => {
      const target = Math.max(8, Math.min(12, prev.length + delta));
      if (target === prev.length) return prev;
      if (target < prev.length) return prev.slice(0, target);
      return [...prev, (seed + prev.length) % 2];
    });
    setPlaying(false);
    setStep(0);
  };

  const activeInputIdx = step > 0 ? step - 1 : -1;
  const curS5 = s5States[Math.min(step, s5States.length - 1)];
  const finalS5 = s5States[s5States.length - 1];
  const curParity = parityStates[Math.min(step, parityStates.length - 1)];
  const finalParity = parityStates[parityStates.length - 1];

  // SVG constants for left parallel diagram
  const leftInputs = task === 's5' ? s5Seq : bits.map(String);

  return (
    <VizCard
      eyebrow="Module 2 · 深度-时间权衡模拟"
      title="固定常数深度前向 (无 CoT) vs 自回归思维链 (CoT) 步进模拟器"
      description={
        caption ||
        '对比单次固定常数深度并行前向（模拟 TC⁰）与逐步展开中间状态的 CoT 草稿如何利用 O(L) 串行时间完成非阿贝尔状态追踪。'
      }
      footer={
        <span>
          <strong>试试看：</strong>在 <code>S₅ 置换复合</code> 下手动拼接 <code>(12345)</code> 与 <code>(12)</code>，然后点击{' '}
          <code>自动播放</code>，观察 CoT 如何每一步只读取 <strong>上一状态 hₜ₋₁ + 当前输入 xₜ</strong> 两个 Token 即精确算出复合群乘积。
        </span>
      }
    >
      {/* Task switch & sequence editor */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5">
          <VizButton active={task === 's5'} onClick={() => switchTask('s5')}>
            任务 A：S₅ 置换复合 (非阿贝尔)
          </VizButton>
          <VizButton active={task === 'parity'} onClick={() => switchTask('parity')}>
            任务 B：PARITY 奇偶累积 (阿贝尔)
          </VizButton>
        </div>
        <VizButton onClick={handleRandomize}>
          <span className="inline-flex items-center gap-1.5">
            <Shuffle size={13} /> 随机生成
          </span>
        </VizButton>
      </div>

      {/* Input editor strip */}
      <div
        className="rounded-xl border p-3 mb-4"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-muted) 40%, var(--bg-surface))',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {task === 's5' ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[0.76rem]">
              <span style={{ color: 'var(--text-secondary)' }}>点击追加置换（长度 4–8）：</span>
              {PERM_ALPHABET.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  disabled={s5Seq.length >= 8}
                  onClick={() => appendS5(t.label)}
                  className="font-mono-code px-2 py-0.5 rounded border text-[0.76rem] font-semibold cursor-pointer disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-ink)',
                  }}
                >
                  +{t.label}
                </button>
              ))}
              <button
                type="button"
                disabled={s5Seq.length <= 4}
                onClick={removeLastS5}
                className="px-2 py-0.5 rounded border text-[0.74rem] cursor-pointer disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--accent-plum-soft)',
                  borderColor: 'var(--accent-plum)',
                  color: 'var(--accent-plum)',
                }}
              >
                删末尾
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[0.76rem]" style={{ color: 'var(--text-secondary)' }}>
              <span>复合约定：从左到右作用</span>
              <code className="font-mono-code text-[0.74rem]" style={{ color: 'var(--text-ink)' }}>
                hₜ = σₜ ∘ hₜ₋₁
              </code>
              <span className="ml-auto font-mono-code" style={{ color: 'var(--accent-teal)' }}>
                真实终态：{formatCycle(finalS5)} {formatTuple(finalS5)}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[0.78rem]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span style={{ color: 'var(--text-secondary)' }}>点击翻转任意比特：</span>
              {bits.map((b, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggleBit(i)}
                  className="font-mono-code w-7 h-7 rounded-md border font-bold cursor-pointer transition-colors"
                  style={{
                    backgroundColor:
                      i === activeInputIdx
                        ? 'var(--accent-indigo)'
                        : b === 1
                          ? 'var(--accent-teal-soft)'
                          : 'var(--bg-surface)',
                    borderColor:
                      i === activeInputIdx
                        ? 'var(--accent-indigo)'
                        : b === 1
                          ? 'var(--accent-teal)'
                          : 'var(--border-strong)',
                    color:
                      i === activeInputIdx
                        ? 'var(--bg-surface)'
                        : b === 1
                          ? 'var(--accent-teal)'
                          : 'var(--text-secondary)',
                  }}
                >
                  {b}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={bits.length <= 8}
                onClick={() => changeBitLen(-1)}
                className="px-2 py-0.5 rounded border text-[0.74rem] cursor-pointer disabled:opacity-40"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--text-ink)' }}
              >
                -1
              </button>
              <button
                type="button"
                disabled={bits.length >= 12}
                onClick={() => changeBitLen(1)}
                className="px-2 py-0.5 rounded border text-[0.74rem] cursor-pointer disabled:opacity-40"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--text-ink)' }}
              >
                +1
              </button>
              <span className="font-mono-code ml-1" style={{ color: 'var(--accent-teal)' }}>
                真实终态：⊕ = {finalParity}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Side-by-side comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT: Constant-Depth Parallel Forward */}
        <div
          className="rounded-xl border p-3.5 flex flex-col gap-2.5"
          style={{
            backgroundColor: 'var(--bg-paper)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[0.82rem] font-bold" style={{ color: 'var(--text-ink)' }}>
                左：固定常数深度前向（模拟 TC⁰ 一次输出）
              </div>
              <div className="text-[0.72rem]" style={{ color: 'var(--text-tertiary)' }}>
                理论机制示意 · 并行深度 O(1)，无中间状态写回
              </div>
            </div>
            <span
              className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full shrink-0"
              style={{
                backgroundColor:
                  task === 's5' ? 'var(--accent-amber-soft)' : 'var(--accent-teal-soft)',
                color: task === 's5' ? 'var(--accent-amber)' : 'var(--accent-teal)',
              }}
            >
              {task === 's5' ? 'TC⁰ 受阻' : '∈ TC⁰ 可并行计数'}
            </span>
          </div>

          <svg viewBox="0 0 420 226" className="w-full h-auto">
            {/* Layer bands */}
            <rect x={14} y={24} width={392} height={44} rx={8} fill="var(--bg-muted)" opacity={0.55} />
            <text x={24} y={40} fontSize={9.5} fill="var(--text-tertiary)">
              第 1 层：并行局部注意 / 线性聚合
            </text>
            <rect x={14} y={84} width={392} height={44} rx={8} fill="var(--bg-muted)" opacity={0.55} />
            <text x={24} y={100} fontSize={9.5} fill="var(--text-tertiary)">
              第 2 层：固定阈值门融合 (O(1) 深度)
            </text>

            {/* Input tokens at bottom y=190 */}
            {leftInputs.map((tok, i) => {
              const cx = 36 + (i * 348) / Math.max(1, leftInputs.length - 1);
              return (
                <g key={`lin-${i}`}>
                  {/* Fan-in lines to layer 2 (fixed 3 nodes) */}
                  {[120, 210, 300].map((hx, hi) => (
                    <line
                      key={hi}
                      x1={cx}
                      y1={174}
                      x2={hx}
                      y2={116}
                      stroke={task === 's5' ? 'var(--accent-amber)' : 'var(--accent-teal)'}
                      strokeWidth={0.9}
                      opacity={0.32}
                    />
                  ))}
                  <rect
                    x={cx - (task === 's5' ? 23 : 12)}
                    y={174}
                    width={task === 's5' ? 46 : 24}
                    height={24}
                    rx={6}
                    fill="var(--bg-surface)"
                    stroke="var(--border-strong)"
                  />
                  <text
                    x={cx}
                    y={190}
                    textAnchor="middle"
                    fontSize={task === 's5' ? 8.8 : 10.5}
                    fontWeight={600}
                    fill="var(--text-ink)"
                  >
                    {tok}
                  </text>
                </g>
              );
            })}

            {/* Hidden nodes Layer 2 -> Layer 1 */}
            {[120, 210, 300].map((hx, hi) => (
              <g key={`h2-${hi}`}>
                <line
                  x1={hx}
                  y1={96}
                  x2={210}
                  y2={56}
                  stroke={task === 's5' ? 'var(--accent-amber)' : 'var(--accent-teal)'}
                  strokeWidth={1.5}
                  opacity={0.65}
                  strokeDasharray={task === 's5' ? '4 3' : undefined}
                />
                <circle
                  cx={hx}
                  cy={106}
                  r={10}
                  fill="var(--bg-surface)"
                  stroke={task === 's5' ? 'var(--accent-amber)' : 'var(--accent-teal)'}
                  strokeWidth={1.5}
                />
                <text
                  x={hx}
                  y={109.5}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight={700}
                  fill={task === 's5' ? 'var(--accent-amber)' : 'var(--accent-teal)'}
                >
                  {task === 's5' ? '∥' : 'Σ'}
                </text>
              </g>
            ))}

            {/* Output node */}
            <rect
              x={142}
              y={32}
              width={136}
              height={28}
              rx={14}
              fill={task === 's5' ? 'var(--accent-amber-soft)' : 'var(--accent-teal-soft)'}
              stroke={task === 's5' ? 'var(--accent-amber)' : 'var(--accent-teal)'}
              strokeWidth={1.8}
            />
            <text
              x={210}
              y={49.5}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={700}
              fill={task === 's5' ? 'var(--accent-amber)' : 'var(--accent-teal)'}
            >
              {task === 's5' ? '一次性猜测输出 ?' : `并行计数 mod 2 = ${finalParity}`}
            </text>

            <text x={210} y={216} textAnchor="middle" fontSize={9.2} fill="var(--text-tertiary)">
              输入序列长度 L = {leftInputs.length}（并行前向深度固定，不随 L 增长）
            </text>
          </svg>

          <div
            className="text-[0.77rem] leading-relaxed rounded-lg p-2.5 border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            {task === 's5' ? (
              <>
                <strong style={{ color: 'var(--accent-amber)' }}>为何机制上受限？</strong>
                非阿贝尔群 <code>S₅</code> 的乘法不可交换（<code>(12)(23)≠(23)(12)</code>），无法打散成并行求和。
                在 <code>TC⁰ ≠ NC¹</code> 假设下，任意固定常数深度的对数精度前向网络无法精确追踪任意长度的置换链。
              </>
            ) : (
              <>
                <strong style={{ color: 'var(--accent-teal)' }}>重要区分：</strong>
                <code>PARITY</code> 虽然 <code>∉ AC⁰</code>，但属于阿贝尔群 <code>ℤ₂</code> 求和，单层阈值门可先并行统计 1 的总个数再取模 2，因此实际 <strong>∈ TC⁰</strong>！
                切换至 <code>S₅ 置换复合</code> 可看到真正的 <code>NC¹</code> 状态追踪壁垒。
              </>
            )}
          </div>
        </div>

        {/* RIGHT: Autoregressive CoT Scratchpad */}
        <div
          className="rounded-xl border p-3.5 flex flex-col gap-2.5"
          style={{
            backgroundColor: 'var(--bg-paper)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[0.82rem] font-bold" style={{ color: 'var(--text-ink)' }}>
                右：自回归 CoT 草稿（逐步展开 O(L) 步）
              </div>
              <div className="text-[0.72rem]" style={{ color: 'var(--text-tertiary)' }}>
                真实执行每步局部查表：hₜ = hₜ₋₁ · xₜ（仅关注 2 个 Token）
              </div>
            </div>
            <span
              className="font-mono-code text-[10.5px] font-bold px-2 py-0.5 rounded-full shrink-0"
              style={{
                backgroundColor:
                  step === length ? 'var(--accent-teal-soft)' : 'var(--accent-indigo-soft)',
                color: step === length ? 'var(--accent-teal)' : 'var(--accent-indigo)',
              }}
            >
              步数 {step} / {length}
            </span>
          </div>

          {/* Stepper Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <VizButton
              variant="primary"
              disabled={step >= length}
              onClick={() => {
                setPlaying(false);
                setStep((s) => Math.min(length, s + 1));
              }}
            >
              下一步 Token →
            </VizButton>
            <VizButton
              onClick={() => {
                if (step >= length) setStep(0);
                setPlaying((p) => !p);
              }}
            >
              <span className="inline-flex items-center gap-1">
                {playing ? <Pause size={13} /> : <Play size={13} />}
                {playing ? '暂停' : step >= length ? '重播' : '自动播放'}
              </span>
            </VizButton>
            <VizButton
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
            >
              <span className="inline-flex items-center gap-1">
                <RotateCcw size={13} /> 重置
              </span>
            </VizButton>
          </div>

          {/* Attention trace SVG for current step */}
          <svg viewBox="0 0 444 156" className="w-full h-auto">
            {/* Background lane labels */}
            <text x={10} y={28} fontSize={9.2} fontWeight={600} fill="var(--text-tertiary)">
              输入 x
            </text>
            <text x={10} y={111} fontSize={9.2} fontWeight={600} fill="var(--text-tertiary)">
              草稿 h
            </text>

            {/* Draw attention arcs for current step t = step */}
            {step > 0 && (() => {
              const xSpan = 352;
              const nIn = leftInputs.length;
              const xTok = (i: number) => 64 + (i * xSpan) / Math.max(1, nIn);
              const xSt = (t: number) => 64 + (t * xSpan) / Math.max(1, nIn);
              const srcInputX = xTok(step - 1);
              const srcPrevX = xSt(step - 1);
              const dstX = xSt(step);
              return (
                <g>
                  {/* Arc from x_{t-1} to h_t */}
                  <path
                    d={`M ${srcInputX} 38 Q ${(srcInputX + dstX) / 2} 68 ${dstX} 94`}
                    fill="none"
                    stroke="var(--accent-indigo)"
                    strokeWidth={2}
                  />
                  {/* Arc from h_{t-1} to h_t */}
                  <path
                    d={`M ${srcPrevX} 94 Q ${(srcPrevX + dstX) / 2} 72 ${dstX} 94`}
                    fill="none"
                    stroke="var(--accent-teal)"
                    strokeWidth={2}
                  />
                  <rect
                    x={Math.min(340, Math.max(60, (srcPrevX + dstX) / 2 - 42))}
                    y={58}
                    width={84}
                    height={16}
                    rx={8}
                    fill="var(--accent-indigo)"
                  />
                  <text
                    x={Math.min(382, Math.max(102, (srcPrevX + dstX) / 2))}
                    y={69}
                    textAnchor="middle"
                    fontSize={8.5}
                    fontWeight={700}
                    fill="var(--bg-surface)"
                  >
                    局部查表 O(1)
                  </text>
                </g>
              );
            })()}

            {/* Input tokens row */}
            {leftInputs.map((tok, i) => {
              const cx = 64 + (i * 352) / Math.max(1, leftInputs.length);
              const isAct = i === step - 1;
              return (
                <g key={`rin-${i}`}>
                  <rect
                    x={cx - (task === 's5' ? 20 : 10)}
                    y={14}
                    width={task === 's5' ? 40 : 20}
                    height={22}
                    rx={5}
                    fill={isAct ? 'var(--accent-indigo-soft)' : 'var(--bg-surface)'}
                    stroke={isAct ? 'var(--accent-indigo)' : 'var(--border-strong)'}
                    strokeWidth={isAct ? 2 : 1}
                  />
                  <text
                    x={cx}
                    y={28.5}
                    textAnchor="middle"
                    fontSize={task === 's5' ? 8.2 : 9.8}
                    fontWeight={isAct ? 700 : 500}
                    fill={isAct ? 'var(--accent-indigo)' : 'var(--text-ink)'}
                  >
                    {tok}
                  </text>
                </g>
              );
            })}

            {/* CoT state tokens row */}
            {Array.from({ length: length + 1 }, (_, t) => {
              const cx = 64 + (t * 352) / Math.max(1, leftInputs.length);
              const revealed = t <= step;
              const isPrev = t === step - 1 && step > 0;
              const isCur = t === step;
              const lbl =
                task === 's5' ? formatCycle(s5States[t]) : String(parityStates[t]);
              return (
                <g key={`rst-${t}`}>
                  <rect
                    x={cx - (task === 's5' ? 20 : 10)}
                    y={96}
                    width={task === 's5' ? 40 : 20}
                    height={24}
                    rx={6}
                    fill={
                      !revealed
                        ? 'var(--bg-muted)'
                        : isCur
                          ? 'var(--accent-teal-soft)'
                          : isPrev
                            ? 'var(--accent-indigo-soft)'
                            : 'var(--bg-surface)'
                    }
                    stroke={
                      !revealed
                        ? 'var(--border-hairline)'
                        : isCur
                          ? 'var(--accent-teal)'
                          : isPrev
                            ? 'var(--accent-indigo)'
                            : 'var(--border-strong)'
                    }
                    strokeWidth={isCur || isPrev ? 2 : 1}
                    strokeDasharray={!revealed ? '3 2' : undefined}
                  />
                  <text
                    x={cx}
                    y={111.5}
                    textAnchor="middle"
                    fontSize={task === 's5' ? 7.6 : 10}
                    fontWeight={revealed ? 700 : 400}
                    fill={
                      !revealed
                        ? 'var(--text-tertiary)'
                        : isCur
                          ? 'var(--accent-teal)'
                          : 'var(--text-ink)'
                    }
                  >
                    {revealed ? lbl : '·'}
                  </text>
                  <text
                    x={cx}
                    y={134}
                    textAnchor="middle"
                    fontSize={8.2}
                    fill="var(--text-tertiary)"
                  >
                    h{t}
                  </text>
                </g>
              );
            })}

            <text x={222} y={150} textAnchor="middle" fontSize={9.2} fill="var(--text-secondary)">
              {step === 0
                ? '初始状态 h₀ 就绪；点击“下一步 Token”生成 h₁'
                : task === 's5'
                  ? `第 ${step} 步：${s5Seq[step - 1]} ∘ ${formatCycle(s5States[step - 1])} = ${formatCycle(curS5)}`
                  : `第 ${step} 步：h${step - 1}(${parityStates[step - 1]}) ⊕ x${step}(${bits[step - 1]}) = ${curParity}`}
            </text>
          </svg>

          {/* Live State Breakdown */}
          <div className="grid grid-cols-2 gap-2">
            <StatChip
              label="当前 CoT 状态 hₜ"
              value={task === 's5' ? `${formatCycle(curS5)} ${formatTuple(curS5)}` : `奇偶 = ${curParity}`}
              tone={step === length ? 'teal' : 'indigo'}
            />
            <StatChip
              label="单步注意力查询宽度"
              value="2 tokens（固定）"
              tone="neutral"
            />
          </div>
        </div>
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'circuit-hierarchy-explorer': CircuitHierarchyExplorer,
  'poly-approx-parity': PolyApproxParity,
  'cot-depth-time': CotDepthTime,
};
