import { useMemo, useState } from 'react';
import { InteractiveLab } from '../components/PedagogyBlocks';
import { InlineMath, BlockMath } from '../components/MathTex';

interface StrassenTerm {
  id: string;
  label: string;
  u: [number, number, number, number]; // [a11, a12, a21, a22]
  v: [number, number, number, number]; // [b11, b12, b21, b22]
  w: [number, number, number, number]; // [c11, c12, c21, c22]
  formulaTex: string;
}

const STRASSEN_TERMS: StrassenTerm[] = [
  {
    id: 'M1',
    label: 'M₁',
    u: [1, 0, 0, 1],
    v: [1, 0, 0, 1],
    w: [1, 0, 0, 1],
    formulaTex: String.raw`M_1 = (a_{11}+a_{22})(b_{11}+b_{22})`,
  },
  {
    id: 'M2',
    label: 'M₂',
    u: [0, 0, 1, 1],
    v: [1, 0, 0, 0],
    w: [0, 0, 1, -1],
    formulaTex: String.raw`M_2 = (a_{21}+a_{22})\,b_{11}`,
  },
  {
    id: 'M3',
    label: 'M₃',
    u: [1, 0, 0, 0],
    v: [0, 1, 0, -1],
    w: [0, 1, 0, 1],
    formulaTex: String.raw`M_3 = a_{11}(b_{12}-b_{22})`,
  },
  {
    id: 'M4',
    label: 'M₄',
    u: [0, 0, 0, 1],
    v: [-1, 0, 1, 0],
    w: [1, 0, 1, 0],
    formulaTex: String.raw`M_4 = a_{22}(b_{21}-b_{11})`,
  },
  {
    id: 'M5',
    label: 'M₅',
    u: [1, 1, 0, 0],
    v: [0, 0, 0, 1],
    w: [-1, 1, 0, 0],
    formulaTex: String.raw`M_5 = (a_{11}+a_{12})\,b_{22}`,
  },
  {
    id: 'M6',
    label: 'M₆',
    u: [-1, 0, 1, 0],
    v: [1, 1, 0, 0],
    w: [0, 0, 0, 1],
    formulaTex: String.raw`M_6 = (a_{21}-a_{11})(b_{11}+b_{12})`,
  },
  {
    id: 'M7',
    label: 'M₇',
    u: [0, 1, 0, -1],
    v: [0, 0, 1, 1],
    w: [1, 0, 0, 0],
    formulaTex: String.raw`M_7 = (a_{12}-a_{22})(b_{21}+b_{22})`,
  },
];

const CLASSICAL_TERMS: StrassenTerm[] = [
  { id: 'P1', label: 'P₁', u: [1, 0, 0, 0], v: [1, 0, 0, 0], w: [1, 0, 0, 0], formulaTex: String.raw`P_1 = a_{11} b_{11}` },
  { id: 'P2', label: 'P₂', u: [0, 1, 0, 0], v: [0, 0, 1, 0], w: [1, 0, 0, 0], formulaTex: String.raw`P_2 = a_{12} b_{21}` },
  { id: 'P3', label: 'P₃', u: [1, 0, 0, 0], v: [0, 1, 0, 0], w: [0, 1, 0, 0], formulaTex: String.raw`P_3 = a_{11} b_{12}` },
  { id: 'P4', label: 'P₄', u: [0, 1, 0, 0], v: [0, 0, 0, 1], w: [0, 1, 0, 0], formulaTex: String.raw`P_4 = a_{12} b_{22}` },
  { id: 'P5', label: 'P₅', u: [0, 0, 1, 0], v: [1, 0, 0, 0], w: [0, 0, 1, 0], formulaTex: String.raw`P_5 = a_{21} b_{11}` },
  { id: 'P6', label: 'P₆', u: [0, 0, 0, 1], v: [0, 0, 1, 0], w: [0, 0, 1, 0], formulaTex: String.raw`P_6 = a_{22} b_{21}` },
  { id: 'P7', label: 'P₇', u: [0, 0, 1, 0], v: [0, 1, 0, 0], w: [0, 0, 0, 1], formulaTex: String.raw`P_7 = a_{21} b_{12}` },
  { id: 'P8', label: 'P₈', u: [0, 0, 0, 1], v: [0, 0, 0, 1], w: [0, 0, 0, 1], formulaTex: String.raw`P_8 = a_{22} b_{22}` },
];

const MATRIX_PRESETS: { name: string; A: [number, number, number, number]; B: [number, number, number, number] }[] = [
  { name: '标准整数示例', A: [2, -1, 3, 4], B: [1, 5, -2, 3] },
  { name: '旋转/反对称', A: [0, -1, 1, 0], B: [3, 2, -1, 4] },
  { name: '上三角剪切', A: [1, 3, 0, 1], B: [2, -1, 0, 5] },
  { name: 'Fibonacci 转移', A: [1, 1, 1, 0], B: [1, 1, 1, 0] },
];

function dot4(a: [number, number, number, number], b: [number, number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
}

function Mini2x2({
  vals,
  title,
  accent = 'slate',
}: {
  vals: [number, number, number, number];
  title: string;
  accent?: 'blue' | 'emerald' | 'amber' | 'slate';
}) {
  const styles = {
    blue: 'border-blue-200 bg-blue-50/60 text-blue-900',
    emerald: 'border-emerald-200 bg-emerald-50/60 text-emerald-900',
    amber: 'border-amber-200 bg-amber-50/60 text-amber-900',
    slate: 'border-slate-200 bg-slate-50 text-slate-800',
  }[accent];

  return (
    <div className={`rounded-lg border p-2.5 text-center ${styles}`}>
      <div className="mb-1.5 text-xs font-semibold tracking-wide opacity-80">{title}</div>
      <div className="mx-auto grid w-24 grid-cols-2 gap-1 font-mono text-sm font-semibold">
        {vals.map((val, idx) => (
          <div
            key={idx}
            className={`rounded px-1.5 py-1 ${
              val === 0
                ? 'bg-white/50 text-slate-400'
                : val > 0
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'bg-white text-rose-700 shadow-xs'
            }`}
          >
            {val}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TensorOuterStrassenLab() {
  const [activeTab, setActiveTab] = useState<'strassen' | 'outer'>('strassen');

  // Tab 1: Strassen 2x2 state
  const [matA, setMatA] = useState<[number, number, number, number]>([2, -1, 3, 4]);
  const [matB, setMatB] = useState<[number, number, number, number]>([1, 5, -2, 3]);
  const [scheme, setScheme] = useState<'strassen' | 'classical'>('strassen');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [expK, setExpK] = useState<number>(6);

  // Tab 2: Outer-product rank-1 vs rank-2 constructor state
  const [u1, setU1] = useState<[number, number]>([1, 2]);
  const [v1, setV1] = useState<[number, number]>([2, -1]);
  const [w1, setW1] = useState<[number, number]>([1, 3]);
  const [includeSecond, setIncludeSecond] = useState<boolean>(true);
  const [u2, setU2] = useState<[number, number]>([0, 1]);
  const [v2, setV2] = useState<[number, number]>([1, 1]);
  const [w2, setW2] = useState<[number, number]>([2, -1]);

  const terms = scheme === 'strassen' ? STRASSEN_TERMS : CLASSICAL_TERMS;
  const safeSelectedIdx = Math.min(selectedIdx, terms.length - 1);
  const selectedTerm = terms[safeSelectedIdx];

  const evaluation = useMemo(() => {
    const exactC: [number, number, number, number] = [
      matA[0] * matB[0] + matA[1] * matB[2],
      matA[0] * matB[1] + matA[1] * matB[3],
      matA[2] * matB[0] + matA[3] * matB[2],
      matA[2] * matB[1] + matA[3] * matB[3],
    ];
    const termData = terms.map((t) => {
      const aVal = dot4(t.u, matA);
      const bVal = dot4(t.v, matB);
      const prod = aVal * bVal;
      const contrib: [number, number, number, number] = [
        prod * t.w[0],
        prod * t.w[1],
        prod * t.w[2],
        prod * t.w[3],
      ];
      return { term: t, aVal, bVal, prod, contrib };
    });
    const sumC: [number, number, number, number] = [0, 0, 0, 0];
    for (const td of termData) {
      for (let i = 0; i < 4; i++) sumC[i] += td.contrib[i];
    }
    const maxErr = Math.max(
      Math.abs(sumC[0] - exactC[0]),
      Math.abs(sumC[1] - exactC[1]),
      Math.abs(sumC[2] - exactC[2]),
      Math.abs(sumC[3] - exactC[3]),
    );
    return { exactC, termData, sumC, maxErr };
  }, [matA, matB, terms]);

  const complexityPoints = useMemo(() => {
    const pts: { k: number; n: number; classical: number; strassen: number; ratio: number }[] = [];
    for (let k = 1; k <= 12; k++) {
      const n = Math.pow(2, k);
      const classical = Math.pow(8, k);
      const strassen = Math.pow(7, k);
      pts.push({ k, n, classical, strassen, ratio: classical / strassen });
    }
    return pts;
  }, []);

  const currentComp = complexityPoints[expK - 1];

  const outerSlices = useMemo(() => {
    const slice0: [number, number, number, number] = [0, 0, 0, 0];
    const slice1: [number, number, number, number] = [0, 0, 0, 0];
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const idx = i * 2 + j;
        slice0[idx] = u1[i] * v1[j] * w1[0] + (includeSecond ? u2[i] * v2[j] * w2[0] : 0);
        slice1[idx] = u1[i] * v1[j] * w1[1] + (includeSecond ? u2[i] * v2[j] * w2[1] : 0);
      }
    }
    const det0 = slice0[0] * slice0[3] - slice0[1] * slice0[2];
    const det1 = slice1[0] * slice1[3] - slice1[1] * slice1[2];
    const rank0 = det0 !== 0 ? 2 : slice0.some((x) => x !== 0) ? 1 : 0;
    const rank1 = det1 !== 0 ? 2 : slice1.some((x) => x !== 0) ? 1 : 0;
    return { slice0, slice1, det0, det1, rank0, rank1 };
  }, [u1, v1, w1, includeSecond, u2, v2, w2]);

  const updateMat = (
    setter: React.Dispatch<React.SetStateAction<[number, number, number, number]>>,
    idx: number,
    raw: string,
  ) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    setter((prev) => {
      const next: [number, number, number, number] = [...prev];
      next[idx] = Math.max(-20, Math.min(20, Math.round(num)));
      return next;
    });
  };

  return (
    <InteractiveLab
      id="lab-tensor-outer-strassen"
      title="实验 1.1：秩-1 外积张量构造器与 ⟨2,2,2⟩ 的 Strassen 7 项分解"
      subtitle="交互检验经典 8 项与 Strassen 7 项秩-1 外积张量分解如何逐元素精确还原矩阵乘积 C = AB，并直观比较 N = 2^k 的渐近复杂度差距。"
      tasks={[
        '修改矩阵 A, B 的任意元素，观察 Strassen 的 7 个标量乘积 M₁…M₇ 如何通过正负抵消精确重构出 C = AB（误差恒为 0）。',
        '点击任意一项 Mᵣ，查看该秩-1 项对应的系数张量因子 (uᵣ, vᵣ, wᵣ) 及其对结果矩阵的贡献矩阵 MᵣWᵣ。',
        '拖动幂次滑块 k ∈ [1, 12]，对比 N³ = 8ᵏ 与 N^{log₂7} = 7ᵏ 的运算量比值 (8/7)ᵏ。',
        '切换到「秩-1 外积张量构造器」标签，对比单个外积 u⊗v⊗w（两个切面必然成比例且秩 ≤ 1）与两个外积之和的切面秩差异。',
      ]}
    >
      <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('strassen')}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
            activeTab === 'strassen'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          ⟨2,2,2⟩ 矩阵乘法张量：8 项 vs Strassen 7 项
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('outer')}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
            activeTab === 'outer'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          秩-1 外积张量 u⊗v⊗w 切面构造器
        </button>
      </div>

      {activeTab === 'strassen' ? (
        <div className="space-y-6">
          {/* Top controls: Presets + Decomposition scheme */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">矩阵预设：</span>
              {MATRIX_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setMatA(p.A);
                    setMatB(p.B);
                  }}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-400 hover:text-blue-700"
                >
                  {p.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-200/80 p-1">
              <button
                type="button"
                onClick={() => {
                  setScheme('classical');
                  setSelectedIdx(0);
                }}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  scheme === 'classical' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                经典定义 (R = 8)
              </button>
              <button
                type="button"
                onClick={() => {
                  setScheme('strassen');
                  setSelectedIdx(0);
                }}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  scheme === 'strassen' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Strassen 分解 (R = 7)
              </button>
            </div>
          </div>

          {/* Matrix A, B, and reconstructed C = AB */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  输入矩阵 <InlineMath>{String.raw`A`}</InlineMath>
                </span>
                <span className="font-mono text-xs text-slate-400">可编辑 [-20, 20]</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['a₁₁', 'a₁₂', 'a₂₁', 'a₂₂'] as const).map((lbl, idx) => (
                  <label key={lbl} className="flex flex-col gap-1">
                    <span className="font-mono text-[11px] text-slate-500">{lbl}</span>
                    <input
                      type="number"
                      value={matA[idx]}
                      onChange={(e) => updateMat(setMatA, idx, e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  输入矩阵 <InlineMath>{String.raw`B`}</InlineMath>
                </span>
                <span className="font-mono text-xs text-slate-400">可编辑 [-20, 20]</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['b₁₁', 'b₁₂', 'b₂₁', 'b₂₂'] as const).map((lbl, idx) => (
                  <label key={lbl} className="flex flex-col gap-1">
                    <span className="font-mono text-[11px] text-slate-500">{lbl}</span>
                    <input
                      type="number"
                      value={matB[idx]}
                      onChange={(e) => updateMat(setMatB, idx, e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-emerald-950">
                  求和重构 <InlineMath>{String.raw`C = \sum_{r=1}^{${terms.length}} M_r W_r`}</InlineMath>
                </span>
                <span className="rounded-full bg-emerald-700 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                  误差 = {evaluation.maxErr}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['c₁₁', 'c₁₂', 'c₂₁', 'c₂₂'] as const).map((lbl, idx) => (
                  <div key={lbl} className="rounded-md border border-emerald-200 bg-white px-2.5 py-2 text-center">
                    <div className="font-mono text-[11px] text-slate-500">{lbl}</div>
                    <div className="font-mono text-base font-bold text-emerald-800">{evaluation.sumC[idx]}</div>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 text-center font-mono text-[11px] text-emerald-800">
                精确乘积 AB = [{evaluation.exactC.join(', ')}]
              </div>
            </div>
          </div>

          {/* Term selector strip */}
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              点击下方任意秩-1 外积项，检视其因子 (uᵣ, vᵣ, wᵣ) 与贡献矩阵：
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {evaluation.termData.map((td, idx) => {
                const isSelected = idx === safeSelectedIdx;
                return (
                  <button
                    key={td.term.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`rounded-lg border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-blue-800">{td.term.label}</span>
                      <span className="font-mono text-sm font-bold text-slate-900">{td.prod}</span>
                    </div>
                    <div className="mt-1 truncate font-mono text-[11px] text-slate-500">
                      ({td.aVal}) × ({td.bVal})
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Rank-1 Term Inspector */}
          <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50/50 to-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-slate-900">
                选中秩-1 项检视：
                <span className="ml-2">
                  <InlineMath>{selectedTerm.formulaTex}</InlineMath>
                </span>
              </div>
              <div className="rounded-md bg-blue-100 px-2.5 py-1 font-mono text-xs font-semibold text-blue-900">
                标量值 = ({evaluation.termData[safeSelectedIdx].aVal}) × ({evaluation.termData[safeSelectedIdx].bVal}) ={' '}
                {evaluation.termData[safeSelectedIdx].prod}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Mini2x2 vals={selectedTerm.u} title="因子 uᵣ (作用 A)" accent="blue" />
              <Mini2x2 vals={selectedTerm.v} title="因子 vᵣ (作用 B)" accent="amber" />
              <Mini2x2 vals={selectedTerm.w} title="输出基矩阵 Wᵣ" accent="slate" />
              <Mini2x2
                vals={evaluation.termData[safeSelectedIdx].contrib}
                title={`本项贡献 ${selectedTerm.label}·Wᵣ`}
                accent="emerald"
              />
            </div>
            {scheme === 'strassen' && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-700">
                <div>c₁₁ = M₁ + M₄ − M₅ + M₇ = {evaluation.termData[0].prod} + ({evaluation.termData[3].prod}) − ({evaluation.termData[4].prod}) + ({evaluation.termData[6].prod}) = <strong>{evaluation.sumC[0]}</strong></div>
                <div>c₁₂ = M₃ + M₅ = {evaluation.termData[2].prod} + ({evaluation.termData[4].prod}) = <strong>{evaluation.sumC[1]}</strong></div>
                <div>c₂₁ = M₂ + M₄ = {evaluation.termData[1].prod} + ({evaluation.termData[3].prod}) = <strong>{evaluation.sumC[2]}</strong></div>
                <div>c₂₂ = M₁ − M₂ + M₃ + M₆ = {evaluation.termData[0].prod} − ({evaluation.termData[1].prod}) + ({evaluation.termData[2].prod}) + ({evaluation.termData[5].prod}) = <strong>{evaluation.sumC[3]}</strong></div>
              </div>
            )}
          </div>

          {/* Recursive N = 2^k Complexity Comparison */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  张量幂递归效应：<InlineMath>{String.raw`\langle 2,2,2\rangle^{\otimes k} \cong \langle 2^k, 2^k, 2^k\rangle`}</InlineMath>
                </h4>
                <p className="text-xs text-slate-500">
                  从 8 降到 7 仅省下 1 次乘法，但经 k 次张量幂放大后产生指数级加速比 (8/7)ᵏ。
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-slate-700">
                  递归层数 k = <span className="font-mono text-blue-700">{expK}</span>（N = {currentComp.n}）
                </label>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={1}
                  value={expK}
                  onChange={(e) => setExpK(Number(e.target.value))}
                  className="w-32 accent-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <svg viewBox="0 0 460 190" className="w-full rounded-lg border border-slate-100 bg-slate-50/70">
                  {/* Grid lines */}
                  {[0, 3, 6, 9, 12].map((logVal) => {
                    const y = 160 - (logVal / 12) * 135;
                    return (
                      <g key={logVal}>
                        <line x1={48} y1={y} x2={440} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                        <text x={42} y={y + 4} textAnchor="end" fontSize={10} fill="#64748B" fontFamily="monospace">
                          10^{logVal}
                        </text>
                      </g>
                    );
                  })}
                  {/* Axes */}
                  <line x1={48} y1={160} x2={440} y2={160} stroke="#94A3B8" />
                  <line x1={48} y1={20} x2={48} y2={160} stroke="#94A3B8" />

                  {/* Classical 8^k curve */}
                  <polyline
                    fill="none"
                    stroke="#B91C1C"
                    strokeWidth={2.2}
                    points={complexityPoints
                      .map((p) => {
                        const x = 60 + ((p.k - 1) / 11) * 365;
                        const y = 160 - (Math.log10(p.classical) / 12) * 135;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                  {/* Strassen 7^k curve */}
                  <polyline
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth={2.2}
                    points={complexityPoints
                      .map((p) => {
                        const x = 60 + ((p.k - 1) / 11) * 365;
                        const y = 160 - (Math.log10(p.strassen) / 12) * 135;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')}
                  />

                  {/* Current k highlight */}
                  {(() => {
                    const x = 60 + ((expK - 1) / 11) * 365;
                    const yC = 160 - (Math.log10(currentComp.classical) / 12) * 135;
                    const yS = 160 - (Math.log10(currentComp.strassen) / 12) * 135;
                    return (
                      <g>
                        <line x1={x} y1={22} x2={x} y2={160} stroke="#0F766E" strokeDasharray="4 3" strokeWidth={1.3} />
                        <circle cx={x} cy={yC} r={4.5} fill="#B91C1C" />
                        <circle cx={x} cy={yS} r={4.5} fill="#1D4ED8" />
                      </g>
                    );
                  })()}

                  {/* X ticks */}
                  {[1, 3, 6, 9, 12].map((k) => {
                    const x = 60 + ((k - 1) / 11) * 365;
                    return (
                      <text key={k} x={x} y={176} textAnchor="middle" fontSize={10} fill="#475569" fontFamily="monospace">
                        k={k}
                      </text>
                    );
                  })}

                  {/* Legend */}
                  <g transform="translate(65, 28)">
                    <rect x={0} y={0} width={12} height={3} fill="#B91C1C" />
                    <text x={18} y={5} fontSize={10.5} fill="#991B1B" fontWeight="600">
                      经典 N³ = 8ᵏ
                    </text>
                    <rect x={105} y={0} width={12} height={3} fill="#1D4ED8" />
                    <text x={123} y={5} fontSize={10.5} fill="#1E40AF" fontWeight="600">
                      Strassen N^2.807 = 7ᵏ
                    </text>
                  </g>
                </svg>
              </div>
              <div className="space-y-2.5 lg:col-span-5">
                <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3">
                  <div className="text-xs text-rose-800">经典乘法次数 (8^{expK})</div>
                  <div className="font-mono text-lg font-bold text-rose-900">
                    {currentComp.classical.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                  <div className="text-xs text-blue-800">Strassen 乘法次数 (7^{expK})</div>
                  <div className="font-mono text-lg font-bold text-blue-900">
                    {currentComp.strassen.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                  <div className="text-xs text-emerald-800">乘法缩减倍数 (8/7)^{expK}</div>
                  <div className="font-mono text-lg font-bold text-emerald-900">
                    {currentComp.ratio.toFixed(2)}×
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Tab 2: Rank-1 Outer Product Constructor */
        <div className="space-y-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
            在 <InlineMath>{String.raw`\mathbb{R}^2 \otimes \mathbb{R}^2 \otimes \mathbb{R}^2`}</InlineMath> 中构造张量{' '}
            <InlineMath>
              {includeSecond
                ? String.raw`T = u^{(1)}\otimes v^{(1)}\otimes w^{(1)} + u^{(2)}\otimes v^{(2)}\otimes w^{(2)}`
                : String.raw`T = u^{(1)}\otimes v^{(1)}\otimes w^{(1)}`}
            </InlineMath>
            ，逐元素观察其两个 <InlineMath>{String.raw`2\times 2`}</InlineMath> 正面切面{' '}
            <InlineMath>{String.raw`T_{:,:,1}`}</InlineMath> 与 <InlineMath>{String.raw`T_{:,:,2}`}</InlineMath>。
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              外积因子向量设置（整数范围 [-4, 4]）
            </span>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={includeSecond}
                onChange={(e) => setIncludeSecond(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-700"
              />
              叠加第二个秩-1 外积项（观察切面矩阵秩从 ≤1 跃升至 2）
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Term 1 */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/30 p-4">
              <div className="mb-3 text-sm font-semibold text-blue-900">
                第 1 项：<InlineMath>{String.raw`u^{(1)} \otimes v^{(1)} \otimes w^{(1)}`}</InlineMath>
              </div>
              <div className="space-y-2.5">
                {[
                  { label: 'u⁽¹⁾', val: u1, set: setU1 },
                  { label: 'v⁽¹⁾', val: v1, set: setV1 },
                  { label: 'w⁽¹⁾', val: w1, set: setW1 },
                ].map((vec) => (
                  <div key={vec.label} className="flex items-center gap-3">
                    <span className="w-10 font-mono text-xs font-bold text-slate-700">{vec.label} =</span>
                    {[0, 1].map((idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="range"
                          min={-4}
                          max={4}
                          step={1}
                          value={vec.val[idx]}
                          onChange={(e) => {
                            const n = Number(e.target.value);
                            vec.set((prev) => (idx === 0 ? [n, prev[1]] : [prev[0], n]));
                          }}
                          className="w-20 accent-blue-700"
                        />
                        <span className="w-6 text-right font-mono text-xs font-semibold text-slate-800">
                          {vec.val[idx]}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Term 2 */}
            <div
              className={`rounded-xl border p-4 transition ${
                includeSecond ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200 bg-slate-100/60 opacity-50'
              }`}
            >
              <div className="mb-3 text-sm font-semibold text-amber-900">
                第 2 项：<InlineMath>{String.raw`u^{(2)} \otimes v^{(2)} \otimes w^{(2)}`}</InlineMath>
              </div>
              <div className="space-y-2.5">
                {[
                  { label: 'u⁽²⁾', val: u2, set: setU2 },
                  { label: 'v⁽²⁾', val: v2, set: setV2 },
                  { label: 'w⁽²⁾', val: w2, set: setW2 },
                ].map((vec) => (
                  <div key={vec.label} className="flex items-center gap-3">
                    <span className="w-10 font-mono text-xs font-bold text-slate-700">{vec.label} =</span>
                    {[0, 1].map((idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="range"
                          min={-4}
                          max={4}
                          step={1}
                          disabled={!includeSecond}
                          value={vec.val[idx]}
                          onChange={(e) => {
                            const n = Number(e.target.value);
                            vec.set((prev) => (idx === 0 ? [n, prev[1]] : [prev[0], n]));
                          }}
                          className="w-20 accent-amber-600"
                        />
                        <span className="w-6 text-right font-mono text-xs font-semibold text-slate-800">
                          {vec.val[idx]}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Resulting Frontal Slices */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Mini2x2 vals={outerSlices.slice0} title={`正面切面 T_{:,:,1} (矩阵秩 = ${outerSlices.rank0})`} accent="emerald" />
            <Mini2x2 vals={outerSlices.slice1} title={`正面切面 T_{:,:,2} (矩阵秩 = ${outerSlices.rank1})`} accent="emerald" />
            <div className="flex flex-col justify-center rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
              <div className="font-semibold text-slate-900">切面判别诊断：</div>
              <p className="mt-1.5 leading-relaxed">
                <InlineMath>{String.raw`\det(T_{:,:,1}) = ${outerSlices.det0}`}</InlineMath>，
                <InlineMath>{String.raw`\det(T_{:,:,2}) = ${outerSlices.det1}`}</InlineMath>。
              </p>
              <p className="mt-1.5 leading-relaxed text-slate-600">
                {!includeSecond
                  ? '单个外积张量的每个切面都是 w_k·(u vᵀ)，行列式必然为 0，矩阵秩恒 ≤ 1 且两切面成比例。'
                  : outerSlices.rank0 === 2 || outerSlices.rank1 === 2
                    ? '叠加第二项后出现了满秩切面（det ≠ 0），直接证明该张量绝不可能用单个秩-1 外积表示（R(T) ≥ 2）。'
                    : '当前两组向量恰好线性相关导致切面退化，尝试微调 u⁽²⁾ 或 v⁽²⁾ 观察满秩切面！'}
              </p>
            </div>
          </div>
        </div>
      )}
    </InteractiveLab>
  );
}

/* ============================================================================
 * Lab 1.2: FlatteningRankLab
 * Mode-k Matricization / Bipartition Flattening Visualizer for 3-party tensors
 * ========================================================================== */

type TensorKind = 'wires' | 'diagonal' | 'w-state';
type CutKind = 'A|BC' | 'B|AC' | 'C|AB';

interface FlatteningResult {
  rows: string[];
  cols: string[];
  matrix: number[][];
  rank: number;
  formulaTex: string;
  cutEdges: string[];
}

export function FlatteningRankLab() {
  const [tensorKind, setTensorKind] = useState<TensorKind>('wires');
  const [cut, setCut] = useState<CutKind>('A|BC');
  const [q1, setQ1] = useState<number>(2); // wire AB
  const [q2, setQ2] = useState<number>(2); // wire BC
  const [q3, setQ3] = useState<number>(2); // wire CA
  const [qDiag, setQDiag] = useState<number>(3); // diagonal Delta_{A,B,C}(q)
  const [compactCols, setCompactCols] = useState<boolean>(true);

  const flattening: FlatteningResult = useMemo(() => {
    if (tensorKind === 'diagonal') {
      const q = qDiag;
      const rows = Array.from({ length: q }, (_, i) => `e_${i + 1}`);
      const cols: string[] = [];
      const matrix: number[][] = Array.from({ length: q }, () => []);
      for (let j = 0; j < q; j++) {
        for (let k = 0; k < q; k++) {
          const hasNonZero = j === k;
          if (compactCols && !hasNonZero) continue;
          cols.push(`(${j + 1},${k + 1})`);
          for (let i = 0; i < q; i++) {
            matrix[i].push(i === j && j === k ? 1 : 0);
          }
        }
      }
      return {
        rows,
        cols,
        matrix,
        rank: q,
        formulaTex: String.raw`\operatorname{rank}_{${cut.replace('|', '\\mid')}}\bigl(\Delta_{\{A,B,C\}}(${q})\bigr) = ${q}`,
        cutEdges: ['A-B', 'B-C', 'C-A'],
      };
    }

    if (tensorKind === 'w-state') {
      // W = e1⊗e2⊗e2 + e2⊗e1⊗e2 + e2⊗e2⊗e1 (symmetric across all 3 parties!)
      const rows = ['e₁', 'e₂'];
      const cols = ['(1,1)', '(1,2)', '(2,1)', '(2,2)'];
      // Row 0 (e1 at first party): only (2,2) is 1
      // Row 1 (e2 at first party): (1,2) and (2,1) are 1
      const matrix = [
        [0, 0, 0, 1],
        [0, 1, 1, 0],
      ];
      return {
        rows,
        cols,
        matrix,
        rank: 2,
        formulaTex: String.raw`\operatorname{rank}_{${cut.replace('|', '\\mid')}}(T_W) = 2 < \mathrm{R}(T_W) = 3`,
        cutEdges: ['A-B', 'B-C', 'C-A'],
      };
    }

    // Pairwise wire tensor T = E_{AB}(q1) ⊗ E_{BC}(q2) ⊗ E_{CA}(q3)
    // Assign (leftDim1, leftDim2, internalDim) based on cut:
    // A|BC: A has (i in q1, k in q3), internal BC wire is j in q2
    // B|AC: B has (i in q1, j in q2), internal AC wire is k in q3
    // C|AB: C has (j in q2, k in q3), internal AB wire is i in q1
    let dLeft1 = q1;
    let dLeft2 = q3;
    let dInt = q2;
    let cutEdges = ['AB', 'CA'];
    let rankExpr = `${q1} \\cdot ${q3} = ${q1 * q3}`;

    if (cut === 'B|AC') {
      dLeft1 = q1;
      dLeft2 = q2;
      dInt = q3;
      cutEdges = ['AB', 'BC'];
      rankExpr = `${q1} \\cdot ${q2} = ${q1 * q2}`;
    } else if (cut === 'C|AB') {
      dLeft1 = q2;
      dLeft2 = q3;
      dInt = q1;
      cutEdges = ['BC', 'CA'];
      rankExpr = `${q2} \\cdot ${q3} = ${q2 * q3}`;
    }

    const rows: string[] = [];
    for (let a = 1; a <= dLeft1; a++) {
      for (let b = 1; b <= dLeft2; b++) {
        rows.push(`(${a},${b})`);
      }
    }

    const cols: string[] = [];
    const matrix: number[][] = Array.from({ length: rows.length }, () => []);

    if (compactCols) {
      // Show all columns where the internal wire labels match (the exact support columns!)
      for (let a = 1; a <= dLeft1; a++) {
        for (let b = 1; b <= dLeft2; b++) {
          for (let c = 1; c <= dInt; c++) {
            cols.push(`(${a},${c};${c},${b})`);
            for (let rIdx = 0; rIdx < rows.length; rIdx++) {
              const ra = Math.floor(rIdx / dLeft2) + 1;
              const rb = (rIdx % dLeft2) + 1;
              matrix[rIdx].push(ra === a && rb === b ? 1 : 0);
            }
          }
        }
      }
    } else {
      // Full column space (cap at 24 columns if larger to keep UI responsive)
      let count = 0;
      outer: for (let a = 1; a <= dLeft1; a++) {
        for (let c1 = 1; c1 <= dInt; c1++) {
          for (let c2 = 1; c2 <= dInt; c2++) {
            for (let b = 1; b <= dLeft2; b++) {
              if (count >= 24) break outer;
              cols.push(`(${a},${c1};${c2},${b})`);
              for (let rIdx = 0; rIdx < rows.length; rIdx++) {
                const ra = Math.floor(rIdx / dLeft2) + 1;
                const rb = (rIdx % dLeft2) + 1;
                matrix[rIdx].push(ra === a && rb === b && c1 === c2 ? 1 : 0);
              }
              count++;
            }
          }
        }
      }
    }

    return {
      rows,
      cols,
      matrix,
      rank: dLeft1 * dLeft2,
      formulaTex: String.raw`\operatorname{rank}_{${cut.replace('|', '\\mid')}}(T) = ${rankExpr}`,
      cutEdges,
    };
  }, [tensorKind, cut, q1, q2, q3, qDiag, compactCols]);

  // SVG cut line coordinates for triangle A(140,34), B(52,158), C(228,158)
  const cutLine = {
    'A|BC': { x1: 58, y1: 88, x2: 222, y2: 88, labelX: 140, labelY: 79 },
    'B|AC': { x1: 112, y1: 30, x2: 148, y2: 182, labelX: 98, labelY: 116 },
    'C|AB': { x1: 168, y1: 30, x2: 132, y2: 182, labelX: 182, labelY: 116 },
  }[cut];

  const isEdgeCut = (edge: 'AB' | 'BC' | 'CA') => {
    if (tensorKind !== 'wires') return true;
    return flattening.cutEdges.includes(edge);
  };

  return (
    <InteractiveLab
      id="lab-flattening-rank"
      title="实验 1.2：三方张量的二部切分扁平化（Matricization）与切分秩"
      subtitle="选择三方张量与二部切分 A|BC、B|AC 或 C|AB，直观观察跨切分导线如何决定扁平化矩阵的精确秩。"
      tasks={[
        '在「两两导线乘积张量」模式下，将 q₁, q₂, q₃ 调成不同数值（如 2, 3, 2），依次切换三种切分，验证切分秩恒等于跨切分导线维数之积。',
        '切换到「三方共享对角张量 Δ_{A,B,C}(q)」，验证无论选哪一种切分，扁平化矩阵在非零列上都是 q×q 单位阵，切分秩恒等于 q。',
        '观察「W-态张量」：三个切分秩全为 2，但它实际上无法写成 2 个秩-1 外积之和（R(T_W) = 3），体会切分秩只是张量秩的下界。',
      ]}
    >
      {/* Tensor type & Cut selectors */}
      <div className="mb-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">1. 选择三方张量类型</div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'wires', label: '导线乘积 E_AB⊗E_BC⊗E_CA' },
                { id: 'diagonal', label: '共享对角 Δ_{A,B,C}(q)' },
                { id: 'w-state', label: 'W-态张量 T_W' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTensorKind(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  tensorKind === opt.id
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">2. 选择二部切分方式</div>
          <div className="flex flex-wrap gap-2">
            {(['A|BC', 'B|AC', 'C|AB'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCut(c)}
                className={`rounded-lg px-4 py-1.5 font-mono text-xs font-bold transition ${
                  cut === c
                    ? 'bg-rose-700 text-white shadow-xs'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {c.replace('|', ' | ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Parameter Sliders */}
      {tensorKind === 'wires' && (
        <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:grid-cols-3">
          {[
            { label: '导线 AB 维数 q₁', val: q1, set: setQ1 },
            { label: '导线 BC 维数 q₂', val: q2, set: setQ2 },
            { label: '导线 CA 维数 q₃', val: q3, set: setQ3 },
          ].map((s) => (
            <div key={s.label} className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-700">{s.label}</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={1}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-20 accent-blue-700"
                />
                <span className="w-5 text-right font-mono text-sm font-bold text-blue-700">{s.val}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tensorKind === 'diagonal' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-sm font-medium text-slate-700">
            共享标签字母表大小 <InlineMath>{String.raw`q`}</InlineMath>（<InlineMath>{String.raw`\Delta_{\{A,B,C\}}(q) = \sum_{s=1}^q e_s\otimes e_s\otimes e_s`}</InlineMath>）
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={qDiag}
              onChange={(e) => setQDiag(Number(e.target.value))}
              className="w-28 accent-blue-700"
            />
            <span className="w-6 text-right font-mono text-sm font-bold text-blue-700">{qDiag}</span>
          </div>
        </div>
      )}

      {/* Main visual grid: Cut diagram + Flattened matrix */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Cut diagram + summary */}
        <div className="space-y-3 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <svg viewBox="0 0 280 198" className="mx-auto w-full max-w-[300px]">
              {/* Shaded triangle for diagonal / w-state */}
              {tensorKind !== 'wires' && (
                <polygon
                  points="140,34 52,158 228,158"
                  fill={tensorKind === 'diagonal' ? '#EFF6FF' : '#FEF3C7'}
                  stroke={tensorKind === 'diagonal' ? '#93C5FD' : '#FCD34D'}
                  strokeDasharray="4 3"
                  strokeWidth={1.5}
                />
              )}

              {/* Wires */}
              {tensorKind === 'wires' && (
                <>
                  <line
                    x1={140}
                    y1={34}
                    x2={52}
                    y2={158}
                    stroke={isEdgeCut('AB') ? '#B91C1C' : '#94A3B8'}
                    strokeWidth={isEdgeCut('AB') ? 3.5 : 2}
                  />
                  <line
                    x1={52}
                    y1={158}
                    x2={228}
                    y2={158}
                    stroke={isEdgeCut('BC') ? '#B91C1C' : '#94A3B8'}
                    strokeWidth={isEdgeCut('BC') ? 3.5 : 2}
                  />
                  <line
                    x1={228}
                    y1={158}
                    x2={140}
                    y2={34}
                    stroke={isEdgeCut('CA') ? '#B91C1C' : '#94A3B8'}
                    strokeWidth={isEdgeCut('CA') ? 3.5 : 2}
                  />
                  {/* Wire labels */}
                  <rect x={63} y={76} width={38} height={20} rx={4} fill="white" stroke={isEdgeCut('AB') ? '#FCA5A5' : '#CBD5E1'} />
                  <text x={82} y={90} textAnchor="middle" fontSize={11} fontFamily="monospace" fontWeight="700" fill={isEdgeCut('AB') ? '#B91C1C' : '#475569'}>
                    q₁={q1}
                  </text>
                  <rect x={121} y={164} width={38} height={20} rx={4} fill="white" stroke={isEdgeCut('BC') ? '#FCA5A5' : '#CBD5E1'} />
                  <text x={140} y={178} textAnchor="middle" fontSize={11} fontFamily="monospace" fontWeight="700" fill={isEdgeCut('BC') ? '#B91C1C' : '#475569'}>
                    q₂={q2}
                  </text>
                  <rect x={179} y={76} width={38} height={20} rx={4} fill="white" stroke={isEdgeCut('CA') ? '#FCA5A5' : '#CBD5E1'} />
                  <text x={198} y={90} textAnchor="middle" fontSize={11} fontFamily="monospace" fontWeight="700" fill={isEdgeCut('CA') ? '#B91C1C' : '#475569'}>
                    q₃={q3}
                  </text>
                </>
              )}

              {/* Center label for diagonal / w-state */}
              {tensorKind === 'diagonal' && (
                <text x={140} y={120} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1D4ED8">
                  共享标签 s ∈ {'{'}1..{qDiag}{'}'}
                </text>
              )}
              {tensorKind === 'w-state' && (
                <text x={140} y={120} textAnchor="middle" fontSize={11.5} fontWeight="700" fill="#B45309">
                  e₁e₂e₂ + e₂e₁e₂ + e₂e₂e₁
                </text>
              )}

              {/* Cut line */}
              <line
                x1={cutLine.x1}
                y1={cutLine.y1}
                x2={cutLine.x2}
                y2={cutLine.y2}
                stroke="#B91C1C"
                strokeWidth={2.2}
                strokeDasharray="6 4"
              />

              {/* Party nodes */}
              {[
                { name: 'A', x: 140, y: 34, side: cut.startsWith('A') },
                { name: 'B', x: 52, y: 158, side: cut.startsWith('B') },
                { name: 'C', x: 228, y: 158, side: cut.startsWith('C') },
              ].map((node) => (
                <g key={node.name}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18}
                    fill={node.side ? '#1D4ED8' : '#0F766E'}
                    stroke="white"
                    strokeWidth={2.5}
                  />
                  <text x={node.x} y={node.y + 5} textAnchor="middle" fontSize={14} fontWeight="700" fill="white">
                    {node.name}
                  </text>
                </g>
              ))}
            </svg>
            <div className="mt-2 flex items-center justify-center gap-4 text-[11px] text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-700" /> 行指标方
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-teal-700" /> 列指标合并方
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-rose-700" /> 二部切分
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-center">
            <div className="text-xs font-semibold text-emerald-900">当前切分扁平化秩</div>
            <div className="mt-1">
              <BlockMath>{flattening.formulaTex}</BlockMath>
            </div>
            <div className="mt-1 text-xs text-slate-600">
              三个切分秩分别为：
              {tensorKind === 'wires' ? (
                <span className="font-mono font-semibold text-slate-900">
                  {' '}A|BC = {q1 * q3}, B|AC = {q1 * q2}, C|AB = {q2 * q3}
                </span>
              ) : tensorKind === 'diagonal' ? (
                <span className="font-mono font-semibold text-slate-900">
                  {' '}A|BC = B|AC = C|AB = {qDiag}
                </span>
              ) : (
                <span className="font-mono font-semibold text-slate-900"> A|BC = B|AC = C|AB = 2</span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Explicit Flattened Matrix */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                显式扁平化矩阵 <InlineMath>{String.raw`M_{${cut.replace('|', '\\mid')}}(T)`}</InlineMath>
              </div>
              <div className="text-xs text-slate-500">
                矩阵尺寸（当前显示）：{flattening.rows.length} 行 × {flattening.cols.length} 列
              </div>
            </div>
            {tensorKind !== 'w-state' && (
              <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={compactCols}
                  onChange={(e) => setCompactCols(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-blue-700"
                />
                仅显示含非零元的关键列（隐藏全零列）
              </label>
            )}
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-center font-mono text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="border-b border-r border-slate-200 px-2 py-1.5 text-left">行 \ 列</th>
                  {flattening.cols.map((col, cIdx) => (
                    <th key={cIdx} className="border-b border-slate-200 px-1.5 py-1.5 font-normal">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {flattening.matrix.map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-slate-100 last:border-b-0">
                    <td className="border-r border-slate-200 bg-blue-50/50 px-2 py-1 text-left font-semibold text-blue-900">
                      {flattening.rows[rIdx]}
                    </td>
                    {row.map((val, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-1.5 py-1 ${
                          val === 1
                            ? 'bg-emerald-600 font-bold text-white'
                            : 'bg-white text-slate-300'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
            {tensorKind === 'wires' ? (
              <>
                <strong>结构观察：</strong>每一行对应跨切分两条导线的一组取值；不同行在非零列上的支集<strong>两两不交</strong>，因此所有{' '}
                <span className="font-mono font-bold text-slate-900">{flattening.rank}</span> 行彼此正交且线性无关，切分秩精确等于{' '}
                <span className="font-mono font-bold text-emerald-800">{flattening.rank}</span>（内部导线仅重复拷贝列块，不改变矩阵秩！）。
              </>
            ) : tensorKind === 'diagonal' ? (
              <>
                <strong>结构观察：</strong>对角张量 <InlineMath>{String.raw`\Delta_{\{A,B,C\}}(${qDiag})`}</InlineMath>{' '}
                在任意非平凡切分下，第 <InlineMath>{String.raw`s`}</InlineMath> 行仅在列{' '}
                <InlineMath>{String.raw`(s,s)`}</InlineMath> 处为 1，剥离全零列后恰好是{' '}
                <InlineMath>{String.raw`${qDiag}\times ${qDiag}`}</InlineMath> 单位阵，故三方向切分秩恒为{' '}
                <span className="font-mono font-bold text-emerald-800">{qDiag}</span>。
              </>
            ) : (
              <>
                <strong>结构观察：</strong>
                <InlineMath>{String.raw`T_W`}</InlineMath> 在三个对称切分下都得到完全相同的{' '}
                <InlineMath>{String.raw`2\times 4`}</InlineMath> 矩阵，行满秩为 2；因此扁平化秩仅给出下界{' '}
                <InlineMath>{String.raw`\mathrm{R}(T_W)\ge 2`}</InlineMath>，而真实张量秩是 3（见本章习题 3）。
              </>
            )}
          </div>
        </div>
      </div>
    </InteractiveLab>
  );
}
