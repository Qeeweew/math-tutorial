import React, { useMemo, useState } from 'react';
import { VizButton, VizCard, StatChip } from './ui';

// Deterministic xorshift32 PRG seeded from a 16-bit integer (seed ∈ [1, 65535])
function xorshift32(seed16: number, length: number): Uint8Array {
  let x = ((seed16 & 0xffff) || 1) >>> 0;
  // Mix 16-bit seed lightly so even small seeds like 1, 2, 3 produce uniform bytes
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    out[i] = (x >>> 24) & 0xff;
  }
  return out;
}

// Simulated true-random 256-byte stream using an independent high-entropy seeded generator
function mulberryBytes(seed: number, length: number): Uint8Array {
  let a = seed >>> 0;
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    out[i] = ((t ^ (t >>> 14)) >>> 24) & 0xff;
  }
  return out;
}

// Real LZ77 greedy sliding-window compressor (window=255, minMatch=3, maxMatch=18)
// Token encoding: literal = 9 bits (1 flag + 8 value); match = 13 bits (1 flag + 8 offset + 4 len-3)
function lz77Compress(data: Uint8Array): {
  bits: number;
  bytesEq: number;
  ratio: number;
  literals: number;
  matches: number;
  matchedBytes: number;
} {
  const n = data.length;
  let i = 0;
  let bits = 0;
  let literals = 0;
  let matches = 0;
  let matchedBytes = 0;

  while (i < n) {
    let bestLen = 0;
    const winStart = Math.max(0, i - 255);
    const maxLen = Math.min(18, n - i);

    for (let j = winStart; j < i; j++) {
      let l = 0;
      while (l < maxLen && data[j + l] === data[i + l]) {
        l++;
      }
      if (l > bestLen) {
        bestLen = l;
      }
    }

    if (bestLen >= 3) {
      bits += 13; // flag(1) + offset(8) + len-3(4)
      matches++;
      matchedBytes += bestLen;
      i += bestLen;
    } else {
      bits += 9; // flag(1) + byte(8)
      literals++;
      i++;
    }
  }

  return {
    bits,
    bytesEq: bits / 8,
    ratio: bits / (n * 8),
    literals,
    matches,
    matchedBytes,
  };
}

// Real empirical Shannon entropy H0 (bits/byte)
function byteShannonEntropy(data: Uint8Array): number {
  const counts = new Int32Array(256);
  for (let i = 0; i < data.length; i++) counts[data[i]]++;
  let h = 0;
  const n = data.length;
  for (let i = 0; i < 256; i++) {
    if (counts[i] === 0) continue;
    const p = counts[i] / n;
    h -= p * Math.log2(p);
  }
  return h;
}

// Real out-of-sample 2nd-order / context binary predictor accuracy:
// Convert 256 bytes -> 2048 bits, train 6-bit context table on first 1024 bits, test on last 1024 bits.
// Falls back to global majority bit when context is unseen.
function bitContextPredictorAcc(data: Uint8Array): { acc: number; trainHits: number; testTotal: number } {
  const totalBits = data.length * 8;
  const bits = new Uint8Array(totalBits);
  for (let i = 0; i < data.length; i++) {
    for (let b = 0; b < 8; b++) {
      bits[i * 8 + b] = (data[i] >> (7 - b)) & 1;
    }
  }
  const split = Math.floor(totalBits / 2);
  const ctxLen = 6;
  const table0 = new Int32Array(1 << ctxLen);
  const table1 = new Int32Array(1 << ctxLen);
  let global1 = 0;

  let ctx = 0;
  const mask = (1 << ctxLen) - 1;
  for (let i = 0; i < split; i++) {
    const bit = bits[i];
    if (i >= ctxLen) {
      if (bit === 1) table1[ctx]++;
      else table0[ctx]++;
    }
    global1 += bit;
    ctx = ((ctx << 1) | bit) & mask;
  }

  const defaultBit = global1 >= split / 2 ? 1 : 0;
  let hits = 0;
  const testTotal = totalBits - split;
  for (let i = split; i < totalBits; i++) {
    const c0 = table0[ctx];
    const c1 = table1[ctx];
    const pred = c0 + c1 > 0 ? (c1 >= c0 ? 1 : 0) : defaultBit;
    if (pred === bits[i]) hits++;
    ctx = ((ctx << 1) | bits[i]) & mask;
  }

  return { acc: hits / testTotal, trainHits: hits, testTotal };
}

// ============================================================================
// 1. kolmogorov-gap — K(x) vs K^t(x) 压缩悬崖 + Liu-Pass 等价图
// ============================================================================

interface SeqMetrics {
  id: 'structured' | 'prg' | 'random';
  title: string;
  subtitle: string;
  bytes: Uint8Array;
  kUpperBytes: number;
  kNote: string;
  lz: ReturnType<typeof lz77Compress>;
  hByte: number;
  pred: ReturnType<typeof bitContextPredictorAcc>;
  accent: string;
  accentSoft: string;
}

interface LpNode {
  id: 'owf' | 'mktp' | 'prf' | 'unlearn';
  label: string;
  sub: string;
  x: number;
  y: number;
  accent: string;
  accentSoft: string;
  detail: string;
  proofIdea: string;
  aiLink: string;
}

const LIU_PASS_NODES: LpNode[] = [
  {
    id: 'owf',
    label: 'OWF 存在',
    sub: '单向函数（Minicrypt 基石）',
    x: 135,
    y: 92,
    accent: 'var(--accent-indigo)',
    accentSoft: 'var(--accent-indigo-soft)',
    detail: '多项式时间可计算 f(x)，但任何多项式时间敌手在随机输入上求逆的成功概率均可忽略。',
    proofIdea: '它是整个现代对称密码学的原子假设；若不存在 OWF，密码世界立刻坍缩至 Pessiland / Heuristica / Algorithmica。',
    aiLink: '决定 AI 安全是否存在不可伪造签名、可信水源认证与对抗性加密护栏。',
  },
  {
    id: 'mktp',
    label: 'Kᵗ 平均轻度困难',
    sub: 'MKᵗP ∉ AvgBPP (Liu-Pass 2020)',
    x: 380,
    y: 92,
    accent: 'var(--accent-amber)',
    accentSoft: 'var(--accent-amber-soft)',
    detail: '对均匀随机串 x，没有任何多项式时间算法能高概率近似估计其时间受限柯尔莫哥洛夫复杂性 Kᵗ(x)（允许固定小误差）。',
    proofIdea: 'Liu-Pass (FOCS 2020) 突破性证明：若 Kᵗ 易解，就能用它“反解”候选单向函数 f(x) 的原像（通过最小描述程序重采样）；反之 OWF 构造的 PRG 直接产生 K(y) 极小而 Kᵗ(y) 逼近 |y| 的不可分辨串！',
    aiLink: '直接击穿“压缩即智能”的朴素神话：无界 K(x) 压缩能认出伪随机规律，但受时间限制的 LLM 压缩器（Kᵗ）本质上与破解密码学等价！',
  },
  {
    id: 'prf',
    label: 'PRG / PRF 存在',
    sub: 'HILL (1999) + GGM (1986)',
    x: 625,
    y: 92,
    accent: 'var(--accent-teal)',
    accentSoft: 'var(--accent-teal-soft)',
    detail: '短种子可高效拉伸成计算上与真随机不可区分的长串（PRG）或函数族（PRF）。',
    proofIdea: '通过硬核谓词（Goldreich-Levin）与伪随机熵提取把 OWF 转化为 PRG（HILL），再用 GGM 二叉树迭代把 PRG 升级为指数域函数族 PRF。',
    aiLink: '正是无损 LLM 水印（CGZ 2024）的引擎——持密钥者看到种子生成的结构，无密钥者与 LLM 评估器看到的只是满熵随机分布。',
  },
  {
    id: 'unlearn',
    label: '某概念类不可 PAC 学习',
    sub: 'P/poly 存在不可弱预测函数',
    x: 625,
    y: 204,
    accent: 'var(--accent-plum)',
    accentSoft: 'var(--accent-plum-soft)',
    detail: '在可高效计算的小电路族（如某些深度受限电路或 P/poly 子类）中，存在任何多项式时间学习器在均匀分布下都无法优于随机猜测的目标函数。',
    proofIdea: '若一个函数族是安全 PRF，即便允许学习器看到多项式数量样本（甚至成员查询），其在新点上的预测优势仍可忽略——因此直接证伪该概念类的 PAC 可学性！注意反向箭头尚属开放问题。',
    aiLink: '给出了机器学习缩放定律（Scaling Laws）的根本计算天花板：模型规模再大，只要训练算力为多项式，也学不会 PRF 与密码学级规律。',
  },
];

const KolmogorovGapViz: React.FC<{ caption?: string }> = ({ caption }) => {
  const [prgSeed, setPrgSeed] = useState(0x4f2a); // 16-bit seed
  const [randSeed, setRandSeed] = useState(987654321);
  const [activeNode, setActiveNode] = useState<LpNode['id']>('mktp');

  const sequences: SeqMetrics[] = useMemo(() => {
    const N = 256;
    // 1. Structured repeating motif (exact 16-byte period)
    const motif = 'P!=NP|K(x)<=K^t;';
    const structBytes = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      structBytes[i] = motif.charCodeAt(i % motif.length);
    }

    // 2. Short 16-bit seed PRG output
    const prgBytes = xorshift32(prgSeed, N);

    // 3. Simulated true random bytes
    const randBytes = mulberryBytes(randSeed, N);

    return [
      {
        id: 'structured',
        title: '结构化规律序列',
        subtitle: '16 字节模板循环 ("P!=NP|K(x)<=K^t;")',
        bytes: structBytes,
        kUpperBytes: 16,
        kNote: '模板 16 B + 循环常数 c',
        lz: lz77Compress(structBytes),
        hByte: byteShannonEntropy(structBytes),
        pred: bitContextPredictorAcc(structBytes),
        accent: 'var(--accent-teal)',
        accentSoft: 'var(--accent-teal-soft)',
      },
      {
        id: 'prg',
        title: '短种子 PRG 伪随机序列',
        subtitle: `仅 16-bit 种子 0x${prgSeed.toString(16).toUpperCase().padStart(4, '0')} 经 xorshift32 展开`,
        bytes: prgBytes,
        kUpperBytes: 2,
        kNote: '种子 2 B (16 bit) + 解码器常数 c_G',
        lz: lz77Compress(prgBytes),
        hByte: byteShannonEntropy(prgBytes),
        pred: bitContextPredictorAcc(prgBytes),
        accent: 'var(--accent-amber)',
        accentSoft: 'var(--accent-amber-soft)',
      },
      {
        id: 'random',
        title: '模拟真随机序列',
        subtitle: '256 字节独立均匀分布采样',
        bytes: randBytes,
        kUpperBytes: 256,
        kNote: '计数论证：典型不可压缩 ≈ 256 B',
        lz: lz77Compress(randBytes),
        hByte: byteShannonEntropy(randBytes),
        pred: bitContextPredictorAcc(randBytes),
        accent: 'var(--accent-plum)',
        accentSoft: 'var(--accent-plum-soft)',
      },
    ];
  }, [prgSeed, randSeed]);

  const activeLp = LIU_PASS_NODES.find((n) => n.id === activeNode) ?? LIU_PASS_NODES[1];

  return (
    <VizCard
      eyebrow="Module 7 · 压缩与元复杂性"
      title="K(x) vs 时间受限 Kᵗ(x) 压缩悬崖 + Liu-Pass 大统一图"
      description="在浏览器内对三类 256 字节序列真实运行 LZ77 滑动窗口压缩器、经验香农熵与 6-bit 上下文预测器，现场揭示“短种子伪随机序列”制造的惊人悬崖。"
      footer={
        caption ||
        '试试看：连续切换“换一个 16-bit 种子”，观察中间那条序列的无界 K(x) 始终只有 2 字节，但真实 LZ77 压缩器与预测器却永远被挡在 256+ 字节与 ~50% 准确率！'
      }
    >
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <VizButton onClick={() => setPrgSeed((s) => ((s * 251 + 173) & 0xffff) || 1)}>
          换一个 16-bit PRG 种子
        </VizButton>
        <VizButton onClick={() => setRandSeed((s) => (s + 104729) >>> 0)}>
          重新采样真随机序列
        </VizButton>
        <span className="text-[0.75rem] ml-auto font-mono-code" style={{ color: 'var(--text-tertiary)' }}>
          原始长度固定 N = 256 字节 (2,048 bits)
        </span>
      </div>

      {/* 3 mini 16x16 byte grids */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        {sequences.map((seq) => (
          <div
            key={seq.id}
            className="rounded-xl border p-3 flex flex-col gap-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[0.84rem] font-bold" style={{ color: seq.accent }}>
                  {seq.title}
                </div>
                <div className="text-[0.7rem] leading-snug" style={{ color: 'var(--text-tertiary)' }}>
                  {seq.subtitle}
                </div>
              </div>
              <span
                className="font-mono-code text-[0.72rem] px-1.5 py-0.5 rounded shrink-0"
                style={{ backgroundColor: seq.accentSoft, color: seq.accent }}
              >
                H₀={seq.hByte.toFixed(2)}
              </span>
            </div>

            {/* Real 16x16 grayscale byte map */}
            <svg viewBox="0 0 160 64" className="w-full h-auto rounded border block" style={{ borderColor: 'var(--border-hairline)' }}>
              {Array.from(seq.bytes).map((b, idx) => {
                const col = idx % 32;
                const row = Math.floor(idx / 32);
                const opacity = 0.08 + (b / 255) * 0.88;
                return (
                  <rect
                    key={idx}
                    x={col * 5}
                    y={row * 8}
                    width="5"
                    height="8"
                    fill={seq.accent}
                    fillOpacity={opacity}
                  />
                );
              })}
            </svg>

            <div className="grid grid-cols-3 gap-1 text-[0.7rem] font-mono-code">
              <div className="rounded px-1.5 py-1 text-center" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                K(x): <strong style={{ color: 'var(--text-ink)' }}>{seq.kUpperBytes}B</strong>
              </div>
              <div className="rounded px-1.5 py-1 text-center" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                LZ77: <strong style={{ color: 'var(--text-ink)' }}>{Math.round(seq.lz.bytesEq)}B</strong>
              </div>
              <div className="rounded px-1.5 py-1 text-center" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                预测: <strong style={{ color: 'var(--text-ink)' }}>{(seq.pred.acc * 100).toFixed(0)}%</strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Side-by-side comparison bar charts: Bytes (K vs LZ77) & Predictor Accuracy */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-4 mb-5">
        <div
          className="rounded-xl border p-3"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="text-[0.8rem] font-bold mb-2" style={{ color: 'var(--text-ink)' }}>
            真实描述长度对比：无界 K(x) 上界 vs 真实 LZ77 (Kᵗ 估计)
          </div>
          {(() => {
            const W = 470;
            const H = 220;
            const padL = 44;
            const padR = 14;
            const padT = 22;
            const padB = 42;
            const plotW = W - padL - padR;
            const plotH = H - padT - padB;
            const maxVal = 310; // bytes (256 * 9/8 = 288 max LZ77 literal expansion)
            const yPos = (v: number) => padT + plotH - (Math.min(maxVal, v) / maxVal) * plotH;
            const groupW = plotW / 3;

            return (
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                {[0, 64, 128, 192, 256].map((tick) => (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={yPos(tick)}
                      x2={padL + plotW}
                      y2={yPos(tick)}
                      stroke={tick === 256 ? 'var(--border-strong)' : 'var(--border-hairline)'}
                      strokeDasharray={tick === 256 ? '4 3' : undefined}
                      strokeWidth="1"
                    />
                    <text x={padL - 6} y={yPos(tick) + 3.5} fontSize="9.5" fill="var(--text-tertiary)" textAnchor="end">
                      {tick}B
                    </text>
                  </g>
                ))}
                <text x={padL + plotW} y={yPos(256) - 4} fontSize="8.5" fill="var(--text-tertiary)" textAnchor="end">
                  原始长度 256B（LZ77 含 1-bit 标志位可微膨至 288B）
                </text>

                {sequences.map((seq, i) => {
                  const gx = padL + i * groupW;
                  const bw = 34;
                  const gap = 8;
                  const x1 = gx + (groupW - (bw * 2 + gap)) / 2;
                  const x2 = x1 + bw + gap;
                  const h1 = plotH - (yPos(seq.kUpperBytes) - padT);
                  const h2 = plotH - (yPos(seq.lz.bytesEq) - padT);
                  const showCliff = seq.id === 'prg';

                  return (
                    <g key={seq.id}>
                      {/* Unbounded K(x) bar */}
                      <rect
                        x={x1}
                        y={yPos(seq.kUpperBytes)}
                        width={bw}
                        height={Math.max(3, h1)}
                        rx="3"
                        fill="var(--accent-indigo)"
                      />
                      <text x={x1 + bw / 2} y={yPos(seq.kUpperBytes) - 4} fontSize="9.5" fontWeight="700" fill="var(--accent-indigo)" textAnchor="middle">
                        {seq.kUpperBytes}B{seq.id !== 'random' ? '+' : ''}
                      </text>

                      {/* Real LZ77 K^t bar */}
                      <rect
                        x={x2}
                        y={yPos(seq.lz.bytesEq)}
                        width={bw}
                        height={Math.max(3, h2)}
                        rx="3"
                        fill={seq.accent}
                      />
                      <text x={x2 + bw / 2} y={yPos(seq.lz.bytesEq) - 4} fontSize="9.5" fontWeight="700" fill={seq.accent} textAnchor="middle">
                        {Math.round(seq.lz.bytesEq)}B
                      </text>

                      {/* Cliff callout on PRG */}
                      {showCliff && (
                        <g>
                          <line
                            x1={x1 + bw / 2}
                            y1={yPos(seq.kUpperBytes) - 18}
                            x2={x2 + bw / 2}
                            y2={yPos(seq.kUpperBytes) - 18}
                            stroke="var(--accent-plum)"
                            strokeWidth="1.2"
                            strokeDasharray="2 2"
                          />
                          <line
                            x1={x2 - 3}
                            y1={yPos(seq.kUpperBytes) - 18}
                            x2={x2 - 3}
                            y2={yPos(seq.lz.bytesEq) + 4}
                            stroke="var(--accent-plum)"
                            strokeWidth="1.3"
                          />
                          <text
                            x={x1 + bw / 2 - 4}
                            y={yPos(150)}
                            fontSize="8.8"
                            fontWeight="700"
                            fill="var(--accent-plum)"
                            textAnchor="middle"
                          >
                            悬崖 +{Math.round(seq.lz.bytesEq - seq.kUpperBytes)}B
                          </text>
                        </g>
                      )}

                      <text x={gx + groupW / 2} y={padT + plotH + 15} fontSize="9.8" fontWeight="600" fill="var(--text-ink)" textAnchor="middle">
                        {seq.title.replace('序列', '')}
                      </text>
                      <text x={gx + groupW / 2} y={padT + plotH + 28} fontSize="8.3" fill="var(--text-tertiary)" textAnchor="middle">
                        匹配 {seq.lz.matches} 次 · {(seq.lz.ratio * 100).toFixed(0)}%
                      </text>
                    </g>
                  );
                })}

                {/* Mini legend */}
                <g transform={`translate(${padL + 6}, ${padT - 14})`}>
                  <rect width="10" height="8" rx="1.5" fill="var(--accent-indigo)" />
                  <text x="14" y="7.5" fontSize="9" fill="var(--text-secondary)">无界 K(x) 上界（不含 O(1) 解码器）</text>
                  <rect x="180" width="10" height="8" rx="1.5" fill="var(--accent-amber)" />
                  <text x="194" y="7.5" fontSize="9" fill="var(--text-secondary)">真实 LZ77 压缩长度 (Kᵗ 估计)</text>
                </g>
              </svg>
            );
          })()}
        </div>

        {/* Predictor Accuracy chart */}
        <div
          className="rounded-xl border p-3"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="text-[0.8rem] font-bold mb-2" style={{ color: 'var(--text-ink)' }}>
            6-bit 上下文预测器样本外准确率
          </div>
          {(() => {
            const W = 280;
            const H = 220;
            const padL = 38;
            const padR = 14;
            const padT = 22;
            const padB = 42;
            const plotW = W - padL - padR;
            const plotH = H - padT - padB;
            const yPos = (p: number) => padT + plotH - p * plotH;
            const groupW = plotW / 3;

            return (
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                  <g key={v}>
                    <line
                      x1={padL}
                      y1={yPos(v)}
                      x2={padL + plotW}
                      y2={yPos(v)}
                      stroke={v === 0.5 ? 'var(--accent-plum)' : 'var(--border-hairline)'}
                      strokeDasharray={v === 0.5 ? '4 3' : undefined}
                      strokeWidth={v === 0.5 ? 1.4 : 1}
                    />
                    <text x={padL - 5} y={yPos(v) + 3.5} fontSize="9" fill="var(--text-tertiary)" textAnchor="end">
                      {Math.round(v * 100)}%
                    </text>
                  </g>
                ))}
                <text x={padL + plotW} y={yPos(0.5) - 4} fontSize="8" fill="var(--accent-plum)" textAnchor="end">
                  随机抛硬币 50%
                </text>

                {sequences.map((seq, i) => {
                  const bw = 42;
                  const x = padL + i * groupW + (groupW - bw) / 2;
                  const h = plotH * seq.pred.acc;
                  return (
                    <g key={seq.id}>
                      <rect
                        x={x}
                        y={yPos(seq.pred.acc)}
                        width={bw}
                        height={h}
                        rx="3.5"
                        fill={seq.accent}
                        fillOpacity="0.88"
                      />
                      <text x={x + bw / 2} y={yPos(seq.pred.acc) - 5} fontSize="10" fontWeight="700" fill={seq.accent} textAnchor="middle">
                        {(seq.pred.acc * 100).toFixed(1)}%
                      </text>
                      <text x={x + bw / 2} y={padT + plotH + 15} fontSize="9.2" fontWeight="600" fill="var(--text-ink)" textAnchor="middle">
                        {seq.id === 'structured' ? '结构化' : seq.id === 'prg' ? '16b PRG' : '真随机'}
                      </text>
                      <text x={x + bw / 2} y={padT + plotH + 28} fontSize="8" fill="var(--text-tertiary)" textAnchor="middle">
                        {seq.pred.trainHits}/1024
                      </text>
                    </g>
                  );
                })}
              </svg>
            );
          })()}
        </div>
      </div>

      {/* Stat note highlighting finite-sample entropy */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 mb-5">
        <StatChip
          label="PRG 真实 K(x) / 原始"
          value="2B / 256B (0.8%)"
          tone="indigo"
        />
        <StatChip
          label="PRG 实测 LZ77 / 原始"
          value={`${Math.round(sequences[1].lz.bytesEq)}B (${(sequences[1].lz.ratio * 100).toFixed(1)}%)`}
          tone="amber"
        />
        <StatChip
          label="PRG vs 随机 LZ77 差"
          value={`${Math.round(sequences[1].lz.bytesEq - sequences[2].lz.bytesEq)}B（几乎重合）`}
          tone="teal"
        />
      </div>

      {/* Interactive Liu-Pass (FOCS 2020) Equivalence Graph */}
      <div
        className="rounded-xl border p-4"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-muted) 45%, var(--bg-surface))',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h5 className="text-[0.92rem] font-editorial font-bold m-0" style={{ color: 'var(--text-ink)' }}>
              Liu-Pass (FOCS 2020) 大统一关系图（点击节点探索证明直觉）
            </h5>
            <p className="text-[0.75rem] m-0 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              首次打通“单向函数存在性”与“时间受限柯尔莫哥洛夫复杂性平均难解性”的严格充要等价！
            </p>
          </div>
          <span className="font-mono-code text-[0.7rem] px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
            双向箭头 = 严格 ⇔ 等价
          </span>
        </div>

        <svg viewBox="0 0 760 264" className="w-full h-auto block mb-3">
          <defs>
            <marker id="lp-arrow-end" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-indigo)" />
            </marker>
            <marker id="lp-arrow-start" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto">
              <path d="M 7 1 L 0 4 L 7 7 z" fill="var(--accent-indigo)" />
            </marker>
            <marker id="lp-arrow-teal-end" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-teal)" />
            </marker>
            <marker id="lp-arrow-teal-start" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto">
              <path d="M 7 1 L 0 4 L 7 7 z" fill="var(--accent-teal)" />
            </marker>
            <marker id="lp-arrow-plum" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-plum)" />
            </marker>
          </defs>

          {/* Edge: OWF <=> MK^tP */}
          <line
            x1="230"
            y1="92"
            x2="282"
            y2="92"
            stroke="var(--accent-indigo)"
            strokeWidth={activeNode === 'owf' || activeNode === 'mktp' ? 3 : 2}
            markerStart="url(#lp-arrow-start)"
            markerEnd="url(#lp-arrow-end)"
          />
          <text x="256" y="76" fontSize="10" fontWeight="700" fill="var(--accent-indigo)" textAnchor="middle">
            ⇔
          </text>
          <text x="256" y="114" fontSize="8.5" fill="var(--text-tertiary)" textAnchor="middle">
            Liu-Pass 2020
          </text>

          {/* Edge: MK^tP <=> PRG/PRF (via OWF) */}
          <line
            x1="478"
            y1="92"
            x2="528"
            y2="92"
            stroke="var(--accent-teal)"
            strokeWidth={activeNode === 'mktp' || activeNode === 'prf' ? 3 : 2}
            markerStart="url(#lp-arrow-teal-start)"
            markerEnd="url(#lp-arrow-teal-end)"
          />
          <text x="503" y="76" fontSize="10" fontWeight="700" fill="var(--accent-teal)" textAnchor="middle">
            ⇔
          </text>
          <text x="503" y="114" fontSize="8.5" fill="var(--text-tertiary)" textAnchor="middle">
            HILL + GGM
          </text>

          {/* Edge: PRF => Unlearnable */}
          <line
            x1="625"
            y1="128"
            x2="625"
            y2="165"
            stroke="var(--accent-plum)"
            strokeWidth={activeNode === 'prf' || activeNode === 'unlearn' ? 3 : 2}
            markerEnd="url(#lp-arrow-plum)"
          />
          <text x="640" y="150" fontSize="8.8" fontWeight="700" fill="var(--accent-plum)">
            ⇒（反向开放）
          </text>

          {/* Bottom conceptual span: K^t easy => Collapse */}
          <path
            d="M 135 128 C 135 204, 240 212, 330 212 L 490 212"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <rect x="176" y="190" width="268" height="40" rx="8" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
          <text x="310" y="207" fontSize="9.2" fontWeight="700" fill="var(--text-secondary)" textAnchor="middle">
            逆否推论：若多项式时间可近似计算 Kᵗ(x)
          </text>
          <text x="310" y="222" fontSize="8.6" fill="var(--text-tertiary)" textAnchor="middle">
            则 OWF / PRG / PRF / 无损水印全部崩塌（跌出 Minicrypt）
          </text>

          {/* Nodes */}
          {LIU_PASS_NODES.map((node) => {
            const isSel = node.id === activeNode;
            return (
              <g
                key={node.id}
                onClick={() => setActiveNode(node.id)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={node.x - 94}
                  y={node.y - 34}
                  width="188"
                  height="68"
                  rx="12"
                  fill={isSel ? node.accentSoft : 'var(--bg-surface)'}
                  stroke={isSel ? node.accent : 'var(--border-strong)'}
                  strokeWidth={isSel ? 2.4 : 1.3}
                />
                <text
                  x={node.x}
                  y={node.y - 6}
                  fontSize="12"
                  fontWeight="700"
                  fill={isSel ? node.accent : 'var(--text-ink)'}
                  textAnchor="middle"
                >
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={node.y + 15}
                  fontSize="9.1"
                  fill="var(--text-secondary)"
                  textAnchor="middle"
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Active node detail box */}
        <div
          className="rounded-xl border p-3.5 flex flex-col gap-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: `color-mix(in srgb, ${activeLp.accent} 38%, transparent)`,
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-editorial text-[0.98rem] font-bold" style={{ color: activeLp.accent }}>
              {activeLp.label}
            </span>
            <span className="text-[0.75rem]" style={{ color: 'var(--text-tertiary)' }}>
              {activeLp.sub}
            </span>
          </div>
          <p className="text-[0.81rem] leading-relaxed m-0" style={{ color: 'var(--text-ink)' }}>
            {activeLp.detail}
          </p>
          <p className="text-[0.79rem] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
            <strong>证明机制：</strong>
            {activeLp.proofIdea}
          </p>
          <p className="text-[0.79rem] leading-relaxed m-0" style={{ color: activeLp.accent }}>
            <strong>AI 时代含义：</strong>
            {activeLp.aiLink}
          </p>
        </div>
      </div>
    </VizCard>
  );
};

// ============================================================================
// 2. barriers-matrix — 三大证明障碍诊断矩阵
// ============================================================================

type BarrierStatus = 'blocked' | 'bypassed' | 'na';

interface BarrierCell {
  status: BarrierStatus;
  shortNote: string;
  mechanism: string;
}

interface BarrierRow {
  id: string;
  theorem: string;
  module: string;
  year: string;
  kind: string;
  relativization: BarrierCell;
  natural: BarrierCell;
  algebrization: BarrierCell;
  takeaway: string;
}

const BARRIER_ROWS: BarrierRow[] = [
  {
    id: 'time-hierarchy',
    theorem: '时间层级定理 DTIME(f) ⊊ DTIME(g)',
    module: 'M0',
    year: '1965',
    kind: '确定性对角化分离',
    relativization: {
      status: 'na',
      shortNote: '自身相对化，不冲突',
      mechanism: '该对角化模拟在加任意预言机 A 后依然成立（DTIME^A(f) ⊊ DTIME^A(g)）。BGS 障碍只阻止相对化方法分离 P 与 NP，并不阻断确定性时间层级分离。',
    },
    natural: {
      status: 'na',
      shortNote: '非布尔电路下界',
      mechanism: '对角化构造函数只需在一个精心构造的自指输入上反相，不定义“对几乎所有布尔函数成立且可高效检验”的真值表属性，不落入 RR 框架。',
    },
    algebrization: {
      status: 'na',
      shortNote: '自身代数化，不冲突',
      mechanism: '类似相对化，均匀确定性时间层级分离不存在反对的代数化预言机，因此虽技术上代数化却完全有效。',
    },
    takeaway: '层级定理证明了“纯黑盒对角化”极其适合分离同类资源强弱（如多给 10× 时间），却在非确定性 vs 确定性（P vs NP）的交叉对比上彻底失效。',
  },
  {
    id: 'savitch',
    theorem: 'Savitch 定理 NSPACE(s) ⊆ SPACE(s²)',
    module: 'M0',
    year: '1970',
    kind: '确定性空间模拟（上界）',
    relativization: {
      status: 'na',
      shortNote: '上界模拟，非分离',
      mechanism: '递归中点分治可达性检验属于模拟上界（在标准空间受限预言机模型下可相对化），不涉及用预言机分离难解类。',
    },
    natural: {
      status: 'na',
      shortNote: '非电路下界',
      mechanism: 'Savitch 定理给出的是算法模拟上界，而非证明某个显式布尔函数不在小电路类中。',
    },
    algebrization: {
      status: 'na',
      shortNote: '非分离下界',
      mechanism: 'AW 障碍针对的是分离下界与某些包含猜测（如 NP ⊆ P 等）；Savitch 的递归分治模拟在恰当预言机扩展下不受阻。',
    },
    takeaway: '经典递归分治把“非确定性路径存在性”压缩到平方空间代价，展示了算法模拟证明的威力；但上界技巧通常无法反过来给出电路下界。',
  },
  {
    id: 'razborov-smolensky',
    theorem: 'Razborov-Smolensky：PARITY ∉ AC⁰[3]',
    module: 'M2',
    year: '1987',
    kind: '低次多项式逼近电路下界',
    relativization: {
      status: 'bypassed',
      shortNote: '剖析固定门集内部结构',
      mechanism: '证明直接将每个 AND/OR/MOD₃ 门翻译为有限域 𝔽₃ 上低次多项式并计数可逼近函数空间维数，完全依赖非均匀电路内部门结构而非黑盒图灵机模拟。',
    },
    natural: {
      status: 'blocked',
      shortNote: '典型自然证明（止步 TC⁰）',
      mechanism: 'Razborov-Rudich (1997) 指出该证明正是一个“自然证明”：属性“无法被 𝔽₃ 上低次多项式良好逼近”同时满足 Constructivity（线性代数多项式时间可判）与 Largeness（几乎所有布尔函数都满足）！它能攻破 AC⁰[3] 是因为 AC⁰[3] 内无强 PRF；但该策略被 RR 障碍彻底封锁，无法推广至含 PRF 的 TC⁰ 或 P/poly。',
    },
    algebrization: {
      status: 'na',
      shortNote: '针对非均匀浅电路门',
      mechanism: 'AW (2009) 主要刻画针对均匀复杂性类（P, NP, BQP, PP 等）且在低次扩张预言机 Ã 下不变的算术化证明；RS 是针对特定非均匀门类 AC⁰[3] 的下界。',
    },
    takeaway: 'Module 2 的低次多项式下界极其优美，但 RR (1997) 揭示了一个令人震颤的真相：证明 AC⁰[3] 下界的方法本质上与攻破低深度密码学冲突！',
  },
  {
    id: 'shamir-ip',
    theorem: 'Shamir 定理：IP = PSPACE',
    module: 'M5',
    year: '1990',
    kind: '算术化 + Sum-Check 交互证明',
    relativization: {
      status: 'bypassed',
      shortNote: '经典突破！突破 FS88 预言机',
      mechanism: 'Fortnow-Sipser (1988) 已构造预言机 A 使 coNP^A ⊈ IP^A，证明任何相对化手段都不可能证出 IP = PSPACE。LFKN 与 Shamir 通过“算术化”把布尔公式转化为有限域低次多项式（检查全局代数结构），成功绕开了相对化障碍！',
    },
    natural: {
      status: 'na',
      shortNote: '均匀类刻画，非电路下界',
      mechanism: '该定理证明的是交互证明协议与空间复杂性类的相等关系，并非对真值表执行 Largeness 筛选的非均匀电路下界。',
    },
    algebrization: {
      status: 'blocked',
      shortNote: '被 AW 2009 精确捕获！',
      mechanism: 'Aaronson-Wigderson (2009) 指出 IP = PSPACE 虽绕开相对化，却依然满足“代数化”——即使给证明者与验证者任意预言机 A 的低次多项式扩张 Ã，IP^Ã = PSPACE^Ã 仍成立！而同时存在使 NP^Ã ⊆ P^Ã 的代数化预言机，证明单靠算术化仍无法攻克 P vs NP。',
    },
    takeaway: '算术化是一代神技（也催生了现代 SNARK 与可扩展辩论监督），但 AW 障碍提醒我们：仅把布尔电路升维到有限域多项式还不够突破 P vs NP。',
  },
  {
    id: 'williams-nexp',
    theorem: 'Williams 定理：NEXP ⊈ ACC⁰',
    module: 'M7',
    year: '2011',
    kind: '算法 → 下界（非黑盒电路压缩）',
    relativization: {
      status: 'bypassed',
      shortNote: '非黑盒检查电路编码',
      mechanism: '核心步骤是设计比穷举略快的 ACC⁰ 电路 SAT 算法，再假设 NEXP ⊆ ACC⁰ 结合非确定性时间层级推出矛盾。算法直接拆解电路门结构并做 Beigel-Tarui 压缩，不相对化！',
    },
    natural: {
      status: 'bypassed',
      shortNote: '非 Largeness 特异证人',
      mechanism: '证明反证构造出的难函数来自 NEXP 层级中的极端存在性对象（通过 Easy Witness Lemma 压缩简洁证人电路），绝不满足“对大多数真值表成立”的大规模性（Largeness），因此巧妙绕开了 RR 障碍！',
    },
    algebrization: {
      status: 'bypassed',
      shortNote: '算法+非代数化电路结构',
      mechanism: '反证链条把非相对化的 ACC⁰ 快速 SAT 算法与时间层级非确定性模拟深层耦合，据目前认知不被 AW 代数化预言机模型捕获（不过能否下推至 P ≠ NP 或 NP ⊈ TC⁰ 仍未知）。',
    },
    takeaway: 'Williams 开创的“设计快一点的算法 ⇒ 证明电路下界”范式是少数同时绕开全部三大障碍的现代灯塔，也是 AI 时代元复杂性研究的核心启发。',
  },
  {
    id: 'future-p-np',
    theorem: '未来的 P ≠ NP 证明（终极目标）',
    module: '目标',
    year: '???',
    kind: '待发现的第四代证明原语',
    relativization: {
      status: 'bypassed',
      shortNote: '必须绕开（BGS 1975）',
      mechanism: 'Baker-Gill-Solovay (1975) 构造了预言机 A 使 P^A = NP^A、预言机 B 使 P^B ≠ NP^B。任何把图灵机当黑盒、在加预言机后仍保持不变的证明绝无可能解决 P vs NP。',
    },
    natural: {
      status: 'bypassed',
      shortNote: '必须绕开（或推翻密码学）',
      mechanism: '若 P/poly 中存在强 PRF（我们强烈相信如此，即身处 Minicrypt 或 Cryptomania），Razborov-Rudich (1997) 禁止一切“大规模 + 可构造”的自然证明来分离 NP 与 P/poly。',
    },
    algebrization: {
      status: 'bypassed',
      shortNote: '必须绕开（AW 2009）',
      mechanism: 'Aaronson-Wigderson (2009) 构造了允许访问预言机低次扩张 Ã 的代数化世界，证明即使升级到算术化与 Sum-Check，仍无法独立分离 P 与 NP（亦无法直接分离 NP 与 BQP 等）。',
    },
    takeaway: '三大障碍不是宣判死刑，而是精准的导航仪：任何能成功分离 P 与 NP 的未来证明，必须同时是非黑盒（绕开 BGS）、非大规模/非可构造（绕开 RR）且超越单纯多项式扩张（绕开 AW）的新大陆！',
  },
  {
    id: 'algebraic-tensor-2026',
    theorem: '代数张量几何（VP ≠ VNP, 2026.11 🟣）',
    module: 'M4',
    year: '2026.11',
    kind: '张量几何 / 平坦-收缩不变量（Lean 4 审校中）',
    relativization: {
      status: 'na',
      shortNote: '不适用（代数模型）',
      mechanism: 'BGS (1975) 相对化障碍针对把布尔图灵机当黑盒并附加预言机的分离证明；而 Valiant 层级（VP vs VNP）刻画特定域上算术电路/多项式的代数计算复杂度，不处于同一布尔预言机框架。',
    },
    natural: {
      status: 'bypassed',
      shortNote: '绕过（缺乏低次强 PRF 自锁）',
      mechanism: '布尔电路中强 PRF 会触发 Razborov-Rudich 自锁；算术电路则缺乏同等低次强 PRF 自锁机制。2026.11 路线借助欧氏张量几何与平坦-收缩不变量构造显式代数障碍，而非对一般布尔真值表做大规模可构造检验（注：预印本细节仍在 Lean 4 人工审校中 🟣）。',
    },
    algebrization: {
      status: 'na',
      shortNote: '不适用（纯代数分离）',
      mechanism: 'Aaronson-Wigderson (2009) 的低次扩张预言机 Ã 刻画均匀布尔复杂性类（P, NP, BQP, PP 等），不能直接套用到非均匀纯代数类 VP 与 VNP 的多项式电路分离上。',
    },
    takeaway: '为何代数世界能先破壁，却不能自动推出布尔 P ≠ NP？算术电路严格局限于域上的加法与乘法，禁止位运算、分支查表与布尔压缩；即便全特征域 VP ≠ VNP（🟣 审校中）最终确认，布尔电路仍可能绕开多项式次数与张量秩下界，因此 P ≠ NP 依旧严格开放（🟡）！',
  },
  {
    id: 'williams-eth-2026',
    theorem: '时空与细粒度算法突破（Williams √(t log t) 🟢 / ETH 证伪 🔵）',
    module: 'M0/M3',
    year: '2025–26',
    kind: '催化树求值时空分离 & 2^{o(n)} 上界算法',
    relativization: {
      status: 'bypassed',
      shortNote: '绕过/非相对化',
      mechanism: 'Williams (STOC 2025 / JACM 2026, 🟢) 拆解多带时间块依赖图并结合 Cook–Mertz (2024) 催化树求值，将 DTIME(t) 压入 DSPACE(√(t log t))，属于典型打开计算内部结构的非相对化证明；而 ETH/SETH 证伪（2026.10–11, 🔵）是构造性的 2^{o(n)} #3-SAT 算法上界（稀疏化 + 张量收缩 / Mazor–Pass TR26-347 GIR），根本不受下界障碍拦截！',
    },
    natural: {
      status: 'bypassed',
      shortNote: '绕过/不适用',
      mechanism: 'Williams 时空模拟通过显式确定性转换实现，完全不使用真值表的 Largeness/Constructivity 筛选；ETH 证伪、3SUM (O(n^{1.9992})) 与 APSP (O(n^{2.9995})) 则均为算法上界构造，不触碰 RR 自然证明障碍。',
    },
    algebrization: {
      status: 'bypassed',
      shortNote: '绕过/不适用',
      mechanism: '多带计算块模拟与催化空间重用不被 AW (2009) 低次多项式扩张预言机模型捕获；另一方面，细粒度算法上界本身只需给出正确且更快的算法，无需克服任何下界分离障碍。',
    },
    takeaway: '两条突破凸显 2026.12 标尺的清晰分层：Williams √(t log t) 已获顶会/期刊评议确认（🟢）；ETH/SETH 证伪则有多方独立与初等证明（🔵，但常数属银河系量级 n > 10¹⁰⁸）。绕开障碍最干脆的方式之一，就是直接造出更快的上界算法！',
  },
];

const BARRIER_META: Record<
  BarrierStatus,
  { label: string; glyph: string; fg: string; bg: string; border: string }
> = {
  blocked: {
    label: '受阻',
    glyph: '✕',
    fg: 'var(--accent-plum)',
    bg: 'var(--accent-plum-soft)',
    border: 'color-mix(in srgb, var(--accent-plum) 35%, transparent)',
  },
  bypassed: {
    label: '绕过',
    glyph: '✓',
    fg: 'var(--accent-teal)',
    bg: 'var(--accent-teal-soft)',
    border: 'color-mix(in srgb, var(--accent-teal) 35%, transparent)',
  },
  na: {
    label: '不适用',
    glyph: '—',
    fg: 'var(--accent-slate)',
    bg: 'var(--accent-slate-soft)',
    border: 'color-mix(in srgb, var(--accent-slate) 28%, transparent)',
  },
};

const BarriersMatrixViz: React.FC<{ caption?: string }> = ({ caption }) => {
  const [selectedId, setSelectedId] = useState<string>('williams-nexp');
  const [filter, setFilter] = useState<'all' | 'blocked' | 'all-bypassed'>('all');

  const visibleRows = useMemo(() => {
    if (filter === 'blocked') {
      return BARRIER_ROWS.filter(
        (r) =>
          r.relativization.status === 'blocked' ||
          r.natural.status === 'blocked' ||
          r.algebrization.status === 'blocked',
      );
    }
    if (filter === 'all-bypassed') {
      return BARRIER_ROWS.filter(
        (r) =>
          r.relativization.status === 'bypassed' &&
          r.natural.status === 'bypassed' &&
          r.algebrization.status === 'bypassed',
      );
    }
    return BARRIER_ROWS;
  }, [filter]);

  const activeRow =
    BARRIER_ROWS.find((r) => r.id === selectedId) ?? visibleRows[0] ?? BARRIER_ROWS[0];

  return (
    <VizCard
      eyebrow="Module 7 · 证明障碍诊断"
      title="三大证明障碍诊断矩阵：Relativization / Natural Proofs / Algebrization"
      description="对比 8 个里程碑定理、2026 新突破与终极目标面对 BGS (1975)、RR (1997) 与 AW (2009) 三堵高墙的诊断结果。点击任意行展开详细的绕过或受阻数学机制。"
      footer={
        caption ||
        '试试看：点击新增的第 7 行（VP ≠ VNP, 2026.11 🟣）与第 8 行（Williams √(t log t) 🟢 / ETH 证伪 🔵），理解“代数破壁 ≠ 布尔破壁”以及“上界算法不受下界障碍拦截”。'
      }
    >
      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <VizButton active={filter === 'all'} onClick={() => setFilter('all')}>
            全部 8 项
          </VizButton>
          <VizButton active={filter === 'blocked'} onClick={() => setFilter('blocked')}>
            至少受阻一项
          </VizButton>
          <VizButton active={filter === 'all-bypassed'} onClick={() => setFilter('all-bypassed')}>
            三障全绕过范本
          </VizButton>
        </div>
        <div className="flex items-center gap-2.5 text-[0.73rem]">
          {(['bypassed', 'blocked', 'na'] as const).map((st) => (
            <span key={st} className="inline-flex items-center gap-1 font-medium" style={{ color: BARRIER_META[st].fg }}>
              <span>{BARRIER_META[st].glyph}</span>
              <span>{BARRIER_META[st].label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Responsive matrix table */}
      <div
        className="rounded-xl border overflow-x-auto mb-4"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <table className="w-full border-collapse min-w-[620px] text-[0.81rem]">
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--bg-muted)',
                color: 'var(--text-secondary)',
                borderBottom: '1px solid var(--border-hairline)',
              }}
            >
              <th className="text-left px-3.5 py-2.5 font-semibold w-[32%]">定理 / 方法（模块）</th>
              <th className="text-center px-2.5 py-2.5 font-semibold w-[22.6%]">
                相对化（BGS 1975）
                <div className="text-[0.68rem] font-normal" style={{ color: 'var(--text-tertiary)' }}>
                  会被黑盒预言机挡住？
                </div>
              </th>
              <th className="text-center px-2.5 py-2.5 font-semibold w-[22.6%]">
                自然证明（RR 1997）
                <div className="text-[0.68rem] font-normal" style={{ color: 'var(--text-tertiary)' }}>
                  会与强 PRF 冲突？
                </div>
              </th>
              <th className="text-center px-2.5 py-2.5 font-semibold w-[22.6%]">
                代数化（AW 2009）
                <div className="text-[0.68rem] font-normal" style={{ color: 'var(--text-tertiary)' }}>
                  会被低次扩张预言机挡住？
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const isSel = row.id === activeRow.id;
              return (
                <tr
                  key={row.id}
                  onClick={() => setSelectedId(row.id)}
                  className="cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSel ? 'var(--accent-indigo-soft)' : 'var(--bg-surface)',
                    borderBottom: '1px solid var(--border-hairline)',
                  }}
                >
                  <td className="px-3.5 py-3 align-middle">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span
                        className="font-mono-code text-[0.68rem] font-bold px-1.5 py-0.25 rounded"
                        style={{
                          backgroundColor: isSel ? 'var(--accent-indigo)' : 'var(--bg-muted)',
                          color: isSel ? 'var(--bg-surface)' : 'var(--text-secondary)',
                        }}
                      >
                        {row.module}
                      </span>
                      <span className="font-mono-code text-[0.69rem]" style={{ color: 'var(--text-tertiary)' }}>
                        {row.year}
                      </span>
                    </div>
                    <div className="font-semibold leading-snug" style={{ color: 'var(--text-ink)' }}>
                      {row.theorem}
                    </div>
                    <div className="text-[0.71rem]" style={{ color: 'var(--text-tertiary)' }}>
                      {row.kind}
                    </div>
                  </td>

                  {(['relativization', 'natural', 'algebrization'] as const).map((colKey) => {
                    const cell = row[colKey];
                    const meta = BARRIER_META[cell.status];
                    return (
                      <td key={colKey} className="px-2.5 py-3 text-center align-middle">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.73rem] font-semibold border"
                          style={{
                            backgroundColor: meta.bg,
                            color: meta.fg,
                            borderColor: meta.border,
                          }}
                        >
                          <span>{meta.glyph}</span>
                          <span>{meta.label}</span>
                        </span>
                        <div className="text-[0.69rem] mt-1 leading-tight" style={{ color: 'var(--text-tertiary)' }}>
                          {cell.shortNote}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Expanded mechanism analysis panel */}
      <div
        className="rounded-xl border p-4 flex flex-col gap-3"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-muted) 45%, var(--bg-surface))',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="font-mono-code text-[0.72rem] font-bold px-2 py-0.5 rounded"
              style={{ backgroundColor: 'var(--accent-indigo)', color: 'var(--bg-surface)' }}
            >
              {activeRow.module} · {activeRow.year}
            </span>
            <h5 className="font-editorial text-[1rem] font-bold m-0" style={{ color: 'var(--text-ink)' }}>
              {activeRow.theorem}
            </h5>
          </div>
          <span className="text-[0.74rem]" style={{ color: 'var(--text-secondary)' }}>
            {activeRow.kind}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {[
            { title: '相对化（BGS 1975）', cell: activeRow.relativization },
            { title: '自然证明（RR 1997）', cell: activeRow.natural },
            { title: '代数化（AW 2009）', cell: activeRow.algebrization },
          ].map(({ title, cell }) => {
            const meta = BARRIER_META[cell.status];
            return (
              <div
                key={title}
                className="rounded-xl border p-3 flex flex-col gap-1.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: meta.border,
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[0.76rem] font-bold" style={{ color: 'var(--text-ink)' }}>
                    {title}
                  </span>
                  <span
                    className="text-[0.7rem] font-semibold px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: meta.bg, color: meta.fg }}
                  >
                    {meta.glyph} {meta.label}
                  </span>
                </div>
                <p className="text-[0.77rem] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
                  {cell.mechanism}
                </p>
              </div>
            );
          })}
        </div>

        <div
          className="rounded-lg border px-3 py-2 text-[0.8rem] leading-relaxed"
          style={{
            backgroundColor: 'var(--accent-indigo-soft)',
            borderColor: 'color-mix(in srgb, var(--accent-indigo) 28%, transparent)',
            color: 'var(--text-ink)',
          }}
        >
          <strong style={{ color: 'var(--accent-indigo)' }}>核心洞见：</strong>
          {activeRow.takeaway}
        </div>
      </div>
    </VizCard>
  );
};

export const VISUALIZERS: Record<string, React.FC<{ caption?: string }>> = {
  'kolmogorov-gap': KolmogorovGapViz,
  'barriers-matrix': BarriersMatrixViz,
};
