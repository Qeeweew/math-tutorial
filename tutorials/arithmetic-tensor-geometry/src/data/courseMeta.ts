import type { ChapterMeta, ContentChapterId, CoursePart } from '../types/course';

export interface PartMeta {
  id: CoursePart;
  order: number;
  label: string;
  shortLabel: string;
  english: string;
  summary: string;
  accent: 'cobalt' | 'emerald' | 'teal' | 'amber';
}

export const PART_META: Record<CoursePart, PartMeta> = {
  'prereq-algebra': {
    id: 'prereq-algebra',
    order: 1,
    label: '第一编 · 代数与几何前置基石',
    shortLabel: '第一编 · 前置基石',
    english: 'Part I · Multilinear Algebra, Asymptotic Spectrum & Metric Geometry',
    summary:
      '从零夯实有限域、向量空间、矩阵秩、SVD 与外代数（第 0 章），继而严密建立张量积、Fekete 次可加极限、Strassen 渐近谱、凸包平均宽度与 CAT(0) 非正曲率几何基础。',
    accent: 'cobalt',
  },
  'core-euclidean': {
    id: 'core-euclidean',
    order: 2,
    label: '第二编 · 欧氏张量几何与复杂度应用',
    shortLabel: '第二编 · 欧氏与复杂度',
    english: 'Part II · Euclidean Tensor Geometry & Complexity Applications',
    summary:
      '完整剖析欧氏空间上的张量谱价格与半周长律（Family 379），并展示其在矩阵乘法指数 9/4、Valiant 层次分离、FFT 与向日葵定理中的应用。',
    accent: 'emerald',
  },
  'core-arithmetic': {
    id: 'core-arithmetic',
    order: 3,
    label: '第三编 · 数论前置、算术张量几何与阿代尔桥',
    shortLabel: '第三编 · 算术与阿代尔桥',
    english: 'Part III · Algebraic Number Theory, Arithmetic Tensor Geometry & Adelic Bridge',
    summary:
      '从赋值论、p 进完备化与数域迹矩阵讲起，推进至双误差模谱定理、域迹转移与阿代尔张量乘积不等式（Adelic Theorem A.1）。',
    accent: 'teal',
  },
  'apps-number-theory': {
    id: 'apps-number-theory',
    order: 4,
    label: '第四编 · 数论三大独立分支应用与证据总览',
    shortLabel: '第四编 · 数论三大分支',
    english: 'Part IV · Three Independent Number-Theoretic Branches & Epistemic Synthesis',
    summary:
      '从 Adelic Theorem A.1 分叉出彼此独立的解析数论（ERH）、丢番图几何（abc / Vojta）与超越数论（Hodge / 单值群 / Schanuel / MZV）三大引擎。',
    accent: 'amber',
  },
};

export const PART_ORDER: CoursePart[] = [
  'prereq-algebra',
  'core-euclidean',
  'core-arithmetic',
  'apps-number-theory',
];

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'ch0',
    number: 0,
    title: '线性代数基石：域、矩阵秩、SVD 与外代数',
    subtitle: '从零梳理有限域、向量空间与商空间、秩-零度定理、相似不变量、内积与奇异值分解，以及外代数反对易子',
    part: 'prereq-algebra',
    partLabel: '第一编 · 代数与几何前置基石',
    kind: 'prerequisite',
    readTimeMinutes: 30,
    prerequisites: ['高中向量与平面解析几何', '基础多项式与方程组'],
    coreQuestion: '抽象线性代数中的域、商空间、矩阵秩、奇异值分解与外代数，如何分别为张量秩、域迹、双误差逼近与非正曲率铺设底层语言？',
    keyTakeaway:
      '有限域提供无零因子代数底座；矩阵秩等价于秩-1外积分解；迹与行列式具相似不变性；SVD与Frobenius范数刻画逼近稳定性；外代数反对易子则是欧氏测地凸性与Vojta秩-1消去的代数引擎。',
    labIds: ['lab-linalg-transform-svd', 'lab-linalg-fields-exterior'],
    exerciseIds: ['ex-0-1', 'ex-0-2', 'ex-0-3', 'ex-0-4', 'ex-0-5'],
  },
  {
    id: 'ch1',
    number: 1,
    title: '多重线性代数与张量空间',
    subtitle: '从向量空间、双线性映射与矩阵秩，到多体张量、Strassen 7 次乘法与扁平化切秩',
    part: 'prereq-algebra',
    partLabel: '第一编 · 代数与几何前置基石',
    kind: 'prerequisite',
    readTimeMinutes: 30,
    prerequisites: ['第 0 章 线性代数基石', '矩阵乘法与矩阵秩'],
    coreQuestion: '为什么二体矩阵秩不足以刻画三体及以上张量？局部线性约化如何在张量间建立代数偏序？',
    keyTakeaway:
      '张量将矩阵推广到多位置多重线性对象；导线张量 E_ab(q) 与对角张量 Δ_S(q) 构成基本度量原型，而扁平化切秩在局部约化下单调。',
    labIds: ['lab-tensor-outer-strassen', 'lab-flattening-rank'],
    exerciseIds: ['ex-1-1', 'ex-1-2', 'ex-1-3', 'ex-1-4'],
  },
  {
    id: 'ch2',
    number: 2,
    title: '极限、次可加性与 Strassen 渐近谱',
    subtitle: 'Fekete 次可加引理、渐近秩、交换半环上的谱点公理与普通和次可加性',
    part: 'prereq-algebra',
    partLabel: '第一编 · 代数与几何前置基石',
    kind: 'prerequisite',
    readTimeMinutes: 35,
    prerequisites: ['高等数学（数列极限、下确界）', '第 1 章'],
    coreQuestion: '为何随机切分的几何平均秩不能构成谱点？真正的 Strassen 谱点如何赋予普通和以强力的上界控制？',
    keyTakeaway:
      'Fekete 引理保证渐近秩与矩阵乘法指数存在；直和可加性是谱点的核心公理，由此自动导出的普通和次可加性是后续电路下界与域迹转移的命脉。',
    labIds: ['lab-fekete-asymptotic', 'lab-spectral-axioms'],
    exerciseIds: ['ex-2-1', 'ex-2-2', 'ex-2-3', 'ex-2-4'],
  },
  {
    id: 'ch3',
    number: 3,
    title: '凸几何、平均宽度与 CAT(0) 度量空间',
    subtitle: '凸包、支撑函数、闵可夫斯基和、Cauchy 平面周长公式与非正曲率比较三角形',
    part: 'prereq-algebra',
    partLabel: '第一编 · 代数与几何前置基石',
    kind: 'prerequisite',
    readTimeMinutes: 35,
    prerequisites: ['多元微积分（极坐标、高斯积分）', '内积空间'],
    coreQuestion: '高斯平均宽度为何在平面上恰好等于凸包半周长？什么是 CAT(0) 非正曲率空间的刚性不等式？',
    keyTakeaway:
      '支撑函数将闵可夫斯基和化为线性加法，高斯平均宽度在二维退化为半周长；CAT(0) 中点平方不等式刻画了测地唯一性与非正曲率刚性。',
    labIds: ['lab-support-cauchy', 'lab-cat0-comparison'],
    exerciseIds: ['ex-3-1', 'ex-3-2', 'ex-3-3', 'ex-3-4'],
  },
  {
    id: 'ch4',
    number: 4,
    title: '欧氏张量几何核心理论',
    subtitle: '线度量、平均宽度 / 半周长律（Theorem 1.1 & 5.3）、自由费米子 CAT(0) 与超立方体排除',
    part: 'core-euclidean',
    partLabel: '第二编 · 欧氏张量几何与复杂度应用',
    kind: 'core-theory',
    readTimeMinutes: 45,
    prerequisites: ['第 1–3 章（张量谱、平均宽度、CAT(0)）'],
    coreQuestion: '任意域上的抽象 Strassen 渐近谱如何“长出”任意维欧氏空间，并严格锁定对角张量的半周长价格律？',
    keyTakeaway:
      '外代数反对易子给出测地凸性，整系数自由费米子强迫 CAT(0) 曲率，Behrend 集与中心对称六边形夹逼出平均宽度律，超立方体排除经端口压缩证明任意维欧氏平坦存在。',
    labIds: ['lab-euclidean-price', 'lab-behrend-zonotope'],
    exerciseIds: ['ex-4-1', 'ex-4-2', 'ex-4-3', 'ex-4-4'],
  },
  {
    id: 'ch5',
    number: 5,
    title: '代数复杂度理论与极值组合应用',
    subtitle: 'Valiant 层次严格分离、非欧三脚架与矩阵乘法指数 ω = 9/4、FFT 与向日葵指数界（Family 379）',
    part: 'core-euclidean',
    partLabel: '第二编 · 欧氏张量几何与复杂度应用',
    kind: 'application',
    readTimeMinutes: 40,
    prerequisites: ['第 4 章（欧氏张量几何与 CAT(0)）'],
    coreQuestion: '欧氏平坦为何只能给出 ω ≥ 2，而转向非欧 CAT(0) 三脚架如何精确导出 ω = 9/4 与矩形乘法公式？',
    keyTakeaway:
      '平均宽度与普通和界严格分离 VF ⊊ VBP ⊊ VP ⊊ VNP，给出 FFT/整数乘法 1/2 对数指数与向日葵指数界；非欧三脚架以 6/(8/3)=9/4 刻画矩阵乘法精确指数。',
    labIds: ['lab-tripod-omega', 'lab-valiant-sunflower'],
    exerciseIds: ['ex-5-1', 'ex-5-2', 'ex-5-3', 'ex-5-4'],
  },
  {
    id: 'ch6',
    number: 6,
    title: '赋值论、p 进数、数域与阿代尔环',
    subtitle: 'Ostrowski 定理、p 进完备化与超度量几何、数域乘法的迹矩阵与标量乘积公式',
    part: 'core-arithmetic',
    partLabel: '第三编 · 数论前置、算术张量几何与阿代尔桥',
    kind: 'prerequisite',
    readTimeMinutes: 40,
    prerequisites: ['高等数学（柯西序列、完备化）', '线性代数（特征多项式、迹与行列式）'],
    coreQuestion: '除绝对值外有理数还有哪些度量？线性代数中的矩阵迹如何化身为代数数论中的域迹与全局乘积公式？',
    keyTakeaway:
      'Ostrowski 定理指出 Q 的全部非平凡赋值仅含无穷处与各素数 p 进赋值；数域上乘法算子的迹就是 Galois 共轭之和，全部赋值构成阿代尔环并满足乘积公式。',
    labIds: ['lab-padic-ostrowski', 'lab-field-trace-matrix'],
    exerciseIds: ['ex-6-1', 'ex-6-2', 'ex-6-3', 'ex-6-4'],
  },
  {
    id: 'ch7',
    number: 7,
    title: '算术张量几何与阿代尔张量比较',
    subtitle: '双误差模预序（Theorem 1.1）、域迹转移（Leopoldt）与阿代尔张量乘积不等式（Adelic Thm A.1）',
    part: 'core-arithmetic',
    partLabel: '第三编 · 数论前置、算术张量几何与阿代尔桥',
    kind: 'core-theory',
    readTimeMinutes: 45,
    prerequisites: ['第 4 章', '第 6 章'],
    coreQuestion: '如何克服阿基米德逼近下的秩塌陷，将标量乘积公式推广为贯通所有无穷与有限赋值的张量乘积不等式？',
    keyTakeaway:
      '双误差模谱定理允许无界 2 进误差与小欧氏误差同时存在；域迹转移立刻导出 Leopoldt 与 Gross–Kuz\'min，而 Adelic Theorem A.1 成为后续三大数论分支的共同枢纽。',
    labIds: ['lab-dual-error-theorem', 'lab-adelic-inequality'],
    exerciseIds: ['ex-7-1', 'ex-7-2', 'ex-7-3', 'ex-7-4'],
  },
  {
    id: 'ch8',
    number: 8,
    title: '解析数论应用：推广黎曼猜想 (ERH)',
    subtitle: '显式公式、Stepanov–Bombieri 张量版、Re s = 1/2 激活阈值、CAT(0) 双页反射与双面垫（Family 384）',
    part: 'apps-number-theory',
    partLabel: '第四编 · 数论三大独立分支应用与证据总览',
    kind: 'application',
    readTimeMinutes: 45,
    prerequisites: ['第 7 章（Adelic Theorem A.1）', '本章内含解析数论前置'],
    coreQuestion: '离临界线零点如何经 Dwork 分裂函数与 Bose 压把每输出超额压成 o(1)，又如何撞上双页反射的无条件线性下界？',
    keyTakeaway:
      '分支 A 独立于 Hodge 滤过与 ABC：激活不等式中的 U/X ~ m²/X 精确锁定 Re s = 1/2 临界线，随机置换触发的 CAT(0) 双页反射与双面垫制造不可调和的超额矛盾。',
    labIds: ['lab-erh-explicit-barrier', 'lab-erh-reflection-pad'],
    exerciseIds: ['ex-8-1', 'ex-8-2', 'ex-8-3'],
  },
  {
    id: 'ch9',
    number: 9,
    title: '丢番图几何应用：abc 与有效 Vojta 猜想',
    subtitle: '素因子探针、双权 Witt 射流、四点梯形解码、单目标模拟素数与秩 1 欧拉向量（Family 383）',
    part: 'apps-number-theory',
    partLabel: '第四编 · 数论三大独立分支应用与证据总览',
    kind: 'application',
    readTimeMinutes: 45,
    prerequisites: ['第 7 章（Adelic Theorem A.1）', '本章内含高度与丢番图前置'],
    coreQuestion: '高根基亏损的三元组如何触发阿代尔逐位选择与四点梯形半周长矛盾，并进一步升级至有效截断 Vojta 与强 Bombieri–Lang？',
    keyTakeaway:
      '分支 B 严格无环且独立于 Hodge：Witt 射流与四点梯形给出非有效 abc 核心，单目标模拟素数、Campana–Păun 叶状代数性与秩 1 欧拉向量将其推向有效 Vojta 与显式 tow_6 界。',
    labIds: ['lab-abc-quality-probes', 'lab-trapezoid-decoding'],
    exerciseIds: ['ex-9-1', 'ex-9-2', 'ex-9-3', 'ex-9-4'],
  },
  {
    id: 'ch10',
    number: 10,
    title: '超越数论与算术几何：周期、单值群与全景总览',
    subtitle: '云度量与 Hodge 网格、Griffiths 横截性零输运、2 进单值群轨道界、Schanuel/MZV 与 Lean 证据总表（Family 382）',
    part: 'apps-number-theory',
    partLabel: '第四编 · 数论三大独立分支应用与证据总览',
    kind: 'application',
    readTimeMinutes: 50,
    prerequisites: ['第 7 章（Adelic Theorem A.1）', '本章内含超越数论与周期前置'],
    coreQuestion: 'Hodge 滤过如何编码进二维张量网格并实现零输运比较？单值群轨道界如何统一攻克 Schanuel、奇 Zeta 值与有效 Zilber–Pink？',
    keyTakeaway:
      '分支 C 以云度量与 Griffiths 横截性建立算术输运定理，将 2 进单值群降为 Q-代数群并证得 trdeg ≥ dim G，串联五大超越数论与非典型交硕果，并完整标定四大结果家族的 Lean 形式化边界。',
    labIds: ['lab-monodromy-periods', 'lab-schanuel-zagier'],
    exerciseIds: ['ex-10-1', 'ex-10-2', 'ex-10-3'],
  },
];

export function getChapterMeta(id: ContentChapterId): ChapterMeta {
  const found = CHAPTERS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Unknown chapter id: ${id}`);
  }
  return found;
}

export const ALL_LAB_IDS: string[] = CHAPTERS.flatMap((c) => c.labIds);
export const ALL_EXERCISE_IDS: string[] = CHAPTERS.flatMap((c) => c.exerciseIds);
