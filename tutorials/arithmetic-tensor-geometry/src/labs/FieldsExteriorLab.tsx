import { useMemo, useRef, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath, BlockMath } from '../components/MathTex';

const MODULI = [2, 3, 4, 5, 6, 7, 8, 11] as const;

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return false;
  }
  return true;
}

// Extended Euclidean algorithm returning { g, s, t } with s*a + t*m = g
function extGcd(a: number, m: number): { g: number; s: number; t: number } {
  let oldR = a;
  let r = m;
  let oldS = 1;
  let s = 0;
  let oldT = 0;
  let t = 1;
  while (r !== 0) {
    const q = Math.floor(oldR / r);
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
    [oldT, t] = [t, oldT - q * t];
  }
  return { g: oldR, s: oldS, t: oldT };
}

function modPos(x: number, m: number): number {
  return ((x % m) + m) % m;
}

// ---------- Exterior algebra Λ*(ℝ³) helpers ----------
interface Blade {
  id: string;
  indices: number[]; // strictly sorted subset of {1,2,3}
  degree: number;
  tex: string;
  label: string;
}

const BASIS_BLADES: Blade[] = [
  { id: '1', indices: [], degree: 0, tex: String.raw`1`, label: '1' },
  { id: 'e1', indices: [1], degree: 1, tex: String.raw`e_1`, label: 'e₁' },
  { id: 'e2', indices: [2], degree: 1, tex: String.raw`e_2`, label: 'e₂' },
  { id: 'e3', indices: [3], degree: 1, tex: String.raw`e_3`, label: 'e₃' },
  { id: 'e12', indices: [1, 2], degree: 2, tex: String.raw`e_1 \wedge e_2`, label: 'e₁∧e₂' },
  { id: 'e13', indices: [1, 3], degree: 2, tex: String.raw`e_1 \wedge e_3`, label: 'e₁∧e₃' },
  { id: 'e23', indices: [2, 3], degree: 2, tex: String.raw`e_2 \wedge e_3`, label: 'e₂∧e₃' },
  {
    id: 'e123',
    indices: [1, 2, 3],
    degree: 3,
    tex: String.raw`e_1 \wedge e_2 \wedge e_3`,
    label: 'e₁∧e₂∧e₃',
  },
];

interface SignedBlade {
  coeff: number; // -1, 0, or +1
  indices: number[];
}

function bladeTex(indices: number[]): string {
  if (indices.length === 0) return '1';
  return indices.map((k) => `e_${k}`).join(String.raw` \wedge `);
}

function signedBladeTex(sb: SignedBlade): string {
  if (sb.coeff === 0) return '0';
  const base = bladeTex(sb.indices);
  if (sb.coeff === 1) return base;
  if (sb.coeff === -1) return `-${base}`;
  return `${sb.coeff}\\,${base}`;
}

function applyL(i: number, sb: SignedBlade): { result: SignedBlade; crosses: number; note: string } {
  if (sb.coeff === 0) {
    return {
      result: { coeff: 0, indices: [] },
      crosses: 0,
      note: '输入已是 0，保持为 0。',
    };
  }
  if (sb.indices.includes(i)) {
    return {
      result: { coeff: 0, indices: [] },
      crosses: 0,
      note: `基中已含 e_${i}，由反对称性 e_${i} ∧ e_${i} = 0 立即归零。`,
    };
  }
  const crosses = sb.indices.filter((k) => k < i).length;
  const sign = crosses % 2 === 0 ? 1 : -1;
  const nextIndices = [...sb.indices, i].sort((a, b) => a - b);
  return {
    result: { coeff: sb.coeff * sign, indices: nextIndices },
    crosses,
    note:
      crosses === 0
        ? `在最左端楔入 e_${i}，无需跨过更小指标，符号 ×(+1)。`
        : `将 e_${i} 移入升序位置需跨过 ${crosses} 个更小指标，产生符号 (-1)^${crosses} = ${sign > 0 ? '+1' : '-1'}。`,
  };
}

function applyD(j: number, sb: SignedBlade): { result: SignedBlade; crosses: number; note: string } {
  if (sb.coeff === 0) {
    return {
      result: { coeff: 0, indices: [] },
      crosses: 0,
      note: '输入已是 0，保持为 0。',
    };
  }
  const pos = sb.indices.indexOf(j);
  if (pos === -1) {
    return {
      result: { coeff: 0, indices: [] },
      crosses: 0,
      note: `基中不含 e_${j}，内收缩算子 D_${j} 作用结果为 0。`,
    };
  }
  const sign = pos % 2 === 0 ? 1 : -1;
  const nextIndices = sb.indices.filter((k) => k !== j);
  return {
    result: { coeff: sb.coeff * sign, indices: nextIndices },
    crosses: pos,
    note:
      pos === 0
        ? `e_${j} 恰在首位（前有 0 个因子），消去 e_${j} 后符号 ×(+1)。`
        : `将 e_${j} 移至首位消去需跨过前方 ${pos} 个因子，产生符号 (-1)^${pos} = ${sign > 0 ? '+1' : '-1'}。`,
  };
}

function addSignedBlades(a: SignedBlade, b: SignedBlade): SignedBlade {
  if (a.coeff === 0) return b;
  if (b.coeff === 0) return a;
  if (
    a.indices.length === b.indices.length &&
    a.indices.every((v, idx) => v === b.indices[idx])
  ) {
    const sum = a.coeff + b.coeff;
    return sum === 0 ? { coeff: 0, indices: [] } : { coeff: sum, indices: a.indices };
  }
  return a;
}

function fmtNum(v: number): string {
  const cleaned = Math.abs(v) < 1e-9 ? 0 : v;
  return cleaned.toFixed(2).replace(/\.?0+$/, '') || '0';
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function FieldsExteriorLab() {
  const [activeTab, setActiveTab] = useState<'fields' | 'exterior'>('fields');

  // Tab 1 state: Finite fields vs Z/mZ
  const [modulus, setModulus] = useState<number>(6);
  const [selectedA, setSelectedA] = useState<number>(2);
  const [rhsB, setRhsB] = useState<number>(1);

  // Tab 2A state: 2D Wedge product u ∧ v
  const [vecU, setVecU] = useState<[number, number]>([2, 0.5]);
  const [vecV, setVecV] = useState<[number, number]>([0.5, 2]);
  const [collinearCycle, setCollinearCycle] = useState<number>(0);
  const [dragTarget, setDragTarget] = useState<'u' | 'v' | null>(null);
  const wedgeSvgRef = useRef<SVGSVGElement | null>(null);

  // Tab 2B state: Anticommutator on Λ*(ℝ³)
  const [bladeId, setBladeId] = useState<string>('e23');
  const [idxI, setIdxI] = useState<number>(1);
  const [idxJ, setIdxJ] = useState<number>(2);

  // ---- Tab 1 computations ----
  const safeA = selectedA >= modulus ? 1 : selectedA;
  const safeB = rhsB >= modulus ? 1 : rhsB;
  const modulusIsPrime = isPrime(modulus);

  const zeroDivisorPairs = useMemo(() => {
    const pairs: [number, number][] = [];
    for (let a = 1; a < modulus; a++) {
      for (let b = a; b < modulus; b++) {
        if ((a * b) % modulus === 0) {
          pairs.push([a, b]);
        }
      }
    }
    return pairs;
  }, [modulus]);

  const elementInfo = useMemo(() => {
    if (safeA === 0) {
      return {
        gcd: modulus,
        hasInverse: false,
        inv: null as number | null,
        bezoutS: 0,
        bezoutT: 1,
        zeroPartner: null as number | null,
      };
    }
    const { g, s, t } = extGcd(safeA, modulus);
    if (g === 1) {
      const inv = modPos(s, modulus);
      return {
        gcd: 1,
        hasInverse: true,
        inv,
        bezoutS: s,
        bezoutT: t,
        zeroPartner: null as number | null,
      };
    }
    return {
      gcd: g,
      hasInverse: false,
      inv: null as number | null,
      bezoutS: s,
      bezoutT: t,
      zeroPartner: modulus / g,
    };
  }, [safeA, modulus]);

  const handleSelectModulus = (m: number) => {
    setModulus(m);
    if (selectedA >= m) setSelectedA(Math.min(2, m - 1));
    if (rhsB >= m) setRhsB(1);
  };

  // ---- Tab 2A computations ----
  const wedgeVal = vecU[0] * vecV[1] - vecU[1] * vecV[0];
  const isPos = wedgeVal > 1e-6;
  const isNeg = wedgeVal < -1e-6;
  const isZero = !isPos && !isNeg;

  const W_SIZE = 320;
  const W_HALF = W_SIZE / 2;
  const W_RANGE = 4;
  const wScale = (W_HALF - 18) / W_RANGE;
  const toWX = (x: number) => W_HALF + x * wScale;
  const toWY = (y: number) => W_HALF - y * wScale;

  const updateVectorFromPointer = (target: 'u' | 'v', clientX: number, clientY: number) => {
    const svg = wedgeSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * W_SIZE;
    const sy = ((clientY - rect.top) / rect.height) * W_SIZE;
    const wx = Math.round(((sx - W_HALF) / wScale) * 2) / 2;
    const wy = Math.round(((W_HALF - sy) / wScale) * 2) / 2;
    const next: [number, number] = [clamp(wx, -3.5, 3.5), clamp(wy, -3.5, 3.5)];
    if (target === 'u') setVecU(next);
    else setVecV(next);
  };

  const makeCollinear = () => {
    const factors = [1.5, -1, 1];
    const c = factors[collinearCycle % factors.length];
    setCollinearCycle((k) => k + 1);
    const baseU: [number, number] =
      Math.hypot(vecU[0], vecU[1]) < 0.25 ? [2, 1] : vecU;
    if (Math.hypot(vecU[0], vecU[1]) < 0.25) setVecU(baseU);
    setVecV([
      clamp(Math.round(baseU[0] * c * 2) / 2, -3.5, 3.5),
      clamp(Math.round(baseU[1] * c * 2) / 2, -3.5, 3.5),
    ]);
  };

  // ---- Tab 2B computations ----
  const selectedBlade = BASIS_BLADES.find((b) => b.id === bladeId) ?? BASIS_BLADES[0];

  const carCheck = useMemo(() => {
    const start: SignedBlade = { coeff: 1, indices: selectedBlade.indices };
    const stepL = applyL(idxI, start);
    const stepDL = applyD(idxJ, stepL.result);

    const stepD = applyD(idxJ, start);
    const stepLD = applyL(idxI, stepD.result);

    const total = addSignedBlades(stepDL.result, stepLD.result);
    const delta = idxI === idxJ ? 1 : 0;

    return {
      stepL,
      stepDL,
      stepD,
      stepLD,
      total,
      delta,
      expectedTex: delta === 1 ? selectedBlade.tex : '0',
    };
  }, [selectedBlade, idxI, idxJ]);

  const exhaustiveCount = useMemo(() => {
    let passed = 0;
    let total = 0;
    for (const blade of BASIS_BLADES) {
      for (let i = 1; i <= 3; i++) {
        for (let j = 1; j <= 3; j++) {
          total++;
          const start: SignedBlade = { coeff: 1, indices: blade.indices };
          const dl = applyD(j, applyL(i, start).result).result;
          const ld = applyL(i, applyD(j, start).result).result;
          const sum = addSignedBlades(dl, ld);
          const expectedCoeff = i === j ? 1 : 0;
          const matches =
            expectedCoeff === 0
              ? sum.coeff === 0
              : sum.coeff === 1 &&
                sum.indices.length === blade.indices.length &&
                sum.indices.every((v, k) => v === blade.indices[k]);
          if (matches) passed++;
        }
      }
    }
    return { passed, total };
  }, []);

  return (
    <InteractiveLab
      id="lab-linalg-fields-exterior"
      title="实验 0.2：有限域 𝔽_p 乘法逆元与外代数楔积 / 反对易子实验室"
      subtitle="标签一对比素数模有限域 𝔽_p 与合数模环 ℤ/mℤ 的乘法结构与零因子障碍；标签二拖动二维向量直观验证楔积反对称性，并逐项检验外代数正则反对易关系 D_j L_i + L_i D_j = δ_{ij} I。"
      tasks={[
        '在标签一中切换模数 m = 5, 7（素数域 𝔽_p）与 m = 4, 6, 8（含零因子环），点击行内元素观察：为何素数模下每非零行都是双射且必含唯一逆元 1，而 m = 6 中 2·3 ≡ 0 导致无法做除法。',
        '切换到标签二，拖动向量 u, v 的端点观察有向平行四边形面积 u ∧ v 的正负着色；点击「交换 u ↔ v」验证 v ∧ u = −u ∧ v，点击「令 v = cu（共线）」体会秩-1 方向为何杀死 ∧²（直通第 9 章）。',
        '在下方的 Λ*(ℝ³) 反对易子校验器中，自由切换基元 ω 与指标 i, j（分别尝试 i = j 与 i ≠ j），追踪每一步跨过指标产生的 (-1)^k 符号如何精确抵消或相加为 δ_{ij}ω。',
      ]}
    >
      {/* Tab Switcher */}
      <div className="mb-5 flex flex-wrap gap-2 border-b border-[#E4DFD5] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('fields')}
          className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
            activeTab === 'fields'
              ? 'bg-[#1D4ED8] text-white shadow-xs'
              : 'bg-[#F3EFE7] text-[#333D4E] hover:bg-[#E7E1D5]'
          }`}
        >
          标签 1：有限域 𝔽_p vs 模合数环 ℤ/mℤ 乘法表与逆元检测
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('exterior')}
          className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
            activeTab === 'exterior'
              ? 'bg-[#0F766E] text-white shadow-xs'
              : 'bg-[#F3EFE7] text-[#333D4E] hover:bg-[#E7E1D5]'
          }`}
        >
          标签 2：外代数楔积 u ∧ v 与反对易子 D_j L_i + L_i D_j = δ_ij I
        </button>
      </div>

      {/* ==================== TAB 1: FINITE FIELDS VS Z/mZ ==================== */}
      {activeTab === 'fields' && (
        <div className="space-y-5">
          {/* Modulus selector */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#171C26]">
                选择模数 <InlineMath>{String.raw`m`}</InlineMath>（考察剩余类环{' '}
                <InlineMath>{String.raw`\mathbb{Z}/m\mathbb{Z}`}</InlineMath>）
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  modulusIsPrime
                    ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                    : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                {modulusIsPrime
                  ? `m = ${modulus} 为素数 ⇒ 构成有限域 𝔽_${modulus}（无零因子，可做高斯消元）`
                  : `m = ${modulus} 为合数 ⇒ 仅为含零因子交换环（不可任意做除法）`}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {MODULI.map((m) => {
                const prime = isPrime(m);
                const selected = modulus === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectModulus(m)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono-code text-xs font-semibold cursor-pointer ${
                      selected
                        ? prime
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-[#B91C1C] bg-[#B91C1C] text-white'
                        : 'border-[#DDD6CA] bg-[#FAF8F4] text-[#333D4E] hover:border-[#1D4ED8]'
                    }`}
                  >
                    <span>m = {m}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] ${
                        selected
                          ? 'bg-white/20 text-white'
                          : prime
                            ? 'bg-[#F0FDFA] text-[#0F766E]'
                            : 'bg-[#FEF2F2] text-[#B91C1C]'
                      }`}
                    >
                      {prime ? `域 𝔽_${m}` : '合数环'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Multiplication Table */}
            <div className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4 lg:col-span-7">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="font-serif-sc text-sm font-bold text-[#171C26]">
                  模 {modulus} 乘法表（点击任意非零行/格以检测逆元）
                </div>
                <div className="flex flex-wrap items-center gap-2.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#0F766E]">
                    <span className="h-2.5 w-2.5 rounded bg-[#CCFBF1] border border-[#0F766E]" />
                    逆元配对 (≡ 1)
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#B91C1C]">
                    <span className="h-2.5 w-2.5 rounded bg-[#FEE2E2] border border-[#B91C1C]" />
                    零因子 (a·b ≡ 0)
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-center font-mono-code text-xs">
                  <thead>
                    <tr>
                      <th className="border border-[#DDD6CA] bg-[#EFEAE0] px-1.5 py-1.5 text-[#5F6B7A]">
                        ×
                      </th>
                      {Array.from({ length: modulus }, (_, b) => (
                        <th
                          key={`col-${b}`}
                          className="border border-[#DDD6CA] bg-[#EFEAE0] px-1.5 py-1.5 font-bold text-[#171C26]"
                        >
                          {b}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: modulus }, (_, a) => {
                      const rowSelected = a === safeA;
                      return (
                        <tr key={`row-${a}`}>
                          <th
                            onClick={() => setSelectedA(a)}
                            className={`cursor-pointer border border-[#DDD6CA] px-1.5 py-1.5 font-bold ${
                              rowSelected
                                ? 'bg-[#1D4ED8] text-white'
                                : 'bg-[#EFEAE0] text-[#171C26] hover:bg-[#DBEAFE]'
                            }`}
                          >
                            {a}
                          </th>
                          {Array.from({ length: modulus }, (_, b) => {
                            const prod = (a * b) % modulus;
                            const isZeroDiv = a !== 0 && b !== 0 && prod === 0;
                            const isInvCell = a !== 0 && b !== 0 && prod === 1;
                            return (
                              <td
                                key={`cell-${a}-${b}`}
                                onClick={() => setSelectedA(a === 0 ? b : a)}
                                className={`cursor-pointer border border-[#E4DFD5] px-1.5 py-1.5 transition-colors ${
                                  isZeroDiv
                                    ? rowSelected
                                      ? 'bg-[#B91C1C] font-bold text-white'
                                      : 'bg-[#FEE2E2] font-bold text-[#B91C1C]'
                                    : isInvCell
                                      ? rowSelected
                                        ? 'bg-[#0F766E] font-bold text-white'
                                        : 'bg-[#CCFBF1] font-bold text-[#0F766E]'
                                      : rowSelected
                                        ? 'bg-[#EFF6FF] font-semibold text-[#1E3A8A]'
                                        : a === 0 || b === 0
                                          ? 'bg-[#F8F6F0] text-[#94A3B8]'
                                          : 'bg-white text-[#242B38] hover:bg-[#FAF8F4]'
                                }`}
                              >
                                {prod}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {!modulusIsPrime && zeroDivisorPairs.length > 0 && (
                <div className="mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
                  <strong>零因子一览</strong>：在{' '}
                  <InlineMath>{String.raw`\mathbb{Z}/${modulus}\mathbb{Z}`}</InlineMath> 中发现{' '}
                  {zeroDivisorPairs.length} 组非零乘积归零：
                  {zeroDivisorPairs.slice(0, 5).map(([x, y], idx) => (
                    <span key={`${x}-${y}`} className="ml-1.5 font-mono-code font-semibold">
                      {idx > 0 ? '、' : ''}
                      {x}·{y}≡0
                    </span>
                  ))}
                  {zeroDivisorPairs.length > 5 ? ' 等。' : '。'}
                </div>
              )}
            </div>

            {/* Right Diagnostic Panel for selected element a */}
            <div className="flex flex-col justify-between space-y-4 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-serif-sc text-sm font-bold text-[#171C26]">
                    元素 <InlineMath>{String.raw`a = ${safeA}`}</InlineMath> 的可逆性诊断
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 font-mono-code text-xs font-semibold text-[#333D4E] border border-[#DDD6CA]">
                    gcd({safeA}, {modulus}) = {elementInfo.gcd}
                  </span>
                </div>

                {/* Quick selector for a */}
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: modulus - 1 }, (_, k) => k + 1).map((a) => (
                    <button
                      key={`pick-${a}`}
                      type="button"
                      onClick={() => setSelectedA(a)}
                      className={`h-7 min-w-[1.85rem] rounded-md border px-2 font-mono-code text-xs font-semibold cursor-pointer ${
                        safeA === a
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : 'border-[#DDD6CA] bg-white text-[#333D4E] hover:border-[#1D4ED8]'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>

                {safeA === 0 ? (
                  <div className="rounded-lg border border-[#E4DFD5] bg-white p-3 text-xs leading-relaxed text-[#333D4E]">
                    加法零元 <InlineMath>{String.raw`0`}</InlineMath> 在任何域中都没有乘法逆元；请点击{' '}
                    <InlineMath>{String.raw`1, \dots, ${modulus - 1}`}</InlineMath> 中的非零元素。
                  </div>
                ) : elementInfo.hasInverse && elementInfo.inv !== null ? (
                  <div className="space-y-2.5 rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-3.5 text-xs leading-relaxed text-[#134E4A]">
                    <div className="font-serif-sc text-sm font-bold text-[#0F766E]">
                      存在唯一乘法逆元：<InlineMath>{String.raw`${safeA}^{-1} \equiv ${elementInfo.inv} \pmod{${modulus}}`}</InlineMath>
                    </div>
                    <p>
                      因为 <InlineMath>{String.raw`\gcd(${safeA}, ${modulus}) = 1`}</InlineMath>，由 Bézout 恒等式：
                    </p>
                    <div className="rounded border border-[#CCFBF1] bg-white px-2 py-1 text-[#171C26]">
                      <BlockMath>{String.raw`(${elementInfo.bezoutS})\cdot ${safeA} + (${elementInfo.bezoutT})\cdot ${modulus} = 1 \;\Longrightarrow\; ${safeA} \cdot ${elementInfo.inv} \equiv 1 \pmod{${modulus}}.`}</BlockMath>
                    </div>
                    <div className="pt-1">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="font-semibold">
                          立即求解线性方程 <InlineMath>{String.raw`${safeA}x \equiv b \pmod{${modulus}}`}</InlineMath>：
                        </span>
                        <label className="inline-flex items-center gap-1 font-mono-code">
                          b =
                          <select
                            value={safeB}
                            onChange={(e) => setRhsB(Number(e.target.value))}
                            className="rounded border border-[#99F6E4] bg-white px-1.5 py-0.5 text-xs text-[#171C26]"
                          >
                            {Array.from({ length: modulus }, (_, v) => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <div className="rounded border border-[#CCFBF1] bg-white px-2.5 py-1.5 font-mono-code text-xs text-[#171C26]">
                        x ≡ {elementInfo.inv} · {safeB} ≡ {(elementInfo.inv * safeB) % modulus} (mod {modulus})
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs leading-relaxed text-[#7F1D1D]">
                    <div className="font-serif-sc text-sm font-bold text-[#B91C1C]">
                      无乘法逆元！<InlineMath>{String.raw`${safeA}`}</InlineMath> 是零因子
                    </div>
                    <p>
                      由于最大公因子{' '}
                      <InlineMath>{String.raw`d = \gcd(${safeA}, ${modulus}) = ${elementInfo.gcd} > 1`}</InlineMath>：
                    </p>
                    <ul className="list-disc space-y-1 pl-4">
                      <li>
                        对任意整数 <InlineMath>{String.raw`x, k`}</InlineMath>，总有{' '}
                        <InlineMath>{String.raw`${elementInfo.gcd} \mid (${safeA}x - ${modulus}k)`}</InlineMath>，故{' '}
                        <InlineMath>{String.raw`${safeA}x - ${modulus}k`}</InlineMath> 永远不可能等于 1——因此{' '}
                        <InlineMath>{String.raw`${safeA}x \equiv 1 \pmod{${modulus}}`}</InlineMath> 无解！
                      </li>
                      <li>
                        取非零元素{' '}
                        <InlineMath>{String.raw`b = ${modulus}/${elementInfo.gcd} = ${elementInfo.zeroPartner}`}</InlineMath>，立得{' '}
                        <InlineMath>{String.raw`${safeA} \cdot ${elementInfo.zeroPartner} = ${safeA * (elementInfo.zeroPartner ?? 1)} \equiv 0 \pmod{${modulus}}`}</InlineMath>！
                      </li>
                    </ul>
                    <p className="font-medium">
                      因此高斯消元遇到主元 {safeA} 时无法「同除以主元」，维数理论与 Strassen 渐近谱必须建立在<strong>域</strong>上。
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-[#D8E2F3] bg-[#EFF6FF]/60 px-3 py-2.5 text-[11.5px] leading-relaxed text-[#1E3A8A]">
                <strong>跨章预告</strong>：第 4 章的欧氏谱平坦存在性定理对<strong>任意域</strong>（包括{' '}
                <InlineMath>{String.raw`\mathbb{F}_2, \mathbb{F}_p`}</InlineMath>）成立；第 8–9 章中数域素理想对应的剩余域{' '}
                <InlineMath>{String.raw`\mathcal{O}_K/\mathfrak{p}`}</InlineMath> 正是有限域！
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: EXTERIOR ALGEBRA ==================== */}
      {activeTab === 'exterior' && (
        <div className="space-y-6">
          {/* Part A: 2D Wedge Product Parallelogram */}
          <div className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif-sc text-sm font-bold text-[#171C26]">
                  第一部分：二维楔积 <InlineMath>{String.raw`u \wedge v`}</InlineMath> 的有向面积与反对称性
                </h4>
                <p className="text-xs text-[#5F6B7A]">
                  直接拖动图中蓝色 <InlineMath>{String.raw`u`}</InlineMath> 与翠绿色{' '}
                  <InlineMath>{String.raw`v`}</InlineMath> 的端点（自动吸附 0.5 网格）
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setVecU(vecV);
                    setVecV(vecU);
                  }}
                  className="rounded-lg border border-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                >
                  交换 u ↔ v
                </button>
                <button
                  type="button"
                  onClick={makeCollinear}
                  className="rounded-lg border border-[#B91C1C] bg-[#FEF2F2] px-2.5 py-1 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                >
                  令 v = c u（共线）
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setVecV([
                      clamp(vecV[0] + vecU[0], -3.5, 3.5),
                      clamp(vecV[1] + vecU[1], -3.5, 3.5),
                    ])
                  }
                  className="rounded-lg border border-[#0F766E] bg-[#F0FDFA] px-2.5 py-1 text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1] cursor-pointer"
                >
                  剪切 v ↦ v + u
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVecU([2, 0.5]);
                    setVecV([0.5, 2]);
                  }}
                  className="rounded-lg border border-[#DDD6CA] bg-white px-2.5 py-1 text-xs font-medium text-[#5F6B7A] hover:text-[#171C26] cursor-pointer"
                >
                  重置
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-center">
              <div className="md:col-span-6">
                <svg
                  ref={wedgeSvgRef}
                  viewBox={`0 0 ${W_SIZE} ${W_SIZE}`}
                  className="mx-auto block w-full max-w-[320px] select-none rounded-lg border border-[#E4DFD5] bg-white touch-none"
                  onPointerMove={(e) => {
                    if (dragTarget) {
                      updateVectorFromPointer(dragTarget, e.clientX, e.clientY);
                    }
                  }}
                  onPointerUp={(e) => {
                    setDragTarget(null);
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  }}
                >
                  <defs>
                    <marker
                      id="ext-arrow-u"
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
                      id="ext-arrow-v"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0F766E" />
                    </marker>
                  </defs>

                  {/* Grid */}
                  {[-3, -2, -1, 1, 2, 3].map((g) => (
                    <g key={`wg-${g}`}>
                      <line
                        x1={toWX(g)}
                        y1={10}
                        x2={toWX(g)}
                        y2={W_SIZE - 10}
                        stroke="#EFEAE0"
                        strokeWidth={1}
                      />
                      <line
                        x1={10}
                        y1={toWY(g)}
                        x2={W_SIZE - 10}
                        y2={toWY(g)}
                        stroke="#EFEAE0"
                        strokeWidth={1}
                      />
                    </g>
                  ))}

                  {/* Axes */}
                  <line
                    x1={10}
                    y1={W_HALF}
                    x2={W_SIZE - 10}
                    y2={W_HALF}
                    stroke="#CBD5E1"
                    strokeWidth={1.3}
                  />
                  <line
                    x1={W_HALF}
                    y1={10}
                    x2={W_HALF}
                    y2={W_SIZE - 10}
                    stroke="#CBD5E1"
                    strokeWidth={1.3}
                  />

                  {/* Oriented Parallelogram */}
                  <polygon
                    points={`${toWX(0)},${toWY(0)} ${toWX(vecU[0])},${toWY(vecU[1])} ${toWX(vecU[0] + vecV[0])},${toWY(vecU[1] + vecV[1])} ${toWX(vecV[0])},${toWY(vecV[1])}`}
                    fill={
                      isPos
                        ? 'rgba(29, 78, 216, 0.16)'
                        : isNeg
                          ? 'rgba(185, 28, 28, 0.16)'
                          : 'rgba(180, 83, 9, 0.25)'
                    }
                    stroke={isPos ? '#1D4ED8' : isNeg ? '#B91C1C' : '#B45309'}
                    strokeWidth={isZero ? 3 : 1.5}
                    strokeDasharray={isZero ? 'none' : '4 3'}
                  />

                  {/* Center sign badge */}
                  <g
                    transform={`translate(${toWX((vecU[0] + vecV[0]) / 2)}, ${toWY((vecU[1] + vecV[1]) / 2)})`}
                  >
                    <circle
                      r={14}
                      fill="white"
                      stroke={isPos ? '#1D4ED8' : isNeg ? '#B91C1C' : '#B45309'}
                      strokeWidth={1.5}
                    />
                    <text
                      textAnchor="middle"
                      dy="4"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      fill={isPos ? '#1D4ED8' : isNeg ? '#B91C1C' : '#B45309'}
                    >
                      {isPos ? '+' : isNeg ? '−' : '0'}
                    </text>
                  </g>

                  {/* Vector u */}
                  <line
                    x1={W_HALF}
                    y1={W_HALF}
                    x2={toWX(vecU[0])}
                    y2={toWY(vecU[1])}
                    stroke="#1D4ED8"
                    strokeWidth={2.6}
                    markerEnd="url(#ext-arrow-u)"
                  />
                  {/* Vector v */}
                  <line
                    x1={W_HALF}
                    y1={W_HALF}
                    x2={toWX(vecV[0])}
                    y2={toWY(vecV[1])}
                    stroke="#0F766E"
                    strokeWidth={2.6}
                    markerEnd="url(#ext-arrow-v)"
                  />

                  {/* Draggable Handle u */}
                  <circle
                    cx={toWX(vecU[0])}
                    cy={toWY(vecU[1])}
                    r={8}
                    fill="#EFF6FF"
                    stroke="#1D4ED8"
                    strokeWidth={2.2}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setDragTarget('u');
                      wedgeSvgRef.current?.setPointerCapture(e.pointerId);
                    }}
                  />
                  <text
                    x={clamp(toWX(vecU[0]) + 13, 18, W_SIZE - 18)}
                    y={clamp(toWY(vecU[1]) - 9, 16, W_SIZE - 10)}
                    fontSize="12"
                    fontWeight="700"
                    fill="#1D4ED8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    u
                  </text>

                  {/* Draggable Handle v */}
                  <circle
                    cx={toWX(vecV[0])}
                    cy={toWY(vecV[1])}
                    r={8}
                    fill="#F0FDFA"
                    stroke="#0F766E"
                    strokeWidth={2.2}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setDragTarget('v');
                      wedgeSvgRef.current?.setPointerCapture(e.pointerId);
                    }}
                  />
                  <text
                    x={clamp(toWX(vecV[0]) + 13, 18, W_SIZE - 18)}
                    y={clamp(toWY(vecV[1]) - 9, 16, W_SIZE - 10)}
                    fontSize="12"
                    fontWeight="700"
                    fill="#0F766E"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    v
                  </text>
                </svg>
              </div>

              <div className="space-y-3 md:col-span-6">
                <div
                  className={`rounded-xl border p-3.5 ${
                    isPos
                      ? 'border-[#BFDBFE] bg-[#EFF6FF]/70'
                      : isNeg
                        ? 'border-[#FECACA] bg-[#FEF2F2]/75'
                        : 'border-[#FDE68A] bg-[#FFFBEB]/80'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span
                      className={
                        isPos
                          ? 'text-[#1D4ED8]'
                          : isNeg
                            ? 'text-[#B91C1C]'
                            : 'text-[#B45309]'
                      }
                    >
                      {isPos
                        ? '正向定向（u → v 为逆时针，系数 > 0）'
                        : isNeg
                          ? '反向定向（u → v 为顺时针，系数 < 0）'
                          : '线性相关 / 共线退化（有向面积严格归零！）'}
                    </span>
                  </div>
                  <div className="rounded-lg bg-white px-2.5 py-1.5 border border-[#E4DFD5]">
                    <BlockMath>{String.raw`\begin{aligned}
u \wedge v &= (u_1 v_2 - u_2 v_1)\, e_1 \wedge e_2 \\
&= \bigl((${fmtNum(vecU[0])})(${fmtNum(vecV[1])}) - (${fmtNum(vecU[1])})(${fmtNum(vecV[0])})\bigr)\, e_1 \wedge e_2 \\
&= ${fmtNum(wedgeVal)}\, e_1 \wedge e_2.
\end{aligned}`}</BlockMath>
                  </div>
                </div>

                {/* Coordinate quick fine-tuner */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-[#BFDBFE] bg-white p-2.5 text-xs">
                    <div className="mb-1 font-mono-code font-bold text-[#1D4ED8]">
                      u = (u₁, u₂)
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step={0.5}
                        min={-3.5}
                        max={3.5}
                        value={vecU[0]}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (Number.isFinite(v)) setVecU([clamp(v, -3.5, 3.5), vecU[1]]);
                        }}
                        aria-label="u1"
                        className="w-full rounded border border-[#DDD6CA] bg-[#FAF8F4] px-1.5 py-1 font-mono-code text-xs"
                      />
                      <input
                        type="number"
                        step={0.5}
                        min={-3.5}
                        max={3.5}
                        value={vecU[1]}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (Number.isFinite(v)) setVecU([vecU[0], clamp(v, -3.5, 3.5)]);
                        }}
                        aria-label="u2"
                        className="w-full rounded border border-[#DDD6CA] bg-[#FAF8F4] px-1.5 py-1 font-mono-code text-xs"
                      />
                    </div>
                  </div>
                  <div className="rounded-lg border border-[#99F6E4] bg-white p-2.5 text-xs">
                    <div className="mb-1 font-mono-code font-bold text-[#0F766E]">
                      v = (v₁, v₂)
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step={0.5}
                        min={-3.5}
                        max={3.5}
                        value={vecV[0]}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (Number.isFinite(v)) setVecV([clamp(v, -3.5, 3.5), vecV[1]]);
                        }}
                        aria-label="v1"
                        className="w-full rounded border border-[#DDD6CA] bg-[#FAF8F4] px-1.5 py-1 font-mono-code text-xs"
                      />
                      <input
                        type="number"
                        step={0.5}
                        min={-3.5}
                        max={3.5}
                        value={vecV[1]}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (Number.isFinite(v)) setVecV([vecV[0], clamp(v, -3.5, 3.5)]);
                        }}
                        aria-label="v2"
                        className="w-full rounded border border-[#DDD6CA] bg-[#FAF8F4] px-1.5 py-1 font-mono-code text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-[11.5px] leading-relaxed text-[#333D4E]">
                  <strong>直通第 9 章 Vojta 猜想</strong>：若多个向量的极点全指向同一个秩-1 欧拉方向{' '}
                  <InlineMath>{String.raw`\theta_w`}</InlineMath>，则外积展开中任何含两份{' '}
                  <InlineMath>{String.raw`\theta_w`}</InlineMath> 的项都会因{' '}
                  <InlineMath>{String.raw`\theta_w \wedge \theta_w = 0`}</InlineMath> 瞬间消失——正如点击「令 v = c u」所见！
                </div>
              </div>
            </div>
          </div>

          {/* Part B: Anticommutator Verifier on Λ*(ℝ³) */}
          <div className="rounded-xl border border-[#D8E2F3] bg-[#F8FAFC] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif-sc text-sm font-bold text-[#171C26]">
                  第二部分：<InlineMath>{String.raw`\bigwedge\nolimits^* \mathbb{R}^3`}</InlineMath> 反对易子{' '}
                  <InlineMath>{String.raw`D_j L_i + L_i D_j = \delta_{ij} I`}</InlineMath> 逐步校验器
                </h4>
                <p className="text-xs text-[#5F6B7A]">
                  直通第 4 章 Lemma 3.2：左楔乘产生算子 <InlineMath>{String.raw`L_i(\omega) = e_i \wedge \omega`}</InlineMath> 与内收缩湮灭算子{' '}
                  <InlineMath>{String.raw`D_j`}</InlineMath> 在任意域上满足精确整系数反对易关系
                </p>
              </div>
              <span className="rounded-full border border-[#99F6E4] bg-[#F0FDFA] px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-[#0F766E]">
                全空间自动校验：{exhaustiveCount.passed} / {exhaustiveCount.total} 全部成立
              </span>
            </div>

            {/* Selectors for ω, i, j */}
            <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
              <div className="rounded-lg border border-[#E4DFD5] bg-white p-3 lg:col-span-7">
                <div className="mb-2 text-xs font-semibold text-[#333D4E]">
                  1. 选取基元 <InlineMath>{String.raw`\omega \in \bigwedge\nolimits^* \mathbb{R}^3`}</InlineMath>（共{' '}
                  <InlineMath>{String.raw`2^3 = 8`}</InlineMath> 个）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BASIS_BLADES.map((blade) => {
                    const active = blade.id === bladeId;
                    return (
                      <button
                        key={blade.id}
                        type="button"
                        onClick={() => setBladeId(blade.id)}
                        className={`rounded-md border px-2.5 py-1.5 font-mono-code text-xs font-semibold cursor-pointer ${
                          active
                            ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                            : 'border-[#DDD6CA] bg-[#FAF8F4] text-[#333D4E] hover:border-[#1D4ED8]'
                        }`}
                      >
                        {blade.label}
                        <span
                          className={`ml-1 text-[10px] ${
                            active ? 'text-blue-100' : 'text-[#5F6B7A]'
                          }`}
                        >
                          (p={blade.degree})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                <div className="rounded-lg border border-[#E4DFD5] bg-white p-3">
                  <div className="mb-2 text-xs font-semibold text-[#1D4ED8]">
                    2. 产生指标 <InlineMath>{String.raw`L_i`}</InlineMath>
                  </div>
                  <div className="flex gap-1.5">
                    {[1, 2, 3].map((v) => (
                      <button
                        key={`i-${v}`}
                        type="button"
                        onClick={() => setIdxI(v)}
                        className={`flex-1 rounded-md border py-1.5 font-mono-code text-xs font-bold cursor-pointer ${
                          idxI === v
                            ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'border-[#DDD6CA] bg-[#FAF8F4] text-[#333D4E]'
                        }`}
                      >
                        i={v}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-[#E4DFD5] bg-white p-3">
                  <div className="mb-2 text-xs font-semibold text-[#0F766E]">
                    3. 收缩指标 <InlineMath>{String.raw`D_j`}</InlineMath>
                  </div>
                  <div className="flex gap-1.5">
                    {[1, 2, 3].map((v) => (
                      <button
                        key={`j-${v}`}
                        type="button"
                        onClick={() => setIdxJ(v)}
                        className={`flex-1 rounded-md border py-1.5 font-mono-code text-xs font-bold cursor-pointer ${
                          idxJ === v
                            ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                            : 'border-[#DDD6CA] bg-[#FAF8F4] text-[#333D4E]'
                        }`}
                      >
                        j={v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Two-Track Step-by-Step Evaluation */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Track 1: D_j(L_i(ω)) */}
              <div className="rounded-lg border border-[#BFDBFE] bg-white p-3.5 text-xs space-y-2">
                <div className="font-serif-sc font-bold text-[#1D4ED8]">
                  路径一：先楔乘 <InlineMath>{String.raw`L_${idxI}`}</InlineMath> 再收缩{' '}
                  <InlineMath>{String.raw`D_${idxJ}`}</InlineMath>
                </div>
                <div className="rounded bg-[#FAF8F4] px-2.5 py-1.5 border border-[#EFEAE0]">
                  <InlineMath>{String.raw`L_${idxI}(${selectedBlade.tex}) = ${signedBladeTex(carCheck.stepL.result)}`}</InlineMath>
                  <div className="mt-1 text-[11px] text-[#5F6B7A]">{carCheck.stepL.note}</div>
                </div>
                <div className="rounded bg-[#EFF6FF]/60 px-2.5 py-1.5 border border-[#BFDBFE]">
                  <InlineMath>{String.raw`D_${idxJ}\bigl(L_${idxI}(${selectedBlade.tex})\bigr) = ${signedBladeTex(carCheck.stepDL.result)}`}</InlineMath>
                  <div className="mt-1 text-[11px] text-[#1E40AF]">{carCheck.stepDL.note}</div>
                </div>
              </div>

              {/* Track 2: L_i(D_j(ω)) */}
              <div className="rounded-lg border border-[#99F6E4] bg-white p-3.5 text-xs space-y-2">
                <div className="font-serif-sc font-bold text-[#0F766E]">
                  路径二：先收缩 <InlineMath>{String.raw`D_${idxJ}`}</InlineMath> 再楔乘{' '}
                  <InlineMath>{String.raw`L_${idxI}`}</InlineMath>
                </div>
                <div className="rounded bg-[#FAF8F4] px-2.5 py-1.5 border border-[#EFEAE0]">
                  <InlineMath>{String.raw`D_${idxJ}(${selectedBlade.tex}) = ${signedBladeTex(carCheck.stepD.result)}`}</InlineMath>
                  <div className="mt-1 text-[11px] text-[#5F6B7A]">{carCheck.stepD.note}</div>
                </div>
                <div className="rounded bg-[#F0FDFA]/70 px-2.5 py-1.5 border border-[#99F6E4]">
                  <InlineMath>{String.raw`L_${idxI}\bigl(D_${idxJ}(${selectedBlade.tex})\bigr) = ${signedBladeTex(carCheck.stepLD.result)}`}</InlineMath>
                  <div className="mt-1 text-[11px] text-[#115E59]">{carCheck.stepLD.note}</div>
                </div>
              </div>
            </div>

            {/* Sum verification banner */}
            <div className="mt-3 rounded-lg border border-[#171C26]/20 bg-white px-4 py-2.5">
              <BlockMath>{String.raw`(D_${idxJ} L_${idxI} + L_${idxI} D_${idxJ})(${selectedBlade.tex}) = \bigl(${signedBladeTex(carCheck.stepDL.result)}\bigr) + \bigl(${signedBladeTex(carCheck.stepLD.result)}\bigr) = ${signedBladeTex(carCheck.total)} = \delta_{${idxI},${idxJ}}\,(${selectedBlade.tex}).`}</BlockMath>
            </div>
          </div>
        </div>
      )}
    </InteractiveLab>
  );
}
