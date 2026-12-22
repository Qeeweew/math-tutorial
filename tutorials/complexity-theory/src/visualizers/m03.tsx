import React, { useMemo, useState } from 'react';
import { Shuffle, AlertTriangle, CheckCircle2, Layers } from 'lucide-react';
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
      eyebrow="Module 3 · Alman & Song (2023) 真实数值实验"
      title="Bounded-Entry Softmax Attention 泰勒逼近相变曲线"
      description={
        caption ||
        '真实计算精确 Softmax Attention（行减去 max 数值稳定）与 g 阶逐元素泰勒展开近似 P_g(QKᵀ/d) 的最大逐元素误差。'
      }
      footer={
        <span>
          <strong>试试看：</strong>切换至 <code>强相关对齐 &#123;±B&#125;</code>，将 <code>g</code> 设为奇数（如 <code>3</code>）并把{' '}
          <code>B</code> 拖过 <code>√(ln n)</code>，观察右侧标量曲线 <code>P_g(s)</code> 在负半轴跌破 0 引发分母近零/变号警报。
        </span>
      }
    >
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
  'attention-threshold': AttentionThreshold,
  'communication-matrix': CommunicationMatrix,
  'pointer-chasing': PointerChasing,
};
