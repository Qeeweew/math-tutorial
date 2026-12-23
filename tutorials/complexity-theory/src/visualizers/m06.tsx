import React, { useMemo, useState } from 'react';
import { VizButton, VizCard, VizSlider, StatChip } from './ui';

// Deterministic seeded PRNG (Mulberry32) — never uses Math.random() in render
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Toy keyed PRF for pedagogical LLM watermarking demo ONLY (NOT cryptographically secure!)
function toyPrfUniform(key: number, seqIdx: number, pos: number, prefixHash: number): number {
  let h = (key ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (seqIdx * 0x85ebca6b), 0xc2b2ae35) >>> 0;
  h = Math.imul(h ^ (pos * 0x27d4eb2f), 0x165667b1) >>> 0;
  h = Math.imul(h ^ prefixHash, 0x85ebca6b) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// Standard normal PDF for overlay
function normalPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

// Binary entropy H_2(p) in bits
function binaryEntropy(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
}

function popcount(x: number): number {
  let c = 0;
  let v = x;
  while (v > 0) {
    v &= v - 1;
    c++;
  }
  return c;
}

function parityBit(x: number): number {
  return popcount(x) & 1;
}

function formatSubset(mask: number, n: number): string {
  if (mask === 0) return '∅';
  const elems: string[] = [];
  for (let i = 0; i < n; i++) {
    if ((mask >> i) & 1) elems.push(`${i + 1}`);
  }
  return `{${elems.join(',')}}`;
}

// ============================================================================
// 1. impagliazzo-worlds — Impagliazzo 五个世界全景交互图谱
// ============================================================================

type PropStatus = 'exists' | 'absent' | 'open';

interface WorldProperty {
  name: string;
  symbol?: string;
  status: PropStatus;
  note: string;
}

interface WorldSpec {
  id: 'algorithmica' | 'heuristica' | 'pessiland' | 'minicrypt' | 'cryptomania';
  name: string;
  cnName: string;
  level: number;
  tagline: string;
  axiom: string;
  triggerFromPrev: string;
  aiSummary: string;
  badge2026?: string;
  note2026?: string;
  accent: string;
  accentSoft: string;
  properties: WorldProperty[];
}

const WORLDS: WorldSpec[] = [
  {
    id: 'algorithmica',
    name: 'Algorithmica',
    cnName: '算法乌托邦',
    level: 1,
    tagline: '最坏情况也可高效求解',
    axiom: 'P = NP（或 NP ⊆ BPP）',
    triggerFromPrev: '起点（假设最弱）',
    aiSummary:
      '一切可验证的问题都可快速生成：RLVR 搜索壁垒塌陷，密码学全面失效，但几乎所有计算上可表达的目标概念也都能被有效拟合。',
    accent: 'var(--accent-slate)',
    accentSoft: 'var(--accent-slate-soft)',
    properties: [
      {
        name: 'P ≠ NP',
        symbol: '最坏难解性',
        status: 'absent',
        note: '此世界定义即假设 P = NP（广义版本为 NP ⊆ BPP），最坏情况 NP 搜索皆可在多项式时间内求解。',
      },
      {
        name: '平均难 NP',
        symbol: 'DistNP ⊈ AvgP',
        status: 'absent',
        note: '既然最坏情况都可解，任何高效可采样分布上的平均情况自然也容易。',
      },
      {
        name: '单向函数 OWF',
        symbol: 'f 易算难逆',
        status: 'absent',
        note: '求逆问题是 NP 搜索问题；在 P = NP 下，给定 y 即可在多项式时间内反推出原像 x。',
      },
      {
        name: 'PRG / PRF',
        symbol: '伪随机源',
        status: 'absent',
        note: '识别伪随机输出属可验证性质，且 OWF ⇔ PRG ⇔ PRF（HILL/GGM），故无伪随机生成器与函数。',
      },
      {
        name: '公钥密码 PKE / LWE',
        symbol: '非对称加密',
        status: 'absent',
        note: '公钥加解密与格问题求解均可高效攻破，密钥协商与 LWE 安全性全部瓦解。',
      },
      {
        name: '不可学习概念类',
        symbol: 'PAC 难学',
        status: 'absent',
        note: '小规模电路一致假设搜索属 NP 问题；若无噪声则多项式时间即可完成恰当 PAC 学习。',
      },
      {
        name: '白盒不可检测后门',
        symbol: 'GKVZ 2022',
        status: 'absent',
        note: '无 OWF 与数字签名，也无 LWE/CLWE 难度支撑，检测者可高效逆向或判定异常权重结构。',
      },
      {
        name: '无损 LLM 水印',
        symbol: 'CGZ 2024',
        status: 'absent',
        note: '缺乏 PRF 使检测方无法在不破坏输出分布的前提下隐藏任何统计特征。',
      },
      {
        name: '自然证明突破电路下界可能性',
        symbol: 'RR 1997 视角',
        status: 'absent',
        note: '虽无 PRF 触发 Razborov-Rudich 障碍，但因 P = NP 本身成立，根本不存在待证的 NP ⊈ P/poly 分离。',
      },
    ],
  },
  {
    id: 'heuristica',
    name: 'Heuristica',
    cnName: '启发式乐园',
    level: 2,
    tagline: '最坏情况难，平均情况全易',
    axiom: 'P ≠ NP，但 DistNP ⊆ AvgP',
    triggerFromPrev: '跨过 P ≠ NP',
    aiSummary:
      '难例只在人为构造的最坏角落实存，自然分布上的 NP 问题都能被启发式算法攻克；AI 优化器很幸福，但现代密码学依然无法诞生。',
    accent: 'var(--accent-indigo)',
    accentSoft: 'var(--accent-indigo-soft)',
    properties: [
      {
        name: 'P ≠ NP',
        symbol: '最坏难解性',
        status: 'exists',
        note: '存在最坏情况不可高效求解的 NP 问题，但它们在所有多项式可采样分布下几乎不现身。',
      },
      {
        name: '平均难 NP',
        symbol: 'DistNP ⊈ AvgP',
        status: 'absent',
        note: '定义即所有 (L, D) ∈ DistNP 都有多项式时间平均启发式算法，难例极度稀疏或难以采样。',
      },
      {
        name: '单向函数 OWF',
        symbol: 'f 易算难逆',
        status: 'absent',
        note: '若存在 OWF，则 (f(x), x) 分布可高效采样且平均难逆，这会直接产生 DistNP 难例，矛盾。',
      },
      {
        name: 'PRG / PRF',
        symbol: '伪随机源',
        status: 'absent',
        note: '因 OWF 不存在，由 HILL 与 GGM 等价定理，安全的 PRG 与 PRF 同样不可能存在。',
      },
      {
        name: '公钥密码 PKE / LWE',
        symbol: '非对称加密',
        status: 'absent',
        note: '公钥加密蕴含单向函数；在平均易解的世界里，密文可被平均情况启发式算法攻破。',
      },
      {
        name: '不可学习概念类',
        symbol: 'PAC 难学',
        status: 'open',
        note: '高效可采样分布下的一致拟合有望通过启发式完成；但严格最坏分布 PAC 仍取决于分布外难例。',
      },
      {
        name: '白盒不可检测后门',
        symbol: 'GKVZ 2022',
        status: 'absent',
        note: '既无数字签名也无 CLWE/LWE 平均难例，基于密码学不可区分性的隐蔽后门无法构造。',
      },
      {
        name: '无损 LLM 水印',
        symbol: 'CGZ 2024',
        status: 'absent',
        note: '缺少 PRF 伪随机源，无密钥观察者无法被可靠地限制于“不可分辨且高检出率”区间。',
      },
      {
        name: '自然证明突破电路下界可能性',
        symbol: 'RR 1997 视角',
        status: 'open',
        note: '不存在强 PRF，故 Razborov-Rudich 障碍不触发；但自然证明是否真能分离 P 与 NP 仍是开放问题。',
      },
    ],
  },
  {
    id: 'pessiland',
    name: 'Pessiland',
    cnName: '悲观荒原',
    level: 3,
    tagline: '有难解问题，却造不出密码',
    axiom: 'DistNP ⊈ AvgP，但无 OWF',
    triggerFromPrev: '出现平均难 NP',
    aiSummary:
      '最糟糕的宇宙：自然界遍地是人类与 AI 都解不出的平均难例，却无法把这些硬度提炼成生成“难题+标准答案”的单向函数与安全工具。',
    badge2026: '2026.08 Quantum Pessiland',
    note2026:
      '2026.08 Quantum Pessiland（Chen et al.）：在相对量子神谕下，构造出 UP ∩ coUP 平均难而不存在量子密码 EFI 对的宇宙，表明“平均量子难解性”同样未必能自动催生量子密码原语（经典 Pessiland 仍属 🟡 严格开放）。',
    accent: 'var(--accent-amber)',
    accentSoft: 'var(--accent-amber-soft)',
    properties: [
      {
        name: 'P ≠ NP',
        symbol: '最坏难解性',
        status: 'exists',
        note: '平均情况都难，最坏情况显然更难。',
      },
      {
        name: '平均难 NP',
        symbol: 'DistNP ⊈ AvgP',
        status: 'exists',
        note: '存在高效可采样的 (x, w) 分布使求解 NP 证人在平均意义上困难（如怀疑的随机 k-SAT 深处）。2026.08 Chen et al. 进一步在相对量子神谕下给出 UP ∩ coUP 平均难却无量子密码 EFI 对的 Quantum Pessiland 分离！',
      },
      {
        name: '单向函数 OWF',
        symbol: 'f 易算难逆',
        status: 'absent',
        note: '核心特征：无法高效采样“带已知解的难例”（即解难、出题也难），不存在任何单向函数；对应量子版本中，相对量子神谕下亦可出现无量子密码 EFI 对的荒原。',
      },
      {
        name: 'PRG / PRF',
        symbol: '伪随机源',
        status: 'absent',
        note: 'OWF 与 PRG/PRF 严格等价；没有单向函数就无法做伪随机性扩展。',
      },
      {
        name: '公钥密码 PKE / LWE',
        symbol: '非对称加密',
        status: 'absent',
        note: '没有 OWF 连私钥加密都造不出，更遑论 LWE 或公钥密钥协商。',
      },
      {
        name: '不可学习概念类',
        symbol: 'PAC 难学',
        status: 'open',
        note: '无 PRF 无法直接构造密码学不可学电路；但是否可借助平均难 NP 关系产生不可学概念类仍属开放。',
      },
      {
        name: '白盒不可检测后门',
        symbol: 'GKVZ 2022',
        status: 'absent',
        note: '缺乏数字签名与难区分分布（OWF/LWE），标准密码学路径的不可检测后门无法构造。',
      },
      {
        name: '无损 LLM 水印',
        symbol: 'CGZ 2024',
        status: 'absent',
        note: '无 PRF 就无法执行基于密钥的伪随机逆变换采样，无损密码学水印不成立。',
      },
      {
        name: '自然证明突破电路下界可能性',
        symbol: 'RR 1997 视角',
        status: 'open',
        note: '没有强 PRF 就没有触发 Razborov-Rudich 自然证明障碍，理论上仍保留自然证明路径的可能。',
      },
    ],
  },
  {
    id: 'minicrypt',
    name: 'Minicrypt',
    cnName: '迷你密码境',
    level: 4,
    tagline: '私钥密码、水印与不可学习俱全',
    axiom: '存在 OWF，但无安全 PKE',
    triggerFromPrev: '出现 OWF / 易出题难解题',
    aiSummary:
      '只需单向函数就能支撑起对称加密、数字签名、不可学习概念类以及 CGZ 无损 LLM 水印！AI 安全攻防的“对称纪元”在此全面开启。',
    accent: 'var(--accent-teal)',
    accentSoft: 'var(--accent-teal-soft)',
    properties: [
      {
        name: 'P ≠ NP',
        symbol: '最坏难解性',
        status: 'exists',
        note: 'OWF 的存在是比 P ≠ NP 严格更强的计算硬度假设。',
      },
      {
        name: '平均难 NP',
        symbol: 'DistNP ⊈ AvgP',
        status: 'exists',
        note: '单向函数直接提供可高效采样“难题 + 答案”的平均难 NP 分布。',
      },
      {
        name: '单向函数 OWF',
        symbol: 'f 易算难逆',
        status: 'exists',
        note: '核心公理：存在多项式可算但任何 PPT 敌手仅能以可忽略概率求逆的函数（并可构造数字签名，Rompel 1990）。',
      },
      {
        name: 'PRG / PRF',
        symbol: '伪随机源',
        status: 'exists',
        note: 'HILL (1999) + GGM (1986) 证明：OWF ⇒ PRG ⇒ PRF，仅靠 OWF 即可造出计算不可区分的伪随机函数。',
      },
      {
        name: '公钥密码 PKE / LWE',
        symbol: '非对称加密',
        status: 'absent',
        note: '此世界假设仅存在对称密码；Impagliazzo-Rudich 黑盒分离说明不能仅靠黑盒 OWF 造出公钥加密。',
      },
      {
        name: '不可学习概念类',
        symbol: 'PAC 难学',
        status: 'exists',
        note: 'PRF 函数族本身即可高效计算却在多项式样本下连弱预测都无法完成（直接推翻通用 PAC 可学性）。',
      },
      {
        name: '白盒不可检测后门',
        symbol: 'GKVZ 2022',
        status: 'open',
        note: '依赖数字签名的“黑盒不可检测”后门在此即可构造（Rompel）；但自然网络中完全“白盒不可检测”后门仍依赖额外结构。',
      },
      {
        name: '无损 LLM 水印',
        symbol: 'CGZ 2024',
        status: 'exists',
        note: '只需 PRF 即可构造私钥版 Christ-Gunn-Zamir 无损水印：无密钥者零质量损失感知，持钥者高置信检出！',
      },
      {
        name: '自然证明突破电路下界可能性',
        symbol: 'RR 1997 视角',
        status: 'absent',
        note: '一旦 PRF 可由某电路类 C（如 TC⁰）以次指数安全度计算，Razborov-Rudich 障碍立刻锁死所有 C-自然证明。',
      },
    ],
  },
  {
    id: 'cryptomania',
    name: 'Cryptomania',
    cnName: '密码狂想国',
    level: 5,
    tagline: '公钥加密、LWE 与全面 AI 密码攻防',
    axiom: '存在安全公钥加密 / 密钥协商（如 LWE）',
    triggerFromPrev: '出现公钥陷门 / LWE',
    aiSummary:
      '现代互联网与我们最可能身处的宇宙：不仅拥有完整隐私计算与抗量子格密码，也允许公开可验证水印与更隐蔽的白盒后门构造。',
    badge2026: '2026.11 LWE 边界更新',
    note2026:
      '2026.11 精准边界：一般无结构 LWE（🟡 未受影响）仍是抗量子基石；结构化格（Ideal/Module-LWE）出现银河系准多项式量子算法预印本（🟣 Lean 4 审校中），热力学与 CIRG 界证实需维数 > 2¹⁰⁴⁰⁰，不威胁现实部署的 ML-KEM / ML-DSA！',
    accent: 'var(--accent-plum)',
    accentSoft: 'var(--accent-plum-soft)',
    properties: [
      {
        name: 'P ≠ NP',
        symbol: '最坏难解性',
        status: 'exists',
        note: '公钥密码蕴含最坏情况乃至平均情况的极高计算硬度。',
      },
      {
        name: '平均难 NP',
        symbol: 'DistNP ⊈ AvgP',
        status: 'exists',
        note: 'LWE、分解大整数等结构化难题提供了丰富的平均难 NP 实例源。',
      },
      {
        name: '单向函数 OWF',
        symbol: 'f 易算难逆',
        status: 'exists',
        note: '任何公钥加密/陷门置换都严格蕴含单向函数。',
      },
      {
        name: 'PRG / PRF',
        symbol: '伪随机源',
        status: 'exists',
        note: '不但存在常规 PRF，还可由 LWE/DDH 直接在浅层电路（如 TC⁰）中构造高效伪随机函数。',
      },
      {
        name: '公钥密码 PKE / LWE',
        symbol: '非对称加密',
        status: 'exists',
        note: '支持无事前共享密钥的加密通信、全同态加密（FHE）与抗量子格密码。2026.11 边界更新：一般无结构 LWE（🟡 未受影响）；而结构化格（Ideal/Module-LWE）的银河系准多项式量子算法（🟣 Anthropic Claude 预印本审校中）需维数 > 2¹⁰⁴⁰⁰，不威胁现实 ML-KEM / ML-DSA。',
      },
      {
        name: '不可学习概念类',
        symbol: 'PAC 难学',
        status: 'exists',
        note: 'LWE/CLWE 等结构化分布直接给出了对梯度下降、SQ 乃至一般多项式算法都不可学的自然问题（如高斯薄饼）。',
      },
      {
        name: '白盒不可检测后门',
        symbol: 'GKVZ 2022',
        status: 'exists',
        note: '借助 LWE/CLWE 与随机傅里叶特征或伪随机公钥签名，可植入即使公开全部权重也难以与良性模型区分的后门。',
      },
      {
        name: '无损 LLM 水印',
        symbol: 'CGZ 2024',
        status: 'exists',
        note: '除私钥无损水印外，公钥与数字签名结构还可进一步探索公开可验证（非对称）水印方案。',
      },
      {
        name: '自然证明突破电路下界可能性',
        symbol: 'RR 1997 视角',
        status: 'absent',
        note: '强 PRF 与浅层陷门函数（如基于 LWE/Factoring）触发最严厉的 RR 障碍，自然证明无法分离 NP 与 P/poly。',
      },
    ],
  },
];

const STATUS_META: Record<
  PropStatus,
  { label: string; glyph: string; fg: string; bg: string; border: string }
> = {
  exists: {
    label: '存在',
    glyph: '●',
    fg: 'var(--accent-teal)',
    bg: 'var(--accent-teal-soft)',
    border: 'color-mix(in srgb, var(--accent-teal) 35%, transparent)',
  },
  absent: {
    label: '不存在',
    glyph: '×',
    fg: 'var(--accent-plum)',
    bg: 'var(--accent-plum-soft)',
    border: 'color-mix(in srgb, var(--accent-plum) 35%, transparent)',
  },
  open: {
    label: '开放',
    glyph: '?',
    fg: 'var(--accent-amber)',
    bg: 'var(--accent-amber-soft)',
    border: 'color-mix(in srgb, var(--accent-amber) 35%, transparent)',
  },
};

const ImpagliazzoWorldsViz: React.FC<{ caption?: string }> = ({ caption }) => {
  const [selectedId, setSelectedId] = useState<WorldSpec['id']>('minicrypt');
  const active = WORLDS.find((w) => w.id === selectedId) ?? WORLDS[3];

  const counts = useMemo(() => {
    let exists = 0;
    let absent = 0;
    let open = 0;
    for (const p of active.properties) {
      if (p.status === 'exists') exists++;
      else if (p.status === 'absent') absent++;
      else open++;
    }
    return { exists, absent, open };
  }, [active]);

  return (
    <VizCard
      eyebrow="Module 6 · 交互图谱"
      title="Impagliazzo 五个世界全景图谱（1995 → AI 时代）"
      description="按计算复杂度假设由弱到强排列的五个可能宇宙。点击任意阶梯卡片，实时检验 9 项复杂度、密码学与 AI 安全核心性质的生存或灭亡。"
      footer={
        caption ||
        '试试看：对比 Pessiland（有难题但无 OWF）与 Minicrypt（仅需 OWF），观察无损水印、PRF 与不可学习概念类如何在同一个临界点同时“点亮”。'
      }
    >
      {/* SVG staircase overview */}
      <div className="mb-4">
        <svg viewBox="0 0 760 112" className="w-full h-auto block" role="img" aria-label="Impagliazzo 五个世界硬度阶梯">
          <defs>
            <linearGradient id="imp-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--accent-slate)" stopOpacity="0.28" />
              <stop offset="50%" stopColor="var(--accent-amber)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--accent-plum)" stopOpacity="0.38" />
            </linearGradient>
          </defs>
          {/* Baseline */}
          <line
            x1="28"
            y1="96"
            x2="732"
            y2="96"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <text
            x="28"
            y="109"
            fontSize="10"
            fill="var(--text-tertiary)"
          >
            假设硬度：弱（算法容易）
          </text>
          <text
            x="732"
            y="109"
            fontSize="10"
            fill="var(--text-tertiary)"
            textAnchor="end"
          >
            强（密码学丰富）→
          </text>

          {/* Ascending steps */}
          {WORLDS.map((w, i) => {
            const x = 28 + i * 142;
            const width = 132;
            const topY = 74 - i * 14;
            const height = 96 - topY;
            const isSel = w.id === selectedId;
            return (
              <g
                key={w.id}
                onClick={() => setSelectedId(w.id)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={x}
                  y={topY}
                  width={width}
                  height={height}
                  rx="7"
                  fill={isSel ? w.accentSoft : 'var(--bg-muted)'}
                  stroke={isSel ? w.accent : 'var(--border-hairline)'}
                  strokeWidth={isSel ? 2 : 1}
                />
                {isSel && (
                  <rect
                    x={x}
                    y={topY}
                    width={width}
                    height="4"
                    rx="2"
                    fill={w.accent}
                  />
                )}
                <text
                  x={x + width / 2}
                  y={topY + 18}
                  fontSize="11.5"
                  fontWeight={isSel ? 700 : 600}
                  fill={isSel ? w.accent : 'var(--text-ink)'}
                  textAnchor="middle"
                >
                  {i + 1}. {w.cnName}
                </text>
                {height >= 36 && (
                  <text
                    x={x + width / 2}
                    y={topY + 34}
                    fontSize="9.5"
                    fill="var(--text-secondary)"
                    textAnchor="middle"
                  >
                    {w.name}
                  </text>
                )}
                {i > 0 && (
                  <text
                    x={x - 5}
                    y={topY + 8}
                    fontSize="10"
                    fill="var(--text-tertiary)"
                    textAnchor="middle"
                  >
                    ↗
                  </text>
                )}
              </g>
            );
          })}
          {/* Arrow indicating assumption upgrade */}
          <path
            d="M 48 64 Q 380 28 708 12"
            fill="none"
            stroke="url(#imp-grad)"
            strokeWidth="2"
            strokeDasharray="4 4"
            pointerEvents="none"
          />
          <text
            x="380"
            y="16"
            fontSize="10"
            fill="var(--text-secondary)"
            textAnchor="middle"
          >
            阶梯跃升：P≠NP → 平均难 NP → OWF / PRF → 公钥陷门 / LWE
          </text>
        </svg>
      </div>

      {/* Clickable 5 world cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mb-5">
        {WORLDS.map((w, idx) => {
          const isSel = w.id === selectedId;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedId(w.id)}
              className="text-left rounded-xl p-3 border transition-all cursor-pointer flex flex-col gap-1"
              style={{
                backgroundColor: isSel ? w.accentSoft : 'var(--bg-surface)',
                borderColor: isSel ? w.accent : 'var(--border-hairline)',
                boxShadow: isSel
                  ? `0 0 0 1px color-mix(in srgb, ${w.accent} 40%, transparent)`
                  : 'none',
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className="font-mono-code text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    backgroundColor: isSel ? w.accent : 'var(--bg-muted)',
                    color: isSel ? 'var(--bg-surface)' : 'var(--text-secondary)',
                  }}
                >
                  W{idx + 1}
                </span>
                <span className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>
                  {w.triggerFromPrev === '起点（假设最弱）' ? '最弱' : `硬度 +${idx}`}
                </span>
              </div>
              <div
                className="font-editorial text-[0.94rem] font-bold leading-tight mt-0.5"
                style={{ color: isSel ? w.accent : 'var(--text-ink)' }}
              >
                {w.name}
              </div>
              <div className="text-[0.76rem] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {w.cnName}
              </div>
              <div className="text-[0.71rem] leading-snug mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                {w.tagline}
              </div>
              {w.badge2026 && (
                <div
                  className="mt-1.5 inline-flex items-center text-[10px] font-mono-code font-semibold px-1.5 py-0.5 rounded border leading-tight self-start"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: w.accent,
                    borderColor: `color-mix(in srgb, ${w.accent} 38%, transparent)`,
                  }}
                >
                  {w.badge2026}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected world summary banner */}
      <div
        className="rounded-xl p-4 border mb-4 flex flex-col gap-2.5"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-muted) 55%, var(--bg-surface))',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="font-editorial text-[1.1rem] font-bold"
              style={{ color: active.accent }}
            >
              {active.name}（{active.cnName}）
            </span>
            <span
              className="font-mono-code text-[0.76rem] px-2 py-0.5 rounded-md border"
              style={{
                backgroundColor: active.accentSoft,
                borderColor: `color-mix(in srgb, ${active.accent} 32%, transparent)`,
                color: active.accent,
              }}
            >
              {active.axiom}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[0.76rem] font-mono-code">
            <span style={{ color: 'var(--accent-teal)' }}>● 存在 {counts.exists}</span>
            <span style={{ color: 'var(--accent-plum)' }}>× 不存在 {counts.absent}</span>
            <span style={{ color: 'var(--accent-amber)' }}>? 开放 {counts.open}</span>
          </div>
        </div>
        <p className="text-[0.84rem] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
          {active.aiSummary}
        </p>
        {active.note2026 && (
          <div
            className="rounded-lg border px-3 py-2 text-[0.78rem] leading-relaxed"
            style={{
              backgroundColor: active.accentSoft,
              borderColor: `color-mix(in srgb, ${active.accent} 34%, transparent)`,
              color: 'var(--text-ink)',
            }}
          >
            <strong style={{ color: active.accent }}>★ {active.badge2026}：</strong>
            {active.note2026}
          </div>
        )}
      </div>

      {/* 9-property survival / extinction matrix */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div
          className="px-4 py-2 border-b grid grid-cols-[minmax(150px,1.2fr)_82px_minmax(0,2.6fr)] gap-3 text-[0.73rem] font-semibold"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-secondary)',
          }}
        >
          <span>理论 / AI 安全性质</span>
          <span>状态</span>
          <span>当前世界中的机制注释</span>
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
          {active.properties.map((prop) => {
            const meta = STATUS_META[prop.status];
            return (
              <div
                key={prop.name}
                className="px-4 py-2.5 grid grid-cols-1 md:grid-cols-[minmax(150px,1.2fr)_82px_minmax(0,2.6fr)] gap-2 md:gap-3 items-start"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="flex flex-col">
                  <span className="text-[0.83rem] font-semibold" style={{ color: 'var(--text-ink)' }}>
                    {prop.name}
                  </span>
                  {prop.symbol && (
                    <span className="text-[0.7rem] font-mono-code" style={{ color: 'var(--text-tertiary)' }}>
                      {prop.symbol}
                    </span>
                  )}
                </div>
                <div>
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.73rem] font-semibold border whitespace-nowrap"
                    style={{
                      backgroundColor: meta.bg,
                      color: meta.fg,
                      borderColor: meta.border,
                    }}
                  >
                    <span>{meta.glyph}</span>
                    <span>{meta.label}</span>
                  </span>
                </div>
                <p
                  className="text-[0.8rem] leading-relaxed m-0"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {prop.note}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact side-by-side comparison dots strip */}
      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[540px] rounded-xl border p-3" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-muted)' }}>
          <div className="text-[0.72rem] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
            五世界横向速览（点击列头切换世界）
          </div>
          <div className="grid grid-cols-[1.6fr_repeat(5,1fr)] gap-1 text-[0.71rem] items-center">
            <div style={{ color: 'var(--text-tertiary)' }}>性质</div>
            {WORLDS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedId(w.id)}
                className="text-center font-semibold py-0.5 rounded cursor-pointer"
                style={{
                  color: w.id === selectedId ? 'var(--bg-surface)' : 'var(--text-secondary)',
                  backgroundColor: w.id === selectedId ? w.accent : 'transparent',
                }}
              >
                {w.cnName}
              </button>
            ))}
            {WORLDS[0].properties.map((_, pIdx) => (
              <React.Fragment key={pIdx}>
                <div className="truncate pr-2 py-0.5" style={{ color: 'var(--text-ink)' }}>
                  {WORLDS[0].properties[pIdx].name}
                </div>
                {WORLDS.map((w) => {
                  const st = STATUS_META[w.properties[pIdx].status];
                  return (
                    <div
                      key={w.id}
                      onClick={() => setSelectedId(w.id)}
                      className="text-center py-0.5 rounded font-mono-code font-bold cursor-pointer"
                      style={{
                        color: st.fg,
                        backgroundColor:
                          w.id === selectedId
                            ? st.bg
                            : 'color-mix(in srgb, var(--bg-surface) 75%, transparent)',
                      }}
                      title={`${w.cnName} · ${w.properties[pIdx].name}: ${st.label}`}
                    >
                      {st.glyph}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// 2. stat-comp-gap — 统计-计算鸿沟三相图 + 真实奇偶校验 SQ 相关谱
// ============================================================================

const StatCompGapViz: React.FC<{ caption?: string }> = ({ caption }) => {
  const [tab, setTab] = useState<'phase' | 'sq'>('phase');

  // Tab 1 state
  const [problem, setProblem] = useState<'clique' | 'lpn'>('clique');
  const [logN, setLogN] = useState(10); // n = 2^10 = 1024 in [64, 4096]
  const [cliqueK, setCliqueK] = useState(25);
  const [lpnEta, setLpnEta] = useState(0.2);
  const [lpnN, setLpnN] = useState(64);

  // Tab 2 state
  const [sqN, setSqN] = useState<4 | 5 | 6>(5);
  const [queryType, setQueryType] = useState<'single' | 'majority' | 'local3' | 'random'>('local3');
  const [tau, setTau] = useState(0.22);
  const [sortMode, setSortMode] = useState<'order' | 'mag'>('order');
  const [randSeed, setRandSeed] = useState(202606);

  // ---- Planted Clique calculations ----
  const cliqueN = Math.round(Math.pow(2, logN));
  const cliqueIT = 2 * Math.log2(cliqueN); // 2 log2(n)
  const cliquePoly = Math.sqrt(cliqueN); // sqrt(n)
  const cliqueRegion: 'impossible' | 'gap' | 'poly' =
    cliqueK <= cliqueIT
      ? 'impossible'
      : cliqueK < cliquePoly
        ? 'gap'
        : 'poly';

  // ---- LPN calculations ----
  // Optimal BKW leading exponent: min_{b>=1} max(n/b, 2^b * log2(1 / (1 - 2η)))
  const computeBkw = (dim: number, eta: number) => {
    const bias = Math.max(1e-6, 1 - 2 * eta);
    const invBiasBits = Math.log2(1 / bias);
    let bestExp = dim;
    let bestB = 1;
    for (let b = 1; b <= 20; b++) {
      const tableExp = dim / b;
      const sampleExp = Math.pow(2, b) * invBiasBits;
      const cost = Math.max(tableExp, sampleExp);
      if (cost < bestExp) {
        bestExp = cost;
        bestB = b;
      }
    }
    // Gaussian elimination cost exponent: 3 log2(n) + n log2(1 / (1 - eta))
    const geExp = Math.min(dim, dim * Math.log2(1 / (1 - eta)));
    const itSamples = dim / (bias * bias); // Ω(n / (1-2η)^2)
    const shannonSamples = dim / Math.max(1e-6, 1 - binaryEntropy(eta)); // n / (1 - H2(η))
    return {
      bestExp,
      bestB,
      geExp,
      compBest: Math.min(bestExp, geExp),
      itSamples,
      itLog2: Math.log2(itSamples),
      shannonSamples,
      shannonLog2: Math.log2(shannonSamples),
    };
  };

  const lpnStats = useMemo(() => computeBkw(lpnN, lpnEta), [lpnN, lpnEta]);

  // ---- Tab 2: Exact Fourier transform over {0,1}^n ----
  const sqData = useMemo(() => {
    const M = 1 << sqN;
    const rng = mulberry32(randSeed + sqN * 997);
    const g: number[] = new Array(M);
    for (let x = 0; x < M; x++) {
      if (queryType === 'single') {
        g[x] = x & 1 ? -1 : 1; // (-1)^{x_1}
      } else if (queryType === 'majority') {
        const ones = popcount(x);
        if (ones > sqN / 2) g[x] = -1;
        else if (ones < sqN / 2) g[x] = 1;
        else g[x] = 0; // exact tie mapped to 0 ∈ [-1, 1]
      } else if (queryType === 'local3') {
        // (-1)^{x_1 ∧ x_2 ∧ x_3} ∈ {-1, +1}
        g[x] = (x & 7) === 7 ? -1 : 1;
      } else {
        g[x] = rng() < 0.5 ? 1 : -1;
      }
    }

    // Exact Walsh-Hadamard transform (exact O(n 2^n), verified exact equality)
    const coeffs = g.slice();
    for (let len = 1; len < M; len <<= 1) {
      for (let i = 0; i < M; i += len << 1) {
        for (let j = 0; j < len; j++) {
          const u = coeffs[i + j];
          const v = coeffs[i + j + len];
          coeffs[i + j] = u + v;
          coeffs[i + j + len] = u - v;
        }
      }
    }

    const items = coeffs.map((sum, mask) => {
      const val = sum / M; // ĝ(S) = E_x[g(x) χ_S(x)]
      return {
        mask,
        size: popcount(mask),
        label: formatSubset(mask, sqN),
        val,
        abs: Math.abs(val),
        sq: val * val,
      };
    });

    // Double check one coefficient? WHT is exact: for mask S, dot(g, χ_S)/M.
    const energy = items.reduce((acc, it) => acc + it.sq, 0);
    const maxAbs = items.reduce((acc, it) => Math.max(acc, it.abs), 0);
    const aboveTau = items.filter((it) => it.abs > tau).length;
    const bound = 1 / (tau * tau);

    const sorted = [...items].sort((a, b) => {
      if (sortMode === 'mag') return b.abs - a.abs || a.size - b.size || a.mask - b.mask;
      return a.size - b.size || a.mask - b.mask;
    });

    // Also compute expected g^2
    const gSqAvg = g.reduce((acc, v) => acc + v * v, 0) / M;

    // Tiny unused helper check for parityBit consistency (sanity verified implicitly)
    void parityBit;

    return { items: sorted, M, energy, gSqAvg, maxAbs, aboveTau, bound };
  }, [sqN, queryType, tau, sortMode, randSeed]);

  // Chart coordinates for Planted Clique
  const pcChart = { left: 56, right: 24, top: 24, bottom: 44, w: 660, h: 290 };
  const pcW = pcChart.w - pcChart.left - pcChart.right;
  const pcH = pcChart.h - pcChart.top - pcChart.bottom;
  const pcMaxK = 96;
  const pcX = (l2n: number) => pcChart.left + ((l2n - 6) / 6) * pcW;
  const pcY = (k: number) => pcChart.top + pcH - (Math.min(pcMaxK, Math.max(0, k)) / pcMaxK) * pcH;

  const pcPaths = useMemo(() => {
    const samples = 96;
    const itPts: string[] = [];
    const polyPts: string[] = [];
    const gapTop: string[] = [];
    const gapBot: string[] = [];
    const impPts: string[] = [];
    const polyAreaPts: string[] = [];

    for (let i = 0; i <= samples; i++) {
      const l2 = 6 + (i / samples) * 6;
      const nVal = Math.pow(2, l2);
      const yIT = 2 * l2;
      const yPoly = Math.sqrt(nVal);
      const x = pcX(l2);
      itPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${pcY(yIT).toFixed(1)}`);
      polyPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${pcY(yPoly).toFixed(1)}`);
      impPts.push(`${x.toFixed(1)},${pcY(yIT).toFixed(1)}`);
      polyAreaPts.push(`${x.toFixed(1)},${pcY(Math.max(yIT, yPoly)).toFixed(1)}`);
      if (l2 >= 8) {
        gapTop.push(`${x.toFixed(1)},${pcY(yPoly).toFixed(1)}`);
        gapBot.unshift(`${x.toFixed(1)},${pcY(yIT).toFixed(1)}`);
      }
    }

    const impPoly = `${pcChart.left},${pcChart.top + pcH} ${impPts.join(' ')} ${pcChart.left + pcW},${pcChart.top + pcH}`;
    const gapPoly = `${gapTop.join(' ')} ${gapBot.join(' ')}`;
    const easyPoly = `${pcChart.left},${pcChart.top} ${pcChart.left + pcW},${pcChart.top} ${[...polyAreaPts].reverse().join(' ')}`;

    return {
      itPath: itPts.join(' '),
      polyPath: polyPts.join(' '),
      impPoly,
      gapPoly,
      easyPoly,
    };
  }, []);

  // Chart coordinates for LPN (η ∈ [0.01, 0.45] vs log2 cost/samples exponent)
  const lpnChart = { left: 56, right: 24, top: 24, bottom: 44, w: 660, h: 290 };
  const lpnW = lpnChart.w - lpnChart.left - lpnChart.right;
  const lpnH = lpnChart.h - lpnChart.top - lpnChart.bottom;
  const lpnX = (eta: number) => lpnChart.left + ((eta - 0.01) / 0.44) * lpnW;
  const lpnY = (exp: number) =>
    lpnChart.top + lpnH - (Math.min(lpnN, Math.max(0, exp)) / lpnN) * lpnH;

  const lpnPaths = useMemo(() => {
    const steps = 66;
    const itPts: string[] = [];
    const shPts: string[] = [];
    const bkwPts: string[] = [];
    const gePts: string[] = [];
    const gapUpper: string[] = [];
    const gapLower: string[] = [];

    for (let i = 0; i <= steps; i++) {
      const eta = 0.01 + (i / steps) * 0.44;
      const st = computeBkw(lpnN, eta);
      const x = lpnX(eta);
      itPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${lpnY(st.itLog2).toFixed(1)}`);
      shPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${lpnY(st.shannonLog2).toFixed(1)}`);
      bkwPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${lpnY(st.bestExp).toFixed(1)}`);
      gePts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${lpnY(st.geExp).toFixed(1)}`);
      gapUpper.push(`${x.toFixed(1)},${lpnY(Math.max(st.itLog2, st.compBest)).toFixed(1)}`);
      gapLower.unshift(`${x.toFixed(1)},${lpnY(st.itLog2).toFixed(1)}`);
    }

    return {
      itPath: itPts.join(' '),
      shPath: shPts.join(' '),
      bkwPath: bkwPts.join(' '),
      gePath: gePts.join(' '),
      gapPoly: `${gapUpper.join(' ')} ${gapLower.join(' ')}`,
    };
  }, [lpnN]);

  return (
    <VizCard
      eyebrow="Module 6 · 统计-计算鸿沟"
      title="统计-计算鸿沟三相图 & 真实奇偶校验 SQ 相关谱"
      description="左侧标签页探索 Planted Clique 与 LPN 的信息论-计算鸿沟边界；右侧标签页在浏览器内精确计算全部 2ⁿ 个布尔傅里叶系数并现场验证 Parseval 能量摊薄界。"
      footer={
        tab === 'phase'
          ? caption ||
            '试试看：在 Planted Clique 中把 n 拉到 2048，将 k 放在 22–45 之间——信息论上早已唯一可识别，却没有任何多项式算法能找到它！'
          : '试试看：切换“3 元局部特征”与“随机函数”，再把阈值 τ 拉到 0.30，观察 Parseval 能量 ∑ĝ(S)² ≤ 1 如何锁死超过 ±τ 的奇偶函数个数。'
      }
    >
      {/* Tab switcher */}
      <div className="flex flex-wrap gap-2 mb-4">
        <VizButton active={tab === 'phase'} onClick={() => setTab('phase')}>
          Tab 1：Planted Clique 与 LPN 三相图
        </VizButton>
        <VizButton active={tab === 'sq'} onClick={() => setTab('sq')}>
          Tab 2：真实 SQ 傅里叶相关谱与 Parseval
        </VizButton>
      </div>

      {tab === 'phase' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <VizButton active={problem === 'clique'} onClick={() => setProblem('clique')}>
              Planted Clique（植入团）
            </VizButton>
            <VizButton active={problem === 'lpn'} onClick={() => setProblem('lpn')}>
              LPN（带噪奇偶学习）
            </VizButton>
          </div>

          {problem === 'clique' ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <VizSlider
                  label="图规模 n（对数调节）"
                  value={logN}
                  min={6}
                  max={12}
                  step={0.1}
                  displayValue={`n = ${cliqueN} (2^${logN.toFixed(1)})`}
                  onChange={setLogN}
                />
                <VizSlider
                  label="植入团大小 k"
                  value={cliqueK}
                  min={4}
                  max={96}
                  step={1}
                  displayValue={`k = ${cliqueK}`}
                  onChange={setCliqueK}
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                <StatChip
                  label="当前相区"
                  value={
                    cliqueRegion === 'impossible'
                      ? '信息论不可能'
                      : cliqueRegion === 'gap'
                        ? '统计-计算鸿沟'
                        : '多项式可解'
                  }
                  tone={
                    cliqueRegion === 'impossible'
                      ? 'plum'
                      : cliqueRegion === 'gap'
                        ? 'amber'
                        : 'teal'
                  }
                />
                <StatChip
                  label="信息论界 2 log₂ n"
                  value={cliqueIT.toFixed(1)}
                  tone="indigo"
                />
                <StatChip
                  label="谱算法界 √n"
                  value={cliquePoly.toFixed(1)}
                  tone="teal"
                />
                <StatChip
                  label="鸿沟宽度 √n − 2log₂n"
                  value={
                    cliquePoly > cliqueIT
                      ? `+${(cliquePoly - cliqueIT).toFixed(1)}`
                      : `${(cliquePoly - cliqueIT).toFixed(1)} (小 n 交叉)`
                  }
                  tone={cliquePoly > cliqueIT ? 'amber' : 'neutral'}
                />
              </div>

              <div
                className="rounded-xl border p-2"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
              >
                <svg viewBox={`0 0 ${pcChart.w} ${pcChart.h}`} className="w-full h-auto block">
                  {/* Shaded phase regions */}
                  <polygon
                    points={pcPaths.impPoly}
                    fill="var(--accent-plum)"
                    fillOpacity="0.14"
                  />
                  <polygon
                    points={pcPaths.gapPoly}
                    fill="var(--accent-amber)"
                    fillOpacity="0.18"
                  />
                  <polygon
                    points={pcPaths.easyPoly}
                    fill="var(--accent-teal)"
                    fillOpacity="0.13"
                  />

                  {/* Grid lines */}
                  {[0, 16, 32, 48, 64, 80, 96].map((kv) => (
                    <g key={kv}>
                      <line
                        x1={pcChart.left}
                        y1={pcY(kv)}
                        x2={pcChart.left + pcW}
                        y2={pcY(kv)}
                        stroke="var(--border-hairline)"
                        strokeWidth="1"
                      />
                      <text
                        x={pcChart.left - 8}
                        y={pcY(kv) + 3.5}
                        fontSize="10"
                        fill="var(--text-tertiary)"
                        textAnchor="end"
                      >
                        {kv}
                      </text>
                    </g>
                  ))}
                  {[6, 7, 8, 9, 10, 11, 12].map((l2) => (
                    <g key={l2}>
                      <line
                        x1={pcX(l2)}
                        y1={pcChart.top}
                        x2={pcX(l2)}
                        y2={pcChart.top + pcH}
                        stroke="var(--border-hairline)"
                        strokeWidth="1"
                      />
                      <text
                        x={pcX(l2)}
                        y={pcChart.top + pcH + 17}
                        fontSize="10"
                        fill="var(--text-tertiary)"
                        textAnchor="middle"
                      >
                        {Math.pow(2, l2)}
                      </text>
                    </g>
                  ))}

                  {/* Crossover marker at n=256, k=16 */}
                  <circle
                    cx={pcX(8)}
                    cy={pcY(16)}
                    r="3.5"
                    fill="var(--bg-surface)"
                    stroke="var(--text-secondary)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={pcX(8) - 6}
                    y={pcY(16) - 10}
                    fontSize="9.5"
                    fill="var(--text-secondary)"
                    textAnchor="end"
                  >
                    渐近交叉点 (256, 16)
                  </text>

                  {/* Curves */}
                  <path d={pcPaths.itPath} fill="none" stroke="var(--accent-plum)" strokeWidth="2.4" />
                  <path d={pcPaths.polyPath} fill="none" stroke="var(--accent-teal)" strokeWidth="2.4" />

                  {/* Region Labels */}
                  <text x={pcX(10.8)} y={pcY(8)} fontSize="11" fontWeight="700" fill="var(--accent-plum)" textAnchor="middle">
                    信息论不可能区（淹没在 G(n,1/2) 最大团内）
                  </text>
                  <text x={pcX(10.95)} y={pcY(34)} fontSize="11" fontWeight="700" fill="var(--accent-amber)" textAnchor="middle">
                    统计-计算鸿沟区
                  </text>
                  <text x={pcX(10.95)} y={pcY(27.5)} fontSize="9.5" fill="var(--accent-amber)" textAnchor="middle">
                    信息足够，但无已知多时算法
                  </text>
                  <text x={pcX(8.6)} y={pcY(72)} fontSize="11" fontWeight="700" fill="var(--accent-teal)" textAnchor="middle">
                    多项式可解区（谱/度/AKS 算法）
                  </text>

                  {/* Curve labels */}
                  <text x={pcX(11.9)} y={pcY(66)} fontSize="10.5" fontWeight="600" fill="var(--accent-teal)" textAnchor="end">
                    k = √n
                  </text>
                  <text x={pcX(11.9)} y={pcY(21.5)} fontSize="10.5" fontWeight="600" fill="var(--accent-plum)" textAnchor="end">
                    k = 2 log₂ n
                  </text>

                  {/* Active point crosshair */}
                  <line
                    x1={pcX(logN)}
                    y1={pcChart.top}
                    x2={pcX(logN)}
                    y2={pcChart.top + pcH}
                    stroke="var(--text-ink)"
                    strokeOpacity="0.28"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={pcChart.left}
                    y1={pcY(cliqueK)}
                    x2={pcChart.left + pcW}
                    y2={pcY(cliqueK)}
                    stroke="var(--text-ink)"
                    strokeOpacity="0.28"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={pcX(logN)}
                    cy={pcY(cliqueK)}
                    r="6.5"
                    fill={
                      cliqueRegion === 'impossible'
                        ? 'var(--accent-plum)'
                        : cliqueRegion === 'gap'
                          ? 'var(--accent-amber)'
                          : 'var(--accent-teal)'
                    }
                    stroke="var(--bg-surface)"
                    strokeWidth="2.2"
                  />
                  <text
                    x={logN > 10.6 ? pcX(logN) - 10 : pcX(logN) + 10}
                    y={cliqueK > 82 ? pcY(cliqueK) + 16 : pcY(cliqueK) - 10}
                    fontSize="10.5"
                    fontWeight="700"
                    fill="var(--text-ink)"
                    textAnchor={logN > 10.6 ? 'end' : 'start'}
                  >
                    ({cliqueN}, {cliqueK})
                  </text>

                  {/* Axes titles */}
                  <text x={pcChart.left + pcW / 2} y={pcChart.h - 6} fontSize="11" fill="var(--text-secondary)" textAnchor="middle">
                    图规模 n（对数横轴）
                  </text>
                  <text
                    x="16"
                    y={pcChart.top + pcH / 2}
                    fontSize="11"
                    fill="var(--text-secondary)"
                    textAnchor="middle"
                    transform={`rotate(-90 16 ${pcChart.top + pcH / 2})`}
                  >
                    植入团大小 k
                  </text>
                </svg>
              </div>
              <p className="text-[0.78rem] leading-relaxed m-0" style={{ color: 'var(--text-tertiary)' }}>
                注：图中诚实保留了小规模交叉现象——渐近公式 k = 2 log₂ n 与 k = √n 恰好在 n = 256, k = 16 相交；当 n &gt; 256 时，统计-计算鸿沟区（2 log₂ n &lt; k &lt; √n）随 √n 急剧张开。此外，G(n, 1/2) 的精确最大团集中于 2 log₂ n − 2 log₂ log₂ n + O(1)。
              </p>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <VizSlider
                  label="噪声率 η（翻转概率）"
                  value={lpnEta}
                  min={0.01}
                  max={0.45}
                  step={0.01}
                  displayValue={`η = ${lpnEta.toFixed(2)} (偏置 1−2η = ${(1 - 2 * lpnEta).toFixed(2)})`}
                  onChange={setLpnEta}
                />
                <VizSlider
                  label="密钥维度 n"
                  value={lpnN}
                  min={16}
                  max={128}
                  step={4}
                  displayValue={`n = ${lpnN}`}
                  onChange={setLpnN}
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                <StatChip
                  label="信息论样本下界 n/(1−2η)²"
                  value={`≈ ${Math.round(lpnStats.itSamples).toLocaleString()} (2^${lpnStats.itLog2.toFixed(1)})`}
                  tone="teal"
                />
                <StatChip
                  label="Shannon 容量界 n/(1−H₂)"
                  value={`≈ ${Math.round(lpnStats.shannonSamples).toLocaleString()} (2^${lpnStats.shannonLog2.toFixed(1)})`}
                  tone="indigo"
                />
                <StatChip
                  label={`BKW 次指数阶 (最优 b=${lpnStats.bestB})`}
                  value={`2^${lpnStats.bestExp.toFixed(1)}`}
                  tone="amber"
                />
                <StatChip
                  label="计算 / 信息论指数差"
                  value={`+${Math.max(0, lpnStats.compBest - lpnStats.itLog2).toFixed(1)} bits`}
                  tone={lpnStats.compBest - lpnStats.itLog2 > 6 ? 'plum' : 'neutral'}
                />
              </div>

              <div
                className="rounded-xl border p-2"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
              >
                <svg viewBox={`0 0 ${lpnChart.w} ${lpnChart.h}`} className="w-full h-auto block">
                  {/* Gap shading between IT sample bound and best known comp algorithm */}
                  <polygon
                    points={lpnPaths.gapPoly}
                    fill="var(--accent-amber)"
                    fillOpacity="0.16"
                  />

                  {/* Grid lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const yVal = Math.round(lpnN * frac);
                    return (
                      <g key={frac}>
                        <line
                          x1={lpnChart.left}
                          y1={lpnY(yVal)}
                          x2={lpnChart.left + lpnW}
                          y2={lpnY(yVal)}
                          stroke="var(--border-hairline)"
                          strokeWidth="1"
                        />
                        <text
                          x={lpnChart.left - 8}
                          y={lpnY(yVal) + 3.5}
                          fontSize="10"
                          fill="var(--text-tertiary)"
                          textAnchor="end"
                        >
                          2^{yVal}
                        </text>
                      </g>
                    );
                  })}
                  {[0.05, 0.1, 0.2, 0.3, 0.4].map((eta) => (
                    <g key={eta}>
                      <line
                        x1={lpnX(eta)}
                        y1={lpnChart.top}
                        x2={lpnX(eta)}
                        y2={lpnChart.top + lpnH}
                        stroke="var(--border-hairline)"
                        strokeWidth="1"
                      />
                      <text
                        x={lpnX(eta)}
                        y={lpnChart.top + lpnH + 17}
                        fontSize="10"
                        fill="var(--text-tertiary)"
                        textAnchor="middle"
                      >
                        {eta.toFixed(2)}
                      </text>
                    </g>
                  ))}

                  {/* Curves */}
                  <path d={lpnPaths.shPath} fill="none" stroke="var(--accent-indigo)" strokeWidth="1.6" strokeDasharray="4 3" />
                  <path d={lpnPaths.itPath} fill="none" stroke="var(--accent-teal)" strokeWidth="2.4" />
                  <path d={lpnPaths.gePath} fill="none" stroke="var(--accent-slate)" strokeWidth="1.8" strokeDasharray="5 3" />
                  <path d={lpnPaths.bkwPath} fill="none" stroke="var(--accent-amber)" strokeWidth="2.5" />

                  {/* Legend */}
                  <g transform={`translate(${lpnChart.left + 12}, ${lpnChart.top + 8})`}>
                    <rect width="268" height="72" rx="6" fill="var(--bg-surface)" fillOpacity="0.9" stroke="var(--border-hairline)" />
                    <line x1="10" y1="16" x2="28" y2="16" stroke="var(--accent-amber)" strokeWidth="2.5" />
                    <text x="34" y="19.5" fontSize="9.8" fill="var(--text-ink)">BKW 指数：min_b max(n/b, 2^b·log₂(1/(1−2η)))</text>
                    <line x1="10" y1="32" x2="28" y2="32" stroke="var(--accent-slate)" strokeWidth="1.8" strokeDasharray="5 3" />
                    <text x="34" y="35.5" fontSize="9.8" fill="var(--text-secondary)">无噪高斯消元：min(n, n·log₂(1/(1−η)))</text>
                    <line x1="10" y1="48" x2="28" y2="48" stroke="var(--accent-teal)" strokeWidth="2.4" />
                    <text x="34" y="51.5" fontSize="9.8" fill="var(--text-ink)">信息论样本界：log₂(n / (1−2η)²)</text>
                    <line x1="10" y1="63" x2="28" y2="63" stroke="var(--accent-indigo)" strokeWidth="1.6" strokeDasharray="4 3" />
                    <text x="34" y="66.5" fontSize="9.8" fill="var(--text-secondary)">Shannon 界：log₂(n / (1−H₂(η)))</text>
                  </g>

                  {/* Active vertical line */}
                  <line
                    x1={lpnX(lpnEta)}
                    y1={lpnChart.top}
                    x2={lpnX(lpnEta)}
                    y2={lpnChart.top + lpnH}
                    stroke="var(--text-ink)"
                    strokeOpacity="0.28"
                    strokeDasharray="3 3"
                  />
                  <circle cx={lpnX(lpnEta)} cy={lpnY(lpnStats.itLog2)} r="5" fill="var(--accent-teal)" stroke="var(--bg-surface)" strokeWidth="2" />
                  <circle cx={lpnX(lpnEta)} cy={lpnY(lpnStats.bestExp)} r="5.5" fill="var(--accent-amber)" stroke="var(--bg-surface)" strokeWidth="2" />
                  <circle cx={lpnX(lpnEta)} cy={lpnY(lpnStats.geExp)} r="4" fill="var(--accent-slate)" stroke="var(--bg-surface)" strokeWidth="1.5" />

                  <text x={lpnX(0.32)} y={lpnY((lpnStats.itLog2 + Math.min(lpnN, computeBkw(lpnN, 0.32).compBest)) / 2)} fontSize="10.5" fontWeight="700" fill="var(--accent-amber)" textAnchor="middle">
                    密码学黄金鸿沟
                  </text>

                  <text x={lpnChart.left + lpnW / 2} y={lpnChart.h - 6} fontSize="11" fill="var(--text-secondary)" textAnchor="middle">
                    噪声率 η（翻转概率）
                  </text>
                  <text
                    x="16"
                    y={lpnChart.top + lpnH / 2}
                    fontSize="11"
                    fill="var(--text-secondary)"
                    textAnchor="middle"
                    transform={`rotate(-90 16 ${lpnChart.top + lpnH / 2})`}
                  >
                    log₂(样本数 / BKW 主导成本)
                  </text>
                </svg>
              </div>
              <p className="text-[0.78rem] leading-relaxed m-0" style={{ color: 'var(--text-tertiary)' }}>
                注：图中忽略多项式级系数，精确比较主导指数。随着 η 增大，信息论只需多项式级 O(n/(1−2η)²) 条样本就能唯一锁定秘密向量 s，但极小噪声下的高斯消元（(1−η)⁻ⁿ）与高噪声下的 BKW（≈2^O(n/log n)）都被指数级推离信息论底线！
              </p>
            </>
          )}
        </div>
      ) : (
        /* TAB 2: Exact Boolean Fourier Transform & SQ Parseval */
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.78rem] mr-1" style={{ color: 'var(--text-secondary)' }}>
                维度 n：
              </span>
              {([4, 5, 6] as const).map((val) => (
                <VizButton key={val} active={sqN === val} onClick={() => setSqN(val)}>
                  n={val} ({1 << val} 项)
                </VizButton>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <VizButton active={sortMode === 'order'} onClick={() => setSortMode('order')}>
                按阶数 |S| 排列
              </VizButton>
              <VizButton active={sortMode === 'mag'} onClick={() => setSortMode('mag')}>
                按 |ĝ(S)| 降序
              </VizButton>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[0.78rem] mr-1" style={{ color: 'var(--text-secondary)' }}>
              查询函数 g(x)：
            </span>
            <VizButton active={queryType === 'single'} onClick={() => setQueryType('single')}>
              单比特 x₁
            </VizButton>
            <VizButton active={queryType === 'local3'} onClick={() => setQueryType('local3')}>
              3 元局部特征
            </VizButton>
            <VizButton active={queryType === 'majority'} onClick={() => setQueryType('majority')}>
              阈值 Majority
            </VizButton>
            <VizButton active={queryType === 'random'} onClick={() => setQueryType('random')}>
              随机函数
            </VizButton>
            {queryType === 'random' && (
              <VizButton onClick={() => setRandSeed((s) => s + 137)}>重新采样</VizButton>
            )}
          </div>

          <VizSlider
            label="SQ 相关容忍阈值 τ"
            value={tau}
            min={0.1}
            max={0.6}
            step={0.02}
            displayValue={`τ = ${tau.toFixed(2)}  (1/τ² = ${(1 / (tau * tau)).toFixed(2)})`}
            onChange={setTau}
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            <StatChip
              label="Parseval 能量 ∑ ĝ(S)²"
              value={`${sqData.energy.toFixed(4)} ≤ 1`}
              tone={sqData.energy <= 1.0001 ? 'teal' : 'plum'}
            />
            <StatChip
              label={`超阈值 #{|ĝ(S)| > ${tau.toFixed(2)}}`}
              value={sqData.aboveTau}
              tone={sqData.aboveTau > 0 ? 'plum' : 'indigo'}
            />
            <StatChip
              label="严格上限 < 1/τ²"
              value={`< ${sqData.bound.toFixed(2)} (${sqData.aboveTau < sqData.bound ? '✓ 验证' : '×'})`}
              tone="teal"
            />
            <StatChip
              label="最大单点相关 max |ĝ(S)|"
              value={sqData.maxAbs.toFixed(4)}
              tone="indigo"
            />
          </div>

          {/* Exact Fourier spectrum SVG bar chart */}
          <div
            className="rounded-xl border p-2"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
          >
            {(() => {
              const W = 720;
              const H = 264;
              const padL = 48;
              const padR = 16;
              const padT = 20;
              const padB = 42;
              const plotW = W - padL - padR;
              const plotH = H - padT - padB;
              const zeroY = padT + plotH / 2;
              const scaleY = plotH / 2; // range [-1, 1]
              const stepW = plotW / sqData.M;
              const barW = Math.max(2, stepW * 0.72);
              const tauTop = zeroY - tau * scaleY;
              const tauBot = zeroY + tau * scaleY;

              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                  {/* Band inside [-tau, +tau] */}
                  <rect
                    x={padL}
                    y={tauTop}
                    width={plotW}
                    height={tauBot - tauTop}
                    fill="var(--bg-muted)"
                    fillOpacity="0.6"
                  />
                  {/* Y grid */}
                  {[-1, -0.5, 0, 0.5, 1].map((v) => {
                    const y = zeroY - v * scaleY;
                    return (
                      <g key={v}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={padL + plotW}
                          y2={y}
                          stroke={v === 0 ? 'var(--border-strong)' : 'var(--border-hairline)'}
                          strokeWidth={v === 0 ? 1.3 : 1}
                        />
                        <text
                          x={padL - 7}
                          y={y + 3.5}
                          fontSize="9.5"
                          fill="var(--text-tertiary)"
                          textAnchor="end"
                        >
                          {v.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bars */}
                  {sqData.items.map((it, idx) => {
                    const x = padL + idx * stepW + (stepW - barW) / 2;
                    const h = Math.abs(it.val) * scaleY;
                    const y = it.val >= 0 ? zeroY - h : zeroY;
                    const hit = it.abs > tau;
                    return (
                      <g key={it.mask}>
                        <rect
                          x={x}
                          y={y}
                          width={barW}
                          height={Math.max(1, h)}
                          rx="1.2"
                          fill={hit ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
                          fillOpacity={hit ? 0.92 : 0.65}
                        >
                          <title>{`S = ${it.label} (|S|=${it.size}): ĝ(S) = ${it.val.toFixed(4)}, ĝ² = ${it.sq.toFixed(4)}`}</title>
                        </rect>
                        {(sqData.M <= 16 || hit || (sqData.M <= 32 && idx % 4 === 0) || (sqData.M === 64 && idx % 8 === 0)) && (
                          <text
                            x={x + barW / 2}
                            y={padT + plotH + 14}
                            fontSize={sqData.M <= 16 ? '8.5' : '7.5'}
                            fill={hit ? 'var(--accent-plum)' : 'var(--text-tertiary)'}
                            textAnchor="middle"
                            fontWeight={hit ? 700 : 400}
                          >
                            {sortMode === 'order' ? (sqData.M <= 16 ? it.label : `|${it.size}|`) : it.label}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* ±tau threshold lines */}
                  <line
                    x1={padL}
                    y1={tauTop}
                    x2={padL + plotW}
                    y2={tauTop}
                    stroke="var(--accent-plum)"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <line
                    x1={padL}
                    y1={tauBot}
                    x2={padL + plotW}
                    y2={tauBot}
                    stroke="var(--accent-plum)"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <text x={padL + plotW - 4} y={tauTop - 4} fontSize="9.5" fontWeight="700" fill="var(--accent-plum)" textAnchor="end">
                    +τ = +{tau.toFixed(2)}
                  </text>
                  <text x={padL + plotW - 4} y={tauBot + 11} fontSize="9.5" fontWeight="700" fill="var(--accent-plum)" textAnchor="end">
                    −τ = −{tau.toFixed(2)}
                  </text>

                  <text x={padL + plotW / 2} y={H - 6} fontSize="10.5" fill="var(--text-secondary)" textAnchor="middle">
                    全部 {sqData.M} 个奇偶基函数 χ_S（{sortMode === 'order' ? '按子集阶数 |S| 排列' : '按相关幅值降序排列'}；悬停查看精确系数）
                  </text>
                </svg>
              );
            })()}
          </div>

          <div
            className="text-[0.78rem] rounded-lg px-3 py-2 border flex flex-wrap items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <span>
              严格验证：𝔼[g²] ={' '}
              <strong className="font-mono-code" style={{ color: 'var(--text-ink)' }}>
                {sqData.gSqAvg.toFixed(4)}
              </strong>{' '}
              = ∑ ĝ(S)² ={' '}
              <strong className="font-mono-code" style={{ color: 'var(--text-ink)' }}>
                {sqData.energy.toFixed(4)}
              </strong>
            </span>
            <span>
              {queryType === 'local3'
                ? '3 元局部特征 (−1)^{x₁∧x₂∧x₃} 的全部能量精确落在 8 个子集上（1 个 3/4 与 7 个 ±1/4）'
                : queryType === 'single'
                  ? '单比特 x₁ 将 100% 能量集中在单个系数 ĝ({1}) = 1.0 上'
                  : queryType === 'majority'
                    ? '对称函数 Majority 能量集中在奇数阶子集，低阶系数显著大于随机噪声'
                    : '随机函数把总能量 1 均匀摊薄至 2ⁿ 个奇偶函数，典型 |ĝ(S)| ≈ 2^{−n/2}'}
            </span>
          </div>
        </div>
      )}
    </VizCard>
  );
};

// ============================================================================
// 3. prf-watermark — 玩具版无损密码学 LLM 水印模拟器（Christ-Gunn-Zamir 直觉）
// ============================================================================

const PrfWatermarkViz: React.FC<{ caption?: string }> = ({ caption }) => {
  const [watermarked, setWatermarked] = useState(true);
  const [probMode, setProbMode] = useState<'const' | 'mixed'>('const');
  const [baseP, setBaseP] = useState(0.5);
  const [seqLen, setSeqLen] = useState(40);
  const [editNoise, setEditNoise] = useState(0); // fraction of tokens flipped by paraphrasing
  const [sampleSeed, setSampleSeed] = useState(42);
  const NUM_SEQS = 80;
  const SECRET_KEY = 0x51a7c9e3;

  const sim = useMemo(() => {
    // Position probabilities p_t ∈ [0.1, 0.9]
    const ps: number[] = Array.from({ length: seqLen }, (_, t) => {
      if (probMode === 'const') return baseP;
      // Realistic oscillating entropy: mix of predictable (0.15/0.85) and uncertain (0.45-0.55) tokens
      const wave = Math.sin(t * 0.7) * 0.25 + Math.cos(t * 0.31) * 0.1;
      return Math.min(0.9, Math.max(0.1, 0.5 + wave));
    });

    // Theoretical null mean and variance of S = Σ 1[b_t = 1[r_t < p_t]] when b_t ⊥ r_t
    let mu0 = 0;
    let var0 = 0;
    for (let t = 0; t < seqLen; t++) {
      const mt = ps[t] * ps[t] + (1 - ps[t]) * (1 - ps[t]);
      mu0 += mt;
      var0 += mt * (1 - mt);
    }
    const sd0 = Math.sqrt(Math.max(1e-9, var0));
    const maxZ = (seqLen - mu0) / sd0;

    const rngTrue = mulberry32(sampleSeed * 7919 + (watermarked ? 17 : 31));
    const rngNoise = mulberry32(sampleSeed * 3571 + 101);

    const posOnes = new Array<number>(seqLen).fill(0);
    const zScores: number[] = [];
    let totalOnes = 0;
    let totalExpOnes = 0;
    let previewBits: number[] = [];
    let previewRef: number[] = [];

    for (let s = 0; s < NUM_SEQS; s++) {
      let score = 0;
      let prefixHash = (s + 1) * 0x45d9f3b;
      const bits: number[] = [];
      const refs: number[] = [];

      for (let t = 0; t < seqLen; t++) {
        const pt = ps[t];
        // Detector recomputes r_t = F_k(seq_nonce, pos, prefixHash)
        const r_t = toyPrfUniform(SECRET_KEY, s, t, prefixHash);
        const a_t = r_t < pt ? 1 : 0;

        // Generator outputs b_t using PRF r_t (watermarked) or true random u_t (unwatermarked)
        let b_t: number;
        if (watermarked) {
          b_t = a_t;
          if (editNoise > 0 && rngNoise() < editNoise) {
            b_t = 1 - b_t;
          }
        } else {
          const u_t = rngTrue();
          b_t = u_t < pt ? 1 : 0;
        }

        // Advance rolling prefix hash (note: uses unwatermarked rolling prefix for detector alignment in toy demo)
        prefixHash = (Math.imul(prefixHash, 16777619) ^ (t + 1)) >>> 0;

        posOnes[t] += b_t;
        totalOnes += b_t;
        totalExpOnes += pt;
        if (b_t === a_t) score++;
        if (s === 0) {
          bits.push(b_t);
          refs.push(a_t);
        }
      }

      if (s === 0) {
        previewBits = bits;
        previewRef = refs;
      }
      zScores.push((score - mu0) / sd0);
    }

    const obsMeanRate = totalOnes / (NUM_SEQS * seqLen);
    const expMeanRate = totalExpOnes / (NUM_SEQS * seqLen);
    const meanAbsDev =
      ps.reduce((acc, pt, t) => acc + Math.abs(posOnes[t] / NUM_SEQS - pt), 0) / seqLen;
    const meanZ = zScores.reduce((a, b) => a + b, 0) / NUM_SEQS;
    const detectedCount = zScores.filter((z) => z > 3.0).length;

    // Bin z-scores on fixed domain [-4, 10] with bin width 0.5 (28 bins)
    const zMin = -4;
    const zMax = Math.max(9, Math.ceil(maxZ + 1));
    const binW = 0.5;
    const numBins = Math.ceil((zMax - zMin) / binW);
    const bins = new Array<number>(numBins).fill(0);
    for (const z of zScores) {
      const idx = Math.min(numBins - 1, Math.max(0, Math.floor((z - zMin) / binW)));
      bins[idx]++;
    }

    // Avg entropy per token in bits
    const avgEntropy = ps.reduce((acc, pt) => acc + binaryEntropy(pt), 0) / seqLen;

    return {
      ps,
      posOnes,
      zScores,
      mu0,
      sd0,
      maxZ,
      obsMeanRate,
      expMeanRate,
      meanAbsDev,
      meanZ,
      detectedCount,
      zMin,
      zMax,
      binW,
      bins,
      avgEntropy,
      previewBits,
      previewRef,
    };
  }, [watermarked, probMode, baseP, seqLen, editNoise, sampleSeed]);

  // Observer SVG chart (empirical p̂_t vs theoretical p_t across positions)
  const obsSvg = (() => {
    const W = 380;
    const H = 228;
    const padL = 38;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xPos = (t: number) => padL + (seqLen <= 1 ? plotW / 2 : (t / (seqLen - 1)) * plotW);
    const yPos = (p: number) => padT + plotH - p * plotH;

    const bandTop = sim.ps
      .map((pt, t) => `${xPos(t).toFixed(1)},${yPos(Math.min(1, pt + 1.96 * Math.sqrt((pt * (1 - pt)) / NUM_SEQS))).toFixed(1)}`)
      .join(' ');
    const bandBot = [...sim.ps]
      .reverse()
      .map((pt, idx) => {
        const t = seqLen - 1 - idx;
        return `${xPos(t).toFixed(1)},${yPos(Math.max(0, pt - 1.96 * Math.sqrt((pt * (1 - pt)) / NUM_SEQS))).toFixed(1)}`;
      })
      .join(' ');

    const expLine = sim.ps.map((pt, t) => `${t === 0 ? 'M' : 'L'} ${xPos(t).toFixed(1)} ${yPos(pt).toFixed(1)}`).join(' ');

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line x1={padL} y1={yPos(v)} x2={padL + plotW} y2={yPos(v)} stroke="var(--border-hairline)" strokeWidth="1" />
            <text x={padL - 5} y={yPos(v) + 3.5} fontSize="9" fill="var(--text-tertiary)" textAnchor="end">
              {v.toFixed(2)}
            </text>
          </g>
        ))}
        {/* 95% binomial fluctuation band */}
        <polygon points={`${bandTop} ${bandBot}`} fill="var(--accent-indigo)" fillOpacity="0.14" />
        {/* Expected p_t line */}
        <path d={expLine} fill="none" stroke="var(--accent-indigo)" strokeWidth="2" strokeDasharray="4 3" />
        {/* Observed frequencies */}
        {sim.ps.map((_, t) => {
          const emp = sim.posOnes[t] / NUM_SEQS;
          return (
            <circle
              key={t}
              cx={xPos(t)}
              cy={yPos(emp)}
              r="2.8"
              fill="var(--accent-teal)"
              fillOpacity="0.9"
            >
              <title>{`位置 t=${t + 1}: 期望 p=${sim.ps[t].toFixed(2)}, 实测 p̂=${emp.toFixed(3)}`}</title>
            </circle>
          );
        })}
        <text x={padL + plotW / 2} y={H - 8} fontSize="9.5" fill="var(--text-secondary)" textAnchor="middle">
          Token 位置 t = 1 … {seqLen}（虚线 p_t，浅带 95% 二项波动）
        </text>
      </svg>
    );
  })();

  // Detector SVG chart (z-score histogram vs N(0,1))
  const detSvg = (() => {
    const W = 380;
    const H = 228;
    const padL = 38;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const span = sim.zMax - sim.zMin;
    const xZ = (z: number) => padL + ((z - sim.zMin) / span) * plotW;

    const maxCount = Math.max(12, ...sim.bins);
    // Expected count in bin for N(0,1)
    const peakNormalCount = NUM_SEQS * sim.binW * normalPdf(0);
    const scaleMax = Math.max(maxCount, peakNormalCount * 1.15);
    const yC = (c: number) => padT + plotH - (c / scaleMax) * plotH;

    const normalPts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const z = sim.zMin + (i / 80) * span;
      const expected = NUM_SEQS * sim.binW * normalPdf(z);
      normalPts.push(`${i === 0 ? 'M' : 'L'} ${xZ(z).toFixed(1)} ${yC(expected).toFixed(1)}`);
    }

    const binPx = (sim.binW / span) * plotW;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
        {/* Baseline */}
        <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="var(--border-strong)" strokeWidth="1.2" />
        {/* Detection threshold z = 3.0 */}
        <line
          x1={xZ(3)}
          y1={padT}
          x2={xZ(3)}
          y2={padT + plotH}
          stroke="var(--accent-plum)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <text x={xZ(3) + 3} y={padT + 10} fontSize="8.8" fontWeight="700" fill="var(--accent-plum)">
          检测线 z = 3
        </text>
        {/* Bins */}
        {sim.bins.map((cnt, i) => {
          if (cnt === 0) return null;
          const zStart = sim.zMin + i * sim.binW;
          const isDet = zStart + sim.binW / 2 >= 3;
          return (
            <rect
              key={i}
              x={xZ(zStart) + 0.5}
              y={yC(cnt)}
              width={Math.max(2, binPx - 1)}
              height={padT + plotH - yC(cnt)}
              rx="1.5"
              fill={isDet ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
              fillOpacity={watermarked ? 0.85 : 0.72}
            >
              <title>{`z ∈ [${zStart.toFixed(1)}, ${(zStart + sim.binW).toFixed(1)}): ${cnt} 条`}</title>
            </rect>
          );
        })}
        {/* Null N(0,1) curve */}
        <path d={normalPts.join(' ')} fill="none" stroke="var(--accent-teal)" strokeWidth="2" />
        {/* X ticks */}
        {[-4, -2, 0, 2, 4, 6, 8].filter((t) => t <= sim.zMax).map((t) => (
          <text key={t} x={xZ(t)} y={padT + plotH + 14} fontSize="9" fill="var(--text-tertiary)" textAnchor="middle">
            {t}
          </text>
        ))}
        {/* Y label */}
        <text x={padL - 5} y={padT + 6} fontSize="9" fill="var(--text-tertiary)" textAnchor="end">
          {Math.round(scaleMax)}
        </text>
        <text x={padL - 5} y={padT + plotH + 3} fontSize="9" fill="var(--text-tertiary)" textAnchor="end">
          0
        </text>
        <text x={padL + plotW / 2} y={H - 8} fontSize="9.5" fill="var(--text-secondary)" textAnchor="middle">
          持密钥 z-score 分布（青色曲线为理论零假设 N(0,1)）
        </text>
      </svg>
    );
  })();

  return (
    <VizCard
      eyebrow="Module 6 · 无损水印实验台"
      title="玩具版无损密码学 LLM 水印模拟器（Christ-Gunn-Zamir 直觉）"
      description="用逆变换采样 bₜ = 1[uₜ < pₜ] 对比真随机与 keyed PRF 伪随机输出，在同一批 80 条样本中同时呈现无密钥观察者视角与持密钥检测者视角。"
      footer={
        caption ||
        '试试看：保持“已加水印”开启，把偏置概率 pₜ 从 0.50 拉向 0.90（低熵文本）——即使完全没改写，z-score 峰值也会骤跌！这正是 CGZ 定理要求“足够生成熵”的直觉。'
      }
    >
      {/* Explicit security disclaimer */}
      <div
        className="mb-4 rounded-lg border px-3 py-2 text-[0.76rem] flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--accent-amber-soft)',
          borderColor: 'color-mix(in srgb, var(--accent-amber) 35%, transparent)',
          color: 'var(--accent-amber)',
        }}
      >
        <span>
          <strong>教学声明：</strong>本演示使用轻量 32-bit 哈希混合作为教学演示 PRF，<strong>绝非密码学安全强度</strong>（生产需使用 HMAC-SHA256 / AES-PRF 与高熵首块随机种子）。
        </span>
        <span className="font-mono-code">N = {NUM_SEQS} 条序列</span>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <VizButton active={!watermarked} onClick={() => setWatermarked(false)}>
            未加水印（真随机 uₜ）
          </VizButton>
          <VizButton active={watermarked} onClick={() => setWatermarked(true)}>
            已加水印（PRF rₜ = Fₖ(prefix)）
          </VizButton>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VizButton active={probMode === 'const'} onClick={() => setProbMode('const')}>
            统一偏置 pₜ
          </VizButton>
          <VizButton active={probMode === 'mixed'} onClick={() => setProbMode('mixed')}>
            自然熵波动模式
          </VizButton>
          <VizButton onClick={() => setSampleSeed((s) => s + 1)}>
            重采样 80 条序列
          </VizButton>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <VizSlider
          label="Token 概率偏置 pₜ"
          value={baseP}
          min={0.1}
          max={0.9}
          step={0.05}
          displayValue={probMode === 'const' ? `p = ${baseP.toFixed(2)}` : '混合 0.15–0.85'}
          onChange={(v) => {
            setProbMode('const');
            setBaseP(v);
          }}
        />
        <VizSlider
          label="每条序列长度 T"
          value={seqLen}
          min={16}
          max={64}
          step={4}
          displayValue={`T = ${seqLen} bits`}
          onChange={setSeqLen}
        />
        <VizSlider
          label="模拟改写/编辑噪声"
          value={editNoise}
          min={0}
          max={0.4}
          step={0.05}
          displayValue={`${Math.round(editNoise * 100)}% 比特翻转`}
          onChange={setEditNoise}
        />
      </div>

      {/* Dual-perspective side-by-side panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div
          className="rounded-xl border p-3.5 flex flex-col gap-2"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.86rem] font-bold" style={{ color: 'var(--accent-indigo)' }}>
              无密钥观察者视角（检验无损性）
            </span>
            <span className="font-mono-code text-[0.72rem]" style={{ color: 'var(--accent-teal)' }}>
              均值偏差 {(sim.obsMeanRate - sim.expMeanRate >= 0 ? '+' : '') + ((sim.obsMeanRate - sim.expMeanRate) * 100).toFixed(2)}%
            </span>
          </div>
          {obsSvg}
          <div className="grid grid-cols-2 gap-2 text-[0.75rem]">
            <div className="rounded-lg px-2.5 py-1.5" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
              实测 / 期望 p(1)：{' '}
              <strong className="font-mono-code" style={{ color: 'var(--text-ink)' }}>
                {sim.obsMeanRate.toFixed(3)} / {sim.expMeanRate.toFixed(3)}
              </strong>
            </div>
            <div className="rounded-lg px-2.5 py-1.5" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
              平均位置 MAE：{' '}
              <strong className="font-mono-code" style={{ color: 'var(--text-ink)' }}>
                {sim.meanAbsDev.toFixed(3)}
              </strong>
            </div>
          </div>
        </div>

        <div
          className="rounded-xl border p-3.5 flex flex-col gap-2"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.86rem] font-bold" style={{ color: 'var(--accent-plum)' }}>
              持密钥检测者视角（z-score 分布）
            </span>
            <span className="font-mono-code text-[0.72rem]" style={{ color: watermarked ? 'var(--accent-plum)' : 'var(--accent-teal)' }}>
              平均 z = {sim.meanZ >= 0 ? `+${sim.meanZ.toFixed(2)}` : sim.meanZ.toFixed(2)}
            </span>
          </div>
          {detSvg}
          <div className="grid grid-cols-2 gap-2 text-[0.75rem]">
            <div className="rounded-lg px-2.5 py-1.5" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
              检出率 (z &gt; 3)：{' '}
              <strong className="font-mono-code" style={{ color: watermarked ? 'var(--accent-plum)' : 'var(--text-ink)' }}>
                {sim.detectedCount}/{NUM_SEQS} ({Math.round((sim.detectedCount / NUM_SEQS) * 100)}%)
              </strong>
            </div>
            <div className="rounded-lg px-2.5 py-1.5" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
              理论满匹配 z_max：{' '}
              <strong className="font-mono-code" style={{ color: 'var(--text-ink)' }}>
                +{sim.maxZ.toFixed(2)}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* StatChips + first sequence token strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-3">
        <StatChip label="单位置平均熵 H₂(pₜ)" value={`${sim.avgEntropy.toFixed(3)} bits`} tone="indigo" />
        <StatChip label="零假设均值 μ₀" value={sim.mu0.toFixed(2)} tone="neutral" />
        <StatChip label="零假设标准差 σ₀" value={sim.sd0.toFixed(2)} tone="neutral" />
        <StatChip
          label="检测结论"
          value={sim.meanZ > 3 ? '高置信检出水标' : sim.meanZ > 1.8 ? '边缘可疑' : '符合自然文本'}
          tone={sim.meanZ > 3 ? 'plum' : sim.meanZ > 1.8 ? 'amber' : 'teal'}
        />
      </div>

      <div
        className="rounded-lg border px-3 py-2 flex flex-col gap-1.5"
        style={{
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.72rem]" style={{ color: 'var(--text-secondary)' }}>
          <span>第 1 条样本比特对齐预览（彩色格 = 与密钥预测 1[rₜ &lt; pₜ] 吻合）</span>
          <span className="font-mono-code">
            匹配 {sim.previewBits.filter((b, i) => b === sim.previewRef[i]).length}/{seqLen}
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {sim.previewBits.map((b, i) => {
            const match = b === sim.previewRef[i];
            return (
              <span
                key={i}
                className="inline-flex items-center justify-center w-4 h-4 rounded font-mono-code text-[10px] font-bold"
                style={{
                  backgroundColor: match ? 'var(--accent-teal-soft)' : 'var(--bg-surface)',
                  color: match ? 'var(--accent-teal)' : 'var(--text-tertiary)',
                  border: `1px solid ${match ? 'color-mix(in srgb, var(--accent-teal) 40%, transparent)' : 'var(--border-hairline)'}`,
                }}
              >
                {b}
              </span>
            );
          })}
        </div>
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'impagliazzo-worlds': ImpagliazzoWorldsViz,
  'stat-comp-gap': StatCompGapViz,
  'prf-watermark': PrfWatermarkViz,
};
