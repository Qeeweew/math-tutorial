import {
  ChapterLayout,
  Section,
  PrerequisiteBox,
  TheoremBox,
  GuidedProof,
  Callout,
  ProofMap,
  ExerciseCard,
  ChapterTakeaway,
} from '../components/PedagogyBlocks';
import { InlineMath, BlockMath } from '../components/MathTex';
import type { GuidedProofStep, ProofNode } from '../types/course';
import { ErhExplicitBarrierLab, ErhReflectionPadLab } from '../labs/ErhLab';

const ERH_PROOF_NODES: ProofNode[] = [
  {
    id: 'erh-n1',
    title: '1. 阿代尔总枢纽 → (H, J) 对',
    formula: String.raw`0 \le \sum_{v\text{ finite}} n_v\bigl(B_v(T)-H(T)\bigr) + \lambda\sum_{v\mid\infty} n_v\log F_v(T)`,
    summary: '由 Adelic Theorem A.1 与 Tychonoff 紧致性取得全局几何张量泛函 H，并在完全分裂主素理想 (α) | q 处取缩放极限 J。',
    detail: (
      <p>
        选取在数域 <InlineMath>{String.raw`K`}</InlineMath> 的 Hilbert 类域正规闭包中完全分裂的辅助大素数{' '}
        <InlineMath>{String.raw`q`}</InlineMath> 及主素理想{' '}
        <InlineMath>{String.raw`(\alpha)\mid q`}</InlineMath>（<code>Theorem 4.2</code>,{' '}
        <code>Lemma 4.3</code>），构造定义在 <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath> 上的全局泛函{' '}
        <InlineMath>{String.raw`H`}</InlineMath> 与有限域 <InlineMath>{String.raw`\mathbb{F}_q`}</InlineMath> 上的剩域泛函{' '}
        <InlineMath>{String.raw`J`}</InlineMath>，满足 <InlineMath>{String.raw`J(\overline{T}) \le \mathcal{P}(T) \le H(T)`}</InlineMath>。
      </p>
    ),
    accent: 'blue',
  },
  {
    id: 'erh-n2',
    title: '2. 离临界线零点 → 持续素数超额',
    formula: String.raw`\sum_{sp/X \in L^\circ} d_p \log p \sum_{\operatorname{Frob}_v = h^{-1}} \frac{[K_v:\mathbb{Q}_p]}{d} \ge \frac{\log q}{d} + m^{-1+\xi}`,
    summary: '反设存在实部 β* > 1/2 的零点，经显式公式高斯卷积与随机抖动网格，在整段缩放区间上锁定一致素数超额。',
    detail: (
      <p>
        先将 <InlineMath>{String.raw`\zeta_K(s)`}</InlineMath> 约化到 Galois 扩张（<code>Prop 3.4</code>），用高斯核{' '}
        <InlineMath>{String.raw`\mathcal{N}(0, c\log X)`}</InlineMath> 隔离主导零点 <InlineMath>{String.raw`\rho_* = \beta_* + i\gamma_*`}</InlineMath>（<code>Lemma 3.3, 3.5</code>），在模{' '}
        <InlineMath>{String.raw`q^{\mathbb{Z}}`}</InlineMath> 的基本域 <InlineMath>{String.raw`L^\circ`}</InlineMath> 上推出带权重{' '}
        <InlineMath>{String.raw`d_p = (p-1)/p^2`}</InlineMath> 的一致素数超额。这是全篇证明<strong>唯一</strong>用到假想零点的地方！
      </p>
    ),
    accent: 'rose',
  },
  {
    id: 'erh-n3',
    title: '3. Bose 压 + Dwork 分裂函数',
    formula: String.raw`e(Z - Z^p) = E_p(\pi Z)\prod_{j\ge 2}\exp\!\left(-\frac{(\pi Z)^{p^j}}{p^j}\right),\quad d_p = \frac{p-1}{p^2}`,
    summary: '用对称代数 Bose 压、二次解耦恒等式与 Dwork 分裂函数在变化素数 p 处编码 Frobenius 关系并实现标签可加。',
    detail: (
      <p>
        从外代数转向形式幂级数对称代数（<code>Theorem 7.8</code>），在每个未分歧素数 <InlineMath>{String.raw`p`}</InlineMath> 处借{' '}
        <InlineMath>{String.raw`\pi^{p-1} = -p`}</InlineMath> 与 Artin–Hasse 指数把同余{' '}
        <InlineMath>{String.raw`h(x)^p \equiv x \pmod v`}</InlineMath> 转为斜率精确为{' '}
        <InlineMath>{String.raw`d_p = (p-1)/p^2`}</InlineMath> 的 <InlineMath>{String.raw`p`}</InlineMath>-进估值增益；再以二次解耦恒等式导出标签压不等式（<code>Theorem 9.2</code>）。
      </p>
    ),
    accent: 'amber',
  },
  {
    id: 'erh-n4',
    title: '4. 上界侧 Theorem 5.5：e(T) ≤ o(1)',
    formula: String.raw`e(T) = \frac{J(T^+) - H(T) - \mathcal{B}_{\mathrm{low}}}{n} \le o(1)`,
    summary: '代入阿代尔乘积公式得激活不等式（精确止步于 Re s = 1/2），经三阶段传感器级联与特征零 Bini 提取压扁超额量。',
    detail: (
      <p>
        对 <InlineMath>{String.raw`\lambda = c/t`}</InlineMath> 求导得到激活不等式（<code>Theorem 11.2</code>）：第 1 阶段借素数超额推进至{' '}
        <InlineMath>{String.raw`1/2`}</InlineMath>，第 2 阶段用 Chebotarev 缩尺，第 3 阶段覆盖大素数 <InlineMath>{String.raw`\ell`}</InlineMath> 全射线；最后在特征零用 Bini 插值提取精确输出{' '}
        <InlineMath>{String.raw`y`}</InlineMath> 后才约化至 <InlineMath>{String.raw`(\alpha)`}</InlineMath>。
      </p>
    ),
    accent: 'blue',
  },
  {
    id: 'erh-n5',
    title: '5. 下界侧 Theorem 5.6（无条件）：矛盾！',
    formula: String.raw`e(T) \ge \frac{\Delta \log q}{100}\,A - o(A),\qquad A = \lfloor \sqrt{\log m}\rfloor`,
    summary: '无条件用 CAT(0) 双页反射与双素数辅助垫藏入 A 个额外 q-进位并被 J 读出，A → ∞ 时与 e(T) ≤ o(1) 迎面相撞！',
    detail: (
      <p>
        低位数字（<InlineMath>{String.raw`j < N/2`}</InlineMath>）利用随机置换触发 <code>Theorem 16.1</code> 的{' '}
        <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 双页等距展开；高位数字（<InlineMath>{String.raw`j \ge N/2`}</InlineMath>）利用角时钟与双素数辅助垫{' '}
        <InlineMath>{String.raw`L_A = \gamma b + A`}</InlineMath> 控制阿基米德进位并保证模 <InlineMath>{String.raw`\alpha^N`}</InlineMath> 免费归零。
      </p>
    ),
    accent: 'emerald',
  },
];

const BARRIER_GUIDED_STEPS: GuidedProofStep[] = [
  {
    label: '第一步：假想零点 β* > 1/2 给出最小测试分辨率下界',
    claim: (
      <span>
        若 <InlineMath>{String.raw`\zeta_K(s)`}</InlineMath> 存在实部{' '}
        <InlineMath>{String.raw`\beta_* > 1/2`}</InlineMath> 的非平凡零点，则在素数尺度{' '}
        <InlineMath>{String.raw`X`}</InlineMath> 的缩放窗口上产生的相对素数超额振幅约为{' '}
        <InlineMath>{String.raw`X^{\beta_* - 1}`}</InlineMath>。要使该超额超过阈值{' '}
        <InlineMath>{String.raw`m^{-1+\xi}`}</InlineMath>（Eq. 3.3），尺度参数{' '}
        <InlineMath>{String.raw`m = X^\theta`}</InlineMath> 必须满足：
      </span>
    ),
    formula: String.raw`X^{\beta_* - 1} \gtrsim m^{-1+\xi} = X^{-\theta(1-\xi)} \iff \theta > \frac{1-\beta_*}{1-\xi} \approx 1 - \beta_*.`,
    reason: (
      <span>
        零点越接近临界线（<InlineMath>{String.raw`\beta_* \downarrow 1/2`}</InlineMath>），素数超额越微弱，迫使我们需要更大的数字长度{' '}
        <InlineMath>{String.raw`m`}</InlineMath>（即更大的指数 <InlineMath>{String.raw`\theta`}</InlineMath>）才能在统计噪声之上分辨出超额信号。
      </span>
    ),
  },
  {
    label: '第二步：测试 m 个数字所付出的阿基米德二次预算',
    claim: (
      <span>
        在可容许中心标记张量族中，为了以 <InlineMath>{String.raw`1/m`}</InlineMath> 的角分辨率区分{' '}
        <InlineMath>{String.raw`m`}</InlineMath> 个 <InlineMath>{String.raw`q`}</InlineMath>-进位，低信号的角/高度预算条件 (5.3) 迫使阿基米德项{' '}
        <InlineMath>{String.raw`U`}</InlineMath> 随 <InlineMath>{String.raw`m`}</InlineMath> 呈二次增长：
      </span>
    ),
    formula: String.raw`U \le n\,m^{2 + 60\xi}.`,
    reason: (
      <span>
        每个输出位都需要与其余所有位建立跨尺度的相位/高度控制，因此在总计 <InlineMath>{String.raw`n`}</InlineMath> 个输出上，无穷处范数对数代价不可避免地带有{' '}
        <InlineMath>{String.raw`m^2`}</InlineMath> 因子（修正指数 <InlineMath>{String.raw`60\xi`}</InlineMath> 来自小窗口安全余量）。
      </span>
    ),
  },
  {
    label: '第三步：激活不等式（Theorem 11.2）将阿基米德噪声除以素数尺度 X',
    claim: (
      <span>
        把标签压不等式（<code>Theorem 9.2</code>）代入阿代尔乘积公式（<code>Theorem 4.2</code>）并沿 Rademacher 可微点对{' '}
        <InlineMath>{String.raw`\lambda = c/t`}</InlineMath> 求导 <InlineMath>{String.raw`c \downarrow 0`}</InlineMath>，得到第 1 阶段高传感器的激活不等式：阿基米德噪声对每个输出的均摊贡献为{' '}
        <InlineMath>{String.raw`U / (nX)`}</InlineMath>，它必须趋于零才能激活上界侧：
      </span>
    ),
    formula: String.raw`\frac{U}{nX} \ll \frac{m^{2 + 60\xi}}{X} = X^{\theta(2 + 60\xi) - 1} \xrightarrow{X\to\infty} 0 \iff \theta < \frac{1}{2 + 60\xi} \approx \frac{1}{2}.`,
    reason: (
      <span>
        有限素数侧在窗口 <InlineMath>{String.raw`p \asymp X`}</InlineMath> 上累积了规模正比于{' '}
        <InlineMath>{String.raw`X`}</InlineMath> 的算术权重；要让无穷处的二次开销{' '}
        <InlineMath>{String.raw`m^{2+60\xi}`}</InlineMath> 在除以 <InlineMath>{String.raw`X`}</InlineMath> 后消失，指数{' '}
        <InlineMath>{String.raw`\theta`}</InlineMath> 必须严格小于 <InlineMath>{String.raw`1/2`}</InlineMath>！
      </span>
    ),
  },
  {
    label: '第四步：两道不等式交汇出精准的临界线屏障',
    claim: (
      <span>
        合并第一步的下界与第三步的上限，参数 <InlineMath>{String.raw`\theta = \log m / \log X`}</InlineMath> 的可行窗口为：
      </span>
    ),
    formula: String.raw`1 - \beta_* < \theta < \frac{1}{2} \quad\Longleftrightarrow\quad \beta_* > \frac{1}{2}.`,
    reason: (
      <span>
        当且仅当存在 <InlineMath>{String.raw`\beta_* > 1/2`}</InlineMath> 的零点时，区间{' '}
        <InlineMath>{String.raw`(1 - \beta_*, 1/2)`}</InlineMath> 非空（可取{' '}
        <InlineMath>{String.raw`m \asymp X^{1/2 - \delta}`}</InlineMath> 与足够小的{' '}
        <InlineMath>{String.raw`\xi`}</InlineMath>），激活 <code>Theorem 5.5</code> 并推出矛盾。一旦{' '}
        <InlineMath>{String.raw`\beta_* = 1/2`}</InlineMath>，窗口瞬间闭合为空集——这正是有限域 Stepanov–Bombieri 方法中{' '}
        <InlineMath>{String.raw`r = \sqrt{Q}`}</InlineMath> 平方根障碍在数域张量几何中的精确镜像！
      </span>
    ),
  },
];

export default function Chapter8() {
  return (
    <ChapterLayout chapterId="ch8">
      {/* Section 8.1 */}
      <Section
        id="ch8-sec1"
        number="8.1"
        title="经典解析数论前置：Euler 乘积、显式公式与有限域 Stepanov–Bombieri 方法"
        subtitle="在动用张量几何之前，先从大一微积分与复分析出发，精准界定推广黎曼猜想（ERH）的核心困难"
      >
        <PrerequisiteBox title="大一微积分与复分析衔接：无穷乘积、解析延拓与素数计数">
          <p className="mb-2">
            对实部 <InlineMath>{String.raw`\Re s > 1`}</InlineMath> 的复变量 <InlineMath>{String.raw`s`}</InlineMath>，黎曼 zeta 函数定义为绝对收敛的 Dirichlet 级数，并由算术基本定理（唯一素因子分解）改写为遍历全体素数的{' '}
            <strong>Euler 乘积</strong>：
          </p>
          <BlockMath>{String.raw`\zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^s} = \prod_{p\text{ prime}} \left(1 - p^{-s}\right)^{-1}, \qquad (\Re s > 1).`}</BlockMath>
          <p className="mt-2">
            Euler 乘积直接宣告：<InlineMath>{String.raw`\zeta(s)`}</InlineMath> 在半平面{' '}
            <InlineMath>{String.raw`\Re s > 1`}</InlineMath> 内<strong>没有零点</strong>。通过分部求和或 Gamma 函数积分表示，可以将{' '}
            <InlineMath>{String.raw`\zeta(s)`}</InlineMath> 解析延拓为整个复平面 <InlineMath>{String.raw`\mathbb{C}`}</InlineMath> 上除{' '}
            <InlineMath>{String.raw`s=1`}</InlineMath> 处一阶极点外的亚纯函数，且满足关于临界线{' '}
            <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath> 的函数方程对称性（若{' '}
            <InlineMath>{String.raw`\rho`}</InlineMath> 为临界带 <InlineMath>{String.raw`0 < \Re s < 1`}</InlineMath> 内的非平凡零点，则{' '}
            <InlineMath>{String.raw`1-\rho, \overline{\rho}, 1-\overline{\rho}`}</InlineMath> 亦为零点）。
          </p>
        </PrerequisiteBox>

        <p className="text-slate-700 leading-relaxed my-4">
          在一般代数数域 <InlineMath>{String.raw`K/\mathbb{Q}`}</InlineMath>（第 6 章）中，普通整数环{' '}
          <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 升级为代数整数环{' '}
          <InlineMath>{String.raw`\mathcal{O}_K`}</InlineMath>，素数升级为非零素理想{' '}
          <InlineMath>{String.raw`\mathfrak{p} \subset \mathcal{O}_K`}</InlineMath>，其绝对范数为有限剩域的基数{' '}
          <InlineMath>{String.raw`N\mathfrak{p} = \#(\mathcal{O}_K/\mathfrak{p})`}</InlineMath>。由此得到覆盖全体数域的 Dedekind zeta 函数与推广黎曼猜想：
        </p>

        <TheoremBox
          kind="definition"
          title="Dedekind zeta 函数与推广黎曼猜想（ERH）"
          source="Dedekind (1877) · 经典解析数论"
          badge="classical"
        >
          <p className="mb-2">
            设 <InlineMath>{String.raw`K`}</InlineMath> 为有限次数数域，<InlineMath>{String.raw`\mathcal{O}_K`}</InlineMath> 为其整数环。对{' '}
            <InlineMath>{String.raw`\Re s > 1`}</InlineMath>，定义 Dedekind zeta 函数为遍及非零整理想 <InlineMath>{String.raw`\mathfrak{a}`}</InlineMath> 与非零素理想{' '}
            <InlineMath>{String.raw`\mathfrak{p}`}</InlineMath> 的级数与 Euler 乘积：
          </p>
          <BlockMath>{String.raw`\zeta_K(s) = \sum_{\mathfrak{a}\subset\mathcal{O}_K} \frac{1}{(N\mathfrak{a})^s} = \prod_{\mathfrak{p}} \left(1 - (N\mathfrak{p})^{-s}\right)^{-1}.`}</BlockMath>
          <p className="mt-2">
            <strong>推广黎曼猜想（Extended Riemann Hypothesis, ERH）</strong>断言：对任意数域{' '}
            <InlineMath>{String.raw`K`}</InlineMath>，<InlineMath>{String.raw`\zeta_K(s)`}</InlineMath> 解析延拓后在临界带{' '}
            <InlineMath>{String.raw`0 < \Re s < 1`}</InlineMath> 内的全部非平凡零点均位于临界线{' '}
            <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath> 上。当 <InlineMath>{String.raw`K = \mathbb{Q}`}</InlineMath> 时即为经典黎曼猜想（RH）；由分圆域分解 <InlineMath>{String.raw`\zeta_{\mathbb{Q}(\zeta_q)}(s) = \prod_\chi L(s, \chi)`}</InlineMath> 还可立即推出全体本原 Dirichlet 特征的广义黎曼猜想（GRH）与有限阶 Hecke <InlineMath>{String.raw`L`}</InlineMath>-函数的 ERH。
          </p>
        </TheoremBox>

        <p className="text-slate-700 leading-relaxed my-4">
          为什么解析数论如此执着于零点的实部？答案在于 <strong>von Mangoldt 显式公式（Explicit Formula）</strong>。定义 Chebyshev 素数幂加权计数函数{' '}
          <InlineMath>{String.raw`\psi(x) = \sum_{p^k \le x} \log p`}</InlineMath>（素数定理等价于{' '}
          <InlineMath>{String.raw`\psi(x) \sim x`}</InlineMath>），对非素数幂正实数 <InlineMath>{String.raw`x > 1`}</InlineMath> 有精确恒等式：
        </p>

        <BlockMath>{String.raw`\psi(x) - x = -\sum_{\rho} \frac{x^\rho}{\rho} - \log(2\pi) - \frac{1}{2}\log\!\left(1 - x^{-2}\right),`}</BlockMath>

        <p className="text-slate-700 leading-relaxed my-4">
          其中求和遍及 <InlineMath>{String.raw`\zeta(s)`}</InlineMath> 临界带内的全部非平凡零点{' '}
          <InlineMath>{String.raw`\rho = \beta + i\gamma`}</InlineMath>。注意单个共轭零点对{' '}
          <InlineMath>{String.raw`\rho, \overline{\rho}`}</InlineMath> 贡献一个振幅为{' '}
          <InlineMath>{String.raw`\frac{2}{|\rho|}x^\beta`}</InlineMath>、频率为{' '}
          <InlineMath>{String.raw`\gamma`}</InlineMath> 的对数尺度余弦波：
          <InlineMath>{String.raw`-\frac{2x^\beta}{|\rho|}\cos(\gamma \log x - \arg\rho)`}</InlineMath>。因此：
        </p>

        <ul className="list-disc pl-6 space-y-1.5 text-slate-700 mb-5 text-sm leading-relaxed">
          <li>
            若 ERH 成立（所有 <InlineMath>{String.raw`\beta = 1/2`}</InlineMath>），则归一化误差{' '}
            <InlineMath>{String.raw`(\psi(x) - x)/\sqrt{x}`}</InlineMath> 保持近似有界（精确为{' '}
            <InlineMath>{String.raw`O((\log x)^2)`}</InlineMath>）；
          </li>
          <li>
            一旦存在某个偏离临界线的零点 <InlineMath>{String.raw`\rho_* = \beta_* + i\gamma_*`}</InlineMath>（
            <InlineMath>{String.raw`\beta_* > 1/2`}</InlineMath>），归一化误差就会以指数速度{' '}
            <InlineMath>{String.raw`x^{\beta_* - 1/2}`}</InlineMath> 剧烈膨胀，从而在某些对数窗口上强制制造出显著的<strong>素数分布超额（prime excess）</strong>！
          </li>
        </ul>

        <TheoremBox
          kind="remark"
          title="有限域上的成功先例：Stepanov–Bombieri 证明法为何难以直接搬到数域？"
          source="Stepanov (1969), Bombieri (1974)"
          badge="classical"
        >
          <p className="mb-2">
            对于有限域 <InlineMath>{String.raw`\mathbb{F}_Q`}</InlineMath>（<InlineMath>{String.raw`Q = r^2`}</InlineMath>）上的光滑射影曲线{' '}
            <InlineMath>{String.raw`\mathcal{C}`}</InlineMath>，黎曼猜想（Hasse–Weil 定理{' '}
            <InlineMath>{String.raw`|\#\mathcal{C}(\mathbb{F}_Q) - (Q+1)| \le 2g\sqrt{Q}`}</InlineMath>）早在 1948 年已被 Weil 证明；1974 年 Bombieri 借 Stepanov 思想给出了极为初等的纯代数证明：构造非零辅助函数
          </p>
          <BlockMath>{String.raw`f = \left(\sum_i u_i\, v_i^r\right)^r = \sum_i u_i^r\, v_i^Q.`}</BlockMath>
          <p className="mt-2">
            这一构造完美收割了特征 <InlineMath>{String.raw`p`}</InlineMath> 下 Frobenius 映射的<strong>双重威力</strong>：一方面{' '}
            <InlineMath>{String.raw`v(P)^Q = v(P)`}</InlineMath> 让 <InlineMath>{String.raw`f`}</InlineMath> 在每个{' '}
            <InlineMath>{String.raw`\mathbb{F}_Q`}</InlineMath>-有理点处消没；另一方面二项式恒等式{' '}
            <InlineMath>{String.raw`(u+v)^r = u^r + v^r`}</InlineMath> 自动赋予每个零点高达{' '}
            <InlineMath>{String.raw`r = \sqrt{Q}`}</InlineMath> 的重数，最终把零点总数压制在{' '}
            <InlineMath>{String.raw`O(\sqrt{Q})`}</InlineMath> 误差内。
          </p>
          <p className="mt-2">
            <strong>数域上的经典僵局</strong>：在整数环 <InlineMath>{String.raw`\mathcal{O}_K`}</InlineMath> 上没有全局特征{' '}
            <InlineMath>{String.raw`p`}</InlineMath> 的 Frobenius！传统辅助多项式或 Vandermonde 行列式在每个素数处仅能获得重数{' '}
            <InlineMath>{String.raw`1`}</InlineMath>（只够推出 Mertens 定理），而强行取普通整数的 <InlineMath>{String.raw`m`}</InlineMath> 次幂会使阿基米德分子与有限处分母按同一比例膨胀，净收益完全抵消。
          </p>
        </TheoremBox>

        <ErhExplicitBarrierLab />
      </Section>

      {/* Section 8.2 */}
      <Section
        id="ch8-sec2"
        number="8.2"
        title="分支 A 架构总览：阿代尔张量对决与 DAG 独立性"
        subtitle="以平面中心标记张量取代标量辅助函数，用一条上下界正面夹逼推翻任何离临界线零点"
      >
        <Callout type="bridge" title="架构声明：分支 A（ERH）的严格 DAG 独立性">
          <p>
            审视 <code>openai/math</code> 14 篇核心手稿的精确引用图，一个常被标题误导的关键事实必须写明：
            <strong>
              推广黎曼猜想（Family 384）完全不依赖 Hodge 滤过、云度量、周期单值群（第 10 章），也不依赖 ABC 猜想或 Vojta 猜想（第 9 章）！
            </strong>{' '}
            它直接从共同主干——第 4 章的欧氏张量几何（特别是 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 扩张与半周长律）以及第 7 章的阿代尔张量乘积公式（<code>Adelic Theorem A.1</code>）——独立分叉而出。
          </p>
        </Callout>

        <p className="text-slate-700 leading-relaxed my-4">
          为打破数域上“分子分母同比例膨胀”的僵局，ERH 论文的核心思想是用<strong>放置在二维平面{' '}
          <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 中的中心标记张量（centered label tensor）{' '}
          <InlineMath>{String.raw`T`}</InlineMath></strong> 取代单个辅助整数：在张量世界里，阿基米德高度只受普通和次可加性与欧氏平均宽度约束，而每个变化素数{' '}
          <InlineMath>{String.raw`p`}</InlineMath> 处都可以独立启用局部 Frobenius 与 Dwork 估值斜率！整篇逾 11,800 行的证明收敛为下面五步清晰逻辑链：
        </p>

        <ProofMap title="分支 A（ERH, Family 384）五步核心证明路线图" nodes={ERH_PROOF_NODES} />

        <TheoremBox
          kind="theorem"
          title="ERH 核心对决：算术上界（Theorem 5.5）vs 无条件几何构造（Theorem 5.6）"
          source="ERH Preprint §§4–5, Theorems 5.5 & 5.6 (Family 384)"
          badge="preprint-lean"
        >
          <p className="mb-2">
            固定足够大的完全分裂辅助素数 <InlineMath>{String.raw`q`}</InlineMath> 与主素理想{' '}
            <InlineMath>{String.raw`(\alpha) \mid q`}</InlineMath>，取由 <code>Adelic Theorem A.1</code> 导出的全局泛函{' '}
            <InlineMath>{String.raw`H`}</InlineMath> 与剩域泛函 <InlineMath>{String.raw`J`}</InlineMath>（满足{' '}
            <InlineMath>{String.raw`J(\overline{T}) \le H(T)`}</InlineMath>）。对带有 <InlineMath>{String.raw`n`}</InlineMath> 个输出{' '}
            <InlineMath>{String.raw`y_1,\dots,y_n \in \mathcal{O}_K`}</InlineMath>（高度受限于{' '}
            <InlineMath>{String.raw`m\frac{\log q}{d} + o(\log m)`}</InlineMath>，<InlineMath>{String.raw`m = q^u \asymp X^{1/2-\delta}`}</InlineMath>）及低信号{' '}
            <InlineMath>{String.raw`x_i`}</InlineMath> 的可容许张量族 <InlineMath>{String.raw`T`}</InlineMath>，构造扩张张量{' '}
            <InlineMath>{String.raw`T^+`}</InlineMath>（在点 <InlineMath>{String.raw`V_i`}</InlineMath> 添上{' '}
            <InlineMath>{String.raw`x_i \bmod \alpha`}</InlineMath>，并在点 <InlineMath>{String.raw`D/100`}</InlineMath> 添上<strong>精确</strong>输出标签{' '}
            <InlineMath>{String.raw`y`}</InlineMath>——即使在 <InlineMath>{String.raw`\mathbb{F}_q`}</InlineMath> 上计算{' '}
            <InlineMath>{String.raw`J`}</InlineMath>，不同的 <InlineMath>{String.raw`\mathcal{O}_K`}</InlineMath> 输出值仍保持互异基向量！），定义<strong>每输出超额量</strong>：
          </p>
          <BlockMath>{String.raw`e(T) \;=\; \frac{J(T^+) - H(T) - \mathcal{B}_{\mathrm{low}}}{n}.`}</BlockMath>
          <p className="mt-2 mb-2">
            令额外 <InlineMath>{String.raw`q`}</InlineMath>-进位数 <InlineMath>{String.raw`A = \lfloor\sqrt{\log m}\rfloor`}</InlineMath>、几何常数{' '}
            <InlineMath>{String.raw`\Delta = \frac{1}{2}\int_2^3 \frac{dt}{(1+t^2)^{3/2}} > 0`}</InlineMath>。对同一对{' '}
            <InlineMath>{String.raw`(H, J)`}</InlineMath> 与同一可容许族，论文证明两条迎面相撞的不等式：
          </p>
          <BlockMath>{String.raw`\underbrace{\frac{\Delta \log q}{100}\,A - o(A)}_{\text{Theorem 5.6（无条件几何构造）}} \;\le\; e(T) \;\le\; \underbrace{o(1)}_{\text{Theorem 5.5（由离临界线零点推出）}}.`}</BlockMath>
          <p className="mt-2">
            当尺度 <InlineMath>{String.raw`X \to \infty`}</InlineMath> 时 <InlineMath>{String.raw`A \to \infty`}</InlineMath>，左端发散至{' '}
            <InlineMath>{String.raw`+\infty`}</InlineMath> 而右端趋于 <InlineMath>{String.raw`0`}</InlineMath>，矛盾！故临界带内不存在{' '}
            <InlineMath>{String.raw`\beta_* > 1/2`}</InlineMath> 的零点；由函数方程对称性，一切非平凡零点必落在{' '}
            <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath> 上。
          </p>
        </TheoremBox>
      </Section>

      {/* Section 8.3 */}
      <Section
        id="ch8-sec3"
        number="8.3"
        title="上界侧核心机制：Bose 压、Dwork 分裂函数与 Re s = 1/2 激活阈值"
        subtitle="剖析离临界线零点如何经由局部 p-进估值斜率与三阶段传感器将超额量压至 o(1)"
      >
        <p className="text-slate-700 leading-relaxed mb-4">
          检验任何声称证明黎曼猜想的路线，第一道试金石就是：<strong>为什么它不能把零点推过{' '}
          <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath>？</strong> 如果一套论证对{' '}
          <InlineMath>{String.raw`\beta_* = 0.49`}</InlineMath> 同样适用，那它一定暗藏致命漏洞。在 ERH 论文的第 11–12 节中，这一阈值并非事后补丁，而是由阿基米德二次预算与素数尺度{' '}
          <InlineMath>{String.raw`X`}</InlineMath> 的硬比值精确锁死的：
        </p>

        <GuidedProof
          title="分步推导：激活不等式为何精确止步于 Re s = 1/2？"
          subtitle="沿着 Theorem 11.2 的定量平衡，逐步看清可行指数窗口 (1 − β*, 1/2) 的诞生与闭合"
          steps={BARRIER_GUIDED_STEPS}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            <h4 className="text-sm font-bold text-slate-900">1. 对称代数 Bose 压与二次解耦恒等式</h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              第 4 章的欧氏张量几何使用外代数（反对易子限制每个指标的幂次至多为 1）。为了给每个变化素数{' '}
              <InlineMath>{String.raw`p`}</InlineMath> 注入高达 <InlineMath>{String.raw`m`}</InlineMath> 重的幂次标签，论文第 7 章转向形式幂级数对称代数，建立<strong>Bose 压（<code>Theorem 7.8</code>）</strong>与动量平面{' '}
              <InlineMath>{String.raw`P = (s, r)`}</InlineMath> 掩膜定理（<code>Theorem 7.12</code>），迫使张量乘积将水平动量均匀分配给各个因子。
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              为使两个带标签因子的乘积获得<strong>可加的标签重数 <InlineMath>{String.raw`a + b`}</InlineMath></strong>，第 9 节引入配对辅助行{' '}
              <InlineMath>{String.raw`u, v`}</InlineMath> 与指数权重 <InlineMath>{String.raw`e(-uv)`}</InlineMath>，利用精确的二次解耦恒等式：
            </p>
            <BlockMath>{String.raw`-(u - S^a x)(v - S^b y\eta) + S^{a+b}xy\eta \;=\; -uv + S^a xv + S^b y\eta u,`}</BlockMath>
            <p className="text-xs text-slate-600">
              把双线性乘积相位彻底拆解为单因子相位，从而证明标签压不等式（<code>Theorem 9.2</code>）。
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            <h4 className="text-sm font-bold text-slate-900">2. Dwork 分裂函数与精确斜率 d_p = (p−1)/p²</h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              在未分歧素数 <InlineMath>{String.raw`p`}</InlineMath> 处的局部域中取满足{' '}
              <InlineMath>{String.raw`\pi^{p-1} = -p`}</InlineMath> 的参数 <InlineMath>{String.raw`\pi`}</InlineMath>，利用 Artin–Hasse 指数{' '}
              <InlineMath>{String.raw`E_p(t) = \exp\!\bigl(\sum_{j\ge 0} t^{p^j}/p^j\bigr)`}</InlineMath> 构造 <strong>Dwork 分裂函数</strong>：
            </p>
            <BlockMath>{String.raw`e(Z - Z^p) \;=\; E_p(\pi Z)\prod_{j\ge 2} \exp\!\left(-\frac{(\pi Z)^{p^j}}{p^j}\right).`}</BlockMath>
            <p className="text-xs text-slate-700 leading-relaxed">
              由于 <InlineMath>{String.raw`E_p(\pi Z)`}</InlineMath> 在 <InlineMath>{String.raw`\mathbb{Z}_p[\pi]`}</InlineMath> 上整系数收敛，乘积主导项落在{' '}
              <InlineMath>{String.raw`j = 2`}</InlineMath>（<InlineMath>{String.raw`k`}</InlineMath> 次展开项的次数为 <InlineMath>{String.raw`kp^2`}</InlineMath>，且 <InlineMath>{String.raw`v_p(k!)\le \frac{k}{p-1}`}</InlineMath>），其精确每阶 <InlineMath>{String.raw`p`}</InlineMath>-进估值斜率为{' '}
              <InlineMath>{String.raw`\frac{1}{p^2}\!\left(p^2\cdot\frac{1}{p-1} - 2 - \frac{1}{p-1}\right) = \frac{p-1}{p^2} = d_p`}</InlineMath>！每个标签在特征零侧将分数压低{' '}
              <InlineMath>{String.raw`d_p \log p`}</InlineMath>，完美对接显式公式中的素数超额加权和。
            </p>
          </div>
        </div>

        <Callout type="rigor" title="三阶段传感器级联与特征零 Bini 提取（Section 12）">
          <p className="text-sm leading-relaxed">
            激活不等式驱动一条三阶段传感器级联：<strong>第 1 阶段</strong>利用假想零点提供的素数超额把深度推进至{' '}
            <InlineMath>{String.raw`1/2`}</InlineMath>（全篇唯一使用反设零点之处）；<strong>第 2 阶段</strong>凭借第 1 阶段核心已经赚到的{' '}
            <InlineMath>{String.raw`\gg \log m`}</InlineMath> 增益，仅用普通无条件 Chebotarev 密度定理即可将尺度压至任意小；<strong>第 3 阶段</strong>用{' '}
            <InlineMath>{String.raw`O(m^2)`}</InlineMath> 批覆盖辅助大素数 <InlineMath>{String.raw`\ell`}</InlineMath>（
            <InlineMath>{String.raw`\log\ell \asymp m^2`}</InlineMath>）的模 <InlineMath>{String.raw`\ell^{\mathbb{Z}}`}</InlineMath> 全射线。最后，引入独立催化剂标签在<strong>特征零</strong>用 Bini 边界插值把精确输出{' '}
            <InlineMath>{String.raw`y`}</InlineMath> 完整提取到 <InlineMath>{String.raw`D/100`}</InlineMath>，直到<strong>最后一步</strong>才约化至{' '}
            <InlineMath>{String.raw`(\alpha)`}</InlineMath>，导出 <InlineMath>{String.raw`J(T^+) \le H(T) + \mathcal{B}_{\mathrm{low}} + o(n)`}</InlineMath>！
          </p>
        </Callout>
      </Section>

      {/* Section 8.4 */}
      <Section
        id="ch8-sec4"
        number="8.4"
        title="下界侧无条件几何构造：CAT(0) 双页反射与双素数辅助垫"
        subtitle="不依赖任何零点假设，硬生生把 A = ⌊√(log m)⌋ 个额外 q-进位藏进中心标记张量并被剩域泛函 J 完整读出"
      >
        <p className="text-slate-700 leading-relaxed mb-4">
          现在把视角翻到对决的另一侧（<code>Theorem 5.6</code>）：我们必须在<strong>完全无条件</strong>的前提下，构造出一个满足全部高度预算与标签测试的可容许张量族{' '}
          <InlineMath>{String.raw`T`}</InlineMath>，使其隐藏的额外位数{' '}
          <InlineMath>{String.raw`A = \lfloor\sqrt{\log m}\rfloor`}</InlineMath> 能在{' '}
          <InlineMath>{String.raw`J(T^+)`}</InlineMath> 中净赚正比于 <InlineMath>{String.raw`A \log q`}</InlineMath> 的超额熵。论文将{' '}
          <InlineMath>{String.raw`N = \lfloor m^{1+2\xi}\rfloor`}</InlineMath> 个补偿数字 <InlineMath>{String.raw`z_j`}</InlineMath> 劈成低位（
          <InlineMath>{String.raw`j < N/2`}</InlineMath>）与高位（<InlineMath>{String.raw`j \ge N/2`}</InlineMath>）两段，分别配备了两台结构截然不同的精密装置：
        </p>

        <TheoremBox
          kind="theorem"
          title="镜像界（Theorem 16.1）：随机置换触发的 CAT(0) 双页等距反射"
          source="ERH Preprint Part V, §§15–18, Theorem 16.1"
          badge="preprint-raw"
        >
          <p className="mb-2">
            将 <InlineMath>{String.raw`n`}</InlineMath> 个独立 <InlineMath>{String.raw`q`}</InlineMath>-进制标签{' '}
            <InlineMath>{String.raw`Y`}</InlineMath> 放置在包含 <InlineMath>{String.raw`O=(0,0)`}</InlineMath> 的上半平面集合{' '}
            <InlineMath>{String.raw`K_1`}</InlineMath> 上，将均匀随机置换{' '}
            <InlineMath>{String.raw`\pi \in S_n`}</InlineMath> 放置在包含实轴区间 <InlineMath>{String.raw`[-T, T]`}</InlineMath>（<InlineMath>{String.raw`T > 1`}</InlineMath>）的下半平面集合{' '}
            <InlineMath>{String.raw`S`}</InlineMath> 上，并在点 <InlineMath>{String.raw`V = (-1, 1)`}</InlineMath> 处揭示置换后的标签{' '}
            <InlineMath>{String.raw`b = \pi Y`}</InlineMath>。设增量{' '}
            <InlineMath>{String.raw`C_n = J(Y, \pi, b) - W(K_1)n\log q - W(S)\log(n!)`}</InlineMath>，则对任意 <InlineMath>{String.raw`T > 1`}</InlineMath>：
          </p>
          <BlockMath>{String.raw`\lim_{n\to\infty}\frac{C_n}{n\log q} \;\ge\; \frac{1}{2}\!\left(\sqrt{2} - \frac{T+1}{\sqrt{T^2+1}}\right) \;>\; 0.`}</BlockMath>
          <p className="mt-2">
            <strong>几何本质</strong>：把持有 <InlineMath>{String.raw`Y`}</InlineMath> 与持有{' '}
            <InlineMath>{String.raw`\pi Y`}</InlineMath> 的两张 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 沿铰链{' '}
            <InlineMath>{String.raw`S \supset [-T,T]`}</InlineMath> 粘合，并置入第 4 章的完备测地{' '}
            <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 谱扩张空间中。Hall 婚姻匹配 + Strassen 分离强制两页上点{' '}
            <InlineMath>{String.raw`P_1=(0,1)`}</InlineMath> 与 <InlineMath>{String.raw`P_2=(0,1)`}</InlineMath> 之间的导线长度恰好达到极限{' '}
            <InlineMath>{String.raw`2`}</InlineMath>（即 <InlineMath>{String.raw`2\sin(\phi/2) = 2 \implies \phi = 180^\circ`}</InlineMath>），从而迫使两张上半平面沿{' '}
            <InlineMath>{String.raw`x`}</InlineMath> 轴<strong>等距展开成整条带 <InlineMath>{String.raw`I \times \mathbb{R}`}</InlineMath></strong>！第 2 页的{' '}
            <InlineMath>{String.raw`V=(-1,1)`}</InlineMath> 被反射至镜像点 <InlineMath>{String.raw`V'=(-1,-1)`}</InlineMath>，仅考察三点{' '}
            <InlineMath>{String.raw`\{O, P_1, V'\}`}</InlineMath> 就比折叠态净赚精确的半周长增益{' '}
            <InlineMath>{String.raw`\frac{\sqrt{5}-1}{2}`}</InlineMath>！再配合过滤幂次电路（<code>Theorem 17.1</code>, <code>Prop 18.3</code>），低位数字几乎无损地收获全部反射熵。
          </p>
        </TheoremBox>

        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 my-5 space-y-2 text-sm text-slate-700 leading-relaxed">
          <h4 className="font-bold text-slate-900">
            高位数字（<InlineMath>{String.raw`j \ge N/2`}</InlineMath>）：角时钟、Atkinson 分解与双素数辅助垫{' '}
            <InlineMath>{String.raw`L_A = \gamma b + A`}</InlineMath>
          </h4>
          <p>
            对于高位数字，若照搬低位做 <InlineMath>{String.raw`m`}</InlineMath> 次过滤幂，阿基米德进位会立刻爆表。论文第 19–20 节因此先只做{' '}
            <InlineMath>{String.raw`q`}</InlineMath> 次幂构造“高种子”，再利用<strong>角位移时钟</strong>{' '}
            <InlineMath>{String.raw`t(P) = s(P)/\ell(P)`}</InlineMath> 实施有序幂零 Atkinson 分解（<code>Lemma 19.1</code>）和比特幂等恒等式{' '}
            <InlineMath>{String.raw`M^2 = M`}</InlineMath>（<code>Lemma 19.3</code>），随后引入独立{' '}
            <InlineMath>{String.raw`q`}</InlineMath>-进制辅助<strong>垫（pad）</strong>{' '}
            <InlineMath>{String.raw`A`}</InlineMath> 与高幂乘子 <InlineMath>{String.raw`\gamma = \beta_{r_0}`}</InlineMath>（生成{' '}
            <InlineMath>{String.raw`(\alpha)`}</InlineMath> 的高次幂），定义低信号{' '}
            <InlineMath>{String.raw`L_A = \gamma b + A`}</InlineMath> 并在快窗口槽位中代入恒等式：
          </p>
          <BlockMath>{String.raw`b \;=\; \frac{L_A}{\gamma} - \frac{A}{\gamma}.`}</BlockMath>
          <p>
            这一步在两类素数处同时演出截然相反、却恰好互补的代数效应：在一切测试素数{' '}
            <InlineMath>{String.raw`p \neq q`}</InlineMath> 处 <InlineMath>{String.raw`\gamma`}</InlineMath> 可逆，含{' '}
            <InlineMath>{String.raw`k < m`}</InlineMath> 个垫的项保留满额标签 <InlineMath>{String.raw`m`}</InlineMath>，而减去的{' '}
            <InlineMath>{String.raw`k \ge m`}</InlineMath> 高垫修正项因因子 <InlineMath>{String.raw`|\sigma(\gamma)|^{-k}`}</InlineMath> 呈指数衰减从而彻底消除进位爆炸；反过来，在特殊素理想{' '}
            <InlineMath>{String.raw`(\alpha) \mid q`}</InlineMath> 处 <InlineMath>{String.raw`\gamma \equiv 0 \pmod{\alpha}`}</InlineMath>，导致{' '}
            <InlineMath>{String.raw`L_A \equiv A \pmod{\alpha}`}</InlineMath> 完整暴露出垫{' '}
            <InlineMath>{String.raw`A`}</InlineMath>，凭借 <code>Lemma 20.4</code> 的角位移上界，凡含{' '}
            <InlineMath>{String.raw`k \ge 1`}</InlineMath> 个垫槽的项瞬间触发 <code>Lemma 19.2</code> 单槽消去，使整个修正窗口在{' '}
            <InlineMath>{String.raw`J`}</InlineMath> 下模 <InlineMath>{String.raw`\alpha^N`}</InlineMath> 免费归零！最后经三块复用汇总（Section 14），净赚{' '}
            <InlineMath>{String.raw`A`}</InlineMath> 个额外 <InlineMath>{String.raw`q`}</InlineMath>-进位，完成{' '}
            <code>Theorem 5.6</code>！
          </p>
        </div>

        <ErhReflectionPadLab />
      </Section>

      {/* Section 8.5 */}
      <Section
        id="ch8-sec5"
        number="8.5"
        title="形式化覆盖边界（Family 384）与本章练习"
        subtitle="严格核对 Lean 4 Comparator 已检陈述与未覆盖的 Artin 临界线极点边界"
      >
        <Callout type="warning" title="Family 384（384.md）Lean 4 形式化范围与明确边界">
          <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed">
            <li>
              <strong>Lean 4 Comparator 已验证顶层命题（<code>ExtendedRiemannHypothesis</code> 631 个文件）</strong>：
              (1) 全体数域 <InlineMath>{String.raw`K`}</InlineMath> 的 Dedekind <InlineMath>{String.raw`\zeta_K(s)`}</InlineMath> 在开临界带{' '}
              <InlineMath>{String.raw`0 < \Re s < 1`}</InlineMath> 内的全部零点满足 <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath>；
              (2) 经典黎曼猜想（RH）与全体本原 Dirichlet 特征的广义黎曼猜想（GRH）；
              (3) 有限阶 Hecke 特征 <InlineMath>{String.raw`L`}</InlineMath>-函数在开临界带内全纯且零点全在临界线上；
              (4) 有限 Galois 群有限维复表示的 Artin <InlineMath>{String.raw`L`}</InlineMath>-函数之亚纯延拓，在开临界带内的零点与极点均位于临界线上（上述 Hecke 与 Artin 陈述均允许省略任意有限个 Euler 因子）。
            </li>
            <li>
              <strong>明确未解决 / 未排除边界</strong>：正如论文正文与 <code>384.md</code> 所如实声明，该证明<strong>并不排除 Artin <InlineMath>{String.raw`L`}</InlineMath>-函数恰好在临界线 <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath> 上出现极点</strong>（Artin 全纯猜想在临界线上依然开放！）。同时，整篇手稿作为原始研究数据，其完整人类同行评议仍在进行中。
            </li>
          </ul>
        </Callout>

        <div className="space-y-4 mt-6">
          <ExerciseCard
            id="ex-8-1"
            number={1}
            difficulty="basic"
            title="Euler 乘积的无零点区与显式公式振荡阶"
            prompt={
              <p>
                利用实部 <InlineMath>{String.raw`\Re s > 1`}</InlineMath> 时的 Euler 乘积{' '}
                <InlineMath>{String.raw`\zeta(s) = \prod_p (1 - p^{-s})^{-1}`}</InlineMath> 说明为何{' '}
                <InlineMath>{String.raw`\zeta(s)`}</InlineMath> 在 <InlineMath>{String.raw`\Re s > 1`}</InlineMath> 无零点；若存在唯一一对偏离临界线的零点{' '}
                <InlineMath>{String.raw`\rho_* = 0.75 \pm 14i`}</InlineMath>，估计在{' '}
                <InlineMath>{String.raw`x = 10^{12}`}</InlineMath> 处它对归一化误差{' '}
                <InlineMath>{String.raw`(\psi(x)-x)/\sqrt{x}`}</InlineMath> 贡献的振幅量级。
              </p>
            }
            hint={
              <p>
                对绝对收敛无穷乘积 <InlineMath>{String.raw`\prod_p (1 - a_p)`}</InlineMath>（这里{' '}
                <InlineMath>{String.raw`\sum_p |p^{-s}| \le \sum_{n\ge 2} n^{-\Re s} < \infty`}</InlineMath>），当且仅当某因子为零时乘积为零；振幅公式为{' '}
                <InlineMath>{String.raw`\frac{2}{|\rho_*|}x^{\beta_* - 1/2}`}</InlineMath>。
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  1. 设 <InlineMath>{String.raw`\sigma = \Re s > 1`}</InlineMath>。因为{' '}
                  <InlineMath>{String.raw`|p^{-s}| = p^{-\sigma} \le 2^{-\sigma} < 1`}</InlineMath>，每一项{' '}
                  <InlineMath>{String.raw`1 - p^{-s} \neq 0`}</InlineMath>；又因{' '}
                  <InlineMath>{String.raw`\sum_p |p^{-s}| < \sum_{n=1}^\infty n^{-\sigma} < \infty`}</InlineMath>，无穷乘积{' '}
                  <InlineMath>{String.raw`\prod_p (1 - p^{-s})`}</InlineMath> 绝对收敛至非零复数，故其倒数{' '}
                  <InlineMath>{String.raw`\zeta(s)`}</InlineMath> 在 <InlineMath>{String.raw`\Re s > 1`}</InlineMath> 内处处非零。
                </p>
                <p>
                  2. 对 <InlineMath>{String.raw`\rho_* = 0.75 + 14i`}</InlineMath>，有{' '}
                  <InlineMath>{String.raw`|\rho_*| = \sqrt{0.75^2 + 14^2} \approx 14.02`}</InlineMath>，且{' '}
                  <InlineMath>{String.raw`\beta_* - 1/2 = 0.25`}</InlineMath>。在{' '}
                  <InlineMath>{String.raw`x = 10^{12}`}</InlineMath> 处，振幅为：
                </p>
                <BlockMath>{String.raw`\frac{2}{|\rho_*|}\,x^{0.25} \approx \frac{2}{14.02} \times 10^3 \approx 142.6,`}</BlockMath>
                <p>
                  远远压倒临界线上全部已知零点贡献的 <InlineMath>{String.raw`O(1)`}</InlineMath> 基线波动。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-8-2"
            number={2}
            difficulty="intermediate"
            title="精确计算激活不等式的可行参数区间"
            prompt={
              <p>
                设假想零点实部为 <InlineMath>{String.raw`\beta_* = 0.62`}</InlineMath>，安全余量参数{' '}
                <InlineMath>{String.raw`\xi = 10^{-3}`}</InlineMath>。写出使素数超额{' '}
                <InlineMath>{String.raw`X^{\beta_*-1} > m^{-1+\xi}`}</InlineMath> 与激活噪声消没{' '}
                <InlineMath>{String.raw`m^{2+60\xi}/X \to 0`}</InlineMath> 同时成立的尺度指数{' '}
                <InlineMath>{String.raw`\theta = \log m / \log X`}</InlineMath> 之精确开区间，并解释当{' '}
                <InlineMath>{String.raw`\beta_* = 0.50`}</InlineMath> 时该区间发生什么变化。
              </p>
            }
            hint={
              <p>
                把两道不等式改写为 <InlineMath>{String.raw`X`}</InlineMath> 的指数比较：
                <InlineMath>{String.raw`\theta(1-\xi) > 1 - \beta_*`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`\theta(2+60\xi) < 1`}</InlineMath>。
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  由 <InlineMath>{String.raw`m = X^\theta`}</InlineMath>，第一条件化为{' '}
                  <InlineMath>{String.raw`\theta > \frac{1 - 0.62}{1 - 0.001} = \frac{0.38}{0.999} \approx 0.38038`}</InlineMath>；
                  第二条件化为{' '}
                  <InlineMath>{String.raw`\theta < \frac{1}{2 + 0.06} = \frac{1}{2.06} \approx 0.48544`}</InlineMath>。
                </p>
                <p>
                  故可行区间为 <InlineMath>{String.raw`\theta \in (0.3804,\; 0.4854)`}</InlineMath>，宽度大于{' '}
                  <InlineMath>{String.raw`0.105`}</InlineMath>（非空！）。而当{' '}
                  <InlineMath>{String.raw`\beta_* = 0.50`}</InlineMath> 时，对任意{' '}
                  <InlineMath>{String.raw`\xi \ge 0`}</InlineMath> 均有{' '}
                  <InlineMath>{String.raw`\frac{0.50}{1-\xi} \ge \frac{1}{2} \ge \frac{1}{2+60\xi}`}</InlineMath>，左端点反超右端点，可行区间严格为空集{' '}
                  <InlineMath>{String.raw`\varnothing`}</InlineMath>！
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-8-3"
            number={3}
            difficulty="challenge"
            title="验证 CAT(0) 双页反射的精确半周长增益 (√5 − 1)/2"
            prompt={
              <p>
                在 <InlineMath>{String.raw`\mathbb{R}^3`}</InlineMath> 中考虑两张沿 <InlineMath>{String.raw`x`}</InlineMath> 轴粘合的半平面：第 1 页含点{' '}
                <InlineMath>{String.raw`O=(0,0,0),\, P_1=(0,1,0)`}</InlineMath>，第 2 页绕 <InlineMath>{String.raw`x`}</InlineMath> 轴旋转二面角{' '}
                <InlineMath>{String.raw`\phi \in [0,\pi]`}</InlineMath>，使得点 <InlineMath>{String.raw`(-1,1)`}</InlineMath> 落于{' '}
                <InlineMath>{String.raw`V_2(\phi) = (-1, \cos\phi, \sin\phi)`}</InlineMath>，点 <InlineMath>{String.raw`(0,1)`}</InlineMath> 落于{' '}
                <InlineMath>{String.raw`P_2(\phi) = (0, \cos\phi, \sin\phi)`}</InlineMath>。证明：
                (1) <InlineMath>{String.raw`|P_1P_2(\phi)| = 2\sin(\phi/2)`}</InlineMath>，故{' '}
                <InlineMath>{String.raw`|P_1P_2| = 2 \iff \phi = \pi`}</InlineMath>；
                (2) 在平面展平后的三角形 <InlineMath>{String.raw`\triangle O P_1 V_2(\phi)`}</InlineMath> 中，半周长相对折叠态{' '}
                <InlineMath>{String.raw`\phi=0`}</InlineMath> 的增量为{' '}
                <InlineMath>{String.raw`\Delta W(\phi) = \frac{\sqrt{3-2\cos\phi}-1}{2}`}</InlineMath>，并在{' '}
                <InlineMath>{String.raw`\phi=\pi`}</InlineMath> 处精确等于 <InlineMath>{String.raw`\frac{\sqrt{5}-1}{2}`}</InlineMath>。
              </p>
            }
            hint={
              <p>
                直接用欧氏距离公式计算 <InlineMath>{String.raw`|P_1 P_2(\phi)|`}</InlineMath> 与三角形三边{' '}
                <InlineMath>{String.raw`|OP_1|, |OV_2(\phi)|, |P_1V_2(\phi)|`}</InlineMath> 的长度，注意前两条边长与{' '}
                <InlineMath>{String.raw`\phi`}</InlineMath> 无关！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  (1) 计算欧氏距离：
                </p>
                <BlockMath>{String.raw`|P_1 P_2(\phi)| = \sqrt{(1 - \cos\phi)^2 + \sin^2\phi} = \sqrt{2 - 2\cos\phi} = \sqrt{4\sin^2(\phi/2)} = 2\sin(\phi/2).`}</BlockMath>
                <p>
                  由于 <InlineMath>{String.raw`\phi \in [0,\pi]`}</InlineMath>，<InlineMath>{String.raw`2\sin(\phi/2) = 2`}</InlineMath> 仅在{' '}
                  <InlineMath>{String.raw`\phi = \pi`}</InlineMath>（<InlineMath>{String.raw`180^\circ`}</InlineMath>）处取得，此时第 2 页平铺至下半平面，
                  <InlineMath>{String.raw`V_2(\pi) = (-1,-1,0) = V'`}</InlineMath>。
                </p>
                <p>
                  (2) 对任意 <InlineMath>{String.raw`\phi`}</InlineMath>，有 <InlineMath>{String.raw`|OP_1| = 1`}</InlineMath> 且{' '}
                  <InlineMath>{String.raw`|OV_2(\phi)| = \sqrt{(-1)^2 + \cos^2\phi + \sin^2\phi} = \sqrt{2}`}</InlineMath> 均恒定不变；唯一变化的跨页边长为：
                </p>
                <BlockMath>{String.raw`|P_1 V_2(\phi)| = \sqrt{(-1-0)^2 + (\cos\phi - 1)^2 + \sin^2\phi} = \sqrt{3 - 2\cos\phi}.`}</BlockMath>
                <p>
                  因此半周长增量为：
                </p>
                <BlockMath>{String.raw`\Delta W(\phi) = \frac{1 + \sqrt{2} + \sqrt{3-2\cos\phi}}{2} - \frac{1 + \sqrt{2} + 1}{2} = \frac{\sqrt{3-2\cos\phi} - 1}{2}.`}</BlockMath>
                <p>
                  代入 <InlineMath>{String.raw`\phi = \pi`}</InlineMath>（<InlineMath>{String.raw`\cos\pi = -1`}</InlineMath>），即得精确增益{' '}
                  <InlineMath>{String.raw`\frac{\sqrt{5}-1}{2}`}</InlineMath>。
                </p>
              </div>
            }
          />
        </div>

        <ChapterTakeaway
          points={[
            '经典解析数论的显式公式将任何偏离临界线 β* > 1/2 的零点转化为素数计数误差的 x^{β*-1/2} 振荡与区间素数超额；有限域 Stepanov–Bombieri 方法因缺乏全局 Frobenius 而难以直接移植至数域。',
            '分支 A（ERH, Family 384）严格独立于 Hodge 滤过与 ABC/Vojta，仅由欧氏张量几何与 Adelic Theorem A.1 驱动，通过每输出超额量 e(T) 的双向夹逼（Theorem 5.5 上界 o(1) vs Theorem 5.6 无条件几何下界 Ω(A)）导出矛盾。',
            '阿基米德二次预算 U ≤ n m^{2+60ξ} 经激活不等式除以素数尺度 X 后，精准形成可行窗口 (1 − β*, 1/2)，从结构内部解释了为何证明精确止步于 Re s = 1/2。',
            '无条件几何构造依靠 CAT(0) 双页等距展开反射（Theorem 16.1）处理低位数字，依靠双素数辅助垫 LA = γb + A 处理高位数字；Lean Comparator（384.md）已检全部数域 ERH、GRH 与 Hecke/Artin 位置，但不排除 Artin L-函数在 Re s = 1/2 上的极点。',
          ]}
          nextHint="第 9 章将转向完全独立的分支 B——看 Adelic Theorem A.1 如何携手双权 Witt 射流与四点梯形，攻克 abc 猜想、有效截断 Vojta 猜想与强 Bombieri–Lang 猜想。"
        />
      </Section>
    </ChapterLayout>
  );
}
