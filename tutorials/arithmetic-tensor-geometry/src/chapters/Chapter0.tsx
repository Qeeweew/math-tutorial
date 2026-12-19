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
import { LinearAlgebraSvdLab } from '../labs/LinearAlgebraSvdLab';
import { FieldsExteriorLab } from '../labs/FieldsExteriorLab';

const RANK_NULLITY_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：为核空间 ker(T) 取定一组基',
    claim: (
      <>
        设 <InlineMath>{String.raw`\dim V = n`}</InlineMath>，线性映射{' '}
        <InlineMath>{String.raw`T: V \to W`}</InlineMath> 的核{' '}
        <InlineMath>{String.raw`\ker(T) = \{v \in V \mid T(v) = 0\}`}</InlineMath> 是{' '}
        <InlineMath>{String.raw`V`}</InlineMath> 的子空间。设{' '}
        <InlineMath>{String.raw`k := \dim\ker(T)`}</InlineMath>，并任取{' '}
        <InlineMath>{String.raw`\ker(T)`}</InlineMath> 的一组基{' '}
        <InlineMath>{String.raw`\{u_1, \dots, u_k\}`}</InlineMath>（若{' '}
        <InlineMath>{String.raw`k=0`}</InlineMath> 则取空集）。
      </>
    ),
    formula: String.raw`\ker(T) = \operatorname{span}\{u_1, \dots, u_k\}, \qquad T(u_1) = \dots = T(u_k) = 0.`,
    reason: (
      <>
        有限维空间的子空间必为有限维，且 <InlineMath>{String.raw`0 \le k \le n`}</InlineMath>。把「被{' '}
        <InlineMath>{String.raw`T`}</InlineMath> 映为零的方向」先单独分离出来，是构造整个证明的关键起点。
      </>
    ),
  },
  {
    label: '步骤 2：将核的基扩充为整个定义域 V 的一组基',
    claim: (
      <>
        令 <InlineMath>{String.raw`r := n - k`}</InlineMath>。由基扩充定理，存在向量{' '}
        <InlineMath>{String.raw`w_1, \dots, w_r \in V`}</InlineMath>，使得合集{' '}
        <InlineMath>{String.raw`\{u_1, \dots, u_k, w_1, \dots, w_r\}`}</InlineMath> 构成{' '}
        <InlineMath>{String.raw`V`}</InlineMath> 的一组基。
      </>
    ),
    formula: String.raw`V = \operatorname{span}\{u_1, \dots, u_k, w_1, \dots, w_r\}, \qquad k + r = \dim V = n.`,
    reason: (
      <>
        任何线性无关组都可以逐个添加不在当前张成子空间内的向量，直到扩充成{' '}
        <InlineMath>{String.raw`V`}</InlineMath> 的一组基。我们要证明：这{' '}
        <InlineMath>{String.raw`r`}</InlineMath> 个新基向量的像{' '}
        <InlineMath>{String.raw`\{T(w_1), \dots, T(w_r)\}`}</InlineMath> 恰好构成{' '}
        <InlineMath>{String.raw`\operatorname{im}(T)`}</InlineMath> 的一组基！
      </>
    ),
  },
  {
    label: '步骤 3：证明 {T(w₁), …, T(wᵣ)} 张成整个像空间 im(T)',
    claim: (
      <>
        对任意 <InlineMath>{String.raw`y \in \operatorname{im}(T)`}</InlineMath>，存在{' '}
        <InlineMath>{String.raw`v \in V`}</InlineMath> 使 <InlineMath>{String.raw`y = T(v)`}</InlineMath>。将{' '}
        <InlineMath>{String.raw`v`}</InlineMath> 在步骤 2 的基下展开，作用{' '}
        <InlineMath>{String.raw`T`}</InlineMath> 后核部分自动消失。
      </>
    ),
    formula: String.raw`v = \sum_{i=1}^k a_i u_i + \sum_{j=1}^r b_j w_j \;\Longrightarrow\; y = T(v) = \sum_{i=1}^k a_i \underbrace{T(u_i)}_{=0} + \sum_{j=1}^r b_j T(w_j) = \sum_{j=1}^r b_j T(w_j).`,
    reason: (
      <>
        由线性映射的保加法与保数乘性质，所有 <InlineMath>{String.raw`T(u_i)`}</InlineMath> 均为零，从而{' '}
        <InlineMath>{String.raw`\operatorname{im}(T) \subseteq \operatorname{span}\{T(w_1), \dots, T(w_r)\}`}</InlineMath>；反向包含显然成立。
      </>
    ),
  },
  {
    label: '步骤 4：证明 {T(w₁), …, T(wᵣ)} 线性无关并得出维数守恒',
    claim: (
      <>
        设存在标量 <InlineMath>{String.raw`c_1, \dots, c_r \in k`}</InlineMath> 满足{' '}
        <InlineMath>{String.raw`\sum_{j=1}^r c_j T(w_j) = 0`}</InlineMath>。利用线性性将{' '}
        <InlineMath>{String.raw`T`}</InlineMath> 提到最外层，立刻把线性组合拉回{' '}
        <InlineMath>{String.raw`\ker(T)`}</InlineMath>！
      </>
    ),
    formula: String.raw`T\!\left(\sum_{j=1}^r c_j w_j\right) = 0 \;\Longrightarrow\; \sum_{j=1}^r c_j w_j \in \ker(T) = \operatorname{span}\{u_1, \dots, u_k\}.`,
    reason: (
      <>
        因此存在 <InlineMath>{String.raw`d_1, \dots, d_k \in k`}</InlineMath> 使{' '}
        <InlineMath>{String.raw`\sum_{j=1}^r c_j w_j - \sum_{i=1}^k d_i u_i = 0`}</InlineMath>。但{' '}
        <InlineMath>{String.raw`\{u_1,\dots,u_k,w_1,\dots,w_r\}`}</InlineMath> 是{' '}
        <InlineMath>{String.raw`V`}</InlineMath> 的基（线性无关），故必有{' '}
        <InlineMath>{String.raw`c_1 = \dots = c_r = 0`}</InlineMath>！由此{' '}
        <InlineMath>{String.raw`\dim\operatorname{im}(T) = r = n - k`}</InlineMath>，即{' '}
        <InlineMath>{String.raw`\dim\ker(T) + \dim\operatorname{im}(T) = \dim V`}</InlineMath>。
      </>
    ),
  },
];

const CAUCHY_SCHWARZ_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：排除退化情形 v = 0，构造非负实二次函数 f(t)',
    claim: (
      <>
        若 <InlineMath>{String.raw`v = 0`}</InlineMath>，不等式两边均为{' '}
        <InlineMath>{String.raw`0`}</InlineMath>，平凡成立。现设{' '}
        <InlineMath>{String.raw`v \ne 0`}</InlineMath>（故{' '}
        <InlineMath>{String.raw`\|v\|^2 = \langle v, v\rangle > 0`}</InlineMath>），对任意实参数{' '}
        <InlineMath>{String.raw`t \in \mathbb{R}`}</InlineMath> 考察向量{' '}
        <InlineMath>{String.raw`u + tv`}</InlineMath> 的范数平方。
      </>
    ),
    formula: String.raw`f(t) := \|u + tv\|^2 = \langle u + tv,\, u + tv\rangle = \|v\|^2 t^2 + 2\langle u, v\rangle\, t + \|u\|^2 \ge 0 \qquad (\forall t \in \mathbb{R}).`,
    reason: (
      <>
        利用内积的双线性性、对称性（<InlineMath>{String.raw`\langle v, u\rangle = \langle u, v\rangle`}</InlineMath>）以及正定性（任何向量与自身的内积非负）。
      </>
    ),
  },
  {
    label: '步骤 2：应用实二次多项式的判别式条件 Δ ≤ 0',
    claim: (
      <>
        因为首项系数 <InlineMath>{String.raw`\|v\|^2 > 0`}</InlineMath> 的实二次函数{' '}
        <InlineMath>{String.raw`f(t)`}</InlineMath> 对一切 <InlineMath>{String.raw`t \in \mathbb{R}`}</InlineMath>{' '}
        恒非负，它至多有一个实根（也可以在最小值点{' '}
        <InlineMath>{String.raw`t_* = -\langle u,v\rangle / \|v\|^2`}</InlineMath> 直接代入验证{' '}
        <InlineMath>{String.raw`f(t_*) \ge 0`}</InlineMath>）。
      </>
    ),
    formula: String.raw`\Delta = \bigl(2\langle u, v\rangle\bigr)^2 - 4\|v\|^2\|u\|^2 \le 0 \;\Longleftrightarrow\; \langle u, v\rangle^2 \le \|u\|^2\|v\|^2 \;\Longleftrightarrow\; |\langle u, v\rangle| \le \|u\|\,\|v\|.`,
    reason: (
      <>
        若直接代入 <InlineMath>{String.raw`t_* = -\frac{\langle u,v\rangle}{\|v\|^2}`}</InlineMath>，即正交投影残差{' '}
        <InlineMath>{String.raw`u - \operatorname{proj}_v(u)`}</InlineMath>，得{' '}
        <InlineMath>{String.raw`0 \le f(t_*) = \|u\|^2 - \frac{\langle u,v\rangle^2}{\|v\|^2}`}</InlineMath>，几何上正是勾股定理！
      </>
    ),
  },
  {
    label: '步骤 3：精确刻画等号成立条件并导出三角不等式',
    claim: (
      <>
        等号 <InlineMath>{String.raw`|\langle u,v\rangle| = \|u\|\,\|v\|`}</InlineMath> 成立，当且仅当{' '}
        <InlineMath>{String.raw`f(t_*) = \|u + t_* v\|^2 = 0`}</InlineMath>，即{' '}
        <InlineMath>{String.raw`u = -t_* v`}</InlineMath>（<InlineMath>{String.raw`u, v`}</InlineMath> 线性相关）。
      </>
    ),
    formula: String.raw`\|u + v\|^2 = \|u\|^2 + 2\langle u, v\rangle + \|v\|^2 \le \|u\|^2 + 2\|u\|\,\|v\| + \|v\|^2 = (\|u\| + \|v\|)^2.`,
    reason: (
      <>
        两端开平方立即给出欧氏范数的<strong>三角不等式</strong>{' '}
        <InlineMath>{String.raw`\|u + v\| \le \|u\| + \|v\|`}</InlineMath>，保证{' '}
        <InlineMath>{String.raw`d(u, v) := \|u - v\|`}</InlineMath> 构成严谨的度量空间！
      </>
    ),
  },
];

export default function Chapter0() {
  return (
    <ChapterLayout chapterId="ch0">
      <PrerequisiteBox
        title="零门槛起点导读：从高中向量出发，以及本章各节如何通往第 1–10 章"
        tag="大一新生导读"
        defaultOpen={false}
      >
        <p>
          本章面向<strong>刚刚步入大学、刚开始学习《线性代数》与《微积分》的大一新生</strong>。你只需要熟悉高中平面/空间向量、解二元与三元一次方程组以及基础多项式运算，即可从零建立起贯穿全书的六大线性代数基石。
        </p>
        <p>
          下面这张「路线图」标明了本章每一个核心概念在后续章节中的精确落点，学习时可随时回看：
        </p>
        <div className="overflow-x-auto">
          <table className="monograph-table">
            <thead>
              <tr>
                <th>第 0 章核心概念</th>
                <th>直通的后续章节</th>
                <th>发挥的关键作用</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>有限域</strong> <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath>（§0.1）
                </td>
                <td>第 4 章、第 8–9 章</td>
                <td>
                  任意域（含正特征有限域）上的欧氏谱平坦存在性；数域素理想的剩余域{' '}
                  <InlineMath>{String.raw`\mathcal{O}_K/\mathfrak{p} \cong \mathbb{F}_q`}</InlineMath>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>直和与商空间</strong> <InlineMath>{String.raw`U\oplus W,\, V/W`}</InlineMath>（§0.1）
                </td>
                <td>第 1、6、10 章</td>
                <td>
                  张量积的商空间构造；代数数域 <InlineMath>{String.raw`K \cong \mathbb{Q}[x]/(f)`}</InlineMath>；Hodge 分次片{' '}
                  <InlineMath>{String.raw`\operatorname{gr}_F^p = F^p/F^{p+1}`}</InlineMath>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>相似不变量</strong> <InlineMath>{String.raw`\operatorname{tr}, \det`}</InlineMath>（§0.2）
                </td>
                <td>第 6 章、第 10 章</td>
                <td>
                  数域迹 <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}`}</InlineMath> 与范数{' '}
                  <InlineMath>{String.raw`N_{K/\mathbb{Q}}`}</InlineMath> 的基无关性；单值变换特征值
                </td>
              </tr>
              <tr>
                <td>
                  <strong>秩-1 外积分解与秩不等式</strong>（§0.3）
                </td>
                <td>第 1 章、第 2 章</td>
                <td>
                  直接推广为 3-方张量秩 <InlineMath>{String.raw`\mathrm{R}(T)`}</InlineMath>、局部线性约化{' '}
                  <InlineMath>{String.raw`X \le Y`}</InlineMath> 与扁平化切分秩
                </td>
              </tr>
              <tr>
                <td>
                  <strong>内积、Hilbert 空间、Frobenius 范数与 SVD</strong>（§0.4）
                </td>
                <td>第 3、4、7 章</td>
                <td>
                  高斯宽度与实 Hilbert 空间（第 4 章 Theorem 1.1）；对偶误差 Frobenius 界与{' '}
                  <InlineMath>{String.raw`T_\varepsilon`}</InlineMath> 秩坍缩（第 7 章）
                </td>
              </tr>
              <tr>
                <td>
                  <strong>外代数与反对易子</strong> <InlineMath>{String.raw`D_j L_i + L_i D_j = \delta_{ij} I`}</InlineMath>（§0.5）
                </td>
                <td>第 4、7、9 章</td>
                <td>
                  第 4 章整系数欧氏测地线（Lemma 3.2）；第 7 章加权外幂；第 9 章秩-1 欧拉向量{' '}
                  <InlineMath>{String.raw`\theta_w \wedge \theta_w = 0`}</InlineMath>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </PrerequisiteBox>

      {/* ==================== SECTION 0.1 ==================== */}
      <Section
        id="sec-0-1"
        number="0.1"
        title="域（Fields）、抽象向量空间、直和与商空间"
        subtitle="把「可以做加减乘除的标量系统」与「可以做线性组合的抽象对象」彻底公理化"
      >
        <p>
          高中解析几何总把向量默认画在实数平面 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 上。但现代线性代数与算术几何的威力，恰恰来自两个抽象飞跃：第一，把允许做加减乘除的「数」抽象成<strong>域（field）</strong>；第二，把允许做加法与数乘的对象抽象成<strong>向量空间（vector space）</strong>。
        </p>

        <TheoremBox kind="definition" title="域（Field）的公理体系" badge="classical">
          <p>
            一个<strong>域</strong>是配备了两种二元运算——加法 <InlineMath>{String.raw`+`}</InlineMath> 与乘法{' '}
            <InlineMath>{String.raw`\cdot`}</InlineMath>——的非空集合 <InlineMath>{String.raw`k`}</InlineMath>，满足以下全部公理：
          </p>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            <li>
              <strong>加法阿贝尔群</strong>：结合律 <InlineMath>{String.raw`(a+b)+c = a+(b+c)`}</InlineMath>、交换律{' '}
              <InlineMath>{String.raw`a+b = b+a`}</InlineMath>、存在唯一加法零元{' '}
              <InlineMath>{String.raw`0 \in k`}</InlineMath>（<InlineMath>{String.raw`a+0=a`}</InlineMath>），且每个{' '}
              <InlineMath>{String.raw`a\in k`}</InlineMath> 有唯一相反数 <InlineMath>{String.raw`-a`}</InlineMath>（
              <InlineMath>{String.raw`a+(-a)=0`}</InlineMath>）。
            </li>
            <li>
              <strong>非零元乘法阿贝尔群</strong>：存在乘法单位元 <InlineMath>{String.raw`1 \ne 0`}</InlineMath>，乘法满足结合律与交换律，且<strong>每一个非零元素 <InlineMath>{String.raw`a \in k \setminus \{0\}`}</InlineMath> 都存在唯一乘法逆元 <InlineMath>{String.raw`a^{-1} \in k`}</InlineMath></strong>，使得{' '}
              <InlineMath>{String.raw`a \cdot a^{-1} = 1`}</InlineMath>。
            </li>
            <li>
              <strong>分配律</strong>：对任意 <InlineMath>{String.raw`a, b, c \in k`}</InlineMath>，有{' '}
              <InlineMath>{String.raw`a\cdot(b+c) = a\cdot b + a\cdot c`}</InlineMath>。
            </li>
          </ol>
        </TheoremBox>

        <p>
          最熟悉的无限域是有理数域 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>、实数域{' '}
          <InlineMath>{String.raw`\mathbb{R}`}</InlineMath> 和复数域{' '}
          <InlineMath>{String.raw`\mathbb{C}`}</InlineMath>。注意整数集{' '}
          <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> <strong>不是域</strong>，因为{' '}
          <InlineMath>{String.raw`2`}</InlineMath> 在 <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 中没有乘法逆元（它只是交换环）。令人惊喜的是，除了这些无限域，还存在只有有限多个元素的<strong>有限域（finite fields）</strong>！
        </p>

        <TheoremBox
          kind="proposition"
          title="有限域 𝔽_p 的判定：ℤ/mℤ 是域 ⟺ m 为素数"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm">
              <p>
                <strong>（<InlineMath>{String.raw`\Rightarrow`}</InlineMath> 反证合数必含零因子）</strong>：若{' '}
                <InlineMath>{String.raw`m > 1`}</InlineMath> 为合数，则可分解为{' '}
                <InlineMath>{String.raw`m = ab`}</InlineMath>（<InlineMath>{String.raw`1 < a, b < m`}</InlineMath>）。
                在 <InlineMath>{String.raw`\mathbb{Z}/m\mathbb{Z}`}</InlineMath> 中{' '}
                <InlineMath>{String.raw`\bar a \ne \bar 0`}</InlineMath> 且{' '}
                <InlineMath>{String.raw`\bar b \ne \bar 0`}</InlineMath>，但{' '}
                <InlineMath>{String.raw`\bar a \cdot \bar b = \overline{ab} = \bar m = \bar 0`}</InlineMath>。
                若 <InlineMath>{String.raw`\bar a`}</InlineMath> 存在逆元 <InlineMath>{String.raw`\bar a^{-1}`}</InlineMath>，两边左乘之即得{' '}
                <InlineMath>{String.raw`\bar b = \bar a^{-1}(\bar a\bar b) = \bar 0`}</InlineMath>，矛盾！故合数模环绝不是域。
              </p>
              <p>
                <strong>（<InlineMath>{String.raw`\Leftarrow`}</InlineMath> 素数模由 Bézout 恒等式构造逆元）</strong>：设{' '}
                <InlineMath>{String.raw`m = p`}</InlineMath> 为素数，任取{' '}
                <InlineMath>{String.raw`a \in \{1, 2, \dots, p-1\}`}</InlineMath>。因{' '}
                <InlineMath>{String.raw`p`}</InlineMath> 不能整除 <InlineMath>{String.raw`a`}</InlineMath>，故最大公因子{' '}
                <InlineMath>{String.raw`\gcd(a, p) = 1`}</InlineMath>。由初等数论的扩展欧几里得算法（<strong>Bézout 恒等式</strong>），存在整数{' '}
                <InlineMath>{String.raw`s, t \in \mathbb{Z}`}</InlineMath> 使得
              </p>
              <BlockMath>{String.raw`s a + t p = 1 \;\Longrightarrow\; s a \equiv 1 \pmod{p}.`}</BlockMath>
              <p>
                于是剩余类 <InlineMath>{String.raw`\bar s`}</InlineMath> 正是 <InlineMath>{String.raw`\bar a`}</InlineMath> 在{' '}
                <InlineMath>{String.raw`\mathbb{Z}/p\mathbb{Z}`}</InlineMath> 中的乘法逆元。其余结合律、交换律与分配律均由整数环自然继承，故{' '}
                <InlineMath>{String.raw`\mathbb{F}_p := \mathbb{Z}/p\mathbb{Z}`}</InlineMath> 是含{' '}
                <InlineMath>{String.raw`p`}</InlineMath> 个元素的域。
              </p>
            </div>
          }
        >
          <p>
            对整数 <InlineMath>{String.raw`m \ge 2`}</InlineMath>，模 <InlineMath>{String.raw`m`}</InlineMath> 剩余类环{' '}
            <InlineMath>{String.raw`\mathbb{Z}/m\mathbb{Z} = \{\bar 0, \bar 1, \dots, \overline{m-1}\}`}</InlineMath>（配备模{' '}
            <InlineMath>{String.raw`m`}</InlineMath> 加法与乘法）构成一个域，当且仅当{' '}
            <InlineMath>{String.raw`m = p`}</InlineMath> 是素数。此时记作素有限域{' '}
            <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath>。
          </p>
        </TheoremBox>

        <p>
          <strong>具体对比</strong>：在 <InlineMath>{String.raw`\mathbb{F}_5`}</InlineMath> 中，
          <InlineMath>{String.raw`2 \cdot 3 = 6 \equiv 1 \pmod 5`}</InlineMath>，故{' '}
          <InlineMath>{String.raw`2^{-1} = 3`}</InlineMath>，方程 <InlineMath>{String.raw`2x \equiv 4 \pmod 5`}</InlineMath>{' '}
          两边同乘 <InlineMath>{String.raw`3`}</InlineMath> 立刻解得 <InlineMath>{String.raw`x \equiv 2`}</InlineMath>。而在{' '}
          <InlineMath>{String.raw`\mathbb{Z}/6\mathbb{Z}`}</InlineMath> 中，
          <InlineMath>{String.raw`2 \cdot 3 \equiv 0 \pmod 6`}</InlineMath> 出现了<strong>零因子</strong>，高斯消元一旦遇到主元{' '}
          <InlineMath>{String.raw`2`}</InlineMath> 便无法作除法！你可以立刻在 §0.5 末尾的<strong>实验 0.2（标签 1）</strong>中交互对比{' '}
          <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath> 与 <InlineMath>{String.raw`\mathbb{Z}/6\mathbb{Z}`}</InlineMath> 的整张乘法表。
        </p>

        <TheoremBox kind="definition" title="域 k 上的抽象向量空间、线性无关、基与维数" badge="classical">
          <p>
            设 <InlineMath>{String.raw`k`}</InlineMath> 为一个域。一个 <strong><InlineMath>{String.raw`k`}</InlineMath>-向量空间</strong>是一个集合{' '}
            <InlineMath>{String.raw`V`}</InlineMath>，配备向量加法 <InlineMath>{String.raw`+: V\times V \to V`}</InlineMath> 与标量乘法{' '}
            <InlineMath>{String.raw`\cdot: k\times V \to V`}</InlineMath>，满足：
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>
              <InlineMath>{String.raw`(V, +)`}</InlineMath> 是阿贝尔群（有零向量 <InlineMath>{String.raw`0_V`}</InlineMath> 与负向量{' '}
              <InlineMath>{String.raw`-v`}</InlineMath>）；
            </li>
            <li>
              标量乘法满足单位律 <InlineMath>{String.raw`1\cdot v = v`}</InlineMath>、结合律{' '}
              <InlineMath>{String.raw`(ab)\cdot v = a\cdot(b\cdot v)`}</InlineMath>，以及两条分配律{' '}
              <InlineMath>{String.raw`a\cdot(u+v) = a\cdot u + a\cdot v`}</InlineMath> 和{' '}
              <InlineMath>{String.raw`(a+b)\cdot v = a\cdot v + b\cdot v`}</InlineMath>。
            </li>
          </ul>
          <p className="mt-2">
            向量组 <InlineMath>{String.raw`\{v_1,\dots,v_n\} \subset V`}</InlineMath> 称为<strong>线性无关</strong>，如果{' '}
            <InlineMath>{String.raw`\sum_{i=1}^n c_i v_i = 0_V`}</InlineMath> 必然推出{' '}
            <InlineMath>{String.raw`c_1 = \dots = c_n = 0`}</InlineMath>。若它既线性无关又能线性张成整个{' '}
            <InlineMath>{String.raw`V`}</InlineMath>（每个 <InlineMath>{String.raw`v\in V`}</InlineMath> 均可表示为{' '}
            <InlineMath>{String.raw`v = \sum_{i=1}^n c_i v_i`}</InlineMath>），则称{' '}
            <InlineMath>{String.raw`\mathcal{B} = \{v_1,\dots,v_n\}`}</InlineMath> 为 <InlineMath>{String.raw`V`}</InlineMath> 的一组<strong>基（basis）</strong>。同一空间的所有基具有相同元素个数，称为<strong>维数</strong>{' '}
            <InlineMath>{String.raw`\dim_k V = n`}</InlineMath>。
          </p>
        </TheoremBox>

        <p>
          一旦为 <InlineMath>{String.raw`n`}</InlineMath> 维空间 <InlineMath>{String.raw`V`}</InlineMath> 选定有序基{' '}
          <InlineMath>{String.raw`\mathcal{B} = (e_1, \dots, e_n)`}</InlineMath>，每个向量{' '}
          <InlineMath>{String.raw`v = \sum_{i=1}^n c_i e_i`}</InlineMath> 的展开系数{' '}
          <InlineMath>{String.raw`(c_1, \dots, c_n)^\top \in k^n`}</InlineMath> 都是<strong>唯一确定</strong>的。由此给出<strong>坐标同构</strong>{' '}
          <InlineMath>{String.raw`\Phi_{\mathcal{B}}: V \xrightarrow{\sim} k^n`}</InlineMath>。但向量空间绝不仅仅指几何箭头，以下三类「非几何向量空间」在全书高频出现：
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-3.5 text-xs leading-relaxed text-[#242B38]">
            <div className="mb-1 font-serif-sc text-sm font-bold text-[#1D4ED8]">
              1. 多项式空间 <InlineMath>{String.raw`k[x]_{\le d}`}</InlineMath>
            </div>
            次数不超过 <InlineMath>{String.raw`d`}</InlineMath> 的多项式集合，自然基为{' '}
            <InlineMath>{String.raw`\{1, x, x^2, \dots, x^d\}`}</InlineMath>，维数为{' '}
            <InlineMath>{String.raw`d+1`}</InlineMath>。求导算子 <InlineMath>{String.raw`p \mapsto p'`}</InlineMath>{' '}
            就是其上的线性映射！
          </div>
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-3.5 text-xs leading-relaxed text-[#242B38]">
            <div className="mb-1 font-serif-sc text-sm font-bold text-[#0F766E]">
              2. 矩阵空间 <InlineMath>{String.raw`M_{m\times n}(k)`}</InlineMath>
            </div>
            全体 <InlineMath>{String.raw`m\times n`}</InlineMath> 矩阵按逐元加法构成向量空间，以矩阵单位{' '}
            <InlineMath>{String.raw`\{E_{ij}\}`}</InlineMath> 为基，维数为 <InlineMath>{String.raw`mn`}</InlineMath>。
          </div>
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-3.5 text-xs leading-relaxed text-[#242B38]">
            <div className="mb-1 font-serif-sc text-sm font-bold text-[#B45309]">
              3. 函数空间 <InlineMath>{String.raw`C([0,1], \mathbb{R})`}</InlineMath>
            </div>
            闭区间上全体连续函数。由于 <InlineMath>{String.raw`\{1, x, x^2, \dots\}`}</InlineMath> 无限线性无关，它是<strong>无穷维</strong>向量空间（预告 §0.4 希尔伯特空间）。
          </div>
        </div>

        <p>
          接下来介绍两种从旧空间构造新空间的基本手术：<strong>直和（direct sum）</strong>用于「无重叠地拼接」，而<strong>商空间（quotient space）</strong>用于「按等价关系塌缩子空间」。
        </p>

        <TheoremBox kind="definition" title="子空间的直和 U ⊕ W 与商空间 V / W" badge="classical">
          <p>
            <strong>（1）直和</strong>：设 <InlineMath>{String.raw`U, W`}</InlineMath> 为向量空间{' '}
            <InlineMath>{String.raw`V`}</InlineMath> 的子空间。一般恒有维数公式{' '}
            <InlineMath>{String.raw`\dim(U + W) = \dim U + \dim W - \dim(U \cap W)`}</InlineMath>。若{' '}
            <InlineMath>{String.raw`U \cap W = \{0\}`}</InlineMath> 且 <InlineMath>{String.raw`U + W = V`}</InlineMath>，则每个{' '}
            <InlineMath>{String.raw`v \in V`}</InlineMath> 均<strong>唯一</strong>分解为{' '}
            <InlineMath>{String.raw`v = u + w`}</InlineMath>（<InlineMath>{String.raw`u\in U, w\in W`}</InlineMath>），记为内直和{' '}
            <InlineMath>{String.raw`V = U \oplus W`}</InlineMath>，且 <InlineMath>{String.raw`\dim(U \oplus W) = \dim U + \dim W`}</InlineMath>。对任意两个独立空间{' '}
            <InlineMath>{String.raw`U, W`}</InlineMath>，也可直接构造外直和{' '}
            <InlineMath>{String.raw`U \oplus W := \{(u, w) \mid u\in U, w\in W\}`}</InlineMath>（按分量做加法与数乘）。
          </p>
          <p className="mt-2">
            <strong>（2）商空间</strong>：设 <InlineMath>{String.raw`W \subseteq V`}</InlineMath> 为子空间。在{' '}
            <InlineMath>{String.raw`V`}</InlineMath> 上定义等价关系：
            <InlineMath>{String.raw`v_1 \sim v_2 \iff v_1 - v_2 \in W`}</InlineMath>。向量{' '}
            <InlineMath>{String.raw`v`}</InlineMath> 的等价类称为<strong>陪集（coset）</strong>，记作{' '}
            <InlineMath>{String.raw`[v] := v + W = \{v + w \mid w \in W\}`}</InlineMath>。全体陪集构成的集合称为<strong>商空间</strong>{' '}
            <InlineMath>{String.raw`V / W`}</InlineMath>，其良定义运算为
          </p>
          <BlockMath>{String.raw`[v_1] + [v_2] := [v_1 + v_2], \qquad c\cdot [v] := [c v], \qquad \dim(V / W) = \dim V - \dim W.`}</BlockMath>
        </TheoremBox>

        <p>
          <strong>两个直观例子让你秒懂商空间</strong>：
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          <li>
            <strong>几何直觉</strong>：取 <InlineMath>{String.raw`V = \mathbb{R}^2`}</InlineMath>，令子空间{' '}
            <InlineMath>{String.raw`W = \{(t, t) \mid t\in\mathbb{R}\}`}</InlineMath> 为对角线{' '}
            <InlineMath>{String.raw`y = x`}</InlineMath>。则两个点满足 <InlineMath>{String.raw`(x_1, y_1) \sim (x_2, y_2)`}</InlineMath>{' '}
            当且仅当 <InlineMath>{String.raw`y_1 - x_1 = y_2 - x_2`}</InlineMath>——每个陪集{' '}
            <InlineMath>{String.raw`[(x, y)]`}</InlineMath> 恰好是一条斜率为 1 的平行直线，由截距{' '}
            <InlineMath>{String.raw`y - x \in \mathbb{R}`}</InlineMath> 唯一标定，因此{' '}
            <InlineMath>{String.raw`\mathbb{R}^2 / W \cong \mathbb{R}`}</InlineMath>（维数{' '}
            <InlineMath>{String.raw`2 - 1 = 1`}</InlineMath>）！
          </li>
          <li>
            <strong>代数直觉（直通第 6 章）</strong>：在多项式空间 <InlineMath>{String.raw`\mathbb{Q}[x]`}</InlineMath> 中，把子空间{' '}
            <InlineMath>{String.raw`W = (x^2 - 2)\mathbb{Q}[x]`}</InlineMath>（所有 <InlineMath>{String.raw`x^2-2`}</InlineMath> 的倍式）模掉，相当于强制规定「
            <InlineMath>{String.raw`[x^2] = [2]`}</InlineMath>」。任意多项式除以 <InlineMath>{String.raw`x^2-2`}</InlineMath> 均唯一余下一次式{' '}
            <InlineMath>{String.raw`a + bx`}</InlineMath>，于是商空间 <InlineMath>{String.raw`\mathbb{Q}[x]/(x^2-2)`}</InlineMath> 是二维{' '}
            <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-向量空间，恰好同构于二次代数数域{' '}
            <InlineMath>{String.raw`\mathbb{Q}(\sqrt{2})`}</InlineMath>！
          </li>
        </ul>

        <Callout type="bridge" title="跨章桥梁：为什么第 0.1 节的抽象概念会在全书反复登场？">
          <p>
            <strong>有限域 <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath></strong>：第 4 章中欧氏谱平坦存在性定理要求对<strong>任意域</strong>{' '}
            <InlineMath>{String.raw`k`}</InlineMath>（包括正特征的 <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath>）成立；第 8–9 章算术几何中，每个有限素位{' '}
            <InlineMath>{String.raw`\mathfrak{p}`}</InlineMath> 的剩余域都是有限域。
          </p>
          <p>
            <strong>商空间 <InlineMath>{String.raw`V/W`}</InlineMath></strong>：第 1 章的张量积{' '}
            <InlineMath>{String.raw`V \otimes W`}</InlineMath> 形式上就是自由空间对双线性关系子空间的商；第 6 章的代数数域通过多项式商环{' '}
            <InlineMath>{String.raw`\mathbb{Q}[x]/(f)`}</InlineMath> 构造；第 10 章 Hodge 结构的分次片{' '}
            <InlineMath>{String.raw`\operatorname{gr}_F^p = F^p / F^{p+1}`}</InlineMath> 正是滤子相邻两层之商！
          </p>
        </Callout>
      </Section>

      {/* ==================== SECTION 0.2 ==================== */}
      <Section
        id="sec-0-2"
        number="0.2"
        title="线性映射、核与像、秩-零度定理与相似不变量"
        subtitle="把矩阵还原为「线性映射在选定基下的快照」，并识别那些不随坐标系改变的真正不变量"
      >
        <p>
          线性代数的真正主角不是静态的数组，而是保持线性结构的映射 <InlineMath>{String.raw`T: V \to W`}</InlineMath>：对一切{' '}
          <InlineMath>{String.raw`u, v \in V`}</InlineMath> 和 <InlineMath>{String.raw`a, b \in k`}</InlineMath>，满足{' '}
          <InlineMath>{String.raw`T(au + bv) = aT(u) + bT(v)`}</InlineMath>。
        </p>

        <TheoremBox kind="definition" title="线性映射的矩阵表示、核（Kernel）与像（Image）" badge="classical">
          <p>
            设 <InlineMath>{String.raw`T: V \to W`}</InlineMath> 为线性映射，取定{' '}
            <InlineMath>{String.raw`V`}</InlineMath> 的有序基 <InlineMath>{String.raw`\mathcal{B} = (e_1, \dots, e_n)`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`W`}</InlineMath> 的有序基 <InlineMath>{String.raw`\mathcal{C} = (f_1, \dots, f_m)`}</InlineMath>。
            因为线性映射由它在基上的像唯一决定，把每个 <InlineMath>{String.raw`T(e_j)`}</InlineMath> 在基{' '}
            <InlineMath>{String.raw`\mathcal{C}`}</InlineMath> 下展开：
          </p>
          <BlockMath>{String.raw`T(e_j) = \sum_{i=1}^m a_{ij} f_i \qquad (j = 1, \dots, n),`}</BlockMath>
          <p>
            则 <InlineMath>{String.raw`m\times n`}</InlineMath> 矩阵{' '}
            <InlineMath>{String.raw`A = (a_{ij}) = [T]_{\mathcal{C}\leftarrow\mathcal{B}}`}</InlineMath> 的<strong>第 <InlineMath>{String.raw`j`}</InlineMath> 列</strong>正是{' '}
            <InlineMath>{String.raw`T(e_j)`}</InlineMath> 的坐标列向量，且对任意{' '}
            <InlineMath>{String.raw`v \in V`}</InlineMath> 满足{' '}
            <InlineMath>{String.raw`[T(v)]_{\mathcal{C}} = A [v]_{\mathcal{B}}`}</InlineMath>。进一步，线性映射的复合严格对应矩阵乘法{' '}
            <InlineMath>{String.raw`[S \circ T] = [S][T]`}</InlineMath>。
          </p>
          <p className="mt-2">
            定义两个核心子空间：<strong>核（kernel / 零空间）</strong>与<strong>像（image / 值域）</strong>：
          </p>
          <BlockMath>{String.raw`\ker(T) := \{v \in V \mid T(v) = 0_W\} \subseteq V, \qquad \operatorname{im}(T) := \{T(v) \mid v \in V\} \subseteq W.`}</BlockMath>
          <p>
            容易验证：<InlineMath>{String.raw`T`}</InlineMath> 是单射 <InlineMath>{String.raw`\iff \ker(T) = \{0_V\}`}</InlineMath>；
            <InlineMath>{String.raw`T`}</InlineMath> 是满射 <InlineMath>{String.raw`\iff \operatorname{im}(T) = W`}</InlineMath>；且在坐标下{' '}
            <InlineMath>{String.raw`\operatorname{im}(A)`}</InlineMath> 恰为矩阵 <InlineMath>{String.raw`A`}</InlineMath> 的列空间。
          </p>
        </TheoremBox>

        <p>
          线性映射的「信息守恒律」指出：定义域 <InlineMath>{String.raw`V`}</InlineMath> 的总维数，精确等于「被压成零的维数（零度）」与「被保留到陪域的维数（秩）」之和。
        </p>

        <TheoremBox kind="theorem" title="秩-零度定理（Rank–Nullity Theorem）与第一同构定理" badge="classical">
          <p>
            设 <InlineMath>{String.raw`V`}</InlineMath> 是有限维向量空间，<InlineMath>{String.raw`T: V \to W`}</InlineMath> 是任意线性映射，则
          </p>
          <BlockMath>{String.raw`\dim V \;=\; \dim\ker(T) \;+\; \dim\operatorname{im}(T).`}</BlockMath>
          <p>
            更本质地，诱导映射 <InlineMath>{String.raw`\overline{T}: V/\ker(T) \to \operatorname{im}(T),\; [v] \mapsto T(v)`}</InlineMath>{' '}
            是线性同构（<strong>向量空间第一同构定理</strong>）。
          </p>
        </TheoremBox>

        <GuidedProof
          title="秩-零度定理的完整严谨证明"
          subtitle="通过「取核基 → 扩充成全空间基 → 检验像的张成与线性无关性」四步完成"
          steps={RANK_NULLITY_STEPS}
        />

        <p>
          现在考虑同一个空间上的线性算子 <InlineMath>{String.raw`T: V \to V`}</InlineMath>。如果两位观察者分别选用两组基{' '}
          <InlineMath>{String.raw`\mathcal{B}`}</InlineMath> 和 <InlineMath>{String.raw`\mathcal{B}'`}</InlineMath>，记过渡矩阵{' '}
          <InlineMath>{String.raw`P`}</InlineMath> 的第 <InlineMath>{String.raw`j`}</InlineMath> 列为新基向量{' '}
          <InlineMath>{String.raw`e'_j`}</InlineMath> 在旧基 <InlineMath>{String.raw`\mathcal{B}`}</InlineMath> 下的坐标（显然{' '}
          <InlineMath>{String.raw`P`}</InlineMath> 可逆），那么同一向量 <InlineMath>{String.raw`v`}</InlineMath> 的坐标满足{' '}
          <InlineMath>{String.raw`[v]_{\mathcal{B}} = P[v]_{\mathcal{B}'}`}</InlineMath>。于是：
        </p>
        <BlockMath>{String.raw`[T(v)]_{\mathcal{B}'} = P^{-1}[T(v)]_{\mathcal{B}} = P^{-1} A [v]_{\mathcal{B}} = \bigl(P^{-1} A P\bigr)[v]_{\mathcal{B}'}.`}</BlockMath>
        <p>
          因此，矩阵 <InlineMath>{String.raw`A`}</InlineMath> 与 <InlineMath>{String.raw`B`}</InlineMath> 描述同一个线性算子（仅换了坐标系），当且仅当它们<strong>相似（similar）</strong>：存在可逆矩阵{' '}
          <InlineMath>{String.raw`P`}</InlineMath> 使得 <InlineMath>{String.raw`B = P^{-1} A P`}</InlineMath>。这就引出了一个至关重要的问题：<strong>矩阵里的数字都变了，究竟哪些量是算子 <InlineMath>{String.raw`T`}</InlineMath> 与生俱来的内在属性？</strong>
        </p>

        <TheoremBox
          kind="theorem"
          title="相似不变量定理：迹、行列式与特征多项式的基无关性"
          badge="classical"
          proof={
            <div className="space-y-2.5 text-sm">
              <p>
                设 <InlineMath>{String.raw`B = P^{-1} A P`}</InlineMath>，其中 <InlineMath>{String.raw`P \in \operatorname{GL}_n(k)`}</InlineMath>。
              </p>
              <p>
                <strong>（1）特征多项式不变</strong>：注意到 <InlineMath>{String.raw`\lambda I - B = P^{-1}(\lambda I - A)P`}</InlineMath>。利用行列式的乘法性{' '}
                <InlineMath>{String.raw`\det(XY) = \det(X)\det(Y)`}</InlineMath> 及{' '}
                <InlineMath>{String.raw`\det(P^{-1})\det(P) = \det(I) = 1`}</InlineMath>：
              </p>
              <BlockMath>{String.raw`p_B(\lambda) := \det(\lambda I - B) = \det(P^{-1})\det(\lambda I - A)\det(P) = \det(\lambda I - A) = p_A(\lambda).`}</BlockMath>
              <p>
                <strong>（2）行列式不变</strong>：令 <InlineMath>{String.raw`\lambda = 0`}</InlineMath>（或直接由乘法性）即得{' '}
                <InlineMath>{String.raw`\det(B) = \det(P^{-1})\det(A)\det(P) = \det(A)`}</InlineMath>。
              </p>
              <p>
                <strong>（3）迹不变</strong>：先证矩阵迹 <InlineMath>{String.raw`\operatorname{tr}(M) := \sum_{i=1}^n M_{ii}`}</InlineMath> 满足<strong>循环不变性</strong>{' '}
                <InlineMath>{String.raw`\operatorname{tr}(XY) = \operatorname{tr}(YX)`}</InlineMath>（对任意{' '}
                <InlineMath>{String.raw`X \in k^{m\times n}, Y \in k^{n\times m}`}</InlineMath>）：
              </p>
              <BlockMath>{String.raw`\operatorname{tr}(XY) = \sum_{i=1}^m (XY)_{ii} = \sum_{i=1}^m \sum_{j=1}^n X_{ij} Y_{ji} = \sum_{j=1}^n \sum_{i=1}^m Y_{ji} X_{ij} = \sum_{j=1}^n (YX)_{jj} = \operatorname{tr}(YX).`}</BlockMath>
              <p>
                令 <InlineMath>{String.raw`X = P^{-1}A`}</InlineMath>、<InlineMath>{String.raw`Y = P`}</InlineMath>，立刻得出{' '}
                <InlineMath>{String.raw`\operatorname{tr}(B) = \operatorname{tr}\bigl((P^{-1}A)P\bigr) = \operatorname{tr}\bigl(P(P^{-1}A)\bigr) = \operatorname{tr}(A)`}</InlineMath>。
              </p>
              <p>
                <strong>（4）特征值不变</strong>：特征值正是特征多项式 <InlineMath>{String.raw`p_A(\lambda)`}</InlineMath> 的根（且特征向量通过{' '}
                <InlineMath>{String.raw`Av = \lambda v \iff B(P^{-1}v) = \lambda(P^{-1}v)`}</InlineMath> 一一对应）。在代数闭包（如{' '}
                <InlineMath>{String.raw`\mathbb{C}`}</InlineMath>）中，按重数计的全部特征值满足{' '}
                <InlineMath>{String.raw`\sum_{i=1}^n \lambda_i = \operatorname{tr}(A)`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`\prod_{i=1}^n \lambda_i = \det(A)`}</InlineMath>。
              </p>
            </div>
          }
        >
          <p>
            若方阵 <InlineMath>{String.raw`A, B \in M_n(k)`}</InlineMath> 相似（<InlineMath>{String.raw`B = P^{-1}AP`}</InlineMath>），则它们具有完全相同的：
            （i）<strong>特征多项式</strong> <InlineMath>{String.raw`\det(\lambda I - A)`}</InlineMath>；
            （ii）<strong>行列式</strong> <InlineMath>{String.raw`\det(A)`}</InlineMath>；
            （iii）<strong>迹</strong> <InlineMath>{String.raw`\operatorname{tr}(A) = \sum_{i=1}^n A_{ii}`}</InlineMath>；
            （iv）<strong>特征值</strong>及其代数/几何重数。因此，<InlineMath>{String.raw`\operatorname{tr}(T),\, \det(T)`}</InlineMath> 是不依赖基选择的线性算子内在不变量！
          </p>
        </TheoremBox>

        <Callout type="bridge" title="跨章桥梁：第 6 章的数域迹与范数，以及第 10 章的单值特征值">
          <p>
            在第 6 章中，对于代数数域 <InlineMath>{String.raw`K/\mathbb{Q}`}</InlineMath> 中的任意元素{' '}
            <InlineMath>{String.raw`\alpha \in K`}</InlineMath>，我们把「乘以 <InlineMath>{String.raw`\alpha`}</InlineMath>」看作{' '}
            <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-线性算子 <InlineMath>{String.raw`M_\alpha(x) = \alpha x`}</InlineMath>，然后直接定义<strong>域迹</strong>{' '}
            <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) := \operatorname{tr}(M_\alpha)`}</InlineMath> 与<strong>域范数</strong>{' '}
            <InlineMath>{String.raw`N_{K/\mathbb{Q}}(\alpha) := \det(M_\alpha)`}</InlineMath>！正是本节证明的<strong>相似不变性</strong>，保证了无论你挑哪组{' '}
            <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-基来写矩阵 <InlineMath>{String.raw`M_\alpha`}</InlineMath>，算出来的迹与范数都永远精确一致。同样地，第 10 章中的单值变换特征多项式也是不依赖坐标基的拓扑不变量。
          </p>
        </Callout>
      </Section>

      {/* ==================== SECTION 0.3 ==================== */}
      <Section
        id="sec-0-3"
        number="0.3"
        title="矩阵秩的四种等价刻画与秩-1 外积分解"
        subtitle="为何矩阵的秩不仅能「数独立列」，而且精确等于「把它拆成秩-1 外积之和的最少项数」"
      >
        <p>
          给定两个非零列向量 <InlineMath>{String.raw`u \in k^m`}</InlineMath> 与 <InlineMath>{String.raw`v \in k^n`}</InlineMath>，它们的<strong>外积（outer product）</strong>是一个{' '}
          <InlineMath>{String.raw`m \times n`}</InlineMath> 矩阵：
        </p>
        <BlockMath>{String.raw`u v^\top = \begin{pmatrix} u_1 \\ \vdots \\ u_m \end{pmatrix} \begin{pmatrix} v_1 & \cdots & v_n \end{pmatrix} = \begin{pmatrix} u_1 v_1 & \cdots & u_1 v_n \\ \vdots & \ddots & \vdots \\ u_m v_1 & \cdots & u_m v_n \end{pmatrix}, \qquad (u v^\top)_{ij} = u_i v_j.`}</BlockMath>
        <p>
          仔细观察 <InlineMath>{String.raw`u v^\top`}</InlineMath>：它的第 <InlineMath>{String.raw`j`}</InlineMath> 列就是{' '}
          <InlineMath>{String.raw`v_j u`}</InlineMath>（全部列向量都落在由 <InlineMath>{String.raw`u`}</InlineMath> 张成的一维直线上），它的第{' '}
          <InlineMath>{String.raw`i`}</InlineMath> 行就是 <InlineMath>{String.raw`u_i v^\top`}</InlineMath>（全部行向量都落在由{' '}
          <InlineMath>{String.raw`v^\top`}</InlineMath> 张成的一维直线上）。例如：
        </p>
        <BlockMath>{String.raw`\begin{pmatrix} 2 \\ -1 \end{pmatrix} \begin{pmatrix} 1 & 3 & -2 \end{pmatrix} = \begin{pmatrix} 2 & 6 & -4 \\ -1 & -3 & 2 \end{pmatrix}`}</BlockMath>
        <p>
          是一个典型的<strong>秩-1 矩阵</strong>。更令人拍案叫绝的是：把任意矩阵拆解成「最少数目的秩-1 外积之和」，竟然与大一线性代数课本里所有经典的矩阵秩定义完全等价！
        </p>

        <TheoremBox
          kind="theorem"
          title="矩阵秩的四种等价刻画定理"
          badge="classical"
          proof={
            <div className="space-y-2.5 text-sm">
              <p>
                分别记四种刻画给出的正整数为 <InlineMath>{String.raw`r_{\mathrm{col}},\, r_{\mathrm{row}},\, r_{\mathrm{minor}},\, r_{\mathrm{outer}}`}</InlineMath>。
              </p>
              <p>
                <strong>第一步：<InlineMath>{String.raw`r_{\mathrm{outer}} \le r_{\mathrm{col}}`}</InlineMath></strong>。取{' '}
                <InlineMath>{String.raw`A`}</InlineMath> 的列空间 <InlineMath>{String.raw`\operatorname{im}(A)`}</InlineMath> 的一组基{' '}
                <InlineMath>{String.raw`u_1, \dots, u_r \in k^m`}</InlineMath>（其中 <InlineMath>{String.raw`r = r_{\mathrm{col}}`}</InlineMath>）。
                于是 <InlineMath>{String.raw`A`}</InlineMath> 的每一列 <InlineMath>{String.raw`A_{\cdot j}`}</InlineMath> 均可唯一写成{' '}
                <InlineMath>{String.raw`A_{\cdot j} = \sum_{s=1}^r v_{js} u_s`}</InlineMath>。定义列向量{' '}
                <InlineMath>{String.raw`v_s := (v_{1s}, \dots, v_{ns})^\top \in k^n`}</InlineMath>，则对每个位置{' '}
                <InlineMath>{String.raw`(i, j)`}</InlineMath> 均有{' '}
                <InlineMath>{String.raw`A_{ij} = \sum_{s=1}^r (u_s)_i (v_s)_j = \bigl(\sum_{s=1}^r u_s v_s^\top\bigr)_{ij}`}</InlineMath>，故{' '}
                <InlineMath>{String.raw`r_{\mathrm{outer}} \le r_{\mathrm{col}}`}</InlineMath>。
              </p>
              <p>
                <strong>第二步：<InlineMath>{String.raw`r_{\mathrm{col}} \le r_{\mathrm{outer}}`}</InlineMath> 且{' '}
                <InlineMath>{String.raw`r_{\mathrm{row}} \le r_{\mathrm{outer}}`}</InlineMath></strong>。若{' '}
                <InlineMath>{String.raw`A = \sum_{s=1}^R u_s v_s^\top`}</InlineMath>，则对任意 <InlineMath>{String.raw`x \in k^n`}</InlineMath> 有{' '}
                <InlineMath>{String.raw`Ax = \sum_{s=1}^R (v_s^\top x)\, u_s \in \operatorname{span}\{u_1, \dots, u_R\}`}</InlineMath>，故{' '}
                <InlineMath>{String.raw`r_{\mathrm{col}} = \dim\operatorname{im}(A) \le R`}</InlineMath>。取转置{' '}
                <InlineMath>{String.raw`A^\top = \sum_{s=1}^R v_s u_s^\top`}</InlineMath>，同理得{' '}
                <InlineMath>{String.raw`r_{\mathrm{row}} \le R`}</InlineMath>。令 <InlineMath>{String.raw`R = r_{\mathrm{outer}}`}</InlineMath>，结合第一步及对{' '}
                <InlineMath>{String.raw`A^\top`}</InlineMath> 对称应用第一步，立得{' '}
                <InlineMath>{String.raw`r_{\mathrm{col}} = r_{\mathrm{row}} = r_{\mathrm{outer}}`}</InlineMath>！
              </p>
              <p>
                <strong>第三步：<InlineMath>{String.raw`r_{\mathrm{minor}} = r_{\mathrm{col}}`}</InlineMath></strong>。记公共值为{' '}
                <InlineMath>{String.raw`r`}</InlineMath>。一方面，任意 <InlineMath>{String.raw`(r+1)\times(r+1)`}</InlineMath> 子矩阵的列必线性相关（否则对应的{' '}
                <InlineMath>{String.raw`r+1`}</InlineMath> 个原列向量在 <InlineMath>{String.raw`k^m`}</InlineMath> 中也线性无关，与列秩为{' '}
                <InlineMath>{String.raw`r`}</InlineMath> 矛盾），故其行列式必为 <InlineMath>{String.raw`0`}</InlineMath>，即{' '}
                <InlineMath>{String.raw`r_{\mathrm{minor}} \le r`}</InlineMath>。另一方面，先选出 <InlineMath>{String.raw`A`}</InlineMath> 的{' '}
                <InlineMath>{String.raw`r`}</InlineMath> 个线性无关的列组成 <InlineMath>{String.raw`m\times r`}</InlineMath> 子阵{' '}
                <InlineMath>{String.raw`B`}</InlineMath>；由已证「行秩 = 列秩」，<InlineMath>{String.raw`B`}</InlineMath> 的行秩也为{' '}
                <InlineMath>{String.raw`r`}</InlineMath>，于是可从 <InlineMath>{String.raw`B`}</InlineMath> 中再选出{' '}
                <InlineMath>{String.raw`r`}</InlineMath> 个线性无关的行组成 <InlineMath>{String.raw`r\times r`}</InlineMath> 可逆方阵{' '}
                <InlineMath>{String.raw`C`}</InlineMath>，其子式 <InlineMath>{String.raw`\det(C) \ne 0`}</InlineMath>，故{' '}
                <InlineMath>{String.raw`r_{\mathrm{minor}} \ge r`}</InlineMath>。证毕！
              </p>
            </div>
          }
        >
          <p>
            对任意域 <InlineMath>{String.raw`k`}</InlineMath> 上的非零矩阵 <InlineMath>{String.raw`A \in M_{m\times n}(k)`}</InlineMath>，以下四个整数严格相等，统称为矩阵{' '}
            <InlineMath>{String.raw`A`}</InlineMath> 的<strong>秩</strong> <InlineMath>{String.raw`\operatorname{rank}(A)`}</InlineMath>：
          </p>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            <li>
              <strong>列秩</strong>：<InlineMath>{String.raw`A`}</InlineMath> 的列空间维数 <InlineMath>{String.raw`\dim\operatorname{im}(A)`}</InlineMath>；
            </li>
            <li>
              <strong>行秩</strong>：<InlineMath>{String.raw`A`}</InlineMath> 的行空间维数 <InlineMath>{String.raw`\dim\operatorname{im}(A^\top)`}</InlineMath>；
            </li>
            <li>
              <strong>最大非零子式阶数</strong>：存在某个 <InlineMath>{String.raw`r\times r`}</InlineMath> 子阵行列式非零，且所有{' '}
              <InlineMath>{String.raw`(r+1)\times(r+1)`}</InlineMath> 子式全为零；
            </li>
            <li>
              <strong>秩-1 外积分解最小项数</strong>：将 <InlineMath>{String.raw`A`}</InlineMath> 写成秩-1 矩阵之和{' '}
              <InlineMath>{String.raw`A = \sum_{s=1}^R u_s v_s^\top`}</InlineMath> 所需的最少项数{' '}
              <InlineMath>{String.raw`R`}</InlineMath>（等价于最小内维度 <InlineMath>{String.raw`R`}</InlineMath> 使{' '}
              <InlineMath>{String.raw`A = UV^\top,\, U\in k^{m\times R},\, V\in k^{n\times R}`}</InlineMath>）。
            </li>
          </ol>
        </TheoremBox>

        <p>
          一旦掌握了「秩-1 外积最小项数」这一刻画（iv），矩阵秩最核心的两条代数不等式几乎可以「一眼看穿」：
        </p>

        <TheoremBox
          kind="proposition"
          title="矩阵秩的加法次可加性与乘法单调性"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm">
              <p>
                <strong>（1）次可加性</strong>：若 <InlineMath>{String.raw`A = \sum_{s=1}^{r_1} u_s v_s^\top`}</InlineMath> 且{' '}
                <InlineMath>{String.raw`B = \sum_{t=1}^{r_2} x_t y_t^\top`}</InlineMath>，直接将两式相加便给出{' '}
                <InlineMath>{String.raw`A + B`}</InlineMath> 的一个 <InlineMath>{String.raw`(r_1 + r_2)`}</InlineMath> 项秩-1 分解，故{' '}
                <InlineMath>{String.raw`\operatorname{rank}(A + B) \le r_1 + r_2`}</InlineMath>。
              </p>
              <p>
                <strong>（2）乘法单调性</strong>：把 <InlineMath>{String.raw`A = \sum_{s=1}^{r_1} u_s v_s^\top`}</InlineMath> 右乘{' '}
                <InlineMath>{String.raw`B`}</InlineMath>，得到{' '}
                <InlineMath>{String.raw`AB = \sum_{s=1}^{r_1} u_s (B^\top v_s)^\top`}</InlineMath>，仍是至多{' '}
                <InlineMath>{String.raw`r_1`}</InlineMath> 个秩-1 外积之和，故{' '}
                <InlineMath>{String.raw`\operatorname{rank}(AB) \le \operatorname{rank}(A)`}</InlineMath>（也可从{' '}
                <InlineMath>{String.raw`\operatorname{im}(AB) \subseteq \operatorname{im}(A)`}</InlineMath> 直接看出）。对{' '}
                <InlineMath>{String.raw`(AB)^\top = B^\top A^\top`}</InlineMath> 应用同一结论，得{' '}
                <InlineMath>{String.raw`\operatorname{rank}(AB) = \operatorname{rank}(B^\top A^\top) \le \operatorname{rank}(B^\top) = \operatorname{rank}(B)`}</InlineMath>。
              </p>
              <p>
                若 <InlineMath>{String.raw`P, Q`}</InlineMath> 可逆，则既有{' '}
                <InlineMath>{String.raw`\operatorname{rank}(PAQ) \le \operatorname{rank}(A)`}</InlineMath>，又有{' '}
                <InlineMath>{String.raw`\operatorname{rank}(A) = \operatorname{rank}(P^{-1}(PAQ)Q^{-1}) \le \operatorname{rank}(PAQ)`}</InlineMath>，故等号成立。
              </p>
            </div>
          }
        >
          <p>对任意尺寸相容的矩阵 <InlineMath>{String.raw`A, B`}</InlineMath> 及任意可逆矩阵 <InlineMath>{String.raw`P, Q`}</InlineMath>，恒有：</p>
          <BlockMath>{String.raw`\operatorname{rank}(A + B) \le \operatorname{rank}(A) + \operatorname{rank}(B), \qquad \operatorname{rank}(AB) \le \min\bigl(\operatorname{rank}(A),\, \operatorname{rank}(B)\bigr), \qquad \operatorname{rank}(PAQ) = \operatorname{rank}(A).`}</BlockMath>
        </TheoremBox>

        <Callout type="bridge" title="跨章桥梁：第 1 章张量秩与局部线性约化的直接前身">
          <p>
            把刻画（iv）中的 2 个向量外积 <InlineMath>{String.raw`A = \sum_{r=1}^R u_r v_r^\top`}</InlineMath> 推广到 3 个（或{' '}
            <InlineMath>{String.raw`d`}</InlineMath> 个）向量空间，就是第 1 章的<strong>张量秩</strong>：
            <InlineMath>{String.raw`T = \sum_{r=1}^R u_r \otimes v_r \otimes w_r`}</InlineMath> 所需的最少项数{' '}
            <InlineMath>{String.raw`\mathrm{R}(T)`}</InlineMath>！而双边乘法单调性{' '}
            <InlineMath>{String.raw`\operatorname{rank}(L_1 A L_2^\top) \le \operatorname{rank}(A)`}</InlineMath>，正是第 1 章<strong>局部线性约化</strong>{' '}
            <InlineMath>{String.raw`X \le Y`}</InlineMath> 与扁平化切分秩单调性的二元特例。
          </p>
        </Callout>
      </Section>

      {/* ==================== SECTION 0.4 ==================== */}
      <Section
        id="sec-0-4"
        number="0.4"
        title="内积空间、Gram–Schmidt、Frobenius 范数与奇异值分解 (SVD)"
        subtitle="为抽象向量空间赋予长度、夹角与正交结构，并揭示任意矩阵背后最深刻的几何分解"
      >
        <p>
          前两节适用于<strong>任意域</strong> <InlineMath>{String.raw`k`}</InlineMath>（甚至 <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath>），但那里还没有「长度」「夹角」「垂直」的概念。当标量域取为实数域{' '}
          <InlineMath>{String.raw`\mathbb{R}`}</InlineMath> 时，引入<strong>内积（inner product）</strong>便开启了完整的欧氏几何。
        </p>

        <TheoremBox kind="definition" title="实内积空间、欧氏范数与正交性" badge="classical">
          <p>
            实向量空间 <InlineMath>{String.raw`V`}</InlineMath> 上的一个<strong>内积</strong>是映射{' '}
            <InlineMath>{String.raw`\langle \cdot, \cdot \rangle: V \times V \to \mathbb{R}`}</InlineMath>，满足：
          </p>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            <li>
              <strong>双线性性</strong>：<InlineMath>{String.raw`\langle au + bv, w\rangle = a\langle u, w\rangle + b\langle v, w\rangle`}</InlineMath>（由对称性对第二变元同样线性）；
            </li>
            <li>
              <strong>对称性</strong>：<InlineMath>{String.raw`\langle u, v\rangle = \langle v, u\rangle`}</InlineMath>；
            </li>
            <li>
              <strong>正定性</strong>：<InlineMath>{String.raw`\langle v, v\rangle \ge 0`}</InlineMath>，且{' '}
              <InlineMath>{String.raw`\langle v, v\rangle = 0 \iff v = 0`}</InlineMath>。
            </li>
          </ol>
          <p className="mt-2">
            由内积诱导的<strong>范数（长度）</strong>定义为 <InlineMath>{String.raw`\|v\| := \sqrt{\langle v, v\rangle}`}</InlineMath>；若{' '}
            <InlineMath>{String.raw`\langle u, v\rangle = 0`}</InlineMath>，则称 <InlineMath>{String.raw`u`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`v`}</InlineMath> <strong>正交</strong>（记作 <InlineMath>{String.raw`u \perp v`}</InlineMath>），此时立刻有抽象<strong>勾股定理</strong>{' '}
            <InlineMath>{String.raw`\|u + v\|^2 = \|u\|^2 + \|v\|^2`}</InlineMath>。
          </p>
        </TheoremBox>

        <TheoremBox kind="theorem" title="Cauchy–Schwarz 不等式与三角不等式" badge="classical">
          <p>
            在任意实内积空间 <InlineMath>{String.raw`V`}</InlineMath> 中，对一切 <InlineMath>{String.raw`u, v \in V`}</InlineMath> 恒有
          </p>
          <BlockMath>{String.raw`|\langle u, v\rangle| \le \|u\|\,\|v\|, \qquad \|u + v\| \le \|u\| + \|v\|.`}</BlockMath>
          <p>
            第一式等号成立当且仅当 <InlineMath>{String.raw`u, v`}</InlineMath> 线性相关。因此对任意非零向量，夹角{' '}
            <InlineMath>{String.raw`\theta = \arccos\frac{\langle u,v\rangle}{\|u\|\,\|v\|} \in [0, \pi]`}</InlineMath> 严格良定义。
          </p>
        </TheoremBox>

        <GuidedProof
          title="Cauchy–Schwarz 不等式的三步经典证明"
          subtitle="仅靠「实二次函数恒非负 ⟹ 判别式 Δ ≤ 0」，无需任何坐标展开"
          steps={CAUCHY_SCHWARZ_STEPS}
        />

        <p>
          <strong>Gram–Schmidt 正交化与实 Hilbert 空间</strong>：给定任意线性无关向量组{' '}
          <InlineMath>{String.raw`v_1, \dots, v_k`}</InlineMath>，只要逐个减去它在新造出的前面标准正交基上的正交投影，就能构造出张成同一子空间的<strong>标准正交基</strong>{' '}
          <InlineMath>{String.raw`q_1, \dots, q_k`}</InlineMath>（满足 <InlineMath>{String.raw`\langle q_i, q_j\rangle = \delta_{ij}`}</InlineMath>）：
        </p>
        <BlockMath>{String.raw`w_j := v_j - \sum_{i=1}^{j-1} \langle v_j, q_i\rangle\, q_i, \qquad q_j := \frac{w_j}{\|w_j\|} \qquad (j = 1, \dots, k).`}</BlockMath>
        <p>
          在无穷维内积空间中（例如平方可和序列空间{' '}
          <InlineMath>{String.raw`\ell^2(\mathbb{N}) = \{(x_n)_{n\ge 1} \mid \sum_{n=1}^\infty x_n^2 < \infty\}`}</InlineMath>），我们还需要极限不跑出空间——即<strong>完备性（completeness）</strong>：每个 Cauchy 列（满足{' '}
          <InlineMath>{String.raw`\|x_m - x_n\| \to 0`}</InlineMath>）都在空间内收敛。一个<strong>完备的实内积空间</strong>称为<strong>实 Hilbert 空间（real Hilbert space）</strong>。所有有限维欧氏空间{' '}
          <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath> 都是实 Hilbert 空间，第 4 章的 <em>Euclidean Theorem 1.1</em> 正是把有限维谱平坦延拓到了任意无穷维实 Hilbert 空间！
        </p>

        <TheoremBox
          kind="definition"
          title="矩阵的 Frobenius 内积、Frobenius 范数与正交不变性"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm">
              <p>
                直接按矩阵乘法展开对角线之和：<InlineMath>{String.raw`\operatorname{tr}(A^\top B) = \sum_{j=1}^n (A^\top B)_{jj} = \sum_{j=1}^n \sum_{i=1}^m A_{ij} B_{ij}`}</InlineMath>，这正是把矩阵拉平为{' '}
                <InlineMath>{String.raw`\mathbb{R}^{mn}`}</InlineMath> 列向量后的标准欧氏内积。
              </p>
              <p>
                <strong>正交不变性</strong>：设 <InlineMath>{String.raw`Q_1^\top Q_1 = I_m`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`Q_2^\top Q_2 = I_n`}</InlineMath> 为正交矩阵，利用迹的循环不变性：
              </p>
              <BlockMath>{String.raw`\|Q_1 A Q_2\|_F^2 = \operatorname{tr}\bigl(Q_2^\top A^\top Q_1^\top Q_1 A Q_2\bigr) = \operatorname{tr}\bigl(Q_2^\top A^\top A Q_2\bigr) = \operatorname{tr}\bigl(A^\top A Q_2 Q_2^\top\bigr) = \operatorname{tr}(A^\top A) = \|A\|_F^2.`}</BlockMath>
            </div>
          }
        >
          <p>
            在实矩阵空间 <InlineMath>{String.raw`M_{m\times n}(\mathbb{R})`}</InlineMath> 上定义 <strong>Frobenius 内积</strong>与 <strong>Frobenius 范数</strong>：
          </p>
          <BlockMath>{String.raw`\langle A, B \rangle_F := \operatorname{tr}(A^\top B) = \sum_{i=1}^m \sum_{j=1}^n A_{ij} B_{ij}, \qquad \|A\|_F := \sqrt{\operatorname{tr}(A^\top A)} = \left(\sum_{i=1}^m \sum_{j=1}^n A_{ij}^2\right)^{1/2}.`}</BlockMath>
          <p>
            对任意正交矩阵 <InlineMath>{String.raw`Q_1 \in O(m),\, Q_2 \in O(n)`}</InlineMath>，Frobenius 范数满足严格的<strong>双边正交不变性</strong>{' '}
            <InlineMath>{String.raw`\|Q_1 A Q_2\|_F = \|A\|_F`}</InlineMath>。
          </p>
        </TheoremBox>

        <p>
          对于一般长方阵或非对称方阵（比如剪切矩阵甚至无实特征值的旋转矩阵），特征值分解未必存在。但只要借助<strong>实对称矩阵谱定理</strong>（任意实对称矩阵{' '}
          <InlineMath>{String.raw`S = S^\top`}</InlineMath> 均可正交对角化为 <InlineMath>{String.raw`S = Q\Lambda Q^\top`}</InlineMath>），我们总可以对对称半正定矩阵{' '}
          <InlineMath>{String.raw`A^\top A`}</InlineMath> 做正交对角化——这就是线性代数皇冠上的明珠：<strong>奇异值分解（SVD）</strong>！
        </p>

        <TheoremBox
          kind="theorem"
          title="奇异值分解（Singular Value Decomposition, SVD）"
          badge="classical"
          proof={
            <div className="space-y-2.5 text-sm">
              <p>
                考虑 <InlineMath>{String.raw`n\times n`}</InlineMath> 矩阵 <InlineMath>{String.raw`S := A^\top A`}</InlineMath>。它显然实对称（
                <InlineMath>{String.raw`S^\top = A^\top A = S`}</InlineMath>）且半正定（对任意 <InlineMath>{String.raw`x`}</InlineMath> 有{' '}
                <InlineMath>{String.raw`x^\top S x = \|Ax\|^2 \ge 0`}</InlineMath>）。由实对称谱定理，存在{' '}
                <InlineMath>{String.raw`\mathbb{R}^n`}</InlineMath> 的一组标准正交特征基{' '}
                <InlineMath>{String.raw`v_1, \dots, v_n`}</InlineMath>，对应非负特征值按降序排为{' '}
                <InlineMath>{String.raw`\mu_1 \ge \dots \ge \mu_r > 0 = \mu_{r+1} = \dots = \mu_n`}</InlineMath>。
              </p>
              <p>
                令 <InlineMath>{String.raw`\sigma_i := \sqrt{\mu_i} > 0`}</InlineMath>（<InlineMath>{String.raw`1 \le i \le r`}</InlineMath>），并定义{' '}
                <InlineMath>{String.raw`u_i := \frac{1}{\sigma_i} A v_i \in \mathbb{R}^m`}</InlineMath>。检验它们的内积：
              </p>
              <BlockMath>{String.raw`\langle u_i, u_j\rangle = \frac{1}{\sigma_i\sigma_j} v_i^\top (A^\top A) v_j = \frac{\mu_j}{\sigma_i\sigma_j} \langle v_i, v_j\rangle = \delta_{ij}!`}</BlockMath>
              <p>
                故 <InlineMath>{String.raw`\{u_1, \dots, u_r\}`}</InlineMath> 在 <InlineMath>{String.raw`\mathbb{R}^m`}</InlineMath> 中严格标准正交！用 Gram–Schmidt 将其补全为{' '}
                <InlineMath>{String.raw`\mathbb{R}^m`}</InlineMath> 的标准正交基 <InlineMath>{String.raw`\{u_1, \dots, u_m\}`}</InlineMath>。对{' '}
                <InlineMath>{String.raw`i > r`}</InlineMath>，由 <InlineMath>{String.raw`\|Av_i\|^2 = v_i^\top S v_i = 0`}</InlineMath> 得{' '}
                <InlineMath>{String.raw`Av_i = 0`}</InlineMath>。于是把 <InlineMath>{String.raw`u_i, v_i`}</InlineMath> 分别排作正交矩阵{' '}
                <InlineMath>{String.raw`U, V`}</InlineMath> 的列，便有 <InlineMath>{String.raw`AV = U\Sigma`}</InlineMath>，即{' '}
                <InlineMath>{String.raw`A = U\Sigma V^\top = \sum_{i=1}^r \sigma_i u_i v_i^\top`}</InlineMath>。
              </p>
              <p>
                最后，由 Frobenius 范数的双边正交不变性立刻得到{' '}
                <InlineMath>{String.raw`\|A\|_F^2 = \|U\Sigma V^\top\|_F^2 = \|\Sigma\|_F^2 = \sum_{i=1}^r \sigma_i^2`}</InlineMath>。
              </p>
            </div>
          }
        >
          <p>
            对任意实矩阵 <InlineMath>{String.raw`A \in M_{m\times n}(\mathbb{R})`}</InlineMath>（设 <InlineMath>{String.raw`\operatorname{rank}(A) = r`}</InlineMath>），存在正交矩阵{' '}
            <InlineMath>{String.raw`U = [u_1,\dots,u_m] \in O(m)`}</InlineMath>、
            <InlineMath>{String.raw`V = [v_1,\dots,v_n] \in O(n)`}</InlineMath> 与唯一确定的正<strong>奇异值</strong>{' '}
            <InlineMath>{String.raw`\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_r > 0`}</InlineMath>，使得
          </p>
          <BlockMath>{String.raw`A \;=\; U \Sigma V^\top \;=\; \sum_{i=1}^r \sigma_i u_i v_i^\top, \qquad \|A\|_F = \sqrt{\sigma_1^2 + \dots + \sigma_r^2}.`}</BlockMath>
          <p>
            <strong>几何本质</strong>：任何线性映射 <InlineMath>{String.raw`A`}</InlineMath> 都可以拆成三步——先在定义域做正交旋转（<InlineMath>{String.raw`V^\top`}</InlineMath>），再沿正交坐标轴按倍率{' '}
            <InlineMath>{String.raw`\sigma_1, \dots, \sigma_r`}</InlineMath> 纯拉伸并把其余方向压为零（<InlineMath>{String.raw`\Sigma`}</InlineMath>），最后在陪域做正交旋转（<InlineMath>{String.raw`U`}</InlineMath>）。因此，单位球面{' '}
            <InlineMath>{String.raw`S^{n-1}`}</InlineMath> 的像必是一个主半轴为 <InlineMath>{String.raw`\sigma_i u_i`}</InlineMath> 的正交椭球！
          </p>
        </TheoremBox>

        <TheoremBox
          kind="theorem"
          title="Eckart–Young–Mirsky 最佳低秩逼近定理"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm">
              <p>
                <strong>上界</strong>：取截断 SVD <InlineMath>{String.raw`A_k = \sum_{i=1}^k \sigma_i u_i v_i^\top`}</InlineMath>（显然{' '}
                <InlineMath>{String.raw`\operatorname{rank}(A_k) = k`}</InlineMath>），则残差为{' '}
                <InlineMath>{String.raw`A - A_k = \sum_{i=k+1}^r \sigma_i u_i v_i^\top`}</InlineMath>，由正交不变性立刻算得{' '}
                <InlineMath>{String.raw`\|A - A_k\|_F^2 = \sum_{i=k+1}^r \sigma_i^2`}</InlineMath>。
              </p>
              <p>
                <strong>下界（算子范数与 Frobenius 范数思路）</strong>：对任意满足 <InlineMath>{String.raw`\operatorname{rank}(B) \le k`}</InlineMath> 的矩阵{' '}
                <InlineMath>{String.raw`B`}</InlineMath>，由秩-零度定理 <InlineMath>{String.raw`\dim\ker(B) \ge n - k`}</InlineMath>。设{' '}
                <InlineMath>{String.raw`W_{k+1} = \operatorname{span}\{v_1, \dots, v_{k+1}\}`}</InlineMath>（维数 <InlineMath>{String.raw`k+1`}</InlineMath>），由维数公式交集{' '}
                <InlineMath>{String.raw`\ker(B) \cap W_{k+1}`}</InlineMath> 维数至少为 <InlineMath>{String.raw`1`}</InlineMath>，故存在单位向量{' '}
                <InlineMath>{String.raw`x \in \ker(B) \cap W_{k+1}`}</InlineMath> 使 <InlineMath>{String.raw`Bx = 0`}</InlineMath>，从而{' '}
                <InlineMath>{String.raw`\|(A - B)x\|^2 = \|Ax\|^2 = \sum_{i=1}^{k+1} \sigma_i^2 \langle x, v_i\rangle^2 \ge \sigma_{k+1}^2`}</InlineMath>（即算子范数{' '}
                <InlineMath>{String.raw`\|A - B\|_2 \ge \sigma_{k+1}`}</InlineMath>）。更进一步，利用 Weyl 奇异值不等式{' '}
                <InlineMath>{String.raw`\sigma_{i+k}(A) \le \sigma_i(A - B)`}</InlineMath>（对每个 <InlineMath>{String.raw`i = 1, \dots, r - k`}</InlineMath> 逐项平方求和），即得{' '}
                <InlineMath>{String.raw`\|A - B\|_F^2 = \sum_{i\ge 1}\sigma_i(A-B)^2 \ge \sum_{j=k+1}^r \sigma_j(A)^2 = \|A - A_k\|_F^2`}</InlineMath>。
              </p>
            </div>
          }
        >
          <p>
            设 <InlineMath>{String.raw`A = \sum_{i=1}^r \sigma_i u_i v_i^\top`}</InlineMath> 为 SVD，对任意{' '}
            <InlineMath>{String.raw`1 \le k < r`}</InlineMath>，令截断矩阵{' '}
            <InlineMath>{String.raw`A_k := \sum_{i=1}^k \sigma_i u_i v_i^\top`}</InlineMath>。则在所有秩不超过{' '}
            <InlineMath>{String.raw`k`}</InlineMath> 的矩阵 <InlineMath>{String.raw`B`}</InlineMath> 中，<InlineMath>{String.raw`A_k`}</InlineMath> 达到 Frobenius 逼近误差的全局最小值：
          </p>
          <BlockMath>{String.raw`\min_{\operatorname{rank}(B) \le k} \|A - B\|_F \;=\; \|A - A_k\|_F \;=\; \sqrt{\sigma_{k+1}^2 + \dots + \sigma_r^2}.`}</BlockMath>
        </TheoremBox>

        <Callout type="bridge" title="跨章桥梁：用 SVD 提前看懂第 7 章的秩坍缩 T_ε 与对偶误差界">
          <p>
            考察矩阵 <InlineMath>{String.raw`T_\varepsilon = \begin{pmatrix} 1 & 1 \\ 1 & 1+\varepsilon \end{pmatrix}`}</InlineMath>（<InlineMath>{String.raw`\varepsilon > 0`}</InlineMath>）。虽然{' '}
            <InlineMath>{String.raw`\det(T_\varepsilon) = \varepsilon \ne 0`}</InlineMath> 导致代数秩严格等于 2，但由 Eckart–Young 定理，它到秩-1 矩阵集合的最短 Frobenius 距离只有{' '}
            <InlineMath>{String.raw`\sigma_2(T_\varepsilon) \approx \varepsilon / 2`}</InlineMath>！第 7 章将会揭示：正是这种「代数秩不连续、但奇异值与 Frobenius 误差连续」的深刻张力，迫使算术张量几何必须引入带有对偶误差修正的模谱泛函。
          </p>
        </Callout>

        <LinearAlgebraSvdLab />
      </Section>

      {/* ==================== SECTION 0.5 ==================== */}
      <Section
        id="sec-0-5"
        number="0.5"
        title="交错多线性形式与外代数 ∧ᵖV"
        subtitle="从有向面积与无坐标行列式出发，抵达贯穿第 4、7、9 章的楔积与反对易子恒等式"
      >
        <p>
          高中解析几何里，两个平面向量 <InlineMath>{String.raw`u = (u_1, u_2)`}</InlineMath> 与{' '}
          <InlineMath>{String.raw`v = (v_1, v_2)`}</InlineMath> 张成的平行四边形<strong>有向面积</strong>由二阶行列式{' '}
          <InlineMath>{String.raw`u_1 v_2 - u_2 v_1`}</InlineMath> 给出；三维空间中三个向量的<strong>有向体积</strong>由三阶行列式给出。它们共有两条神奇的代数律：（1）对每个输入向量分别线性；（2）只要出现两个相同的输入向量，面积/体积必然塌缩为零！这正是<strong>外代数（exterior algebra）</strong>的起点。
        </p>

        <TheoremBox kind="definition" title="交错多线性映射、外幂 ∧ᵖV 与楔积 ∧" badge="classical">
          <p>
            设 <InlineMath>{String.raw`V`}</InlineMath> 是任意域 <InlineMath>{String.raw`k`}</InlineMath> 上的{' '}
            <InlineMath>{String.raw`n`}</InlineMath> 维向量空间。一个 <InlineMath>{String.raw`p`}</InlineMath>-重线性映射{' '}
            <InlineMath>{String.raw`\omega: V^p \to U`}</InlineMath> 称为<strong>交错的（alternating）</strong>，如果只要某两个变元相等（存在{' '}
            <InlineMath>{String.raw`i \ne j`}</InlineMath> 使 <InlineMath>{String.raw`v_i = v_j`}</InlineMath>），就有{' '}
            <InlineMath>{String.raw`\omega(v_1, \dots, v_p) = 0`}</InlineMath>。
          </p>
          <p className="mt-2">
            把这种性质编码为万有乘法，即得 <InlineMath>{String.raw`V`}</InlineMath> 的 <strong><InlineMath>{String.raw`p`}</InlineMath> 次外幂（exterior power）</strong>{' '}
            <InlineMath>{String.raw`\bigwedge\nolimits^p V`}</InlineMath>（它由形式楔积{' '}
            <InlineMath>{String.raw`v_1 \wedge \dots \wedge v_p`}</InlineMath> 张成，满足多重线性性与交错关系{' '}
            <InlineMath>{String.raw`v \wedge v = 0`}</InlineMath>）。取{' '}
            <InlineMath>{String.raw`V`}</InlineMath> 的基 <InlineMath>{String.raw`\{e_1, \dots, e_n\}`}</InlineMath>，则全部严格递增下标的楔积
          </p>
          <BlockMath>{String.raw`\bigl\{\, e_{i_1} \wedge e_{i_2} \wedge \dots \wedge e_{i_p} \;\big|\; 1 \le i_1 < i_2 < \dots < i_p \le n \,\bigr\}`}</BlockMath>
          <p>
            构成 <InlineMath>{String.raw`\bigwedge\nolimits^p V`}</InlineMath> 的一组基，故维数为组合数{' '}
            <InlineMath>{String.raw`\dim\bigl(\bigwedge\nolimits^p V\bigr) = \binom{n}{p}`}</InlineMath>（当{' '}
            <InlineMath>{String.raw`p > n`}</InlineMath> 时为零空间，且约定 <InlineMath>{String.raw`\bigwedge\nolimits^0 V = k`}</InlineMath>）。
            把所有阶次直和起来得到总<strong>外代数</strong>{' '}
            <InlineMath>{String.raw`\bigwedge\nolimits^* V := \bigoplus_{p=0}^n \bigwedge\nolimits^p V`}</InlineMath>，总维数为{' '}
            <InlineMath>{String.raw`\sum_{p=0}^n \binom{n}{p} = 2^n`}</InlineMath>。
          </p>
        </TheoremBox>

        <p>
          <strong>从 <InlineMath>{String.raw`v\wedge v = 0`}</InlineMath> 立即导出反对称性</strong>：对任意{' '}
          <InlineMath>{String.raw`u, v \in V`}</InlineMath>，将 <InlineMath>{String.raw`(u+v) \wedge (u+v) = 0`}</InlineMath> 按双线性展开：
        </p>
        <BlockMath>{String.raw`0 = (u+v)\wedge(u+v) = \underbrace{u\wedge u}_{=0} + u\wedge v + v\wedge u + \underbrace{v\wedge v}_{=0} \;\Longrightarrow\; v \wedge u = -u \wedge v.`}</BlockMath>
        <p>
          注意这个推导<strong>甚至在特征 2 的有限域 <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 上也完全有效</strong>（在{' '}
          <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 中 <InlineMath>{String.raw`-1 = 1`}</InlineMath>，反对称性推不出{' '}
          <InlineMath>{String.raw`v\wedge v = 0`}</InlineMath>，因此严谨定义必须从交错性 <InlineMath>{String.raw`v\wedge v = 0`}</InlineMath> 出发！）。
          由这条法则立刻得到两条极其优美的几何结论：
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          <li>
            <strong>线性相关的精确判据</strong>：<InlineMath>{String.raw`v_1, \dots, v_p \in V`}</InlineMath> 线性相关{' '}
            <InlineMath>{String.raw`\iff v_1 \wedge \dots \wedge v_p = 0`}</InlineMath>。例如在二维平面中，
            <InlineMath>{String.raw`u \wedge v = (u_1 e_1 + u_2 e_2)\wedge(v_1 e_1 + v_2 e_2) = (u_1 v_2 - u_2 v_1)\,e_1\wedge e_2`}</InlineMath>，系数正是二阶行列式！
          </li>
          <li>
            <strong>行列式的无坐标本质</strong>：因为最高外幂 <InlineMath>{String.raw`\bigwedge\nolimits^n V`}</InlineMath> 的维数为{' '}
            <InlineMath>{String.raw`\binom{n}{n} = 1`}</InlineMath>，任意线性算子 <InlineMath>{String.raw`T: V \to V`}</InlineMath> 诱导的映射{' '}
            <InlineMath>{String.raw`\bigwedge\nolimits^n T: v_1\wedge\dots\wedge v_n \mapsto T(v_1)\wedge\dots\wedge T(v_n)`}</InlineMath>{' '}
            必然只是乘以某个唯一标量——这个标量恰好就是 <InlineMath>{String.raw`\det(T)`}</InlineMath>！于是{' '}
            <InlineMath>{String.raw`\det(S\circ T) = \det(S)\det(T)`}</InlineMath> 与行列式的基无关性瞬间变成了一行平凡事实。
          </li>
        </ul>

        <p>
          最后，为了给第 4 章的「欧氏测地线」铺好最后一块基石，我们在外代数 <InlineMath>{String.raw`\bigwedge\nolimits^* k^n`}</InlineMath> 上引入一对互为「升降阶梯」的基本算子：<strong>产生算子 <InlineMath>{String.raw`L_i`}</InlineMath></strong> 与<strong>内收缩算子 <InlineMath>{String.raw`D_j`}</InlineMath></strong>。
        </p>

        <TheoremBox
          kind="theorem"
          title="外代数产生算子 L_i、内收缩算子 D_j 与正则反对易关系"
          badge="classical"
          proof={
            <div className="space-y-2.5 text-sm">
              <p>
                按有序子集基 <InlineMath>{String.raw`e_S := e_{s_1}\wedge\dots\wedge e_{s_p}`}</InlineMath>（其中{' '}
                <InlineMath>{String.raw`S = \{s_1 < \dots < s_p\} \subseteq \{1, \dots, n\}`}</InlineMath>）逐基元检验。记{' '}
                <InlineMath>{String.raw`\operatorname{pos}(a, S) := |\{s \in S \mid s < a\}|`}</InlineMath> 为{' '}
                <InlineMath>{String.raw`S`}</InlineMath> 中严格小于 <InlineMath>{String.raw`a`}</InlineMath> 的指标个数。
              </p>
              <p>
                <strong>情形 1：<InlineMath>{String.raw`i = j`}</InlineMath></strong>。
                若 <InlineMath>{String.raw`i \notin S`}</InlineMath>，则 <InlineMath>{String.raw`D_i(e_S) = 0`}</InlineMath>，故{' '}
                <InlineMath>{String.raw`L_i D_i(e_S) = 0`}</InlineMath>；而 <InlineMath>{String.raw`L_i(e_S) = (-1)^{\operatorname{pos}(i,S)} e_{S\cup\{i\}}`}</InlineMath>，且{' '}
                <InlineMath>{String.raw`S\cup\{i\}`}</InlineMath> 中小于 <InlineMath>{String.raw`i`}</InlineMath> 的元素个数仍是{' '}
                <InlineMath>{String.raw`\operatorname{pos}(i,S)`}</InlineMath>，故再施 <InlineMath>{String.raw`D_i`}</InlineMath> 乘以同一个符号因子，得{' '}
                <InlineMath>{String.raw`D_i L_i(e_S) = (-1)^{2\operatorname{pos}(i,S)} e_S = e_S`}</InlineMath>，两项相加为{' '}
                <InlineMath>{String.raw`e_S`}</InlineMath>。
                若 <InlineMath>{String.raw`i \in S`}</InlineMath>，则 <InlineMath>{String.raw`L_i(e_S) = 0`}</InlineMath>，而{' '}
                <InlineMath>{String.raw`L_i D_i(e_S) = (-1)^{2\operatorname{pos}(i,S)} e_S = e_S`}</InlineMath>，两项相加仍为{' '}
                <InlineMath>{String.raw`e_S`}</InlineMath>！
              </p>
              <p>
                <strong>情形 2：<InlineMath>{String.raw`i \ne j`}</InlineMath></strong>。
                若 <InlineMath>{String.raw`i \in S`}</InlineMath> 或 <InlineMath>{String.raw`j \notin S`}</InlineMath>，则两条路径{' '}
                <InlineMath>{String.raw`D_j L_i(e_S)`}</InlineMath> 与 <InlineMath>{String.raw`L_i D_j(e_S)`}</InlineMath> 均为{' '}
                <InlineMath>{String.raw`0`}</InlineMath>，和为 <InlineMath>{String.raw`0`}</InlineMath>。
                剩余唯一非平凡情形为 <InlineMath>{String.raw`i \notin S`}</InlineMath> 且 <InlineMath>{String.raw`j \in S`}</InlineMath>，此时两项均产出同一个目标基元{' '}
                <InlineMath>{String.raw`e_{S'}`}</InlineMath>（<InlineMath>{String.raw`S' = (S \cup \{i\}) \setminus \{j\}`}</InlineMath>），只需比较符号：
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  若 <InlineMath>{String.raw`i < j`}</InlineMath>：先插入 <InlineMath>{String.raw`i`}</InlineMath> 使小于{' '}
                  <InlineMath>{String.raw`j`}</InlineMath> 的元素多出 1 个，故{' '}
                  <InlineMath>{String.raw`D_j L_i(e_S)`}</InlineMath> 的符号为{' '}
                  <InlineMath>{String.raw`(-1)^{\operatorname{pos}(i,S)+\operatorname{pos}(j,S)+1}`}</InlineMath>；而先删去{' '}
                  <InlineMath>{String.raw`j`}</InlineMath> 不影响小于 <InlineMath>{String.raw`i`}</InlineMath> 的元素个数，故{' '}
                  <InlineMath>{String.raw`L_i D_j(e_S)`}</InlineMath> 的符号为{' '}
                  <InlineMath>{String.raw`(-1)^{\operatorname{pos}(j,S)+\operatorname{pos}(i,S)}`}</InlineMath>——二者恰好反号抵消！
                </li>
                <li>
                  若 <InlineMath>{String.raw`i > j`}</InlineMath>：先插入 <InlineMath>{String.raw`i`}</InlineMath> 不改变小于{' '}
                  <InlineMath>{String.raw`j`}</InlineMath> 的计数，符号为{' '}
                  <InlineMath>{String.raw`(-1)^{\operatorname{pos}(i,S)+\operatorname{pos}(j,S)}`}</InlineMath>；先删去{' '}
                  <InlineMath>{String.raw`j`}</InlineMath> 使小于 <InlineMath>{String.raw`i`}</InlineMath> 的元素减少 1 个，符号为{' '}
                  <InlineMath>{String.raw`(-1)^{\operatorname{pos}(j,S)+\operatorname{pos}(i,S)-1}`}</InlineMath>——同样精确抵消为{' '}
                  <InlineMath>{String.raw`0`}</InlineMath>！
                </li>
              </ul>
              <p>
                整个证明仅涉及整数系数 <InlineMath>{String.raw`0, \pm 1`}</InlineMath>，因此在{' '}
                <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 上（进而对<strong>任意域</strong> <InlineMath>{String.raw`k`}</InlineMath>）无条件成立！
              </p>
            </div>
          }
        >
          <p>
            在 <InlineMath>{String.raw`\bigwedge\nolimits^* k^n`}</InlineMath> 的有序子集基 <InlineMath>{String.raw`\{e_S\}`}</InlineMath> 上，定义<strong>左楔乘（产生）算子</strong>{' '}
            <InlineMath>{String.raw`L_i(\omega) := e_i \wedge \omega`}</InlineMath> 与<strong>内收缩（湮灭）算子</strong>{' '}
            <InlineMath>{String.raw`D_j`}</InlineMath>：
          </p>
          <BlockMath>{String.raw`L_i(e_S) := \begin{cases} 0, & i \in S, \\ (-1)^{|\{s\in S : s < i\}|} e_{S\cup\{i\}}, & i \notin S, \end{cases} \qquad D_j(e_S) := \begin{cases} 0, & j \notin S, \\ (-1)^{|\{s\in S : s < j\}|} e_{S\setminus\{j\}}, & j \in S. \end{cases}`}</BlockMath>
          <p>
            则对任意指标 <InlineMath>{String.raw`1 \le i, j \le n`}</InlineMath>，它们满足整系数<strong>正则反对易关系（Canonical Anticommutation Relations）</strong>：
          </p>
          <BlockMath>{String.raw`L_i L_j + L_j L_i = 0, \qquad D_i D_j + D_j D_i = 0, \qquad D_j L_i + L_i D_j = \delta_{ij} I.`}</BlockMath>
        </TheoremBox>

        <Callout type="bridge" title="跨章桥梁：外代数如何一举串联第 4 章、第 7 章与第 9 章">
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            <li>
              <strong>第 4 章（欧氏谱平坦存在性，Lemma 3.2）</strong>：正是整系数反对易关系{' '}
              <InlineMath>{String.raw`D_j L_i + L_i D_j = \delta_{ij} I`}</InlineMath> 允许我们在<strong>任意域</strong>{' '}
              <InlineMath>{String.raw`k`}</InlineMath> 上的外幂空间 <InlineMath>{String.raw`\bigwedge\nolimits^b k^Q`}</InlineMath> 中构造完全无分母的算子测地线。
            </li>
            <li>
              <strong>第 7 章（加权外幂范数）</strong>：对矩阵取 <InlineMath>{String.raw`k`}</InlineMath> 次外幂{' '}
              <InlineMath>{String.raw`\bigwedge\nolimits^k A`}</InlineMath>，其最大奇异值正是前{' '}
              <InlineMath>{String.raw`k`}</InlineMath> 个奇异值之积 <InlineMath>{String.raw`\sigma_1 \cdots \sigma_k`}</InlineMath>，把高阶行列式与低秩稳定性统一起来。
            </li>
            <li>
              <strong>第 9 章（Vojta 猜想的秩-1 欧拉向量消去律）</strong>：把所有在素数{' '}
              <InlineMath>{String.raw`p`}</InlineMath> 处出现分母的切向量分解为 <InlineMath>{String.raw`v_i = u_i + \lambda_i \theta_w`}</InlineMath>（所有极点指向同一个秩-1 方向{' '}
              <InlineMath>{String.raw`\theta_w`}</InlineMath>），代入外积 <InlineMath>{String.raw`v_1 \wedge \dots \wedge v_l`}</InlineMath> 展开后，凡是选到两份及以上{' '}
              <InlineMath>{String.raw`\theta_w`}</InlineMath> 的项全因 <InlineMath>{String.raw`\theta_w \wedge \theta_w = 0`}</InlineMath> 瞬间清零！
            </li>
          </ul>
        </Callout>

        <FieldsExteriorLab />
      </Section>

      {/* ==================== SECTION 0.6: EXERCISES ==================== */}
      <Section
        id="sec-0-6"
        number="0.6"
        title="本章习题与巩固练习"
        subtitle="涵盖有限域运算、商空间与秩-零度、相似不变量、手算 SVD 与外代数反对易子；请先独立推导，再展开提示与解答"
      >
        <div className="space-y-4">
          <ExerciseCard
            id="ex-0-1"
            number={1}
            difficulty="basic"
            title="有限域 𝔽₇ 上的线性方程组与 ℤ/6ℤ 中的消元障碍"
            prompt={
              <>
                <p>
                  （1）在有限域 <InlineMath>{String.raw`\mathbb{F}_7 = \mathbb{Z}/7\mathbb{Z}`}</InlineMath> 上，利用乘法逆元解二元线性方程组：
                </p>
                <BlockMath>{String.raw`\begin{cases} 3x + 2y \equiv 5 \pmod{7}, \\ 4x + y \equiv 3 \pmod{7}. \end{cases}`}</BlockMath>
                <p>
                  （2）证明同余方程 <InlineMath>{String.raw`2x \equiv 3 \pmod{6}`}</InlineMath> 在环{' '}
                  <InlineMath>{String.raw`\mathbb{Z}/6\mathbb{Z}`}</InlineMath> 中无解，并用零因子解释原因。
                </p>
              </>
            }
            hint={
              <>
                先在 <InlineMath>{String.raw`\mathbb{F}_7`}</InlineMath> 中算出系数矩阵的行列式{' '}
                <InlineMath>{String.raw`D = 3\cdot 1 - 2\cdot 4 \pmod 7`}</InlineMath>，求出{' '}
                <InlineMath>{String.raw`D^{-1} \pmod 7`}</InlineMath> 后直接用逆矩阵或代入消元求解；
                对第（2）问，给方程两边同时乘以 <InlineMath>{String.raw`2`}</InlineMath> 的零因子搭档 <InlineMath>{String.raw`3`}</InlineMath>！
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>（1）</strong>：在 <InlineMath>{String.raw`\mathbb{F}_7`}</InlineMath> 中，系数矩阵{' '}
                  <InlineMath>{String.raw`A = \begin{pmatrix} 3 & 2 \\ 4 & 1 \end{pmatrix}`}</InlineMath> 的行列式为{' '}
                  <InlineMath>{String.raw`\det(A) = 3\cdot 1 - 2\cdot 4 = -5 \equiv 2 \pmod 7`}</InlineMath>。因{' '}
                  <InlineMath>{String.raw`2 \cdot 4 = 8 \equiv 1 \pmod 7`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`2^{-1} = 4`}</InlineMath>。
                </p>
                <p>
                  <strong>方法一（代入消元）</strong>：由第二式得{' '}
                  <InlineMath>{String.raw`y \equiv 3 - 4x \equiv 3 + 3x \pmod 7`}</InlineMath>，代入第一式：
                </p>
                <BlockMath>{String.raw`3x + 2(3 + 3x) = 9x + 6 \equiv 2x + 6 \equiv 5 \pmod 7 \;\Longrightarrow\; 2x \equiv 6 \pmod 7.`}</BlockMath>
                <p>
                  两边同乘逆元 <InlineMath>{String.raw`2^{-1} = 4`}</InlineMath>，得{' '}
                  <InlineMath>{String.raw`x \equiv 4 \cdot 6 = 24 \equiv 3 \pmod 7`}</InlineMath>，继而{' '}
                  <InlineMath>{String.raw`y \equiv 3 + 3\cdot 3 = 12 \equiv 5 \pmod 7`}</InlineMath>。
                </p>
                <p>
                  <strong>方法二（矩阵求逆）</strong>：
                  <InlineMath>{String.raw`A^{-1} = 2^{-1}\begin{pmatrix} 1 & -2 \\ -4 & 3 \end{pmatrix} \equiv 4\begin{pmatrix} 1 & 5 \\ 3 & 3 \end{pmatrix} \equiv \begin{pmatrix} 4 & 6 \\ 5 & 5 \end{pmatrix} \pmod 7`}</InlineMath>，于是{' '}
                  <InlineMath>{String.raw`\begin{pmatrix} x \\ y \end{pmatrix} \equiv \begin{pmatrix} 4 & 6 \\ 5 & 5 \end{pmatrix}\begin{pmatrix} 5 \\ 3 \end{pmatrix} = \begin{pmatrix} 38 \\ 40 \end{pmatrix} \equiv \begin{pmatrix} 3 \\ 5 \end{pmatrix} \pmod 7`}</InlineMath>。
                  代回原方程：<InlineMath>{String.raw`3\cdot 3 + 2\cdot 5 = 19 \equiv 5`}</InlineMath>，
                  <InlineMath>{String.raw`4\cdot 3 + 5 = 17 \equiv 3 \pmod 7`}</InlineMath>，完全精确！
                </p>
                <p>
                  <strong>（2）</strong>：若存在整数 <InlineMath>{String.raw`x`}</InlineMath> 使{' '}
                  <InlineMath>{String.raw`2x \equiv 3 \pmod 6`}</InlineMath>，两边同乘零因子搭档{' '}
                  <InlineMath>{String.raw`3`}</InlineMath> 得 <InlineMath>{String.raw`6x \equiv 9 \pmod 6`}</InlineMath>，即{' '}
                  <InlineMath>{String.raw`0 \equiv 3 \pmod 6`}</InlineMath>，矛盾！（等价地，
                  <InlineMath>{String.raw`2x - 6k = 2(x - 3k)`}</InlineMath> 必为偶数，不可能等于奇数 3。）
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-0-2"
            number={2}
            difficulty="basic"
            title="多项式求导算子的矩阵、核、像与商空间同构"
            prompt={
              <>
                考虑三次以下实多项式空间 <InlineMath>{String.raw`V = \mathbb{R}[x]_{\le 3}`}</InlineMath>（取基{' '}
                <InlineMath>{String.raw`\mathcal{B} = (1, x, x^2, x^3)`}</InlineMath>）上的求导线性算子{' '}
                <InlineMath>{String.raw`D: V \to V,\; D(p) = p'`}</InlineMath>。
                请写出 <InlineMath>{String.raw`D`}</InlineMath> 在基 <InlineMath>{String.raw`\mathcal{B}`}</InlineMath> 下的{' '}
                <InlineMath>{String.raw`4\times 4`}</InlineMath> 矩阵，求出 <InlineMath>{String.raw`\ker(D)`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`\operatorname{im}(D)`}</InlineMath> 的基并验证秩-零度定理，并指出商空间{' '}
                <InlineMath>{String.raw`V / \ker(D)`}</InlineMath> 的几何意义（陪集代表什么）。
              </>
            }
            hint={
              <>
                逐个计算 <InlineMath>{String.raw`D(1), D(x), D(x^2), D(x^3)`}</InlineMath> 并排成矩阵的四列；回想微积分中「导数相同的两个函数相差什么？」
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  逐项求导：<InlineMath>{String.raw`D(1) = 0,\, D(x) = 1,\, D(x^2) = 2x,\, D(x^3) = 3x^2`}</InlineMath>。将其坐标排为列向量即得：
                </p>
                <BlockMath>{String.raw`[D]_{\mathcal{B}} = \begin{pmatrix} 0 & 1 & 0 & 0 \\ 0 & 0 & 2 & 0 \\ 0 & 0 & 0 & 3 \\ 0 & 0 & 0 & 0 \end{pmatrix}.`}</BlockMath>
                <p>
                  <strong>核与像</strong>：<InlineMath>{String.raw`\ker(D) = \operatorname{span}\{1\}`}</InlineMath>（全体常数多项式，
                  <InlineMath>{String.raw`\dim\ker(D) = 1`}</InlineMath>）；
                  <InlineMath>{String.raw`\operatorname{im}(D) = \operatorname{span}\{1, x, x^2\} = \mathbb{R}[x]_{\le 2}`}</InlineMath>（
                  <InlineMath>{String.raw`\dim\operatorname{im}(D) = 3`}</InlineMath>）。验证秩-零度定理：
                  <InlineMath>{String.raw`1 + 3 = 4 = \dim V`}</InlineMath>。
                </p>
                <p>
                  <strong>商空间意义</strong>：在 <InlineMath>{String.raw`V / \ker(D)`}</InlineMath> 中，
                  <InlineMath>{String.raw`p \sim q \iff p - q \in \ker(D) \iff p(x) - q(x) = C`}</InlineMath>（相差一个积分常数！）。
                  因此每个陪集 <InlineMath>{String.raw`[p] = p + C`}</InlineMath> 正是微积分里的「不定积分族」，且第一同构定理给出{' '}
                  <InlineMath>{String.raw`V / \ker(D) \cong \operatorname{im}(D) = \mathbb{R}[x]_{\le 2}`}</InlineMath>（维数{' '}
                  <InlineMath>{String.raw`4 - 1 = 3`}</InlineMath>）。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-0-3"
            number={3}
            difficulty="intermediate"
            title="迹的不变性与矩阵换位子 AB − BA = Iₙ 的不可能性（以及 𝔽₂ 上的惊人反例！）"
            prompt={
              <>
                <p>
                  （1）利用迹的线性性与循环不变性 <InlineMath>{String.raw`\operatorname{tr}(AB) = \operatorname{tr}(BA)`}</InlineMath>，证明在实数域{' '}
                  <InlineMath>{String.raw`\mathbb{R}`}</InlineMath>（或任意特征为 0 的域）上，<strong>不存在</strong>任何{' '}
                  <InlineMath>{String.raw`n\times n`}</InlineMath> 矩阵 <InlineMath>{String.raw`A, B`}</InlineMath>（<InlineMath>{String.raw`n \ge 1`}</InlineMath>）满足换位子方程{' '}
                  <InlineMath>{String.raw`AB - BA = I_n`}</InlineMath>。
                </p>
                <p>
                  （2）若把标量域换成有限域 <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 并取{' '}
                  <InlineMath>{String.raw`n = 2`}</InlineMath>，上述结论还成立吗？请显式构造一对{' '}
                  <InlineMath>{String.raw`A, B \in M_2(\mathbb{F}_2)`}</InlineMath> 使得 <InlineMath>{String.raw`AB - BA = I_2`}</InlineMath>！
                </p>
              </>
            }
            hint={
              <>
                对等式两边同时取迹 <InlineMath>{String.raw`\operatorname{tr}`}</InlineMath>；在第（2）问中注意在{' '}
                <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 里 <InlineMath>{String.raw`\operatorname{tr}(I_2) = 1 + 1 = 0`}</InlineMath>，尝试用简单的 0-1 上/下三角矩阵相乘！
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>（1）</strong>：假若存在 <InlineMath>{String.raw`A, B \in M_n(\mathbb{R})`}</InlineMath> 满足{' '}
                  <InlineMath>{String.raw`AB - BA = I_n`}</InlineMath>，两边取迹：
                </p>
                <BlockMath>{String.raw`\operatorname{tr}(I_n) = \operatorname{tr}(AB - BA) = \operatorname{tr}(AB) - \operatorname{tr}(BA) = 0.`}</BlockMath>
                <p>
                  但 <InlineMath>{String.raw`\operatorname{tr}(I_n) = n \ge 1`}</InlineMath>，在实数域中 <InlineMath>{String.raw`n \ne 0`}</InlineMath>，导出矛盾！
                  （注：在无穷维函数空间上，微分算子 <InlineMath>{String.raw`D = \frac{d}{dx}`}</InlineMath> 与乘法算子{' '}
                  <InlineMath>{String.raw`X = x\cdot`}</InlineMath> 却满足 <InlineMath>{String.raw`DX - XD = I`}</InlineMath>，这也从侧面说明量子力学正则对易关系不可能在有限维实/复空间实现。）
                </p>
                <p>
                  <strong>（2）</strong>：在 <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 上取 <InlineMath>{String.raw`n = 2`}</InlineMath> 时，
                  <InlineMath>{String.raw`\operatorname{tr}(I_2) = 1 + 1 = 0`}</InlineMath>，障碍消失了！取
                </p>
                <BlockMath>{String.raw`A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}, \qquad B = \begin{pmatrix} 0 & 0 \\ 1 & 0 \end{pmatrix} \in M_2(\mathbb{F}_2).`}</BlockMath>
                <p>
                  直接计算得 <InlineMath>{String.raw`AB = \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}`}</InlineMath>、
                  <InlineMath>{String.raw`BA = \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}`}</InlineMath>，而在{' '}
                  <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 中减法即加法（<InlineMath>{String.raw`-1 = 1`}</InlineMath>），故{' '}
                  <InlineMath>{String.raw`AB - BA = AB + BA = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} = I_2`}</InlineMath>！
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-0-4"
            number={4}
            difficulty="intermediate"
            title="手算无实特征值矩阵的精确 SVD 与 Eckart–Young 最佳秩-1 逼近"
            prompt={
              <>
                <p>
                  考虑非对称实矩阵 <InlineMath>{String.raw`A = \begin{pmatrix} 1 & 3 \\ -3 & -1 \end{pmatrix}`}</InlineMath>。
                </p>
                <ol className="list-decimal space-y-1 pl-5">
                  <li>
                    计算 <InlineMath>{String.raw`\operatorname{tr}(A)`}</InlineMath>、<InlineMath>{String.raw`\det(A)`}</InlineMath> 与特征值，验证{' '}
                    <InlineMath>{String.raw`A`}</InlineMath> <strong>没有实特征值</strong>；
                  </li>
                  <li>
                    通过对 <InlineMath>{String.raw`A^\top A`}</InlineMath> 正交对角化，手算 <InlineMath>{String.raw`A`}</InlineMath> 的精确奇异值分解{' '}
                    <InlineMath>{String.raw`A = \sigma_1 u_1 v_1^\top + \sigma_2 u_2 v_2^\top`}</InlineMath>；
                  </li>
                  <li>
                    写出 Eckart–Young 最佳秩-1 逼近矩阵 <InlineMath>{String.raw`A_1`}</InlineMath>，并直接按元素核验{' '}
                    <InlineMath>{String.raw`\|A\|_F^2 = \sigma_1^2 + \sigma_2^2`}</InlineMath> 与{' '}
                    <InlineMath>{String.raw`\|A - A_1\|_F = \sigma_2`}</InlineMath>。
                  </li>
                </ol>
              </>
            }
            hint={
              <>
                先算对称阵 <InlineMath>{String.raw`A^\top A = \begin{pmatrix} 10 & 6 \\ 6 & 10 \end{pmatrix}`}</InlineMath>，它的特征值与特征向量几乎可以口算得出（
                <InlineMath>{String.raw`10 \pm 6`}</InlineMath>），然后再用 <InlineMath>{String.raw`u_i = \frac{1}{\sigma_i} A v_i`}</InlineMath> 算出左奇异向量！
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>（1）特征值</strong>：<InlineMath>{String.raw`\operatorname{tr}(A) = 1 + (-1) = 0`}</InlineMath>，
                  <InlineMath>{String.raw`\det(A) = -1 - (-9) = 8`}</InlineMath>。特征方程为{' '}
                  <InlineMath>{String.raw`\lambda^2 + 8 = 0`}</InlineMath>，故两特征值为纯虚数{' '}
                  <InlineMath>{String.raw`\lambda = \pm 2\sqrt{2}\,i`}</InlineMath>，不存在任何实特征向量。
                </p>
                <p>
                  <strong>（2）精确 SVD</strong>：计算对称正定阵
                </p>
                <BlockMath>{String.raw`A^\top A = \begin{pmatrix} 1 & -3 \\ 3 & -1 \end{pmatrix}\begin{pmatrix} 1 & 3 \\ -3 & -1 \end{pmatrix} = \begin{pmatrix} 10 & 6 \\ 6 & 10 \end{pmatrix}.`}</BlockMath>
                <p>
                  它的两个特征值为 <InlineMath>{String.raw`\mu_1 = 10 + 6 = 16`}</InlineMath> 与{' '}
                  <InlineMath>{String.raw`\mu_2 = 10 - 6 = 4`}</InlineMath>，因此奇异值为精确整数{' '}
                  <InlineMath>{String.raw`\sigma_1 = 4,\; \sigma_2 = 2`}</InlineMath>！对应标准正交右奇异向量为
                </p>
                <BlockMath>{String.raw`v_1 = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix}, \qquad v_2 = \frac{1}{\sqrt{2}}\begin{pmatrix} -1 \\ 1 \end{pmatrix}.`}</BlockMath>
                <p>代入 <InlineMath>{String.raw`u_i = \frac{1}{\sigma_i} A v_i`}</InlineMath> 得左奇异向量：</p>
                <BlockMath>{String.raw`u_1 = \frac{1}{4}\cdot\frac{1}{\sqrt{2}}\begin{pmatrix} 4 \\ -4 \end{pmatrix} = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ -1 \end{pmatrix}, \qquad u_2 = \frac{1}{2}\cdot\frac{1}{\sqrt{2}}\begin{pmatrix} 2 \\ 2 \end{pmatrix} = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix}.`}</BlockMath>
                <p>
                  <strong>（3）Eckart–Young 最佳秩-1 逼近与误差校验</strong>：
                </p>
                <BlockMath>{String.raw`A_1 = \sigma_1 u_1 v_1^\top = 4 \cdot \frac{1}{2}\begin{pmatrix} 1 \\ -1 \end{pmatrix}\begin{pmatrix} 1 & 1 \end{pmatrix} = \begin{pmatrix} 2 & 2 \\ -2 & -2 \end{pmatrix}, \qquad A - A_1 = \begin{pmatrix} -1 & 1 \\ -1 & 1 \end{pmatrix}.`}</BlockMath>
                <p>
                  逐项验证：<InlineMath>{String.raw`\|A\|_F^2 = 1^2 + 3^2 + (-3)^2 + (-1)^2 = 20 = 4^2 + 2^2 = \sigma_1^2 + \sigma_2^2`}</InlineMath>，且{' '}
                  <InlineMath>{String.raw`\|A - A_1\|_F = \sqrt{(-1)^2 + 1^2 + (-1)^2 + 1^2} = \sqrt{4} = 2 = \sigma_2`}</InlineMath>！
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-0-5"
            number={5}
            difficulty="challenge"
            title="外代数反对易子验算与秩-1 方向消去律（直通第 4 章与第 9 章）"
            prompt={
              <>
                <p>
                  （1）在 <InlineMath>{String.raw`\bigwedge\nolimits^* \mathbb{R}^3`}</InlineMath> 上，按 §0.5 定义直接分步计算{' '}
                  <InlineMath>{String.raw`(D_2 L_1 + L_1 D_2)(e_2 \wedge e_3)`}</InlineMath> 与{' '}
                  <InlineMath>{String.raw`(D_2 L_2 + L_2 D_2)(e_1 \wedge e_3)`}</InlineMath>，核验{' '}
                  <InlineMath>{String.raw`D_j L_i + L_i D_j = \delta_{ij} I`}</InlineMath>。
                </p>
                <p>
                  （2）设 <InlineMath>{String.raw`V`}</InlineMath> 为向量空间，<InlineMath>{String.raw`\theta \in V`}</InlineMath> 为固定非零向量，另有三个向量写成{' '}
                  <InlineMath>{String.raw`v_i = u_i + c_i \theta`}</InlineMath>（<InlineMath>{String.raw`i = 1, 2, 3,\; c_i \in k`}</InlineMath>）。
                  请完全展开 <InlineMath>{String.raw`v_1 \wedge v_2 \wedge v_3 \in \bigwedge\nolimits^3 V`}</InlineMath>，并证明结果中关于标量{' '}
                  <InlineMath>{String.raw`(c_1, c_2, c_3)`}</InlineMath> <strong>至多为一次</strong>（所有含{' '}
                  <InlineMath>{String.raw`c_i c_j`}</InlineMath> 或 <InlineMath>{String.raw`c_1 c_2 c_3`}</InlineMath> 的项全部严格消失！）。
                </p>
              </>
            }
            hint={
              <>
                第（1）问务必仔细记录每次把 <InlineMath>{String.raw`e_i`}</InlineMath> 换位到有序位置时产生的符号{' '}
                <InlineMath>{String.raw`(-1)^k`}</InlineMath>（也可以在实验 0.2 的标签 2 核对！）；第（2）问按多重线性性展开全部{' '}
                <InlineMath>{String.raw`2^3 = 8`}</InlineMath> 项，再用交错性 <InlineMath>{String.raw`\theta \wedge \theta = 0`}</InlineMath> 消去重复项。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>（1）反对易子逐项计算</strong>：
                </p>
                <BlockMath>{String.raw`\begin{aligned}
L_1(e_2 \wedge e_3) &= e_1 \wedge e_2 \wedge e_3 \;\Longrightarrow\; D_2 L_1(e_2 \wedge e_3) = (-1)^1 e_1 \wedge e_3 = -e_1 \wedge e_3, \\
D_2(e_2 \wedge e_3) &= (-1)^0 e_3 = e_3 \;\Longrightarrow\; L_1 D_2(e_2 \wedge e_3) = e_1 \wedge e_3, \\
\text{故 } (D_2 L_1 + L_1 D_2)(e_2 \wedge e_3) &= -e_1 \wedge e_3 + e_1 \wedge e_3 = 0 = \delta_{1,2}\,(e_2 \wedge e_3).
\end{aligned}`}</BlockMath>
                <p>再算第二式（<InlineMath>{String.raw`i = j = 2`}</InlineMath>）：</p>
                <BlockMath>{String.raw`\begin{aligned}
L_2(e_1 \wedge e_3) &= (-1)^1 e_1 \wedge e_2 \wedge e_3 \;\Longrightarrow\; D_2 L_2(e_1 \wedge e_3) = (-1)^1 \cdot (-1)^1 e_1 \wedge e_3 = e_1 \wedge e_3, \\
D_2(e_1 \wedge e_3) &= 0 \;\Longrightarrow\; L_2 D_2(e_1 \wedge e_3) = 0, \\
\text{故 } (D_2 L_2 + L_2 D_2)(e_1 \wedge e_3) &= e_1 \wedge e_3 + 0 = e_1 \wedge e_3 = \delta_{2,2}\,(e_1 \wedge e_3).
\end{aligned}`}</BlockMath>
                <p>
                  <strong>（2）秩-1 方向消去律</strong>：按外积的三重线性性，
                  <InlineMath>{String.raw`(u_1 + c_1\theta) \wedge (u_2 + c_2\theta) \wedge (u_3 + c_3\theta)`}</InlineMath> 展开为{' '}
                  <InlineMath>{String.raw`2^3 = 8`}</InlineMath> 项之和。凡是在两个或三个位置同时选到{' '}
                  <InlineMath>{String.raw`c_i \theta`}</InlineMath> 的项（共有 <InlineMath>{String.raw`\binom{3}{2} + \binom{3}{3} = 4`}</InlineMath> 项，分别含{' '}
                  <InlineMath>{String.raw`c_1 c_2,\, c_1 c_3,\, c_2 c_3,\, c_1 c_2 c_3`}</InlineMath>），其楔积中至少出现两次相同的向量{' '}
                  <InlineMath>{String.raw`\theta`}</InlineMath>，由交错性 <InlineMath>{String.raw`\theta \wedge \theta = 0`}</InlineMath> 全部恒等于{' '}
                  <InlineMath>{String.raw`0`}</InlineMath>！因此仅存 4 项：
                </p>
                <BlockMath>{String.raw`v_1 \wedge v_2 \wedge v_3 \;=\; u_1 \wedge u_2 \wedge u_3 \;+\; c_1(\theta \wedge u_2 \wedge u_3) \;+\; c_2(u_1 \wedge \theta \wedge u_3) \;+\; c_3(u_1 \wedge u_2 \wedge \theta).`}</BlockMath>
                <p>
                  它关于 <InlineMath>{String.raw`(c_1, c_2, c_3)`}</InlineMath> 至多为一次——这正是第 9 章证明 Vojta 猜想时用秩-1 欧拉向量{' '}
                  <InlineMath>{String.raw`\theta_w`}</InlineMath> 把高次分母压制成至多一次的代数核心！
                </p>
              </div>
            }
          />
        </div>
      </Section>

      <ChapterTakeaway
        points={[
          <>
            <strong>域与抽象空间</strong>：有限域 <InlineMath>{String.raw`\mathbb{F}_p = \mathbb{Z}/p\mathbb{Z}`}</InlineMath> 因无零因子而支持完整的高斯消元与维数理论；直和{' '}
            <InlineMath>{String.raw`U \oplus W`}</InlineMath> 与商空间 <InlineMath>{String.raw`V / W`}</InlineMath>（<InlineMath>{String.raw`\dim(V/W) = \dim V - \dim W`}</InlineMath>）是构造张量积、数域与 Hodge 分次片的基本工具。
          </>,
          <>
            <strong>秩-零度与相似不变量</strong>：任意线性映射满足维数守恒{' '}
            <InlineMath>{String.raw`\dim\ker(T) + \dim\operatorname{im}(T) = \dim V`}</InlineMath>；基变换{' '}
            <InlineMath>{String.raw`P^{-1}AP`}</InlineMath> 严格保持特征多项式、<InlineMath>{String.raw`\operatorname{tr}(A)`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`\det(A)`}</InlineMath> 不变。
          </>,
          <>
            <strong>矩阵秩的等价刻画</strong>：列秩 = 行秩 = 最大非零子式阶数 = 秩-1 外积分解{' '}
            <InlineMath>{String.raw`A = \sum_{s=1}^R u_s v_s^\top`}</InlineMath> 的最小项数；由此立得{' '}
            <InlineMath>{String.raw`\operatorname{rank}(A+B) \le \operatorname{rank}A + \operatorname{rank}B`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`\operatorname{rank}(AB) \le \min(\operatorname{rank}A, \operatorname{rank}B)`}</InlineMath>。
          </>,
          <>
            <strong>内积、Frobenius 范数与 SVD</strong>：Cauchy–Schwarz 赋予欧氏几何度量；任何实矩阵均可分解为{' '}
            <InlineMath>{String.raw`A = U\Sigma V^\top = \sum_{i=1}^r \sigma_i u_i v_i^\top`}</InlineMath>，且截断 SVD{' '}
            <InlineMath>{String.raw`A_k`}</InlineMath> 以误差 <InlineMath>{String.raw`\sqrt{\sigma_{k+1}^2 + \dots + \sigma_r^2}`}</InlineMath> 达成 Eckart–Young 最佳低秩逼近。
          </>,
          <>
            <strong>外代数与反对易子</strong>：由 <InlineMath>{String.raw`v\wedge v = 0`}</InlineMath> 生成的外幂{' '}
            <InlineMath>{String.raw`\bigwedge\nolimits^p V`}</InlineMath>（维数 <InlineMath>{String.raw`\binom{n}{p}`}</InlineMath>）给出无坐标行列式，其上的产生/收缩算子满足整系数反对易关系{' '}
            <InlineMath>{String.raw`D_j L_i + L_i D_j = \delta_{ij} I`}</InlineMath>。
          </>,
        ]}
        nextHint="带着这五大线性代数基石，第 1 章将正式把「2 个指标的矩阵」与「秩-1 外积分解 u vᵀ」推广为「r 方张量」与「张量秩 R(T)」，并亲手拆解 Strassen 的 7 次乘法奇迹！"
      />
    </ChapterLayout>
  );
}
