import { InlineMath, BlockMath } from '../components/MathTex';
import {
  ChapterLayout,
  Section,
  PrerequisiteBox,
  TheoremBox,
  GuidedProof,
  Callout,
  ExerciseCard,
  ChapterTakeaway,
} from '../components/PedagogyBlocks';
import type { GuidedProofStep } from '../types/course';
import { FeketeAsymptoticLab, SpectralAxiomsLab } from '../labs/FeketeSpectrumLab';

const FEKETE_PROOF_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：设定下确界 L 与待证双边不等式',
    claim: (
      <>
        设实序列 <InlineMath>{String.raw`(a_n)_{n\ge 1}`}</InlineMath> 满足次可加性{' '}
        <InlineMath>{String.raw`a_{m+n} \le a_m + a_n`}</InlineMath>，记下确界{' '}
        <InlineMath>{String.raw`L := \inf_{n\ge 1} \frac{a_n}{n} \in [-\infty, +\infty)`}</InlineMath>。
      </>
    ),
    formula: String.raw`L \;\le\; \liminf_{n\to\infty}\frac{a_n}{n} \;\le\; \limsup_{n\to\infty}\frac{a_n}{n}.`,
    reason: (
      <>
        因为对一切 <InlineMath>{String.raw`n\ge 1`}</InlineMath> 都有 <InlineMath>{String.raw`L \le a_n/n`}</InlineMath>，左端不等式自动成立。
        要证明极限存在且等于 <InlineMath>{String.raw`L`}</InlineMath>，只需证明对任意固定的正整数锚点{' '}
        <InlineMath>{String.raw`m\ge 1`}</InlineMath>，都有 <InlineMath>{String.raw`\limsup_{n\to\infty} \frac{a_n}{n} \le \frac{a_m}{m}`}</InlineMath>！
      </>
    ),
  },
  {
    label: '步骤 2：固定任意锚点 m ≥ 1，对 n 做带余除法',
    claim: (
      <>
        约定 <InlineMath>{String.raw`a_0 := 0`}</InlineMath>。对任意 <InlineMath>{String.raw`n \ge m`}</InlineMath>，作欧几里得带余除法{' '}
        <InlineMath>{String.raw`n = qm + r`}</InlineMath>，其中商 <InlineMath>{String.raw`q = \lfloor n/m \rfloor \ge 1`}</InlineMath>，余数{' '}
        <InlineMath>{String.raw`0 \le r < m`}</InlineMath>。
      </>
    ),
    formula: String.raw`a_n = a_{qm + r} \;\le\; a_{qm} + a_r \;\le\; q\, a_m + a_r.`,
    reason: (
      <>
        反复使用次可加性 <InlineMath>{String.raw`q`}</InlineMath> 次即得 <InlineMath>{String.raw`a_{qm} \le q a_m`}</InlineMath>；
        当 <InlineMath>{String.raw`r=0`}</InlineMath> 时因约定 <InlineMath>{String.raw`a_0 = 0`}</InlineMath>，不等式{' '}
        <InlineMath>{String.raw`a_n \le q a_m + a_r`}</InlineMath> 对全部 <InlineMath>{String.raw`0 \le r < m`}</InlineMath> 统一成立。
      </>
    ),
  },
  {
    label: '步骤 3：两端除以 n 并用有限余数最大值消去 r 的依赖',
    claim: (
      <>
        记有限常数 <InlineMath>{String.raw`M_m := \max_{0 \le r < m} a_r`}</InlineMath>（与 <InlineMath>{String.raw`n`}</InlineMath> 无关！），
        将上式除以 <InlineMath>{String.raw`n`}</InlineMath>。
      </>
    ),
    formula: String.raw`\frac{a_n}{n} \;\le\; \frac{qm}{n}\cdot \frac{a_m}{m} + \frac{a_r}{n} \;\le\; \frac{qm}{n}\cdot \frac{a_m}{m} + \frac{M_m}{n}.`,
    reason: (
      <>
        注意当 <InlineMath>{String.raw`n \to \infty`}</InlineMath> 时，由于 <InlineMath>{String.raw`0 \le n - qm = r < m`}</InlineMath>，我们有{' '}
        <InlineMath>{String.raw`\frac{qm}{n} = 1 - \frac{r}{n} \to 1`}</InlineMath>，同时{' '}
        <InlineMath>{String.raw`\frac{M_m}{n} \to 0`}</InlineMath>！
      </>
    ),
  },
  {
    label: '步骤 4：对 n → ∞ 取上极限',
    claim: (
      <>
        对上式两端令 <InlineMath>{String.raw`n \to \infty`}</InlineMath> 取上极限，得到关于锚点 <InlineMath>{String.raw`m`}</InlineMath> 的一致上界。
      </>
    ),
    formula: String.raw`\limsup_{n\to\infty}\frac{a_n}{n} \;\le\; \lim_{n\to\infty}\left(\frac{qm}{n}\cdot\frac{a_m}{m} + \frac{M_m}{n}\right) = \frac{a_m}{m}.`,
    reason: (
      <>
        这一步完全不需要 <InlineMath>{String.raw`a_n/n`}</InlineMath> 单调递减——哪怕在单个周期内{' '}
        <InlineMath>{String.raw`a_n/n`}</InlineMath> 短暂反弹，带余除法仍将所有大 <InlineMath>{String.raw`n`}</InlineMath> 压制在{' '}
        <InlineMath>{String.raw`a_m/m + o(1)`}</InlineMath> 以下。
      </>
    ),
  },
  {
    label: '步骤 5：对任意锚点 m 取下确界完成夹逼',
    claim: (
      <>
        因为步骤 4 对<strong>所有</strong> <InlineMath>{String.raw`m \ge 1`}</InlineMath> 都成立，对右端关于{' '}
        <InlineMath>{String.raw`m`}</InlineMath> 取下确界即闭合夹逼链条！
      </>
    ),
    formula: String.raw`L \;\le\; \liminf_{n\to\infty}\frac{a_n}{n} \;\le\; \limsup_{n\to\infty}\frac{a_n}{n} \;\le\; \inf_{m\ge 1}\frac{a_m}{m} = L \quad \Longrightarrow \quad \lim_{n\to\infty}\frac{a_n}{n} = L.`,
    reason: (
      <>
        当 <InlineMath>{String.raw`a_n \ge 0`}</InlineMath>（例如 <InlineMath>{String.raw`a_n = \log_2 \mathrm{R}(T^{\otimes n}) \ge 0`}</InlineMath>）时，
        <InlineMath>{String.raw`L \ge 0`}</InlineMath> 必为有限非负实数！
      </>
    ),
  },
];

const EQ23_PROOF_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：构造子集 S 上的归一化谱点 F_S',
    claim: (
      <>
        设 <InlineMath>{String.raw`H(T) = c \log_2 F(T)`}</InlineMath> 是与位置集 <InlineMath>{String.raw`S`}</InlineMath>（满足{' '}
        <InlineMath>{String.raw`\delta(S) := H(\Delta_S(2)) > 0`}</InlineMath>）兼容的谱价格。令
      </>
    ),
    formula: String.raw`F_S(T) \;:=\; 2^{H(T)/\delta(S)}.`,
    reason: (
      <>
        对仅在子集 <InlineMath>{String.raw`S`}</InlineMath> 上放置的张量（其余位置补 1 维平凡空间），
        <InlineMath>{String.raw`F_S`}</InlineMath> 满足归一化 <InlineMath>{String.raw`F_S(\Delta_S(q)) = q`}</InlineMath>、约化单调、张量积可乘与{' '}
        <InlineMath>{String.raw`S`}</InlineMath> 上直和可加性（后者由对 <InlineMath>{String.raw`(U\oplus V)^{\otimes n}`}</InlineMath> 按二项式块展开再取{' '}
        <InlineMath>{String.raw`1/(\delta(S)n)`}</InlineMath> 次幂极限证得，见论文 §2.2）。
      </>
    ),
  },
  {
    label: '步骤 2：把普通和转化为直和的局部约化',
    claim: (
      <>
        设 <InlineMath>{String.raw`T_1,\dots,T_N`}</InlineMath> 是在 <InlineMath>{String.raw`S`}</InlineMath> 上具有相同输出空间的张量
        （它们的辅助内部位置甚至可以各不相同！）。由第 1 章习题 2，在 <InlineMath>{String.raw`S`}</InlineMath> 的每个位置施加局部求和映射即得：
      </>
    ),
    formula: String.raw`\sum_{i=1}^{N} T_i \;\le\; \bigoplus_{i=1}^{N} T_i \qquad (\text{在位置集 } S \text{ 上}).`,
    reason: (
      <>
        这一步完全允许求和项之间发生任意剧烈的正负抵消——局部线性映射自动完成加法叠加，不需要知道抵消后的精细结构！
      </>
    ),
  },
  {
    label: '步骤 3：联合运用谱点的单调性与直和可加性',
    claim: (
      <>
        将 <InlineMath>{String.raw`F_S`}</InlineMath> 作用在步骤 2 的约化不等式两端：先用约化单调性，再用<strong>直和可加性</strong>。
      </>
    ),
    formula: String.raw`F_S\!\left(\sum_{i=1}^{N} T_i\right) \;\le\; F_S\!\left(\bigoplus_{i=1}^{N} T_i\right) \;=\; \sum_{i=1}^{N} F_S(T_i) \;=\; \sum_{i=1}^{N} 2^{H(T_i)/\delta(S)}.`,
    reason: (
      <>
        注意此处<strong>绝对离不开直和可加性</strong>！若换作仅满足可乘性的切分几何平均 <InlineMath>{String.raw`\Phi`}</InlineMath>，
        直和上界会爆出额外因子，整条链条立刻断裂。
      </>
    ),
  },
  {
    label: '步骤 4：取对数并乘以 δ(S)，导出精确软最大界（Eq. 2.3 第一不等式）',
    claim: (
      <>
        因为 <InlineMath>{String.raw`\delta(S) > 0`}</InlineMath> 且 <InlineMath>{String.raw`\log_2`}</InlineMath> 严格单调递增，两边取{' '}
        <InlineMath>{String.raw`\delta(S)\log_2(\cdot)`}</InlineMath>（约定 <InlineMath>{String.raw`2^{-\infty}=0`}</InlineMath>）：
      </>
    ),
    formula: String.raw`H\!\left(\sum_{i=1}^{N} T_i\right) \;\le\; \delta(S)\log_2\!\left(\sum_{i=1}^{N} 2^{H(T_i)/\delta(S)}\right).`,
    reason: (
      <>
        右端即分析中著名的 log-sum-exp（平滑最大值）函数：它仅在多项接近最大值时才会明显高于{' '}
        <InlineMath>{String.raw`\max_i H(T_i)`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 5：放大每一项至最大项，得到简洁对数惩罚界（Eq. 2.3 第二不等式）',
    claim: (
      <>
        将求和中全部 <InlineMath>{String.raw`N`}</InlineMath> 项都放大为最大项 <InlineMath>{String.raw`2^{\max_j H(T_j)/\delta(S)}`}</InlineMath>：
      </>
    ),
    formula: String.raw`\delta(S)\log_2\!\left(\sum_{i=1}^{N} 2^{H(T_i)/\delta(S)}\right) \;\le\; \delta(S)\log_2\!\left(N \cdot 2^{\max_i H(T_i)/\delta(S)}\right) \;=\; \max_{1\le i\le N} H(T_i) + \delta(S)\log_2 N.`,
    reason: (
      <>
        当我们在张量幂 <InlineMath>{String.raw`T^{\otimes n}`}</InlineMath> 上对多项式项数{' '}
        <InlineMath>{String.raw`N(n) = n^d`}</InlineMath> 求和并除以 <InlineMath>{String.raw`n`}</InlineMath> 时，附加项{' '}
        <InlineMath>{String.raw`\frac{\delta(S)\log_2(n^d)}{n} = \frac{d\,\delta(S)\log_2 n}{n} \to 0`}</InlineMath> 渐近完全消失！
      </>
    ),
  },
];

export default function Chapter2() {
  return (
    <ChapterLayout chapterId="ch2">
      <PrerequisiteBox
        title="大一高等数学与抽象代数前置补给：上下极限、渐近记号、预序与半环"
        defaultOpen={true}
      >
        <p className="mb-3 text-sm leading-relaxed">
          本章把大一微积分里的<strong>序列极限</strong>与最朴素的<strong>代数结构</strong>结合起来，建立全书通用的 Strassen 渐近谱框架。
          在进入 Fekete 引理之前，我们先用具体算例把三组高频前置概念彻底讲透：
        </p>
        <div className="space-y-4 text-sm leading-relaxed">
          {/* 1. inf, sup, liminf, limsup */}
          <div className="rounded-lg border border-amber-200/80 bg-white/90 p-3.5">
            <div className="mb-1.5 font-semibold text-slate-900">
              1. 确界（<InlineMath>{String.raw`\inf, \sup`}</InlineMath>）与上下极限（<InlineMath>{String.raw`\liminf, \limsup`}</InlineMath>）
            </div>
            <p className="mb-2">
              非空下有界实数集 <InlineMath>{String.raw`E\subset\mathbb{R}`}</InlineMath> 的最大下界记为下确界{' '}
              <InlineMath>{String.raw`\inf E`}</InlineMath>，最小上界记为上确界 <InlineMath>{String.raw`\sup E`}</InlineMath>。
              对任意实数列 <InlineMath>{String.raw`(x_n)_{n\ge 1}`}</InlineMath>，考虑从第 <InlineMath>{String.raw`N`}</InlineMath> 项起的「尾部」：
              尾部下确界 <InlineMath>{String.raw`b_N := \inf_{n\ge N} x_n`}</InlineMath> 随 <InlineMath>{String.raw`N`}</InlineMath> 单调不减，
              尾部上确界 <InlineMath>{String.raw`B_N := \sup_{n\ge N} x_n`}</InlineMath> 随 <InlineMath>{String.raw`N`}</InlineMath> 单调不增，
              因此它们的极限在广义实数轴 <InlineMath>{String.raw`[-\infty, +\infty]`}</InlineMath> 中<strong>永远存在</strong>：
            </p>
            <BlockMath>{String.raw`\liminf_{n\to\infty} x_n := \lim_{N\to\infty}\inf_{n\ge N} x_n, \qquad \limsup_{n\to\infty} x_n := \lim_{N\to\infty}\sup_{n\ge N} x_n.`}</BlockMath>
            <p className="mb-1.5">
              <strong>具体算例</strong>：取振荡数列 <InlineMath>{String.raw`x_n = (-1)^n + \frac{1}{n}`}</InlineMath>，前几项为{' '}
              <InlineMath>{String.raw`0,\; \frac{3}{2},\; -\frac{2}{3},\; \frac{5}{4},\; -\frac{4}{5},\; \frac{7}{6},\dots`}</InlineMath>。
              全序列满足 <InlineMath>{String.raw`\inf_{n\ge 1} x_n = -1`}</InlineMath>（永不取到）与{' '}
              <InlineMath>{String.raw`\sup_{n\ge 1} x_n = \frac{3}{2}`}</InlineMath>（在 <InlineMath>{String.raw`n=2`}</InlineMath> 取到）；
              但观察尾部 <InlineMath>{String.raw`n \ge N`}</InlineMath>：偶数项从上方逼近 <InlineMath>{String.raw`1`}</InlineMath>（故{' '}
              <InlineMath>{String.raw`B_N = 1 + \frac{1}{2\lceil N/2\rceil} \downarrow 1`}</InlineMath>），奇数项从上方逼近{' '}
              <InlineMath>{String.raw`-1`}</InlineMath>（故 <InlineMath>{String.raw`b_N = -1`}</InlineMath>）。于是{' '}
              <InlineMath>{String.raw`\liminf x_n = -1 < \limsup x_n = 1`}</InlineMath>（注意 <InlineMath>{String.raw`\limsup`}</InlineMath> 自动忽略开头有限项的峰值 <InlineMath>{String.raw`\frac{3}{2}`}</InlineMath>）。
            </p>
            <p className="text-slate-700">
              <strong>收敛等价判据</strong>：对任意 <InlineMath>{String.raw`n \ge N`}</InlineMath> 恒有{' '}
              <InlineMath>{String.raw`b_N \le x_n \le B_N`}</InlineMath>。由夹逼定理立得：
              <InlineMath>{String.raw`\lim_{n\to\infty} x_n = L`}</InlineMath> 存在当且仅当{' '}
              <InlineMath>{String.raw`\liminf_{n\to\infty} x_n = \limsup_{n\to\infty} x_n = L`}</InlineMath>！
              这正是马上证明 Fekete 引理的「核心夹逼武器」。
            </p>
          </div>

          {/* 2. Asymptotic notation O, o, Omega, Theta and 2^{o(n)} */}
          <div className="rounded-lg border border-amber-200/80 bg-white/90 p-3.5">
            <div className="mb-1.5 font-semibold text-slate-900">
              2. 渐近记号（<InlineMath>{String.raw`O, o, \Omega, \Theta`}</InlineMath>）与全书高频恒等式{' '}
              <InlineMath>{String.raw`n^d = 2^{o(n)}`}</InlineMath>
            </div>
            <p className="mb-2">
              设 <InlineMath>{String.raw`f(n), g(n) > 0`}</InlineMath> 为正数列，当 <InlineMath>{String.raw`n \to \infty`}</InlineMath> 时：
            </p>
            <ul className="mb-2 list-disc space-y-1 pl-5">
              <li>
                <InlineMath>{String.raw`f(n) = O(g(n))`}</InlineMath>：存在常数 <InlineMath>{String.raw`C>0, N_0`}</InlineMath> 使 <InlineMath>{String.raw`n\ge N_0`}</InlineMath> 时{' '}
                <InlineMath>{String.raw`f(n) \le C g(n)`}</InlineMath>（上界同阶，如 <InlineMath>{String.raw`3n^2 + 5n = O(n^2)`}</InlineMath>）；
              </li>
              <li>
                <InlineMath>{String.raw`f(n) = o(g(n))`}</InlineMath>：<InlineMath>{String.raw`\lim_{n\to\infty} \frac{f(n)}{g(n)} = 0`}</InlineMath>（严格低阶，如{' '}
                <InlineMath>{String.raw`\log_2 n = o(n)`}</InlineMath>；特别地，<InlineMath>{String.raw`o(1)`}</InlineMath> 表示趋于 <InlineMath>{String.raw`0`}</InlineMath> 的无穷小）；
              </li>
              <li>
                <InlineMath>{String.raw`f(n) = \Omega(g(n))`}</InlineMath>：存在 <InlineMath>{String.raw`c>0, N_0`}</InlineMath> 使 <InlineMath>{String.raw`n\ge N_0`}</InlineMath> 时{' '}
                <InlineMath>{String.raw`f(n) \ge c g(n)`}</InlineMath>（下界同阶）；
              </li>
              <li>
                <InlineMath>{String.raw`f(n) = \Theta(g(n))`}</InlineMath>：同时满足 <InlineMath>{String.raw`O(g(n))`}</InlineMath> 与 <InlineMath>{String.raw`\Omega(g(n))`}</InlineMath>（精确同阶，如{' '}
                <InlineMath>{String.raw`2n^2 - 7n = \Theta(n^2)`}</InlineMath>）。
              </li>
            </ul>
            <p className="text-slate-700">
              <strong>为什么多项式都是「次指数」<InlineMath>{String.raw`n^d = 2^{o(n)}`}</InlineMath>？</strong>
              对任意固定常数 <InlineMath>{String.raw`d > 0`}</InlineMath>，改写 <InlineMath>{String.raw`n^d = 2^{d\log_2 n}`}</InlineMath>。
              由洛必达法则 <InlineMath>{String.raw`\lim_{n\to\infty}\frac{d\log_2 n}{n} = \lim_{x\to\infty}\frac{d/(x\ln 2)}{1} = 0`}</InlineMath>，
              故 <InlineMath>{String.raw`d\log_2 n = o(n)`}</InlineMath>，即 <InlineMath>{String.raw`n^d = 2^{o(n)}`}</InlineMath>！
              相应地，任何次指数因子开 <InlineMath>{String.raw`n`}</InlineMath> 次方都趋于 1：<InlineMath>{String.raw`(2^{o(n)})^{1/n} = 2^{o(1)} \to 1`}</InlineMath>。
              这就是第 2–10 章中多项式项数在 <InlineMath>{String.raw`n`}</InlineMath> 次张量幂均摊下全部自动消失的微积分根源！
            </p>
          </div>

          {/* 3. Preorder & Commutative Semiring */}
          <div className="rounded-lg border border-amber-200/80 bg-white/90 p-3.5">
            <div className="mb-1.5 font-semibold text-slate-900">
              3. 预序（Preorder）与交换半环（Commutative Semiring）
            </div>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>预序 <InlineMath>{String.raw`(P, \le)`}</InlineMath></strong>：仅要求满足<strong>自反性</strong>（<InlineMath>{String.raw`x\le x`}</InlineMath>）与<strong>传递性</strong>（<InlineMath>{String.raw`x\le y, y\le z \implies x\le z`}</InlineMath>），
                但<strong>不要求反对称性</strong>（<InlineMath>{String.raw`x\le y`}</InlineMath> 且 <InlineMath>{String.raw`y\le x`}</InlineMath> 未必推出 <InlineMath>{String.raw`x = y`}</InlineMath>）。
                <em>大一实例</em>：整数整除关系（<InlineMath>{String.raw`2 \mid -2`}</InlineMath> 且 <InlineMath>{String.raw`-2 \mid 2`}</InlineMath>，但 <InlineMath>{String.raw`2 \ne -2`}</InlineMath>），或矩阵按秩比较{' '}
                <InlineMath>{String.raw`A \preceq B \iff \operatorname{rank}(A) \le \operatorname{rank}(B)`}</InlineMath>（两个不同的秩-2 矩阵互不相等，却互相满足 <InlineMath>{String.raw`\preceq`}</InlineMath>）。
                对张量而言，互差可逆局部基变换的两个张量满足 <InlineMath>{String.raw`X \le Y`}</InlineMath> 且 <InlineMath>{String.raw`Y \le X`}</InlineMath>；把等价类打包后即变为偏序！
              </li>
              <li>
                <strong>交换半环 <InlineMath>{String.raw`(R, +, \cdot, 0, 1)`}</InlineMath></strong>：通俗地说，就是<strong>「没有减法（加法逆元）的交换环」</strong>——满足加法、乘法的交换律、结合律、分配律并带有零元 <InlineMath>{String.raw`0`}</InlineMath> 与单位元 <InlineMath>{String.raw`1`}</InlineMath>。
                <em>最熟悉实例</em>：自然数 <InlineMath>{String.raw`(\mathbb{N}, +, \times, 0, 1)`}</InlineMath> 与非负实数 <InlineMath>{String.raw`(\mathbb{R}_{\ge 0}, +, \times, 0, 1)`}</InlineMath>。
                张量在 <InlineMath>{String.raw`\oplus`}</InlineMath> 下维数只增不减，不存在「负张量」抵消成零，因此张量天然构成一个交换预序半环而非环！
              </li>
            </ul>
          </div>
        </div>
      </PrerequisiteBox>

      {/* ==================== SECTION 2.1 ==================== */}
      <Section
        id="sec-2-1"
        number="2.1"
        title="次可加序列与 Fekete 引理：从大一微积分到渐近秩"
        subtitle="为什么单份矩阵乘法的最优秩极难求解，但大拷贝极限下的均摊指数却必然存在？"
      >
        <p>
          在第 1 章中，我们看到 Strassen 通过 <InlineMath>{String.raw`\mathrm{R}(\langle 2,2,2\rangle) = 7`}</InlineMath> 推导出{' '}
          <InlineMath>{String.raw`\mathrm{R}(\langle 2^n,2^n,2^n\rangle) \le 7^n`}</InlineMath>。
          一般地，对任意 <InlineMath>{String.raw`J`}</InlineMath>-方张量 <InlineMath>{String.raw`T`}</InlineMath>，若{' '}
          <InlineMath>{String.raw`T^{\otimes m}`}</InlineMath> 可分解为 <InlineMath>{String.raw`R_m`}</InlineMath> 个秩-1 项、
          <InlineMath>{String.raw`T^{\otimes n}`}</InlineMath> 可分解为 <InlineMath>{String.raw`R_n`}</InlineMath> 个秩-1 项，
          将两者逐项相乘便立即给出 <InlineMath>{String.raw`T^{\otimes(m+n)}`}</InlineMath> 的一个 <InlineMath>{String.raw`R_m R_n`}</InlineMath> 项分解：
        </p>
        <BlockMath>{String.raw`\mathrm{R}(T^{\otimes(m+n)}) \;\le\; \mathrm{R}(T^{\otimes m})\cdot \mathrm{R}(T^{\otimes n}) \quad \Longrightarrow \quad \log_2 \mathrm{R}(T^{\otimes(m+n)}) \;\le\; \log_2 \mathrm{R}(T^{\otimes m}) + \log_2 \mathrm{R}(T^{\otimes n}).`}</BlockMath>
        <p>
          令 <InlineMath>{String.raw`a_n := \log_2 \mathrm{R}(T^{\otimes n})`}</InlineMath>。它满足不等式{' '}
          <InlineMath>{String.raw`a_{m+n} \le a_m + a_n`}</InlineMath>（<strong>次可加性</strong>）。
          但请注意：把两份打包在一起也许能省钱（例如在 <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 上{' '}
          <InlineMath>{String.raw`4\times 4`}</InlineMath> 矩阵乘法秩只需 47，小于 <InlineMath>{String.raw`7^2 = 49`}</InlineMath>），
          而到奇数份（如 3 份）时因为凑不成整双，平均单份成本反而可能<strong>回弹上升</strong>！
          那么，均摊成本 <InlineMath>{String.raw`a_n/n`}</InlineMath> 究竟会不会收敛到一个确定的极限？1923 年，Fekete 用极简的带余除法给出了完美回答。
        </p>

        <TheoremBox kind="lemma" title="Fekete 次可加引理（1923）" source="M. Fekete, Math. Z. 17 (1923)" badge="classical">
          <p>
            设实数序列 <InlineMath>{String.raw`(a_n)_{n\ge 1}`}</InlineMath> 满足次可加性{' '}
            <InlineMath>{String.raw`a_{m+n} \le a_m + a_n`}</InlineMath>（<InlineMath>{String.raw`\forall m, n \ge 1`}</InlineMath>）。
            则极限 <InlineMath>{String.raw`\lim_{n\to\infty} \frac{a_n}{n}`}</InlineMath> 必然存在（在{' '}
            <InlineMath>{String.raw`[-\infty, +\infty)`}</InlineMath> 中），且恰好等于该比值序列的下确界：
          </p>
          <BlockMath>{String.raw`\lim_{n\to\infty} \frac{a_n}{n} \;=\; \inf_{n \ge 1} \frac{a_n}{n}.`}</BlockMath>
        </TheoremBox>

        <GuidedProof
          title="交互逐步证明：Fekete 次可加引理"
          subtitle="仅用大一微积分的上下极限与小学的带余除法，5 步严谨证明非单调比值序列的收敛性"
          steps={FEKETE_PROOF_STEPS}
        />

        <TheoremBox kind="corollary" title="渐近秩 R(T) 与矩阵乘法指数 ω 的良定义性" badge="classical">
          <p>
            对任意非零 <InlineMath>{String.raw`J`}</InlineMath>-方张量 <InlineMath>{String.raw`T`}</InlineMath>，取{' '}
            <InlineMath>{String.raw`a_n = \log_2 \mathrm{R}(T^{\otimes n}) \ge 0`}</InlineMath>，由 Fekete 引理可知<strong>渐近秩（asymptotic rank）</strong>
          </p>
          <BlockMath>{String.raw`\underline{\mathrm{R}}(T) \;:=\; \lim_{n\to\infty} \mathrm{R}(T^{\otimes n})^{1/n} \;=\; \inf_{n\ge 1} \mathrm{R}(T^{\otimes n})^{1/n} \;\ge\; 1`}</BlockMath>
          <p>
            严格存在。特别地，当 <InlineMath>{String.raw`T = \langle 2,2,2\rangle`}</InlineMath> 时，其对数即为域{' '}
            <InlineMath>{String.raw`k`}</InlineMath> 上的<strong>矩阵乘法指数</strong>：
          </p>
          <BlockMath>{String.raw`\omega \;=\; \log_2 \underline{\mathrm{R}}(\langle 2,2,2\rangle) \;=\; \inf_{n\ge 1} \frac{\log_2 \mathrm{R}(\langle 2^n, 2^n, 2^n\rangle)}{n}.`}</BlockMath>
          <p>
            由第 1 章的扁平化下界与 Strassen 上界，立得经典区间{' '}
            <InlineMath>{String.raw`2 \le \omega \le \log_2 7 \approx 2.8074`}</InlineMath>。
          </p>
        </TheoremBox>

        <FeketeAsymptoticLab />
      </Section>

      {/* ==================== SECTION 2.2 ==================== */}
      <Section
        id="sec-2-2"
        number="2.2"
        title="交换预序半环 (S_J, ⊕, ⊗, ≤) 与 Strassen 谱点公理"
        subtitle="把「张量之间的渐近变换」抽象为一个优雅的代数对象"
      >
        <p>
          现在回头审视第 1 章定义的三个运算：局部线性约化 <InlineMath>{String.raw`\le`}</InlineMath>、直和 <InlineMath>{String.raw`\oplus`}</InlineMath>、
          张量积 <InlineMath>{String.raw`\otimes`}</InlineMath>。若两个 <InlineMath>{String.raw`J`}</InlineMath>-方张量互相可以约化（即{' '}
          <InlineMath>{String.raw`X \le Y`}</InlineMath> 且 <InlineMath>{String.raw`Y \le X`}</InlineMath>），记作 <InlineMath>{String.raw`X \sim Y`}</InlineMath>。
          把等价类构成的集合记作 <InlineMath>{String.raw`S_J`}</InlineMath>，则 <InlineMath>{String.raw`(S_J, \oplus, \otimes, \le)`}</InlineMath> 构成一个<strong>交换预序半环（commutative preordered semiring）</strong>：
        </p>
        <ul className="my-2 list-disc space-y-1 pl-6 text-sm leading-relaxed">
          <li>加法（<InlineMath>{String.raw`\oplus`}</InlineMath>）与乘法（<InlineMath>{String.raw`\otimes`}</InlineMath>）均满足交换律、结合律以及分配律 <InlineMath>{String.raw`X\otimes(Y\oplus Z) \sim (X\otimes Y)\oplus(X\otimes Z)`}</InlineMath>；</li>
          <li>零元 <InlineMath>{String.raw`0`}</InlineMath> 为零张量，单位元 <InlineMath>{String.raw`1 = \Delta_J(1)`}</InlineMath> 为纯标量 1；自然数 <InlineMath>{String.raw`r`}</InlineMath> 对应对角张量 <InlineMath>{String.raw`\Delta_J(r) = \underbrace{1\oplus\dots\oplus 1}_{r}`}</InlineMath>；</li>
          <li>预序与运算相容：若 <InlineMath>{String.raw`X \le X'`}</InlineMath> 且 <InlineMath>{String.raw`Y \le Y'`}</InlineMath>，则 <InlineMath>{String.raw`X\oplus Y \le X'\oplus Y'`}</InlineMath> 且 <InlineMath>{String.raw`X\otimes Y \le X'\otimes Y'`}</InlineMath>。</li>
        </ul>

        <p>
          Volker Strassen（1988）提出了一个极具洞察力的问题：<strong>如何通过实值单调半环同态，彻底刻画大拷贝张量幂之间的约化关系？</strong>
          由此诞生了全书的基石定义——<strong>Strassen 谱点</strong>。
        </p>

        <TheoremBox kind="definition" title="Strassen 谱点（Spectral Point）的四大公理" source="Strassen 1988; Euclidean §2.1" badge="classical">
          <p>
            固定域 <InlineMath>{String.raw`k`}</InlineMath> 与位置集 <InlineMath>{String.raw`J`}</InlineMath>（<InlineMath>{String.raw`|J|\ge 2`}</InlineMath>）。
            一个映射 <InlineMath>{String.raw`F: S_J \to \mathbb{R}_{\ge 0}`}</InlineMath> 称为<strong>谱点（spectral point）</strong>，若它满足以下四条公理：
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">
            <li>
              <strong>归一化（Normalization）</strong>：<InlineMath>{String.raw`F(0) = 0`}</InlineMath>，<InlineMath>{String.raw`F(1) = 1`}</InlineMath>（由此配合公理 4 立得 <InlineMath>{String.raw`F(\Delta_J(r)) = r`}</InlineMath>）；
            </li>
            <li>
              <strong>约化单调性（Monotonicity）</strong>：<InlineMath>{String.raw`X \le Y \implies F(X) \le F(Y)`}</InlineMath>；
            </li>
            <li>
              <strong>张量积可乘性（Multiplicativity）</strong>：<InlineMath>{String.raw`F(X \otimes Y) = F(X)\,F(Y)`}</InlineMath>；
            </li>
            <li>
              <strong>直和可加性（Additivity）</strong>：<InlineMath>{String.raw`F(X \oplus Y) = F(X) + F(Y)`}</InlineMath>。
            </li>
          </ol>
          <p className="mt-2">
            所有谱点构成的集合记作<strong>渐近谱（asymptotic spectrum）</strong>{' '}
            <InlineMath>{String.raw`\Delta(S_J)`}</InlineMath>。因为每个张量满足 <InlineMath>{String.raw`0 \le F(T) \le F(\Delta_J(\mathrm{R}(T))) = \mathrm{R}(T)`}</InlineMath>，
            <InlineMath>{String.raw`\Delta(S_J)`}</InlineMath> 嵌入乘积空间 <InlineMath>{String.raw`\prod_T [0, \mathrm{R}(T)]`}</InlineMath> 中成为一个闭子集，故由 Tychonoff 定理知其在逐点收敛拓扑下是<strong>紧致空间</strong>。
          </p>
        </TheoremBox>

        <p>
          回头看第 1 章命题 1.5：对任意固定的非平凡二部切分 <InlineMath>{String.raw`J = A \sqcup B`}</InlineMath>，
          扁平化切分秩 <InlineMath>{String.raw`F_{A\mid B}(T) := \operatorname{rank}_{A\mid B}(T)`}</InlineMath> 逐条满足上述全部四条公理！
          因此，<strong>每个切分秩都是渐近谱 <InlineMath>{String.raw`\Delta(S_J)`}</InlineMath> 中最简单的具体成员</strong>，从而直接保证了 <InlineMath>{String.raw`\Delta(S_J) \ne \emptyset`}</InlineMath>。
        </p>
      </Section>

      {/* ==================== SECTION 2.3 ==================== */}
      <Section
        id="sec-2-3"
        number="2.3"
        title="Strassen 渐近谱定理与对数价格泛函 H(T)"
        subtitle="谱点如何充当渐近约化的「完备检验族」，以及为何取对数后浮现出度量几何"
      >
        <p>
          根据谱点公理，如果 <InlineMath>{String.raw`X^{\otimes m} \le K \cdot Y^{\otimes m}`}</InlineMath> 对所有 <InlineMath>{String.raw`m\ge 1`}</InlineMath> 成立，
          则对任意谱点 <InlineMath>{String.raw`F\in\Delta(S_J)`}</InlineMath> 有 <InlineMath>{String.raw`F(X)^m \le K\,F(Y)^m`}</InlineMath>，
          两边开 <InlineMath>{String.raw`m`}</InlineMath> 次方令 <InlineMath>{String.raw`m\to\infty`}</InlineMath> 立刻得到{' '}
          <InlineMath>{String.raw`F(X) \le F(Y)`}</InlineMath>。令人震撼的是，Strassen 证明了<strong>逆命题也成立</strong>！
        </p>

        <TheoremBox
          kind="theorem"
          title="Strassen 渐近谱定理与严格谱比较（Lemma 2.2）"
          source="Strassen 1988; Euclidean Lemma 2.2"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm">
              <p>
                论文 <code>Euclidean Lemma 2.2</code> 给出了一个自包含的凸分离证明骨架：
              </p>
              <ol className="list-decimal space-y-1.5 pl-5">
                <li>
                  将交换半环 <InlineMath>{String.raw`S_J`}</InlineMath> 做加法群完备化并在全部非零张量处局部化，得到交换{' '}
                  <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-代数 <InlineMath>{String.raw`A`}</InlineMath>，考虑由所有形如{' '}
                  <InlineMath>{String.raw`(a-b)/s`}</InlineMath>（<InlineMath>{String.raw`a\ge b`}</InlineMath>）生成的有理凸锥 <InlineMath>{String.raw`P`}</InlineMath>（切分秩说明 <InlineMath>{String.raw`-1\notin P`}</InlineMath>）。
                </li>
                <li>
                  在所有满足 <InlineMath>{String.raw`\ell(1)=1`}</InlineMath> 且在 <InlineMath>{String.raw`P`}</InlineMath> 上非负的线性泛函构成的紧凸集上，
                  利用极值点（extreme point）分解技巧 <InlineMath>{String.raw`u = s/(1+s), v = 1/(1+s)`}</InlineMath> 证明：
                  每一个极值泛函自动满足可乘性 <InlineMath>{String.raw`\ell(sh) = \ell(s)\ell(h)`}</InlineMath>，因而其限制正是 Strassen 谱点！
                </li>
                <li>
                  若对一切谱点都有 <InlineMath>{String.raw`F(X) < F(Y)`}</InlineMath>，由谱空间紧致性存在正整数 <InlineMath>{String.raw`b`}</InlineMath> 使{' '}
                  <InlineMath>{String.raw`b F(Y) > (b+1) F(X)`}</InlineMath> 处处成立，进而 <InlineMath>{String.raw`bY - (b+1)X \in P`}</InlineMath>。
                  通分清分母并构造催化张量 <InlineMath>{String.raw`c'`}</InlineMath> 得 <InlineMath>{String.raw`c' X \le c' Y`}</InlineMath>，
                  反复递推即得 <InlineMath>{String.raw`c' X^m \le c' Y^m`}</InlineMath>，取整数 <InlineMath>{String.raw`K \ge \mathrm{R}(c')`}</InlineMath> 便得{' '}
                  <InlineMath>{String.raw`X^{\otimes m} \le K \cdot Y^{\otimes m}`}</InlineMath> 对一切 <InlineMath>{String.raw`m\ge 1`}</InlineMath> 成立。
                </li>
              </ol>
            </div>
          }
        >
          <p>
            设 <InlineMath>{String.raw`X, Y \in S_J`}</InlineMath> 为非零张量：
          </p>
          <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-sm">
            <li>
              <strong>渐近约化等价刻画（Strassen 1988）</strong>：存在次指数开销使{' '}
              <InlineMath>{String.raw`X^{\otimes n} \le 2^{o(n)} Y^{\otimes n}`}</InlineMath>（记作{' '}
              <InlineMath>{String.raw`X \lesssim Y`}</InlineMath>），当且仅当对<strong>一切</strong>谱点{' '}
              <InlineMath>{String.raw`F \in \Delta(S_J)`}</InlineMath> 都有 <InlineMath>{String.raw`F(X) \le F(Y)`}</InlineMath>。
              特别地，取 <InlineMath>{String.raw`Y = \Delta_J(1)`}</InlineMath> 可得精确对偶公式：
              <BlockMath>{String.raw`\underline{\mathrm{R}}(T) \;=\; \max_{F \in \Delta(S_J)} F(T).`}</BlockMath>
            </li>
            <li>
              <strong>严格谱比较（<code>Lemma 2.2</code>）</strong>：若对所有谱点 <InlineMath>{String.raw`F \in \Delta(S_J)`}</InlineMath> 均有严格不等式{' '}
              <InlineMath>{String.raw`F(X) < F(Y)`}</InlineMath>，则存在常数整数 <InlineMath>{String.raw`K \ge 1`}</InlineMath>，使得对一切{' '}
              <InlineMath>{String.raw`m \ge 1`}</InlineMath> 成立 <InlineMath>{String.raw`X^{\otimes m} \le K \cdot Y^{\otimes m}`}</InlineMath>。
            </li>
          </ul>
        </TheoremBox>

        <Callout type="rigor" title="核心概念辨析：为什么对数价格 H(T) 是「渐近下界不变量」，而不是「构造上界」？">
          <p className="mb-1.5">
            初学者极易把单个谱点的值 <InlineMath>{String.raw`F(T)`}</InlineMath> 误以为是「构造 <InlineMath>{String.raw`T`}</InlineMath> 的实际成本上界」。请务必牢记不等式的精确方向：
          </p>
          <BlockMath>{String.raw`\forall\, F \in \Delta(S_J):\qquad F(T) \;\le\; \underline{\mathrm{R}}(T) \;\le\; \mathrm{R}(T).`}</BlockMath>
          <p>
            也就是说，<strong>单个谱点 <InlineMath>{String.raw`F`}</InlineMath>（或取对数后的 <InlineMath>{String.raw`H(T) = c\log_2 F(T)`}</InlineMath>）永远是渐近复杂度的下界见证（lower-bound witness）</strong>：
            如果某一个谱点给出 <InlineMath>{String.raw`H(X) > H(Y)`}</InlineMath>，你就严格证明了「绝不可能用 <InlineMath>{String.raw`Y`}</InlineMath> 渐近构造出 <InlineMath>{String.raw`X`}</InlineMath>（即使允许 <InlineMath>{String.raw`2^{o(n)}`}</InlineMath> 的额外因子也不行）」。
            反过来，只有验证了<strong>全体</strong>谱点都有 <InlineMath>{String.raw`F(X) \le F(Y)`}</InlineMath>，Strassen 定理才保证渐近构造存在。
          </p>
        </Callout>

        <p>
          为了把乘法公理 <InlineMath>{String.raw`F(X\otimes Y) = F(X)F(Y)`}</InlineMath> 变成几何里更熟悉的<strong>加法长度</strong>，
          论文引入对数尺度下的<strong>价格泛函（price functional）</strong>与<strong>导线伪度量（wire pseudometric）</strong>：
        </p>

        <TheoremBox kind="definition" title="对数价格 H(T)、导线度量 d(a,b) 与共享标签尺度 δ(S)" source="Euclidean §2.1–2.2" badge="classical">
          <p>
            给定谱点 <InlineMath>{String.raw`F \in \Delta(S_J)`}</InlineMath> 与正缩放常数 <InlineMath>{String.raw`c > 0`}</InlineMath>，定义非零张量的对数价格{' '}
            <InlineMath>{String.raw`H(T) := c \log_2 F(T)`}</InlineMath>（约定 <InlineMath>{String.raw`H(0) = -\infty`}</InlineMath>）。
            对任意两点 <InlineMath>{String.raw`a, b \in J`}</InlineMath> 及非空子集 <InlineMath>{String.raw`S \subseteq J`}</InlineMath>，定义：
          </p>
          <BlockMath>{String.raw`d(a,b) \;:=\; H\bigl(E_{ab}(2)\bigr), \qquad \delta(S) \;:=\; H\bigl(\Delta_S(2)\bigr).`}</BlockMath>
          <p className="mt-2">
            由此立即可验证三条基本几何法则（详见本章习题 2 与习题 3）：
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            <li>
              <strong>张量积可加与约化单调</strong>：<InlineMath>{String.raw`H(X\otimes Y) = H(X) + H(Y)`}</InlineMath>，且 <InlineMath>{String.raw`X\le Y \implies H(X)\le H(Y)`}</InlineMath>；
            </li>
            <li>
              <strong>对数缩放律</strong>：对任意正整数 <InlineMath>{String.raw`q \ge 1`}</InlineMath>，<InlineMath>{String.raw`H(\Delta_S(q)) = \delta(S)\log_2 q`}</InlineMath> 且{' '}
              <InlineMath>{String.raw`H(E_{ab}(q)) = d(a,b)\log_2 q`}</InlineMath>；
            </li>
            <li>
              <strong>三角不等式与移位 Lipschitz 界（Eq. 2.2）</strong>：将 <InlineMath>{String.raw`E_{ab}(2)\otimes E_{bc}(2)`}</InlineMath> 在 <InlineMath>{String.raw`b`}</InlineMath> 处缩并得{' '}
              <InlineMath>{String.raw`E_{ac}(2)`}</InlineMath>，故 <InlineMath>{String.raw`d(a,c) \le d(a,b) + d(b,c)`}</InlineMath>！
              将张量 <InlineMath>{String.raw`T`}</InlineMath> 的第 <InlineMath>{String.raw`i`}</InlineMath> 个指标（维数 <InlineMath>{String.raw`q_i`}</InlineMath>）从位置{' '}
              <InlineMath>{String.raw`x_i`}</InlineMath> 移至 <InlineMath>{String.raw`y_i`}</InlineMath> 只需消耗一根导线 <InlineMath>{String.raw`E_{x_i y_i}(q_i)`}</InlineMath>，故
              <BlockMath>{String.raw`\bigl|H(T; x) - H(T; y)\bigr| \;\le\; \sum_{i=1}^{r} d(x_i, y_i)\log_2 q_i.`}</BlockMath>
            </li>
          </ul>
        </TheoremBox>
      </Section>

      {/* ==================== SECTION 2.4 ==================== */}
      <Section
        id="sec-2-4"
        number="2.4"
        title="为何切分秩的几何平均不够？C₄ 反例与普通和次可加性 (Eq. 2.3)"
        subtitle="揭示 Strassen 直和可加性公理不可替代的真正原因"
      >
        <p>
          读到这里，一个极自然的想法浮出水面：既然每个二部切分的扁平化秩 <InlineMath>{String.raw`\operatorname{rank}_{A\mid B}`}</InlineMath> 都是谱点，
          而在欧氏空间 <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath> 里，把随机超平面切分的对数秩做平均（即把多个切分秩取<strong>几何平均</strong>），
          在导线和单个对角张量上就已经能算出欧氏距离与平均宽度——那我们何必费劲去构造真正的欧氏 Strassen 谱点，直接用切分秩的几何平均不就行了吗？
        </p>
        <p className="mt-2">
          答案是<strong>绝对不行</strong>！论文 §1.1 用一个仅有 4 个顶点的正方形反例，一针见血地击穿了切分几何平均的致命缺陷。
        </p>

        <TheoremBox kind="counterexample" title="正方形 C₄ 上的切分几何平均反例" source="Euclidean §1.1" badge="classical">
          <p>
            将 4 个位置 <InlineMath>{String.raw`1, 2, 3, 4`}</InlineMath> 排成正方形四个顶点（上排 <InlineMath>{String.raw`1, 2`}</InlineMath>，下排{' '}
            <InlineMath>{String.raw`3, 4`}</InlineMath>），考虑竖直中线切分 <InlineMath>{String.raw`C_{\mathrm{vert}} = \{1,3\}\mid\{2,4\}`}</InlineMath> 与水平中线切分{' '}
            <InlineMath>{String.raw`C_{\mathrm{horiz}} = \{1,2\}\mid\{3,4\}`}</InlineMath>，定义两个切分秩的几何平均：
          </p>
          <BlockMath>{String.raw`\Phi(T) \;:=\; \sqrt{\operatorname{rank}_{13\mid 24}(T)\cdot \operatorname{rank}_{12\mid 34}(T)}.`}</BlockMath>
          <p>
            容易验证 <InlineMath>{String.raw`\Phi`}</InlineMath> 满足归一化、约化单调性与张量积可乘性。但现在取水平导线{' '}
            <InlineMath>{String.raw`U = E_{12}(q_1)`}</InlineMath> 与垂直导线 <InlineMath>{String.raw`V = E_{13}(q_2)`}</InlineMath>（<InlineMath>{String.raw`q_1, q_2 \ge 2`}</InlineMath>）：
          </p>
          <ul className="my-2 list-disc space-y-1 pl-5 text-sm">
            <li>
              <InlineMath>{String.raw`U`}</InlineMath> 的两切分秩为 <InlineMath>{String.raw`(q_1, 1)`}</InlineMath>，故{' '}
              <InlineMath>{String.raw`\Phi(U) = \sqrt{q_1}`}</InlineMath>；
            </li>
            <li>
              <InlineMath>{String.raw`V`}</InlineMath> 的两切分秩为 <InlineMath>{String.raw`(1, q_2)`}</InlineMath>，故{' '}
              <InlineMath>{String.raw`\Phi(V) = \sqrt{q_2}`}</InlineMath>；
            </li>
            <li>
              因为每个单一切分秩各自满足直和可加，<InlineMath>{String.raw`U \oplus V`}</InlineMath> 的两切分秩为{' '}
              <InlineMath>{String.raw`(q_1+1,\, q_2+1)`}</InlineMath>，从而 <InlineMath>{String.raw`\Phi(U\oplus V) = \sqrt{(q_1+1)(q_2+1)}`}</InlineMath>！
            </li>
          </ul>
          <p>
            计算平方差：
          </p>
          <BlockMath>{String.raw`\Phi(U\oplus V)^2 - \bigl(\Phi(U) + \Phi(V)\bigr)^2 = (q_1+1)(q_2+1) - \bigl(q_1 + q_2 + 2\sqrt{q_1 q_2}\bigr) = \bigl(\sqrt{q_1 q_2} - 1\bigr)^2 > 0.`}</BlockMath>
          <p>
            特别当 <InlineMath>{String.raw`q_1 = q_2 = 2`}</InlineMath> 时，<InlineMath>{String.raw`\Phi(U)+\Phi(V) = 2\sqrt{2} \approx 2.828`}</InlineMath>，而{' '}
            <InlineMath>{String.raw`\Phi(U\oplus V) = \sqrt{3\cdot 3} = 3 > 2\sqrt{2}`}</InlineMath>！因此 <InlineMath>{String.raw`\Phi`}</InlineMath> 严格违背直和可加性，<strong>不是</strong> Strassen 谱点。
          </p>
        </TheoremBox>

        <p>
          为什么数学家如此执着于「直和可加性」这条看似苛刻的公理？答案正是全书在电路下界、交叉分解以及数论域迹（field trace）求和中反复使用的核心引擎——<strong>普通和次可加性不等式 (Eq. 2.3)</strong>！
        </p>

        <TheoremBox kind="theorem" title="普通和次可加性不等式（Ordinary-Sum Subadditivity）" source="Euclidean Eq. (2.3)" badge="classical">
          <p>
            设 <InlineMath>{String.raw`H`}</InlineMath> 是与位置集 <InlineMath>{String.raw`S`}</InlineMath>（<InlineMath>{String.raw`\delta(S) > 0`}</InlineMath>）兼容的谱价格泛函，
            <InlineMath>{String.raw`T_1, \dots, T_N`}</InlineMath> 是落在 <InlineMath>{String.raw`S`}</InlineMath> 上具有相同输出空间的任意张量（允许各自拥有不同的内部辅助位置）。则它们的普通向量空间之和满足：
          </p>
          <BlockMath>{String.raw`H\!\left(\sum_{i=1}^{N} T_i\right) \;\le\; \delta(S)\log_2\!\left(\sum_{i=1}^{N} 2^{H(T_i)/\delta(S)}\right) \;\le\; \max_{1\le i\le N} H(T_i) + \delta(S)\log_2 N.`}</BlockMath>
        </TheoremBox>

        <GuidedProof
          title="交互逐步证明：从直和可加性导出普通和次可加性 (Eq. 2.3)"
          subtitle="看清直和可加性如何精确控制「普通叠加求和」的价格增长"
          steps={EQ23_PROOF_STEPS}
        />

        <SpectralAxiomsLab />
      </Section>

      {/* ==================== SECTION 2.5: EXERCISES ==================== */}
      <Section id="sec-2-5" number="2.5" title="本章习题与巩固练习" subtitle="通过亲手证明巩固 Fekete 引理、谱点公理与 Zariski 闭包稳定性">
        <div className="space-y-4">
          <ExerciseCard
            id="ex-2-1"
            number={1}
            difficulty="basic"
            title="次可加序列的验证与 Fekete 极限计算"
            prompt={
              <>
                验证以下两个序列均满足次可加性 <InlineMath>{String.raw`x_{m+n} \le x_m + x_n`}</InlineMath>（<InlineMath>{String.raw`\forall m,n\ge 1`}</InlineMath>），
                并用 Fekete 引理求出它们的极限 <InlineMath>{String.raw`\lim_{n\to\infty} x_n/n`}</InlineMath>：
                （1）<InlineMath>{String.raw`a_n = \lceil \alpha n \rceil`}</InlineMath>（<InlineMath>{String.raw`\alpha > 0`}</InlineMath>）；
                （2）<InlineMath>{String.raw`b_n = c n + \beta \log_2(n+1)`}</InlineMath>（<InlineMath>{String.raw`c \in \mathbb{R}, \beta \ge 0`}</InlineMath>）。
              </>
            }
            hint={
              <>
                对于（1），用 <InlineMath>{String.raw`\lceil u+v\rceil \le \lceil u\rceil + \lceil v\rceil`}</InlineMath> 与夹逼不等式{' '}
                <InlineMath>{String.raw`\alpha n \le \lceil\alpha n\rceil < \alpha n + 1`}</InlineMath>；
                对于（2），比较 <InlineMath>{String.raw`m+n+1`}</InlineMath> 与 <InlineMath>{String.raw`(m+1)(n+1)`}</InlineMath>。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>（1）</strong>由 <InlineMath>{String.raw`\alpha m \le \lceil\alpha m\rceil`}</InlineMath> 与{' '}
                  <InlineMath>{String.raw`\alpha n \le \lceil\alpha n\rceil`}</InlineMath> 相加得{' '}
                  <InlineMath>{String.raw`\alpha(m+n) \le \lceil\alpha m\rceil + \lceil\alpha n\rceil`}</InlineMath>。
                  因右端为整数，故最小上整数 <InlineMath>{String.raw`\lceil\alpha(m+n)\rceil \le \lceil\alpha m\rceil + \lceil\alpha n\rceil`}</InlineMath>。
                  又 <InlineMath>{String.raw`\alpha \le \frac{\lceil\alpha n\rceil}{n} < \alpha + \frac{1}{n}`}</InlineMath>，故极限为 <InlineMath>{String.raw`\alpha`}</InlineMath>。
                </p>
                <p>
                  <strong>（2）</strong>对所有正整数 <InlineMath>{String.raw`m,n \ge 1`}</InlineMath>，展开{' '}
                  <InlineMath>{String.raw`(m+1)(n+1) = mn + m + n + 1 > m + n + 1`}</InlineMath>，取对数并乘以{' '}
                  <InlineMath>{String.raw`\beta \ge 0`}</InlineMath> 得{' '}
                  <InlineMath>{String.raw`\beta\log_2(m+n+1) \le \beta\log_2(m+1) + \beta\log_2(n+1)`}</InlineMath>，线性项精确相加，故{' '}
                  <InlineMath>{String.raw`b_{m+n} \le b_m + b_n`}</InlineMath>。由 <InlineMath>{String.raw`\frac{\log_2(n+1)}{n}\to 0`}</InlineMath> 得极限为 <InlineMath>{String.raw`c`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-2-2"
            number={2}
            difficulty="basic"
            title="从谱点公理推导导线伪度量的三角不等式"
            prompt={
              <>
                设 <InlineMath>{String.raw`F \in \Delta(S_J)`}</InlineMath> 为任意谱点，<InlineMath>{String.raw`H(T) = \log_2 F(T)`}</InlineMath>，
                <InlineMath>{String.raw`d(a,b) := H(E_{ab}(2))`}</InlineMath>（约定 <InlineMath>{String.raw`E_{aa}(2)`}</InlineMath> 为位于单点 <InlineMath>{String.raw`a`}</InlineMath> 的非零向量）。
                证明 <InlineMath>{String.raw`d`}</InlineMath> 是 <InlineMath>{String.raw`J`}</InlineMath> 上的伪度量：非负、对称、<InlineMath>{String.raw`d(a,a)=0`}</InlineMath>，且满足三角不等式{' '}
                <InlineMath>{String.raw`d(a,c) \le d(a,b) + d(b,c)`}</InlineMath>。
              </>
            }
            hint={
              <>
                考察张量积 <InlineMath>{String.raw`E_{ab}(2) \otimes E_{bc}(2)`}</InlineMath> 在位置 <InlineMath>{String.raw`b`}</InlineMath> 上的局部空间{' '}
                <InlineMath>{String.raw`k^2 \otimes k^2`}</InlineMath>，构造双线性缩并映射 <InlineMath>{String.raw`L_b: k^2\otimes k^2 \to k`}</InlineMath> 使其输出 <InlineMath>{String.raw`E_{ac}(2)`}</InlineMath>。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>非负性与 <InlineMath>{String.raw`d(a,a)=0`}</InlineMath></strong>：任意非零张量满足 <InlineMath>{String.raw`1 \le T`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`F(E_{ab}(2)) \ge F(1) = 1 \implies d(a,b) \ge 0`}</InlineMath>。
                  单点非零向量 <InlineMath>{String.raw`E_{aa}(2)`}</InlineMath> 秩为 1，满足 <InlineMath>{String.raw`1 \le E_{aa}(2) \le 1`}</InlineMath>，故 <InlineMath>{String.raw`F(E_{aa}(2))=1 \implies d(a,a)=0`}</InlineMath>。
                  对称性由定义 <InlineMath>{String.raw`E_{ab}(2) = E_{ba}(2)`}</InlineMath> 直接给出。
                </p>
                <p>
                  <strong>三角不等式</strong>：写开{' '}
                  <InlineMath>{String.raw`E_{ab}(2)\otimes E_{bc}(2) = \sum_{s=1}^2\sum_{t=1}^2 e_s^{(a)}\otimes (e_s^{(b)}\otimes e_t^{(b)})\otimes e_t^{(c)}`}</InlineMath>。
                  在位置 <InlineMath>{String.raw`b`}</InlineMath> 定义局部线性泛函 <InlineMath>{String.raw`L_b(e_s^{(b)}\otimes e_t^{(b)}) := \delta_{st}`}</InlineMath>（其余位置取恒等映射），
                  则施加局部映射后得到 <InlineMath>{String.raw`\sum_{s=1}^2 e_s^{(a)}\otimes e_s^{(c)} = E_{ac}(2)`}</InlineMath>！
                  故 <InlineMath>{String.raw`E_{ac}(2) \le E_{ab}(2)\otimes E_{bc}(2)`}</InlineMath>。由单调性与张量积可加性立得{' '}
                  <InlineMath>{String.raw`d(a,c) \le d(a,b) + d(b,c)`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-2-3"
            number={3}
            difficulty="intermediate"
            title="证明任意整数 q ≥ 1 的对数缩放律 H(Δ_S(q)) = δ(S) log₂ q"
            prompt={
              <>
                利用关系 <InlineMath>{String.raw`\Delta_S(q_1)\otimes \Delta_S(q_2) \cong \Delta_S(q_1 q_2)`}</InlineMath> 以及当{' '}
                <InlineMath>{String.raw`q_1 \le q_2`}</InlineMath> 时有约化 <InlineMath>{String.raw`\Delta_S(q_1) \le \Delta_S(q_2)`}</InlineMath>，
                不依赖切分秩，仅从谱点公理严格证明：对任意正整数 <InlineMath>{String.raw`q \ge 1`}</InlineMath>，恒有{' '}
                <InlineMath>{String.raw`H(\Delta_S(q)) = \delta(S)\log_2 q`}</InlineMath>。
              </>
            }
            hint={
              <>
                考察高次幂 <InlineMath>{String.raw`q^m`}</InlineMath> 并用相邻的两个 2 的幂将其夹住：
                <InlineMath>{String.raw`2^{\lfloor m\log_2 q\rfloor} \le q^m \le 2^{\lceil m\log_2 q\rceil}`}</InlineMath>，再令 <InlineMath>{String.raw`m \to \infty`}</InlineMath>！
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  对任意正整数 <InlineMath>{String.raw`m \ge 1`}</InlineMath>，记{' '}
                  <InlineMath>{String.raw`k_m := \lfloor m\log_2 q\rfloor`}</InlineMath>，则有整数不等式{' '}
                  <InlineMath>{String.raw`2^{k_m} \le q^m \le 2^{k_m + 1}`}</InlineMath>。
                </p>
                <p>
                  由对角张量的维数单调性（局部截断投影）与张量积相乘律 <InlineMath>{String.raw`\Delta_S(q)^{\otimes m} \cong \Delta_S(q^m)`}</InlineMath>：
                </p>
                <BlockMath>{String.raw`\Delta_S(2)^{\otimes k_m} \;\le\; \Delta_S(q)^{\otimes m} \;\le\; \Delta_S(2)^{\otimes (k_m + 1)}.`}</BlockMath>
                <p>
                  两边施加单调且张量积可加的价格泛函 <InlineMath>{String.raw`H`}</InlineMath> 并除以 <InlineMath>{String.raw`m`}</InlineMath>：
                </p>
                <BlockMath>{String.raw`\frac{k_m}{m}\,\delta(S) \;\le\; H(\Delta_S(q)) \;\le\; \frac{k_m + 1}{m}\,\delta(S).`}</BlockMath>
                <p>
                  因为 <InlineMath>{String.raw`\frac{k_m}{m} \to \log_2 q`}</InlineMath>（<InlineMath>{String.raw`m\to\infty`}</InlineMath>），夹逼定理立得{' '}
                  <InlineMath>{String.raw`H(\Delta_S(q)) = \delta(S)\log_2 q`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-2-4"
            number={4}
            difficulty="challenge"
            title="用 Eq. (2.3) 证明谱价格界的闭包稳定性（Euclidean Lemma 2.1）"
            prompt={
              <>
                在固定有限维张量空间 <InlineMath>{String.raw`V`}</InlineMath>（<InlineMath>{String.raw`\dim V = D`}</InlineMath>）和固定位置配置 <InlineMath>{String.raw`x`}</InlineMath> 上，
                设子集 <InlineMath>{String.raw`\mathcal{A} \subset V`}</InlineMath> 中所有非零张量 <InlineMath>{String.raw`U`}</InlineMath> 均满足{' '}
                <InlineMath>{String.raw`H(U; x) \le B`}</InlineMath>。证明对 <InlineMath>{String.raw`\mathcal{A}`}</InlineMath> 闭包（甚至 Zariski 闭包）中的任意非零张量{' '}
                <InlineMath>{String.raw`T`}</InlineMath>，同样成立 <InlineMath>{String.raw`H(T; x) \le B`}</InlineMath>！
                （提示：这意味着与普通张量秩不同，谱价格对「边界秩极限退化」完全免疫。）
              </>
            }
            hint={
              <>
                考虑 <InlineMath>{String.raw`n`}</InlineMath> 次对称幂映射 <InlineMath>{String.raw`U \mapsto U^{\otimes n}`}</InlineMath>：它是关于{' '}
                <InlineMath>{String.raw`U`}</InlineMath> 的 <InlineMath>{String.raw`D`}</InlineMath> 个坐标的 <InlineMath>{String.raw`n`}</InlineMath> 次齐次多项式映射，
                故 <InlineMath>{String.raw`\{U^{\otimes n} : U \in \mathcal{A}\}`}</InlineMath> 张成的线性子空间维数不超过{' '}
                <InlineMath>{String.raw`N(n) = \binom{n+D-1}{D-1} \le (n+1)^D`}</InlineMath>。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  对任意正整数 <InlineMath>{String.raw`n`}</InlineMath>，展开 <InlineMath>{String.raw`U^{\otimes n}`}</InlineMath> 的坐标表达式：
                  每个分量都是 <InlineMath>{String.raw`U`}</InlineMath> 的 <InlineMath>{String.raw`D`}</InlineMath> 个坐标变量的 <InlineMath>{String.raw`n`}</InlineMath> 次单项式的线性组合。
                  <InlineMath>{String.raw`D`}</InlineMath> 个变量的 <InlineMath>{String.raw`n`}</InlineMath> 次单项式至多有{' '}
                  <InlineMath>{String.raw`N_n := \binom{n+D-1}{D-1} \le (n+1)^D`}</InlineMath> 个。
                </p>
                <p>
                  因此向量空间 <InlineMath>{String.raw`W_n := \operatorname{span}\{U^{\otimes n} : U \in \mathcal{A}\}`}</InlineMath> 的维数至多为 <InlineMath>{String.raw`N_n`}</InlineMath>。
                  因为有限维线性子空间在标准拓扑与 Zariski 拓扑下都是闭集，连续（多项式）映射 <InlineMath>{String.raw`U\mapsto U^{\otimes n}`}</InlineMath> 必把闭包中的{' '}
                  <InlineMath>{String.raw`T`}</InlineMath> 也映入 <InlineMath>{String.raw`W_n`}</InlineMath>！
                </p>
                <p>
                  故 <InlineMath>{String.raw`T^{\otimes n}`}</InlineMath> 可写作至多 <InlineMath>{String.raw`N_n`}</InlineMath> 个形如{' '}
                  <InlineMath>{String.raw`c_i U_i^{\otimes n}`}</InlineMath>（<InlineMath>{String.raw`U_i \in \mathcal{A}`}</InlineMath>）的普通和。
                  由于标量缩放不改变非零张量的价格，对每项有 <InlineMath>{String.raw`H(c_i U_i^{\otimes n}; x) = n H(U_i; x) \le nB`}</InlineMath>。
                  由普通和次可加性 Eq. (2.3)：
                </p>
                <BlockMath>{String.raw`n\,H(T; x) = H(T^{\otimes n}; x) \;\le\; nB + \delta(S)\log_2 N_n \;\le\; nB + D\,\delta(S)\log_2(n+1).`}</BlockMath>
                <p>
                  两边除以 <InlineMath>{String.raw`n`}</InlineMath> 再令 <InlineMath>{String.raw`n\to\infty`}</InlineMath>，立得{' '}
                  <InlineMath>{String.raw`H(T; x) \le B`}</InlineMath>！
                </p>
              </div>
            }
          />
        </div>
      </Section>

      <ChapterTakeaway
        points={[
          <>
            <strong>Fekete 次可加引理</strong>利用带余除法保证一切次可加序列的均摊比值收敛到 <InlineMath>{String.raw`\inf a_n/n`}</InlineMath>，从而严格确立了渐近秩 <InlineMath>{String.raw`\underline{\mathrm{R}}(T)`}</InlineMath> 与矩阵乘法指数 <InlineMath>{String.raw`\omega`}</InlineMath> 的存在性。
          </>,
          <>
            <strong>Strassen 谱点</strong>满足归一化、约化单调、张量积可乘与<strong>直和可加</strong>四大公理；对数价格 <InlineMath>{String.raw`H(T) = c\log_2 F(T)`}</InlineMath> 是渐近下界不变量，且自然诱导位置集上的导线伪度量 <InlineMath>{String.raw`d(a,b)`}</InlineMath>。
          </>,
          <>
            正方形 <InlineMath>{String.raw`C_4`}</InlineMath> 反例（<InlineMath>{String.raw`3 > 2\sqrt{2}`}</InlineMath>）表明切分秩的几何平均破坏直和可加性，不能替代真正的 Strassen 谱点。
          </>,
          <>
            直和可加性直接导出<strong>普通和次可加性 Eq. (2.3)</strong>：多项式数量的叠加项在 <InlineMath>{String.raw`n`}</InlineMath> 次张量幂均摊下代价归零（<InlineMath>{String.raw`\delta(S)\log_2(n^d)/n \to 0`}</InlineMath>），顺带证明了谱价格界在闭包退化下的稳定性。
          </>,
        ]}
        nextHint="现在我们手里已经有了导线伪度量 d(a,b) 与共享标签函数 δ(S)。究竟什么样的度量空间能够由 Strassen 谱点实现？δ(S) 又对应什么几何量？第 3 章将补齐最后两块经典数学基石：凸几何的高斯平均宽度，以及 CAT(0) 非正曲率度量空间。"
      />
    </ChapterLayout>
  );
}
