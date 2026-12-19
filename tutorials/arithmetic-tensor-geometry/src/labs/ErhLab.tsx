import { useMemo, useRef, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath } from '../components/MathTex';

// First few known nontrivial Riemann zeta zeros on Re(s) = 1/2
const KNOWN_GAMMAS = [14.134725, 21.02204, 25.010858, 30.424876, 32.935062];

function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

export function ErhExplicitBarrierLab() {
  const [beta, setBeta] = useState<number>(0.72);
  const [gamma, setGamma] = useState<number>(14.13);
  const [dragging, setDragging] = useState<boolean>(false);
  const stripSvgRef = useRef<SVGSVGElement | null>(null);

  // Critical strip SVG geometry
  const stripW = 320;
  const stripH = 290;
  const padL = 42;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = stripW - padL - padR;
  const plotH = stripH - padT - padB;

  const toStripX = (re: number) => padL + clamp(re, 0, 1) * plotW;
  const toStripY = (im: number) => padT + ((32 - clamp(im, 0, 32)) / 32) * plotH;

  const handleStripPointer = (clientX: number, clientY: number) => {
    const svg = stripSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * stripW;
    const svgY = ((clientY - rect.top) / rect.height) * stripH;
    const rawBeta = (svgX - padL) / plotW;
    const rawGamma = 32 - ((svgY - padT) / plotH) * 32;
    setBeta(Number(clamp(rawBeta, 0.5, 0.9).toFixed(2)));
    setGamma(Number(clamp(rawGamma, 5, 30).toFixed(2)));
  };

  // Chebyshev explicit-formula wave: (psi(x) - x) / sqrt(x) over u = log(x) in [2, 16]
  const waveData = useMemo(() => {
    const pts: Array<{ u: number; base: number; total: number; env: number }> = [];
    const N = 160;
    const uMin = 2;
    const uMax = 16;
    const rhoMag = Math.hypot(beta, gamma);
    const rhoArg = Math.atan2(gamma, beta);
    const dualBeta = 1 - beta;
    const dualMag = Math.hypot(dualBeta, gamma);
    const dualArg = Math.atan2(gamma, dualBeta);
    const isOffLine = beta > 0.5001;

    for (let i = 0; i <= N; i++) {
      const u = uMin + ((uMax - uMin) * i) / N;
      // Known critical-line zeros contribution (bounded O(1) wave)
      let base = 0;
      for (const gk of KNOWN_GAMMAS) {
        const mk = Math.hypot(0.5, gk);
        const ak = Math.atan2(gk, 0.5);
        base += (-2 / mk) * Math.cos(gk * u - ak);
      }
      // Hypothetical zero pair contribution
      const amp = 2 / rhoMag;
      const growth = Math.exp((beta - 0.5) * u);
      const offTerm = -amp * growth * Math.cos(gamma * u - rhoArg);
      const dualTerm = isOffLine
        ? (-2 / dualMag) * Math.exp((dualBeta - 0.5) * u) * Math.cos(gamma * u - dualArg)
        : 0;
      const total = base + offTerm + dualTerm;
      const env = amp * growth;
      pts.push({ u, base, total, env });
    }
    const maxAbs = Math.max(
      1.6,
      ...pts.map((p) => Math.max(Math.abs(p.total), p.env * 1.05))
    );
    return { pts, maxAbs, uMin, uMax };
  }, [beta, gamma]);

  const waveW = 460;
  const waveH = 185;
  const wPadL = 44;
  const wPadR = 16;
  const wPadT = 18;
  const wPadB = 28;
  const wPlotW = waveW - wPadL - wPadR;
  const wPlotH = waveH - wPadT - wPadB;

  const toWaveX = (u: number) =>
    wPadL + ((u - waveData.uMin) / (waveData.uMax - waveData.uMin)) * wPlotW;
  const toWaveY = (val: number) =>
    wPadT + wPlotH / 2 - clamp(val / waveData.maxAbs, -1, 1) * (wPlotH / 2 - 4);

  const totalPath = waveData.pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toWaveX(p.u).toFixed(1)} ${toWaveY(p.total).toFixed(1)}`)
    .join(' ');
  const basePath = waveData.pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toWaveX(p.u).toFixed(1)} ${toWaveY(p.base).toFixed(1)}`)
    .join(' ');
  const envPosPath = waveData.pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toWaveX(p.u).toFixed(1)} ${toWaveY(p.env).toFixed(1)}`)
    .join(' ');
  const envNegPath = waveData.pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toWaveX(p.u).toFixed(1)} ${toWaveY(-p.env).toFixed(1)}`)
    .join(' ');

  // Activation barrier exponents
  const lowerExp = 1 - beta; // theta > 1 - beta_*
  const upperExp = 0.5; // theta < 1/2 from U/(nX) ~ m^2/X -> 0
  const windowWidth = Math.max(0, upperExp - lowerExp);
  const hasFeasibleWindow = windowWidth > 1e-4;
  const midTheta = hasFeasibleWindow ? (lowerExp + upperExp) / 2 : 0.5;
  // Ratio m^2/X = X^{2*theta - 1} at X = 10^12
  const log10Ratio = (2 * midTheta - 1) * 12;

  return (
    <InteractiveLab
      id="lab-erh-explicit-barrier"
      title="实验 8.1：临界带零点振荡与 Re s = 1/2 激活阈值仪"
      subtitle="拖动临界带中的假想零点，同时观测显式公式素数振荡增长与证明机制的 Feasible Window 窗口开合"
      tasks={[
        '拖动左侧临界带中的红色零点，将实部从 0.50 移至 0.75，观察右侧归一化误差项如何突破 O(1) 界并指数放大。',
        '将实部缓慢推回 0.50，观察底部的可行指数窗口 (1 - β*, 1/2) 如何精确闭合为空集——理解为何证明在临界线处自动停止。',
        '保持 β* = 0.70 改变虚部 γ*，观察振荡频率变快但包络增长率 x^{β* - 1/2} 与窗口宽度保持不变。',
      ]}
    >
      <div className="space-y-5">
        {/* Controls bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50/90 border border-slate-200 p-4">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
              <span>
                假想零点实部 <InlineMath>{String.raw`\beta_* = \Re \rho_*`}</InlineMath>
              </span>
              <span className="font-mono font-semibold text-rose-700 tabular-nums">
                {beta.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={0.9}
              step={0.01}
              value={beta}
              onChange={(e) => setBeta(parseFloat(e.target.value))}
              className="w-full accent-rose-600"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono">
              <span>0.50 (临界线)</span>
              <span>0.70</span>
              <span>0.90 (严重偏离)</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
              <span>
                假想零点虚部 <InlineMath>{String.raw`\gamma_* = \Im \rho_*`}</InlineMath>
              </span>
              <span className="font-mono font-semibold text-blue-700 tabular-nums">
                {gamma.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={30}
              step={0.25}
              value={gamma}
              onChange={(e) => setGamma(parseFloat(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono">
              <span>5.0</span>
              <span>14.13 (第一零点)</span>
              <span>30.0</span>
            </div>
          </div>
        </div>

        {/* Main 2-column visualization */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Interactive Critical Strip */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-800">
                临界带 <InlineMath>{String.raw`0 < \Re s < 1`}</InlineMath>（可拖动红点）
              </span>
              <button
                type="button"
                onClick={() => {
                  setBeta(0.5);
                  setGamma(14.13);
                }}
                className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
              >
                重置至临界线
              </button>
            </div>
            <svg
              ref={stripSvgRef}
              viewBox={`0 0 ${stripW} ${stripH}`}
              className="w-full h-auto select-none touch-none cursor-crosshair"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(true);
                handleStripPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (dragging) handleStripPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
            >
              {/* Strip background */}
              <rect
                x={padL}
                y={padT}
                width={plotW}
                height={plotH}
                fill="#FAF8F4"
                stroke="#CBD5E1"
              />
              {/* Right half shading (0.5 < Re s < 1) */}
              <rect
                x={toStripX(0.5)}
                y={padT}
                width={plotW / 2}
                height={plotH}
                fill="#FEF2F2"
                opacity={0.45}
              />
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((rx) => (
                <g key={rx}>
                  <line
                    x1={toStripX(rx)}
                    y1={padT}
                    x2={toStripX(rx)}
                    y2={padT + plotH}
                    stroke={rx === 0.5 ? '#0F766E' : '#E2E8F0'}
                    strokeWidth={rx === 0.5 ? 2 : 1}
                    strokeDasharray={rx === 0.5 ? undefined : '3 3'}
                  />
                  <text
                    x={toStripX(rx)}
                    y={stripH - 12}
                    textAnchor="middle"
                    className="fill-slate-600 text-[10px] font-mono"
                  >
                    {rx.toFixed(2)}
                  </text>
                </g>
              ))}
              {[5, 15, 25].map((gy) => (
                <g key={gy}>
                  <line
                    x1={padL}
                    y1={toStripY(gy)}
                    x2={padL + plotW}
                    y2={toStripY(gy)}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 6}
                    y={toStripY(gy) + 3}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {gy}i
                  </text>
                </g>
              ))}

              {/* Known zeros on critical line */}
              {KNOWN_GAMMAS.slice(0, 4).map((gk) => (
                <circle
                  key={gk}
                  cx={toStripX(0.5)}
                  cy={toStripY(gk)}
                  r={3}
                  fill="#0F766E"
                  opacity={0.55}
                />
              ))}

              {/* Symmetry bridge between 1 - beta_* and beta_* */}
              {beta > 0.505 && (
                <line
                  x1={toStripX(1 - beta)}
                  y1={toStripY(gamma)}
                  x2={toStripX(beta)}
                  y2={toStripY(gamma)}
                  stroke="#B91C1C"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
              )}

              {/* Symmetry partner 1 - rho_* (upper half: 1 - beta_* + i gamma_*) */}
              {beta > 0.505 && (
                <g>
                  <circle
                    cx={toStripX(1 - beta)}
                    cy={toStripY(gamma)}
                    r={5.5}
                    fill="#FFFFFF"
                    stroke="#B91C1C"
                    strokeWidth={2}
                  />
                  <text
                    x={toStripX(1 - beta)}
                    y={toStripY(gamma) - 10}
                    textAnchor="middle"
                    className="fill-rose-700 text-[10px] font-mono"
                  >
                    1−β*+iγ*
                  </text>
                </g>
              )}

              {/* Draggable hypothetical zero rho_* */}
              <g>
                <circle
                  cx={toStripX(beta)}
                  cy={toStripY(gamma)}
                  r={11}
                  fill="#B91C1C"
                  opacity={0.14}
                />
                <circle
                  cx={toStripX(beta)}
                  cy={toStripY(gamma)}
                  r={6.5}
                  fill="#B91C1C"
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
                <text
                  x={Math.min(toStripX(beta) + 10, stripW - 58)}
                  y={toStripY(gamma) - 10}
                  className="fill-rose-800 text-[11px] font-mono font-semibold"
                >
                  ρ* ({beta.toFixed(2)})
                </text>
              </g>

              <text
                x={toStripX(0.5) + 4}
                y={padT + 13}
                className="fill-emerald-800 text-[10px] font-semibold"
              >
                Re s = 1/2
              </text>
            </svg>
            <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
              函数方程对称性迫使任何偏离临界线的零点成对出现：
              <InlineMath>{String.raw`\Re \rho_* = \beta_*`}</InlineMath> 与对称伴侣{' '}
              <InlineMath>{String.raw`1 - \beta_*`}</InlineMath>，偏离幅度{' '}
              <InlineMath>{String.raw`\delta_* = \beta_* - 1/2 = `}</InlineMath>
              <span className="font-mono font-semibold text-rose-700">
                {(beta - 0.5).toFixed(2)}
              </span>
              。
            </p>
          </div>

          {/* Right: Explicit Formula Wave + Activation Barrier Gauge */}
          <div className="lg:col-span-7 space-y-4">
            {/* Explicit formula wave */}
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold text-slate-800">
                  Chebyshev 显式公式归一化振荡{' '}
                  <InlineMath>{String.raw`\frac{\psi(x)-x}{\sqrt{x}}`}</InlineMath>
                </span>
                <span className="text-[11px] font-mono text-slate-600">
                  包络增长率{' '}
                  <InlineMath>{String.raw`x^{\beta_* - 1/2}`}</InlineMath> ={' '}
                  <span className="text-rose-700 font-semibold">
                    x^{(beta - 0.5).toFixed(2)}
                  </span>
                </span>
              </div>
              <svg viewBox={`0 0 ${waveW} ${waveH}`} className="w-full h-auto">
                <rect
                  x={wPadL}
                  y={wPadT}
                  width={wPlotW}
                  height={wPlotH}
                  fill="#FAF8F4"
                  stroke="#E2E8F0"
                />
                {/* Zero horizontal line */}
                <line
                  x1={wPadL}
                  y1={toWaveY(0)}
                  x2={wPadL + wPlotW}
                  y2={toWaveY(0)}
                  stroke="#94A3B8"
                  strokeWidth={1}
                />
                {/* Y-axis scale */}
                <text
                  x={wPadL - 5}
                  y={wPadT + 10}
                  textAnchor="end"
                  className="fill-slate-500 text-[9px] font-mono"
                >
                  +{waveData.maxAbs.toFixed(1)}
                </text>
                <text
                  x={wPadL - 5}
                  y={toWaveY(0) + 3}
                  textAnchor="end"
                  className="fill-slate-500 text-[9px] font-mono"
                >
                  0
                </text>
                <text
                  x={wPadL - 5}
                  y={wPadT + wPlotH - 3}
                  textAnchor="end"
                  className="fill-slate-500 text-[9px] font-mono"
                >
                  −{waveData.maxAbs.toFixed(1)}
                </text>

                {/* X-axis ticks */}
                {[2, 6, 10, 14].map((uVal) => (
                  <text
                    key={uVal}
                    x={toWaveX(uVal)}
                    y={waveH - 8}
                    textAnchor="middle"
                    className="fill-slate-500 text-[9px] font-mono"
                  >
                    log x = {uVal}
                  </text>
                ))}

                {/* Critical-line baseline wave */}
                <path
                  d={basePath}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth={1.3}
                  opacity={0.45}
                />
                {/* Envelope curves */}
                <path
                  d={envPosPath}
                  fill="none"
                  stroke="#B91C1C"
                  strokeWidth={1.2}
                  strokeDasharray="4 3"
                  opacity={0.7}
                />
                <path
                  d={envNegPath}
                  fill="none"
                  stroke="#B91C1C"
                  strokeWidth={1.2}
                  strokeDasharray="4 3"
                  opacity={0.7}
                />
                {/* Combined explicit-formula wave */}
                <path
                  d={totalPath}
                  fill="none"
                  stroke={hasFeasibleWindow ? '#B91C1C' : '#0F766E'}
                  strokeWidth={2}
                />
              </svg>
              <div className="flex flex-wrap gap-4 text-[11px] text-slate-600 mt-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-emerald-700 inline-block" /> 临界线基线波
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-rose-700 inline-block" /> 含假想零点波形
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t border-dashed border-rose-700 inline-block" />{' '}
                  振幅包络 <InlineMath>{String.raw`\pm\frac{2}{|\rho_*|}x^{\beta_*-1/2}`}</InlineMath>
                </span>
              </div>
            </div>

            {/* Activation Barrier Gauge */}
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-800">
                  <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath> 解析激活阈值仪：尺度指数{' '}
                  <InlineMath>{String.raw`\theta = \frac{\log m}{\log X}`}</InlineMath>
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    hasFeasibleWindow
                      ? 'bg-blue-50 text-blue-800 border border-blue-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {hasFeasibleWindow
                    ? `可行窗口非空 (宽 = ${windowWidth.toFixed(2)})`
                    : '窗口闭合 (∅) · 无法推过 1/2'}
                </span>
              </div>

              <svg viewBox="0 0 460 88" className="w-full h-auto">
                {/* Scale axis from theta = 0 to 0.75 */}
                <line x1={26} y1={46} x2={434} y2={46} stroke="#94A3B8" strokeWidth={2} />

                {/* Forbidden right region: theta >= 0.5 (Archimedean explosion) */}
                <rect
                  x={26 + (0.5 / 0.75) * 408}
                  y={28}
                  width={(0.25 / 0.75) * 408}
                  height={36}
                  fill="#FEE2E2"
                  rx={4}
                />
                <text
                  x={26 + (0.625 / 0.75) * 408}
                  y={43}
                  textAnchor="middle"
                  className="fill-rose-800 text-[10px] font-semibold"
                >
                  U/(nX) ≈ m²/X → ∞
                </text>
                <text
                  x={26 + (0.625 / 0.75) * 408}
                  y={57}
                  textAnchor="middle"
                  className="fill-rose-700 text-[9px]"
                >
                  阿基米德禁区 (θ ≥ 1/2)
                </text>

                {/* Feasible window (1 - beta_*, 0.5) */}
                {hasFeasibleWindow && (
                  <g>
                    <rect
                      x={26 + (lowerExp / 0.75) * 408}
                      y={28}
                      width={(windowWidth / 0.75) * 408}
                      height={36}
                      fill="#DBEAFE"
                      stroke="#1D4ED8"
                      strokeWidth={1.5}
                      rx={4}
                    />
                    <circle
                      cx={26 + (midTheta / 0.75) * 408}
                      cy={46}
                      r={4.5}
                      fill="#1D4ED8"
                    />
                  </g>
                )}

                {/* Marker for 1 - beta_* */}
                <line
                  x1={26 + (lowerExp / 0.75) * 408}
                  y1={18}
                  x2={26 + (lowerExp / 0.75) * 408}
                  y2={70}
                  stroke="#0F766E"
                  strokeWidth={2}
                />
                <text
                  x={26 + (lowerExp / 0.75) * 408}
                  y={14}
                  textAnchor="middle"
                  className="fill-emerald-800 text-[10px] font-mono font-semibold"
                >
                  1−β* = {lowerExp.toFixed(2)}
                </text>

                {/* Marker for fixed ceiling 1/2 */}
                <line
                  x1={26 + (0.5 / 0.75) * 408}
                  y1={18}
                  x2={26 + (0.5 / 0.75) * 408}
                  y2={70}
                  stroke="#B91C1C"
                  strokeWidth={2}
                />
                <text
                  x={26 + (0.5 / 0.75) * 408}
                  y={82}
                  textAnchor="middle"
                  className="fill-rose-800 text-[10px] font-mono font-semibold"
                >
                  上限 1/2 (镜像 r = √Q)
                </text>

                {/* Zero tick */}
                <text x={26} y={82} textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  0
                </text>
              </svg>

              <div className="mt-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700 leading-relaxed">
                {hasFeasibleWindow ? (
                  <>
                    在可行窗口 <InlineMath>{String.raw`\theta \in (1-\beta_*,\,1/2)`}</InlineMath>{' '}
                    取中点 <InlineMath>{String.raw`\theta = `}</InlineMath>
                    <span className="font-mono font-semibold text-blue-700">
                      {midTheta.toFixed(3)}
                    </span>
                    ：此时素数超额 <InlineMath>{String.raw`\gg X^{\beta_*-1} > m^{-1+\xi}`}</InlineMath>{' '}
                    足以驱动第一阶段高传感器，同时阿基米德噪声比{' '}
                    <InlineMath>{String.raw`U/(nX) \approx m^2/X = X^{2\theta - 1}`}</InlineMath>（在{' '}
                    <InlineMath>{String.raw`X=10^{12}`}</InlineMath> 处约为{' '}
                    <span className="font-mono font-semibold text-emerald-700">
                      10^{log10Ratio.toFixed(1)}
                    </span>
                    ）趋于 <InlineMath>{String.raw`0`}</InlineMath>，从而激活 Theorem 5.5（
                    <InlineMath>{String.raw`e(T) \le o(1)`}</InlineMath>）并与无条件几何构造矛盾！
                  </>
                ) : (
                  <>
                    当 <InlineMath>{String.raw`\beta_* = 1/2`}</InlineMath> 时，下界{' '}
                    <InlineMath>{String.raw`1 - \beta_* = 1/2`}</InlineMath> 与阿基米德上限{' '}
                    <InlineMath>{String.raw`1/2`}</InlineMath> 重合，可行窗口彻底闭合！任何试图把零点推过{' '}
                    <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath> 的尝试都会导致{' '}
                    <InlineMath>{String.raw`U/(nX) \approx m^2/X`}</InlineMath>{' '}
                    爆炸，精确复现了有限域 Stepanov–Bombieri 方法中{' '}
                    <InlineMath>{String.raw`r = \sqrt{Q}`}</InlineMath> 的天然屏障。
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </InteractiveLab>
  );
}

export function ErhReflectionPadLab() {
  const [activeTab, setActiveTab] = useState<'reflection' | 'pad'>('reflection');

  // Tab 1 state: dihedral unfolding angle phi in [0, 180]
  const [phiDeg, setPhiDeg] = useState<number>(180);

  // Tab 2 state: prime regime & pad parameters
  const [regime, setRegime] = useState<'test-prime' | 'alpha-ideal'>('test-prime');
  const [mParam, setMParam] = useState<number>(5);
  const [gammaLog10, setGammaLog10] = useState<number>(2.0);

  // Tab 1 exact calculations
  const phiRad = (phiDeg * Math.PI) / 180;
  const distP1P2 = 2 * Math.sin(phiRad / 2);
  const distP1V2 = Math.sqrt(Math.max(0, 3 - 2 * Math.cos(phiRad)));
  const baseSemiPer = (1 + Math.SQRT2 + 1) / 2;
  const curSemiPer = (1 + Math.SQRT2 + distP1V2) / 2;
  const entropyGain = (distP1V2 - 1) / 2;
  const maxGain = (Math.sqrt(5) - 1) / 2;

  // Isometric projection helper for 3D hinged half-planes: (x, y, z) -> (sx, sy)
  const proj3D = (x: number, y: number, z: number) => {
    const cx = 195;
    const cy = 148;
    const scale = 58;
    const sx = cx + (x * 0.92 + z * 0.48) * scale;
    const sy = cy - (y * 0.84 + z * 0.36 - x * 0.16) * scale;
    return { x: sx, y: sy };
  };

  // Page 1 vertices: x in [-2, 2], y in [0, 1.5], z = 0
  const p1A = proj3D(-2.0, 0, 0);
  const p1B = proj3D(2.0, 0, 0);
  const p1C = proj3D(2.0, 1.45, 0);
  const p1D = proj3D(-2.0, 1.45, 0);

  // Page 2 vertices rotated around x-axis by phiRad: (x, y*cos(phi), y*sin(phi))
  const cPhi = Math.cos(phiRad);
  const sPhi = Math.sin(phiRad);
  const p2C = proj3D(2.0, 1.45 * cPhi, 1.45 * sPhi);
  const p2D = proj3D(-2.0, 1.45 * cPhi, 1.45 * sPhi);

  const ptO = proj3D(0, 0, 0);
  const ptP1 = proj3D(0, 1, 0);
  const ptP2 = proj3D(0, cPhi, sPhi);
  const ptV1 = proj3D(-1, 1, 0);
  const ptV2 = proj3D(-1, cPhi, sPhi);

  // Tab 2 slot distribution k = 0 .. 2*mParam
  const totalSlots = 2 * mParam;
  const padBars = useMemo(() => {
    const arr: Array<{
      k: number;
      retained: boolean;
      logAmp: number;
      displayHeight: number;
      status: string;
    }> = [];
    for (let k = 0; k <= totalSlots; k++) {
      if (regime === 'test-prime') {
        const isHighPad = k >= mParam;
        const logAmp = -k * gammaLog10;
        const displayHeight = isHighPad
          ? Math.max(0.06, Math.pow(10, Math.max(-4, -0.35 * (k - mParam + 1) * gammaLog10)))
          : 1.0;
        arr.push({
          k,
          retained: !isHighPad,
          logAmp,
          displayHeight,
          status: isHighPad ? '指数压制' : '保留(满标签m)',
        });
      } else {
        const isZeroed = k >= 1;
        arr.push({
          k,
          retained: !isZeroed,
          logAmp: isZeroed ? -Infinity : 0,
          displayHeight: isZeroed ? 0.03 : 1.0,
          status: isZeroed ? '单槽消去归零' : '完整读出 b',
        });
      }
    }
    return arr;
  }, [regime, mParam, totalSlots, gammaLog10]);

  return (
    <InteractiveLab
      id="lab-erh-reflection-pad"
      title="实验 8.2：Theorem 5.6 的两大无条件几何装置"
      subtitle="分别交互检验低位数字的 CAT(0) 双页等距展开反射（Theorem 16.1）与高位数字的双素数辅助垫（LA = γb + A）"
      tasks={[
        '在标签页 1 中将双页展开角 φ 从 0° 滑至 180°，验证 |P₁P₂| = 2 sin(φ/2) 达到上界 2 时迫使 V = (-1,1) 反射为 V′ = (-1,-1)，净赚精确半周长增益 (√5 − 1)/2 ≈ 0.6180。',
        '切换至标签页 2，在“测试素数 p ≠ q”与“特殊素理想 (α) | q”间来回切换，观察同一项展开式在两个素数处截然相反的命运。',
      ]}
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('reflection')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'reflection'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            装置一：CAT(0) 双页等距展开（Theorem 16.1）
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pad')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'pad'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            装置二：双素数辅助垫机制（LA = γb + A）
          </button>
        </div>

        {activeTab === 'reflection' ? (
          <div className="space-y-4">
            {/* Angle slider & presets */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-800">
                  双页沿铰链 <InlineMath>{String.raw`[-T, T]`}</InlineMath> 的二面展开角{' '}
                  <InlineMath>{String.raw`\phi`}</InlineMath>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 60, 90, 120, 180].map((ang) => (
                    <button
                      key={ang}
                      type="button"
                      onClick={() => setPhiDeg(ang)}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono border transition ${
                        phiDeg === ang
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {ang}°
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={180}
                step={1}
                value={phiDeg}
                onChange={(e) => setPhiDeg(parseInt(e.target.value, 10))}
                className="w-full accent-blue-700"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* 3D Isometric Hinge SVG */}
              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-3">
                <svg viewBox="0 0 390 270" className="w-full h-auto">
                  {/* Page 2 (drawn first if behind) */}
                  <polygon
                    points={`${p1A.x},${p1A.y} ${p1B.x},${p1B.y} ${p2C.x},${p2C.y} ${p2D.x},${p2D.y}`}
                    fill="#FEF2F2"
                    fillOpacity={0.78}
                    stroke="#B91C1C"
                    strokeWidth={1.3}
                  />
                  {/* Page 1 */}
                  <polygon
                    points={`${p1A.x},${p1A.y} ${p1B.x},${p1B.y} ${p1C.x},${p1C.y} ${p1D.x},${p1D.y}`}
                    fill="#EFF6FF"
                    fillOpacity={0.76}
                    stroke="#1D4ED8"
                    strokeWidth={1.3}
                  />

                  {/* Hinge segment [-T, T] */}
                  <line
                    x1={p1A.x}
                    y1={p1A.y}
                    x2={p1B.x}
                    y2={p1B.y}
                    stroke="#171C26"
                    strokeWidth={3}
                  />
                  <text
                    x={p1B.x - 16}
                    y={p1B.y + 15}
                    className="fill-slate-800 text-[10px] font-semibold"
                  >
                    铰链 [-T, T] (置换 π)
                  </text>

                  {/* Triangle O - P1 - V2(phi) showing semi-perimeter growth */}
                  <polygon
                    points={`${ptO.x},${ptO.y} ${ptP1.x},${ptP1.y} ${ptV2.x},${ptV2.y}`}
                    fill="#0F766E"
                    fillOpacity={0.14}
                    stroke="#0F766E"
                    strokeWidth={1.6}
                  />

                  {/* Wire P1 - P2(phi) */}
                  <line
                    x1={ptP1.x}
                    y1={ptP1.y}
                    x2={ptP2.x}
                    y2={ptP2.y}
                    stroke="#B45309"
                    strokeWidth={2.2}
                    strokeDasharray="4 3"
                  />

                  {/* Points */}
                  <circle cx={ptO.x} cy={ptO.y} r={4} fill="#171C26" />
                  <text x={ptO.x + 6} y={ptO.y + 13} className="fill-slate-800 text-[10px] font-mono">
                    O(0,0)
                  </text>

                  <circle cx={ptP1.x} cy={ptP1.y} r={4.5} fill="#1D4ED8" />
                  <text x={ptP1.x + 7} y={ptP1.y - 5} className="fill-blue-800 text-[10px] font-mono font-semibold">
                    P₁(0,1)
                  </text>

                  <circle cx={ptP2.x} cy={ptP2.y} r={4.5} fill="#B91C1C" />
                  <text
                    x={ptP2.x + 8}
                    y={ptP2.y + (phiDeg > 90 ? 12 : -5)}
                    className="fill-rose-800 text-[10px] font-mono font-semibold"
                  >
                    P₂(φ)
                  </text>

                  <circle cx={ptV1.x} cy={ptV1.y} r={4} fill="#1D4ED8" opacity={0.55} />
                  <text x={ptV1.x - 42} y={ptV1.y - 6} className="fill-blue-700 text-[10px] font-mono">
                    V(-1,1)
                  </text>

                  <circle cx={ptV2.x} cy={ptV2.y} r={5} fill="#B91C1C" stroke="#FFFFFF" strokeWidth={1.5} />
                  <text
                    x={ptV2.x - 52}
                    y={ptV2.y + (phiDeg > 90 ? 14 : 4)}
                    className="fill-rose-800 text-[10px] font-mono font-semibold"
                  >
                    {phiDeg === 180 ? "V'(-1,-1)" : 'V₂(φ)'}
                  </text>

                  <text x={p1C.x - 62} y={p1C.y + 16} className="fill-blue-800 text-[10px] font-semibold">
                    第 1 页 (Y)
                  </text>
                  <text
                    x={p2C.x - 72}
                    y={p2C.y + (phiDeg > 90 ? -6 : 16)}
                    className="fill-rose-800 text-[10px] font-semibold"
                  >
                    第 2 页 (πY)
                  </text>
                </svg>
              </div>

              {/* Exact Metric Readouts */}
              <div className="lg:col-span-5 space-y-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <div className="text-xs font-semibold text-amber-900 mb-1">
                    CAT(0) 刚性强制条件（最大导线间距）
                  </div>
                  <div className="text-sm font-mono font-bold text-amber-950 tabular-nums">
                    |P₁P₂(φ)| = 2 sin({phiDeg}°/2) = {distP1P2.toFixed(4)}
                  </div>
                  <div className="w-full h-2 rounded-full bg-amber-200/70 mt-2 overflow-hidden">
                    <div
                      className="h-full bg-amber-600 transition-all duration-150"
                      style={{ width: `${(distP1P2 / 2) * 100}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-amber-900/90 mt-1.5 leading-relaxed">
                    Hall 匹配 + Strassen 分离强制{' '}
                    <InlineMath>{String.raw`|P_1P_2| = 2`}</InlineMath>（达到过原点折线{' '}
                    <InlineMath>{String.raw`|P_1O|+|OP_2|=2`}</InlineMath> 的极限），唯一解为{' '}
                    <InlineMath>{String.raw`\phi = 180^\circ`}</InlineMath>！
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1.5">
                  <div className="text-xs font-semibold text-emerald-900">
                    三角形 <InlineMath>{String.raw`\triangle O P_1 V_2(\phi)`}</InlineMath> 半周长反射增益
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums pt-1">
                    <div className="bg-white/90 rounded-lg p-2 border border-emerald-200/70">
                      <div className="text-[10px] text-slate-500">跨页边长 |P₁V₂|</div>
                      <div className="font-bold text-slate-900">{distP1V2.toFixed(4)}</div>
                    </div>
                    <div className="bg-white/90 rounded-lg p-2 border border-emerald-200/70">
                      <div className="text-[10px] text-slate-500">当前半周长 W</div>
                      <div className="font-bold text-slate-900">{curSemiPer.toFixed(4)}</div>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-2.5 border border-emerald-300 mt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 font-medium">净反射熵增 ΔW(φ)</span>
                      <span className="font-mono font-bold text-emerald-800 text-sm tabular-nums">
                        +{entropyGain.toFixed(4)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1">
                      相对基准 <InlineMath>{String.raw`W_0 = `}</InlineMath>
                      <span className="font-mono">{baseSemiPer.toFixed(4)}</span>；当{' '}
                      <InlineMath>{String.raw`\phi=180^\circ`}</InlineMath> 时精确达到{' '}
                      <InlineMath>{String.raw`\frac{\sqrt{5}-1}{2} \approx `}</InlineMath>
                      <span className="font-mono font-semibold text-emerald-800">
                        {maxGain.toFixed(4)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Prime regime switch & sliders */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <div className="md:col-span-6 space-y-2">
                <div className="text-xs font-semibold text-slate-800">
                  切换局部赋值观测视角（同一展开式{' '}
                  <InlineMath>{String.raw`b = L_A/\gamma - A/\gamma`}</InlineMath>）：
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRegime('test-prime')}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold border transition ${
                      regime === 'test-prime'
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    测试素数 p ≠ q（γ 可逆）
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegime('alpha-ideal')}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold border transition ${
                      regime === 'alpha-ideal'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    特殊素理想 (α) | q（γ ≡ 0）
                  </button>
                </div>
              </div>

              <div className="md:col-span-3">
                <div className="flex justify-between text-xs text-slate-700 mb-1">
                  <span>标签阈值 m</span>
                  <span className="font-mono font-semibold">{mParam}</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={8}
                  step={1}
                  value={mParam}
                  onChange={(e) => setMParam(parseInt(e.target.value, 10))}
                  className="w-full accent-blue-700"
                />
                <div className="text-[11px] text-slate-500 font-mono">
                  窗口总槽数 W = {totalSlots}
                </div>
              </div>

              <div className="md:col-span-3">
                <div className="flex justify-between text-xs text-slate-700 mb-1">
                  <span>
                    <InlineMath>{String.raw`\log_{10}|\sigma(\gamma)|`}</InlineMath>
                  </span>
                  <span className="font-mono font-semibold">{gammaLog10.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.5}
                  value={gammaLog10}
                  onChange={(e) => setGammaLog10(parseFloat(e.target.value))}
                  className="w-full accent-emerald-700"
                />
                <div className="text-[11px] text-slate-500 font-mono">
                  单垫压制 10^(-{gammaLog10.toFixed(1)})
                </div>
              </div>
            </div>

            {/* Bar chart of k-pad terms */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-slate-800">
                  按垫槽个数 <InlineMath>{String.raw`k \in \{0, 1, \dots, 2m\}`}</InlineMath> 展开的各项振幅与命运
                </span>
                <span className="text-xs font-mono text-slate-600">
                  {regime === 'test-prime'
                    ? 'p ≠ q：前 m 项提供满标签，后 m+1 项被 |σ(γ)|^{-k} 指数压制'
                    : '(α) | q：L_A ≡ A (mod α) 暴露垫 A，凡 k ≥ 1 均瞬间单槽消去归零'}
                </span>
              </div>

              <svg viewBox="0 0 560 175" className="w-full h-auto">
                {/* Threshold line at k = m in test-prime mode */}
                {regime === 'test-prime' && (
                  <g>
                    <line
                      x1={42 + (mParam / (totalSlots + 1)) * 495}
                      y1={14}
                      x2={42 + (mParam / (totalSlots + 1)) * 495}
                      y2={142}
                      stroke="#B45309"
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                    />
                    <text
                      x={42 + (mParam / (totalSlots + 1)) * 495 + 5}
                      y={24}
                      className="fill-amber-800 text-[10px] font-semibold"
                    >
                      切分界 k = m = {mParam}
                    </text>
                  </g>
                )}

                {/* Baseline */}
                <line x1={38} y1={140} x2={542} y2={140} stroke="#94A3B8" strokeWidth={1.2} />

                {padBars.map((bar, idx) => {
                  const slotW = 495 / (totalSlots + 1);
                  const bw = Math.max(12, slotW * 0.68);
                  const bx = 42 + idx * slotW + (slotW - bw) / 2;
                  const bh = Math.max(4, bar.displayHeight * 104);
                  const by = 140 - bh;
                  const fill = bar.retained
                    ? '#1D4ED8'
                    : regime === 'test-prime'
                      ? '#0F766E'
                      : '#E11D48';
                  return (
                    <g key={bar.k}>
                      <rect
                        x={bx}
                        y={by}
                        width={bw}
                        height={bh}
                        rx={3}
                        fill={fill}
                        opacity={bar.retained ? 0.88 : regime === 'test-prime' ? 0.72 : 0.32}
                      />
                      {!bar.retained && regime === 'alpha-ideal' && (
                        <text
                          x={bx + bw / 2}
                          y={128}
                          textAnchor="middle"
                          className="fill-rose-700 text-[10px] font-bold"
                        >
                          0
                        </text>
                      )}
                      {!bar.retained && regime === 'test-prime' && idx % 2 === 0 && (
                        <text
                          x={bx + bw / 2}
                          y={by - 4}
                          textAnchor="middle"
                          className="fill-emerald-800 text-[8.5px] font-mono"
                        >
                          10^{bar.logAmp.toFixed(0)}
                        </text>
                      )}
                      <text
                        x={bx + bw / 2}
                        y={156}
                        textAnchor="middle"
                        className="fill-slate-600 text-[10px] font-mono"
                      >
                        k={bar.k}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="mt-3 rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
                {regime === 'test-prime' ? (
                  <>
                    <strong className="text-blue-800">测试素数视角（特征零 / 标签检查）：</strong>
                    因为 <InlineMath>{String.raw`\gamma = \beta_{r_0}`}</InlineMath> 仅由{' '}
                    <InlineMath>{String.raw`(\alpha)`}</InlineMath> 的高次幂生成，在所有{' '}
                    <InlineMath>{String.raw`p \neq q`}</InlineMath> 处 <InlineMath>{String.raw`h(\gamma)`}</InlineMath>{' '}
                    可逆！展开 <InlineMath>{String.raw`b = L_A/\gamma - A/\gamma`}</InlineMath> 后：含{' '}
                    <InlineMath>{String.raw`k < m`}</InlineMath> 个垫的保留项仍至少含有{' '}
                    <InlineMath>{String.raw`m`}</InlineMath> 个低信号 <InlineMath>{String.raw`L_A/\gamma`}</InlineMath>，贡献满额标签{' '}
                    <InlineMath>{String.raw`m`}</InlineMath>；而减去的修正项（<InlineMath>{String.raw`k \ge m`}</InlineMath>）每个{' '}
                    <InlineMath>{String.raw`A/\gamma`}</InlineMath> 因子都带来阿基米德压缩{' '}
                    <InlineMath>{String.raw`|\sigma(\gamma)|^{-1}`}</InlineMath>，总衰减达{' '}
                    <InlineMath>{String.raw`|\sigma(\gamma)|^{-m} \ll e^{-m^{1+\xi}}`}</InlineMath>，彻底根除高位进位爆炸！
                  </>
                ) : (
                  <>
                    <strong className="text-emerald-800">特殊素理想视角（有限域读出泛函 J）：</strong>
                    模 <InlineMath>{String.raw`(\alpha)`}</InlineMath> 下有{' '}
                    <InlineMath>{String.raw`\gamma \equiv 0 \pmod{\alpha}`}</InlineMath>，从而低信号{' '}
                    <InlineMath>{String.raw`L_A = \gamma b + A \equiv A \pmod{\alpha}`}</InlineMath>{' '}
                    将辅助垫 <InlineMath>{String.raw`A`}</InlineMath> 完整暴露出来！由于 Lemma 20.4 证明{' '}
                    <InlineMath>{String.raw`M_A`}</InlineMath> 的角位移严格低于阈值{' '}
                    <InlineMath>{String.raw`v_0`}</InlineMath>，只要展开项中出现<strong>哪怕一个</strong>垫槽（
                    <InlineMath>{String.raw`k \ge 1`}</InlineMath>），便立刻触发 Lemma 19.2 的单槽消去，使整个修正窗口在{' '}
                    <InlineMath>{String.raw`J`}</InlineMath> 下模 <InlineMath>{String.raw`\alpha^N`}</InlineMath> 免费归零！
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </InteractiveLab>
  );
}
