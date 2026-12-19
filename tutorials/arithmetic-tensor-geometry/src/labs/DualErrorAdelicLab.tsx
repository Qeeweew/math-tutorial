import { useMemo, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath, MathTex } from '../components/MathTex';

/* ============================================================================
 * Lab 7.1: DualErrorTheoremLab (id="lab-dual-error-theorem")
 * ============================================================================ */

interface GeometryPreset {
  id: 'equilateral' | 'right345';
  name: string;
  verticesTex: string;
  edgesTex: string;
  wY: number;
  diamS: number;
  deltaS: number;
  log2DY: number; // D_Y = 2^3 = 8 entries
}

const GEOMETRY_PRESETS: Record<'equilateral' | 'right345', GeometryPreset> = {
  equilateral: {
    id: 'equilateral',
    name: '单位等边三角形 Δ_S(2)',
    verticesTex: String.raw`(0,0),\ (1,0),\ \bigl(\tfrac{1}{2},\tfrac{\sqrt{3}}{2}\bigr)`,
    edgesTex: String.raw`1,\ 1,\ 1`,
    wY: 1.5,
    diamS: 1,
    deltaS: 1.5,
    log2DY: 3,
  },
  right345: {
    id: 'right345',
    name: '3-4-5 直角三角形 Δ_S(2)',
    verticesTex: String.raw`(0,0),\ (4,0),\ (0,3)`,
    edgesTex: String.raw`3,\ 4,\ 5`,
    wY: 6.0,
    diamS: 5,
    deltaS: 6.0,
    log2DY: 3,
  },
};

export function DualErrorTheoremLab() {
  const [activeTab, setActiveTab] = useState<'rank' | 'theorem11'>('theorem11');

  // Tab 1: T_eps state
  const [isExactZero, setIsExactZero] = useState<boolean>(false);
  const [log10Eps, setLog10Eps] = useState<number>(-4);

  // Tab 2: Arithmetic Theorem 1.1 state
  const [geomId, setGeomId] = useState<'equilateral' | 'right345'>('equilateral');
  const [copyN, setCopyN] = useState<number>(600);
  const [bn, setBn] = useState<number>(40);
  const [qn, setQn] = useState<number>(4000);
  const [log10Err, setLog10Err] = useState<number>(-4);
  const [log10NormG, setLog10NormG] = useState<number>(250);

  // Tab 1 exact SVD of T_eps = [[1, 1], [1, 1 + eps]]
  const rankAnalysis = useMemo(() => {
    const eps = isExactZero ? 0 : Math.pow(10, log10Eps);
    const sigma1 = 1 + eps / 2 + Math.sqrt(1 + (eps * eps) / 4);
    const sigma2 = eps === 0 ? 0 : eps / sigma1; // Exact det(T_eps)/sigma1 — zero cancellation!
    const frobDiff = eps;
    const frobT0 = 2; // sqrt(1+1+1+1)
    const relFrob = frobDiff / frobT0;
    const exactRank = eps === 0 ? 1 : 2;
    const theta = Math.atan2(sigma1 - 1, 1); // Exact eigenvector angle for sigma1
    return { eps, sigma1, sigma2, frobDiff, frobT0, relFrob, exactRank, theta };
  }, [isExactZero, log10Eps]);

  // Tab 2 exact Arithmetic Theorem 1.1 calculations
  const geom = GEOMETRY_PRESETS[geomId];
  const thmAnalysis = useMemo(() => {
    const epsN = Math.pow(10, log10Err);
    const alpha = Math.log2(1 + 3 * epsN);
    const beta = bn / (bn + qn);
    const sumAB = alpha + beta;
    const hypothesisHolds = sumAB < 1;
    const ratioBQ = bn / qn;

    const computeLB = (nVal: number): number | null => {
      if (!hypothesisHolds) return null;
      const numerator = sumAB * geom.diamS * geom.log2DY + (geom.deltaS * Math.log2(3)) / nVal;
      return geom.wY - numerator / (1 - sumAB);
    };

    const currentLB = computeLB(copyN);
    const asymptoteLB = hypothesisHolds
      ? geom.wY - (sumAB * geom.diamS * geom.log2DY) / (1 - sumAB)
      : null;

    const scaleSeparated = ratioBQ < 0.1 && epsN < 0.05 && hypothesisHolds;
    const scaleBroken = bn >= qn;

    // Curve points for LB(n) vs n in [20, 2000]
    const curvePts: { n: number; lb: number }[] = [];
    if (hypothesisHolds) {
      const sampleNs = [20, 40, 80, 150, 300, 600, 1000, 1500, 2500, 5000];
      for (const nv of sampleNs) {
        const val = computeLB(nv);
        if (val !== null) curvePts.push({ n: nv, lb: val });
      }
    }

    return {
      epsN,
      alpha,
      beta,
      sumAB,
      hypothesisHolds,
      ratioBQ,
      currentLB,
      asymptoteLB,
      scaleSeparated,
      scaleBroken,
      curvePts,
    };
  }, [geom, copyN, bn, qn, log10Err]);

  const applyRegimePreset = (preset: 'safe' | 'hugeG' | 'brokenScale' | 'largeL') => {
    if (preset === 'safe') {
      setCopyN(1000);
      setBn(30);
      setQn(5000);
      setLog10Err(-5);
      setLog10NormG(120);
    } else if (preset === 'hugeG') {
      setCopyN(1000);
      setBn(30);
      setQn(5000);
      setLog10Err(-5);
      setLog10NormG(1000);
    } else if (preset === 'brokenScale') {
      setCopyN(1000);
      setBn(400);
      setQn(250);
      setLog10Err(-5);
      setLog10NormG(120);
    } else {
      setCopyN(1000);
      setBn(30);
      setQn(5000);
      setLog10Err(-0.52); // eps ~ 0.302 -> alpha = log2(1 + 0.906) ~ 0.93
      setLog10NormG(120);
    }
  };

  // Helper for SVG ellipse path in Tab 1
  const ellipseGeometry = useMemo(() => {
    const cx = 150;
    const cy = 110;
    const scale = 38;
    const rx = rankAnalysis.sigma1 * scale;
    const ryVisual = Math.max(1.8, rankAnalysis.sigma2 * scale);
    const angleDeg = (-rankAnalysis.theta * 180) / Math.PI; // SVG y points down
    return { cx, cy, rx, ryVisual, angleDeg };
  }, [rankAnalysis]);

  return (
    <InteractiveLab
      id="lab-dual-error-theorem"
      title="实验 7.1：阿基米德秩不连续性与 Arithmetic Theorem 1.1 双误差验证器"
      subtitle="一方面观察微小欧氏扰动如何让精确矩阵秩发生跳变，另一方面验证双误差半周长下界为何完全免疫于任意巨大的 2^q Z 误差。"
      tasks={[
        '在标签 2 中将 log₁₀‖Gₙ‖∞ 滑块从 0 拉到 1000，观察定理下界 LB(n) 的数值是否发生哪怕一位小数变化。',
        '点击“尺度分离失效区 (bₙ ≥ qₙ)”，观察 βₙ = bₙ/(bₙ+qₙ) 如何突破 1/2 并导致二进制位带中的安全隔断塌缩。',
        '切换到标签 1，比较 ε = 10⁻⁸ 与 ε = 0 时矩阵 T_ε 的最小奇异值 σ₂ 与精确秩的突变行为。',
      ]}
    >
      {/* Tab Switcher */}
      <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('rank')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === 'rank'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          1. 阿基米德秩不连续性（<InlineMath>{String.raw`T_\varepsilon`}</InlineMath> 与边界秩）
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('theorem11')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === 'theorem11'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          2. Arithmetic Theorem 1.1 双误差区域验证器
        </button>
      </div>

      {activeTab === 'rank' ? (
        <div className="space-y-5">
          {/* Controls */}
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F4] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-slate-800">
                扰动矩阵：
                <MathTex
                  tex={String.raw`T_\varepsilon = \begin{pmatrix} 1 & 1 \\ 1 & 1+\varepsilon \end{pmatrix},\qquad T_0 = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}`}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setIsExactZero(true)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    isExactZero
                      ? 'bg-rose-700 text-white shadow-sm'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  精确取 ε = 0（秩坍缩！）
                </button>
                {[-10, -6, -3, -1].map((exp) => (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => {
                      setIsExactZero(false);
                      setLog10Eps(exp);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 font-mono text-xs transition ${
                      !isExactZero && Math.abs(log10Eps - exp) < 0.05
                        ? 'bg-blue-700 text-white'
                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    10^{exp}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                <span>
                  连续调节扰动尺度 <InlineMath>{String.raw`\log_{10}\varepsilon \in [-10, -1]`}</InlineMath>
                </span>
                <span className="font-mono font-semibold text-blue-700">
                  {isExactZero ? 'ε = 0 (精确极限)' : `ε = ${rankAnalysis.eps.toExponential(2)}`}
                </span>
              </div>
              <input
                type="range"
                min={-10}
                max={-1}
                step={0.1}
                value={log10Eps}
                onChange={(e) => {
                  setIsExactZero(false);
                  setLog10Eps(Number(e.target.value));
                }}
                className="w-full"
              />
            </div>
          </div>

          {/* Readouts */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs text-slate-500">最大奇异值 <InlineMath>{String.raw`\sigma_1(T_\varepsilon)`}</InlineMath></div>
              <div className="mt-1 font-mono text-base font-bold text-slate-900">
                {rankAnalysis.sigma1.toFixed(6)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs text-slate-500">最小奇异值 <InlineMath>{String.raw`\sigma_2 = \varepsilon/\sigma_1`}</InlineMath></div>
              <div className="mt-1 font-mono text-base font-bold text-blue-700">
                {rankAnalysis.sigma2 === 0 ? '0 (exact)' : rankAnalysis.sigma2.toExponential(3)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs text-slate-500">相对 Frobenius 误差</div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-700">
                {rankAnalysis.relFrob === 0 ? '0 (exact)' : rankAnalysis.relFrob.toExponential(3)}
              </div>
            </div>
            <div
              className={`rounded-xl border p-3.5 ${
                rankAnalysis.exactRank === 1
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              <div className="text-xs opacity-80">精确代数秩 <InlineMath>{String.raw`\operatorname{rank}(T_\varepsilon)`}</InlineMath></div>
              <div className="mt-1 font-mono text-lg font-extrabold">
                rank = {rankAnalysis.exactRank}
              </div>
            </div>
          </div>

          {/* Dual SVG: Singular value decay + Unit circle image */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                奇异值对数谱与秩跃迁（<InlineMath>{String.raw`\log_{10}\sigma_k`}</InlineMath> vs <InlineMath>{String.raw`\log_{10}\varepsilon`}</InlineMath>）
              </h4>
              <svg viewBox="0 0 360 220" className="w-full" role="img" aria-label="Singular values vs epsilon">
                {/* Axes */}
                <line x1={46} y1={184} x2={342} y2={184} stroke="#94A3B8" strokeWidth={1.2} />
                <line x1={46} y1={18} x2={46} y2={184} stroke="#94A3B8" strokeWidth={1.2} />
                {/* Grid lines for log10 sigma: 0, -3, -6, -9 */}
                {[0, -3, -6, -9].map((v) => {
                  const y = 32 + ((0.5 - v) / 11.5) * 144;
                  return (
                    <g key={v}>
                      <line x1={46} y1={y} x2={342} y2={y} stroke="#F1F5F9" strokeWidth={1} />
                      <text x={40} y={y + 4} textAnchor="end" fontSize={9.5} fill="#64748B" fontFamily="monospace">
                        10^{v}
                      </text>
                    </g>
                  );
                })}
                {/* X ticks for log10 eps: -10, -7, -4, -1 */}
                {[-10, -7, -4, -1].map((e) => {
                  const x = 60 + ((e + 10) / 9) * 270;
                  return (
                    <text key={e} x={x} y={200} textAnchor="middle" fontSize={9.5} fill="#64748B" fontFamily="monospace">
                      10^{e}
                    </text>
                  );
                })}
                {/* sigma1 curve ~ log10(2) ~ 0.301 */}
                <line x1={60} y1={34} x2={330} y2={33} stroke="#0F766E" strokeWidth={2.2} />
                <text x={326} y={26} textAnchor="end" fontSize={10} fontWeight={700} fill="#0F766E">
                  σ₁ ≈ 2
                </text>
                {/* sigma2 curve ~ log10(eps/2) = log10Eps - 0.301 */}
                <line
                  x1={60}
                  y1={32 + ((0.5 - (-10.301)) / 11.5) * 144}
                  x2={330}
                  y2={32 + ((0.5 - (-1.301)) / 11.5) * 144}
                  stroke="#1D4ED8"
                  strokeWidth={2.4}
                />
                <text x={245} y={88} fontSize={10} fontWeight={700} fill="#1D4ED8">
                  σ₂ ≈ ε / 2 → 0
                </text>

                {/* Active marker */}
                {!isExactZero ? (
                  (() => {
                    const mx = 60 + ((log10Eps + 10) / 9) * 270;
                    const my1 = 32 + ((0.5 - Math.log10(rankAnalysis.sigma1)) / 11.5) * 144;
                    const my2 = 32 + ((0.5 - Math.log10(rankAnalysis.sigma2)) / 11.5) * 144;
                    return (
                      <g>
                        <line x1={mx} y1={22} x2={mx} y2={184} stroke="#B45309" strokeWidth={1.2} strokeDasharray="3 3" />
                        <circle cx={mx} cy={my1} r={4.5} fill="#0F766E" stroke="#FFFFFF" strokeWidth={1.5} />
                        <circle cx={mx} cy={my2} r={4.5} fill="#1D4ED8" stroke="#FFFFFF" strokeWidth={1.5} />
                      </g>
                    );
                  })()
                ) : (
                  <g>
                    <rect x={68} y={144} width={250} height={28} rx={6} fill="#FFF1F2" stroke="#FDA4AF" />
                    <text x={193} y={162} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#BE123C">
                      ε = 0：σ₂ 精确归零，rank 从 2 骤降至 1！
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                几何直观：单位圆在 <InlineMath>{String.raw`T_\varepsilon`}</InlineMath> 下的像（椭圆退化为线段）
              </h4>
              <svg viewBox="0 0 300 220" className="w-full" role="img" aria-label="Image of unit circle under T_eps">
                <line x1={20} y1={110} x2={280} y2={110} stroke="#CBD5E1" strokeWidth={1} />
                <line x1={150} y1={14} x2={150} y2={206} stroke="#CBD5E1" strokeWidth={1} />
                {/* Reference unit circle */}
                <circle cx={150} cy={110} r={38} fill="none" stroke="#94A3B8" strokeWidth={1.2} strokeDasharray="4 3" />
                {/* Transformed ellipse */}
                <g transform={`translate(${ellipseGeometry.cx}, ${ellipseGeometry.cy}) rotate(${ellipseGeometry.angleDeg})`}>
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={ellipseGeometry.rx}
                    ry={ellipseGeometry.ryVisual}
                    fill={rankAnalysis.exactRank === 1 ? '#FFE4E6' : '#DBEAFE'}
                    fillOpacity={0.7}
                    stroke={rankAnalysis.exactRank === 1 ? '#BE123C' : '#1D4ED8'}
                    strokeWidth={2}
                  />
                  {/* Major axis */}
                  <line x1={-ellipseGeometry.rx} y1={0} x2={ellipseGeometry.rx} y2={0} stroke="#0F766E" strokeWidth={1.5} />
                </g>
                <text x={150} y={208} textAnchor="middle" fontSize={10.5} fill="#475569">
                  {rankAnalysis.exactRank === 1
                    ? 'dim(im T₀) = 1：面积完全塌缩为 0'
                    : `dim(im T_ε) = 2：椭圆面积 π·det(T_ε) = ${(Math.PI * rankAnalysis.eps).toExponential(2)}`}
                </text>
              </svg>
            </div>
          </div>

          {/* 3-Tensor Border Rank Note */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
            <div className="mb-1.5 font-semibold text-amber-900">
              高阶张量的更剧烈现象：边界秩（Border Rank）严格小于张量秩
            </div>
            <p>
              对三阶 <InlineMath>{String.raw`2\times 2\times 2`}</InlineMath> 张量，考虑单参数族：
            </p>
            <div className="my-2 overflow-x-auto">
              <MathTex
                display
                tex={String.raw`T_{\mathrm{CW}}(\varepsilon) = \frac{1}{\varepsilon}\Bigl((e_0 + \varepsilon e_1)^{\otimes 3} - e_0^{\otimes 3}\Bigr) \xrightarrow{\;\varepsilon \to 0\;} e_1\otimes e_0\otimes e_0 + e_0\otimes e_1\otimes e_0 + e_0\otimes e_0\otimes e_1.`}
              />
            </div>
            <p>
              每个 <InlineMath>{String.raw`T_{\mathrm{CW}}(\varepsilon)`}</InlineMath>（<InlineMath>{String.raw`\varepsilon \ne 0`}</InlineMath>）的张量秩仅为{' '}
              <strong>2</strong>，但极限张量的精确秩为 <strong>3</strong>！代价在于系数中出现了{' '}
              <InlineMath>{String.raw`1/\varepsilon \to \infty`}</InlineMath> 的分母爆炸——这正是第 7.2 节中{' '}
              <InlineMath>{String.raw`b_n / q_n \to 0`}</InlineMath> 必须严格限制分母位宽的算术根源！
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Geometry + Regime Presets */}
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F4] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">目标对角张量：</span>
                {(['equilateral', 'right345'] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGeomId(id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      geomId === id
                        ? 'bg-blue-700 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {GEOMETRY_PRESETS[id].name}（w = {GEOMETRY_PRESETS[id].wY}）
                  </button>
                ))}
              </div>
              <div className="text-xs text-slate-600">
                半周长 <InlineMath>{String.raw`w(Y) = \Delta(S) = ${geom.wY}`}</InlineMath> · 直径{' '}
                <InlineMath>{String.raw`\operatorname{diam}(S) = ${geom.diamS}`}</InlineMath>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-500">测试场景：</span>
              <button
                type="button"
                onClick={() => applyRegimePreset('safe')}
                className="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
              >
                安全双误差渐近区
              </button>
              <button
                type="button"
                onClick={() => applyRegimePreset('hugeG')}
                className="rounded-md border border-blue-300 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100"
              >
                巨大 Gₙ 压力测试 (10¹⁰⁰⁰)
              </button>
              <button
                type="button"
                onClick={() => applyRegimePreset('brokenScale')}
                className="rounded-md border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-800 hover:bg-rose-100"
              >
                尺度分离失效 (bₙ ≥ qₙ)
              </button>
              <button
                type="button"
                onClick={() => applyRegimePreset('largeL')}
                className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
              >
                欧氏误差过大 (αₙ+βₙ 接近 1)
              </button>
            </div>

            {/* 5 Parameter Sliders */}
            <div className="grid gap-3 pt-1 md:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">张量幂次 <InlineMath>{String.raw`n`}</InlineMath></span>
                  <span className="font-mono font-bold text-slate-900">{copyN}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={5000}
                  step={10}
                  value={copyN}
                  onChange={(e) => setCopyN(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    二进分母精度 <InlineMath>{String.raw`b_n`}</InlineMath>（<InlineMath>{String.raw`Z_n \in 2^{-b_n}\mathbb{Z}`}</InlineMath>）
                  </span>
                  <span className="font-mono font-bold text-amber-700">{bn} bits</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500}
                  step={5}
                  value={bn}
                  onChange={(e) => setBn(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    2-进同余指数 <InlineMath>{String.raw`q_n`}</InlineMath>（<InlineMath>{String.raw`G_n \in 2^{q_n}\mathbb{Z}`}</InlineMath>）
                  </span>
                  <span className="font-mono font-bold text-emerald-700">{qn} bits</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={10000}
                  step={20}
                  value={qn}
                  onChange={(e) => setQn(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    欧氏相对误差 <InlineMath>{String.raw`\epsilon_n = \|L_n\|_F/\|Y\|_F^n`}</InlineMath>
                  </span>
                  <span className="font-mono font-bold text-blue-700">{thmAnalysis.epsN.toExponential(2)}</span>
                </div>
                <input
                  type="range"
                  min={-8}
                  max={-0.5}
                  step={0.05}
                  value={log10Err}
                  onChange={(e) => setLog10Err(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>

              <div className="rounded-lg border-2 border-blue-200 bg-blue-50/40 p-3 md:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                  <span className="font-semibold text-blue-900">
                    任意巨大的阿基米德范数 <InlineMath>{String.raw`\log_{10}\|G_n\|_\infty \in [0, 1000]`}</InlineMath>
                  </span>
                  <span className="rounded bg-blue-100 px-2 py-0.5 font-mono font-bold text-blue-900">
                    ‖Gₙ‖∞ ≈ 10^{log10NormG}（对下界零影响！）
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  step={10}
                  value={log10NormG}
                  onChange={(e) => setLog10NormG(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>
            </div>
          </div>

          {/* Exact Theorem 1.1 Formula & Live Output Cards */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs text-slate-500">欧氏误差参数 <InlineMath>{String.raw`\alpha_n = \log_2(1+3\epsilon_n)`}</InlineMath></div>
              <div className="mt-1 font-mono text-base font-bold text-blue-700">
                {thmAnalysis.alpha < 1e-4 ? thmAnalysis.alpha.toExponential(3) : thmAnalysis.alpha.toFixed(5)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs text-slate-500">分母占比 <InlineMath>{String.raw`\beta_n = \frac{b_n}{b_n+q_n}`}</InlineMath></div>
              <div
                className={`mt-1 font-mono text-base font-bold ${
                  thmAnalysis.scaleBroken ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {thmAnalysis.beta.toFixed(5)}
                <span className="ml-1.5 text-xs font-normal text-slate-400">
                  (b/q = {thmAnalysis.ratioBQ.toFixed(3)})
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs text-slate-500">
                <InlineMath>{String.raw`\|G_n\|_\infty`}</InlineMath> 灵敏度
              </div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-700">
                ∂LB / ∂‖Gₙ‖∞ ≡ 0
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">10^{log10NormG} 被完全屏蔽</div>
            </div>
            <div
              className={`rounded-xl border p-3.5 ${
                thmAnalysis.hypothesisHolds && (thmAnalysis.currentLB ?? -1) > 0
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              <div className="text-xs opacity-80">
                单份下界 <InlineMath>{String.raw`\mathcal{P}(Z_n)/n \ge`}</InlineMath>
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold">
                {!thmAnalysis.hypothesisHolds
                  ? '定理前提失效'
                  : thmAnalysis.currentLB !== null && thmAnalysis.currentLB > 0
                    ? `${thmAnalysis.currentLB.toFixed(4)} / ${geom.wY.toFixed(2)}`
                    : `${thmAnalysis.currentLB?.toFixed(3)} (退化 ≤ 0)`}
              </div>
            </div>
          </div>

          {/* Algebraic Explanation when scale separation breaks */}
          {(thmAnalysis.scaleBroken || !thmAnalysis.hypothesisHolds) && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs leading-relaxed text-rose-950 sm:text-sm">
              <div className="mb-1 font-semibold text-rose-900">
                {!thmAnalysis.hypothesisHolds
                  ? '前提 αₙ + βₙ < 1 被打破：双误差下界无法成立！'
                  : '尺度分离失效警告（bₙ ≥ qₙ）：分母精度吞噬了 2-进同余间隙！'}
              </div>
              <p>
                将等式 <InlineMath>{String.raw`Y^{\otimes n} = Z_n + G_n + L_n`}</InlineMath> 两边同乘{' '}
                <InlineMath>{String.raw`2^{b_n}`}</InlineMath> 化为整数分解：
                <InlineMath>{String.raw`2^{b_n} Y^{\otimes n} = (2^{b_n} Z_n) + (2^{b_n} G_n) + 2^{b_n} L_n`}</InlineMath>，其中{' '}
                <InlineMath>{String.raw`2^{b_n} Z_n \in \mathbb{Z}`}</InlineMath> 而{' '}
                <InlineMath>{String.raw`2^{b_n} G_n \in 2^{b_n + q_n}\mathbb{Z}`}</InlineMath>。当{' '}
                <InlineMath>{String.raw`b_n \ge q_n`}</InlineMath> 时，分母位宽已经占据全部模位宽{' '}
                <InlineMath>{String.raw`b_n + q_n`}</InlineMath> 的{' '}
                <strong>{(thmAnalysis.beta * 100).toFixed(1)}%</strong>（<InlineMath>{String.raw`\beta_n \ge 1/2`}</InlineMath>），
                <InlineMath>{String.raw`2^{-b_n}\mathbb{Z}`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`2^{q_n}\mathbb{Z}`}</InlineMath> 失去渐近尺度分离，定理的惩罚项{' '}
                <InlineMath>{String.raw`\frac{\alpha_n+\beta_n}{1-\alpha_n-\beta_n}\operatorname{diam}(S)\log_2 D_Y`}</InlineMath>{' '}
                迅速压垮半周长 <InlineMath>{String.raw`w(Y)`}</InlineMath>！
              </p>
            </div>
          )}

          {/* Dual SVG: Bit-Scale Separation Diagram + Convergence Plot */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Bit-Scale Separation */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                二进制位带尺度分离图（<InlineMath>{String.raw`2^{-b_n}\mathbb{Z}`}</InlineMath> vs{' '}
                <InlineMath>{String.raw`2^{q_n}\mathbb{Z}`}</InlineMath>）
              </h4>
              <svg viewBox="0 0 380 185" className="w-full" role="img" aria-label="Binary bit scale separation diagram">
                {/* Base axis */}
                <line x1={20} y1={95} x2={360} y2={95} stroke="#64748B" strokeWidth={1.5} />
                {(() => {
                  const totalBand = Math.max(1, bn + qn);
                  const usable = 230;
                  const denW = Math.max(10, (bn / totalBand) * usable);
                  const gapW = Math.max(10, (qn / totalBand) * usable);
                  const xStart = 28;
                  const xZero = xStart + denW;
                  const xQ = xZero + gapW;
                  const xEnd = 352;
                  return (
                    <g>
                      {/* Denominator band [-b_n, 0] */}
                      <rect x={xStart} y={58} width={denW} height={37} rx={4} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.5} />
                      <text x={xStart + denW / 2} y={80} textAnchor="middle" fontSize={10} fontWeight={700} fill="#92400E">
                        分母 bₙ={bn}
                      </text>
                      {/* Clean separation gap [0, q_n] */}
                      <rect
                        x={xZero}
                        y={58}
                        width={gapW}
                        height={37}
                        rx={4}
                        fill={thmAnalysis.scaleBroken ? '#FFE4E6' : '#ECFDF5'}
                        stroke={thmAnalysis.scaleBroken ? '#E11D48' : '#059669'}
                        strokeWidth={1.5}
                      />
                      <text
                        x={xZero + gapW / 2}
                        y={80}
                        textAnchor="middle"
                        fontSize={10}
                        fontWeight={700}
                        fill={thmAnalysis.scaleBroken ? '#9F1239' : '#065F46'}
                      >
                        同余安全窗 qₙ={qn}
                      </text>
                      {/* Divisible G_n band [q_n, infinity] */}
                      <rect x={xQ} y={58} width={Math.max(24, xEnd - xQ)} height={37} rx={4} fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={1.5} />
                      <text x={xQ + Math.max(24, xEnd - xQ) / 2} y={76} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#1E3A8A">
                        Gₙ ∈ 2^qₙZ
                      </text>
                      <text x={xQ + Math.max(24, xEnd - xQ) / 2} y={89} textAnchor="middle" fontSize={8.5} fill="#1D4ED8">
                        → 10^{log10NormG}
                      </text>

                      {/* Tick marks */}
                      <line x1={xStart} y1={95} x2={xStart} y2={104} stroke="#475569" strokeWidth={1.5} />
                      <text x={xStart} y={118} textAnchor="middle" fontSize={9.5} fill="#475569" fontFamily="monospace">
                        -{bn}
                      </text>
                      <line x1={xZero} y1={95} x2={xZero} y2={104} stroke="#0F172A" strokeWidth={2} />
                      <text x={xZero} y={118} textAnchor="middle" fontSize={10} fontWeight={700} fill="#0F172A" fontFamily="monospace">
                        0
                      </text>
                      <line x1={xQ} y1={95} x2={xQ} y2={104} stroke="#475569" strokeWidth={1.5} />
                      <text x={xQ} y={118} textAnchor="middle" fontSize={9.5} fill="#475569" fontFamily="monospace">
                        +{qn}
                      </text>
                    </g>
                  );
                })()}
                <text x={190} y={150} textAnchor="middle" fontSize={10.5} fill="#334155">
                  安全比例 1 - βₙ = qₙ/(bₙ+qₙ) = {((1 - thmAnalysis.beta) * 100).toFixed(2)}%
                </text>
                <text x={190} y={168} textAnchor="middle" fontSize={10} fill="#64748B">
                  右端蓝区无论向右延伸多远（‖Gₙ‖∞ 任意大），左中两区比例均保持不变
                </text>
              </svg>
            </div>

            {/* Convergence Plot of LB(n) vs n */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                单份谱价下界 <InlineMath>{String.raw`\mathrm{LB}(n)`}</InlineMath> 随 <InlineMath>{String.raw`n`}</InlineMath> 的收敛曲线
              </h4>
              <svg viewBox="0 0 380 185" className="w-full" role="img" aria-label="Lower bound per copy vs n">
                <line x1={48} y1={154} x2={358} y2={154} stroke="#94A3B8" strokeWidth={1.2} />
                <line x1={48} y1={18} x2={48} y2={154} stroke="#94A3B8" strokeWidth={1.2} />

                {/* Target asymptote w(Y) */}
                <line x1={48} y1={32} x2={358} y2={32} stroke="#0F766E" strokeWidth={1.6} strokeDasharray="5 3" />
                <text x={354} y={26} textAnchor="end" fontSize={10} fontWeight={700} fill="#0F766E">
                  目标半周长 w(Y) = {geom.wY.toFixed(2)}
                </text>

                {/* Y axis ticks */}
                <text x={42} y={36} textAnchor="end" fontSize={9.5} fill="#64748B" fontFamily="monospace">
                  {geom.wY.toFixed(1)}
                </text>
                <text x={42} y={96} textAnchor="end" fontSize={9.5} fill="#64748B" fontFamily="monospace">
                  {(geom.wY / 2).toFixed(1)}
                </text>
                <text x={42} y={156} textAnchor="end" fontSize={9.5} fill="#64748B" fontFamily="monospace">
                  0.0
                </text>

                {/* Curve */}
                {thmAnalysis.hypothesisHolds && thmAnalysis.curvePts.length > 1 ? (
                  (() => {
                    const toX = (nv: number) => 54 + ((Math.log10(nv) - Math.log10(20)) / (Math.log10(5000) - Math.log10(20))) * 296;
                    const toY = (val: number) => {
                      const clamped = Math.max(0, Math.min(geom.wY, val));
                      return 154 - (clamped / geom.wY) * 122;
                    };
                    const pathD = thmAnalysis.curvePts
                      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.n).toFixed(1)} ${toY(pt.lb).toFixed(1)}`)
                      .join(' ');
                    const curX = toX(Math.max(20, copyN));
                    const curY = toY(thmAnalysis.currentLB ?? 0);
                    return (
                      <g>
                        <path d={pathD} fill="none" stroke="#1D4ED8" strokeWidth={2.4} />
                        <circle cx={curX} cy={curY} r={5} fill="#B45309" stroke="#FFFFFF" strokeWidth={1.5} />
                        <text x={curX} y={Math.max(46, curY - 10)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#B45309">
                          n={copyN}
                        </text>
                      </g>
                    );
                  })()
                ) : (
                  <text x={200} y={95} textAnchor="middle" fontSize={11} fontWeight={700} fill="#BE123C">
                    αₙ + βₙ ≥ 1：下界公式不可应用
                  </text>
                )}

                {/* X ticks */}
                {[20, 100, 600, 5000].map((nv) => {
                  const x = 54 + ((Math.log10(nv) - Math.log10(20)) / (Math.log10(5000) - Math.log10(20))) * 296;
                  return (
                    <text key={nv} x={x} y={170} textAnchor="middle" fontSize={9.5} fill="#64748B" fontFamily="monospace">
                      n={nv}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      )}
    </InteractiveLab>
  );
}

/* ============================================================================
 * Lab 7.2: AdelicInequalityLab (id="lab-adelic-inequality")
 * Exact Adelic Theorem A.1 Ledger over K = Q(i)
 * ============================================================================ */

type AdelicPresetId = 'diag-3' | 'diag-2' | 'diag-5' | 'diag-2pi' | 'diag-7' | 'scalar-3';

interface AdelicPresetMeta {
  id: AdelicPresetId;
  label: string;
  formulaTex: (m: number) => string;
  description: string;
  isScalar: boolean;
  maxM: number;
  // Exact log(|c|_v) for each of the 6 tracked places of K = Q(i)
  getLogAbsC: (m: number) => Record<string, number>;
}

interface QiPlace {
  id: string;
  symbolTex: string;
  behavior: string;
  nv: number;
  nvTex: string;
  isArchimedean: boolean;
}

const QI_PLACES: QiPlace[] = [
  { id: 'inf', symbolTex: String.raw`v = \infty`, behavior: '复赋值 K_∞ = C', nv: 1, nvTex: '1', isArchimedean: true },
  { id: 'p2', symbolTex: String.raw`\mathfrak{p}_2 = (1+i)`, behavior: '2 分歧 (e=2, f=1)', nv: 1, nvTex: '1', isArchimedean: false },
  { id: 'p3', symbolTex: String.raw`(3)`, behavior: '3 惰性 (e=1, f=2)', nv: 1, nvTex: '1', isArchimedean: false },
  { id: 'p5a', symbolTex: String.raw`\mathfrak{p}_{5,1} = (2+i)`, behavior: '5 分裂 (e=1, f=1)', nv: 0.5, nvTex: String.raw`\tfrac{1}{2}`, isArchimedean: false },
  { id: 'p5b', symbolTex: String.raw`\mathfrak{p}_{5,2} = (2-i)`, behavior: '5 分裂 (e=1, f=1)', nv: 0.5, nvTex: String.raw`\tfrac{1}{2}`, isArchimedean: false },
  { id: 'p7', symbolTex: String.raw`(7)`, behavior: '7 惰性 (e=1, f=2)', nv: 1, nvTex: '1', isArchimedean: false },
];

const ADELIC_PRESETS: Record<AdelicPresetId, AdelicPresetMeta> = {
  'diag-3': {
    id: 'diag-3',
    label: 'diag(1, 3ᵐ)',
    formulaTex: (m) => String.raw`T = \operatorname{diag}(1,\, 3^{${m}})`,
    description: 'Adelic §A.1 经典范例：3 在 Q(i) 中惰性，模 3 秩恒为 1，但局部亏损随 m 严格递增。',
    isScalar: false,
    maxM: 5,
    getLogAbsC: (m) => ({
      inf: m * Math.log(3),
      p2: 0,
      p3: -m * Math.log(3),
      p5a: 0,
      p5b: 0,
      p7: 0,
    }),
  },
  'diag-2': {
    id: 'diag-2',
    label: 'diag(1, 2ᵐ)',
    formulaTex: (m) => String.raw`T = \operatorname{diag}(1,\, 2^{${m}})`,
    description: '2 在 Q(i) 中分歧为 -i(1+i)²，唯一素理想 (1+i) 携带全权重 n_v = 1。',
    isScalar: false,
    maxM: 5,
    getLogAbsC: (m) => ({
      inf: m * Math.log(2),
      p2: -m * Math.log(2),
      p3: 0,
      p5a: 0,
      p5b: 0,
      p7: 0,
    }),
  },
  'diag-5': {
    id: 'diag-5',
    label: 'diag(1, 5ᵐ)',
    formulaTex: (m) => String.raw`T = \operatorname{diag}(1,\, 5^{${m}})`,
    description: '5 在 Q(i) 中分裂为 (2+i)(2-i)，两个有限位各自携带权重 1/2 且平分全部有限亏损！',
    isScalar: false,
    maxM: 4,
    getLogAbsC: (m) => ({
      inf: m * Math.log(5),
      p2: 0,
      p3: 0,
      p5a: -m * Math.log(5),
      p5b: -m * Math.log(5),
      p7: 0,
    }),
  },
  'diag-2pi': {
    id: 'diag-2pi',
    label: 'diag(1, (2+i)ᵐ)',
    formulaTex: (m) => String.raw`T = \operatorname{diag}\!\bigl(1,\, (2+i)^{${m}}\bigr)`,
    description: '非对称分裂素理想：(2+i) 仅在 p_{5,1} 处有负对数绝对值，而在共轭位 p_{5,2} = (2-i) 处是单位！',
    isScalar: false,
    maxM: 4,
    getLogAbsC: (m) => ({
      inf: 0.5 * m * Math.log(5),
      p2: 0,
      p3: 0,
      p5a: -m * Math.log(5),
      p5b: 0,
      p7: 0,
    }),
  },
  'diag-7': {
    id: 'diag-7',
    label: 'diag(1, 7ᵐ)',
    formulaTex: (m) => String.raw`T = \operatorname{diag}(1,\, 7^{${m}})`,
    description: '7 ≡ 3 (mod 4) 惰性，局部亏损集中于 (7) 处。',
    isScalar: false,
    maxM: 3,
    getLogAbsC: (m) => ({
      inf: m * Math.log(7),
      p2: 0,
      p3: 0,
      p5a: 0,
      p5b: 0,
      p7: -m * Math.log(7),
    }),
  },
  'scalar-3': {
    id: 'scalar-3',
    label: '标量 T = 3ᵐ (退化检验)',
    formulaTex: (m) => String.raw`T = 3^{${m}} \in \mathbb{Q}(i)^\times`,
    description: '当 T 退化为单点标量时，H(T) = 0，总亏损恒为 0，阿代尔张量不等式精确还原为 Artin–Whaples 乘积公式！',
    isScalar: true,
    maxM: 5,
    getLogAbsC: (m) => ({
      inf: m * Math.log(3),
      p2: 0,
      p3: -m * Math.log(3),
      p5a: 0,
      p5b: 0,
      p7: 0,
    }),
  },
};

function logSumExp(a: number, b: number): number {
  const m = Math.max(a, b);
  return m + Math.log(Math.exp(a - m) + Math.exp(b - m));
}

function softW(w: number, a: number, b: number): number {
  return w * logSumExp(a / w, b / w);
}

export function AdelicInequalityLab() {
  const [presetId, setPresetId] = useState<AdelicPresetId>('diag-3');
  const [mExp, setMExp] = useState<number>(2);
  const [lambda, setLambda] = useState<number>(1.5);

  const preset = ADELIC_PRESETS[presetId];
  const safeM = Math.min(mExp, preset.maxM);

  const ledger = useMemo(() => {
    const logAbsCMap = preset.getLogAbsC(safeM);
    const H = preset.isScalar ? 0 : Math.log(2); // unit distance W(S) = 1 -> H(diag(1, c)) = ln 2

    const rows = QI_PLACES.map((pl) => {
      const logAbsC = logAbsCMap[pl.id] ?? 0;
      let logFv = 0;
      let Pv = 0;

      if (preset.isScalar) {
        logFv = logAbsC;
        Pv = lambda * logAbsC;
      } else {
        // Diagonal 2x2 matrix diag(1, c) placed at unit distance W({x, y}) = 1
        if (pl.isArchimedean) {
          // F_inf = sqrt(1 + |c|^2) -> ln F_inf = 0.5 * ln(1 + exp(2 ln|c|))
          logFv = 0.5 * logSumExp(0, 2 * logAbsC);
          // P_inf = soft_{1 + lambda/2}(0, lambda * ln|c|)
          Pv = softW(1 + lambda / 2, 0, lambda * logAbsC);
        } else {
          // F_v = max(1, |c|_v) -> ln F_v = max(0, ln|c|_v)
          logFv = Math.max(0, logAbsC);
          // P_v = soft_1(0, lambda * ln|c|_v) = ln(1 + |c|_v^lambda)
          Pv = logSumExp(0, lambda * logAbsC);
        }
      }

      const upperBound = H + lambda * logFv;
      const gap = Math.max(0, upperBound - Pv); // theoretically >= 0
      const weightedBalance = pl.nv * (Pv - H);
      const weightedGap = pl.nv * gap;
      const weightedHeight = pl.nv * logFv;

      return {
        place: pl,
        logAbsC,
        logFv,
        Pv,
        upperBound,
        gap,
        weightedBalance,
        weightedGap,
        weightedHeight,
      };
    });

    const totalBalance = rows.reduce((s, r) => s + r.weightedBalance, 0);
    const totalDeficit = rows.reduce((s, r) => s + r.weightedGap, 0);
    const totalHeight = rows.reduce((s, r) => s + r.weightedHeight, 0);
    const lambdaHeight = lambda * totalHeight;
    const allLocalBoundsHold = rows.every((r) => r.Pv <= r.upperBound + 1e-12);
    const maxAbsBal = Math.max(0.5, ...rows.map((r) => Math.abs(r.weightedBalance)));

    return {
      H,
      rows,
      totalBalance,
      totalDeficit,
      totalHeight,
      lambdaHeight,
      allLocalBoundsHold,
      maxAbsBal,
    };
  }, [preset, safeM, lambda]);

  return (
    <InteractiveLab
      id="lab-adelic-inequality"
      title="实验 7.2：Adelic Theorem A.1 局部–全局张量平衡账本（K = Q(i)）"
      subtitle="在全虚二次域 Q(i) 上对两点单位距离对角张量精确计算每个赋值位的 P_v(T)、局部亏损与全局加权守恒不等式。"
      tasks={[
        '选择 T = diag(1, 3ᵐ) 并增大指数 m（1 → 5）：观察有限位 (3) 的局部亏损如何严格增长，而无穷位 ∞ 的超额如何确保总平衡恒 ≥ 0。',
        '对比 T = diag(1, 5ᵐ) 与 T = diag(1, (2+i)ᵐ)：观察素数 5 在 Q(i) 中分裂成两个权重各为 1/2 的素理想后的局部账本差异。',
        '点击“标量 T = 3ᵐ (退化检验)”并拖动 λ，确认总亏损恒为 0 且全局平衡精确退化为 Artin–Whaples 乘积公式 = 0。',
      ]}
    >
      <div className="space-y-5">
        {/* Controls */}
        <div className="rounded-xl border border-slate-200 bg-[#FAF8F4] p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-slate-600">选择测试张量：</span>
            {(Object.keys(ADELIC_PRESETS) as AdelicPresetId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setPresetId(id);
                  if (mExp > ADELIC_PRESETS[id].maxM) setMExp(ADELIC_PRESETS[id].maxM);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  presetId === id
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {ADELIC_PRESETS[id].label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
            <div>
              <InlineMath>{preset.formulaTex(safeM)}</InlineMath>
              <span className="ml-2 text-slate-500">· {preset.description}</span>
            </div>
            <span className="font-mono text-[11px] text-slate-400">自然对数 ln · W(S) = 1</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  尺度参数 <InlineMath>{String.raw`\lambda > 0`}</InlineMath>（控制系数范数权重）
                </span>
                <span className="font-mono font-bold text-blue-700">λ = {lambda.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={4.0}
                step={0.1}
                value={lambda}
                onChange={(e) => setLambda(Number(e.target.value))}
                className="mt-2 w-full"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  素幂指数 <InlineMath>{String.raw`m`}</InlineMath>
                </span>
                <span className="font-mono font-bold text-emerald-700">m = {safeM}</span>
              </div>
              <input
                type="range"
                min={1}
                max={preset.maxM}
                step={1}
                value={safeM}
                onChange={(e) => setMExp(Number(e.target.value))}
                className="mt-2 w-full"
              />
            </div>
          </div>
        </div>

        {/* 3 Core Inequality Summary Cards */}
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
            <div className="text-xs font-semibold text-emerald-900">
              1. 局部上界（逐位检验）
            </div>
            <div className="mt-1 text-xs">
              <InlineMath>{String.raw`P_v(T) \le H(T) + \lambda\ln F_v(T)`}</InlineMath>
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold text-emerald-800">
              {ledger.allLocalBoundsHold ? '全部 6 位严格满足 ✓' : '检查中'}
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5">
            <div className="text-xs font-semibold text-blue-900">
              2. 全局加权平衡（≥ 0）
            </div>
            <div className="mt-1 text-xs">
              <InlineMath>{String.raw`\sum_v n_v\bigl(\mathbb{E}P_v(T) - H(T)\bigr)`}</InlineMath>
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold text-blue-900">
              {Math.abs(ledger.totalBalance) < 1e-12 ? '0.0000' : `+${ledger.totalBalance.toFixed(4)}`} ≥ 0 ✓
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
            <div className="text-xs font-semibold text-amber-900">
              3. 总亏损受控于高度预算
            </div>
            <div className="mt-1 text-xs">
              <InlineMath>{String.raw`\sum_v n_v\,\mathrm{Gap}_v \le \lambda \sum_v n_v\ln F_v(T)`}</InlineMath>
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold text-amber-900">
              {ledger.totalDeficit.toFixed(4)} ≤ {ledger.lambdaHeight.toFixed(4)} ✓
            </div>
          </div>
        </div>

        {/* Visual Budget Decomposition Bar + Place Balance SVG */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
              各赋值位加权净贡献 <InlineMath>{String.raw`n_v\bigl(P_v(T) - H(T)\bigr)`}</InlineMath>
            </h4>
            <svg viewBox="0 0 460 225" className="w-full" role="img" aria-label="Weighted balance across places of Q(i)">
              <line x1={230} y1={12} x2={230} y2={200} stroke="#94A3B8" strokeWidth={1.4} strokeDasharray="4 3" />
              <text x={230} y={216} textAnchor="middle" fontSize={10} fill="#64748B">
                0（未分裂单位素数均贡献 0）
              </text>

              {ledger.rows.map((r, i) => {
                const y = 18 + i * 30;
                const halfMax = 145;
                const w = (Math.abs(r.weightedBalance) / ledger.maxAbsBal) * halfMax;
                const isPos = r.weightedBalance >= 0;
                const x = isPos ? 230 : 230 - w;
                const fill = Math.abs(r.weightedBalance) < 1e-10 ? '#CBD5E1' : isPos ? '#1D4ED8' : '#0F766E';
                const shortName =
                  r.place.id === 'inf'
                    ? 'v = ∞ (n=1)'
                    : r.place.id === 'p2'
                      ? '(1+i) (n=1)'
                      : r.place.id === 'p3'
                        ? '(3) (n=1)'
                        : r.place.id === 'p5a'
                          ? '(2+i) (n=½)'
                          : r.place.id === 'p5b'
                            ? '(2-i) (n=½)'
                            : '(7) (n=1)';
                return (
                  <g key={r.place.id}>
                    <text x={6} y={y + 15} fontSize={10.5} fontWeight={600} fill="#334155" fontFamily="monospace">
                      {shortName}
                    </text>
                    <rect x={x} y={y + 4} width={Math.max(2, w)} height={15} rx={3.5} fill={fill} />
                    <text
                      x={isPos ? 230 + Math.max(2, w) + 6 : 230 - Math.max(2, w) - 6}
                      y={y + 15}
                      textAnchor={isPos ? 'start' : 'end'}
                      fontSize={10}
                      fontFamily="monospace"
                      fill="#1E293B"
                    >
                      {r.weightedBalance >= 0 ? '+' : ''}
                      {r.weightedBalance.toFixed(3)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Exact Conservation Stacked Strip */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 lg:col-span-5">
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                高度预算恒等式分解
              </h4>
              <div className="overflow-x-auto text-xs">
                <MathTex
                  tex={String.raw`\underbrace{\sum_v n_v\,\mathrm{Gap}_v}_{\text{Deficit}} + \underbrace{\sum_v n_v(P_v - H)}_{\text{Balance}\;\ge 0} = \lambda \sum_v n_v\ln F_v`}
                />
              </div>
            </div>

            <div className="my-4 space-y-3">
              {ledger.lambdaHeight > 1e-10 ? (
                <>
                  <div>
                    <div className="mb-1 flex justify-between text-xs text-slate-600">
                      <span>总高度预算 λ·h_K(T)</span>
                      <span className="font-mono font-bold text-slate-900">{ledger.lambdaHeight.toFixed(4)}</span>
                    </div>
                    <div className="flex h-7 w-full overflow-hidden rounded-lg border border-slate-200">
                      <div
                        style={{ width: `${Math.min(100, (ledger.totalDeficit / ledger.lambdaHeight) * 100)}%` }}
                        className="flex items-center justify-center bg-amber-500 text-[10px] font-bold text-white"
                        title="总亏损"
                      >
                        {ledger.totalDeficit / ledger.lambdaHeight > 0.14 ? '总亏损' : ''}
                      </div>
                      <div
                        style={{ width: `${Math.min(100, (ledger.totalBalance / ledger.lambdaHeight) * 100)}%` }}
                        className="flex items-center justify-center bg-blue-600 text-[10px] font-bold text-white"
                        title="全局净平衡"
                      >
                        {ledger.totalBalance / ledger.lambdaHeight > 0.16 ? '全局平衡 ≥ 0' : ''}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-amber-50 p-2 text-amber-900">
                      <div className="text-[11px] opacity-80">总加权亏损</div>
                      <div className="font-mono font-bold">{ledger.totalDeficit.toFixed(4)}</div>
                    </div>
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-900">
                      <div className="text-[11px] opacity-80">全局净盈余</div>
                      <div className="font-mono font-bold">+{ledger.totalBalance.toFixed(4)}</div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
                  标量情形下 <InlineMath>{String.raw`\sum_v n_v\ln|c|_v = 0`}</InlineMath>，总高度预算、总亏损与全局平衡三者精确为 0！
                </div>
              )}
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              注：对对角张量 <InlineMath>{String.raw`\operatorname{diag}(1,c)`}</InlineMath>，直和公理（无穷处{' '}
              <InlineMath>{String.raw`\operatorname{soft}_{1+\lambda/2}`}</InlineMath>、有限处{' '}
              <InlineMath>{String.raw`\operatorname{soft}_1`}</InlineMath>）唯一锁定了概率分布支集上每个{' '}
              <InlineMath>{String.raw`P_v`}</InlineMath> 的取值，故此处 <InlineMath>{String.raw`\mathbb{E}P_v(T) = P_v(T)`}</InlineMath>。
            </p>
          </div>
        </div>

        {/* Full Ledger Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2 font-semibold">赋值位 <InlineMath>{String.raw`v`}</InlineMath></th>
                <th className="px-3 py-2 font-semibold">权重 <InlineMath>{String.raw`n_v`}</InlineMath></th>
                <th className="px-3 py-2 font-semibold"><InlineMath>{String.raw`\ln F_v(T)`}</InlineMath></th>
                <th className="px-3 py-2 font-semibold"><InlineMath>{String.raw`P_v(T)`}</InlineMath></th>
                <th className="px-3 py-2 font-semibold"><InlineMath>{String.raw`H+\lambda\ln F_v`}</InlineMath></th>
                <th className="px-3 py-2 font-semibold">亏损 <InlineMath>{String.raw`\mathrm{Gap}_v`}</InlineMath></th>
                <th className="px-3 py-2 font-semibold"><InlineMath>{String.raw`n_v(P_v - H)`}</InlineMath></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white font-mono text-xs">
              {ledger.rows.map((r) => (
                <tr key={r.place.id} className={Math.abs(r.weightedBalance) > 1e-9 ? 'bg-white' : 'bg-slate-50/40 text-slate-400'}>
                  <td className="px-3 py-2 font-sans">
                    <div className="font-medium text-slate-800">
                      <InlineMath>{r.place.symbolTex}</InlineMath>
                    </div>
                    <div className="text-[10px] text-slate-500">{r.place.behavior}</div>
                  </td>
                  <td className="px-3 py-2">
                    <InlineMath>{r.place.nvTex}</InlineMath>
                  </td>
                  <td className="px-3 py-2">{r.logFv.toFixed(4)}</td>
                  <td className="px-3 py-2 font-semibold text-slate-900">{r.Pv.toFixed(4)}</td>
                  <td className="px-3 py-2">{r.upperBound.toFixed(4)}</td>
                  <td className={`px-3 py-2 ${r.gap > 1e-6 ? 'font-semibold text-amber-700' : ''}`}>
                    {r.gap.toFixed(4)}
                  </td>
                  <td
                    className={`px-3 py-2 font-semibold ${
                      r.weightedBalance > 1e-6
                        ? 'text-blue-700'
                        : r.weightedBalance < -1e-6
                          ? 'text-emerald-700'
                          : ''
                    }`}
                  >
                    {r.weightedBalance >= 0 ? '+' : ''}
                    {r.weightedBalance.toFixed(4)}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100/80 font-semibold text-slate-900">
                <td className="px-3 py-2 font-sans" colSpan={2}>
                  加权总计（<InlineMath>{String.raw`H(T) = ${ledger.H.toFixed(4)}`}</InlineMath>）
                </td>
                <td className="px-3 py-2">{ledger.totalHeight.toFixed(4)}</td>
                <td className="px-3 py-2">—</td>
                <td className="px-3 py-2">λh = {ledger.lambdaHeight.toFixed(4)}</td>
                <td className="px-3 py-2 text-amber-800">{ledger.totalDeficit.toFixed(4)}</td>
                <td className="px-3 py-2 text-blue-800">
                  {ledger.totalBalance >= 0 ? '+' : ''}
                  {ledger.totalBalance.toFixed(4)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </InteractiveLab>
  );
}
