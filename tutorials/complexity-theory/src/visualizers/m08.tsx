import React, { useEffect, useMemo, useState } from 'react';
import { VizButton, VizCard, VizSlider, StatChip } from './ui';

// ============================================================================
// 1. bqp-grover — Grover 振幅放大二维几何旋转 + 经典/BBBV 对比
// ============================================================================

const GROVER_NS = [4, 5, 6, 7, 8, 10] as const;

const BqpGroverViz: React.FC<{ caption?: string }> = ({ caption }) => {
  const [nIdx, setNIdx] = useState(2); // default n = 6 -> N = 64
  const [k, setK] = useState(2);
  const [playing, setPlaying] = useState(false);

  const n = GROVER_NS[nIdx];
  const N = 1 << n;
  const alpha = Math.asin(1 / Math.sqrt(N)); // sin(α) = 1/√N
  const theta = 2 * alpha; // rotation per Grover step G = D O_w
  const kStar = Math.floor((Math.PI / 4) * Math.sqrt(N));
  const kMax = Math.floor((2 * Math.PI * Math.sqrt(N)) / 2); // floor(π √N)

  // Clamp k when N changes
  useEffect(() => {
    setK((prev) => Math.min(prev, kMax));
    setPlaying(false);
  }, [kMax]);

  // Auto-play timer
  useEffect(() => {
    if (!playing) return;
    const delayMs = N <= 64 ? 460 : N <= 256 ? 260 : 120;
    const timer = window.setInterval(() => {
      setK((prev) => {
        if (prev >= kMax) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delayMs);
    return () => window.clearInterval(timer);
  }, [playing, kMax, N]);

  const curAngle = ((2 * k + 1) / 2) * theta; // (2k+1)α
  const curAmpW = Math.sin(curAngle);
  const curAmpSPrime = Math.cos(curAngle);
  const curProb = curAmpW * curAmpW;
  const optProb = Math.pow(Math.sin(((2 * kStar + 1) / 2) * theta), 2);
  const prevAngle = k > 0 ? ((2 * (k - 1) + 1) / 2) * theta : alpha;
  const reflAngle = -prevAngle; // O_w reflects across |s'⟩ axis
  const isOvershot = k > kStar && curProb < optProb - 0.05;
  const isNearOptimal = k === kStar;

  // Classic vs Quantum metrics
  const classicExp = N / 2;
  const bbbvScale = Math.sqrt(N);
  const speedup = kStar > 0 ? classicExp / kStar : 1;

  // Left SVG: 2D Invariant Subspace Unit Circle
  const circleSvg = (() => {
    const W = 320;
    const H = 310;
    const cx = 160;
    const cy = 158;
    const R = 108;

    const pt = (ang: number, scale = 1) => ({
      x: cx + Math.cos(ang) * R * scale,
      y: cy - Math.sin(ang) * R * scale,
    });

    const pS = pt(alpha);
    const pCur = pt(curAngle);
    const pPrev = pt(prevAngle);
    const pRefl = pt(reflAngle);

    // Draw angle arc from 0 to curAngle (clamped visually modulo 2π if needed)
    const arcAng = curAngle % (2 * Math.PI);
    const arcR = 30;
    const arcLarge = arcAng > Math.PI ? 1 : 0;
    const arcEnd = pt(arcAng, arcR / R);
    const arcPath =
      arcAng > 0.02
        ? `M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${arcLarge} 0 ${arcEnd.x.toFixed(1)} ${arcEnd.y.toFixed(1)}`
        : '';

    // Diffusion axis line extending through |s⟩ and -|s⟩
    const diffPos = pt(alpha, 1.18);
    const diffNeg = pt(alpha + Math.PI, 1.18);

    // Small step arc from prev to cur (or refl to cur)
    const stepArcR = 56;
    const sStart = pt(prevAngle, stepArcR / R);
    const sEnd = pt(curAngle, stepArcR / R);

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
        <defs>
          <marker id="gr-arrow-cur" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-indigo)" />
          </marker>
          <marker id="gr-arrow-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M 0 1 L 6 3.5 L 0 6 z" fill="var(--accent-teal)" />
          </marker>
          <marker id="gr-arrow-refl" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M 0 1 L 6 3.5 L 0 6 z" fill="var(--accent-amber)" />
          </marker>
        </defs>

        {/* Subtle quadrant shading for |w⟩ amplitude >= 0 */}
        <circle
          cx={cx}
          cy={cy}
          r={R}
          fill="color-mix(in srgb, var(--bg-muted) 45%, transparent)"
          stroke="var(--border-strong)"
          strokeWidth="1.2"
        />

        {/* Axes */}
        <line x1={cx - R - 26} y1={cy} x2={cx + R + 28} y2={cy} stroke="var(--border-strong)" strokeWidth="1.1" />
        <line x1={cx} y1={cy - R - 24} x2={cx} y2={cy + R + 24} stroke="var(--border-strong)" strokeWidth="1.1" />
        <text x={cx + R + 32} y={cy + 4} fontSize="11" fontWeight="700" fill="var(--text-secondary)">
          |s′⟩
        </text>
        <text x={cx} y={cy - R - 30} fontSize="11" fontWeight="700" fill="var(--accent-plum)" textAnchor="middle">
          |w⟩（目标解）
        </text>
        <text x={cx - R - 28} y={cy + 4} fontSize="9.5" fill="var(--text-tertiary)" textAnchor="end">
          −|s′⟩
        </text>
        <text x={cx} y={cy + R + 36} fontSize="9.5" fill="var(--text-tertiary)" textAnchor="middle">
          −|w⟩
        </text>

        {/* Diffusion D reflection axis (through |s⟩) */}
        <line
          x1={diffNeg.x}
          y1={diffNeg.y}
          x2={diffPos.x}
          y2={diffPos.y}
          stroke="var(--accent-teal)"
          strokeOpacity="0.32"
          strokeWidth="1.1"
          strokeDasharray="3 4"
        />

        {/* Cumulative angle arc */}
        {arcPath && (
          <path d={arcPath} fill="none" stroke="var(--accent-indigo)" strokeOpacity="0.65" strokeWidth="1.6" />
        )}
        <text
          x={cx + Math.cos(arcAng / 2) * 44}
          y={cy - Math.sin(arcAng / 2) * 44 + 3}
          fontSize="9"
          fill="var(--accent-indigo)"
          textAnchor="middle"
          fontWeight="600"
        >
          {((curAngle * 180) / Math.PI).toFixed(0)}°
        </text>

        {/* Step rotation hint arc from ψ_{k-1} to ψ_k */}
        {k > 0 && (
          <path
            d={`M ${sStart.x.toFixed(1)} ${sStart.y.toFixed(1)} A ${stepArcR} ${stepArcR} 0 0 0 ${sEnd.x.toFixed(1)} ${sEnd.y.toFixed(1)}`}
            fill="none"
            stroke="var(--accent-plum)"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeDasharray="2.5 2.5"
          />
        )}

        {/* Projection drop line showing sin((2k+1)α) = amplitude on |w⟩ */}
        <line
          x1={pCur.x}
          y1={pCur.y}
          x2={pCur.x}
          y2={cy}
          stroke="var(--accent-plum)"
          strokeWidth="1.6"
          strokeDasharray="3 3"
        />
        <line
          x1={pCur.x}
          y1={pCur.y}
          x2={cx}
          y2={pCur.y}
          stroke="var(--accent-plum)"
          strokeOpacity="0.45"
          strokeWidth="1.1"
          strokeDasharray="2 3"
        />
        {/* Highlighted |w⟩ projection on vertical axis */}
        <line x1={cx} y1={cy} x2={cx} y2={pCur.y} stroke="var(--accent-plum)" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.7" />

        {/* Dashed previous vector ψ_{k-1} when k > 0 */}
        {k > 0 && (
          <line
            x1={cx}
            y1={cy}
            x2={pPrev.x}
            y2={pPrev.y}
            stroke="var(--text-tertiary)"
            strokeWidth="1.3"
            strokeDasharray="4 3"
          />
        )}

        {/* Dashed oracle-reflected vector O_w ψ_{k-1} (or preview O_w|s⟩ at k=0) */}
        <line
          x1={cx}
          y1={cy}
          x2={pRefl.x}
          y2={pRefl.y}
          stroke="var(--accent-amber)"
          strokeWidth="1.8"
          strokeDasharray="5 3"
          markerEnd="url(#gr-arrow-refl)"
        />
        <text
          x={pRefl.x + (Math.cos(reflAngle) >= 0 ? 8 : -8)}
          y={pRefl.y + (Math.sin(reflAngle) >= 0 ? -6 : 13)}
          fontSize="9"
          fontWeight="600"
          fill="var(--accent-amber)"
          textAnchor={Math.cos(reflAngle) >= 0 ? 'start' : 'end'}
        >
          {k === 0 ? 'O_w|s⟩' : `O_w|ψ_${k - 1}⟩`}
        </text>

        {/* Initial vector |s⟩ */}
        <line
          x1={cx}
          y1={cy}
          x2={pS.x}
          y2={pS.y}
          stroke="var(--accent-teal)"
          strokeWidth="2"
          markerEnd="url(#gr-arrow-s)"
        />
        <text x={pS.x + 7} y={pS.y - 4} fontSize="9.5" fontWeight="700" fill="var(--accent-teal)">
          |s⟩
        </text>

        {/* Current state vector |ψ_k⟩ */}
        <line
          x1={cx}
          y1={cy}
          x2={pCur.x}
          y2={pCur.y}
          stroke="var(--accent-indigo)"
          strokeWidth="2.8"
          markerEnd="url(#gr-arrow-cur)"
        />
        <circle cx={pCur.x} cy={pCur.y} r="4.5" fill="var(--accent-indigo)" stroke="var(--bg-surface)" strokeWidth="1.5" />
        <text
          x={pCur.x + (Math.cos(curAngle) >= 0 ? 10 : -10)}
          y={pCur.y + (Math.sin(curAngle) >= 0 ? -8 : 14)}
          fontSize="10.2"
          fontWeight="700"
          fill="var(--accent-indigo)"
          textAnchor={Math.cos(curAngle) >= 0 ? 'start' : 'end'}
        >
          |ψ_{k}⟩
        </text>

        {/* Center dot */}
        <circle cx={cx} cy={cy} r="2.8" fill="var(--text-ink)" />

        {/* Amplitude readout at bottom */}
        <text x={cx} y={H - 8} fontSize="9.3" fill="var(--text-secondary)" textAnchor="middle">
          单步旋转角 θ = 2 arcsin(1/√{N}) = {((theta * 180) / Math.PI).toFixed(2)}° · 当前纵坐标 = {curAmpW.toFixed(3)}
        </text>
      </svg>
    );
  })();

  // Right SVG: Oscillation curve P(t) = sin^2((2t+1)/2 * θ)
  const curveSvg = (() => {
    const W = 400;
    const H = 310;
    const padL = 44;
    const padR = 16;
    const padT = 30;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xK = (stepVal: number) => padL + (kMax > 0 ? (stepVal / kMax) * plotW : 0);
    const yP = (p: number) => padT + plotH - p * plotH;

    // Smooth curve samples
    const samples = 140;
    const curvePts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * kMax;
      const p = Math.pow(Math.sin(((2 * t + 1) / 2) * theta), 2);
      curvePts.push(`${i === 0 ? 'M' : 'L'} ${xK(t).toFixed(1)} ${yP(p).toFixed(1)}`);
    }

    // Overshoot shaded band after k* up to where curve falls past first valley
    const firstZero = Math.min(kMax, Math.PI / theta - 0.5);
    const overshootX1 = xK(kStar);
    const overshootX2 = xK(firstZero);

    // X ticks
    const stepTick = kMax <= 16 ? 2 : kMax <= 36 ? 5 : kMax <= 64 ? 10 : 20;
    const xTicks: number[] = [];
    for (let t = 0; t <= kMax; t += stepTick) xTicks.push(t);

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
        {/* Overshoot danger zone shading */}
        <rect
          x={overshootX1}
          y={padT}
          width={Math.max(0, overshootX2 - overshootX1)}
          height={plotH}
          fill="var(--accent-plum)"
          fillOpacity={isOvershot ? 0.14 : 0.06}
        />
        <text
          x={(overshootX1 + overshootX2) / 2}
          y={padT + 14}
          fontSize="8.8"
          fontWeight="600"
          fill="var(--accent-plum)"
          textAnchor="middle"
        >
          转过头下降区
        </text>

        {/* Horizontal grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((pv) => (
          <g key={pv}>
            <line
              x1={padL}
              y1={yP(pv)}
              x2={padL + plotW}
              y2={yP(pv)}
              stroke={pv === 1 ? 'var(--border-strong)' : 'var(--border-hairline)'}
              strokeDasharray={pv === 0.5 || pv === 1 ? '4 3' : undefined}
              strokeWidth="1"
            />
            <text x={padL - 6} y={yP(pv) + 3.5} fontSize="9.5" fill="var(--text-tertiary)" textAnchor="end">
              {Math.round(pv * 100)}%
            </text>
          </g>
        ))}

        {/* X ticks */}
        {xTicks.map((t) => (
          <g key={t}>
            <line x1={xK(t)} y1={padT + plotH} x2={xK(t)} y2={padT + plotH + 4} stroke="var(--border-strong)" strokeWidth="1" />
            <text x={xK(t)} y={padT + plotH + 17} fontSize="9.5" fill="var(--text-tertiary)" textAnchor="middle">
              {t}
            </text>
          </g>
        ))}

        {/* Optimal k* vertical line */}
        <line
          x1={xK(kStar)}
          y1={padT - 8}
          x2={xK(kStar)}
          y2={padT + plotH}
          stroke="var(--accent-teal)"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <text x={xK(kStar)} y={padT - 12} fontSize="9.5" fontWeight="700" fill="var(--accent-teal)" textAnchor="middle">
          最优 k* = {kStar}
        </text>

        {/* Smooth probability curve */}
        <path d={curvePts.join(' ')} fill="none" stroke="var(--accent-indigo)" strokeWidth="2.3" />

        {/* Discrete step dots when N <= 256 so plot stays clean */}
        {kMax <= 56 &&
          Array.from({ length: kMax + 1 }, (_, i) => {
            const p = Math.pow(Math.sin(((2 * i + 1) / 2) * theta), 2);
            return (
              <circle
                key={i}
                cx={xK(i)}
                cy={yP(p)}
                r={i === k ? 5.5 : 2.2}
                fill={i === k ? (isOvershot ? 'var(--accent-plum)' : 'var(--accent-teal)') : 'var(--accent-indigo)'}
                fillOpacity={i === k ? 1 : 0.45}
                onClick={() => {
                  setPlaying(false);
                  setK(i);
                }}
                style={{ cursor: 'pointer' }}
              >
                <title>{`k=${i}: P(|w⟩) = ${(p * 100).toFixed(2)}%`}</title>
              </circle>
            );
          })}

        {/* Active vertical guide & big dot */}
        <line
          x1={xK(k)}
          y1={padT}
          x2={xK(k)}
          y2={padT + plotH}
          stroke={isOvershot ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
          strokeOpacity="0.35"
          strokeDasharray="3 3"
        />
        <circle
          cx={xK(k)}
          cy={yP(curProb)}
          r="6"
          fill={isOvershot ? 'var(--accent-plum)' : isNearOptimal ? 'var(--accent-teal)' : 'var(--accent-indigo)'}
          stroke="var(--bg-surface)"
          strokeWidth="2"
        />
        <text
          x={k > kMax * 0.78 ? xK(k) - 8 : xK(k) + 8}
          y={curProb > 0.85 ? yP(curProb) + 18 : yP(curProb) - 8}
          fontSize="10"
          fontWeight="700"
          fill={isOvershot ? 'var(--accent-plum)' : isNearOptimal ? 'var(--accent-teal)' : 'var(--accent-indigo)'}
          textAnchor={k > kMax * 0.78 ? 'end' : 'start'}
        >
          {(curProb * 100).toFixed(1)}%
        </text>

        <text x={padL + plotW / 2} y={H - 10} fontSize="10.2" fill="var(--text-secondary)" textAnchor="middle">
          迭代步数 k（曲线：P(k) = sin²((2k+1)θ/2)；点击圆点跳转）
        </text>
      </svg>
    );
  })();

  return (
    <VizCard
      eyebrow="Module 8 · 量子计算几何"
      title="Grover 振幅放大二维旋转 + 经典 / BBBV 下界对比"
      description="在由非目标均匀态 |s′⟩ 与目标态 |w⟩ 张成的二维不变平面内，每次 Grover 算子 G = D O_w 严格将状态旋转 θ = 2 arcsin(1/√N)。"
      footer={
        caption ||
        '试试看：先点“跳到最优 k*”感受 ≈99% 的命中峰，再连续点“单步 +1”——你会亲眼看到状态向量跨过 |w⟩ 轴后，多算反而把解转丢！'
      }
    >
      {/* Search space size buttons & slider */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className="text-[0.78rem] mr-1" style={{ color: 'var(--text-secondary)' }}>
          空间规模 N = 2ⁿ：
        </span>
        {GROVER_NS.map((nv, i) => (
          <VizButton
            key={nv}
            active={nIdx === i}
            onClick={() => {
              setPlaying(false);
              setNIdx(i);
            }}
          >
            n={nv} (N={1 << nv})
          </VizButton>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
        <VizSlider
          label="迭代步数 k"
          value={k}
          min={0}
          max={kMax}
          step={1}
          displayValue={`k = ${k} / ${kMax} (最优 k* = ${kStar})`}
          onChange={(v) => {
            setPlaying(false);
            setK(v);
          }}
        />
        <div className="flex flex-wrap items-end gap-2">
          <VizButton
            disabled={k <= 0}
            onClick={() => {
              setPlaying(false);
              setK((v) => Math.max(0, v - 1));
            }}
          >
            −1
          </VizButton>
          <VizButton
            disabled={k >= kMax}
            onClick={() => {
              setPlaying(false);
              setK((v) => Math.min(kMax, v + 1));
            }}
          >
            单步 +1
          </VizButton>
          <VizButton
            variant="primary"
            onClick={() => {
              setPlaying(false);
              setK(kStar);
            }}
          >
            跳到最优 k*={kStar}
          </VizButton>
          <VizButton onClick={() => setPlaying((p) => !p)}>
            {playing ? '暂停' : '自动播放'}
          </VizButton>
          <VizButton
            onClick={() => {
              setPlaying(false);
              setK(0);
            }}
          >
            重置
          </VizButton>
        </div>
      </div>

      {/* Overshoot warning */}
      {isOvershot && (
        <div
          className="mb-3 rounded-lg border px-3 py-2 text-[0.8rem] font-medium"
          style={{
            backgroundColor: 'var(--accent-plum-soft)',
            borderColor: 'color-mix(in srgb, var(--accent-plum) 35%, transparent)',
            color: 'var(--accent-plum)',
          }}
        >
          ⚠ 转过头了！当前步数 k={k} 超过最优峰 k*={kStar}，继续迭代反而把振幅旋离 |w⟩，命中概率已从 {(optProb * 100).toFixed(1)}% 跌至 {(curProb * 100).toFixed(1)}%！
        </div>
      )}

      {/* Side-by-side SVGs */}
      <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.15fr] gap-4 mb-4">
        <div
          className="rounded-xl border p-3"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[0.82rem] font-bold" style={{ color: 'var(--text-ink)' }}>
              二维不变子空间单位圆
            </span>
            <span className="font-mono-code text-[0.71rem]" style={{ color: 'var(--text-tertiary)' }}>
              (2k+1)θ/2 = {(((2 * k + 1) * theta) / 2 / Math.PI).toFixed(2)}π
            </span>
          </div>
          {circleSvg}
          <div className="flex flex-wrap gap-3 text-[0.7rem] mt-1 justify-center" style={{ color: 'var(--text-secondary)' }}>
            <span>
              <strong style={{ color: 'var(--accent-teal)' }}>━</strong> 初始 |s⟩
            </span>
            <span>
              <strong style={{ color: 'var(--accent-amber)' }}>╌</strong> Oracle 反射 O_w
            </span>
            <span>
              <strong style={{ color: 'var(--accent-indigo)' }}>━</strong> 当前 |ψ_{k}⟩
            </span>
            <span>
              <strong style={{ color: 'var(--accent-plum)' }}>━</strong> |w⟩ 振幅投影
            </span>
          </div>
        </div>

        <div
          className="rounded-xl border p-3"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[0.82rem] font-bold" style={{ color: 'var(--text-ink)' }}>
              命中概率振荡曲线 P(k) = sin²((2k+1)θ/2)
            </span>
            <span className="font-mono-code text-[0.71rem]" style={{ color: 'var(--accent-teal)' }}>
              峰值 ≈ {(optProb * 100).toFixed(2)}%
            </span>
          </div>
          {curveSvg}
          <div className="text-[0.7rem] text-center mt-1" style={{ color: 'var(--text-tertiary)' }}>
            振幅平方决定测量概率；周期约为 π√N/2 ≈ {((Math.PI / 2) * Math.sqrt(N)).toFixed(1)} 步，之后周期性回落与重峰。
          </div>
        </div>
      </div>

      {/* StatChips */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <StatChip
          label="Grover 步数 k / 最优 k*"
          value={`${k} / ${kStar}`}
          tone={isNearOptimal ? 'teal' : isOvershot ? 'plum' : 'indigo'}
        />
        <StatChip
          label="当前命中概率 P(|w⟩)"
          value={`${(curProb * 100).toFixed(2)}%`}
          tone={curProb >= 0.9 ? 'teal' : isOvershot ? 'plum' : 'indigo'}
        />
        <StatChip
          label="经典随机期望查询 N/2"
          value={`${classicExp.toLocaleString()} 次（加速 ≈${speedup.toFixed(1)}×）`}
          tone="amber"
        />
        <StatChip
          label="BBBV 理论下界标尺 Ω(√N)"
          value={`√N = ${bbbvScale.toFixed(1)} (π√N/4=${((Math.PI / 4) * bbbvScale).toFixed(1)})`}
          tone="neutral"
        />
      </div>

      <p className="text-[0.76rem] leading-relaxed m-0 mt-3" style={{ color: 'var(--text-tertiary)' }}>
        <strong>复杂性边界提示：</strong>BBBV 定理（1997）严格证明任何量子算法在无结构黑盒搜索中都无法突破 Ω(√N) 查询下界——因此 Grover 只带来平方加速而非指数加速，科学界普遍猜想 NP ⊈ BQP，量子计算机并不能直接破解 NP-Complete！
      </p>
    </VizCard>
  );
};

// ============================================================================
// 2. capstone-planner — 四大硬核 Capstone 毕业项目交互式规划器
// ============================================================================

interface CapstoneMilestone {
  id: string;
  phase: string;
  title: string;
  detail: string;
}

interface CapstoneRoute {
  id: 'arch' | 'oversight' | 'gap' | 'audit2026';
  shortLabel: string;
  title: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  hypothesis: string;
  baseline: string;
  formulaAnchors: string[];
  risks: string[];
  acceptance: string[];
  milestones: CapstoneMilestone[];
}

const CAPSTONE_ROUTES: CapstoneRoute[] = [
  {
    id: 'arch',
    shortLabel: '路线 A：架构边界实证',
    title: '路线 A：Transformer / SSM 架构边界与 CoT 跃迁实证',
    tagline: '连接 Module 2 (TC⁰ / NC¹) 与 Module 3 (SETH / KV-Cache 通信下界)',
    accent: 'var(--accent-indigo)',
    accentSoft: 'var(--accent-indigo-soft)',
    hypothesis:
      '固定常数深度、对数精度（log-precision）的标准 Transformer 在无 CoT 时无法外推求解 NC¹ 完全问题（如 S₅ 置换复合 / 括号深度），但引入与输入长度成多项式/线性比的 CoT 后可发生表达力相变，并受 KV-Cache 通信/显存下界约束。',
    baseline:
      '等参数量的 2–4 层标准 Causal Transformer、Linear-RNN/SSM（如 Mamba-style 简化门控线性循环）与带显式草稿纸（CoT）Transformer，统一在合成语言基准上训练。',
    formulaAnchors: [
      '无 CoT 常数深度自注意力 ⊆ uniform TC⁰（Merrill-Sabharwal 2023）',
      'CoT 步数 T(n) ⇒ T(n)-size 电路 / TIME(T(n))（Li et al. 2024）',
      'SETH 下 Attention 近似相变与 KV-Cache 空间下界 Ω(n)（基于 Index 通信归约）',
    ],
    risks: [
      '小长度训练区间内的“伪泛化”：模型可能记住查找表而非学到电路逻辑',
      '浮点数精度泄漏：BF16/FP32 在短序列下等效于超大整数精度，掩盖了理论对数精度假设',
      'CoT 长度与监督密度混淆：需控制相同 FLOPs 或明确拆分“深度”与“总计算量”',
    ],
    acceptance: [
      '提交 3 类任务（AC⁰ / TC⁰ / NC¹-hard，如 PARITY、MAJORITY、S₅ 字词问题）的长度外推热力图（训练 n≤32，测试 n∈[48,256]）',
      '定量测出 Attention 条目范数 / 熵随长度变化的相变曲线，对照理论边界给出解释',
      '附一份 1–2 页形式化证明/归约草稿，说明所测任务的最小所需电路深度或通信复杂度下界',
    ],
    milestones: [
      { id: 'a1', phase: '理论锚定', title: '选定 3 级任务层级（AC⁰ / TC⁰ / NC¹-hard）并完成归约校验', detail: '用 AI 对抗审校核查为何 S₅ 词问题或带括号布尔求值严格位于 NC¹（假设 TC⁰ ≠ NC¹）。' },
      { id: 'a2', phase: '实验实现', title: '搭建统一参数预算的 Transformer、SSM 与 CoT 对照实现', detail: '锁定词表、位置编码、精度与优化器，避免架构外混淆变量。' },
      { id: 'a3', phase: '实验实现', title: '构建长度外推评测集（In-Distribution 与 OOD 长度档位）', detail: '至少包含 n=16..256 的分层测试集，记录精确串准确率与逐步准确率。' },
      { id: 'a4', phase: '对抗核验', title: '进行精度消融实验（FP32 / BF16 / 模拟 log-precision 截断）', detail: '验证“理论对数精度限制”是否真实主导外推悬崖。' },
      { id: 'a5', phase: '对抗核验', title: '测量 KV-Cache / 单层注意力压缩后的通信瓶颈曲线', detail: '在固定隐维下限制状态容量，观察是否复现 Ω(n) Index/检索下界坍塌。' },
      { id: 'a6', phase: '报告验收', title: '撰写可复现实验报告与图表代码包（附 Seed 与失败案例分析）', detail: '明确区分“观察到理论预言的分离”与“优化失败导致的假阴性”。' },
    ],
  },
  {
    id: 'oversight',
    shortLabel: '路线 B：可扩展监督原型',
    title: '路线 B：可扩展监督与双高效交互辩论（Debate / Sum-Check）原型',
    tagline: '连接 Module 4 (Schwartz-Zippel)、Module 5 (IP / PCP / Debate) 与 RLVR',
    accent: 'var(--accent-teal)',
    accentSoft: 'var(--accent-teal-soft)',
    hypothesis:
      '当验证者算力受限于多项式/极小时间且无法独立求解复杂推理任务时，引入双模型对抗辩论（诚实 vs 欺骗 Prover）并结合 Sum-Check / 二分定位式交叉质询协议，可将“弱验证者误判率”显著压低至高于单模型自检与直觉投票基线。',
    baseline:
      '弱验证者直判（Zero-Shot / CoT 自检）、单轮多数投票（Majority@K）、以及不带质询结构的自由辩论（Free-Form Debate）。',
    formulaAnchors: [
      'Schwartz-Zippel 错误检出界：Pr[P(r)=Q(r)] ≤ d / |𝔽|',
      'Sum-Check 多轮健全性：每轮抓包误差 ≤ d / |𝔽|，总误差 ≤ vd / |𝔽|',
      'Doubly-Efficient Debate 树状二分定位（Irving et al. 2018 / Brown-Cohen et al. 2023）',
    ],
    risks: [
      'LLM 裁判的“修辞偏好（Obfuscation Bias）”压倒形式逻辑真值',
      '辩论轮次与上下文爆炸导致弱裁判丢失早期关键矛盾点',
      '欺骗者未能真正最大化对抗强度，产生虚高健全性假象（必须测试强红队 Prompt/微调！）',
    ],
    acceptance: [
      '实现一个含至少 2 个任务域的原型系统：（1）可严格算术化的玩具电路/多项式域（验证真实抓包率 vs d/|𝔽|）；（2）多步代码或数学推演自然语言域',
      '绘制“验证者误差率 vs 质询轮数 / 预算”对比曲线，显式优于 Majority@K 与自由辩论',
      '披露至少 3 类典型“欺骗者逃逸（Soundness Failure）”对抗样本并分析其对应理论漏洞',
    ],
    milestones: [
      { id: 'b1', phase: '理论锚定', title: '定义清晰的双高效交互协议规范（轮数、消息长度、验证预算）', detail: '对照 IP / Sum-Check 写出完备性与健全性目标公式。' },
      { id: 'b2', phase: '实验实现', title: '搭建有限域 / 合成推理测试bed 的精确 Sum-Check 辩论验证器', detail: '在已知真值环境下统计诚实 vs 欺骗 Prover 的实际抓包率。' },
      { id: 'b3', phase: '实验实现', title: '接入 LLM 裁判与对称随机化首/后手双边辩论框架', detail: '消除“先说话/后说话”位置偏置并严格限制裁判 Token 预算。' },
      { id: 'b4', phase: '对抗核验', title: '构建强红队欺骗者（刻意注入微小单步伪证 / 混淆论证）', detail: '检验二分追问是否能在 O(log T) 轮内精准钉死首个错误步骤。' },
      { id: 'b5', phase: '对抗核验', title: '完成与自检 / 多数投票基线的等算力公平对账', detail: '保证对比双方使用相同总调用 Token 或同等 FLOPs 成本。' },
      { id: 'b6', phase: '报告验收', title: '整理健全性故障分类学报告与可运行 Demo 脚本', detail: '讨论从理想有限域算术化到自然语言辩论之间的关键松弛缝隙。' },
    ],
  },
  {
    id: 'gap',
    shortLabel: '路线 C：统计-计算相变实验台',
    title: '路线 C：统计-计算相变与 SQ / 低次多项式边界实验台',
    tagline: '连接 Module 1 (随机 SAT 相变)、Module 6 (LPN / Planted Clique / SQ) 与 Module 7 (Kᵗ)',
    accent: 'var(--accent-amber)',
    accentSoft: 'var(--accent-amber-soft)',
    hypothesis:
      '在随机 k-SAT、Planted Clique 或带噪奇偶（LPN）问题族中，随着结构信噪比参数越过理论阈值，一阶梯度下降 / 统计查询（SQ）类算法与谱算法会呈现可测量的急剧性能悬崖——即便样本数已远超信息论可识别下界！',
    baseline:
      '谱方法 / 度数启发式（Planted Clique）、SGD/MLP 与线性探针（LPN/奇偶）、DPLL/WalkSAT 基准（随机 3-SAT），并对照理论信息论界与低次多项式阈值。',
    formulaAnchors: [
      'Planted Clique 相变：信息论 k ≈ 2 log₂ n vs 谱算法 k = Ω(√n)',
      'LPN 信息论样本界 O(n/(1−2η)²) vs BKW 次指数成本 2^{O(n/log n)}',
      'Parseval / SQ 维数界：∑ ĝ(S)² ≤ 1，超出 ±τ 的奇偶函数严格 < 1/τ²',
    ],
    risks: [
      '有限尺寸效应严重：小 n（如 n≤256）下 Planted Clique 的 2 log₂ n 与 √n 交叉重合，需合理选择参数与重标度',
      '随机种子方差过大，导致相变曲线平滑失真（至少需 20–50 次独立随机采样！）',
      '将 SGD 超参未调好误读为“根本 SQ 下界”（需做学习率、批大小与初始化扫描）',
    ],
    acceptance: [
      '复现至少 2 个经典统计-计算相变二维热力图（横轴参数、纵轴规模 n，颜色为多 seed 成功率或中位时间）',
      '在图上精确叠加理论解析阈值曲线（如 2 log₂ n、√n 或 α_d ≈ 4.267）并报告有限尺寸拟合误差',
      '完成一组与低次多项式 / 傅里叶相关谱对应的消融实验，验证 SGD 的“低阶频谱偏好（Spectral Bias）”现象',
    ],
    milestones: [
      { id: 'c1', phase: '理论锚定', title: '选定 2 个主攻模型（Planted Clique / LPN / 随机 3-SAT 任二）', detail: '精确推导并记录各自的信息论界与已知最佳多项式算法阈值公式。' },
      { id: 'c2', phase: '实验实现', title: '编写可复现、确定性 Seed 的批量实例生成器与并发评测脚本', detail: '支持参数网格扫描与中间结果 JSON/Parquet 缓存。' },
      { id: 'c3', phase: '实验实现', title: '实现对照求解器（如度/谱算法、DPLL、SGD 神经网络与 BKW 简化版）', detail: '校准运行时间预算与早停条件，防止长尾死锁。' },
      { id: 'c4', phase: '对抗核验', title: '执行 ≥30 seeds 的网格扫描与 SGD 超参稳健性排查', detail: '确认性能断崖不是学习率或 batch size 选择不当导致的假象。' },
      { id: 'c5', phase: '对抗核验', title: '计算有限尺寸标度（Finite-Size Scaling）与傅里叶能量衰减诊断', detail: '比较实测经验相变点随规模 n 增大向理论阈值收敛的速度。' },
      { id: 'c6', phase: '报告验收', title: '打包可交互相图 Notebook / 网页报告与“工程启示”短评', detail: '将实验结果映射到 AI 训练中的“涌现悬崖”与不可学习性辩论。' },
    ],
  },
  {
    id: 'audit2026',
    shortLabel: '路线 D：2026 前沿拆解与 Lean 审计',
    title: '路线 D：2026 前沿证明拆解与 Lean 4 规范审计',
    tagline: '连接 M3 (TR26-347 / 3SUM)、M4 (VP ≠ VNP / ω = 9/4) 与 Lean 4 语义对齐审校',
    accent: 'var(--accent-plum)',
    accentSoft: 'var(--accent-plum-soft)',
    hypothesis:
      '即使定理通过 Lean 4 内核 P 时间零幻觉校验，科研可信度仍决定于“人类数学原意 ⇔ 顶层 Lean 声明签名”的规范语义对齐与银河系常数的现实核算；通过对一篇 2026 关键突破做逐引理拆解或规范审计，可精确区分 🔵 多方独立确认与 🟣 尚待人工评审的真实边界。',
    baseline:
      '三选一主攻方向：（1）Mazor–Pass ECCC TR26-347 初等 GIR 2^{o(n)} #3-SAT 拆解；（2）Lovett / Karingula 简化版 3SUM 薄矩阵乘积（O(n^{1.9992})）；（3）anthropics/formal-math 或 openai/math 顶层 Lean 4 规范对齐审计。',
    formulaAnchors: [
      'ETH/SETH 证伪（🔵）：2^{o(n)} #3-SAT 算法，Mazor–Pass TR26-347 GIR 银河系门槛 n > 10¹⁰⁸',
      '3SUM / APSP 破界（🔵）：改造 Schönhage 10-乘法恒等式的薄矩阵乘积，O(n^{1.9992}) / O(n^{2.9995})',
      'VP ≠ VNP 与 ω = 9/4（🟣）：anthropics/formal-math m^{Ω((log m)^{1/3})} 与 openai/math exp(Ω((log n)^{5/4})) 顶层签名核验',
    ],
    risks: [
      '规范语义漂移（Specification Drift）：Lean 编译通过但顶层定义偷偷排除了退化情形或改变特征域 / 量化顺序',
      '误读银河系常数：把渐近 2^{o(n)} 或 n > 10¹⁰⁸ / 维数 > 2¹⁰⁴⁰⁰ 的理论破界误宣传为“现实工程已破解”',
      '隐藏公理 / 工程捷径：未扫描 `#print axioms` 输出中的非标准公理、未审查 `sorryAx` 或 `Lean.ofReduceBool` 等信任基扩张',
    ],
    acceptance: [
      '提交一份完整的依赖图与引理拆解文档（覆盖 GIR 归约链、3SUM 薄矩阵乘积张量恒等式或 Lean 顶层定理 DAG）',
      '若选 Lean 审计：附 `#print axioms` 全量日志与逐字段“形式签名 vs 教材标准定义”对照核验表，显式标注 ≥3 处易出错语义边界',
      '若选算法拆解：附 Python/Julia 玩具规模数值验证脚本与显式常数/指数交叉点估算（对照 2026.12 四级确定性标尺定级）',
    ],
    milestones: [
      { id: 'd1', phase: '标靶锁定', title: '三选一锁定主攻目标（TR26-347 GIR / Lovett 3SUM / Lean 4 仓库审计）', detail: '对照 2026.12 四级确定性标尺明确当前目标属于 🔵 还是 🟣，并登记精确版本号/commit hash。' },
      { id: 'd2', phase: '依赖测绘', title: '绘制主定理顶层陈述与核心辅助引理依赖 DAG', detail: '定位关键瓶颈步骤（如稀疏化常数、10-乘法张量分解或 Valiant 类定义封装）。' },
      { id: 'd3', phase: '实证核验', title: '运行 `#print axioms` / 复现玩具规模薄矩阵乘积或 GIR 查询原型', detail: '对 Lean 仓库检查无 `sorry` 与额外信任公理；对算法路线在小维度上验证恒等式精确成立。' },
      { id: 'd4', phase: '语义审计', title: '完成“形式化陈述 vs 经典教材定义”逐项对齐核查表', detail: '重点检查域特征（如 char=2 陷阱）、量词顺序、均匀/非均匀限制与常数隐含条件。' },
      { id: 'd5', phase: '边界核算', title: '量化银河系常数与实用交叉阈值（对比真实工程规模）', detail: '计算理论算法优于朴素基线的最小 n₀（如 #3-SAT 的 10¹⁰⁸ 或结构化格 > 2¹⁰⁴⁰⁰ 界）。' },
      { id: 'd6', phase: '报告验收', title: '撰写 2026 前沿审计简报与可复现验证脚本包', detail: '明确给出“已确认 / 存疑 / 尚待人工评审”三栏结论，并提出 1–2 个后续研究问题。' },
    ],
  },
];

const STORAGE_KEY = 'complexity-ai-capstone-planner-v1';

interface SavedPlannerState {
  checked: Record<string, boolean>;
  customTitles: Record<string, string>;
  customNotes: Record<string, string>;
}

const DEFAULT_SAVED: SavedPlannerState = {
  checked: {},
  customTitles: {},
  customNotes: {},
};

function loadPlannerState(): SavedPlannerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVED;
    const parsed = JSON.parse(raw) as Partial<SavedPlannerState>;
    return {
      checked: parsed.checked && typeof parsed.checked === 'object' ? parsed.checked : {},
      customTitles:
        parsed.customTitles && typeof parsed.customTitles === 'object' ? parsed.customTitles : {},
      customNotes:
        parsed.customNotes && typeof parsed.customNotes === 'object' ? parsed.customNotes : {},
    };
  } catch {
    return DEFAULT_SAVED;
  }
}

const CapstonePlannerViz: React.FC<{ caption?: string }> = ({ caption }) => {
  const [activeRouteId, setActiveRouteId] = useState<CapstoneRoute['id']>('arch');
  const [saved, setSaved] = useState<SavedPlannerState>(() => loadPlannerState());
  const [copied, setCopied] = useState(false);

  // Persist to localStorage safely
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // ignore quota / privacy mode errors
    }
  }, [saved]);

  const route = CAPSTONE_ROUTES.find((r) => r.id === activeRouteId) ?? CAPSTONE_ROUTES[0];
  const doneCount = route.milestones.filter((m) => !!saved.checked[m.id]).length;
  const totalCount = route.milestones.length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const projectTitle = saved.customTitles[route.id] ?? route.title;
  const projectNote = saved.customNotes[route.id] ?? '';

  const toggleMilestone = (id: string) => {
    setSaved((prev) => ({
      ...prev,
      checked: { ...prev.checked, [id]: !prev.checked[id] },
    }));
  };

  const resetRoute = () => {
    setSaved((prev) => {
      const nextChecked = { ...prev.checked };
      for (const m of route.milestones) delete nextChecked[m.id];
      const nextTitles = { ...prev.customTitles };
      const nextNotes = { ...prev.customNotes };
      delete nextTitles[route.id];
      delete nextNotes[route.id];
      return { checked: nextChecked, customTitles: nextTitles, customNotes: nextNotes };
    });
  };

  const markdownDraft = useMemo(() => {
    const milestoneLines = route.milestones
      .map((m) => `- [${saved.checked[m.id] ? 'x' : ' '}] **${m.phase}｜${m.title}** — ${m.detail}`)
      .join('\n');
    const anchorLines = route.formulaAnchors.map((a) => `- ${a}`).join('\n');
    const riskLines = route.risks.map((r) => `- ${r}`).join('\n');
    const acceptLines = route.acceptance.map((a) => `- ${a}`).join('\n');

    return `# ${projectTitle}

> 所属方向：${route.shortLabel}（${route.tagline}）
> 当前进度：${doneCount} / ${totalCount} 里程碑（${progressPct}%）${projectNote.trim() ? `\n> 备注与参数假设：${projectNote.trim()}` : ''}

## 1. 目标假设（Hypothesis）
${route.hypothesis}

## 2. 基线模型与公平对比（Baselines）
${route.baseline}

## 3. 理论公式锚点（Theoretical Anchors）
${anchorLines}

## 4. 里程碑 Checklist（Milestones）
${milestoneLines}

## 5. 复现风险与混淆变量排查（Risks & Mitigations）
${riskLines}

## 6. 最终验收标准（Acceptance Criteria）
${acceptLines}
`;
  }, [route, saved.checked, projectTitle, projectNote, doneCount, totalCount, progressPct]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(markdownDraft);
      } else {
        const ta = document.createElement('textarea');
        ta.value = markdownDraft;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <VizCard
      eyebrow="Module 8 · Capstone 毕业项目工作台"
      title="四大硬核 Capstone 交互式规划器（进度自动存 localStorage）"
      description="选择一条研究路线（含新增的 2026 前沿拆解与 Lean 4 规范审计路线 D），勾选里程碑 checklist 并填写个人假设，右侧实时汇总可一键复制的 Markdown 项目规格书草稿。"
      footer={
        caption ||
        '试试看：切换到“路线 D：2026 前沿拆解与 Lean 审计”，勾选审计里程碑并填写目标仓库或论文编号，刷新页面后进度依然保留，直接一键复制为项目 README！'
      }
    >
      {/* Route tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CAPSTONE_ROUTES.map((r) => {
          const rDone = r.milestones.filter((m) => !!saved.checked[m.id]).length;
          return (
            <VizButton
              key={r.id}
              active={r.id === activeRouteId}
              onClick={() => {
                setActiveRouteId(r.id);
                setCopied(false);
              }}
            >
              {r.shortLabel}（{rDone}/{r.milestones.length}）
            </VizButton>
          );
        })}
      </div>

      {/* Header overview & progress */}
      <div
        className="rounded-xl border p-4 mb-4 flex flex-col gap-3"
        style={{
          backgroundColor: route.accentSoft,
          borderColor: `color-mix(in srgb, ${route.accent} 32%, transparent)`,
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h5 className="font-editorial text-[1.02rem] font-bold m-0" style={{ color: route.accent }}>
              {route.title}
            </h5>
            <p className="text-[0.77rem] m-0 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {route.tagline}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono-code text-[0.82rem] font-bold" style={{ color: route.accent }}>
              {doneCount}/{totalCount} ({progressPct}%)
            </span>
            <VizButton onClick={resetRoute}>重置本路线</VizButton>
          </div>
        </div>
        {/* Progress bar */}
        <div
          className="h-2 rounded-full overflow-hidden"
          style={{ backgroundColor: 'color-mix(in srgb, var(--bg-surface) 75%, transparent)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: route.accent }}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[0.79rem]">
          <div>
            <div className="font-semibold mb-0.5" style={{ color: 'var(--text-ink)' }}>
              核心目标假设
            </div>
            <p className="m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {route.hypothesis}
            </p>
          </div>
          <div>
            <div className="font-semibold mb-0.5" style={{ color: 'var(--text-ink)' }}>
              对照基线模型
            </div>
            <p className="m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {route.baseline}
            </p>
          </div>
        </div>
      </div>

      {/* Main two-column layout: Checklist + Markdown spec preview */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-4">
        {/* Left: editable inputs + checklist + risk/anchor pills */}
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2">
            <label className="flex flex-col gap-1 text-[0.76rem]">
              <span style={{ color: 'var(--text-secondary)' }}>自定义项目标题（写入规格书）</span>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) =>
                  setSaved((prev) => ({
                    ...prev,
                    customTitles: { ...prev.customTitles, [route.id]: e.target.value },
                  }))
                }
                className="rounded-lg border px-3 py-1.5 text-[0.82rem] outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-ink)',
                }}
              />
            </label>
            <label className="flex flex-col gap-1 text-[0.76rem]">
              <span style={{ color: 'var(--text-secondary)' }}>算力预算 / 实验备注（可选）</span>
              <input
                type="text"
                placeholder={
                  route.id === 'audit2026'
                    ? '例如：主攻 openai/math 顶层 VP ≠ VNP 签名审计 / TR26-347 GIR 常数核算 / Lean 4'
                    : '例如：单卡 4090 / 预算 6 小时 / 使用 PyTorch + 50 seeds'
                }
                value={projectNote}
                onChange={(e) =>
                  setSaved((prev) => ({
                    ...prev,
                    customNotes: { ...prev.customNotes, [route.id]: e.target.value },
                  }))
                }
                className="rounded-lg border px-3 py-1.5 text-[0.82rem] outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-ink)',
                }}
              />
            </label>
          </div>

          {/* Checklist */}
          <div
            className="rounded-xl border divide-y overflow-hidden"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            {route.milestones.map((m) => {
              const isDone = !!saved.checked[m.id];
              return (
                <label
                  key={m.id}
                  className="flex items-start gap-2.5 px-3.5 py-2.5 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isDone
                      ? 'color-mix(in srgb, var(--accent-teal-soft) 55%, var(--bg-surface))'
                      : 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => toggleMilestone(m.id)}
                    className="mt-1 cursor-pointer"
                    style={{ accentColor: 'var(--accent-teal)' }}
                  />
                  <div className="flex flex-col gap-0.5 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="font-mono-code text-[0.67rem] font-semibold px-1.5 py-0.25 rounded"
                        style={{
                          backgroundColor: isDone ? 'var(--accent-teal-soft)' : 'var(--bg-muted)',
                          color: isDone ? 'var(--accent-teal)' : 'var(--text-secondary)',
                        }}
                      >
                        {m.phase}
                      </span>
                      <span
                        className="text-[0.81rem] font-semibold"
                        style={{
                          color: isDone ? 'var(--text-tertiary)' : 'var(--text-ink)',
                          textDecoration: isDone ? 'line-through' : 'none',
                        }}
                      >
                        {m.title}
                      </span>
                    </div>
                    <span className="text-[0.74rem] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      {m.detail}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Anchors & Risks summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div
              className="rounded-xl border p-3 text-[0.74rem]"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-muted)',
              }}
            >
              <div className="font-bold mb-1" style={{ color: 'var(--accent-indigo)' }}>
                理论公式锚点
              </div>
              <ul className="m-0 pl-4 flex flex-col gap-1" style={{ color: 'var(--text-secondary)' }}>
                {route.formulaAnchors.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
            <div
              className="rounded-xl border p-3 text-[0.74rem]"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-muted)',
              }}
            >
              <div className="font-bold mb-1" style={{ color: 'var(--accent-plum)' }}>
                关键复现风险
              </div>
              <ul className="m-0 pl-4 flex flex-col gap-1" style={{ color: 'var(--text-secondary)' }}>
                {route.risks.map((rk) => (
                  <li key={rk}>{rk}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Live Markdown Spec Draft + One-click Copy */}
        <div
          className="rounded-xl border flex flex-col overflow-hidden"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div
            className="px-3.5 py-2.5 border-b flex items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <span className="text-[0.78rem] font-bold" style={{ color: 'var(--text-ink)' }}>
              实时 Markdown 项目规格书草稿
            </span>
            <VizButton variant="primary" onClick={handleCopy}>
              {copied ? '✓ 已复制到剪贴板' : '一键复制 Markdown'}
            </VizButton>
          </div>
          <pre
            className="font-mono-code text-[0.72rem] leading-relaxed p-3.5 m-0 overflow-auto flex-1 whitespace-pre-wrap"
            style={{
              backgroundColor: 'var(--bg-paper)',
              color: 'var(--text-ink)',
              maxHeight: '460px',
            }}
          >
            {markdownDraft}
          </pre>
          <div
            className="px-3.5 py-2 border-t text-[0.71rem] flex items-center justify-between"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-tertiary)',
            }}
          >
            <span>本地存储键：{STORAGE_KEY}</span>
            <span>{markdownDraft.length} 字符</span>
          </div>
        </div>
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'bqp-grover': BqpGroverViz,
  'capstone-planner': CapstonePlannerViz,
};
