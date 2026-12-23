import React, { useMemo, useState } from 'react';
import { VizButton, VizCard, VizSlider, StatChip } from './ui';

type MatrixPreset = 'halting' | 'all-one' | 'checker' | 'camo' | 'random';

const K = 7;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildPresetMatrix(preset: MatrixPreset, seed: number): number[][] {
  if (preset === 'all-one') {
    return Array.from({ length: K }, () => Array.from({ length: K }, () => 1));
  }
  if (preset === 'checker') {
    return Array.from({ length: K }, (_, r) =>
      Array.from({ length: K }, (_, c) => (r + c) % 2),
    );
  }
  if (preset === 'camo') {
    // 精心构造：第 4 行 M_4 在所有非对角列上都与 D 相同，只在 (4,4) 处暴露必然冲突
    const base = [
      [1, 0, 1, 1, 0, 1, 0],
      [0, 0, 1, 0, 1, 0, 1],
      [1, 1, 1, 0, 0, 1, 0],
      [0, 1, 0, 0, 1, 0, 1],
      [1, 0, 0, 1, 1, 1, 0],
      [0, 1, 1, 0, 1, 0, 1],
      [1, 0, 1, 0, 0, 1, 0],
    ];
    const diagFlip = base.map((row, i) => 1 - row[i]);
    base[3] = diagFlip.map((v, c) => (c === 3 ? 1 - v : v));
    return base;
  }
  if (preset === 'random') {
    const rng = mulberry32(seed);
    return Array.from({ length: K }, () =>
      Array.from({ length: K }, () => (rng() < 0.5 ? 0 : 1)),
    );
  }
  // 'halting': 模拟不同特征的图灵机停机矩阵（常数接受/对角偏好/稀疏接受等）
  return [
    [1, 1, 1, 1, 1, 1, 1], // 总是停机接受
    [0, 0, 0, 0, 0, 0, 0], // 永不接受
    [1, 0, 1, 0, 1, 0, 1], // 仅接受奇数编号
    [0, 1, 0, 1, 0, 1, 0], // 仅接受偶数编号
    [1, 1, 0, 0, 1, 1, 0], // 周期 4 接受
    [0, 0, 1, 1, 0, 1, 1], // 仅接受 ≥3 的编码
    [1, 0, 0, 1, 0, 0, 1], // 模 3 同余接受
  ];
}

const MACHINE_TAGS = ['常停', '常拒', '奇受', '偶受', '周期', '高编', '模三'];
const SUB_DIGITS = ['₁', '₂', '₃', '₄', '₅', '₆', '₇'];

const DiagonalizationMatrix: React.FC<{ caption?: string }> = ({ caption }) => {
  const [preset, setPreset] = useState<MatrixPreset>('halting');
  const [seed, setSeed] = useState<number>(2026);
  const [matrix, setMatrix] = useState<number[][]>(() => buildPresetMatrix('halting', 2026));
  const [insertRow, setInsertRow] = useState<number | null>(3);

  const diagFlip = useMemo(() => matrix.map((row, i) => 1 - row[i]), [matrix]);

  const applyPreset = (next: MatrixPreset) => {
    setPreset(next);
    const nextSeed = next === 'random' ? seed + 37 : seed;
    if (next === 'random') setSeed(nextSeed);
    setMatrix(buildPresetMatrix(next, nextSeed));
  };

  const toggleCell = (r: number, c: number) => {
    setMatrix((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((v, ci) => (ci === c ? 1 - v : v)) : row,
      ),
    );
  };

  // Layout geometry for SVG
  const labelW = 92;
  const cellW = 62;
  const cellH = 40;
  const gap = 5;
  const gridX = labelW;
  const gridY = 58;
  const gridW = K * cellW + (K - 1) * gap;
  const gridH = K * cellH + (K - 1) * gap;
  const flipRowY = gridY + gridH + 44;
  const svgW = labelW + gridW + 78;
  const svgH = flipRowY + cellH + (insertRow !== null ? 58 : 26);

  const conflictVal = insertRow !== null ? matrix[insertRow][insertRow] : null;
  const flippedVal = insertRow !== null ? diagFlip[insertRow] : null;

  return (
    <VizCard
      eyebrow="Module 0 · 对角化证明台"
      title="Cantor / Turing 对角化构造：为什么表里永远漏掉一台机器 D"
      description="假设存在一张枚举所有判定机的表。点击任意单元格翻转接受(1)/拒绝(0)，观察底部对角翻转机 D 如何与每一行至少冲突一次。"
      footer={
        caption ?? (
          <span>
            <strong>试试看：</strong>点击「伪装对角」预设，然后把 D 插入第 4 行——你会发现 M₄ 在其他 6 个输入上都完美模仿了 D，却唯独在自己的编码 (4, 4) 上陷入无法逃脱的自指矛盾。
          </span>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {/* Preset bar */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[0.78rem] font-medium mr-1" style={{ color: 'var(--text-tertiary)' }}>
            矩阵预设：
          </span>
          {(
            [
              ['halting', '模拟停机'],
              ['all-one', '全接受'],
              ['checker', '奇偶交替'],
              ['camo', '伪装对角'],
              ['random', '随机采样'],
            ] as [MatrixPreset, string][]
          ).map(([key, label]) => (
            <VizButton
              key={key}
              active={preset === key && key !== 'random'}
              onClick={() => applyPreset(key)}
            >
              {label}
            </VizButton>
          ))}
        </div>

        {/* Row insertion controls */}
        <div
          className="flex flex-wrap items-center gap-1.5 rounded-xl px-3 py-2 border"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <span className="text-[0.78rem] font-medium mr-1" style={{ color: 'var(--text-secondary)' }}>
            尝试将 D 插入为：
          </span>
          {Array.from({ length: K }, (_, r) => (
            <VizButton
              key={r}
              active={insertRow === r}
              onClick={() => setInsertRow(r)}
            >
              {`M${SUB_DIGITS[r]}`}
            </VizButton>
          ))}
          <VizButton
            variant="danger"
            onClick={() => setInsertRow(null)}
            disabled={insertRow === null}
          >
            清除
          </VizButton>
        </div>

        {/* Main SVG matrix */}
        <div
          className="rounded-xl border p-2 overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-paper)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto block"
            role="img"
            aria-label="图灵机对角化交互矩阵"
          >
            <defs>
              <marker
                id="m0-arrow-indigo"
                markerWidth="7"
                markerHeight="7"
                refX="5"
                refY="3.5"
                orient="auto"
              >
                <path d="M0,0 L7,3.5 L0,7 z" fill="var(--accent-indigo)" />
              </marker>
              <marker
                id="m0-arrow-plum"
                markerWidth="7"
                markerHeight="7"
                refX="5"
                refY="3.5"
                orient="auto"
              >
                <path d="M0,0 L7,3.5 L0,7 z" fill="var(--accent-plum)" />
              </marker>
            </defs>

            {/* Input header label */}
            <text
              x={gridX + gridW / 2}
              y={19}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="600"
              fill="var(--text-tertiary)"
            >
              输入编码 ⟨Mⱼ⟩（点击任意单元格翻转 0 / 1）
            </text>

            {/* Column headers */}
            {Array.from({ length: K }, (_, c) => {
              const cx = gridX + c * (cellW + gap) + cellW / 2;
              const isConflictCol = insertRow === c;
              return (
                <text
                  key={c}
                  x={cx}
                  y={44}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight={isConflictCol ? '700' : '600'}
                  fill={isConflictCol ? 'var(--accent-plum)' : 'var(--text-secondary)'}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {`⟨M${SUB_DIGITS[c]}⟩`}
                </text>
              );
            })}

            {/* Right column header */}
            <text
              x={gridX + gridW + 39}
              y={44}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="600"
              fill="var(--text-tertiary)"
            >
              与 D 差异
            </text>

            {/* Subtle dashed diagonal trace lines from (j,j) to D(j) */}
            {Array.from({ length: K }, (_, c) => {
              const cx = gridX + c * (cellW + gap) + cellW / 2;
              const dy = gridY + c * (cellH + gap) + cellH;
              const isConflict = insertRow === c;
              if (isConflict) return null;
              return (
                <line
                  key={`trace-${c}`}
                  x1={cx}
                  y1={dy}
                  x2={cx}
                  y2={flipRowY - 3}
                  stroke="var(--accent-indigo)"
                  strokeOpacity={0.25}
                  strokeWidth={1.3}
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Row highlight when D inserted */}
            {insertRow !== null && (
              <rect
                x={6}
                y={gridY + insertRow * (cellH + gap) - 3}
                width={svgW - 12}
                height={cellH + 6}
                rx={9}
                fill="var(--accent-plum-soft)"
                fillOpacity={0.62}
                stroke="var(--accent-plum)"
                strokeWidth={1.3}
                strokeDasharray="5 3"
              />
            )}

            {/* Matrix rows */}
            {matrix.map((row, r) => {
              const ry = gridY + r * (cellH + gap);
              const isInserted = insertRow === r;
              const diffCount = row.reduce((acc, v, c) => acc + (v !== diagFlip[c] ? 1 : 0), 0);
              return (
                <g key={r}>
                  {/* Clickable Row label */}
                  <g
                    onClick={() => setInsertRow(r)}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x={10}
                      y={ry + 4}
                      width={labelW - 20}
                      height={cellH - 8}
                      rx={7}
                      fill={isInserted ? 'var(--accent-plum)' : 'var(--bg-muted)'}
                    />
                    <text
                      x={10 + (labelW - 20) / 2}
                      y={ry + cellH / 2 + 4.5}
                      textAnchor="middle"
                      fontSize="12.5"
                      fontWeight="700"
                      fill={isInserted ? '#ffffff' : 'var(--text-ink)'}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {isInserted ? `M${SUB_DIGITS[r]}=D?` : `M${SUB_DIGITS[r]}`}
                    </text>
                  </g>

                  {/* Cells */}
                  {row.map((val, c) => {
                    const cx = gridX + c * (cellW + gap);
                    const isDiag = r === c;
                    const isConflict = isInserted && isDiag;
                    const matchesD = val === diagFlip[c];

                    let fill = val === 1 ? 'var(--accent-teal-soft)' : 'var(--bg-muted)';
                    let stroke = 'var(--border-hairline)';
                    let strokeW = 1;
                    let textFill = val === 1 ? 'var(--accent-teal)' : 'var(--text-secondary)';

                    if (isDiag && !isConflict) {
                      fill = val === 1 ? 'var(--accent-indigo-soft)' : 'var(--bg-surface)';
                      stroke = 'var(--accent-indigo)';
                      strokeW = 2;
                      textFill = 'var(--accent-indigo)';
                    }
                    if (isConflict) {
                      fill = 'var(--accent-plum)';
                      stroke = 'var(--accent-plum)';
                      strokeW = 2.5;
                      textFill = '#ffffff';
                    }

                    return (
                      <g
                        key={c}
                        onClick={() => toggleCell(r, c)}
                        style={{ cursor: 'pointer' }}
                      >
                        <rect
                          x={cx}
                          y={ry}
                          width={cellW}
                          height={cellH}
                          rx={7}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={strokeW}
                        />
                        {isDiag && !isConflict && (
                          <text
                            x={cx + 7}
                            y={ry + 12}
                            fontSize="8.5"
                            fontWeight="700"
                            fill="var(--accent-indigo)"
                            opacity={0.78}
                          >
                            对角
                          </text>
                        )}
                        {isConflict && (
                          <text
                            x={cx + 7}
                            y={ry + 12}
                            fontSize="8.5"
                            fontWeight="700"
                            fill="#ffffff"
                            opacity={0.92}
                          >
                            冲突!
                          </text>
                        )}
                        <text
                          x={cx + cellW / 2}
                          y={ry + cellH / 2 + (isDiag ? 8 : 5)}
                          textAnchor="middle"
                          fontSize="15"
                          fontWeight="700"
                          fill={textFill}
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {val}
                        </text>
                        {isInserted && !isDiag && (
                          <text
                            x={cx + cellW - 8}
                            y={ry + 12}
                            textAnchor="end"
                            fontSize="9"
                            fontWeight="700"
                            fill={matchesD ? 'var(--text-tertiary)' : 'var(--accent-plum)'}
                          >
                            {matchesD ? '=' : '≠'}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Row difference badge */}
                  <text
                    x={gridX + gridW + 39}
                    y={ry + cellH / 2 + 4.5}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="600"
                    fill={isInserted ? 'var(--accent-plum)' : 'var(--accent-teal)'}
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {`${diffCount}/${K} 处`}
                  </text>
                </g>
              );
            })}

            {/* Separator line before D row */}
            <line
              x1={10}
              y1={flipRowY - 21}
              x2={svgW - 10}
              y2={flipRowY - 21}
              stroke="var(--border-strong)"
              strokeWidth={1.2}
            />
            <rect
              x={gridX + gridW / 2 - 116}
              y={flipRowY - 31}
              width={232}
              height={19}
              rx={9.5}
              fill="var(--bg-paper)"
              stroke="var(--border-hairline)"
            />
            <text
              x={gridX + gridW / 2}
              y={flipRowY - 18}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="var(--accent-indigo)"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              D(⟨Mᵢ⟩) = 1 − Mᵢ(⟨Mᵢ⟩)
            </text>

            {/* Conflict connector arrow from (r, r) down to D(r) */}
            {insertRow !== null && (() => {
              const cx = gridX + insertRow * (cellW + gap) + cellW / 2;
              const yStart = gridY + insertRow * (cellH + gap) + cellH + 2;
              const yEnd = flipRowY - 4;
              return (
                <g>
                  <line
                    x1={cx}
                    y1={yStart}
                    x2={cx}
                    y2={yEnd}
                    stroke="var(--accent-plum)"
                    strokeWidth={2.8}
                    markerEnd="url(#m0-arrow-plum)"
                  />
                  <rect
                    x={cx - 11}
                    y={(yStart + yEnd) / 2 - 9}
                    width={22}
                    height={18}
                    rx={9}
                    fill="var(--accent-plum)"
                  />
                  <text
                    x={cx}
                    y={(yStart + yEnd) / 2 + 4.5}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="800"
                    fill="#ffffff"
                  >
                    ≠
                  </text>
                </g>
              );
            })()}

            {/* D row label */}
            <rect
              x={10}
              y={flipRowY + 2}
              width={labelW - 20}
              height={cellH - 4}
              rx={8}
              fill="var(--accent-indigo)"
            />
            <text
              x={10 + (labelW - 20) / 2}
              y={flipRowY + cellH / 2 + 5}
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="800"
              fill="#ffffff"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              机器 D
            </text>

            {/* D row cells */}
            {diagFlip.map((val, c) => {
              const cx = gridX + c * (cellW + gap);
              const isConflict = insertRow === c;
              return (
                <g key={`d-${c}`}>
                  <rect
                    x={cx}
                    y={flipRowY}
                    width={cellW}
                    height={cellH}
                    rx={7}
                    fill={isConflict ? 'var(--accent-plum-soft)' : 'var(--accent-indigo-soft)'}
                    stroke={isConflict ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
                    strokeWidth={isConflict ? 2.6 : 1.8}
                  />
                  <text
                    x={cx + cellW / 2}
                    y={flipRowY + cellH / 2 + 5.5}
                    textAnchor="middle"
                    fontSize="15.5"
                    fontWeight="800"
                    fill={isConflict ? 'var(--accent-plum)' : 'var(--accent-indigo)'}
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* D row right badge */}
            <text
              x={gridX + gridW + 39}
              y={flipRowY + cellH / 2 + 4.5}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill="var(--accent-indigo)"
            >
              不在表中
            </text>

            {/* Bottom contradiction banner when row inserted */}
            {insertRow !== null && (
              <g>
                <rect
                  x={10}
                  y={flipRowY + cellH + 14}
                  width={svgW - 20}
                  height={34}
                  rx={8}
                  fill="var(--accent-plum-soft)"
                  stroke="var(--accent-plum)"
                  strokeOpacity={0.5}
                />
                <text
                  x={svgW / 2}
                  y={flipRowY + cellH + 35.5}
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="700"
                  fill="var(--accent-plum)"
                >
                  {`自指矛盾！若 D ≡ M${SUB_DIGITS[insertRow]}，则在输入 ⟨M${SUB_DIGITS[insertRow]}⟩ 上有 M${SUB_DIGITS[insertRow]}(⟨M${SUB_DIGITS[insertRow]}⟩) = ${conflictVal}，却有 D(⟨M${SUB_DIGITS[insertRow]}⟩) = 1 − ${conflictVal} = ${flippedVal}`}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Bottom stat strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <StatChip label="枚举机器规模" value={`${K} × ${K}`} tone="neutral" />
          <StatChip label="与 D 至少差 1 位的行" value={`${K} / ${K}（全部）`} tone="teal" />
          <StatChip
            label="当前假设位置"
            value={insertRow !== null ? `第 ${insertRow + 1} 行 (M${SUB_DIGITS[insertRow]})` : '未插入'}
            tone={insertRow !== null ? 'plum' : 'indigo'}
          />
          <StatChip
            label="逻辑结论"
            value={insertRow !== null ? `(${insertRow + 1}, ${insertRow + 1}) 冲突!` : 'D ∉ 表'}
            tone={insertRow !== null ? 'plum' : 'indigo'}
          />
        </div>

        {/* Subtle legend */}
        <div className="text-[0.76rem] flex flex-wrap gap-x-4 gap-y-1" style={{ color: 'var(--text-tertiary)' }}>
          {preset === 'halting' && (
            <span>提示：当前预设各行分别代表 {MACHINE_TAGS.join(' / ')} 型判定机。</span>
          )}
          <span>点击任意行头 Mᵢ 可直接测试将该行替换为 D。</span>
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// Visualization 2: hierarchy-growth (Time Hierarchy + Savitch + Williams 2025)
// ============================================================================

const LOG2_OF_10 = Math.LOG2E * Math.LN10; // ≈ 3.321928094887362

function formatSciFromLog10(log10Val: number): string {
  if (!Number.isFinite(log10Val)) return '—';
  if (log10Val >= -1 && log10Val < 3) {
    const v = Math.pow(10, log10Val);
    if (v >= 100) return Math.round(v).toLocaleString('en-US');
    if (v >= 10) return v.toFixed(1);
    return v.toFixed(2);
  }
  const exp = Math.floor(log10Val);
  const mant = Math.pow(10, log10Val - exp);
  if (mant >= 9.95) {
    return `1.0×10^${exp + 1}`;
  }
  return `${mant.toFixed(1)}×10^${exp}`;
}

function solveHpvMaxLog10Time(log10Space: number): number {
  // Solve log10(t) - log10(log2(t)) = log10Space for log10(t) >= 1
  if (log10Space <= 0.6) return 1;
  let lo = Math.max(1, log10Space);
  let hi = log10Space + 6;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const val = mid - Math.log10(mid * LOG2_OF_10);
    if (val < log10Space) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function findWilliamsTargetCrossingLog10(eps: number): number {
  // Asymptotic unique root of: 0.5*(p + log10(p*LOG2_OF_10)) = p / (2 - eps)
  // Peak of lhs - rhs is at p_peak = (2 - eps) / (eps * ln(10))
  const pPeak = (2 - eps) / (eps * Math.LN10);
  const diff = (p: number) =>
    0.5 * (p + Math.log10(p * LOG2_OF_10)) - p / (2 - eps);
  let lo = Math.max(1.5, pPeak);
  let hi = Math.max(lo + 10, 120);
  while (diff(hi) > 0 && hi < 5000) {
    hi *= 2;
  }
  if (diff(lo) <= 0) {
    // Crossing already occurred below pPeak (e.g. eps near 0.5); find root on [1.0, lo]
    let a = 1.0;
    let b = lo;
    if (diff(a) <= 0) return a;
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2;
      if (diff(m) > 0) a = m;
      else b = m;
    }
    return (a + b) / 2;
  }
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (diff(m) > 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

type FKind = 'n' | 'n2' | '2n';
type TKind = 'const' | 'boundary' | 'polylog' | 'sqrt' | 'square';

// Returns log2(value) for numerical stability across huge n and 2^n
function evalLog2F(fKind: FKind, n: number): number {
  if (fKind === 'n') return Math.log2(n);
  if (fKind === 'n2') return 2 * Math.log2(n);
  return n; // 2^n
}

function evalLog2Overhead(fKind: FKind, n: number): number {
  const lf = evalLog2F(fKind, n); // log2(f(n))
  return lf + Math.log2(Math.max(lf, 1e-6)); // log2(f(n) * log2(f(n)))
}

function evalLog2T(fKind: FKind, tKind: TKind, alpha: number, n: number): number {
  const lf = evalLog2F(fKind, n);
  const logLogF = Math.log2(Math.max(lf, 1e-6));
  if (tKind === 'const') return lf + Math.log2(10); // 10 * f(n)
  if (tKind === 'boundary') return lf + logLogF; // f(n) * log2(f(n))
  if (tKind === 'polylog') return lf + alpha * logLogF; // f(n) * (log2 f(n))^alpha
  if (tKind === 'sqrt') return 1.5 * lf; // f(n)^1.5
  return 2 * lf; // f(n)^2
}

function formatFromLog2(log2Val: number): string {
  if (!Number.isFinite(log2Val)) return '—';
  if (log2Val < 15) {
    const v = Math.pow(2, log2Val);
    if (v >= 100) return Math.round(v).toLocaleString('en-US');
    if (v >= 10) return v.toFixed(1);
    return v.toFixed(2);
  }
  const log10Val = log2Val * Math.LOG10E * Math.LN2;
  const exp = Math.floor(log10Val);
  const mant = Math.pow(10, log10Val - exp);
  return `${mant.toFixed(1)}×10^${exp}`;
}

function formatRatioFromLog2(log2Ratio: number): string {
  if (log2Ratio > 30) return `2^${log2Ratio.toFixed(1)}`;
  if (log2Ratio < -10) return `2^${log2Ratio.toFixed(1)}`;
  const r = Math.pow(2, log2Ratio);
  if (r >= 1000) return `${Math.round(r).toLocaleString('en-US')}`;
  if (r >= 10) return r.toFixed(1);
  if (r >= 0.01) return r.toFixed(3);
  return r.toExponential(1);
}

const F_LABELS: Record<FKind, string> = {
  n: 'n',
  n2: 'n²',
  '2n': '2ⁿ',
};

function getTLabel(fKind: FKind, tKind: TKind, alpha: number): string {
  const f = F_LABELS[fKind];
  if (tKind === 'const') return `10·${f}`;
  if (tKind === 'boundary') return `${f}·log₂(${f})`;
  if (tKind === 'polylog') return `${f}·(log₂${f})^${alpha.toFixed(1)}`;
  if (tKind === 'sqrt') return `(${f})^1.5`;
  return `(${f})²`;
}

// Savitch directed graph (8 nodes)
const SAVITCH_NODES: { id: number; x: number; y: number }[] = [
  { id: 0, x: 70, y: 125 },
  { id: 1, x: 165, y: 55 },
  { id: 2, x: 165, y: 195 },
  { id: 3, x: 270, y: 55 },
  { id: 4, x: 270, y: 195 },
  { id: 5, x: 365, y: 112 },
  { id: 6, x: 430, y: 190 },
  { id: 7, x: 515, y: 125 },
];

const SAVITCH_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [3, 5],
  [4, 1],
  [4, 6],
  [5, 2],
  [5, 6],
  [6, 7],
];

const SAVITCH_ADJ = Array.from({ length: 8 }, (_, u) =>
  SAVITCH_EDGES.filter(([a]) => a === u).map(([, b]) => b),
);

function hasEdge(u: number, v: number): boolean {
  return SAVITCH_ADJ[u].includes(v);
}

interface TraceFrame {
  callId: number;
  u: number;
  v: number;
  i: number;
  phase: 'enter' | 'try-mid' | 'base-check' | 'return';
  w?: number;
  result?: boolean;
  witnessPath?: number[];
  stack: { u: number; v: number; i: number; w?: number; role?: 'left' | 'right' }[];
  totalCallsSoFar: number;
}

function buildSavitchTrace(
  startU: number,
  targetV: number,
  k: number,
  shortCircuit: boolean,
): { frames: TraceFrame[]; finalResult: boolean; witnessPath: number[] | null; totalCalls: number } {
  const frames: TraceFrame[] = [];
  let callCounter = 0;
  const maxFrames = 2600;
  const stack: { u: number; v: number; i: number; w?: number; role?: 'left' | 'right' }[] = [];

  const pushFrame = (frame: Omit<TraceFrame, 'stack' | 'totalCallsSoFar'>) => {
    if (frames.length < maxFrames) {
      frames.push({
        ...frame,
        stack: stack.map((s) => ({ ...s })),
        totalCallsSoFar: callCounter,
      });
    }
  };

  const reach = (u: number, v: number, i: number): { ok: boolean; path: number[] | null } => {
    const id = ++callCounter;
    stack.push({ u, v, i });
    pushFrame({ callId: id, u, v, i, phase: 'enter' });

    if (i === 0) {
      let ok = false;
      let path: number[] | null = null;
      if (u === v) {
        ok = true;
        path = [u];
      } else if (hasEdge(u, v)) {
        ok = true;
        path = [u, v];
      }
      pushFrame({
        callId: id,
        u,
        v,
        i,
        phase: 'base-check',
        result: ok,
        witnessPath: path ?? undefined,
      });
      stack.pop();
      return { ok, path };
    }

    let foundOk = false;
    let foundPath: number[] | null = null;

    for (let w = 0; w < 8; w++) {
      stack[stack.length - 1].w = w;
      stack[stack.length - 1].role = 'left';
      pushFrame({ callId: id, u, v, i, phase: 'try-mid', w });

      const left = reach(u, w, i - 1);
      if (left.ok) {
        stack[stack.length - 1].role = 'right';
        const right = reach(w, v, i - 1);
        if (right.ok && !foundOk) {
          foundOk = true;
          foundPath = left.path && right.path ? [...left.path, ...right.path.slice(1)] : null;
          if (shortCircuit) {
            pushFrame({
              callId: id,
              u,
              v,
              i,
              phase: 'return',
              w,
              result: true,
              witnessPath: foundPath ?? undefined,
            });
            stack.pop();
            return { ok: true, path: foundPath };
          }
        }
      } else if (!shortCircuit) {
        stack[stack.length - 1].role = 'right';
        reach(w, v, i - 1);
      }
    }

    pushFrame({
      callId: id,
      u,
      v,
      i,
      phase: 'return',
      result: foundOk,
      witnessPath: foundPath ?? undefined,
    });
    stack.pop();
    return { ok: foundOk, path: foundPath };
  };

  const ans = reach(startU, targetV, k);
  return {
    frames,
    finalResult: ans.ok,
    witnessPath: ans.path,
    totalCalls: callCounter,
  };
}

function worstCaseCalls(k: number): number {
  let sum = 0;
  let pow = 1;
  for (let j = 0; j <= k; j++) {
    sum += pow;
    pow *= 16; // each level spawns up to 8 midpoints * 2 recursive calls
  }
  return sum;
}

const HierarchyGrowth: React.FC<{ caption?: string }> = ({ caption }) => {
  const [tab, setTab] = useState<'time' | 'savitch' | 'williams'>('time');

  // Time hierarchy states
  const [fKind, setFKind] = useState<FKind>('n2');
  const [tKind, setTKind] = useState<TKind>('polylog');
  const [alpha, setAlpha] = useState<number>(1.3);
  const [nMax, setNMax] = useState<number>(128);

  // Savitch states
  const [uNode, setUNode] = useState<number>(0);
  const [vNode, setVNode] = useState<number>(7);
  const [kLevel, setKLevel] = useState<number>(2);
  const [shortCircuit, setShortCircuit] = useState<boolean>(true);
  const [stepIdx, setStepIdx] = useState<number>(0);

  // Williams 2025 vs HPV 1975 states
  const [logTExp, setLogTExp] = useState<number>(12);
  const [sepEps, setSepEps] = useState<number>(0.15);

  // Compute Time Hierarchy curves (in log2 space)
  const timeData = useMemo(() => {
    const nMin = 4;
    const pts: { n: number; logF: number; logOv: number; logT: number; logRatio: number }[] = [];
    const steps = 48;
    for (let s = 0; s <= steps; s++) {
      const n = nMin + ((nMax - nMin) * s) / steps;
      const logF = evalLog2F(fKind, n);
      const logOv = evalLog2Overhead(fKind, n);
      const logT = evalLog2T(fKind, tKind, alpha, n);
      pts.push({ n, logF, logOv, logT, logRatio: logT - logOv });
    }
    const last = pts[pts.length - 1];
    const prev = pts[Math.max(0, pts.length - 12)];
    const separates =
      tKind === 'sqrt' ||
      tKind === 'square' ||
      (tKind === 'polylog' && alpha > 1.001);
    const ratioGrowing = last.logRatio > prev.logRatio + 1e-4;

    let minY = Math.min(...pts.map((p) => Math.min(p.logF, p.logOv, p.logT)));
    let maxY = Math.max(...pts.map((p) => Math.max(p.logF, p.logOv, p.logT)));
    if (maxY - minY < 2) {
      minY -= 1;
      maxY += 1;
    } else {
      const pad = (maxY - minY) * 0.08;
      minY -= pad;
      maxY += pad;
    }

    const rMin = Math.min(-0.8, ...pts.map((p) => p.logRatio));
    const rMax = Math.max(1.2, ...pts.map((p) => p.logRatio));
    const rPad = (rMax - rMin) * 0.1;

    return {
      pts,
      last,
      separates,
      ratioGrowing,
      minY,
      maxY,
      rMin: rMin - rPad,
      rMax: rMax + rPad,
    };
  }, [fKind, tKind, alpha, nMax]);

  // Compute Savitch trace (keep k <= 3; for k=3 disable unpruned to prevent huge trace)
  const effectiveShortCircuit = kLevel >= 3 ? true : shortCircuit;
  const savitchData = useMemo(
    () => buildSavitchTrace(uNode, vNode, kLevel, effectiveShortCircuit),
    [uNode, vNode, kLevel, effectiveShortCircuit],
  );

  const clampedStep = Math.min(stepIdx, Math.max(0, savitchData.frames.length - 1));
  const curFrame = savitchData.frames[clampedStep];

  const resetSavitchAndSet = (fn: () => void) => {
    fn();
    setStepIdx(0);
  };

  // SVG plot dimensions for Time Hierarchy
  const mainW = 640;
  const mainH = 260;
  const mPad = { l: 64, r: 22, t: 20, b: 36 };
  const pW = mainW - mPad.l - mPad.r;
  const pH = mainH - mPad.t - mPad.b;

  const mapX = (n: number) => mPad.l + ((n - 4) / Math.max(1, nMax - 4)) * pW;
  const mapY = (ly: number) =>
    mPad.t + pH - ((ly - timeData.minY) / Math.max(1e-6, timeData.maxY - timeData.minY)) * pH;

  const makePath = (accessor: (p: (typeof timeData.pts)[number]) => number) =>
    timeData.pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${mapX(p.n).toFixed(1)},${mapY(accessor(p)).toFixed(1)}`)
      .join(' ');

  // Ratio mini-plot dimensions
  const ratioH = 128;
  const rPad = { l: 64, r: 22, t: 16, b: 30 };
  const rpH = ratioH - rPad.t - rPad.b;
  const mapRY = (lr: number) =>
    rPad.t + rpH - ((lr - timeData.rMin) / Math.max(1e-6, timeData.rMax - timeData.rMin)) * rpH;
  const ratioPath = timeData.pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${mapX(p.n).toFixed(1)},${mapRY(p.logRatio).toFixed(1)}`)
    .join(' ');

  const yTicks = 4;
  const yTickVals = Array.from(
    { length: yTicks + 1 },
    (_, i) => timeData.minY + ((timeData.maxY - timeData.minY) * i) / yTicks,
  );
  const xTickCount = 4;
  const xTickVals = Array.from(
    { length: xTickCount + 1 },
    (_, i) => Math.round(4 + ((nMax - 4) * i) / xTickCount),
  );

  // Determine witness edges for Savitch rendering
  const witnessEdges = useMemo(() => {
    const path =
      curFrame?.witnessPath ??
      (clampedStep === savitchData.frames.length - 1 ? savitchData.witnessPath : null);
    const set = new Set<string>();
    if (path && path.length >= 2) {
      for (let i = 0; i < path.length - 1; i++) {
        set.add(`${path[i]}->${path[i + 1]}`);
      }
    }
    return set;
  }, [curFrame, clampedStep, savitchData]);

  // Williams 2025 vs HPV 1975 curves in double-log space (log10 t in [2, 18], log10 S in [0, 18])
  const williamsData = useMemo(() => {
    const pMin = 2;
    const pMax = 18;
    const steps = 64;
    const pts: {
      p: number;
      trivial: number;
      hpv: number;
      williams: number;
      logSpace: number;
      target: number;
    }[] = [];

    for (let i = 0; i <= steps; i++) {
      const p = pMin + ((pMax - pMin) * i) / steps;
      const log2T = p * LOG2_OF_10;
      const log10Log2T = Math.log10(log2T);
      pts.push({
        p,
        trivial: p,
        hpv: p - log10Log2T,
        williams: 0.5 * (p + log10Log2T),
        logSpace: log10Log2T,
        target: p / (2 - sepEps),
      });
    }

    const curLog2T = logTExp * LOG2_OF_10;
    const curLog10Log2T = Math.log10(curLog2T);
    const curTrivial = logTExp;
    const curHpv = logTExp - curLog10Log2T;
    const curWilliams = 0.5 * (logTExp + curLog10Log2T);
    const curLogSpace = curLog10Log2T;
    const curTarget = logTExp / (2 - sepEps);
    const log10Compression = curHpv - curWilliams;
    const hpvMaxTAtWilliamsSpace = solveHpvMaxLog10Time(curWilliams);
    const crossingLog10T = findWilliamsTargetCrossingLog10(sepEps);

    return {
      pMin,
      pMax,
      pts,
      curLog2T,
      curTrivial,
      curHpv,
      curWilliams,
      curLogSpace,
      curTarget,
      log10Compression,
      hpvMaxTAtWilliamsSpace,
      crossingLog10T,
      targetBeat: curWilliams < curTarget,
    };
  }, [logTExp, sepEps]);

  return (
    <VizCard
      eyebrow="Module 0 · 层级与 60 年时空定理实验台（2026.12 修订）"
      title="时间层级门槛、Savitch 递归树 & Williams 2025 时空大跃迁"
      description="在三标签页中分别检验时间层级定理的模拟门槛、Savitch 递归栈空间复用，以及 Ryan Williams (STOC 2025 / JACM 2026 🟢) 终结 50 年停滞的平方根空间模拟跃迁。"
      footer={
        caption ?? (
          <span>
            <strong>试试看：</strong>在「时间层级」中拖动 <code>α</code> 越过 <code>1.0</code>；在「Savitch」中对比可达与不可达路径；再到 <strong>Tab 3</strong> 拖动 <code>log₁₀ t</code> 至 <code>12</code> 与 <code>18</code>，亲眼看 HPV 几乎贴在 <code>S = t</code> 旁而 Williams 以斜率 <code>1/2</code> 实现百万倍级空间压缩。
          </span>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <VizButton active={tab === 'time'} onClick={() => setTab('time')}>
            Tab 1 · 时间层级对比 (f log f vs t)
          </VizButton>
          <VizButton active={tab === 'savitch'} onClick={() => setTab('savitch')}>
            Tab 2 · Savitch 递归 REACH(u, v, i)
          </VizButton>
          <VizButton active={tab === 'williams'} onClick={() => setTab('williams')}>
            Tab 3 · 60 年时空模拟大跃迁 (HPV 1975 vs Williams 2025)
          </VizButton>
        </div>

        {tab === 'time' ? (
          <div className="flex flex-col gap-4">
            {/* Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div
                className="rounded-xl p-3 border flex flex-col gap-2"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
              >
                <span className="text-[0.76rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  基准时间界 f(n)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(['n', 'n2', '2n'] as FKind[]).map((fk) => (
                    <VizButton key={fk} active={fKind === fk} onClick={() => setFKind(fk)}>
                      {`f(n) = ${F_LABELS[fk]}`}
                    </VizButton>
                  ))}
                </div>
              </div>
              <div
                className="rounded-xl p-3 border flex flex-col gap-2"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
              >
                <span className="text-[0.76rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  目标时间界 t(n)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['const', '10·f(n)'],
                      ['boundary', 'f·log₂f'],
                      ['polylog', 'f·(log₂f)^α'],
                      ['sqrt', 'f^1.5'],
                      ['square', 'f²'],
                    ] as [TKind, string][]
                  ).map(([tk, lbl]) => (
                    <VizButton key={tk} active={tKind === tk} onClick={() => setTKind(tk)}>
                      {lbl}
                    </VizButton>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <VizSlider
                label="输入规模上限 n_max"
                value={nMax}
                min={16}
                max={256}
                step={8}
                displayValue={`n ≤ ${nMax}`}
                onChange={setNMax}
              />
              {tKind === 'polylog' ? (
                <VizSlider
                  label="对数幂指数 α（门槛 α > 1.0）"
                  value={alpha}
                  min={0.5}
                  max={2.4}
                  step={0.1}
                  displayValue={`α = ${alpha.toFixed(1)}`}
                  onChange={setAlpha}
                />
              ) : (
                <div
                  className="rounded-xl px-3 py-2 border flex items-center text-[0.8rem]"
                  style={{
                    backgroundColor: 'var(--bg-paper)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  当前对比：<code className="mx-1">t(n) = {getTLabel(fKind, tKind, alpha)}</code> vs{' '}
                  <code className="ml-1">f(n)·log₂f(n)</code>
                </div>
              )}
            </div>

            {/* Main log-scale SVG chart */}
            <div
              className="rounded-xl border p-2.5 overflow-x-auto flex flex-col gap-2"
              style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[0.76rem]">
                <span className="font-semibold" style={{ color: 'var(--text-ink)' }}>
                  对数坐标增长曲线 log₂(步数)
                </span>
                <div className="flex flex-wrap gap-3">
                  <span style={{ color: 'var(--accent-slate)' }}>━━ f(n)</span>
                  <span style={{ color: 'var(--accent-amber)' }}>╌╌ f(n)·log₂f(n) 模拟门槛</span>
                  <span style={{ color: timeData.separates ? 'var(--accent-teal)' : 'var(--accent-plum)' }}>
                    ━━ t(n)
                  </span>
                </div>
              </div>

              <svg viewBox={`0 0 ${mainW} ${mainH}`} className="w-full h-auto block">
                {/* Gridlines */}
                {yTickVals.map((yv, i) => {
                  const py = mapY(yv);
                  return (
                    <g key={i}>
                      <line
                        x1={mPad.l}
                        y1={py}
                        x2={mainW - mPad.r}
                        y2={py}
                        stroke="var(--border-hairline)"
                        strokeWidth={1}
                      />
                      <text
                        x={mPad.l - 8}
                        y={py + 4}
                        textAnchor="end"
                        fontSize="10.5"
                        fill="var(--text-tertiary)"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {`2^${yv.toFixed(0)}`}
                      </text>
                    </g>
                  );
                })}
                {xTickVals.map((xv, i) => {
                  const px = mapX(xv);
                  return (
                    <g key={i}>
                      <line
                        x1={px}
                        y1={mPad.t}
                        x2={px}
                        y2={mainH - mPad.b}
                        stroke="var(--border-hairline)"
                        strokeWidth={0.8}
                        strokeDasharray="2 3"
                      />
                      <text
                        x={px}
                        y={mainH - mPad.b + 16}
                        textAnchor="middle"
                        fontSize="10.5"
                        fill="var(--text-tertiary)"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {xv}
                      </text>
                    </g>
                  );
                })}

                {/* Axes labels */}
                <text
                  x={mPad.l + pW / 2}
                  y={mainH - 4}
                  textAnchor="middle"
                  fontSize="11"
                  fill="var(--text-secondary)"
                >
                  输入长度 n
                </text>

                {/* Curves */}
                <path
                  d={makePath((p) => p.logF)}
                  fill="none"
                  stroke="var(--accent-slate)"
                  strokeWidth={2}
                  strokeOpacity={0.8}
                />
                <path
                  d={makePath((p) => p.logOv)}
                  fill="none"
                  stroke="var(--accent-amber)"
                  strokeWidth={2.2}
                  strokeDasharray="6 4"
                />
                <path
                  d={makePath((p) => p.logT)}
                  fill="none"
                  stroke={timeData.separates ? 'var(--accent-teal)' : 'var(--accent-plum)'}
                  strokeWidth={2.8}
                />

                {/* Right endpoint dots */}
                <circle
                  cx={mapX(timeData.last.n)}
                  cy={mapY(timeData.last.logF)}
                  r={3.5}
                  fill="var(--accent-slate)"
                />
                <circle
                  cx={mapX(timeData.last.n)}
                  cy={mapY(timeData.last.logOv)}
                  r={3.8}
                  fill="var(--accent-amber)"
                />
                <circle
                  cx={mapX(timeData.last.n)}
                  cy={mapY(timeData.last.logT)}
                  r={4.5}
                  fill={timeData.separates ? 'var(--accent-teal)' : 'var(--accent-plum)'}
                />
              </svg>

              {/* Ratio chart */}
              <div className="border-t pt-2" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex items-center justify-between px-1 text-[0.75rem]">
                  <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    关键比值 ρ(n) = t(n) / (f(n)·log₂f(n))（对数轴；须趋于 +∞ 才满足充分条件）
                  </span>
                  <span
                    className="font-mono-code font-bold"
                    style={{ color: timeData.separates ? 'var(--accent-teal)' : 'var(--accent-plum)' }}
                  >
                    {`ρ(${nMax}) ≈ ${formatRatioFromLog2(timeData.last.logRatio)}`}
                  </span>
                </div>
                <svg viewBox={`0 0 ${mainW} ${ratioH}`} className="w-full h-auto block">
                  {/* Threshold line rho = 1 => log2 = 0 */}
                  <line
                    x1={rPad.l}
                    y1={mapRY(0)}
                    x2={mainW - rPad.r}
                    y2={mapRY(0)}
                    stroke="var(--accent-amber)"
                    strokeWidth={1.4}
                    strokeDasharray="4 3"
                  />
                  <text
                    x={rPad.l - 8}
                    y={mapRY(0) + 4}
                    textAnchor="end"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="var(--accent-amber)"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    ρ=1
                  </text>
                  <text
                    x={rPad.l - 8}
                    y={rPad.t + 8}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--text-tertiary)"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {formatRatioFromLog2(timeData.rMax)}
                  </text>
                  <text
                    x={rPad.l - 8}
                    y={ratioH - rPad.b}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--text-tertiary)"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {formatRatioFromLog2(timeData.rMin)}
                  </text>

                  {/* Shaded region above/below threshold */}
                  <path
                    d={ratioPath}
                    fill="none"
                    stroke={timeData.separates ? 'var(--accent-teal)' : 'var(--accent-plum)'}
                    strokeWidth={2.5}
                  />
                  <circle
                    cx={mapX(timeData.last.n)}
                    cy={mapRY(timeData.last.logRatio)}
                    r={4}
                    fill={timeData.separates ? 'var(--accent-teal)' : 'var(--accent-plum)'}
                  />
                  <text
                    x={rPad.l + pW / 2}
                    y={ratioH - 6}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="var(--text-tertiary)"
                  >
                    {timeData.separates
                      ? '随 n 增大比值持续无界上升（ω(1)），万能图灵机有充足时间完成对角翻转'
                      : '比值有上界或趋于 0，无法保证严格超越 f(n)·log₂f(n) 模拟开销'}
                  </text>
                </svg>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <StatChip
                label={`f(${nMax})`}
                value={formatFromLog2(timeData.last.logF)}
                tone="neutral"
              />
              <StatChip
                label={`模拟门槛 f·log₂f`}
                value={formatFromLog2(timeData.last.logOv)}
                tone="amber"
              />
              <StatChip
                label={`t(${nMax})`}
                value={formatFromLog2(timeData.last.logT)}
                tone={timeData.separates ? 'teal' : 'plum'}
              />
              <StatChip
                label="DTIME(f) ⊊ DTIME(t)?"
                value={timeData.separates ? '充分条件满足 ✓' : '不满足 ✗'}
                tone={timeData.separates ? 'teal' : 'plum'}
              />
            </div>
          </div>
        ) : tab === 'savitch' ? (
          <div className="flex flex-col gap-4">
            {/* Savitch Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div
                className="rounded-xl p-2.5 border flex flex-col gap-1.5"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
              >
                <span className="text-[0.75rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  起点 u
                </span>
                <div className="flex flex-wrap gap-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((id) => (
                    <VizButton
                      key={id}
                      active={uNode === id}
                      onClick={() => resetSavitchAndSet(() => setUNode(id))}
                    >
                      {id}
                    </VizButton>
                  ))}
                </div>
              </div>
              <div
                className="rounded-xl p-2.5 border flex flex-col gap-1.5"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
              >
                <span className="text-[0.75rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  终点 v
                </span>
                <div className="flex flex-wrap gap-1">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((id) => (
                    <VizButton
                      key={id}
                      active={vNode === id}
                      onClick={() => resetSavitchAndSet(() => setVNode(id))}
                    >
                      {id}
                    </VizButton>
                  ))}
                </div>
              </div>
              <div
                className="rounded-xl p-2.5 border flex flex-col gap-1.5"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
              >
                <span className="text-[0.75rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  步数上限 L = 2ᵏ
                </span>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {[1, 2, 3].map((k) => (
                    <VizButton
                      key={k}
                      active={kLevel === k}
                      onClick={() => resetSavitchAndSet(() => setKLevel(k))}
                    >
                      {`k=${k} (L=${1 << k})`}
                    </VizButton>
                  ))}
                </div>
              </div>
            </div>

            {/* Step controls */}
            <div className="flex flex-wrap items-center gap-2">
              <VizButton
                variant="primary"
                onClick={() => setStepIdx((s) => Math.min(savitchData.frames.length - 1, s + 1))}
                disabled={clampedStep >= savitchData.frames.length - 1}
              >
                单步展开 +1
              </VizButton>
              <VizButton
                onClick={() => setStepIdx((s) => Math.min(savitchData.frames.length - 1, s + 15))}
                disabled={clampedStep >= savitchData.frames.length - 1}
              >
                快进 +15
              </VizButton>
              <VizButton
                onClick={() => setStepIdx(savitchData.frames.length - 1)}
                disabled={clampedStep >= savitchData.frames.length - 1}
              >
                跳到终点
              </VizButton>
              <VizButton onClick={() => setStepIdx(0)} disabled={clampedStep === 0}>
                重置
              </VizButton>
              {kLevel < 3 && (
                <VizButton
                  active={!shortCircuit}
                  onClick={() => resetSavitchAndSet(() => setShortCircuit((s) => !s))}
                >
                  {shortCircuit ? '模式：发现即剪枝' : '模式：完整枚举'}
                </VizButton>
              )}
              <span className="text-[0.76rem] font-mono-code ml-auto" style={{ color: 'var(--text-tertiary)' }}>
                {`帧 ${clampedStep + 1} / ${savitchData.frames.length}`}
              </span>
            </div>

            <VizSlider
              label="拖动追踪递归时间轴"
              value={clampedStep}
              min={0}
              max={Math.max(1, savitchData.frames.length - 1)}
              step={1}
              displayValue={`调用 #${curFrame?.totalCallsSoFar ?? 1}`}
              onChange={setStepIdx}
            />

            {/* Graph + Active Recursion Stack */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
              <div
                className="lg:col-span-3 rounded-xl border p-2"
                style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
              >
                <svg viewBox="0 0 580 250" className="w-full h-auto block">
                  <defs>
                    <marker
                      id="sav-arrow-muted"
                      markerWidth="7"
                      markerHeight="7"
                      refX="6"
                      refY="3.5"
                      orient="auto"
                    >
                      <path d="M0,0 L7,3.5 L0,7 z" fill="var(--border-strong)" />
                    </marker>
                    <marker
                      id="sav-arrow-teal"
                      markerWidth="7"
                      markerHeight="7"
                      refX="6"
                      refY="3.5"
                      orient="auto"
                    >
                      <path d="M0,0 L7,3.5 L0,7 z" fill="var(--accent-teal)" />
                    </marker>
                    <marker
                      id="sav-arrow-indigo"
                      markerWidth="7"
                      markerHeight="7"
                      refX="6"
                      refY="3.5"
                      orient="auto"
                    >
                      <path d="M0,0 L7,3.5 L0,7 z" fill="var(--accent-indigo)" />
                    </marker>
                  </defs>

                  {/* Base edges */}
                  {SAVITCH_EDGES.map(([a, b]) => {
                    const na = SAVITCH_NODES[a];
                    const nb = SAVITCH_NODES[b];
                    const dx = nb.x - na.x;
                    const dy = nb.y - na.y;
                    const len = Math.hypot(dx, dy);
                    const ux = dx / len;
                    const uy = dy / len;
                    const x1 = na.x + ux * 20;
                    const y1 = na.y + uy * 20;
                    const x2 = nb.x - ux * 23;
                    const y2 = nb.y - uy * 23;

                    const isWitness = witnessEdges.has(`${a}->${b}`);
                    const isBaseActive =
                      curFrame?.phase === 'base-check' && curFrame.u === a && curFrame.v === b;
                    const color = isWitness
                      ? 'var(--accent-teal)'
                      : isBaseActive
                        ? 'var(--accent-indigo)'
                        : 'var(--border-strong)';
                    const marker = isWitness
                      ? 'url(#sav-arrow-teal)'
                      : isBaseActive
                        ? 'url(#sav-arrow-indigo)'
                        : 'url(#sav-arrow-muted)';

                    return (
                      <line
                        key={`${a}-${b}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={color}
                        strokeWidth={isWitness ? 3.2 : isBaseActive ? 2.8 : 1.6}
                        markerEnd={marker}
                      />
                    );
                  })}

                  {/* Active midpoint preview dashed lines */}
                  {curFrame && curFrame.w !== undefined && (
                    <>
                      <line
                        x1={SAVITCH_NODES[curFrame.u].x}
                        y1={SAVITCH_NODES[curFrame.u].y}
                        x2={SAVITCH_NODES[curFrame.w].x}
                        y2={SAVITCH_NODES[curFrame.w].y}
                        stroke="var(--accent-amber)"
                        strokeWidth={1.8}
                        strokeDasharray="4 4"
                        opacity={0.7}
                      />
                      <line
                        x1={SAVITCH_NODES[curFrame.w].x}
                        y1={SAVITCH_NODES[curFrame.w].y}
                        x2={SAVITCH_NODES[curFrame.v].x}
                        y2={SAVITCH_NODES[curFrame.v].y}
                        stroke="var(--accent-amber)"
                        strokeWidth={1.8}
                        strokeDasharray="4 4"
                        opacity={0.7}
                      />
                    </>
                  )}

                  {/* Failed base-check indicator */}
                  {curFrame?.phase === 'base-check' && !curFrame.result && curFrame.u !== curFrame.v && (
                    <line
                      x1={SAVITCH_NODES[curFrame.u].x}
                      y1={SAVITCH_NODES[curFrame.u].y}
                      x2={SAVITCH_NODES[curFrame.v].x}
                      y2={SAVITCH_NODES[curFrame.v].y}
                      stroke="var(--accent-plum)"
                      strokeWidth={1.8}
                      strokeDasharray="3 4"
                      opacity={0.75}
                    />
                  )}

                  {/* Nodes */}
                  {SAVITCH_NODES.map((node) => {
                    const isStart = node.id === uNode;
                    const isGoal = node.id === vNode;
                    const isCurU = curFrame?.u === node.id;
                    const isCurV = curFrame?.v === node.id;
                    const isMid = curFrame?.w === node.id;

                    let fill = 'var(--bg-surface)';
                    let stroke = 'var(--border-strong)';
                    let fg = 'var(--text-ink)';
                    if (isCurU || isStart) {
                      fill = 'var(--accent-indigo-soft)';
                      stroke = 'var(--accent-indigo)';
                      fg = 'var(--accent-indigo)';
                    }
                    if (isCurV || isGoal) {
                      fill = 'var(--accent-teal-soft)';
                      stroke = 'var(--accent-teal)';
                      fg = 'var(--accent-teal)';
                    }
                    if (isMid) {
                      fill = 'var(--accent-amber-soft)';
                      stroke = 'var(--accent-amber)';
                      fg = 'var(--accent-amber)';
                    }

                    return (
                      <g key={node.id}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={18}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isCurU || isCurV || isMid ? 2.8 : 1.8}
                        />
                        <text
                          x={node.x}
                          y={node.y + 4.5}
                          textAnchor="middle"
                          fontSize="13.5"
                          fontWeight="700"
                          fill={fg}
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {node.id}
                        </text>
                        {(isStart || isGoal || isMid) && (
                          <text
                            x={node.x}
                            y={node.y + 30}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="700"
                            fill={fg}
                          >
                            {isStart && isGoal
                              ? 'u=v'
                              : isStart
                                ? '起点 u'
                                : isGoal
                                  ? '终点 v'
                                  : '中点 w'}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Active Call Stack panel */}
              <div
                className="lg:col-span-2 rounded-xl border p-3 flex flex-col gap-2"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[0.78rem] font-semibold" style={{ color: 'var(--text-ink)' }}>
                    当前递归调用栈（空间 = O(log L)）
                  </span>
                  <span className="text-[0.72rem] font-mono-code" style={{ color: 'var(--accent-indigo)' }}>
                    {`深度 ${curFrame?.stack.length ?? 0} / ${kLevel + 1}`}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 flex-1">
                  {curFrame?.stack.map((sf, idx) => {
                    const isTop = idx === curFrame.stack.length - 1;
                    return (
                      <div
                        key={idx}
                        className="rounded-lg px-2.5 py-1.5 border text-[0.76rem] font-mono-code flex flex-col gap-0.5"
                        style={{
                          marginLeft: `${idx * 10}px`,
                          backgroundColor: isTop ? 'var(--bg-surface)' : 'var(--bg-paper)',
                          borderColor: isTop ? 'var(--accent-indigo)' : 'var(--border-hairline)',
                          color: 'var(--text-ink)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">{`REACH(${sf.u}, ${sf.v}, i=${sf.i})`}</span>
                          <span className="text-[0.68rem]" style={{ color: 'var(--text-tertiary)' }}>
                            {`≤${1 << sf.i} 步`}
                          </span>
                        </div>
                        {sf.w !== undefined && (
                          <span className="text-[0.7rem]" style={{ color: 'var(--accent-amber)' }}>
                            {sf.role === 'left'
                              ? `试中点 w=${sf.w}：查左半 (${sf.u}→${sf.w})`
                              : `试中点 w=${sf.w}：查右半 (${sf.w}→${sf.v})`}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div
                  className="rounded-lg px-2.5 py-2 text-[0.76rem] border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {curFrame?.phase === 'base-check'
                    ? curFrame.result
                      ? `基例命中：${curFrame.u === curFrame.v ? '同点' : `存在直边 ${curFrame.u}→${curFrame.v}`} → 返回 TRUE`
                      : `基例失败：无直边 ${curFrame.u}→${curFrame.v} → 返回 FALSE`
                    : curFrame?.phase === 'try-mid'
                      ? `将 2^${curFrame.i}=${1 << curFrame.i} 步对半拆为两次 2^${curFrame.i - 1}=${1 << (curFrame.i - 1)} 步查询（枚举 w=${curFrame.w}）`
                      : curFrame?.phase === 'return'
                        ? `本层返回 ${curFrame.result ? 'TRUE ✓' : 'FALSE ✗'}${
                            curFrame.witnessPath ? `（路径 ${curFrame.witnessPath.join('→')}）` : ''
                          }`
                        : `进入子问题 REACH(${curFrame?.u}, ${curFrame?.v}, ${curFrame?.i})`}
                </div>
              </div>
            </div>

            {/* Savitch Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <StatChip label="步数上限 L = 2ᵏ" value={`L = ${1 << kLevel}`} tone="neutral" />
              <StatChip
                label="递归栈深 (空间 O(log L))"
                value={`${curFrame?.stack.length ?? 0} / ${kLevel + 1} 层`}
                tone="indigo"
              />
              <StatChip
                label="累计调用 / 最坏理论"
                value={`${curFrame?.totalCallsSoFar ?? 0} / ${worstCaseCalls(kLevel)}`}
                tone="amber"
              />
              <StatChip
                label={`最终 REACH(${uNode},${vNode},${kLevel})`}
                value={savitchData.finalResult ? '可达 TRUE ✓' : '不可达 FALSE ✗'}
                tone={savitchData.finalResult ? 'teal' : 'plum'}
              />
            </div>

            <div className="text-[0.76rem]" style={{ color: 'var(--text-tertiary)' }}>
              提示：每层递归栈仅需保存 <code>(u, v, i, w)</code> 共 <code>O(log n)</code> 比特；总调用数却呈{' '}
              <code>(2n)^log₂L = n^O(log L)</code> 指数膨胀——这正是空间可复用、时间难压缩的核心原因。
              {kLevel === 3 && '（k=3 时已自动启用剪枝，避免生成数万帧）'}
            </div>
          </div>
        ) : (
          (() => {
            const wW = 660;
            const wH = 300;
            const wPad = { l: 64, r: 24, t: 24, b: 44 };
            const wpW = wW - wPad.l - wPad.r;
            const wpH = wH - wPad.t - wPad.b;

            const xOfP = (p: number) =>
              wPad.l + ((p - williamsData.pMin) / (williamsData.pMax - williamsData.pMin)) * wpW;
            const yOfS = (ls: number) =>
              wPad.t + wpH - (Math.max(0, Math.min(18, ls)) / 18) * wpH;

            const buildPath = (fn: (pt: (typeof williamsData.pts)[number]) => number) =>
              williamsData.pts
                .map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOfP(pt.p).toFixed(1)},${yOfS(fn(pt)).toFixed(1)}`)
                .join(' ');

            // Shaded region where Williams strictly beats HPV leading term (p >= 3.0)
            const gapPts = williamsData.pts.filter((pt) => pt.p >= 3.0);
            const gapPolygon =
              gapPts.length >= 2
                ? `${gapPts
                    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOfP(pt.p).toFixed(1)},${yOfS(pt.hpv).toFixed(1)}`)
                    .join(' ')} ${[...gapPts]
                    .reverse()
                    .map((pt) => `L${xOfP(pt.p).toFixed(1)},${yOfS(pt.williams).toFixed(1)}`)
                    .join(' ')} Z`
                : '';

            const xTicks = [2, 4, 6, 8, 10, 12, 14, 16, 18];
            const yTicks = [0, 3, 6, 9, 12, 15, 18];
            const curX = xOfP(logTExp);
            const expLabel = (2 - sepEps).toFixed(2);
            const invLabel = (1 / (2 - sepEps)).toFixed(3);
            const hasCompression = williamsData.log10Compression >= 0;
            const crossInView =
              williamsData.crossingLog10T >= williamsData.pMin &&
              williamsData.crossingLog10T <= williamsData.pMax;
            const crossX = xOfP(williamsData.crossingLog10T);
            const crossY = yOfS(williamsData.crossingLog10T / (2 - sepEps));

            return (
              <div className="flex flex-col gap-4">
                {/* Status header badge */}
                <div
                  className="rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[0.8rem]"
                  style={{
                    backgroundColor: 'var(--accent-teal-soft)',
                    borderColor: 'color-mix(in srgb, var(--accent-teal) 38%, var(--border-hairline))',
                    color: 'var(--accent-teal)',
                  }}
                >
                  <span className="font-semibold">
                    🟢 经典定论 / 顶会评议确认：Hopcroft–Paul–Valiant (1975) &amp; Ryan Williams (STOC 2025 / JACM 2026)
                  </span>
                  <span className="font-mono-code text-[0.74rem]" style={{ color: 'var(--text-ink)' }}>
                    DTIME(t) ⊆ DSPACE(√(t log t))
                  </span>
                </div>

                {/* Sliders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <VizSlider
                    label="时间步数指数 log₁₀ t（t ∈ [10², 10¹⁸]）"
                    value={logTExp}
                    min={2}
                    max={18}
                    step={0.5}
                    displayValue={`t = ${formatSciFromLog10(logTExp)} (10^${logTExp.toFixed(1)})`}
                    onChange={setLogTExp}
                  />
                  <VizSlider
                    label="分离目标参数 ε ∈ [0.05, 0.50]（下界 n^{2−ε}）"
                    value={sepEps}
                    min={0.05}
                    max={0.5}
                    step={0.05}
                    displayValue={`ε = ${sepEps.toFixed(2)} → n^${expLabel}`}
                    onChange={setSepEps}
                  />
                </div>

                {/* Double-log chart */}
                <div
                  className="rounded-xl border p-3 overflow-x-auto flex flex-col gap-2"
                  style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-hairline)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[0.75rem]">
                    <span className="font-semibold" style={{ color: 'var(--text-ink)' }}>
                      双对数时空模拟曲线（横轴 log₁₀ t，纵轴 log₁₀ Space）
                    </span>
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      <span style={{ color: 'var(--accent-slate)' }}>╌╌ S = t（平凡）</span>
                      <span style={{ color: 'var(--accent-amber)' }}>━━ HPV 1975: t/log₂t 🟢</span>
                      <span style={{ color: 'var(--accent-teal)' }}>━━ Williams 2025: √(t log₂t) 🟢</span>
                      <span style={{ color: 'var(--accent-indigo)' }}>┄┄ 目标线 t^(1/(2−ε))</span>
                      <span style={{ color: 'var(--accent-plum)' }}>┄┄ 对数参考 log₂t</span>
                    </div>
                  </div>

                  <svg
                    viewBox={`0 0 ${wW} ${wH}`}
                    className="w-full h-auto block"
                    role="img"
                    aria-label="HPV 1975 与 Williams 2025 双对数时空模拟对比图"
                  >
                    {/* Gridlines */}
                    {yTicks.map((yt) => {
                      const py = yOfS(yt);
                      return (
                        <g key={`wy-${yt}`}>
                          <line
                            x1={wPad.l}
                            y1={py}
                            x2={wW - wPad.r}
                            y2={py}
                            stroke="var(--border-hairline)"
                            strokeWidth={1}
                          />
                          <text
                            x={wPad.l - 9}
                            y={py + 4}
                            textAnchor="end"
                            fontSize="10.5"
                            fill="var(--text-tertiary)"
                            style={{ fontFamily: 'var(--font-mono)' }}
                          >
                            {`10^${yt}`}
                          </text>
                        </g>
                      );
                    })}
                    {xTicks.map((xt) => {
                      const px = xOfP(xt);
                      return (
                        <g key={`wx-${xt}`}>
                          <line
                            x1={px}
                            y1={wPad.t}
                            x2={px}
                            y2={wH - wPad.b}
                            stroke="var(--border-hairline)"
                            strokeWidth={0.8}
                            strokeDasharray="2 3"
                          />
                          <text
                            x={px}
                            y={wH - wPad.b + 17}
                            textAnchor="middle"
                            fontSize="10.5"
                            fill="var(--text-tertiary)"
                            style={{ fontFamily: 'var(--font-mono)' }}
                          >
                            {`10^${xt}`}
                          </text>
                        </g>
                      );
                    })}

                    {/* Axes */}
                    <line
                      x1={wPad.l}
                      y1={wPad.t}
                      x2={wPad.l}
                      y2={wH - wPad.b}
                      stroke="var(--border-strong)"
                      strokeWidth={1.2}
                    />
                    <line
                      x1={wPad.l}
                      y1={wH - wPad.b}
                      x2={wW - wPad.r}
                      y2={wH - wPad.b}
                      stroke="var(--border-strong)"
                      strokeWidth={1.2}
                    />

                    {/* Axis titles */}
                    <text
                      x={wPad.l + wpW / 2}
                      y={wH - 8}
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--text-secondary)"
                    >
                      计算时间步数 t（对数刻度 log₁₀ t）
                    </text>
                    <text
                      x={16}
                      y={wPad.t + wpH / 2}
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--text-secondary)"
                      transform={`rotate(-90 16 ${wPad.t + wpH / 2})`}
                    >
                      所需空间 S(t)（log₁₀）
                    </text>

                    {/* Shaded 50-year leap region */}
                    {gapPolygon && (
                      <path
                        d={gapPolygon}
                        fill="var(--accent-teal)"
                        fillOpacity={0.1}
                        stroke="none"
                      />
                    )}
                    {/* Subtle slope annotation inside shaded region */}
                    <text
                      x={xOfP(14.5)}
                      y={yOfS(11.3)}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="var(--accent-teal)"
                      opacity={0.85}
                    >
                      50 年突破：斜率 1 → 1/2
                    </text>

                    {/* 4 main curves + separation target line */}
                    <path
                      d={buildPath((pt) => pt.trivial)}
                      fill="none"
                      stroke="var(--accent-slate)"
                      strokeWidth={1.7}
                      strokeDasharray="6 4"
                      opacity={0.8}
                    />
                    <path
                      d={buildPath((pt) => pt.hpv)}
                      fill="none"
                      stroke="var(--accent-amber)"
                      strokeWidth={2.5}
                    />
                    <path
                      d={buildPath((pt) => pt.target)}
                      fill="none"
                      stroke="var(--accent-indigo)"
                      strokeWidth={1.7}
                      strokeDasharray="4 4"
                      opacity={0.88}
                    />
                    <path
                      d={buildPath((pt) => pt.williams)}
                      fill="none"
                      stroke="var(--accent-teal)"
                      strokeWidth={3}
                    />
                    <path
                      d={buildPath((pt) => pt.logSpace)}
                      fill="none"
                      stroke="var(--accent-plum)"
                      strokeWidth={1.8}
                      strokeDasharray="3 3"
                    />

                    {/* Target crossover marker when inside [10^2, 10^18] */}
                    {crossInView && (
                      <g>
                        <circle
                          cx={crossX}
                          cy={crossY}
                          r={6}
                          fill="none"
                          stroke="var(--accent-indigo)"
                          strokeWidth={1.6}
                          strokeDasharray="2 2"
                        />
                        <text
                          x={crossX}
                          y={Math.min(wH - wPad.b - 10, crossY + 20)}
                          textAnchor={williamsData.crossingLog10T > 15 ? 'end' : 'middle'}
                          fontSize="9.2"
                          fontWeight="700"
                          fill="var(--accent-indigo)"
                        >
                          {`压过 t^${invLabel}`}
                        </text>
                      </g>
                    )}

                    {/* Vertical cursor line at current logTExp */}
                    <line
                      x1={curX}
                      y1={wPad.t}
                      x2={curX}
                      y2={wH - wPad.b}
                      stroke="var(--text-ink)"
                      strokeWidth={1.2}
                      strokeDasharray="3 3"
                      opacity={0.45}
                    />

                    {/* Top pill showing current logTExp */}
                    <rect
                      x={Math.max(wPad.l, Math.min(wW - wPad.r - 86, curX - 43))}
                      y={wPad.t - 20}
                      width={86}
                      height={17}
                      rx={8.5}
                      fill="var(--accent-indigo)"
                    />
                    <text
                      x={Math.max(wPad.l + 43, Math.min(wW - wPad.r - 43, curX))}
                      y={wPad.t - 8.2}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#ffffff"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {`t = 10^${logTExp.toFixed(1)}`}
                    </text>

                    {/* Active point dots */}
                    <circle
                      cx={curX}
                      cy={yOfS(williamsData.curTrivial)}
                      r={3.8}
                      fill="var(--accent-slate)"
                      stroke="var(--bg-paper)"
                      strokeWidth={1.3}
                    />
                    <circle
                      cx={curX}
                      cy={yOfS(williamsData.curHpv)}
                      r={5}
                      fill="var(--accent-amber)"
                      stroke="var(--bg-paper)"
                      strokeWidth={1.5}
                    />
                    <circle
                      cx={curX}
                      cy={yOfS(williamsData.curWilliams)}
                      r={5.4}
                      fill="var(--accent-teal)"
                      stroke="var(--bg-paper)"
                      strokeWidth={1.5}
                    />
                    <circle
                      cx={curX}
                      cy={yOfS(williamsData.curLogSpace)}
                      r={4}
                      fill="var(--accent-plum)"
                      stroke="var(--bg-paper)"
                      strokeWidth={1.3}
                    />
                  </svg>
                </div>

                {/* StatChips */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <StatChip
                    label="HPV (1975 🟢) 空间 t/log₂t"
                    value={formatSciFromLog10(williamsData.curHpv)}
                    tone="amber"
                  />
                  <StatChip
                    label="Williams (2025 🟢) √(t log₂t)"
                    value={formatSciFromLog10(williamsData.curWilliams)}
                    tone="teal"
                  />
                  <StatChip
                    label="压缩比 (HPV ÷ Williams)"
                    value={
                      hasCompression
                        ? `${formatSciFromLog10(williamsData.log10Compression)}×`
                        : `${Math.pow(10, williamsData.log10Compression).toFixed(2)}× (未交叉)`
                    }
                    tone={hasCompression ? 'indigo' : 'neutral'}
                  />
                  <StatChip
                    label={`线性空间 O(n) 导出时间下界`}
                    value={`n^${expLabel}（ε=${sepEps.toFixed(2)}）`}
                    tone="teal"
                  />
                </div>

                {/* Fixed-space inverse insight + α corollary grid */}
                <div
                  className="rounded-xl border p-3.5 flex flex-col gap-3"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--bg-muted) 55%, var(--bg-surface))',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[0.8rem]">
                    <span className="font-bold" style={{ color: 'var(--text-ink)' }}>
                      一般推论演进：DTIME(t) ⊆ DSPACE(Õ(t^α)) ⟹ DSPACE(n) ⊄ DTIME(n^(1/α − ε))
                    </span>
                    <span className="font-mono-code text-[0.74rem]" style={{ color: 'var(--accent-indigo)' }}>
                      {`同空间 S=${formatSciFromLog10(williamsData.curWilliams)}：HPV 仅至 ${formatSciFromLog10(williamsData.hpvMaxTAtWilliamsSpace)} 步 vs Williams ${formatSciFromLog10(logTExp)} 步`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[0.77rem] leading-relaxed">
                    <div
                      className="rounded-lg border p-2.5"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="font-bold mb-1" style={{ color: 'var(--accent-amber)' }}>
                        🟢 HPV (1975)：α = 1
                      </div>
                      <div className="font-mono-code text-[0.74rem] mb-1" style={{ color: 'var(--text-ink)' }}>
                        S = O(t / log t) → n^(1 − ε)
                      </div>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        仅省掉一个对数因子，双对数斜率仍为 1，几乎贴在平凡线 S = t 旁，无法突破线性时间。
                      </div>
                    </div>

                    <div
                      className="rounded-lg border p-2.5"
                      style={{
                        backgroundColor: 'var(--accent-teal-soft)',
                        borderColor: 'color-mix(in srgb, var(--accent-teal) 45%, var(--border-hairline))',
                      }}
                    >
                      <div className="font-bold mb-1" style={{ color: 'var(--accent-teal)' }}>
                        🟢 Williams (2025)：α = 1/2
                      </div>
                      <div className="font-mono-code text-[0.74rem] mb-1" style={{ color: 'var(--text-ink)' }}>
                        {`S = O(√(t log t)) → n^${expLabel}`}
                      </div>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        依托 <strong>Cook–Mertz (2024 🟢)</strong> Tree Evaluation 催化空间归约，首次证出超线性多项式分离！
                        {williamsData.targetBeat
                          ? ` 当前 t 下已有 √(t log₂t) < t^${invLabel}。`
                          : ` 主阶项压过目标线（√(t log₂t) < t^${invLabel}）约在 t ≈ 10^${williamsData.crossingLog10T.toFixed(1)} 之后。`}
                      </div>
                    </div>

                    <div
                      className="rounded-lg border p-2.5"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="font-bold mb-1" style={{ color: 'var(--accent-plum)' }}>
                        🟡 假想极限：α → 0（开放）
                      </div>
                      <div className="font-mono-code text-[0.74rem] mb-1" style={{ color: 'var(--text-ink)' }}>
                        S = O(log t) → 超多项式 n^ω(1)
                      </div>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        对数空间参考线（图中紫色虚线）代表极强假设；若成立将推出 P ≠ PSPACE，截至 2026.12 依然严格开放。
                      </div>
                    </div>
                  </div>

                  <div className="text-[0.72rem]" style={{ color: 'var(--text-tertiary)' }}>
                    注：图中曲线精确绘制主阶项 <code>t</code>、<code>t / log₂ t</code>、<code>√(t log₂ t)</code>、<code>log₂ t</code>（省略大 <code>O(·)</code> 中与机器模型相关的常数因子；<code>log₂ 10 ≈ 3.3219</code>，故 <code>t = 10¹²</code> 时 <code>t/log₂t ≈ 2.5×10¹⁰</code>、<code>√(t log₂t) ≈ 6.3×10⁶</code>）。另注：两个主阶项在 <code>t ≈ 985</code> 处首次交叉。
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'diagonalization-matrix': DiagonalizationMatrix,
  'hierarchy-growth': HierarchyGrowth,
};
