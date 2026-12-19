import { useMemo, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath } from '../components/MathTex';

interface PrimeFactor {
  p: number;
  e: number;
}

function gcdNum(a: number, b: number): number {
  let x = Math.abs(Math.floor(a));
  let y = Math.abs(Math.floor(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function factorize(n: number): PrimeFactor[] {
  const out: PrimeFactor[] = [];
  let x = Math.floor(n);
  if (x <= 1 || !Number.isFinite(x)) return out;
  let d = 2;
  while (d * d <= x) {
    if (x % d === 0) {
      let e = 0;
      while (x % d === 0) {
        x = Math.floor(x / d);
        e++;
      }
      out.push({ p: d, e });
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (x > 1) out.push({ p: x, e: 1 });
  return out;
}

function formatFactorList(factors: PrimeFactor[]): string {
  if (factors.length === 0) return '1';
  return factors.map(({ p, e }) => (e === 1 ? `${p}` : `${p}^{${e}}`)).join(String.raw` \cdot `);
}

interface AbcPreset {
  id: string;
  label: string;
  note: string;
  a: number;
  b: number;
}

const ABC_PRESETS: AbcPreset[] = [
  {
    id: 'reyssat',
    label: 'Reyssat (1987)',
    note: '2 + 3¹⁰·109 = 23⁵ (q ≈ 1.630)',
    a: 2,
    b: 6436341,
  },
  {
    id: 'classic-4375',
    label: '1 + 4374 = 4375',
    note: '1 + 2·3⁷ = 5⁴·7 (q ≈ 1.568)',
    a: 1,
    b: 4374,
  },
  {
    id: 'power-128',
    label: '3 + 125 = 128',
    note: '3 + 5³ = 2⁷ (q ≈ 1.427)',
    a: 3,
    b: 125,
  },
  {
    id: 'catalan-9',
    label: '1 + 8 = 9',
    note: '1 + 2³ = 3² (q ≈ 1.226)',
    a: 1,
    b: 8,
  },
  {
    id: 'near-1',
    label: '5 + 27 = 32',
    note: '5 + 3³ = 2⁵ (q ≈ 1.019)',
    a: 5,
    b: 27,
  },
  {
    id: 'ordinary',
    label: '7 + 11 = 18',
    note: '普通互素对照 (q ≈ 0.471)',
    a: 7,
    b: 11,
  },
];

export function AbcQualityProbesLab() {
  const [aInput, setAInput] = useState<string>('2');
  const [bInput, setBInput] = useState<string>('6436341');

  const analysis = useMemo(() => {
    const rawA = Math.floor(Number(aInput));
    const rawB = Math.floor(Number(bInput));
    const valid =
      Number.isFinite(rawA) &&
      Number.isFinite(rawB) &&
      rawA >= 1 &&
      rawB >= 1 &&
      rawA <= 1e11 &&
      rawB <= 1e11;

    const a = valid ? rawA : 2;
    const b = valid ? rawB : 6436341;
    const c = a + b;
    const g = gcdNum(a, b);
    const isCoprime = g === 1;

    const fa = factorize(a);
    const fb = factorize(b);
    const fc = factorize(c);

    // Distinct primes across a, b, c
    const primeMap = new Map<number, { e: number; owner: 'a' | 'b' | 'c' | 'shared' }>();
    const addFactors = (list: PrimeFactor[], owner: 'a' | 'b' | 'c') => {
      for (const { p, e } of list) {
        const prev = primeMap.get(p);
        if (prev) {
          primeMap.set(p, { e: prev.e + e, owner: 'shared' });
        } else {
          primeMap.set(p, { e, owner });
        }
      }
    };
    addFactors(fa, 'a');
    addFactors(fb, 'b');
    addFactors(fc, 'c');

    const primes = Array.from(primeMap.entries())
      .map(([p, info]) => ({ p, e: info.e, owner: info.owner }))
      .sort((u, v) => u.p - v.p);

    const logRad = primes.reduce((acc, item) => acc + Math.log(item.p), 0);
    // Exact rad product using BigInt so it never overflows
    const radBig = primes.reduce((acc, item) => acc * BigInt(item.p), 1n);
    const logC = Math.log(c);
    const quality = logRad > 0 ? logC / logRad : 0;
    const eta = logC > 0 ? 1 - logRad / logC : 0;
    const probeSaving = (logRad - logC) / 2; // (R - H) / 2
    const paperBound = eta > 0 ? -(eta / 4) * logC : 0;

    return {
      valid,
      a,
      b,
      c,
      g,
      isCoprime,
      fa,
      fb,
      fc,
      primes,
      radStr: radBig.toString(),
      H: logC,
      R: logRad,
      q: quality,
      eta,
      probeSaving,
      paperBound,
    };
  }, [aInput, bInput]);

  const maxLogBar = Math.max(analysis.H, analysis.R, 1);

  return (
    <InteractiveLab
      id="lab-abc-quality-probes"
      title="实验 9.1：abc 质量分析器与阿代尔探针范数净节省"
      subtitle="输入任意正整数对 (a, b) 或切换 6 组经典预设，分解素幂重数压缩过程并计算精确阿代尔探针节省 (R − H)/2"
      tasks={[
        '依次点击 6 组预设，比较 Reyssat 三元组 (q ≈ 1.630) 与普通互素三元组 7 + 11 = 18 (q ≈ 0.471) 在素幂折叠 p^e ↦ p^1 上的悬殊差距。',
        '观察当且仅当 q > 1（即 R < H）时，阿代尔探针净节省 (R − H)/2 严格为负，从而激活 Proposition 9.3 的逐位选择机制。',
        '尝试输入非互素整数对（如 a = 4, b = 12），验证互素性检查并点击按钮约去公因子。',
      ]}
    >
      <div className="space-y-5">
        {/* Preset buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {ABC_PRESETS.map((preset) => {
            const active = analysis.a === preset.a && analysis.b === preset.b;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setAInput(String(preset.a));
                  setBInput(String(preset.b));
                }}
                className={`text-left px-2.5 py-2 rounded-lg border transition ${
                  active
                    ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-semibold truncate">{preset.label}</div>
                <div
                  className={`text-[10px] mt-0.5 truncate ${
                    active ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {preset.note}
                </div>
              </button>
            );
          })}
        </div>

        {/* Arbitrary inputs + coprime guard */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">正整数 a</span>
            <input
              type="number"
              min={1}
              max={1e11}
              value={aInput}
              onChange={(e) => setAInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">正整数 b</span>
            <input
              type="number"
              min={1}
              max={1e11}
              value={bInput}
              onChange={(e) => setBInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <div className="flex flex-col justify-between">
            <span className="text-xs font-semibold text-slate-700">自动和 c = a + b 与互素检验</span>
            <div className="mt-1 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5">
              <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                c = {analysis.c.toLocaleString()}
              </span>
              {analysis.isCoprime ? (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  gcd = 1
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAInput(String(Math.floor(analysis.a / analysis.g)));
                    setBInput(String(Math.floor(analysis.b / analysis.g)));
                  }}
                  className="text-[11px] font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 px-2 py-0.5 rounded-full transition"
                >
                  gcd={analysis.g} · 点此约简
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Factorization & Multiplicity Collapse */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-800">
              素幂重数分解（<InlineMath>{String.raw`p^e \mapsto p^1`}</InlineMath> 折叠至根）
            </div>
            <div className="space-y-1.5 text-xs bg-slate-50 rounded-lg p-3 border border-slate-200/80 overflow-x-auto">
              <div>
                <span className="font-semibold text-blue-800 mr-2">a =</span>
                <InlineMath>{formatFactorList(analysis.fa)}</InlineMath>
              </div>
              <div>
                <span className="font-semibold text-emerald-800 mr-2">b =</span>
                <InlineMath>{formatFactorList(analysis.fb)}</InlineMath>
              </div>
              <div>
                <span className="font-semibold text-rose-800 mr-2">c =</span>
                <InlineMath>{formatFactorList(analysis.fc)}</InlineMath>
              </div>
            </div>

            {/* Prime multiplicity badges */}
            <div>
              <div className="text-[11px] font-medium text-slate-600 mb-2">
                各素因子重数（高重数 <InlineMath>{String.raw`e \ge 2`}</InlineMath> 贡献额外对数压缩）：
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.primes.map(({ p, e, owner }) => {
                  const colorCls =
                    owner === 'a'
                      ? 'border-blue-200 bg-blue-50 text-blue-900'
                      : owner === 'b'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : owner === 'c'
                          ? 'border-rose-200 bg-rose-50 text-rose-900'
                          : 'border-amber-200 bg-amber-50 text-amber-900';
                  return (
                    <div
                      key={p}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-mono flex items-center gap-1.5 ${colorCls}`}
                    >
                      <span className="font-bold">
                        {p}
                        {e > 1 ? `^${e}` : ''}
                      </span>
                      {e > 1 && (
                        <span className="text-[10px] opacity-80">↦ {p}¹ (省 {(e - 1)}×)</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-xs text-slate-700 pt-1 border-t border-slate-100">
              精确根：{' '}
              <span className="font-mono font-bold text-slate-900 break-all">
                rad(abc) = {analysis.radStr}
              </span>
            </div>
          </div>

          {/* Metrics & Adelic Probe Norm Saving */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-4">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                <div className="text-[10px] text-slate-500">对数高度 H = log c</div>
                <div className="font-mono font-bold text-slate-900 text-sm tabular-nums mt-0.5">
                  {analysis.H.toFixed(4)}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                <div className="text-[10px] text-slate-500">根对数 R = log rad</div>
                <div className="font-mono font-bold text-slate-900 text-sm tabular-nums mt-0.5">
                  {analysis.R.toFixed(4)}
                </div>
              </div>
              <div
                className={`rounded-lg border p-2.5 ${
                  analysis.q > 1
                    ? 'bg-rose-50 border-rose-200'
                    : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <div className="text-[10px] text-slate-600">质量 q = H / R</div>
                <div
                  className={`font-mono font-bold text-sm tabular-nums mt-0.5 ${
                    analysis.q > 1 ? 'text-rose-800' : 'text-emerald-800'
                  }`}
                >
                  {analysis.q.toFixed(4)}
                </div>
              </div>
            </div>

            {/* Visual H vs R bars */}
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-[11px] text-slate-700 mb-1">
                  <span>高度 H = log c</span>
                  <span className="font-mono tabular-nums">{analysis.H.toFixed(3)}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-200"
                    style={{ width: `${(analysis.H / maxLogBar) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-700 mb-1">
                  <span>根对数 R = log rad(abc)</span>
                  <span className="font-mono tabular-nums">{analysis.R.toFixed(3)}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      analysis.R < analysis.H ? 'bg-rose-600' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${(analysis.R / maxLogBar) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Adelic probe norm balance */}
            <div
              className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                analysis.isCoprime && analysis.probeSaving < 0
                  ? 'bg-blue-50/75 border-blue-200 text-slate-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-slate-900">
                  阿代尔探针局部范数净节省{' '}
                  <InlineMath>{String.raw`\frac{R - H}{2}`}</InlineMath>
                </span>
                <span
                  className={`font-mono font-bold text-sm tabular-nums ${
                    analysis.probeSaving < 0 ? 'text-blue-800' : 'text-slate-600'
                  }`}
                >
                  {analysis.probeSaving >= 0 ? '+' : ''}
                  {analysis.probeSaving.toFixed(4)}
                </span>
              </div>
              {!analysis.isCoprime ? (
                <p className="text-amber-800">
                  注意：当前三元组不互素（gcd = {analysis.g}）。探针有限处互素抵消需先约去公因子。
                </p>
              ) : analysis.probeSaving < 0 ? (
                <p>
                  反常亏损率 <InlineMath>{String.raw`\eta = 1 - R/H = `}</InlineMath>
                  <span className="font-mono font-semibold text-rose-700">
                    {analysis.eta.toFixed(4)}
                  </span>
                  ，满足净阿代尔范数严格负界{' '}
                  <InlineMath>{String.raw`\frac{R-H}{2} = -\frac{\eta}{2}H \le -\frac{\eta}{4}H \approx `}</InlineMath>
                  <span className="font-mono font-semibold text-blue-800">
                    {analysis.paperBound.toFixed(3)}
                  </span>
                  ，足以驱动 Proposition 9.3 的逐位最小探针拆分！
                </p>
              ) : (
                <p>
                  当前三元组 <InlineMath>{String.raw`q \le 1`}</InlineMath>（
                  <InlineMath>{String.raw`R \ge H`}</InlineMath>），阿代尔探针范数总和为非负值{' '}
                  <InlineMath>{String.raw`\ge 0`}</InlineMath>，不构成反常三元组，不会触发张量障碍。
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </InteractiveLab>
  );
}

export function TrapezoidDecodingLab() {
  const [tHeight, setTHeight] = useState<number>(0.75);
  const [ell, setEll] = useState<number>(2.0);
  const [lcConst, setLcConst] = useState<number>(6.0);
  const [mDepth, setMDepth] = useState<number>(120);

  // Exact 4-point trapezoid geometry: A=(-1,0), L=(0,t), M=(ell,t), T=(ell+1,0)
  const slant = Math.hypot(1, tHeight);
  const baseAT = ell + 2;
  const perimeter = 2 * slant + 2 * ell + 2;
  const semiPer = perimeter / 2; // sqrt(1+t^2) + ell + 1
  const surplusE = semiPer - baseAT; // exact sqrt(1+t^2) - 1, independent of ell!

  const profitAtM = surplusE * Math.log2(mDepth);
  const thresholdM = surplusE > 1e-6 ? Math.pow(2, lcConst / surplusE) : Infinity;
  const contradictionTriggered = profitAtM > lcConst;

  // Trapezoid SVG viewport
  const trapW = 370;
  const trapH = 230;
  const xMin = -1.6;
  const xMax = 5.6;
  const yMin = -0.55;
  const yMax = 2.95;
  const mapX = (x: number) => 22 + ((x - xMin) / (xMax - xMin)) * (trapW - 44);
  const mapY = (y: number) => trapH - 26 - ((y - yMin) / (yMax - yMin)) * (trapH - 46);

  const pA = { x: mapX(-1), y: mapY(0) };
  const pL = { x: mapX(0), y: mapY(tHeight) };
  const pM = { x: mapX(ell), y: mapY(tHeight) };
  const pT = { x: mapX(ell + 1), y: mapY(0) };

  // Race curve SVG (m' from 2 to 500)
  const raceW = 390;
  const raceH = 210;
  const rPadL = 44;
  const rPadR = 16;
  const rPadT = 18;
  const rPadB = 30;
  const rPlotW = raceW - rPadL - rPadR;
  const rPlotH = raceH - rPadT - rPadB;

  const maxYRace = Math.max(lcConst * 1.35, surplusE * Math.log2(500) * 1.12, 4);
  const rx = (mv: number) => rPadL + ((mv - 2) / (500 - 2)) * rPlotW;
  const ry = (val: number) => rPadT + rPlotH - Math.min(1, Math.max(0, val / maxYRace)) * rPlotH;

  const curvePath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const mv = 2 + (498 * i) / 100;
      const yv = surplusE * Math.log2(mv);
      segs.push(`${i === 0 ? 'M' : 'L'} ${rx(mv).toFixed(1)} ${ry(yv).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [surplusE, maxYRace]);

  return (
    <InteractiveLab
      id="lab-trapezoid-decoding"
      title="实验 9.2：四点梯形几何盈余与堆叠深度解码竞赛"
      subtitle="操控四点梯形高度 t、顶边长 ℓ、阿代尔误差常数 Lc 与堆叠深度 m，验证盈余 e = √(1 + t²) − 1 与 ℓ 严格无关并必然反超常数上界"
      tasks={[
        '来回拖动顶边长度 ℓ（从 0.5 到 4.0），观察半周长 w 和底边 |AT| 同幅增减，而几何盈余 e = w − |AT| 纹丝不动！',
        '将梯形高度 t 压低至 0，观察四点退化为共线线段且 e = 0（解码收益消失），印证为何必须利用二维平面上的非共线凸包。',
        '增大堆叠深度 m 超过临界阈值 m* = 2^{Lc/e}，观察下界解码盈利 e log₂ m 撞穿水平阿代尔上界常数 Lc 触发矛盾。',
      ]}
    >
      <div className="space-y-5">
        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 rounded-xl bg-slate-50 border border-slate-200 p-4">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>梯形高度 t</span>
              <span className="font-mono font-semibold text-blue-700">{tHeight.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2.5}
              step={0.05}
              value={tHeight}
              onChange={(e) => setTHeight(parseFloat(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>顶边长度 ℓ</span>
              <span className="font-mono font-semibold text-emerald-700">{ell.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.0}
              step={0.1}
              value={ell}
              onChange={(e) => setEll(parseFloat(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>上界误差常数 Lc</span>
              <span className="font-mono font-semibold text-rose-700">{lcConst.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              step={0.5}
              value={lcConst}
              onChange={(e) => setLcConst(parseFloat(e.target.value))}
              className="w-full accent-rose-700"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>堆叠深度 m</span>
              <span className="font-mono font-semibold text-amber-800">{mDepth}</span>
            </div>
            <input
              type="range"
              min={2}
              max={500}
              step={1}
              value={mDepth}
              onChange={(e) => setMDepth(parseInt(e.target.value, 10))}
              className="w-full accent-amber-600"
            />
          </div>
        </div>

        {/* Two Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left: 4-point trapezoid */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                平面四点梯形配置 <InlineMath>{String.raw`A, L, M, T \subset \mathbb{R}^2`}</InlineMath>
              </span>
              <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                e = {surplusE.toFixed(4)}
              </span>
            </div>

            <svg viewBox={`0 0 ${trapW} ${trapH}`} className="w-full h-auto">
              <rect x={12} y={10} width={trapW - 24} height={trapH - 22} fill="#FAF8F4" stroke="#E2E8F0" rx={6} />
              {/* Axes */}
              <line x1={22} y1={mapY(0)} x2={trapW - 22} y2={mapY(0)} stroke="#CBD5E1" strokeWidth={1} />
              <line x1={mapX(0)} y1={18} x2={mapX(0)} y2={trapH - 18} stroke="#CBD5E1" strokeWidth={1} />

              {/* Trapezoid polygon */}
              <polygon
                points={`${pA.x},${pA.y} ${pL.x},${pL.y} ${pM.x},${pM.y} ${pT.x},${pT.y}`}
                fill="#DBEAFE"
                fillOpacity={0.55}
                stroke="#1D4ED8"
                strokeWidth={2}
              />

              {/* Base guess wire A -- T */}
              <line
                x1={pA.x}
                y1={pA.y + 4}
                x2={pT.x}
                y2={pT.y + 4}
                stroke="#B45309"
                strokeWidth={2.5}
                strokeDasharray="5 3"
              />
              <text
                x={(pA.x + pT.x) / 2}
                y={pA.y + 20}
                textAnchor="middle"
                className="fill-amber-800 text-[10px] font-mono font-semibold"
              >
                猜测导线 |AT| = ℓ + 2 = {baseAT.toFixed(2)}
              </text>

              {/* Top length label */}
              {tHeight > 0.15 && (
                <text
                  x={(pL.x + pM.x) / 2}
                  y={pL.y - 8}
                  textAnchor="middle"
                  className="fill-blue-800 text-[10px] font-mono"
                >
                  |LM| = ℓ = {ell.toFixed(1)}
                </text>
              )}

              {/* Vertices */}
              {[
                { pt: pA, name: 'A(-1,0)', dx: -6, dy: -8, fill: '#1D4ED8' },
                { pt: pL, name: `L(0,${tHeight.toFixed(1)})`, dx: -16, dy: -10, fill: '#0F766E' },
                { pt: pM, name: `M(${ell.toFixed(1)},${tHeight.toFixed(1)})`, dx: 6, dy: -10, fill: '#B91C1C' },
                { pt: pT, name: `T(${(ell + 1).toFixed(1)},0)`, dx: -22, dy: -8, fill: '#1D4ED8' },
              ].map((v) => (
                <g key={v.name}>
                  <circle cx={v.pt.x} cy={v.pt.y} r={4.8} fill={v.fill} stroke="#FFFFFF" strokeWidth={1.5} />
                  <text
                    x={Math.min(Math.max(v.pt.x + v.dx, 20), trapW - 76)}
                    y={Math.max(v.pt.y + v.dy, 24)}
                    className="fill-slate-800 text-[9.5px] font-mono font-semibold"
                  >
                    {v.name}
                  </text>
                </g>
              ))}
            </svg>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 space-y-1">
              <div className="flex justify-between font-mono tabular-nums">
                <span>半周长 w = √(1+t²) + ℓ + 1</span>
                <span className="font-semibold text-blue-800">{semiPer.toFixed(4)}</span>
              </div>
              <div className="flex justify-between font-mono tabular-nums">
                <span>底边长 |AT| = ℓ + 2</span>
                <span className="font-semibold text-amber-800">{baseAT.toFixed(4)}</span>
              </div>
              <div className="flex justify-between font-mono tabular-nums border-t border-slate-200 pt-1">
                <span className="font-semibold text-emerald-900">几何盈余 e = w − |AT| = √(1+t²) − 1</span>
                <span className="font-bold text-emerald-800">{surplusE.toFixed(4)}</span>
              </div>
            </div>
          </div>

          {/* Right: Profit vs Constant Upper-Bound Race */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                下界解码净收益 <InlineMath>{String.raw`e \log_2 m`}</InlineMath> vs 阿代尔常数{' '}
                <InlineMath>{String.raw`L_c`}</InlineMath>
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  contradictionTriggered
                    ? 'bg-rose-50 text-rose-800 border border-rose-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {contradictionTriggered ? '已超车 · 矛盾触发' : '尚未超车'}
              </span>
            </div>

            <svg viewBox={`0 0 ${raceW} ${raceH}`} className="w-full h-auto">
              <rect
                x={rPadL}
                y={rPadT}
                width={rPlotW}
                height={rPlotH}
                fill="#FAF8F4"
                stroke="#E2E8F0"
              />

              {/* Constant upper bound line L_c */}
              <line
                x1={rPadL}
                y1={ry(lcConst)}
                x2={rPadL + rPlotW}
                y2={ry(lcConst)}
                stroke="#B91C1C"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              <text
                x={rPadL + rPlotW - 4}
                y={Math.max(rPadT + 12, ry(lcConst) - 5)}
                textAnchor="end"
                className="fill-rose-800 text-[10px] font-mono font-semibold"
              >
                阿代尔上界误差 Lc = {lcConst.toFixed(1)} (与 m 无关)
              </text>

              {/* Profit curve e * log2(m') */}
              <path d={curvePath} fill="none" stroke="#0F766E" strokeWidth={2.4} />

              {/* Threshold marker m* if within [2, 500] */}
              {Number.isFinite(thresholdM) && thresholdM >= 2 && thresholdM <= 500 && (
                <g>
                  <line
                    x1={rx(thresholdM)}
                    y1={rPadT}
                    x2={rx(thresholdM)}
                    y2={rPadT + rPlotH}
                    stroke="#1D4ED8"
                    strokeWidth={1.3}
                    strokeDasharray="3 3"
                  />
                  <circle cx={rx(thresholdM)} cy={ry(lcConst)} r={4.5} fill="#1D4ED8" />
                  <text
                    x={Math.min(rx(thresholdM) + 6, rPadL + rPlotW - 64)}
                    y={rPadT + rPlotH - 6}
                    className="fill-blue-800 text-[9.5px] font-mono font-semibold"
                  >
                    m* ≈ {thresholdM.toFixed(1)}
                  </text>
                </g>
              )}

              {/* Active m marker */}
              <line
                x1={rx(mDepth)}
                y1={rPadT}
                x2={rx(mDepth)}
                y2={rPadT + rPlotH}
                stroke="#B45309"
                strokeWidth={1.5}
              />
              <circle
                cx={rx(mDepth)}
                cy={ry(profitAtM)}
                r={5}
                fill={contradictionTriggered ? '#B91C1C' : '#0F766E'}
                stroke="#FFFFFF"
                strokeWidth={1.5}
              />

              {/* Axes ticks */}
              {[2, 125, 250, 375, 500].map((mv) => (
                <text
                  key={mv}
                  x={rx(mv)}
                  y={raceH - 8}
                  textAnchor="middle"
                  className="fill-slate-500 text-[9px] font-mono"
                >
                  {mv}
                </text>
              ))}
              <text x={rPadL - 6} y={rPadT + 8} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">
                {maxYRace.toFixed(1)}
              </text>
              <text x={rPadL - 6} y={rPadT + rPlotH} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">
                0
              </text>
            </svg>

            <div
              className={`rounded-lg border p-3 text-xs leading-relaxed ${
                contradictionTriggered
                  ? 'bg-rose-50/80 border-rose-200 text-rose-950'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <div className="flex flex-wrap justify-between gap-2 font-mono tabular-nums mb-1">
                <span>当前收益 e·log₂({mDepth}) = {profitAtM.toFixed(3)}</span>
                <span>
                  超越阈值 m* ={' '}
                  {Number.isFinite(thresholdM)
                    ? thresholdM > 1e6
                      ? `2^${(lcConst / surplusE).toFixed(1)}`
                      : thresholdM.toFixed(1)
                    : '∞ (退化共线)'}
                </span>
              </div>
              {tHeight === 0 ? (
                <p>
                  当 <InlineMath>{String.raw`t = 0`}</InlineMath> 时四点共线，半周长退化为线段长度，
                  <InlineMath>{String.raw`e = 0`}</InlineMath>，无论 <InlineMath>{String.raw`m`}</InlineMath> 多大都无法产生净盈利！
                </p>
              ) : contradictionTriggered ? (
                <p>
                  下界解码净盈利超出常数 <InlineMath>{String.raw`L_c`}</InlineMath>{' '}
                  达 <span className="font-mono font-bold">+{(profitAtM - lcConst).toFixed(3)}</span>：
                  特异位置堆叠张量 <InlineMath>{String.raw`X_m`}</InlineMath> 彻底撞穿 Proposition 9.3 的阿代尔上界！
                </p>
              ) : (
                <p>
                  只要 <InlineMath>{String.raw`t > 0`}</InlineMath>，对数增长曲线{' '}
                  <InlineMath>{String.raw`e \log_2 m`}</InlineMath> 必然在{' '}
                  <InlineMath>{String.raw`m > 2^{L_c/e}`}</InlineMath> 后超越任何与 <InlineMath>{String.raw`m`}</InlineMath> 无关的常数{' '}
                  <InlineMath>{String.raw`L_c`}</InlineMath>。
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </InteractiveLab>
  );
}
