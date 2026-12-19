import { useEffect, useMemo, useRef, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath, BlockMath } from '../components/MathTex';

/* ============================================================================
 * Geometry helpers for Lab 3.1: SupportCauchyLab
 * ========================================================================== */

interface Pt {
  x: number;
  y: number;
}

function cross(o: Pt, a: Pt, b: Pt): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

function convexHull(pts: Pt[]): Pt[] {
  if (pts.length <= 1) return pts.slice();
  const sorted = pts.slice().sort((a, b) => (Math.abs(a.x - b.x) > 1e-9 ? a.x - b.x : a.y - b.y));
  const unique: Pt[] = [];
  for (const p of sorted) {
    const prev = unique[unique.length - 1];
    if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 1e-6) {
      unique.push(p);
    }
  }
  if (unique.length <= 2) return unique;

  const lower: Pt[] = [];
  for (const p of unique) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-9) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Pt[] = [];
  for (let i = unique.length - 1; i >= 0; i--) {
    const p = unique[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-9) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

function hullPerimeter(hull: Pt[]): number {
  if (hull.length <= 1) return 0;
  if (hull.length === 2) {
    return 2 * Math.hypot(hull[1].x - hull[0].x, hull[1].y - hull[0].y);
  }
  let per = 0;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % hull.length];
    per += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return per;
}

function supportVal(pts: Pt[], ux: number, uy: number): { val: number; argmax: Pt } {
  let best = -Infinity;
  let bestPt = pts[0] ?? { x: 0, y: 0 };
  for (const p of pts) {
    const d = p.x * ux + p.y * uy;
    if (d > best) {
      best = d;
      bestPt = p;
    }
  }
  return { val: best, argmax: bestPt };
}

function directionalWidth(pts: Pt[], theta: number): number {
  const ux = Math.cos(theta);
  const uy = Math.sin(theta);
  const hPos = supportVal(pts, ux, uy).val;
  const hNeg = supportVal(pts, -ux, -uy).val;
  return hPos + hNeg;
}

const POLY_PRESETS: { name: string; pts: Pt[] }[] = [
  {
    name: '3-4-5 直角三角形',
    pts: [
      { x: -1.8, y: -1.2 },
      { x: 2.2, y: -1.2 },
      { x: -1.8, y: 1.8 },
    ],
  },
  {
    name: '等边三角形 (边长 3)',
    pts: [
      { x: -1.5, y: -0.866 },
      { x: 1.5, y: -0.866 },
      { x: 0, y: 1.732 },
    ],
  },
  {
    name: '矩形 (4 × 2)',
    pts: [
      { x: -2, y: -1 },
      { x: 2, y: -1 },
      { x: 2, y: 1 },
      { x: -2, y: 1 },
    ],
  },
  {
    name: '正五边形',
    pts: Array.from({ length: 5 }, (_, i) => {
      const ang = (Math.PI / 2) + (2 * Math.PI * i) / 5;
      return { x: Number((1.9 * Math.cos(ang)).toFixed(3)), y: Number((1.9 * Math.sin(ang)).toFixed(3)) };
    }),
  },
  {
    name: '退化线段 (长 4)',
    pts: [
      { x: -2, y: 0 },
      { x: 2, y: 0 },
    ],
  },
];

export function SupportCauchyLab() {
  const [points, setPoints] = useState<Pt[]>(POLY_PRESETS[0].pts);
  const [thetaDeg, setThetaDeg] = useState<number>(35);
  const [playing, setPlaying] = useState<boolean>(false);
  const [showMinkowski, setShowMinkowski] = useState<boolean>(false);
  const [segLen, setSegLen] = useState<number>(1.0);
  const [segAngleDeg, setSegAngleDeg] = useState<number>(25);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setThetaDeg((prev) => (prev + 2) % 181);
    }, 55);
    return () => window.clearInterval(timer);
  }, [playing]);

  const hull = useMemo(() => convexHull(points), [points]);
  const perimeter = useMemo(() => hullPerimeter(hull), [hull]);
  const semiPer = perimeter / 2;

  // Minkowski segment L = [-v/2, +v/2] centered at origin so visualization stays centered
  const segL: Pt[] = useMemo(() => {
    const rad = (segAngleDeg * Math.PI) / 180;
    const dx = (segLen / 2) * Math.cos(rad);
    const dy = (segLen / 2) * Math.sin(rad);
    return [
      { x: -dx, y: -dy },
      { x: dx, y: dy },
    ];
  }, [segLen, segAngleDeg]);

  const minkowskiHull = useMemo(() => {
    if (!showMinkowski) return [];
    const sumPts: Pt[] = [];
    for (const p of hull) {
      for (const q of segL) {
        sumPts.push({ x: p.x + q.x, y: p.y + q.y });
      }
    }
    return convexHull(sumPts);
  }, [showMinkowski, hull, segL]);

  const theta = (thetaDeg * Math.PI) / 180;
  const ux = Math.cos(theta);
  const uy = Math.sin(theta);

  const supPos = useMemo(() => supportVal(hull, ux, uy), [hull, ux, uy]);
  const supNeg = useMemo(() => supportVal(hull, -ux, -uy), [hull, ux, uy]);
  const curWidth = supPos.val + supNeg.val;

  const supLPos = useMemo(() => supportVal(segL, ux, uy).val, [segL, ux, uy]);
  const supSumPos = useMemo(
    () => (showMinkowski && minkowskiHull.length > 0 ? supportVal(minkowskiHull, ux, uy).val : 0),
    [showMinkowski, minkowskiHull, ux, uy],
  );
  const minkowskiSemiPer = useMemo(
    () => (showMinkowski ? hullPerimeter(minkowskiHull) / 2 : 0),
    [showMinkowski, minkowskiHull],
  );

  // Numerical Cauchy integral 1/2 * \int_0^\pi w_K(\theta) d\theta using 360 subintervals (trapezoidal)
  const cauchyData = useMemo(() => {
    const N = 180;
    const samples: { deg: number; w: number }[] = [];
    let fullInt = 0;
    let partialInt = 0;
    const step = Math.PI / N;
    for (let i = 0; i <= N; i++) {
      const deg = i;
      const rad = (deg * Math.PI) / 180;
      const w = directionalWidth(hull, rad);
      samples.push({ deg, w });
      if (i > 0) {
        const area = 0.5 * (samples[i - 1].w + w) * step;
        fullInt += area;
        if (deg <= thetaDeg) partialInt += area;
      }
    }
    const maxW = Math.max(...samples.map((s) => s.w), 1);
    return { samples, fullHalfInt: 0.5 * fullInt, partialHalfInt: 0.5 * partialInt, maxW };
  }, [hull, thetaDeg]);

  // Coordinate mapping for 2D canvas: world [-4, 4] x [-3.2, 3.2] -> SVG 380 x 304
  const W_SVG = 380;
  const H_SVG = 304;
  const SCALE = 44;
  const CX = W_SVG / 2;
  const CY = H_SVG / 2;
  const toSvg = (p: Pt) => ({ x: CX + p.x * SCALE, y: CY - p.y * SCALE });

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragIdx === null || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W_SVG;
    const sy = ((e.clientY - rect.top) / rect.height) * H_SVG;
    const wx = Math.max(-3.6, Math.min(3.6, (sx - CX) / SCALE));
    const wy = Math.max(-2.9, Math.min(2.9, (CY - sy) / SCALE));
    setPoints((prev) =>
      prev.map((p, idx) => (idx === dragIdx ? { x: Number(wx.toFixed(2)), y: Number(wy.toFixed(2)) } : p)),
    );
  };

  // Helper to draw supporting line <u, x> = c in world coords
  const supportLinePts = (c: number) => {
    // Point on line: (c*ux, c*uy), tangent: (-uy, ux)
    const p1 = toSvg({ x: c * ux - 6 * uy, y: c * uy + 6 * ux });
    const p2 = toSvg({ x: c * ux + 6 * uy, y: c * uy - 6 * ux });
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  };

  const posLine = supportLinePts(supPos.val);
  const negLine = supportLinePts(-supNeg.val);
  const projP1 = toSvg({ x: -supNeg.val * ux, y: -supNeg.val * uy });
  const projP2 = toSvg({ x: supPos.val * ux, y: supPos.val * uy });

  return (
    <InteractiveLab
      id="lab-support-cauchy"
      title="实验 3.1：凸包、支撑函数、Minkowski 和与 Cauchy 周长积分"
      subtitle="直接拖动平面顶点或切换几何预设，旋转单位方向 u_θ 实时观察支撑超平面、方向宽度 w_K(θ) 与积分 ½∫₀^π w_K(θ)dθ = ½Per(K) 的精确收敛。"
      tasks={[
        '拖动多边形的任意蓝色顶点，或切换「3-4-5 直角三角形」「退化线段」等预设，确认数值积分 ½∫₀^π w_K(θ)dθ 与半周长 ½Per(K) 在 4 位有效数字内精确吻合。',
        '点击「自动旋转 θ」动画，观察方向宽度曲线 w_K(θ) 在何处取得峰值（平行于最长直径）与谷值。',
        '勾选「叠加 Minkowski 和 K + L」，验证支撑函数精确相加 h_{K+L}(u_θ) = h_K(u_θ) + h_L(u_θ)，且半周长精确增加线段 L 的长度！',
      ]}
    >
      {/* Presets & Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
        <div className="flex flex-wrap gap-1.5">
          {POLY_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setPoints(p.pts)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
            >
              {p.name}
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-teal-800">
          <input
            type="checkbox"
            checked={showMinkowski}
            onChange={(e) => setShowMinkowski(e.target.checked)}
            className="h-4 w-4 rounded accent-teal-700"
          />
          叠加 Minkowski 和 K + L（线段 L）
        </label>
      </div>

      {/* Angle + Minkowski sliders */}
      <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition ${
              playing ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-700 hover:bg-blue-800'
            }`}
          >
            {playing ? '暂停旋转' : '自动旋转 θ'}
          </button>
          <div className="flex-1">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>极角 θ ∈ [0°, 180°]</span>
              <span className="font-mono text-blue-700">{thetaDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={180}
              step={1}
              value={thetaDeg}
              onChange={(e) => {
                setPlaying(false);
                setThetaDeg(Number(e.target.value));
              }}
              className="mt-1 w-full accent-blue-700"
            />
          </div>
        </div>

        {showMinkowski ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-teal-800">
                <span>线段长 |L|</span>
                <span className="font-mono">{segLen.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1.8}
                step={0.05}
                value={segLen}
                onChange={(e) => setSegLen(Number(e.target.value))}
                className="mt-1 w-full accent-teal-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-teal-800">
                <span>线段倾角 φ</span>
                <span className="font-mono">{segAngleDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={175}
                step={5}
                value={segAngleDeg}
                onChange={(e) => setSegAngleDeg(Number(e.target.value))}
                className="mt-1 w-full accent-teal-700"
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-around rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-xs">
            <div>
              <span className="text-slate-500">h_K(u_θ) = </span>
              <strong className="text-blue-700">{supPos.val.toFixed(3)}</strong>
            </div>
            <div>
              <span className="text-slate-500">h_K(−u_θ) = </span>
              <strong className="text-amber-700">{supNeg.val.toFixed(3)}</strong>
            </div>
            <div>
              <span className="text-slate-500">宽度 w_K(θ) = </span>
              <strong className="text-emerald-700">{curWidth.toFixed(3)}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Main dual visual: 2D Interactive Canvas + Cauchy Integral Plot */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Draggable 2D Geometry */}
        <div className="rounded-xl border border-slate-200 bg-white p-3 lg:col-span-6">
          <div className="mb-1.5 flex items-center justify-between px-1 text-xs">
            <span className="font-semibold text-slate-800">2D 凸包与支撑超平面（可拖动顶点）</span>
            <span className="text-slate-500">凸包顶点数: {hull.length}</span>
          </div>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W_SVG} ${H_SVG}`}
            className="w-full touch-none select-none rounded-lg border border-slate-100 bg-[#FAF8F4]"
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragIdx(null)}
            onPointerLeave={() => setDragIdx(null)}
          >
            {/* Coordinate grid */}
            {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
              <g key={v}>
                <line
                  x1={CX + v * SCALE}
                  y1={0}
                  x2={CX + v * SCALE}
                  y2={H_SVG}
                  stroke={v === 0 ? '#CBD5E1' : '#EFECE6'}
                  strokeWidth={v === 0 ? 1.2 : 1}
                />
                <line
                  x1={0}
                  y1={CY - v * SCALE}
                  x2={W_SVG}
                  y2={CY - v * SCALE}
                  stroke={v === 0 ? '#CBD5E1' : '#EFECE6'}
                  strokeWidth={v === 0 ? 1.2 : 1}
                />
              </g>
            ))}

            {/* Minkowski Sum K + L */}
            {showMinkowski && minkowskiHull.length >= 2 && (
              <polygon
                points={minkowskiHull
                  .map((p) => {
                    const s = toSvg(p);
                    return `${s.x.toFixed(1)},${s.y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="rgba(15, 118, 110, 0.14)"
                stroke="#0F766E"
                strokeWidth={1.8}
                strokeDasharray="5 3"
              />
            )}

            {/* Supporting hyperplanes */}
            <line
              x1={posLine.x1}
              y1={posLine.y1}
              x2={posLine.x2}
              y2={posLine.y2}
              stroke="#1D4ED8"
              strokeWidth={1.4}
              strokeDasharray="4 3"
            />
            <line
              x1={negLine.x1}
              y1={negLine.y1}
              x2={negLine.x2}
              y2={negLine.y2}
              stroke="#D97706"
              strokeWidth={1.4}
              strokeDasharray="4 3"
            />

            {/* Projection shadow segment along u_theta */}
            <line
              x1={projP1.x}
              y1={projP1.y}
              x2={projP2.x}
              y2={projP2.y}
              stroke="#0F766E"
              strokeWidth={4}
              strokeLinecap="round"
              opacity={0.75}
            />

            {/* Convex hull K */}
            {hull.length >= 3 ? (
              <polygon
                points={hull
                  .map((p) => {
                    const s = toSvg(p);
                    return `${s.x.toFixed(1)},${s.y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="rgba(29, 78, 216, 0.14)"
                stroke="#1D4ED8"
                strokeWidth={2.2}
              />
            ) : hull.length === 2 ? (
              <line
                x1={toSvg(hull[0]).x}
                y1={toSvg(hull[0]).y}
                x2={toSvg(hull[1]).x}
                y2={toSvg(hull[1]).y}
                stroke="#1D4ED8"
                strokeWidth={3}
              />
            ) : null}

            {/* Direction arrow u_theta from origin */}
            <line
              x1={CX}
              y1={CY}
              x2={CX + ux * SCALE * 1.15}
              y2={CY - uy * SCALE * 1.15}
              stroke="#B91C1C"
              strokeWidth={2.2}
            />
            <circle cx={CX + ux * SCALE * 1.15} cy={CY - uy * SCALE * 1.15} r={3.2} fill="#B91C1C" />
            <text
              x={CX + ux * SCALE * 1.32}
              y={CY - uy * SCALE * 1.32 + 4}
              textAnchor="middle"
              fontSize={11}
              fontWeight="700"
              fill="#B91C1C"
            >
              u_θ
            </text>

            {/* Support contact halos */}
            <circle cx={toSvg(supPos.argmax).x} cy={toSvg(supPos.argmax).y} r={11} fill="none" stroke="#1D4ED8" strokeWidth={2} />
            <circle cx={toSvg(supNeg.argmax).x} cy={toSvg(supNeg.argmax).y} r={11} fill="none" stroke="#D97706" strokeWidth={2} />

            {/* Draggable vertices */}
            {points.map((p, idx) => {
              const s = toSvg(p);
              return (
                <g
                  key={idx}
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={() => setDragIdx(idx)}
                >
                  <circle cx={s.x} cy={s.y} r={7.5} fill="#1E40AF" stroke="white" strokeWidth={2} />
                  <text x={s.x} y={s.y - 11} textAnchor="middle" fontSize={10} fontWeight="700" fill="#1E293B">
                    P{idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right: Directional width curve & Cauchy Integral Readouts */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">方向宽度曲线 w_K(θ) 与 Cauchy 积分面积</span>
              <span className="font-mono text-emerald-700">θ ∈ [0, π]</span>
            </div>
            <svg viewBox="0 0 380 185" className="w-full rounded-lg bg-slate-50/70">
              {(() => {
                const yMax = cauchyData.maxW * 1.15;
                const xOf = (deg: number) => 38 + (deg / 180) * 326;
                const yOf = (w: number) => 158 - (w / yMax) * 134;

                const fullPath =
                  `M ${xOf(0).toFixed(1)},158 ` +
                  cauchyData.samples.map((s) => `L ${xOf(s.deg).toFixed(1)},${yOf(s.w).toFixed(1)}`).join(' ') +
                  ` L ${xOf(180).toFixed(1)},158 Z`;

                const partialSamples = cauchyData.samples.filter((s) => s.deg <= thetaDeg);
                const partialPath =
                  partialSamples.length > 0
                    ? `M ${xOf(0).toFixed(1)},158 ` +
                      partialSamples.map((s) => `L ${xOf(s.deg).toFixed(1)},${yOf(s.w).toFixed(1)}`).join(' ') +
                      ` L ${xOf(partialSamples[partialSamples.length - 1].deg).toFixed(1)},158 Z`
                    : '';

                return (
                  <>
                    <line x1={38} y1={158} x2={368} y2={158} stroke="#94A3B8" />
                    <line x1={38} y1={18} x2={38} y2={158} stroke="#94A3B8" />
                    <path d={fullPath} fill="rgba(29, 78, 216, 0.08)" />
                    {partialPath && <path d={partialPath} fill="rgba(15, 118, 110, 0.25)" />}
                    <polyline
                      fill="none"
                      stroke="#1D4ED8"
                      strokeWidth={2.2}
                      points={cauchyData.samples
                        .map((s) => `${xOf(s.deg).toFixed(1)},${yOf(s.w).toFixed(1)}`)
                        .join(' ')}
                    />
                    <line
                      x1={xOf(thetaDeg)}
                      y1={20}
                      x2={xOf(thetaDeg)}
                      y2={158}
                      stroke="#B91C1C"
                      strokeWidth={1.6}
                      strokeDasharray="4 3"
                    />
                    <circle cx={xOf(thetaDeg)} cy={yOf(curWidth)} r={4.5} fill="#B91C1C" />
                    {[0, 45, 90, 135, 180].map((d) => (
                      <text key={d} x={xOf(d)} y={174} textAnchor="middle" fontSize={9.5} fill="#475569" fontFamily="monospace">
                        {d}°
                      </text>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
              <div className="text-[11px] font-semibold text-emerald-900">数值 Cauchy 积分 ½∫₀^π w_K dθ</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-emerald-800">
                {cauchyData.fullHalfInt.toFixed(4)}
              </div>
              <div className="font-mono text-[11px] text-emerald-700">
                累计至 {thetaDeg}°: {cauchyData.partialHalfInt.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3">
              <div className="text-[11px] font-semibold text-blue-900">精确半周长 ½ Per(conv S)</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-blue-800">{semiPer.toFixed(4)}</div>
              <div className="font-mono text-[11px] text-blue-700">
                总周长 Per(K) = {perimeter.toFixed(4)}
              </div>
            </div>
          </div>

          {showMinkowski && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3 text-xs text-teal-950">
              <div className="font-bold">Minkowski 可加性实时验证（K + L）：</div>
              <div className="mt-1 font-mono">
                h_K(u_θ) + h_L(u_θ) = {supPos.val.toFixed(3)} + {supLPos.toFixed(3)} ={' '}
                <strong>{(supPos.val + supLPos).toFixed(3)}</strong> vs h_{'{K+L}'}(u_θ) ={' '}
                <strong>{supSumPos.toFixed(3)}</strong>
              </div>
              <div className="mt-1 font-mono">
                W(K + L) = ½Per(K+L) = <strong>{minkowskiSemiPer.toFixed(4)}</strong> = W(K) + |L| ={' '}
                <strong>{(semiPer + segLen).toFixed(4)}</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </InteractiveLab>
  );
}

/* ============================================================================
 * Lab 3.2: Cat0ComparisonLab
 * 4-Geometry CAT(0) Comparison Triangle & Squared Midpoint Inequality Lab
 * ========================================================================== */

type GeomKind = 'sphere' | 'euclidean' | 'hyperbolic' | 'tripod';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function poincareDist(p: Pt, q: Pt): number {
  const dx = p.x - q.x;
  const dy = p.y - q.y;
  const num = 2 * (dx * dx + dy * dy);
  const den = Math.max(1e-9, (1 - (p.x * p.x + p.y * p.y)) * (1 - (q.x * q.x + q.y * q.y)));
  return Math.acosh(Math.max(1, 1 + num / den));
}

function poincareGeodesicPath(p: Pt, q: Pt, cx: number, cy: number, R_px: number): string {
  const sx1 = cx + p.x * R_px;
  const sy1 = cy - p.y * R_px;
  const sx2 = cx + q.x * R_px;
  const sy2 = cy - q.y * R_px;
  const det = p.x * q.y - p.y * q.x;
  if (Math.abs(det) < 1e-4) {
    return `M ${sx1.toFixed(1)},${sy1.toFixed(1)} L ${sx2.toFixed(1)},${sy2.toFixed(1)}`;
  }
  const b1 = (1 + p.x * p.x + p.y * p.y) / 2;
  const b2 = (1 + q.x * q.x + q.y * q.y) / 2;
  const ox = (b1 * q.y - b2 * p.y) / det;
  const oy = (p.x * b2 - q.x * b1) / det;
  const rUnit = Math.sqrt(Math.max(1e-6, ox * ox + oy * oy - 1));
  const rPx = rUnit * R_px;

  // Sweep flag in SVG coordinates (y inverted!)
  const a1 = Math.atan2(p.y - oy, p.x - ox);
  const a2 = Math.atan2(q.y - oy, q.x - ox);
  let diff = a2 - a1;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  // In standard math coords, diff > 0 is CCW; in SVG (y down), CCW is sweep=0, CW is sweep=1
  const sweep = diff > 0 ? 0 : 1;
  return `M ${sx1.toFixed(1)},${sy1.toFixed(1)} A ${rPx.toFixed(1)},${rPx.toFixed(1)} 0 0 ${sweep} ${sx2.toFixed(1)},${sy2.toFixed(1)}`;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function sphereGeodesicPoints(p: Vec3, q: Vec3, steps = 28): Vec3[] {
  const dot = clamp(p.x * q.x + p.y * q.y + p.z * q.z, -1, 1);
  const omega = Math.acos(dot);
  if (omega < 1e-5) return [p, q];
  const sinO = Math.sin(omega);
  const pts: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const w1 = Math.sin((1 - t) * omega) / sinO;
    const w2 = Math.sin(t * omega) / sinO;
    pts.push({
      x: w1 * p.x + w2 * q.x,
      y: w1 * p.y + w2 * q.y,
      z: w1 * p.z + w2 * q.z,
    });
  }
  return pts;
}

export function Cat0ComparisonLab() {
  const [geom, setGeom] = useState<GeomKind>('hyperbolic');

  // Sphere S^2 params
  const [sphAlphaDeg, setSphAlphaDeg] = useState<number>(48);
  const [sphLatDeg, setSphLatDeg] = useState<number>(48);
  const [sphLonDeg, setSphLonDeg] = useState<number>(0);

  // Euclidean R^2 params
  const [eucA, setEucA] = useState<number>(1.8);
  const [eucZx, setEucZx] = useState<number>(0.4);
  const [eucZy, setEucZy] = useState<number>(1.9);

  // Hyperbolic H^2 params
  const [hypR, setHypR] = useState<number>(0.62);
  const [hypRho, setHypRho] = useState<number>(0.66);
  const [hypAngDeg, setHypAngDeg] = useState<number>(85);

  // Tripod T_3 params
  const [tripA, setTripA] = useState<number>(1.8);
  const [tripB, setTripB] = useState<number>(1.6);

  const metrics = useMemo(() => {
    let dxy = 0;
    let dzx = 0;
    let dzy = 0;
    let dzm = 0;

    if (geom === 'sphere') {
      const a = (sphAlphaDeg * Math.PI) / 180;
      const phi = (sphLatDeg * Math.PI) / 180;
      const psi = (sphLonDeg * Math.PI) / 180;
      const x: Vec3 = { x: Math.cos(a), y: -Math.sin(a), z: 0 };
      const y: Vec3 = { x: Math.cos(a), y: Math.sin(a), z: 0 };
      const m: Vec3 = { x: 1, y: 0, z: 0 };
      const z: Vec3 = {
        x: Math.cos(phi) * Math.cos(psi),
        y: Math.cos(phi) * Math.sin(psi),
        z: Math.sin(phi),
      };
      const sdist = (u: Vec3, v: Vec3) => Math.acos(clamp(u.x * v.x + u.y * v.y + u.z * v.z, -1, 1));
      dxy = sdist(x, y);
      dzx = sdist(z, x);
      dzy = sdist(z, y);
      dzm = sdist(z, m);
    } else if (geom === 'euclidean') {
      dxy = 2 * eucA;
      dzx = Math.hypot(eucZx + eucA, eucZy);
      dzy = Math.hypot(eucZx - eucA, eucZy);
      dzm = Math.hypot(eucZx, eucZy);
    } else if (geom === 'hyperbolic') {
      const pX: Pt = { x: -hypR, y: 0 };
      const pY: Pt = { x: hypR, y: 0 };
      const pM: Pt = { x: 0, y: 0 };
      const rad = (hypAngDeg * Math.PI) / 180;
      const pZ: Pt = { x: hypRho * Math.cos(rad), y: hypRho * Math.sin(rad) };
      dxy = poincareDist(pX, pY);
      dzx = poincareDist(pZ, pX);
      dzy = poincareDist(pZ, pY);
      dzm = poincareDist(pZ, pM);
    } else {
      // Tripod T_3
      dxy = 2 * tripA;
      dzx = tripA + tripB;
      dzy = tripA + tripB;
      dzm = tripB;
    }

    const deltaMid = dzx * dzx + dzy * dzy - 2 * dzm * dzm - 0.5 * dxy * dxy;
    // Euclidean comparison median length via Apollonius:
    const eucCompMedSq = Math.max(0, 0.5 * (dzx * dzx + dzy * dzy) - 0.25 * dxy * dxy);
    const eucCompMed = Math.sqrt(eucCompMedSq);

    // Coordinates of Euclidean comparison triangle with xBar=(-dxy/2, 0), yBar=(dxy/2, 0), mBar=(0,0)
    const xCompZ = dxy > 1e-6 ? (dzx * dzx - dzy * dzy) / (2 * dxy) : 0;
    const yCompZSq = Math.max(0, dzx * dzx - (xCompZ + dxy / 2) * (xCompZ + dxy / 2));
    const yCompZ = Math.sqrt(yCompZSq);

    return { dxy, dzx, dzy, dzm, deltaMid, eucCompMed, xCompZ, yCompZ };
  }, [geom, sphAlphaDeg, sphLatDeg, sphLonDeg, eucA, eucZx, eucZy, hypR, hypRho, hypAngDeg, tripA, tripB]);

  const isCat0Ok = metrics.deltaMid >= -1e-6;

  // Orthographic projection for sphere: camera slightly elevated looking along +x axis
  const projectSphere = (v: Vec3) => {
    // Rotate slightly around y (tilt) so equator & z are clearly visible
    const tilt = 0.28;
    const zRot = v.z * Math.cos(tilt) - v.x * Math.sin(tilt);
    const R = 105;
    return { x: 145 + v.y * R, y: 132 - zRot * R };
  };

  return (
    <InteractiveLab
      id="lab-cat0-comparison"
      title="实验 3.2：四种度量几何中的 CAT(0) 比较三角形与中点平方不等式"
      subtitle="在球面 S²、欧氏平面 ℝ²、双曲 Poincaré 圆盘 ℍ² 与度量三脚架 T₃ 中同步构造测地三角形 △xyz 与其等边长欧氏比较三角形 △x̄ȳz̄。"
      tasks={[
        '在「球面 S²」下观察大圆测地三角形明显比右侧欧氏比较三角形更「胖」：d(z,m) > d(z̄,m̄)，Δ_mid < 0，违反 CAT(0)。',
        '在「欧氏平面 ℝ²」下任意移动 z，验证平行四边形法则恒给出精确等号 Δ_mid = 0 与 d(z,m) = d(z̄,m̄)。',
        '在「双曲圆盘 ℍ²」与「度量三脚架 T₃」中观察三角形更「瘦」：d(z,m) < d(z̄,m̄)，严格满足 CAT(0)；在三脚架中核对精确公式 Δ_mid = 4ab！',
      ]}
    >
      {/* Geometry selector tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            { id: 'sphere', label: '球面 S² (正曲率, 违反)' },
            { id: 'euclidean', label: '欧氏平面 ℝ² (零曲率, 等号)' },
            { id: 'hyperbolic', label: '双曲圆盘 ℍ² (负曲率, CAT(0))' },
            { id: 'tripod', label: '度量三脚架 T₃ (树状, 4ab)' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setGeom(item.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              geom === item.id
                ? item.id === 'sphere'
                  ? 'bg-rose-700 text-white shadow-xs'
                  : 'bg-blue-700 text-white shadow-xs'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Parameter controls per geometry */}
      <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
        {geom === 'sphere' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>底边半角 α</span>
                <span className="font-mono">{sphAlphaDeg}°</span>
              </div>
              <input
                type="range"
                min={12}
                max={75}
                value={sphAlphaDeg}
                onChange={(e) => setSphAlphaDeg(Number(e.target.value))}
                className="mt-1 w-full accent-rose-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>顶点 z 纬度 φ</span>
                <span className="font-mono">{sphLatDeg}°</span>
              </div>
              <input
                type="range"
                min={12}
                max={75}
                value={sphLatDeg}
                onChange={(e) => setSphLatDeg(Number(e.target.value))}
                className="mt-1 w-full accent-rose-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>顶点 z 经度偏移 ψ</span>
                <span className="font-mono">{sphLonDeg}°</span>
              </div>
              <input
                type="range"
                min={-35}
                max={35}
                value={sphLonDeg}
                onChange={(e) => setSphLonDeg(Number(e.target.value))}
                className="mt-1 w-full accent-rose-700"
              />
            </div>
          </div>
        )}

        {geom === 'euclidean' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>底边半长 a</span>
                <span className="font-mono">{eucA.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={2.6}
                step={0.1}
                value={eucA}
                onChange={(e) => setEucA(Number(e.target.value))}
                className="mt-1 w-full accent-blue-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>z 横坐标 z_x</span>
                <span className="font-mono">{eucZx.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-2.2}
                max={2.2}
                step={0.1}
                value={eucZx}
                onChange={(e) => setEucZx(Number(e.target.value))}
                className="mt-1 w-full accent-blue-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>z 纵坐标 z_y</span>
                <span className="font-mono">{eucZy.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.6}
                step={0.1}
                value={eucZy}
                onChange={(e) => setEucZy(Number(e.target.value))}
                className="mt-1 w-full accent-blue-700"
              />
            </div>
          </div>
        )}

        {geom === 'hyperbolic' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>底端半径 r (x=−r, y=+r)</span>
                <span className="font-mono">{hypR.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={0.85}
                step={0.02}
                value={hypR}
                onChange={(e) => setHypR(Number(e.target.value))}
                className="mt-1 w-full accent-blue-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>顶点 z 圆盘半径 ρ</span>
                <span className="font-mono">{hypRho.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={0.86}
                step={0.02}
                value={hypRho}
                onChange={(e) => setHypRho(Number(e.target.value))}
                className="mt-1 w-full accent-blue-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>顶点 z 方位角 θ</span>
                <span className="font-mono">{hypAngDeg}°</span>
              </div>
              <input
                type="range"
                min={25}
                max={155}
                step={2}
                value={hypAngDeg}
                onChange={(e) => setHypAngDeg(Number(e.target.value))}
                className="mt-1 w-full accent-blue-700"
              />
            </div>
          </div>
        )}

        {geom === 'tripod' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>两底臂长 a = d(o,x) = d(o,y)</span>
                <span className="font-mono text-blue-700">{tripA.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.5}
                step={0.1}
                value={tripA}
                onChange={(e) => setTripA(Number(e.target.value))}
                className="mt-1 w-full accent-blue-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>顶臂长 b = d(o,z)</span>
                <span className="font-mono text-emerald-700">{tripB.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.5}
                step={0.1}
                value={tripB}
                onChange={(e) => setTripB(Number(e.target.value))}
                className="mt-1 w-full accent-emerald-700"
              />
            </div>
          </div>
        )}
      </div>

      {/* Side-by-side SVGs: True Space Triangle vs Euclidean Comparison Triangle */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Left SVG: True Geometry */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">
              真实空间中的测地三角形 △xyz
            </span>
            <span className="font-mono text-rose-700">真实中线 d(z,m) = {metrics.dzm.toFixed(3)}</span>
          </div>

          <svg viewBox="0 0 290 250" className="w-full rounded-lg bg-[#FAF8F4]">
            {geom === 'sphere' &&
              (() => {
                const a = (sphAlphaDeg * Math.PI) / 180;
                const phi = (sphLatDeg * Math.PI) / 180;
                const psi = (sphLonDeg * Math.PI) / 180;
                const vX: Vec3 = { x: Math.cos(a), y: -Math.sin(a), z: 0 };
                const vY: Vec3 = { x: Math.cos(a), y: Math.sin(a), z: 0 };
                const vM: Vec3 = { x: 1, y: 0, z: 0 };
                const vZ: Vec3 = {
                  x: Math.cos(phi) * Math.cos(psi),
                  y: Math.cos(phi) * Math.sin(psi),
                  z: Math.sin(phi),
                };

                const toPoly = (pts: Vec3[]) =>
                  pts
                    .map((p) => {
                      const pr = projectSphere(p);
                      return `${pr.x.toFixed(1)},${pr.y.toFixed(1)}`;
                    })
                    .join(' ');

                const pX = projectSphere(vX);
                const pY = projectSphere(vY);
                const pM = projectSphere(vM);
                const pZ = projectSphere(vZ);

                return (
                  <g>
                    <circle cx={145} cy={132} r={105} fill="#FFFDF9" stroke="#CBD5E1" strokeWidth={1.6} />
                    {/* Equator hint */}
                    <ellipse cx={145} cy={132} rx={105} ry={29} fill="none" stroke="#E2E8F0" strokeDasharray="3 3" />
                    {/* Geodesic arcs */}
                    <polyline fill="none" stroke="#1D4ED8" strokeWidth={2.5} points={toPoly(sphereGeodesicPoints(vX, vY))} />
                    <polyline fill="none" stroke="#1D4ED8" strokeWidth={2.5} points={toPoly(sphereGeodesicPoints(vX, vZ))} />
                    <polyline fill="none" stroke="#1D4ED8" strokeWidth={2.5} points={toPoly(sphereGeodesicPoints(vY, vZ))} />
                    <polyline fill="none" stroke="#B91C1C" strokeWidth={2.4} strokeDasharray="5 3" points={toPoly(sphereGeodesicPoints(vZ, vM))} />

                    {[
                      { pt: pX, lbl: 'x', dx: -12, dy: 4, c: '#1E40AF' },
                      { pt: pY, lbl: 'y', dx: 12, dy: 4, c: '#1E40AF' },
                      { pt: pM, lbl: 'm', dx: 0, dy: 16, c: '#0F766E' },
                      { pt: pZ, lbl: 'z', dx: 0, dy: -11, c: '#B91C1C' },
                    ].map((n) => (
                      <g key={n.lbl}>
                        <circle cx={n.pt.x} cy={n.pt.y} r={5} fill={n.c} stroke="white" strokeWidth={1.5} />
                        <text x={n.pt.x + n.dx} y={n.pt.y + n.dy} textAnchor="middle" fontSize={12} fontWeight="700" fill={n.c}>
                          {n.lbl}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })()}

            {geom === 'euclidean' &&
              (() => {
                const scale = 38;
                const cx = 145;
                const cy = 195;
                const pX = { x: cx - eucA * scale, y: cy };
                const pY = { x: cx + eucA * scale, y: cy };
                const pM = { x: cx, y: cy };
                const pZ = { x: cx + eucZx * scale, y: cy - eucZy * scale };
                return (
                  <g>
                    <polygon
                      points={`${pX.x},${pX.y} ${pY.x},${pY.y} ${pZ.x},${pZ.y}`}
                      fill="rgba(29, 78, 216, 0.1)"
                      stroke="#1D4ED8"
                      strokeWidth={2.4}
                    />
                    <line x1={pZ.x} y1={pZ.y} x2={pM.x} y2={pM.y} stroke="#0F766E" strokeWidth={2.4} strokeDasharray="5 3" />
                    {[
                      { pt: pX, lbl: 'x', dx: -11, dy: 5, c: '#1E40AF' },
                      { pt: pY, lbl: 'y', dx: 11, dy: 5, c: '#1E40AF' },
                      { pt: pM, lbl: 'm', dx: 0, dy: 16, c: '#0F766E' },
                      { pt: pZ, lbl: 'z', dx: 0, dy: -11, c: '#B91C1C' },
                    ].map((n) => (
                      <g key={n.lbl}>
                        <circle cx={n.pt.x} cy={n.pt.y} r={5} fill={n.c} stroke="white" strokeWidth={1.5} />
                        <text x={n.pt.x + n.dx} y={n.pt.y + n.dy} textAnchor="middle" fontSize={12} fontWeight="700" fill={n.c}>
                          {n.lbl}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })()}

            {geom === 'hyperbolic' &&
              (() => {
                const cx = 145;
                const cy = 128;
                const R = 104;
                const pX: Pt = { x: -hypR, y: 0 };
                const pY: Pt = { x: hypR, y: 0 };
                const pM: Pt = { x: 0, y: 0 };
                const rad = (hypAngDeg * Math.PI) / 180;
                const pZ: Pt = { x: hypRho * Math.cos(rad), y: hypRho * Math.sin(rad) };
                const toS = (p: Pt) => ({ x: cx + p.x * R, y: cy - p.y * R });
                const sX = toS(pX);
                const sY = toS(pY);
                const sM = toS(pM);
                const sZ = toS(pZ);

                return (
                  <g>
                    <circle cx={cx} cy={cy} r={R} fill="#FFFDF9" stroke="#64748B" strokeWidth={1.8} />
                    <text x={cx} y={cy + R + 14} textAnchor="middle" fontSize={9.5} fill="#64748B">
                      理想边界 ∂ℍ² (|w| = 1)
                    </text>
                    {/* Exact orthogonal-circle geodesics */}
                    <path d={poincareGeodesicPath(pX, pY, cx, cy, R)} fill="none" stroke="#1D4ED8" strokeWidth={2.5} />
                    <path d={poincareGeodesicPath(pX, pZ, cx, cy, R)} fill="none" stroke="#1D4ED8" strokeWidth={2.5} />
                    <path d={poincareGeodesicPath(pY, pZ, cx, cy, R)} fill="none" stroke="#1D4ED8" strokeWidth={2.5} />
                    <path d={poincareGeodesicPath(pZ, pM, cx, cy, R)} fill="none" stroke="#0F766E" strokeWidth={2.4} strokeDasharray="5 3" />

                    {[
                      { pt: sX, lbl: 'x', dx: -10, dy: 14, c: '#1E40AF' },
                      { pt: sY, lbl: 'y', dx: 10, dy: 14, c: '#1E40AF' },
                      { pt: sM, lbl: 'm', dx: 0, dy: 16, c: '#0F766E' },
                      { pt: sZ, lbl: 'z', dx: 0, dy: -10, c: '#B91C1C' },
                    ].map((n) => (
                      <g key={n.lbl}>
                        <circle cx={n.pt.x} cy={n.pt.y} r={5} fill={n.c} stroke="white" strokeWidth={1.5} />
                        <text x={n.pt.x + n.dx} y={n.pt.y + n.dy} textAnchor="middle" fontSize={12} fontWeight="700" fill={n.c}>
                          {n.lbl}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })()}

            {geom === 'tripod' &&
              (() => {
                const hub = { x: 145, y: 138 };
                const maxArm = Math.max(tripA, tripB, 2.2);
                const pxA = (tripA / maxArm) * 92;
                const pxB = (tripB / maxArm) * 92;
                const pX = { x: hub.x - pxA * 0.866, y: hub.y + pxA * 0.5 };
                const pY = { x: hub.x + pxA * 0.866, y: hub.y + pxA * 0.5 };
                const pZ = { x: hub.x, y: hub.y - pxB };

                return (
                  <g>
                    {/* Three tree arms */}
                    <line x1={hub.x} y1={hub.y} x2={pX.x} y2={pX.y} stroke="#1D4ED8" strokeWidth={4} strokeLinecap="round" />
                    <line x1={hub.x} y1={hub.y} x2={pY.x} y2={pY.y} stroke="#1D4ED8" strokeWidth={4} strokeLinecap="round" />
                    <line x1={hub.x} y1={hub.y} x2={pZ.x} y2={pZ.y} stroke="#0F766E" strokeWidth={4} strokeLinecap="round" />
                    {/* Labels */}
                    <text x={(hub.x + pX.x) / 2 - 14} y={(hub.y + pX.y) / 2 + 12} fontSize={11} fontFamily="monospace" fontWeight="700" fill="#1E40AF">
                      a={tripA.toFixed(1)}
                    </text>
                    <text x={(hub.x + pY.x) / 2 + 6} y={(hub.y + pY.y) / 2 + 12} fontSize={11} fontFamily="monospace" fontWeight="700" fill="#1E40AF">
                      a={tripA.toFixed(1)}
                    </text>
                    <text x={hub.x + 10} y={(hub.y + pZ.y) / 2} fontSize={11} fontFamily="monospace" fontWeight="700" fill="#0F766E">
                      b={tripB.toFixed(1)}
                    </text>

                    {[
                      { pt: pX, lbl: 'x', dx: -12, dy: 8, c: '#1E40AF' },
                      { pt: pY, lbl: 'y', dx: 12, dy: 8, c: '#1E40AF' },
                      { pt: hub, lbl: 'm=o', dx: 0, dy: 20, c: '#0F766E' },
                      { pt: pZ, lbl: 'z', dx: 0, dy: -11, c: '#B91C1C' },
                    ].map((n) => (
                      <g key={n.lbl}>
                        <circle cx={n.pt.x} cy={n.pt.y} r={5.5} fill={n.c} stroke="white" strokeWidth={1.5} />
                        <text x={n.pt.x + n.dx} y={n.pt.y + n.dy} textAnchor="middle" fontSize={11.5} fontWeight="700" fill={n.c}>
                          {n.lbl}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })()}
          </svg>
        </div>

        {/* Right SVG: Exact Euclidean Comparison Triangle */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">
              等边长欧氏比较三角形 △x̄ȳz̄ ⊂ ℝ²
            </span>
            <span className="font-mono text-blue-700">欧氏中线 d(z̄,m̄) = {metrics.eucCompMed.toFixed(3)}</span>
          </div>

          <svg viewBox="0 0 290 250" className="w-full rounded-lg bg-slate-50/70">
            {(() => {
              const spanX = Math.max(metrics.dxy, Math.abs(metrics.xCompZ) * 2 + 0.5, 1);
              const spanY = Math.max(metrics.yCompZ, 0.5);
              const scale = Math.min(200 / spanX, 165 / spanY);
              const cx = 145;
              const baseY = 205;
              const pX = { x: cx - (metrics.dxy / 2) * scale, y: baseY };
              const pY = { x: cx + (metrics.dxy / 2) * scale, y: baseY };
              const pM = { x: cx, y: baseY };
              const pZ = { x: cx + metrics.xCompZ * scale, y: baseY - metrics.yCompZ * scale };

              return (
                <g>
                  <polygon
                    points={`${pX.x.toFixed(1)},${pX.y.toFixed(1)} ${pY.x.toFixed(1)},${pY.y.toFixed(1)} ${pZ.x.toFixed(1)},${pZ.y.toFixed(1)}`}
                    fill="rgba(100, 116, 139, 0.1)"
                    stroke="#475569"
                    strokeWidth={2.2}
                  />
                  {/* Euclidean median */}
                  <line
                    x1={pZ.x}
                    y1={pZ.y}
                    x2={pM.x}
                    y2={pM.y}
                    stroke="#1D4ED8"
                    strokeWidth={2.4}
                    strokeDasharray="5 3"
                  />

                  {/* Side length annotations */}
                  <text x={cx} y={baseY + 26} textAnchor="middle" fontSize={10.5} fontFamily="monospace" fill="#334155">
                    d(x,y) = {metrics.dxy.toFixed(3)}
                  </text>
                  <text
                    x={(pX.x + pZ.x) / 2 - 22}
                    y={(pX.y + pZ.y) / 2 - 4}
                    textAnchor="middle"
                    fontSize={10}
                    fontFamily="monospace"
                    fill="#334155"
                  >
                    {metrics.dzx.toFixed(2)}
                  </text>
                  <text
                    x={(pY.x + pZ.x) / 2 + 22}
                    y={(pY.y + pZ.y) / 2 - 4}
                    textAnchor="middle"
                    fontSize={10}
                    fontFamily="monospace"
                    fill="#334155"
                  >
                    {metrics.dzy.toFixed(2)}
                  </text>

                  {[
                    { pt: pX, lbl: 'x̄', dx: -11, dy: 5, c: '#334155' },
                    { pt: pY, lbl: 'ȳ', dx: 11, dy: 5, c: '#334155' },
                    { pt: pM, lbl: 'm̄', dx: 0, dy: 14, c: '#1D4ED8' },
                    { pt: pZ, lbl: 'z̄', dx: 0, dy: -10, c: '#B91C1C' },
                  ].map((n) => (
                    <g key={n.lbl}>
                      <circle cx={n.pt.x} cy={n.pt.y} r={5} fill={n.c} stroke="white" strokeWidth={1.5} />
                      <text x={n.pt.x + n.dx} y={n.pt.y + n.dy} textAnchor="middle" fontSize={12} fontWeight="700" fill={n.c}>
                        {n.lbl}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })()}
          </svg>
        </div>
      </div>

      {/* Verdict & Exact Quantitative Identity */}
      <div
        className={`mt-4 rounded-xl border p-4 ${
          isCat0Ok ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-slate-900">
            CAT(0) 中点平方不等式判据：
            <span className="ml-2">
              <InlineMath>{String.raw`\Delta_{\mathrm{mid}} = d(z,x)^2 + d(z,y)^2 - 2d(z,m)^2 - \tfrac{1}{2}d(x,y)^2`}</InlineMath>
            </span>
          </div>
          <span
            className={`rounded-full px-3 py-1 font-mono text-xs font-bold text-white ${
              !isCat0Ok ? 'bg-rose-700' : Math.abs(metrics.deltaMid) < 1e-4 ? 'bg-blue-700' : 'bg-emerald-700'
            }`}
          >
            {!isCat0Ok
              ? `违反 CAT(0)：Δ_mid = ${metrics.deltaMid.toFixed(4)} < 0`
              : Math.abs(metrics.deltaMid) < 1e-4
                ? `欧氏边界等号：Δ_mid = 0.0000`
                : `严格满足 CAT(0)：Δ_mid = +${metrics.deltaMid.toFixed(4)} > 0`}
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-2 font-mono text-xs sm:grid-cols-3">
          <div className="rounded-lg bg-white p-2.5 shadow-xs">
            <div className="text-[11px] text-slate-500">比较三角形中线关系</div>
            <div className="mt-0.5 font-bold text-slate-900">
              d(z,m) = {metrics.dzm.toFixed(4)} {metrics.dzm > metrics.eucCompMed + 1e-5 ? '>' : Math.abs(metrics.dzm - metrics.eucCompMed) < 1e-5 ? '=' : '<'} d(z̄,m̄) = {metrics.eucCompMed.toFixed(4)}
            </div>
          </div>
          <div className="rounded-lg bg-white p-2.5 shadow-xs">
            <div className="text-[11px] text-slate-500">左端 d(z,x)² + d(z,y)²</div>
            <div className="mt-0.5 font-bold text-slate-900">
              {(metrics.dzx * metrics.dzx + metrics.dzy * metrics.dzy).toFixed(4)}
            </div>
          </div>
          <div className="rounded-lg bg-white p-2.5 shadow-xs">
            <div className="text-[11px] text-slate-500">右端 2d(z,m)² + ½d(x,y)²</div>
            <div className="mt-0.5 font-bold text-slate-900">
              {(2 * metrics.dzm * metrics.dzm + 0.5 * metrics.dxy * metrics.dxy).toFixed(4)}
            </div>
          </div>
        </div>

        {geom === 'tripod' && (
          <div className="mt-2.5">
            <BlockMath>
              {String.raw`\Delta_{\mathrm{mid}}(T_3) = 2(a+b)^2 - 2b^2 - \tfrac{1}{2}(2a)^2 = 4ab = 4 \times ${tripA.toFixed(2)} \times ${tripB.toFixed(2)} = ${(4 * tripA * tripB).toFixed(4)} > 0`}
            </BlockMath>
          </div>
        )}
      </div>
    </InteractiveLab>
  );
}
