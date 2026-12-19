import { useMemo, useRef, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath, BlockMath } from '../components/MathTex';

function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

export function MonodromyPeriodsLab() {
  const [yRe, setYRe] = useState<number>(1.35);
  const [yIm, setYIm] = useState<number>(0.85);
  const [windingK, setWindingK] = useState<number>(1);
  const [polyDeg, setPolyDeg] = useState<1 | 2 | 3>(2);
  const [dragging, setDragging] = useState<boolean>(false);
  const planeRef = useRef<SVGSVGElement | null>(null);

  // Complex plane SVG geometry (range [-2.5, 2.5]^2)
  const pSize = 290;
  const pMin = -2.5;
  const pMax = 2.5;
  const toPX = (re: number) => ((re - pMin) / (pMax - pMin)) * pSize;
  const toPY = (im: number) => ((pMax - im) / (pMax - pMin)) * pSize;

  const updateYFromPointer = (clientX: number, clientY: number) => {
    const svg = planeRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const sx = ((clientX - rect.left) / rect.width) * pSize;
    const sy = ((clientY - rect.top) / rect.height) * pSize;
    let re = pMin + (sx / pSize) * (pMax - pMin);
    let im = pMax - (sy / pSize) * (pMax - pMin);
    const r = Math.hypot(re, im);
    if (r < 0.35) {
      const ang = r > 1e-6 ? Math.atan2(im, re) : 0;
      re = 0.35 * Math.cos(ang);
      im = 0.35 * Math.sin(ang);
    }
    setYRe(Number(clamp(re, -2.2, 2.2).toFixed(2)));
    setYIm(Number(clamp(im, -2.2, 2.2).toFixed(2)));
  };

  const yRadius = Math.max(0.35, Math.hypot(yRe, yIm));
  const yArg = Math.atan2(yIm, yRe); // in (-pi, pi]
  const logRe = Math.log(yRadius);
  const logImPrincipal = yArg;
  const logImTotal = logImPrincipal + 2 * Math.PI * windingK;

  // Build smooth contour path from (1,0) winding k times around 0 to (yRe, yIm)
  const contourPath = useMemo(() => {
    const steps = 140;
    const targetTheta = yArg + 2 * Math.PI * windingK;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const theta = t * targetTheta;
      // Add subtle radial spiral separation when |k| >= 1 so turns remain visually legible
      const spiralBump = windingK === 0 ? 0 : 0.14 * Math.sin(Math.PI * t) * Math.sin(t * Math.PI * 2);
      const rad = Math.max(0.28, (1 - t) * 1.0 + t * yRadius + spiralBump);
      const x = rad * Math.cos(theta);
      const y = rad * Math.sin(theta);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toPX(x).toFixed(1)} ${toPY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [yRadius, yArg, windingK]);

  // Right panel: vertical monodromy orbit points z_j = logRe + i*(yArg + 2*pi*j) for j in [-3..3]
  const orbitKs = [-3, -2, -1, 0, 1, 2, 3];
  const fW = 310;
  const fH = 290;
  const imMin = -23;
  const imMax = 23;
  const reMin = -1.6;
  const reMax = 1.6;
  const toFX = (r: number) => 36 + ((clamp(r, reMin, reMax) - reMin) / (reMax - reMin)) * (fW - 56);
  const toFY = (im: number) => 22 + ((imMax - clamp(im, imMin, imMax)) / (imMax - imMin)) * (fH - 46);

  // Sample degree-d polynomial P(y, z) = prod_{j=0}^{d-1} (z - z_j) hits at most d orbit points!
  const matchedKs = Array.from({ length: polyDeg }, (_, idx) => idx);
  const missedCount = orbitKs.length - matchedKs.length;
  const monodromyEntryTex = windingK === 0 ? '0' : String.raw`${2 * windingK}\pi i`;
  const monodromyMatrixTex = String.raw`M_{${windingK}} = \begin{pmatrix} 1 & 0 \\ ${monodromyEntryTex} & 1 \end{pmatrix}`;

  return (
    <InteractiveLab
      id="lab-monodromy-periods"
      title="实验 10.1：单值群轨道与 Bézout 有限根矛盾"
      subtitle="在穿孔复平面 ℂ ∖ {0} 拖动积分终点 y 并改变绕行圈数 k，观察周期积分平移与有限次代数方程的刚性冲突"
      tasks={[
        '拖动左侧蓝点 y 并逐次增减绕行圈数 k ∈ [-4, 4]，观察路径绕原点旋转如何将积分值沿 2πiℤ 平移，生成 2×2 幂幺单值矩阵。',
        '在右侧切换代数方程关于 z 的次数 d = 1, 2, 3：无论 d 取多大，非零多项式 P(y, z) 在垂直纤维上最多只能命中 d 个轨道点，绝不可能涵盖整条无穷轨道。',
      ]}
    >
      <div className="space-y-4">
        {/* Controls bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">绕原点圈数 k：</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setWindingK((k) => Math.max(-4, k - 1))}
                className="w-7 h-7 rounded-md bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
              >
                −
              </button>
              <span className="w-10 text-center font-mono font-bold text-blue-800 text-sm tabular-nums">
                {windingK >= 0 ? `+${windingK}` : windingK}
              </span>
              <button
                type="button"
                onClick={() => setWindingK((k) => Math.min(4, k + 1))}
                className="w-7 h-7 rounded-md bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">测试多项式次数 d = deg_z P：</span>
            {([1, 2, 3] as const).map((deg) => (
              <button
                key={deg}
                type="button"
                onClick={() => setPolyDeg(deg)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border transition ${
                  polyDeg === deg
                    ? 'bg-rose-700 text-white border-rose-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                d = {deg}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left Panel: Punctured complex plane & contour */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800">
                穿孔复平面 <InlineMath>{String.raw`\mathbb{C}\setminus\{0\}`}</InlineMath> 与路径{' '}
                <InlineMath>{String.raw`\gamma_k`}</InlineMath>（可拖动蓝点）
              </span>
              <span className="shrink-0 whitespace-nowrap font-mono text-slate-600 tabular-nums">
                y = {yRe.toFixed(2)} {yIm >= 0 ? '+' : '−'} {Math.abs(yIm).toFixed(2)}i
              </span>
            </div>

            <svg
              ref={planeRef}
              viewBox={`0 0 ${pSize} ${pSize}`}
              className="w-full max-w-[310px] mx-auto h-auto select-none touch-none cursor-crosshair"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(true);
                updateYFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (dragging) updateYFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
            >
              <rect x={0} y={0} width={pSize} height={pSize} fill="#FAF8F4" stroke="#E2E8F0" rx={8} />
              {/* Axes */}
              <line x1={0} y1={toPY(0)} x2={pSize} y2={toPY(0)} stroke="#CBD5E1" strokeWidth={1} />
              <line x1={toPX(0)} y1={0} x2={toPX(0)} y2={pSize} stroke="#CBD5E1" strokeWidth={1} />
              {/* Unit circle reference */}
              <circle
                cx={toPX(0)}
                cy={toPY(0)}
                r={(1 / (pMax - pMin)) * pSize}
                fill="none"
                stroke="#CBD5E1"
                strokeDasharray="3 3"
              />
              {/* Branch cut (-inf, 0] */}
              <line
                x1={0}
                y1={toPY(0)}
                x2={toPX(0)}
                y2={toPY(0)}
                stroke="#B91C1C"
                strokeWidth={1.6}
                strokeDasharray="4 3"
                opacity={0.55}
              />

              {/* Contour path */}
              <path
                d={contourPath}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth={2.2}
                strokeLinecap="round"
              />

              {/* Puncture at 0 */}
              <circle cx={toPX(0)} cy={toPY(0)} r={5.5} fill="#FFFFFF" stroke="#B91C1C" strokeWidth={2.2} />
              <text x={toPX(0) + 8} y={toPY(0) + 14} className="fill-rose-700 text-[10px] font-mono font-bold">
                0 (穿孔)
              </text>

              {/* Basepoint 1 */}
              <circle cx={toPX(1)} cy={toPY(0)} r={4.5} fill="#0F766E" stroke="#FFFFFF" strokeWidth={1.5} />
              <text x={toPX(1) + 6} y={toPY(0) + 14} className="fill-emerald-800 text-[10px] font-mono font-semibold">
                1
              </text>

              {/* Draggable endpoint y */}
              <circle cx={toPX(yRe)} cy={toPY(yIm)} r={11} fill="#1D4ED8" opacity={0.14} />
              <circle cx={toPX(yRe)} cy={toPY(yIm)} r={6} fill="#1D4ED8" stroke="#FFFFFF" strokeWidth={2} />
              <text
                x={Math.min(toPX(yRe) + 9, pSize - 24)}
                y={Math.max(toPY(yIm) - 8, 16)}
                className="fill-blue-900 text-[11px] font-mono font-bold"
              >
                y
              </text>
            </svg>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-700">
                  周期积分 <InlineMath>{String.raw`\int_{\gamma_k}\frac{du}{u}`}</InlineMath>：
                </span>
                <span className="font-mono font-bold text-blue-900 tabular-nums">
                  {logRe.toFixed(3)} {logImTotal >= 0 ? '+' : '−'} {Math.abs(logImTotal).toFixed(3)}i
                </span>
              </div>
              <div className="pt-1 border-t border-slate-200/80 flex items-center justify-between gap-2">
                <span className="text-slate-600">单值矩阵作用：</span>
                <InlineMath>{monodromyMatrixTex}</InlineMath>
              </div>
            </div>
          </div>

          {/* Right Panel: Vertical Monodromy Orbit vs Algebraic Curve Roots */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">
                垂直纤维上的单值轨道 <InlineMath>{String.raw`\operatorname{Log}(y) + 2\pi i\mathbb{Z}`}</InlineMath>
              </span>
              <span className="font-mono text-rose-700 font-semibold">
                最多命中 {polyDeg} 点
              </span>
            </div>

            <svg viewBox={`0 0 ${fW} ${fH}`} className="w-full max-w-[320px] mx-auto h-auto">
              <rect x={30} y={14} width={fW - 44} height={fH - 36} fill="#FAF8F4" stroke="#E2E8F0" rx={6} />
              {/* Vertical orbit line Re(z) = ln|y| */}
              <line
                x1={toFX(logRe)}
                y1={18}
                x2={toFX(logRe)}
                y2={fH - 26}
                stroke="#1D4ED8"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              {/* Im = 0 axis */}
              <line x1={30} y1={toFY(0)} x2={fW - 14} y2={toFY(0)} stroke="#CBD5E1" strokeWidth={1} />

              {/* Decorative polynomial curve branches passing through the d matched points */}
              {matchedKs.map((mk) => {
                const zy = logImPrincipal + 2 * Math.PI * mk;
                const yPix = toFY(zy);
                const xPix = toFX(logRe);
                return (
                  <path
                    key={`branch-${mk}`}
                    d={`M ${xPix - 65} ${yPix + 16} Q ${xPix} ${yPix - 4} ${xPix + 65} ${yPix - 16}`}
                    fill="none"
                    stroke="#B91C1C"
                    strokeWidth={1.5}
                    opacity={0.75}
                  />
                );
              })}

              {/* Orbit points */}
              {orbitKs.map((k) => {
                const imVal = logImPrincipal + 2 * Math.PI * k;
                const cx = toFX(logRe);
                const cy = toFY(imVal);
                const isActive = k === windingK;
                const isMatched = matchedKs.includes(k);
                return (
                  <g key={k}>
                    {isMatched && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={9}
                        fill="none"
                        stroke="#B91C1C"
                        strokeWidth={1.8}
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isActive ? 6 : 4.2}
                      fill={isActive ? '#B45309' : '#1D4ED8'}
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                    <text
                      x={cx + 13}
                      y={cy + 3.5}
                      className={`text-[9.5px] font-mono ${
                        isActive ? 'fill-amber-900 font-bold' : 'fill-slate-600'
                      }`}
                    >
                      k={k} {isMatched ? '(根)' : '(逃逸)'}
                    </text>
                  </g>
                );
              })}

              {/* Infinite continuation dots */}
              <text x={toFX(logRe)} y={26} textAnchor="middle" className="fill-blue-700 text-[11px] font-bold">
                ↑ ∞
              </text>
              <text x={toFX(logRe)} y={fH - 26} textAnchor="middle" className="fill-blue-700 text-[11px] font-bold">
                ↓ −∞
              </text>

              <text x={24} y={toFY(0) + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">
                0
              </text>
              <text x={toFX(logRe)} y={fH - 6} textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">
                Re z = ln|y| = {logRe.toFixed(2)}
              </text>
            </svg>

            <div className="rounded-lg bg-rose-50/70 border border-rose-200 p-3 text-xs text-slate-800 leading-relaxed">
              <strong>有限根刚性（Bézout 原理）：</strong>对于固定终点{' '}
              <InlineMath>{String.raw`y`}</InlineMath>，非零多项式{' '}
              <InlineMath>{String.raw`P(y, z)`}</InlineMath> 作为关于 <InlineMath>{String.raw`z`}</InlineMath> 的{' '}
              <InlineMath>{String.raw`d = ${polyDeg}`}</InlineMath> 次多项式，在垂直纤维上至多有{' '}
              <strong>{polyDeg}</strong> 个根（图中红圈），当前可见窗口内已有{' '}
              <strong>{missedCount}</strong> 个轨道点必然逃逸（整体为无穷多个）。故一旦{' '}
              <InlineMath>{String.raw`P`}</InlineMath> 在整条单值轨道{' '}
              <InlineMath>{String.raw`G(\mathbb{C})c_U^{-1}`}</InlineMath> 上恒为零，必迫使{' '}
              <InlineMath>{String.raw`P \equiv 0`}</InlineMath>，直接推出{' '}
              <InlineMath>{String.raw`\operatorname{trdeg} \ge \dim G`}</InlineMath>！
            </div>
          </div>
        </div>
      </div>
    </InteractiveLab>
  );
}

interface SchanuelTupleCase {
  id: string;
  label: string;
  m: number;
  tupleTex: string;
  expTex: string;
  qRankProof: string;
  fieldTex: string;
  conclusionTex: string;
  conclusionNote: string;
}

const SCHANUEL_CASES: SchanuelTupleCase[] = [
  {
    id: 'one-ipi',
    label: '(1, iπ)',
    m: 2,
    tupleTex: String.raw`(1,\; i\pi)`,
    expTex: String.raw`(e,\; -1)`,
    qRankProof:
      '1 为非零实数，iπ 为非零纯虚数，虚部立即分离二者，故在 ℚ 上线性无关，ℚ-秩 = 2。',
    fieldTex: String.raw`\mathbb{Q}(1, i\pi, e, -1) = \mathbb{Q}(i, e, \pi)`,
    conclusionTex: String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(e, \pi) \ge 2`,
    conclusionNote: '直接推出经典世纪难题：e 与 π 在 ℚ 上代数独立！',
  },
  {
    id: 'one-ipi-logpi',
    label: '(1, iπ, log π)',
    m: 3,
    tupleTex: String.raw`(1,\; i\pi,\; \log\pi)`,
    expTex: String.raw`(e,\; -1,\; \pi)`,
    qRankProof:
      '虚部分离 iπ；若 log π = a/b ∈ ℚ（b > 0），则 π^b = e^a，与上一步已证的 e, π 代数独立矛盾！故 (1, log π) 实部 ℚ-线性无关，总 ℚ-秩 = 3。',
    fieldTex: String.raw`\mathbb{Q}(i, e, \pi, \log\pi)`,
    conclusionTex: String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(e, \pi, \log\pi) \ge 3`,
    conclusionNote: '推出 e, π, log π 三者代数独立（从而 log π 对 ℚ(e, π) 超越）。',
  },
  {
    id: 'five-constants',
    label: '(1, iπ, π, log π, e log π)',
    m: 5,
    tupleTex: String.raw`(1,\; i\pi,\; \pi,\; \log\pi,\; e\log\pi)`,
    expTex: String.raw`(e,\; -1,\; e^\pi,\; \pi,\; \pi^e)`,
    qRankProof:
      '虚部分离 iπ；其余四个实数 1, π, log π, e·log π 恰好是上一步已证代数独立三元组 (e, π, log π) 的四个互异单项式，因此绝无非平凡 ℚ-线性关系，总 ℚ-秩 = 5！',
    fieldTex: String.raw`\mathbb{Q}(i, e, \pi, \log\pi, e^\pi, \pi^e)`,
    conclusionTex: String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(e, \pi, \log\pi, e^\pi, \pi^e) \ge 5`,
    conclusionNote: '一次性推出五大核心常数 e, π, log π, e^π, π^e 联合代数独立！',
  },
  {
    id: 'one-e',
    label: '(1, e)',
    m: 2,
    tupleTex: String.raw`(1,\; e)`,
    expTex: String.raw`(e,\; e^e)`,
    qRankProof: '已知 e 为无理数（甚至超越数），故 1 与 e 在 ℚ 上线性无关，ℚ-秩 = 2。',
    fieldTex: String.raw`\mathbb{Q}(1, e, e, e^e) = \mathbb{Q}(e, e^e)`,
    conclusionTex: String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(e, e^e) \ge 2`,
    conclusionNote: '推出 e 与 e^e 代数独立（特别地，e^e 为超越数）。',
  },
  {
    id: 'one-log2-log3',
    label: '(1, log 2, log 3)',
    m: 3,
    tupleTex: String.raw`(1,\; \log 2,\; \log 3)`,
    expTex: String.raw`(e,\; 2,\; 3)`,
    qRankProof:
      '若 a + b log 2 + c log 3 = 0（a,b,c ∈ ℤ），则 2^b 3^c = e^{-a}。若 a ≠ 0，由 Hermite 定理 e^{-a} 超越，与左端有理矛盾；故 a = 0，再由唯一素分解得 b = c = 0，ℚ-秩 = 3。',
    fieldTex: String.raw`\mathbb{Q}(1, \log 2, \log 3, e, 2, 3) = \mathbb{Q}(e, \log 2, \log 3)`,
    conclusionTex: String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(e, \log 2, \log 3) \ge 3`,
    conclusionNote: '推出 e, log 2, log 3 代数独立（并涵盖对数代数独立性）。',
  },
  {
    id: 'ipi-log2-pilog2',
    label: '(iπ, log 2, π log 2)',
    m: 3,
    tupleTex: String.raw`(i\pi,\; \log 2,\; \pi\log 2)`,
    expTex: String.raw`(-1,\; 2,\; 2^\pi)`,
    qRankProof:
      '虚部移除 iπ；对实部若 b log 2 + c π log 2 = 0（b,c ∈ ℚ），两边同除以 log 2 ≠ 0 得 b + cπ = 0，由 π 无理得 b = c = 0，总 ℚ-秩 = 3。',
    fieldTex: String.raw`\mathbb{Q}(i, \pi, \log 2, 2^\pi)`,
    conclusionTex: String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(\pi, \log 2, 2^\pi) \ge 3`,
    conclusionNote: '推出 π, log 2, 2^π 三者代数独立！',
  },
];

function computePadovan(maxW: number): number[] {
  const d = new Array<number>(maxW + 1).fill(0);
  d[0] = 1;
  if (maxW >= 1) d[1] = 0;
  if (maxW >= 2) d[2] = 1;
  for (let w = 3; w <= maxW; w++) {
    d[w] = d[w - 2] + d[w - 3];
  }
  return d;
}

function generateHoffmanWords(w: number): number[][] {
  if (w === 0) return [[]];
  if (w < 2) return [];
  const res: number[][] = [];
  const dfs = (rem: number, cur: number[]) => {
    if (rem === 0) {
      res.push([...cur]);
      return;
    }
    if (rem >= 2) {
      cur.push(2);
      dfs(rem - 2, cur);
      cur.pop();
    }
    if (rem >= 3) {
      cur.push(3);
      dfs(rem - 3, cur);
      cur.pop();
    }
  };
  dfs(w, []);
  return res;
}

export function SchanuelZagierLab() {
  const [activeTab, setActiveTab] = useState<'schanuel' | 'zagier'>('schanuel');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('five-constants');
  const [weightW, setWeightW] = useState<number>(8);

  const selectedCase =
    SCHANUEL_CASES.find((c) => c.id === selectedCaseId) ?? SCHANUEL_CASES[0];

  const padovan = useMemo(() => computePadovan(14), []);
  const hoffmanWords = useMemo(() => generateHoffmanWords(weightW), [weightW]);

  const allAdmissibleCount = weightW === 0 ? 1 : weightW === 1 ? 0 : Math.pow(2, weightW - 2);
  const maxDim = padovan[14]; // 21

  return (
    <InteractiveLab
      id="lab-schanuel-zagier"
      title="实验 10.2：Schanuel 推演引擎与 Zagier 多重 Zeta 维数生成器"
      subtitle="在两大核心应用间切换：检验 6 组严格 ℚ-线性无关元组的超越次数下界，并动态生成权重 w ≤ 14 的 Hoffman {2,3}-基字"
      tasks={[
        '在标签页 1 依次点击前三个元组：(1, iπ) → (1, iπ, log π) → (1, iπ, π, log π, e log π)，观察如何链式认证 ℚ-秩并一步推出五大常数代数独立。',
        '切换至标签页 2，拖动权重 w ∈ [0, 14] 或点击柱状图，核对 Hoffman {2,3}-基字总数与递推式 d_w = d_{w-2} + d_{w-3} 严丝合缝。',
      ]}
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('schanuel')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'schanuel'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Schanuel 猜想推演引擎（6 组元组）
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('zagier')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'zagier'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Zagier MZV 维数公式与 Hoffman {'{2,3}'}-基生成器
          </button>
        </div>

        {activeTab === 'schanuel' ? (
          <div className="space-y-4">
            {/* Tuple selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {SCHANUEL_CASES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedCaseId(item.id)}
                  className={`px-2.5 py-2 rounded-lg border text-xs font-mono font-semibold transition truncate ${
                    selectedCase.id === item.id
                      ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* 4-step pipeline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900">1. 输入元组与 ℚ-线性无关认证</span>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    m = {selectedCase.m}
                  </span>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 px-3 py-2 overflow-x-auto">
                  <InlineMath>{selectedCase.tupleTex}</InlineMath>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{selectedCase.qRankProof}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                <div className="text-xs font-bold text-emerald-900">2. 指数像与生成扩张域</div>
                <div className="bg-white rounded-lg border border-slate-200 px-3 py-2 text-xs space-y-1.5 overflow-x-auto">
                  <div>
                    <span className="text-slate-500 mr-1.5">指数像：</span>
                    <InlineMath>{selectedCase.expTex}</InlineMath>
                  </div>
                  <div className="border-t border-slate-100 pt-1.5">
                    <span className="text-slate-500 mr-1.5">化简生成域：</span>
                    <InlineMath>{selectedCase.fieldTex}</InlineMath>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600">
                  注：添加代数数（如 <InlineMath>{String.raw`i, -1, 2, 3`}</InlineMath>）不改变域的超越次数。
                </p>
              </div>
            </div>

            {/* Final deduction card */}
            <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50/60 p-4">
              <div className="text-xs font-semibold text-emerald-900 mb-1">
                3. Schanuel 界输出（超越次数下界 ≥ m = {selectedCase.m}）
              </div>
              <BlockMath>{selectedCase.conclusionTex}</BlockMath>
              <p className="text-xs text-emerald-950 font-medium text-center mt-1">
                {selectedCase.conclusionNote}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Weight slider */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-800">
                  选择多重 Zeta 值权重 <InlineMath>{String.raw`w \in [0, 14]`}</InlineMath>
                </span>
                <span className="text-xs font-mono text-emerald-800 font-bold">
                  w = {weightW} · Zagier 维数 d_{weightW} = {padovan[weightW]}（全部容许字数：{allAdmissibleCount}）
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={14}
                step={1}
                value={weightW}
                onChange={(e) => setWeightW(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-700"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Bar Chart of Padovan d_w */}
              <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="text-xs font-semibold text-slate-800 mb-2">
                  Padovan 递推维数 <InlineMath>{String.raw`d_w = [t^w]\frac{1}{1-t^2-t^3}`}</InlineMath>（点击柱条切换权重）
                </div>
                <svg viewBox="0 0 420 190" className="w-full h-auto">
                  <line x1={26} y1={155} x2={406} y2={155} stroke="#94A3B8" strokeWidth={1.2} />
                  {padovan.map((dimVal, w) => {
                    const slotW = 376 / 15;
                    const bw = slotW * 0.68;
                    const bx = 28 + w * slotW + (slotW - bw) / 2;
                    const bh = dimVal === 0 ? 2 : Math.max(8, (dimVal / maxDim) * 124);
                    const by = 155 - bh;
                    const isSelected = w === weightW;
                    const isParent = weightW >= 3 && (w === weightW - 2 || w === weightW - 3);
                    const fill = isSelected
                      ? '#0F766E'
                      : isParent
                        ? '#B45309'
                        : '#93C5FD';
                    return (
                      <g
                        key={w}
                        onClick={() => setWeightW(w)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={bx}
                          y={by}
                          width={bw}
                          height={bh}
                          rx={3}
                          fill={fill}
                        />
                        <text
                          x={bx + bw / 2}
                          y={by - 4}
                          textAnchor="middle"
                          className={`text-[9px] font-mono ${
                            isSelected ? 'fill-emerald-900 font-bold' : 'fill-slate-600'
                          }`}
                        >
                          {dimVal}
                        </text>
                        <text
                          x={bx + bw / 2}
                          y={170}
                          textAnchor="middle"
                          className={`text-[9px] font-mono ${
                            isSelected ? 'fill-emerald-900 font-bold' : 'fill-slate-500'
                          }`}
                        >
                          {w}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <div className="text-[11px] text-slate-600 mt-1 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-700 inline-block" /> 当前权重 w = {weightW}
                  </span>
                  {weightW >= 3 && (
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-600 inline-block" /> 递推父项：d_{weightW - 2} ({padovan[weightW - 2]}) + d_{weightW - 3} ({padovan[weightW - 3]}) = {padovan[weightW]}
                    </span>
                  )}
                </div>
              </div>

              {/* Hoffman {2,3}-Basis Words Enumeration */}
              <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    权重 {weightW} 的完整 Hoffman <InlineMath>{String.raw`\{2,3\}`}</InlineMath>-基（共 {hoffmanWords.length} 个）
                  </span>
                  {weightW >= 2 && (
                    <span className="text-[11px] font-mono text-slate-500">
                      关系压缩：{allAdmissibleCount} → {hoffmanWords.length}
                    </span>
                  )}
                </div>

                {hoffmanWords.length === 0 ? (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 text-center">
                    权重 <InlineMath>{String.raw`w = 1`}</InlineMath> 无收敛的容许字（
                    <InlineMath>{String.raw`\zeta(1)`}</InlineMath> 发散），维数{' '}
                    <InlineMath>{String.raw`d_1 = 0`}</InlineMath>。
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 max-h-[190px] overflow-y-auto pr-1">
                    {hoffmanWords.map((word, idx) => {
                      const endsIn2 = word.length > 0 && word[word.length - 1] === 2;
                      const endsIn3 = word.length > 0 && word[word.length - 1] === 3;
                      return (
                        <span
                          key={idx}
                          className={`px-2.5 py-1 rounded-lg border text-xs font-mono ${
                            word.length === 0
                              ? 'bg-slate-100 border-slate-300 text-slate-800'
                              : endsIn2
                                ? 'bg-blue-50 border-blue-200 text-blue-900'
                                : endsIn3
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                  : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          {word.length === 0 ? 'ζ(∅) = 1' : `ζ(${word.join(', ')})`}
                        </span>
                      );
                    })}
                  </div>
                )}

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  蓝色表示以 <code className="font-mono font-semibold text-blue-800">2</code> 结尾（对应{' '}
                  <InlineMath>{String.raw`d_{w-2}`}</InlineMath>），绿色表示以{' '}
                  <code className="font-mono font-semibold text-emerald-800">3</code> 结尾（对应{' '}
                  <InlineMath>{String.raw`d_{w-3}`}</InlineMath>）。在 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 与{' '}
                  <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath> 上，这些字不仅在每个权重内线性无关，而且跨全部权重亦构成精确基！
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </InteractiveLab>
  );
}
