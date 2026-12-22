import React, { useEffect, useMemo, useRef, useState } from 'react';
import { VizButton, VizCard, VizSlider, StatChip } from './ui';

// ============================================================================
// Shared deterministic PRNG
// ============================================================================

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function useIsDark(): boolean {
  const [dark, setDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);
  return dark;
}

// ============================================================================
// Visualization 1: circuit-cook-levin (4-input, 5-gate circuit -> Tseitin 3-CNF)
// ============================================================================

type InputName = 'x1' | 'x2' | 'x3' | 'x4';
type GateName = 'g1' | 'g2' | 'g3' | 'g4' | 'g5';
type VarName = InputName | GateName;

const VAR_LABEL: Record<VarName, string> = {
  x1: 'x₁',
  x2: 'x₂',
  x3: 'x₃',
  x4: 'x₄',
  g1: 'g₁',
  g2: 'g₂',
  g3: 'g₃',
  g4: 'g₄',
  g5: 'z_out',
};

interface GateSpec {
  id: GateName;
  type: 'NOT' | 'AND' | 'OR';
  inputs: VarName[];
  x: number;
  y: number;
  formula: string;
}

// Planar 0-crossing 4-input 5-gate circuit computing (¬x₁ ∨ (x₂ ∧ x₃)) ∧ (x₃ ∧ x₄)
const CIRCUIT_GATES: GateSpec[] = [
  { id: 'g1', type: 'NOT', inputs: ['x1'], x: 222, y: 58, formula: 'g₁ = ¬x₁' },
  { id: 'g2', type: 'AND', inputs: ['x2', 'x3'], x: 222, y: 162, formula: 'g₂ = x₂ ∧ x₃' },
  { id: 'g4', type: 'AND', inputs: ['x3', 'x4'], x: 222, y: 266, formula: 'g₄ = x₃ ∧ x₄' },
  { id: 'g3', type: 'OR', inputs: ['g1', 'g2'], x: 394, y: 112, formula: 'g₃ = g₁ ∨ g₂' },
  { id: 'g5', type: 'AND', inputs: ['g3', 'g4'], x: 544, y: 189, formula: 'z_out = g₃ ∧ g₄' },
];

interface ClauseSpec {
  id: string;
  owner: GateName | 'out';
  lits: { v: VarName; neg: boolean }[];
}

function buildTseitinClauses(): ClauseSpec[] {
  const list: ClauseSpec[] = [];
  for (const g of CIRCUIT_GATES) {
    if (g.type === 'NOT') {
      const a = g.inputs[0];
      list.push({ id: `${g.id}-1`, owner: g.id, lits: [{ v: a, neg: false }, { v: g.id, neg: false }] });
      list.push({ id: `${g.id}-2`, owner: g.id, lits: [{ v: a, neg: true }, { v: g.id, neg: true }] });
    } else if (g.type === 'AND') {
      const [a, b] = g.inputs;
      list.push({
        id: `${g.id}-1`,
        owner: g.id,
        lits: [
          { v: a, neg: true },
          { v: b, neg: true },
          { v: g.id, neg: false },
        ],
      });
      list.push({ id: `${g.id}-2`, owner: g.id, lits: [{ v: a, neg: false }, { v: g.id, neg: true }] });
      list.push({ id: `${g.id}-3`, owner: g.id, lits: [{ v: b, neg: false }, { v: g.id, neg: true }] });
    } else {
      const [a, b] = g.inputs;
      list.push({
        id: `${g.id}-1`,
        owner: g.id,
        lits: [
          { v: a, neg: false },
          { v: b, neg: false },
          { v: g.id, neg: true },
        ],
      });
      list.push({ id: `${g.id}-2`, owner: g.id, lits: [{ v: a, neg: true }, { v: g.id, neg: false }] });
      list.push({ id: `${g.id}-3`, owner: g.id, lits: [{ v: b, neg: true }, { v: g.id, neg: false }] });
    }
  }
  list.push({ id: 'out-1', owner: 'out', lits: [{ v: 'g5', neg: false }] });
  return list;
}

const TSEITIN_CLAUSES = buildTseitinClauses();

function evalCircuit(inputs: Record<InputName, 0 | 1>): Record<GateName, 0 | 1> {
  const g1 = (inputs.x1 ? 0 : 1) as 0 | 1;
  const g2 = (inputs.x2 & inputs.x3) as 0 | 1;
  const g4 = (inputs.x3 & inputs.x4) as 0 | 1;
  const g3 = (g1 | g2) as 0 | 1;
  const g5 = (g3 & g4) as 0 | 1;
  return { g1, g2, g3, g4, g5 };
}

const CircuitCookLevin: React.FC<{ caption?: string }> = ({ caption }) => {
  const [inputs, setInputs] = useState<Record<InputName, 0 | 1>>({
    x1: 1,
    x2: 1,
    x3: 1,
    x4: 1,
  });
  const [tampered, setTampered] = useState<Partial<Record<GateName, boolean>>>({});
  const [hoveredGate, setHoveredGate] = useState<GateName | 'out' | null>(null);

  const honest = useMemo(() => evalCircuit(inputs), [inputs]);
  const vars: Record<VarName, 0 | 1> = useMemo(() => {
    const g = { ...honest };
    (Object.keys(honest) as GateName[]).forEach((k) => {
      if (tampered[k]) g[k] = (1 - honest[k]) as 0 | 1;
    });
    return { ...inputs, ...g };
  }, [inputs, honest, tampered]);

  const clauseResults = useMemo(() => {
    return TSEITIN_CLAUSES.map((c) => {
      const litVals = c.lits.map((l) => (l.neg ? 1 - vars[l.v] : vars[l.v]));
      const sat = litVals.some((v) => v === 1);
      return { ...c, sat, litVals };
    });
  }, [vars]);

  const satCount = clauseResults.filter((c) => c.sat).length;
  const tamperedCount = (Object.values(tampered) as boolean[]).filter(Boolean).length;
  const localBroken = clauseResults.filter((c) => c.owner !== 'out' && !c.sat).length;
  const outBroken = clauseResults.some((c) => c.owner === 'out' && !c.sat);

  const toggleInput = (name: InputName) => {
    setInputs((prev) => ({ ...prev, [name]: (1 - prev[name]) as 0 | 1 }));
  };

  const toggleTamper = (g: GateName) => {
    setTampered((prev) => ({ ...prev, [g]: !prev[g] }));
  };

  const wireColor = (v: VarName) => {
    if (v !== 'x1' && v !== 'x2' && v !== 'x3' && v !== 'x4' && tampered[v]) {
      return 'var(--accent-plum)';
    }
    return vars[v] === 1 ? 'var(--accent-teal)' : 'var(--border-strong)';
  };

  const wireWidth = (v: VarName) => (vars[v] === 1 ? 3 : 2);

  const inputCoords: Record<InputName, { x: number; y: number }> = {
    x1: { x: 64, y: 58 },
    x2: { x: 64, y: 146 },
    x3: { x: 64, y: 214 },
    x4: { x: 64, y: 282 },
  };

  const renderGateShape = (g: GateSpec) => {
    const isTamp = Boolean(tampered[g.id]);
    const isHover = hoveredGate === g.id || (g.id === 'g5' && hoveredGate === 'out');
    const brokenHere = clauseResults.some((c) => c.owner === g.id && !c.sat);
    const stroke = isTamp || brokenHere
      ? 'var(--accent-plum)'
      : isHover
        ? 'var(--accent-indigo)'
        : vars[g.id] === 1
          ? 'var(--accent-teal)'
          : 'var(--border-strong)';
    const fill = isTamp || brokenHere
      ? 'var(--accent-plum-soft)'
      : vars[g.id] === 1
        ? 'var(--accent-teal-soft)'
        : 'var(--bg-surface)';

    return (
      <g
        key={g.id}
        onClick={() => toggleTamper(g.id)}
        onMouseEnter={() => setHoveredGate(g.id)}
        onMouseLeave={() => setHoveredGate(null)}
        style={{ cursor: 'pointer' }}
      >
        {g.type === 'NOT' && (
          <>
            <polygon
              points={`${g.x - 24},${g.y - 22} ${g.x - 24},${g.y + 22} ${g.x + 18},${g.y}`}
              fill={fill}
              stroke={stroke}
              strokeWidth={isTamp || isHover ? 2.6 : 2}
              strokeLinejoin="round"
            />
            <circle cx={g.x + 24} cy={g.y} r={5.5} fill={fill} stroke={stroke} strokeWidth={2} />
          </>
        )}
        {g.type === 'AND' && (
          <path
            d={`M ${g.x - 26} ${g.y - 26} L ${g.x} ${g.y - 26} A 26 26 0 0 1 ${g.x} ${g.y + 26} L ${g.x - 26} ${g.y + 26} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={isTamp || isHover ? 2.6 : 2}
            strokeLinejoin="round"
          />
        )}
        {g.type === 'OR' && (
          <path
            d={`M ${g.x - 28} ${g.y - 26} Q ${g.x - 14} ${g.y} ${g.x - 28} ${g.y + 26} Q ${g.x + 6} ${g.y + 26} ${g.x + 28} ${g.y} Q ${g.x + 6} ${g.y - 26} ${g.x - 28} ${g.y - 26} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={isTamp || isHover ? 2.6 : 2}
            strokeLinejoin="round"
          />
        )}
        <text
          x={g.type === 'NOT' ? g.x - 8 : g.x - 2}
          y={g.y + 4}
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill={isTamp || brokenHere ? 'var(--accent-plum)' : 'var(--text-ink)'}
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {g.type}
        </text>
        {/* Gate variable & value pill above */}
        <text
          x={g.x}
          y={g.y - 32}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill={isTamp ? 'var(--accent-plum)' : 'var(--text-secondary)'}
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {`${VAR_LABEL[g.id]}=${vars[g.id]}${isTamp ? ' (已篡改)' : ''}`}
        </text>
      </g>
    );
  };

  return (
    <VizCard
      eyebrow="Module 1 · 电路版 Cook–Levin / Tseitin 归约"
      title="布尔电路 → 等价可满足 3-CNF 公式转换器"
      description="每个逻辑门都被翻译成 2–3 条局部约束子句。点击输入切换真假，或直接点击任意门变量「篡改」其赋值，实时观察哪条 Tseitin 子句崩溃。"
      footer={
        caption ?? (
          <span>
            <strong>试试看：</strong>先把 <code>x₁=0</code> 让输出保持 <code>z_out=1</code>（15/15 子句全满足），然后点击电路上的 <code>g₂</code> 或 <code>g₃</code> 门篡改其值——你会看到至少一条局部约束子句立刻标红违背，证明任何骗过电路的假赋值都逃不过 3-CNF 验证！
          </span>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {/* Top quick control bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[0.78rem] font-medium mr-1" style={{ color: 'var(--text-tertiary)' }}>
              输入赋值：
            </span>
            {(['x1', 'x2', 'x3', 'x4'] as InputName[]).map((inp) => (
              <VizButton
                key={inp}
                active={inputs[inp] === 1}
                onClick={() => toggleInput(inp)}
              >
                {`${VAR_LABEL[inp]} = ${inputs[inp]}`}
              </VizButton>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <VizButton
              onClick={() => setInputs({ x1: 1, x2: 0, x3: 1, x4: 1 })}
            >
              置为 UNSAT 输入
            </VizButton>
            <VizButton
              variant="danger"
              onClick={() => setTampered({})}
              disabled={tamperedCount === 0}
            >
              恢复诚实门赋值
            </VizButton>
          </div>
        </div>

        {/* SVG Circuit */}
        <div
          className="rounded-xl border p-2 overflow-x-auto"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <svg viewBox="0 0 690 322" className="w-full h-auto block" role="img" aria-label="4 输入 5 门布尔电路图">
            {/* Wires (drawn before gates/inputs for crisp joints) */}
            {/* x1 -> g1 */}
            <line x1={88} y1={58} x2={198} y2={58} stroke={wireColor('x1')} strokeWidth={wireWidth('x1')} />
            {/* x2 -> g2 top */}
            <line x1={88} y1={146} x2={196} y2={146} stroke={wireColor('x2')} strokeWidth={wireWidth('x2')} />
            {/* x3 -> split -> g2 bottom & g4 top */}
            <path
              d="M 88 214 L 132 214 L 132 178 L 196 178"
              fill="none"
              stroke={wireColor('x3')}
              strokeWidth={wireWidth('x3')}
              strokeLinejoin="round"
            />
            <path
              d="M 132 214 L 132 250 L 196 250"
              fill="none"
              stroke={wireColor('x3')}
              strokeWidth={wireWidth('x3')}
              strokeLinejoin="round"
            />
            <circle cx={132} cy={214} r={3.8} fill={wireColor('x3')} />
            {/* x4 -> g4 bottom */}
            <line x1={88} y1={282} x2={196} y2={282} stroke={wireColor('x4')} strokeWidth={wireWidth('x4')} />

            {/* g1 -> g3 top */}
            <path
              d="M 252 58 L 312 58 L 312 96 L 372 96"
              fill="none"
              stroke={wireColor('g1')}
              strokeWidth={wireWidth('g1')}
              strokeDasharray={tampered.g1 ? '5 3' : undefined}
              strokeLinejoin="round"
            />
            {/* g2 -> g3 bottom */}
            <path
              d="M 248 162 L 312 162 L 312 128 L 372 128"
              fill="none"
              stroke={wireColor('g2')}
              strokeWidth={wireWidth('g2')}
              strokeDasharray={tampered.g2 ? '5 3' : undefined}
              strokeLinejoin="round"
            />
            {/* g3 -> g5 top */}
            <path
              d="M 422 112 L 472 112 L 472 173 L 518 173"
              fill="none"
              stroke={wireColor('g3')}
              strokeWidth={wireWidth('g3')}
              strokeDasharray={tampered.g3 ? '5 3' : undefined}
              strokeLinejoin="round"
            />
            {/* g4 -> g5 bottom */}
            <path
              d="M 248 266 L 472 266 L 472 205 L 518 205"
              fill="none"
              stroke={wireColor('g4')}
              strokeWidth={wireWidth('g4')}
              strokeDasharray={tampered.g4 ? '5 3' : undefined}
              strokeLinejoin="round"
            />
            {/* g5 -> output */}
            <line
              x1={570}
              y1={189}
              x2={608}
              y2={189}
              stroke={wireColor('g5')}
              strokeWidth={wireWidth('g5')}
              strokeDasharray={tampered.g5 ? '5 3' : undefined}
            />

            {/* Input nodes */}
            {(['x1', 'x2', 'x3', 'x4'] as InputName[]).map((inp) => {
              const pt = inputCoords[inp];
              const on = vars[inp] === 1;
              return (
                <g key={inp} onClick={() => toggleInput(inp)} style={{ cursor: 'pointer' }}>
                  <rect
                    x={pt.x - 46}
                    y={pt.y - 16}
                    width={70}
                    height={32}
                    rx={8}
                    fill={on ? 'var(--accent-teal-soft)' : 'var(--bg-muted)'}
                    stroke={on ? 'var(--accent-teal)' : 'var(--border-strong)'}
                    strokeWidth={1.8}
                  />
                  <text
                    x={pt.x - 11}
                    y={pt.y + 4.5}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill={on ? 'var(--accent-teal)' : 'var(--text-secondary)'}
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {`${VAR_LABEL[inp]}=${vars[inp]}`}
                  </text>
                </g>
              );
            })}

            {/* Gate shapes */}
            {CIRCUIT_GATES.map(renderGateShape)}

            {/* Output assertion pill */}
            <g
              onMouseEnter={() => setHoveredGate('out')}
              onMouseLeave={() => setHoveredGate(null)}
            >
              <rect
                x={608}
                y={166}
                width={72}
                height={46}
                rx={10}
                fill={vars.g5 === 1 ? 'var(--accent-teal)' : 'var(--accent-plum-soft)'}
                stroke={vars.g5 === 1 ? 'var(--accent-teal)' : 'var(--accent-plum)'}
                strokeWidth={2}
              />
              <text
                x={644}
                y={185}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={vars.g5 === 1 ? '#ffffff' : 'var(--accent-plum)'}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                z_out
              </text>
              <text
                x={644}
                y={204}
                textAnchor="middle"
                fontSize="14"
                fontWeight="800"
                fill={vars.g5 === 1 ? '#ffffff' : 'var(--accent-plum)'}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {vars.g5 === 1 ? '1 ✓' : '0 ✗'}
              </text>
            </g>

            {/* Footer helper inside SVG */}
            <text
              x={345}
              y={312}
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--text-tertiary)"
            >
              点击左侧输入 pill 切换 0/1 ｜ 点击任意逻辑门直接篡改该中间变量 gᵢ ｜ 绿线=1，灰线=0，梅红虚线=被篡改
            </text>
          </svg>
        </div>

        {/* Tseitin Clause Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CIRCUIT_GATES.map((g) => {
            const group = clauseResults.filter((c) => c.owner === g.id);
            const allOk = group.every((c) => c.sat);
            const isTamp = Boolean(tampered[g.id]);
            return (
              <div
                key={g.id}
                onMouseEnter={() => setHoveredGate(g.id)}
                onMouseLeave={() => setHoveredGate(null)}
                className="rounded-xl border p-3 flex flex-col gap-2"
                style={{
                  backgroundColor: allOk ? 'var(--bg-muted)' : 'var(--accent-plum-soft)',
                  borderColor: allOk ? 'var(--border-hairline)' : 'var(--accent-plum)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono-code text-[0.8rem] font-bold"
                    style={{ color: allOk ? 'var(--text-ink)' : 'var(--accent-plum)' }}
                  >
                    {g.formula}
                  </span>
                  <VizButton
                    variant={isTamp ? 'danger' : 'default'}
                    onClick={() => toggleTamper(g.id)}
                  >
                    {isTamp ? '还原' : '篡改'}
                  </VizButton>
                </div>
                <div className="flex flex-col gap-1">
                  {group.map((cl) => (
                    <div
                      key={cl.id}
                      className="rounded-lg px-2 py-1 border flex items-center justify-between gap-2 font-mono-code text-[0.76rem]"
                      style={{
                        backgroundColor: cl.sat ? 'var(--bg-surface)' : 'var(--accent-plum)',
                        borderColor: cl.sat ? 'var(--border-hairline)' : 'var(--accent-plum)',
                        color: cl.sat ? 'var(--text-ink)' : '#ffffff',
                      }}
                    >
                      <span>
                        {'('}
                        {cl.lits.map((l, idx) => (
                          <React.Fragment key={idx}>
                            {idx > 0 && ' ∨ '}
                            <span
                              style={{
                                fontWeight: cl.litVals[idx] === 1 ? 800 : 400,
                                textDecoration: cl.sat && cl.litVals[idx] === 0 ? 'line-through' : 'none',
                                opacity: cl.sat && cl.litVals[idx] === 0 ? 0.6 : 1,
                              }}
                            >
                              {l.neg ? '¬' : ''}
                              {VAR_LABEL[l.v]}
                            </span>
                          </React.Fragment>
                        ))}
                        {')'}
                      </span>
                      <span className="text-[0.7rem] font-bold shrink-0">
                        {cl.sat ? '✓' : '违背!'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Output assertion card */}
          {(() => {
            const outCl = clauseResults.find((c) => c.owner === 'out')!;
            return (
              <div
                onMouseEnter={() => setHoveredGate('out')}
                onMouseLeave={() => setHoveredGate(null)}
                className="rounded-xl border p-3 flex flex-col justify-between gap-2"
                style={{
                  backgroundColor: outCl.sat ? 'var(--accent-teal-soft)' : 'var(--accent-amber-soft)',
                  borderColor: outCl.sat ? 'var(--accent-teal)' : 'var(--accent-amber)',
                }}
              >
                <div className="flex flex-col gap-1">
                  <span
                    className="font-mono-code text-[0.8rem] font-bold"
                    style={{ color: outCl.sat ? 'var(--accent-teal)' : 'var(--accent-amber)' }}
                  >
                    输出断言子句
                  </span>
                  <span className="text-[0.74rem]" style={{ color: 'var(--text-secondary)' }}>
                    强制要求电路最终输出为真：等价于检查 CIRCUIT-SAT 是否存在使输出=1的输入。
                  </span>
                </div>
                <div
                  className="rounded-lg px-2.5 py-2 border flex items-center justify-between font-mono-code text-[0.84rem] font-bold"
                  style={{
                    backgroundColor: outCl.sat ? 'var(--bg-surface)' : 'var(--accent-amber)',
                    borderColor: outCl.sat ? 'var(--accent-teal)' : 'var(--accent-amber)',
                    color: outCl.sat ? 'var(--accent-teal)' : '#ffffff',
                  }}
                >
                  <span>(z_out)</span>
                  <span>{outCl.sat ? '✓ 满足' : '✗ 输出为 0'}</span>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Summary chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <StatChip label="CNF 变量数" value="9 (4x + 5g)" tone="neutral" />
          <StatChip label="Tseitin 3-CNF 子句数" value={`${TSEITIN_CLAUSES.length} 条`} tone="indigo" />
          <StatChip
            label="当前满足子句"
            value={`${satCount} / ${TSEITIN_CLAUSES.length}`}
            tone={satCount === TSEITIN_CLAUSES.length ? 'teal' : localBroken > 0 ? 'plum' : 'amber'}
          />
          <StatChip
            label="整体判定"
            value={
              localBroken > 0
                ? `门约束冲突 (${localBroken})`
                : outBroken
                  ? '合法计算但输出=0'
                  : 'φ(x,g) = 1 ✓'
            }
            tone={localBroken > 0 ? 'plum' : outBroken ? 'amber' : 'teal'}
          />
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// Visualization 2: random-sat-phase (Real in-browser DPLL Random 3-SAT Lab)
// ============================================================================

const ALPHA_CRITICAL = 4.267;
const ALPHA_FIRST_MOMENT = 1 / Math.log2(8 / 7); // ≈ 5.19089

const ALPHA_GRID = [
  1.0, 1.5, 2.0, 2.5, 3.0, 3.4, 3.8, 4.0, 4.2, 4.4, 4.6, 4.8, 5.0, 5.2, 5.5, 6.0, 6.5, 7.0,
];

type Clause3 = [number, number, number];

function generateRandom3SAT(n: number, m: number, rng: () => number): Clause3[] {
  const clauses: Clause3[] = [];
  for (let i = 0; i < m; i++) {
    // Pick 3 distinct variables in 1..n
    const a = 1 + Math.floor(rng() * n);
    let b = 1 + Math.floor(rng() * (n - 1));
    if (b >= a) b += 1;
    let c = 1 + Math.floor(rng() * (n - 2));
    const minAB = a < b ? a : b;
    const maxAB = a < b ? b : a;
    if (c >= minAB) c += 1;
    if (c >= maxAB) c += 1;
    clauses.push([
      rng() < 0.5 ? a : -a,
      rng() < 0.5 ? b : -b,
      rng() < 0.5 ? c : -c,
    ]);
  }
  return clauses;
}

interface DpllResult {
  sat: boolean;
  decisions: number;
  propagations: number;
  pureElims: number;
  assignment: Int8Array | null;
  trace: string[];
  hitLimit: boolean;
}

function solveDPLL(
  n: number,
  clauses: Clause3[],
  recordTrace: boolean = false,
  maxDecisions: number = 120000,
): DpllResult {
  const assign = new Int8Array(n + 1); // 0 unassigned, 1 true, -1 false
  const trail: number[] = [];
  const trace: string[] = [];
  let decisions = 0;
  let propagations = 0;
  let pureElims = 0;
  let hitLimit = false;
  const posCnt = new Int32Array(n + 1);
  const negCnt = new Int32Array(n + 1);
  const momPos = new Int32Array(n + 1);
  const momNeg = new Int32Array(n + 1);

  const litVal = (lit: number): number => {
    const v = lit > 0 ? lit : -lit;
    const a = assign[v];
    if (a === 0) return 0;
    return (lit > 0 ? a : -a); // 1 true, -1 false
  };

  const pushAssign = (lit: number) => {
    const v = lit > 0 ? lit : -lit;
    assign[v] = lit > 0 ? 1 : -1;
    trail.push(v);
  };

  const undoTo = (mark: number) => {
    while (trail.length > mark) {
      assign[trail.pop()!] = 0;
    }
  };

  const addTrace = (msg: string) => {
    if (recordTrace && trace.length < 28) trace.push(msg);
  };

  const m = clauses.length;

  const unitPropagate = (): boolean => {
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < m; i++) {
        const cl = clauses[i];
        let sat = false;
        let unassigned = 0;
        let unitLit = 0;
        for (let k = 0; k < 3; k++) {
          const lv = litVal(cl[k]);
          if (lv === 1) {
            sat = true;
            break;
          }
          if (lv === 0) {
            unassigned++;
            unitLit = cl[k];
          }
        }
        if (sat) continue;
        if (unassigned === 0) {
          addTrace(`冲突：子句 #${i + 1} 全假，回溯`);
          return false;
        }
        if (unassigned === 1) {
          pushAssign(unitLit);
          propagations++;
          changed = true;
          addTrace(`单位传播：子句 #${i + 1} 强制 ${unitLit > 0 ? `x${unitLit}=1` : `x${-unitLit}=0`}`);
        }
      }
    }
    return true;
  };

  const eliminatePureLiterals = () => {
    for (let v = 1; v <= n; v++) {
      posCnt[v] = 0;
      negCnt[v] = 0;
    }
    for (let i = 0; i < m; i++) {
      const cl = clauses[i];
      let sat = false;
      for (let k = 0; k < 3; k++) {
        if (litVal(cl[k]) === 1) {
          sat = true;
          break;
        }
      }
      if (sat) continue;
      for (let k = 0; k < 3; k++) {
        const l = cl[k];
        const v = l > 0 ? l : -l;
        if (assign[v] === 0) {
          if (l > 0) posCnt[v]++;
          else negCnt[v]++;
        }
      }
    }
    for (let v = 1; v <= n; v++) {
      if (assign[v] !== 0) continue;
      if (posCnt[v] > 0 && negCnt[v] === 0) {
        pushAssign(v);
        pureElims++;
        addTrace(`纯文字消元：x${v}=1`);
      } else if (negCnt[v] > 0 && posCnt[v] === 0) {
        pushAssign(-v);
        pureElims++;
        addTrace(`纯文字消元：x${v}=0`);
      }
    }
  };

  const dfs = (depth: number): boolean => {
    const mark = trail.length;
    if (!unitPropagate()) {
      undoTo(mark);
      return false;
    }
    eliminatePureLiterals();

    // Find minimum unsatisfied clause length & MOM score
    let minLen = 4;
    let allSat = true;
    for (let i = 0; i < m; i++) {
      const cl = clauses[i];
      let sat = false;
      let u = 0;
      for (let k = 0; k < 3; k++) {
        const lv = litVal(cl[k]);
        if (lv === 1) {
          sat = true;
          break;
        }
        if (lv === 0) u++;
      }
      if (!sat) {
        allSat = false;
        if (u === 0) {
          undoTo(mark);
          return false;
        }
        if (u < minLen) minLen = u;
      }
    }
    if (allSat) return true;

    if (decisions >= maxDecisions) {
      hitLimit = true;
      undoTo(mark);
      return false;
    }

    for (let v = 1; v <= n; v++) {
      momPos[v] = 0;
      momNeg[v] = 0;
    }
    for (let i = 0; i < m; i++) {
      const cl = clauses[i];
      let sat = false;
      let u = 0;
      for (let k = 0; k < 3; k++) {
        const lv = litVal(cl[k]);
        if (lv === 1) {
          sat = true;
          break;
        }
        if (lv === 0) u++;
      }
      if (!sat && u === minLen) {
        for (let k = 0; k < 3; k++) {
          const l = cl[k];
          const v = l > 0 ? l : -l;
          if (assign[v] === 0) {
            if (l > 0) momPos[v]++;
            else momNeg[v]++;
          }
        }
      }
    }

    let bestVar = 0;
    let bestScore = -1;
    for (let v = 1; v <= n; v++) {
      if (assign[v] !== 0) continue;
      const p = momPos[v];
      const ng = momNeg[v];
      const score = (p + ng) * 4 + (p < ng ? p : ng);
      if (score > bestScore) {
        bestScore = score;
        bestVar = v;
      }
    }
    if (bestVar === 0) {
      undoTo(mark);
      return false;
    }

    const firstLit = momPos[bestVar] >= momNeg[bestVar] ? bestVar : -bestVar;
    decisions++;
    const branchMark = trail.length;
    addTrace(`层${depth} 分支：先试 ${firstLit > 0 ? `x${bestVar}=1` : `x${bestVar}=0`} (MOM)`);
    pushAssign(firstLit);
    if (dfs(depth + 1)) return true;
    undoTo(branchMark);

    addTrace(`层${depth} 反支：改试 ${firstLit > 0 ? `x${bestVar}=0` : `x${bestVar}=1`}`);
    pushAssign(-firstLit);
    if (dfs(depth + 1)) return true;

    undoTo(mark);
    return false;
  };

  const sat = dfs(0);
  if (sat) {
    // Assign remaining free variables to 1 for a complete verified witness
    for (let v = 1; v <= n; v++) {
      if (assign[v] === 0) assign[v] = 1;
    }
  }
  return {
    sat,
    decisions,
    propagations,
    pureElims,
    assignment: sat ? assign.slice() : null,
    trace,
    hitLimit,
  };
}

interface PhasePoint {
  alpha: number;
  m: number;
  satRate: number;
  avgDecisions: number;
  maxDecisions: number;
  samples: number;
}

function runSingleAlphaPoint(n: number, alpha: number, samples: number, baseSeed: number): PhasePoint {
  const m = Math.max(1, Math.round(alpha * n));
  const rng = mulberry32(baseSeed ^ (n * 7919) ^ Math.round(alpha * 1000) * 104729);
  let satCnt = 0;
  let decSum = 0;
  let decMax = 0;
  for (let s = 0; s < samples; s++) {
    const clauses = generateRandom3SAT(n, m, rng);
    const res = solveDPLL(n, clauses, false, 80000);
    if (res.sat) satCnt++;
    decSum += res.decisions;
    if (res.decisions > decMax) decMax = res.decisions;
  }
  return {
    alpha,
    m,
    satRate: satCnt / samples,
    avgDecisions: decSum / samples,
    maxDecisions: decMax,
    samples,
  };
}

function runFullSweepSync(n: number, samples: number, seed: number): PhasePoint[] {
  return ALPHA_GRID.map((alpha) => runSingleAlphaPoint(n, alpha, samples, seed));
}

const RandomSatPhase: React.FC<{ caption?: string }> = ({ caption }) => {
  const [nVars, setNVars] = useState<number>(14);
  const [samples, setSamples] = useState<number>(18);
  const [seed, setSeed] = useState<number>(4201);
  const [points, setPoints] = useState<PhasePoint[]>(() => runFullSweepSync(14, 18, 4201));
  const [running, setRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(ALPHA_GRID.length);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const runIdRef = useRef<number>(0);

  // Single instance inspector
  const [singleAlpha, setSingleAlpha] = useState<number>(4.3);
  const [singleSeed, setSingleSeed] = useState<number>(101);
  const [singleRun, setSingleRun] = useState<{ clauses: Clause3[]; result: DpllResult; n: number; m: number }>(() => {
    const m = Math.round(4.3 * 14);
    const clauses = generateRandom3SAT(14, m, mulberry32(101));
    return { clauses, result: solveDPLL(14, clauses, true), n: 14, m };
  });

  useEffect(() => {
    return () => {
      runIdRef.current++;
    };
  }, []);

  const startSweep = (targetN: number = nVars, targetSamples: number = samples, targetSeed: number = seed + 17) => {
    const myRun = ++runIdRef.current;
    setSeed(targetSeed);
    setRunning(true);
    setProgress(0);
    setPoints([]);
    setHoverIdx(null);

    let idx = 0;
    const step = () => {
      if (runIdRef.current !== myRun) return;
      const batch = targetN >= 22 ? 1 : 3;
      const added: PhasePoint[] = [];
      for (let b = 0; b < batch && idx < ALPHA_GRID.length; b++, idx++) {
        added.push(runSingleAlphaPoint(targetN, ALPHA_GRID[idx], targetSamples, targetSeed));
      }
      setPoints((prev) => [...prev, ...added]);
      setProgress(idx);
      if (idx < ALPHA_GRID.length) {
        window.setTimeout(step, 0);
      } else {
        setRunning(false);
      }
    };
    window.setTimeout(step, 0);
  };

  const inspectSingle = (nextAlpha = singleAlpha, nextSeed = singleSeed + 29, targetN = nVars) => {
    setSingleAlpha(nextAlpha);
    setSingleSeed(nextSeed);
    const m = Math.max(1, Math.round(nextAlpha * targetN));
    const clauses = generateRandom3SAT(targetN, m, mulberry32(nextSeed * 313 + Math.round(nextAlpha * 100)));
    const result = solveDPLL(targetN, clauses, true);
    setSingleRun({ clauses, result, n: targetN, m });
  };

  const peakPt = useMemo(() => {
    if (points.length === 0) return null;
    return points.reduce((best, p) => (p.avgDecisions > best.avgDecisions ? p : best), points[0]);
  }, [points]);

  // Chart dimensions
  const svgW = 680;
  const svgH = 290;
  const pad = { l: 54, r: 60, t: 28, b: 40 };
  const pW = svgW - pad.l - pad.r;
  const pH = svgH - pad.t - pad.b;

  const mapX = (a: number) => pad.l + ((a - 1.0) / 6.0) * pW;
  const mapSatY = (r: number) => pad.t + pH - r * pH;
  const maxDec = Math.max(5, ...(points.map((p) => p.avgDecisions)));
  const yDecCeil = Math.ceil(maxDec * 1.15);
  const mapDecY = (d: number) => pad.t + pH - (d / yDecCeil) * pH;

  const satLine = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(p.alpha).toFixed(1)},${mapSatY(p.satRate).toFixed(1)}`)
    .join(' ');
  const satArea =
    points.length > 0
      ? `${satLine} L${mapX(points[points.length - 1].alpha).toFixed(1)},${(pad.t + pH).toFixed(1)} L${mapX(points[0].alpha).toFixed(1)},${(pad.t + pH).toFixed(1)} Z`
      : '';
  const decLine = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(p.alpha).toFixed(1)},${mapDecY(p.avgDecisions).toFixed(1)}`)
    .join(' ');

  const activePt = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : peakPt;

  return (
    <VizCard
      eyebrow="Module 1 · 真实浏览器内 DPLL 实验台"
      title="随机 3-SAT 可满足性相变与「最难区域」尖峰"
      description="在浏览器内实时生成随机 3-SAT 公式并运行精确 DPLL 求解器（含单位传播、纯文字消元与 MOM 分支启发式）。随子句密度 α = m/n 增大，可满足率陡降成悬崖，求解耗时在临界点 α_c ≈ 4.267 附近暴涨成峰。"
      footer={
        caption ?? (
          <span>
            <strong>试试看：</strong>先观察 <code>n=14</code> 的曲线，再切换到 <code>n=22</code> 点击「运行相变扫描」——悬崖会变得更陡，平均回溯峰值急剧拔高！悬停任意点查看统计，点击可把该密度同步到下方单实例检验栏。
          </span>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[0.78rem] font-medium mr-1" style={{ color: 'var(--text-tertiary)' }}>
              变量数 n：
            </span>
            {[10, 14, 18, 22].map((nv) => (
              <VizButton
                key={nv}
                active={nVars === nv}
                disabled={running}
                onClick={() => {
                  setNVars(nv);
                  startSweep(nv, samples, seed + 13);
                  inspectSingle(singleAlpha, singleSeed + 7, nv);
                }}
              >
                {`n = ${nv}`}
              </VizButton>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <VizButton
              variant="primary"
              disabled={running}
              onClick={() => startSweep(nVars, samples, seed + 17)}
            >
              {running ? `扫描中 (${progress}/${ALPHA_GRID.length})…` : '运行相变扫描（新种子）'}
            </VizButton>
          </div>
        </div>

        <VizSlider
          label="每个子句密度采样实例数（样本越多曲线越平滑）"
          value={samples}
          min={10}
          max={28}
          step={2}
          displayValue={`${samples} 个/点`}
          onChange={setSamples}
        />

        {/* Dual-axis SVG */}
        <div
          className="rounded-xl border p-2.5 overflow-x-auto flex flex-col gap-2"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[0.75rem]">
            <div className="flex flex-wrap gap-3">
              <span className="font-semibold" style={{ color: 'var(--accent-teal)' }}>
                ━━ 左轴：Pr[SAT] 可满足率
              </span>
              <span className="font-semibold" style={{ color: 'var(--accent-plum)' }}>
                ━━ 右轴：平均 DPLL 分支决策数
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              <span style={{ color: 'var(--accent-indigo)' }}>╌ α_c ≈ 4.267</span>
              <span style={{ color: 'var(--accent-amber)' }}>╌ 一阶矩上界 ≈ 5.191</span>
            </div>
          </div>

          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto block" role="img" aria-label="随机 3-SAT 相变双轴图">
            {/* Horizontal grid for SAT rate */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const py = mapSatY(t);
              return (
                <g key={t}>
                  <line
                    x1={pad.l}
                    y1={py}
                    x2={svgW - pad.r}
                    y2={py}
                    stroke="var(--border-hairline)"
                    strokeWidth={1}
                  />
                  <text
                    x={pad.l - 8}
                    y={py + 4}
                    textAnchor="end"
                    fontSize="10.5"
                    fill="var(--accent-teal)"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {`${Math.round(t * 100)}%`}
                  </text>
                </g>
              );
            })}

            {/* Right axis ticks (decisions) */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const v = t * yDecCeil;
              const py = mapDecY(v);
              return (
                <text
                  key={`rd-${t}`}
                  x={svgW - pad.r + 8}
                  y={py + 4}
                  textAnchor="start"
                  fontSize="10.5"
                  fill="var(--accent-plum)"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {v.toFixed(yDecCeil < 10 ? 1 : 0)}
                </text>
              );
            })}

            {/* X axis ticks */}
            {[1, 2, 3, 4, 5, 6, 7].map((a) => {
              const px = mapX(a);
              return (
                <g key={a}>
                  <line
                    x1={px}
                    y1={pad.t}
                    x2={px}
                    y2={pad.t + pH}
                    stroke="var(--border-hairline)"
                    strokeWidth={0.8}
                    strokeDasharray="2 3"
                  />
                  <text
                    x={px}
                    y={pad.t + pH + 17}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--text-secondary)"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {a.toFixed(1)}
                  </text>
                </g>
              );
            })}
            <text
              x={pad.l + pW / 2}
              y={svgH - 6}
              textAnchor="middle"
              fontSize="11.5"
              fill="var(--text-secondary)"
            >
              子句密度 α = m / n
            </text>

            {/* Reference vertical lines */}
            <line
              x1={mapX(ALPHA_CRITICAL)}
              y1={pad.t}
              x2={mapX(ALPHA_CRITICAL)}
              y2={pad.t + pH}
              stroke="var(--accent-indigo)"
              strokeWidth={1.8}
              strokeDasharray="5 4"
            />
            <text
              x={mapX(ALPHA_CRITICAL) - 4}
              y={pad.t - 9}
              textAnchor="end"
              fontSize="10"
              fontWeight="700"
              fill="var(--accent-indigo)"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {`α_c≈${ALPHA_CRITICAL}`}
            </text>

            <line
              x1={mapX(ALPHA_FIRST_MOMENT)}
              y1={pad.t}
              x2={mapX(ALPHA_FIRST_MOMENT)}
              y2={pad.t + pH}
              stroke="var(--accent-amber)"
              strokeWidth={1.8}
              strokeDasharray="5 4"
            />
            <text
              x={mapX(ALPHA_FIRST_MOMENT) + 4}
              y={pad.t - 9}
              textAnchor="start"
              fontSize="10"
              fontWeight="700"
              fill="var(--accent-amber)"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {`1/log₂(8/7)≈${ALPHA_FIRST_MOMENT.toFixed(3)}`}
            </text>

            {/* Area & lines */}
            {satArea && (
              <path d={satArea} fill="var(--accent-teal)" fillOpacity={0.1} />
            )}
            {satLine && (
              <path d={satLine} fill="none" stroke="var(--accent-teal)" strokeWidth={2.5} strokeLinejoin="round" />
            )}
            {decLine && (
              <path d={decLine} fill="none" stroke="var(--accent-plum)" strokeWidth={2.5} strokeLinejoin="round" />
            )}

            {/* Interactive data dots */}
            {points.map((p, idx) => {
              const cx = mapX(p.alpha);
              const sy = mapSatY(p.satRate);
              const dy = mapDecY(p.avgDecisions);
              const isHov = hoverIdx === idx;
              const isPeak = peakPt?.alpha === p.alpha;
              return (
                <g
                  key={p.alpha}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                  onClick={() => inspectSingle(p.alpha, singleSeed + 19, nVars)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={cx - 10}
                    y={pad.t}
                    width={20}
                    height={pH}
                    fill="transparent"
                  />
                  {isHov && (
                    <line
                      x1={cx}
                      y1={pad.t}
                      x2={cx}
                      y2={pad.t + pH}
                      stroke="var(--text-tertiary)"
                      strokeOpacity={0.4}
                      strokeWidth={1.2}
                    />
                  )}
                  <circle cx={cx} cy={sy} r={isHov ? 5 : 3.2} fill="var(--accent-teal)" />
                  <circle
                    cx={cx}
                    cy={dy}
                    r={isHov || isPeak ? 5 : 3.2}
                    fill="var(--accent-plum)"
                    stroke={isPeak ? 'var(--bg-surface)' : 'none'}
                    strokeWidth={1.5}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Stat chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <StatChip
            label={hoverIdx !== null ? `选中密度 α` : `当前峰值密度`}
            value={activePt ? `α=${activePt.alpha.toFixed(1)} (m=${activePt.m})` : '—'}
            tone="indigo"
          />
          <StatChip
            label="真实可满足率 Pr[SAT]"
            value={activePt ? `${(activePt.satRate * 100).toFixed(1)}%` : '—'}
            tone="teal"
          />
          <StatChip
            label="平均 DPLL 决策数"
            value={activePt ? activePt.avgDecisions.toFixed(2) : '—'}
            tone="plum"
          />
          <StatChip
            label="最大单次决策数"
            value={activePt ? activePt.maxDecisions : '—'}
            tone="amber"
          />
        </div>

        {/* Single-instance quick inspector */}
        <div
          className="rounded-xl border p-3.5 flex flex-col gap-3"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[0.84rem] font-bold" style={{ color: 'var(--text-ink)' }}>
              单实例快速检验台（真实 DPLL 求解轨迹）
            </span>
            <VizButton onClick={() => inspectSingle(singleAlpha, singleSeed + 29, nVars)}>
              生成并求解新实例
            </VizButton>
          </div>
          <VizSlider
            label={`单实例子句密度 α（当前 n=${nVars}, m=${Math.max(1, Math.round(singleAlpha * nVars))}）`}
            value={singleAlpha}
            min={1.0}
            max={7.0}
            step={0.1}
            displayValue={`α = ${singleAlpha.toFixed(1)}`}
            onChange={(a) => inspectSingle(a, singleSeed, nVars)}
          />
          <div className="flex flex-wrap items-center gap-2 text-[0.78rem] font-mono-code">
            <span
              className="px-2 py-0.5 rounded-md font-bold"
              style={{
                backgroundColor: singleRun.result.sat ? 'var(--accent-teal-soft)' : 'var(--accent-plum-soft)',
                color: singleRun.result.sat ? 'var(--accent-teal)' : 'var(--accent-plum)',
              }}
            >
              {singleRun.result.sat ? 'SAT ✓ 已找到满足赋值' : 'UNSAT ✗ 证明无解'}
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>
              {`n=${singleRun.n}, m=${singleRun.m} ｜ 决策=${singleRun.result.decisions} ｜ 单位传播=${singleRun.result.propagations} ｜ 纯文字=${singleRun.result.pureElims}`}
            </span>
          </div>

          {/* Sample clauses strip */}
          <div className="flex flex-wrap gap-1.5 text-[0.72rem] font-mono-code">
            {singleRun.clauses.slice(0, 12).map((cl, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-secondary)',
                }}
              >
                {`(${cl.map((l) => (l > 0 ? `x${l}` : `¬x${-l}`)).join('∨')})`}
              </span>
            ))}
            {singleRun.clauses.length > 12 && (
              <span className="px-1.5 py-0.5" style={{ color: 'var(--text-tertiary)' }}>
                {`… 共 ${singleRun.clauses.length} 条`}
              </span>
            )}
          </div>

          {/* Witness assignment or trace */}
          {singleRun.result.sat && singleRun.result.assignment && (
            <div className="text-[0.74rem] font-mono-code" style={{ color: 'var(--accent-teal)' }}>
              验证通过的赋值：
              {Array.from({ length: singleRun.n }, (_, i) => `${i + 1}:${singleRun.result.assignment![i + 1] === 1 ? 1 : 0}`).join('  ')}
            </div>
          )}
          <div
            className="rounded-lg border p-2 max-h-28 overflow-y-auto text-[0.72rem] font-mono-code flex flex-col gap-0.5"
            style={{
              backgroundColor: 'var(--bg-paper)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            {singleRun.result.trace.length === 0 ? (
              <span>所有子句直接满足或无分支。</span>
            ) : (
              singleRun.result.trace.map((line, i) => (
                <div key={i}>{`${String(i + 1).padStart(2, '0')}. ${line}`}</div>
              ))
            )}
          </div>
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// Visualization 3: cls-landscape (Sperner/PPAD Corridor + 2D PGD/CLS)
// ============================================================================

type ColorId = 0 | 1 | 2; // 0: 红(R), 1: 蓝(B), 2: 绿(G)

const COLOR_META: Record<ColorId, { name: string; short: string; css: string; soft: string }> = {
  0: { name: '红', short: 'R', css: 'var(--accent-plum)', soft: 'var(--accent-plum-soft)' },
  1: { name: '蓝', short: 'B', css: 'var(--accent-indigo)', soft: 'var(--accent-indigo-soft)' },
  2: { name: '绿', short: 'G', css: 'var(--accent-teal)', soft: 'var(--accent-teal-soft)' },
};

function vId(r: number, c: number): number {
  return (r * (r + 1)) / 2 + c;
}

function edgeKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

interface TriInfo {
  id: number;
  verts: [number, number, number];
  edges: [string, string, string];
  cx: number;
  cy: number;
}

function buildSpernerMesh(N: number) {
  const side = 420;
  const height = (side * Math.sqrt(3)) / 2;
  const topX = 280;
  const topY = 36;

  const verts: { id: number; r: number; c: number; x: number; y: number; role: string }[] = [];
  for (let r = 0; r <= N; r++) {
    for (let c = 0; c <= r; c++) {
      const id = vId(r, c);
      const x = topX - (r / N) * (side / 2) + (c / N) * side;
      const y = topY + (r / N) * height;
      let role = 'interior';
      if (r === 0 && c === 0) role = 'corner-top';
      else if (r === N && c === 0) role = 'corner-left';
      else if (r === N && c === N) role = 'corner-right';
      else if (c === 0) role = 'edge-left';
      else if (c === r) role = 'edge-right';
      else if (r === N) role = 'edge-bottom';
      verts.push({ id, r, c, x, y, role });
    }
  }

  const tris: TriInfo[] = [];
  let tid = 0;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c <= r; c++) {
      const a = vId(r, c);
      const b = vId(r + 1, c);
      const d = vId(r + 1, c + 1);
      tris.push({
        id: tid++,
        verts: [a, b, d],
        edges: [edgeKey(a, b), edgeKey(b, d), edgeKey(a, d)],
        cx: (verts[a].x + verts[b].x + verts[d].x) / 3,
        cy: (verts[a].y + verts[b].y + verts[d].y) / 3,
      });
    }
    for (let c = 0; c < r; c++) {
      const a = vId(r, c);
      const b = vId(r, c + 1);
      const d = vId(r + 1, c + 1);
      tris.push({
        id: tid++,
        verts: [a, b, d],
        edges: [edgeKey(a, b), edgeKey(b, d), edgeKey(a, d)],
        cx: (verts[a].x + verts[b].x + verts[d].x) / 3,
        cy: (verts[a].y + verts[b].y + verts[d].y) / 3,
      });
    }
  }

  // Edge -> list of adjacent triangle ids
  const edgeToTris = new Map<string, number[]>();
  for (const t of tris) {
    for (const ek of t.edges) {
      const arr = edgeToTris.get(ek) ?? [];
      arr.push(t.id);
      edgeToTris.set(ek, arr);
    }
  }

  return { verts, tris, edgeToTris, side, height, topX, topY };
}

function buildSpernerPreset(
  N: number,
  mode: 'corridor' | 'three-rainbow' | 'random',
  seed: number,
): ColorId[] {
  const total = ((N + 1) * (N + 2)) / 2;
  const colors: ColorId[] = Array.from({ length: total }, () => 0);

  // Set fixed Sperner corners: top=G(2), bottom-left=R(0), bottom-right=B(1)
  const setRC = (r: number, c: number, col: ColorId) => {
    colors[vId(r, c)] = col;
  };
  setRC(0, 0, 2);
  setRC(N, 0, 0);
  setRC(N, N, 1);

  if (mode === 'random') {
    const rng = mulberry32(seed);
    for (let r = 0; r <= N; r++) {
      for (let c = 0; c <= r; c++) {
        if ((r === 0 && c === 0) || (r === N && c === 0) || (r === N && c === N)) continue;
        if (c === 0) setRC(r, c, rng() < 0.5 ? 0 : 2);
        else if (c === r) setRC(r, c, rng() < 0.5 ? 1 : 2);
        else if (r === N) setRC(r, c, rng() < 0.5 ? 0 : 1);
        else setRC(r, c, Math.floor(rng() * 3) as ColorId);
      }
    }
    return colors;
  }

  if (mode === 'three-rainbow') {
    // Alternating bottom edge creates 3 R-B doors -> easily yields 3 rainbow triangles
    for (let r = 1; r < N; r++) {
      setRC(r, 0, r % 2 === 0 ? 0 : 2);
      setRC(r, r, r % 2 === 0 ? 1 : 2);
    }
    for (let c = 1; c < N; c++) {
      setRC(N, c, c % 2 === 1 ? 1 : 0);
    }
    for (let r = 2; r < N; r++) {
      for (let c = 1; c < r; c++) {
        const val = ((r + c) % 2 === 0 ? 0 : 1) as ColorId;
        setRC(r, c, r === Math.floor(N / 2) && c === 1 ? 2 : val);
      }
    }
    return colors;
  }

  // 'corridor': clean handcrafted winding corridor starting from bottom edge door
  for (let r = 1; r < N; r++) {
    setRC(r, 0, r <= Math.floor(N / 2) ? 2 : 0);
    setRC(r, r, r <= Math.floor(N / 2) ? 2 : 1);
  }
  const mid = Math.floor(N / 2);
  for (let c = 1; c < N; c++) {
    setRC(N, c, c < mid ? 0 : 1);
  }
  for (let r = 2; r < N; r++) {
    for (let c = 1; c < r; c++) {
      // Snake R-B ridge upward before meeting G region near top
      if (r <= mid - 1) setRC(r, c, 2);
      else if (r % 2 === 0) setRC(r, c, c <= Math.min(r - 1, mid) ? 0 : 1);
      else setRC(r, c, c < mid ? 0 : 1);
    }
  }
  return colors;
}

function analyzeSperner(N: number, colors: ColorId[], mesh: ReturnType<typeof buildSpernerMesh>) {
  const { tris, edgeToTris, verts } = mesh;

  const isDoor = (ek: string) => {
    const [as, bs] = ek.split('-');
    const c1 = colors[Number(as)];
    const c2 = colors[Number(bs)];
    return (c1 === 0 && c2 === 1) || (c1 === 1 && c2 === 0);
  };

  const rainbowIds = new Set<number>();
  const triDoors = new Map<number, string[]>();
  for (const t of tris) {
    const set = new Set(t.verts.map((v) => colors[v]));
    if (set.size === 3) rainbowIds.add(t.id);
    const ds = t.edges.filter(isDoor);
    if (ds.length > 0) triDoors.set(t.id, ds);
  }

  // Bottom edge R-B entrance doors
  const bottomDoors: { ek: string; triId: number; mx: number; my: number }[] = [];
  for (let c = 0; c < N; c++) {
    const a = vId(N, c);
    const b = vId(N, c + 1);
    const ek = edgeKey(a, b);
    if (isDoor(ek)) {
      const adj = edgeToTris.get(ek) ?? [];
      if (adj.length === 1) {
        bottomDoors.push({
          ek,
          triId: adj[0],
          mx: (verts[a].x + verts[b].x) / 2,
          my: (verts[a].y + verts[b].y) / 2,
        });
      }
    }
  }

  const walkFromEdge = (startTri: number, startEdge: string) => {
    const pathTris: number[] = [startTri];
    const usedEdges: string[] = [startEdge];
    let curTri = startTri;
    let enteredEdge = startEdge;
    let endKind: 'rainbow' | 'boundary' | 'cycle' = 'boundary';

    for (let guard = 0; guard < tris.length + 5; guard++) {
      if (rainbowIds.has(curTri)) {
        endKind = 'rainbow';
        break;
      }
      const ds = triDoors.get(curTri) ?? [];
      const exitEdge = ds.find((e) => e !== enteredEdge);
      if (!exitEdge) break;
      usedEdges.push(exitEdge);
      const adj = edgeToTris.get(exitEdge) ?? [];
      const nextTri = adj.find((id) => id !== curTri);
      if (nextTri === undefined) {
        endKind = 'boundary';
        break;
      }
      if (nextTri === startTri && pathTris.length > 1) {
        endKind = 'cycle';
        break;
      }
      pathTris.push(nextTri);
      curTri = nextTri;
      enteredEdge = exitEdge;
    }
    return { pathTris, usedEdges, endKind };
  };

  const corridors = bottomDoors.map((bd) => ({
    door: bd,
    ...walkFromEdge(bd.triId, bd.ek),
  }));

  return { rainbowIds, bottomDoors, corridors, isDoor };
}

// 2D Continuous Landscapes for PLS vs PPAD / CLS
type LandscapeKind = 'convex' | 'multi';

function evalPotential(kind: LandscapeKind, x: number, y: number): number {
  if (kind === 'convex') {
    const dx = x - 0.62;
    const dy = y - 0.38;
    return 1.6 * dx * dx + 2.2 * dy * dy + 0.55 * dx * dy;
  }
  const g1 = Math.exp(-((x - 0.27) ** 2 + (y - 0.3) ** 2) / 0.045);
  const g2 = Math.exp(-((x - 0.76) ** 2 + (y - 0.72) ** 2) / 0.05);
  const g3 = Math.exp(-((x - 0.28) ** 2 + (y - 0.78) ** 2) / 0.032);
  const hill = Math.exp(-((x - 0.54) ** 2 + (y - 0.5) ** 2) / 0.038);
  return 0.65 * ((x - 0.5) ** 2 + (y - 0.5) ** 2) - 0.95 * g1 - 0.78 * g2 - 0.55 * g3 + 0.48 * hill;
}

function numericalGrad(kind: LandscapeKind, x: number, y: number): [number, number] {
  const h = 1e-4;
  const gx = (evalPotential(kind, x + h, y) - evalPotential(kind, x - h, y)) / (2 * h);
  const gy = (evalPotential(kind, x, y + h) - evalPotential(kind, x, y - h)) / (2 * h);
  return [gx, gy];
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

interface GdPoint {
  x: number;
  y: number;
  f: number;
  kktRes: number;
}

function runPGD(kind: LandscapeKind, x0: number, y0: number, eta: number, steps: number): GdPoint[] {
  const pts: GdPoint[] = [];
  let x = clamp01(x0);
  let y = clamp01(y0);
  for (let t = 0; t <= steps; t++) {
    const f = evalPotential(kind, x, y);
    const [gx, gy] = numericalGrad(kind, x, y);
    const nx = clamp01(x - eta * gx);
    const ny = clamp01(y - eta * gy);
    const kktRes = Math.hypot(x - nx, y - ny) / Math.max(eta, 1e-6);
    pts.push({ x, y, f, kktRes });
    x = nx;
    y = ny;
  }
  return pts;
}

// Marching-squares vector contour extraction
function extractContours(grid: number[][], res: number, levels: number[], size: number): string[] {
  const segs: string[] = [];
  const step = size / res;
  const interp = (v1: number, v2: number, lv: number) => {
    const d = v2 - v1;
    if (Math.abs(d) < 1e-9) return 0.5;
    return Math.max(0, Math.min(1, (lv - v1) / d));
  };

  for (const lv of levels) {
    const parts: string[] = [];
    for (let j = 0; j < res; j++) {
      for (let i = 0; i < res; i++) {
        const tl = grid[j][i];
        const tr = grid[j][i + 1];
        const br = grid[j + 1][i + 1];
        const bl = grid[j + 1][i];
        let mask = 0;
        if (tl >= lv) mask |= 8;
        if (tr >= lv) mask |= 4;
        if (br >= lv) mask |= 2;
        if (bl >= lv) mask |= 1;
        if (mask === 0 || mask === 15) continue;

        const top = [i * step + interp(tl, tr, lv) * step, j * step];
        const right = [(i + 1) * step, j * step + interp(tr, br, lv) * step];
        const bottom = [i * step + interp(bl, br, lv) * step, (j + 1) * step];
        const left = [i * step, j * step + interp(tl, bl, lv) * step];

        const add = (p: number[], q: number[]) =>
          parts.push(`M${p[0].toFixed(1)},${p[1].toFixed(1)}L${q[0].toFixed(1)},${q[1].toFixed(1)}`);

        switch (mask) {
          case 1:
          case 14:
            add(left, bottom);
            break;
          case 2:
          case 13:
            add(bottom, right);
            break;
          case 3:
          case 12:
            add(left, right);
            break;
          case 4:
          case 11:
            add(top, right);
            break;
          case 5:
            add(left, top);
            add(bottom, right);
            break;
          case 6:
          case 9:
            add(top, bottom);
            break;
          case 7:
          case 8:
            add(left, top);
            break;
          case 10:
            add(left, bottom);
            add(top, right);
            break;
        }
      }
    }
    segs.push(parts.join(''));
  }
  return segs;
}

const ClsLandscape: React.FC<{ caption?: string }> = ({ caption }) => {
  const [tab, setTab] = useState<'sperner' | 'gd'>('sperner');
  const isDark = useIsDark();

  // Sperner state
  const [subN, setSubN] = useState<number>(6);
  const [spSeed, setSpSeed] = useState<number>(77);
  const [colors, setColors] = useState<ColorId[]>(() => buildSpernerPreset(6, 'corridor', 77));
  const [activeDoorIdx, setActiveDoorIdx] = useState<number>(0);

  const mesh = useMemo(() => buildSpernerMesh(subN), [subN]);
  const analysis = useMemo(() => analyzeSperner(subN, colors, mesh), [subN, colors, mesh]);
  const mainCorridor =
    analysis.corridors[Math.min(activeDoorIdx, Math.max(0, analysis.corridors.length - 1))];

  const applySpernerPreset = (nextN: number, mode: 'corridor' | 'three-rainbow' | 'random') => {
    const ns = mode === 'random' ? spSeed + 41 : spSeed;
    setSpSeed(ns);
    setSubN(nextN);
    setColors(buildSpernerPreset(nextN, mode, ns));
    setActiveDoorIdx(0);
  };

  const handleVertexClick = (v: ReturnType<typeof buildSpernerMesh>['verts'][number]) => {
    if (v.role.startsWith('corner')) return;
    setColors((prev) => {
      const next = prev.slice();
      const cur = next[v.id];
      if (v.role === 'edge-left') next[v.id] = cur === 0 ? 2 : 0;
      else if (v.role === 'edge-right') next[v.id] = cur === 1 ? 2 : 1;
      else if (v.role === 'edge-bottom') next[v.id] = cur === 0 ? 1 : 0;
      else next[v.id] = ((cur + 1) % 3) as ColorId;
      return next;
    });
  };

  // Gradient Descent / CLS state
  const [landscape, setLandscape] = useState<LandscapeKind>('multi');
  const [eta, setEta] = useState<number>(0.09);
  const [steps, setSteps] = useState<number>(40);
  const [startPt, setStartPt] = useState<[number, number]>([0.52, 0.56]);
  const [prevStart, setPrevStart] = useState<[number, number] | null>(null);
  const heatSvgRef = useRef<SVGSVGElement | null>(null);

  const heatSize = 360;
  const fieldData = useMemo(() => {
    const gridRes = 56;
    const grid: number[][] = [];
    let fMin = Infinity;
    let fMax = -Infinity;
    for (let j = 0; j <= gridRes; j++) {
      const row: number[] = [];
      const y = j / gridRes;
      for (let i = 0; i <= gridRes; i++) {
        const x = i / gridRes;
        const val = evalPotential(landscape, x, y);
        row.push(val);
        if (val < fMin) fMin = val;
        if (val > fMax) fMax = val;
      }
      grid.push(row);
    }
    const levels: number[] = [];
    for (let k = 1; k <= 10; k++) {
      levels.push(fMin + ((fMax - fMin) * k) / 11);
    }
    const contours = extractContours(grid, gridRes, levels, heatSize);
    return { grid, fMin, fMax, contours };
  }, [landscape]);

  const heatmapUrl = useMemo(() => {
    if (typeof document === 'undefined') return '';
    const size = 96;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    const img = ctx.createImageData(size, size);
    const { fMin, fMax } = fieldData;
    const span = Math.max(1e-6, fMax - fMin);

    // Theme-aware perceptual palette (teal deep basin -> paper/slate mid -> amber/plum ridge)
    const stops = isDark
      ? [
          [18, 72, 68],   // low (teal dark)
          [26, 48, 76],   // mid-low (indigo dark)
          [38, 42, 54],   // mid (slate)
          [82, 52, 42],   // high (warm amber dark)
          [116, 48, 72],  // peak (plum dark)
        ]
      : [
          [201, 237, 231], // low (soft teal)
          [224, 234, 246], // mid-low (soft indigo)
          [246, 243, 236], // mid (warm paper)
          [248, 224, 198], // high (soft amber)
          [238, 202, 217], // peak (soft plum)
        ];

    for (let j = 0; j < size; j++) {
      const y = j / (size - 1);
      for (let i = 0; i < size; i++) {
        const x = i / (size - 1);
        const t = Math.max(0, Math.min(1, (evalPotential(landscape, x, y) - fMin) / span));
        const pos = t * (stops.length - 1);
        const idx = Math.min(stops.length - 2, Math.floor(pos));
        const frac = pos - idx;
        const c0 = stops[idx];
        const c1 = stops[idx + 1];
        const p = (j * size + i) * 4;
        img.data[p] = Math.round(c0[0] + (c1[0] - c0[0]) * frac);
        img.data[p + 1] = Math.round(c0[1] + (c1[1] - c0[1]) * frac);
        img.data[p + 2] = Math.round(c0[2] + (c1[2] - c0[2]) * frac);
        img.data[p + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL();
  }, [landscape, fieldData, isDark]);

  const traj = useMemo(
    () => runPGD(landscape, startPt[0], startPt[1], eta, steps),
    [landscape, startPt, eta, steps],
  );
  const prevTraj = useMemo(
    () => (prevStart ? runPGD(landscape, prevStart[0], prevStart[1], eta, steps) : null),
    [landscape, prevStart, eta, steps],
  );

  const monotone = useMemo(() => {
    for (let i = 1; i < traj.length; i++) {
      if (traj[i].f > traj[i - 1].f + 1e-6) return false;
    }
    return true;
  }, [traj]);

  const handleHeatClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = heatSvgRef.current;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const loc = pt.matrixTransform(ctm.inverse());
    const nx = clamp01(loc.x / heatSize);
    const ny = clamp01(loc.y / heatSize);
    setPrevStart(startPt);
    setStartPt([nx, ny]);
  };

  // Sparklines for PLS potential & PPAD KKT residual
  const spW = 290;
  const spH = 104;
  const spPad = { l: 38, r: 10, t: 12, b: 22 };
  const sPW = spW - spPad.l - spPad.r;
  const sPH = spH - spPad.t - spPad.b;

  const fVals = traj.map((p) => p.f);
  const fLo = Math.min(...fVals);
  const fHi = Math.max(...fVals);
  const fSpan = Math.max(1e-6, fHi - fLo);
  const fSparkPath = traj
    .map((p, i) => {
      const px = spPad.l + (i / Math.max(1, traj.length - 1)) * sPW;
      const py = spPad.t + sPH - ((p.f - fLo) / fSpan) * sPH;
      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  const rVals = traj.map((p) => p.kktRes);
  const rHi = Math.max(1e-4, ...rVals);
  const rSparkPath = traj
    .map((p, i) => {
      const px = spPad.l + (i / Math.max(1, traj.length - 1)) * sPW;
      const py = spPad.t + sPH - (p.kktRes / rHi) * sPH;
      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  return (
    <VizCard
      eyebrow="Module 1 · TFNP 几何三角剖分"
      title="Sperner 引理 PPAD 走廊 & 2D 连续势函数梯度下降 (CLS)"
      description="直观对比总搜索问题 TFNP 中两大支柱：PPAD 的离散奇偶路径追踪，与同时具备「势函数下降」(PLS) 和「不动点驻点」(PPAD) 双重结构的 CLS。"
      footer={
        caption ?? (
          <span>
            <strong>试试看：</strong>在「Sperner」中随便点击内部顶点改色，彩虹三角形数量始终保持<strong>奇数</strong>；再到「连续梯度下降」中点击不同山谷或把学习率 <code>η</code> 拉到 <code>0.32</code> 观察严格下降性何时失效。
          </span>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <VizButton active={tab === 'sperner'} onClick={() => setTab('sperner')}>
            Tab 1 · Sperner 引理 & PPAD 奇偶走廊
          </VizButton>
          <VizButton active={tab === 'gd'} onClick={() => setTab('gd')}>
            Tab 2 · 2D 势函数梯度下降 (PLS / CLS)
          </VizButton>
        </div>

        {tab === 'sperner' ? (
          <div className="flex flex-col gap-4">
            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <VizButton onClick={() => applySpernerPreset(subN, 'corridor')}>
                  经典弯曲走廊
                </VizButton>
                <VizButton onClick={() => applySpernerPreset(subN, 'three-rainbow')}>
                  多彩虹奇偶
                </VizButton>
                <VizButton onClick={() => applySpernerPreset(subN, 'random')}>
                  随机合法着色
                </VizButton>
              </div>
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[0.76rem]" style={{ color: 'var(--text-tertiary)' }}>
                  细分阶数：
                </span>
                {[4, 5, 6].map((n) => (
                  <VizButton
                    key={n}
                    active={subN === n}
                    onClick={() => applySpernerPreset(n, 'corridor')}
                  >
                    {`N=${n}`}
                  </VizButton>
                ))}
              </div>
            </div>

            {analysis.corridors.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[0.76rem]">
                <span style={{ color: 'var(--text-secondary)' }}>选择高亮入口门：</span>
                {analysis.corridors.map((_, idx) => (
                  <VizButton
                    key={idx}
                    active={activeDoorIdx === idx}
                    onClick={() => setActiveDoorIdx(idx)}
                  >
                    {`入口 #${idx + 1}`}
                  </VizButton>
                ))}
              </div>
            )}

            {/* Sperner SVG */}
            <div
              className="rounded-xl border p-2 overflow-x-auto"
              style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
            >
              <svg viewBox="0 0 560 464" className="w-full h-auto block" role="img" aria-label="Sperner 引理三角剖分与 PPAD 走廊">
                {/* Triangles */}
                {mesh.tris.map((t) => {
                  const pts = t.verts.map((id) => `${mesh.verts[id].x.toFixed(1)},${mesh.verts[id].y.toFixed(1)}`).join(' ');
                  const isRainbow = analysis.rainbowIds.has(t.id);
                  const inMain = mainCorridor?.pathTris.includes(t.id) ?? false;
                  let fill = 'var(--bg-surface)';
                  if (inMain) fill = 'var(--accent-amber-soft)';
                  if (isRainbow) fill = 'var(--accent-teal-soft)';
                  return (
                    <polygon
                      key={t.id}
                      points={pts}
                      fill={fill}
                      stroke="var(--border-hairline)"
                      strokeWidth={1.2}
                    />
                  );
                })}

                {/* Highlight R-B doors softly */}
                {Array.from(mesh.edgeToTris.keys()).map((ek) => {
                  if (!analysis.isDoor(ek)) return null;
                  const [a, b] = ek.split('-').map(Number);
                  const isMainEdge = mainCorridor?.usedEdges.includes(ek) ?? false;
                  return (
                    <line
                      key={ek}
                      x1={mesh.verts[a].x}
                      y1={mesh.verts[a].y}
                      x2={mesh.verts[b].x}
                      y2={mesh.verts[b].y}
                      stroke={isMainEdge ? 'var(--accent-amber)' : 'var(--text-tertiary)'}
                      strokeOpacity={isMainEdge ? 0.95 : 0.45}
                      strokeWidth={isMainEdge ? 3.5 : 2.2}
                      strokeDasharray={isMainEdge ? undefined : '4 3'}
                    />
                  );
                })}

                {/* Secondary corridors (faint) */}
                {analysis.corridors.map((corr, idx) => {
                  if (idx === Math.min(activeDoorIdx, analysis.corridors.length - 1)) return null;
                  const d =
                    `M${corr.door.mx.toFixed(1)},${(corr.door.my + 16).toFixed(1)} ` +
                    corr.pathTris.map((tid) => `L${mesh.tris[tid].cx.toFixed(1)},${mesh.tris[tid].cy.toFixed(1)}`).join(' ');
                  return (
                    <path
                      key={`sec-${idx}`}
                      d={d}
                      fill="none"
                      stroke="var(--text-tertiary)"
                      strokeOpacity={0.45}
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                  );
                })}

                {/* Primary PPAD corridor path */}
                {mainCorridor && (() => {
                  const pts = [
                    `${mainCorridor.door.mx.toFixed(1)},${(mainCorridor.door.my + 20).toFixed(1)}`,
                    `${mainCorridor.door.mx.toFixed(1)},${mainCorridor.door.my.toFixed(1)}`,
                    ...mainCorridor.pathTris.map(
                      (tid) => `${mesh.tris[tid].cx.toFixed(1)},${mesh.tris[tid].cy.toFixed(1)}`,
                    ),
                  ];
                  return (
                    <g>
                      <polyline
                        points={pts.join(' ')}
                        fill="none"
                        stroke="var(--accent-amber)"
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <text
                        x={mainCorridor.door.mx}
                        y={mainCorridor.door.my + 33}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill="var(--accent-amber)"
                      >
                        入口 R-B 门
                      </text>
                    </g>
                  );
                })()}

                {/* Rainbow stars */}
                {Array.from(analysis.rainbowIds).map((tid) => {
                  const t = mesh.tris[tid];
                  return (
                    <g key={`rb-${tid}`}>
                      <circle
                        cx={t.cx}
                        cy={t.cy}
                        r={10}
                        fill="var(--accent-teal)"
                        stroke="var(--bg-surface)"
                        strokeWidth={2}
                      />
                      <text
                        x={t.cx}
                        y={t.cy + 3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill="#ffffff"
                      >
                        ★
                      </text>
                    </g>
                  );
                })}

                {/* Vertices (clickable) */}
                {mesh.verts.map((v) => {
                  const col = COLOR_META[colors[v.id]];
                  const isCorner = v.role.startsWith('corner');
                  return (
                    <g
                      key={v.id}
                      onClick={() => handleVertexClick(v)}
                      style={{ cursor: isCorner ? 'default' : 'pointer' }}
                    >
                      <circle
                        cx={v.x}
                        cy={v.y}
                        r={isCorner ? 13 : 11}
                        fill={col.css}
                        stroke={isCorner ? 'var(--bg-surface)' : 'var(--bg-paper)'}
                        strokeWidth={isCorner ? 2.5 : 1.6}
                      />
                      <text
                        x={v.x}
                        y={v.y + 3.8}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill="#ffffff"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {col.short}
                      </text>
                    </g>
                  );
                })}

                {/* Edge rule captions */}
                <text x={148} y={208} transform="rotate(-60 148 208)" textAnchor="middle" fontSize="10.5" fill="var(--text-tertiary)">
                  左边仅限 R / G
                </text>
                <text x={412} y={208} transform="rotate(60 412 208)" textAnchor="middle" fontSize="10.5" fill="var(--text-tertiary)">
                  右边仅限 B / G
                </text>
                <text x={280} y={454} textAnchor="middle" fontSize="10.5" fill="var(--text-tertiary)">
                  底边仅限 R / B（点击内部点循环 R→B→G，点击非角点边界可在合法双色间切换）
                </text>
              </svg>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <StatChip
                label="彩虹三角形 (R·B·G)"
                value={`${analysis.rainbowIds.size} 个`}
                tone="teal"
              />
              <StatChip
                label="底边 R-B 入口门"
                value={`${analysis.bottomDoors.length} 个`}
                tone="indigo"
              />
              <StatChip
                label="当前主走廊长度"
                value={
                  mainCorridor
                    ? `${mainCorridor.pathTris.length} 三角 (${
                        mainCorridor.endKind === 'rainbow' ? '到达彩虹★' : '返回底边门'
                      })`
                    : '—'
                }
                tone="amber"
              />
              <StatChip
                label="奇偶定理校验"
                value={analysis.rainbowIds.size % 2 === 1 ? '奇数 ✓ 必有解' : '错误'}
                tone={analysis.rainbowIds.size % 2 === 1 ? 'teal' : 'plum'}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* GD Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <VizButton
                  active={landscape === 'convex'}
                  onClick={() => {
                    setLandscape('convex');
                    setPrevStart(null);
                    setStartPt([0.14, 0.82]);
                  }}
                >
                  单峰凸谷地形
                </VizButton>
                <VizButton
                  active={landscape === 'multi'}
                  onClick={() => {
                    setLandscape('multi');
                    setPrevStart(null);
                    setStartPt([0.52, 0.56]);
                  }}
                >
                  多极小值 + 鞍点地形
                </VizButton>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {landscape === 'multi' && (
                  <VizButton
                    onClick={() => {
                      setPrevStart(startPt);
                      setStartPt([0.53, 0.51]);
                    }}
                  >
                    置于鞍点附近
                  </VizButton>
                )}
                <VizButton
                  variant="danger"
                  disabled={!prevStart}
                  onClick={() => setPrevStart(null)}
                >
                  清除对比轨迹
                </VizButton>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <VizSlider
                label="学习率 η（过大将破坏 PLS 单调下降！）"
                value={eta}
                min={0.02}
                max={0.34}
                step={0.01}
                displayValue={`η = ${eta.toFixed(2)}`}
                onChange={setEta}
              />
              <VizSlider
                label="迭代步数 T"
                value={steps}
                min={10}
                max={80}
                step={5}
                displayValue={`T = ${steps}`}
                onChange={setSteps}
              />
            </div>

            {/* Heatmap + Sparklines */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
              <div
                className="lg:col-span-7 rounded-xl border p-2.5 flex flex-col gap-1.5"
                style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-center justify-between text-[0.74rem] px-0.5">
                  <span className="font-semibold" style={{ color: 'var(--text-ink)' }}>
                    势函数 f(x, y) 等高线热力图（点击任意位置设定起点）
                  </span>
                  <span className="font-mono-code" style={{ color: 'var(--text-tertiary)' }}>
                    [0, 1]²
                  </span>
                </div>
                <svg
                  ref={heatSvgRef}
                  viewBox={`0 0 ${heatSize} ${heatSize}`}
                  className="w-full h-auto block rounded-lg overflow-hidden cursor-crosshair"
                  onClick={handleHeatClick}
                >
                  {heatmapUrl && (
                    <image href={heatmapUrl} x={0} y={0} width={heatSize} height={heatSize} />
                  )}

                  {/* Marching squares vector contours */}
                  {fieldData.contours.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill="none"
                      stroke={isDark ? 'rgba(255,255,255,0.22)' : 'rgba(28,27,24,0.2)'}
                      strokeWidth={1}
                    />
                  ))}

                  {/* Previous trajectory (dashed comparison) */}
                  {prevTraj && (
                    <g opacity={0.6}>
                      <polyline
                        points={prevTraj.map((p) => `${(p.x * heatSize).toFixed(1)},${(p.y * heatSize).toFixed(1)}`).join(' ')}
                        fill="none"
                        stroke="var(--text-secondary)"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                      />
                      <circle
                        cx={prevTraj[0].x * heatSize}
                        cy={prevTraj[0].y * heatSize}
                        r={4.5}
                        fill="var(--text-secondary)"
                      />
                      <circle
                        cx={prevTraj[prevTraj.length - 1].x * heatSize}
                        cy={prevTraj[prevTraj.length - 1].y * heatSize}
                        r={5}
                        fill="var(--bg-surface)"
                        stroke="var(--text-secondary)"
                        strokeWidth={2}
                      />
                    </g>
                  )}

                  {/* Active PGD trajectory */}
                  <polyline
                    points={traj.map((p) => `${(p.x * heatSize).toFixed(1)},${(p.y * heatSize).toFixed(1)}`).join(' ')}
                    fill="none"
                    stroke="var(--accent-indigo)"
                    strokeWidth={2.8}
                    strokeLinejoin="round"
                  />
                  {traj.map((p, i) => {
                    if (i === 0 || i === traj.length - 1 || i % Math.max(1, Math.floor(steps / 10)) !== 0)
                      return null;
                    return (
                      <circle
                        key={i}
                        cx={p.x * heatSize}
                        cy={p.y * heatSize}
                        r={2.5}
                        fill="var(--accent-indigo)"
                      />
                    );
                  })}

                  {/* Start point */}
                  <circle
                    cx={traj[0].x * heatSize}
                    cy={traj[0].y * heatSize}
                    r={6.5}
                    fill="var(--accent-amber)"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                  {/* End point */}
                  <circle
                    cx={traj[traj.length - 1].x * heatSize}
                    cy={traj[traj.length - 1].y * heatSize}
                    r={7}
                    fill="var(--accent-teal)"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                </svg>
                <div className="flex flex-wrap gap-3 text-[0.72rem]" style={{ color: 'var(--text-tertiary)' }}>
                  <span>● 橙点 = 起点 x₀</span>
                  <span>● 绿点 = 终点 x_T</span>
                  <span>深绿谷 = 局部极小</span>
                  <span>梅红坡 = 势垒/鞍脊</span>
                </div>
              </div>

              {/* Dual Sparklines: PLS + PPAD */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <div
                  className="rounded-xl border p-3 flex flex-col gap-1.5"
                  style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
                >
                  <div className="flex items-center justify-between text-[0.75rem]">
                    <span className="font-bold" style={{ color: 'var(--accent-teal)' }}>
                      PLS 视角：势函数 f(xₜ) 下降曲线
                    </span>
                    <span className="font-mono-code text-[0.72rem]" style={{ color: monotone ? 'var(--accent-teal)' : 'var(--accent-plum)' }}>
                      {monotone ? '严格下降 ✓' : '震荡上升!'}
                    </span>
                  </div>
                  <svg viewBox={`0 0 ${spW} ${spH}`} className="w-full h-auto block">
                    <line x1={spPad.l} y1={spPad.t + sPH} x2={spW - spPad.r} y2={spPad.t + sPH} stroke="var(--border-strong)" />
                    <text x={spPad.l - 4} y={spPad.t + 6} textAnchor="end" fontSize="9.5" fill="var(--text-tertiary)" style={{ fontFamily: 'var(--font-mono)' }}>
                      {fHi.toFixed(2)}
                    </text>
                    <text x={spPad.l - 4} y={spPad.t + sPH} textAnchor="end" fontSize="9.5" fill="var(--text-tertiary)" style={{ fontFamily: 'var(--font-mono)' }}>
                      {fLo.toFixed(2)}
                    </text>
                    <path
                      d={fSparkPath}
                      fill="none"
                      stroke={monotone ? 'var(--accent-teal)' : 'var(--accent-plum)'}
                      strokeWidth={2.3}
                    />
                    <text x={spPad.l + sPW / 2} y={spH - 4} textAnchor="middle" fontSize="9.5" fill="var(--text-tertiary)">
                      迭代步数 t (0 → {steps})
                    </text>
                  </svg>
                </div>

                <div
                  className="rounded-xl border p-3 flex flex-col gap-1.5"
                  style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
                >
                  <div className="flex items-center justify-between text-[0.75rem]">
                    <span className="font-bold" style={{ color: 'var(--accent-indigo)' }}>
                      PPAD 视角：Brouwer/KKT 残差 rₜ
                    </span>
                    <span className="font-mono-code text-[0.72rem]" style={{ color: 'var(--accent-indigo)' }}>
                      {`r_T = ${traj[traj.length - 1].kktRes.toFixed(3)}`}
                    </span>
                  </div>
                  <svg viewBox={`0 0 ${spW} ${spH}`} className="w-full h-auto block">
                    <line x1={spPad.l} y1={spPad.t + sPH} x2={spW - spPad.r} y2={spPad.t + sPH} stroke="var(--border-strong)" />
                    <text x={spPad.l - 4} y={spPad.t + 6} textAnchor="end" fontSize="9.5" fill="var(--text-tertiary)" style={{ fontFamily: 'var(--font-mono)' }}>
                      {rHi.toFixed(2)}
                    </text>
                    <text x={spPad.l - 4} y={spPad.t + sPH} textAnchor="end" fontSize="9.5" fill="var(--text-tertiary)" style={{ fontFamily: 'var(--font-mono)' }}>
                      0.00
                    </text>
                    <path d={rSparkPath} fill="none" stroke="var(--accent-indigo)" strokeWidth={2.3} />
                    <text x={spPad.l + sPW / 2} y={spH - 4} textAnchor="middle" fontSize="9.5" fill="var(--text-tertiary)">
                      ‖xₜ − Π(xₜ − η∇f)‖ / η → 0
                    </text>
                  </svg>
                </div>

                <div
                  className="rounded-xl border p-2.5 text-[0.75rem] leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <strong>CLS = PPAD ∩ PLS：</strong>
                  梯度映射 <code>G(x)=Π(x−η∇f(x))</code> 既是拥有连续不动点的 <strong>PPAD</strong> 映射，又沿 <code>f</code> 严格下降（<strong>PLS</strong> 势函数）。多极小值地形说明：不同起点会收敛到不同的局部 KKT 驻点！
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <StatChip
                label="终点坐标 (x*, y*)"
                value={`(${traj[traj.length - 1].x.toFixed(2)}, ${traj[traj.length - 1].y.toFixed(2)})`}
                tone="indigo"
              />
              <StatChip
                label="势函数变化"
                value={`${traj[0].f.toFixed(2)} → ${traj[traj.length - 1].f.toFixed(2)}`}
                tone="teal"
              />
              <StatChip
                label="KKT 残差 r_T"
                value={traj[traj.length - 1].kktRes.toFixed(4)}
                tone="amber"
              />
              <StatChip
                label="下降单调性"
                value={monotone ? '严格下降 ✓' : '步长过大震荡'}
                tone={monotone ? 'teal' : 'plum'}
              />
            </div>
          </div>
        )}
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'circuit-cook-levin': CircuitCookLevin,
  'random-sat-phase': RandomSatPhase,
  'cls-landscape': ClsLandscape,
};
