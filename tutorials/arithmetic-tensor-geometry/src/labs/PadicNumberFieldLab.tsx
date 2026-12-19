import { useMemo, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath, MathTex } from '../components/MathTex';

/* ============================================================================
 * Pure Mathematical Helpers (Exact Rational Arithmetic & p-adic Valuations)
 * ============================================================================ */

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

function factorPositiveInt(n: number): Map<number, number> {
  const factors = new Map<number, number>();
  let rem = Math.abs(Math.trunc(n));
  if (rem <= 1) return factors;

  let d = 2;
  while (d * d <= rem) {
    if (rem % d === 0) {
      let count = 0;
      while (rem % d === 0) {
        rem = Math.trunc(rem / d);
        count++;
      }
      factors.set(d, count);
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (rem > 1) {
    factors.set(rem, (factors.get(rem) ?? 0) + 1);
  }
  return factors;
}

interface PlaceEntry {
  id: string;
  labelTex: string;
  isArchimedean: boolean;
  prime?: number;
  valuation?: number;
  absValue: number;
  absTex: string;
  log2Abs: number;
}

function analyzeRational(rawNum: number, rawDen: number) {
  const safeDen = Math.max(1, Math.min(999999, Math.abs(Math.trunc(rawDen)) || 1));
  const safeNumAbs = Math.max(1, Math.min(999999, Math.abs(Math.trunc(rawNum)) || 1));
  const sign = rawNum < 0 ? -1 : 1;
  const g = gcdInt(safeNumAbs, safeDen);
  const num = Math.trunc(safeNumAbs / g);
  const den = Math.trunc(safeDen / g);

  const numFactors = factorPositiveInt(num);
  const denFactors = factorPositiveInt(den);
  const allPrimes = Array.from(new Set([...numFactors.keys(), ...denFactors.keys()])).sort((a, b) => a - b);

  const absInf = num / den;
  const log2Inf = Math.log2(absInf);

  const places: PlaceEntry[] = [
    {
      id: 'inf',
      labelTex: String.raw`v = \infty`,
      isArchimedean: true,
      absValue: absInf,
      absTex: den === 1 ? `${num}` : String.raw`\frac{${num}}{${den}}`,
      log2Abs: log2Inf,
    },
  ];

  const factorizationParts: string[] = [];
  for (const p of allPrimes) {
    const vp = (numFactors.get(p) ?? 0) - (denFactors.get(p) ?? 0);
    if (vp === 0) continue;
    factorizationParts.push(vp === 1 ? `${p}` : `${p}^{${vp}}`);
    const absP = Math.pow(p, -vp);
    const powSuffix = vp === 1 ? '' : `^{${vp}}`;
    const absTex =
      vp > 0
        ? String.raw`\frac{1}{${p}${powSuffix}}`
        : vp === -1
          ? `${p}`
          : `${p}^{${-vp}}`;
    places.push({
      id: `p-${p}`,
      labelTex: String.raw`p = ${p}`,
      isArchimedean: false,
      prime: p,
      valuation: vp,
      absValue: absP,
      absTex,
      log2Abs: -vp * Math.log2(p),
    });
  }

  const reducedTex =
    den === 1
      ? `${sign < 0 ? '-' : ''}${num}`
      : String.raw`${sign < 0 ? '-' : ''}\frac{${num}}{${den}}`;

  const factorizationTex =
    factorizationParts.length === 0
      ? `${sign < 0 ? '-1' : '1'}`
      : `${sign < 0 ? '-' : ''}${factorizationParts.join(String.raw` \cdot `)}`;

  const productVal = places.reduce((acc, item) => acc * item.absValue, 1);
  const log2Sum = places.reduce((acc, item) => acc + item.log2Abs, 0);
  const posSum = places.filter((p) => p.log2Abs > 0).reduce((acc, item) => acc + item.log2Abs, 0);
  const negSum = places.filter((p) => p.log2Abs < 0).reduce((acc, item) => acc + Math.abs(item.log2Abs), 0);

  return {
    sign,
    num,
    den,
    reducedTex,
    factorizationTex,
    places,
    productVal,
    log2Sum,
    posSum,
    negSum,
  };
}

function padicValuationInt(n: number, p: number): number {
  let rem = Math.abs(Math.trunc(n));
  if (rem === 0) return Infinity;
  let v = 0;
  while (rem % p === 0) {
    rem = Math.trunc(rem / p);
    v++;
  }
  return v;
}

function padicNormInt(n: number, p: number): number {
  const v = padicValuationInt(n, p);
  return v === Infinity ? 0 : Math.pow(p, -v);
}

function formatPadicNormTex(n: number, p: number): string {
  const v = padicValuationInt(n, p);
  if (v === Infinity) return '0';
  if (v === 0) return '1';
  if (v === 1) return String.raw`\frac{1}{${p}}`;
  return String.raw`\frac{1}{${p}^{${v}}}`;
}

function basePDigits(n: number, p: number, count: number): number[] {
  const digits: number[] = [];
  let rem = ((Math.trunc(n) % Math.pow(p, count)) + Math.pow(p, count)) % Math.pow(p, count);
  for (let i = 0; i < count; i++) {
    digits.push(rem % p);
    rem = Math.trunc(rem / p);
  }
  return digits;
}

function formatBasePTex(n: number, p: number, maxDigits: number): string {
  const digits = basePDigits(n, p, maxDigits);
  const terms: string[] = [];
  digits.forEach((d, idx) => {
    if (d === 0) return;
    if (idx === 0) terms.push(`${d}`);
    else if (idx === 1) terms.push(d === 1 ? `${p}` : String.raw`${d}\cdot ${p}`);
    else terms.push(d === 1 ? `${p}^{${idx}}` : String.raw`${d}\cdot ${p}^{${idx}}`);
  });
  return terms.length === 0 ? '0' : terms.join(' + ');
}

const RATIONAL_PRESETS: { label: string; a: number; b: number; note: string }[] = [
  { label: '12', a: 12, b: 1, note: '2² · 3' },
  { label: '72', a: 72, b: 1, note: '2³ · 3²' },
  { label: '360', a: 360, b: 1, note: '2³ · 3² · 5' },
  { label: '7/24', a: 7, b: 24, note: '分母含 2, 3' },
  { label: '1/64', a: 1, b: 64, note: '纯 2-进分母' },
  { label: '2025', a: 2025, b: 1, note: '3⁴ · 5²' },
];

const ULTRAMETRIC_PRESETS: Record<number, { label: string; x: number; y: number; z: number }[]> = {
  2: [
    { label: '(0, 4, 12) · 深分支聚集', x: 0, y: 4, z: 12 },
    { label: '(1, 3, 5) · 奇数等腰', x: 1, y: 3, z: 5 },
    { label: '(2, 6, 7) · 跨枝对比', x: 2, y: 6, z: 7 },
  ],
  3: [
    { label: '(1, 4, 10) · 模 3 同余', x: 1, y: 4, z: 10 },
    { label: '(0, 9, 18) · 正三角形!', x: 0, y: 9, z: 18 },
    { label: '(2, 5, 6) · 异余类对比', x: 2, y: 5, z: 6 },
  ],
  5: [
    { label: '(2, 7, 27) · 嵌套球', x: 2, y: 7, z: 27 },
    { label: '(1, 6, 11) · 等边三点', x: 1, y: 6, z: 11 },
    { label: '(0, 25, 3) · 大跨度', x: 0, y: 25, z: 3 },
  ],
};

/* ============================================================================
 * Lab 6.1: PadicOstrowskiLab (id="lab-padic-ostrowski")
 * ============================================================================ */

export function PadicOstrowskiLab() {
  const [activeTab, setActiveTab] = useState<'product' | 'ultrametric'>('product');

  // Tab 1 state
  const [numInput, setNumInput] = useState<number>(7);
  const [denInput, setDenInput] = useState<number>(24);

  // Tab 2 state
  const [prime, setPrime] = useState<2 | 3 | 5>(2);
  const [ux, setUx] = useState<number>(0);
  const [uy, setUy] = useState<number>(4);
  const [uz, setUz] = useState<number>(12);

  const rationalData = useMemo(() => analyzeRational(numInput, denInput), [numInput, denInput]);

  const ultrametricData = useMemo(() => {
    const vxy = padicValuationInt(ux - uy, prime);
    const vyz = padicValuationInt(uy - uz, prime);
    const vxz = padicValuationInt(ux - uz, prime);
    const dxy = padicNormInt(ux - uy, prime);
    const dyz = padicNormInt(uy - uz, prime);
    const dxz = padicNormInt(ux - uz, prime);
    const maxDist = Math.max(dxy, dyz, dxz);
    const eps = 1e-12;
    const isMaxXY = Math.abs(dxy - maxDist) < eps;
    const isMaxYZ = Math.abs(dyz - maxDist) < eps;
    const isMaxXZ = Math.abs(dxz - maxDist) < eps;
    const longestCount = [isMaxXY, isMaxYZ, isMaxXZ].filter(Boolean).length;

    const normX = padicNormInt(ux, prime);
    const normY = padicNormInt(uy, prime);
    const normSum = padicNormInt(ux + uy, prime);
    const maxXYNorm = Math.max(normX, normY);
    const strictInequalityCheck = normSum <= maxXYNorm + 1e-15;
    const distinctNorms = Math.abs(normX - normY) > 1e-15;

    const depth = prime === 2 ? 3 : 2;
    return {
      vxy,
      vyz,
      vxz,
      dxy,
      dyz,
      dxz,
      maxDist,
      isMaxXY,
      isMaxYZ,
      isMaxXZ,
      longestCount,
      normX,
      normY,
      normSum,
      maxXYNorm,
      strictInequalityCheck,
      distinctNorms,
      depth,
      digitsX: basePDigits(ux, prime, 4),
      digitsY: basePDigits(uy, prime, 4),
      digitsZ: basePDigits(uz, prime, 4),
    };
  }, [ux, uy, uz, prime]);

  const handlePrimeChange = (p: 2 | 3 | 5) => {
    setPrime(p);
    const firstPreset = ULTRAMETRIC_PRESETS[p][0];
    setUx(firstPreset.x);
    setUy(firstPreset.y);
    setUz(firstPreset.z);
  };

  // Compute tree layout for Tab 2
  const treeGeometry = useMemo(() => {
    const svgW = 620;
    const padX = 36;
    const usableW = svgW - 2 * padX;
    const levels = prime === 2 ? 3 : 2; // 0..levels
    const levelY = prime === 2 ? [36, 102, 174, 246] : [36, 122, 224];

    interface TreeNode {
      id: string;
      level: number;
      indexInLevel: number;
      residue: number;
      x: number;
      y: number;
      parentId: string | null;
      label: string;
      hasX: boolean;
      hasY: boolean;
      hasZ: boolean;
    }

    const nodes: TreeNode[] = [];
    const nodeMap = new Map<string, TreeNode>();

    for (let lvl = 0; lvl <= levels; lvl++) {
      const mod = Math.pow(prime, lvl);
      const count = mod;
      // Order leaves by lexicographic digit order (c_0, c_1, ..., c_{lvl-1})
      for (let lex = 0; lex < count; lex++) {
        // Reconstruct residue from lex digits
        let temp = lex;
        let residue = 0;
        let parentLex = 0;
        const digits: number[] = new Array(lvl).fill(0);
        for (let k = lvl - 1; k >= 0; k--) {
          digits[k] = temp % prime;
          temp = Math.trunc(temp / prime);
        }
        for (let k = 0; k < lvl; k++) {
          residue += digits[k] * Math.pow(prime, k);
        }
        if (lvl > 0) {
          for (let k = 0; k < lvl - 1; k++) {
            parentLex = parentLex * prime + digits[k];
          }
        }

        const x = padX + ((lex + 0.5) / count) * usableW;
        const y = levelY[lvl];
        const id = `${lvl}-${lex}`;
        const parentId = lvl === 0 ? null : `${lvl - 1}-${parentLex}`;
        const modX = ((ux % mod) + mod) % mod;
        const modY = ((uy % mod) + mod) % mod;
        const modZ = ((uz % mod) + mod) % mod;

        const node: TreeNode = {
          id,
          level: lvl,
          indexInLevel: lex,
          residue,
          x,
          y,
          parentId,
          label: lvl === 0 ? `Z_${prime}` : `${residue}+${mod}Z_${prime}`,
          hasX: modX === residue,
          hasY: modY === residue,
          hasZ: modZ === residue,
        };
        nodes.push(node);
        nodeMap.set(id, node);
      }
    }

    return { svgW, svgH: 292, levels, levelY, nodes, nodeMap };
  }, [prime, ux, uy, uz]);

  const maxAbsLog2 = Math.max(1, ...rationalData.places.map((p) => Math.abs(p.log2Abs)));

  return (
    <InteractiveLab
      id="lab-padic-ostrowski"
      title="实验 6.1：Ostrowski 赋值天平与 p-进超度量几何"
      subtitle="从实数轴之外的素数赋值出发，亲手验证乘积公式与“一切三角形皆等腰”的超度量树结构。"
      tasks={[
        '在标签 1 中分别点击 7/24 与 2025，观察正负 log₂|x|ᵥ 条形图如何精确抵消至 0。',
        '输入一个分子含高次 2 因子、分母含 3 与 5 的有理数（例如 64/45），确认无穷处与有限素数处的符号分配规律。',
        '切换到标签 2，选定 p=2 或 p=3，尝试修改整数 x, y, z：你能否构造出一个三边互不相等的 p-进三角形？',
      ]}
    >
      {/* Tab Switcher */}
      <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('product')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === 'product'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          1. 有理数赋值与乘积公式 <InlineMath>{String.raw`\prod_v |x|_v = 1`}</InlineMath>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ultrametric')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === 'ultrametric'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          2. 超度量几何与 <InlineMath>{String.raw`p`}</InlineMath>-进嵌套球树
        </button>
      </div>

      {activeTab === 'product' ? (
        <div className="space-y-5">
          {/* Presets + Inputs */}
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-[#FAF8F4] p-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                经典有理数预设
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RATIONAL_PRESETS.map((preset) => {
                  const active =
                    rationalData.num === preset.a && rationalData.den === preset.b && rationalData.sign > 0;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setNumInput(preset.a);
                        setDenInput(preset.b);
                      }}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-blue-600 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-mono font-semibold">{preset.label}</span>
                      <span className="ml-1.5 text-slate-400">({preset.note})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex flex-col text-xs font-medium text-slate-600">
                分子 <InlineMath>{String.raw`a \in \mathbb{Z}\setminus\{0\}`}</InlineMath>
                <input
                  type="number"
                  value={numInput}
                  min={-999999}
                  max={999999}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    if (!Number.isNaN(v) && v !== 0) setNumInput(v);
                  }}
                  className="mt-1 w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>
              <span className="pt-4 font-mono text-lg text-slate-400">/</span>
              <label className="flex flex-col text-xs font-medium text-slate-600">
                分母 <InlineMath>{String.raw`b \in \mathbb{Z}_{>0}`}</InlineMath>
                <input
                  type="number"
                  value={denInput}
                  min={1}
                  max={999999}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    if (!Number.isNaN(v) && v >= 1) setDenInput(v);
                  }}
                  className="mt-1 w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Prime Factorization Summary Banner */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs font-medium text-slate-500">最简分数与素因子分解</div>
              <div className="mt-1.5 overflow-x-auto text-sm">
                <MathTex
                  tex={String.raw`x = ${rationalData.reducedTex} = ${rationalData.factorizationTex}`}
                />
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <div className="text-xs font-medium text-emerald-800">乘积公式验证</div>
              <div className="mt-1.5 text-sm font-semibold text-emerald-900">
                <MathTex tex={String.raw`\prod_v |x|_v = ${rationalData.productVal.toFixed(6)} = 1`} />
              </div>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5">
              <div className="text-xs font-medium text-blue-800">对数守恒总和</div>
              <div className="mt-1.5 text-sm font-semibold text-blue-900">
                <MathTex
                  tex={String.raw`\sum_v \log_2 |x|_v = ${Math.abs(rationalData.log2Sum) < 1e-12 ? '0.000000' : rationalData.log2Sum.toExponential(2)}`}
                />
              </div>
            </div>
          </div>

          {/* Signed Log2 Bar Chart SVG */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-800">
                有符号对数赋值条形图 <InlineMath>{String.raw`\log_2 |x|_v`}</InlineMath>（正项与负项严格抵消）
              </h4>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
                  <InlineMath>{String.raw`\log_2 |x|_v > 0`}</InlineMath>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
                  <InlineMath>{String.raw`\log_2 |x|_v < 0`}</InlineMath>
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 640 ${Math.max(120, rationalData.places.length * 40 + 52)}`}
                className="w-full min-w-[500px]"
                role="img"
                aria-label="Signed log2 absolute values across places of Q"
              >
                {/* Zero Axis */}
                <line
                  x1={320}
                  y1={14}
                  x2={320}
                  y2={rationalData.places.length * 40 + 18}
                  stroke="#94A3B8"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
                <text x={320} y={rationalData.places.length * 40 + 36} textAnchor="middle" fontSize={11} fill="#64748B">
                  0（非活跃素数均落在 0）
                </text>

                {rationalData.places.map((item, idx) => {
                  const y = 22 + idx * 40;
                  const barMaxHalfW = 190;
                  const barW = (Math.abs(item.log2Abs) / maxAbsLog2) * barMaxHalfW;
                  const isPos = item.log2Abs >= 0;
                  const barX = isPos ? 320 : 320 - barW;
                  const fill = item.isArchimedean
                    ? isPos
                      ? '#1D4ED8'
                      : '#B91C1C'
                    : isPos
                      ? '#2563EB'
                      : '#0F766E';

                  return (
                    <g key={item.id}>
                      <text x={14} y={y + 16} fontSize={12} fontWeight={600} fill="#1E293B">
                        {item.isArchimedean ? 'v = ∞ (实绝对值)' : `p = ${item.prime} (v_${item.prime} = ${item.valuation})`}
                      </text>
                      <rect
                        x={barX}
                        y={y + 3}
                        width={Math.max(2, barW)}
                        height={18}
                        rx={4}
                        fill={fill}
                        opacity={0.9}
                      />
                      <text
                        x={isPos ? 320 + Math.max(2, barW) + 8 : 320 - Math.max(2, barW) - 8}
                        y={y + 16}
                        textAnchor={isPos ? 'start' : 'end'}
                        fontSize={11}
                        fontFamily="ui-monospace, SFMono-Regular, monospace"
                        fill="#334155"
                      >
                        {item.log2Abs >= 0 ? '+' : ''}
                        {item.log2Abs.toFixed(3)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Balance Summary Strip */}
            <div className="mt-3 grid gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-700 sm:grid-cols-2">
              <div className="flex items-center justify-between">
                <span>所有正贡献之和：</span>
                <span className="font-mono font-semibold text-blue-700">+{rationalData.posSum.toFixed(4)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>所有负贡献之和：</span>
                <span className="font-mono font-semibold text-emerald-700">−{rationalData.negSum.toFixed(4)}</span>
              </div>
            </div>
          </div>

          {/* Exact Place Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-2 font-semibold">赋值位 <InlineMath>{String.raw`v`}</InlineMath></th>
                  <th className="px-3 py-2 font-semibold">指数 <InlineMath>{String.raw`v_p(x)`}</InlineMath></th>
                  <th className="px-3 py-2 font-semibold">精确绝对值 <InlineMath>{String.raw`|x|_v`}</InlineMath></th>
                  <th className="px-3 py-2 font-semibold">十进制近似</th>
                  <th className="px-3 py-2 font-semibold"><InlineMath>{String.raw`\log_2 |x|_v`}</InlineMath></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {rationalData.places.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 font-medium text-slate-800">
                      <InlineMath>{item.labelTex}</InlineMath>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-700">
                      {item.isArchimedean ? '—' : item.valuation}
                    </td>
                    <td className="px-3 py-2">
                      <InlineMath>{item.absTex}</InlineMath>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-600">
                      {item.absValue < 0.001 ? item.absValue.toExponential(3) : item.absValue.toFixed(5)}
                    </td>
                    <td
                      className={`px-3 py-2 font-mono font-medium ${
                        item.log2Abs >= 0 ? 'text-blue-700' : 'text-emerald-700'
                      }`}
                    >
                      {item.log2Abs >= 0 ? '+' : ''}
                      {item.log2Abs.toFixed(4)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50/70 text-slate-500">
                  <td className="px-3 py-2">其余一切素数 <InlineMath>{String.raw`p \nmid ab`}</InlineMath></td>
                  <td className="px-3 py-2 font-mono">0</td>
                  <td className="px-3 py-2"><InlineMath>{String.raw`1`}</InlineMath></td>
                  <td className="px-3 py-2 font-mono">1.00000</td>
                  <td className="px-3 py-2 font-mono">0.0000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Controls for Tab 2 */}
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-[#FAF8F4] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">选择素数：</span>
                {([2, 3, 5] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePrimeChange(p)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition ${
                      prime === p
                        ? 'bg-blue-700 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    p = {p}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ULTRAMETRIC_PRESETS[prime].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setUx(preset.x);
                      setUy(preset.y);
                      setUz(preset.z);
                    }}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:border-blue-400 hover:text-blue-700"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: 'x', val: ux, set: setUx, color: 'text-blue-700', accent: 'border-blue-300' },
                { label: 'y', val: uy, set: setUy, color: 'text-emerald-700', accent: 'border-emerald-300' },
                { label: 'z', val: uz, set: setUz, color: 'text-rose-700', accent: 'border-rose-300' },
              ].map((ctrl) => (
                <div key={ctrl.label} className={`rounded-lg border ${ctrl.accent} bg-white p-3`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-sm font-bold ${ctrl.color}`}>{ctrl.label} = {ctrl.val}</span>
                    <input
                      type="number"
                      min={0}
                      max={124}
                      value={ctrl.val}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v)) ctrl.set(Math.max(0, Math.min(124, v)));
                      }}
                      className="w-16 rounded border border-slate-300 px-1.5 py-0.5 text-right font-mono text-xs"
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={prime === 2 ? 31 : prime === 3 ? 26 : 49}
                    value={Math.min(ctrl.val, prime === 2 ? 31 : prime === 3 ? 26 : 49)}
                    onChange={(e) => ctrl.set(Number(e.target.value))}
                    className="mt-2 w-full"
                  />
                  <div className="mt-1 overflow-x-auto text-[11px] text-slate-500">
                    {prime} 进制：<InlineMath>{formatBasePTex(ctrl.val, prime, 4)}</InlineMath>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strong Triangle Inequality & Isosceles Verification */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-800">强三角不等式检验</h4>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  {ultrametricData.strictInequalityCheck ? '恒成立 ✓' : '—'}
                </span>
              </div>
              <div className="space-y-2 text-xs text-slate-700 sm:text-sm">
                <div>
                  <MathTex
                    tex={String.raw`|x+y|_{${prime}} = |${ux + uy}|_{${prime}} = ${formatPadicNormTex(ux + uy, prime)} \le \max\!\left(|${ux}|_{${prime}},\, |${uy}|_{${prime}}\right) = \max\!\left(${formatPadicNormTex(ux, prime)},\, ${formatPadicNormTex(uy, prime)}\right)`}
                  />
                </div>
                <p className="rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                  {ultrametricData.distinctNorms ? (
                    <>
                      由于 <InlineMath>{String.raw`|x|_{${prime}} \ne |y|_{${prime}}`}</InlineMath>，强三角不等式自动取到
                      <strong className="text-slate-900">严格等号</strong>：
                      <InlineMath>{String.raw`|x+y|_{${prime}} = \max(|x|_{${prime}}, |y|_{${prime}})`}</InlineMath>！
                    </>
                  ) : (
                    <>
                      此时 <InlineMath>{String.raw`|x|_{${prime}} = |y|_{${prime}}`}</InlineMath>，低位可能进位产生更高次{' '}
                      <InlineMath>{String.raw`${prime}`}</InlineMath> 因子，从而允许{' '}
                      <InlineMath>{String.raw`|x+y|_{${prime}} < \max(|x|_{${prime}}, |y|_{${prime}})`}</InlineMath>。
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-800">三边距离与等腰三角形定理</h4>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                  {ultrametricData.longestCount === 3
                    ? '等边三角形（三边全等）'
                    : '等腰三角形（两最长边相等）'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {[
                  {
                    pair: 'd_p(x,y)',
                    tex: formatPadicNormTex(ux - uy, prime),
                    val: ultrametricData.vxy,
                    isMax: ultrametricData.isMaxXY,
                  },
                  {
                    pair: 'd_p(y,z)',
                    tex: formatPadicNormTex(uy - uz, prime),
                    val: ultrametricData.vyz,
                    isMax: ultrametricData.isMaxYZ,
                  },
                  {
                    pair: 'd_p(x,z)',
                    tex: formatPadicNormTex(ux - uz, prime),
                    val: ultrametricData.vxz,
                    isMax: ultrametricData.isMaxXZ,
                  },
                ].map((side) => (
                  <div
                    key={side.pair}
                    className={`rounded-lg border p-2 ${
                      side.isMax
                        ? 'border-amber-400 bg-amber-50 text-amber-950'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="font-mono text-[11px] font-semibold">
                      {side.pair} {side.isMax ? '★最长' : ''}
                    </div>
                    <div className="mt-1 text-sm">
                      <InlineMath>{side.tex}</InlineMath>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                      v = {side.val === Infinity ? '∞' : side.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* p-adic Nested Ball Tree SVG */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-800">
                <InlineMath>{String.raw`\mathbb{Z}_{${prime}} \supset ${prime}\mathbb{Z}_{${prime}} \supset ${prime}^2\mathbb{Z}_{${prime}}`}</InlineMath>{' '}
                嵌套球树（任意两点的距离由最近公共祖先深度决定）
              </h4>
              <div className="flex items-center gap-3 text-xs font-medium">
                <span className="inline-flex items-center gap-1 text-blue-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> x={ux}
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> y={uy}
                </span>
                <span className="inline-flex items-center gap-1 text-rose-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> z={uz}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${treeGeometry.svgW} ${treeGeometry.svgH}`}
                className="w-full min-w-[520px]"
                role="img"
                aria-label="p-adic nested ball tree"
              >
                {/* Level Guide Labels on Left */}
                {treeGeometry.levelY.map((yPos, lvl) => (
                  <g key={lvl}>
                    <line
                      x1={10}
                      y1={yPos}
                      x2={treeGeometry.svgW - 10}
                      y2={yPos}
                      stroke="#F1F5F9"
                      strokeWidth={1}
                    />
                    <text x={8} y={yPos - 6} fontSize={10} fill="#94A3B8" fontFamily="ui-monospace, monospace">
                      r={lvl === 0 ? '1' : `${prime}^-${lvl}`}
                    </text>
                  </g>
                ))}

                {/* Edges */}
                {treeGeometry.nodes.map((node) => {
                  if (!node.parentId) return null;
                  const parent = treeGeometry.nodeMap.get(node.parentId);
                  if (!parent) return null;
                  const activeCount = [node.hasX, node.hasY, node.hasZ].filter(Boolean).length;
                  let stroke = '#CBD5E1';
                  let strokeWidth = 1.2;
                  if (activeCount >= 2) {
                    stroke = '#B45309';
                    strokeWidth = 3;
                  } else if (node.hasX) {
                    stroke = '#1D4ED8';
                    strokeWidth = 2.4;
                  } else if (node.hasY) {
                    stroke = '#0F766E';
                    strokeWidth = 2.4;
                  } else if (node.hasZ) {
                    stroke = '#BE123C';
                    strokeWidth = 2.4;
                  }
                  return (
                    <line
                      key={`edge-${node.id}`}
                      x1={parent.x}
                      y1={parent.y}
                      x2={node.x}
                      y2={node.y}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                    />
                  );
                })}

                {/* Nodes */}
                {treeGeometry.nodes.map((node) => {
                  const isLeaf = node.level === treeGeometry.levels;
                  const activeCount = [node.hasX, node.hasY, node.hasZ].filter(Boolean).length;
                  const r = prime === 5 && isLeaf ? (activeCount > 0 ? 6 : 3.5) : activeCount > 0 ? 7.5 : 5;
                  let fill = '#FFFFFF';
                  let stroke = '#94A3B8';
                  if (activeCount >= 2) {
                    fill = '#FEF3C7';
                    stroke = '#B45309';
                  } else if (node.hasX) {
                    fill = '#DBEAFE';
                    stroke = '#1D4ED8';
                  } else if (node.hasY) {
                    fill = '#CCFBF1';
                    stroke = '#0F766E';
                  } else if (node.hasZ) {
                    fill = '#FFE4E6';
                    stroke = '#BE123C';
                  }

                  const showLabel =
                    node.level === 0 ||
                    node.level === 1 ||
                    (prime !== 5 && isLeaf) ||
                    (prime === 5 && isLeaf && activeCount > 0);

                  const tags: string[] = [];
                  if (isLeaf && node.hasX) tags.push('x');
                  if (isLeaf && node.hasY) tags.push('y');
                  if (isLeaf && node.hasZ) tags.push('z');

                  return (
                    <g key={`node-${node.id}`}>
                      <circle cx={node.x} cy={node.y} r={r} fill={fill} stroke={stroke} strokeWidth={2} />
                      {showLabel && (
                        <text
                          x={node.x}
                          y={node.level === 0 ? node.y - 12 : isLeaf ? node.y + 18 : node.y - 10}
                          textAnchor="middle"
                          fontSize={node.level === 0 ? 12 : 10}
                          fontWeight={activeCount > 0 || node.level === 0 ? 700 : 400}
                          fill={activeCount > 0 ? '#0F172A' : '#64748B'}
                          fontFamily="ui-monospace, monospace"
                        >
                          {node.level === 0
                            ? `Z_${prime}`
                            : node.level === 1
                              ? `≡${node.residue} (mod ${prime})`
                              : `≡${node.residue}`}
                        </text>
                      )}
                      {tags.length > 0 && (
                        <text
                          x={node.x}
                          y={node.y + 32}
                          textAnchor="middle"
                          fontSize={11}
                          fontWeight={700}
                          fill="#1E293B"
                        >
                          [{tags.join(',')}]
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              <strong>几何洞察：</strong>在树上，任意两个叶节点 <InlineMath>{String.raw`u, v`}</InlineMath> 的{' '}
              <InlineMath>{String.raw`p`}</InlineMath>-进距离严格等于{' '}
              <InlineMath>{String.raw`p^{-\operatorname{depth}(\operatorname{LCA}(u,v))}`}</InlineMath>
              （若在当前深度之后才分岔，则距离更小）。任意三个叶节点必然有两条路径在<strong>较浅</strong>的公共祖先处分叉，因此三条边中必有两条最长的边长度完全相等！
            </p>
          </div>
        </div>
      )}
    </InteractiveLab>
  );
}

/* ============================================================================
 * Lab 6.2: FieldTraceMatrixLab (id="lab-field-trace-matrix")
 * ============================================================================ */

interface QuadFieldMeta {
  D: number;
  nameTex: string;
  okTex: string;
  signatureText: string;
  presets: { label: string; aNum: number; aDen: number; bNum: number; bDen: number; tag: string }[];
}

const QUAD_FIELDS: QuadFieldMeta[] = [
  {
    D: 2,
    nameTex: String.raw`\mathbb{Q}(\sqrt{2})`,
    okTex: String.raw`\mathbb{Z}[\sqrt{2}]`,
    signatureText: '实二次域（2 个实嵌入）',
    presets: [
      { label: '1 + √2 (基本单位)', aNum: 1, aDen: 1, bNum: 1, bDen: 1, tag: 'N = -1' },
      { label: '3 + 2√2', aNum: 3, aDen: 1, bNum: 2, bDen: 1, tag: 'N = 1' },
      { label: '3/2 - √2', aNum: 3, aDen: 2, bNum: -1, bDen: 1, tag: '非代数整数' },
    ],
  },
  {
    D: 3,
    nameTex: String.raw`\mathbb{Q}(\sqrt{3})`,
    okTex: String.raw`\mathbb{Z}[\sqrt{3}]`,
    signatureText: '实二次域（2 个实嵌入）',
    presets: [
      { label: '2 + √3 (基本单位)', aNum: 2, aDen: 1, bNum: 1, bDen: 1, tag: 'N = 1' },
      { label: '1 + 2√3', aNum: 1, aDen: 1, bNum: 2, bDen: 1, tag: 'N = -11' },
      { label: '1/2 + (1/2)√3', aNum: 1, aDen: 2, bNum: 1, bDen: 2, tag: '非代数整数' },
    ],
  },
  {
    D: 5,
    nameTex: String.raw`\mathbb{Q}(\sqrt{5})`,
    okTex: String.raw`\mathbb{Z}\!\left[\tfrac{1+\sqrt{5}}{2}\right]`,
    signatureText: '实二次域（D ≡ 1 mod 4）',
    presets: [
      { label: '(1+√5)/2 (黄金比 φ)', aNum: 1, aDen: 2, bNum: 1, bDen: 2, tag: 'Tr=1, N=-1 ∈ Z!' },
      { label: '3/2 + (1/2)√5 (φ²)', aNum: 3, aDen: 2, bNum: 1, bDen: 2, tag: 'Tr=3, N=1' },
      { label: '1 + √5', aNum: 1, aDen: 1, bNum: 1, bDen: 1, tag: 'Tr=2, N=-4' },
    ],
  },
  {
    D: -1,
    nameTex: String.raw`\mathbb{Q}(i)`,
    okTex: String.raw`\mathbb{Z}[i]`,
    signatureText: '虚二次域（1 对共轭复嵌入）',
    presets: [
      { label: '2 + i (分裂 5)', aNum: 2, aDen: 1, bNum: 1, bDen: 1, tag: 'Tr=4, N=5' },
      { label: '1 + i (分歧 2)', aNum: 1, aDen: 1, bNum: 1, bDen: 1, tag: 'Tr=2, N=2' },
      { label: 'i (4次单位根)', aNum: 0, aDen: 1, bNum: 1, bDen: 1, tag: 'Tr=0, N=1' },
    ],
  },
  {
    D: -3,
    nameTex: String.raw`\mathbb{Q}(\sqrt{-3})`,
    okTex: String.raw`\mathbb{Z}\!\left[\tfrac{1+\sqrt{-3}}{2}\right]`,
    signatureText: '虚二次域（D ≡ 1 mod 4）',
    presets: [
      { label: '(-1+√-3)/2 (单位根 ω)', aNum: -1, aDen: 2, bNum: 1, bDen: 2, tag: 'Tr=-1, N=1 ∈ Z!' },
      { label: '1/2 + (1/2)√-3', aNum: 1, aDen: 2, bNum: 1, bDen: 2, tag: 'Tr=1, N=1' },
      { label: '2 + √-3', aNum: 2, aDen: 1, bNum: 1, bDen: 1, tag: 'Tr=4, N=7' },
    ],
  },
];

function reduceFrac(n: number, d: number): { n: number; d: number } {
  const safeD = d === 0 ? 1 : d;
  const sign = safeD < 0 ? -1 : 1;
  const nn = n * sign;
  const dd = Math.abs(safeD);
  const g = gcdInt(nn, dd);
  return { n: Math.trunc(nn / g), d: Math.trunc(dd / g) };
}

function fracTex(n: number, d: number): string {
  const r = reduceFrac(n, d);
  if (r.n === 0) return '0';
  if (r.d === 1) return `${r.n}`;
  return r.n < 0 ? String.raw`-\frac{${-r.n}}{${r.d}}` : String.raw`\frac{${r.n}}{${r.d}}`;
}

function signedFracTermTex(n: number, d: number, suffix: string): string {
  const r = reduceFrac(n, d);
  if (r.n === 0) return '';
  const sign = r.n < 0 ? ' - ' : ' + ';
  const absN = Math.abs(r.n);
  if (r.d === 1 && absN === 1) return `${sign}${suffix}`;
  if (r.d === 1) return `${sign}${absN}${suffix}`;
  return String.raw`${sign}\frac{${absN}}{${r.d}}${suffix}`;
}

export function FieldTraceMatrixLab() {
  const [selectedD, setSelectedD] = useState<number>(5);
  const [aNum, setANum] = useState<number>(1);
  const [aDen, setADen] = useState<number>(2);
  const [bNum, setBNum] = useState<number>(1);
  const [bDen, setBDen] = useState<number>(2);

  const fieldMeta = useMemo(
    () => QUAD_FIELDS.find((f) => f.D === selectedD) ?? QUAD_FIELDS[0],
    [selectedD],
  );

  const handleFieldChange = (D: number) => {
    setSelectedD(D);
    const meta = QUAD_FIELDS.find((f) => f.D === D) ?? QUAD_FIELDS[0];
    const p = meta.presets[0];
    setANum(p.aNum);
    setADen(p.aDen);
    setBNum(p.bNum);
    setBDen(p.bDen);
  };

  const algebra = useMemo(() => {
    const aR = reduceFrac(aNum, aDen);
    const bR = reduceFrac(bNum, bDen);
    const bDR = reduceFrac(bR.n * selectedD, bR.d);

    // Trace = 2a
    const trR = reduceFrac(2 * aR.n, aR.d);
    // Norm = a^2 - b^2 * D
    const normNum = aR.n * aR.n * bR.d * bR.d - bR.n * bR.n * selectedD * aR.d * aR.d;
    const normDen = aR.d * aR.d * bR.d * bR.d;
    const normR = reduceFrac(normNum, normDen);

    const aVal = aR.n / aR.d;
    const bVal = bR.n / bR.d;
    const isReal = selectedD > 0;
    const sqrtAbsD = Math.sqrt(Math.abs(selectedD));

    // Embeddings in C
    const sigma1 = isReal
      ? { re: aVal + bVal * sqrtAbsD, im: 0 }
      : { re: aVal, im: bVal * sqrtAbsD };
    const sigma2 = isReal
      ? { re: aVal - bVal * sqrtAbsD, im: 0 }
      : { re: aVal, im: -bVal * sqrtAbsD };

    const isAlgInt = trR.d === 1 && normR.d === 1;
    const isUnit = isAlgInt && (normR.n === 1 || normR.n === -1);

    const rootTex = selectedD === -1 ? 'i' : String.raw`\sqrt{${selectedD}}`;
    const alphaTex =
      bR.n === 0
        ? fracTex(aR.n, aR.d)
        : aR.n === 0
          ? `${bR.n < 0 ? '-' : ''}${Math.abs(bR.n) === 1 && bR.d === 1 ? '' : fracTex(Math.abs(bR.n), bR.d)}${rootTex}`
          : `${fracTex(aR.n, aR.d)}${signedFracTermTex(bR.n, bR.d, rootTex)}`;

    const sigma2Tex =
      bR.n === 0
        ? fracTex(aR.n, aR.d)
        : aR.n === 0
          ? `${-bR.n < 0 ? '-' : ''}${Math.abs(bR.n) === 1 && bR.d === 1 ? '' : fracTex(Math.abs(bR.n), bR.d)}${rootTex}`
          : `${fracTex(aR.n, aR.d)}${signedFracTermTex(-bR.n, bR.d, rootTex)}`;

    const matrixTex = String.raw`M_\alpha = \begin{pmatrix} ${fracTex(aR.n, aR.d)} & ${fracTex(bDR.n, bDR.d)} \\ ${fracTex(bR.n, bR.d)} & ${fracTex(aR.n, aR.d)} \end{pmatrix}`;

    // Characteristic polynomial: lambda^2 - Tr * lambda + Norm
    const trTerm =
      trR.n === 0
        ? ''
        : trR.n > 0
          ? String.raw` - ${trR.n === 1 && trR.d === 1 ? '' : fracTex(trR.n, trR.d)}\lambda`
          : String.raw` + ${-trR.n === 1 && trR.d === 1 ? '' : fracTex(-trR.n, trR.d)}\lambda`;
    const normTerm =
      normR.n === 0
        ? ''
        : normR.n > 0
          ? String.raw` + ${fracTex(normR.n, normR.d)}`
          : String.raw` - ${fracTex(-normR.n, normR.d)}`;
    const charPolyTex = String.raw`\det(\lambda I - M_\alpha) = \lambda^2${trTerm}${normTerm}`;

    return {
      aR,
      bR,
      bDR,
      trR,
      normR,
      aVal,
      bVal,
      isReal,
      sigma1,
      sigma2,
      isAlgInt,
      isUnit,
      rootTex,
      alphaTex,
      sigma2Tex,
      matrixTex,
      charPolyTex,
    };
  }, [aNum, aDen, bNum, bDen, selectedD]);

  // SVG Complex plane plot bounds
  const plotScale = useMemo(() => {
    const maxCoord = Math.max(
      2.5,
      Math.abs(algebra.sigma1.re),
      Math.abs(algebra.sigma2.re),
      Math.abs(algebra.sigma1.im),
      Math.hypot(algebra.sigma1.re, algebra.sigma1.im),
      Math.abs(2 * algebra.aVal),
    );
    const bound = Math.ceil(maxCoord * 1.25);
    const cx = 190;
    const cy = 140;
    const pxPerUnit = 112 / bound;
    return { bound, cx, cy, pxPerUnit };
  }, [algebra]);

  const toSvgX = (re: number) => plotScale.cx + re * plotScale.pxPerUnit;
  const toSvgY = (im: number) => plotScale.cy - im * plotScale.pxPerUnit;

  return (
    <InteractiveLab
      id="lab-field-trace-matrix"
      title="实验 6.2：数域的线性代数——乘法算子矩阵、特征值与域迹/域范数"
      subtitle="在二次域 K = Q(√D) 中，元素乘法 m_α(x) = αx 就是一个 2×2 有理矩阵：特征值即 Galois 嵌入，迹与行列式即域迹与域范数。"
      tasks={[
        '在 D = 5 下选择黄金分割数 φ = (1+√5)/2：尽管它在基 {1, √5} 下含有分母 2，观察为何 Tr(φ)=1、N(φ)=-1 全为整数（故 φ ∈ O_K^×）。',
        '对比实二次域（D > 0）与虚二次域（D < 0）在复平面上的两个嵌入 σ₁(α), σ₂(α)：观察虚部如何在求和 Tr = σ₁ + σ₂ 中精确抵消。',
        '修改 a 与 b，验证行列式 det(M_α) = a² - b²D 恒等于 σ₁(α)·σ₂(α)，且在虚二次域中等于 |σ₁(α)|²。',
      ]}
    >
      <div className="space-y-5">
        {/* Field Selector + Presets */}
        <div className="rounded-xl border border-slate-200 bg-[#FAF8F4] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-slate-600">选择无平方因子 D：</span>
              {QUAD_FIELDS.map((f) => (
                <button
                  key={f.D}
                  type="button"
                  onClick={() => handleFieldChange(f.D)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    selectedD === f.D
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <InlineMath>{f.nameTex}</InlineMath>
                </button>
              ))}
            </div>
            <div className="text-xs text-slate-600">
              {fieldMeta.signatureText} · 整数环{' '}
              <InlineMath>{String.raw`\mathcal{O}_K = ${fieldMeta.okTex}`}</InlineMath>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">典型元素：</span>
            {fieldMeta.presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setANum(p.aNum);
                  setADen(p.aDen);
                  setBNum(p.bNum);
                  setBDen(p.bDen);
                }}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:border-blue-400 hover:text-blue-700"
              >
                <span className="font-mono font-semibold">{p.label}</span>
                <span className="ml-1 text-slate-400">[{p.tag}]</span>
              </button>
            ))}
          </div>

          {/* Exact Rational Controls for a and b */}
          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>
                  有理系数 <InlineMath>{String.raw`a = ${fracTex(algebra.aR.n, algebra.aR.d)}`}</InlineMath>
                </span>
                <span className="font-mono text-slate-400">≈ {algebra.aVal.toFixed(3)}</span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1 text-xs text-slate-600">
                  分子
                  <input
                    type="number"
                    min={-12}
                    max={12}
                    value={aNum}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      if (!Number.isNaN(v)) setANum(Math.max(-12, Math.min(12, v)));
                    }}
                    className="w-16 rounded border border-slate-300 px-2 py-1 font-mono text-xs"
                  />
                </label>
                <span className="text-slate-400">/</span>
                <label className="flex items-center gap-1 text-xs text-slate-600">
                  分母
                  <select
                    value={aDen}
                    onChange={(e) => setADen(Number(e.target.value))}
                    className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs"
                  >
                    {[1, 2, 3, 4].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>
                  根式系数 <InlineMath>{String.raw`b = ${fracTex(algebra.bR.n, algebra.bR.d)}`}</InlineMath>
                </span>
                <span className="font-mono text-slate-400">≈ {algebra.bVal.toFixed(3)}</span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1 text-xs text-slate-600">
                  分子
                  <input
                    type="number"
                    min={-12}
                    max={12}
                    value={bNum}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      if (!Number.isNaN(v)) setBNum(Math.max(-12, Math.min(12, v)));
                    }}
                    className="w-16 rounded border border-slate-300 px-2 py-1 font-mono text-xs"
                  />
                </label>
                <span className="text-slate-400">/</span>
                <label className="flex items-center gap-1 text-xs text-slate-600">
                  分母
                  <select
                    value={bDen}
                    onChange={(e) => setBDen(Number(e.target.value))}
                    className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs"
                  >
                    {[1, 2, 3, 4].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Algebraic Matrix + Geometric Embedding View */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left: Exact Linear Algebra Dictionary */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-800">
                乘法线性算子 <InlineMath>{String.raw`m_\alpha : x \mapsto \alpha x`}</InlineMath>（基{' '}
                <InlineMath>{String.raw`\{1,\, ${algebra.rootTex}\}`}</InlineMath>）
              </h4>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  algebra.isUnit
                    ? 'bg-emerald-100 text-emerald-800'
                    : algebra.isAlgInt
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800'
                }`}
              >
                {algebra.isUnit
                  ? '代数整数且为可逆单位 (∈ O_K×)'
                  : algebra.isAlgInt
                    ? '代数整数 (∈ O_K)'
                    : '一般数域元素 (∉ O_K)'}
              </span>
            </div>

            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700 space-y-1.5">
              <div>
                <InlineMath>{String.raw`\alpha = ${algebra.alphaTex}`}</InlineMath> 作用在基向量上：
              </div>
              <div className="overflow-x-auto pl-2">
                <MathTex
                  tex={String.raw`m_\alpha(1) = ${fracTex(algebra.aR.n, algebra.aR.d)}\cdot 1 + ${fracTex(algebra.bR.n, algebra.bR.d)}\cdot ${algebra.rootTex},\qquad m_\alpha(${algebra.rootTex}) = ${fracTex(algebra.bDR.n, algebra.bDR.d)}\cdot 1 + ${fracTex(algebra.aR.n, algebra.aR.d)}\cdot ${algebra.rootTex}`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 rounded-lg border border-slate-100 bg-[#FAF8F4] px-3 py-2.5 overflow-x-auto">
              <MathTex display tex={algebra.matrixTex} />
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="overflow-x-auto rounded-lg border border-slate-100 px-3 py-2">
                <span className="font-semibold text-slate-600">特征多项式：</span>
                <MathTex tex={algebra.charPolyTex} />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                  <div className="text-xs font-semibold text-blue-900">域迹 = 矩阵迹 = 嵌入之和</div>
                  <div className="mt-1 overflow-x-auto text-sm">
                    <MathTex
                      tex={String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) = \operatorname{tr}(M_\alpha) = \sigma_1(\alpha)+\sigma_2(\alpha) = ${fracTex(algebra.trR.n, algebra.trR.d)}`}
                    />
                  </div>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                  <div className="text-xs font-semibold text-emerald-900">域范数 = 行列式 = 嵌入之积</div>
                  <div className="mt-1 overflow-x-auto text-sm">
                    <MathTex
                      tex={String.raw`N_{K/\mathbb{Q}}(\alpha) = \det(M_\alpha) = \sigma_1(\alpha)\sigma_2(\alpha) = ${fracTex(algebra.normR.n, algebra.normR.d)}`}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 overflow-x-auto">
                <span className="font-semibold text-slate-700">两个 Galois 嵌入（特征值）：</span>
                <MathTex
                  tex={String.raw`\sigma_1(\alpha) = ${algebra.alphaTex},\qquad \sigma_2(\alpha) = ${algebra.sigma2Tex}`}
                />
              </div>
            </div>
          </div>

          {/* Right: Complex Plane Embedding Plot */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 lg:col-span-5">
            <div>
              <h4 className="mb-1 text-sm font-semibold text-slate-800">
                复平面 <InlineMath>{String.raw`\mathbb{C}`}</InlineMath> 中的嵌入几何
              </h4>
              <p className="mb-3 text-xs text-slate-500">
                {algebra.isReal
                  ? '实二次域：两嵌入落在实轴上，关于中点 a 对称。'
                  : '虚二次域：两嵌入关于实轴共轭对称，虚部相加精确抵消。'}
              </p>
            </div>

            <svg
              viewBox="0 0 380 280"
              className="w-full"
              role="img"
              aria-label="Galois embeddings in the complex plane"
            >
              {/* Grid axes */}
              <line x1={24} y1={plotScale.cy} x2={356} y2={plotScale.cy} stroke="#CBD5E1" strokeWidth={1.5} />
              <line x1={plotScale.cx} y1={18} x2={plotScale.cx} y2={262} stroke="#CBD5E1" strokeWidth={1.5} />
              <text x={352} y={plotScale.cy - 6} textAnchor="end" fontSize={10} fill="#64748B">
                Re
              </text>
              <text x={plotScale.cx + 6} y={24} fontSize={10} fill="#64748B">
                Im
              </text>

              {/* Imaginary case: modulus circle sqrt(N) */}
              {!algebra.isReal && algebra.normR.n > 0 && (
                <circle
                  cx={plotScale.cx}
                  cy={plotScale.cy}
                  r={Math.sqrt(algebra.normR.n / algebra.normR.d) * plotScale.pxPerUnit}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth={1}
                  strokeDasharray="4 3"
                  opacity={0.55}
                />
              )}

              {/* Segment connecting sigma1 and sigma2 */}
              <line
                x1={toSvgX(algebra.sigma1.re)}
                y1={toSvgY(algebra.sigma1.im)}
                x2={toSvgX(algebra.sigma2.re)}
                y2={toSvgY(algebra.sigma2.im)}
                stroke="#94A3B8"
                strokeWidth={1.5}
                strokeDasharray="3 3"
              />

              {/* Vectors from origin */}
              <line
                x1={plotScale.cx}
                y1={plotScale.cy}
                x2={toSvgX(algebra.sigma1.re)}
                y2={toSvgY(algebra.sigma1.im)}
                stroke="#1D4ED8"
                strokeWidth={2}
              />
              <line
                x1={plotScale.cx}
                y1={plotScale.cy}
                x2={toSvgX(algebra.sigma2.re)}
                y2={toSvgY(algebra.sigma2.im)}
                stroke="#B91C1C"
                strokeWidth={2}
              />

              {/* Trace vector 2a on real axis */}
              <line
                x1={plotScale.cx}
                y1={plotScale.cy}
                x2={toSvgX(2 * algebra.aVal)}
                y2={plotScale.cy}
                stroke="#0F766E"
                strokeWidth={3.5}
                opacity={0.7}
              />

              {/* Midpoint a */}
              <circle cx={toSvgX(algebra.aVal)} cy={plotScale.cy} r={4} fill="#FFFFFF" stroke="#475569" strokeWidth={1.8} />

              {/* Trace point 2a */}
              <circle cx={toSvgX(2 * algebra.aVal)} cy={plotScale.cy} r={5.5} fill="#0F766E" />
              <text
                x={toSvgX(2 * algebra.aVal)}
                y={plotScale.cy + 24}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={700}
                fill="#0F766E"
                stroke="#FFFFFF"
                strokeWidth={3}
                paintOrder="stroke"
              >
                Tr = {(2 * algebra.aVal).toFixed(2)}
              </text>

              {/* Sigma 1 & Sigma 2 points */}
              <circle cx={toSvgX(algebra.sigma1.re)} cy={toSvgY(algebra.sigma1.im)} r={6} fill="#1D4ED8" />
              <text
                x={algebra.isReal ? toSvgX(algebra.sigma1.re) : toSvgX(algebra.sigma1.re) + 9}
                y={algebra.isReal ? plotScale.cy - 14 : toSvgY(algebra.sigma1.im) - 8}
                textAnchor={algebra.isReal ? 'middle' : 'start'}
                fontSize={11}
                fontWeight={700}
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth={3}
                paintOrder="stroke"
              >
                σ₁(α)
              </text>

              <circle cx={toSvgX(algebra.sigma2.re)} cy={toSvgY(algebra.sigma2.im)} r={6} fill="#B91C1C" />
              <text
                x={algebra.isReal ? toSvgX(algebra.sigma2.re) : toSvgX(algebra.sigma2.re) + 9}
                y={algebra.isReal ? plotScale.cy - 14 : toSvgY(algebra.sigma2.im) + 14}
                textAnchor={algebra.isReal ? 'middle' : 'start'}
                fontSize={11}
                fontWeight={700}
                fill="#B91C1C"
                stroke="#FFFFFF"
                strokeWidth={3}
                paintOrder="stroke"
              >
                σ₂(α)
              </text>
            </svg>

            <div className="mt-2 rounded-lg bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600">
              <strong className="text-slate-800">通向第 7 章的伏笔：</strong>
              无论每个嵌入 <InlineMath>{String.raw`\sigma_j(\alpha)`}</InlineMath> 本身是无理数还是复数，所有嵌入之和{' '}
              <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha)`}</InlineMath> 总落回{' '}
              <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>（若 <InlineMath>{String.raw`\alpha\in\mathcal{O}_K`}</InlineMath>{' '}
              更落入 <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath>）！
            </div>
          </div>
        </div>
      </div>
    </InteractiveLab>
  );
}
