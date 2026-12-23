import React, { useMemo, useState } from 'react';
import { VizButton, VizCard, VizSlider, StatChip } from './ui';

/* -------------------------------------------------------------------------- */
/* Deterministic PRNG & Mathematical Helpers                                  */
/* -------------------------------------------------------------------------- */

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

function mod(a: number, p: number): number {
  return ((a % p) + p) % p;
}

// Lanczos approximation for ln(Gamma(z)), accurate to ~1e-14 for z > 0
const LANCZOS_COEFFS = [
  0.99999999999980993,
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
];

function logGamma(z: number): number {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const zm = z - 1;
  let x = LANCZOS_COEFFS[0];
  for (let i = 1; i < LANCZOS_COEFFS.length; i++) {
    x += LANCZOS_COEFFS[i] / (zm + i);
  }
  const t = zm + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (zm + 0.5) * Math.log(t) - t + Math.log(x);
}

function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
}

/**
 * Exact log10 of Pr[Bin(k, p) < k/2] for odd k and p >= 0.5.
 * Because p > 0.5, binomial terms strictly increase up to m = floor(k/2),
 * so summing downward from j = m via exact ratios avoids overflow/underflow
 * even for k > 100,000.
 */
function log10BinomFail(k: number, p: number): number {
  const m = Math.floor((k - 1) / 2); // k odd => m = (k-1)/2
  const logTm = logChoose(k, m) + m * Math.log(p) + (k - m) * Math.log(1 - p);
  const qOverP = (1 - p) / p;
  let sum = 1;
  let term = 1;
  for (let j = m; j >= 1; j--) {
    term *= (j / (k - j + 1)) * qOverP;
    sum += term;
    if (term < 1e-16 * sum) break;
  }
  return (logTm + Math.log(sum)) / Math.LN10;
}

function log10Hoeffding(k: number, p: number): number {
  const eps = p - 0.5;
  return (-2 * k * eps * eps) / Math.LN10;
}

function log10ChernoffKL(k: number, p: number): number {
  // Exact MGF bound: (4 p (1 - p))^(k / 2) = exp(-k * D_KL(1/2 || p))
  return (k * 0.5 * Math.log(4 * p * (1 - p))) / Math.LN10;
}

function subDigits(n: number): string {
  const map: Record<string, string> = {
    '0': '₀',
    '1': '₁',
    '2': '₂',
    '3': '₃',
    '4': '₄',
    '5': '₅',
    '6': '₆',
    '7': '₇',
    '8': '₈',
    '9': '₉',
  };
  return String(n)
    .split('')
    .map((c) => map[c] ?? c)
    .join('');
}

function formatSciFromLog10(log10Val: number): string {
  if (!Number.isFinite(log10Val)) return '0';
  if (log10Val >= -3 && log10Val <= 0) {
    return (Math.pow(10, log10Val) * 100).toFixed(2) + '%';
  }
  const exp = Math.floor(log10Val);
  const mant = Math.pow(10, log10Val - exp);
  const supMap: Record<string, string> = {
    '-': '⁻',
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
  };
  const supExp = String(exp)
    .split('')
    .map((ch) => supMap[ch] ?? ch)
    .join('');
  return `${mant.toFixed(2)}×10${supExp}`;
}

function findMinOddKForLog10(
  targetLog10: number,
  evalFn: (k: number) => number,
  upperK: number
): number {
  let lo = 0;
  let hi = Math.max(0, Math.ceil((upperK - 1) / 2));
  // Ensure upper bound really satisfies target
  while (evalFn(2 * hi + 1) > targetLog10 && hi < 500000) {
    hi *= 2;
  }
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (evalFn(2 * mid + 1) <= targetLog10) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return 2 * lo + 1;
}

/* -------------------------------------------------------------------------- */
/* 1. BPP Error Amplification & Chernoff/Hoeffding Calculator                 */
/* -------------------------------------------------------------------------- */

const BppAmplification: React.FC<{ caption?: string }> = ({ caption }) => {
  const [p, setP] = useState(0.65);
  const [k, setK] = useState(21);
  const [zoomToTarget, setZoomToTarget] = useState(false);

  const metrics = useMemo(() => {
    const targetLog10 = -12;
    const exactNow = log10BinomFail(k, p);
    const hoeffNow = log10Hoeffding(k, p);
    const klNow = log10ChernoffKL(k, p);

    const eps = p - 0.5;
    const rawKHoeff = Math.ceil((12 * Math.LN10) / (2 * eps * eps));
    const kStarHoeff = rawKHoeff % 2 === 1 ? rawKHoeff : rawKHoeff + 1;
    const kStarExact = findMinOddKForLog10(targetLog10, (kk) => log10BinomFail(kk, p), kStarHoeff + 4);
    const kStarKL = findMinOddKForLog10(targetLog10, (kk) => log10ChernoffKL(kk, p), kStarHoeff + 4);

    // Choose x-axis range
    const xMax = zoomToTarget
      ? Math.max(101, Math.ceil(kStarHoeff * 1.12))
      : 101;

    // Sample curve points (every odd k when xMax <= 101, else ~80 evenly spaced odd k)
    const sampleKs: number[] = [];
    if (xMax <= 121) {
      for (let kk = 1; kk <= xMax; kk += 2) sampleKs.push(kk);
    } else {
      const steps = 80;
      const seen = new Set<number>();
      for (let i = 0; i <= steps; i++) {
        const raw = 1 + Math.round(((xMax - 1) * i) / steps);
        const odd = raw % 2 === 1 ? raw : raw + 1;
        if (odd <= xMax && !seen.has(odd)) {
          seen.add(odd);
          sampleKs.push(odd);
        }
      }
      if (!seen.has(k) && k <= xMax) {
        sampleKs.push(k);
        sampleKs.sort((a, b) => a - b);
      }
    }

    const curves = sampleKs.map((kk) => ({
      k: kk,
      exact: log10BinomFail(kk, p),
      hoeff: log10Hoeffding(kk, p),
      kl: log10ChernoffKL(kk, p),
    }));

    // Exact PMF distribution for current k
    const pmf: { j: number; prob: number; isFail: boolean }[] = [];
    const m = Math.floor((k - 1) / 2);
    for (let j = 0; j <= k; j++) {
      const lp = logChoose(k, j) + j * Math.log(p) + (k - j) * Math.log(1 - p);
      pmf.push({ j, prob: Math.exp(lp), isFail: j <= m });
    }
    const maxPmf = Math.max(...pmf.map((d) => d.prob), 1e-12);

    return {
      exactNow,
      hoeffNow,
      klNow,
      kStarExact,
      kStarHoeff,
      kStarKL,
      xMax,
      curves,
      pmf,
      maxPmf,
    };
  }, [p, k, zoomToTarget]);

  // Semi-log SVG dimensions
  const W = 640;
  const H = 264;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const yMin = -14;
  const yMax = 0;

  const toX = (kk: number) => padL + ((kk - 1) / Math.max(1, metrics.xMax - 1)) * plotW;
  const toY = (lg: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, lg));
    return padT + ((yMax - clamped) / (yMax - yMin)) * plotH;
  };

  const buildPath = (fn: (pt: (typeof metrics.curves)[number]) => number) =>
    metrics.curves
      .map((pt, i) => `${i === 0 ? 'M' : 'L'}${toX(pt.k).toFixed(1)},${toY(fn(pt)).toFixed(1)}`)
      .join(' ');

  const exactPath = buildPath((d) => d.exact);
  const hoeffPath = buildPath((d) => d.hoeff);
  const klPath = buildPath((d) => d.kl);
  const yTicks = [0, -2, -4, -6, -8, -10, -12, -14];

  const xTickCount = 5;
  const xTicks: number[] = [];
  for (let i = 0; i <= xTickCount; i++) {
    const raw = 1 + Math.round(((metrics.xMax - 1) * i) / xTickCount);
    xTicks.push(i === 0 ? 1 : raw);
  }

  const targetY = toY(-12);
  const currentKX = k <= metrics.xMax ? toX(k) : null;

  // PMF bar chart dims
  const pmfW = 640;
  const pmfH = 112;
  const pmfPadL = 42;
  const pmfPadR = 16;
  const pmfPadT = 14;
  const pmfPadB = 24;
  const pmfPlotW = pmfW - pmfPadL - pmfPadR;
  const pmfPlotH = pmfH - pmfPadT - pmfPadB;
  const barStep = pmfPlotW / (k + 1);
  const barW = Math.max(1.5, barStep - (k > 55 ? 0.6 : 1.5));

  return (
    <VizCard
      eyebrow="M4 · 交互实验 1"
      title="BPP 误差放大：多数表决精确尾概率 vs Hoeffding 界"
      description="独立运行 BPP 算法 k 次（奇数）并取多数表决。对比二项分布精确失败概率与 Hoeffding / Chernoff-KL 指数上界在对数坐标下的衰减速率。"
      footer={
        caption ||
        '试试看：把单次正确率降到 p = 0.52，再切换“视野：扩展到 10⁻¹²”，感受为何常数优势放大到密码学级别仍只需多项式次重复；同时观察 Hoeffding 在 p 较大时为何比精确值保守得多。'
      }
    >
      <div className="space-y-4">
        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <VizSlider
            label="单次运行正确率 p"
            value={p}
            min={0.51}
            max={0.85}
            step={0.01}
            displayValue={p.toFixed(2)}
            onChange={setP}
          />
          <VizSlider
            label="独立重复次数 k（奇数）"
            value={k}
            min={1}
            max={101}
            step={2}
            displayValue={`${k} 次`}
            onChange={setK}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <VizButton active={!zoomToTarget} onClick={() => setZoomToTarget(false)}>
              实验视野 k ∈ [1, 101]
            </VizButton>
            <VizButton active={zoomToTarget} onClick={() => setZoomToTarget(true)}>
              视野：扩展到 10⁻¹² 阈值
            </VizButton>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[0.76rem]" style={{ color: 'var(--text-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-4 h-0.5 rounded" style={{ backgroundColor: 'var(--accent-teal)' }} />
              精确错率
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-4 border-t-2 border-dashed"
                style={{ borderColor: 'var(--accent-amber)' }}
              />
              Hoeffding 上界
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-4 border-t-2 border-dotted"
                style={{ borderColor: 'var(--accent-indigo)' }}
              />
              Chernoff-KL 界
            </span>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          <StatChip
            label={`当前精确错率 (k=${k})`}
            value={formatSciFromLog10(metrics.exactNow)}
            tone="teal"
          />
          <StatChip
            label="Hoeffding 上界"
            value={formatSciFromLog10(metrics.hoeffNow)}
            tone="amber"
          />
          <StatChip
            label="达 10⁻¹² 需 k* (精确)"
            value={`${metrics.kStarExact.toLocaleString()} 次`}
            tone="indigo"
          />
          <StatChip
            label="达 10⁻¹² 需 k* (Hoeffding)"
            value={`${metrics.kStarHoeff.toLocaleString()} 次`}
            tone="plum"
          />
        </div>

        {/* Semi-log decay chart */}
        <div
          className="rounded-xl border p-2.5"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="BPP 误差衰减半对数曲线">
            {/* Gridlines & Y ticks */}
            {yTicks.map((yt) => {
              const y = toY(yt);
              return (
                <g key={yt}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke={yt === -12 ? 'var(--accent-plum)' : 'var(--border-hairline)'}
                    strokeWidth={yt === -12 ? 1.2 : 0.8}
                    strokeDasharray={yt === -12 ? '5 4' : undefined}
                  />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize={10.5}
                    className="font-mono-code"
                    fill={yt === -12 ? 'var(--accent-plum)' : 'var(--text-tertiary)'}
                  >
                    10{yt === 0 ? '⁰' : yt === -2 ? '⁻²' : yt === -4 ? '⁻⁴' : yt === -6 ? '⁻⁶' : yt === -8 ? '⁻⁸' : yt === -10 ? '⁻¹⁰' : yt === -12 ? '⁻¹²' : '⁻¹⁴'}
                  </text>
                </g>
              );
            })}

            {/* Threshold label */}
            <text
              x={padL + 6}
              y={targetY - 5}
              fontSize={10}
              fontWeight={600}
              fill="var(--accent-plum)"
            >
              密码学安全阈值 10⁻¹² ≈ 2⁻⁴⁰
            </text>

            {/* X ticks */}
            {xTicks.map((xt, idx) => {
              const x = toX(xt);
              return (
                <g key={`${xt}-${idx}`}>
                  <line x1={x} x2={x} y1={padT + plotH} y2={padT + plotH + 4} stroke="var(--border-strong)" />
                  <text
                    x={x}
                    y={padT + plotH + 17}
                    textAnchor="middle"
                    fontSize={10.5}
                    className="font-mono-code"
                    fill="var(--text-tertiary)"
                  >
                    {xt}
                  </text>
                </g>
              );
            })}
            <text
              x={padL + plotW / 2}
              y={H - 5}
              textAnchor="middle"
              fontSize={11}
              fill="var(--text-secondary)"
            >
              独立重复奇数次数 k
            </text>
            <text
              x={14}
              y={padT + plotH / 2}
              textAnchor="middle"
              fontSize={10.5}
              fill="var(--text-secondary)"
              transform={`rotate(-90 14 ${padT + plotH / 2})`}
            >
              失败概率（log₁₀ 刻度）
            </text>

            {/* Axes */}
            <line x1={padL} x2={padL} y1={padT} y2={padT + plotH} stroke="var(--border-strong)" strokeWidth={1.1} />
            <line
              x1={padL}
              x2={padL + plotW}
              y1={padT + plotH}
              y2={padT + plotH}
              stroke="var(--border-strong)"
              strokeWidth={1.1}
            />

            {/* Curves */}
            <path d={hoeffPath} fill="none" stroke="var(--accent-amber)" strokeWidth={2.2} strokeDasharray="6 4" />
            <path d={klPath} fill="none" stroke="var(--accent-indigo)" strokeWidth={1.9} strokeDasharray="2 3" />
            <path d={exactPath} fill="none" stroke="var(--accent-teal)" strokeWidth={2.5} />

            {/* Threshold crossing markers */}
            {metrics.kStarExact <= metrics.xMax && (
              <g>
                <line
                  x1={toX(metrics.kStarExact)}
                  x2={toX(metrics.kStarExact)}
                  y1={targetY}
                  y2={padT + plotH}
                  stroke="var(--accent-teal)"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  opacity={0.7}
                />
                <circle cx={toX(metrics.kStarExact)} cy={targetY} r={4.5} fill="var(--accent-teal)" stroke="var(--bg-paper)" strokeWidth={1.5} />
                <text
                  x={Math.min(W - padR - 4, toX(metrics.kStarExact))}
                  y={padT + plotH - 6}
                  textAnchor={toX(metrics.kStarExact) > W - 120 ? 'end' : 'middle'}
                  fontSize={9.5}
                  className="font-mono-code"
                  fill="var(--accent-teal)"
                  fontWeight={600}
                >
                  精确 k*={metrics.kStarExact}
                </text>
              </g>
            )}
            {metrics.kStarHoeff <= metrics.xMax && (
              <g>
                <circle cx={toX(metrics.kStarHoeff)} cy={targetY} r={4} fill="var(--accent-amber)" stroke="var(--bg-paper)" strokeWidth={1.5} />
                <text
                  x={Math.min(W - padR - 2, toX(metrics.kStarHoeff) + 6)}
                  y={targetY + 13}
                  textAnchor={toX(metrics.kStarHoeff) > W - 110 ? 'end' : 'start'}
                  fontSize={9.5}
                  className="font-mono-code"
                  fill="var(--accent-amber)"
                  fontWeight={600}
                >
                  H: {metrics.kStarHoeff}
                </text>
              </g>
            )}

            {/* Current k vertical indicator */}
            {currentKX !== null && (
              <g>
                <line
                  x1={currentKX}
                  x2={currentKX}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="var(--text-tertiary)"
                  strokeWidth={1}
                  strokeDasharray="2 3"
                  opacity={0.75}
                />
                <circle cx={currentKX} cy={toY(metrics.exactNow)} r={4.5} fill="var(--accent-teal)" stroke="var(--bg-paper)" strokeWidth={1.5} />
                <circle cx={currentKX} cy={toY(metrics.hoeffNow)} r={4} fill="var(--accent-amber)" stroke="var(--bg-paper)" strokeWidth={1.5} />
              </g>
            )}
          </svg>
        </div>

        {/* Exact Binomial PMF intuition */}
        <div
          className="rounded-xl border px-3 py-2.5"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-[0.76rem]">
            <span className="font-medium" style={{ color: 'var(--text-ink)' }}>
              当前二项分布质量函数 Pr[Bin({k}, {p.toFixed(2)}) = j]（左半梅红色区域为多数表决判错）
            </span>
            <span className="font-mono-code" style={{ color: 'var(--text-tertiary)' }}>
              期望正确次数 μ = {(k * p).toFixed(1)} &gt; 阈值 {k / 2}
            </span>
          </div>
          <svg viewBox={`0 0 ${pmfW} ${pmfH}`} className="w-full h-auto block" role="img" aria-label="二项分布质量函数">
            {metrics.pmf.map((d) => {
              const bh = (d.prob / metrics.maxPmf) * pmfPlotH;
              const x = pmfPadL + d.j * barStep + (barStep - barW) / 2;
              const y = pmfPadT + pmfPlotH - bh;
              return (
                <rect
                  key={d.j}
                  x={x}
                  y={y}
                  width={barW}
                  height={Math.max(0.8, bh)}
                  rx={1}
                  fill={d.isFail ? 'var(--accent-plum)' : 'var(--accent-teal)'}
                  opacity={d.isFail ? 0.85 : 0.72}
                />
              );
            })}
            {/* Decision boundary k/2 */}
            <line
              x1={pmfPadL + ((k + 1) / 2) * barStep}
              x2={pmfPadL + ((k + 1) / 2) * barStep}
              y1={pmfPadT - 2}
              y2={pmfPadT + pmfPlotH + 4}
              stroke="var(--accent-plum)"
              strokeWidth={1.5}
              strokeDasharray="3 2"
            />
            <text
              x={pmfPadL + ((k + 1) / 2) * barStep}
              y={pmfH - 6}
              textAnchor="middle"
              fontSize={9.5}
              className="font-mono-code"
              fill="var(--accent-plum)"
            >
              判别线 k/2 = {k / 2}
            </text>
            <text x={pmfPadL} y={pmfH - 6} textAnchor="start" fontSize={9.5} className="font-mono-code" fill="var(--text-tertiary)">
              j=0
            </text>
            <text
              x={pmfPadL + pmfPlotW}
              y={pmfH - 6}
              textAnchor="end"
              fontSize={9.5}
              className="font-mono-code"
              fill="var(--text-tertiary)"
            >
              j={k}
            </text>
            <line
              x1={pmfPadL}
              x2={pmfPadL + pmfPlotW}
              y1={pmfPadT + pmfPlotH}
              y2={pmfPadT + pmfPlotH}
              stroke="var(--border-strong)"
              strokeWidth={1}
            />
          </svg>
        </div>

        <div className="text-[0.76rem] leading-relaxed flex flex-wrap gap-x-5 gap-y-1" style={{ color: 'var(--text-tertiary)' }}>
          <span>
            精确错率：<code className="font-mono-code">Σⱼ≤⌊k/2⌋ C(k,j) pʲ(1−p)ᵏ⁻ʲ</code>
          </span>
          <span>
            Hoeffding：<code className="font-mono-code">exp(−2k(p−½)²)</code>
          </span>
          <span>
            Chernoff-KL：<code className="font-mono-code">(4p(1−p))^(k/2)</code>
          </span>
          <span>
            达 10⁻¹² 需 k*(KL) = <strong className="font-mono-code" style={{ color: 'var(--accent-indigo)' }}>{metrics.kStarKL.toLocaleString()}</strong>
          </span>
        </div>
      </div>
    </VizCard>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Schwartz-Zippel Lemma Finite Field Grid                                 */
/* -------------------------------------------------------------------------- */

function det3ModP(m: number[][], p: number): number {
  const a = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]);
  const b = m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]);
  const c = m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  return mod(a - b + c, p);
}

interface PolyPreset {
  id: 'p1' | 'p2' | 'p3';
  short: string;
  formula: string;
  note: string;
  degree: number;
  evalMod: (x: number, y: number, p: number) => number;
}

const POLY_PRESETS: PolyPreset[] = [
  {
    id: 'p1',
    short: 'P₁: x² − y²',
    formula: 'P₁(x, y) = x² − y²  (mod p)',
    note: '分解为 (x−y)(x+y)，零点集恰为两条交叉直线，共 2p−1 个零点。',
    degree: 2,
    evalMod: (x, y, p) => mod(x * x - y * y, p),
  },
  {
    id: 'p2',
    short: 'P₂: 三次混合曲线',
    formula: 'P₂(x, y) = (x−1)(x−3)(y−2) + (y−4)(x²−y)  (mod p)',
    note: 'x²y 项系数为 2 ≢ 0 (mod p)，故在所有奇素数域上均为总度 d=3 的非零三次多项式。',
    degree: 3,
    evalMod: (x, y, p) => mod((x - 1) * (x - 3) * (y - 2) + (y - 4) * (x * x - y), p),
  },
  {
    id: 'p3',
    short: 'P₃: Edmonds 矩阵 det',
    formula: 'P₃(x, y) = det[[x,1,0],[0,y,x],[y,0,1]] = 2xy  (mod p)',
    note: '模拟二分图完美匹配的 Edmonds 符号行列式：非零 iff 图有匹配；零点恰好贴近 d/p 紧界！',
    degree: 2,
    evalMod: (x, y, p) =>
      det3ModP(
        [
          [x, 1, 0],
          [0, y, x],
          [y, 0, 1],
        ],
        p
      ),
  },
];

const PRIMES = [7, 11, 13, 17, 23];

interface ProbeRecord {
  id: number;
  x: number;
  y: number;
  val: number;
}

const SchwartzZippelGrid: React.FC<{ caption?: string }> = ({ caption }) => {
  const [p, setP] = useState(13);
  const [polyId, setPolyId] = useState<'p1' | 'p2' | 'p3'>('p1');
  const [probes, setProbes] = useState<ProbeRecord[]>([]);
  const [seedCounter, setSeedCounter] = useState(101);
  const [hovered, setHovered] = useState<{ x: number; y: number; val: number } | null>(null);

  const poly = POLY_PRESETS.find((item) => item.id === polyId) ?? POLY_PRESETS[0];

  const gridData = useMemo(() => {
    const cells: { x: number; y: number; val: number }[] = [];
    let zeroCount = 0;
    for (let y = 0; y < p; y++) {
      for (let x = 0; x < p; x++) {
        const val = poly.evalMod(x, y, p);
        if (val === 0) zeroCount++;
        cells.push({ x, y, val });
      }
    }
    return {
      cells,
      zeroCount,
      total: p * p,
      zeroRatio: zeroCount / (p * p),
      szBound: Math.min(1, poly.degree / p),
    };
  }, [p, poly]);

  const probeStats = useMemo(() => {
    const counts = new Map<string, { count: number; val: number }>();
    let zeroHits = 0;
    for (const pr of probes) {
      if (pr.val === 0) zeroHits++;
      const key = `${pr.x},${pr.y}`;
      const prev = counts.get(key);
      counts.set(key, { count: (prev?.count ?? 0) + 1, val: pr.val });
    }
    return {
      counts,
      zeroHits,
      total: probes.length,
      hitRate: probes.length > 0 ? zeroHits / probes.length : 0,
      lastProbe: probes.length > 0 ? probes[probes.length - 1] : null,
    };
  }, [probes]);

  const fireProbes = (n: number) => {
    const rng = mulberry32(seedCounter * 7919 + p * 31 + (polyId === 'p1' ? 1 : polyId === 'p2' ? 2 : 3));
    const added: ProbeRecord[] = [];
    for (let i = 0; i < n; i++) {
      const x = Math.floor(rng() * p);
      const y = Math.floor(rng() * p);
      added.push({
        id: probes.length + i + 1,
        x,
        y,
        val: poly.evalMod(x, y, p),
      });
    }
    setProbes((prev) => [...prev, ...added]);
    setSeedCounter((s) => s + n);
  };

  const resetProbes = () => {
    setProbes([]);
    setHovered(null);
  };

  const handleChangePrime = (nextP: number) => {
    setP(nextP);
    setProbes([]);
    setHovered(null);
  };

  const handleChangePoly = (nextId: 'p1' | 'p2' | 'p3') => {
    setPolyId(nextId);
    setProbes([]);
    setHovered(null);
  };

  // Grid SVG geometry
  const gridSize = 372;
  const padL = 34;
  const padB = 30;
  const padT = 14;
  const padR = 14;
  const cell = gridSize / p;
  const svgW = padL + gridSize + padR;
  const svgH = padT + gridSize + padB;

  const axisStep = p <= 13 ? 1 : 2;

  return (
    <VizCard
      eyebrow="M4 · 交互实验 2"
      title="Schwartz-Zippel 引理：有限域 𝔽ₚ 上的零点稀疏网格"
      description="在有限域 𝔽ₚ² 上精确计算二元非零多项式 P(x, y) mod p 的全部求值，高亮所有零点（梅红色），并用随机探针验证撞零概率始终受限于 d/p。"
      footer={
        caption ||
        '试试看：切换到 P₃（Edmonds 矩阵，d=2）并把素数从 p=7 升至 p=23，观察零点网格如何从拥挤变得极度稀疏，再连续“发射 20 次探针”体验 PIT 多项式恒等检验的威力！'
      }
    >
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[0.8rem] font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
              多项式：
            </span>
            {POLY_PRESETS.map((item) => (
              <VizButton key={item.id} active={polyId === item.id} onClick={() => handleChangePoly(item.id)}>
                {item.short}
              </VizButton>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.8rem] font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
                素数域 𝔽ₚ：
              </span>
              {PRIMES.map((prime) => (
                <VizButton key={prime} active={p === prime} onClick={() => handleChangePrime(prime)}>
                  p = {prime}
                </VizButton>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <VizButton variant="primary" onClick={() => fireProbes(1)}>
                随机发射 1 次探针
              </VizButton>
              <VizButton onClick={() => fireProbes(20)}>发射 20 次探针</VizButton>
              <VizButton onClick={resetProbes} disabled={probes.length === 0}>
                重置
              </VizButton>
            </div>
          </div>
        </div>

        {/* Formula banner */}
        <div
          className="rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[0.82rem]"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <code className="font-mono-code font-bold" style={{ color: 'var(--text-ink)' }}>
              {poly.formula}
            </code>
            <span className="ml-2 text-[0.76rem]" style={{ color: 'var(--text-secondary)' }}>
              （总度数 d = {poly.degree}）
            </span>
          </div>
          <span className="text-[0.76rem]" style={{ color: 'var(--text-secondary)' }}>
            {poly.note}
          </span>
        </div>

        {/* Main layout: Grid + Side panel */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] gap-4 items-start">
          {/* SVG p x p grid */}
          <div
            className="rounded-xl border p-2.5"
            style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
          >
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto block" role="img" aria-label="有限域零点热力网格">
              {gridData.cells.map((c) => {
                const isZero = c.val === 0;
                const sx = padL + c.x * cell;
                const sy = padT + (p - 1 - c.y) * cell; // y=0 at bottom
                const norm = c.val / (p - 1);
                const fill = isZero
                  ? 'var(--accent-plum)'
                  : `color-mix(in srgb, var(--accent-indigo) ${Math.round(8 + norm * 42)}%, var(--bg-surface))`;
                const probeInfo = probeStats.counts.get(`${c.x},${c.y}`);
                const isHovered = hovered?.x === c.x && hovered?.y === c.y;

                return (
                  <g
                    key={`${c.x}-${c.y}`}
                    onPointerEnter={() => setHovered(c)}
                    onPointerLeave={() => setHovered(null)}
                    style={{ cursor: 'crosshair' }}
                  >
                    <rect
                      x={sx + 0.5}
                      y={sy + 0.5}
                      width={Math.max(1, cell - 1)}
                      height={Math.max(1, cell - 1)}
                      rx={p <= 13 ? 3 : 1.5}
                      fill={fill}
                      stroke={isHovered ? 'var(--text-ink)' : isZero ? 'var(--accent-plum)' : 'var(--border-hairline)'}
                      strokeWidth={isHovered ? 1.8 : isZero ? 0.9 : 0.45}
                    />
                    {p <= 13 && (
                      <text
                        x={sx + cell / 2}
                        y={sy + cell / 2 + 3.5}
                        textAnchor="middle"
                        fontSize={p <= 7 ? 12 : p <= 11 ? 9.5 : 8.5}
                        fontWeight={isZero ? 700 : 500}
                        className="font-mono-code pointer-events-none"
                        fill={isZero ? 'var(--bg-paper)' : 'var(--text-secondary)'}
                      >
                        {c.val}
                      </text>
                    )}
                    {probeInfo && (
                      <g className="pointer-events-none">
                        <circle
                          cx={sx + cell / 2}
                          cy={sy + cell / 2}
                          r={Math.max(3, cell * 0.36)}
                          fill="none"
                          stroke={isZero ? 'var(--accent-amber)' : 'var(--accent-teal)'}
                          strokeWidth={Math.max(1.8, cell * 0.1)}
                        />
                        {probeInfo.count > 1 && p <= 17 && (
                          <text
                            x={sx + cell - 2}
                            y={sy + 8}
                            textAnchor="end"
                            fontSize={7.5}
                            fontWeight={700}
                            className="font-mono-code"
                            fill="var(--text-ink)"
                          >
                            ×{probeInfo.count}
                          </text>
                        )}
                      </g>
                    )}
                  </g>
                );
              })}

              {/* X labels */}
              {Array.from({ length: p }, (_, i) => i)
                .filter((i) => i % axisStep === 0 || i === p - 1)
                .map((x) => (
                  <text
                    key={`xl-${x}`}
                    x={padL + x * cell + cell / 2}
                    y={padT + gridSize + 14}
                    textAnchor="middle"
                    fontSize={9.5}
                    className="font-mono-code"
                    fill="var(--text-tertiary)"
                  >
                    {x}
                  </text>
                ))}
              <text
                x={padL + gridSize / 2}
                y={svgH - 2}
                textAnchor="middle"
                fontSize={10.5}
                fill="var(--text-secondary)"
              >
                x ∈ 𝔽{subDigits(p)}
              </text>

              {/* Y labels */}
              {Array.from({ length: p }, (_, i) => i)
                .filter((i) => i % axisStep === 0 || i === p - 1)
                .map((y) => (
                  <text
                    key={`yl-${y}`}
                    x={padL - 7}
                    y={padT + (p - 1 - y) * cell + cell / 2 + 3}
                    textAnchor="end"
                    fontSize={9.5}
                    className="font-mono-code"
                    fill="var(--text-tertiary)"
                  >
                    {y}
                  </text>
                ))}
              <text
                x={10}
                y={padT + gridSize / 2}
                textAnchor="middle"
                fontSize={10.5}
                fill="var(--text-secondary)"
                transform={`rotate(-90 10 ${padT + gridSize / 2})`}
              >
                y ∈ 𝔽{subDigits(p)}
              </text>
            </svg>
          </div>

          {/* Stats & Bars */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <StatChip
                label="真实零点占比"
                value={`${gridData.zeroCount}/${gridData.total} (${(gridData.zeroRatio * 100).toFixed(1)}%)`}
                tone="plum"
              />
              <StatChip
                label="SZ 理论上界 d/p"
                value={`${poly.degree}/${p} (${(gridData.szBound * 100).toFixed(1)}%)`}
                tone="amber"
              />
              <StatChip
                label="实测撞零率"
                value={
                  probeStats.total === 0
                    ? '—'
                    : `${probeStats.zeroHits}/${probeStats.total} (${(probeStats.hitRate * 100).toFixed(1)}%)`
                }
                tone="indigo"
              />
              <StatChip
                label={`至少抓到非零置信度`}
                value={
                  probeStats.total === 0
                    ? '—'
                    : `${((1 - Math.pow(gridData.szBound, probeStats.total)) * 100).toFixed(probeStats.total >= 5 ? 3 : 1)}%`
                }
                tone="teal"
              />
            </div>

            {/* Density comparison bars */}
            <div
              className="rounded-xl border p-3 space-y-2.5"
              style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="text-[0.78rem] font-semibold" style={{ color: 'var(--text-ink)' }}>
                撞零概率直观对照（统一刻度 0% → {Math.max(40, Math.ceil(gridData.szBound * 115 / 10) * 10)}%）
              </div>
              {(() => {
                const maxPct = Math.max(40, Math.ceil((gridData.szBound * 115) / 10) * 10);
                const rows = [
                  {
                    label: `SZ 上界 (${poly.degree}/${p})`,
                    pct: gridData.szBound * 100,
                    color: 'var(--accent-amber)',
                  },
                  {
                    label: `真实零点占比`,
                    pct: gridData.zeroRatio * 100,
                    color: 'var(--accent-plum)',
                  },
                  {
                    label: `实测探针撞零率 (${probeStats.total} 次)`,
                    pct: probeStats.hitRate * 100,
                    color: 'var(--accent-indigo)',
                  },
                ];
                return rows.map((r) => (
                  <div key={r.label} className="space-y-1">
                    <div className="flex justify-between text-[0.75rem]">
                      <span style={{ color: 'var(--text-secondary)' }}>{r.label}</span>
                      <span className="font-mono-code font-semibold" style={{ color: 'var(--text-ink)' }}>
                        {r.pct.toFixed(2)}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (r.pct / maxPct) * 100)}%`,
                          backgroundColor: r.color,
                        }}
                      />
                    </div>
                  </div>
                ));
              })()}
            </div>

            {/* Live inspection / legend */}
            <div
              className="rounded-xl border p-3 text-[0.78rem] space-y-2"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex flex-wrap gap-x-4 gap-y-1" style={{ color: 'var(--text-secondary)' }}>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--accent-plum)' }} />
                  零点 P(x,y) ≡ 0
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block w-3 h-3 rounded-full border-2"
                    style={{ borderColor: 'var(--accent-teal)' }}
                  />
                  探针命中非零（证伪恒零）
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block w-3 h-3 rounded-full border-2"
                    style={{ borderColor: 'var(--accent-amber)' }}
                  />
                  探针撞零（误报）
                </span>
              </div>

              <div className="pt-1 border-t font-mono-code text-[0.77rem]" style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-ink)' }}>
                {hovered ? (
                  <span>
                    当前悬停：({hovered.x}, {hovered.y}) → P = {hovered.val} (mod {p}){' '}
                    {hovered.val === 0 ? '【零点】' : '【非零】'}
                  </span>
                ) : probeStats.lastProbe ? (
                  <span>
                    最近探针 #{probeStats.lastProbe.id}：({probeStats.lastProbe.x}, {probeStats.lastProbe.y}) → P ={' '}
                    {probeStats.lastProbe.val} (mod {p}){' '}
                    <strong
                      style={{
                        color: probeStats.lastProbe.val === 0 ? 'var(--accent-plum)' : 'var(--accent-teal)',
                      }}
                    >
                      {probeStats.lastProbe.val === 0 ? '撞零！' : '见证非零 ✓'}
                    </strong>
                  </span>
                ) : (
                  <span style={{ color: 'var(--text-tertiary)' }}>悬停网格查看精确求值，或点击上方按钮发射探针。</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </VizCard>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Permanent vs Determinant & Bipartite Perfect Matchings                  */
/* -------------------------------------------------------------------------- */

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

interface Rat {
  num: bigint;
  den: bigint;
}

function ratSub(a: Rat, b: Rat): Rat {
  const num = a.num * b.den - b.num * a.den;
  if (num === 0n) return { num: 0n, den: 1n };
  const den = a.den * b.den;
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

function ratMul(a: Rat, b: Rat): Rat {
  if (a.num === 0n || b.num === 0n) return { num: 0n, den: 1n };
  const num = a.num * b.num;
  const den = a.den * b.den;
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

function ratDiv(a: Rat, b: Rat): Rat {
  const num = a.num * b.den;
  const den = a.den * b.num;
  const sign = den < 0n ? -1n : 1n;
  const g = gcdBig(num, den);
  return { num: (sign * num) / g, den: (sign * den) / g };
}

function computeDetExact(matrix: number[][]): { det: bigint; elimOps: number; swaps: number } {
  const n = matrix.length;
  const a: Rat[][] = matrix.map((row) => row.map((v) => ({ num: BigInt(v), den: 1n })));
  let sign = 1n;
  let swaps = 0;
  let elimOps = 0;

  for (let col = 0; col < n; col++) {
    let pivot = -1;
    for (let r = col; r < n; r++) {
      if (a[r][col].num !== 0n) {
        pivot = r;
        break;
      }
    }
    if (pivot === -1) {
      return { det: 0n, elimOps, swaps };
    }
    if (pivot !== col) {
      const tmp = a[col];
      a[col] = a[pivot];
      a[pivot] = tmp;
      sign = -sign;
      swaps++;
    }
    const pivVal = a[col][col];
    for (let r = col + 1; r < n; r++) {
      if (a[r][col].num === 0n) continue;
      const factor = ratDiv(a[r][col], pivVal);
      elimOps += 1; // division
      a[r][col] = { num: 0n, den: 1n };
      for (let c = col + 1; c < n; c++) {
        a[r][c] = ratSub(a[r][c], ratMul(factor, a[col][c]));
        elimOps += 2; // mul + sub
      }
    }
  }

  let prod: Rat = { num: sign, den: 1n };
  for (let i = 0; i < n; i++) {
    prod = ratMul(prod, a[i][i]);
    if (i > 0) elimOps += 1;
  }
  return { det: prod.num / prod.den, elimOps, swaps };
}

/** Exact Ryser inclusion-exclusion formula for permanent of matrix A. */
function computePermRyser(matrix: number[][]): { perm: bigint; ryserOps: number } {
  const n = matrix.length;
  const totalSubsets = 1 << n;
  let sum = 0n;
  let ryserOps = 0;

  for (let mask = 1; mask < totalSubsets; mask++) {
    let bits = 0;
    let rowProd = 1n;
    for (let j = 0; j < n; j++) {
      if ((mask & (1 << j)) !== 0) bits++;
    }
    for (let i = 0; i < n; i++) {
      let rowSum = 0n;
      for (let j = 0; j < n; j++) {
        if ((mask & (1 << j)) !== 0 && matrix[i][j] === 1) {
          rowSum += 1n;
        }
        if ((mask & (1 << j)) !== 0) ryserOps++;
      }
      rowProd *= rowSum;
      if (i > 0) ryserOps++;
    }
    if (bits % 2 === 0) sum += rowProd;
    else sum -= rowProd;
  }
  const perm = n % 2 === 0 ? sum : -sum;
  return { perm, ryserOps };
}

function findMatchings(matrix: number[][], limit = 12): number[][] {
  const n = matrix.length;
  const used = new Array<boolean>(n).fill(false);
  const current = new Array<number>(n).fill(-1);
  const results: number[][] = [];

  const dfs = (row: number) => {
    if (results.length >= limit) return;
    if (row === n) {
      results.push([...current]);
      return;
    }
    for (let col = 0; col < n; col++) {
      if (!used[col] && matrix[row][col] === 1) {
        used[col] = true;
        current[row] = col;
        dfs(row + 1);
        used[col] = false;
      }
    }
  };
  dfs(0);
  return results;
}

function makePresetMatrix(preset: 'ones' | 'cycle' | 'broken', n: number): number[][] {
  if (preset === 'ones') {
    return Array.from({ length: n }, () => Array.from({ length: n }, () => 1));
  }
  if (preset === 'cycle') {
    return Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (j === i || j === (i + 1) % n ? 1 : 0))
    );
  }
  // Hall-violating broken graph with no isolated rows/cols:
  // rows 0 and 1 can only match col 0 (|S|=2 > |N(S)|=1), remaining rows connect to cols 1..n-1
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      if (i <= 1) return j === 0 ? 1 : 0;
      if (j === 0) return i === 2 ? 1 : 0;
      return j >= 1 ? 1 : 0;
    })
  );
}

function log10Factorial(n: number): number {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log10(i);
  return s;
}

function formatOrderLog10(lg: number): string {
  if (lg < 5) {
    return Math.round(Math.pow(10, lg)).toLocaleString();
  }
  const exp = Math.floor(lg);
  const mant = Math.pow(10, lg - exp);
  const supMap: Record<string, string> = {
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
  };
  const sup = String(exp)
    .split('')
    .map((c) => supMap[c] ?? c)
    .join('');
  return `≈ ${mant.toFixed(1)}×10${sup}`;
}

const PermanentVsDet: React.FC<{ caption?: string }> = ({ caption }) => {
  const [n, setN] = useState(4);
  const [matrix, setMatrix] = useState<number[][]>(() => makePresetMatrix('cycle', 4));
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);
  const [seed, setSeed] = useState(7);

  const analysis = useMemo(() => {
    const detRes = computeDetExact(matrix);
    const permRes = computePermRyser(matrix);
    const matchings = findMatchings(matrix, 16);
    const shownIdx = matchings.length > 0 ? activeMatchIdx % matchings.length : -1;
    const activeMatching = shownIdx >= 0 ? matchings[shownIdx] : null;
    const asymptoticDet = Math.round((2 / 3) * n * n * n);
    let factorialN = 1;
    for (let i = 2; i <= n; i++) factorialN *= i;
    return {
      ...detRes,
      ...permRes,
      matchings,
      shownIdx,
      activeMatching,
      asymptoticDet,
      bruteForceOps: factorialN * n,
    };
  }, [matrix, n, activeMatchIdx]);

  const applyPreset = (preset: 'ones' | 'cycle' | 'broken', size = n) => {
    setN(size);
    setMatrix(makePresetMatrix(preset, size));
    setActiveMatchIdx(0);
  };

  const handleSizeChange = (nextN: number) => {
    setN(nextN);
    setMatrix(makePresetMatrix('cycle', nextN));
    setActiveMatchIdx(0);
  };

  const applyRandom = () => {
    const rng = mulberry32(seed * 4099 + n * 17);
    const next = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (j === i || rng() < 0.42 ? 1 : 0))
    );
    setMatrix(next);
    setSeed((s) => s + 1);
    setActiveMatchIdx(0);
  };

  const toggleCell = (i: number, j: number) => {
    setMatrix((prev) => prev.map((row, r) => (r === i ? row.map((v, c) => (c === j ? 1 - v : v)) : row)));
    setActiveMatchIdx(0);
  };

  // Bipartite graph SVG geometry
  const bgW = 300;
  const bgH = 228;
  const leftX = 62;
  const rightX = 238;
  const topY = 30;
  const spanY = bgH - 54;
  const nodeY = (idx: number) => (n === 1 ? bgH / 2 : topY + (idx * spanY) / (n - 1));

  // Sign cancellation note
  const hasCancellation = analysis.perm > 0n && analysis.det !== analysis.perm && analysis.det !== -analysis.perm;

  // Scaling cliff data
  const cliffNs = [6, 20, 40, 100];
  const cliffMaxLog = 165;

  return (
    <VizCard
      eyebrow="M4 · 交互实验 3"
      title="积和式 perm(A) vs 行列式 det(A) 与二分图完美匹配"
      description="点击矩阵单元格切换 0/1，实时用高斯消元计算 det(A) 并用 Ryser 容斥公式精确计算 perm(A)（等于二分图完美匹配数）。"
      footer={
        caption ||
        '试试看：在 n = 4 或 n = 6 下选择“稀疏环阵”，观察为何图上有 2 个完美匹配（perm = 2），但正负号抵消让 det = 0！再看看底部 n = 100 的数量级悬崖。'
      }
    >
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[0.8rem] font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
              阶数 n：
            </span>
            {[3, 4, 5, 6].map((size) => (
              <VizButton key={size} active={n === size} onClick={() => handleSizeChange(size)}>
                {size}×{size}
              </VizButton>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <VizButton onClick={() => applyPreset('ones')}>全 1 阵</VizButton>
            <VizButton onClick={() => applyPreset('cycle')}>稀疏环阵</VizButton>
            <VizButton onClick={() => applyPreset('broken')}>无匹配断链阵</VizButton>
            <VizButton onClick={applyRandom}>随机图</VizButton>
          </div>
        </div>

        {/* Stat chips */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          <StatChip
            label="行列式 det(A)（可抵消）"
            value={analysis.det.toString()}
            tone="indigo"
          />
          <StatChip
            label="积和式 perm(A)（匹配数）"
            value={analysis.perm.toString()}
            tone={analysis.perm === 0n ? 'plum' : 'teal'}
          />
          <StatChip
            label={`消元步数 / 理论 ⅔n³`}
            value={`${analysis.elimOps} / ${analysis.asymptoticDet}`}
            tone="neutral"
          />
          <StatChip
            label="Ryser 容斥步数 vs n·n!"
            value={`${analysis.ryserOps} vs ${analysis.bruteForceOps}`}
            tone="amber"
          />
        </div>

        {/* Matrix editor + Bipartite Graph */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-4 items-center">
          {/* Matrix Editor */}
          <div
            className="rounded-xl border p-3.5 flex flex-col items-center gap-2.5"
            style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="w-full flex items-center justify-between text-[0.77rem]" style={{ color: 'var(--text-secondary)' }}>
              <span>可编辑邻接矩阵 A（点击切换 0/1）</span>
              <span className="font-mono-code">行 uᵢ → 列 vⱼ</span>
            </div>
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `20px repeat(${n}, minmax(32px, 42px))` }}
            >
              {/* Header row */}
              <div />
              {Array.from({ length: n }, (_, j) => (
                <div
                  key={`ch-${j}`}
                  className="text-center text-[0.72rem] font-mono-code"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  v{j + 1}
                </div>
              ))}
              {matrix.map((row, i) => (
                <React.Fragment key={`r-${i}`}>
                  <div
                    className="flex items-center justify-end pr-1 text-[0.72rem] font-mono-code"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    u{i + 1}
                  </div>
                  {row.map((val, j) => {
                    const inMatch = analysis.activeMatching?.[i] === j;
                    return (
                      <button
                        key={`c-${i}-${j}`}
                        type="button"
                        onClick={() => toggleCell(i, j)}
                        className="h-9 rounded-lg border font-mono-code font-bold text-[0.9rem] transition-all cursor-pointer"
                        style={{
                          backgroundColor: inMatch
                            ? 'var(--accent-teal)'
                            : val === 1
                              ? 'var(--accent-indigo-soft)'
                              : 'var(--bg-surface)',
                          color: inMatch
                            ? 'var(--bg-paper)'
                            : val === 1
                              ? 'var(--accent-indigo)'
                              : 'var(--text-tertiary)',
                          borderColor: inMatch
                            ? 'var(--accent-teal)'
                            : val === 1
                              ? 'color-mix(in srgb, var(--accent-indigo) 45%, var(--border-hairline))'
                              : 'var(--border-hairline)',
                        }}
                      >
                        {val}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>

            {hasCancellation && (
              <div
                className="w-full rounded-lg px-2.5 py-1.5 text-[0.74rem] leading-snug"
                style={{
                  backgroundColor: 'var(--accent-amber-soft)',
                  color: 'var(--accent-amber)',
                }}
              >
                符号抵消警示：图上实际有 <strong>{analysis.perm.toString()}</strong> 个完美匹配，但奇偶置换符号抵消使 det(A) ={' '}
                <strong>{analysis.det.toString()}</strong>！
              </div>
            )}
          </div>

          {/* Bipartite Graph SVG */}
          <div
            className="rounded-xl border p-3 flex flex-col gap-2"
            style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center justify-between gap-2 text-[0.77rem]">
              <span style={{ color: 'var(--text-secondary)' }}>对应二分图 G（青色粗线为高亮匹配）</span>
              {analysis.matchings.length > 1 && (
                <VizButton onClick={() => setActiveMatchIdx((i) => i + 1)}>
                  切换匹配 ({analysis.shownIdx + 1}/{analysis.matchings.length}
                  {analysis.perm > BigInt(analysis.matchings.length) ? '+' : ''})
                </VizButton>
              )}
            </div>

            <svg viewBox={`0 0 ${bgW} ${bgH}`} className="w-full h-auto block" role="img" aria-label="二分图与完美匹配">
              <text x={leftX} y={14} textAnchor="middle" fontSize={10.5} fill="var(--text-tertiary)">
                左部点 U（行）
              </text>
              <text x={rightX} y={14} textAnchor="middle" fontSize={10.5} fill="var(--text-tertiary)">
                右部点 V（列）
              </text>

              {/* Non-matching edges */}
              {matrix.map((row, i) =>
                row.map((val, j) => {
                  if (val !== 1) return null;
                  const isMatched = analysis.activeMatching?.[i] === j;
                  if (isMatched) return null;
                  return (
                    <line
                      key={`e-${i}-${j}`}
                      x1={leftX + 12}
                      y1={nodeY(i)}
                      x2={rightX - 12}
                      y2={nodeY(j)}
                      stroke="var(--border-strong)"
                      strokeWidth={1.25}
                      opacity={analysis.activeMatching ? 0.45 : 0.78}
                    />
                  );
                })
              )}

              {/* Active matching edges */}
              {analysis.activeMatching?.map((colIdx, rowIdx) => (
                <line
                  key={`m-${rowIdx}-${colIdx}`}
                  x1={leftX + 12}
                  y1={nodeY(rowIdx)}
                  x2={rightX - 12}
                  y2={nodeY(colIdx)}
                  stroke="var(--accent-teal)"
                  strokeWidth={3.1}
                  strokeLinecap="round"
                />
              ))}

              {/* Nodes */}
              {Array.from({ length: n }, (_, idx) => (
                <g key={`n-${idx}`}>
                  <circle
                    cx={leftX}
                    cy={nodeY(idx)}
                    r={12}
                    fill="var(--bg-surface)"
                    stroke={analysis.activeMatching ? 'var(--accent-teal)' : 'var(--accent-indigo)'}
                    strokeWidth={1.8}
                  />
                  <text
                    x={leftX}
                    y={nodeY(idx) + 3.8}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={600}
                    className="font-mono-code"
                    fill="var(--text-ink)"
                  >
                    u{idx + 1}
                  </text>
                  <circle
                    cx={rightX}
                    cy={nodeY(idx)}
                    r={12}
                    fill="var(--bg-surface)"
                    stroke={analysis.activeMatching ? 'var(--accent-teal)' : 'var(--accent-indigo)'}
                    strokeWidth={1.8}
                  />
                  <text
                    x={rightX}
                    y={nodeY(idx) + 3.8}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={600}
                    className="font-mono-code"
                    fill="var(--text-ink)"
                  >
                    v{idx + 1}
                  </text>
                </g>
              ))}

              {analysis.perm === 0n && (
                <g>
                  <rect
                    x={bgW / 2 - 86}
                    y={bgH / 2 - 14}
                    width={172}
                    height={28}
                    rx={8}
                    fill="var(--accent-plum-soft)"
                    stroke="var(--accent-plum)"
                    strokeWidth={1.2}
                  />
                  <text
                    x={bgW / 2}
                    y={bgH / 2 + 4}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={700}
                    fill="var(--accent-plum)"
                  >
                    无完美匹配（perm = 0）
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Complexity Cliff log10 Bar Chart */}
        <div
          className="rounded-xl border p-3.5 space-y-3"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[0.82rem] font-semibold" style={{ color: 'var(--text-ink)' }}>
              算力数量级悬崖（log₁₀ 操作次数）：P vs Ryser 指数算法 vs 暴力枚举
            </span>
            <div className="flex flex-wrap gap-3 text-[0.72rem]" style={{ color: 'var(--text-secondary)' }}>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: 'var(--accent-teal)' }} />
                ⅔n³ (det)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: 'var(--accent-amber)' }} />
                n·2ⁿ (Ryser)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: 'var(--accent-plum)' }} />
                n! (暴力)
              </span>
            </div>
          </div>

          <div className="relative space-y-2.5">
            {/* Universe atoms reference line (10^80) aligned with bar tracks (44px label + 8px gap = 52px left; 8px gap + 80px value = 88px right) */}
            <div
              className="hidden sm:block pointer-events-none absolute top-0 bottom-4 border-l border-dashed z-10"
              style={{ left: `calc(52px + (100% - 140px) * ${80 / cliffMaxLog})`, borderColor: 'var(--text-tertiary)' }}
            >
              <span
                className="text-[10px] font-mono-code whitespace-nowrap px-1 rounded absolute -bottom-4 -translate-x-1/2"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
              >
                ≈10⁸⁰ 宇宙原子数
              </span>
            </div>

            {cliffNs.map((size) => {
              const lgDet = Math.log10((2 / 3) * size * size * size);
              const lgRyser = Math.log10(size) + size * Math.log10(2);
              const lgFact = log10Factorial(size);
              return (
                <div key={size} className="grid grid-cols-[44px_minmax(0,1fr)] gap-2 items-center">
                  <span className="font-mono-code text-[0.78rem] font-bold" style={{ color: 'var(--text-ink)' }}>
                    n={size}
                  </span>
                  <div className="space-y-1">
                    {[
                      { lg: lgDet, color: 'var(--accent-teal)', label: formatOrderLog10(lgDet) },
                      { lg: lgRyser, color: 'var(--accent-amber)', label: formatOrderLog10(lgRyser) },
                      { lg: lgFact, color: 'var(--accent-plum)', label: formatOrderLog10(lgFact) },
                    ].map((bar, bi) => (
                      <div key={bi} className="flex items-center gap-2">
                        <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(1.5, Math.min(100, (bar.lg / cliffMaxLog) * 100))}%`,
                              backgroundColor: bar.color,
                            }}
                          />
                        </div>
                        <span
                          className="w-20 shrink-0 font-mono-code text-[0.7rem] text-right"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {bar.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="h-2 sm:h-4" />
          </div>
        </div>

        {/* Dual-track card: Boolean Counting (#P) vs Algebraic Complexity (Valiant Hierarchy · 2026.11) */}
        <div
          className="rounded-xl border p-3.5 space-y-3"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-muted) 42%, var(--bg-surface))',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[0.83rem] font-bold" style={{ color: 'var(--text-ink)' }}>
                布尔计数（#P）vs 代数复杂性（Valiant 层级 · 2026.11）
              </span>
              <span
                className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full border"
                style={{
                  backgroundColor: 'var(--accent-plum-soft)',
                  color: 'var(--accent-plum)',
                  borderColor: 'color-mix(in srgb, var(--accent-plum) 35%, transparent)',
                }}
              >
                🟣 Lean 4 审校中
              </span>
            </div>
            <span className="text-[0.71rem] font-mono-code" style={{ color: 'var(--text-tertiary)' }}>
              2026.12 确定性标尺
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Left Track: Boolean #P */}
            <div
              className="rounded-xl border p-3 space-y-2"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.79rem] font-bold" style={{ color: 'var(--accent-teal)' }}>
                  左轨：布尔计数世界（#P / 决策计数）
                </span>
                <span
                  className="text-[10px] font-mono-code font-semibold px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: 'var(--accent-teal-soft)', color: 'var(--accent-teal)' }}
                >
                  🟢 经典定论
                </span>
              </div>
              <div className="space-y-1.5 text-[0.76rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <div className="flex items-start gap-2">
                  <span className="font-mono-code font-bold shrink-0" style={{ color: 'var(--accent-indigo)' }}>
                    det(A) ∈ FP
                  </span>
                  <span>高斯消元仅 O(n³)，正负号可互相抵消。</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono-code font-bold shrink-0" style={{ color: 'var(--accent-plum)' }}>
                    perm(A) ∈ #P-C
                  </span>
                  <span>Valiant (1979) 🟢：0/1 矩阵精确计数二分图完美匹配为 #P-完全。</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono-code font-bold shrink-0" style={{ color: 'var(--accent-amber)' }}>
                    P vs NP / #P
                  </span>
                  <span>🟡 仍严格开放，受三大障碍（BGS / RR / AW）严密封锁。</span>
                </div>
              </div>
            </div>

            {/* Right Track: Algebraic Valiant Hierarchy */}
            <div
              className="rounded-xl border p-3 space-y-2"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.79rem] font-bold" style={{ color: 'var(--accent-plum)' }}>
                  右轨：代数复杂性 · Valiant 层级
                </span>
                <span
                  className="text-[10px] font-mono-code font-semibold px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: 'var(--accent-plum-soft)', color: 'var(--accent-plum)' }}
                >
                  🟣 2026.11 预印本
                </span>
              </div>

              {/* VF ⊆ VBP ⊆ VP ⊆ VNP chain */}
              <div className="flex flex-wrap items-center gap-1 text-[0.71rem] font-mono-code py-1">
                <span
                  className="px-1.5 py-0.5 rounded border"
                  style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                >
                  VF
                </span>
                <span style={{ color: 'var(--text-tertiary)' }}>⊆</span>
                <span
                  className="px-1.5 py-0.5 rounded border font-bold"
                  style={{
                    backgroundColor: 'var(--accent-indigo-soft)',
                    borderColor: 'color-mix(in srgb, var(--accent-indigo) 38%, transparent)',
                    color: 'var(--accent-indigo)',
                  }}
                >
                  VBP (∋ det)
                </span>
                <span style={{ color: 'var(--text-tertiary)' }}>⊆</span>
                <span
                  className="px-1.5 py-0.5 rounded border"
                  style={{
                    backgroundColor: 'var(--accent-teal-soft)',
                    borderColor: 'color-mix(in srgb, var(--accent-teal) 35%, transparent)',
                    color: 'var(--accent-teal)',
                  }}
                >
                  VP
                </span>
                <span style={{ color: 'var(--text-tertiary)' }}>⊆</span>
                <span
                  className="px-1.5 py-0.5 rounded border font-bold"
                  style={{
                    backgroundColor: 'var(--accent-plum-soft)',
                    borderColor: 'color-mix(in srgb, var(--accent-plum) 40%, transparent)',
                    color: 'var(--accent-plum)',
                  }}
                >
                  VNP (∋ perm / HCₙ)
                </span>
              </div>

              <div className="space-y-1 text-[0.74rem] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                <div>
                  <strong style={{ color: 'var(--accent-plum)' }}>Anthropic (2026.11 🟣)：</strong>
                  <span className="font-mono-code">anthropics/formal-math</span> 给出全特征域{' '}
                  <span className="font-mono-code">VP ≠ VNP</span>，下界{' '}
                  <span className="font-mono-code">m^Ω((log m)^⅓)</span>（人工审校中）。
                </div>
                <div>
                  <strong style={{ color: 'var(--accent-plum)' }}>OpenAI (2026.11 🟣)：</strong>
                  <span className="font-mono-code">openai/math</span> 宣称下界{' '}
                  <span className="font-mono-code">exp(Ω((log n)^(5/4)))</span> 与{' '}
                  <span className="font-mono-code">ω = 9/4</span>、层级分离（审校中）。
                </div>
              </div>
            </div>
          </div>

          {/* Characteristic 2 reminder + live parity check */}
          {(() => {
            const permMod2 = ((analysis.perm % 2n) + 2n) % 2n;
            const detMod2 = ((analysis.det % 2n) + 2n) % 2n;
            return (
              <div
                className="rounded-lg border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[0.74rem] leading-relaxed"
                style={{
                  backgroundColor: 'var(--accent-amber-soft)',
                  borderColor: 'color-mix(in srgb, var(--accent-amber) 35%, transparent)',
                  color: 'var(--text-ink)',
                }}
              >
                <span>
                  <strong style={{ color: 'var(--accent-amber)' }}>特征 2 域警示：</strong>
                  在 <span className="font-mono-code">char(𝔽) = 2</span> 上因{' '}
                  <span className="font-mono-code">−1 ≡ +1 (mod 2)</span>，恒有{' '}
                  <strong className="font-mono-code">perm(A) ≡ det(A) (mod 2)</strong>（故{' '}
                  <span className="font-mono-code">perm</span> 退化至 <span className="font-mono-code">VBP</span>，全特征域分离需借助{' '}
                  <span className="font-mono-code">HCₙ</span> 等 <span className="font-mono-code">VNP</span>-完全族！）。
                </span>
                <span
                  className="font-mono-code text-[0.71rem] font-semibold px-2 py-0.5 rounded shrink-0"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-amber)' }}
                >
                  当前矩阵：perm mod 2 = {permMod2.toString()} = det mod 2 = {detMod2.toString()} ✓
                </span>
              </div>
            );
          })()}
        </div>
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'bpp-amplification': BppAmplification,
  'schwartz-zippel-grid': SchwartzZippelGrid,
  'permanent-vs-det': PermanentVsDet,
};
