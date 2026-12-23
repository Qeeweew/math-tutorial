import React, { useMemo, useState } from 'react';
import { Shuffle, AlertTriangle, CheckCircle2, Layers, ShieldCheck } from 'lucide-react';
import { VizCard, VizSlider, VizButton, StatChip } from './ui';

// Deterministic PRNG (Mulberry32)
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

function nChooseK(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const kk = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= kk; i++) {
    res = (res * (n - kk + i)) / i;
  }
  return Math.round(res);
}

// ============================================================================
// 0. fine-grained-domino (2026 Fine-Grained Collapse & OV Last Fortress)
// ============================================================================

type DominoNodeId =
  | 'seth'
  | 'eth'
  | 'ov'
  | '3sum'
  | 'apsp'
  | 'attention'
  | 'edit-lcs'
  | 'geom-dyn'
  | 'graph-radius'
  | 'comm-uncond'
  | 'kv-wall';

interface DominoNodeSpec {
  id: DominoNodeId;
  shortLabel: string;
  title: string;
  subtitle: string;
  badge2024: string;
  badge2026: string;
  status2024: string;
  status2026: string;
  tier2026: 'refuted' | 'fortress' | 'unconditional';
  bound2026: string;
  crossover: string;
  mechanism: string;
  refs: string;
  svgSub2026?: string;
}

const DOMINO_NODES: Record<DominoNodeId, DominoNodeSpec> = {
  seth: {
    id: 'seth',
    shortLabel: 'SETH',
    title: 'SETH（强指数时间假设）',
    subtitle: 'k-SAT 无统一 2^{(1−ε)n}',
    badge2024: '🟡 主流猜想',
    badge2026: '🔵 已证伪（银河系）',
    status2024: '认为 lim_{k→∞} s_k = 1，作为 OV、编辑距离、Attention 等多项式下界的顶层保护伞。',
    status2026: '🔵 已证伪（银河系算法）——因 SETH ⟹ ETH（稀疏化引理），ETH 崩塌导致 SETH 同步倒塌。',
    tier2026: 'refuted',
    bound2026: 'k-SAT 获统一 2^{(1−ε)n} 算法（逆否于 #3-SAT 的 2^{O(n log log n / √log n)} = 2^{o(n)}）',
    crossover: '银河系警告：n > 10¹⁰⁸（远超宇宙原子总数 ~10⁸⁰，不影响任何现实 SAT 求解器）',
    mechanism: '稀疏化引理 + 低次多项式替换 / 张量收缩 & 地理信息检索 (GIR)；注意 ¬SETH 推不出 ¬OV！',
    refs: 'OpenAI & Anthropic (2026.10, Lean 4 形式化证明)；Mazor–Pass (ECCC TR26-347, 2026.11，人类初等化证明)',
    svgSub2026: '同崩 · 2^{o(n)} 级逆否',
  },
  eth: {
    id: 'eth',
    shortLabel: 'ETH',
    title: 'ETH（指数时间假设）',
    subtitle: '3-SAT 无 2^{o(n)}',
    badge2024: '🟡 核心承重墙',
    badge2026: '🔵 已证伪（银河系）',
    status2024: '断言 3-SAT 不存在 2^{o(n)} 算法，统治参数复杂性与 PCP 细粒度下界。',
    status2026: '🔵 已证伪（银河系算法）——确定性亚指数时间算法突破 2^{o(n)} 屏障。',
    tier2026: 'refuted',
    bound2026: '#3-SAT 确定性算法 2^{O(n log log n / √log n)}',
    crossover: '银河系警告：n > 10¹⁰⁸（天文级隐含常数，工程界 SAT 求解仍按指数规划）',
    mechanism: '稀疏化 + 低次多项式替换 / 张量收缩 & 地理信息检索 (GIR)，已获多方独立与人类初等化证明。',
    refs: 'OpenAI & Anthropic (2026.10, Lean 4)；Mazor–Pass (ECCC TR26-347, 2026.11)',
    svgSub2026: '2^{O(n loglog n/√log n)}',
  },
  ov: {
    id: 'ov',
    shortLabel: 'OV 假设',
    title: 'OV 假设（正交向量假设）',
    subtitle: '正交向量无 O(n^{2−ε})',
    badge2024: '🟡 SETH 推论基石',
    badge2026: '🟡 孤悬堡垒（承压）',
    status2024: '常由 SETH 推出（Williams 2005：SETH ⟹ OV），被视为受 SETH 庇护的次级基石。',
    status2026: '🟡 孤悬的最后主要堡垒（严格开放）——保护伞失效，但 ¬SETH 推不出 ¬OV！',
    tier2026: 'fortress',
    bound2026: '尚无真亚二次 O(n^{2−ε})；最佳仍为 Abboud–Williams–Yu (2015) 的 n^{2 − 1/O(log d)}',
    crossover: '尚未被证伪（当前仍在承受极高强度研究压力，一旦破壁将动摇 Attention 与序列对齐下界）',
    mechanism: 'SETH ⟹ OV 仅为单向蕴含；在没有直接亚二次 OV 算法之前，所有 OV 归约下界依然有效。',
    refs: 'Williams (2005, SETH→OV)；Abboud–Williams–Yu (SODA 2015)；截至 2026.12 依然严格开放',
    svgSub2026: '无 O(n^{2−ε}) · 孤堡承压',
  },
  '3sum': {
    id: '3sum',
    shortLabel: '3SUM',
    title: '3SUM 假设',
    subtitle: 'a+b+c=0 无 O(n^{2−ε})',
    badge2024: '🟡 三大锚点之一',
    badge2026: '🔵 已证伪（银河系）',
    status2024: '判定 n 个数中是否存在 a+b+c=0 被认为无真正亚二次 O(n^{2−ε}) 算法。',
    status2026: '🔵 已证伪（银河系算法）——突破 n² 屏障，指数获常数级绝对节省。',
    tier2026: 'refuted',
    bound2026: 'O(n^{1.9992})（指数节省 ε = 0.0008）',
    crossover: '银河系警告：巨大隐藏常数（仅具理论突破意义，现实工程仍用排序双指针 O(n²)）',
    mechanism: '改造 Schönhage 10-乘法恒等式的稀疏指定位置薄矩阵乘积（已获 Lovett / Karingula 初等简化）。',
    refs: 'Alman & Vassilevska Williams + Claude (arXiv:2610.06783, 2026.10)',
    svgSub2026: 'O(n^{1.9992})',
  },
  apsp: {
    id: 'apsp',
    shortLabel: 'APSP',
    title: 'APSP 假设（全对最短路）',
    subtitle: '加权图无 O(n^{3−ε})',
    badge2024: '🟡 三大锚点之一',
    badge2026: '🔵 已证伪（银河系）',
    status2024: '一般加权图全对最短路径被认为无真正亚三次 O(n^{3−ε}) 算法。',
    status2026: '🔵 已证伪（银河系算法）——(min, +) 矩阵乘法与 APSP 突破 n³ 魔咒。',
    tier2026: 'refuted',
    bound2026: 'O(n^{2.9995})（指数节省 ε = 0.0005）',
    crossover: '银河系警告：天文级常数（工程上仍使用 Floyd–Warshall / Dijkstra / Johnson）',
    mechanism: '与 3SUM 同源：基于稀疏指定位置薄矩阵乘积加速 (min, +) 乘积。',
    refs: 'Alman & Vassilevska Williams + Claude (arXiv:2610.06783, 2026.10)',
    svgSub2026: 'O(n^{2.9995})',
  },
  attention: {
    id: 'attention',
    shortLabel: 'Attention 下界',
    title: 'Alman–Song Attention 亚二次下界',
    subtitle: 'B = Θ(√log n) 亚二次墙',
    badge2024: '🟡 常述为 SETH 下界',
    badge2026: '🟡 现以 OV 为条件',
    status2024: '常被称为“SETH 下的 Attention 二次相变”：B = Θ(√log n) 时无 O(n^{2−ε}) 近似算法。',
    status2026: '🟡 定理主体存活，前提重挂于孤悬的 OV 假设（原 2023 证明实际经 SETH→OV→Attention）。',
    tier2026: 'fortress',
    bound2026: 'B = o(√log n) 有 n^{1+o(1)} 算法；B = Θ(√log n) 在 OV 下无 O(n^{2−ε}) 算法',
    crossover: '相变阈值 B = √ln n ≈ 3.1–3.7，对长上下文注意力工程设计仍具直接指导意义',
    mechanism: '2026.10 SETH 倒塌并未给出快速 Attention；只需将归约前提收窄至依然开放的 OV 假设。',
    refs: 'Alman & Song (NeurIPS 2023)；2026.12 归约重标为 OV 假设条件',
    svgSub2026: '挂于孤悬 OV 假设',
  },
  'edit-lcs': {
    id: 'edit-lcs',
    shortLabel: 'Edit / LCS',
    title: '编辑距离 / 最长公共子序列 (LCS)',
    subtitle: '序列对齐无 O(n^{2−ε})',
    badge2024: '🟡 SETH 条件二次墙',
    badge2026: '🟡 现以 OV 为条件',
    status2024: '经典的 SETH-hard 多项式下界（Backurs–Indyk 2015, Bringmann–Künnemann 2015）。',
    status2026: '🟡 依然开放且未破壁：原归约经由 OV，现作为孤悬 OV 假设的直接推论存活。',
    tier2026: 'fortress',
    bound2026: '在 OV 假设下无 O(n^{2−ε}) 精确算法；最佳仍为经典 O(n² / log² n)',
    crossover: '尚未出现任何真正亚二次算法（无论是实用还是银河系级别）',
    mechanism: '归约实际链条为 OV → Edit Distance / LCS，故 ¬SETH 不触发序列对齐崩塌。',
    refs: 'Backurs & Indyk (STOC 2015)；Bringmann & Künnemann (FOCS 2015)',
    svgSub2026: '挂于孤悬 OV 假设',
  },
  'geom-dyn': {
    id: 'geom-dyn',
    shortLabel: '几何 / 动态图',
    title: '计算几何 / 动态图下界',
    subtitle: '3SUM 归约推论族',
    badge2024: '🟡 依赖 3SUM 假设',
    badge2026: '🔵 前提已破 · 需重检',
    status2024: '共线点判定、三角覆盖与多种动态图维护下界依赖 3SUM 假设排除 O(n^{2−ε})。',
    status2026: '🔵 条件前提失效：与 3SUM 双向等价的问题同步获得亚二次算法；单向归约下界失据。',
    tier2026: 'refuted',
    bound2026: '等价族同步突破 O(n^{2−δ})（常数受 3SUM O(n^{1.9992}) 支配）',
    crossover: '银河系常数警告：现实几何库与动态图引擎仍按 O(n²) 级别设计',
    mechanism: '3SUM 破壁通过细粒度等价归约传导，但仅限与 3SUM 双向可归约的问题。',
    refs: 'Gajentaan & Overmars (1995)；Alman & Vassilevska Williams (arXiv:2610.06783)',
    svgSub2026: '前提已失效',
  },
  'graph-radius': {
    id: 'graph-radius',
    shortLabel: '图半径 / 负权三角',
    title: '图半径 / 中心 / 负权三角形',
    subtitle: 'APSP 细粒度等价族',
    badge2024: '🟡 依赖 APSP 假设',
    badge2026: '🔵 等价族同步破壁',
    status2024: '与 APSP 双向细粒度等价（Williams & Williams 2010），被排除真正亚三次算法。',
    status2026: '🔵 同步破壁：由 APSP O(n^{2.9995}) 经双向归约导出 O(n^{3−δ}) 算法。',
    tier2026: 'refuted',
    bound2026: '负权三角形、最小权环、图半径/中位数等均获 O(n^{3−δ}) 理论算法',
    crossover: '银河系常数警告：工程场景仍采用稀疏 Dijkstra / 标准矩阵算法',
    mechanism: '细粒度等价类的双刃剑：APSP 一破，整族等价图问题一同跨过 n³ 门槛。',
    refs: 'Williams & Williams (FOCS 2010 / JACM 2018)；Alman & Vassilevska Williams (arXiv:2610.06783)',
    svgSub2026: '双向等价同步破',
  },
  'comm-uncond': {
    id: 'comm-uncond',
    shortLabel: '无条件通信',
    title: '无条件通信复杂性（INDEX / DISJ / 矩阵秩）',
    subtitle: '信息论与代数秩硬下界',
    badge2024: '🟢 绝对无条件',
    badge2026: '🟢 绝对无条件 · 毫发无损',
    status2024: '不依赖任何未证猜想，直接由鸽巢原理、愚弄集、矩阵秩与互信息熵严格证出。',
    status2026: '🟢 绝对无条件 · 毫发无损——与 ETH/SETH/3SUM/APSP 地震完全绝缘！',
    tier2026: 'unconditional',
    bound2026: 'D(EQₙ) = Ω(n)，R(DISJₙ) = Ω(n)，D→(INDEXₙ) = Ω(n)',
    crossover: '全尺度精确成立：对任意输入规模 n、任意算力乃至无限时间预处理均生效',
    mechanism: '通信矩阵信息切面不可压缩，彻底免疫任何未来算法发现或 Lean 形式化证伪。',
    refs: 'Yao (1979)；Kalyanasundaram–Schnitger (1992)；Razborov (1992)',
    svgSub2026: 'INDEX · DISJ · 矩阵秩',
  },
  'kv-wall': {
    id: 'kv-wall',
    shortLabel: 'KV-Cache 墙',
    title: 'KV-Cache Ω(n) 墙 & 单层多跳墙',
    subtitle: '显存与组合宽度绝对下界',
    badge2024: '🟢 无条件硬下界',
    badge2026: '🟢 绝对无条件 · 毫发无损',
    status2024: '由 INDEX 单向通信与 Pointer Chasing 证出的 Transformer 显存与单层深度硬瓶颈。',
    status2026: '🟢 绝对无条件 · 毫发无损——AI 系统中最经得起历史检验的“铁律级”下界。',
    tier2026: 'unconditional',
    bound2026: '精确长上下文检索显存 Ω(n)；单层两跳 Pointer Chasing 宽度 Ω(N log N)',
    crossover: '直接解释现实 LLM 推理 KV-Cache 显存瓶颈与 CoT/多层推理的必要性',
    mechanism: '哪怕明天 OV 与 P vs NP 全被解决，这两堵基于信息论切面的墙依然纹丝不动。',
    refs: 'Peng, Narayanan & Papadimitriou (NeurIPS 2024)；INDEX 单向通信归约',
    svgSub2026: '& 单层多跳 Pointer 墙',
  },
};

const QUICK_NODE_ORDER: DominoNodeId[] = [
  'seth',
  'eth',
  'ov',
  '3sum',
  'apsp',
  'attention',
  'comm-uncond',
  'kv-wall',
];

const FineGrainedDomino: React.FC<{ caption?: string }> = ({ caption }) => {
  const [era, setEra] = useState<'2024' | '2026'>('2026');
  const [selectedId, setSelectedId] = useState<DominoNodeId>('ov');

  const is2026 = era === '2026';
  const active = DOMINO_NODES[selectedId];

  const getNodeStyle = (id: DominoNodeId) => {
    const spec = DOMINO_NODES[id];
    const isSel = selectedId === id;
    if (spec.tier2026 === 'unconditional') {
      return {
        fill: 'var(--accent-teal-soft)',
        stroke: 'var(--accent-teal)',
        text: 'var(--accent-teal)',
        badgeBg: 'var(--accent-teal)',
        badgeFg: '#ffffff',
        struck: false,
        dash: undefined as string | undefined,
        isSel,
      };
    }
    if (!is2026) {
      return {
        fill: 'var(--accent-indigo-soft)',
        stroke: 'var(--accent-indigo)',
        text: 'var(--accent-indigo)',
        badgeBg: 'var(--bg-surface)',
        badgeFg: 'var(--accent-indigo)',
        struck: false,
        dash: undefined as string | undefined,
        isSel,
      };
    }
    if (spec.tier2026 === 'refuted') {
      return {
        fill: 'var(--accent-plum-soft)',
        stroke: 'var(--accent-plum)',
        text: 'var(--accent-plum)',
        badgeBg: 'var(--accent-plum)',
        badgeFg: '#ffffff',
        struck: true,
        dash: '5 3',
        isSel,
      };
    }
    // fortress (OV, Attention, Edit/LCS)
    return {
      fill: 'var(--accent-amber-soft)',
      stroke: 'var(--accent-amber)',
      text: 'var(--accent-amber)',
      badgeBg: 'var(--accent-amber)',
      badgeFg: '#ffffff',
      struck: false,
      dash: undefined as string | undefined,
      isSel,
    };
  };

  const renderNodeBox = (
    id: DominoNodeId,
    x: number,
    y: number,
    w: number,
    h: number,
    compact = false,
  ) => {
    const spec = DOMINO_NODES[id];
    const st = getNodeStyle(id);
    const cx = x + w / 2;
    const badgeText = is2026 ? spec.badge2026 : spec.badge2024;
    const bottomText = is2026 && spec.svgSub2026 ? spec.svgSub2026 : spec.subtitle;

    return (
      <g
        key={id}
        onClick={() => setSelectedId(id)}
        style={{ cursor: 'pointer' }}
        role="button"
        tabIndex={0}
        aria-label={`查看节点 ${spec.title}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedId(id);
          }
        }}
      >
        {st.isSel && (
          <rect
            x={x - 4}
            y={y - 4}
            width={w + 8}
            height={h + 8}
            rx={15}
            fill="none"
            stroke={st.stroke}
            strokeWidth={2}
            opacity={0.45}
          />
        )}
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={11}
          fill={st.fill}
          stroke={st.stroke}
          strokeWidth={st.isSel ? 2.6 : 1.7}
          strokeDasharray={st.dash}
        />
        {compact ? (
          <>
            <text
              x={cx}
              y={y + 25}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={spec.tier2026 === 'unconditional' ? 'var(--accent-teal)' : 'var(--text-ink)'}
              style={{
                textDecoration: st.struck ? 'line-through' : 'none',
              }}
            >
              {spec.id === 'graph-radius'
                ? '图半径 / 中心 / 负权三角'
                : spec.id === 'geom-dyn'
                  ? '计算几何 / 动态图下界'
                  : spec.id === 'comm-uncond'
                    ? '无条件通信复杂性'
                    : 'KV-Cache Ω(n) 墙'}
            </text>
            <text
              x={cx}
              y={y + 45}
              textAnchor="middle"
              fontSize="10.2"
              fontWeight={is2026 && spec.tier2026 === 'refuted' ? '700' : '500'}
              fill={st.text}
            >
              {is2026 ? (spec.svgSub2026 ?? spec.subtitle) : spec.subtitle}
            </text>
          </>
        ) : (
          <>
            {/* Status pill inside top of node */}
            <rect
              x={cx - Math.min(w - 18, badgeText.length * 7.8 + 18) / 2}
              y={y + 8}
              width={Math.min(w - 18, badgeText.length * 7.8 + 18)}
              height={17}
              rx={8.5}
              fill={st.badgeBg}
              stroke={st.badgeBg === 'var(--bg-surface)' ? st.stroke : 'none'}
              strokeWidth={0.8}
            />
            <text
              x={cx}
              y={y + 19.8}
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill={st.badgeFg}
            >
              {badgeText}
            </text>

            {/* Title */}
            <text
              x={cx}
              y={y + (h >= 80 ? 43 : 41)}
              textAnchor="middle"
              fontSize={id === 'seth' ? '15.5' : id === 'attention' ? '12.8' : '13.8'}
              fontWeight="800"
              fill="var(--text-ink)"
              style={{
                textDecoration: st.struck ? 'line-through' : 'none',
              }}
            >
              {id === 'attention'
                ? 'Alman–Song Attention'
                : id === 'edit-lcs'
                  ? '编辑距离 / LCS'
                  : spec.shortLabel}
            </text>

            {/* Subtitle */}
            <text
              x={cx}
              y={y + (h >= 80 ? 60 : 57)}
              textAnchor="middle"
              fontSize="10.2"
              fill="var(--text-secondary)"
            >
              {spec.subtitle}
            </text>

            {/* Extra 2026 bound readout line */}
            {h >= 76 && (
              <text
                x={cx}
                y={y + h - 8}
                textAnchor="middle"
                fontSize="9.3"
                fontWeight="700"
                fill={st.text}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {is2026 ? bottomText : '点击查看详情'}
              </text>
            )}
          </>
        )}
      </g>
    );
  };

  return (
    <VizCard
      eyebrow="Module 3 · 2026 细粒度复杂性大地震（四级确定性标尺）"
      title="2026 细粒度复杂性大地震：假设多米诺坍塌与 OV 孤堡图谱"
      description={
        caption ||
        '一键切换 2024 经典版图与 2026.12 真实版图：看 ETH、SETH、3SUM、APSP 如何接连被银河系算法证伪，OV 为何成为孤悬的最后堡垒，以及无条件通信复杂性为何始终毫发无损。'
      }
      footer={
        <span>
          <strong>核心警示：</strong><code>SETH ⟹ OV</code> 是单向蕴含，因此 <code>¬SETH</code> <strong>推不出</strong> <code>¬OV</code>！点击图中任意节点查看 2024 旧态、2026.12 精确算法界、实用交叉点与原始文献。
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Era Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <VizButton active={!is2026} onClick={() => setEra('2024')}>
              2024 经典版图（坍塌前）
            </VizButton>
            <VizButton active={is2026} onClick={() => setEra('2026')}>
              2026.12 真实版图（大地震后）
            </VizButton>
          </div>
          <span
            className="text-[0.76rem] font-semibold px-2.5 py-1 rounded-full border"
            style={{
              backgroundColor: is2026 ? 'var(--accent-plum-soft)' : 'var(--accent-indigo-soft)',
              borderColor: is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)',
              color: is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)',
            }}
          >
            {is2026 ? '4 大假设倒塌 · 1 座孤堡承压 · 1 道绝对防线' : '坍塌前：主流默认五大猜想均成立'}
          </span>
        </div>

        {/* Main Implication Diagram SVG */}
        <div
          className="rounded-xl border p-2.5 overflow-x-auto"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <svg
            viewBox="0 0 920 518"
            className="w-full h-auto block select-none"
            style={{ minWidth: '660px' }}
            role="img"
            aria-label="细粒度复杂性假设蕴含与 2026 坍塌图谱"
          >
            <defs>
              <marker id="fgd-arrow-indigo" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
                <path d="M0,0 L7.5,3.5 L0,7 z" fill="var(--accent-indigo)" />
              </marker>
              <marker id="fgd-arrow-plum" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
                <path d="M0,0 L7.5,3.5 L0,7 z" fill="var(--accent-plum)" />
              </marker>
              <marker id="fgd-arrow-amber" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
                <path d="M0,0 L7.5,3.5 L0,7 z" fill="var(--accent-amber)" />
              </marker>
              <marker id="fgd-arrow-teal" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
                <path d="M0,0 L7.5,3.5 L0,7 z" fill="var(--accent-teal)" />
              </marker>
            </defs>

            {/* Top-right Legend Box */}
            <rect
              x={538}
              y={24}
              width={358}
              height={76}
              rx={11}
              fill="var(--bg-surface)"
              stroke="var(--border-hairline)"
              strokeWidth={1.2}
            />
            <text x={556} y={44} fontSize="10.5" fontWeight="700" fill="var(--text-ink)">
              2026.12 确定性图例（点击任意节点检视详情）
            </text>
            <rect x={556} y={56} width={12} height={12} rx={3} fill="var(--accent-plum-soft)" stroke="var(--accent-plum)" strokeWidth={1.5} strokeDasharray="3 2" />
            <text x={574} y={66} fontSize="9.8" fill="var(--text-secondary)">🔵 已证伪（银河系）</text>
            <rect x={682} y={56} width={12} height={12} rx={3} fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth={1.5} />
            <text x={700} y={66} fontSize="9.8" fill="var(--text-secondary)">🟡 孤堡开放</text>
            <rect x={776} y={56} width={12} height={12} rx={3} fill="var(--accent-teal-soft)" stroke="var(--accent-teal)" strokeWidth={1.5} />
            <text x={794} y={66} fontSize="9.8" fill="var(--text-secondary)">🟢 无条件硬墙</text>
            <text x={556} y={87} fontSize="9.2" fill="var(--text-tertiary)">
              实线：当前有效归约/蕴含　虚线：保护伞断开或前提已失效
            </text>

            {/* Unconditional Fortress dashed shield box (bottom-right) */}
            <rect
              x={448}
              y={386}
              width={452}
              height={116}
              rx={14}
              fill="var(--accent-teal-soft)"
              fillOpacity={0.34}
              stroke="var(--accent-teal)"
              strokeWidth={1.9}
              strokeDasharray="7 4"
            />
            <rect
              x={470}
              y={376}
              width={296}
              height={22}
              rx={11}
              fill="var(--accent-teal)"
            />
            <text
              x={618}
              y={390.5}
              textAnchor="middle"
              fontSize="10.2"
              fontWeight="700"
              fill="#ffffff"
            >
              🟢 无条件绝对防线 · 与细粒度猜想完全解耦
            </text>

            {/* Logic Warning Card (bottom-left) */}
            <rect
              x={24}
              y={406}
              width={404}
              height={96}
              rx={12}
              fill={is2026 ? 'var(--accent-amber-soft)' : 'var(--accent-indigo-soft)'}
              fillOpacity={0.55}
              stroke={is2026 ? 'var(--accent-amber)' : 'var(--accent-indigo)'}
              strokeWidth={1.3}
            />
            <text
              x={42}
              y={431}
              fontSize="11.8"
              fontWeight="800"
              fill={is2026 ? 'var(--accent-amber)' : 'var(--accent-indigo)'}
            >
              {is2026
                ? '关键逻辑诊断：¬SETH 推不出 ¬OV！'
                : '坍塌前视角：SETH 撑起整片左半壁下界'}
            </text>
            <text x={42} y={454} fontSize="10.4" fill="var(--text-ink)">
              {is2026
                ? '• SETH ⟹ ETH 为单向蕴含，故 #3-SAT 破壁直接击倒 ETH 与 SETH。'
                : '• 稀疏化引理给出 SETH ⟹ ETH；Williams (2005) 给出 SETH ⟹ OV。'}
            </text>
            <text x={42} y={474} fontSize="10.4" fill="var(--text-ink)">
              {is2026
                ? '• SETH ⟹ OV 同为单向：保护伞失效后，OV 与 Attention 下界仍存活！'
                : '• 当时 Alman–Song Attention 与 Edit/LCS 常被统称为“SETH 下界”。'}
            </text>
            <text x={42} y={491} fontSize="9.4" fill="var(--text-tertiary)">
              {is2026
                ? '• 所有 2026 证伪算法均为银河系常数，不改变现实工程求解复杂度。'
                : '• 点击右上「2026.12 真实版图」观看大地震后的完整多米诺变化。'}
            </text>

            {/* === ARROWS === */}

            {/* 1. SETH -> ETH */}
            <line
              x1={175}
              y1={100}
              x2={118}
              y2={161}
              stroke={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              strokeWidth={2.2}
              strokeDasharray={is2026 ? '5 4' : undefined}
              markerEnd={is2026 ? 'url(#fgd-arrow-plum)' : 'url(#fgd-arrow-indigo)'}
            />
            <rect
              x={55}
              y={119}
              width={122}
              height={20}
              rx={10}
              fill="var(--bg-paper)"
              stroke={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              strokeWidth={1}
            />
            <text
              x={116}
              y={132.5}
              textAnchor="middle"
              fontSize="9.4"
              fontWeight="700"
              fill={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
            >
              {is2026 ? '¬ETH ⟹ ¬SETH 同崩' : '稀疏化引理 ⟹'}
            </text>

            {/* 2. SETH -> OV */}
            <line
              x1={275}
              y1={100}
              x2={331}
              y2={161}
              stroke={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              strokeWidth={2.2}
              strokeDasharray={is2026 ? '5 4' : undefined}
              markerEnd={is2026 ? 'url(#fgd-arrow-plum)' : 'url(#fgd-arrow-indigo)'}
              opacity={is2026 ? 0.72 : 1}
            />
            <rect
              x={is2026 ? 244 : 276}
              y={119}
              width={is2026 ? 236 : 138}
              height={20}
              rx={10}
              fill={is2026 ? 'var(--accent-plum-soft)' : 'var(--bg-paper)'}
              stroke={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              strokeWidth={is2026 ? 1.3 : 1}
            />
            <text
              x={is2026 ? 362 : 345}
              y={132.5}
              textAnchor="middle"
              fontSize="9.3"
              fontWeight="700"
              fill={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
            >
              {is2026 ? '保护伞失效，但 ¬SETH 推不出 ¬OV！' : 'Williams (2005) ⟹'}
            </text>

            {/* 3. OV -> Alman–Song Attention */}
            <line
              x1={284}
              y1={248}
              x2={156}
              y2={305}
              stroke={is2026 ? 'var(--accent-amber)' : 'var(--accent-indigo)'}
              strokeWidth={2.5}
              markerEnd={is2026 ? 'url(#fgd-arrow-amber)' : 'url(#fgd-arrow-indigo)'}
            />
            <rect
              x={145}
              y={266}
              width={118}
              height={19}
              rx={9.5}
              fill="var(--bg-paper)"
              stroke={is2026 ? 'var(--accent-amber)' : 'var(--accent-indigo)'}
              strokeWidth={1}
            />
            <text
              x={204}
              y={279}
              textAnchor="middle"
              fontSize="9.2"
              fontWeight="700"
              fill={is2026 ? 'var(--accent-amber)' : 'var(--accent-indigo)'}
            >
              {is2026 ? '实线存活 · 仅依赖 OV' : 'B = Θ(√log n) 归约'}
            </text>

            {/* 4. OV -> Edit Distance / LCS */}
            <line
              x1={346}
              y1={248}
              x2={346}
              y2={304}
              stroke={is2026 ? 'var(--accent-amber)' : 'var(--accent-indigo)'}
              strokeWidth={2.3}
              markerEnd={is2026 ? 'url(#fgd-arrow-amber)' : 'url(#fgd-arrow-indigo)'}
            />
            <rect
              x={301}
              y={266}
              width={90}
              height={19}
              rx={9.5}
              fill="var(--bg-paper)"
              stroke={is2026 ? 'var(--accent-amber)' : 'var(--accent-indigo)'}
              strokeWidth={1}
            />
            <text
              x={346}
              y={279}
              textAnchor="middle"
              fontSize="9.2"
              fontWeight="700"
              fill={is2026 ? 'var(--accent-amber)' : 'var(--accent-indigo)'}
            >
              {is2026 ? '实线存活' : 'BI (2015) 归约'}
            </text>

            {/* 5. 3SUM -> geom-dyn */}
            <line
              x1={561}
              y1={248}
              x2={561}
              y2={295}
              stroke={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              strokeWidth={2.1}
              strokeDasharray={is2026 ? '5 4' : undefined}
              markerEnd={is2026 ? 'url(#fgd-arrow-plum)' : 'url(#fgd-arrow-indigo)'}
              opacity={is2026 ? 0.72 : 1}
            />
            <rect
              x={513}
              y={262}
              width={96}
              height={19}
              rx={9.5}
              fill="var(--bg-paper)"
              stroke={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              strokeWidth={1}
            />
            <text
              x={561}
              y={275}
              textAnchor="middle"
              fontSize="9.2"
              fontWeight="700"
              fill={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
            >
              {is2026 ? '前提已崩塌' : '细粒度归约'}
            </text>

            {/* 6. APSP -> graph-radius */}
            <line
              x1={794}
              y1={248}
              x2={794}
              y2={295}
              stroke={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              strokeWidth={2.1}
              strokeDasharray={is2026 ? '5 4' : undefined}
              markerEnd={is2026 ? 'url(#fgd-arrow-plum)' : 'url(#fgd-arrow-indigo)'}
              opacity={is2026 ? 0.72 : 1}
            />
            <rect
              x={746}
              y={262}
              width={96}
              height={19}
              rx={9.5}
              fill="var(--bg-paper)"
              stroke={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              strokeWidth={1}
            />
            <text
              x={794}
              y={275}
              textAnchor="middle"
              fontSize="9.2"
              fontWeight="700"
              fill={is2026 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
            >
              {is2026 ? '等价族同破' : '双向等价归约'}
            </text>

            {/* 7. Unconditional comm -> KV-Cache wall */}
            <line
              x1={658}
              y1={454}
              x2={690}
              y2={454}
              stroke="var(--accent-teal)"
              strokeWidth={2.6}
              markerEnd="url(#fgd-arrow-teal)"
            />

            {/* === NODES === */}
            {renderNodeBox('seth', 105, 24, 240, 76)}
            {renderNodeBox('eth', 24, 166, 185, 82)}
            {renderNodeBox('ov', 236, 166, 194, 82)}
            {renderNodeBox('3sum', 462, 166, 198, 82)}
            {renderNodeBox('apsp', 692, 166, 204, 82)}
            {renderNodeBox('attention', 24, 308, 210, 78)}
            {renderNodeBox('edit-lcs', 254, 308, 184, 78)}
            {renderNodeBox('geom-dyn', 462, 300, 198, 66, true)}
            {renderNodeBox('graph-radius', 692, 300, 204, 66, true)}
            {renderNodeBox('comm-uncond', 464, 422, 194, 64, true)}
            {renderNodeBox('kv-wall', 694, 422, 190, 64, true)}
          </svg>
        </div>

        {/* Quick node jump pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[0.76rem] font-medium mr-1" style={{ color: 'var(--text-tertiary)' }}>
            快速检视节点：
          </span>
          {QUICK_NODE_ORDER.map((id) => (
            <VizButton
              key={id}
              active={selectedId === id}
              onClick={() => setSelectedId(id)}
            >
              {DOMINO_NODES[id].shortLabel}
            </VizButton>
          ))}
        </div>

        {/* Node Detail Card */}
        <div
          className="rounded-xl border p-4 flex flex-col gap-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor:
              active.tier2026 === 'unconditional'
                ? 'color-mix(in srgb, var(--accent-teal) 50%, var(--border-hairline))'
                : active.tier2026 === 'fortress'
                  ? 'color-mix(in srgb, var(--accent-amber) 50%, var(--border-hairline))'
                  : 'color-mix(in srgb, var(--accent-plum) 45%, var(--border-hairline))',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {active.tier2026 === 'unconditional' ? (
                <ShieldCheck size={18} style={{ color: 'var(--accent-teal)' }} />
              ) : active.tier2026 === 'fortress' ? (
                <AlertTriangle size={18} style={{ color: 'var(--accent-amber)' }} />
              ) : (
                <AlertTriangle size={18} style={{ color: 'var(--accent-plum)' }} />
              )}
              <h5 className="font-editorial text-[1.02rem] font-bold m-0" style={{ color: 'var(--text-ink)' }}>
                {active.title}
              </h5>
            </div>
            <span
              className="text-[0.75rem] font-bold px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor:
                  active.tier2026 === 'unconditional'
                    ? 'var(--accent-teal-soft)'
                    : active.tier2026 === 'fortress'
                      ? 'var(--accent-amber-soft)'
                      : 'var(--accent-plum-soft)',
                color:
                  active.tier2026 === 'unconditional'
                    ? 'var(--accent-teal)'
                    : active.tier2026 === 'fortress'
                      ? 'var(--accent-amber)'
                      : 'var(--accent-plum)',
              }}
            >
              {active.badge2026}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[0.8rem] leading-relaxed">
            <div
              className="rounded-lg border p-2.5"
              style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="text-[0.72rem] font-bold mb-0.5" style={{ color: 'var(--text-tertiary)' }}>
                2024 旧态
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>{active.status2024}</div>
            </div>

            <div
              className="rounded-lg border p-2.5"
              style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="text-[0.72rem] font-bold mb-0.5" style={{ color: 'var(--text-tertiary)' }}>
                2026.12 真实状态
              </div>
              <div style={{ color: 'var(--text-ink)' }}>{active.status2026}</div>
            </div>

            <div
              className="rounded-lg border p-2.5"
              style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="text-[0.72rem] font-bold mb-0.5" style={{ color: 'var(--text-tertiary)' }}>
                2026 精确算法界
              </div>
              <div className="font-mono-code text-[0.76rem]" style={{ color: 'var(--text-ink)' }}>
                {active.bound2026}
              </div>
            </div>

            <div
              className="rounded-lg border p-2.5"
              style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="text-[0.72rem] font-bold mb-0.5" style={{ color: 'var(--text-tertiary)' }}>
                实用交叉点 / 工程影响
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>{active.crossover}</div>
            </div>
          </div>

          <div
            className="rounded-lg border px-3 py-2 text-[0.78rem] flex flex-col gap-1"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-muted) 45%, var(--bg-surface))',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <div>
              <strong style={{ color: 'var(--text-ink)' }}>核心机制：</strong>
              {active.mechanism}
            </div>
            <div>
              <strong style={{ color: 'var(--text-ink)' }}>代表文献：</strong>
              {active.refs}
            </div>
          </div>
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// 1. attention-threshold (Alman & Song 2023)
// ============================================================================

interface BaseMatrices {
  Q: number[][];
  K: number[][];
  V: number[][];
}

function generateBaseMatrices(
  n: number,
  d: number,
  seed: number,
  mode: 'uniform' | 'adversarial',
): BaseMatrices {
  const rng = mulberry32(seed);
  const Q: number[][] = [];
  const K: number[][] = [];
  const V: number[][] = [];

  if (mode === 'uniform') {
    for (let i = 0; i < n; i++) {
      Q.push(Array.from({ length: d }, () => rng() * 2 - 1));
      K.push(Array.from({ length: d }, () => rng() * 2 - 1));
      V.push(Array.from({ length: d }, () => rng() * 2 - 1));
    }
  } else {
    // Adversarial aligned Rademacher construction in {-1, +1} so dot/d spans [-1, +1],
    // making logits QK^T/d actually reach ±B² as in Alman & Song's hardness regime.
    const baseVec = Array.from({ length: d }, () => (rng() < 0.5 ? -1 : 1));
    for (let i = 0; i < n; i++) {
      const flipProb = i < 4 ? 0 : 0.28;
      const sign = i % 2 === 0 ? 1 : -1;
      Q.push(baseVec.map((v) => (rng() < flipProb ? -sign * v : sign * v)));
      K.push(baseVec.map((v) => (rng() < flipProb ? -v : v)));
      V.push(Array.from({ length: d }, () => (rng() < 0.5 ? -1 : 1)));
    }
  }
  return { Q, K, V };
}

function taylorExp(s: number, g: number): number {
  let sum = 1;
  let term = 1;
  for (let r = 1; r <= g; r++) {
    term = (term * s) / r;
    sum += term;
  }
  return sum;
}

interface AttentionEval {
  maxErr: number;
  maxExactMag: number;
  unstableRows: number;
  minRowSum: number;
  negEntryCount: number;
  minLogit: number;
  maxLogit: number;
  diverged: boolean;
}

function evalAttention(
  dotUnit: number[][],
  baseV: number[][],
  n: number,
  d: number,
  B: number,
  g: number,
): AttentionEval {
  const b2 = B * B;
  let minLogit = Infinity;
  let maxLogit = -Infinity;
  let unstableRows = 0;
  let minRowSum = Infinity;
  let negEntryCount = 0;
  let maxErr = 0;
  let maxExactMag = 0;
  let diverged = false;

  const exactW = new Float64Array(n);
  const polyW = new Float64Array(n);
  const exactOut = new Float64Array(d);
  const polyOut = new Float64Array(d);

  for (let i = 0; i < n; i++) {
    const row = dotUnit[i];
    let rowMax = -Infinity;
    for (let j = 0; j < n; j++) {
      const s = row[j] * b2;
      if (s < minLogit) minLogit = s;
      if (s > maxLogit) maxLogit = s;
      if (s > rowMax) rowMax = s;
    }

    let zExact = 0;
    let zPoly = 0;
    for (let j = 0; j < n; j++) {
      const s = row[j] * b2;
      const eVal = Math.exp(s - rowMax); // row-max stabilized exact softmax
      exactW[j] = eVal;
      zExact += eVal;

      const pVal = taylorExp(s, g);
      if (pVal < 0) negEntryCount++;
      polyW[j] = pVal;
      zPoly += pVal;
    }

    if (zPoly < minRowSum) minRowSum = zPoly;
    if (!Number.isFinite(zPoly) || zPoly <= 1e-6) {
      unstableRows++;
    }

    exactOut.fill(0);
    polyOut.fill(0);
    for (let j = 0; j < n; j++) {
      const wE = exactW[j] / zExact;
      const wP = Math.abs(zPoly) > 1e-12 ? polyW[j] / zPoly : NaN;
      const vj = baseV[j];
      for (let k = 0; k < d; k++) {
        const val = vj[k] * B;
        exactOut[k] += wE * val;
        if (!Number.isNaN(wP)) polyOut[k] += wP * val;
      }
    }

    for (let k = 0; k < d; k++) {
      const em = Math.abs(exactOut[k]);
      if (em > maxExactMag) maxExactMag = em;
      if (!Number.isFinite(zPoly) || Math.abs(zPoly) <= 1e-12) {
        diverged = true;
        maxErr = Infinity;
      } else {
        const err = Math.abs(polyOut[k] - exactOut[k]);
        if (!Number.isFinite(err)) {
          diverged = true;
          maxErr = Infinity;
        } else if (err > maxErr) {
          maxErr = err;
        }
      }
    }
  }

  return {
    maxErr,
    maxExactMag,
    unstableRows,
    minRowSum,
    negEntryCount,
    minLogit,
    maxLogit,
    diverged,
  };
}

const AttentionThreshold: React.FC<{ caption?: string }> = ({ caption }) => {
  const [n, setN] = useState(32);
  const [d, setD] = useState(8);
  const [B, setB] = useState(1.85);
  const [g, setG] = useState(3);
  const [seed, setSeed] = useState(101);
  const [mode, setMode] = useState<'uniform' | 'adversarial'>('adversarial');

  // Precompute normalized dot products Q_i·K_j / d once per (n, d, seed, mode)
  const { dotUnit, baseV } = useMemo(() => {
    const mats = generateBaseMatrices(n, d, seed, mode);
    const dots: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let s = 0;
        for (let k = 0; k < d; k++) {
          s += mats.Q[i][k] * mats.K[j][k];
        }
        dots[i][j] = s / d;
      }
    }
    return { dotUnit: dots, baseV: mats.V };
  }, [n, d, seed, mode]);

  const b1 = Math.sqrt(Math.log(n));
  const b2 = 2 * Math.sqrt(Math.log(n));

  // Sweep B from 0.2 to 4.5
  const sweep = useMemo(() => {
    const pts: Array<{ b: number; res: AttentionEval }> = [];
    const steps = 43;
    for (let i = 0; i <= steps; i++) {
      const bVal = 0.2 + (i * (4.5 - 0.2)) / steps;
      pts.push({ b: bVal, res: evalAttention(dotUnit, baseV, n, d, bVal, g) });
    }
    return pts;
  }, [dotUnit, baseV, n, d, g]);

  const curEval = useMemo(
    () => evalAttention(dotUnit, baseV, n, d, B, g),
    [dotUnit, baseV, n, d, B, g],
  );

  const featureDim = useMemo(() => nChooseK(d + g, g), [d, g]);
  const nSq = n * n;

  // Main error curve geometry (log10 Y from -4 to +2)
  const W = 560;
  const H = 248;
  const pad = { top: 24, right: 20, bottom: 38, left: 54 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const LOG_MIN = -4;
  const LOG_MAX = 2;

  const xOfB = (val: number) => pad.left + ((val - 0.2) / (4.5 - 0.2)) * plotW;
  const yOfErr = (err: number) => {
    const lv = !Number.isFinite(err) ? LOG_MAX : Math.max(LOG_MIN, Math.min(LOG_MAX, Math.log10(Math.max(err, 1e-10))));
    return pad.top + ((LOG_MAX - lv) / (LOG_MAX - LOG_MIN)) * plotH;
  };

  const errPath = useMemo(
    () =>
      sweep
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xOfB(pt.b).toFixed(2)} ${yOfErr(pt.res.maxErr).toFixed(2)}`)
        .join(' '),
    [sweep],
  );

  // Scalar kernel mini-plot: e^s vs P_g(s)
  const sLimit = Math.min(6.5, Math.max(2.5, Math.max(Math.abs(curEval.minLogit), Math.abs(curEval.maxLogit))));
  const KW = 250;
  const KH = 210;
  const kp = { top: 20, right: 12, bottom: 28, left: 34 };
  const kPlotW = KW - kp.left - kp.right;
  const kPlotH = KH - kp.top - kp.bottom;
  const kSamples = 60;
  const kVals = useMemo(() => {
    const arr: Array<{ s: number; e: number; p: number }> = [];
    for (let i = 0; i <= kSamples; i++) {
      const s = -sLimit + (2 * sLimit * i) / kSamples;
      arr.push({ s, e: Math.exp(s), p: taylorExp(s, g) });
    }
    return arr;
  }, [sLimit, g]);

  const kYMax = Math.min(120, Math.max(8, Math.exp(Math.min(sLimit, 4.5))));
  const kYMin = -Math.min(18, Math.max(2, kYMax * 0.25));
  const xOfS = (s: number) => kp.left + ((s + sLimit) / (2 * sLimit)) * kPlotW;
  const yOfK = (y: number) => {
    const cl = Math.max(kYMin, Math.min(kYMax, y));
    return kp.top + ((kYMax - cl) / (kYMax - kYMin)) * kPlotH;
  };
  const expCurve = kVals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOfS(v.s).toFixed(1)} ${yOfK(v.e).toFixed(1)}`).join(' ');
  const polyCurve = kVals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOfS(v.s).toFixed(1)} ${yOfK(v.p).toFixed(1)}`).join(' ');

  const fmtErr = (e: number) => {
    if (!Number.isFinite(e)) return '发散 (∞)';
    if (e >= 100) return e.toExponential(1);
    if (e < 0.001) return e.toExponential(1);
    return e.toFixed(4);
  };

  return (
    <VizCard
      eyebrow="Module 3 · Alman & Song (2023) 真实数值实验 · 2026.12 修订"
      title="Bounded-Entry Softmax Attention 泰勒逼近相变曲线"
      description={
        caption ||
        '真实计算精确 Softmax Attention（行减去 max 数值稳定）与 g 阶逐元素泰勒展开近似 P_g(QKᵀ/d) 的最大逐元素误差。其亚二次下界现表述为：OV 假设条件下的亚二次下界（原 2023 论文经 SETH→OV 归约；2026.10 SETH 倒塌后，该下界现以孤悬开放的 OV 假设为条件）。'
      }
      footer={
        <span>
          <strong>试试看：</strong>切换至 <code>强相关对齐 &#123;±B&#125;</code>，将 <code>g</code> 设为奇数（如 <code>3</code>）并把{' '}
          <code>B</code> 拖过 <code>√(ln n)</code>，观察右侧标量曲线 <code>P_g(s)</code> 在负半轴跌破 0 引发分母近零/变号警报。注：此处数值实验刻画泰勒近似相变；排除一切真亚二次算法的理论壁垒为{' '}
          <strong>OV 假设条件下的亚二次下界</strong>（🟡 2026.12 孤悬开放）。
        </span>
      }
    >
      {/* 2026.12 Epistemic Status Note */}
      <div
        className="mb-4 rounded-xl border px-3.5 py-2 text-[0.78rem] leading-relaxed flex items-start gap-2"
        style={{
          backgroundColor: 'var(--accent-amber-soft)',
          borderColor: 'color-mix(in srgb, var(--accent-amber) 40%, var(--border-hairline))',
          color: 'var(--accent-amber)',
        }}
      >
        <AlertTriangle size={15} className="shrink-0 mt-0.5" />
        <span>
          <strong>2026.12 标尺更新：</strong>该定理现为{' '}
          <strong>OV 假设条件下的亚二次下界</strong>（原 2023 论文经 <code>SETH → OV</code> 归约；2026.10 <code>SETH</code> 倒塌后，该下界现以孤悬开放的 <code>OV</code> 假设为条件，并非无条件下界，也不因 <code>¬SETH</code> 自动失效）。
        </span>
      </div>
      {/* Top configuration pills */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
        <div className="flex flex-wrap items-center gap-1.5 text-[0.76rem]">
          <span style={{ color: 'var(--text-tertiary)' }}>n =</span>
          {[16, 24, 32, 48].map((val) => (
            <VizButton key={val} active={n === val} onClick={() => setN(val)}>
              {val}
            </VizButton>
          ))}
          <span className="ml-2" style={{ color: 'var(--text-tertiary)' }}>d =</span>
          {[8, 16, 24].map((val) => (
            <VizButton key={val} active={d === val} onClick={() => setD(val)}>
              {val}
            </VizButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <VizButton active={mode === 'uniform'} onClick={() => setMode('uniform')}>
            随机均匀 [-B, B]
          </VizButton>
          <VizButton active={mode === 'adversarial'} onClick={() => setMode('adversarial')}>
            强相关对齐 &#123;±B&#125;
          </VizButton>
          <VizButton onClick={() => setSeed((s) => s + 31)}>
            <span className="inline-flex items-center gap-1">
              <Shuffle size={13} /> 换 Seed
            </span>
          </VizButton>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <VizSlider
          label={`元素上界 B（阈值 √ln n = ${b1.toFixed(2)}, 2√ln n = ${b2.toFixed(2)}）`}
          value={B}
          min={0.2}
          max={4.5}
          step={0.05}
          displayValue={`B = ${B.toFixed(2)}`}
          onChange={setB}
        />
        <VizSlider
          label="泰勒多项式阶数 g ∈ {1..6}"
          value={g}
          min={1}
          max={6}
          step={1}
          displayValue={`g = ${g} (${g % 2 === 1 ? '奇数阶' : '偶数阶'})`}
          onChange={setG}
        />
      </div>

      {/* Instability Warning */}
      {(curEval.unstableRows > 0 || curEval.diverged || curEval.negEntryCount > 0) && (
        <div
          className="mb-4 rounded-xl border px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[0.8rem]"
          style={{
            backgroundColor: curEval.unstableRows > 0 ? 'var(--accent-plum-soft)' : 'var(--accent-amber-soft)',
            borderColor: curEval.unstableRows > 0 ? 'var(--accent-plum)' : 'var(--accent-amber)',
            color: curEval.unstableRows > 0 ? 'var(--accent-plum)' : 'var(--accent-amber)',
          }}
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle size={15} />
            {curEval.unstableRows > 0
              ? `分母警告：${curEval.unstableRows} / ${n} 行多项式归一化分母 ≤ 10⁻⁶（最小行和 ${curEval.minRowSum.toExponential(1)}），输出严重失真！`
              : `负权重出现：共有 ${curEval.negEntryCount} / ${nSq} 个 P_${g}(Sᵢⱼ) < 0（最小行和 ${curEval.minRowSum.toFixed(2)}）。`}
          </span>
        </div>
      )}

      {/* StatChips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
        <StatChip
          label="当前最大逐元素误差 max|Ô−O|"
          value={fmtErr(curEval.maxErr)}
          tone={curEval.maxErr > 0.5 ? 'plum' : curEval.maxErr > 0.05 ? 'amber' : 'teal'}
        />
        <StatChip
          label={`线性化特征维度 C(d+g, g)`}
          value={featureDim.toLocaleString('en-US')}
          tone={featureDim > n ? 'amber' : 'indigo'}
        />
        <StatChip
          label="直接 Attention 条目数 n²"
          value={nSq.toLocaleString('en-US')}
          tone="neutral"
        />
        <StatChip
          label="实际 logit 范围 [min S, max S]"
          value={`[${curEval.minLogit.toFixed(2)}, ${curEval.maxLogit.toFixed(2)}]`}
          tone="neutral"
        />
      </div>

      {/* Main Plot + Scalar Kernel Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div
          className="lg:col-span-2 rounded-xl border p-3"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="text-[0.76rem] font-semibold mb-1 flex items-center justify-between" style={{ color: 'var(--text-secondary)' }}>
            <span>误差相变曲线：maxᵢ,ₖ |Ôᵢₖ − Oᵢₖ|（对数纵轴 log₁₀，上限截断 10²）</span>
            <span className="font-mono-code" style={{ color: 'var(--text-tertiary)' }}>
              g={g}, n={n}, d={d}
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
            {/* Unstable denominator shaded strips */}
            {sweep.map((pt, idx) =>
              pt.res.unstableRows > 0 ? (
                <rect
                  key={`u-${idx}`}
                  x={xOfB(pt.b) - plotW / 86}
                  y={pad.top}
                  width={plotW / 43}
                  height={plotH}
                  fill="var(--accent-plum)"
                  opacity={0.09}
                />
              ) : null,
            )}

            {/* Y log ticks */}
            {[-4, -3, -2, -1, 0, 1, 2].map((exp) => {
              const y = pad.top + ((LOG_MAX - exp) / (LOG_MAX - LOG_MIN)) * plotH;
              const isOne = exp === 0;
              return (
                <g key={exp}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={W - pad.right}
                    y2={y}
                    stroke={isOne ? 'var(--accent-amber)' : 'var(--border-hairline)'}
                    strokeDasharray={isOne ? '5 4' : '2 3'}
                    strokeWidth={isOne ? 1.2 : 1}
                  />
                  <text x={pad.left - 7} y={y + 3.5} textAnchor="end" fontSize={9.6} fill="var(--text-tertiary)">
                    {exp === 0 ? '1' : `10^${exp}`}
                  </text>
                </g>
              );
            })}

            {/* Threshold vertical lines: B = sqrt(ln n) and B = 2 sqrt(ln n) */}
            {b1 >= 0.2 && b1 <= 4.5 && (
              <g>
                <line
                  x1={xOfB(b1)}
                  y1={pad.top}
                  x2={xOfB(b1)}
                  y2={pad.top + plotH}
                  stroke="var(--accent-teal)"
                  strokeWidth={1.6}
                  strokeDasharray="5 4"
                />
                <text
                  x={xOfB(b1)}
                  y={pad.top - 7}
                  textAnchor="middle"
                  fontSize={9.4}
                  fontWeight={700}
                  fill="var(--accent-teal)"
                >
                  √ln n={b1.toFixed(2)}
                </text>
              </g>
            )}
            {b2 >= 0.2 && b2 <= 4.5 && (
              <g>
                <line
                  x1={xOfB(b2)}
                  y1={pad.top}
                  x2={xOfB(b2)}
                  y2={pad.top + plotH}
                  stroke="var(--accent-plum)"
                  strokeWidth={1.6}
                  strokeDasharray="5 4"
                />
                <text
                  x={Math.min(W - pad.right - 34, xOfB(b2))}
                  y={pad.top - 7}
                  textAnchor="middle"
                  fontSize={9.4}
                  fontWeight={700}
                  fill="var(--accent-plum)"
                >
                  2√ln n={b2.toFixed(2)}
                </text>
              </g>
            )}

            {/* Main error curve */}
            <path d={errPath} fill="none" stroke="var(--accent-indigo)" strokeWidth={2.3} />

            {/* Current B cursor & marker */}
            <line
              x1={xOfB(B)}
              y1={pad.top}
              x2={xOfB(B)}
              y2={pad.top + plotH}
              stroke="var(--text-ink)"
              strokeWidth={1}
              opacity={0.35}
            />
            <circle
              cx={xOfB(B)}
              cy={yOfErr(curEval.maxErr)}
              r={5.2}
              fill={curEval.maxErr > 0.5 ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              stroke="var(--bg-paper)"
              strokeWidth={1.6}
            />

            {/* X axis ticks */}
            {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5].map((tick) => (
              <text key={tick} x={xOfB(tick)} y={H - 18} textAnchor="middle" fontSize={9.8} fill="var(--text-tertiary)">
                {tick.toFixed(1)}
              </text>
            ))}
            <text x={pad.left + plotW / 2} y={H - 4} textAnchor="middle" fontSize={10.2} fill="var(--text-secondary)">
              矩阵元素上界 B（Q, K, V ∈ [−B, B]ⁿˣᵈ；粉色竖带表示存在近零/负分母行）
            </text>
          </svg>
        </div>

        {/* Scalar e^s vs P_g(s) plot */}
        <div
          className="rounded-xl border p-3 flex flex-col justify-between"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="text-[0.76rem] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
            标量核：eˢ vs {g} 阶泰勒 P_{g}(s)
          </div>
          <svg viewBox={`0 0 ${KW} ${KH}`} className="w-full h-auto">
            {/* Zero horizontal axis */}
            <line
              x1={kp.left}
              y1={yOfK(0)}
              x2={KW - kp.right}
              y2={yOfK(0)}
              stroke="var(--border-strong)"
              strokeWidth={1.1}
            />
            <line
              x1={xOfS(0)}
              y1={kp.top}
              x2={xOfS(0)}
              y2={KH - kp.bottom}
              stroke="var(--border-hairline)"
              strokeDasharray="2 3"
            />
            <text x={kp.left - 5} y={yOfK(0) + 3} textAnchor="end" fontSize={8.8} fill="var(--text-tertiary)">
              0
            </text>
            <text x={kp.left - 5} y={kp.top + 6} textAnchor="end" fontSize={8.8} fill="var(--text-tertiary)">
              {kYMax.toFixed(0)}
            </text>

            {/* Negative region tint */}
            <rect
              x={kp.left}
              y={yOfK(0)}
              width={kPlotW}
              height={KH - kp.bottom - yOfK(0)}
              fill="var(--accent-plum)"
              opacity={0.07}
            />
            <text x={kp.left + 4} y={KH - kp.bottom - 4} fontSize={8} fill="var(--accent-plum)">
              负权重区 (P &lt; 0)
            </text>

            <path d={expCurve} fill="none" stroke="var(--accent-teal)" strokeWidth={2} />
            <path
              d={polyCurve}
              fill="none"
              stroke="var(--accent-plum)"
              strokeWidth={1.9}
              strokeDasharray="5 3"
            />

            {/* Legend */}
            <line x1={kp.left + 6} y1={kp.top + 6} x2={kp.left + 22} y2={kp.top + 6} stroke="var(--accent-teal)" strokeWidth={2} />
            <text x={kp.left + 26} y={kp.top + 9} fontSize={8.8} fill="var(--text-ink)">eˢ</text>
            <line x1={kp.left + 46} y1={kp.top + 6} x2={kp.left + 62} y2={kp.top + 6} stroke="var(--accent-plum)" strokeWidth={1.9} strokeDasharray="4 2" />
            <text x={kp.left + 66} y={kp.top + 9} fontSize={8.8} fill="var(--text-ink)">P_{g}(s)</text>

            <text x={kp.left} y={KH - 8} fontSize={8.8} fill="var(--text-tertiary)">−{sLimit.toFixed(1)}</text>
            <text x={xOfS(0)} y={KH - 8} textAnchor="middle" fontSize={8.8} fill="var(--text-tertiary)">0</text>
            <text x={KW - kp.right} y={KH - 8} textAnchor="end" fontSize={8.8} fill="var(--text-tertiary)">+{sLimit.toFixed(1)}</text>
          </svg>
          <div className="text-[0.72rem] leading-relaxed mt-1" style={{ color: 'var(--text-tertiary)' }}>
            总线性化复杂度 <code className="font-mono-code">O(n·C(d+g,g))</code> ={' '}
            <code className="font-mono-code">{(n * featureDim).toLocaleString('en-US')}</code> 对比精确{' '}
            <code className="font-mono-code">n²d = {(nSq * d).toLocaleString('en-US')}</code>。
          </div>
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// 2. communication-matrix (Fooling Set + Exact Rank over Q & F_2)
// ============================================================================

type CommFnId = 'eq' | 'disj' | 'gt' | 'index';

function toBin(val: number, len: number): string {
  return val.toString(2).padStart(len, '0');
}

function bigAbs(a: bigint): bigint {
  return a < 0n ? -a : a;
}

function bigGcd(a: bigint, b: bigint): bigint {
  let x = bigAbs(a);
  let y = bigAbs(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

// Exact rank over Q (equals rank over R) using BigInt row-reduction with GCD normalization
function exactRankOverR(mat: number[][]): number {
  const rows = mat.length;
  const cols = mat[0]?.length ?? 0;
  const A: bigint[][] = mat.map((r) => r.map((v) => BigInt(v)));

  let rank = 0;
  for (let c = 0; c < cols && rank < rows; c++) {
    let piv = -1;
    for (let r = rank; r < rows; r++) {
      if (A[r][c] !== 0n) {
        piv = r;
        break;
      }
    }
    if (piv === -1) continue;
    if (piv !== rank) {
      const tmp = A[rank];
      A[rank] = A[piv];
      A[piv] = tmp;
    }

    const pVal = A[rank][c];
    for (let r = rank + 1; r < rows; r++) {
      const factor = A[r][c];
      if (factor === 0n) continue;
      let g = 0n;
      for (let j = c; j < cols; j++) {
        A[r][j] = pVal * A[r][j] - factor * A[rank][j];
        if (A[r][j] !== 0n) g = g === 0n ? bigAbs(A[r][j]) : bigGcd(g, A[r][j]);
      }
      if (g > 1n) {
        for (let j = c; j < cols; j++) {
          A[r][j] /= g;
        }
      }
    }
    rank++;
  }
  return rank;
}

function exactRankOverF2(mat: number[][]): number {
  const rows = mat.length;
  const cols = mat[0]?.length ?? 0;
  const A: number[][] = mat.map((r) => r.map((v) => v & 1));
  let rank = 0;
  for (let c = 0; c < cols && rank < rows; c++) {
    let piv = -1;
    for (let r = rank; r < rows; r++) {
      if (A[r][c] === 1) {
        piv = r;
        break;
      }
    }
    if (piv === -1) continue;
    if (piv !== rank) {
      const tmp = A[rank];
      A[rank] = A[piv];
      A[piv] = tmp;
    }
    for (let r = rank + 1; r < rows; r++) {
      if (A[r][c] === 1) {
        for (let j = c; j < cols; j++) {
          A[r][j] ^= A[rank][j];
        }
      }
    }
    rank++;
  }
  return rank;
}

interface CommInstance {
  title: string;
  formula: string;
  rowLabels: string[];
  colLabels: string[];
  matrix: number[][];
  foolingSet: Array<[number, number]>;
  foolingVal: number;
  note: string;
}

function buildCommInstance(fn: CommFnId, nParam: number, idxM: number): CommInstance {
  if (fn === 'eq') {
    const N = 1 << nParam;
    const labels = Array.from({ length: N }, (_, i) => toBin(i, nParam));
    const matrix = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => (r === c ? 1 : 0)),
    );
    const foolingSet = Array.from({ length: N }, (_, i) => [i, i] as [number, number]);
    return {
      title: `EQ_${nParam}（相等判定）`,
      formula: 'f(x, y) = 1 ⟺ x = y',
      rowLabels: labels,
      colLabels: labels,
      matrix,
      foolingSet,
      foolingVal: 1,
      note: '对角阵满秩且含 2ⁿ 规模的显式愚弄集，证明确定性双向通信必须 ≥ n 比特（无压缩可能）。',
    };
  }
  if (fn === 'disj') {
    const N = 1 << nParam;
    const mask = N - 1;
    const labels = Array.from({ length: N }, (_, i) => toBin(i, nParam));
    const matrix = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => ((r & c) === 0 ? 1 : 0)),
    );
    const foolingSet = Array.from({ length: N }, (_, i) => [i, i ^ mask] as [number, number]);
    return {
      title: `DISJ_${nParam}（集合不相交）`,
      formula: 'f(x, y) = 1 ⟺ x ∩ y = ∅',
      rowLabels: labels,
      colLabels: labels,
      matrix,
      foolingSet,
      foolingVal: 1,
      note: '互补集合对 (A, Ā) 组成 2ⁿ 愚弄集；置换列后呈全 1 对角三角阵，故在 ℝ 与 𝔽₂ 上皆满秩。',
    };
  }
  if (fn === 'gt') {
    const N = 1 << nParam;
    const labels = Array.from({ length: N }, (_, i) => toBin(i, nParam));
    const matrix = Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => (r > c ? 1 : 0)),
    );
    const foolingSet = Array.from({ length: N - 1 }, (_, i) => [i + 1, i] as [number, number]);
    return {
      title: `GT_${nParam}（严格大于）`,
      formula: 'f(x, y) = 1 ⟺ int(x) > int(y)',
      rowLabels: labels,
      colLabels: labels,
      matrix,
      foolingSet,
      foolingVal: 1,
      note: '相邻对 (x, x−1) 构成规模 2ⁿ − 1 的愚弄集：任意两对 x₁ < x₂ 的交叉点 (x₁, x₂−1) 必满足 x₁ ≤ x₂−1，值为 0！',
    };
  }
  // INDEX_m (Alice holds x ∈ {0,1}^m, Bob holds i ∈ {0..m-1}, returns i-th MSB bit x_i)
  const rows = 1 << idxM;
  const cols = idxM;
  const rowLabels = Array.from({ length: rows }, (_, r) => toBin(r, idxM));
  const colLabels = Array.from({ length: cols }, (_, c) => `i=${c}`);
  const matrix = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => (r >> (idxM - 1 - c)) & 1),
  );
  const foolingSet = Array.from({ length: cols }, (_, c) => [1 << (idxM - 1 - c), c] as [number, number]);
  return {
    title: `INDEX_${idxM}（索引查询${idxM === 4 ? '，k=2' : ''}）`,
    formula: 'f(x, i) = xᵢ（Alice 持表 x，Bob 持下标 i）',
    rowLabels,
    colLabels,
    matrix,
    foolingSet,
    foolingVal: 1,
    note: `极关键对比：双向只需 ⌈log₂ ${idxM}⌉+1=${Math.ceil(Math.log2(idxM)) + 1} 比特（Bob 先发 i），但 Alice→Bob 单向通信（类比 KV-Cache 压缩）因 ${rows} 行两两不同，必须 ≥ ${idxM} 比特！`,
  };
}

const CommunicationMatrix: React.FC<{ caption?: string }> = ({ caption }) => {
  const [fnId, setFnId] = useState<CommFnId>('disj');
  const [nParam, setNParam] = useState(3);
  const [idxM, setIdxM] = useState(3);
  const [showFooling, setShowFooling] = useState(true);
  const [selectedPair, setSelectedPair] = useState<[number, number]>([0, 1]);
  const [inspected, setInspected] = useState<[number, number] | null>(null);

  const inst = useMemo(() => buildCommInstance(fnId, nParam, idxM), [fnId, nParam, idxM]);
  const rankR = useMemo(() => exactRankOverR(inst.matrix), [inst.matrix]);
  const rankF2 = useMemo(() => exactRankOverF2(inst.matrix), [inst.matrix]);
  const distinctRows = useMemo(
    () => new Set(inst.matrix.map((r) => r.join(''))).size,
    [inst.matrix],
  );

  // Reset selected pair when switching function/size
  const safeIdxA = Math.min(selectedPair[0], inst.foolingSet.length - 1);
  const safeIdxB =
    selectedPair[1] < inst.foolingSet.length && selectedPair[1] !== safeIdxA
      ? selectedPair[1]
      : (safeIdxA + 1) % inst.foolingSet.length;

  const pairA = inst.foolingSet[safeIdxA];
  const pairB = inst.foolingSet[safeIdxB];

  const foolingMap = useMemo(() => {
    const map = new Map<string, number>();
    inst.foolingSet.forEach(([r, c], idx) => map.set(`${r},${c}`, idx));
    return map;
  }, [inst.foolingSet]);

  const rows = inst.matrix.length;
  const cols = inst.matrix[0].length;

  const cellW = cols <= 4 ? 62 : 40;
  const cellH = rows <= 8 ? 34 : 21;
  const labelLeft = 58;
  const labelTop = 44;
  const svgW = labelLeft + cols * cellW + 24;
  const svgH = labelTop + rows * cellH + 22;

  const cross1Val = inst.matrix[pairA[0]][pairB[1]];
  const cross2Val = inst.matrix[pairB[0]][pairA[1]];
  const breaksMono = cross1Val !== inst.foolingVal || cross2Val !== inst.foolingVal;

  const handleCellClick = (r: number, c: number) => {
    const fIdx = foolingMap.get(`${r},${c}`);
    if (showFooling && fIdx !== undefined) {
      if (fIdx !== safeIdxA && fIdx !== safeIdxB) {
        setSelectedPair([safeIdxB, fIdx]);
      }
    }
    setInspected([r, c]);
  };

  const log2Ceil = (x: number) => (x <= 1 ? 0 : Math.ceil(Math.log2(x)));

  return (
    <VizCard
      eyebrow="Module 3 · 通信复杂性计算器"
      title="双人通信矩阵 M_f、显式愚弄集与精确矩阵秩"
      description={
        caption ||
        '在浏览器内实时构建完整通信矩阵 M_f，通过 BigInt 有理数精确高斯消元计算 rank_ℝ 与 rank_𝔽₂，并交互验证任意两个愚弄集元素打破单色矩形。'
      }
      footer={
        <span>
          <strong>试试看：</strong>开启 <code>高亮愚弄集</code> 后，在矩阵中点击任意两个带金色星标的单元格，验证交叉点{' '}
          <code>(x₁, y₂)</code> 与 <code>(x₂, y₁)</code> 至少有一个取值不同；再切换至 <code>INDEX</code> 对比双向秩下界与单向行数下界！
        </span>
      }
    >
      {/* Function selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['eq', 'EQₙ 相等'],
            ['disj', 'DISJₙ 不相交'],
            ['gt', 'GTₙ 大于'],
            ['index', 'INDEXₘ 索引'],
          ] as Array<[CommFnId, string]>).map(([id, lbl]) => (
            <VizButton
              key={id}
              active={fnId === id}
              onClick={() => {
                setFnId(id);
                setSelectedPair([0, 1]);
                setInspected(null);
              }}
            >
              {lbl}
            </VizButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {fnId === 'index' ? (
            <>
              <VizButton active={idxM === 3} onClick={() => { setIdxM(3); setSelectedPair([0, 1]); }}>
                m=3 (8×3)
              </VizButton>
              <VizButton active={idxM === 4} onClick={() => { setIdxM(4); setSelectedPair([0, 1]); }}>
                m=4, k=2 (16×4)
              </VizButton>
            </>
          ) : (
            <>
              <VizButton active={nParam === 2} onClick={() => { setNParam(2); setSelectedPair([0, 1]); }}>
                n=2 (4×4)
              </VizButton>
              <VizButton active={nParam === 3} onClick={() => { setNParam(3); setSelectedPair([0, 1]); }}>
                n=3 (8×8)
              </VizButton>
            </>
          )}
          <VizButton active={showFooling} onClick={() => setShowFooling((v) => !v)}>
            {showFooling ? '✓ 高亮愚弄集 S' : '高亮愚弄集 S'}
          </VizButton>
        </div>
      </div>

      {/* StatChips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
        <StatChip
          label="精确 ℝ 秩 & ⌈log₂ rank_ℝ⌉"
          value={`${rankR} (≥ ${log2Ceil(rankR)} bit)`}
          tone="indigo"
        />
        <StatChip
          label="精确 𝔽₂ 秩 & ⌈log₂ rank_𝔽₂⌉"
          value={`${rankF2} (≥ ${log2Ceil(rankF2)} bit)`}
          tone="neutral"
        />
        <StatChip
          label="愚弄集 |S| & ⌈log₂ |S|⌉"
          value={`${inst.foolingSet.length} (≥ ${log2Ceil(inst.foolingSet.length)} bit)`}
          tone="amber"
        />
        <StatChip
          label="单向 Alice→Bob（不同行数）"
          value={`${distinctRows} (≥ ${log2Ceil(distinctRows)} bit)`}
          tone={fnId === 'index' ? 'plum' : 'teal'}
        />
      </div>

      {/* Matrix + Verification side panel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
        <div
          className="lg:col-span-3 rounded-xl border p-3 overflow-x-auto"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="text-[0.76rem] mb-1.5 flex items-center justify-between gap-2" style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-ink)' }}>{inst.title}</strong>
            <span className="font-mono-code text-[0.74rem]">{inst.formula}</span>
          </div>
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto mx-auto select-none"
            style={{ maxWidth: rows > 8 ? '340px' : '460px' }}
          >
            {/* Axis titles */}
            <text
              x={labelLeft + (cols * cellW) / 2}
              y={14}
              textAnchor="middle"
              fontSize={10.2}
              fontWeight={600}
              fill="var(--text-secondary)"
            >
              Bob 输入 y
            </text>
            <text
              x={14}
              y={labelTop + (rows * cellH) / 2}
              textAnchor="middle"
              fontSize={10.2}
              fontWeight={600}
              fill="var(--text-secondary)"
              transform={`rotate(-90 14 ${labelTop + (rows * cellH) / 2})`}
            >
              Alice 输入 x
            </text>

            {/* Column labels */}
            {inst.colLabels.map((lbl, c) => (
              <text
                key={`cl-${c}`}
                x={labelLeft + c * cellW + cellW / 2}
                y={labelTop - 8}
                textAnchor="middle"
                fontSize={cols <= 4 ? 10 : 8.8}
                fontFamily="var(--font-mono)"
                fill="var(--text-tertiary)"
              >
                {lbl}
              </text>
            ))}

            {/* Row labels */}
            {inst.rowLabels.map((lbl, r) => (
              <text
                key={`rl-${r}`}
                x={labelLeft - 7}
                y={labelTop + r * cellH + cellH / 2 + 3.5}
                textAnchor="end"
                fontSize={rows <= 8 ? 9.5 : 8.2}
                fontFamily="var(--font-mono)"
                fill="var(--text-tertiary)"
              >
                {lbl}
              </text>
            ))}

            {/* Matrix cells */}
            {inst.matrix.map((row, r) =>
              row.map((val, c) => {
                const x = labelLeft + c * cellW;
                const y = labelTop + r * cellH;
                const fIdx = foolingMap.get(`${r},${c}`);
                const isFooling = showFooling && fIdx !== undefined;
                const isSelA = showFooling && r === pairA[0] && c === pairA[1];
                const isSelB = showFooling && r === pairB[0] && c === pairB[1];
                const isCross =
                  showFooling &&
                  ((r === pairA[0] && c === pairB[1]) || (r === pairB[0] && c === pairA[1]));

                let fill = val === 1 ? 'var(--accent-indigo-soft)' : 'var(--bg-muted)';
                let stroke = 'var(--border-hairline)';
                let sw = 0.8;
                let dash: string | undefined;

                if (isSelA || isSelB) {
                  fill = 'var(--accent-teal-soft)';
                  stroke = 'var(--accent-teal)';
                  sw = 2.4;
                } else if (isCross) {
                  fill = val === 0 ? 'var(--accent-plum-soft)' : 'var(--accent-amber-soft)';
                  stroke = 'var(--accent-plum)';
                  sw = 2.1;
                  dash = '4 2';
                } else if (isFooling) {
                  stroke = 'var(--accent-amber)';
                  sw = 1.8;
                }

                return (
                  <g
                    key={`cell-${r}-${c}`}
                    onClick={() => handleCellClick(r, c)}
                    style={{ cursor: isFooling ? 'pointer' : 'default' }}
                  >
                    <rect
                      x={x + 1}
                      y={y + 1}
                      width={cellW - 2}
                      height={cellH - 2}
                      rx={4}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={sw}
                      strokeDasharray={dash}
                    />
                    <text
                      x={x + cellW / 2}
                      y={y + cellH / 2 + (rows <= 8 ? 4 : 3.2)}
                      textAnchor="middle"
                      fontSize={rows <= 8 ? 11.5 : 9.2}
                      fontWeight={val === 1 || isCross ? 700 : 400}
                      fill={
                        isSelA || isSelB
                          ? 'var(--accent-teal)'
                          : isCross && val === 0
                            ? 'var(--accent-plum)'
                            : val === 1
                              ? 'var(--accent-indigo)'
                              : 'var(--text-tertiary)'
                      }
                    >
                      {val}
                    </text>
                    {isFooling && (
                      <circle
                        cx={x + cellW - 6}
                        cy={y + 6}
                        r={2.8}
                        fill={isSelA || isSelB ? 'var(--accent-teal)' : 'var(--accent-amber)'}
                      />
                    )}
                  </g>
                );
              }),
            )}

            {/* Dashed rectangle linking selected pair & cross corners */}
            {showFooling && (
              <rect
                x={labelLeft + Math.min(pairA[1], pairB[1]) * cellW + cellW / 2}
                y={labelTop + Math.min(pairA[0], pairB[0]) * cellH + cellH / 2}
                width={Math.abs(pairA[1] - pairB[1]) * cellW}
                height={Math.abs(pairA[0] - pairB[0]) * cellH}
                fill="none"
                stroke="var(--accent-teal)"
                strokeWidth={1.2}
                strokeDasharray="3 3"
                opacity={0.55}
                pointerEvents="none"
              />
            )}
          </svg>
        </div>

        {/* Right Verification Panel */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <div
            className="rounded-xl border p-3.5 flex flex-col gap-2"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="text-[0.8rem] font-bold flex items-center gap-1.5" style={{ color: 'var(--text-ink)' }}>
              <CheckCircle2 size={15} style={{ color: breaksMono ? 'var(--accent-teal)' : 'var(--accent-plum)' }} />
              愚弄集交叉点实时验证
            </div>
            <div className="font-mono-code text-[0.76rem] flex flex-col gap-1.5">
              <div
                className="rounded-md px-2.5 py-1.5"
                style={{ backgroundColor: 'var(--accent-teal-soft)', color: 'var(--accent-teal)' }}
              >
                S₁ = ({inst.rowLabels[pairA[0]]}, {inst.colLabels[pairA[1]]}) → M = {inst.matrix[pairA[0]][pairA[1]]}
              </div>
              <div
                className="rounded-md px-2.5 py-1.5"
                style={{ backgroundColor: 'var(--accent-teal-soft)', color: 'var(--accent-teal)' }}
              >
                S₂ = ({inst.rowLabels[pairB[0]]}, {inst.colLabels[pairB[1]]}) → M = {inst.matrix[pairB[0]][pairB[1]]}
              </div>
              <div
                className="rounded-md px-2.5 py-1.5 border border-dashed"
                style={{
                  backgroundColor: cross1Val === 0 ? 'var(--accent-plum-soft)' : 'var(--bg-muted)',
                  borderColor: 'var(--accent-plum)',
                  color: cross1Val === 0 ? 'var(--accent-plum)' : 'var(--text-secondary)',
                }}
              >
                交叉₁ = ({inst.rowLabels[pairA[0]]}, {inst.colLabels[pairB[1]]}) → M = {cross1Val}
              </div>
              <div
                className="rounded-md px-2.5 py-1.5 border border-dashed"
                style={{
                  backgroundColor: cross2Val === 0 ? 'var(--accent-plum-soft)' : 'var(--bg-muted)',
                  borderColor: 'var(--accent-plum)',
                  color: cross2Val === 0 ? 'var(--accent-plum)' : 'var(--text-secondary)',
                }}
              >
                交叉₂ = ({inst.rowLabels[pairB[0]]}, {inst.colLabels[pairA[1]]}) → M = {cross2Val}
              </div>
            </div>
            <div
              className="text-[0.76rem] font-semibold pt-1"
              style={{ color: breaksMono ? 'var(--accent-teal)' : 'var(--accent-plum)' }}
            >
              {breaksMono
                ? '✓ 至少一交叉点 ≠ 1：S₁ 与 S₂ 绝不可能落入同一单色矩形叶子！'
                : '交叉点同值（不构成合法愚弄集）'}
            </div>
          </div>

          <div
            className="rounded-xl border p-3 text-[0.78rem] leading-relaxed"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-muted) 45%, var(--bg-surface))',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="font-semibold mb-1" style={{ color: 'var(--text-ink)' }}>
              理论解读
            </div>
            {inst.note}
            {inspected && (
              <div
                className="mt-2 pt-2 border-t font-mono-code text-[0.74rem]"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--accent-indigo)' }}
              >
                当前点击：M[{inst.rowLabels[inspected[0]]}, {inst.colLabels[inspected[1]]}] ={' '}
                {inst.matrix[inspected[0]][inspected[1]]}
              </div>
            )}
          </div>
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// 3. pointer-chasing (Peng, Narayanan & Papadimitriou 2024)
// ============================================================================

function encodeMapBigInt(f: number[], N: number): bigint {
  let id = 0n;
  const bigN = BigInt(N);
  for (let i = 0; i < f.length; i++) {
    id = id * bigN + BigInt(f[i]);
  }
  return id;
}

function decodeMapBigInt(id: bigint, N: number): number[] {
  const bigN = BigInt(N);
  let cur = id;
  const out = new Array(N).fill(0);
  for (let i = N - 1; i >= 0; i--) {
    out[i] = Number(cur % bigN);
    cur = cur / bigN;
  }
  return out;
}

function bigIntPow(base: number, exp: number): bigint {
  return BigInt(base) ** BigInt(exp);
}

function formatBigIntSci(val: bigint): string {
  const s = val.toString();
  if (s.length <= 7) return val.toLocaleString('en-US');
  return `${s[0]}.${s.slice(1, 3)}×10^${s.length - 1}`;
}

// Invert Fano inequality H_2(p) + p log_2(N - 1) = delta on [0, 1 - 1/N]
function fanoMinError(N: number, C: number): number {
  const maxEnt = Math.log2(N);
  const delta = Math.max(0, maxEnt - C / N);
  if (delta <= 1e-12) return 0;
  const logNm1 = Math.log2(N - 1);
  const fano = (p: number) => {
    if (p <= 0) return 0;
    if (p >= 1) return logNm1;
    const h2 = -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
    return h2 + p * logNm1;
  };
  let lo = 0;
  let hi = 1 - 1 / N;
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2;
    if (fano(mid) < delta) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function makeMaps(N: number, seed: number): { f: number[]; g: number[] } {
  const rng = mulberry32(seed);
  // General function f: [N] -> [N] (avoid constant map for visual clarity)
  const f = Array.from({ length: N }, () => Math.floor(rng() * N));
  if (new Set(f).size < 2) f[0] = (f[0] + 1) % N;
  // Bijective permutation g: [N] -> [N] so g(f'(x)) != g(f(x)) whenever f'(x) != f(x)
  const g = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = g[i];
    g[i] = g[j];
    g[j] = tmp;
  }
  return { f, g };
}

const PointerChasing: React.FC<{ caption?: string }> = ({ caption }) => {
  const [N, setN] = useState<4 | 6 | 8>(6);
  const [seed, setSeed] = useState(77);
  const [queryX, setQueryX] = useState(0);
  const [budgetC, setBudgetC] = useState(10);

  const losslessBits = Math.ceil(N * Math.log2(N));
  const effC = Math.min(budgetC, losslessBits + 2);
  const safeQuery = Math.min(queryX, N - 1);

  const { f, g } = useMemo(() => makeMaps(N, seed), [N, seed]);

  // Exact BigInt Pigeonhole & Collision Witness under explicit compressor E(f) = id(f) mod 2^C
  const analysis = useMemo(() => {
    const totalFuncs = bigIntPow(N, N);
    const buckets = 1n << BigInt(effC);
    const minMaxBucket = (totalFuncs + buckets - 1n) / buckets;
    const fId = encodeMapBigInt(f, N);
    const hashVal = fId % buckets;

    let witness: { fPrime: number[]; diffIdx: number; hitsQuery: boolean } | null = null;
    if (buckets < totalFuncs) {
      // Search same-bucket collisions id ± k * 2^C within [0, totalFuncs - 1]
      const candidates: bigint[] = [];
      for (let k = 1n; k <= 120n; k++) {
        const up = fId + k * buckets;
        const dn = fId - k * buckets;
        if (up < totalFuncs) candidates.push(up);
        if (dn >= 0n) candidates.push(dn);
        if (up >= totalFuncs && dn < 0n) break;
      }

      // Prefer a collision that breaks the currently selected queryX
      for (const cid of candidates) {
        const fp = decodeMapBigInt(cid, N);
        if (fp[safeQuery] !== f[safeQuery]) {
          witness = { fPrime: fp, diffIdx: safeQuery, hitsQuery: true };
          break;
        }
      }
      // Fallback: first collision breaking ANY coordinate x*
      if (!witness && candidates.length > 0) {
        const fp = decodeMapBigInt(candidates[0], N);
        const diffIdx = fp.findIndex((val, i) => val !== f[i]);
        witness = { fPrime: fp, diffIdx: Math.max(0, diffIdx), hitsQuery: diffIdx === safeQuery };
      }
    }

    const minErr = fanoMinError(N, effC);
    const hashBin = hashVal.toString(2).padStart(Math.max(1, effC), '0');
    const shortHash = hashBin.length > 14 ? `…${hashBin.slice(-14)}` : hashBin;

    return {
      totalFuncs,
      buckets,
      minMaxBucket,
      shortHash,
      witness,
      minErr,
      permBits: Math.ceil(
        Array.from({ length: N }, (_, i) => Math.log2(i + 1)).reduce((a, b) => a + b, 0),
      ),
      singleQueryBits: Math.ceil(Math.log2(N)),
    };
  }, [N, f, effC, safeQuery]);

  const fx = f[safeQuery];
  const gfx = g[fx];

  const colX = [86, 300, 514];
  const svgW = 600;
  const svgH = N === 4 ? 228 : N === 6 ? 276 : 324;
  const yOfNode = (idx: number) => 48 + (idx * (svgH - 80)) / Math.max(1, N - 1);

  const wNode = analysis.witness?.diffIdx ?? -1;
  const wFp = analysis.witness?.fPrime;

  return (
    <VizCard
      eyebrow="Module 3 · Peng, Narayanan & Papadimitriou (2024)"
      title="单层 Transformer 多跳组合瓶颈：Pointer Chasing 通信切面"
      description={
        caption ||
        'Alice 持有映射 f，Bob 持有双射映射 g 与未知查询节点 x。单层表示只能从 Alice 向 Bob 传递 C 比特（类比 H·dₕ·精度），预算不足必然产生鸽巢碰撞与不可消除误差！'
      }
      footer={
        <span>
          <strong>试试看：</strong>点击左侧任意节点 <code>x</code> 查看真实两跳 <code>g(f(x))</code>，再将通信预算 <code>C</code>{' '}
          滑至 <code>⌈N log₂ N⌉ = {losslessBits}</code> 以下，观察红色虚线碰撞 witness <code>f′ ≠ f</code> 如何产生{' '}
          <strong>完全相同的消息哈希</strong>却要求相反答案！
        </span>
      }
    >
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-1.5 text-[0.76rem]">
          <span style={{ color: 'var(--text-tertiary)' }}>节点数 N =</span>
          {([4, 6, 8] as const).map((val) => (
            <VizButton
              key={val}
              active={N === val}
              onClick={() => {
                setN(val);
                const th = Math.ceil(val * Math.log2(val));
                setBudgetC(Math.max(2, th - 6));
                setQueryX(0);
              }}
            >
              {val}
            </VizButton>
          ))}
          <span className="ml-2" style={{ color: 'var(--text-tertiary)' }}>查询节点 x =</span>
          {Array.from({ length: N }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setQueryX(i)}
              className="font-mono-code w-6 h-6 rounded border text-[0.75rem] font-bold cursor-pointer"
              style={{
                backgroundColor: safeQuery === i ? 'var(--accent-indigo)' : 'var(--bg-surface)',
                borderColor: safeQuery === i ? 'var(--accent-indigo)' : 'var(--border-strong)',
                color: safeQuery === i ? 'var(--bg-surface)' : 'var(--text-ink)',
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <VizButton onClick={() => setSeed((s) => s + 29)}>
          <span className="inline-flex items-center gap-1">
            <Shuffle size={13} /> 随机重洗映射
          </span>
        </VizButton>
      </div>

      {/* Budget slider */}
      <div className="mb-4">
        <VizSlider
          label={`单层通信预算 C（完整编码 f 需 ⌈N log₂ N⌉ = ${losslessBits} bits；若 f 为双射需 ${analysis.permBits} bits；2 层交互仅需 ${analysis.singleQueryBits} bits）`}
          value={effC}
          min={0}
          max={losslessBits + 2}
          step={1}
          displayValue={`C = ${effC} bits（≈ ${Math.ceil(effC / 4)} 维 @4bit）`}
          onChange={setBudgetC}
        />
      </div>

      {/* Status Banner */}
      <div
        className="mb-4 rounded-xl border px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[0.8rem]"
        style={{
          backgroundColor: analysis.witness ? 'var(--accent-plum-soft)' : 'var(--accent-teal-soft)',
          borderColor: analysis.witness ? 'var(--accent-plum)' : 'var(--accent-teal)',
          color: analysis.witness ? 'var(--accent-plum)' : 'var(--accent-teal)',
        }}
      >
        <span className="flex items-center gap-1.5 font-semibold">
          {analysis.witness ? (
            <>
              <AlertTriangle size={15} />
              鸽巢碰撞必然发生！至少 {formatBigIntSci(analysis.minMaxBucket)} 个不同映射被迫共享同一 {effC}-bit 消息
            </>
          ) : (
            <>
              <CheckCircle2 size={15} />
              预算充足（2^{effC} ≥ {N}^{N}）：可无损传递整个映射 f，精确回答所有 x 的 g(f(x))
            </>
          )}
        </span>
        {analysis.witness && (
          <span className="font-mono-code text-[0.74rem]" style={{ color: 'var(--text-ink)' }}>
            E(f) = E(f′) = {analysis.shortHash}
          </span>
        )}
      </div>

      {/* StatChips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
        <StatChip
          label="映射总数 N^N"
          value={formatBigIntSci(analysis.totalFuncs)}
          tone="neutral"
        />
        <StatChip
          label="可用消息桶 2^C / 阈值"
          value={`${effC} / ${losslessBits} bits`}
          tone={analysis.witness ? 'plum' : 'teal'}
        />
        <StatChip
          label="最小最大碰撞桶 ⌈N^N / 2^C⌉"
          value={formatBigIntSci(analysis.minMaxBucket)}
          tone={analysis.minMaxBucket > 1n ? 'plum' : 'teal'}
        />
        <StatChip
          label="Fano 最低平均错误率"
          value={`≥ ${(analysis.minErr * 100).toFixed(1)}%`}
          tone={analysis.minErr > 0.01 ? 'amber' : 'teal'}
        />
      </div>

      {/* 3-Column Split Communication Graph */}
      <div
        className="rounded-xl border p-3"
        style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
      >
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none">
          {/* Alice & Bob side headers */}
          <rect x={16} y={8} width={226} height={svgH - 16} rx={12} fill="var(--accent-indigo-soft)" opacity={0.35} />
          <rect x={262} y={8} width={322} height={svgH - 16} rx={12} fill="var(--accent-teal-soft)" opacity={0.32} />

          <text x={129} y={24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-indigo)">
            Alice 侧：持有映射 f
          </text>
          <text x={423} y={24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-teal)">
            Bob 侧：持有双射 g 与查询 x
          </text>

          {/* Communication Cut Wall */}
          <line
            x1={252}
            y1={10}
            x2={252}
            y2={svgH - 10}
            stroke={analysis.witness ? 'var(--accent-plum)' : 'var(--accent-teal)'}
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          <rect
            x={211}
            y={svgH - 26}
            width={82}
            height={18}
            rx={9}
            fill={analysis.witness ? 'var(--accent-plum)' : 'var(--accent-teal)'}
          />
          <text
            x={252}
            y={svgH - 13.8}
            textAnchor="middle"
            fontSize={9}
            fontWeight={700}
            fill="var(--bg-surface)"
          >
            {effC} bit 切面
          </text>

          {/* Background f edges */}
          {f.map((to, from) => (
            <line
              key={`fe-${from}`}
              x1={colX[0] + 15}
              y1={yOfNode(from)}
              x2={colX[1] - 15}
              y2={yOfNode(to)}
              stroke="var(--accent-indigo)"
              strokeWidth={from === safeQuery ? 2.6 : 1}
              opacity={from === safeQuery ? 1 : 0.22}
            />
          ))}

          {/* Background g edges */}
          {g.map((to, from) => (
            <line
              key={`ge-${from}`}
              x1={colX[1] + 15}
              y1={yOfNode(from)}
              x2={colX[2] - 15}
              y2={yOfNode(to)}
              stroke="var(--accent-teal)"
              strokeWidth={from === fx ? 2.6 : 1}
              opacity={from === fx ? 1 : 0.22}
            />
          ))}

          {/* Collision witness f' dashed plum path */}
          {analysis.witness && wFp && wNode >= 0 && (
            <g>
              <line
                x1={colX[0] + 15}
                y1={yOfNode(wNode)}
                x2={colX[1] - 15}
                y2={yOfNode(wFp[wNode])}
                stroke="var(--accent-plum)"
                strokeWidth={2.4}
                strokeDasharray="6 3"
              />
              <line
                x1={colX[1] + 15}
                y1={yOfNode(wFp[wNode])}
                x2={colX[2] - 15}
                y2={yOfNode(g[wFp[wNode]])}
                stroke="var(--accent-plum)"
                strokeWidth={2.4}
                strokeDasharray="6 3"
              />
            </g>
          )}

          {/* Column 0: Query x */}
          {Array.from({ length: N }, (_, i) => {
            const isQ = i === safeQuery;
            const isW = analysis.witness && i === wNode;
            return (
              <g key={`c0-${i}`} onClick={() => setQueryX(i)} style={{ cursor: 'pointer' }}>
                <circle
                  cx={colX[0]}
                  cy={yOfNode(i)}
                  r={14}
                  fill={isQ ? 'var(--accent-indigo)' : isW ? 'var(--accent-plum-soft)' : 'var(--bg-surface)'}
                  stroke={isQ ? 'var(--accent-indigo)' : isW ? 'var(--accent-plum)' : 'var(--border-strong)'}
                  strokeWidth={isQ || isW ? 2 : 1.2}
                />
                <text
                  x={colX[0]}
                  y={yOfNode(i) + 4}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill={isQ ? 'var(--bg-surface)' : isW ? 'var(--accent-plum)' : 'var(--text-ink)'}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}

          {/* Column 1: f(x) */}
          {Array.from({ length: N }, (_, i) => {
            const isHit = i === fx;
            const isWHit = analysis.witness && wFp && i === wFp[wNode];
            return (
              <g key={`c1-${i}`}>
                <circle
                  cx={colX[1]}
                  cy={yOfNode(i)}
                  r={14}
                  fill={isHit ? 'var(--accent-indigo-soft)' : isWHit ? 'var(--accent-plum-soft)' : 'var(--bg-surface)'}
                  stroke={isHit ? 'var(--accent-indigo)' : isWHit ? 'var(--accent-plum)' : 'var(--border-strong)'}
                  strokeWidth={isHit || isWHit ? 2.2 : 1.2}
                />
                <text
                  x={colX[1]}
                  y={yOfNode(i) + 4}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill={isHit ? 'var(--accent-indigo)' : isWHit ? 'var(--accent-plum)' : 'var(--text-ink)'}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}

          {/* Column 2: g(f(x)) */}
          {Array.from({ length: N }, (_, i) => {
            const isOut = i === gfx;
            const isWOut = analysis.witness && wFp && i === g[wFp[wNode]];
            return (
              <g key={`c2-${i}`}>
                <circle
                  cx={colX[2]}
                  cy={yOfNode(i)}
                  r={14}
                  fill={isOut ? 'var(--accent-teal)' : isWOut ? 'var(--accent-plum-soft)' : 'var(--bg-surface)'}
                  stroke={isOut ? 'var(--accent-teal)' : isWOut ? 'var(--accent-plum)' : 'var(--border-strong)'}
                  strokeWidth={isOut || isWOut ? 2.2 : 1.2}
                />
                <text
                  x={colX[2]}
                  y={yOfNode(i) + 4}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill={isOut ? 'var(--bg-surface)' : isWOut ? 'var(--accent-plum)' : 'var(--text-ink)'}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}

          {/* Edge labels at top */}
          <text x={(colX[0] + colX[1]) / 2} y={40} textAnchor="middle" fontSize={10} fill="var(--accent-indigo)" fontWeight={600}>
            f（父节点）
          </text>
          <text x={(colX[1] + colX[2]) / 2} y={40} textAnchor="middle" fontSize={10} fill="var(--accent-teal)" fontWeight={600}>
            g（祖父 / 目标）
          </text>
        </svg>

        {/* Bottom readouts comparing true path vs collision witness */}
        <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[0.78rem]">
          <div
            className="rounded-lg px-3 py-2 border font-mono-code"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)', color: 'var(--text-ink)' }}
          >
            <span style={{ color: 'var(--accent-teal)', fontWeight: 700 }}>真实路径：</span>
            x={safeQuery + 1} → f({safeQuery + 1})={fx + 1} → g({fx + 1})={gfx + 1}
          </div>
          <div
            className="rounded-lg px-3 py-2 border font-mono-code"
            style={{
              backgroundColor: analysis.witness ? 'var(--accent-plum-soft)' : 'var(--accent-teal-soft)',
              borderColor: analysis.witness ? 'var(--accent-plum)' : 'var(--accent-teal)',
              color: analysis.witness ? 'var(--accent-plum)' : 'var(--accent-teal)',
            }}
          >
            {analysis.witness && wFp ? (
              <>
                <strong>碰撞实例{analysis.witness.hitsQuery ? '（命中当前 x！）' : `（命中 x*=${wNode + 1}）`}：</strong>
                x*={wNode + 1} → f′={wFp[wNode] + 1} (≠{f[wNode] + 1}) → g={g[wFp[wNode]] + 1} (≠{g[f[wNode]] + 1})
              </>
            ) : (
              <>无碰撞：所有 {N} 个查询节点均存在唯一无损解码</>
            )}
          </div>
        </div>

        <div className="mt-2 flex items-start gap-1.5 text-[0.74rem]" style={{ color: 'var(--text-tertiary)' }}>
          <Layers size={14} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-indigo)' }} />
          <span>
            为何第 2 层（或 CoT）轻松破解瓶颈？第 1 层只需让 Bob 把查询 <code>x</code> 广播给 Alice（仅 ⌈log₂ N⌉ = {analysis.singleQueryBits} bits），
            Alice 再精确回传单值 <code>f(x)</code>（仅 {analysis.singleQueryBits} bits），总通信量从 <code>Ω(N log N)</code> 骤降至 <code>O(log N)</code>。
            注：Fano 下界针对在未知均匀随机 <code>x</code> 下单向恢复 <code>f(x)</code>；由于此处 <code>g</code> 为双射置换，与恢复 <code>g(f(x))</code> 严格等价。
          </span>
        </div>
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'fine-grained-domino': FineGrainedDomino,
  'attention-threshold': AttentionThreshold,
  'communication-matrix': CommunicationMatrix,
  'pointer-chasing': PointerChasing,
};
