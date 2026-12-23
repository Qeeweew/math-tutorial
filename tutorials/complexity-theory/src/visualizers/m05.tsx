import React, { useMemo, useState } from 'react';
import { VizButton, VizCard, VizSlider, StatChip } from './ui';

/* -------------------------------------------------------------------------- */
/* Deterministic PRNG & Finite Field Helpers                                  */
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

function modPow(base: number, exp: number, p: number): number {
  let res = 1;
  let b = mod(base, p);
  let e = exp;
  while (e > 0) {
    if (e & 1) res = (res * b) % p;
    b = (b * b) % p;
    e >>= 1;
  }
  return res;
}

function modInv(a: number, p: number): number {
  // p is prime in {11, 23, 97, 257}
  return modPow(a, p - 2, p);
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

/* -------------------------------------------------------------------------- */
/* 1. Sum-Check Protocol Simulator & Monte Carlo Catch-Rate Lab               */
/* -------------------------------------------------------------------------- */

type PolyCoeffs = [number, number, number]; // [c0, c1, c2] => c0 + c1*X + c2*X^2 mod p

function evalPoly(coeffs: PolyCoeffs, x: number, p: number): number {
  const xm = mod(x, p);
  return mod(coeffs[0] + coeffs[1] * xm + coeffs[2] * xm * xm, p);
}

function polyDegree(coeffs: PolyCoeffs, p: number): number {
  if (mod(coeffs[2], p) !== 0) return 2;
  if (mod(coeffs[1], p) !== 0) return 1;
  return 0;
}

function formatPoly(coeffs: PolyCoeffs, varName: string, p: number): string {
  const c0 = mod(coeffs[0], p);
  const c1 = mod(coeffs[1], p);
  const c2 = mod(coeffs[2], p);
  const parts: string[] = [];
  if (c2 !== 0) parts.push(`${c2 === 1 ? '' : c2}${varName}²`);
  if (c1 !== 0) parts.push(`${c1 === 1 ? '' : c1}${varName}`);
  if (c0 !== 0 || parts.length === 0) parts.push(`${c0}`);
  return parts.join(' + ');
}

interface SumCheckPolyPreset {
  id: 'g1' | 'g2';
  name: string;
  formula: string;
  maxDeg: number;
  evalG: (x1: number, x2: number, x3: number, p: number) => number;
}

const SUMCHECK_PRESETS: SumCheckPolyPreset[] = [
  {
    id: 'g1',
    name: 'g₁（教学标准型）',
    formula: 'g₁(x₁,x₂,x₃) = x₁²x₂ + x₂x₃² + x₁x₃ + 1',
    maxDeg: 2,
    evalG: (x1, x2, x3, p) => mod(x1 * x1 * x2 + x2 * x3 * x3 + x1 * x3 + 1, p),
  },
  {
    id: 'g2',
    name: 'g₂（全变量二次）',
    formula: 'g₂(x₁,x₂,x₃) = 2x₁²x₂² + x₁x₂x₃ + 3x₃² + x₁² + 2x₂ + 1',
    maxDeg: 2,
    evalG: (x1, x2, x3, p) =>
      mod(2 * x1 * x1 * x2 * x2 + x1 * x2 * x3 + 3 * x3 * x3 + x1 * x1 + 2 * x2 + 1, p),
  },
];

function computeTrueSum(preset: SumCheckPolyPreset, p: number): number {
  let sum = 0;
  for (let b1 = 0; b1 <= 1; b1++) {
    for (let b2 = 0; b2 <= 1; b2++) {
      for (let b3 = 0; b3 <= 1; b3++) {
        sum = mod(sum + preset.evalG(b1, b2, b3, p), p);
      }
    }
  }
  return sum;
}

/**
 * Exact univariate round polynomial s_i(X_i) = sum_{b in {0,1}^{3-i}} g(r_1..r_{i-1}, X_i, b).
 * Interpolated exactly over F_p using points X_i = 0, 1, 2 (valid since deg <= 2 and p >= 11).
 */
function computeTrueRoundPoly(
  preset: SumCheckPolyPreset,
  round: 1 | 2 | 3,
  prevRs: number[],
  p: number
): PolyCoeffs {
  const evalAt = (val: number) => {
    let s = 0;
    if (round === 1) {
      for (let b2 = 0; b2 <= 1; b2++) {
        for (let b3 = 0; b3 <= 1; b3++) {
          s = mod(s + preset.evalG(val, b2, b3, p), p);
        }
      }
    } else if (round === 2) {
      const r1 = prevRs[0];
      for (let b3 = 0; b3 <= 1; b3++) {
        s = mod(s + preset.evalG(r1, val, b3, p), p);
      }
    } else {
      const r1 = prevRs[0];
      const r2 = prevRs[1];
      s = preset.evalG(r1, r2, val, p);
    }
    return s;
  };
  const y0 = evalAt(0);
  const y1 = evalAt(1);
  const y2 = evalAt(2);
  const inv2 = modInv(2, p);
  const c0 = y0;
  const c2 = mod((y2 - 2 * y1 + y0) * inv2, p);
  const c1 = mod(y1 - y0 - c2, p);
  return [c0, c1, c2];
}

// Optimal degree-2 error polynomial e(X) = Delta * 14^-1 * (X-2)(X-5) mod p
// Roots are exactly X=2 and X=5; q(0)+q(1) = 10 + 4 = 14 != 0 mod p for all p in {11,23,97,257}.
function buildProverRoundPoly(
  truePoly: PolyCoeffs,
  claimedTarget: number,
  p: number,
  strategy: 'optimal' | 'constant'
): { coeffs: PolyCoeffs; delta: number; errorCoeffs: PolyCoeffs } {
  const trueTarget = mod(evalPoly(truePoly, 0, p) + evalPoly(truePoly, 1, p), p);
  const delta = mod(claimedTarget - trueTarget, p);
  if (delta === 0) {
    return { coeffs: truePoly, delta: 0, errorCoeffs: [0, 0, 0] };
  }
  let errorCoeffs: PolyCoeffs;
  if (strategy === 'constant') {
    const shift = mod(delta * modInv(2, p), p);
    errorCoeffs = [shift, 0, 0];
  } else {
    // q(X) = X^2 - 7X + 10 = (X - 2)(X - 5), q(0) + q(1) = 14
    const scale = mod(delta * modInv(14, p), p);
    errorCoeffs = [mod(10 * scale, p), mod(-7 * scale, p), mod(scale, p)];
  }
  return {
    coeffs: [
      mod(truePoly[0] + errorCoeffs[0], p),
      mod(truePoly[1] + errorCoeffs[1], p),
      mod(truePoly[2] + errorCoeffs[2], p),
    ],
    delta,
    errorCoeffs,
  };
}

function runOneCheatingTrial(
  preset: SumCheckPolyPreset,
  p: number,
  delta0: number,
  strategy: 'optimal' | 'constant',
  rng: () => number
): { caught: boolean; luckyRound: number | null } {
  const trueH = computeTrueSum(preset, p);
  let target = mod(trueH + delta0, p);
  const rs: number[] = [];
  let luckyRound: number | null = null;

  for (const round of [1, 2, 3] as const) {
    const s = computeTrueRoundPoly(preset, round, rs, p);
    const { coeffs: gStar } = buildProverRoundPoly(s, target, p, strategy);
    const r = Math.floor(rng() * p);
    rs.push(r);
    const nextClaim = evalPoly(gStar, r, p);
    const nextTrue = evalPoly(s, r, p);
    if (luckyRound === null && nextClaim === nextTrue) {
      luckyRound = round;
    }
    target = nextClaim;
  }

  const oracleVal = preset.evalG(rs[0], rs[1], rs[2], p);
  return { caught: target !== oracleVal, luckyRound };
}

const SC_PRIMES = [11, 23, 97, 257];

const SumCheckProtocol: React.FC<{ caption?: string }> = ({ caption }) => {
  const [p, setP] = useState(23);
  const [presetId, setPresetId] = useState<'g1' | 'g2'>('g1');
  const [role, setRole] = useState<'honest' | 'cheater'>('cheater');
  const [strategy, setStrategy] = useState<'optimal' | 'constant'>('optimal');
  const [tamperDelta, setTamperDelta] = useState(3);
  const [challenges, setChallenges] = useState<number[]>([]);
  const [rngSeed, setRngSeed] = useState(2026);
  const [mcSeed, setMcSeed] = useState(1);

  const preset = SUMCHECK_PRESETS.find((g) => g.id === presetId) ?? SUMCHECK_PRESETS[0];
  const effectiveDelta = role === 'honest' ? 0 : mod(tamperDelta, p) || 1;

  // Full trace computed deterministically from challenges
  const trace = useMemo(() => {
    const trueH = computeTrueSum(preset, p);
    const claimedH = mod(trueH + effectiveDelta, p);

    interface RoundRecord {
      round: 1 | 2 | 3;
      target: number;
      trueTarget: number;
      delta: number;
      truePoly: PolyCoeffs;
      sentPoly: PolyCoeffs;
      errorPoly: PolyCoeffs;
      sum01: number;
      deg: number;
      sumOk: boolean;
      degOk: boolean;
      chosenR: number | null;
      sentAtR: number | null;
      trueAtR: number | null;
      gotLuckyHere: boolean;
      stillLyingAfter: boolean;
    }

    const rounds: RoundRecord[] = [];
    let currentTarget = claimedH;
    const prevRs: number[] = [];

    for (const rIdx of [1, 2, 3] as const) {
      // Only compute round rIdx if all previous challenges have been selected
      if (prevRs.length < rIdx - 1) break;
      const truePoly = computeTrueRoundPoly(preset, rIdx, prevRs, p);
      const trueTarget = mod(evalPoly(truePoly, 0, p) + evalPoly(truePoly, 1, p), p);
      const built = buildProverRoundPoly(truePoly, currentTarget, p, strategy);
      const sum01 = mod(evalPoly(built.coeffs, 0, p) + evalPoly(built.coeffs, 1, p), p);
      const deg = polyDegree(built.coeffs, p);
      const chosenR = challenges[rIdx - 1] ?? null;
      const sentAtR = chosenR !== null ? evalPoly(built.coeffs, chosenR, p) : null;
      const trueAtR = chosenR !== null ? evalPoly(truePoly, chosenR, p) : null;
      const gotLuckyHere = chosenR !== null && built.delta !== 0 && sentAtR === trueAtR;
      const stillLyingAfter = chosenR !== null && sentAtR !== trueAtR;

      rounds.push({
        round: rIdx,
        target: currentTarget,
        trueTarget,
        delta: built.delta,
        truePoly,
        sentPoly: built.coeffs,
        errorPoly: built.errorCoeffs,
        sum01,
        deg,
        sumOk: sum01 === currentTarget,
        degOk: deg <= preset.maxDeg,
        chosenR,
        sentAtR,
        trueAtR,
        gotLuckyHere,
        stillLyingAfter,
      });

      if (chosenR !== null && sentAtR !== null) {
        prevRs.push(chosenR);
        currentTarget = sentAtR;
      } else {
        break;
      }
    }

    const finished = challenges.length === 3;
    const oracleVal = finished ? preset.evalG(challenges[0], challenges[1], challenges[2], p) : null;
    const finalClaim = finished ? currentTarget : null;
    const accepted = finished ? finalClaim === oracleVal : null;

    return { trueH, claimedH, rounds, finished, oracleVal, finalClaim, accepted };
  }, [preset, p, effectiveDelta, strategy, challenges]);

  // Monte Carlo 1000 cheating trials
  const mcStats = useMemo(() => {
    const N = 1000;
    const d0 = mod(tamperDelta, p) || 1;
    const rng = mulberry32(mcSeed * 9973 + p * 101 + (presetId === 'g1' ? 1 : 2) * 17 + (strategy === 'optimal' ? 5 : 9));
    let caught = 0;
    const luckyByRound = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      const res = runOneCheatingTrial(preset, p, d0, strategy, rng);
      if (res.caught) caught++;
      else if (res.luckyRound !== null) luckyByRound[res.luckyRound - 1]++;
    }
    const theoryBound = Math.max(0, 1 - (3 * preset.maxDeg) / p);
    const exactCatchTheory = strategy === 'constant' ? 1 : Math.pow(1 - 2 / p, 3);
    return {
      N,
      caught,
      escaped: N - caught,
      rate: caught / N,
      theoryBound,
      exactCatchTheory,
      luckyByRound,
    };
  }, [mcSeed, p, preset, presetId, strategy, tamperDelta]);

  const resetRounds = () => setChallenges([]);

  const handleParamReset = (fn: () => void) => {
    fn();
    setChallenges([]);
  };

  const pickChallengeForRound = (roundIdx: number, val: number) => {
    setChallenges((prev) => {
      const next = prev.slice(0, roundIdx);
      next.push(mod(val, p));
      return next;
    });
  };

  const randomChallengeForRound = (roundIdx: number) => {
    const rng = mulberry32(rngSeed * 3571 + roundIdx * 41 + p);
    const val = Math.floor(rng() * p);
    setRngSeed((s) => s + 1);
    pickChallengeForRound(roundIdx, val);
  };

  const autoFinishRandom = () => {
    const rng = mulberry32(rngSeed * 5113 + p * 13);
    const next = [...challenges];
    while (next.length < 3) {
      next.push(Math.floor(rng() * p));
    }
    setRngSeed((s) => s + 3);
    setChallenges(next);
  };

  const activeRound = trace.rounds[trace.rounds.length - 1];

  return (
    <VizCard
      eyebrow="M5 · 交互实验 1"
      title="Sum-Check 协议模拟器与作弊抓包蒙特卡洛实验"
      description="在有限域 𝔽ₚ 上逐步执行 3 轮 Sum-Check 交互证明。切换诚实 / 作弊 Prover，手动挑随机挑战 rᵢ 尝试撞上“幸运根”，并用 1000 次自动测试对照理论抓包下界 1 − nd/p。"
      footer={
        caption ||
        '试试看：选作弊 Prover（最优 d=2 扰动），在第 1 轮手动点击“试填 rᵢ = 2”！你会亲眼看到假多项式在幸运根处恰好等于真值，随后一路畅通骗过最终检查；然后切换 p = 11 → 257，观察 1000 次抓包率如何逼近 98%！'
      }
    >
      <div className="space-y-4">
        {/* Top Controls */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.8rem] font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
                有限域 𝔽ₚ：
              </span>
              {SC_PRIMES.map((prime) => (
                <VizButton key={prime} active={p === prime} onClick={() => handleParamReset(() => setP(prime))}>
                  p = {prime}
                </VizButton>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {SUMCHECK_PRESETS.map((g) => (
                <VizButton key={g.id} active={presetId === g.id} onClick={() => handleParamReset(() => setPresetId(g.id))}>
                  {g.name}
                </VizButton>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.8rem] font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
                证明者：
              </span>
              <VizButton active={role === 'honest'} onClick={() => handleParamReset(() => setRole('honest'))}>
                诚实 Prover
              </VizButton>
              <VizButton
                active={role === 'cheater'}
                variant={role === 'cheater' ? 'danger' : 'default'}
                onClick={() => handleParamReset(() => setRole('cheater'))}
              >
                作弊 Prover (δ = +{effectiveDelta || tamperDelta})
              </VizButton>
            </div>

            {role === 'cheater' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[0.76rem]" style={{ color: 'var(--text-secondary)' }}>
                  作弊策略：
                </span>
                <VizButton active={strategy === 'optimal'} onClick={() => handleParamReset(() => setStrategy('optimal'))}>
                  最优 d=2 扰动（2 幸运根）
                </VizButton>
                <VizButton active={strategy === 'constant'} onClick={() => handleParamReset(() => setStrategy('constant'))}>
                  常数平移（无根）
                </VizButton>
              </div>
            )}
          </div>

          {role === 'cheater' && (
            <div className="max-w-xs">
              <VizSlider
                label="初始篡改偏差 δ (mod p)"
                value={Math.min(tamperDelta, p - 1)}
                min={1}
                max={Math.min(10, p - 1)}
                displayValue={`+${mod(tamperDelta, p) || 1}`}
                onChange={(val) => handleParamReset(() => setTamperDelta(val))}
              />
            </div>
          )}
        </div>

        {/* Claim header */}
        <div
          className="rounded-xl border p-3 flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="space-y-0.5">
            <div className="font-mono-code text-[0.82rem] font-bold" style={{ color: 'var(--text-ink)' }}>
              {preset.formula} (mod {p})，单变量最大度数 d = {preset.maxDeg}，变量数 n = 3
            </div>
            <div className="text-[0.76rem]" style={{ color: 'var(--text-secondary)' }}>
              {role === 'cheater' && strategy === 'optimal'
                ? '最优作弊策略：误差多项式 eᵢ(X) = Δᵢ · 14⁻¹ · (X−2)(X−5) mod p，在 rᵢ ∈ {2, 5} 处恰好撞上真值！'
                : role === 'cheater'
                  ? '朴素作弊策略：每轮只加常数 Δᵢ · 2⁻¹ mod p，无幸运根，偏差必然一路暴露到终点。'
                  : '诚实证明者每轮发送精确部分和多项式 sᵢ(Xᵢ)，必然通过全部检查。'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="rounded-lg px-2.5 py-1.5 border text-center"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>
                真实总和 H
              </div>
              <div className="font-mono-code text-[0.95rem] font-bold" style={{ color: 'var(--accent-teal)' }}>
                {trace.trueH}
              </div>
            </div>
            <div
              className="rounded-lg px-2.5 py-1.5 border text-center"
              style={{
                backgroundColor: trace.claimedH === trace.trueH ? 'var(--accent-teal-soft)' : 'var(--accent-plum-soft)',
                borderColor: trace.claimedH === trace.trueH ? 'var(--accent-teal)' : 'var(--accent-plum)',
              }}
            >
              <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                声称总和 H′
              </div>
              <div
                className="font-mono-code text-[0.95rem] font-bold"
                style={{ color: trace.claimedH === trace.trueH ? 'var(--accent-teal)' : 'var(--accent-plum)' }}
              >
                {trace.claimedH}
              </div>
            </div>
          </div>
        </div>

        {/* Round-by-round Transcript */}
        <div className="space-y-2.5">
          {trace.rounds.map((rd, idx) => {
            const varName = `X${rd.round}`;
            const isCurrent = idx === trace.rounds.length - 1 && !trace.finished;
            const showCollisionMiniPlot = isCurrent || rd.delta !== 0;

            return (
              <div
                key={rd.round}
                className="rounded-xl border p-3.5 space-y-2.5 transition-all"
                style={{
                  backgroundColor: 'var(--bg-paper)',
                  borderColor: rd.gotLuckyHere
                    ? 'var(--accent-amber)'
                    : isCurrent
                      ? 'var(--accent-indigo)'
                      : 'var(--border-hairline)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono-code text-[0.72rem] font-bold px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: 'var(--accent-indigo-soft)',
                        color: 'var(--accent-indigo)',
                      }}
                    >
                      第 {rd.round} 轮
                    </span>
                    <span className="text-[0.8rem] font-semibold" style={{ color: 'var(--text-ink)' }}>
                      目标和 T{rd.round} = <span className="font-mono-code">{rd.target}</span>
                      {rd.delta !== 0 && (
                        <span className="ml-1.5 text-[0.74rem] font-normal" style={{ color: 'var(--accent-plum)' }}>
                          （与真值 {rd.trueTarget} 相差 Δ = {rd.delta}）
                        </span>
                      )}
                      {rd.delta === 0 && role === 'cheater' && (
                        <span className="ml-1.5 text-[0.74rem] font-normal" style={{ color: 'var(--accent-amber)' }}>
                          （已撞上幸运根，此后无需造假！）
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[0.74rem] font-mono-code">
                    <span style={{ color: rd.degOk ? 'var(--accent-teal)' : 'var(--accent-plum)' }}>
                      deg={rd.deg}≤2 {rd.degOk ? '✓' : '✗'}
                    </span>
                    <span style={{ color: rd.sumOk ? 'var(--accent-teal)' : 'var(--accent-plum)' }}>
                      g(0)+g(1)={rd.sum01}≡{rd.target} {rd.sumOk ? '✓' : '✗'}
                    </span>
                  </div>
                </div>

                {/* Polynomial expressions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[0.8rem]">
                  <div
                    className="rounded-lg px-2.5 py-1.5 border font-mono-code"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                  >
                    <span className="text-[0.72rem] block" style={{ color: 'var(--text-tertiary)' }}>
                      Prover 发送多项式：
                    </span>
                    <strong style={{ color: rd.delta !== 0 ? 'var(--accent-plum)' : 'var(--accent-teal)' }}>
                      g{rd.round}({varName}) = {formatPoly(rd.sentPoly, varName, p)}
                    </strong>
                  </div>
                  <div
                    className="rounded-lg px-2.5 py-1.5 border font-mono-code"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                  >
                    <span className="text-[0.72rem] block" style={{ color: 'var(--text-tertiary)' }}>
                      上帝视角 · 真实多项式：
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      s{rd.round}({varName}) = {formatPoly(rd.truePoly, varName, p)}
                    </span>
                  </div>
                </div>

                {/* Mini discrete collision plot when p <= 23 and cheating */}
                {showCollisionMiniPlot && p <= 23 && rd.delta !== 0 && (
                  <div
                    className="rounded-lg border px-2.5 py-2"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="text-[0.71rem] mb-1 flex justify-between" style={{ color: 'var(--text-tertiary)' }}>
                      <span>𝔽{subDigits(p)} 全域对比（点击选为 r{rd.round}）：假 g{rd.round}（梅红）vs 真 s{rd.round}（青色）</span>
                      <span>交点（幸运根）用琥珀圈标出</span>
                    </div>
                    <svg viewBox="0 0 560 72" className="w-full h-auto block" role="img" aria-label="假与真多项式求值对比">
                      {Array.from({ length: p }, (_, x) => {
                        const sx = 24 + (x / (p - 1)) * 512;
                        const gv = evalPoly(rd.sentPoly, x, p);
                        const tv = evalPoly(rd.truePoly, x, p);
                        const gy = 54 - (gv / (p - 1)) * 42;
                        const ty = 54 - (tv / (p - 1)) * 42;
                        const collide = gv === tv;
                        const isPicked = rd.chosenR === x;
                        return (
                          <g
                            key={x}
                            onClick={() => pickChallengeForRound(idx, x)}
                            style={{ cursor: 'pointer' }}
                          >
                            {isPicked && (
                              <line x1={sx} x2={sx} y1={4} y2={58} stroke="var(--accent-indigo)" strokeWidth={1.6} strokeDasharray="2 2" />
                            )}
                            {collide && (
                              <circle cx={sx} cy={ty} r={7.5} fill="none" stroke="var(--accent-amber)" strokeWidth={1.8} />
                            )}
                            <circle cx={sx} cy={ty} r={3.2} fill="var(--accent-teal)" />
                            <circle cx={sx} cy={gy} r={2.8} fill="var(--accent-plum)" opacity={collide ? 0.9 : 0.85} />
                            <text
                              x={sx}
                              y={67}
                              textAnchor="middle"
                              fontSize={8.5}
                              className="font-mono-code"
                              fontWeight={isPicked || collide ? 700 : 400}
                              fill={isPicked ? 'var(--accent-indigo)' : collide ? 'var(--accent-amber)' : 'var(--text-tertiary)'}
                            >
                              {x}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

                {/* Challenge controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <VizButton variant="primary" onClick={() => randomChallengeForRound(idx)}>
                      {rd.chosenR === null ? `随机抽 r${rd.round} ∈ 𝔽ₚ` : `重抽 r${rd.round}`}
                    </VizButton>
                    {role === 'cheater' && strategy === 'optimal' && rd.delta !== 0 && (
                      <>
                        <VizButton active={rd.chosenR === 2} onClick={() => pickChallengeForRound(idx, 2)}>
                          试填 r{rd.round} = 2（幸运根）
                        </VizButton>
                        <VizButton active={rd.chosenR === 5} onClick={() => pickChallengeForRound(idx, 5)}>
                          试填 r{rd.round} = 5（幸运根）
                        </VizButton>
                      </>
                    )}
                    <label className="inline-flex items-center gap-1 text-[0.76rem]" style={{ color: 'var(--text-secondary)' }}>
                      <span>指定:</span>
                      <input
                        type="number"
                        min={0}
                        max={p - 1}
                        value={rd.chosenR ?? ''}
                        placeholder="0"
                        onChange={(e) => {
                          const v = parseInt(e.target.value, 10);
                          if (!Number.isNaN(v)) pickChallengeForRound(idx, v);
                        }}
                        className="w-14 px-1.5 py-1 rounded-md border font-mono-code text-[0.78rem]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-ink)',
                        }}
                      />
                    </label>
                  </div>

                  {rd.chosenR !== null && (
                    <div className="text-[0.78rem] font-mono-code">
                      <span>
                        r{rd.round}={rd.chosenR} → g{rd.round}({rd.chosenR})={rd.sentAtR} vs s{rd.round}({rd.chosenR})=
                        {rd.trueAtR}{' '}
                      </span>
                      {rd.gotLuckyHere ? (
                        <strong style={{ color: 'var(--accent-amber)' }}>【撞上幸运根！逃过本轮】</strong>
                      ) : rd.stillLyingAfter ? (
                        <strong style={{ color: 'var(--accent-plum)' }}>【偏差延续 → 下一轮】</strong>
                      ) : (
                        <strong style={{ color: 'var(--accent-teal)' }}>【一致 ✓】</strong>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action row */}
        <div className="flex flex-wrap items-center gap-2">
          {!trace.finished && (
            <VizButton onClick={autoFinishRandom}>
              一键随机完成剩余 {3 - challenges.length} 轮
            </VizButton>
          )}
          <VizButton onClick={resetRounds} disabled={challenges.length === 0}>
            重置本局交互
          </VizButton>
          {activeRound && activeRound.chosenR === null && (
            <span className="text-[0.76rem]" style={{ color: 'var(--text-tertiary)' }}>
              等待 Verifier 为第 {activeRound.round} 轮抽取随机挑战 r{activeRound.round}…
            </span>
          )}
        </div>

        {/* Final Oracle Verdict */}
        {trace.finished && (
          <div
            className="rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3"
            style={{
              backgroundColor: !trace.accepted
                ? 'var(--accent-plum-soft)'
                : role === 'honest'
                  ? 'var(--accent-teal-soft)'
                  : 'var(--accent-amber-soft)',
              borderColor: !trace.accepted
                ? 'var(--accent-plum)'
                : role === 'honest'
                  ? 'var(--accent-teal)'
                  : 'var(--accent-amber)',
            }}
          >
            <div className="space-y-0.5">
              <div className="text-[0.78rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                最终单点预言机核验：g({challenges.join(', ')}) mod {p}
              </div>
              <div className="font-mono-code text-[0.86rem]" style={{ color: 'var(--text-ink)' }}>
                最终声明 g₃({challenges[2]}) = <strong>{trace.finalClaim}</strong> vs 真实值 g({challenges.join(',')}) ={' '}
                <strong>{trace.oracleVal}</strong>
              </div>
            </div>
            <div
              className="font-mono-code text-[0.95rem] font-bold px-3 py-1.5 rounded-lg"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: !trace.accepted
                  ? 'var(--accent-plum)'
                  : role === 'honest'
                    ? 'var(--accent-teal)'
                    : 'var(--accent-amber)',
              }}
            >
              {!trace.accepted
                ? 'REJECT · 抓获欺骗！'
                : role === 'honest'
                  ? 'ACCEPT · 诚实验证通过'
                  : 'ACCEPT · 作弊侥幸逃脱！'}
            </div>
          </div>
        )}

        {/* 1000-trial Monte Carlo */}
        <div
          className="rounded-xl border p-3.5 space-y-3"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[0.84rem] font-semibold" style={{ color: 'var(--text-ink)' }}>
                1000 次作弊抓包蒙特卡洛实验（𝔽{subDigits(p)} · {strategy === 'optimal' ? '最优 d=2 扰动' : '常数平移'}）
              </div>
              <div className="text-[0.75rem]" style={{ color: 'var(--text-secondary)' }}>
                真实独立执行 1000 局完整作弊 Sum-Check，验证实测抓包率始终稳定在理论下界 1 − nd/p 之上。
              </div>
            </div>
            <VizButton variant="primary" onClick={() => setMcSeed((s) => s + 1)}>
              运行 1000 次自动测试
            </VizButton>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <StatChip label="实测抓包率" value={`${(mcStats.rate * 100).toFixed(1)}% (${mcStats.caught}/1000)`} tone="teal" />
            <StatChip
              label="精确理论抓包率"
              value={`${(mcStats.exactCatchTheory * 100).toFixed(1)}%`}
              tone="indigo"
            />
            <StatChip
              label="SZ 下界 1 − nd/p"
              value={`${(mcStats.theoryBound * 100).toFixed(1)}%`}
              tone="amber"
            />
          </div>

          <div className="space-y-2">
            {[
              { label: '实测抓包率', pct: mcStats.rate * 100, color: 'var(--accent-teal)' },
              {
                label: strategy === 'optimal' ? '精确理论 (1 − 2/p)³' : '常数策略理论 100%',
                pct: mcStats.exactCatchTheory * 100,
                color: 'var(--accent-indigo)',
              },
              { label: `通用下界 1 − 6/${p}`, pct: mcStats.theoryBound * 100, color: 'var(--accent-amber)' },
            ].map((row) => (
              <div key={row.label} className="grid grid-cols-[150px_minmax(0,1fr)_52px] gap-2 items-center text-[0.75rem]">
                <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                  />
                </div>
                <span className="font-mono-code font-semibold text-right" style={{ color: 'var(--text-ink)' }}>
                  {row.pct.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>

          {mcStats.escaped > 0 && (
            <div className="text-[0.74rem] font-mono-code" style={{ color: 'var(--text-tertiary)' }}>
              逃脱分布（共 {mcStats.escaped} 次撞中幸运根）：第 1 轮 {mcStats.luckyByRound[0]} 次 · 第 2 轮{' '}
              {mcStats.luckyByRound[1]} 次 · 第 3 轮 {mcStats.luckyByRound[2]} 次
            </div>
          )}
        </div>
      </div>
    </VizCard>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Doubly-Efficient Debate / Interactive Bisection Game Tree               */
/* -------------------------------------------------------------------------- */

const DEBATE_MOD = 17;
const TRACE_LEN = 8;

function stepFn(x: number): number {
  return (x * x + 3) % DEBATE_MOD;
}

function buildTrueTrace(x0: number): number[] {
  const arr = [x0];
  for (let t = 0; t < TRACE_LEN; t++) {
    arr.push(stepFn(arr[t]));
  }
  return arr;
}

/**
 * Construct a plausible lying trace that diverges at exact step `lieStep`
 * and honestly iterates forward thereafter so every other step looks locally valid.
 * Offset is chosen so the final claim strictly disagrees with the true trace.
 */
function buildLyingTrace(trueTrace: number[], lieStep: number): { trace: number[]; delta: number } {
  const candidates = [3, 5, 2, 4, 6, 1, 7, 8, 9, 10, 11];
  for (const delta of candidates) {
    const arr = trueTrace.slice(0, lieStep);
    arr.push((trueTrace[lieStep] + delta) % DEBATE_MOD);
    for (let t = lieStep; t < TRACE_LEN; t++) {
      arr.push(stepFn(arr[t]));
    }
    if (arr[TRACE_LEN] !== trueTrace[TRACE_LEN]) {
      return { trace: arr, delta };
    }
  }
  // Fallback (unreachable mod 17)
  const fallback = [...trueTrace];
  fallback[lieStep] = (fallback[lieStep] + 1) % DEBATE_MOD;
  return { trace: fallback, delta: 1 };
}

interface BisectionStep {
  round: number;
  lo: number;
  hi: number;
  mid: number;
  valA: number;
  valB: number;
  agree: boolean;
  nextLo: number;
  nextHi: number;
}

const DebateGameTree: React.FC<{ caption?: string }> = ({ caption }) => {
  const [x0, setX0] = useState(8);
  const [mode, setMode] = useState<'a-honest' | 'b-honest' | 'both-honest'>('a-honest');
  const [lieStep, setLieStep] = useState(5);
  const [roundsDone, setRoundsDone] = useState(0);
  const [revealGodView, setRevealGodView] = useState(true);

  const sim = useMemo(() => {
    const trueTrace = buildTrueTrace(x0);
    const lying = buildLyingTrace(trueTrace, lieStep);

    const traceA = mode === 'b-honest' ? lying.trace : trueTrace;
    const traceB = mode === 'a-honest' ? lying.trace : trueTrace;

    const hasDispute = traceA[TRACE_LEN] !== traceB[TRACE_LEN];
    const allSteps: BisectionStep[] = [];

    if (hasDispute) {
      let lo = 0;
      let hi = TRACE_LEN;
      let round = 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        const valA = traceA[mid];
        const valB = traceB[mid];
        const agree = valA === valB;
        const nextLo = agree ? mid : lo;
        const nextHi = agree ? hi : mid;
        allSteps.push({ round, lo, hi, mid, valA, valB, agree, nextLo, nextHi });
        lo = nextLo;
        hi = nextHi;
        round++;
      }
    }

    const activeSteps = allSteps.slice(0, roundsDone);
    const currentLo = activeSteps.length > 0 ? activeSteps[activeSteps.length - 1].nextLo : 0;
    const currentHi = activeSteps.length > 0 ? activeSteps[activeSteps.length - 1].nextHi : TRACE_LEN;
    const isNarrowed = hasDispute && currentHi - currentLo === 1;
    const checkedNext = isNarrowed ? stepFn(traceA[currentLo]) : null;
    const aRight = checkedNext !== null && traceA[currentHi] === checkedNext;
    const bRight = checkedNext !== null && traceB[currentHi] === checkedNext;

    return {
      trueTrace,
      traceA,
      traceB,
      delta: lying.delta,
      hasDispute,
      allSteps,
      activeSteps,
      currentLo,
      currentHi,
      isNarrowed,
      checkedNext,
      aRight,
      bRight,
    };
  }, [x0, mode, lieStep, roundsDone]);

  const reset = () => setRoundsDone(0);

  const handleChange = (fn: () => void) => {
    fn();
    setRoundsDone(0);
  };

  // Trajectory ribbon SVG geometry
  const ribW = 680;
  const ribH = 178;
  const ribPadL = 62;
  const ribPadR = 28;
  const ribStepX = (ribW - ribPadL - ribPadR) / TRACE_LEN;
  const nodeX = (t: number) => ribPadL + t * ribStepX;
  const yA = 58;
  const yB = 122;

  // Binary decision tree layout
  const treeW = 680;
  const treeH = 228;
  const levels = [
    [[0, 8]],
    [
      [0, 4],
      [4, 8],
    ],
    [
      [0, 2],
      [2, 4],
      [4, 6],
      [6, 8],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
    ],
  ];
  const levelYs = [28, 86, 144, 198];
  const treeNodePos = (lvl: number, idx: number) => {
    const count = levels[lvl].length;
    const padX = 44;
    const usableW = treeW - padX * 2;
    const x = padX + ((idx + 0.5) * usableW) / count;
    return { x, y: levelYs[lvl] };
  };

  // Visited intervals set for highlighting tree path
  const visitedIntervals = new Set<string>(['0-8']);
  const traversedEdges = new Set<string>();
  const probedMidByInterval = new Map<string, BisectionStep>();

  for (const st of sim.activeSteps) {
    const fromKey = `${st.lo}-${st.hi}`;
    const toKey = `${st.nextLo}-${st.nextHi}`;
    visitedIntervals.add(toKey);
    traversedEdges.add(`${fromKey}->${toKey}`);
    probedMidByInterval.set(fromKey, st);
  }

  return (
    <VizCard
      eyebrow="M5 · 交互实验 2"
      title="双高效辩论（Doubly-Efficient Debate）：交互二分抓包树"
      description="模拟模 17 迭代计算 xₜ₊₁ = (xₜ² + 3) mod 17（共 8 步）。即使撒谎 AI 伪造某步后“自洽地”往后演算，弱人类裁判也只需 log₂8 = 3 轮二分提问 + 1 步验算即可 100% 抓获撒谎者！"
      footer={
        caption ||
        '试试看：选定任意撒谎步骤 t_lie ∈ {1..8}，点击“执行下一轮二分”，观察争议区间如何从 [0,8] 瞬间收缩到单步转移 [t−1, t]；还可以切换“撒谎 A vs 诚实 B”验证协议对双方对称公平。'
      }
    >
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.8rem] font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
                辩手策略：
              </span>
              <VizButton active={mode === 'a-honest'} onClick={() => handleChange(() => setMode('a-honest'))}>
                诚实 A vs 撒谎 B
              </VizButton>
              <VizButton active={mode === 'b-honest'} onClick={() => handleChange(() => setMode('b-honest'))}>
                撒谎 A vs 诚实 B
              </VizButton>
              <VizButton active={mode === 'both-honest'} onClick={() => handleChange(() => setMode('both-honest'))}>
                双方诚实（无争议）
              </VizButton>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.78rem]" style={{ color: 'var(--text-secondary)' }}>
                起点 x₀：
              </span>
              {[8, 3, 0].map((v) => (
                <VizButton key={v} active={x0 === v} onClick={() => handleChange(() => setX0(v))}>
                  {v}
                </VizButton>
              ))}
            </div>
          </div>

          {mode !== 'both-honest' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[0.78rem] font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
                  撒谎位置 t_lie：
                </span>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
                  <VizButton
                    key={step}
                    active={lieStep === step}
                    onClick={() => handleChange(() => setLieStep(step))}
                  >
                    第{step}步
                  </VizButton>
                ))}
              </div>
              <VizButton active={revealGodView} onClick={() => setRevealGodView((v) => !v)}>
                {revealGodView ? '隐藏上帝视角' : '显示上帝视角'}
              </VizButton>
            </div>
          )}
        </div>

        {/* Step Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <VizButton
            variant="primary"
            disabled={!sim.hasDispute || roundsDone >= sim.allSteps.length}
            onClick={() => setRoundsDone((r) => Math.min(sim.allSteps.length, r + 1))}
          >
            {roundsDone === 0 ? '执行第 1 轮二分（问中点 m=4）' : `执行第 ${roundsDone + 1} 轮二分`}
          </VizButton>
          <VizButton
            disabled={!sim.hasDispute || roundsDone >= sim.allSteps.length}
            onClick={() => setRoundsDone(sim.allSteps.length)}
          >
            一键完成全部 3 轮
          </VizButton>
          <VizButton disabled={roundsDone === 0} onClick={reset}>
            重置
          </VizButton>
        </div>

        {/* StatChips */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          <StatChip
            label="当前争议区间"
            value={sim.hasDispute ? `[${sim.currentLo}, ${sim.currentHi}]` : '无争议'}
            tone={sim.isNarrowed ? 'teal' : 'indigo'}
          />
          <StatChip
            label="已进行二分轮数"
            value={sim.hasDispute ? `${roundsDone} / 3 (log₂8)` : '0 轮'}
            tone="neutral"
          />
          <StatChip
            label="弱裁判验算代价"
            value={sim.isNarrowed ? '1 步 (vs 8 步)' : '待缩小至单步'}
            tone="amber"
          />
          <StatChip
            label="裁判判决"
            value={
              !sim.hasDispute
                ? '双方一致 · 接受'
                : !sim.isNarrowed
                  ? '辩论进行中…'
                  : sim.aRight
                    ? 'A 胜 · 抓获 B 撒谎!'
                    : 'B 胜 · 抓获 A 撒谎!'
            }
            tone={!sim.hasDispute || sim.isNarrowed ? 'teal' : 'plum'}
          />
        </div>

        {/* 1. Trajectory Ribbon SVG */}
        <div
          className="rounded-xl border p-2.5"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 text-[0.75rem]">
            <span className="font-semibold" style={{ color: 'var(--text-ink)' }}>
              计算轨迹对比：xₜ₊₁ = (xₜ² + 3) mod 17（已知起点 x₀ = {x0}）
            </span>
            <span className="font-mono-code" style={{ color: 'var(--text-tertiary)' }}>
              终点声称：A={sim.traceA[TRACE_LEN]} vs B={sim.traceB[TRACE_LEN]}
            </span>
          </div>

          <svg viewBox={`0 0 ${ribW} ${ribH}`} className="w-full h-auto block" role="img" aria-label="两条计算轨迹二分缩圈图">
            {/* Active interval band */}
            {sim.hasDispute && (
              <rect
                x={nodeX(sim.currentLo) - 18}
                y={18}
                width={nodeX(sim.currentHi) - nodeX(sim.currentLo) + 36}
                height={140}
                rx={12}
                fill="var(--accent-indigo-soft)"
                stroke="var(--accent-indigo)"
                strokeWidth={1.3}
                strokeDasharray={sim.isNarrowed ? undefined : '5 3'}
                opacity={0.78}
              />
            )}

            {/* Labels */}
            <text x={14} y={yA + 4} fontSize={11} fontWeight={700} fill="var(--text-ink)">
              AI-A
            </text>
            <text x={14} y={yB + 4} fontSize={11} fontWeight={700} fill="var(--text-ink)">
              AI-B
            </text>

            {/* Step index header */}
            {Array.from({ length: TRACE_LEN + 1 }, (_, t) => (
              <text
                key={`hdr-${t}`}
                x={nodeX(t)}
                y={30}
                textAnchor="middle"
                fontSize={9.5}
                className="font-mono-code"
                fill="var(--text-tertiary)"
              >
                x{t}
              </text>
            ))}

            {/* Transitions */}
            {Array.from({ length: TRACE_LEN }, (_, t) => {
              const stepNum = t + 1;
              const inBand = !sim.hasDispute || (t >= sim.currentLo && t + 1 <= sim.currentHi);
              const isLieEdge =
                mode !== 'both-honest' && stepNum === lieStep && (revealGodView || sim.isNarrowed);
              const aLie = isLieEdge && mode === 'b-honest';
              const bLie = isLieEdge && mode === 'a-honest';

              return (
                <g key={`seg-${t}`} opacity={inBand ? 1 : 0.28}>
                  <line
                    x1={nodeX(t) + 14}
                    y1={yA}
                    x2={nodeX(t + 1) - 14}
                    y2={yA}
                    stroke={aLie ? 'var(--accent-plum)' : 'var(--border-strong)'}
                    strokeWidth={aLie ? 3 : 1.5}
                  />
                  <line
                    x1={nodeX(t) + 14}
                    y1={yB}
                    x2={nodeX(t + 1) - 14}
                    y2={yB}
                    stroke={bLie ? 'var(--accent-plum)' : 'var(--border-strong)'}
                    strokeWidth={bLie ? 3 : 1.5}
                  />
                  {isLieEdge && (
                    <text
                      x={(nodeX(t) + nodeX(t + 1)) / 2}
                      y={aLie ? yA - 18 : yB + 26}
                      textAnchor="middle"
                      fontSize={8.8}
                      fontWeight={700}
                      fill="var(--accent-plum)"
                    >
                      篡改!
                    </text>
                  )}
                </g>
              );
            })}

            {/* Probed mid vertical markers */}
            {sim.activeSteps.map((st) => (
              <line
                key={`probe-${st.round}`}
                x1={nodeX(st.mid)}
                x2={nodeX(st.mid)}
                y1={yA - 20}
                y2={yB + 20}
                stroke={st.agree ? 'var(--accent-teal)' : 'var(--accent-amber)'}
                strokeWidth={1.3}
                strokeDasharray="3 2"
                opacity={0.75}
              />
            ))}

            {/* Nodes */}
            {Array.from({ length: TRACE_LEN + 1 }, (_, t) => {
              const aVal = sim.traceA[t];
              const bVal = sim.traceB[t];
              const isEndpoint = t === 0 || t === TRACE_LEN;
              const wasProbed = sim.activeSteps.some((st) => st.mid === t);
              const showValue = revealGodView || isEndpoint || wasProbed || (sim.isNarrowed && (t === sim.currentLo || t === sim.currentHi));
              const inBand = !sim.hasDispute || (t >= sim.currentLo && t <= sim.currentHi);
              const same = aVal === bVal;

              const strokeColor = !showValue
                ? 'var(--border-strong)'
                : same
                  ? 'var(--accent-teal)'
                  : 'var(--accent-plum)';

              return (
                <g key={`nd-${t}`} opacity={inBand ? 1 : 0.32}>
                  {/* A node */}
                  <circle cx={nodeX(t)} cy={yA} r={14} fill="var(--bg-surface)" stroke={strokeColor} strokeWidth={wasProbed || isEndpoint ? 2.2 : 1.4} />
                  <text
                    x={nodeX(t)}
                    y={yA + 4}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={700}
                    className="font-mono-code"
                    fill={showValue ? 'var(--text-ink)' : 'var(--text-tertiary)'}
                  >
                    {showValue ? aVal : '?'}
                  </text>

                  {/* B node */}
                  <circle cx={nodeX(t)} cy={yB} r={14} fill="var(--bg-surface)" stroke={strokeColor} strokeWidth={wasProbed || isEndpoint ? 2.2 : 1.4} />
                  <text
                    x={nodeX(t)}
                    y={yB + 4}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={700}
                    className="font-mono-code"
                    fill={showValue ? 'var(--text-ink)' : 'var(--text-tertiary)'}
                  >
                    {showValue ? bVal : '?'}
                  </text>

                  {/* Mid badge */}
                  {wasProbed && (
                    <text
                      x={nodeX(t)}
                      y={(yA + yB) / 2 + 3.5}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={700}
                      fill={same ? 'var(--accent-teal)' : 'var(--accent-amber)'}
                    >
                      {same ? '相同→右' : '分歧→左'}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Single-step Judge Verification Banner */}
        {sim.isNarrowed && (
          <div
            className="rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--accent-teal-soft)', borderColor: 'var(--accent-teal)' }}
          >
            <div className="space-y-0.5 text-[0.82rem]">
              <div className="font-semibold" style={{ color: 'var(--text-ink)' }}>
                争议已锁定到单步转移 [{sim.currentLo} → {sim.currentHi}]（仅耗费 3 轮二分提问！）
              </div>
              <div className="font-mono-code text-[0.8rem]" style={{ color: 'var(--text-secondary)' }}>
                弱裁判只验算一步：f(x{sim.currentLo}) = ({sim.traceA[sim.currentLo]}² + 3) mod 17 ={' '}
                <strong style={{ color: 'var(--accent-teal)' }}>{sim.checkedNext}</strong> ｜ A 报{' '}
                <strong style={{ color: sim.aRight ? 'var(--accent-teal)' : 'var(--accent-plum)' }}>
                  {sim.traceA[sim.currentHi]} {sim.aRight ? '✓' : '✗'}
                </strong>{' '}
                ｜ B 报{' '}
                <strong style={{ color: sim.bRight ? 'var(--accent-teal)' : 'var(--accent-plum)' }}>
                  {sim.traceB[sim.currentHi]} {sim.bRight ? '✓' : '✗'}
                </strong>
              </div>
            </div>
            <span
              className="px-3 py-1 rounded-lg font-mono-code text-[0.85rem] font-bold"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-teal)' }}
            >
              {sim.aRight ? '判 A 胜 / 抓获 B' : '判 B 胜 / 抓获 A'}
            </span>
          </div>
        )}

        {/* 2. Binary Bisection Game Tree SVG */}
        <div
          className="rounded-xl border p-2.5"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="px-1 pb-1 text-[0.76rem] font-semibold" style={{ color: 'var(--text-ink)' }}>
            二分辩论决策树（深度 = log₂8 = 3，共 8 个单步叶子）
          </div>
          <svg viewBox={`0 0 ${treeW} ${treeH}`} className="w-full h-auto block" role="img" aria-label="交互二分决策树">
            {/* Edges */}
            {[0, 1, 2].map((lvl) =>
              levels[lvl].map(([lo, hi], idx) => {
                const parent = treeNodePos(lvl, idx);
                const leftChild = treeNodePos(lvl + 1, idx * 2);
                const rightChild = treeNodePos(lvl + 1, idx * 2 + 1);
                const mid = (lo + hi) >> 1;
                const pKey = `${lo}-${hi}`;
                const lKey = `${lo}-${mid}`;
                const rKey = `${mid}-${hi}`;
                const lActive = traversedEdges.has(`${pKey}->${lKey}`);
                const rActive = traversedEdges.has(`${pKey}->${rKey}`);

                return (
                  <g key={`e-${pKey}`}>
                    <line
                      x1={parent.x}
                      y1={parent.y + 13}
                      x2={leftChild.x}
                      y2={leftChild.y - 13}
                      stroke={lActive ? 'var(--accent-indigo)' : 'var(--border-hairline)'}
                      strokeWidth={lActive ? 2.6 : 1.1}
                    />
                    <line
                      x1={parent.x}
                      y1={parent.y + 13}
                      x2={rightChild.x}
                      y2={rightChild.y - 13}
                      stroke={rActive ? 'var(--accent-indigo)' : 'var(--border-hairline)'}
                      strokeWidth={rActive ? 2.6 : 1.1}
                    />
                    {lActive && (
                      <text
                        x={(parent.x + leftChild.x) / 2 - 12}
                        y={(parent.y + leftChild.y) / 2}
                        fontSize={8.5}
                        fontWeight={700}
                        fill="var(--accent-amber)"
                        textAnchor="end"
                      >
                        A≠B
                      </text>
                    )}
                    {rActive && (
                      <text
                        x={(parent.x + rightChild.x) / 2 + 12}
                        y={(parent.y + rightChild.y) / 2}
                        fontSize={8.5}
                        fontWeight={700}
                        fill="var(--accent-teal)"
                        textAnchor="start"
                      >
                        A=B
                      </text>
                    )}
                  </g>
                );
              })
            )}

            {/* Nodes */}
            {levels.map((row, lvl) =>
              row.map(([lo, hi], idx) => {
                const pos = treeNodePos(lvl, idx);
                const key = `${lo}-${hi}`;
                const isVisited = visitedIntervals.has(key);
                const isCurrent = sim.hasDispute && lo === sim.currentLo && hi === sim.currentHi;
                const isLeafCaught = lvl === 3 && isCurrent && sim.isNarrowed;
                const isTrueLieLeaf = lvl === 3 && mode !== 'both-honest' && hi === lieStep && revealGodView;
                const midInfo = probedMidByInterval.get(key);
                const w = lvl === 3 ? 52 : lvl === 2 ? 60 : 74;

                return (
                  <g key={`tn-${key}`} opacity={isVisited || isTrueLieLeaf ? 1 : 0.42}>
                    <rect
                      x={pos.x - w / 2}
                      y={pos.y - 13}
                      width={w}
                      height={26}
                      rx={7}
                      fill={
                        isLeafCaught
                          ? 'var(--accent-teal)'
                          : isCurrent
                            ? 'var(--accent-indigo)'
                            : isVisited
                              ? 'var(--accent-indigo-soft)'
                              : isTrueLieLeaf
                                ? 'var(--accent-plum-soft)'
                                : 'var(--bg-surface)'
                      }
                      stroke={
                        isLeafCaught
                          ? 'var(--accent-teal)'
                          : isTrueLieLeaf
                            ? 'var(--accent-plum)'
                            : isVisited
                              ? 'var(--accent-indigo)'
                              : 'var(--border-strong)'
                      }
                      strokeWidth={isCurrent || isLeafCaught ? 2 : 1.1}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 3.5}
                      textAnchor="middle"
                      fontSize={lvl === 3 ? 9.5 : 10}
                      fontWeight={isVisited ? 700 : 500}
                      className="font-mono-code"
                      fill={isLeafCaught || isCurrent ? 'var(--bg-paper)' : 'var(--text-ink)'}
                    >
                      [{lo},{hi}]
                    </text>
                    {midInfo && (
                      <text
                        x={pos.x + w / 2 + 5}
                        y={pos.y + 3.5}
                        fontSize={8.5}
                        className="font-mono-code"
                        fill="var(--text-secondary)"
                      >
                        m={midInfo.mid}
                      </text>
                    )}
                    {isTrueLieLeaf && !isLeafCaught && (
                      <text
                        x={pos.x}
                        y={pos.y + 24}
                        textAnchor="middle"
                        fontSize={8}
                        fontWeight={700}
                        fill="var(--accent-plum)"
                      >
                        真谎步
                      </text>
                    )}
                  </g>
                );
              })
            )}
          </svg>
        </div>

        {/* Comparison Panel: Original Debate vs Doubly-Efficient Debate vs Lean 4 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div
            className="rounded-xl border p-3.5 space-y-2"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className="text-[10.5px] font-bold px-2 py-0.5 rounded"
                style={{ backgroundColor: 'var(--accent-amber-soft)', color: 'var(--accent-amber)' }}
              >
                原始 Debate
              </span>
              <span className="text-[0.74rem] font-medium" style={{ color: 'var(--text-tertiary)' }}>
                Irving et al. (2018) 🟢
              </span>
            </div>
            <div className="space-y-1 text-[0.76rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <div>
                <strong style={{ color: 'var(--text-ink)' }}>证明者算力：</strong>
                诚实者常需<strong>指数算力</strong>（遍历 <span className="font-mono-code">PSPACE</span> 博弈树）。
              </div>
              <div>
                <strong style={{ color: 'var(--text-ink)' }}>验证者开销：</strong>
                <strong>O(1) 步</strong> + <strong className="font-mono-code">log₂T</strong> 轮提问。
              </div>
              <div>
                <strong style={{ color: 'var(--accent-amber)' }}>核心瓶颈：</strong>
                缺乏高效诚实证明者保证，裁判易受修辞混淆误导。
              </div>
            </div>
          </div>

          <div
            className="rounded-xl border p-3.5 space-y-2"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className="text-[10.5px] font-bold px-2 py-0.5 rounded"
                style={{ backgroundColor: 'var(--accent-teal-soft)', color: 'var(--accent-teal)' }}
              >
                双高效辩论
              </span>
              <span className="text-[0.74rem] font-medium" style={{ color: 'var(--text-tertiary)' }}>
                Brown-Cohen et al. (2023) 🟢
              </span>
            </div>
            <div className="space-y-1 text-[0.76rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <div>
                <strong style={{ color: 'var(--text-ink)' }}>证明者算力：</strong>
                <strong>多项式诚实者</strong>即可高概率击溃指数级作弊者。
              </div>
              <div>
                <strong style={{ color: 'var(--text-ink)' }}>验证者开销：</strong>
                多对数级算力（结合 <strong>Sum-Check</strong> 算术化检查）。
              </div>
              <div>
                <strong style={{ color: 'var(--accent-teal)' }}>核心瓶颈：</strong>
                开放自然语言推演向严格有限域算术化的忠实编译缝隙。
              </div>
            </div>
          </div>

          <div
            className="rounded-xl border p-3.5 space-y-2"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-plum-soft) 45%, var(--bg-surface))',
              borderColor: 'color-mix(in srgb, var(--accent-plum) 35%, var(--border-hairline))',
            }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className="text-[10.5px] font-bold px-2 py-0.5 rounded"
                style={{ backgroundColor: 'var(--accent-plum-soft)', color: 'var(--accent-plum)' }}
              >
                2026 范式：Lean 4
              </span>
              <span className="text-[0.74rem] font-medium" style={{ color: 'var(--text-tertiary)' }}>
                P 时间绝对验证器 🟣
              </span>
            </div>
            <div className="space-y-1 text-[0.76rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <div>
                <strong style={{ color: 'var(--text-ink)' }}>证明者算力：</strong>
                AI 可无限试错搜索（非信任基，仅提交形式证明项）。
              </div>
              <div>
                <strong style={{ color: 'var(--text-ink)' }}>验证者开销：</strong>
                极小可信内核 <strong className="font-mono-code">P</strong> 时间<strong>零幻觉</strong>类型校验。
              </div>
              <div>
                <strong style={{ color: 'var(--accent-plum)' }}>新瓶颈：</strong>
                <strong>规范语义对齐</strong>——证明绝对匹配陈述，却未必忠实于人类数学原意！
              </div>
            </div>
          </div>
        </div>

        {/* Concrete scale strip */}
        <div
          className="rounded-lg border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[0.75rem] font-mono-code"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
        >
          <span>推理步数 T = 8 → 二分 3 轮 + 查 1 步</span>
          <span>T = 1,024 → 二分 10 轮 + 查 1 步</span>
          <span>T = 1,048,576 → 二分 20 轮 + 查 1 步</span>
        </div>
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'sum-check-protocol': SumCheckProtocol,
  'debate-game-tree': DebateGameTree,
};
