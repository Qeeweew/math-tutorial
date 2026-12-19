import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FileWarning,
  FlaskConical,
  GitBranch,
  GraduationCap,
  Move,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { ContentChapterId } from '../types/course';
import {
  ALL_EXERCISE_IDS,
  ALL_LAB_IDS,
  CHAPTERS,
  PART_META,
  PART_ORDER,
} from '../data/courseMeta';
import { GLOSSARY } from '../data/glossary';
import { useProgress } from '../context/ProgressContext';
import { MathTex } from '../components/MathTex';

interface Point2D {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface PresetConfig {
  id: string;
  label: string;
  points: Point2D[];
  note: string;
}

const PREVIEW_PRESETS: PresetConfig[] = [
  {
    id: 'right-345',
    label: '3-4-5 直角三角形',
    points: [
      { id: 'p1', label: 'x_1', x: -1.8, y: -1.3 },
      { id: 'p2', label: 'x_2', x: 2.2, y: -1.3 },
      { id: 'p3', label: 'x_3', x: -1.8, y: 1.7 },
    ],
    note: '边长恰为 3、4、5，周长 12，故 W(S) = 6.00。',
  },
  {
    id: 'equilateral',
    label: '等边三角形',
    points: [
      { id: 'p1', label: 'x_1', x: -1.5, y: -1.1 },
      { id: 'p2', label: 'x_2', x: 1.5, y: -1.1 },
      { id: 'p3', label: 'x_3', x: 0, y: -1.1 + 3 * Math.sqrt(3) * 0.5 },
    ],
    note: '三边均为 3.00，半周长 W(S) = 4.50，恰为单边长的 3/2 倍。',
  },
  {
    id: 'square',
    label: '正方形 (4 点)',
    points: [
      { id: 'p1', label: 'x_1', x: -1.4, y: -1.4 },
      { id: 'p2', label: 'x_2', x: 1.4, y: -1.4 },
      { id: 'p3', label: 'x_3', x: 1.4, y: 1.4 },
      { id: 'p4', label: 'x_4', x: -1.4, y: 1.4 },
    ],
    note: '边长 2.80，周长 11.20，平均宽度 W(S) = 5.60。',
  },
  {
    id: 'trapezoid',
    label: '凸梯形 (Ch 9 构型)',
    points: [
      { id: 'p1', label: 'A', x: -2.2, y: -1.1 },
      { id: 'p2', label: 'T', x: 2.2, y: -1.1 },
      { id: 'p3', label: 'M', x: 1.1, y: 1.2 },
      { id: 'p4', label: 'L', x: -1.1, y: 1.2 },
    ],
    note: '四点梯形构型中，半周长略大于底边 |AT|，这正是第 9 章解码矛盾的几何来源。',
  },
  {
    id: 'interior',
    label: '凸包内点测试 (4 点)',
    points: [
      { id: 'p1', label: 'x_1', x: -2.0, y: -1.4 },
      { id: 'p2', label: 'x_2', x: 2.0, y: -1.4 },
      { id: 'p3', label: 'x_3', x: 0.0, y: 1.9 },
      { id: 'p4', label: 'x_4', x: 0.0, y: -0.2 },
    ],
    note: '拖动内部点 x_4 在三角形内移动，凸包 conv(S) 与平均宽度 W(S) 完全不变。',
  },
];

function cross(o: Point2D, a: Point2D, b: Point2D): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

function computeConvexHull(pts: Point2D[]): Point2D[] {
  if (pts.length <= 2) return pts;
  const sorted = [...pts].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const lower: Point2D[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-9) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Point2D[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-9) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return [...lower, ...upper];
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function MeanWidthHeroPreview() {
  const [presetId, setPresetId] = useState<string>('right-345');
  const [points, setPoints] = useState<Point2D[]>(() =>
    PREVIEW_PRESETS[0].points.map((p) => ({ ...p })),
  );
  const [q, setQ] = useState<number>(4);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const W_SVG = 440;
  const H_SVG = 280;
  const WORLD_X = 3.2; // [-3.2, 3.2]
  const WORLD_Y = 2.15; // [-2.15, 2.15]

  const toSvgX = (x: number) => ((x + WORLD_X) / (2 * WORLD_X)) * W_SVG;
  const toSvgY = (y: number) => ((WORLD_Y - y) / (2 * WORLD_Y)) * H_SVG;

  const clientToWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * W_SVG;
    const sy = ((clientY - rect.top) / rect.height) * H_SVG;
    const wx = (sx / W_SVG) * (2 * WORLD_X) - WORLD_X;
    const wy = WORLD_Y - (sy / H_SVG) * (2 * WORLD_Y);
    return {
      x: Math.max(-2.85, Math.min(2.85, Math.round(wx * 20) / 20)),
      y: Math.max(-1.85, Math.min(1.85, Math.round(wy * 20) / 20)),
    };
  };

  const applyPreset = (preset: PresetConfig) => {
    setPresetId(preset.id);
    setPoints(preset.points.map((p) => ({ ...p })));
  };

  const hull = useMemo(() => computeConvexHull(points), [points]);
  const hullIds = useMemo(() => new Set(hull.map((p) => p.id)), [hull]);

  const edges = useMemo(() => {
    if (hull.length < 2) return [];
    if (hull.length === 2) {
      return [{ a: hull[0], b: hull[1], len: dist(hull[0], hull[1]) }];
    }
    return hull.map((p, i) => {
      const next = hull[(i + 1) % hull.length];
      return { a: p, b: next, len: dist(p, next) };
    });
  }, [hull]);

  const perimeter = useMemo(() => {
    if (hull.length === 2) return 2 * dist(hull[0], hull[1]);
    return edges.reduce((acc, e) => acc + e.len, 0);
  }, [hull, edges]);

  const meanWidth = perimeter / 2;
  const log2Q = Math.log2(q);
  const tensorPrice = meanWidth * log2Q;
  const interiorPoints = points.filter((p) => !hullIds.has(p.id));
  const activePreset = PREVIEW_PRESETS.find((p) => p.id === presetId);

  return (
    <div className="rounded-2xl border border-[#D8D1C4] bg-white p-5 shadow-[0_6px_28px_-12px_rgba(23,28,38,0.12)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#1D4ED8] uppercase">
            <Move className="h-3.5 w-3.5" />
            互动几何预览 · Euclidean Theorem 1.1 &amp; 5.3
          </div>
          <h2 className="font-serif-sc text-base font-bold text-[#171C26]">
            平面点集 <MathTex tex={String.raw`S \subset \mathbb{R}^2`} /> 的凸包平均宽度与对角张量谱价
          </h2>
        </div>
        <button
          type="button"
          onClick={() => applyPreset(activePreset ?? PREVIEW_PRESETS[0])}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-[#5F6B7A] hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          重置点位
        </button>
      </div>

      {/* Preset buttons */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {PREVIEW_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
              presetId === preset.id
                ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#333D4E] hover:border-[#93C5FD]'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Interactive SVG Canvas */}
      <div className="relative overflow-hidden rounded-xl border border-[#E4DFD5] bg-[#FAF8F4]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W_SVG} ${H_SVG}`}
          className="block h-auto w-full select-none touch-none"
          onPointerMove={(e) => {
            if (!draggingId) return;
            const { x, y } = clientToWorld(e.clientX, e.clientY);
            setPoints((prev) =>
              prev.map((pt) => (pt.id === draggingId ? { ...pt, x, y } : pt)),
            );
          }}
          onPointerUp={() => setDraggingId(null)}
          onPointerCancel={() => setDraggingId(null)}
          onPointerLeave={() => setDraggingId(null)}
        >
          {/* Subtle grid */}
          {[-3, -2, -1, 0, 1, 2, 3].map((gx) => (
            <line
              key={`gx-${gx}`}
              x1={toSvgX(gx)}
              y1={0}
              x2={toSvgX(gx)}
              y2={H_SVG}
              stroke={gx === 0 ? '#D5CEC1' : '#EAE4D9'}
              strokeWidth={gx === 0 ? 1.2 : 0.8}
            />
          ))}
          {[-2, -1, 0, 1, 2].map((gy) => (
            <line
              key={`gy-${gy}`}
              x1={0}
              y1={toSvgY(gy)}
              x2={W_SVG}
              y2={toSvgY(gy)}
              stroke={gy === 0 ? '#D5CEC1' : '#EAE4D9'}
              strokeWidth={gy === 0 ? 1.2 : 0.8}
            />
          ))}

          {/* Convex Hull Fill */}
          {hull.length >= 3 && (
            <polygon
              points={hull.map((p) => `${toSvgX(p.x)},${toSvgY(p.y)}`).join(' ')}
              fill="rgba(29, 78, 216, 0.10)"
              stroke="#1D4ED8"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          )}
          {hull.length === 2 && (
            <line
              x1={toSvgX(hull[0].x)}
              y1={toSvgY(hull[0].y)}
              x2={toSvgX(hull[1].x)}
              y2={toSvgY(hull[1].y)}
              stroke="#1D4ED8"
              strokeWidth={2.2}
            />
          )}

          {/* Edge length labels */}
          {edges.map((e, idx) => {
            const mx = (toSvgX(e.a.x) + toSvgX(e.b.x)) / 2;
            const my = (toSvgY(e.a.y) + toSvgY(e.b.y)) / 2;
            const dx = toSvgX(e.b.x) - toSvgX(e.a.x);
            const dy = toSvgY(e.b.y) - toSvgY(e.a.y);
            const norm = Math.hypot(dx, dy) || 1;
            const ox = (dy / norm) * 12;
            const oy = (-dx / norm) * 12;
            return (
              <g key={`edge-${idx}`}>
                <rect
                  x={mx + ox - 18}
                  y={my + oy - 9}
                  width={36}
                  height={17}
                  rx={4}
                  fill="rgba(255,255,255,0.9)"
                  stroke="#E4DFD5"
                  strokeWidth={0.8}
                />
                <text
                  x={mx + ox}
                  y={my + oy + 3.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#1D4ED8"
                  fontWeight={600}
                >
                  {e.len.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Dashed connectors from interior points to hull centroid */}
          {interiorPoints.map((pt) => (
            <circle
              key={`int-ring-${pt.id}`}
              cx={toSvgX(pt.x)}
              cy={toSvgY(pt.y)}
              r={13}
              fill="none"
              stroke="#0F766E"
              strokeWidth={1.2}
              strokeDasharray="3 3"
            />
          ))}

          {/* Draggable Points */}
          {points.map((pt) => {
            const isHull = hullIds.has(pt.id);
            const isDragging = draggingId === pt.id;
            const cx = toSvgX(pt.x);
            const cy = toSvgY(pt.y);
            // Offset vertex label cleanly away from the polygon interior
            const meanX = points.reduce((acc, p) => acc + toSvgX(p.x), 0) / points.length;
            const meanY = points.reduce((acc, p) => acc + toSvgY(p.y), 0) / points.length;
            const vx = cx - meanX;
            const vy = cy - meanY;
            const vlen = Math.hypot(vx, vy) || 1;
            const lx = Math.max(18, Math.min(W_SVG - 18, cx + (vx / vlen) * 16));
            const ly = Math.max(16, Math.min(H_SVG - 24, cy + (vy / vlen) * 15 + 3));
            return (
              <g
                key={pt.id}
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDraggingId(pt.id);
                }}
              >
                <circle cx={cx} cy={cy} r={16} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isDragging ? 8.5 : 7}
                  fill={isHull ? '#1D4ED8' : '#0F766E'}
                  stroke="#FFFFFF"
                  strokeWidth={2.5}
                />
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="Inter, sans-serif"
                  fontWeight={700}
                  fill="#171C26"
                  stroke="#FFFFFF"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}

          <text
            x={10}
            y={H_SVG - 9}
            fontSize="10"
            fill="#5F6B7A"
            fontFamily="Inter, sans-serif"
          >
            拖动任意顶点观察 conv(S) 与半周长 W(S) 实时变化
          </text>
        </svg>
      </div>

      {/* Alphabet size slider */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#EFEAE0] bg-[#FAF8F4] px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-[#333D4E]">
          <span>
            共享标签字母表大小 <MathTex tex={String.raw`q = ${q}`} />
          </span>
          <span className="font-mono-code text-[#1D4ED8]">
            (<MathTex tex={String.raw`\log_2 q = ${log2Q.toFixed(2)}`} />)
          </span>
        </div>
        <input
          type="range"
          min={2}
          max={16}
          step={1}
          value={q}
          onChange={(e) => setQ(Number(e.target.value))}
          aria-label="共享标签字母表大小 q"
          className="w-36 sm:w-44"
        />
      </div>

      {/* Central Identity Box */}
      <div className="mt-3 rounded-xl border border-[#D8E2F3] bg-[#F8FAFC] px-4 py-3">
        <MathTex
          display
          className="!my-0 text-[13px]"
          tex={String.raw`\begin{aligned} H\bigl(\Delta_S(${q})\bigr) &= W(S)\log_2 ${q} = \tfrac{1}{2}\operatorname{Per}(\operatorname{conv} S)\log_2 ${q} \\ &= ${meanWidth.toFixed(2)} \times ${log2Q.toFixed(2)} = \mathbf{${tensorPrice.toFixed(2)}} \end{aligned}`}
        />
        <div className="mt-2 grid grid-cols-3 gap-2 border-t border-[#E4DFD5] pt-2.5 text-center">
          <div>
            <div className="text-[11px] text-[#5F6B7A]">凸包周长</div>
            <div className="font-mono-code text-sm font-bold text-[#171C26]">
              {perimeter.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#5F6B7A]">平均宽度 W(S)</div>
            <div className="font-mono-code text-sm font-bold text-[#1D4ED8]">
              {meanWidth.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#5F6B7A]">凸包顶点数</div>
            <div className="font-mono-code text-sm font-bold text-[#0F766E]">
              {hull.length} / {points.length}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-[#5F6B7A]">
        {interiorPoints.length > 0
          ? `当前点 ${interiorPoints.map((p) => p.label).join(', ')} 位于凸包内部，不改变 conv(S)，其边际平均宽度增量为 0。`
          : activePreset?.note}
      </p>
    </div>
  );
}

interface DagNodeSpec {
  id: ContentChapterId;
  x: number;
  y: number;
  w: number;
  h: number;
  shortTitle: string;
  tag: string;
  kind: 'prerequisite' | 'core-theory' | 'application';
}

const DAG_NODES: DagNodeSpec[] = [
  { id: 'ch0', x: 18, y: 26, w: 144, h: 76, shortTitle: '第0章 线代基石', tag: '域·秩·SVD·外代数', kind: 'prerequisite' },
  { id: 'ch1', x: 182, y: 26, w: 144, h: 76, shortTitle: '第1章 多重线性', tag: '张量·秩·扁平化', kind: 'prerequisite' },
  { id: 'ch2', x: 346, y: 26, w: 144, h: 76, shortTitle: '第2章 渐近谱', tag: 'Fekete·谱点·普通和', kind: 'prerequisite' },
  { id: 'ch3', x: 510, y: 26, w: 144, h: 76, shortTitle: '第3章 凸与CAT(0)', tag: '平均宽度·非正曲率', kind: 'prerequisite' },
  { id: 'ch4', x: 674, y: 26, w: 144, h: 76, shortTitle: '第4章 欧氏张量', tag: '半周长律·立方体排除', kind: 'core-theory' },
  { id: 'ch5', x: 838, y: 26, w: 144, h: 76, shortTitle: '第5章 复杂度组合', tag: 'ω=9/4·VP≠VNP·向日葵', kind: 'application' },
  { id: 'ch6', x: 265, y: 184, w: 255, h: 76, shortTitle: '第6章 赋值、p进数与阿代尔', tag: 'Ostrowski · 域迹 · 乘积公式', kind: 'prerequisite' },
  { id: 'ch7', x: 614, y: 184, w: 264, h: 76, shortTitle: '第7章 算术张量与阿代尔桥', tag: '双误差模谱 · Adelic Thm A.1', kind: 'core-theory' },
  { id: 'ch8', x: 32, y: 336, w: 292, h: 82, shortTitle: '第8章 分支 A · 推广黎曼猜想', tag: 'ERH (Family 384) · 不依赖 Hodge/ABC', kind: 'application' },
  { id: 'ch9', x: 354, y: 336, w: 292, h: 82, shortTitle: '第9章 分支 B · abc 与 Vojta', tag: 'Family 383 · 无环: abc核→Vojta→有效abc', kind: 'application' },
  { id: 'ch10', x: 676, y: 336, w: 292, h: 82, shortTitle: '第10章 分支 C · 周期与超越数论', tag: 'Hodge→单值群→Schanuel/MZV (Family 382)', kind: 'application' },
];

const DAG_EDGES: Array<[ContentChapterId, ContentChapterId]> = [
  ['ch0', 'ch1'],
  ['ch0', 'ch3'],
  ['ch0', 'ch4'],
  ['ch0', 'ch6'],
  ['ch1', 'ch2'],
  ['ch2', 'ch3'],
  ['ch3', 'ch4'],
  ['ch4', 'ch5'],
  ['ch4', 'ch7'],
  ['ch6', 'ch7'],
  ['ch7', 'ch8'],
  ['ch7', 'ch9'],
  ['ch7', 'ch10'],
];

function getRelatedSet(target: ContentChapterId | null): Set<ContentChapterId> {
  if (!target) return new Set();
  const related = new Set<ContentChapterId>([target]);
  // Ancestors
  const upQueue: ContentChapterId[] = [target];
  while (upQueue.length > 0) {
    const cur = upQueue.shift()!;
    for (const [from, to] of DAG_EDGES) {
      if (to === cur && !related.has(from)) {
        related.add(from);
        upQueue.push(from);
      }
    }
  }
  // Descendants
  const downQueue: ContentChapterId[] = [target];
  while (downQueue.length > 0) {
    const cur = downQueue.shift()!;
    for (const [from, to] of DAG_EDGES) {
      if (from === cur && !related.has(to)) {
        related.add(to);
        downQueue.push(to);
      }
    }
  }
  return related;
}

function CurriculumDag() {
  const { navigate, completedChapters } = useProgress();
  const [hovered, setHovered] = useState<ContentChapterId | null>(null);
  const related = useMemo(() => getRelatedSet(hovered), [hovered]);

  const nodeFill = (kind: DagNodeSpec['kind'], isHighlighted: boolean) => {
    if (kind === 'prerequisite') return isHighlighted ? '#DBEAFE' : '#EFF6FF';
    if (kind === 'core-theory') return isHighlighted ? '#CCFBF1' : '#F0FDFA';
    return isHighlighted ? '#FEF3C7' : '#FFFBEB';
  };

  const nodeStroke = (kind: DagNodeSpec['kind']) => {
    if (kind === 'prerequisite') return '#2563EB';
    if (kind === 'core-theory') return '#0F766E';
    return '#B45309';
  };

  const isEdgeHighlighted = (from: ContentChapterId, to: ContentChapterId) => {
    if (!hovered) return true;
    return related.has(from) && related.has(to);
  };

  return (
    <section className="rounded-2xl border border-[#E4DFD5] bg-white p-5 sm:p-7 shadow-[0_2px_12px_-6px_rgba(23,28,38,0.06)]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0F766E] uppercase">
            <GitBranch className="h-3.5 w-3.5" />
            全书严格无环依赖图 (Theorem-Level DAG)
          </div>
          <h2 className="font-serif-sc text-xl font-bold text-[#171C26] sm:text-2xl">
            11 章（第 0–10 章）知识拓扑：线代根节点、共同主干与三大独立数论分支
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5F6B7A] sm:text-sm">
            点击任意章节节点即可直达阅读；悬停可高亮该章的全部先修祖先与后继分支。第 0 章作为全书线性代数根节点，向下贯通第 1 章张量积、第 3/4 章内积与外代数，以及第 6 章商空间与域迹；且 ERH（第 8 章）与 abc/Vojta（第 9 章）均不依赖 Hodge 滤过与单值群（第 10 章）。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-[#1D4ED8]">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#2563EB] bg-[#EFF6FF]" />
            前置基石 (Ch 0,1,2,3,6)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#0F766E] bg-[#F0FDFA]" />
            核心理论 (Ch 4,7)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#B45309]">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#B45309] bg-[#FFFBEB]" />
            前沿应用 (Ch 5,8,9,10)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 1000 462"
          className="min-w-[780px] w-full h-auto select-none"
          role="img"
          aria-label="算术张量几何 11 章（第 0–10 章）依赖关系有向无环图"
        >
          <defs>
            <marker
              id="dag-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#64748B" />
            </marker>
            <marker
              id="dag-arrow-hi"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#1D4ED8" />
            </marker>
          </defs>

          {/* Subtle grouping band for 3 independent branches */}
          <rect
            x={16}
            y={314}
            width={968}
            height={132}
            rx={14}
            fill="#FAF8F4"
            stroke="#E4DFD5"
            strokeDasharray="5 4"
          />
          <text
            x={500}
            y={436}
            textAnchor="middle"
            fontSize="11"
            fill="#5F6B7A"
            fontFamily="Inter, sans-serif"
            fontWeight={600}
          >
            由 Adelic Theorem A.1 分叉出的三大彼此独立证明引擎（分支 A、B、C 在定理层级严格无环且互不依赖）
          </text>

          {/* Primary spine edges */}
          {[
            { from: 'ch0' as const, to: 'ch1' as const, x1: 162, y1: 64, x2: 180, y2: 64 },
            { from: 'ch1' as const, to: 'ch2' as const, x1: 326, y1: 64, x2: 344, y2: 64 },
            { from: 'ch2' as const, to: 'ch3' as const, x1: 490, y1: 64, x2: 508, y2: 64 },
            { from: 'ch3' as const, to: 'ch4' as const, x1: 654, y1: 64, x2: 672, y2: 64 },
            { from: 'ch4' as const, to: 'ch5' as const, x1: 818, y1: 64, x2: 836, y2: 64 },
            { from: 'ch4' as const, to: 'ch7' as const, x1: 746, y1: 102, x2: 746, y2: 182 },
            { from: 'ch6' as const, to: 'ch7' as const, x1: 520, y1: 222, x2: 612, y2: 222 },
          ].map((e) => {
            const hi = isEdgeHighlighted(e.from, e.to);
            return (
              <line
                key={`${e.from}-${e.to}`}
                x1={e.x1}
                y1={e.y1}
                x2={e.x2}
                y2={e.y2}
                stroke={hovered && hi ? '#1D4ED8' : '#94A3B8'}
                strokeWidth={hovered && hi ? 2.2 : 1.6}
                opacity={hi ? 1 : 0.22}
                markerEnd={hovered && hi ? 'url(#dag-arrow-hi)' : 'url(#dag-arrow)'}
              />
            );
          })}

          {/* Ch 0 cross-chapter bridges: Ch 0 -> Ch 6 (similarity/trace/quotient) and Ch 0 -> Ch 3 & Ch 4 (inner product/Hilbert/exterior) */}
          {(
            [
              {
                from: 'ch0' as const,
                to: 'ch6' as const,
                d: 'M 90 102 L 90 222 L 263 222',
                dashed: false,
              },
              {
                from: 'ch0' as const,
                to: 'ch3' as const,
                d: 'M 90 102 L 90 138 L 582 138 L 582 104',
                dashed: true,
              },
              {
                from: 'ch0' as const,
                to: 'ch4' as const,
                d: 'M 90 138 L 704 138 L 704 104',
                dashed: true,
              },
            ] as const
          ).map((bridge) => {
            const hi = isEdgeHighlighted(bridge.from, bridge.to);
            return (
              <path
                key={`${bridge.from}-${bridge.to}`}
                d={bridge.d}
                fill="none"
                stroke={hovered && hi ? '#1D4ED8' : '#94A3B8'}
                strokeWidth={hovered && hi ? 2.1 : 1.4}
                strokeDasharray={bridge.dashed ? '4 4' : undefined}
                strokeLinejoin="round"
                opacity={hi ? 0.9 : 0.18}
                markerEnd={hovered && hi ? 'url(#dag-arrow-hi)' : 'url(#dag-arrow)'}
              />
            );
          })}

          {/* Clean bridge annotations (zero overlap with lines/nodes) */}
          <text
            x={398}
            y={155}
            textAnchor="middle"
            fontSize="10.2"
            fill="#5F6B7A"
            fontFamily="Inter, sans-serif"
          >
            内积 · Hilbert · 外代数反对易子 → Ch 3 / Ch 4
          </text>
          <text
            x={178}
            y={214}
            textAnchor="middle"
            fontSize="10.2"
            fill="#5F6B7A"
            fontFamily="Inter, sans-serif"
          >
            相似不变迹 · 商空间
          </text>
          <text
            x={178}
            y={236}
            textAnchor="middle"
            fontSize="10"
            fill="#768394"
            fontFamily="Inter, sans-serif"
          >
            （可跳读直达数论线）
          </text>

          {/* Fan-out paths from ch7 (center 746, bottom 260) to ch8 (178), ch9 (500), ch10 (822) */}
          {(
            [
              { to: 'ch8' as const, d: 'M 746 260 L 746 292 L 178 292 L 178 334' },
              { to: 'ch9' as const, d: 'M 746 260 L 746 292 L 500 292 L 500 334' },
              { to: 'ch10' as const, d: 'M 746 260 L 746 292 L 822 292 L 822 334' },
            ] as const
          ).map((branch) => {
            const hi = isEdgeHighlighted('ch7', branch.to);
            return (
              <path
                key={`ch7-${branch.to}`}
                d={branch.d}
                fill="none"
                stroke={hovered && hi ? '#1D4ED8' : '#94A3B8'}
                strokeWidth={hovered && hi ? 2.2 : 1.6}
                strokeLinejoin="round"
                opacity={hi ? 1 : 0.22}
                markerEnd={hovered && hi ? 'url(#dag-arrow-hi)' : 'url(#dag-arrow)'}
              />
            );
          })}

          {/* Interactive Chapter Nodes */}
          {DAG_NODES.map((node) => {
            const isDimmed = hovered !== null && !related.has(node.id);
            const isSelf = hovered === node.id;
            const isDone = Boolean(completedChapters[node.id]);
            const stroke = nodeStroke(node.kind);

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`前往${node.shortTitle}`}
                className="cursor-pointer outline-none"
                opacity={isDimmed ? 0.3 : 1}
                onMouseEnter={() => setHovered(node.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(node.id)}
                onBlur={() => setHovered(null)}
                onClick={() => navigate(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(node.id);
                  }
                }}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx={10}
                  fill={nodeFill(node.kind, isSelf)}
                  stroke={stroke}
                  strokeWidth={isSelf ? 2.4 : 1.4}
                />
                {isDone && (
                  <circle
                    cx={node.x + node.w - 14}
                    cy={node.y + 14}
                    r={6}
                    fill="#0F766E"
                  />
                )}
                {isDone && (
                  <path
                    d={`M ${node.x + node.w - 17} ${node.y + 14} l 2 2 l 4 -4`}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                <text
                  x={node.x + node.w / 2}
                  y={node.y + 32}
                  textAnchor="middle"
                  fontSize={node.w < 160 ? '11.8' : '12.5'}
                  fontWeight={700}
                  fill="#171C26"
                  fontFamily="Noto Serif SC, Georgia, serif"
                >
                  {node.shortTitle}
                </text>
                <text
                  x={node.x + node.w / 2}
                  y={node.y + 54}
                  textAnchor="middle"
                  fontSize={node.w < 160 ? '9.6' : '10.2'}
                  fill="#475569"
                  fontFamily="Inter, sans-serif"
                >
                  {node.tag}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

const KIND_PILL: Record<
  'prerequisite' | 'core-theory' | 'application',
  { label: string; className: string }
> = {
  prerequisite: {
    label: '前置基石',
    className: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  },
  'core-theory': {
    label: '核心理论',
    className: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
  },
  application: {
    label: '前沿应用',
    className: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
};

const FAMILY_EVIDENCE = [
  {
    family: 'Family 379',
    chapters: 'Ch 4–5',
    topic: '欧氏张量几何、矩阵乘法 ω = 9/4、Valiant 层次、FFT 与向日葵',
    formalized:
      '有限维欧氏平均宽度律；VF ⊊ VBP ⊊ VP ⊊ VNP（全特征）；矩阵乘法精确指数 ω=9/4、α=1/2 与矩形公式；有限阿贝尔 FFT 及多带整数乘法 1/2 对数指数（弱 ETH）；固定瓣数向日葵指数界 C_r^k。',
    unformalized:
      '无穷维实 Hilbert 空间扩张；方格图显式 n^{Ω((log n)^{1/12})} 下界；永久式/哈密顿圈次指数边界电路下界；多项式乘法下界；整数除法/开方界；向日葵 B_r^k 显式界。',
  },
  {
    family: 'Family 382',
    chapters: 'Ch 7, 10',
    topic: '算术张量几何、Hodge 滤过、单值群与超越数论',
    formalized:
      '复与 p 进 Schanuel 猜想；e 与 π 代数独立；强四指数猜想；π, ζ(3), ζ(5), ... 联合代数独立；Hoffman {2,3}-基与 Zagier 维数公式 (1−t²−t³)⁻¹；Leopoldt 与 Gross–Kuz\'min；曲线周期无理指数 2 与子空间定理。',
    unformalized:
      'Comparator 顶层声明未覆盖：一般张量界、Hodge 滤过阿代尔比较、单值群周期轨道定理、阿贝尔簇 Mumford–Tate 猜想、实指数域可判定性、Gross 领项公式与 p 进指数图局部维数公式。',
  },
  {
    family: 'Family 383',
    chapters: 'Ch 9–10',
    topic: 'abc 猜想、有效截断 Vojta、强 Bombieri–Lang 与有效 Zilber–Pink',
    formalized:
      '经典与有效 abc（显式截断与原始递归计算最优 K_ε）；数域与高维 abc；有界次数截断 Vojta 不等式（精确系数 1）及例外集计算；Lang 几何猜想与强 Bombieri–Lang；复混合 Shimura 簇有效 Zilber–Pink 与最优子簇列表算法。',
    unformalized:
      '有限性陈述未直接包含按曲线亏格与数域给出的一致有理点数上界（论文层面由 Caporaso–Harris–Mazur 定理进一步导出）。',
  },
  {
    family: 'Family 384',
    chapters: 'Ch 8',
    topic: '所有数域 Dedekind ζ_K(s) 的推广黎曼猜想 (ERH)',
    formalized:
      '全部数域 Dedekind ζ_K(s) 在临界带 0 < Re s < 1 内的 ERH；经典 RH；本原 Dirichlet 特征 GRH；有限阶 Hecke L 函数带内全纯与零点位置；Artin L 函数带内零点与极点均位于 Re s = 1/2。',
    unformalized:
      '论文与文档明确声明：不排除 Artin L 函数在临界线 Re s = 1/2 上出现极点（即不包含完整 Artin 全纯性猜想）。',
  },
];

export default function HomePage() {
  const { navigate, completedChapters, exploredLabs, completedExercises } = useProgress();

  const doneChaptersCount = CHAPTERS.filter((c) => completedChapters[c.id]).length;
  const doneLabsCount = ALL_LAB_IDS.filter((id) => exploredLabs[id]).length;
  const doneExercisesCount = ALL_EXERCISE_IDS.filter((id) => completedExercises[id]).length;

  return (
    <div className="mx-auto w-full max-w-[68rem] px-4 py-8 sm:px-8 sm:py-10 lg:py-12 space-y-12">
      {/* HERO SECTION */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD6CA] bg-white px-3 py-1 text-xs font-medium text-[#333D4E]">
            <GraduationCap className="h-3.5 w-3.5 text-[#1D4ED8]" />
            互动大学数学教材与研究专著导读 · openai/math
          </div>

          <div className="space-y-3">
            <h1 className="font-serif-sc text-3xl font-bold tracking-tight text-[#171C26] sm:text-4xl lg:text-[2.55rem] lg:leading-[1.2]">
              欧氏与算术张量几何
              <span className="mt-1.5 block text-xl font-semibold text-[#1D4ED8] sm:text-2xl">
                从高等数学与线性代数到复杂度与数论前沿
              </span>
            </h1>
            <p className="text-[15.5px] leading-[1.85] text-[#333D4E]">
              本互动教材面向刚进入大学的数学与理工科读者：全书以第 0 章<strong>线性代数基石</strong>（域、商空间、矩阵秩、SVD 与外代数）为起点，沿严密透明的 11 章递进路线，从张量积、次可加极限与凸几何出发，系统建构{' '}
              <strong>Strassen 渐近谱</strong>、<strong>欧氏张量几何</strong>、
              <strong>代数数论与阿代尔张量比较</strong>，并清晰拆解{' '}
              <span className="font-mono-code text-[13.5px] font-semibold text-[#171C26]">
                openai/math
              </span>{' '}
              预印本通向代数复杂度、ERH、abc/Vojta 与超越数论的证明骨架。
            </p>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('ch0')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1E40AF] cursor-pointer"
            >
              从第 0 章线代基石起步
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('ch1')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D1C9BC] bg-white px-4 py-2.5 text-sm font-semibold text-[#171C26] hover:border-[#0F766E] hover:text-[#0F766E] cursor-pointer"
            >
              <Compass className="h-4 w-4" />
              已有线代基础？直达第 1 章张量
            </button>
            <button
              type="button"
              onClick={() => navigate('glossary')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4DFD5] bg-[#F3EFE7] px-4 py-2.5 text-sm font-medium text-[#333D4E] hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              术语索引 ({GLOSSARY.length})
            </button>
          </div>

          {/* Live Study Progress Metrics */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#E4DFD5] bg-white p-4">
            <div>
              <div className="text-[11px] font-medium text-[#5F6B7A]">章节进度</div>
              <div className="mt-0.5 font-mono-code text-lg font-bold text-[#171C26]">
                {doneChaptersCount}
                <span className="text-xs font-normal text-[#5F6B7A]"> / {CHAPTERS.length}</span>
              </div>
            </div>
            <div className="border-l border-[#EFEAE0] pl-3">
              <div className="text-[11px] font-medium text-[#5F6B7A]">互动实验室</div>
              <div className="mt-0.5 font-mono-code text-lg font-bold text-[#1D4ED8]">
                {doneLabsCount}
                <span className="text-xs font-normal text-[#5F6B7A]"> / {ALL_LAB_IDS.length}</span>
              </div>
            </div>
            <div className="border-l border-[#EFEAE0] pl-3">
              <div className="text-[11px] font-medium text-[#5F6B7A]">习题掌握</div>
              <div className="mt-0.5 font-mono-code text-lg font-bold text-[#0F766E]">
                {doneExercisesCount}
                <span className="text-xs font-normal text-[#5F6B7A]">
                  {' '}
                  / {ALL_EXERCISE_IDS.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Math Preview on right */}
        <div className="lg:col-span-6">
          <MeanWidthHeroPreview />
        </div>
      </section>

      {/* INTERACTIVE 11-CHAPTER DAG */}
      <CurriculumDag />

      {/* 4-PART / 11-CHAPTER SYLLABUS */}
      <section className="space-y-8">
        <div className="border-b border-[#E4DFD5] pb-4">
          <h2 className="font-serif-sc text-2xl font-bold text-[#171C26]">
            四编 11 章（第 0–10 章）教学大纲
          </h2>
          <p className="mt-1 text-sm text-[#5F6B7A]">
            共 {CHAPTERS.length} 章（第 0–10 章）、{ALL_LAB_IDS.length} 个可交互数学实验室与 {ALL_EXERCISE_IDS.length} 道分难度隐藏解答习题；前置章节与前沿理论均清晰标明经典数学与预印本边界。
          </p>
        </div>

        {PART_ORDER.map((partKey) => {
          const part = PART_META[partKey];
          const partChapters = CHAPTERS.filter((c) => c.part === partKey);
          return (
            <div key={partKey} className="space-y-4">
              <div className="flex flex-col gap-1 border-l-4 border-[#171C26] pl-4">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="font-serif-sc text-lg font-bold text-[#171C26]">
                    {part.label}
                  </h3>
                  <span className="font-mono-code text-xs text-[#5F6B7A]">{part.english}</span>
                </div>
                <p className="text-xs leading-relaxed text-[#5F6B7A] sm:text-sm">
                  {part.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {partChapters.map((ch) => {
                  const pill = KIND_PILL[ch.kind];
                  const isDone = Boolean(completedChapters[ch.id]);
                  const labsDone = ch.labIds.filter((id) => exploredLabs[id]).length;
                  const exDone = ch.exerciseIds.filter((id) => completedExercises[id]).length;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => navigate(ch.id)}
                      className={`group flex flex-col justify-between rounded-xl border bg-white p-5 text-left shadow-[0_1px_3px_rgba(23,28,38,0.03)] hover:border-[#1D4ED8] hover:shadow-[0_6px_20px_-10px_rgba(29,78,216,0.22)] cursor-pointer ${
                        isDone ? 'border-[#99F6E4]' : 'border-[#E4DFD5]'
                      }`}
                    >
                      <div>
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-code text-xs font-bold text-[#1D4ED8]">
                              CH {String(ch.number).padStart(2, '0')}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${pill.className}`}
                            >
                              {pill.label}
                            </span>
                          </div>
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 text-[#0F766E]" />
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#5F6B7A]">
                              <Clock className="h-3 w-3" />
                              {ch.readTimeMinutes}m
                            </span>
                          )}
                        </div>

                        <h4 className="font-serif-sc text-[16px] font-bold leading-snug text-[#171C26] group-hover:text-[#1D4ED8]">
                          第 {ch.number} 章 · {ch.title}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5F6B7A]">
                          {ch.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#EFEAE0] pt-3 text-[11px] text-[#5F6B7A]">
                        <div className="flex items-center gap-2.5 font-mono-code">
                          <span className="inline-flex items-center gap-1">
                            <FlaskConical className="h-3 w-3 text-[#1D4ED8]" />
                            {labsDone}/{ch.labIds.length}
                          </span>
                          <span>
                            习题 {exDone}/{ch.exerciseIds.length}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-0.5 font-medium text-[#1D4ED8] opacity-80 group-hover:opacity-100">
                          阅读
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* ACADEMIC STATUS & LEAN 4 FORMALIZATION BOUNDARY */}
      <section className="overflow-hidden rounded-2xl border border-[#D8D1C4] bg-white shadow-[0_2px_12px_-6px_rgba(23,28,38,0.06)]">
        <div className="border-b border-[#E4DFD5] bg-[#171C26] px-6 py-5 text-[#FAF8F4]">
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wide text-[#93C5FD] uppercase">
            <ShieldCheck className="h-4 w-4" />
            学术状态与 Lean 4 形式化边界说明
          </div>
          <h2 className="font-serif-sc text-xl font-bold">
            区分“经典已确立数学”与 openai/math 预印本形式化范围
          </h2>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#DDD6CA] bg-[#FAF8F4] p-4 text-xs leading-relaxed text-[#333D4E] space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#171C26] text-sm">
                <FileWarning className="h-4 w-4 text-[#B45309]" />
                原始研究手稿定位（引自 openai/math README）
              </div>
              <p>
                <span className="font-mono-code font-semibold">openai/math</span> 仓库收录 748 篇手稿（379+ 结果家族）与 212,385 个 Lean 文件，由 OpenAI 内部模型生成。仓库 README 明确指出：这些手稿应被视作<strong>原始研究数据（raw research data）</strong>而非经过完整同行评审的定稿学术论文；全仓约 <strong>42%</strong> 的顶层结果附带 Lean 4 形式化，未形式化部分可能存在瑕疵，仍需数学界独立审查与核验。
              </p>
            </div>
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4 text-xs leading-relaxed text-[#242B38] space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E3A8A] text-sm">
                <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
                本教材的三级严谨徽章制度
              </div>
              <p>
                全书每个定理框均显式标注来源等级：<strong>「经典已确立数学」</strong>（如 Fekete 引理、Strassen 谱定理、Cauchy 周长公式、Ostrowski 定理等）、<strong>「Lean 顶层已形式化」</strong>（对应 <span className="font-mono-code">lean/docs/&#123;379,382,383,384&#125;.md</span> 的 Comparator 陈述）、以及<strong>「原始手稿/未形式化」</strong>（提醒读者审慎对待尚未进入 Comparator 的中间或扩展命题）。
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="monograph-table">
              <thead>
                <tr>
                  <th className="w-28">结果家族</th>
                  <th className="w-44">对应章节与主题</th>
                  <th>Lean Comparator 已形式化顶层命题</th>
                  <th>文档注明的未形式化部分 / 声明边界</th>
                </tr>
              </thead>
              <tbody>
                {FAMILY_EVIDENCE.map((row) => (
                  <tr key={row.family}>
                    <td className="font-mono-code font-semibold text-[#171C26]">
                      <div>{row.family}</div>
                      <div className="mt-0.5 text-[11px] font-normal text-[#5F6B7A]">
                        {row.chapters}
                      </div>
                    </td>
                    <td className="font-medium text-[#171C26]">{row.topic}</td>
                    <td className="leading-relaxed">{row.formalized}</td>
                    <td className="leading-relaxed text-[#5F6B7A]">{row.unformalized}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
