import { useMemo, useState } from 'react';
import { MathTex, InlineMath } from '../components/MathTex';
import { InteractiveLab } from '../components/PedagogyBlocks';

/* ============================================================================
 * Lab 1: TripodOmegaLab (id="lab-tripod-omega")
 * ============================================================================ */

function rectangularOmega(a: number, b: number, c: number) {
  const sorted = [Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)].sort((u, v) => v - u);
  const [x, y, z] = sorted;
  const flatBound = x + y;
  const excessNumer = Math.max(0, (x + y) * z - x * y);
  const penalty = z > 1e-9 && x > 1e-9 && y > 1e-9 ? (excessNumer * excessNumer) / (4 * x * y * z) : 0;
  const omega = flatBound + penalty;
  const schoolbook = a + b + c;
  const cyclicBound = Math.max(flatBound, 0.75 * (a + b + c));
  return {
    x,
    y,
    z,
    flatBound,
    excessNumer,
    penalty,
    omega,
    schoolbook,
    cyclicBound,
    inTripodRegime: excessNumer > 1e-9,
  };
}

interface RectPreset {
  key: string;
  label: string;
  a: number;
  b: number;
  c: number;
  desc: string;
}

const RECT_PRESETS: RectPreset[] = [
  { key: 'square', label: '方阵 (1, 1, 1)', a: 1.0, b: 1.0, c: 1.0, desc: 'ω = 9/4 = 2.2500（精准方阵指数）' },
  { key: 'dual', label: '对偶临界 (1, 1, 0.5)', a: 1.0, b: 1.0, c: 0.5, desc: 'α = 1/2 精确相变点，ω = 2.0000' },
  { key: 'flat', label: '扁平矩形 (1, 1, 0.25)', a: 1.0, b: 1.0, c: 0.25, desc: '平台区内：ω = 2.0000（匹配输入规模）' },
  { key: 'super', label: '超临界 (1, 1, 0.75)', a: 1.0, b: 1.0, c: 0.75, desc: 'ω = 25/12 ≈ 2.0833（进入三脚架区）' },
  { key: 'asym', label: '非对称 (1.5, 1.0, 0.8)', a: 1.5, b: 1.0, c: 0.8, desc: '1/x+1/y > 1/z，严格偏离扁平化下界 2.5' },
];

export function TripodOmegaLab() {
  const [a, setA] = useState<number>(1.0);
  const [b, setB] = useState<number>(1.0);
  const [c, setC] = useState<number>(1.0);
  const [activePreset, setActivePreset] = useState<string>('square');
  const [probeT, setProbeT] = useState<number>(0.5);

  const applyPreset = (p: RectPreset) => {
    setA(p.a);
    setB(p.b);
    setC(p.c);
    setActivePreset(p.key);
    if (Math.abs(p.a - 1) < 1e-6 && Math.abs(p.b - 1) < 1e-6) {
      setProbeT(p.c);
    }
  };

  const res = useMemo(() => rectangularOmega(a, b, c), [a, b, c]);
  const probeOmega = useMemo(() => rectangularOmega(1, 1, probeT), [probeT]);

  // Phase transition 1D plot: t in [0, 2], omega(1, 1, t) in [1.8, 3.3]
  const chartW = 540;
  const chartH = 225;
  const padL = 48;
  const padR = 24;
  const padT = 18;
  const padB = 34;

  const toChartX = (t: number) => padL + (t / 2.0) * (chartW - padL - padR);
  const toChartY = (val: number) => {
    const minY = 1.85;
    const maxY = 3.35;
    return chartH - padB - ((val - minY) / (maxY - minY)) * (chartH - padT - padB);
  };

  const curvePaths = useMemo(() => {
    const exactPts: string[] = [];
    const flatPts: string[] = [];
    const cyclicPts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * 2.0;
      const r = rectangularOmega(1, 1, Math.max(t, 1e-4));
      const x = toChartX(t);
      exactPts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${toChartY(r.omega).toFixed(1)}`);
      flatPts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${toChartY(r.flatBound).toFixed(1)}`);
      cyclicPts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${toChartY(r.cyclicBound).toFixed(1)}`);
    }
    return {
      exact: exactPts.join(' '),
      flat: flatPts.join(' '),
      cyclic: cyclicPts.join(' '),
    };
  }, []);

  return (
    <InteractiveLab
      id="lab-tripod-omega"
      title="交互实验 5.1：平坦三角形 vs 非欧 CAT(0) 三脚架与矩形矩阵乘法相变"
      subtitle="直视为何欧氏平坦几何停在 ω ≥ 2，而非欧三脚架精确锁定 ω = 9/4、α = 1/2 及完整矩形公式 ω(F; a, b, c)"
      tasks={[
        '对比上方左右两张几何图：左侧欧氏三角形的周长/共享率比值恒为 3/(3/2) = 2；右侧 CAT(0) 三脚架三端点两两间距为 2、共享率为 8/3，精确给出 6/(8/3) = 9/4。',
        '在矩形权重面板依次点击 5 组预设，验证判别条件 (x+y)z ≤ xy（等价于 1/z ≥ 1/x + 1/y）何时给出零惩罚平台。',
        '拖动下方一维相变滑块 t ∈ [0.05, 2.0]，观察 t ∈ [0, 1/2] 上的水平对偶平台 α = 1/2 与 t = 1/2 处光滑 C¹ 抬升。',
      ]}
    >
      {/* Part A: Side-by-side Flat Triangle vs CAT(0) Tripod SVG */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        {/* Left: Flat Euclidean Triangle */}
        <div className="rounded-xl border border-slate-200 bg-[#FAF8F4] p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-[#1D4ED8]">欧氏平坦三角形（Flat ℝ²）</span>
            <span className="shrink-0 whitespace-nowrap px-2 py-0.5 rounded bg-blue-100 text-[#1D4ED8] font-mono text-[11px] font-semibold">
              上限停在 ω ≥ 2
            </span>
          </div>
          <svg viewBox="0 0 320 218" className="w-full h-auto">
            <polygon
              points="160,24 50,174 270,174"
              fill="rgba(29, 78, 216, 0.08)"
              stroke="#1D4ED8"
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            {/* Edge length labels cleanly outside edges */}
            <text x={93} y={96} textAnchor="end" className="fill-[#1D4ED8] text-xs font-mono font-semibold">
              d = 1
            </text>
            <text x={227} y={96} textAnchor="start" className="fill-[#1D4ED8] text-xs font-mono font-semibold">
              d = 1
            </text>
            <text x={160} y={194} textAnchor="middle" className="fill-[#1D4ED8] text-xs font-mono font-semibold">
              d = 1
            </text>
            {/* Shared label interior text cleanly inside wide lower interior */}
            <text x={160} y={132} textAnchor="middle" className="fill-[#171C26] text-[10.5px] font-semibold">
              平均宽度 W(T) = P/2 = 3/2
            </text>
            <text x={160} y={150} textAnchor="middle" className="fill-slate-600 text-[10.5px] font-mono">
              P / D = 3 / (3/2) = 2.00
            </text>
            {/* Vertices */}
            {[
              { x: 160, y: 24, lbl: 'C (k,i)' },
              { x: 50, y: 174, lbl: 'A (i,j)' },
              { x: 270, y: 174, lbl: 'B (j,k)' },
            ].map((v) => (
              <g key={v.lbl}>
                <circle cx={v.x} cy={v.y} r={6.5} fill="#1D4ED8" stroke="#FFFFFF" strokeWidth={2} />
                <text
                  x={v.x}
                  y={v.y < 100 ? v.y - 10 : v.y + 18}
                  textAnchor="middle"
                  className="fill-[#171C26] text-[11px] font-semibold"
                >
                  {v.lbl}
                </text>
              </g>
            ))}
          </svg>
          <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
            由第 4 章半周长律，任意欧氏平坦上三点共享标签率恒为{' '}
            <InlineMath>{String.raw`D = P/2`}</InlineMath>，故下界{' '}
            <InlineMath>{String.raw`\omega \ge P/D = 2`}</InlineMath> 永远无法突破平凡输出规模界。
          </p>
        </div>

        {/* Right: Non-Euclidean CAT(0) Tripod */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-[#0F766E]">非欧 CAT(0) 单位三脚架（Tripod）</span>
            <span className="shrink-0 whitespace-nowrap px-2 py-0.5 rounded bg-emerald-100 text-[#0F766E] font-mono text-[11px] font-semibold">
              精确锁定 ω = 9/4
            </span>
          </div>
          <svg viewBox="0 0 320 218" className="w-full h-auto">
            {/* Dashed geodesic pairwise distances (through O) */}
            <path
              d="M 64,162 Q 160,122 256,162"
              fill="none"
              stroke="#94A3B8"
              strokeWidth={1.3}
              strokeDasharray="4 3"
            />
            <path
              d="M 160,24 Q 132,110 64,162"
              fill="none"
              stroke="#94A3B8"
              strokeWidth={1.3}
              strokeDasharray="4 3"
            />
            <path
              d="M 160,24 Q 188,110 256,162"
              fill="none"
              stroke="#94A3B8"
              strokeWidth={1.3}
              strokeDasharray="4 3"
            />
            {/* Three unit arms from center O=(160,114) */}
            <line x1={160} y1={114} x2={160} y2={24} stroke="#0F766E" strokeWidth={3.2} strokeLinecap="round" />
            <line x1={160} y1={114} x2={64} y2={162} stroke="#0F766E" strokeWidth={3.2} strokeLinecap="round" />
            <line x1={160} y1={114} x2={256} y2={162} stroke="#0F766E" strokeWidth={3.2} strokeLinecap="round" />
            {/* Arm length labels */}
            <text x={169} y={72} className="fill-[#0F766E] text-[11px] font-mono font-bold">
              1
            </text>
            <text x={106} y={132} className="fill-[#0F766E] text-[11px] font-mono font-bold">
              1
            </text>
            <text x={206} y={132} className="fill-[#0F766E] text-[11px] font-mono font-bold">
              1
            </text>
            {/* Geodesic distance callouts */}
            <text x={68} y={92} className="fill-slate-600 text-[10px] font-mono">
              d(A,C)=2
            </text>
            <text x={202} y={92} className="fill-slate-600 text-[10px] font-mono">
              d(B,C)=2
            </text>
            <text x={160} y={208} textAnchor="middle" className="fill-[#0F766E] text-[10.5px] font-mono font-semibold">
              P = 2+2+2 = 6 · D = 8/3 ⇒ 6 / (8/3) = 9/4
            </text>
            {/* Hub O */}
            <circle cx={160} cy={114} r={6} fill="#B45309" stroke="#FFFFFF" strokeWidth={2} />
            <text x={173} y={111} className="fill-[#B45309] text-[11px] font-bold">
              O
            </text>
            {/* Three tips */}
            {[
              { x: 160, y: 24, lbl: 'C (端)' },
              { x: 64, y: 162, lbl: 'A (端)' },
              { x: 256, y: 162, lbl: 'B (端)' },
            ].map((v) => (
              <g key={v.lbl}>
                <circle cx={v.x} cy={v.y} r={6.5} fill="#0F766E" stroke="#FFFFFF" strokeWidth={2} />
                <text
                  x={v.x}
                  y={v.y < 100 ? v.y - 10 : v.y + 18}
                  textAnchor="middle"
                  className="fill-[#171C26] text-[11px] font-semibold"
                >
                  {v.lbl}
                </text>
              </g>
            ))}
          </svg>
          <p className="text-[11px] text-slate-700 leading-relaxed mt-1">
            三条单位臂的测地距离满足 <InlineMath>{String.raw`d(A,B)=d(B,C)=d(C,A)=2`}</InlineMath>（周长{' '}
            <InlineMath>{String.raw`P=6`}</InlineMath>），而三端点非欧共享标签率低至{' '}
            <InlineMath>{String.raw`D=8/3 < 3`}</InlineMath>，从而给出精确比值{' '}
            <InlineMath>{String.raw`9/4`}</InlineMath>！
          </p>
        </div>
      </div>

      {/* Part B: Interactive Rectangular Matrix Multiplication Formula */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-sm font-bold text-[#171C26]">
            矩形矩阵乘法精确指数计算器 <InlineMath>{String.raw`\omega(F;\, a, b, c)`}</InlineMath>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RECT_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => applyPreset(p)}
                className={`px-2 py-1 rounded text-xs font-medium border transition-colors ${
                  activePreset === p.key
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-[#FAF8F4] text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Sliders */}
          <div className="lg:col-span-5 space-y-2.5 bg-[#FAF8F4] p-3.5 rounded-lg border border-slate-200/80">
            {[
              { name: 'a', val: a, setter: setA, role: '左矩阵行数指数 (Nᵃ × Nᵇ)' },
              { name: 'b', val: b, setter: setB, role: '内维指数 (公共收缩维)' },
              { name: 'c', val: c, setter: setC, role: '右矩阵列数指数 (Nᵇ × Nᶜ)' },
            ].map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-medium text-[#171C26]">
                    权重 <span className="font-mono font-bold text-[#1D4ED8]">{item.name}</span>{' '}
                    <span className="text-slate-500">· {item.role}</span>
                  </span>
                  <span className="font-mono font-bold text-[#171C26]">{item.val.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={2.0}
                  step={0.05}
                  value={item.val}
                  onChange={(e) => {
                    item.setter(Number(e.target.value));
                    setActivePreset('custom');
                  }}
                  className="w-full accent-[#1D4ED8]"
                  aria-label={`权重 ${item.name}`}
                />
              </div>
            ))}
          </div>

          {/* Exact Evaluation Panel */}
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-600">
                降序重排：
                <InlineMath>
                  {String.raw`x = ${res.x.toFixed(2)} \ge y = ${res.y.toFixed(2)} \ge z = ${res.z.toFixed(2)}`}
                </InlineMath>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  res.inTripodRegime
                    ? 'bg-emerald-100 text-[#0F766E]'
                    : 'bg-blue-100 text-[#1D4ED8]'
                }`}
              >
                {res.inTripodRegime
                  ? '三脚架超额区：(x+y)z > xy'
                  : '扁平化平台区：(x+y)z ≤ xy（惩罚项 = 0）'}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-[#FAF8F4] border border-slate-200 overflow-x-auto">
              <MathTex
                tex={String.raw`\omega(F;\,${a.toFixed(2)},${b.toFixed(2)},${c.toFixed(2)}) \;=\; ${res.flatBound.toFixed(2)} + \frac{[\max(0,\, ${((res.x + res.y) * res.z - res.x * res.y).toFixed(3)})]^2}{4\cdot ${res.x.toFixed(2)}\cdot ${res.y.toFixed(2)}\cdot ${res.z.toFixed(2)}} \;=\; ${res.omega.toFixed(4)}`}
                display
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">最大矩阵输入/输出界</div>
                <div className="font-mono font-bold text-slate-800 text-sm">
                  x + y = {res.flatBound.toFixed(4)}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
                <div className="text-[11px] text-[#0F766E]">精确指数 ω(F;a,b,c)</div>
                <div className="font-mono font-bold text-[#0F766E] text-sm">
                  {res.omega.toFixed(4)}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">朴素定义算法 a+b+c</div>
                <div className="font-mono font-bold text-slate-600 text-sm">
                  {res.schoolbook.toFixed(4)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part C: Interactive 1D Phase Transition Curve t -> omega(1, 1, t) */}
      <div className="rounded-xl border border-slate-200 bg-[#FAF8F4] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="text-xs font-bold text-[#171C26]">
            一维相变曲线：<InlineMath>{String.raw`t \longmapsto \omega(F;\, 1, 1, t)`}</InlineMath>（高亮对偶指数平台{' '}
            <InlineMath>{String.raw`\alpha = 1/2`}</InlineMath>）
          </div>
          <div className="text-xs font-mono text-[#0F766E] font-semibold">
            t = {probeT.toFixed(2)} ⇒ ω(1,1,t) = {probeOmega.omega.toFixed(4)}
          </div>
        </div>

        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto">
          {/* Shaded dual exponent plateau [0, 0.5] */}
          <rect
            x={toChartX(0)}
            y={padT}
            width={toChartX(0.5) - toChartX(0)}
            height={chartH - padT - padB}
            fill="rgba(29, 78, 216, 0.08)"
          />
          <text
            x={(toChartX(0) + toChartX(0.5)) / 2}
            y={padT + 14}
            textAnchor="middle"
            className="fill-[#1D4ED8] text-[10px] font-semibold"
          >
            对偶平台 α = 1/2
          </text>
          <text
            x={(toChartX(0) + toChartX(0.5)) / 2}
            y={padT + 26}
            textAnchor="middle"
            className="fill-[#1D4ED8] text-[10px] font-mono"
          >
            ω(1,1,t) ≡ 2
          </text>

          {/* Horizontal grid lines */}
          {[2.0, 2.25, 2.5, 2.75, 3.0, 3.25].map((yVal) => {
            const py = toChartY(yVal);
            return (
              <g key={`yg-${yVal}`}>
                <line
                  x1={padL}
                  y1={py}
                  x2={chartW - padR}
                  y2={py}
                  stroke={Math.abs(yVal - 2.25) < 1e-4 ? '#94A3B8' : '#E2E8F0'}
                  strokeDasharray={Math.abs(yVal - 2.25) < 1e-4 ? '3 3' : undefined}
                  strokeWidth={0.9}
                />
                <text x={padL - 7} y={py + 3} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                  {yVal.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines */}
          {[0, 0.5, 1.0, 1.5, 2.0].map((tVal) => {
            const px = toChartX(tVal);
            return (
              <g key={`xg-${tVal}`}>
                <line
                  x1={px}
                  y1={padT}
                  x2={px}
                  y2={chartH - padB}
                  stroke={Math.abs(tVal - 0.5) < 1e-4 || Math.abs(tVal - 1.0) < 1e-4 ? '#CBD5E1' : '#E2E8F0'}
                  strokeWidth={1}
                />
                <text
                  x={px}
                  y={chartH - padB + 15}
                  textAnchor="middle"
                  className="fill-slate-600 text-[10px] font-mono"
                >
                  t={tVal}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={padL} y1={chartH - padB} x2={chartW - padR} y2={chartH - padB} stroke="#64748B" strokeWidth={1.2} />
          <line x1={padL} y1={padT} x2={padL} y2={chartH - padB} stroke="#64748B" strokeWidth={1.2} />

          {/* Trivial flattening bound max(2, 1+t) */}
          <path d={curvePaths.flat} fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="5 4" />
          {/* Cyclic square bound max(2, 1+t, 3(2+t)/4) */}
          <path d={curvePaths.cyclic} fill="none" stroke="#B45309" strokeWidth={1.4} strokeDasharray="2 3" />
          {/* Exact omega(1, 1, t) curve */}
          <path d={curvePaths.exact} fill="none" stroke="#0F766E" strokeWidth={2.8} />

          {/* Key landmark points: (0.5, 2) and (1, 2.25) */}
          <circle cx={toChartX(0.5)} cy={toChartY(2.0)} r={4.5} fill="#1D4ED8" stroke="#FFFFFF" strokeWidth={1.5} />
          <circle cx={toChartX(1.0)} cy={toChartY(2.25)} r={4.5} fill="#B91C1C" stroke="#FFFFFF" strokeWidth={1.5} />
          <text x={toChartX(1.0) + 8} y={toChartY(2.25) + 4} className="fill-[#B91C1C] text-[10px] font-mono font-bold">
            (1, 9/4)
          </text>

          {/* Interactive probe marker */}
          <line
            x1={toChartX(probeT)}
            y1={toChartY(probeOmega.omega)}
            x2={toChartX(probeT)}
            y2={chartH - padB}
            stroke="#0F766E"
            strokeWidth={1.1}
            strokeDasharray="3 2"
          />
          <circle
            cx={toChartX(probeT)}
            cy={toChartY(probeOmega.omega)}
            r={6}
            fill="#0F766E"
            stroke="#FFFFFF"
            strokeWidth={2}
          />
        </svg>

        <div className="flex flex-wrap items-center gap-3 mt-2">
          <span className="text-xs text-slate-600 font-medium">沿相变曲线扫描 t：</span>
          <input
            type="range"
            min={0.05}
            max={2.0}
            step={0.05}
            value={probeT}
            onChange={(e) => setProbeT(Number(e.target.value))}
            className="flex-1 min-w-[160px] accent-[#0F766E]"
            aria-label="扫描矩形内维指数 t"
          />
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-600">
            <span>
              <span className="inline-block w-3 h-0.5 bg-[#0F766E] mr-1 align-middle" />
              精确 ω(1,1,t)
            </span>
            <span>
              <span className="inline-block w-3 h-0.5 border-t-2 border-dotted border-[#B45309] mr-1 align-middle" />
              循环推论 3(2+t)/4
            </span>
            <span>
              <span className="inline-block w-3 h-0.5 border-t-2 border-dashed border-slate-400 mr-1 align-middle" />
              平凡扁平化界 max(2, 1+t)
            </span>
          </div>
        </div>
      </div>
    </InteractiveLab>
  );
}

/* ============================================================================
 * Lab 2: ValiantSunflowerLab (id="lab-valiant-sunflower")
 * ============================================================================ */

type WitnessGraphKind = 'path' | 'tree' | 'grid';

interface GraphNode {
  id: number;
  x: number;
  y: number;
  orderIdx: number; // linear ordering index for prefix cut
}

interface GraphEdge {
  u: number;
  v: number;
}

function buildWitnessGraph(kind: WitnessGraphKind): {
  nodes: GraphNode[];
  edges: GraphEdge[];
  title: string;
  upperClass: string;
  lowerClass: string;
  preprintBound: string;
  paramSummary: string;
  explanation: string;
} {
  if (kind === 'path') {
    const n = 10;
    const nodes: GraphNode[] = Array.from({ length: n }, (_, i) => ({
      id: i,
      x: 42 + i * 48,
      y: 115,
      orderIdx: i,
    }));
    const edges: GraphEdge[] = Array.from({ length: n - 1 }, (_, i) => ({ u: i, v: i + 1 }));
    return {
      nodes,
      edges,
      title: '路径图 Pₙ（n = 10 顶点）',
      upperClass: 'VBP（代数分支程序）',
      lowerClass: '分离 VF ⊊ VBP（公式下界）',
      preprintBound: String.raw`\mathrm{VF\ 边界公式规模} \ge n^{\Omega(\log\log n)}`,
      paramSummary: '切宽 = 1 · 树宽 = 1 · 递归二分需同时跨越 O(log n) 嵌套尺度',
      explanation:
        '任意前缀割只切开 1 条边，故代数分支程序（ABP）只需记住当前边状态即可多项式规模求值；但算术公式没有复用能力，必须递归二分整条路径，欧氏平均宽度对所有嵌套尺度同时计费，导出超多项式公式下界。',
    };
  }

  if (kind === 'tree') {
    // Complete binary tree of 15 vertices (4 levels: 1 + 2 + 4 + 8)
    // Use in-order traversal for linear ordering so prefix cuts expose O(log n) cutwidth!
    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];
    const xsByLevel: Record<number, number[]> = {
      0: [260],
      1: [148, 372],
      2: [92, 204, 316, 428],
      3: [64, 120, 176, 232, 288, 344, 400, 456],
    };
    const ysByLevel = [32, 86, 144, 202];

    // Assign in-order index for each heap index 0..14
    const inOrder: number[] = [];
    const traverse = (idx: number) => {
      if (idx >= 15) return;
      traverse(2 * idx + 1);
      inOrder.push(idx);
      traverse(2 * idx + 2);
    };
    traverse(0);
    const orderRank = new Map<number, number>();
    inOrder.forEach((nodeId, rank) => orderRank.set(nodeId, rank));

    for (let idx = 0; idx < 15; idx++) {
      const level = Math.floor(Math.log2(idx + 1));
      const posInLevel = idx - ((1 << level) - 1);
      nodes.push({
        id: idx,
        x: xsByLevel[level][posInLevel],
        y: ysByLevel[level],
        orderIdx: orderRank.get(idx) ?? idx,
      });
      if (idx > 0) {
        edges.push({ u: Math.floor((idx - 1) / 2), v: idx });
      }
    }
    return {
      nodes,
      edges,
      title: '完全二叉树 Tₕ（15 顶点，4 层）',
      upperClass: 'VP（算术电路）',
      lowerClass: '分离 VBP ⊊ VP（分支程序下界）',
      preprintBound: String.raw`\mathrm{VBP\ 边界程序规模} \ge n^{\Omega(\sqrt{\log\log n})}`,
      paramSummary: '树宽 = 1（单边平衡割） · 切宽 = Ω(h) = Ω(log n)',
      explanation:
        '算术电路可自底向上计算并复用两棵子树的值（只需切 1 条平衡边）；但在 ABP 的线性路径展开中变量按某种次序到达，对临界前缀规模 k，完全二叉树的任意 k-顶点子集都必然切穿 Ω(log k) 条边（切宽无界）！',
    };
  }

  // 5x5 Square Grid (25 vertices)
  const side = 5;
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  for (let r = 0; r < side; r++) {
    for (let c = 0; c < side; c++) {
      const id = r * side + c;
      // Order by column-major so vertical prefix cut crosses >= 5 edges cleanly
      const orderIdx = c * side + r;
      nodes.push({
        id,
        x: 112 + c * 74,
        y: 28 + r * 44,
        orderIdx,
      });
      if (c + 1 < side) edges.push({ u: id, v: id + 1 });
      if (r + 1 < side) edges.push({ u: id, v: id + side });
    }
  }
  return {
    nodes,
    edges,
    title: 'n × n 方形网格 Gₙ（5 × 5 示例）',
    upperClass: 'VNP（图状态和）',
    lowerClass: '分离 VP ⊊ VNP（电路边界下界）',
    preprintBound: String.raw`\mathrm{VP\ 次数分量边界规模} \ge n^{\Omega((\log n)^{1/12})}`,
    paramSummary: '树宽 = n · 任意 1/3–2/3 平衡割至少跨越 Ω(n) 条边',
    explanation:
      '小算术电路可在中间次数门处拆解为各项分别拥有低秩平衡割的和式；然而对 n×n 方形网格，无论如何挑选两边均含 ≥ n²/3 顶点的割，割边数必为 Ω(n)。在欧氏高维正交摆放中移动辅助供点即可按割边数线性省价，叠加普通和次可加性导得超多项式下界！',
  };
}

// Sunflower k=3 family on universe {1..9}
interface ThreeSetItem {
  id: string;
  label: string;
  elements: [number, number, number];
}

const SUNFLOWER_FAMILY: ThreeSetItem[] = [
  { id: 'S1', label: 'S₁', elements: [1, 2, 3] },
  { id: 'S2', label: 'S₂', elements: [1, 4, 5] },
  { id: 'S3', label: 'S₃', elements: [1, 6, 7] },
  { id: 'S4', label: 'S₄', elements: [2, 4, 6] },
  { id: 'S5', label: 'S₅', elements: [3, 5, 8] },
  { id: 'S6', label: 'S₆', elements: [1, 2, 8] },
  { id: 'S7', label: 'S₇', elements: [1, 2, 9] },
  { id: 'S8', label: 'S₈', elements: [4, 7, 9] },
  { id: 'S9', label: 'S₉', elements: [5, 8, 9] },
];

function log10Factorial(k: number): number {
  let s = 0;
  for (let i = 2; i <= k; i++) s += Math.log10(i);
  return s;
}

export function ValiantSunflowerLab() {
  const [activeTab, setActiveTab] = useState<'valiant' | 'sunflower'>('valiant');

  // Tab 1: Valiant hierarchy cut visualizer
  const [graphKind, setGraphKind] = useState<WitnessGraphKind>('grid');
  const [cutK, setCutK] = useState<number>(12);
  const [treeMode, setTreeMode] = useState<'abp-prefix' | 'circuit-single'>('abp-prefix');

  const graph = useMemo(() => buildWitnessGraph(graphKind), [graphKind]);

  const handleGraphChange = (next: WitnessGraphKind) => {
    setGraphKind(next);
    if (next === 'path') setCutK(5);
    else if (next === 'tree') setCutK(7);
    else setCutK(12);
  };

  const cutAnalysis = useMemo(() => {
    const leftSet = new Set<number>();
    if (graphKind === 'tree' && treeMode === 'circuit-single') {
      // Single balanced subtree rooted at left child (id=1): {1, 3, 4, 7, 8, 9, 10}
      [1, 3, 4, 7, 8, 9, 10].forEach((id) => leftSet.add(id));
    } else {
      for (const nd of graph.nodes) {
        if (nd.orderIdx < cutK) leftSet.add(nd.id);
      }
    }

    const cutEdges = graph.edges.filter((e) => leftSet.has(e.u) !== leftSet.has(e.v));
    const leftSize = leftSet.size;
    const rightSize = graph.nodes.length - leftSize;
    const isBalanced =
      leftSize >= Math.floor(graph.nodes.length / 3) && rightSize >= Math.floor(graph.nodes.length / 3);

    return { leftSet, cutEdges, leftSize, rightSize, isBalanced };
  }, [graph, graphKind, cutK, treeMode]);

  // Tab 2: Sunflower verifier & asymptotic curves
  const [selectedIds, setSelectedIds] = useState<string[]>(['S1', 'S2', 'S3']);
  const [petalR, setPetalR] = useState<number>(3);

  const toggleSet = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const sunflowerCheck = useMemo(() => {
    const chosen = SUNFLOWER_FAMILY.filter((s) => selectedIds.includes(s.id));
    const r = chosen.length;
    if (r < 2) {
      return {
        chosen,
        valid: false,
        needMore: true,
        core: [] as number[],
        partialRepeats: [] as number[],
        pairIntersections: [] as { a: string; b: string; inter: number[] }[],
      };
    }

    const freq = new Map<number, number>();
    for (const s of chosen) {
      for (const el of s.elements) {
        freq.set(el, (freq.get(el) ?? 0) + 1);
      }
    }
    const core = Array.from(freq.entries())
      .filter(([, count]) => count === r)
      .map(([el]) => el)
      .sort((a, b) => a - b);
    const partialRepeats = Array.from(freq.entries())
      .filter(([, count]) => count >= 2 && count < r)
      .map(([el]) => el)
      .sort((a, b) => a - b);

    const pairIntersections: { a: string; b: string; inter: number[] }[] = [];
    for (let i = 0; i < chosen.length; i++) {
      for (let j = i + 1; j < chosen.length; j++) {
        const setB = new Set(chosen[j].elements);
        const inter = chosen[i].elements.filter((x) => setB.has(x));
        pairIntersections.push({ a: chosen[i].label, b: chosen[j].label, inter });
      }
    }

    return {
      chosen,
      valid: r >= 3 && partialRepeats.length === 0,
      needMore: r < 3,
      core,
      partialRepeats,
      pairIntersections,
    };
  }, [selectedIds]);

  // Log10 plot for sunflower bounds k = 1..18
  const sfChart = useMemo(() => {
    const w = 520;
    const h = 215;
    const pL = 50;
    const pR = 20;
    const pT = 16;
    const pB = 34;
    const kMax = 18;
    const yMax = 26; // log10 scale

    const sx = (k: number) => pL + ((k - 1) / (kMax - 1)) * (w - pL - pR);
    const sy = (lg: number) => h - pB - (Math.min(lg, yMax) / yMax) * (h - pT - pB);

    const erPts: string[] = [];
    const alwzPts: string[] = [];
    const expPts: string[] = [];
    const lbPts: string[] = [];

    // Illustrative fixed-base C_r (slope linear in k) vs ALWZ (k * log10(4 r log2(rk))) vs k! (r-1)^k
    // Note: labeled clearly as qualitative asymptotic regime comparison on log10 scale
    const fixedLogBase = Math.log10(4 * petalR);

    for (let k = 1; k <= kMax; k++) {
      const lgER = log10Factorial(k) + k * Math.log10(petalR - 1);
      const lgALWZ = k * Math.log10(2.2 * petalR * Math.log2(Math.max(2, petalR * k)));
      const lgExp = k * fixedLogBase;
      const lgLB = k * Math.log10(petalR - 1);

      erPts.push(`${k === 1 ? 'M' : 'L'}${sx(k).toFixed(1)},${sy(lgER).toFixed(1)}`);
      alwzPts.push(`${k === 1 ? 'M' : 'L'}${sx(k).toFixed(1)},${sy(lgALWZ).toFixed(1)}`);
      expPts.push(`${k === 1 ? 'M' : 'L'}${sx(k).toFixed(1)},${sy(lgExp).toFixed(1)}`);
      lbPts.push(`${k === 1 ? 'M' : 'L'}${sx(k).toFixed(1)},${sy(lgLB).toFixed(1)}`);
    }

    return {
      w,
      h,
      pL,
      pR,
      pT,
      pB,
      kMax,
      yMax,
      sx,
      sy,
      erPath: erPts.join(' '),
      alwzPath: alwzPts.join(' '),
      expPath: expPts.join(' '),
      lbPath: lbPts.join(' '),
    };
  }, [petalR]);

  return (
    <InteractiveLab
      id="lab-valiant-sunflower"
      title="交互实验 5.2：Valiant 层次图切宽障碍与 Erdős–Rado 向日葵验证器"
      subtitle="交互检验路径/二叉树/方形网格的割边障碍如何分离 VF ⊊ VBP ⊊ VP ⊊ VNP，并动手验证向日葵「无部分重复」条件与指数增长率"
      tasks={[
        '在 Tab 1 依次切换「路径 Pₙ」「完全二叉树 Tₕ」「5×5 方形网格 Gₙ」并拖动切分滑块，对比 1 条割边（路径/树单边割）与网格平衡割 Ω(n) 条割边的本质差异。',
        '在 Tab 2 点击集合卡片挑选 3 个或 4 个集合，检验核 K 与两两不交花瓣 Sᵢ\\K，并观察引入哪怕一个「部分重复」元素如何破坏向日葵结构。',
      ]}
    >
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('valiant')}
          className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'valiant'
              ? 'bg-[#1D4ED8] text-white'
              : 'bg-[#FAF8F4] text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Tab 1 · Valiant 层次与图状态和切宽对比
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sunflower')}
          className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'sunflower'
              ? 'bg-[#0F766E] text-white'
              : 'bg-[#FAF8F4] text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Tab 2 · Erdős–Rado 向日葵验证器与增长率对比
        </button>
      </div>

      {activeTab === 'valiant' ? (
        <div className="space-y-4">
          {/* Graph Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F4] p-3 rounded-lg border border-slate-200">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'path', label: '路径 Pₙ (VF ⊊ VBP)' },
                  { id: 'tree', label: '完全二叉树 Tₕ (VBP ⊊ VP)' },
                  { id: 'grid', label: '5×5 方形网格 Gₙ (VP ⊊ VNP)' },
                ] as { id: WitnessGraphKind; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGraphChange(item.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    graphKind === item.id
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {graphKind === 'tree' && (
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setTreeMode('abp-prefix')}
                  className={`px-2.5 py-1 text-xs rounded border ${
                    treeMode === 'abp-prefix'
                      ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  ABP 线性前缀割（多割边）
                </button>
                <button
                  type="button"
                  onClick={() => setTreeMode('circuit-single')}
                  className={`px-2.5 py-1 text-xs rounded border ${
                    treeMode === 'circuit-single'
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  VP 电路平衡单边割（仅 1 边）
                </button>
              </div>
            )}
          </div>

          {/* Cut Slider */}
          {!(graphKind === 'tree' && treeMode === 'circuit-single') && (
            <div className="flex flex-wrap items-center gap-4 px-3.5 py-2.5 rounded-lg bg-[#FAF8F4] border border-slate-200">
              <div className="text-xs font-medium text-[#171C26]">
                切分左侧顶点数 <span className="font-mono font-bold text-[#1D4ED8]">k = {cutK}</span> /{' '}
                {graph.nodes.length}
              </div>
              <input
                type="range"
                min={1}
                max={graph.nodes.length - 1}
                step={1}
                value={cutK}
                onChange={(e) => setCutK(Number(e.target.value))}
                className="flex-1 min-w-[160px] accent-[#1D4ED8]"
                aria-label="切分顶点数 k"
              />
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  cutAnalysis.isBalanced
                    ? 'bg-amber-100 text-[#B45309]'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {cutAnalysis.isBalanced ? '1/3–2/3 平衡切分区间' : '非平衡边际切分'}
              </span>
            </div>
          )}

          {/* Graph SVG + Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 bg-[#FAF8F4] rounded-xl border border-slate-200 p-3">
              <svg viewBox="0 0 520 230" className="w-full h-auto">
                {/* Edges */}
                {graph.edges.map((e, idx) => {
                  const u = graph.nodes[e.u];
                  const v = graph.nodes[e.v];
                  const isCut = cutAnalysis.leftSet.has(e.u) !== cutAnalysis.leftSet.has(e.v);
                  return (
                    <line
                      key={`e-${idx}`}
                      x1={u.x}
                      y1={u.y}
                      x2={v.x}
                      y2={v.y}
                      stroke={isCut ? '#B91C1C' : '#94A3B8'}
                      strokeWidth={isCut ? 3.4 : 1.7}
                      strokeDasharray={isCut ? '6 3' : undefined}
                    />
                  );
                })}
                {/* Nodes */}
                {graph.nodes.map((nd) => {
                  const inLeft = cutAnalysis.leftSet.has(nd.id);
                  return (
                    <g key={`n-${nd.id}`}>
                      <circle
                        cx={nd.x}
                        cy={nd.y}
                        r={graphKind === 'grid' ? 10 : 11}
                        fill={inLeft ? '#1D4ED8' : '#FFFFFF'}
                        stroke={inLeft ? '#1D4ED8' : '#475569'}
                        strokeWidth={2}
                      />
                      <text
                        x={nd.x}
                        y={nd.y + 3.5}
                        textAnchor="middle"
                        className={`text-[9px] font-mono font-bold ${
                          inLeft ? 'fill-white' : 'fill-slate-700'
                        }`}
                      >
                        {nd.orderIdx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-600 px-1 mt-1">
                <span>
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#1D4ED8] mr-1 align-middle" />
                  左侧子集 A ({cutAnalysis.leftSize} 顶点)
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-white border border-slate-500 ml-3 mr-1 align-middle" />
                  右侧子集 B ({cutAnalysis.rightSize} 顶点)
                </span>
                <span className="font-semibold text-[#B91C1C]">
                  虚线红边 = 跨割边数：{cutAnalysis.cutEdges.length} 条
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-xs font-bold text-[#B91C1C]">当前跨割边数（欧氏省价驱动源）</span>
                  <span className="font-mono text-2xl font-extrabold text-[#B91C1C]">
                    {cutAnalysis.cutEdges.length}
                  </span>
                </div>
                <div className="text-xs text-slate-700">{graph.paramSummary}</div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-2">
                <div className="font-bold text-[#171C26]">{graph.title}</div>
                <div className="flex justify-between">
                  <span className="text-slate-500">所属上界类</span>
                  <span className="font-semibold text-[#0F766E]">{graph.upperClass}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">分离目标</span>
                  <span className="font-semibold text-[#1D4ED8]">{graph.lowerClass}</span>
                </div>
                <div className="p-2 rounded bg-[#FAF8F4] border border-slate-200/80 text-center">
                  <InlineMath>{graph.preprintBound}</InlineMath>
                </div>
                <p className="text-slate-600 leading-relaxed">{graph.explanation}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Tab 2: Erdős-Rado Sunflower Verifier + Log-Scale Plot */
        <div className="space-y-5">
          {/* Interactive k=3 Set Family */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="text-xs font-bold text-[#171C26]">
                互动 <InlineMath>{String.raw`k=3`}</InlineMath> 集合族验证器（点击选择 3 或 4 个集合检验是否为向日葵）
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedIds(['S1', 'S2', 'S3'])}
                  className="px-2 py-1 text-[11px] font-medium rounded border border-emerald-300 bg-emerald-50 text-[#0F766E] hover:bg-emerald-100"
                >
                  有效 3-向日葵（核 &#123;1&#125;）
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds(['S1', 'S8', 'S9'])}
                  className="px-2 py-1 text-[11px] font-medium rounded border border-rose-300 bg-rose-50 text-[#B91C1C] hover:bg-rose-100"
                >
                  部分重复反例（非向日葵）
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds(['S1', 'S6', 'S7'])}
                  className="px-2 py-1 text-[11px] font-medium rounded border border-blue-300 bg-blue-50 text-[#1D4ED8] hover:bg-blue-100"
                >
                  有效 3-向日葵（核 &#123;1,2&#125;）
                </button>
              </div>
            </div>

            {/* Selectable 3-sets */}
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 mb-4">
              {SUNFLOWER_FAMILY.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSet(item.id)}
                    className={`p-2 rounded-lg border text-center transition-all ${
                      isSelected
                        ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-xs'
                        : 'bg-[#FAF8F4] text-[#171C26] border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="text-[11px] font-bold">{item.label}</div>
                    <div className="font-mono text-xs mt-0.5">&#123;{item.elements.join(',')}&#125;</div>
                  </button>
                );
              })}
            </div>

            {/* Verification Verdict + Visual Core & Petals */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-6 space-y-2">
                <div
                  className={`p-3 rounded-lg border text-xs ${
                    sunflowerCheck.needMore
                      ? 'bg-slate-50 border-slate-200 text-slate-600'
                      : sunflowerCheck.valid
                      ? 'bg-emerald-50/70 border-emerald-200 text-[#0F766E]'
                      : 'bg-rose-50/70 border-rose-200 text-[#B91C1C]'
                  }`}
                >
                  {sunflowerCheck.needMore ? (
                    <div className="font-semibold">请至少选择 3 个集合以检验 r-向日葵（r ≥ 3）。</div>
                  ) : sunflowerCheck.valid ? (
                    <div>
                      <div className="font-bold mb-1">
                        ✓ 合法 {sunflowerCheck.chosen.length}-向日葵！所有两两交集完全重合！
                      </div>
                      <div className="text-slate-700">
                        公共核{' '}
                        <span className="font-mono font-bold text-[#1D4ED8]">
                          K = {sunflowerCheck.core.length > 0 ? `{${sunflowerCheck.core.join(', ')}}` : '∅'}
                        </span>
                        ；各花瓣 <InlineMath>{String.raw`S_i \setminus K`}</InlineMath> 两两严格不交。
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="font-bold mb-1">✗ 非向日葵：检测到「部分重复 (Partial Repetition)」！</div>
                      <div className="text-slate-700">
                        违规元素{' '}
                        <span className="font-mono font-bold text-[#B91C1C]">
                          &#123;{sunflowerCheck.partialRepeats.join(', ')}&#125;
                        </span>{' '}
                        出现在至少 2 个集合中，但未出现在全部 {sunflowerCheck.chosen.length} 个集合中，导致两两交集不一致。
                      </div>
                    </div>
                  )}
                </div>

                {/* Color-coded breakdown of each chosen set */}
                <div className="space-y-1.5">
                  {sunflowerCheck.chosen.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between px-3 py-1.5 rounded bg-[#FAF8F4] border border-slate-200/80 text-xs"
                    >
                      <span className="font-bold text-[#171C26] w-8">{s.label}</span>
                      <div className="flex gap-1.5">
                        {s.elements.map((el) => {
                          const isCore = sunflowerCheck.core.includes(el);
                          const isPartial = sunflowerCheck.partialRepeats.includes(el);
                          const pillCls = isCore
                            ? 'bg-[#1D4ED8] text-white'
                            : isPartial
                            ? 'bg-[#B91C1C] text-white'
                            : 'bg-emerald-100 text-[#0F766E]';
                          return (
                            <span
                              key={el}
                              className={`px-2 py-0.5 rounded font-mono font-semibold text-xs ${pillCls}`}
                            >
                              {el}
                            </span>
                          );
                        })}
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">
                        花瓣: &#123;{s.elements.filter((x) => !sunflowerCheck.core.includes(x)).join(',')}&#125;
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pairwise Intersections Table */}
              <div className="md:col-span-6 rounded-lg border border-slate-200 bg-[#FAF8F4] p-3 text-xs">
                <div className="font-semibold text-[#171C26] mb-2">
                  全部 <InlineMath>{String.raw`\binom{${sunflowerCheck.chosen.length}}{2}`}</InlineMath> 对两两交集检验：
                </div>
                {sunflowerCheck.pairIntersections.length === 0 ? (
                  <div className="text-slate-400">选择至少 2 个集合查看两两交集。</div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    {sunflowerCheck.pairIntersections.map((pair) => {
                      const matchesCore =
                        pair.inter.length === sunflowerCheck.core.length &&
                        pair.inter.every((v, idx) => v === sunflowerCheck.core[idx]);
                      return (
                        <div
                          key={`${pair.a}-${pair.b}`}
                          className={`px-2.5 py-1.5 rounded border font-mono text-[11px] flex justify-between ${
                            matchesCore
                              ? 'bg-white border-emerald-200 text-[#0F766E]'
                              : 'bg-rose-50 border-rose-300 text-[#B91C1C] font-bold'
                          }`}
                        >
                          <span>
                            {pair.a} ∩ {pair.b}
                          </span>
                          <span>{pair.inter.length > 0 ? `{${pair.inter.join(',')}}` : '∅'}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="mt-2.5 flex flex-wrap gap-3 text-[10px] text-slate-500">
                  <span>
                    <span className="inline-block w-2.5 h-2.5 rounded bg-[#1D4ED8] mr-1 align-middle" />
                    核 K（全出现）
                  </span>
                  <span>
                    <span className="inline-block w-2.5 h-2.5 rounded bg-emerald-200 mr-1 align-middle" />
                    合法花瓣（仅出现 1 次）
                  </span>
                  <span>
                    <span className="inline-block w-2.5 h-2.5 rounded bg-[#B91C1C] mr-1 align-middle" />
                    部分重复（破坏向日葵）
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Log-Scale Growth Comparison Plot */}
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F4] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="text-xs font-bold text-[#171C26]">
                极值规模 <InlineMath>{String.raw`\log_{10} M_r(k)`}</InlineMath> 增长率形态对比（随集合大小{' '}
                <InlineMath>{String.raw`k`}</InlineMath> 增长）
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-600">花瓣数 r：</span>
                {[3, 4, 5].map((rv) => (
                  <button
                    key={rv}
                    type="button"
                    onClick={() => setPetalR(rv)}
                    className={`px-2 py-0.5 text-xs font-mono rounded border ${
                      petalR === rv
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    r={rv}
                  </button>
                ))}
              </div>
            </div>

            <svg viewBox={`0 0 ${sfChart.w} ${sfChart.h}`} className="w-full h-auto">
              {[0, 5, 10, 15, 20, 25].map((yv) => {
                const py = sfChart.sy(yv);
                return (
                  <g key={`sfy-${yv}`}>
                    <line
                      x1={sfChart.pL}
                      y1={py}
                      x2={sfChart.w - sfChart.pR}
                      y2={py}
                      stroke="#E2E8F0"
                      strokeWidth={0.9}
                    />
                    <text
                      x={sfChart.pL - 7}
                      y={py + 3}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      10^{yv}
                    </text>
                  </g>
                );
              })}
              {[1, 4, 8, 12, 16, 18].map((kv) => {
                const px = sfChart.sx(kv);
                return (
                  <g key={`sfx-${kv}`}>
                    <line
                      x1={px}
                      y1={sfChart.pT}
                      x2={px}
                      y2={sfChart.h - sfChart.pB}
                      stroke="#E2E8F0"
                      strokeWidth={0.9}
                    />
                    <text
                      x={px}
                      y={sfChart.h - sfChart.pB + 15}
                      textAnchor="middle"
                      className="fill-slate-600 text-[10px] font-mono"
                    >
                      k={kv}
                    </text>
                  </g>
                );
              })}
              <line
                x1={sfChart.pL}
                y1={sfChart.h - sfChart.pB}
                x2={sfChart.w - sfChart.pR}
                y2={sfChart.h - sfChart.pB}
                stroke="#64748B"
                strokeWidth={1.2}
              />
              <line
                x1={sfChart.pL}
                y1={sfChart.pT}
                x2={sfChart.pL}
                y2={sfChart.h - sfChart.pB}
                stroke="#64748B"
                strokeWidth={1.2}
              />

              {/* 4 Growth Curves */}
              <path d={sfChart.erPath} fill="none" stroke="#B91C1C" strokeWidth={2.2} />
              <path d={sfChart.alwzPath} fill="none" stroke="#B45309" strokeWidth={2.2} strokeDasharray="5 3" />
              <path d={sfChart.expPath} fill="none" stroke="#0F766E" strokeWidth={2.6} />
              <path d={sfChart.lbPath} fill="none" stroke="#1D4ED8" strokeWidth={1.8} strokeDasharray="3 3" />
            </svg>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 text-[11px] text-slate-700">
              <span>
                <span className="inline-block w-3 h-0.5 bg-[#B91C1C] mr-1 align-middle" />
                经典 Erdős–Rado (1960)：<InlineMath>{String.raw`k!(r-1)^k`}</InlineMath>（超指数上凸）
              </span>
              <span>
                <span className="inline-block w-3 h-0.5 border-t-2 border-dashed border-[#B45309] mr-1 align-middle" />
                ALWZ / Rao (2019–20)：<InlineMath>{String.raw`(C r\log(rk))^k`}</InlineMath>（底数随 <InlineMath>{String.raw`\log k`}</InlineMath> 缓慢上翘）
              </span>
              <span>
                <span className="inline-block w-3 h-0.5 bg-[#0F766E] mr-1 align-middle" />
                Family 379 指数界：<InlineMath>{String.raw`C_r^k`}</InlineMath>（对数尺度严格直线，斜率与 <InlineMath>{String.raw`k`}</InlineMath> 无关！）
              </span>
              <span>
                <span className="inline-block w-3 h-0.5 border-t-2 border-dotted border-[#1D4ED8] mr-1 align-middle" />
                分块下界：<InlineMath>{String.raw`(r-1)^k`}</InlineMath>
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              注：上图中 <InlineMath>{String.raw`C_r^k`}</InlineMath> 与 ALWZ 曲线旨在展示对数坐标下的<strong>定性渐近形态</strong>（严格直线 vs 含{' '}
              <InlineMath>{String.raw`k\log\log k`}</InlineMath> 上翘 vs 阶乘 <InlineMath>{String.raw`k\log k`}</InlineMath>）；论文实际显式常数底为{' '}
              <InlineMath>{String.raw`\log_2 B_r = O((\log r)^4(\log\log(2r))^{5/2})`}</InlineMath>（Lean 形式化验证固定底数 <InlineMath>{String.raw`C_r`}</InlineMath> 的存在性）。
            </p>
          </div>
        </div>
      )}
    </InteractiveLab>
  );
}
