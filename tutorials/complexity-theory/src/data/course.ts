import type { GuideMeta, ModuleMeta } from '../types';

export type EpistemicStatus = 'classic' | 'multi-independent' | 'lean-auditing' | 'open';

export interface Breakthrough2026 {
  id: string;
  topic: string;
  before2025: string;
  status2026: string;
  mechanism: string;
  tier: EpistemicStatus;
  moduleId: string;
}

export const EPISTEMIC_TIERS: Record<
  EpistemicStatus,
  { badge: string; label: string; tone: 'teal' | 'indigo' | 'plum' | 'amber' }
> = {
  classic: { badge: '🟢', label: '经典定论 / 顶会评议确认', tone: 'teal' },
  'multi-independent': { badge: '🔵', label: '2026 多方独立 / 人类初等证明', tone: 'indigo' },
  'lean-auditing': { badge: '🟣', label: '2026 Lean 形式化 · 人工评审中', tone: 'plum' },
  open: { badge: '🟡', label: '截至 2026.12 依然严格开放', tone: 'amber' },
};

export const BREAKTHROUGHS_2026: Breakthrough2026[] = [
  {
    id: 'williams-sqrt-space',
    topic: '时间 vs 空间模拟',
    before2025: '停滞 50 年于 HPV (1975) O(t / log t)',
    status2026: 'Williams (STOC 2025 / JACM 2026)：DTIME(t) ⊆ DSPACE(√(t log t))；首次多项式时空分离',
    mechanism: '基于 Cook–Mertz (STOC 2024) Tree Evaluation 催化空间归约',
    tier: 'classic',
    moduleId: 'm00',
  },
  {
    id: 'eth-seth-refuted',
    topic: 'ETH 与 SETH 猜想',
    before2025: '细粒度与参数复杂性核心承重墙',
    status2026: '被证伪！OpenAI & Anthropic (2026.10, Lean 4) + Mazor–Pass (ECCC TR26-347, 2026.11) 给出 2^{o(n)} #3-SAT 算法；SETH 同步倒塌',
    mechanism: '稀疏化 + 张量收缩/低次多项式替换 & 地理信息检索 (GIR)（银河系常数，n > 10¹⁰⁸）',
    tier: 'multi-independent',
    moduleId: 'm03',
  },
  {
    id: '3sum-apsp-refuted',
    topic: '3SUM 与 APSP 假设',
    before2025: '细粒度复杂性三大锚点之二',
    status2026: '被证伪！Alman & Vassilevska Williams + Claude (arXiv:2610.06783)：3SUM O(n^{1.9992})，APSP O(n^{2.9995})',
    mechanism: '改造 Schönhage 10-乘法恒等式的稀疏指定位置薄矩阵乘积（已获 Lovett/Karingula 简化）',
    tier: 'multi-independent',
    moduleId: 'm03',
  },
  {
    id: 'ov-last-fortress',
    topic: 'OV 假设与 Attention 下界',
    before2025: '常由 SETH 推出作为条件基石',
    status2026: '依然开放，成为细粒度孤悬的最后堡垒！¬SETH 推不出 ¬OV；Alman–Song Attention 亚二次下界现以 OV 为条件',
    mechanism: '尚无真亚二次 OV 算法，但已失去 SETH 保护伞并承受强烈研究压力',
    tier: 'open',
    moduleId: 'm03',
  },
  {
    id: 'vp-vnp-omega',
    topic: 'Valiant 猜想 VP ≠ VNP 与 ω = 9/4',
    before2025: '47 年未决代数 P vs NP；ω ∈ [2, 2.371…]',
    status2026: 'Anthropic Claude & OpenAI (2026.11, Lean 4) 独立发布全特征域 VP ≠ VNP 证明；OpenAI 张量几何宣称 ω = 9/4 与 Valiant 层级分离',
    mechanism: '欧氏张量几何、平坦-收缩分治与多线性度追踪（与同站 Course 01 深度呼应）',
    tier: 'lean-auditing',
    moduleId: 'm04',
  },
  {
    id: 'ugc-2026',
    topic: '唯一博弈猜想 (UGC)',
    before2025: '统治不可近似性 24 年的未解支柱',
    status2026: 'OpenAI (2026.10, Lean 4) 发布 UGC 证明及 Max-Cut 等直接 NP-硬度；Moshkovitz (ECCC TR26-353) 发布结构拆解',
    mechanism: 'Outer PCP–Inner Code：特征 2 大域广义 Hadamard 码舍入 + 唯一噪声测试',
    tier: 'lean-auditing',
    moduleId: 'm05',
  },
  {
    id: 'l-rl-bpl',
    topic: '对数空间去随机化 L = RL = BPL',
    before2025: '停在 Saks–Zhou O(log^{3/2} n) 与 Hoza 进展',
    status2026: 'OpenAI (2026.09/10, 108 页 + Lean) 宣称精确对数空间去随机化 L = RL = BPL',
    mechanism: '空间受限伪随机与确定性模拟（内存记账细节仍在高强度独立审校）',
    tier: 'lean-auditing',
    moduleId: 'm04',
  },
  {
    id: 'galactic-lattices',
    topic: '结构化格量子算法 & 量子 Pessiland',
    before2025: '普遍称格密码无已知量子超多项式加速',
    status2026: 'Anthropic Claude (2026.11, 283 页 + Lean 4) 给出有界秩模/理想格准多项式量子算法；Chen et al. (2026.08) 构造 Quantum Pessiland',
    mechanism: '对偶整格离散高斯量子采样（CIRG 与热力学界证实需 > 2^{10400} 秩，不威胁现实 ML-KEM/ML-DSA，不针对一般 LWE）',
    tier: 'lean-auditing',
    moduleId: 'm08',
  },
  {
    id: 'boolean-fortresses',
    topic: '布尔核心堡垒：P vs NP / TC⁰ vs NC¹',
    before2025: '严格开放',
    status2026: '截至 2026 年底依然完全开放（含 NP vs coNP、P vs BPP、ACC⁰ vs TC⁰、NL vs L、MCSP、经典 Pessiland、BQP vs NP）',
    mechanism: '仍被相对化、自然证明、代数化三大障碍严密锁死',
    tier: 'open',
    moduleId: 'm07',
  },
];

export const MODULES: ModuleMeta[] = [
  {
    id: 'm00',
    code: 'M0',
    shortTitle: '计算地基与时空革命',
    title: 'Module 0：证明起手式、计算地基与时空革命',
    subtitle: '极简图灵机、对角化三部曲、Savitch、Cook–Mertz 与 Williams 平方根空间模拟',
    phase: '地基与验证',
    proofPrimitive: '对角化与催化时空重用（Diagonalization & Catalytic Space）',
    aiFocus: ['Test-Time Compute 原型', 'Williams √(t log t) 时空分离', '激活重算类比'],
    vizIds: ['diagonalization-matrix', 'hierarchy-growth'],
    dependsOn: [],
    dagPos: { x: 460, y: 52 },
  },
  {
    id: 'm01',
    code: 'M1',
    shortTitle: 'P、NP、TFNP 与 Lean 验证不对称',
    title: 'Module 1：P、NP、TFNP 与验证-生成不对称',
    subtitle: '电路版 Cook–Levin、TFNP/CLS 梯度下降、SAT 相变与 Lean 4 作为 P 时间终极验证器',
    phase: '地基与验证',
    proofPrimitive: '归约与小组件构造（Reductions & Gadgets）',
    aiFocus: ['RLVR 与 Lean 4 验证器', '非凸优化 CLS 边界', '银河系算法 vs 实用 SAT'],
    vizIds: ['circuit-cook-levin', 'random-sat-phase', 'cls-landscape'],
    dependsOn: ['m00'],
    dagPos: { x: 240, y: 150 },
  },
  {
    id: 'm02',
    code: 'M2',
    shortTitle: '布尔电路与 Transformer/CoT',
    title: 'Module 2：布尔电路复杂性与并行深度',
    subtitle: 'AC⁰/TC⁰/NC¹、Razborov–Smolensky 下界、Transformer/SSM 天花板、CoT 与布尔/代数分岔',
    phase: '架构与瓶颈',
    proofPrimitive: '计数与低次多项式逼近（Polynomial Method）',
    aiFocus: ['Transformer TC⁰ 极限', 'SSM 状态幻觉', 'CoT 深度-时间权衡', '布尔 vs 代数分岔'],
    vizIds: ['circuit-hierarchy-explorer', 'cot-depth-time', 'poly-approx-parity'],
    dependsOn: ['m00', 'm01'],
    dagPos: { x: 680, y: 150 },
  },
  {
    id: 'm03',
    code: 'M3',
    shortTitle: '细粒度大地震与无条件通信墙',
    title: 'Module 3：细粒度坍塌、OV 孤堡与无条件通信复杂性',
    subtitle: '2026 ETH/SETH/3SUM/APSP 证伪全景、OV 下的 Attention 相变、通信秩与 KV-Cache 绝对墙',
    phase: '架构与瓶颈',
    proofPrimitive: '细粒度多米诺诊断与信息切面瓶颈（Fooling Set & Rank）',
    aiFocus: ['ETH/3SUM/APSP 证伪', 'OV 孤堡与 Attention 相变', 'KV-Cache 无条件显存墙'],
    vizIds: ['fine-grained-domino', 'attention-threshold', 'communication-matrix', 'pointer-chasing'],
    dependsOn: ['m01', 'm02'],
    dagPos: { x: 680, y: 266 },
  },
  {
    id: 'm04',
    code: 'M4',
    shortTitle: '随机化、去随机化与代数分岔',
    title: 'Module 4：随机化、空间去随机化与代数复杂性分岔',
    subtitle: 'BPP、Schwartz–Zippel、L=RL=BPL 前沿、#P 积和式与 2026 VP ≠ VNP / ω = 9/4',
    phase: '随机与监督',
    proofPrimitive: '概率法与代数几何不变量（Probabilistic & Algebraic）',
    aiFocus: ['配分函数 #P 墙', 'L = RL = BPL 前沿', 'VP ≠ VNP 与 ω = 9/4'],
    vizIds: ['schwartz-zippel-grid', 'bpp-amplification', 'permanent-vs-det'],
    dependsOn: ['m01', 'm02'],
    dagPos: { x: 240, y: 266 },
  },
  {
    id: 'm05',
    code: 'M5',
    shortTitle: '交互证明、PCP、UGC 与监督',
    title: 'Module 5：交互证明、PCP、UGC 与可扩展监督',
    subtitle: 'Sum-Check、IP = PSPACE、PCP、2026 唯一博弈猜想突破、Debate/PVG 与 Lean 校验闭环',
    phase: '随机与监督',
    proofPrimitive: '算术化与博弈健全性（Arithmetization & Soundness）',
    aiFocus: ['UGC 2026 突破', 'Doubly-Efficient Debate', 'PVG 与 Lean 验证闭环'],
    vizIds: ['sum-check-protocol', 'debate-game-tree'],
    dependsOn: ['m01', 'm04'],
    dagPos: { x: 240, y: 382 },
  },
  {
    id: 'm06',
    code: 'M6',
    shortTitle: '平均情况、密码学与统计-计算鸿沟',
    title: 'Module 6：平均情况、密码学与统计-计算鸿沟',
    subtitle: 'Impagliazzo 与量子 Pessiland、LWE 边界、SQ 奇偶下界、不可检测后门与隐形水印',
    phase: '平均与边界',
    proofPrimitive: '混合论证与统计不可区分性（Hybrid & SQ）',
    aiFocus: ['量子 Pessiland', 'SQ 覆盖 SGD', '结构化格边界', '后门与无损水印'],
    vizIds: ['impagliazzo-worlds', 'stat-comp-gap', 'prf-watermark'],
    dependsOn: ['m02', 'm04'],
    dagPos: { x: 680, y: 382 },
  },
  {
    id: 'm07',
    code: 'M7',
    shortTitle: '元复杂性、三大障碍与 AI 证明范式',
    title: 'Module 7：元复杂性、三大障碍与 AI 形式化证明边界',
    subtitle: 'Kᵗ 与 Liu–Pass、为何布尔 P ≠ NP 仍被锁死而代数先破壁、Lean 语义对齐隐患',
    phase: '平均与边界',
    proofPrimitive: '压缩归约与障碍诊断（Meta-Complexity & Barriers）',
    aiFocus: ['OWF ⇔ Avg-Case Kᵗ', '布尔障碍 vs 代数破壁', 'Lean 语义对齐审计'],
    vizIds: ['kolmogorov-gap', 'barriers-matrix'],
    dependsOn: ['m04', 'm05', 'm06'],
    dagPos: { x: 460, y: 492 },
  },
  {
    id: 'm08',
    code: 'M8',
    shortTitle: '量子格边界、博弈与 2026 终极地图',
    title: 'Module 8：前沿收束 —— 量子格边界、多智能体与 2026 终极地图',
    subtitle: 'BQP/Grover/BBBV、结构化格银河系量子算法与热力学极限、多 Agent 博弈及四大 Capstone',
    phase: '平均与边界',
    proofPrimitive: '综合迁移与前沿审计（Synthesis & Audit）',
    aiFocus: ['结构化格银河系量子算法', '2026.12 真正开放问题', '2026 简化证明复现'],
    vizIds: ['bqp-grover', 'capstone-planner'],
    dependsOn: ['m03', 'm05', 'm07'],
    dagPos: { x: 460, y: 594 },
  },
];

export const GUIDES: GuideMeta[] = [
  {
    id: 'proof-toolkit',
    title: '证明工具箱：7 大证明原语与 AI + Lean 4 审校协议',
    shortTitle: '7 大原语与 Lean 审校',
    subtitle: '形式化证明脚手架、AI 对抗审校模板与 Lean 语义对齐 5 大陷阱清单',
    badge: '工具手册',
  },
  {
    id: 'complexity-atlas',
    title: '2026 复杂性类全景图谱（含代数族与四级确定性红绿灯）',
    shortTitle: '2026 复杂性类图谱',
    subtitle: '涵盖布尔、空间、搜索、随机、代数（VF/VBP/VP/VNP）与量子的最新包含与开放边界',
    badge: '速查参考',
  },
  {
    id: 'reading-list',
    title: '分级教材与 2020–2026 前沿论文精读指南',
    shortTitle: '书单与 2026 论文',
    subtitle: '经典主干教材、2020–2024 AI 理论基石与 2025–2026 大地震核心论文与 ECCC 导读',
    badge: '文献导读',
  },
];

export const PARADIGM_SHIFTS = [
  {
    axis: 'AI × 理论双向革命',
    classic: '仅用经典图灵机研究串行程序，或仅单向分析神经网络架构',
    aiEra: '双向互动：既用电路/通信/SQ 刻画 AI 极限，也迎来 AI + Lean 4 主动攻克 ETH、3SUM/APSP、VP ≠ VNP、UGC 等数十年悬案',
    strategy: '以「生成-验证不对称」贯通双向：Lean 4 作为 P 时间终极验证器 + 四级确定性标尺（🟢/🔵/🟣/🟡）',
  },
  {
    axis: '时空模拟与架构模型',
    classic: '停在 1965 时间层级、1970 Savitch 与 1975 O(t/log t)；电路仅作选修',
    aiEra: 'Williams (STOC 2025) 证明 DTIME(t) ⊆ DSPACE(√(t log t))；Transformer/SSM 是 TC⁰ 并行电路，CoT 用步数换深度',
    strategy: 'M0 贯通 60 年时空主线（Savitch → Cook–Mertz → Williams）；M2 前置布尔电路与 CoT 跃迁',
  },
  {
    axis: '细粒度假设 vs 无条件墙',
    classic: '将 ETH、SETH、3SUM、APSP 视作不可动摇的多项式下界基石',
    aiEra: '2026.10 细粒度地震：ETH/SETH 与 3SUM/APSP 相继被证伪，仅剩 OV 孤悬；通信复杂性下界则无条件稳固',
    strategy: 'M3 剖析细粒度坍塌与 GIR/薄矩阵乘积思想，将 Attention 下界严格重述于 OV，强化无条件通信墙',
  },
  {
    axis: '布尔 vs 代数大分岔',
    classic: 'P vs NP 孤军奋战，算术电路 VP/VNP 与矩阵乘法 ω 边缘化',
    aiEra: '2026.11 代数世界借助张量几何率先冲击 VP ≠ VNP 与 ω = 9/4，而布尔 P ≠ NP 仍被三大障碍严密封锁',
    strategy: 'M4 建立代数复杂性坐标并与同站 Course 01 联动；M7 深刻对比为何代数先破壁而布尔仍受阻',
  },
  {
    axis: '不可近似、去随机与监督',
    classic: 'PCP/UGC、对数空间去随机化 BPL 均停在长期悬案',
    aiEra: '2026 UGC 与 L = RL = BPL 迎来 Lean 形式化冲击；弱验证者监督强 AI 成为对齐第一性原理',
    strategy: 'M4/M5 贯通 L=BPL 前沿、Sum-Check、IP=PSPACE、PCP/UGC、双高效辩论、PVG 与 Lean 审计',
  },
  {
    axis: '银河系算法 vs 现实安全',
    classic: '常将渐近复杂度突破直接等同于“算法实用化”或“密码崩溃”',
    aiEra: '2026 诸多突破均属银河系算法（ETH 需 n > 10¹⁰⁸、结构化格量子算法需维数 > 2¹⁰⁴⁰⁰，超越热力学极限）',
    strategy: '全书建立“渐近定理 vs 银河系常数 vs 工程安全”标尺，精准区分一般 LWE 与结构化格边界',
  },
];

export const RESTRUCTURING_MATRIX = [
  {
    kind: '删减 / 附录化',
    color: 'slate',
    items: [
      'DFA/NFA 最小化、PDA、CFG/CNF/Pumping Lemma 机械体操',
      '单带模拟多带图灵机的繁琐磁带搬运编码细节',
      '已过时的“将 SETH/3SUM/APSP 视为无争议铁律”的旧叙事',
    ],
  },
  {
    kind: '极简压缩',
    color: 'amber',
    items: [
      '图灵机基础（压缩至 M0 前半章，腾出篇幅讲 Cook–Mertz 与 Williams 平方根空间）',
      'NP-Complete 归约题海（精选 4 个 Gadget 范式 + 电路版 Cook–Levin）',
      '代数张量几何长推导（建立坐标系并交叉链接至同站 Course 01 深潜）',
    ],
  },
  {
    kind: '大幅提拔',
    color: 'indigo',
    items: [
      '无条件通信复杂性（愚弄集、矩阵秩、INDEX/DISJ，在细粒度坍塌后更显珍贵）',
      '布尔电路与并行深度（AC⁰, TC⁰, NC¹, P/poly）与代数复杂性（VF, VBP, VP, VNP）对比',
      '交互证明、PCP、唯一博弈猜想（UGC）与空间去随机化（BPL）',
      '平均情况复杂性、Impagliazzo 五世界与统计-计算鸿沟（SQ 下界）',
    ],
  },
  {
    kind: '2025–2026 重点新增',
    color: 'teal',
    items: [
      'Williams (STOC 2025) DTIME(t) ⊆ DSPACE(√(t log t)) 与多项式级时空分离',
      '2026 细粒度大地震：ETH/SETH 证伪（GIR/张量收缩）、3SUM/APSP 破壁与 OV 孤堡',
      '2026 AI + Lean 4 浪潮：VP ≠ VNP、ω = 9/4、UGC、L = RL = BPL 与语义对齐审计',
      '结构化格银河系准多项式量子算法与热力学边界、Quantum Pessiland 与银河系算法观',
    ],
  },
];

export const MODULE_MAP: Record<string, ModuleMeta> = Object.fromEntries(
  MODULES.map((m) => [m.id, m]),
);

export const GUIDE_MAP: Record<string, GuideMeta> = Object.fromEntries(
  GUIDES.map((g) => [g.id, g]),
);
