import { useMemo, useRef, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath, BlockMath } from '../components/MathTex';

type Mat2 = [number, number, number, number]; // [a, b, c, d] -> [[a, b], [c, d]]

interface MatrixPreset {
  id: string;
  label: string;
  badge: string;
  mat: Mat2;
  note: string;
}

const SQRT1_2 = Math.SQRT1_2;

const PRESETS: MatrixPreset[] = [
  {
    id: 'general',
    label: '一般可逆变换',
    badge: 'det = 2.5',
    mat: [2, 1, 0.5, 1.5],
    note: '满秩可逆矩阵：单位圆被映射为非退化椭圆，核仅为 {0}，像充满整个 ℝ²。',
  },
  {
    id: 'rotation',
    label: '正交旋转 45°',
    badge: 'σ₁ = σ₂ = 1',
    mat: [SQRT1_2, -SQRT1_2, SQRT1_2, SQRT1_2],
    note: '保长度保夹角的正交变换：单位圆映成自身，奇异值全为 1，无实特征值（一对共轭复特征值）。',
  },
  {
    id: 'shear',
    label: '剪切变换',
    badge: 'det = 1, σ₁ > 1 > σ₂',
    mat: [1, 1.5, 0, 1],
    note: '保面积（det = 1）且实特征值全为 1，但并非正交：圆仍被拉成椭圆，直观揭示「奇异值 ≠ 特征值」！',
  },
  {
    id: 'rank1',
    label: '秩-1 投影方向',
    badge: 'rank = 1, σ₂ = 0',
    mat: [1, 1, 1, 1],
    note: '奇异退化情形：核 ker(A) = span{(1,-1)} 被压扁成原点，像 im(A) = span{(1,1)} 是一维直线，σ₂ = 0。',
  },
  {
    id: 'teps',
    label: '近似奇异 T_ε（预告第 7 章）',
    badge: 'ε = 0.05',
    mat: [1, 1, 1, 1.05],
    note: '数学上严格满秩（det = 0.05 ≠ 0），但像椭圆已坍缩成极细针状（σ₂ ≈ 0.0247）：预告第 7 章秩的不稳定性！',
  },
  {
    id: 'symmetric',
    label: '实对称拉伸',
    badge: 'A = Aᵀ, U = V',
    mat: [2, 0.8, 0.8, 1],
    note: '实对称矩阵具有正交特征基，此时右奇异向量 vᵢ 与左奇异向量 uᵢ 完全重合（至多差正负号）。',
  },
];

const EPS = 1e-6;

function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '∞';
  const cleaned = Math.abs(n) < 1e-9 ? 0 : n;
  const fixed = cleaned.toFixed(digits);
  return fixed.replace(/\.?0+$/, '') || '0';
}

function fmtSigned(n: number, digits = 2): string {
  const cleaned = Math.abs(n) < 1e-9 ? 0 : n;
  return cleaned.toFixed(digits);
}

interface SvdAnalysis {
  a: number;
  b: number;
  c: number;
  d: number;
  trace: number;
  det: number;
  frobSq: number;
  frob: number;
  sigma1: number;
  sigma2: number;
  v1: [number, number];
  v2: [number, number];
  u1: [number, number];
  u2: [number, number];
  rank: number;
  nullity: number;
  eigReal: boolean;
  eig1: number;
  eig2: number;
  eigRe: number;
  eigIm: number;
  a1: Mat2;
  residualFrob: number;
}

function analyzeMatrix(mat: Mat2): SvdAnalysis {
  const [a, b, c, d] = mat;
  const trace = a + d;
  const det = a * d - b * c;
  const frobSq = a * a + b * b + c * c + d * d;
  const frob = Math.sqrt(frobSq);

  // Eigenvalues of A: λ² - tr(A)λ + det(A) = 0
  const disc = (a - d) * (a - d) + 4 * b * c;
  const eigReal = disc >= -1e-10;
  let eig1 = 0;
  let eig2 = 0;
  let eigRe = trace / 2;
  let eigIm = 0;
  if (eigReal) {
    const s = Math.sqrt(Math.max(0, disc));
    eig1 = (trace + s) / 2;
    eig2 = (trace - s) / 2;
  } else {
    eigRe = trace / 2;
    eigIm = Math.sqrt(-disc) / 2;
  }

  // Exact 2x2 SVD via AᵀA = [[p, q], [q, r]]
  const p = a * a + c * c;
  const q = a * b + c * d;
  const r = b * b + d * d;
  const sumPr = p + r;
  const diffDiag = Math.hypot(p - r, 2 * q);

  const mu1 = 0.5 * (sumPr + diffDiag);
  const sigma1 = Math.sqrt(Math.max(0, mu1));
  const sigma2 = sigma1 > 1e-12 ? Math.abs(det) / sigma1 : 0;

  let v1: [number, number] = [1, 0];
  let v2: [number, number] = [0, 1];
  if (diffDiag > 1e-12) {
    const theta = 0.5 * Math.atan2(2 * q, p - r);
    v1 = [Math.cos(theta), Math.sin(theta)];
    v2 = [-Math.sin(theta), Math.cos(theta)];
  }

  let u1: [number, number] = [1, 0];
  let u2: [number, number] = [0, 1];
  if (sigma1 > 1e-10) {
    const av1x = a * v1[0] + b * v1[1];
    const av1y = c * v1[0] + d * v1[1];
    const norm1 = Math.hypot(av1x, av1y);
    if (norm1 > 1e-12) {
      u1 = [av1x / norm1, av1y / norm1];
    }
    if (sigma2 > 1e-10) {
      const av2x = a * v2[0] + b * v2[1];
      const av2y = c * v2[0] + d * v2[1];
      const norm2 = Math.hypot(av2x, av2y);
      if (norm2 > 1e-12) {
        u2 = [av2x / norm2, av2y / norm2];
      } else {
        u2 = [-u1[1], u1[0]];
      }
    } else {
      u2 = [-u1[1], u1[0]];
    }
  }

  const rank = (sigma1 > EPS ? 1 : 0) + (sigma2 > EPS ? 1 : 0);
  const nullity = 2 - rank;

  // Eckart-Young best rank-1 approximation: A₁ = σ₁ u₁ v₁ᵀ
  const a1: Mat2 = [
    sigma1 * u1[0] * v1[0],
    sigma1 * u1[0] * v1[1],
    sigma1 * u1[1] * v1[0],
    sigma1 * u1[1] * v1[1],
  ];

  const residualFrob = Math.sqrt(
    (a - a1[0]) ** 2 + (b - a1[1]) ** 2 + (c - a1[2]) ** 2 + (d - a1[3]) ** 2,
  );

  return {
    a,
    b,
    c,
    d,
    trace,
    det,
    frobSq,
    frob,
    sigma1,
    sigma2,
    v1,
    v2,
    u1,
    u2,
    rank,
    nullity,
    eigReal,
    eig1,
    eig2,
    eigRe,
    eigIm,
    a1,
    residualFrob,
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function LinearAlgebraSvdLab() {
  const [mat, setMat] = useState<Mat2>([2, 1, 0.5, 1.5]);
  const [activePreset, setActivePreset] = useState<string>('general');
  const [showRank1, setShowRank1] = useState<boolean>(true);
  const [showStdBasis, setShowStdBasis] = useState<boolean>(false);
  const [probeAngle, setProbeAngle] = useState<number>(1.35);
  const [draggingProbe, setDraggingProbe] = useState<boolean>(false);

  const leftSvgRef = useRef<SVGSVGElement | null>(null);

  const info = useMemo(() => analyzeMatrix(mat), [mat]);

  const setEntry = (idx: number, val: number) => {
    if (!Number.isFinite(val)) return;
    const clamped = clamp(val, -3, 3);
    setActivePreset('custom');
    setMat((prev) => {
      const next: Mat2 = [...prev];
      next[idx] = clamped;
      return next;
    });
  };

  const applyPreset = (preset: MatrixPreset) => {
    setMat([...preset.mat]);
    setActivePreset(preset.id);
  };

  // Probe unit vector x on S¹ and its images Ax, A₁x
  const probeX: [number, number] = [Math.cos(probeAngle), Math.sin(probeAngle)];
  const probeAx: [number, number] = [
    info.a * probeX[0] + info.b * probeX[1],
    info.c * probeX[0] + info.d * probeX[1],
  ];
  const probeA1x: [number, number] = [
    info.a1[0] * probeX[0] + info.a1[1] * probeX[1],
    info.a1[2] * probeX[0] + info.a1[3] * probeX[1],
  ];
  const probeErr = Math.hypot(probeAx[0] - probeA1x[0], probeAx[1] - probeA1x[1]);

  // SVG coordinate helpers
  const SVG_SIZE = 320;
  const HALF = SVG_SIZE / 2;

  const domRange = 2.0; // domain [-2, 2]
  const codRange = Math.max(2.4, Math.ceil((info.sigma1 * 1.28) * 2) / 2);

  const toDomX = (x: number) => HALF + (x / domRange) * (HALF - 18);
  const toDomY = (y: number) => HALF - (y / domRange) * (HALF - 18);
  const domScale = (HALF - 18) / domRange;

  const toCodX = (x: number) => HALF + (x / codRange) * (HALF - 18);
  const toCodY = (y: number) => HALF - (y / codRange) * (HALF - 18);

  const updateProbeFromPointer = (clientX: number, clientY: number) => {
    const svg = leftSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * SVG_SIZE;
    const sy = ((clientY - rect.top) / rect.height) * SVG_SIZE;
    const wx = (sx - HALF) / domScale;
    const wy = (HALF - sy) / domScale;
    if (Math.hypot(wx, wy) > 0.05) {
      setProbeAngle(Math.atan2(wy, wx));
    }
  };

  // Sample ellipse points A(S¹)
  const ellipsePath = useMemo(() => {
    const N = 120;
    const pts: string[] = [];
    for (let k = 0; k <= N; k++) {
      const t = (2 * Math.PI * k) / N;
      const cx = Math.cos(t);
      const cy = Math.sin(t);
      const ix = info.a * cx + info.b * cy;
      const iy = info.c * cx + info.d * cy;
      pts.push(`${k === 0 ? 'M' : 'L'} ${toCodX(ix).toFixed(2)} ${toCodY(iy).toFixed(2)}`);
    }
    return pts.join(' ') + ' Z';
  }, [info.a, info.b, info.c, info.d, codRange]);

  const codTicks = useMemo(() => {
    const step = codRange > 3.5 ? 2 : 1;
    const arr: number[] = [];
    const maxTick = Math.floor(codRange);
    for (let v = -maxTick; v <= maxTick; v += step) {
      if (v !== 0) arr.push(v);
    }
    return arr;
  }, [codRange]);

  const activePresetObj = PRESETS.find((p) => p.id === activePreset);
  const condNum = info.sigma2 > EPS ? info.sigma1 / info.sigma2 : Infinity;

  return (
    <InteractiveLab
      id="lab-linalg-transform-svd"
      title="实验 0.1：2×2 线性映射、核/像、相似不变量与 SVD 几何实验室"
      subtitle="实时编辑 2×2 矩阵 A 并拖动左图单位圆上的向量 x，同步观察右奇异基 v₁, v₂ 如何被正交地映射为椭圆半轴 σ₁u₁, σ₂u₂，以及核、像、特征值与 Eckart–Young 最佳秩-1 逼近的精确数值校验。"
      tasks={[
        '依次点击 6 个教学预设，重点对比「剪切变换」（det = 1 且特征值全为 1，但 σ₁ > 1 > σ₂）与「正交旋转」（σ₁ = σ₂ = 1，无实特征值）。',
        '选中「秩-1 投影方向」，观察左图红线 ker(A) = span{v₂} 被整体压缩为原点，右图只剩一维直线 im(A) = span{u₁}，且 rank + dim ker = 2。',
        '选中「近似奇异 T_ε（预告第 7 章）」，勾选「叠加 Eckart–Young 最佳秩-1 逼近 A₁」，并将右下角元素 d 从 1.05 缓慢拖向 1.00，观察 σ₂ 与 ‖A − A₁‖_F 如何同步趋于 0。',
        '在左侧单位圆上直接拖动琥珀色测试向量 x，验证残差向量 Ax − A₁x 永远垂直于 u₁ 且长度至多为 σ₂。',
      ]}
    >
      {/* Presets Strip */}
      <div className="mb-5">
        <div className="mb-2 text-xs font-semibold tracking-wide text-[#5F6B7A] uppercase">
          教学预设矩阵（点击一键加载）
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  isSelected
                    ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E40AF] ring-1 ring-[#1D4ED8]/25'
                    : 'border-[#DDD6CA] bg-[#FAF8F4] text-[#333D4E] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                }`}
              >
                <span>{preset.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono-code text-[10px] ${
                    isSelected
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#EAE4D9] text-[#5F6B7A]'
                  }`}
                >
                  {preset.badge}
                </span>
              </button>
            );
          })}
        </div>
        {activePresetObj && (
          <p className="mt-2.5 rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] px-3.5 py-2 text-xs leading-relaxed text-[#333D4E]">
            <span className="font-semibold text-[#1D4ED8]">当前预设解读：</span>
            {activePresetObj.note}
          </p>
        )}
      </div>

      {/* Matrix Editor + Display Toggles */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#171C26]">
              编辑矩阵元素{' '}
              <InlineMath>{String.raw`A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}`}</InlineMath>
            </span>
            <span className="font-mono-code text-[11px] text-[#5F6B7A]">
              范围 [-3, 3] · 支持输入或滑块微调
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { idx: 0, label: 'a (1,1)' },
                { idx: 1, label: 'b (1,2)' },
                { idx: 2, label: 'c (2,1)' },
                { idx: 3, label: 'd (2,2)' },
              ] as const
            ).map(({ idx, label }) => (
              <div
                key={label}
                className="rounded-lg border border-[#E4DFD5] bg-white px-3 py-2"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label
                    htmlFor={`svd-mat-${idx}`}
                    className="font-mono-code text-xs font-semibold text-[#333D4E]"
                  >
                    {label}
                  </label>
                  <input
                    id={`svd-mat-${idx}`}
                    type="number"
                    step={0.05}
                    min={-3}
                    max={3}
                    value={Number(mat[idx].toFixed(4))}
                    onChange={(e) => setEntry(idx, parseFloat(e.target.value))}
                    className="w-20 rounded border border-[#D1C9BC] bg-[#FAF8F4] px-2 py-0.5 text-right font-mono-code text-xs font-semibold text-[#171C26]"
                  />
                </div>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.05}
                  value={mat[idx]}
                  onChange={(e) => setEntry(idx, parseFloat(e.target.value))}
                  aria-label={`滑块 ${label}`}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4 lg:col-span-5">
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#171C26]">几何图层与探针控制</div>
            <label className="flex items-start gap-2.5 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-xs text-[#242B38] cursor-pointer">
              <input
                type="checkbox"
                checked={showRank1}
                onChange={(e) => setShowRank1(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[#B91C1C] cursor-pointer"
              />
              <span>
                <strong className="text-[#B91C1C]">叠加 Eckart–Young 最佳秩-1 逼近</strong>{' '}
                <InlineMath>{String.raw`A_1 = \sigma_1 u_1 v_1^\top`}</InlineMath>
                <span className="block text-[11px] text-[#5F6B7A]">
                  在右图以红色虚线显示一维最佳投影线段及误差向量{' '}
                  <InlineMath>{String.raw`Ax - A_1 x`}</InlineMath>
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-xs text-[#242B38] cursor-pointer">
              <input
                type="checkbox"
                checked={showStdBasis}
                onChange={(e) => setShowStdBasis(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[#1D4ED8] cursor-pointer"
              />
              <span>
                <strong className="text-[#333D4E]">显示标准基及列向量像</strong>{' '}
                <InlineMath>{String.raw`e_1, e_2 \mapsto Ae_1, Ae_2`}</InlineMath>
              </span>
            </label>
          </div>

          <div className="mt-3 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2.5">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-[#B45309]">
                单位圆探针角 <InlineMath>{String.raw`\phi`}</InlineMath>（也可直接在左图拖动）
              </span>
              <span className="font-mono-code text-xs font-semibold text-[#171C26]">
                {Math.round(((probeAngle * 180) / Math.PI + 360) % 360)}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.PI * 2}
              step={0.02}
              value={((probeAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)}
              onChange={(e) => setProbeAngle(parseFloat(e.target.value))}
              aria-label="单位圆探针角"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Side-by-Side Domain and Codomain SVG Canvases */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* LEFT CANVAS: DOMAIN R^2 */}
        <div className="rounded-xl border border-[#DDD6CA] bg-[#FAF8F4] p-3.5">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <div className="font-serif-sc text-sm font-bold text-[#171C26]">
                定义域 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath>（Domain）
              </div>
              <div className="text-[11px] text-[#5F6B7A]">
                单位圆 <InlineMath>{String.raw`S^1`}</InlineMath>、右奇异基{' '}
                <InlineMath>{String.raw`v_1, v_2`}</InlineMath> 与核{' '}
                <InlineMath>{String.raw`\ker(A)`}</InlineMath>
              </div>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded bg-white px-2 py-0.5 font-mono-code text-[11px] text-[#5F6B7A] border border-[#E4DFD5]">
              dim ker = {info.nullity}
            </span>
          </div>

          <svg
            ref={leftSvgRef}
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="mx-auto block w-full max-w-[330px] select-none rounded-lg border border-[#E4DFD5] bg-white touch-none cursor-crosshair"
            onPointerDown={(e) => {
              setDraggingProbe(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              updateProbeFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (draggingProbe) {
                updateProbeFromPointer(e.clientX, e.clientY);
              }
            }}
            onPointerUp={(e) => {
              setDraggingProbe(false);
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }}
          >
            <defs>
              <marker
                id="svd-arrow-blue"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1D4ED8" />
              </marker>
              <marker
                id="svd-arrow-emerald"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0F766E" />
              </marker>
              <marker
                id="svd-arrow-amber"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#B45309" />
              </marker>
              <marker
                id="svd-arrow-slate"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#64748B" />
              </marker>
            </defs>

            {/* Zero-rank full kernel tint */}
            {info.rank === 0 && (
              <rect
                x={0}
                y={0}
                width={SVG_SIZE}
                height={SVG_SIZE}
                fill="rgba(185, 28, 28, 0.08)"
              />
            )}

            {/* Grid lines */}
            {[-1.5, -1, -0.5, 0.5, 1, 1.5].map((g) => (
              <g key={`dg-${g}`}>
                <line
                  x1={toDomX(g)}
                  y1={10}
                  x2={toDomX(g)}
                  y2={SVG_SIZE - 10}
                  stroke={Number.isInteger(g) ? '#EFEAE0' : '#F6F3EC'}
                  strokeWidth={1}
                />
                <line
                  x1={10}
                  y1={toDomY(g)}
                  x2={SVG_SIZE - 10}
                  y2={toDomY(g)}
                  stroke={Number.isInteger(g) ? '#EFEAE0' : '#F6F3EC'}
                  strokeWidth={1}
                />
              </g>
            ))}

            {/* Coordinate axes */}
            <line
              x1={10}
              y1={HALF}
              x2={SVG_SIZE - 10}
              y2={HALF}
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <line
              x1={HALF}
              y1={10}
              x2={HALF}
              y2={SVG_SIZE - 10}
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            {[-1, 1].map((t) => (
              <g key={`dt-${t}`}>
                <text
                  x={toDomX(t)}
                  y={HALF + 13}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#94A3B8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t}
                </text>
                <text
                  x={HALF - 11}
                  y={toDomY(t) + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t}
                </text>
              </g>
            ))}

            {/* Kernel line when rank === 1 */}
            {info.rank === 1 && (
              <g>
                <line
                  x1={toDomX(-info.v2[0] * 3)}
                  y1={toDomY(-info.v2[1] * 3)}
                  x2={toDomX(info.v2[0] * 3)}
                  y2={toDomY(info.v2[1] * 3)}
                  stroke="#B91C1C"
                  strokeWidth={2.4}
                  strokeDasharray="6 4"
                  opacity={0.85}
                />
                <text
                  x={clamp(toDomX(info.v2[0] * 1.55), 36, SVG_SIZE - 46)}
                  y={clamp(toDomY(info.v2[1] * 1.55) - 6, 18, SVG_SIZE - 12)}
                  fontSize="11"
                  fontWeight="700"
                  fill="#B91C1C"
                >
                  ker(A)
                </text>
              </g>
            )}

            {/* Unit circle S¹ */}
            <circle
              cx={HALF}
              cy={HALF}
              r={domScale}
              fill="rgba(29, 78, 216, 0.05)"
              stroke="#64748B"
              strokeWidth={1.6}
            />

            {/* Optional standard basis */}
            {showStdBasis && (
              <g opacity={0.65}>
                <line
                  x1={HALF}
                  y1={HALF}
                  x2={toDomX(1)}
                  y2={toDomY(0)}
                  stroke="#64748B"
                  strokeWidth={1.4}
                  strokeDasharray="3 3"
                  markerEnd="url(#svd-arrow-slate)"
                />
                <text
                  x={toDomX(1) + 5}
                  y={toDomY(0) - 5}
                  fontSize="10"
                  fill="#475569"
                  fontFamily="JetBrains Mono, monospace"
                >
                  e₁
                </text>
                <line
                  x1={HALF}
                  y1={HALF}
                  x2={toDomX(0)}
                  y2={toDomY(1)}
                  stroke="#64748B"
                  strokeWidth={1.4}
                  strokeDasharray="3 3"
                  markerEnd="url(#svd-arrow-slate)"
                />
                <text
                  x={toDomX(0) + 6}
                  y={toDomY(1) - 4}
                  fontSize="10"
                  fill="#475569"
                  fontFamily="JetBrains Mono, monospace"
                >
                  e₂
                </text>
              </g>
            )}

            {/* Right singular vectors v₁ and v₂ */}
            <line
              x1={HALF}
              y1={HALF}
              x2={toDomX(info.v1[0])}
              y2={toDomY(info.v1[1])}
              stroke="#1D4ED8"
              strokeWidth={2.5}
              markerEnd="url(#svd-arrow-blue)"
            />
            <text
              x={toDomX(info.v1[0] * 1.18)}
              y={toDomY(info.v1[1] * 1.18) + 4}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#1D4ED8"
              fontFamily="JetBrains Mono, monospace"
            >
              v₁
            </text>

            <line
              x1={HALF}
              y1={HALF}
              x2={toDomX(info.v2[0])}
              y2={toDomY(info.v2[1])}
              stroke="#0F766E"
              strokeWidth={2.3}
              markerEnd="url(#svd-arrow-emerald)"
            />
            <text
              x={toDomX(info.v2[0] * 1.18)}
              y={toDomY(info.v2[1] * 1.18) + 4}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#0F766E"
              fontFamily="JetBrains Mono, monospace"
            >
              v₂
            </text>

            {/* Right-angle marker between v₁ and v₂ */}
            <path
              d={`M ${toDomX(info.v1[0] * 0.16)} ${toDomY(info.v1[1] * 0.16)} L ${toDomX((info.v1[0] + info.v2[0]) * 0.16)} ${toDomY((info.v1[1] + info.v2[1]) * 0.16)} L ${toDomX(info.v2[0] * 0.16)} ${toDomY(info.v2[1] * 0.16)}`}
              fill="none"
              stroke="#94A3B8"
              strokeWidth={1.1}
            />

            {/* Draggable probe vector x on S¹ */}
            <line
              x1={HALF}
              y1={HALF}
              x2={toDomX(probeX[0])}
              y2={toDomY(probeX[1])}
              stroke="#B45309"
              strokeWidth={2}
              markerEnd="url(#svd-arrow-amber)"
            />
            <circle
              cx={toDomX(probeX[0])}
              cy={toDomY(probeX[1])}
              r={6.5}
              fill="#FFFBEB"
              stroke="#B45309"
              strokeWidth={2.2}
            />
            <text
              x={toDomX(probeX[0] * 1.24)}
              y={toDomY(probeX[1] * 1.24) + 3}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#B45309"
              fontFamily="JetBrains Mono, monospace"
            >
              x
            </text>

            {/* Origin kernel dot when rank === 2 */}
            {info.rank === 2 && (
              <circle cx={HALF} cy={HALF} r={3.2} fill="#B91C1C" />
            )}
          </svg>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5F6B7A]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" />
              <InlineMath>{String.raw`v_1`}</InlineMath> 最大拉伸方向
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" />
              <InlineMath>{String.raw`v_2`}</InlineMath> 最小拉伸方向
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B91C1C]" />
              <InlineMath>{String.raw`\ker(A)`}</InlineMath>
              {info.rank === 2 ? '= {0}' : info.rank === 1 ? '= span{v₂}' : '= ℝ²'}
            </span>
          </div>
        </div>

        {/* RIGHT CANVAS: CODOMAIN R^2 */}
        <div className="rounded-xl border border-[#DDD6CA] bg-[#FAF8F4] p-3.5">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <div className="font-serif-sc text-sm font-bold text-[#171C26]">
                陪域 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath>（Codomain）
              </div>
              <div className="text-[11px] text-[#5F6B7A]">
                像椭圆 <InlineMath>{String.raw`A(S^1)`}</InlineMath>、半轴{' '}
                <InlineMath>{String.raw`\sigma_1 u_1, \sigma_2 u_2`}</InlineMath> 与像{' '}
                <InlineMath>{String.raw`\operatorname{im}(A)`}</InlineMath>
              </div>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded bg-white px-2 py-0.5 font-mono-code text-[11px] text-[#1D4ED8] border border-[#BFDBFE]">
              dim im = rank = {info.rank}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="mx-auto block w-full max-w-[330px] select-none rounded-lg border border-[#E4DFD5] bg-white"
          >
            {/* Full-rank image plane tint */}
            {info.rank === 2 && (
              <rect
                x={0}
                y={0}
                width={SVG_SIZE}
                height={SVG_SIZE}
                fill="rgba(29, 78, 216, 0.025)"
              />
            )}

            {/* Grid lines */}
            {codTicks.map((g) => (
              <g key={`cg-${g}`}>
                <line
                  x1={toCodX(g)}
                  y1={10}
                  x2={toCodX(g)}
                  y2={SVG_SIZE - 10}
                  stroke="#EFEAE0"
                  strokeWidth={1}
                />
                <line
                  x1={10}
                  y1={toCodY(g)}
                  x2={SVG_SIZE - 10}
                  y2={toCodY(g)}
                  stroke="#EFEAE0"
                  strokeWidth={1}
                />
              </g>
            ))}

            {/* Coordinate axes */}
            <line
              x1={10}
              y1={HALF}
              x2={SVG_SIZE - 10}
              y2={HALF}
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <line
              x1={HALF}
              y1={10}
              x2={HALF}
              y2={SVG_SIZE - 10}
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            {codTicks.map((t) => (
              <g key={`ct-${t}`}>
                <text
                  x={toCodX(t)}
                  y={HALF + 13}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#94A3B8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t}
                </text>
                <text
                  x={HALF - 8}
                  y={toCodY(t) + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t}
                </text>
              </g>
            ))}

            {/* Image line im(A) when rank === 1 */}
            {info.rank === 1 && (
              <g>
                <line
                  x1={toCodX(-info.u1[0] * codRange * 1.5)}
                  y1={toCodY(-info.u1[1] * codRange * 1.5)}
                  x2={toCodX(info.u1[0] * codRange * 1.5)}
                  y2={toCodY(info.u1[1] * codRange * 1.5)}
                  stroke="#93C5FD"
                  strokeWidth={4}
                  opacity={0.45}
                />
                <text
                  x={clamp(toCodX(-info.u1[0] * codRange * 0.72), 36, SVG_SIZE - 46)}
                  y={clamp(toCodY(-info.u1[1] * codRange * 0.72) - 6, 18, SVG_SIZE - 12)}
                  fontSize="11"
                  fontWeight="700"
                  fill="#1D4ED8"
                >
                  im(A)
                </text>
              </g>
            )}

            {/* Image ellipse A(S¹) */}
            {info.rank >= 1 ? (
              <path
                d={ellipsePath}
                fill={info.rank === 2 ? 'rgba(29, 78, 216, 0.11)' : 'none'}
                stroke="#1D4ED8"
                strokeWidth={info.rank === 2 ? 2 : 3}
              />
            ) : (
              <circle cx={HALF} cy={HALF} r={5} fill="#1D4ED8" />
            )}

            {/* Eckart-Young Rank-1 Approximation Overlay */}
            {showRank1 && info.sigma1 > EPS && (
              <g>
                <line
                  x1={toCodX(-info.sigma1 * info.u1[0])}
                  y1={toCodY(-info.sigma1 * info.u1[1])}
                  x2={toCodX(info.sigma1 * info.u1[0])}
                  y2={toCodY(info.sigma1 * info.u1[1])}
                  stroke="#B91C1C"
                  strokeWidth={2.6}
                  strokeDasharray="6 4"
                />
                {/* Residual segment Ax - A₁x */}
                <line
                  x1={toCodX(probeA1x[0])}
                  y1={toCodY(probeA1x[1])}
                  x2={toCodX(probeAx[0])}
                  y2={toCodY(probeAx[1])}
                  stroke="#B91C1C"
                  strokeWidth={2}
                  strokeDasharray="3 2"
                />
                <circle
                  cx={toCodX(probeA1x[0])}
                  cy={toCodY(probeA1x[1])}
                  r={4.2}
                  fill="#FEF2F2"
                  stroke="#B91C1C"
                  strokeWidth={1.8}
                />
              </g>
            )}

            {/* Optional standard basis column images Ae₁, Ae₂ */}
            {showStdBasis && (
              <g opacity={0.7}>
                <line
                  x1={HALF}
                  y1={HALF}
                  x2={toCodX(info.a)}
                  y2={toCodY(info.c)}
                  stroke="#64748B"
                  strokeWidth={1.4}
                  strokeDasharray="3 3"
                  markerEnd="url(#svd-arrow-slate)"
                />
                <text
                  x={toCodX(info.a) + 6}
                  y={toCodY(info.c) - 4}
                  fontSize="10"
                  fill="#475569"
                  fontFamily="JetBrains Mono, monospace"
                >
                  Ae₁
                </text>
                <line
                  x1={HALF}
                  y1={HALF}
                  x2={toCodX(info.b)}
                  y2={toCodY(info.d)}
                  stroke="#64748B"
                  strokeWidth={1.4}
                  strokeDasharray="3 3"
                  markerEnd="url(#svd-arrow-slate)"
                />
                <text
                  x={toCodX(info.b) + 6}
                  y={toCodY(info.d) - 4}
                  fontSize="10"
                  fill="#475569"
                  fontFamily="JetBrains Mono, monospace"
                >
                  Ae₂
                </text>
              </g>
            )}

            {/* Semi-axes σ₁u₁ and σ₂u₂ */}
            {info.sigma1 > EPS && (
              <g>
                <line
                  x1={HALF}
                  y1={HALF}
                  x2={toCodX(info.sigma1 * info.u1[0])}
                  y2={toCodY(info.sigma1 * info.u1[1])}
                  stroke="#1D4ED8"
                  strokeWidth={2.5}
                  markerEnd="url(#svd-arrow-blue)"
                />
                <text
                  x={clamp(
                    toCodX(info.sigma1 * info.u1[0] * 1.13),
                    24,
                    SVG_SIZE - 26,
                  )}
                  y={clamp(
                    toCodY(info.sigma1 * info.u1[1] * 1.13) + 4,
                    16,
                    SVG_SIZE - 10,
                  )}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#1D4ED8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  σ₁u₁
                </text>
              </g>
            )}

            {info.sigma2 > 0.03 && (
              <g>
                <line
                  x1={HALF}
                  y1={HALF}
                  x2={toCodX(info.sigma2 * info.u2[0])}
                  y2={toCodY(info.sigma2 * info.u2[1])}
                  stroke="#0F766E"
                  strokeWidth={2.3}
                  markerEnd="url(#svd-arrow-emerald)"
                />
                <text
                  x={clamp(
                    toCodX(info.sigma2 * info.u2[0] * 1.25),
                    24,
                    SVG_SIZE - 26,
                  )}
                  y={clamp(
                    toCodY(info.sigma2 * info.u2[1] * 1.25) + 4,
                    16,
                    SVG_SIZE - 10,
                  )}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0F766E"
                  fontFamily="JetBrains Mono, monospace"
                >
                  σ₂u₂
                </text>
              </g>
            )}

            {/* Probe image vector Ax */}
            {Math.hypot(probeAx[0], probeAx[1]) > 0.03 && (
              <line
                x1={HALF}
                y1={HALF}
                x2={toCodX(probeAx[0])}
                y2={toCodY(probeAx[1])}
                stroke="#B45309"
                strokeWidth={2}
                markerEnd="url(#svd-arrow-amber)"
              />
            )}
            <circle
              cx={toCodX(probeAx[0])}
              cy={toCodY(probeAx[1])}
              r={5.5}
              fill="#FFFBEB"
              stroke="#B45309"
              strokeWidth={2.2}
            />
            <text
              x={clamp(toCodX(probeAx[0]) + 13, 18, SVG_SIZE - 24)}
              y={clamp(toCodY(probeAx[1]) - 7, 16, SVG_SIZE - 10)}
              fontSize="11"
              fontWeight="700"
              fill="#B45309"
              fontFamily="JetBrains Mono, monospace"
            >
              Ax
            </text>
          </svg>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5F6B7A]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B45309]" />
              <InlineMath>{String.raw`\|Ax\| = ${fmt(Math.hypot(probeAx[0], probeAx[1]), 3)}`}</InlineMath>
            </span>
            {showRank1 && (
              <span className="inline-flex items-center gap-1 text-[#B91C1C]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B91C1C]" />
                <InlineMath>{String.raw`\|Ax - A_1 x\| = ${fmt(probeErr, 3)} \le \sigma_2`}</InlineMath>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Live Mathematical Verification Dashboard */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Rank-Nullity */}
        <div className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-serif-sc text-xs font-bold text-[#171C26]">
              1. 秩-零度定理实时校验
            </span>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#F0FDFA] px-2 py-0.5 font-mono-code text-[11px] font-semibold text-[#0F766E] border border-[#99F6E4]">
              {info.rank} + {info.nullity} = 2
            </span>
          </div>
          <div className="rounded-lg border border-[#E4DFD5] bg-white px-2.5 py-2 text-[11.5px]">
            <BlockMath className="!my-0">{String.raw`\begin{aligned} \operatorname{rank}(A) + \dim\ker(A) &= ${info.rank} + ${info.nullity} \\ &= 2 \end{aligned}`}</BlockMath>
          </div>
          <div className="mt-2.5 space-y-1 text-xs text-[#333D4E]">
            <div>
              <strong className="text-[#B91C1C]">核空间</strong>：
              {info.rank === 2 && <InlineMath>{String.raw`\ker(A) = \{0\}`}</InlineMath>}
              {info.rank === 1 && (
                <InlineMath>{String.raw`\ker(A) = \operatorname{span}\{(${fmt(info.v2[0], 2)}, ${fmt(info.v2[1], 2)})^\top\}`}</InlineMath>
              )}
              {info.rank === 0 && <InlineMath>{String.raw`\ker(A) = \mathbb{R}^2`}</InlineMath>}
            </div>
            <div>
              <strong className="text-[#1D4ED8]">像空间</strong>：
              {info.rank === 2 && <InlineMath>{String.raw`\operatorname{im}(A) = \mathbb{R}^2`}</InlineMath>}
              {info.rank === 1 && (
                <InlineMath>{String.raw`\operatorname{im}(A) = \operatorname{span}\{(${fmt(info.u1[0], 2)}, ${fmt(info.u1[1], 2)})^\top\}`}</InlineMath>
              )}
              {info.rank === 0 && <InlineMath>{String.raw`\operatorname{im}(A) = \{0\}`}</InlineMath>}
            </div>
          </div>
        </div>

        {/* Card 2: Similarity Invariants & Eigenvalues */}
        <div className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-serif-sc text-xs font-bold text-[#171C26]">
              2. 相似不变量与特征值
            </span>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#EFF6FF] px-2 py-0.5 font-mono-code text-[11px] font-semibold text-[#1D4ED8] border border-[#BFDBFE]">
              {info.eigReal ? '实特征值' : '共轭复特征值'}
            </span>
          </div>
          <div className="space-y-1.5 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2.5 font-mono-code text-xs text-[#171C26]">
            <div className="flex justify-between">
              <span className="text-[#5F6B7A]">tr(A) = a + d</span>
              <span className="font-semibold">{fmt(info.trace, 4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5F6B7A]">det(A) = ad − bc</span>
              <span className="font-semibold">{fmt(info.det, 4)}</span>
            </div>
            <div className="border-t border-[#EFEAE0] pt-1.5 flex justify-between">
              <span className="text-[#5F6B7A]">λ₁, λ₂</span>
              <span className="font-semibold text-[#1D4ED8]">
                {info.eigReal
                  ? `${fmt(info.eig1, 3)}, ${fmt(info.eig2, 3)}`
                  : `${fmt(info.eigRe, 3)} ± ${fmt(info.eigIm, 3)}i`}
              </span>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[#5F6B7A]">
            恒有 <InlineMath>{String.raw`\lambda_1 + \lambda_2 = \operatorname{tr}(A)`}</InlineMath>、
            <InlineMath>{String.raw`\lambda_1\lambda_2 = \det(A)`}</InlineMath>；任何基变换{' '}
            <InlineMath>{String.raw`P^{-1}AP`}</InlineMath> 均保持它们不变。
          </p>
        </div>

        {/* Card 3: Exact SVD & Frobenius / Eckart-Young */}
        <div className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-serif-sc text-xs font-bold text-[#171C26]">
              3. 精确 SVD 与 Frobenius 校验
            </span>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#FFFBEB] px-2 py-0.5 font-mono-code text-[11px] font-semibold text-[#B45309] border border-[#FDE68A]">
              κ = {Number.isFinite(condNum) ? fmt(condNum, 2) : '∞'}
            </span>
          </div>
          <div className="space-y-1.5 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2.5 font-mono-code text-xs text-[#171C26]">
            <div className="flex justify-between">
              <span className="text-[#1D4ED8]">σ₁ (最大奇异值)</span>
              <span className="font-semibold">{fmt(info.sigma1, 4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0F766E]">σ₂ (最小奇异值)</span>
              <span className="font-semibold">{fmt(info.sigma2, 4)}</span>
            </div>
            <div className="border-t border-[#EFEAE0] pt-1.5 flex justify-between">
              <span className="text-[#5F6B7A]">‖A‖_F = √(σ₁² + σ₂²)</span>
              <span className="font-semibold">{fmt(info.frob, 4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B91C1C]">‖A − A₁‖_F (= σ₂)</span>
              <span className="font-semibold text-[#B91C1C]">
                {fmt(info.residualFrob, 4)}
              </span>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[#5F6B7A]">
            <InlineMath>{String.raw`\sigma_1 \sigma_2 = ${fmt(info.sigma1 * info.sigma2, 4)} = |\det(A)|`}</InlineMath>
            ，精确刻画面积缩放倍率。
          </p>
        </div>
      </div>

      {/* Explicit Eckart-Young Rank-1 Matrix Readout */}
      {showRank1 && (
        <div className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2]/60 px-4 py-3 text-xs text-[#242B38]">
          <div className="mb-1.5 font-serif-sc text-xs font-bold text-[#B91C1C]">
            Eckart–Young 最佳秩-1 逼近矩阵展开
          </div>
          <BlockMath>{String.raw`A_1 = \sigma_1 u_1 v_1^\top = \begin{pmatrix} ${fmtSigned(info.a1[0], 3)} & ${fmtSigned(info.a1[1], 3)} \\ ${fmtSigned(info.a1[2], 3)} & ${fmtSigned(info.a1[3], 3)} \end{pmatrix}, \qquad \|A - A_1\|_F = \sigma_2 = ${fmt(info.sigma2, 4)}.`}</BlockMath>
        </div>
      )}
    </InteractiveLab>
  );
}
