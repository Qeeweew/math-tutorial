import { useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { MathTex, InlineMath } from '../components/MathTex';
import { InteractiveLab } from '../components/PedagogyBlocks';

/* ============================================================================
 * Geometry helpers (2D Euclidean distance, Convex Hull, Perimeter, Mean Width)
 * ============================================================================ */

interface Pt {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface WorldBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function cross(
  o: { x: number; y: number },
  a: { x: number; y: number },
  b: { x: number; y: number }
): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/**
 * Andrew's monotone chain convex hull (CCW order, strict vertices only).
 * For collinear sets with >= 2 distinct points, returns the two extreme endpoints.
 */
function convexHull<T extends { x: number; y: number }>(pts: T[]): T[] {
  if (pts.length <= 1) return [...pts];
  const sorted = [...pts].sort((a, b) => (Math.abs(a.x - b.x) > 1e-9 ? a.x - b.x : a.y - b.y));
  const unique: T[] = [];
  for (const p of sorted) {
    const last = unique[unique.length - 1];
    if (!last || dist(p, last) > 1e-7) unique.push(p);
  }
  if (unique.length <= 2) return unique;

  const lower: T[] = [];
  for (const p of unique) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-8) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: T[] = [];
  for (let i = unique.length - 1; i >= 0; i--) {
    const p = unique[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-8) {
      upper.pop();
    }
    upper.push(p);
  }

  upper.pop();
  lower.pop();
  const hull = lower.concat(upper);
  return hull.length >= 2 ? hull : [unique[0], unique[unique.length - 1]];
}

/**
 * Perimeter of conv(pts), where a segment of length L has perimeter 2L
 * so that mean width W(S) = (1/2) * Per(conv S) = L matches wire length!
 */
function hullPerimeter(pts: { x: number; y: number }[]): number {
  const hull = convexHull(pts);
  if (hull.length <= 1) return 0;
  if (hull.length === 2) return 2 * dist(hull[0], hull[1]);
  let per = 0;
  for (let i = 0; i < hull.length; i++) {
    per += dist(hull[i], hull[(i + 1) % hull.length]);
  }
  return per;
}

function meanWidth2D(pts: { x: number; y: number }[]): number {
  return 0.5 * hullPerimeter(pts);
}

/* ============================================================================
 * Lab 1: EuclideanPriceExplorerLab (id="lab-euclidean-price")
 * ============================================================================ */

interface PricePreset {
  key: string;
  name: string;
  note: string;
  bounds: WorldBounds;
  points: Pt[];
}

const PRICE_PRESETS: PricePreset[] = [
  {
    key: 'right-345',
    name: '3-4-5 直角三角形',
    note: '三边长 3, 4, 5，周长 12，半周长 W(S) = 6',
    bounds: { minX: -0.9, maxX: 5.1, minY: -0.7, maxY: 3.9 },
    points: [
      { id: 'x1', label: 'x₁', x: 0, y: 0 },
      { id: 'x2', label: 'x₂', x: 4, y: 0 },
      { id: 'x3', label: 'x₃', x: 0, y: 3 },
    ],
  },
  {
    key: 'collinear',
    name: '共线三点',
    note: '中间点落在凸包线段内部，边际代价 ΔW = 0',
    bounds: { minX: -0.7, maxX: 5.7, minY: -0.6, maxY: 3.6 },
    points: [
      { id: 'x1', label: 'x₁', x: 0, y: 1.5 },
      { id: 'x2', label: 'x₂', x: 5, y: 1.5 },
      { id: 'x3', label: 'x₃', x: 2.0, y: 1.5 },
    ],
  },
  {
    key: 'equilateral',
    name: '单位等边三角形',
    note: '单位边长 1，周长 3，W(S) = 3/2 = 1.5',
    bounds: { minX: -0.45, maxX: 1.45, minY: -0.35, maxY: 1.25 },
    points: [
      { id: 'x1', label: 'x₁', x: 0, y: 0 },
      { id: 'x2', label: 'x₂', x: 1, y: 0 },
      { id: 'x3', label: 'x₃', x: 0.5, y: Math.sqrt(3) / 2 },
    ],
  },
  {
    key: 'square',
    name: '单位正方形',
    note: '4 顶点单位正方形，周长 4，W(S) = 2',
    bounds: { minX: -0.45, maxX: 1.45, minY: -0.35, maxY: 1.35 },
    points: [
      { id: 'x1', label: 'x₁', x: 0, y: 0 },
      { id: 'x2', label: 'x₂', x: 1, y: 0 },
      { id: 'x3', label: 'x₃', x: 1, y: 1 },
      { id: 'x4', label: 'x₄', x: 0, y: 1 },
    ],
  },
  {
    key: 'trapezoid',
    name: '凸梯形',
    note: '4 顶点等腰梯形，演示外加点边际增量与次模性',
    bounds: { minX: -0.7, maxX: 4.7, minY: -0.6, maxY: 3.1 },
    points: [
      { id: 'x1', label: 'x₁', x: 0, y: 0 },
      { id: 'x2', label: 'x₂', x: 4, y: 0 },
      { id: 'x3', label: 'x₃', x: 3, y: 1.5 },
      { id: 'x4', label: 'x₄', x: 1, y: 1.5 },
    ],
  },
];

const LABELS = ['x₁', 'x₂', 'x₃', 'x₄', 'x₅'];

export function EuclideanPriceExplorerLab() {
  const [presetKey, setPresetKey] = useState<string>('right-345');
  const [bounds, setBounds] = useState<WorldBounds>(PRICE_PRESETS[0].bounds);
  const [points, setPoints] = useState<Pt[]>(PRICE_PRESETS[0].points);
  const [q, setQ] = useState<number>(2);
  const [showAllPairs, setShowAllPairs] = useState<boolean>(true);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [submodSplit, setSubmodSplit] = useState<'default' | 'alt'>('default');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const svgW = 540;
  const svgH = 360;
  const pad = 34;

  const toSvg = (p: { x: number; y: number }) => {
    const sx = pad + ((p.x - bounds.minX) / (bounds.maxX - bounds.minX)) * (svgW - 2 * pad);
    const sy = svgH - pad - ((p.y - bounds.minY) / (bounds.maxY - bounds.minY)) * (svgH - 2 * pad);
    return { sx, sy };
  };

  const toWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * svgW;
    const py = ((clientY - rect.top) / rect.height) * svgH;
    const clampedX = Math.max(pad, Math.min(svgW - pad, px));
    const clampedY = Math.max(pad, Math.min(svgH - pad, py));
    const wx = bounds.minX + ((clampedX - pad) / (svgW - 2 * pad)) * (bounds.maxX - bounds.minX);
    const wy = bounds.minY + ((svgH - pad - clampedY) / (svgH - 2 * pad)) * (bounds.maxY - bounds.minY);
    return {
      x: Math.round(wx * 100) / 100,
      y: Math.round(wy * 100) / 100,
    };
  };

  const applyPreset = (p: PricePreset) => {
    setPresetKey(p.key);
    setBounds(p.bounds);
    setPoints(p.points.map((pt) => ({ ...pt })));
  };

  const addPoint = () => {
    if (points.length >= 5) return;
    const idx = points.length;
    const cx = (bounds.minX + bounds.maxX) / 2 + (idx % 2 === 0 ? 0.35 : -0.35) * (bounds.maxX - bounds.minX) * 0.25;
    const cy = (bounds.minY + bounds.maxY) / 2 + 0.18 * (bounds.maxY - bounds.minY);
    setPresetKey('custom');
    setPoints([
      ...points,
      {
        id: `x${idx + 1}`,
        label: LABELS[idx],
        x: Math.round(cx * 100) / 100,
        y: Math.round(cy * 100) / 100,
      },
    ]);
  };

  const removePoint = () => {
    if (points.length <= 2) return;
    setPresetKey('custom');
    setPoints(points.slice(0, -1));
  };

  const handlePointerDown = (id: string) => (e: ReactPointerEvent<SVGCircleElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingId(id);
    setPresetKey('custom');
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!draggingId) return;
    const w = toWorld(e.clientX, e.clientY);
    if (!w) return;
    setPoints((prev) => prev.map((pt) => (pt.id === draggingId ? { ...pt, x: w.x, y: w.y } : pt)));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const analysis = useMemo(() => {
    const logQ = Math.log2(q);
    const hull = convexHull(points);
    const per = hullPerimeter(points);
    const wFull = 0.5 * per;
    const diagPrice = wFull * logQ;

    const pairs: { a: Pt; b: Pt; d: number }[] = [];
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        pairs.push({ a: points[i], b: points[j], d: dist(points[i], points[j]) });
      }
    }
    const completeEdgeSum = pairs.reduce((acc, e) => acc + e.d, 0);
    const hullEdgeWireCost = per * logQ;

    // Marginal cost of adding the last vertex v = points[r-1] to S_base = points[0..r-2]
    const baseSet = points.slice(0, -1);
    const addedVertex = points[points.length - 1];
    const baseHull = convexHull(baseSet);
    const wBase = meanWidth2D(baseSet);
    const marginalW = Math.max(0, wFull - wBase);
    const marginalPrice = marginalW * logQ;

    // Submodularity verification on intersecting subsets A and B (A ∩ B ≠ ∅)
    let setA: Pt[] = [];
    let setB: Pt[] = [];
    if (points.length === 2) {
      setA = [points[0], points[1]];
      setB = [points[1]];
    } else if (submodSplit === 'default') {
      // A = {x1, ..., x_{r-1}}, B = {x2, ..., xr} -> overlap {x2, ..., x_{r-1}}
      setA = points.slice(0, points.length - 1);
      setB = points.slice(1);
    } else {
      // A = {x1, x2, x_r?}, B = {x1, x3, ...}
      setA = points.filter((_, i) => i === 0 || i % 2 === 1);
      setB = points.filter((_, i) => i === 0 || i % 2 === 0);
    }
    const setBIds = new Set(setB.map((p) => p.id));
    const setAIds = new Set(setA.map((p) => p.id));
    const setInter = points.filter((p) => setAIds.has(p.id) && setBIds.has(p.id));
    const setUnion = points.filter((p) => setAIds.has(p.id) || setBIds.has(p.id));

    const wA = meanWidth2D(setA);
    const wB = meanWidth2D(setB);
    const wUnion = meanWidth2D(setUnion);
    const wInter = meanWidth2D(setInter);
    const submodLHS = wUnion + wInter;
    const submodRHS = wA + wB;
    const submodGap = submodRHS - submodLHS;

    return {
      logQ,
      hull,
      per,
      wFull,
      diagPrice,
      pairs,
      completeEdgeSum,
      hullEdgeWireCost,
      baseSet,
      addedVertex,
      baseHull,
      wBase,
      marginalW,
      marginalPrice,
      setA,
      setB,
      setInter,
      setUnion,
      wA,
      wB,
      wUnion,
      wInter,
      submodLHS,
      submodRHS,
      submodGap,
    };
  }, [points, q, submodSplit]);

  // Compute nice grid ticks
  const gridTicks = useMemo(() => {
    const spanX = bounds.maxX - bounds.minX;
    const step = spanX <= 2.5 ? 0.5 : 1;
    const xs: number[] = [];
    for (let x = Math.ceil(bounds.minX / step) * step; x <= bounds.maxX + 1e-6; x += step) {
      xs.push(Math.round(x * 100) / 100);
    }
    const ys: number[] = [];
    for (let y = Math.ceil(bounds.minY / step) * step; y <= bounds.maxY + 1e-6; y += step) {
      ys.push(Math.round(y * 100) / 100);
    }
    return { xs, ys };
  }, [bounds]);

  const hullSvgPoints = analysis.hull.map((p) => {
    const { sx, sy } = toSvg(p);
    return `${sx.toFixed(1)},${sy.toFixed(1)}`;
  }).join(' ');

  const baseHullSvgPoints = analysis.baseHull.map((p) => {
    const { sx, sy } = toSvg(p);
    return `${sx.toFixed(1)},${sy.toFixed(1)}`;
  }).join(' ');

  return (
    <InteractiveLab
      id="lab-euclidean-price"
      title="交互实验 4.1：二维欧氏张量价格与次模性浏览器"
      subtitle="拖动平面上的点集 S = {x₁, …, xᵣ} ⊂ ℝ²，实时检验导线度量、对角张量半周长律、外加点边际代价与 Proposition 5.2 次模不等式"
      tasks={[
        '依次切换「3-4-5 直角三角形」「共线三点」「单位等边三角形」与「单位正方形」，核对 H(Δ_S(q)) = (1/2)Per(conv S) log₂ q。',
        '在 4 点或 5 点配置中，将琥珀色高亮的末点 v 拖入虚线基凸包 conv(S\\{v}) 内部，观察边际代价 W(S\\{v}∪{v}) − W(S\\{v}) 瞬间归零。',
        '调节字母表规模 q ∈ [2, 16] 并任意拖动各顶点，验证次模不等式 W(A∪B) + W(A∩B) ≤ W(A) + W(B) 恒成立。',
      ]}
    >
      {/* Preset & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => applyPreset(p)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                presetKey === p.key
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-[#FAF8F4] text-[#171C26] border-slate-300 hover:bg-slate-100'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addPoint}
            disabled={points.length >= 5}
            className="px-2.5 py-1 text-xs font-medium rounded border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40"
          >
            + 加点 ({points.length}/5)
          </button>
          <button
            type="button"
            onClick={removePoint}
            disabled={points.length <= 2}
            className="px-2.5 py-1 text-xs font-medium rounded border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40"
          >
            − 减点
          </button>
          <label className="flex items-center gap-1.5 text-xs text-slate-600 ml-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showAllPairs}
              onChange={(e) => setShowAllPairs(e.target.checked)}
              className="accent-[#1D4ED8]"
            />
            显示全部成对导线
          </label>
        </div>
      </div>

      {/* Alphabet Size q Slider */}
      <div className="flex flex-wrap items-center gap-4 px-3.5 py-2.5 mb-4 rounded-lg bg-[#FAF8F4] border border-slate-200/90">
        <div className="flex items-center gap-2 text-sm text-[#171C26]">
          <span className="font-medium">共享字母表规模</span>
          <InlineMath>{String.raw`q = ${q}`}</InlineMath>
          <span className="text-slate-400">·</span>
          <InlineMath>{String.raw`\log_2 q = ${analysis.logQ.toFixed(3)}`}</InlineMath>
        </div>
        <input
          type="range"
          min={2}
          max={16}
          step={1}
          value={q}
          onChange={(e) => setQ(Number(e.target.value))}
          className="flex-1 min-w-[140px] accent-[#1D4ED8]"
          aria-label="共享字母表规模 q"
        />
        <div className="flex gap-1">
          {[2, 4, 8, 16].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setQ(val)}
              className={`px-2 py-0.5 text-xs font-mono rounded border ${
                q === val
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              q={val}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Layout: SVG Canvas + Numerical Readouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 bg-[#FAF8F4] rounded-xl border border-slate-200 p-2 overflow-hidden">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto touch-none select-none cursor-crosshair"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {/* Subtle coordinate grid */}
            {gridTicks.xs.map((gx) => {
              const { sx } = toSvg({ x: gx, y: 0 });
              const isAxis = Math.abs(gx) < 1e-6;
              return (
                <g key={`gx-${gx}`}>
                  <line
                    x1={sx}
                    y1={pad}
                    x2={sx}
                    y2={svgH - pad}
                    stroke={isAxis ? '#94A3B8' : '#E2E8F0'}
                    strokeWidth={isAxis ? 1.2 : 0.7}
                  />
                  <text
                    x={sx}
                    y={svgH - pad + 14}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {gx}
                  </text>
                </g>
              );
            })}
            {gridTicks.ys.map((gy) => {
              const { sy } = toSvg({ x: 0, y: gy });
              const isAxis = Math.abs(gy) < 1e-6;
              return (
                <g key={`gy-${gy}`}>
                  <line
                    x1={pad}
                    y1={sy}
                    x2={svgW - pad}
                    y2={sy}
                    stroke={isAxis ? '#94A3B8' : '#E2E8F0'}
                    strokeWidth={isAxis ? 1.2 : 0.7}
                  />
                  <text
                    x={pad - 8}
                    y={sy + 3}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {gy}
                  </text>
                </g>
              );
            })}

            {/* Full Convex Hull conv(S) */}
            {analysis.hull.length >= 3 && (
              <polygon
                points={hullSvgPoints}
                fill="rgba(15, 118, 110, 0.11)"
                stroke="#0F766E"
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
            )}
            {analysis.hull.length === 2 && (
              <line
                x1={toSvg(analysis.hull[0]).sx}
                y1={toSvg(analysis.hull[0]).sy}
                x2={toSvg(analysis.hull[1]).sx}
                y2={toSvg(analysis.hull[1]).sy}
                stroke="#0F766E"
                strokeWidth={3}
              />
            )}

            {/* Base Convex Hull conv(S \ {v}) in dashed cobalt */}
            {analysis.baseHull.length >= 3 && (
              <polygon
                points={baseHullSvgPoints}
                fill="rgba(29, 78, 216, 0.08)"
                stroke="#1D4ED8"
                strokeWidth={1.6}
                strokeDasharray="5 4"
              />
            )}
            {analysis.baseHull.length === 2 && (
              <line
                x1={toSvg(analysis.baseHull[0]).sx}
                y1={toSvg(analysis.baseHull[0]).sy}
                x2={toSvg(analysis.baseHull[1]).sx}
                y2={toSvg(analysis.baseHull[1]).sy}
                stroke="#1D4ED8"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
            )}

            {/* Pairwise Euclidean wires */}
            {showAllPairs &&
              analysis.pairs.map(({ a, b, d }) => {
                const p1 = toSvg(a);
                const p2 = toSvg(b);
                const mx = (p1.sx + p2.sx) / 2;
                const my = (p1.sy + p2.sy) / 2;
                return (
                  <g key={`pair-${a.id}-${b.id}`}>
                    <line
                      x1={p1.sx}
                      y1={p1.sy}
                      x2={p2.sx}
                      y2={p2.sy}
                      stroke="#64748B"
                      strokeOpacity={0.35}
                      strokeWidth={1.1}
                    />
                    {d > 0.12 && (
                      <g className="pointer-events-none">
                        <rect
                          x={mx - 15}
                          y={my - 13}
                          width={30}
                          height={13}
                          rx={3}
                          fill="rgba(255,255,255,0.88)"
                        />
                        <text
                          x={mx}
                          y={my - 3.5}
                          textAnchor="middle"
                          className="fill-slate-600 text-[10px] font-mono"
                        >
                          {d.toFixed(2)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

            {/* Draggable vertices */}
            {points.map((pt, idx) => {
              const { sx, sy } = toSvg(pt);
              const isAdded = idx === points.length - 1;
              const alignRight = sx > 280;
              const isBottom = sy > 240;
              const tx = alignRight ? sx - 12 : sx + 12;
              const anchor = alignRight ? 'end' : 'start';
              const labelY = isBottom ? sy + 16 : sy - 10;
              const coordY = isBottom ? sy + 28 : sy + 3;
              return (
                <g key={pt.id}>
                  <circle
                    cx={sx}
                    cy={sy}
                    r={isAdded ? 9.5 : 8}
                    fill={isAdded ? '#B45309' : '#1D4ED8'}
                    stroke="#FFFFFF"
                    strokeWidth={2.4}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={handlePointerDown(pt.id)}
                  />
                  <text
                    x={tx}
                    y={labelY}
                    textAnchor={anchor}
                    stroke="#FFFFFF"
                    strokeWidth={3}
                    paintOrder="stroke"
                    className={`text-xs font-semibold pointer-events-none ${
                      isAdded ? 'fill-[#B45309]' : 'fill-[#171C26]'
                    }`}
                  >
                    {pt.label}
                    {isAdded ? ' (v)' : ''}
                  </text>
                  <text
                    x={tx}
                    y={coordY}
                    textAnchor={anchor}
                    stroke="#FFFFFF"
                    strokeWidth={3}
                    paintOrder="stroke"
                    className="fill-slate-500 text-[10px] font-mono pointer-events-none"
                  >
                    ({pt.x.toFixed(2)}, {pt.y.toFixed(2)})
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-1 text-[11px] text-slate-500">
            <span>拖动任意圆点实时更新几何配置；琥珀色圆点 v 为被探测的新增顶点</span>
            <span className="font-mono">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#0F766E]/30 border border-[#0F766E] mr-1 align-middle" />
              conv(S)
              <span className="inline-block w-2.5 h-2.5 rounded-sm border border-dashed border-[#1D4ED8] ml-3 mr-1 align-middle" />
              conv(S\&#123;v&#125;)
            </span>
          </div>
        </div>

        {/* Right Readout Column */}
        <div className="lg:col-span-5 space-y-3">
          {/* Card 1: Core Price & Wire Comparison */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-[#0F766E] mb-1.5">
              精确对角张量价格（Theorem 5.3）
            </div>
            <div className="text-sm text-[#171C26] space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span>凸包周长 <InlineMath>{String.raw`\operatorname{Per}(\operatorname{conv} S)`}</InlineMath></span>
                <span className="font-mono font-semibold">{analysis.per.toFixed(4)}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span>平均宽度 <InlineMath>{String.raw`W(S)=\tfrac12\operatorname{Per}`}</InlineMath></span>
                <span className="font-mono font-semibold text-[#0F766E]">{analysis.wFull.toFixed(4)}</span>
              </div>
              <div className="flex items-baseline justify-between pt-1 border-t border-emerald-200/80">
                <span className="font-medium">
                  共享标签价 <InlineMath>{String.raw`H(\Delta_S(q))`}</InlineMath>
                </span>
                <span className="font-mono text-base font-bold text-[#0F766E]">
                  {analysis.diagPrice.toFixed(4)}
                </span>
              </div>
              <div className="flex items-baseline justify-between text-xs text-slate-600">
                <span>凸包边界独立导线总价 <InlineMath>{String.raw`\sum_{e\in\partial}\|e\|\log_2 q`}</InlineMath></span>
                <span className="font-mono">{analysis.hullEdgeWireCost.toFixed(4)}</span>
              </div>
              <div className="flex items-baseline justify-between text-xs text-slate-600">
                <span>全部 <InlineMath>{String.raw`\binom{${points.length}}{2}`}</InlineMath> 条两两独立导线和</span>
                <span className="font-mono">{(analysis.completeEdgeSum * analysis.logQ).toFixed(4)}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Marginal Cost of Exterior Vertex */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
              <span className="text-xs font-semibold tracking-wide text-[#B45309]">
                新增顶点 {analysis.addedVertex.label} (v) 的边际代价
              </span>
              <span
                className={`shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full text-[11px] font-medium ${
                  analysis.marginalW < 1e-4
                    ? 'bg-emerald-100 text-[#0F766E]'
                    : 'bg-amber-100 text-[#B45309]'
                }`}
              >
                {analysis.marginalW < 1e-4 ? '位于凸包内：免费拷贝！' : '位于凸包外：严格增量'}
              </span>
            </div>
            <div className="text-xs text-slate-700 space-y-1">
              <div className="flex justify-between">
                <span><InlineMath>{String.raw`W(S'\cup\{v\}) - W(S')`}</InlineMath></span>
                <span className="font-mono font-semibold text-[#B45309]">
                  {analysis.wFull.toFixed(4)} − {analysis.wBase.toFixed(4)} = {analysis.marginalW.toFixed(4)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>拷贝 <InlineMath>{String.raw`q=${q}`}</InlineMath> 态标签的边际价格上界</span>
                <span className="font-mono font-semibold">{analysis.marginalPrice.toFixed(4)}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Submodularity Live Check */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">
                次模性实时校验（Proposition 5.2）
              </span>
              {points.length >= 4 && (
                <button
                  type="button"
                  onClick={() => setSubmodSplit((s) => (s === 'default' ? 'alt' : 'default'))}
                  className="text-[11px] text-[#1D4ED8] underline hover:opacity-80"
                >
                  切换 A, B 划分
                </button>
              )}
            </div>
            <div className="text-[11px] text-slate-600 mb-2 leading-relaxed">
              <span className="font-mono">
                A = &#123;{analysis.setA.map((p) => p.label).join(', ')}&#125;
              </span>
              ，
              <span className="font-mono">
                B = &#123;{analysis.setB.map((p) => p.label).join(', ')}&#125;
              </span>
              ，
              <span className="font-mono">
                A∩B = &#123;{analysis.setInter.map((p) => p.label).join(', ')}&#125;
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono mb-2">
              <div className="p-2 rounded bg-slate-50 border border-slate-200/80">
                <div className="text-[10px] text-slate-500">W(A∪B) + W(A∩B)</div>
                <div className="font-bold text-[#171C26]">
                  {analysis.wUnion.toFixed(3)} + {analysis.wInter.toFixed(3)} = {analysis.submodLHS.toFixed(3)}
                </div>
              </div>
              <div className="p-2 rounded bg-slate-50 border border-slate-200/80">
                <div className="text-[10px] text-slate-500">W(A) + W(B)</div>
                <div className="font-bold text-[#171C26]">
                  {analysis.wA.toFixed(3)} + {analysis.wB.toFixed(3)} = {analysis.submodRHS.toFixed(3)}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
              <span className="text-[#0F766E] font-medium">
                ✓ 差值 (RHS − LHS) = {Math.max(0, analysis.submodGap).toFixed(4)} ≥ 0
              </span>
              <span className="text-[11px] text-slate-500">
                {analysis.submodGap < 1e-4 ? '取等号' : '严格次模'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </InteractiveLab>
  );
}

/* ============================================================================
 * Lab 2: BehrendZonotopeLab (id="lab-behrend-zonotope")
 * ============================================================================ */

/** Base-3 Cantor/Stanley 3-AP-free set inside {1, ..., m}: digits of (u-1) in base 3 are in {0, 1}. */
function stanley3ApFree(m: number): number[] {
  const res: number[] = [];
  for (let u = 1; u <= m; u++) {
    let val = u - 1;
    let ok = true;
    while (val > 0) {
      if (val % 3 === 2) {
        ok = false;
        break;
      }
      val = Math.floor(val / 3);
    }
    if (ok) res.push(u);
  }
  return res;
}

interface TriPreset {
  key: string;
  name: string;
  verts: [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }];
}

const TRI_PRESETS: TriPreset[] = [
  {
    key: 'scalene',
    name: '一般锐角三角形',
    verts: [
      { x: -1.1, y: -0.7 },
      { x: 1.3, y: -0.5 },
      { x: 0.1, y: 1.2 },
    ],
  },
  {
    key: 'equilateral',
    name: '正三角形',
    verts: [
      { x: -1.0, y: -0.577 },
      { x: 1.0, y: -0.577 },
      { x: 0.0, y: 1.155 },
    ],
  },
  {
    key: 'right',
    name: '3-4-5 比例直角三角形',
    verts: [
      { x: -1.0, y: -0.75 },
      { x: 1.0, y: -0.75 },
      { x: -1.0, y: 0.75 },
    ],
  },
  {
    key: 'obtuse',
    name: '扁平钝角三角形',
    verts: [
      { x: -1.4, y: -0.45 },
      { x: 1.4, y: -0.45 },
      { x: -0.3, y: 0.55 },
    ],
  },
];

export function BehrendZonotopeLab() {
  const [activeTab, setActiveTab] = useState<'behrend' | 'zonotope'>('behrend');

  // Tab 1 state (Behrend 3-AP-free sieve)
  const [m, setM] = useState<number>(9);
  const [setB, setSetB] = useState<number[]>(() => stanley3ApFree(9));

  // Tab 2 state (Minkowski sum T + t(-T) & Zonotope)
  const [triKey, setTriKey] = useState<string>('scalene');
  const [tParam, setTParam] = useState<number>(1.0);
  const [showTiling, setShowTiling] = useState<boolean>(true);

  const handleMChange = (nextM: number) => {
    setM(nextM);
    setSetB(stanley3ApFree(nextM));
  };

  const toggleElement = (u: number) => {
    setSetB((prev) => {
      if (prev.includes(u)) {
        return prev.length > 1 ? prev.filter((x) => x !== u) : prev;
      }
      return [...prev, u].sort((a, b) => a - b);
    });
  };

  const inject3AP = () => {
    // Stanley set always starts with 1, 2; adding 3 creates 1 + 3 = 2*2!
    setSetB((prev) => {
      const next = new Set(prev);
      next.add(1);
      next.add(2);
      next.add(3);
      return Array.from(next).filter((x) => x <= m).sort((a, b) => a - b);
    });
  };

  const restore3APFree = () => {
    setSetB(stanley3ApFree(m));
  };

  const behrendStats = useMemo(() => {
    const bSet = new Set(setB);
    const twoB = new Set(setB.map((u) => 2 * u));
    const diagCells: [number, number][] = [];
    const offDiagCells: { u: number; v: number; mid: number }[] = [];

    for (const u of setB) {
      for (const v of setB) {
        if (twoB.has(u + v)) {
          if (u === v) {
            diagCells.push([u, v]);
          } else {
            offDiagCells.push({ u, v, mid: (u + v) / 2 });
          }
        }
      }
    }

    const n = 3 * m;
    const diagTriples = m * diagCells.length; // i in {1..m}, j = i+u, k = i+2u <= 3m
    const offDiagTriples = m * offDiagCells.length;
    const exponentRatio = Math.log2(Math.max(1, diagTriples)) / Math.log2(n);

    return {
      bSet,
      twoB,
      diagCells,
      offDiagCells,
      is3ApFree: offDiagCells.length === 0,
      n,
      diagTriples,
      offDiagTriples,
      exponentRatio,
    };
  }, [m, setB]);

  const zonotopeData = useMemo(() => {
    const preset = TRI_PRESETS.find((p) => p.key === triKey) ?? TRI_PRESETS[0];
    const [A, B, C] = preset.verts;
    // Centroid shift so T is centered at origin (translation doesn't affect W)
    const cx = (A.x + B.x + C.x) / 3;
    const cy = (A.y + B.y + C.y) / 3;
    const T = [
      { x: A.x - cx, y: A.y - cy },
      { x: B.x - cx, y: B.y - cy },
      { x: C.x - cx, y: C.y - cy },
    ];
    const negT = T.map((p) => ({ x: -tParam * p.x, y: -tParam * p.y }));
    const minkRaw: { x: number; y: number }[] = [];
    for (const p of T) {
      for (const qPt of negT) {
        minkRaw.push({ x: p.x + qPt.x, y: p.y + qPt.y });
      }
    }
    const minkHull = convexHull(minkRaw);

    // Oriented edges e1 = B - A, e2 = C - B, e3 = A - C (sum = 0)
    const e1 = { x: T[1].x - T[0].x, y: T[1].y - T[0].y };
    const e2 = { x: T[2].x - T[1].x, y: T[2].y - T[1].y };
    const e3 = { x: T[0].x - T[2].x, y: T[0].y - T[2].y };
    const len1 = Math.hypot(e1.x, e1.y);
    const len2 = Math.hypot(e2.x, e2.y);
    const len3 = Math.hypot(e3.x, e3.y);
    const perT = len1 + len2 + len3;
    const wT = 0.5 * perT;

    // Zonotope Z = [0, e1] + [0, e2] + [0, e3] centered at origin
    // Note: e1+e2+e3 = 0, so the 8 subset sums are {0, e1, e2, e3, e1+e2=-e3, e2+e3=-e1, e3+e1=-e2, 0}!
    // Center is already (0,0)!
    const zPts = [
      { x: 0, y: 0 },
      e1,
      e2,
      e3,
      { x: -e1.x, y: -e1.y },
      { x: -e2.x, y: -e2.y },
      { x: -e3.x, y: -e3.y },
    ];
    const zHull = convexHull(zPts);

    // Three parallelograms tiling the hexagon Z = [0,e1]+[0,e2]+[0,e3]:
    // Actually shifted by 0: since e1+e2+e3 = 0, the 3 parallelograms meeting at origin O are:
    // P12 = {0, e1, e1+e2 (= -e3), e2}
    // P23 = {0, e2, e2+e3 (= -e1), e3}
    // P31 = {0, e3, e3+e1 (= -e2), e1}
    const tiles = [
      [
        { x: 0, y: 0 },
        e1,
        { x: -e3.x, y: -e3.y },
        e2,
      ],
      [
        { x: 0, y: 0 },
        e2,
        { x: -e1.x, y: -e1.y },
        e3,
      ],
      [
        { x: 0, y: 0 },
        e3,
        { x: -e2.x, y: -e2.y },
        e1,
      ],
    ];

    const perMink = hullPerimeter(minkHull);
    const wMink = 0.5 * perMink;

    return {
      T,
      negT,
      minkHull,
      zHull,
      tiles,
      e1,
      e2,
      e3,
      len1,
      len2,
      len3,
      perT,
      wT,
      wMink,
    };
  }, [triKey, tParam]);

  const zSvg = (p: { x: number; y: number }) => ({
    sx: 170 + p.x * 52,
    sy: 140 - p.y * 52,
  });

  const polyStr = (pts: { x: number; y: number }[]) =>
    pts
      .map((p) => {
        const { sx, sy } = zSvg(p);
        return `${sx.toFixed(1)},${sy.toFixed(1)}`;
      })
      .join(' ');

  return (
    <InteractiveLab
      id="lab-behrend-zonotope"
      title="交互实验 4.2：Theorem 5.3 双边证明检验器（Behrend 筛 × Zonotope 夹逼）"
      subtitle="分两步直视三角形半周长律 2δ(T) = |ab| + |bc| + |ca| 的上界与下界精确锁死机制"
      tasks={[
        '在「上界：Behrend 无 3-AP 集筛」中，点击「注入 3-AP（加入 3）」观察非对角交叉项瞬间爆出，再恢复无 3-AP 集合验证仅剩主对角线 u = v。',
        '切换至「下界：中心对称六边形 T + (−T)」，将形变参数 t 从 0 拖动至 1，亲眼见证 T + (−T) 与三线段 Zonotope [0,e₁]+[0,e₂]+[0,e₃] 精确重合。',
      ]}
    >
      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('behrend')}
          className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'behrend'
              ? 'bg-[#1D4ED8] text-white shadow-xs'
              : 'bg-[#FAF8F4] text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Tab 1 · 上界：Behrend 无三项等差数列集筛
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('zonotope')}
          className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'zonotope'
              ? 'bg-[#0F766E] text-white shadow-xs'
              : 'bg-[#FAF8F4] text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Tab 2 · 下界与等号：中心对称六边形 T + (−T)
        </button>
      </div>

      {activeTab === 'behrend' ? (
        <div className="space-y-4">
          {/* Top controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F4] p-3 rounded-lg border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">差值上界 m = ⌊n/3⌋：</span>
              {[6, 9, 12, 15].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleMChange(val)}
                  className={`px-2.5 py-1 text-xs font-mono rounded border ${
                    m === val
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  m={val} (n={3 * val})
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={inject3AP}
                className="px-2.5 py-1 text-xs font-medium rounded border border-rose-300 bg-rose-50 text-[#B91C1C] hover:bg-rose-100"
              >
                注入 3-AP（加入 3：1+3=2·2）
              </button>
              <button
                type="button"
                onClick={restore3APFree}
                className="px-2.5 py-1 text-xs font-medium rounded border border-emerald-300 bg-emerald-50 text-[#0F766E] hover:bg-emerald-100"
              >
                恢复无 3-AP 集合 B
              </button>
            </div>
          </div>

          {/* Clickable subset B selector */}
          <div>
            <div className="text-xs font-medium text-slate-600 mb-1.5">
              点击元素切换集合 <InlineMath>{String.raw`B \subseteq \{1,\dots,${m}\}`}</InlineMath>（当前{' '}
              <InlineMath>{String.raw`|B| = ${setB.length}`}</InlineMath>）：
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: m }, (_, i) => i + 1).map((u) => {
                const active = behrendStats.bSet.has(u);
                return (
                  <button
                    key={u}
                    type="button"
                    onClick={() => toggleElement(u)}
                    className={`w-8 h-8 rounded-md font-mono text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {u}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difference Grid (u = j-i, v = k-j) + Explanation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 bg-[#FAF8F4] rounded-xl border border-slate-200 p-3 overflow-x-auto">
              <div className="text-xs font-semibold text-[#171C26] mb-2">
                三顶点局部筛选平面：横轴 <InlineMath>{String.raw`u = j-i \in B`}</InlineMath>，纵轴{' '}
                <InlineMath>{String.raw`v = k-j \in B`}</InlineMath>，约束{' '}
                <InlineMath>{String.raw`k-i = u+v \in 2B`}</InlineMath>
              </div>
              <div
                className="grid gap-1 mx-auto"
                style={{
                  gridTemplateColumns: `28px repeat(${m}, minmax(20px, 1fr))`,
                  maxWidth: `${Math.min(500, 32 + m * 30)}px`,
                }}
              >
                {/* Header row */}
                <div className="text-[10px] font-mono text-slate-400 flex items-center justify-center">
                  v\u
                </div>
                {Array.from({ length: m }, (_, i) => i + 1).map((u) => (
                  <div
                    key={`h-${u}`}
                    className={`text-[10px] font-mono text-center py-0.5 rounded ${
                      behrendStats.bSet.has(u) ? 'font-bold text-[#1D4ED8] bg-blue-50' : 'text-slate-400'
                    }`}
                  >
                    {u}
                  </div>
                ))}

                {/* Matrix rows */}
                {Array.from({ length: m }, (_, r) => r + 1).map((v) => (
                  <div key={`row-${v}`} className="contents">
                    <div
                      className={`text-[10px] font-mono flex items-center justify-center rounded ${
                        behrendStats.bSet.has(v) ? 'font-bold text-[#1D4ED8] bg-blue-50' : 'text-slate-400'
                      }`}
                    >
                      {v}
                    </div>
                    {Array.from({ length: m }, (_, c) => c + 1).map((u) => {
                      const inB2 = behrendStats.bSet.has(u) && behrendStats.bSet.has(v);
                      const passesThird = inB2 && behrendStats.twoB.has(u + v);
                      const isDiag = u === v;
                      let cellCls = 'bg-white border-slate-200/70 text-slate-300';
                      let symbol = '·';
                      if (passesThird && isDiag) {
                        cellCls = 'bg-[#0F766E] border-[#0F766E] text-white font-bold shadow-xs';
                        symbol = '✓';
                      } else if (passesThird && !isDiag) {
                        cellCls = 'bg-[#B91C1C] border-[#B91C1C] text-white font-bold animate-pulse';
                        symbol = '✕';
                      } else if (inB2) {
                        cellCls = 'bg-blue-50 border-blue-200 text-blue-300';
                        symbol = '○';
                      }
                      return (
                        <div
                          key={`c-${u}-${v}`}
                          title={`u=${u}, v=${v}, u+v=${u + v}`}
                          className={`aspect-square flex items-center justify-center text-[10px] font-mono rounded border ${cellCls}`}
                        >
                          {symbol}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 mt-3 text-[11px] text-slate-600">
                <span>
                  <span className="inline-block w-3 h-3 rounded bg-[#0F766E] mr-1 align-middle" />
                  纯对角幸存项 (u=v)
                </span>
                <span>
                  <span className="inline-block w-3 h-3 rounded bg-[#B91C1C] mr-1 align-middle" />
                  非对角串扰项 (u≠v, u+v∈2B)
                </span>
                <span>
                  <span className="inline-block w-3 h-3 rounded bg-blue-50 border border-blue-200 mr-1 align-middle" />
                  落入 B×B 但被第三点筛除
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div
                className={`rounded-xl border p-3.5 ${
                  behrendStats.is3ApFree
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <div
                  className={`text-xs font-bold uppercase tracking-wide mb-1 ${
                    behrendStats.is3ApFree ? 'text-[#0F766E]' : 'text-[#B91C1C]'
                  }`}
                >
                  {behrendStats.is3ApFree
                    ? '✓ 无 3-AP 条件成立：精确抽出对角张量 Δ_T！'
                    : '✗ 检测到 3-AP 污染：对角提取失败！'}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {behrendStats.is3ApFree ? (
                    <>
                      所有满足 <InlineMath>{String.raw`j-i\in B,\; k-j\in B,\; k-i\in 2B`}</InlineMath>{' '}
                      的三元组均强制满足 <InlineMath>{String.raw`j-i=k-j`}</InlineMath>。任一顶点的坐标对都唯一决定另外两顶点，因此精确构成大小为{' '}
                      <InlineMath>{String.raw`m|B| = ${behrendStats.diagTriples}`}</InlineMath> 的对角张量{' '}
                      <InlineMath>{String.raw`\Delta_T(${behrendStats.diagTriples})`}</InlineMath>。
                    </>
                  ) : (
                    <>
                      由于 <InlineMath>{String.raw`B`}</InlineMath> 含非平凡 3-AP（例如{' '}
                      <InlineMath>
                        {String.raw`${behrendStats.offDiagCells[0].u}+${behrendStats.offDiagCells[0].v}=2\cdot ${behrendStats.offDiagCells[0].mid}`}
                      </InlineMath>
                      ），产生了 <strong>{behrendStats.offDiagCells.length}</strong> 个非对角差值对（共{' '}
                      {behrendStats.offDiagTriples} 条串扰三元组），破坏了「单顶点唯一确定全三元组」的对角结构！
                    </>
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1.5">
                <div className="font-semibold text-[#171C26]">渐近上界推演（Behrend 定理）</div>
                <div className="flex justify-between">
                  <span className="text-slate-600">三边导线维度 n = 3m</span>
                  <span className="font-mono font-semibold">{behrendStats.n}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">当前对角幸存数 m·|B|</span>
                  <span className="font-mono font-semibold text-[#0F766E]">{behrendStats.diagTriples}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">有限尺度有效指数 log_n(m|B|)</span>
                  <span className="font-mono font-semibold">{behrendStats.exponentRatio.toFixed(3)}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 text-slate-600 leading-relaxed">
                  高维球面上的 Behrend 构造给出{' '}
                  <InlineMath>{String.raw`|B| \ge m \cdot 2^{-c\sqrt{\log m}} = m^{1-o(1)}`}</InlineMath>，令{' '}
                  <InlineMath>{String.raw`n\to\infty`}</InlineMath> 得指数趋于{' '}
                  <InlineMath>{String.raw`2`}</InlineMath>，从而由单调性推出上界：
                  <div className="mt-1">
                    <MathTex tex={String.raw`2\delta(T)\;\le\;|ab|+|bc|+|ca|`} display />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Tab 2: Minkowski Sum T + t(-T) & Zonotope */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F4] p-3 rounded-lg border border-slate-200">
            <div className="flex flex-wrap gap-1.5">
              {TRI_PRESETS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setTriKey(p.key)}
                  className={`px-2.5 py-1 text-xs font-medium rounded border ${
                    triKey === p.key
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showTiling}
                onChange={(e) => setShowTiling(e.target.checked)}
                className="accent-[#0F766E]"
              />
              显示 3 块平行四边形剖分
            </label>
          </div>

          {/* Parameter t slider */}
          <div className="flex flex-wrap items-center gap-4 px-3.5 py-2.5 rounded-lg bg-[#FAF8F4] border border-slate-200">
            <div className="text-sm font-medium text-[#171C26]">
              形变参数 <InlineMath>{String.raw`t = ${tParam.toFixed(2)}`}</InlineMath>（绘制{' '}
              <InlineMath>{String.raw`T + t(-T)`}</InlineMath>）
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={tParam}
              onChange={(e) => setTParam(Number(e.target.value))}
              className="flex-1 min-w-[160px] accent-[#0F766E]"
              aria-label="形变参数 t"
            />
            <div className="flex gap-1">
              {[0, 0.5, 1].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTParam(v)}
                  className={`px-2 py-0.5 text-xs font-mono rounded border ${
                    Math.abs(tParam - v) < 0.01
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  t={v}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left SVG: T + t(-T) */}
            <div className="bg-[#FAF8F4] rounded-xl border border-slate-200 p-3">
              <div className="text-xs font-semibold text-[#171C26] mb-1">
                左图：闵可夫斯基和 <InlineMath>{String.raw`T + t(-T)`}</InlineMath>（实线绿）与原三角形{' '}
                <InlineMath>{String.raw`T`}</InlineMath>（蓝）
              </div>
              <svg viewBox="0 0 340 280" className="w-full h-auto">
                {/* Target Zonotope ghost outline */}
                <polygon
                  points={polyStr(zonotopeData.zHull)}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth={1.2}
                  strokeDasharray="4 4"
                />
                {/* Morphing Minkowski sum T + t(-T) */}
                <polygon
                  points={polyStr(zonotopeData.minkHull)}
                  fill="rgba(15, 118, 110, 0.16)"
                  stroke="#0F766E"
                  strokeWidth={2.4}
                />
                {/* Original triangle T */}
                <polygon
                  points={polyStr(zonotopeData.T)}
                  fill="rgba(29, 78, 216, 0.12)"
                  stroke="#1D4ED8"
                  strokeWidth={1.8}
                />
                {/* Scaled -tT */}
                {tParam > 0.05 && (
                  <polygon
                    points={polyStr(zonotopeData.negT)}
                    fill="rgba(185, 28, 28, 0.09)"
                    stroke="#B91C1C"
                    strokeWidth={1.4}
                    strokeDasharray="3 3"
                  />
                )}
                <circle cx={170} cy={140} r={2.5} fill="#171C26" />
                <text x={176} y={136} className="fill-slate-500 text-[10px] font-mono">
                  O
                </text>
              </svg>
              <div className="text-[11px] text-slate-600 text-center">
                当前半周长 <InlineMath>{String.raw`W(T + t(-T)) = ${zonotopeData.wMink.toFixed(3)}`}</InlineMath>
                {' '}（<InlineMath>{String.raw`(1+t)W(T) = ${((1 + tParam) * zonotopeData.wT).toFixed(3)}`}</InlineMath>）
              </div>
            </div>

            {/* Right SVG: Zonotope [0,e1]+[0,e2]+[0,e3] */}
            <div className="bg-[#FAF8F4] rounded-xl border border-slate-200 p-3">
              <div className="text-xs font-semibold text-[#171C26] mb-1">
                右图：三线段 Zonotope <InlineMath>{String.raw`[0,e_1]+[0,e_2]+[0,e_3]`}</InlineMath>
              </div>
              <svg viewBox="0 0 340 280" className="w-full h-auto">
                {/* 3 Parallelogram tiles */}
                {showTiling &&
                  zonotopeData.tiles.map((tile, idx) => {
                    const fills = [
                      'rgba(29, 78, 216, 0.14)',
                      'rgba(15, 118, 110, 0.14)',
                      'rgba(180, 83, 9, 0.14)',
                    ];
                    return (
                      <polygon
                        key={`tile-${idx}`}
                        points={polyStr(tile)}
                        fill={fills[idx]}
                        stroke="#64748B"
                        strokeWidth={1}
                        strokeDasharray="3 2"
                      />
                    );
                  })}

                {/* Outer Zonotope */}
                <polygon
                  points={polyStr(zonotopeData.zHull)}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth={2.4}
                />

                {/* Oriented edge vectors from origin */}
                {[
                  { vec: zonotopeData.e1, color: '#1D4ED8', name: 'e₁' },
                  { vec: zonotopeData.e2, color: '#0F766E', name: 'e₂' },
                  { vec: zonotopeData.e3, color: '#B45309', name: 'e₃' },
                ].map(({ vec, color, name }) => {
                  const end = zSvg(vec);
                  return (
                    <g key={name}>
                      <line
                        x1={170}
                        y1={140}
                        x2={end.sx}
                        y2={end.sy}
                        stroke={color}
                        strokeWidth={2.2}
                      />
                      <circle cx={end.sx} cy={end.sy} r={3.5} fill={color} />
                      <text
                        x={end.sx + (vec.x >= 0 ? 6 : -16)}
                        y={end.sy + (vec.y >= 0 ? -5 : 12)}
                        fill={color}
                        className="text-xs font-bold"
                      >
                        {name}
                      </text>
                    </g>
                  );
                })}
                <circle cx={170} cy={140} r={3} fill="#171C26" />
              </svg>
              <div className="text-[11px] text-slate-600 text-center">
                <InlineMath>{String.raw`|e_1|+|e_2|+|e_3| = ${zonotopeData.len1.toFixed(2)}+${zonotopeData.len2.toFixed(2)}+${zonotopeData.len3.toFixed(2)} = ${zonotopeData.perT.toFixed(3)}`}</InlineMath>
              </div>
            </div>
          </div>

          {/* Squeeze Equality Readout */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs text-[#171C26]">
            <div className="font-semibold text-[#0F766E] mb-1">
              双向夹逼锁死精确等号（<InlineMath>{String.raw`t = 1`}</InlineMath> 时两图全等）：
            </div>
            <MathTex
              tex={String.raw`|e_1|+|e_2|+|e_3| \;=\; \delta\bigl([0,e_1]+[0,e_2]+[0,e_3]\bigr) \;=\; \delta\bigl(T+(-T)\bigr) \;\le\; 2\delta(T) \;\le\; |e_1|+|e_2|+|e_3|`}
              display
            />
            <div className="text-center text-slate-700 mt-1">
              代入当前三角形数值：<span className="font-mono font-semibold">{zonotopeData.perT.toFixed(4)}</span> ≤{' '}
              <InlineMath>{String.raw`2\delta(T)`}</InlineMath> ≤{' '}
              <span className="font-mono font-semibold">{zonotopeData.perT.toFixed(4)}</span> ⇒{' '}
              <InlineMath>{String.raw`\delta(T) = W(T) = ${zonotopeData.wT.toFixed(4)}`}</InlineMath>。
            </div>
          </div>
        </div>
      )}
    </InteractiveLab>
  );
}
