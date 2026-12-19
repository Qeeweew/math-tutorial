import {
  Callout,
  ChapterLayout,
  ChapterTakeaway,
  ExerciseCard,
  GuidedProof,
  PrerequisiteBox,
  Section,
  TheoremBox,
} from '../components/PedagogyBlocks';
import { BlockMath, InlineMath } from '../components/MathTex';
import { FieldTraceMatrixLab, PadicOstrowskiLab } from '../labs/PadicNumberFieldLab';
import type { GuidedProofStep } from '../types/course';

const OSTROWSKI_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：按自然数集合的有界性二分',
    claim: (
      <>
        设 <InlineMath>{String.raw`|\cdot|`}</InlineMath> 是 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上的非平凡绝对值（存在{' '}
        <InlineMath>{String.raw`x \ne 0`}</InlineMath> 使 <InlineMath>{String.raw`|x| \ne 1`}</InlineMath>）。考察正整数集上的取值{' '}
        <InlineMath>{String.raw`\{|n| : n \in \mathbb{Z}_{>0}\}`}</InlineMath>：它要么全部 <InlineMath>{String.raw`\le 1`}</InlineMath>，要么存在某个{' '}
        <InlineMath>{String.raw`n_0 > 1`}</InlineMath> 满足 <InlineMath>{String.raw`|n_0| > 1`}</InlineMath>。
      </>
    ),
    formula: String.raw`\text{Case I: }\forall n\in\mathbb{Z}_{>0},\ |n|\le 1 \qquad\text{vs.}\qquad \text{Case II: }\exists n_0 > 1,\ |n_0| > 1.`,
    reason: (
      <>
        由乘法性 <InlineMath>{String.raw`|1| = |1\cdot 1| = |1|^2`}</InlineMath> 且 <InlineMath>{String.raw`|1| > 0`}</InlineMath>，恒有{' '}
        <InlineMath>{String.raw`|1| = 1`}</InlineMath> 与 <InlineMath>{String.raw`|-x| = |x|`}</InlineMath>。两种情形互不相容且穷尽全部可能。
      </>
    ),
  },
  {
    label: '步骤 2：有界情形（Case I）必然导出唯一素数 p 的赋值',
    claim: (
      <>
        若对一切整数 <InlineMath>{String.raw`n`}</InlineMath> 均有 <InlineMath>{String.raw`|n| \le 1`}</InlineMath>，则集合{' '}
        <InlineMath>{String.raw`I = \{n \in \mathbb{Z} : |n| < 1\}`}</InlineMath> 是 <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 的非零素理想{' '}
        <InlineMath>{String.raw`p\mathbb{Z}`}</InlineMath>，且 <InlineMath>{String.raw`|\cdot|`}</InlineMath> 等价于{' '}
        <InlineMath>{String.raw`|\cdot|_p`}</InlineMath>。
      </>
    ),
    formula: String.raw`|a+b|^k \le \sum_{j=0}^k \left|\binom{k}{j}\right| |a|^j |b|^{k-j} \le (k+1)\max(|a|,|b|)^k \;\xrightarrow{\;k\to\infty\;}\; |a+b| \le \max(|a|,|b|).`,
    reason: (
      <>
        先用二项式定理与大一微积分极限 <InlineMath>{String.raw`(k+1)^{1/k} \to 1`}</InlineMath> 推出强三角不等式！由此{' '}
        <InlineMath>{String.raw`I`}</InlineMath> 对加法封闭；由 <InlineMath>{String.raw`|mn|=|m||n|`}</InlineMath> 知{' '}
        <InlineMath>{String.raw`I`}</InlineMath> 对乘法吸收且满足素理想性质（<InlineMath>{String.raw`mn\in I \Rightarrow m\in I`}</InlineMath> 或{' '}
        <InlineMath>{String.raw`n\in I`}</InlineMath>）。因为绝对值非平凡，不能所有整数绝对值都等于 1，故 <InlineMath>{String.raw`I = p\mathbb{Z}`}</InlineMath>{' '}
        对唯一素数 <InlineMath>{String.raw`p`}</InlineMath> 成立。记 <InlineMath>{String.raw`|p| = p^{-\alpha}`}</InlineMath>（<InlineMath>{String.raw`\alpha > 0`}</InlineMath>），
        对任意 <InlineMath>{String.raw`x = p^{v_p(x)} \frac{u}{w}`}</InlineMath>（<InlineMath>{String.raw`p \nmid uw`}</InlineMath>）即得{' '}
        <InlineMath>{String.raw`|x| = |p|^{v_p(x)} = |x|_p^\alpha`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 3：无界情形（Case II）的 b 进制展开技巧',
    claim: (
      <>
        现设存在 <InlineMath>{String.raw`n_0 > 1`}</InlineMath> 使 <InlineMath>{String.raw`|n_0| > 1`}</InlineMath>。任取两个整数{' '}
        <InlineMath>{String.raw`a, b > 1`}</InlineMath> 与任意正整数 <InlineMath>{String.raw`k`}</InlineMath>，将{' '}
        <InlineMath>{String.raw`a^k`}</InlineMath> 写成 <InlineMath>{String.raw`b`}</InlineMath> 进制数：
      </>
    ),
    formula: String.raw`a^k = c_0 + c_1 b + c_2 b^2 + \cdots + c_r b^r,\qquad c_j \in \{0,1,\dots,b-1\},\quad r = \lfloor k \log_b a \rfloor.`,
    reason: (
      <>
        这是纯粹的初等整数带余除法：<InlineMath>{String.raw`b^r \le a^k < b^{r+1}`}</InlineMath>，因此最高位次数恰好为{' '}
        <InlineMath>{String.raw`r \le k \frac{\ln a}{\ln b}`}</InlineMath>，总共仅有 <InlineMath>{String.raw`r+1`}</InlineMath> 项。
      </>
    ),
  },
  {
    label: '步骤 4：三角不等式 + 取 k 次方根极限',
    claim: (
      <>
        对 <InlineMath>{String.raw`b`}</InlineMath> 进制展开反复套用普通三角不等式，再两边开 <InlineMath>{String.raw`k`}</InlineMath> 次方根并令{' '}
        <InlineMath>{String.raw`k \to \infty`}</InlineMath>，得到关键不等式 <InlineMath>{String.raw`|a| \le \max(1, |b|)^{\log_b a}`}</InlineMath>。
      </>
    ),
    formula: String.raw`|a|^k \le (r+1) \cdot b \cdot \max(1,|b|)^r \;\Longrightarrow\; |a| \le \bigl((k\log_b a + 1)\,b\bigr)^{1/k} \max(1,|b|)^{\log_b a}.`,
    reason: (
      <>
        因为每位系数满足 <InlineMath>{String.raw`|c_j| = |1+\dots+1| \le c_j < b`}</InlineMath>。当{' '}
        <InlineMath>{String.raw`k \to \infty`}</InlineMath> 时，高等数学标准极限给出{' '}
        <InlineMath>{String.raw`((k\log_b a + 1)b)^{1/k} \to 1`}</InlineMath>！于是对一切 <InlineMath>{String.raw`a, b > 1`}</InlineMath> 皆有{' '}
        <InlineMath>{String.raw`|a| \le \max(1, |b|)^{\log_b a}`}</InlineMath>。特别地，取 <InlineMath>{String.raw`a = n_0`}</InlineMath> 可见{' '}
        <InlineMath>{String.raw`1 < |n_0| \le \max(1, |b|)^{\log_b n_0}`}</InlineMath>，迫使<strong>所有</strong>整数{' '}
        <InlineMath>{String.raw`b > 1`}</InlineMath> 都满足 <InlineMath>{String.raw`|b| > 1`}</InlineMath>！
      </>
    ),
  },
  {
    label: '步骤 5：对称性锁定经典实绝对值',
    claim: (
      <>
        两边取对数并互换 <InlineMath>{String.raw`a, b`}</InlineMath> 的角色，证明比值{' '}
        <InlineMath>{String.raw`\frac{\ln |a|}{\ln a}`}</InlineMath> 与 <InlineMath>{String.raw`a`}</InlineMath> 无关，从而{' '}
        <InlineMath>{String.raw`|x| = |x|_\infty^\alpha`}</InlineMath>。
      </>
    ),
    formula: String.raw`\frac{\ln |a|}{\ln a} \le \frac{\ln |b|}{\ln b} \quad\text{and}\quad \frac{\ln |b|}{\ln b} \le \frac{\ln |a|}{\ln a} \;\Longrightarrow\; \exists\,\alpha \in (0,1],\ |x| = |x|_\infty^\alpha.`,
    reason: (
      <>
        令常数 <InlineMath>{String.raw`\alpha = \frac{\ln |2|}{\ln 2} > 0`}</InlineMath>（由 <InlineMath>{String.raw`|2| = |1+1| \le 2`}</InlineMath> 知{' '}
        <InlineMath>{String.raw`\alpha \le 1`}</InlineMath>），则对所有正整数 <InlineMath>{String.raw`n`}</InlineMath> 有{' '}
        <InlineMath>{String.raw`|n| = n^\alpha`}</InlineMath>，进而由乘法性与符号不变性对一切 <InlineMath>{String.raw`x \in \mathbb{Q}`}</InlineMath> 有{' '}
        <InlineMath>{String.raw`|x| = |x|_\infty^\alpha`}</InlineMath>。证毕！
      </>
    ),
  },
];

export default function Chapter6() {
  return (
    <ChapterLayout chapterId="ch6">
      <p className="mb-6 text-base leading-relaxed text-slate-700">
        在第二编（第 4–5 章）中，我们建立了一套纯代数的<strong>欧氏张量几何</strong>：只要底层是一个域{' '}
        <InlineMath>{String.raw`k`}</InlineMath>，通过精确线性约化与 Strassen 渐近谱，就能给出矩阵乘法指数、算术电路与极值组合的刚性下界。然而，一旦迈向数论（研究整除性、素数分布、丢番图方程与超越数），仅仅在一个域上做精确线性变换是不够的——同一个有理数或代数数，既可以在实数轴/复平面上用<strong>欧氏大小</strong>衡量，也可以在每一个素数{' '}
        <InlineMath>{String.raw`p`}</InlineMath> 处用<strong>整除深度（<InlineMath>{String.raw`p`}</InlineMath>-进大小）</strong>衡量。
      </p>

      <p className="mb-6 text-base leading-relaxed text-slate-700">
        本章作为第三编的<strong>代数数论前置基石</strong>，完全从大一<strong>高等数学</strong>（Cauchy 序列、度量完备化、级数收敛）与<strong>线性代数</strong>（向量空间的基、线性算子的矩阵、迹与行列式）出发，严谨构建四块缺一不可的底座：<strong>Ostrowski 赋值分类</strong>、<strong><InlineMath>{String.raw`p`}</InlineMath>-进完备域 <InlineMath>{String.raw`\mathbb{Q}_p`}</InlineMath></strong>、<strong>数域的域迹/域范数</strong>，以及<strong>全局乘积公式与阿代尔环 <InlineMath>{String.raw`\mathbb{A}_K`}</InlineMath></strong>。
      </p>

      <PrerequisiteBox title="大一高数与第 0 章线代衔接：度量完备化、商空间与相似不变量" defaultOpen={false}>
        <div className="grid gap-4 md:grid-cols-2 text-sm text-slate-700">
          <div className="rounded-lg border border-amber-200/80 bg-white p-3.5">
            <div className="mb-1.5 font-semibold text-amber-950">1. 高等数学：Cauchy 序列与度量完备化</div>
            <p className="leading-relaxed">
              在有理数集 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上，序列 <InlineMath>{String.raw`(x_n)`}</InlineMath> 关于距离{' '}
              <InlineMath>{String.raw`d(x,y)`}</InlineMath> 称为 <strong>Cauchy 序列</strong>，如果对任意{' '}
              <InlineMath>{String.raw`\varepsilon > 0`}</InlineMath> 存在 <InlineMath>{String.raw`N`}</InlineMath> 使得一切{' '}
              <InlineMath>{String.raw`m, n \ge N`}</InlineMath> 满足 <InlineMath>{String.raw`d(x_m, x_n) < \varepsilon`}</InlineMath>。实数域{' '}
              <InlineMath>{String.raw`\mathbb{R}`}</InlineMath> 正是将所有关于普通距离 <InlineMath>{String.raw`|x-y|_\infty`}</InlineMath> 的 Cauchy 序列按“差趋于 0”等价类粘合而成的<strong>完备化（completion）</strong>。本章 6.2 节将先完整拆解这一构造，再把同一个机器换上新距离 <InlineMath>{String.raw`|x-y|_p`}</InlineMath> 直接造出 <InlineMath>{String.raw`\mathbb{Q}_p`}</InlineMath>！
            </p>
          </div>
          <div className="rounded-lg border border-amber-200/80 bg-white p-3.5">
            <div className="mb-1.5 font-semibold text-amber-950">2. 第 0 章线性代数：商空间、有限域与相似不变量</div>
            <p className="leading-relaxed">
              若需要重温<strong>商空间 <InlineMath>{String.raw`V/W`}</InlineMath></strong>、<strong>有限域 <InlineMath>{String.raw`\mathbb{F}_p = \mathbb{Z}/(p)`}</InlineMath></strong>，或<strong>相似矩阵 <InlineMath>{String.raw`P^{-1}MP`}</InlineMath> 保持迹 <InlineMath>{String.raw`\operatorname{tr}(M)`}</InlineMath>、行列式 <InlineMath>{String.raw`\det(M)`}</InlineMath> 与特征多项式 <InlineMath>{String.raw`\det(\lambda I - M)`}</InlineMath> 严格不变</strong>的严谨证明，请随时回看<strong>第 0 章（第 0.1–0.2 节）</strong>。本章 6.3 节将用多项式商环 <InlineMath>{String.raw`\mathbb{Q}[x]/(f(x))`}</InlineMath> 构造数域，并用 <InlineMath>{String.raw`\operatorname{tr}(M_\alpha)`}</InlineMath> 与 <InlineMath>{String.raw`\det(M_\alpha)`}</InlineMath> 直接定义域迹与域范数！
            </p>
          </div>
        </div>
      </PrerequisiteBox>

      {/* =====================================================================
       * Section 6.1: Absolute values on Q & Ostrowski's Theorem
       * ===================================================================== */}
      <Section
        id="sec-6-1"
        number="6.1"
        title="有理数域上的绝对值与 Ostrowski 定理"
        subtitle="在 Q 上，除了熟悉的实数绝对值，还有多少种衡量“大小”的合理方式？"
      >
        <p className="mb-4 leading-relaxed text-slate-700">
          微积分里我们习惯用 <InlineMath>{String.raw`|x|_\infty = \max(x, -x)`}</InlineMath> 度量有理数的大小，它让我们能定义距离、极限与连续性。如果把这些代数与度量性质抽象成公理，就会发现 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上竟然还隐藏着无穷多个与素数一一对应的全新度量体系。
        </p>

        <TheoremBox kind="definition" title="域上的绝对值（Absolute Value）与等价性" badge="classical">
          <p className="mb-2">
            设 <InlineMath>{String.raw`F`}</InlineMath> 是一个域。函数 <InlineMath>{String.raw`|\cdot| : F \to \mathbb{R}_{\ge 0}`}</InlineMath> 称为{' '}
            <InlineMath>{String.raw`F`}</InlineMath> 上的一个<strong>绝对值</strong>，如果对所有 <InlineMath>{String.raw`x, y \in F`}</InlineMath> 满足：
          </p>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            <li>
              <strong>正定性：</strong>
              <InlineMath>{String.raw`|x| = 0 \iff x = 0`}</InlineMath>；
            </li>
            <li>
              <strong>完全可乘性：</strong>
              <InlineMath>{String.raw`|xy| = |x|\cdot |y|`}</InlineMath>；
            </li>
            <li>
              <strong>三角不等式：</strong>
              <InlineMath>{String.raw`|x + y| \le |x| + |y|`}</InlineMath>。
            </li>
          </ol>
          <p className="mt-3 text-sm">
            若进一步满足<strong>强三角不等式（超度量不等式）</strong>{' '}
            <InlineMath>{String.raw`|x + y| \le \max(|x|, |y|)`}</InlineMath>，则称 <InlineMath>{String.raw`|\cdot|`}</InlineMath> 为
            <strong>非阿基米德（non-Archimedean）</strong>绝对值；否则称为<strong>阿基米德（Archimedean）</strong>绝对值。
            两个绝对值 <InlineMath>{String.raw`|\cdot|_1, |\cdot|_2`}</InlineMath> 称为<strong>等价</strong>的，若它们诱导相同的拓扑（等价地，存在常数{' '}
            <InlineMath>{String.raw`\alpha > 0`}</InlineMath> 使对所有 <InlineMath>{String.raw`x \in F`}</InlineMath> 有{' '}
            <InlineMath>{String.raw`|x|_1 = |x|_2^\alpha`}</InlineMath>）。绝对值的等价类称为域 <InlineMath>{String.raw`F`}</InlineMath> 的一个
            <strong>位（place）</strong>。
          </p>
        </TheoremBox>

        <p className="my-4 leading-relaxed text-slate-700">
          除了熟知的阿基米德绝对值 <InlineMath>{String.raw`|\cdot|_\infty`}</InlineMath> 外，对每个素数{' '}
          <InlineMath>{String.raw`p`}</InlineMath>，算术基本定理允许我们唯一写出任意非零有理数的素因子幂次，由此定义{' '}
          <InlineMath>{String.raw`p`}</InlineMath>-进绝对值：
        </p>

        <TheoremBox kind="definition" title="p-进赋值 v_p(x) 与 p-进绝对值 |x|_p" badge="classical">
          <p className="mb-2">
            固定素数 <InlineMath>{String.raw`p`}</InlineMath>。对任意非零有理数 <InlineMath>{String.raw`x \in \mathbb{Q}^\times`}</InlineMath>，唯一写成{' '}
            <InlineMath>{String.raw`x = p^k \cdot \frac{a}{b}`}</InlineMath>（其中 <InlineMath>{String.raw`k \in \mathbb{Z}`}</InlineMath>，且整数{' '}
            <InlineMath>{String.raw`a, b`}</InlineMath> 均不被 <InlineMath>{String.raw`p`}</InlineMath> 整除）。定义{' '}
            <InlineMath>{String.raw`p`}</InlineMath>-进赋值为 <InlineMath>{String.raw`v_p(x) := k`}</InlineMath>（约定{' '}
            <InlineMath>{String.raw`v_p(0) := +\infty`}</InlineMath>），并定义标准化的 <strong><InlineMath>{String.raw`p`}</InlineMath>-进绝对值</strong>：
          </p>
          <BlockMath>{String.raw`|x|_p := \begin{cases} p^{-v_p(x)}, & x \ne 0, \\ 0, & x = 0. \end{cases}`}</BlockMath>
          <p className="mt-2 text-sm">
            换句话说：一个数能被 <InlineMath>{String.raw`p`}</InlineMath> 的越高次幂整除，它在 <InlineMath>{String.raw`|\cdot|_p`}</InlineMath> 下就越
            <strong>“小”</strong>！例如在 <InlineMath>{String.raw`p=2`}</InlineMath> 处，
            <InlineMath>{String.raw`|1024|_2 = |2^{10}|_2 = 2^{-10} = \frac{1}{1024}`}</InlineMath>，而{' '}
            <InlineMath>{String.raw`|\frac{1}{8}|_2 = 2^{3} = 8`}</InlineMath>，<InlineMath>{String.raw`|7|_2 = 1`}</InlineMath>。直接验证可得{' '}
            <InlineMath>{String.raw`v_p(xy) = v_p(x) + v_p(y)`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`v_p(x+y) \ge \min(v_p(x), v_p(y))`}</InlineMath>，故 <InlineMath>{String.raw`|\cdot|_p`}</InlineMath> 是非阿基米德绝对值！
          </p>
        </TheoremBox>

        <p className="my-4 leading-relaxed text-slate-700">
          一个自然的问题随之而来：除了 <InlineMath>{String.raw`|\cdot|_\infty`}</InlineMath> 和各个素数的{' '}
          <InlineMath>{String.raw`|\cdot|_p`}</InlineMath>，有理数域上还存在其他任何奇异的绝对值吗？1916 年，Alexander Ostrowski 给出了彻底否定的完备分类——而且其证明只需大一高数的极限技巧！
        </p>

        <TheoremBox
          kind="theorem"
          title="Ostrowski 定理（有理数域绝对值的完备分类）"
          source="A. Ostrowski (1916)"
          badge="classical"
        >
          <p>
            有理数域 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上的每一个非平凡绝对值，要么等价于实绝对值{' '}
            <InlineMath>{String.raw`|\cdot|_\infty`}</InlineMath>，要么等价于唯一某个素数 <InlineMath>{String.raw`p`}</InlineMath> 对应的{' '}
            <InlineMath>{String.raw`p`}</InlineMath>-进绝对值 <InlineMath>{String.raw`|\cdot|_p`}</InlineMath>。因此{' '}
            <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 的全部位（places）恰好组成集合：
          </p>
          <BlockMath>{String.raw`M_{\mathbb{Q}} = \{\infty\} \cup \{2, 3, 5, 7, 11, \dots\}.`}</BlockMath>
        </TheoremBox>

        <GuidedProof
          title="分步推导：Ostrowski 定理的完整证明骨架"
          subtitle="仅用二项式定理、b 进制展开与大一微积分极限 (k+1)^(1/k) → 1"
          steps={OSTROWSKI_STEPS}
        />
      </Section>

      {/* =====================================================================
       * Section 6.2: Metric completion Q_p, Z_p, Ultrametric Geometry & Product Formula
       * ===================================================================== */}
      <Section
        id="sec-6-2"
        number="6.2"
        title="度量完备化 Q_p、超度量几何与标量乘积公式"
        subtitle="把微积分构造实数 R 的 Cauchy 完备化机器套在 |·|_p 上，进入一个所有三角形都是等腰的世界"
      >
        <p className="mb-4 leading-relaxed text-slate-700">
          在正式定义 <InlineMath>{String.raw`\mathbb{Q}_p`}</InlineMath> 之前，我们先彻底看清高等数学中<strong>如何从 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 严格构造实数域 <InlineMath>{String.raw`\mathbb{R}`}</InlineMath></strong>。对任意一个带绝对值 <InlineMath>{String.raw`|\cdot|`}</InlineMath> 的度量空间 <InlineMath>{String.raw`(\mathbb{Q}, d)`}</InlineMath>（其中 <InlineMath>{String.raw`d(x,y) = |x-y|`}</InlineMath>），<strong>Cauchy 完备化</strong>只需三步完全相同的代数—分析操作：
        </p>

        <div className="my-4 rounded-xl border border-slate-200 bg-white p-4 space-y-4">
          <div className="text-sm font-semibold text-slate-900">
            同一台完备化机器的两种输出：<InlineMath>{String.raw`(\mathbb{Q}, |\cdot|_\infty) \longrightarrow \mathbb{R}`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`(\mathbb{Q}, |\cdot|_p) \longrightarrow \mathbb{Q}_p`}</InlineMath>
          </div>

          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-700 leading-relaxed">
            <li>
              <strong>收集全体 Cauchy 序列：</strong>记{' '}
              <InlineMath>{String.raw`\mathcal{C} = \bigl\{(x_n)_{n\ge 1} \subset \mathbb{Q} : \forall\,\varepsilon>0,\,\exists N,\,\forall m,n\ge N,\ |x_m - x_n| < \varepsilon\bigr\}`}</InlineMath>。按逐项加减乘法，<InlineMath>{String.raw`\mathcal{C}`}</InlineMath> 构成一个交换环。
            </li>
            <li>
              <strong>按“差趋于 0”取商（类比第 0.1 节商空间 <InlineMath>{String.raw`V/W`}</InlineMath>）：</strong>定义零序列集合{' '}
              <InlineMath>{String.raw`\mathcal{N} = \bigl\{(z_n) \in \mathcal{C} : \lim_{n\to\infty}|z_n| = 0\bigr\}`}</InlineMath>（它是 <InlineMath>{String.raw`\mathcal{C}`}</InlineMath> 的极大理想）。若两个 Cauchy 序列之差落在 <InlineMath>{String.raw`\mathcal{N}`}</InlineMath> 中（<InlineMath>{String.raw`|x_n - y_n| \to 0`}</InlineMath>），就视它们代表<strong>同一个极限点</strong>。
            </li>
            <li>
              <strong>商环即完备域：</strong>令 <InlineMath>{String.raw`\widehat{\mathbb{Q}} := \mathcal{C} / \mathcal{N}`}</InlineMath>，每个有理数 <InlineMath>{String.raw`q \in \mathbb{Q}`}</InlineMath> 通过常数序列 <InlineMath>{String.raw`(q, q, q, \dots)`}</InlineMath> 稠密嵌入其中，且绝对值由 <InlineMath>{String.raw`|[(x_n)]| := \lim_{n\to\infty} |x_n|`}</InlineMath> 唯一延拓，使每个 Cauchy 序列在 <InlineMath>{String.raw`\widehat{\mathbb{Q}}`}</InlineMath> 中都有极限！
            </li>
          </ol>

          <div className="grid gap-4 md:grid-cols-2 pt-1">
            <div className="rounded-lg border border-blue-200/80 bg-blue-50/40 p-3.5 text-xs sm:text-sm leading-relaxed text-slate-700">
              <div className="mb-1.5 font-semibold text-blue-900">
                路径 A：用 <InlineMath>{String.raw`|\cdot|_\infty`}</InlineMath> 填补 <InlineMath>{String.raw`\sqrt{2}`}</InlineMath> 的空洞（得到 <InlineMath>{String.raw`\mathbb{R}`}</InlineMath>）
              </div>
              <p className="mb-2">
                取 <InlineMath>{String.raw`\sqrt{2}`}</InlineMath> 的十进制截断序列：
              </p>
              <BlockMath>{String.raw`x_0 = 1,\quad x_1 = 1.4,\quad x_2 = 1.41,\quad x_3 = 1.414,\quad \dots`}</BlockMath>
              <p className="mt-2">
                对任意 <InlineMath>{String.raw`m > n`}</InlineMath>，有 <InlineMath>{String.raw`|x_m - x_n|_\infty \le 10^{-n} \to 0`}</InlineMath>，故它是{' '}
                <InlineMath>{String.raw`|\cdot|_\infty`}</InlineMath>-Cauchy 序列；但它在 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 中无极限。在完备化{' '}
                <InlineMath>{String.raw`\mathbb{R} = \mathcal{C}_\infty / \mathcal{N}_\infty`}</InlineMath> 中，这个等价类就是实数{' '}
                <InlineMath>{String.raw`\sqrt{2}`}</InlineMath>，因为 <InlineMath>{String.raw`|x_n^2 - 2|_\infty \to 0`}</InlineMath>！
              </p>
            </div>

            <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3.5 text-xs sm:text-sm leading-relaxed text-slate-700">
              <div className="mb-1.5 font-semibold text-emerald-900">
                路径 B：用 <InlineMath>{String.raw`|\cdot|_5`}</InlineMath> 填补 <InlineMath>{String.raw`\sqrt{-1}`}</InlineMath> 的空洞（得到 <InlineMath>{String.raw`\mathbb{Q}_5`}</InlineMath>）
              </div>
              <p className="mb-2">
                在 <InlineMath>{String.raw`p=5`}</InlineMath> 下逐位求解 <InlineMath>{String.raw`f(x) = x^2 + 1 \equiv 0 \pmod{5^k}`}</InlineMath>（<strong>Hensel 提升</strong>——本质上是模 <InlineMath>{String.raw`5^k`}</InlineMath> 的大一牛顿切线法！）：
              </p>
              <ul className="space-y-1 font-mono text-[11px] sm:text-xs text-slate-800">
                <li>• <InlineMath>{String.raw`x_1 = 2`}</InlineMath>：<InlineMath>{String.raw`2^2 + 1 = 5 \equiv 0 \pmod{5}`}</InlineMath></li>
                <li>• <InlineMath>{String.raw`x_2 = 2 + 1\cdot 5 = 7`}</InlineMath>：<InlineMath>{String.raw`7^2 + 1 = 50 = 2\cdot 5^2`}</InlineMath></li>
                <li>• <InlineMath>{String.raw`x_3 = 7 + 2\cdot 5^2 = 57`}</InlineMath>：<InlineMath>{String.raw`57^2 + 1 = 3250 = 26\cdot 5^3`}</InlineMath></li>
                <li>• <InlineMath>{String.raw`x_4 = 57 + 1\cdot 5^3 = 182`}</InlineMath>：<InlineMath>{String.raw`182^2 + 1 = 33125 = 53\cdot 5^4`}</InlineMath></li>
              </ul>
              <p className="mt-2">
                每次置 <InlineMath>{String.raw`x_{k+1} = x_k + t_k 5^k`}</InlineMath>，展开{' '}
                <InlineMath>{String.raw`f(x_k + t_k 5^k) \equiv f(x_k) + f'(x_k)t_k 5^k \pmod{5^{k+1}}`}</InlineMath>（因{' '}
                <InlineMath>{String.raw`f'(2) = 4 \not\equiv 0 \pmod 5`}</InlineMath> 可逆，唯一解出下一位 <InlineMath>{String.raw`t_k \in \{0,1,2,3,4\}`}</InlineMath>！）。
                对任意 <InlineMath>{String.raw`m > n`}</InlineMath>，<InlineMath>{String.raw`5^n \mid (x_m - x_n) \implies |x_m - x_n|_5 \le 5^{-n} \to 0`}</InlineMath>；在完备化{' '}
                <InlineMath>{String.raw`\mathbb{Q}_5`}</InlineMath> 中，其极限 <InlineMath>{String.raw`\alpha = 2 + 1\cdot 5 + 2\cdot 5^2 + 1\cdot 5^3 + \cdots \in \mathbb{Z}_5`}</InlineMath>{' '}
                满足 <InlineMath>{String.raw`|\alpha^2 + 1|_5 = \lim_{k\to\infty} |x_k^2 + 1|_5 \le 5^{-k} \to 0`}</InlineMath>，即 <strong><InlineMath>{String.raw`\sqrt{-1}`}</InlineMath> 竟然已经存在于 <InlineMath>{String.raw`\mathbb{Q}_5`}</InlineMath> 内部</strong>（尽管同一整数序列在 <InlineMath>{String.raw`\mathbb{R}`}</InlineMath> 中发散至 <InlineMath>{String.raw`+\infty`}</InlineMath>）！
              </p>
            </div>
          </div>
        </div>

        <TheoremBox kind="definition" title="p-进数域 Q_p 与 p-进整数环 Z_p" badge="classical">
          <p className="mb-2">
            设 <InlineMath>{String.raw`\mathbb{Q}_p`}</InlineMath> 是 <InlineMath>{String.raw`(\mathbb{Q}, |\cdot|_p)`}</InlineMath>{' '}
            的度量完备化。<InlineMath>{String.raw`|\cdot|_p`}</InlineMath> 连续延拓至 <InlineMath>{String.raw`\mathbb{Q}_p`}</InlineMath>{' '}
            并保持强三角不等式。其中的单位闭球称为 <strong><InlineMath>{String.raw`p`}</InlineMath>-进整数环</strong>：
          </p>
          <BlockMath>{String.raw`\mathbb{Z}_p := \bigl\{x \in \mathbb{Q}_p : |x|_p \le 1\bigr\} = \left\{\sum_{k=0}^\infty c_k p^k : c_k \in \{0, 1, \dots, p-1\}\right\},`}</BlockMath>
          <p className="mt-2 text-sm">
            任意非零 <InlineMath>{String.raw`x \in \mathbb{Q}_p^\times`}</InlineMath> 都可唯一展开为向左有限、向右无穷的{' '}
            <InlineMath>{String.raw`p`}</InlineMath>-进 Laurent 级数{' '}
            <InlineMath>{String.raw`x = \sum_{k=v_p(x)}^\infty c_k p^k`}</InlineMath>（<InlineMath>{String.raw`c_{v_p(x)} \ne 0`}</InlineMath>）。
            商环 <InlineMath>{String.raw`\mathbb{Z}_p / p\mathbb{Z}_p \cong \mathbb{F}_p`}</InlineMath> 称为它的<strong>剩余域（residue field）</strong>。
          </p>
        </TheoremBox>

        <Callout type="intuition" title="大一微积分的直观震撼：1 + 2 + 4 + 8 + ··· = -1 在 Q_2 中严格收敛！">
          <p className="text-sm leading-relaxed">
            在实数域 <InlineMath>{String.raw`\mathbb{R}`}</InlineMath> 里，等比级数{' '}
            <InlineMath>{String.raw`\sum_{k=0}^\infty 2^k`}</InlineMath> 发散到无穷大。但在 <InlineMath>{String.raw`\mathbb{Q}_2`}</InlineMath>{' '}
            中，部分和 <InlineMath>{String.raw`S_N = \sum_{k=0}^{N-1} 2^k = 2^N - 1`}</InlineMath> 与 <InlineMath>{String.raw`-1`}</InlineMath>{' '}
            的距离是：
          </p>
          <BlockMath>{String.raw`d_2(S_N, -1) = |S_N - (-1)|_2 = |2^N|_2 = 2^{-N} \xrightarrow{\;N\to\infty\;} 0!`}</BlockMath>
          <p className="mt-2 text-sm leading-relaxed">
            因此几何级数公式 <InlineMath>{String.raw`\sum_{k=0}^\infty r^k = \frac{1}{1-r}`}</InlineMath> 在 <InlineMath>{String.raw`|r|_p < 1`}</InlineMath>{' '}
            时照常严格成立：代入 <InlineMath>{String.raw`r = 2`}</InlineMath>（<InlineMath>{String.raw`|2|_2 = \frac{1}{2} < 1`}</InlineMath>）即得{' '}
            <InlineMath>{String.raw`1 + 2 + 4 + 8 + \cdots = \frac{1}{1-2} = -1`}</InlineMath>。这并非形式把戏，而是度量空间收敛的严格结论！
          </p>
        </Callout>

        <p className="my-4 leading-relaxed text-slate-700">
          强三角不等式 <InlineMath>{String.raw`|x+y|_p \le \max(|x|_p, |y|_p)`}</InlineMath> 赋予了{' '}
          <InlineMath>{String.raw`(\mathbb{Q}_p, d_p)`}</InlineMath> 一系列与欧氏空间截然不同的<strong>超度量（ultrametric）</strong>奇观：
        </p>

        <TheoremBox
          kind="proposition"
          title="超度量空间的四大几何定律"
          badge="classical"
          proof={
            <div className="space-y-3 text-sm leading-relaxed">
              <p>
                <strong>(1) 异模取等原则：</strong>不妨设 <InlineMath>{String.raw`|x|_p > |y|_p`}</InlineMath>。一方面{' '}
                <InlineMath>{String.raw`|x+y|_p \le \max(|x|_p, |y|_p) = |x|_p`}</InlineMath>；另一方面写出{' '}
                <InlineMath>{String.raw`x = (x+y) - y`}</InlineMath>，故{' '}
                <InlineMath>{String.raw`|x|_p \le \max(|x+y|_p, |-y|_p) = \max(|x+y|_p, |y|_p)`}</InlineMath>。因为{' '}
                <InlineMath>{String.raw`|x|_p > |y|_p`}</InlineMath>，右端最大值只能由 <InlineMath>{String.raw`|x+y|_p`}</InlineMath> 达到，即{' '}
                <InlineMath>{String.raw`|x|_p \le |x+y|_p`}</InlineMath>，从而严格相等！
              </p>
              <p>
                <strong>(2) 一切三角形皆等腰：</strong>对任意三点 <InlineMath>{String.raw`x, y, z \in \mathbb{Q}_p`}</InlineMath>，写出{' '}
                <InlineMath>{String.raw`x - z = (x - y) + (y - z)`}</InlineMath>。若 <InlineMath>{String.raw`|x-y|_p \ne |y-z|_p`}</InlineMath>，由 (1)
                立得 <InlineMath>{String.raw`|x-z|_p = \max(|x-y|_p, |y-z|_p)`}</InlineMath>，因此两条较长的边必然相等；若本来{' '}
                <InlineMath>{String.raw`|x-y|_p = |y-z|_p`}</InlineMath>，则 <InlineMath>{String.raw`|x-z|_p \le |x-y|_p = |y-z|_p`}</InlineMath>，两最长边依然相等！
              </p>
              <p>
                <strong>(3) 嵌套球与树结构：</strong>若两闭球 <InlineMath>{String.raw`B(a, r_1)`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`B(b, r_2)`}</InlineMath>（<InlineMath>{String.raw`r_1 \le r_2`}</InlineMath>）交集含点{' '}
                <InlineMath>{String.raw`c`}</InlineMath>，则对任意 <InlineMath>{String.raw`x \in B(a, r_1)`}</InlineMath>，有{' '}
                <InlineMath>{String.raw`|x-b|_p \le \max(|x-a|_p, |a-c|_p, |c-b|_p) \le \max(r_1, r_1, r_2) = r_2`}</InlineMath>，即{' '}
                <InlineMath>{String.raw`B(a, r_1) \subseteq B(b, r_2)`}</InlineMath>！特别地，球内任一点皆为球心，每个开球同时也是闭球（clopen），不同半径的球自然构成一棵无限分岔的{' '}
                <InlineMath>{String.raw`p`}</InlineMath>-叉树。
              </p>
              <p>
                <strong>(4) 级数收敛的充要判别法：</strong>在完备超度量空间中，部分和之差{' '}
                <InlineMath>{String.raw`\left|\sum_{k=m+1}^n a_k\right|_p \le \max_{m < k \le n} |a_k|_p`}</InlineMath>，故级数{' '}
                <InlineMath>{String.raw`\sum_{k=0}^\infty a_k`}</InlineMath> 收敛<strong>当且仅当</strong>通项{' '}
                <InlineMath>{String.raw`|a_k|_p \to 0`}</InlineMath>（大一高数里令无数人头疼的调和级数发散现象在 <InlineMath>{String.raw`\mathbb{Q}_p`}</InlineMath> 中完全不存在！）。
              </p>
            </div>
          }
        >
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            <li>
              <strong>异模取等原则：</strong>若 <InlineMath>{String.raw`|x|_p \ne |y|_p`}</InlineMath>，则{' '}
              <InlineMath>{String.raw`|x+y|_p = \max(|x|_p, |y|_p)`}</InlineMath>；
            </li>
            <li>
              <strong>等腰三角形定理：</strong>在 <InlineMath>{String.raw`(\mathbb{Q}_p, d_p)`}</InlineMath> 中，任意三点构成的三角形必为等腰三角形，且两条最长的边长度相等；
            </li>
            <li>
              <strong>嵌套球与闭开拓扑：</strong>球内每一点都是它的球心；任意两个球要么完全不相交，要么一个包含另一个；
            </li>
            <li>
              <strong>超度量级数判别法：</strong><InlineMath>{String.raw`\sum_{k=0}^\infty a_k`}</InlineMath> 在 <InlineMath>{String.raw`\mathbb{Q}_p`}</InlineMath>{' '}
              中收敛当且仅当 <InlineMath>{String.raw`\lim_{k\to\infty} |a_k|_p = 0`}</InlineMath>。
            </li>
          </ol>
        </TheoremBox>

        <p className="my-4 leading-relaxed text-slate-700">
          最后，Ostrowski 给出的所有绝对值并非各自为政——它们之间服从一条令人拍案叫绝的全局守恒律。这条公式将在第 7 章被推广为整套算术张量几何的枢纽定理（<code>Adelic Theorem A.1</code>）！
        </p>

        <TheoremBox
          kind="theorem"
          title="有理数域的标量乘积公式（Product Formula on Q）"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm leading-relaxed">
              <p>
                对任意 <InlineMath>{String.raw`x \in \mathbb{Q}^\times`}</InlineMath>，由算术基本定理唯一分解为{' '}
                <InlineMath>{String.raw`x = \pm \prod_{p} p^{v_p(x)}`}</InlineMath>（仅有有限个素数 <InlineMath>{String.raw`v_p(x) \ne 0`}</InlineMath>）。
              </p>
              <p>
                于是实绝对值 <InlineMath>{String.raw`|x|_\infty = \prod_p p^{v_p(x)}`}</InlineMath>，而每个素数处{' '}
                <InlineMath>{String.raw`|x|_p = p^{-v_p(x)}`}</InlineMath>。将所有位的取值相乘（其中除有限个因子外全为 1）：
              </p>
              <BlockMath>{String.raw`\prod_{v \in M_{\mathbb{Q}}} |x|_v = |x|_\infty \prod_{p\text{ prime}} |x|_p = \left(\prod_p p^{v_p(x)}\right)\left(\prod_p p^{-v_p(x)}\right) = 1.`}</BlockMath>
              <p>两边取对数即得等价的加性守恒形式 <InlineMath>{String.raw`\sum_{v \in M_{\mathbb{Q}}} \log |x|_v = 0`}</InlineMath>。</p>
            </div>
          }
        >
          <p className="mb-2">对任意非零有理数 <InlineMath>{String.raw`x \in \mathbb{Q}^\times`}</InlineMath>，遍历全部位 <InlineMath>{String.raw`v \in M_{\mathbb{Q}} = \{\infty\} \cup \{p\}`}</InlineMath> 的乘积恒为 1：</p>
          <BlockMath>{String.raw`\prod_{v \in M_{\mathbb{Q}}} |x|_v = 1 \qquad\Longleftrightarrow\qquad \sum_{v \in M_{\mathbb{Q}}} \log |x|_v = 0.`}</BlockMath>
        </TheoremBox>

        <PadicOstrowskiLab />
      </Section>

      {/* =====================================================================
       * Section 6.3: Algebraic Number Fields, Ring of Integers, Field Trace & Norm
       * ===================================================================== */}
      <Section
        id="sec-6-3"
        number="6.3"
        title="代数数域、整数环与线性代数视角下的域迹和域范数"
        subtitle="把数域看作 Q 上的有限维向量空间：元素乘法就是一个矩阵，特征值即 Galois 嵌入！"
      >
        <p className="mb-4 leading-relaxed text-slate-700">
          现代数论极少停留在 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 内部——解方程 <InlineMath>{String.raw`x^2 + 1 = 0`}</InlineMath> 或{' '}
          <InlineMath>{String.raw`x^2 - x - 1 = 0`}</InlineMath> 会自然把我们带入<strong>代数数域</strong>。对大一学过线性代数的同学而言，理解代数数域最直接的方式就是把它当作一个{' '}
          <strong><InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上的有限维向量空间</strong>！
        </p>

        <TheoremBox kind="definition" title="代数数域 K/Q 与代数整数环 O_K" badge="classical">
          <p className="mb-2">
            一个<strong>代数数域（algebraic number field）</strong>是包含 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 且作为{' '}
            <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-向量空间维数有限的域扩张 <InlineMath>{String.raw`K/\mathbb{Q}`}</InlineMath>；其维数{' '}
            <InlineMath>{String.raw`d = [K : \mathbb{Q}] := \dim_{\mathbb{Q}} K < \infty`}</InlineMath> 称为数域的<strong>次数（degree）</strong>。
          </p>
          <p className="text-sm">
            元素 <InlineMath>{String.raw`\alpha \in K`}</InlineMath> 称为<strong>代数整数（algebraic integer）</strong>，若它满足某个
            <strong>首一（monic）</strong>整系数多项式方程{' '}
            <InlineMath>{String.raw`\alpha^m + c_{m-1}\alpha^{m-1} + \cdots + c_0 = 0`}</InlineMath>（<InlineMath>{String.raw`c_j \in \mathbb{Z}`}</InlineMath>）。
            <InlineMath>{String.raw`K`}</InlineMath> 中全体代数整数构成子环，称为 <InlineMath>{String.raw`K`}</InlineMath> 的
            <strong>整数环（ring of integers）</strong>，记作 <InlineMath>{String.raw`\mathcal{O}_K`}</InlineMath>。
          </p>
          <p className="mt-2 text-sm text-slate-600">
            <strong>二次域实例：</strong>设 <InlineMath>{String.raw`D \ne 0, 1`}</InlineMath> 是无平方因子整数，<InlineMath>{String.raw`K = \mathbb{Q}(\sqrt{D}) = \{a + b\sqrt{D} : a,b\in\mathbb{Q}\}`}</InlineMath> 是 2 维{' '}
            <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-向量空间。其整数环为：
          </p>
          <BlockMath>{String.raw`\mathcal{O}_{\mathbb{Q}(\sqrt{D})} = \begin{cases} \mathbb{Z}[\sqrt{D}], & D \equiv 2, 3 \pmod{4}, \\[4pt] \mathbb{Z}\!\left[\dfrac{1+\sqrt{D}}{2}\right], & D \equiv 1 \pmod{4}. \end{cases}`}</BlockMath>
        </TheoremBox>

        <div className="my-5 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-sm font-semibold text-slate-900">
            从第 0 章商空间到数域构造：多项式商环 <InlineMath>{String.raw`K \cong \mathbb{Q}[x]/(f(x))`}</InlineMath>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">
            回忆<strong>第 0 章（第 0.1 节）</strong>的两大工具：将整数环 <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 模素数 <InlineMath>{String.raw`p`}</InlineMath> 借助 Bézout 恒等式造出有限域{' '}
            <InlineMath>{String.raw`\mathbb{F}_p = \mathbb{Z}/(p)`}</InlineMath>；将向量空间 <InlineMath>{String.raw`V`}</InlineMath> 模子空间 <InlineMath>{String.raw`W`}</InlineMath> 造出商空间 <InlineMath>{String.raw`V/W`}</InlineMath>。代数数域的严格代数构造正是两者的完美结合！
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            取任意在 <InlineMath>{String.raw`\mathbb{Q}[x]`}</InlineMath> 上<strong>不可约</strong>的 <InlineMath>{String.raw`d`}</InlineMath> 次多项式{' '}
            <InlineMath>{String.raw`f(x)`}</InlineMath>，记其倍式构成的理想（也是无穷维向量空间 <InlineMath>{String.raw`\mathbb{Q}[x]`}</InlineMath> 的线性子空间）为{' '}
            <InlineMath>{String.raw`(f(x)) = \{f(x)q(x) : q(x) \in \mathbb{Q}[x]\}`}</InlineMath>。由多项式带余除法，任意{' '}
            <InlineMath>{String.raw`g(x) \in \mathbb{Q}[x]`}</InlineMath> 模 <InlineMath>{String.raw`f(x)`}</InlineMath> 都有唯一一个次数严格小于{' '}
            <InlineMath>{String.raw`d`}</InlineMath> 的余式 <InlineMath>{String.raw`r(x) = c_0 + c_1 x + \cdots + c_{d-1}x^{d-1}`}</InlineMath>。因此商空间{' '}
            <InlineMath>{String.raw`K := \mathbb{Q}[x]/(f(x))`}</InlineMath> 作为 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-向量空间恰有维数{' '}
            <InlineMath>{String.raw`\dim_{\mathbb{Q}} K = d`}</InlineMath>，以幂基{' '}
            <InlineMath>{String.raw`\{1, \bar{x}, \bar{x}^2, \dots, \bar{x}^{d-1}\}`}</InlineMath> 为基；又因 <InlineMath>{String.raw`f`}</InlineMath> 不可约，任意非零余式满足{' '}
            <InlineMath>{String.raw`\gcd(r, f) = 1`}</InlineMath>，由多项式 Bézout 恒等式 <InlineMath>{String.raw`u(x)r(x) + v(x)f(x) = 1`}</InlineMath> 得{' '}
            <InlineMath>{String.raw`u(\bar{x})r(\bar{x}) = 1`}</InlineMath>，故每个非零元皆有乘法逆元——<InlineMath>{String.raw`K`}</InlineMath> 是一个域！
          </p>
          <div className="grid gap-3 md:grid-cols-2 pt-1 text-xs sm:text-sm">
            <div className="rounded-lg border border-slate-200 bg-[#FAF8F4] p-3">
              <div className="mb-1 font-semibold text-blue-900">
                二次域例（<InlineMath>{String.raw`d = 2`}</InlineMath>）：<InlineMath>{String.raw`\mathbb{Q}(\sqrt{2}) \cong \mathbb{Q}[x]/(x^2 - 2)`}</InlineMath>
              </div>
              <p className="text-slate-700 leading-relaxed">
                不可约多项式 <InlineMath>{String.raw`f(x) = x^2 - 2`}</InlineMath> 强迫关系 <InlineMath>{String.raw`\bar{x}^2 = 2`}</InlineMath>。商空间维数为 2，基为{' '}
                <InlineMath>{String.raw`\{1, \bar{x}\}`}</InlineMath>，全体元素唯一写作 <InlineMath>{String.raw`a + b\bar{x}`}</InlineMath>（即把 <InlineMath>{String.raw`\bar{x}`}</InlineMath> 认作 <InlineMath>{String.raw`\sqrt{2}`}</InlineMath>）。
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#FAF8F4] p-3">
              <div className="mb-1 font-semibold text-emerald-900">
                三次非二次例（<InlineMath>{String.raw`d = 3`}</InlineMath>）：<InlineMath>{String.raw`\mathbb{Q}(\sqrt[3]{2}) \cong \mathbb{Q}[x]/(x^3 - 2)`}</InlineMath>
              </div>
              <p className="text-slate-700 leading-relaxed">
                <InlineMath>{String.raw`f(x) = x^3 - 2`}</InlineMath> 在 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上无有理根故不可约，关系 <InlineMath>{String.raw`\bar{x}^3 = 2`}</InlineMath> 给出 3 维{' '}
                <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-向量空间，基为 <InlineMath>{String.raw`\{1, \sqrt[3]{2}, \sqrt[3]{4}\}`}</InlineMath>——下文立刻手算它的 <InlineMath>{String.raw`3\times 3`}</InlineMath> 乘法矩阵！
              </p>
            </div>
          </div>
        </div>

        <Callout type="bridge" title="线性代数直通车：用矩阵定义域迹与域范数">
          <p className="text-sm leading-relaxed">
            固定任意元素 <InlineMath>{String.raw`\alpha \in K`}</InlineMath>。考虑由“左乘 <InlineMath>{String.raw`\alpha`}</InlineMath>”诱导的映射：
          </p>
          <BlockMath>{String.raw`m_\alpha : K \longrightarrow K, \qquad m_\alpha(x) := \alpha x.`}</BlockMath>
          <p className="mt-2 text-sm leading-relaxed">
            因为域的乘法对加法满足分配律且与标量 <InlineMath>{String.raw`c \in \mathbb{Q}`}</InlineMath> 交换（<InlineMath>{String.raw`\alpha(cx + y) = c(\alpha x) + \alpha y`}</InlineMath>），
            <InlineMath>{String.raw`m_\alpha`}</InlineMath> 正是 <InlineMath>{String.raw`d`}</InlineMath> 维 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-向量空间{' '}
            <InlineMath>{String.raw`K`}</InlineMath> 上的一个<strong>线性算子</strong>！取定 <InlineMath>{String.raw`K`}</InlineMath> 的任意一组{' '}
            <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-基，算子 <InlineMath>{String.raw`m_\alpha`}</InlineMath> 就对应一个{' '}
            <InlineMath>{String.raw`d\times d`}</InlineMath> 有理矩阵 <InlineMath>{String.raw`M_\alpha \in M_d(\mathbb{Q})`}</InlineMath>。
            更换基只会让矩阵做相似变换 <InlineMath>{String.raw`P^{-1} M_\alpha P`}</InlineMath>，因此矩阵的<strong>迹</strong>与<strong>行列式</strong>完全不依赖基的选择（如需复习 <InlineMath>{String.raw`\operatorname{tr}(P^{-1}MP)=\operatorname{tr}(M)`}</InlineMath> 与 <InlineMath>{String.raw`\det(P^{-1}MP)=\det(M)`}</InlineMath> 的证明，详见<strong>第 0 章第 0.2 节</strong>）！
          </p>
        </Callout>

        <TheoremBox
          kind="theorem"
          title="域迹与域范数的线性代数定义及 Galois 嵌入公式"
          badge="classical"
          proof={
            <div className="space-y-2.5 text-sm leading-relaxed">
              <p>
                由本原元定理（Primitive Element Theorem），存在 <InlineMath>{String.raw`\theta \in K`}</InlineMath> 使{' '}
                <InlineMath>{String.raw`K = \mathbb{Q}(\theta)`}</InlineMath>，且 <InlineMath>{String.raw`\theta`}</InlineMath> 的极小多项式{' '}
                <InlineMath>{String.raw`f(X) \in \mathbb{Q}[X]`}</InlineMath> 次数为 <InlineMath>{String.raw`d`}</InlineMath>，在 <InlineMath>{String.raw`\mathbb{C}`}</InlineMath>{' '}
                中有 <InlineMath>{String.raw`d`}</InlineMath> 个互异复根 <InlineMath>{String.raw`\theta_1, \dots, \theta_d`}</InlineMath>。这恰好定义出{' '}
                <InlineMath>{String.raw`d`}</InlineMath> 个互异域嵌入 <InlineMath>{String.raw`\sigma_j : K \hookrightarrow \mathbb{C}`}</InlineMath>（满足{' '}
                <InlineMath>{String.raw`\sigma_j(\theta) = \theta_j`}</InlineMath>）。
              </p>
              <p>
                把空间复化为 <InlineMath>{String.raw`K \otimes_{\mathbb{Q}} \mathbb{C} \cong \mathbb{C}^d`}</InlineMath>，同构映射由{' '}
                <InlineMath>{String.raw`x \otimes c \mapsto (c\sigma_1(x), \dots, c\sigma_d(x))`}</InlineMath> 给出（因为 Vandermonde 行列式{' '}
                <InlineMath>{String.raw`\det(\theta_j^{i-1}) \ne 0`}</InlineMath>！）。在这组特征基下，复化后的乘法算子{' '}
                <InlineMath>{String.raw`m_\alpha \otimes \mathrm{id}_{\mathbb{C}}`}</InlineMath> 立刻<strong>对角化</strong>为：
              </p>
              <BlockMath>{String.raw`\operatorname{diag}\!\bigl(\sigma_1(\alpha),\, \sigma_2(\alpha),\, \dots,\, \sigma_d(\alpha)\bigr).`}</BlockMath>
              <p>
                因为相似矩阵具有完全相同的特征多项式、迹与行列式，故立得{' '}
                <InlineMath>{String.raw`\det(\lambda I - M_\alpha) = \prod_{j=1}^d (\lambda - \sigma_j(\alpha))`}</InlineMath>、
                <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) = \sum_{j=1}^d \sigma_j(\alpha)`}</InlineMath> 以及{' '}
                <InlineMath>{String.raw`N_{K/\mathbb{Q}}(\alpha) = \prod_{j=1}^d \sigma_j(\alpha)`}</InlineMath>。
                若 <InlineMath>{String.raw`\alpha \in \mathcal{O}_K`}</InlineMath>，则其所有共轭 <InlineMath>{String.raw`\sigma_j(\alpha)`}</InlineMath>{' '}
                皆为代数整数，故其初等对称多项式（落在 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 中的代数整数）必落在{' '}
                <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 中！
              </p>
            </div>
          }
        >
          <p className="mb-2">
            对数域 <InlineMath>{String.raw`K/\mathbb{Q}`}</InlineMath>（<InlineMath>{String.raw`[K:\mathbb{Q}] = d`}</InlineMath>）中任意元素{' '}
            <InlineMath>{String.raw`\alpha \in K`}</InlineMath>，定义其<strong>域迹（field trace）</strong>与<strong>域范数（field norm）</strong>为乘法算子{' '}
            <InlineMath>{String.raw`m_\alpha`}</InlineMath> 的迹与行列式。记 <InlineMath>{String.raw`\sigma_1, \dots, \sigma_d : K \hookrightarrow \mathbb{C}`}</InlineMath>{' '}
            为 <InlineMath>{String.raw`K`}</InlineMath> 到 <InlineMath>{String.raw`\mathbb{C}`}</InlineMath> 的全部 <InlineMath>{String.raw`d`}</InlineMath> 个域嵌入，则有精确恒等式：
          </p>
          <BlockMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) := \operatorname{tr}(m_\alpha) = \sum_{j=1}^d \sigma_j(\alpha) \in \mathbb{Q}, \qquad N_{K/\mathbb{Q}}(\alpha) := \det(m_\alpha) = \prod_{j=1}^d \sigma_j(\alpha) \in \mathbb{Q}.`}</BlockMath>
          <p className="mt-2 text-sm">
            并且若 <InlineMath>{String.raw`\alpha \in \mathcal{O}_K`}</InlineMath>，则{' '}
            <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) \in \mathbb{Z}`}</InlineMath> 且{' '}
            <InlineMath>{String.raw`N_{K/\mathbb{Q}}(\alpha) \in \mathbb{Z}`}</InlineMath>；进一步若{' '}
            <InlineMath>{String.raw`\alpha \in 2^q \mathcal{O}_K`}</InlineMath>，则{' '}
            <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) \in 2^q \mathbb{Z}`}</InlineMath>！
          </p>
        </TheoremBox>

        <p className="my-4 leading-relaxed text-slate-700">
          以二次域 <InlineMath>{String.raw`K = \mathbb{Q}(\sqrt{D})`}</InlineMath> 为例，在基 <InlineMath>{String.raw`\{1, \sqrt{D}\}`}</InlineMath> 下，对{' '}
          <InlineMath>{String.raw`\alpha = a + b\sqrt{D}`}</InlineMath> 直接计算 <InlineMath>{String.raw`m_\alpha(1) = a + b\sqrt{D}`}</InlineMath> 与{' '}
          <InlineMath>{String.raw`m_\alpha(\sqrt{D}) = bD + a\sqrt{D}`}</InlineMath>，立即读出矩阵：
        </p>
        <BlockMath>{String.raw`M_\alpha = \begin{pmatrix} a & bD \\ b & a \end{pmatrix}, \qquad \det(\lambda I - M_\alpha) = \lambda^2 - 2a\lambda + (a^2 - b^2 D).`}</BlockMath>
        <p className="mt-2 mb-4 leading-relaxed text-slate-700">
          矩阵的两个特征值正是 <InlineMath>{String.raw`\sigma_{1,2}(\alpha) = a \pm b\sqrt{D}`}</InlineMath>，迹为 <InlineMath>{String.raw`2a`}</InlineMath>，行列式为{' '}
          <InlineMath>{String.raw`a^2 - b^2 D`}</InlineMath>。这套矩阵方法对<strong>任意高次、甚至非 Galois 数域</strong>同样一丝不差！下面手算一个经典的 3 次范例：
        </p>

        <div className="my-4 rounded-xl border border-slate-200 bg-white p-4 space-y-3 text-sm leading-relaxed text-slate-700">
          <div className="font-semibold text-slate-900">
            手算进阶范例（3 次非二次域）：<InlineMath>{String.raw`K = \mathbb{Q}(\sqrt[3]{2}) \cong \mathbb{Q}[x]/(x^3 - 2)`}</InlineMath> 的 <InlineMath>{String.raw`3\times 3`}</InlineMath> 乘法矩阵
          </div>
          <p>
            取 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-基 <InlineMath>{String.raw`\mathcal{B} = \{1,\, \sqrt[3]{2},\, \sqrt[3]{4}\}`}</InlineMath>。考察生成元{' '}
            <InlineMath>{String.raw`\alpha = \sqrt[3]{2}`}</InlineMath> 在三个基向量上的作用：
            <InlineMath>{String.raw`m_{\sqrt[3]{2}}(1) = \sqrt[3]{2}`}</InlineMath>，
            <InlineMath>{String.raw`m_{\sqrt[3]{2}}(\sqrt[3]{2}) = \sqrt[3]{4}`}</InlineMath>，
            <InlineMath>{String.raw`m_{\sqrt[3]{2}}(\sqrt[3]{4}) = 2\cdot 1`}</InlineMath>。按列排入坐标即得 <InlineMath>{String.raw`3\times 3`}</InlineMath> 矩阵与特征多项式：
          </p>
          <BlockMath>{String.raw`M_{\sqrt[3]{2}} = \begin{pmatrix} 0 & 0 & 2 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}, \qquad \det(\lambda I - M_{\sqrt[3]{2}}) = \det\begin{pmatrix} \lambda & 0 & -2 \\ -1 & \lambda & 0 \\ 0 & -1 & \lambda \end{pmatrix} = \lambda^3 - 2.`}</BlockMath>
          <p>
            令 <InlineMath>{String.raw`\omega = e^{2\pi i/3} = -\tfrac{1}{2} + \tfrac{\sqrt{3}}{2}i`}</InlineMath>（满足 <InlineMath>{String.raw`1 + \omega + \omega^2 = 0,\ \omega^3 = 1`}</InlineMath>），则三个复特征值恰好是 <InlineMath>{String.raw`K`}</InlineMath> 的 <strong>1 个实嵌入与 1 对共轭复嵌入</strong>：
            <InlineMath>{String.raw`\sigma_1(\sqrt[3]{2}) = \sqrt[3]{2}`}</InlineMath>，
            <InlineMath>{String.raw`\sigma_2(\sqrt[3]{2}) = \omega\sqrt[3]{2}`}</InlineMath>，
            <InlineMath>{String.raw`\sigma_3(\sqrt[3]{2}) = \omega^2\sqrt[3]{2}`}</InlineMath>。立即核对：
          </p>
          <BlockMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\sqrt[3]{2}) = \operatorname{tr}(M_{\sqrt[3]{2}}) = 0 + 0 + 0 = (1+\omega+\omega^2)\sqrt[3]{2} = 0, \qquad N_{K/\mathbb{Q}}(\sqrt[3]{2}) = \det(M_{\sqrt[3]{2}}) = 2 = \omega^3(\sqrt[3]{2})^3.`}</BlockMath>
          <p className="rounded-lg bg-[#FAF8F4] p-3 text-xs sm:text-sm">
            <strong>再测一个非零迹元素 <InlineMath>{String.raw`\beta = 1 + \sqrt[3]{2}`}</InlineMath>：</strong>
            由线性性 <InlineMath>{String.raw`M_{1+\sqrt[3]{2}} = I + M_{\sqrt[3]{2}} = \begin{pmatrix} 1 & 0 & 2 \\ 1 & 1 & 0 \\ 0 & 1 & 1 \end{pmatrix}`}</InlineMath>，特征多项式为{' '}
            <InlineMath>{String.raw`(\lambda - 1)^3 - 2 = \lambda^3 - 3\lambda^2 + 3\lambda - 3`}</InlineMath>。矩阵主对角线之和给出{' '}
            <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(1 + \sqrt[3]{2}) = 1 + 1 + 1 = 3`}</InlineMath>，按第一行展开行列式给出{' '}
            <InlineMath>{String.raw`N_{K/\mathbb{Q}}(1 + \sqrt[3]{2}) = 1\cdot 1 + 2\cdot 1 = 3`}</InlineMath>——与三个复嵌入之和{' '}
            <InlineMath>{String.raw`3 + (1+\omega+\omega^2)\sqrt[3]{2} = 3`}</InlineMath> 及乘积{' '}
            <InlineMath>{String.raw`(1+\sqrt[3]{2})(1+\omega\sqrt[3]{2})(1+\omega^2\sqrt[3]{2}) = 1 + (\sqrt[3]{2})^3 = 3`}</InlineMath> 分毫不差！
          </p>
        </div>

        <p className="mt-2 mb-4 leading-relaxed text-slate-700">
          现在在下面的二次域交互实验中亲手调节有理系数，实时体验这一绝妙的“线代—数论辞典”！
        </p>

        <FieldTraceMatrixLab />

        <Callout type="bridge" title="为何域迹是第 7 章“算术张量几何”的核心引擎？">
          <p className="text-sm leading-relaxed">
            请提前记住一个在第 7.3 节将爆发威力的恒等式：如果 <InlineMath>{String.raw`T`}</InlineMath> 是一个以数域 <InlineMath>{String.raw`K`}</InlineMath>{' '}
            中元素为分量的张量，而 <InlineMath>{String.raw`\xi \in K`}</InlineMath> 满足 <InlineMath>{String.raw`\xi T`}</InlineMath> 的所有分量都落在{' '}
            <InlineMath>{String.raw`2^q \mathcal{O}_K`}</InlineMath> 中，那么<strong>逐分量取域迹</strong>就把所有复嵌入上的张量{' '}
            <InlineMath>{String.raw`\sigma(\xi)\sigma(T)`}</InlineMath> 相加，合成一个纯粹落在 <InlineMath>{String.raw`2^q\mathbb{Z}`}</InlineMath>{' '}
            中的整张量 <InlineMath>{String.raw`G = \operatorname{Tr}_{K/\mathbb{Q}}(\xi T) = \sum_\sigma \sigma(\xi)\sigma(T) \in 2^q\mathbb{Z}`}</InlineMath>！这就是连接“数域局部逼近”与“双误差半周长下界”的桥梁。
          </p>
        </Callout>
      </Section>

      {/* =====================================================================
       * Section 6.4: Places of K, Local Weights, Product Formula & Adeles
       * ===================================================================== */}
      <Section
        id="sec-6-4"
        number="6.4"
        title="数域的赋值（位）、局部权重、全局乘积公式与阿代尔环"
        subtitle="把有理数域的乘积公式推广到任意数域 K，并将所有局部完备域装配成统一的阿代尔环 A_K"
      >
        <p className="mb-4 leading-relaxed text-slate-700">
          既然数域 <InlineMath>{String.raw`K`}</InlineMath> 是 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 的有限扩张，我们自然希望把{' '}
          <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上每个位 <InlineMath>{String.raw`v_0 \in M_{\mathbb{Q}}`}</InlineMath> 的绝对值延拓到{' '}
          <InlineMath>{String.raw`K`}</InlineMath> 上，看看一个底层的位在 <InlineMath>{String.raw`K`}</InlineMath> 中如何“分裂”。
        </p>

        <div className="my-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h4 className="mb-2 text-sm font-semibold text-blue-900">
              1. 阿基米德位（<InlineMath>{String.raw`v \mid \infty`}</InlineMath>）
            </h4>
            <p className="text-sm leading-relaxed text-slate-700">
              <InlineMath>{String.raw`K`}</InlineMath> 的 <InlineMath>{String.raw`d`}</InlineMath> 个复嵌入分成 <InlineMath>{String.raw`r_1`}</InlineMath> 个实嵌入（像落在{' '}
              <InlineMath>{String.raw`\mathbb{R}`}</InlineMath> 内）和 <InlineMath>{String.raw`r_2`}</InlineMath> 对共轭复嵌入，满足{' '}
              <InlineMath>{String.raw`r_1 + 2r_2 = d`}</InlineMath>。每个实嵌入对应一个<strong>实位</strong>（完备化{' '}
              <InlineMath>{String.raw`K_v \cong \mathbb{R}`}</InlineMath>，局部次数 <InlineMath>{String.raw`[K_v : \mathbb{R}] = 1`}</InlineMath>）；每对共轭复嵌入诱导同一个绝对值{' '}
              <InlineMath>{String.raw`|x|_v = |\sigma(x)|_{\mathbb{C}} = |\overline{\sigma(x)}|_{\mathbb{C}}`}</InlineMath>，对应一个<strong>复位</strong>（完备化{' '}
              <InlineMath>{String.raw`K_v \cong \mathbb{C}`}</InlineMath>，局部次数 <InlineMath>{String.raw`[K_v : \mathbb{R}] = 2`}</InlineMath>）。当{' '}
              <InlineMath>{String.raw`r_1 = 0`}</InlineMath> 时称 <InlineMath>{String.raw`K`}</InlineMath> 为<strong>全虚数域</strong>（如 <InlineMath>{String.raw`\mathbb{Q}(i)`}</InlineMath>）。
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h4 className="mb-2 text-sm font-semibold text-emerald-900">
              2. 非阿基米德（有限）位（<InlineMath>{String.raw`v \mid p`}</InlineMath>）
            </h4>
            <p className="text-sm leading-relaxed text-slate-700">
              在整数环 <InlineMath>{String.raw`\mathcal{O}_K`}</InlineMath>（Dedekind 整环）中，主理想 <InlineMath>{String.raw`p\mathcal{O}_K`}</InlineMath>{' '}
              唯一分解为素理想乘积 <InlineMath>{String.raw`p\mathcal{O}_K = \prod_{\mathfrak{p}\mid p} \mathfrak{p}^{e_{\mathfrak{p}}}`}</InlineMath>，其中{' '}
              <InlineMath>{String.raw`e_{\mathfrak{p}}`}</InlineMath> 为<strong>分歧指数</strong>，
              <InlineMath>{String.raw`f_{\mathfrak{p}} = [\mathcal{O}_K/\mathfrak{p} : \mathbb{F}_p]`}</InlineMath> 为<strong>剩余次数</strong>，满足基本恒等式{' '}
              <InlineMath>{String.raw`\sum_{\mathfrak{p}\mid p} e_{\mathfrak{p}} f_{\mathfrak{p}} = d`}</InlineMath>。每个素理想{' '}
              <InlineMath>{String.raw`\mathfrak{p}`}</InlineMath> 对应唯一延拓 <InlineMath>{String.raw`|\cdot|_p`}</InlineMath> 的位{' '}
              <InlineMath>{String.raw`v`}</InlineMath>：对 <InlineMath>{String.raw`x \in K^\times`}</InlineMath> 满足{' '}
              <InlineMath>{String.raw`|x|_v = p^{-v_{\mathfrak{p}}(x)/e_{\mathfrak{p}}}`}</InlineMath>，完备域局部次数为{' '}
              <InlineMath>{String.raw`[K_v : \mathbb{Q}_p] = e_{\mathfrak{p}} f_{\mathfrak{p}}`}</InlineMath>。
            </p>
          </div>
        </div>

        {/* Worked table for Q(i) directly setting up Ch 7 AdelicInequalityLab */}
        <div className="my-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700">
            典范实例：高斯有理数域 <InlineMath>{String.raw`K = \mathbb{Q}(i)`}</InlineMath>（<InlineMath>{String.raw`[K:\mathbb{Q}] = 2`}</InlineMath>，全虚）中不同素数的三种分裂行为
          </div>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50/70 text-slate-600">
              <tr>
                <th className="px-4 py-2 font-semibold">底层位 <InlineMath>{String.raw`v_0`}</InlineMath></th>
                <th className="px-4 py-2 font-semibold">在 <InlineMath>{String.raw`\mathbb{Z}[i]`}</InlineMath> 中的分解</th>
                <th className="px-4 py-2 font-semibold">行为类型</th>
                <th className="px-4 py-2 font-semibold">局部次数 <InlineMath>{String.raw`[K_v:\mathbb{Q}_{v_0}]`}</InlineMath></th>
                <th className="px-4 py-2 font-semibold">归一化权重 <InlineMath>{String.raw`n_v`}</InlineMath></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-4 py-2"><InlineMath>{String.raw`\infty`}</InlineMath></td>
                <td className="px-4 py-2">唯一复共轭对 <InlineMath>{String.raw`K_\infty = \mathbb{C}`}</InlineMath></td>
                <td className="px-4 py-2">全虚复赋值</td>
                <td className="px-4 py-2 font-mono">2</td>
                <td className="px-4 py-2 font-mono font-semibold text-blue-700">2/2 = 1</td>
              </tr>
              <tr>
                <td className="px-4 py-2"><InlineMath>{String.raw`p = 2`}</InlineMath></td>
                <td className="px-4 py-2"><InlineMath>{String.raw`(2) = (1+i)^2`}</InlineMath></td>
                <td className="px-4 py-2"><strong>分歧</strong>（<InlineMath>{String.raw`e=2, f=1`}</InlineMath>）</td>
                <td className="px-4 py-2 font-mono">2</td>
                <td className="px-4 py-2 font-mono font-semibold text-blue-700">2/2 = 1</td>
              </tr>
              <tr>
                <td className="px-4 py-2"><InlineMath>{String.raw`p = 3, 7`}</InlineMath></td>
                <td className="px-4 py-2"><InlineMath>{String.raw`(3), (7)`}</InlineMath> 仍为素理想</td>
                <td className="px-4 py-2"><strong>惰性</strong>（<InlineMath>{String.raw`e=1, f=2`}</InlineMath>）</td>
                <td className="px-4 py-2 font-mono">2</td>
                <td className="px-4 py-2 font-mono font-semibold text-blue-700">2/2 = 1</td>
              </tr>
              <tr>
                <td className="px-4 py-2"><InlineMath>{String.raw`p = 5`}</InlineMath></td>
                <td className="px-4 py-2"><InlineMath>{String.raw`(5) = (2+i)(2-i)`}</InlineMath></td>
                <td className="px-4 py-2"><strong>完全分裂</strong>（两素理想各 <InlineMath>{String.raw`e=1, f=1`}</InlineMath>）</td>
                <td className="px-4 py-2 font-mono">1, 1</td>
                <td className="px-4 py-2 font-mono font-semibold text-emerald-700">1/2, 1/2（和为 1）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="my-4 leading-relaxed text-slate-700">
          注意上表最后一列的归一化权重！采用与第 7 章 `Adelic comparison` 论文完全一致的约定：给每个完备域 <InlineMath>{String.raw`K_v`}</InlineMath> 赋予直接延拓{' '}
          <InlineMath>{String.raw`\mathbb{Q}_{v_0}`}</InlineMath> 上标准绝对值的 <InlineMath>{String.raw`|\cdot|_v`}</InlineMath>，并定义<strong>局部权重</strong>：
        </p>
        <BlockMath>{String.raw`n_v := \frac{[K_v : \mathbb{Q}_{v_0}]}{[K : \mathbb{Q}]}, \qquad \text{satisfying }\ \sum_{v \mid v_0} n_v = 1 \quad (\forall\, v_0 \in M_{\mathbb{Q}}).`}</BlockMath>

        <TheoremBox
          kind="theorem"
          title="数域全局乘积公式（Artin–Whaples Product Formula）"
          badge="classical"
          proof={
            <div className="space-y-2.5 text-sm leading-relaxed">
              <p>
                固定任意底位 <InlineMath>{String.raw`v_0 \in M_{\mathbb{Q}}`}</InlineMath>。代数数论的局部–全局范数恒等式指出：对任意{' '}
                <InlineMath>{String.raw`x \in K^\times`}</InlineMath>，将乘法算子 <InlineMath>{String.raw`m_x`}</InlineMath> 在完备扩张{' '}
                <InlineMath>{String.raw`K \otimes_{\mathbb{Q}} \mathbb{Q}_{v_0} \cong \prod_{v \mid v_0} K_v`}</InlineMath> 上分块求行列式，可得：
              </p>
              <BlockMath>{String.raw`N_{K/\mathbb{Q}}(x) = \prod_{v \mid v_0} N_{K_v / \mathbb{Q}_{v_0}}(x), \qquad\text{and}\qquad |N_{K_v/\mathbb{Q}_{v_0}}(x)|_{v_0} = |x|_v^{[K_v : \mathbb{Q}_{v_0}]}.`}</BlockMath>
              <p>
                因此 <InlineMath>{String.raw`\prod_{v \mid v_0} |x|_v^{n_v} = |N_{K/\mathbb{Q}}(x)|_{v_0}^{1/[K:\mathbb{Q}]}`}</InlineMath>。
                现在对全部 <InlineMath>{String.raw`v_0 \in M_{\mathbb{Q}}`}</InlineMath> 连乘，并套用 6.2 节对有理数{' '}
                <InlineMath>{String.raw`N_{K/\mathbb{Q}}(x) \in \mathbb{Q}^\times`}</InlineMath> 已经证过的乘积公式，立得：
              </p>
              <BlockMath>{String.raw`\prod_{v \in M_K} |x|_v^{n_v} = \left(\prod_{v_0 \in M_{\mathbb{Q}}} |N_{K/\mathbb{Q}}(x)|_{v_0}\right)^{1/[K:\mathbb{Q}]} = 1^{1/[K:\mathbb{Q}]} = 1.`}</BlockMath>
            </div>
          }
        >
          <p className="mb-2">
            对任意数域 <InlineMath>{String.raw`K`}</InlineMath> 与任意非零元素 <InlineMath>{String.raw`x \in K^\times`}</InlineMath>，全部位{' '}
            <InlineMath>{String.raw`v \in M_K`}</InlineMath> 上的加权对数绝对值之和严格为零：
          </p>
          <BlockMath>{String.raw`\sum_{v \in M_K} n_v \log |x|_v = 0 \qquad\Longleftrightarrow\qquad \prod_{v \in M_K} |x|_v^{n_v} = 1.`}</BlockMath>
        </TheoremBox>

        <p className="my-4 leading-relaxed text-slate-700">
          为了同时把一个数域在<strong>无穷处</strong>和<strong>全部素理想处</strong>的局部性质放到同一个拓扑环中处理，Claude Chevalley 在 1930 年代引入了现代数论最核心的舞台——<strong>阿代尔环（ring of adeles）</strong>：
        </p>

        <TheoremBox kind="definition" title="阿代尔环 A_K（限制直积）与对数高度" badge="classical">
          <p className="mb-2">
            对每个有限位 <InlineMath>{String.raw`v`}</InlineMath>，记完备化中的局部整数环为{' '}
            <InlineMath>{String.raw`\mathcal{O}_{K_v} = \{x \in K_v : |x|_v \le 1\}`}</InlineMath>。数域{' '}
            <InlineMath>{String.raw`K`}</InlineMath> 的<strong>阿代尔环（ring of adeles）</strong>定义为局部完备域关于局部整数环的
            <strong>限制直积（restricted direct product）</strong>：
          </p>
          <BlockMath>{String.raw`\mathbb{A}_K := {\prod_{v \in M_K}}' (K_v, \mathcal{O}_{K_v}) = \Bigl\{(x_v)_{v \in M_K} \in \prod_{v \in M_K} K_v : x_v \in \mathcal{O}_{K_v}\ \text{for all but finitely many finite } v\Bigr\}.`}</BlockMath>
          <p className="mt-2 text-sm">
            每个全局元素 <InlineMath>{String.raw`x \in K`}</InlineMath> 仅在有限个素理想处有分母，因此对角嵌入{' '}
            <InlineMath>{String.raw`x \mapsto (x, x, x, \dots)`}</InlineMath> 自然把 <InlineMath>{String.raw`K`}</InlineMath> 嵌入{' '}
            <InlineMath>{String.raw`\mathbb{A}_K`}</InlineMath> 中成为一个<strong>离散余紧（discrete and cocompact）</strong>子环——这正是{' '}
            <InlineMath>{String.raw`\mathbb{Z} \subset \mathbb{R}`}</InlineMath> 在全部赋值位上的终极推广！
          </p>
          <p className="mt-2 text-sm">
            相应地，对一个系数取自 <InlineMath>{String.raw`K`}</InlineMath> 的非零向量或张量 <InlineMath>{String.raw`T`}</InlineMath>，若在阿基米德位用欧氏（Frobenius）范数{' '}
            <InlineMath>{String.raw`F_v(T) = \|T\|_2`}</InlineMath>、在有限位用最大分量范数{' '}
            <InlineMath>{String.raw`F_v(T) = \max_I |T_I|_v`}</InlineMath>，则其<strong>全局对数高度（logarithmic height）</strong>定义为：
          </p>
          <BlockMath>{String.raw`h_K(T) := \sum_{v \in M_K} n_v \ln F_v(T) \;\ge\; 0.`}</BlockMath>
          <p className="mt-1.5 text-xs text-slate-600">
            （为何恒非负？因为由乘积公式，只需取 <InlineMath>{String.raw`T`}</InlineMath> 的任一非零分量 <InlineMath>{String.raw`c \in K^\times`}</InlineMath>，恒有{' '}
            <InlineMath>{String.raw`F_v(T) \ge |c|_v`}</InlineMath>，求和立得 <InlineMath>{String.raw`h_K(T) \ge \sum_v n_v \ln|c|_v = 0`}</InlineMath>！并且用任意非零标量{' '}
            <InlineMath>{String.raw`\alpha \in K^\times`}</InlineMath> 缩放 <InlineMath>{String.raw`T`}</InlineMath> 时，<InlineMath>{String.raw`h_K(\alpha T) = h_K(T)`}</InlineMath> 严格不变！）
          </p>
        </TheoremBox>
      </Section>

      {/* =====================================================================
       * Exercises for Chapter 6 (ex-6-1 .. ex-6-4)
       * ===================================================================== */}
      <Section id="sec-6-exercises" number="6.5" title="本章习题（检验前置掌握度）">
        <div className="space-y-4">
          <ExerciseCard
            id="ex-6-1"
            number={1}
            difficulty="basic"
            title="计算有理数的全套赋值并验证乘积公式"
            prompt={
              <p>
                对有理数 <InlineMath>{String.raw`x = \frac{45}{28}`}</InlineMath>，写出它的素因子分解，求出所有非平凡赋值位{' '}
                <InlineMath>{String.raw`v \in M_{\mathbb{Q}}`}</InlineMath> 上的 <InlineMath>{String.raw`v_p(x)`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`|x|_v`}</InlineMath>，并直接验证 <InlineMath>{String.raw`\prod_v |x|_v = 1`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`\sum_v \log_2 |x|_v = 0`}</InlineMath>。
              </p>
            }
            hint={
              <p>
                先分解分子 <InlineMath>{String.raw`45 = 3^2 \cdot 5`}</InlineMath> 与分母 <InlineMath>{String.raw`28 = 2^2 \cdot 7`}</InlineMath>，注意分母中的素数对应<strong>负的</strong>{' '}
                <InlineMath>{String.raw`v_p(x)`}</InlineMath>，从而给出<strong>大于 1</strong> 的 <InlineMath>{String.raw`|x|_p`}</InlineMath>。
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  素因子分解为 <InlineMath>{String.raw`x = \frac{45}{28} = 2^{-2} \cdot 3^{2} \cdot 5^{1} \cdot 7^{-1}`}</InlineMath>。由此读出全部非平凡赋值：
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  <li><InlineMath>{String.raw`v = \infty`}</InlineMath>：<InlineMath>{String.raw`|x|_\infty = \frac{45}{28}`}</InlineMath>；</li>
                  <li><InlineMath>{String.raw`p = 2`}</InlineMath>：<InlineMath>{String.raw`v_2(x) = -2 \implies |x|_2 = 2^2 = 4`}</InlineMath>；</li>
                  <li><InlineMath>{String.raw`p = 3`}</InlineMath>：<InlineMath>{String.raw`v_3(x) = 2 \implies |x|_3 = 3^{-2} = \frac{1}{9}`}</InlineMath>；</li>
                  <li><InlineMath>{String.raw`p = 5`}</InlineMath>：<InlineMath>{String.raw`v_5(x) = 1 \implies |x|_5 = \frac{1}{5}`}</InlineMath>；</li>
                  <li><InlineMath>{String.raw`p = 7`}</InlineMath>：<InlineMath>{String.raw`v_7(x) = -1 \implies |x|_7 = 7`}</InlineMath>；</li>
                  <li>其余一切素数 <InlineMath>{String.raw`p \notin \{2,3,5,7\}`}</InlineMath>：<InlineMath>{String.raw`v_p(x) = 0 \implies |x|_p = 1`}</InlineMath>。</li>
                </ul>
                <BlockMath>{String.raw`\prod_{v \in M_{\mathbb{Q}}} |x|_v = \frac{45}{28} \cdot 4 \cdot \frac{1}{9} \cdot \frac{1}{5} \cdot 7 = \frac{45 \cdot 28}{28 \cdot 45} = 1.`}</BlockMath>
                <p>取以 2 为底对数即得 <InlineMath>{String.raw`\log_2(45/28) + 2 - 2\log_2 3 - \log_2 5 + \log_2 7 = 0`}</InlineMath>。</p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-6-2"
            number={2}
            difficulty="basic"
            title="p-进级数收敛与 -1/2 的 3-进展开"
            prompt={
              <p>
                (1) 严格证明在 <InlineMath>{String.raw`\mathbb{Q}_2`}</InlineMath> 中级数{' '}
                <InlineMath>{String.raw`\sum_{k=0}^\infty 2^k`}</InlineMath> 收敛于 <InlineMath>{String.raw`-1`}</InlineMath>；
                (2) 求出 <InlineMath>{String.raw`-\frac{1}{2}`}</InlineMath> 在 <InlineMath>{String.raw`\mathbb{Z}_3`}</InlineMath> 中的标准{' '}
                <InlineMath>{String.raw`3`}</InlineMath>-进展开 <InlineMath>{String.raw`\sum_{k=0}^\infty c_k 3^k`}</InlineMath>（<InlineMath>{String.raw`c_k \in \{0,1,2\}`}</InlineMath>）。
              </p>
            }
            hint={
              <p>
                对于 (2)，观察 <InlineMath>{String.raw`-\frac{1}{2} = \frac{1}{1 - 3}`}</InlineMath>，直接检查 <InlineMath>{String.raw`|3|_3`}</InlineMath> 的大小并使用几何级数公式！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  <strong>(1)</strong> 设部分和 <InlineMath>{String.raw`S_N = \sum_{k=0}^{N-1} 2^k = 2^N - 1`}</InlineMath>。则{' '}
                  <InlineMath>{String.raw`|S_N - (-1)|_2 = |2^N|_2 = 2^{-N} \to 0`}</InlineMath>（当 <InlineMath>{String.raw`N \to \infty`}</InlineMath>）。按度量空间极限定义，即{' '}
                  <InlineMath>{String.raw`\sum_{k=0}^\infty 2^k = -1`}</InlineMath> 于 <InlineMath>{String.raw`\mathbb{Q}_2`}</InlineMath>。
                </p>
                <p>
                  <strong>(2)</strong> 注意 <InlineMath>{String.raw`|-\frac{1}{2}|_3 = 1`}</InlineMath>，故 <InlineMath>{String.raw`-\frac{1}{2} \in \mathbb{Z}_3`}</InlineMath>。将其写成{' '}
                  <InlineMath>{String.raw`-\frac{1}{2} = \frac{1}{1 - 3}`}</InlineMath>。由于 <InlineMath>{String.raw`|3|_3 = \frac{1}{3} < 1`}</InlineMath>，部分和{' '}
                  <InlineMath>{String.raw`T_N = \sum_{k=0}^{N-1} 3^k = \frac{1 - 3^N}{1 - 3} = -\frac{1}{2} + \frac{3^N}{2}`}</InlineMath> 满足{' '}
                  <InlineMath>{String.raw`|T_N - (-\frac{1}{2})|_3 = |\frac{3^N}{2}|_3 = 3^{-N} \to 0`}</InlineMath>。因此标准 3-进展开为每位系数均为 1：
                </p>
                <BlockMath>{String.raw`-\frac{1}{2} = 1 + 1\cdot 3 + 1\cdot 3^2 + 1\cdot 3^3 + \cdots = \sum_{k=0}^\infty 1\cdot 3^k \in \mathbb{Z}_3.`}</BlockMath>
              </div>
            }
          />

          <ExerciseCard
            id="ex-6-3"
            number={3}
            difficulty="intermediate"
            title="黄金分割数的乘法矩阵、域迹、域范数与代数整数判定"
            prompt={
              <p>
                考虑实二次域 <InlineMath>{String.raw`K = \mathbb{Q}(\sqrt{5})`}</InlineMath> 中的黄金分割数{' '}
                <InlineMath>{String.raw`\phi = \frac{1 + \sqrt{5}}{2}`}</InlineMath>。
                (1) 在 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-基 <InlineMath>{String.raw`\{1, \sqrt{5}\}`}</InlineMath> 下写出左乘算子{' '}
                <InlineMath>{String.raw`m_\phi`}</InlineMath> 的 <InlineMath>{String.raw`2\times 2`}</InlineMath> 矩阵 <InlineMath>{String.raw`M_\phi`}</InlineMath>；
                (2) 求其特征多项式 <InlineMath>{String.raw`\det(\lambda I - M_\phi)`}</InlineMath>、域迹 <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\phi)`}</InlineMath> 与域范数{' '}
                <InlineMath>{String.raw`N_{K/\mathbb{Q}}(\phi)`}</InlineMath>；
                (3) 解释为何 <InlineMath>{String.raw`M_\phi`}</InlineMath> 的矩阵元素含有分母 2，而 <InlineMath>{String.raw`\phi`}</InlineMath> 依然属于单位群{' '}
                <InlineMath>{String.raw`\mathcal{O}_K^\times`}</InlineMath>。
              </p>
            }
            hint={
              <p>
                用 <InlineMath>{String.raw`m_\phi(1) = \frac{1}{2}\cdot 1 + \frac{1}{2}\sqrt{5}`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`m_\phi(\sqrt{5}) = \frac{5}{2}\cdot 1 + \frac{1}{2}\sqrt{5}`}</InlineMath> 列出两列；再由 Cayley–Hamilton 定理观察特征多项式！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  <strong>(1)</strong> 计算基向量像：<InlineMath>{String.raw`m_\phi(1) = \frac{1}{2} + \frac{1}{2}\sqrt{5}`}</InlineMath>，
                  <InlineMath>{String.raw`m_\phi(\sqrt{5}) = \frac{5}{2} + \frac{1}{2}\sqrt{5}`}</InlineMath>，故矩阵为：
                </p>
                <BlockMath>{String.raw`M_\phi = \begin{pmatrix} 1/2 & 5/2 \\ 1/2 & 1/2 \end{pmatrix}.`}</BlockMath>
                <p>
                  <strong>(2)</strong> 特征多项式为：
                </p>
                <BlockMath>{String.raw`\det(\lambda I - M_\phi) = \left(\lambda - \frac{1}{2}\right)^2 - \frac{5}{4} = \lambda^2 - \lambda - 1.`}</BlockMath>
                <p>
                  直接读出 <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\phi) = \operatorname{tr}(M_\phi) = 1 \in \mathbb{Z}`}</InlineMath>，
                  <InlineMath>{String.raw`N_{K/\mathbb{Q}}(\phi) = \det(M_\phi) = -1 \in \mathbb{Z}`}</InlineMath>。
                </p>
                <p>
                  <strong>(3)</strong> 因为特征多项式 <InlineMath>{String.raw`\lambda^2 - \lambda - 1`}</InlineMath> 是<strong>首一整系数</strong>多项式，故{' '}
                  <InlineMath>{String.raw`\phi \in \mathcal{O}_K`}</InlineMath>（矩阵里出现分母 2 仅仅是因为 <InlineMath>{String.raw`\{1, \sqrt{5}\}`}</InlineMath> 不是{' '}
                  <InlineMath>{String.raw`\mathcal{O}_K`}</InlineMath> 的整基；若改用整基 <InlineMath>{String.raw`\{1, \phi\}`}</InlineMath>，矩阵即为纯整数矩阵{' '}
                  <InlineMath>{String.raw`\begin{pmatrix} 0 & 1 \\ 1 & 1 \end{pmatrix}`}</InlineMath>！）。又因为{' '}
                  <InlineMath>{String.raw`\phi^{-1} = \phi - 1 = \frac{\sqrt{5}-1}{2} \in \mathcal{O}_K`}</InlineMath>（等价于{' '}
                  <InlineMath>{String.raw`N_{K/\mathbb{Q}}(\phi) = -1 \in \{\pm 1\}`}</InlineMath>），故 <InlineMath>{String.raw`\phi \in \mathcal{O}_K^\times`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-6-4"
            number={4}
            difficulty="challenge"
            title="证明超度量球的“处处皆球心”与严格嵌套性"
            prompt={
              <p>
                在 <InlineMath>{String.raw`(\mathbb{Q}_p, d_p)`}</InlineMath> 中，记闭球{' '}
                <InlineMath>{String.raw`B(a, r) := \{x \in \mathbb{Q}_p : |x - a|_p \le r\}`}</InlineMath>（<InlineMath>{String.raw`r > 0`}</InlineMath>）。
                仅从强三角不等式出发，严格证明：
                (1) 若 <InlineMath>{String.raw`b \in B(a, r)`}</InlineMath>，则 <InlineMath>{String.raw`B(b, r) = B(a, r)`}</InlineMath>；
                (2) 对任意两个闭球 <InlineMath>{String.raw`B(a_1, r_1)`}</InlineMath> 与 <InlineMath>{String.raw`B(a_2, r_2)`}</InlineMath>，必有
                三者之一成立：<InlineMath>{String.raw`B(a_1, r_1) \cap B(a_2, r_2) = \varnothing`}</InlineMath>，或{' '}
                <InlineMath>{String.raw`B(a_1, r_1) \subseteq B(a_2, r_2)`}</InlineMath>，或{' '}
                <InlineMath>{String.raw`B(a_2, r_2) \subseteq B(a_1, r_1)`}</InlineMath>。
              </p>
            }
            hint={
              <p>
                在 (1) 中利用 <InlineMath>{String.raw`x - a = (x - b) + (b - a)`}</InlineMath> 证双向包含；在 (2) 中不妨设 <InlineMath>{String.raw`r_1 \le r_2`}</InlineMath>，若两球交集含某点{' '}
                <InlineMath>{String.raw`c`}</InlineMath>，先用 (1) 把两个球的球心都换成同一个点 <InlineMath>{String.raw`c`}</InlineMath>！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  <strong>(1)</strong> 设 <InlineMath>{String.raw`b \in B(a, r)`}</InlineMath>，即 <InlineMath>{String.raw`|b - a|_p \le r`}</InlineMath>。
                  任取 <InlineMath>{String.raw`x \in B(b, r)`}</InlineMath>（即 <InlineMath>{String.raw`|x - b|_p \le r`}</InlineMath>），由强三角不等式：
                </p>
                <BlockMath>{String.raw`|x - a|_p = |(x - b) + (b - a)|_p \le \max(|x - b|_p,\, |b - a|_p) \le \max(r, r) = r,`}</BlockMath>
                <p>
                  故 <InlineMath>{String.raw`B(b, r) \subseteq B(a, r)`}</InlineMath>。对称地，因为 <InlineMath>{String.raw`|a - b|_p = |b - a|_p \le r`}</InlineMath>，即{' '}
                  <InlineMath>{String.raw`a \in B(b, r)`}</InlineMath>，互换 <InlineMath>{String.raw`a, b`}</InlineMath> 得反向包含{' '}
                  <InlineMath>{String.raw`B(a, r) \subseteq B(b, r)`}</InlineMath>，从而 <InlineMath>{String.raw`B(b, r) = B(a, r)`}</InlineMath>。
                </p>
                <p>
                  <strong>(2)</strong> 若交集为空则结论成立。否则任取公共点 <InlineMath>{String.raw`c \in B(a_1, r_1) \cap B(a_2, r_2)`}</InlineMath>。
                  由 (1) 立即有 <InlineMath>{String.raw`B(a_1, r_1) = B(c, r_1)`}</InlineMath> 且 <InlineMath>{String.raw`B(a_2, r_2) = B(c, r_2)`}</InlineMath>。
                  现在两球同心于 <InlineMath>{String.raw`c`}</InlineMath>：若 <InlineMath>{String.raw`r_1 \le r_2`}</InlineMath>，则{' '}
                  <InlineMath>{String.raw`B(c, r_1) \subseteq B(c, r_2)`}</InlineMath>；反之若 <InlineMath>{String.raw`r_2 \le r_1`}</InlineMath>，则{' '}
                  <InlineMath>{String.raw`B(c, r_2) \subseteq B(c, r_1)`}</InlineMath>。证毕！
                </p>
              </div>
            }
          />
        </div>
      </Section>

      <ChapterTakeaway
        points={[
          <>
            <strong>Ostrowski 完备分类：</strong>有理数域 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上的非平凡绝对值仅有实绝对值{' '}
            <InlineMath>{String.raw`|\cdot|_\infty`}</InlineMath> 与各素数 <InlineMath>{String.raw`p`}</InlineMath> 对应的超度量绝对值{' '}
            <InlineMath>{String.raw`|\cdot|_p = p^{-v_p(\cdot)}`}</InlineMath>。
          </>,
          <>
            <strong>完备化与超度量树：</strong>套用微积分 Cauchy 完备化即得 <InlineMath>{String.raw`\mathbb{Q}_p`}</InlineMath> 与整数环{' '}
            <InlineMath>{String.raw`\mathbb{Z}_p`}</InlineMath>；强三角不等式迫使一切三角形皆等腰、嵌套球形成树结构。
          </>,
          <>
            <strong>线代—数论辞典：</strong>数域元素 <InlineMath>{String.raw`\alpha \in K`}</InlineMath> 的左乘算子{' '}
            <InlineMath>{String.raw`m_\alpha`}</InlineMath> 的特征值是全体 Galois 嵌入 <InlineMath>{String.raw`\sigma_j(\alpha)`}</InlineMath>，从而{' '}
            <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) = \operatorname{tr}(m_\alpha) = \sum \sigma_j(\alpha)`}</InlineMath>，
            <InlineMath>{String.raw`N_{K/\mathbb{Q}}(\alpha) = \det(m_\alpha) = \prod \sigma_j(\alpha)`}</InlineMath>。
          </>,
          <>
            <strong>标量乘积公式与阿代尔环：</strong>对任意数域 <InlineMath>{String.raw`K`}</InlineMath> 与 <InlineMath>{String.raw`x \in K^\times`}</InlineMath>，按权重{' '}
            <InlineMath>{String.raw`n_v = [K_v:\mathbb{Q}_{v_0}]/[K:\mathbb{Q}]`}</InlineMath> 成立全局守恒{' '}
            <InlineMath>{String.raw`\sum_v n_v \log|x|_v = 0`}</InlineMath>，而限制直积 <InlineMath>{String.raw`\mathbb{A}_K`}</InlineMath> 将所有位融为统一舞台。
          </>,
        ]}
        nextHint="第 7 章将把第 4 章的欧氏张量几何与本章的 p-进赋值、域迹和阿代尔乘积公式彻底合流：建立双误差半周长下界（Arithmetic Theorem 1.1）、域迹转移定理与全局张量乘积不等式（Adelic Theorem A.1）！"
      />
    </ChapterLayout>
  );
}
