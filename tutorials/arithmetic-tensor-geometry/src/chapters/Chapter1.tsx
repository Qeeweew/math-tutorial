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
import { TensorOuterStrassenLab, FlatteningRankLab } from '../labs/TensorFlatteningLab';

const STRASSEN_PROOF_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：将 2×2 矩阵乘法写作双线性映射与 3-方张量',
    claim: (
      <>
        设 <InlineMath>{String.raw`A=(a_{ij}),\, B=(b_{jk}) \in k^{2\times 2}`}</InlineMath>，乘积{' '}
        <InlineMath>{String.raw`C = AB`}</InlineMath> 的四个元素由双线性映射{' '}
        <InlineMath>{String.raw`\mu(A,B) = C`}</InlineMath> 决定，对应张量{' '}
        <InlineMath>{String.raw`\langle 2,2,2\rangle \in (k^4)^* \otimes (k^4)^* \otimes k^4`}</InlineMath>。
      </>
    ),
    formula: String.raw`\langle 2,2,2\rangle = \sum_{i=1}^2 \sum_{j=1}^2 \sum_{k=1}^2 E_{ij}^* \otimes E_{jk}^* \otimes E_{ik}, \qquad c_{ik} = \sum_{j=1}^2 a_{ij} b_{jk}.`,
    reason: (
      <>
        若按定义逐项展开，共有 <InlineMath>{String.raw`2\times 2\times 2 = 8`}</InlineMath> 个秩-1 外积项，给出平凡上界{' '}
        <InlineMath>{String.raw`\mathrm{R}(\langle 2,2,2\rangle) \le 8`}</InlineMath>。要突破 8，必须构造线性组合后的 7 个秩-1 乘积。
      </>
    ),
  },
  {
    label: '步骤 2：定义 Strassen 的 7 个双线性标量乘积 M₁, …, M₇',
    claim: (
      <>
        每个 <InlineMath>{String.raw`M_r = \alpha_r(A)\beta_r(B)`}</InlineMath> 都是关于 <InlineMath>{String.raw`A`}</InlineMath> 的线性泛函与关于{' '}
        <InlineMath>{String.raw`B`}</InlineMath> 的线性泛函之积，仅消耗一次标量（或子块）乘法。
      </>
    ),
    formula: String.raw`\begin{aligned}
M_1 &= (a_{11}+a_{22})(b_{11}+b_{22}), & M_2 &= (a_{21}+a_{22})b_{11}, & M_3 &= a_{11}(b_{12}-b_{22}), \\
M_4 &= a_{22}(b_{21}-b_{11}), & M_5 &= (a_{11}+a_{12})b_{22}, & M_6 &= (a_{21}-a_{11})(b_{11}+b_{12}), \\
M_7 &= (a_{12}-a_{22})(b_{21}+b_{22}).
\end{aligned}`,
    reason: (
      <>
        从张量视角看，这 7 个乘积定义了 7 对对偶向量 <InlineMath>{String.raw`(\alpha_r, \beta_r) \in (k^4)^* \times (k^4)^*`}</InlineMath>；
        整个公式仅使用系数 <InlineMath>{String.raw`0, \pm 1`}</InlineMath>，因此在<strong>任意域</strong>{' '}
        <InlineMath>{String.raw`k`}</InlineMath>（甚至任意交换环）上都严格成立。
      </>
    ),
  },
  {
    label: '步骤 3：逐项核验对角元素 c₁₁ 与 c₂₂ 的交叉抵消',
    claim: (
      <>
        令 <InlineMath>{String.raw`c_{11} = M_1 + M_4 - M_5 + M_7`}</InlineMath>、
        <InlineMath>{String.raw`c_{22} = M_1 - M_2 + M_3 + M_6`}</InlineMath>，所有多余的交叉项成对精确抵消。
      </>
    ),
    formula: String.raw`\begin{aligned}
M_1 + M_4 - M_5 + M_7 &= (a_{11}b_{11} + a_{11}b_{22} + a_{22}b_{11} + a_{22}b_{22}) + (a_{22}b_{21} - a_{22}b_{11}) \\
&\quad - (a_{11}b_{22} + a_{12}b_{22}) + (a_{12}b_{21} + a_{12}b_{22} - a_{22}b_{21} - a_{22}b_{22}) \\
&= a_{11}b_{11} + a_{12}b_{21} = c_{11}.
\end{aligned}`,
    reason: (
      <>
        同理展开 <InlineMath>{String.raw`M_1 - M_2 + M_3 + M_6`}</InlineMath>：
        <InlineMath>{String.raw`a_{11}b_{11}`}</InlineMath> 与 <InlineMath>{String.raw`M_6`}</InlineMath> 中的{' '}
        <InlineMath>{String.raw`-a_{11}b_{11}`}</InlineMath> 抵消，<InlineMath>{String.raw`a_{11}b_{12}`}</InlineMath>、
        <InlineMath>{String.raw`a_{11}b_{22}`}</InlineMath>、<InlineMath>{String.raw`a_{22}b_{11}`}</InlineMath>、
        <InlineMath>{String.raw`a_{21}b_{11}`}</InlineMath> 悉数抵消，恰好剩下{' '}
        <InlineMath>{String.raw`a_{21}b_{12} + a_{22}b_{22} = c_{22}`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 4：核验非对角元素 c₁₂ 与 c₂₁ 并写出 7 项秩-1 张量分解',
    claim: (
      <>
        <InlineMath>{String.raw`c_{12} = M_3 + M_5`}</InlineMath> 且 <InlineMath>{String.raw`c_{21} = M_2 + M_4`}</InlineMath>，由此得到{' '}
        <InlineMath>{String.raw`\langle 2,2,2\rangle`}</InlineMath> 的显式秩-7 分解。
      </>
    ),
    formula: String.raw`\begin{aligned}
M_3 + M_5 &= (a_{11}b_{12} - a_{11}b_{22}) + (a_{11}b_{22} + a_{12}b_{22}) = a_{11}b_{12} + a_{12}b_{22} = c_{12}, \\
M_2 + M_4 &= (a_{21}b_{11} + a_{22}b_{11}) + (a_{22}b_{21} - a_{22}b_{11}) = a_{21}b_{11} + a_{22}b_{21} = c_{21}, \\
\langle 2,2,2\rangle &= \sum_{r=1}^{7} \alpha_r \otimes \beta_r \otimes W_r \quad \Longrightarrow \quad \mathrm{R}(\langle 2,2,2\rangle) \le 7.
\end{aligned}`,
    reason: (
      <>
        这里每个 <InlineMath>{String.raw`W_r \in k^{2\times 2}`}</InlineMath> 记录 <InlineMath>{String.raw`M_r`}</InlineMath> 在四个输出位置{' '}
        <InlineMath>{String.raw`(c_{11}, c_{12}, c_{21}, c_{22})`}</InlineMath> 上的系数（例如{' '}
        <InlineMath>{String.raw`W_1 = \begin{pmatrix}1 & 0\\ 0 & 1\end{pmatrix}`}</InlineMath>、
        <InlineMath>{String.raw`W_5 = \begin{pmatrix}-1 & 1\\ 0 & 0\end{pmatrix}`}</InlineMath>）。Winograd (1971) 进一步证明 7 是精确最小值。
      </>
    ),
  },
  {
    label: '步骤 5：通过张量幂将 2×2 分解递归放大至 N = 2^k',
    claim: (
      <>
        将 <InlineMath>{String.raw`2^k \times 2^k`}</InlineMath> 矩阵分块为 <InlineMath>{String.raw`2\times 2`}</InlineMath> 个{' '}
        <InlineMath>{String.raw`2^{k-1}\times 2^{k-1}`}</InlineMath> 子块，在张量语言中恰好对应 <InlineMath>{String.raw`k`}</InlineMath> 重张量幂！
      </>
    ),
    formula: String.raw`\langle 2,2,2\rangle^{\otimes k} \cong \langle 2^k, 2^k, 2^k\rangle \quad \Longrightarrow \quad \mathrm{R}(\langle 2^k, 2^k, 2^k\rangle) \le \mathrm{R}(\langle 2,2,2\rangle)^k = 7^k = (2^k)^{\log_2 7}.`,
    reason: (
      <>
        由于 Strassen 公式仅依赖分配律与加法逆元（无需乘法交换律），它对任意环上的分块矩阵同样成立；而张量秩关于张量积次可乘{' '}
        <InlineMath>{String.raw`\mathrm{R}(X\otimes Y) \le \mathrm{R}(X)\mathrm{R}(Y)`}</InlineMath>，直接给出{' '}
        <InlineMath>{String.raw`O(N^{\log_2 7}) \approx O(N^{2.8074})`}</InlineMath> 的递归矩阵乘法算法。
      </>
    ),
  },
];

export default function Chapter1() {
  return (
    <ChapterLayout chapterId="ch1">
      <PrerequisiteBox
        title="前置衔接（衔接第 0 章）：向量空间、矩阵与秩-1 外积分解"
        defaultOpen={true}
      >
        <p className="mb-2">
          本章紧接 <strong>第 0 章（线性代数基石）</strong>，将熟悉的「二指标矩阵」推广为「多指标张量」。
          如果你希望系统复习域与有限域 <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath>、商空间、秩-零度定理、相似不变量、
          奇异值分解（SVD）或外代数反对易子，可随时回到<strong>第 0 章</strong>查漏补缺。在进入本章前，请先确认以下四条核心直觉：
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
          <li>
            <strong>任意域上的向量空间与基</strong>：设 <InlineMath>{String.raw`k`}</InlineMath> 为一个域（如{' '}
            <InlineMath>{String.raw`\mathbb{R}, \mathbb{C}`}</InlineMath> 或有限域 <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath>）。
            有限维向量空间 <InlineMath>{String.raw`V`}</InlineMath> 取定一组基 <InlineMath>{String.raw`\{e_1,\dots,e_n\}`}</InlineMath> 后与{' '}
            <InlineMath>{String.raw`k^n`}</InlineMath> 同构。
          </li>
          <li>
            <strong>线性映射与矩阵</strong>：任意线性映射 <InlineMath>{String.raw`L: V \to W`}</InlineMath> 在选定基后唯一对应一个{' '}
            <InlineMath>{String.raw`(\dim W)\times(\dim V)`}</InlineMath> 矩阵。
          </li>
          <li>
            <strong>外积与矩阵秩的等价刻画</strong>：非零列向量 <InlineMath>{String.raw`u \in k^m, v \in k^n`}</InlineMath> 的外积{' '}
            <InlineMath>{String.raw`u v^\top \in k^{m\times n}`}</InlineMath> 秩为 1；矩阵 <InlineMath>{String.raw`M \in k^{m\times n}`}</InlineMath> 的秩等于将其写成秩-1 外积之和{' '}
            <InlineMath>{String.raw`M = \sum_{r=1}^R u_r v_r^\top`}</InlineMath> 所需的最少项数 <InlineMath>{String.raw`R`}</InlineMath>（第 0 章已通过初等变换与 SVD 两种方式印证）。
          </li>
          <li>
            <strong>矩阵乘法的秩单调性</strong>：对任意可相乘矩阵，恒有{' '}
            <InlineMath>{String.raw`\operatorname{rank}(AMB) \le \operatorname{rank}(M)`}</InlineMath>，且左右乘可逆矩阵不改变秩。
          </li>
        </ul>
      </PrerequisiteBox>

      {/* ==================== SECTION 1.1 ==================== */}
      <Section
        id="sec-1-1"
        number="1.1"
        title="从对偶空间到双线性映射：为什么矩阵本质上是 2-阶张量"
        subtitle="把线性代数里的「矩阵乘法」重新理解为不含坐标选择的双线性结构"
      >
        <p>
          在线性代数课程中，我们习惯把矩阵看作一张写满数字的二维表格。然而，在研究高维多重线性结构（例如矩阵乘法本身的复杂度、多方信息通信或算术高度）时，将矩阵重新理解为<strong>对偶空间与向量空间的张量积</strong>，能让我们无缝地把「2 个指标的矩阵」推广到「<InlineMath>{String.raw`r`}</InlineMath> 个指标的张量」。
        </p>

        <TheoremBox kind="definition" title="对偶空间与对偶基" badge="classical">
          <p>
            设 <InlineMath>{String.raw`V`}</InlineMath> 是域 <InlineMath>{String.raw`k`}</InlineMath> 上的 <InlineMath>{String.raw`n`}</InlineMath> 维向量空间。
            所有从 <InlineMath>{String.raw`V`}</InlineMath> 到标量域 <InlineMath>{String.raw`k`}</InlineMath> 的线性映射（称为<strong>线性泛函</strong>）构成的向量空间，称为{' '}
            <InlineMath>{String.raw`V`}</InlineMath> 的<strong>对偶空间（dual space）</strong>，记作
          </p>
          <BlockMath>{String.raw`V^* := \operatorname{Hom}_k(V, k).`}</BlockMath>
          <p>
            若 <InlineMath>{String.raw`\{e_1,\dots,e_n\}`}</InlineMath> 是 <InlineMath>{String.raw`V`}</InlineMath> 的一组基，则存在唯一一组对偶基{' '}
            <InlineMath>{String.raw`\{e_1^*,\dots,e_n^*\} \subset V^*`}</InlineMath>，满足 Kronecker 记号条件{' '}
            <InlineMath>{String.raw`e_i^*(e_j) = \delta_{ij}`}</InlineMath>（当 <InlineMath>{String.raw`i=j`}</InlineMath> 为 1，否则为 0）。
            直观上，<InlineMath>{String.raw`e_i^*(v)`}</InlineMath> 就是「提取向量 <InlineMath>{String.raw`v`}</InlineMath> 在该组基下的第 <InlineMath>{String.raw`i`}</InlineMath> 个坐标」。
          </p>
        </TheoremBox>

        <Callout type="intuition" title="手算例题：非正交基的对偶基为什么不等于原基的转置？">
          <p className="mb-2">
            许多初学者误以为「对偶基 <InlineMath>{String.raw`v_i^*`}</InlineMath> 就是把列向量 <InlineMath>{String.raw`v_i`}</InlineMath> 简单转置成行向量」。
            这<strong>仅在标准正交基下成立</strong>！来看一个具体的二维非正交基：在 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 中取
            <InlineMath>{String.raw`v_1 = \begin{pmatrix} 1 \\ 0 \end{pmatrix},\; v_2 = \begin{pmatrix} 1 \\ 1 \end{pmatrix}`}</InlineMath>。
          </p>
          <p className="mb-2">
            设对偶泛函 <InlineMath>{String.raw`v_1^*(x_1, x_2) = a x_1 + b x_2`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`v_2^*(x_1, x_2) = c x_1 + d x_2`}</InlineMath>，逐条代入定义方程 <InlineMath>{String.raw`v_i^*(v_j) = \delta_{ij}`}</InlineMath>：
          </p>
          <BlockMath>{String.raw`\begin{cases} v_1^*(v_1) = a\cdot 1 + b\cdot 0 = 1 \\ v_1^*(v_2) = a\cdot 1 + b\cdot 1 = 0 \end{cases} \implies a = 1,\; b = -1 \quad\Longrightarrow\quad v_1^*(x_1, x_2) = x_1 - x_2 = \begin{pmatrix} 1 & -1 \end{pmatrix}\!\begin{pmatrix} x_1 \\ x_2 \end{pmatrix},`}</BlockMath>
          <BlockMath>{String.raw`\begin{cases} v_2^*(v_1) = c\cdot 1 + d\cdot 0 = 0 \\ v_2^*(v_2) = c\cdot 1 + d\cdot 1 = 1 \end{cases} \implies c = 0,\; d = 1 \quad\Longrightarrow\quad v_2^*(x_1, x_2) = x_2 = \begin{pmatrix} 0 & 1 \end{pmatrix}\!\begin{pmatrix} x_1 \\ x_2 \end{pmatrix}.`}</BlockMath>
          <p className="mb-1.5">
            <strong>矩阵一眼算法</strong>：把原基按列排成可逆阵{' '}
            <InlineMath>{String.raw`P = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}`}</InlineMath>，则其逆矩阵{' '}
            <InlineMath>{String.raw`P^{-1} = \begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix}`}</InlineMath> 的<strong>两行</strong>恰好就是对偶基{' '}
            <InlineMath>{String.raw`v_1^* = (1,-1)`}</InlineMath> 与 <InlineMath>{String.raw`v_2^* = (0,1)`}</InlineMath>！
          </p>
          <p className="text-sm text-slate-700">
            <strong>验证</strong>：对 <InlineMath>{String.raw`x = (5, 2)^\top`}</InlineMath>，算得{' '}
            <InlineMath>{String.raw`v_1^*(x) = 5 - 2 = 3,\; v_2^*(x) = 2`}</InlineMath>，确实精确还原{' '}
            <InlineMath>{String.raw`3 v_1 + 2 v_2 = 3(1,0)^\top + 2(1,1)^\top = (5, 2)^\top`}</InlineMath>。
            注意尽管 <InlineMath>{String.raw`v_1 = (1,0)^\top`}</InlineMath> 没变，仅仅因为 <InlineMath>{String.raw`v_2`}</InlineMath> 倾斜了，
            <InlineMath>{String.raw`v_1^*`}</InlineMath> 就从 <InlineMath>{String.raw`(1,0)`}</InlineMath> 变成了{' '}
            <InlineMath>{String.raw`(1,-1)`}</InlineMath>——只有当 <InlineMath>{String.raw`P`}</InlineMath> 正交（<InlineMath>{String.raw`P^{-1} = P^\top`}</InlineMath>）时，对偶基才与原基坐标重合。
          </p>
        </Callout>

        <p>
          现在考察两个有限维向量空间 <InlineMath>{String.raw`V, W`}</InlineMath>。任取一个线性泛函{' '}
          <InlineMath>{String.raw`\alpha \in V^*`}</InlineMath> 与一个向量 <InlineMath>{String.raw`w \in W`}</InlineMath>，我们可以立刻构造出一个从{' '}
          <InlineMath>{String.raw`V`}</InlineMath> 到 <InlineMath>{String.raw`W`}</InlineMath> 的<strong>秩-1 线性映射</strong>，记作{' '}
          <InlineMath>{String.raw`\alpha \otimes w`}</InlineMath>：
        </p>
        <BlockMath>{String.raw`(\alpha \otimes w)(v) := \alpha(v)\, w \qquad (\forall v \in V).`}</BlockMath>
        <p>
          容易验证，映射 <InlineMath>{String.raw`(\alpha, w) \mapsto \alpha \otimes w`}</InlineMath> 对两个变元分别线性（即<strong>双线性</strong>）：
          <InlineMath>{String.raw`(\alpha_1 + \alpha_2)\otimes w = \alpha_1\otimes w + \alpha_2\otimes w`}</InlineMath>，且{' '}
          <InlineMath>{String.raw`(c\alpha)\otimes w = \alpha\otimes(cw) = c(\alpha\otimes w)`}</InlineMath>。
          更重要的是，所有线性映射 <InlineMath>{String.raw`\operatorname{Hom}_k(V, W)`}</InlineMath> 都恰好由这些秩-1 映射线性张成！
        </p>

        <TheoremBox
          kind="proposition"
          title="规范同构 V* ⊗ W ≅ Hom_k(V, W) 与矩阵秩的等价刻画"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm">
              <p>
                取 <InlineMath>{String.raw`V`}</InlineMath> 的基 <InlineMath>{String.raw`\{e_1,\dots,e_n\}`}</InlineMath>（对偶基{' '}
                <InlineMath>{String.raw`\{e_j^*\}`}</InlineMath>）与 <InlineMath>{String.raw`W`}</InlineMath> 的基{' '}
                <InlineMath>{String.raw`\{f_1,\dots,f_m\}`}</InlineMath>。对任意线性映射{' '}
                <InlineMath>{String.raw`L \in \operatorname{Hom}_k(V, W)`}</InlineMath>，设其矩阵表示为{' '}
                <InlineMath>{String.raw`L(e_j) = \sum_{i=1}^m a_{ij} f_i`}</InlineMath>。
              </p>
              <p>
                检验可知 <InlineMath>{String.raw`\sum_{i=1}^m \sum_{j=1}^n a_{ij}\,(e_j^* \otimes f_i)`}</InlineMath> 在每个基向量{' '}
                <InlineMath>{String.raw`e_k`}</InlineMath> 上的取值恰好是{' '}
                <InlineMath>{String.raw`\sum_{i,j} a_{ij}\delta_{jk} f_i = \sum_i a_{ik} f_i = L(e_k)`}</InlineMath>。
                且 <InlineMath>{String.raw`mn`}</InlineMath> 个元素 <InlineMath>{String.raw`\{e_j^* \otimes f_i\}`}</InlineMath> 线性无关，
                因此 <InlineMath>{String.raw`V^* \otimes W \cong \operatorname{Hom}_k(V, W)`}</InlineMath>。
              </p>
              <p>
                在坐标下，<InlineMath>{String.raw`\alpha \otimes w`}</InlineMath> 对应的矩阵正是列向量 <InlineMath>{String.raw`w`}</InlineMath> 与行向量{' '}
                <InlineMath>{String.raw`\alpha`}</InlineMath> 的外积 <InlineMath>{String.raw`w \alpha^\top`}</InlineMath>。因此{' '}
                <InlineMath>{String.raw`L`}</InlineMath> 能写成 <InlineMath>{String.raw`R`}</InlineMath> 个秩-1 项{' '}
                <InlineMath>{String.raw`\sum_{r=1}^R \alpha_r \otimes w_r`}</InlineMath> 之和，当且仅当{' '}
                <InlineMath>{String.raw`\operatorname{rank}(L) \le R`}</InlineMath>。
              </p>
            </div>
          }
        >
          <p>
            对任意有限维向量空间 <InlineMath>{String.raw`V, W`}</InlineMath>，存在不依赖基选择的自然同构{' '}
            <InlineMath>{String.raw`V^* \otimes W \cong \operatorname{Hom}_k(V, W)`}</InlineMath>。同样，双线性型空间{' '}
            <InlineMath>{String.raw`\operatorname{Bil}(V \times W, k)`}</InlineMath> 自然同构于{' '}
            <InlineMath>{String.raw`V^* \otimes W^*`}</InlineMath>。在这两种视角下，矩阵的秩都等于其表示为纯粹外积{' '}
            <InlineMath>{String.raw`\alpha_r \otimes w_r`}</InlineMath> 之和的最少项数。
          </p>
        </TheoremBox>
      </Section>

      {/* ==================== SECTION 1.2 ==================== */}
      <Section
        id="sec-1-2"
        number="1.2"
        title="多重线性映射、张量积空间与张量秩"
        subtitle="当参与交互的向量空间从 2 个增加到 r ≥ 3 个"
      >
        <p>
          一个双线性映射接收 2 个向量输入（例如内积 <InlineMath>{String.raw`\langle u,v\rangle`}</InlineMath> 或矩阵乘法{' '}
          <InlineMath>{String.raw`(A,B)\mapsto AB`}</InlineMath>）。更一般地，设{' '}
          <InlineMath>{String.raw`V_1, \dots, V_r`}</InlineMath> 与 <InlineMath>{String.raw`U`}</InlineMath> 是域{' '}
          <InlineMath>{String.raw`k`}</InlineMath> 上的向量空间。一个映射{' '}
          <InlineMath>{String.raw`\Phi: V_1 \times \dots \times V_r \to U`}</InlineMath> 若在固定其余 <InlineMath>{String.raw`r-1`}</InlineMath>{' '}
          个分量后，对剩下的每一个分量都是线性映射，则称 <InlineMath>{String.raw`\Phi`}</InlineMath> 为<strong>多重线性映射（multilinear map）</strong>。
        </p>

        <TheoremBox kind="definition" title="张量积空间（坐标构造与泛性质）" badge="classical">
          <p>
            设有限维向量空间 <InlineMath>{String.raw`V_1,\dots,V_r`}</InlineMath> 分别取定基{' '}
            <InlineMath>{String.raw`\{e_{i_t}^{(t)}\}_{i_t=1}^{d_t}`}</InlineMath>（<InlineMath>{String.raw`d_t = \dim V_t`}</InlineMath>）。
            它们的<strong>张量积空间</strong> <InlineMath>{String.raw`V_1 \otimes \dots \otimes V_r`}</InlineMath> 是以全部形式符号
          </p>
          <BlockMath>{String.raw`\bigl\{\, e_{i_1}^{(1)} \otimes e_{i_2}^{(2)} \otimes \dots \otimes e_{i_r}^{(r)} \;\big|\; 1 \le i_t \le d_t \,\bigr\}`}</BlockMath>
          <p>
            为基的向量空间，其维数为 <InlineMath>{String.raw`\dim(V_1 \otimes \dots \otimes V_r) = \prod_{t=1}^r d_t`}</InlineMath>。
            对任意向量 <InlineMath>{String.raw`v_t = \sum_{i_t=1}^{d_t} c_{i_t}^{(t)} e_{i_t}^{(t)} \in V_t`}</InlineMath>，其<strong>外积（纯张量 / 简单张量）</strong>定义为
          </p>
          <BlockMath>{String.raw`v_1 \otimes \dots \otimes v_r := \sum_{i_1,\dots,i_r} \bigl(c_{i_1}^{(1)} \cdots c_{i_r}^{(r)}\bigr)\, e_{i_1}^{(1)} \otimes \dots \otimes e_{i_r}^{(r)}.`}</BlockMath>
          <p className="mt-2">
            <strong>泛性质（Universal Property，不依赖基选择）</strong>：典范多重线性映射{' '}
            <InlineMath>{String.raw`\iota: (v_1,\dots,v_r) \mapsto v_1\otimes\dots\otimes v_r`}</InlineMath> 满足：对任意向量空间{' '}
            <InlineMath>{String.raw`U`}</InlineMath> 和任意多重线性映射 <InlineMath>{String.raw`\Phi: V_1\times\dots\times V_r \to U`}</InlineMath>，
            存在<strong>唯一</strong>的线性映射 <InlineMath>{String.raw`\widetilde{\Phi}: V_1\otimes\dots\otimes V_r \to U`}</InlineMath> 使得{' '}
            <InlineMath>{String.raw`\Phi = \widetilde{\Phi} \circ \iota`}</InlineMath>。
          </p>
        </TheoremBox>

        <Callout type="intuition" title="如何一眼理解「泛性质」？">
          <p>
            泛性质说的是：<strong>张量积把「非线性但逐变量线性」的多重线性问题，无损地转化为普通线性代数里的线性映射问题！</strong>
            就像复数乘法的双线性结构被编码进一张乘法表一样，任意 <InlineMath>{String.raw`r`}</InlineMath> 元多重线性映射的信息都等价于{' '}
            <InlineMath>{String.raw`V_1 \otimes \dots \otimes V_r`}</InlineMath> 上的一个普通线性映射。特别地，双线性映射{' '}
            <InlineMath>{String.raw`\mu: U \times V \to W`}</InlineMath> 自然对应于 3-方张量空间{' '}
            <InlineMath>{String.raw`U^* \otimes V^* \otimes W`}</InlineMath> 中的单个张量。
          </p>
        </Callout>

        <TheoremBox kind="definition" title="秩-1 张量与张量秩 R(T)" badge="classical">
          <p>
            形如 <InlineMath>{String.raw`v_1 \otimes v_2 \otimes \dots \otimes v_r`}</InlineMath>（其中每个{' '}
            <InlineMath>{String.raw`v_t \in V_t`}</InlineMath> 非零）的非零张量称为<strong>秩-1 张量（纯张量 / 外积）</strong>。
            对于任意张量 <InlineMath>{String.raw`T \in V_1 \otimes \dots \otimes V_r`}</InlineMath>，其<strong>张量秩（tensor rank）</strong>{' '}
            <InlineMath>{String.raw`\mathrm{R}(T)`}</InlineMath> 定义为将 <InlineMath>{String.raw`T`}</InlineMath> 写成秩-1 张量之和所需的最少项数：
          </p>
          <BlockMath>{String.raw`\mathrm{R}(T) := \min\left\{\, R \in \mathbb{Z}_{\ge 0} \;\middle|\; T = \sum_{s=1}^{R} v_{1,s} \otimes v_{2,s} \otimes \dots \otimes v_{r,s} \,\right\}.`}</BlockMath>
          <p>
            约定 <InlineMath>{String.raw`\mathrm{R}(0) = 0`}</InlineMath>。当 <InlineMath>{String.raw`r = 2`}</InlineMath> 时，张量秩严格退化为线性代数中的矩阵秩。
          </p>
        </TheoremBox>

        <Callout type="warning" title="为什么 r ≥ 3 时张量秩比矩阵秩深刻（也困难）得多？">
          <p className="mb-1.5">
            千万不要以为张量秩可以像矩阵秩一样用高斯消元轻松求出！当阶数 <InlineMath>{String.raw`r \ge 3`}</InlineMath> 时，三个根本性的新现象会同时涌现：
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>
              <strong>没有简单的高斯消元算法</strong>：给定一个 3-阶张量 <InlineMath>{String.raw`T`}</InlineMath>，判定其精确张量秩{' '}
              <InlineMath>{String.raw`\mathrm{R}(T)`}</InlineMath> 是 NP-难问题（Håstad, 1990）。
            </li>
            <li>
              <strong>秩可能超过任何单边维数</strong>：一个 <InlineMath>{String.raw`2\times 2\times 2`}</InlineMath> 张量的秩可以是 3（例如下一节的{' '}
              <InlineMath>{String.raw`T_W`}</InlineMath>），而在矩阵世界里 <InlineMath>{String.raw`2\times 2`}</InlineMath> 矩阵的秩绝不可能超过 2。
            </li>
            <li>
              <strong>依赖基域，且在极限下不闭</strong>：同一个实系数 3-阶张量，在 <InlineMath>{String.raw`\mathbb{C}`}</InlineMath> 上的秩可能严格小于在{' '}
              <InlineMath>{String.raw`\mathbb{R}`}</InlineMath> 上的秩；甚至一列秩为 2 的张量可以收敛到一个秩为 3 的张量（这就是<strong>边界秩</strong>现象，第 2 章习题 4 将展示谱不变量如何自动在闭包下保持稳定）。
            </li>
          </ul>
        </Callout>
      </Section>

      {/* ==================== SECTION 1.3 ==================== */}
      <Section
        id="sec-1-3"
        number="1.3"
        title="矩阵乘法张量 ⟨n, m, p⟩ 与 Strassen 7 项分解"
        subtitle="计算复杂度历史上最著名的张量秩突破：如何用 7 次乘法完成 2×2 矩阵相乘"
      >
        <p>
          设 <InlineMath>{String.raw`A \in k^{n\times m}`}</InlineMath>、<InlineMath>{String.raw`B \in k^{m\times p}`}</InlineMath>，矩阵乘法{' '}
          <InlineMath>{String.raw`(A,B)\mapsto C = AB \in k^{n\times p}`}</InlineMath> 是一个双线性映射，因此唯一对应一个 3-方张量，称为<strong>矩阵乘法张量</strong>{' '}
          <InlineMath>{String.raw`\langle n, m, p\rangle`}</InlineMath>：
        </p>
        <BlockMath>{String.raw`\langle n, m, p\rangle \;:=\; \sum_{i=1}^{n}\sum_{j=1}^{m}\sum_{k=1}^{p} e_{ij}^{(A)} \otimes e_{jk}^{(B)} \otimes e_{ki}^{(C)} \;\in\; k^{nm} \otimes k^{mp} \otimes k^{pn}.`}</BlockMath>
        <p>
          （注：把 <InlineMath>{String.raw`C`}</InlineMath> 的指标写成 <InlineMath>{String.raw`ki`}</InlineMath> 是等价的对偶转置约定，对应三线性型{' '}
          <InlineMath>{String.raw`\operatorname{Tr}(ABC) = \sum_{i,j,k} a_{ij} b_{jk} c_{ki}`}</InlineMath>，使三个参与方{' '}
          <InlineMath>{String.raw`A, B, C`}</InlineMath> 呈现完全对称的循环结构！）
        </p>
        <p className="mt-2">
          最关键的几何洞察来了：把指标分组后，<InlineMath>{String.raw`\langle n,m,p\rangle`}</InlineMath> 的三重求和可以彻底拆成<strong>三个独立指标的乘积</strong>：
        </p>
        <BlockMath>{String.raw`\langle n, m, p\rangle \;=\; \underbrace{\left(\sum_{j=1}^m e_j^{(A)}\otimes e_j^{(B)}\right)}_{E_{AB}(m)} \;\otimes\; \underbrace{\left(\sum_{k=1}^p e_k^{(B)}\otimes e_k^{(C)}\right)}_{E_{BC}(p)} \;\otimes\; \underbrace{\left(\sum_{i=1}^n e_i^{(C)}\otimes e_i^{(A)}\right)}_{E_{CA}(n)}.`}</BlockMath>
        <p>
          换句话说，矩阵乘法张量就是<strong>三角形三条边上三条相互独立的导线之张量积</strong>！这个结构将贯穿全书——第 5 章我们将看到，决定矩阵乘法渐近指数{' '}
          <InlineMath>{String.raw`\omega`}</InlineMath> 的正是这三条边所构成的度量几何。
        </p>

        <TheoremBox kind="theorem" title="Strassen 定理（1969）：2×2 矩阵乘法张量的秩至多为 7" source="V. Strassen, Numer. Math. 13 (1969)" badge="classical">
          <p>
            在任意域 <InlineMath>{String.raw`k`}</InlineMath> 上，<InlineMath>{String.raw`2\times 2`}</InlineMath> 矩阵乘法张量满足{' '}
            <InlineMath>{String.raw`\mathrm{R}(\langle 2,2,2\rangle) \le 7`}</InlineMath>（事实上精确等于 7）。
            由递归分块（等价于张量幂 <InlineMath>{String.raw`\langle 2,2,2\rangle^{\otimes k} \cong \langle 2^k,2^k,2^k\rangle`}</InlineMath>），
            两个 <InlineMath>{String.raw`N\times N`}</InlineMath> 矩阵可在 <InlineMath>{String.raw`O(N^{\log_2 7}) \approx O(N^{2.8074})`}</InlineMath> 次算术运算内相乘。
          </p>
        </TheoremBox>

        <GuidedProof
          title="交互逐步推导：Strassen 7 项分解的严格验证与张量幂放大"
          subtitle="逐步核验 M₁…M₇ 如何通过精准的正负抵消重构出全部 4 个矩阵乘积元素"
          steps={STRASSEN_PROOF_STEPS}
        />

        <TensorOuterStrassenLab />
      </Section>

      {/* ==================== SECTION 1.4 ==================== */}
      <Section
        id="sec-1-4"
        number="1.4"
        title="J-方张量的三大代数运算：局部约化 ≤、直和 ⊕ 与张量积 ⊗"
        subtitle="搭建 Strassen 渐近谱理论的统一代数语言"
      >
        <p>
          为了系统比较不同张量的「代数复杂度」，我们需要把张量的各个指标明确分配到有限个<strong>位置（party / site）</strong>上。
          固定域 <InlineMath>{String.raw`k`}</InlineMath> 和有限位置集合 <InlineMath>{String.raw`J`}</InlineMath>（通常{' '}
          <InlineMath>{String.raw`|J| \ge 2`}</InlineMath>）。一个 <strong><InlineMath>{String.raw`J`}</InlineMath>-方张量</strong>是指张量积空间{' '}
          <InlineMath>{String.raw`T \in \bigotimes_{j\in J} V_j`}</InlineMath> 中的元素，其中每个位置 <InlineMath>{String.raw`j\in J`}</InlineMath> 配备一个有限维向量空间{' '}
          <InlineMath>{String.raw`V_j`}</InlineMath>（若某位置未携带有效指标，则配置 1 维平凡空间 <InlineMath>{String.raw`k`}</InlineMath>）。
        </p>

        <TheoremBox kind="definition" title="J-方张量的局部线性约化、直和与张量积" source="Euclidean §2.1" badge="classical">
          <p className="mb-2">
            设 <InlineMath>{String.raw`X \in \bigotimes_{j\in J} U_j`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`Y \in \bigotimes_{j\in J} V_j`}</InlineMath> 为两个 <InlineMath>{String.raw`J`}</InlineMath>-方张量：
          </p>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
            <li>
              <strong>局部线性约化（Restriction，<InlineMath>{String.raw`X \le Y`}</InlineMath>）</strong>：若在每个位置{' '}
              <InlineMath>{String.raw`j\in J`}</InlineMath> 各自存在一个线性映射 <InlineMath>{String.raw`L_j: V_j \to U_j`}</InlineMath>（各位置独立操作，不允许跨位置通信），使得
              <BlockMath>{String.raw`\left(\bigotimes_{j\in J} L_j\right)(Y) = X,`}</BlockMath>
              则称 <InlineMath>{String.raw`X`}</InlineMath> 可由 <InlineMath>{String.raw`Y`}</InlineMath> 约化得到，记作{' '}
              <InlineMath>{String.raw`X \le Y`}</InlineMath>。关系 <InlineMath>{String.raw`\le`}</InlineMath> 自反且传递，是一个<strong>预序（preorder）</strong>。
            </li>
            <li>
              <strong>直和（Direct Sum，<InlineMath>{String.raw`X \oplus Y`}</InlineMath>）</strong>：在<strong>每一个</strong>位置{' '}
              <InlineMath>{String.raw`j\in J`}</InlineMath> 同时取向量空间直和 <InlineMath>{String.raw`U_j \oplus V_j`}</InlineMath>，使{' '}
              <InlineMath>{String.raw`X`}</InlineMath> 与 <InlineMath>{String.raw`Y`}</InlineMath> 占据完全互不重叠的坐标分块：
              <BlockMath>{String.raw`X \oplus Y \;\in\; \bigotimes_{j\in J} (U_j \oplus V_j).`}</BlockMath>
              直观上，<InlineMath>{String.raw`X \oplus Y`}</InlineMath> 表示在互不干扰的两套独立坐标槽里同时提供 <InlineMath>{String.raw`X`}</InlineMath> 与 <InlineMath>{String.raw`Y`}</InlineMath>。
            </li>
            <li>
              <strong>张量积（Kronecker Product，<InlineMath>{String.raw`X \otimes Y`}</InlineMath>）</strong>：在每个位置{' '}
              <InlineMath>{String.raw`j\in J`}</InlineMath> 将两个局部空间打包为 <InlineMath>{String.raw`U_j \otimes V_j`}</InlineMath>，得到新的{' '}
              <InlineMath>{String.raw`J`}</InlineMath>-方张量：
              <BlockMath>{String.raw`X \otimes Y \;\in\; \bigotimes_{j\in J} (U_j \otimes V_j).`}</BlockMath>
              例如 <InlineMath>{String.raw`\langle n_1,m_1,p_1\rangle \otimes \langle n_2,m_2,p_2\rangle \cong \langle n_1 n_2, m_1 m_2, p_1 p_2\rangle`}</InlineMath>。
            </li>
          </ol>
        </TheoremBox>

        <Callout type="rigor" title="关键区分：直和 X ⊕ Y 与普通加法 X + Y 的关系">
          <p>
            当 <InlineMath>{String.raw`X, Y`}</InlineMath> 位于<strong>相同</strong>的环境空间{' '}
            <InlineMath>{String.raw`\bigotimes_{j\in J} V_j`}</InlineMath> 中时，我们可以对它们做普通的向量空间加法{' '}
            <InlineMath>{String.raw`X + Y`}</InlineMath>（不同分量可能相互抵消！）。
            而在直和 <InlineMath>{String.raw`X \oplus Y \in \bigotimes_{j\in J}(V_j \oplus V_j)`}</InlineMath> 中，两者位于分离的坐标块，永不抵消。
            在每个位置 <InlineMath>{String.raw`j\in J`}</InlineMath> 施加局部求和映射{' '}
            <InlineMath>{String.raw`S_j: V_j \oplus V_j \to V_j, \; (v, w) \mapsto v + w`}</InlineMath>，立刻验证：
          </p>
          <BlockMath>{String.raw`X + Y \;=\; \left(\bigotimes_{j\in J} S_j\right)(X \oplus Y) \quad \Longrightarrow \quad X + Y \;\le\; X \oplus Y.`}</BlockMath>
          <p>
            这条看似微不足道的约化关系，将在第 2 章与谱点的直和可加性联手，催生全书最重要的分析工具——<strong>普通和次可加性不等式 (Eq. 2.3)</strong>！
          </p>
        </Callout>

        <p>
          在这套代数语言里，有两个最基本的「基准构件（building blocks）」，全书所有的几何与数论定理都将用它们作为标尺：
        </p>

        <TheoremBox kind="definition" title="导线张量 E_ab(q) 与多方共享对角张量 Δ_S(q)" source="Euclidean §2.2" badge="classical">
          <p>
            固定非空子集 <InlineMath>{String.raw`S \subseteq J`}</InlineMath> 与正整数 <InlineMath>{String.raw`q \ge 1`}</InlineMath>：
          </p>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>
              <strong>多方对角张量（共享标签张量）</strong>{' '}
              <InlineMath>{String.raw`\Delta_S(q)`}</InlineMath>：在 <InlineMath>{String.raw`S`}</InlineMath> 内每个位置赋予{' '}
              <InlineMath>{String.raw`k^q`}</InlineMath>（其余位置为 1 维平凡空间 <InlineMath>{String.raw`k`}</InlineMath>），定义为
              <BlockMath>{String.raw`\Delta_S(q) \;:=\; \sum_{s=1}^{q} \bigotimes_{j \in S} e_s^{(j)}.`}</BlockMath>
              它的全部 <InlineMath>{String.raw`S`}</InlineMath> 个位置严格共享同一个取值范围在{' '}
              <InlineMath>{String.raw`\{1,\dots,q\}`}</InlineMath> 的标签 <InlineMath>{String.raw`s`}</InlineMath>（当 <InlineMath>{String.raw`q=2`}</InlineMath> 时共享 1 比特）。
              特别地，<InlineMath>{String.raw`\Delta_J(r)`}</InlineMath> 扮演张量半环里的「自然数 <InlineMath>{String.raw`r`}</InlineMath>」，且对任意非零{' '}
              <InlineMath>{String.raw`J`}</InlineMath>-方张量 <InlineMath>{String.raw`T`}</InlineMath>，恒有{' '}
              <InlineMath>{String.raw`\Delta_J(1) \le T \le \Delta_J(\mathrm{R}(T))`}</InlineMath>（见习题 4）。
            </li>
            <li>
              <strong>二方导线张量（Wire Tensor）</strong>{' '}
              <InlineMath>{String.raw`E_{ab}(q) := \Delta_{\{a,b\}}(q) = \sum_{s=1}^q e_s^{(a)} \otimes e_s^{(b)}`}</InlineMath>（<InlineMath>{String.raw`a \ne b`}</InlineMath>）：
              它等价于从 <InlineMath>{String.raw`a`}</InlineMath> 到 <InlineMath>{String.raw`b`}</InlineMath> 的恒等矩阵 <InlineMath>{String.raw`I_q`}</InlineMath>。
              为何称之为「导线」？若某个张量 <InlineMath>{String.raw`T`}</InlineMath> 在位置 <InlineMath>{String.raw`a`}</InlineMath> 有一个{' '}
              <InlineMath>{String.raw`q`}</InlineMath> 维指标，我们将它与 <InlineMath>{String.raw`E_{ab}(q)`}</InlineMath> 取张量积，并在位置{' '}
              <InlineMath>{String.raw`a`}</InlineMath> 做双线性缩并（contraction）<InlineMath>{String.raw`e_i^{(a)}\otimes e_s^{(a)} \mapsto \delta_{is}`}</InlineMath>，
              该指标就被原封不动地从位置 <InlineMath>{String.raw`a`}</InlineMath> 「传送」到了位置 <InlineMath>{String.raw`b`}</InlineMath>！
            </li>
          </ul>
        </TheoremBox>

        <TheoremBox
          kind="proposition"
          title="矩阵的 Kronecker 积及其秩可乘性：rank(A ⊗ B) = rank(A) · rank(B)"
          badge="classical"
          proof={
            <div className="space-y-2.5 text-sm">
              <p>
                <strong>第 1 步（混合乘积恒等式）</strong>：若矩阵乘法 <InlineMath>{String.raw`X_1 X_2`}</InlineMath> 与 <InlineMath>{String.raw`Y_1 Y_2`}</InlineMath> 均有定义，直接按双重下标展开即得：
              </p>
              <BlockMath>{String.raw`\bigl((X_1\otimes_{\mathrm{Kron}} Y_1)(X_2\otimes_{\mathrm{Kron}} Y_2)\bigr)_{(i,k),(j,\ell)} = \sum_{p,q} (X_1)_{ip}(Y_1)_{kq}(X_2)_{pj}(Y_2)_{q\ell} = (X_1 X_2)_{ij}(Y_1 Y_2)_{k\ell},`}</BlockMath>
              <p>
                即 <InlineMath>{String.raw`(X_1\otimes_{\mathrm{Kron}} Y_1)(X_2\otimes_{\mathrm{Kron}} Y_2) = (X_1 X_2)\otimes_{\mathrm{Kron}}(Y_1 Y_2)`}</InlineMath>。
                特别地，若 <InlineMath>{String.raw`P, Q`}</InlineMath> 可逆，则 <InlineMath>{String.raw`P\otimes_{\mathrm{Kron}} Q`}</InlineMath> 亦可逆（逆为{' '}
                <InlineMath>{String.raw`P^{-1}\otimes_{\mathrm{Kron}} Q^{-1}`}</InlineMath>）。
              </p>
              <p>
                <strong>第 2 步（秩标准形归约，对任意域 <InlineMath>{String.raw`k`}</InlineMath> 均适用）</strong>：设{' '}
                <InlineMath>{String.raw`\operatorname{rank}(A) = r_A`}</InlineMath>、<InlineMath>{String.raw`\operatorname{rank}(B) = r_B`}</InlineMath>。
                由初等行、列变换存在可逆阵 <InlineMath>{String.raw`P_A, Q_A, P_B, Q_B`}</InlineMath> 使
                <InlineMath>{String.raw`P_A A Q_A = \operatorname{diag}(I_{r_A}, 0)`}</InlineMath> 且{' '}
                <InlineMath>{String.raw`P_B B Q_B = \operatorname{diag}(I_{r_B}, 0)`}</InlineMath>。应用混合乘积恒等式：
              </p>
              <BlockMath>{String.raw`(P_A\otimes_{\mathrm{Kron}} P_B)(A\otimes_{\mathrm{Kron}} B)(Q_A\otimes_{\mathrm{Kron}} Q_B) = (P_A A Q_A)\otimes_{\mathrm{Kron}}(P_B B Q_B).`}</BlockMath>
              <p>
                左端左右乘的都是可逆矩阵，不改变矩阵秩；右端是一个对角阵，其对角线上恰好在{' '}
                <InlineMath>{String.raw`1 \le i \le r_A`}</InlineMath> 且 <InlineMath>{String.raw`1 \le k \le r_B`}</InlineMath> 的{' '}
                <InlineMath>{String.raw`r_A r_B`}</InlineMath> 个位置为 1、其余全为 0！因此{' '}
                <InlineMath>{String.raw`\operatorname{rank}(A\otimes_{\mathrm{Kron}} B) = r_A r_B = \operatorname{rank}(A)\operatorname{rank}(B)`}</InlineMath>。
              </p>
            </div>
          }
        >
          <p className="mb-2">
            在具体坐标下，两个矩阵 <InlineMath>{String.raw`A \in k^{m\times n}`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`B \in k^{p\times q}`}</InlineMath> 的张量积由 <strong>Kronecker 积</strong>{' '}
            <InlineMath>{String.raw`A \otimes_{\mathrm{Kron}} B \in k^{(mp)\times(nq)}`}</InlineMath> 给出，其第{' '}
            <InlineMath>{String.raw`((i,k),(j,\ell))`}</InlineMath> 元为 <InlineMath>{String.raw`A_{ij} B_{k\ell}`}</InlineMath>（分块写法即把{' '}
            <InlineMath>{String.raw`A`}</InlineMath> 的每个元素 <InlineMath>{String.raw`a_{ij}`}</InlineMath> 替换为矩阵块 <InlineMath>{String.raw`a_{ij} B`}</InlineMath>）：
          </p>
          <BlockMath>{String.raw`(A \otimes_{\mathrm{Kron}} B)_{(i,k),(j,\ell)} = A_{ij} B_{k\ell}, \qquad \operatorname{rank}(A \otimes_{\mathrm{Kron}} B) = \operatorname{rank}(A)\cdot \operatorname{rank}(B).`}</BlockMath>
          <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50/90 p-3 text-sm">
            <div className="mb-1.5 font-semibold text-slate-900">
              手算实例（<InlineMath>{String.raw`2\times 2 \otimes 2\times 2 \to 4\times 4`}</InlineMath>）：
            </div>
            <p className="mb-1.5">
              取 <InlineMath>{String.raw`A = \begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix}`}</InlineMath>（秩 2）与{' '}
              <InlineMath>{String.raw`B = \begin{pmatrix} 2 & -1 \\ 4 & -2 \end{pmatrix}`}</InlineMath>（第 2 行 <InlineMath>{String.raw`= 2\times`}</InlineMath> 第 1 行，秩 1）：
            </p>
            <BlockMath>{String.raw`A \otimes_{\mathrm{Kron}} B = \begin{pmatrix} 1\cdot B & 2\cdot B \\ 0\cdot B & 3\cdot B \end{pmatrix} = \begin{pmatrix} 2 & -1 & 4 & -2 \\ 4 & -2 & 8 & -4 \\ 0 & 0 & 6 & -3 \\ 0 & 0 & 12 & -6 \end{pmatrix}.`}</BlockMath>
            <p className="text-xs text-slate-700">
              肉眼即可核对：第 2 行是第 1 行的 2 倍，第 4 行是第 3 行的 2 倍，而第 1 行与第 3 行线性无关，故{' '}
              <InlineMath>{String.raw`\operatorname{rank}(A\otimes_{\mathrm{Kron}} B) = 2 = 2 \times 1`}</InlineMath>！
            </p>
          </div>
        </TheoremBox>
      </Section>

      {/* ==================== SECTION 1.5 ==================== */}
      <Section
        id="sec-1-5"
        number="1.5"
        title="扁平化（Matricization）与切分秩的单调性"
        subtitle="把高阶张量重新折叠成普通矩阵，从而用线性代数工具给出张量秩的第一个可计算下界"
      >
        <p>
          面对一个难以直接求解的 <InlineMath>{String.raw`J`}</InlineMath>-方张量 <InlineMath>{String.raw`T \in \bigotimes_{j\in J} V_j`}</InlineMath>，最直接的办法是将其位置集{' '}
          <InlineMath>{String.raw`J`}</InlineMath> 划成两个非空且不相交的部分 <InlineMath>{String.raw`J = A \sqcup B`}</InlineMath>（称为一个<strong>非平凡二部切分</strong>），
          然后把 <InlineMath>{String.raw`A`}</InlineMath> 侧的所有向量空间合并为一个大空间 <InlineMath>{String.raw`V_A := \bigotimes_{a\in A} V_a`}</InlineMath>、
          把 <InlineMath>{String.raw`B`}</InlineMath> 侧合并为 <InlineMath>{String.raw`V_B := \bigotimes_{b\in B} V_b`}</InlineMath>。
          此时 <InlineMath>{String.raw`T`}</InlineMath> 就变成了一个普通的 2-方张量（即一个{' '}
          <InlineMath>{String.raw`(\dim V_A)\times(\dim V_B)`}</InlineMath> 矩阵），记作{' '}
          <InlineMath>{String.raw`M_{A\mid B}(T)`}</InlineMath>，称为 <InlineMath>{String.raw`T`}</InlineMath> 沿切分 <InlineMath>{String.raw`A \mid B`}</InlineMath> 的<strong>扁平化（flattening / matricization）</strong>。
        </p>

        <Callout type="intuition" title="手算坐标展开：把一个 2×2×2 张量拉平为三个 2×4 矩阵">
          <p className="mb-2">
            为了彻底消除对「扁平化」的抽象感，设 <InlineMath>{String.raw`T = (t_{ijk})_{1\le i,j,k\le 2} \in \mathbb{R}^2 \otimes \mathbb{R}^2 \otimes \mathbb{R}^2`}</InlineMath> 由前后两个{' '}
            <InlineMath>{String.raw`2\times 2`}</InlineMath> 正面切面给出：
          </p>
          <BlockMath>{String.raw`T_{:,:,1} = \begin{pmatrix} t_{111} & t_{121} \\ t_{211} & t_{221} \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}, \qquad T_{:,:,2} = \begin{pmatrix} t_{112} & t_{122} \\ t_{212} & t_{222} \end{pmatrix} = \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix}.`}</BlockMath>
          <p className="mb-2">
            依次把第 1、第 2、第 3 个指标单独作为行指标，其余两个指标按列主序打包成 4 个列指标，便得到它的三个模-<InlineMath>{String.raw`n`}</InlineMath> 扁平化矩阵{' '}
            <InlineMath>{String.raw`T_{(1)}, T_{(2)}, T_{(3)} \in \mathbb{R}^{2\times 4}`}</InlineMath>：
          </p>
          <BlockMath>{String.raw`\begin{aligned}
T_{(1)} = M_{A\mid BC}(T) &= \begin{pmatrix} t_{111} & t_{121} & t_{112} & t_{122} \\ t_{211} & t_{221} & t_{212} & t_{222} \end{pmatrix} = \begin{pmatrix} 1 & 2 & 5 & 6 \\ 3 & 4 & 7 & 8 \end{pmatrix} && \text{（两正面切面直接横拼，秩 } = 2\text{）}, \\
T_{(2)} = M_{B\mid AC}(T) &= \begin{pmatrix} t_{111} & t_{211} & t_{112} & t_{212} \\ t_{121} & t_{221} & t_{122} & t_{222} \end{pmatrix} = \begin{pmatrix} 1 & 3 & 5 & 7 \\ 2 & 4 & 6 & 8 \end{pmatrix} && \text{（两切面转置后横拼，秩 } = 2\text{）}, \\
T_{(3)} = M_{C\mid AB}(T) &= \begin{pmatrix} t_{111} & t_{211} & t_{121} & t_{221} \\ t_{112} & t_{212} & t_{122} & t_{222} \end{pmatrix} = \begin{pmatrix} 1 & 3 & 2 & 4 \\ 5 & 7 & 6 & 8 \end{pmatrix} && \text{（每个切面拉成一行，秩 } = 2\text{）}.
\end{aligned}`}</BlockMath>
          <p className="mt-1.5 text-sm text-slate-700">
            <strong>对比观察</strong>：若把第二个切面改为 <InlineMath>{String.raw`S_{:,:,2} = 2 S_{:,:,1} = \begin{pmatrix} 2 & 4 \\ 6 & 8 \end{pmatrix}`}</InlineMath>，
            则 <InlineMath>{String.raw`S_{(1)}`}</InlineMath> 与 <InlineMath>{String.raw`S_{(2)}`}</InlineMath> 的秩仍为 2，但{' '}
            <InlineMath>{String.raw`S_{(3)} = \begin{pmatrix} 1 & 3 & 2 & 4 \\ 2 & 6 & 4 & 8 \end{pmatrix}`}</InlineMath> 的第 2 行恰是第 1 行的 2 倍，秩骤降为 1！
            同一个张量沿不同切分拉平，可以给出截然不同的秩向量 <InlineMath>{String.raw`(2, 2, 1)`}</InlineMath>。
          </p>
        </Callout>

        <TheoremBox
          kind="proposition"
          title="切分秩（Flattening Rank）的四大核心性质"
          source="经典多重线性代数；Euclidean §2.1"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm">
              <p>
                <strong>性质 1（约化单调性）</strong>：若 <InlineMath>{String.raw`X = (\bigotimes_{j\in J} L_j)(Y)`}</InlineMath>，则合并两侧的 Kronecker 乘积线性算子{' '}
                <InlineMath>{String.raw`L_A := \bigotimes_{a\in A} L_a`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`L_B := \bigotimes_{b\in B} L_b`}</InlineMath> 后，扁平化矩阵满足{' '}
                <InlineMath>{String.raw`M_{A\mid B}(X) = L_A \, M_{A\mid B}(Y)\, L_B^\top`}</InlineMath>。由矩阵乘法的秩单调性立得{' '}
                <InlineMath>{String.raw`\operatorname{rank}_{A\mid B}(X) \le \operatorname{rank}_{A\mid B}(Y)`}</InlineMath>。
              </p>
              <p>
                <strong>性质 2（直和可加性）</strong>：对 <InlineMath>{String.raw`X \oplus Y`}</InlineMath>，按 <InlineMath>{String.raw`A\mid B`}</InlineMath> 扁平化后，
                非零块分别落在 <InlineMath>{String.raw`(\otimes_{a\in A} U_a)\times(\otimes_{b\in B} U_b)`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`(\otimes_{a\in A} V_a)\times(\otimes_{b\in B} V_b)`}</InlineMath> 两个完全不相交的行列区块（其余交叉块全为零），形成分块对角矩阵{' '}
                <InlineMath>{String.raw`\operatorname{diag}(M_{A\mid B}(X), M_{A\mid B}(Y))`}</InlineMath>，故矩阵秩精确相加！
              </p>
              <p>
                <strong>性质 3（张量积可乘性）</strong>：<InlineMath>{String.raw`M_{A\mid B}(X\otimes Y)`}</InlineMath> 恰为两个矩阵的 Kronecker 积{' '}
                <InlineMath>{String.raw`M_{A\mid B}(X) \otimes_{\mathrm{Kron}} M_{A\mid B}(Y)`}</InlineMath>，由线性代数基本定理{' '}
                <InlineMath>{String.raw`\operatorname{rank}(P \otimes_{\mathrm{Kron}} Q) = \operatorname{rank}(P)\operatorname{rank}(Q)`}</InlineMath> 即得。
              </p>
              <p>
                <strong>性质 4（张量秩下界与基本求值）</strong>：每个秩-1 张量扁平化后是秩-1 矩阵，故{' '}
                <InlineMath>{String.raw`\operatorname{rank}_{A\mid B}(T) \le \mathrm{R}(T)`}</InlineMath>。对{' '}
                <InlineMath>{String.raw`\Delta_S(q)`}</InlineMath>，若 <InlineMath>{String.raw`S`}</InlineMath> 同时交 <InlineMath>{String.raw`A`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`B`}</InlineMath>，其非零元恰在 <InlineMath>{String.raw`q`}</InlineMath> 个不同行与不同列上为 1（秩为{' '}
                <InlineMath>{String.raw`q`}</InlineMath>）；若 <InlineMath>{String.raw`S`}</InlineMath> 整体落在同一侧，则另一侧只有 1 维，矩阵为单列或单行非零向量，秩为 1。
              </p>
            </div>
          }
        >
          <p>
            对任意固定非平凡切分 <InlineMath>{String.raw`J = A \sqcup B`}</InlineMath>，定义切分秩{' '}
            <InlineMath>{String.raw`\operatorname{rank}_{A\mid B}(T) := \operatorname{rank}(M_{A\mid B}(T))`}</InlineMath>。它同时满足：
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">
            <li>
              <strong>约化单调</strong>：<InlineMath>{String.raw`X \le Y \implies \operatorname{rank}_{A\mid B}(X) \le \operatorname{rank}_{A\mid B}(Y)`}</InlineMath>；
            </li>
            <li>
              <strong>直和可加</strong>：<InlineMath>{String.raw`\operatorname{rank}_{A\mid B}(X \oplus Y) = \operatorname{rank}_{A\mid B}(X) + \operatorname{rank}_{A\mid B}(Y)`}</InlineMath>；
            </li>
            <li>
              <strong>张量积可乘</strong>：<InlineMath>{String.raw`\operatorname{rank}_{A\mid B}(X \otimes Y) = \operatorname{rank}_{A\mid B}(X)\cdot \operatorname{rank}_{A\mid B}(Y)`}</InlineMath>；
            </li>
            <li>
              <strong>张量秩下界与对角求值</strong>：<InlineMath>{String.raw`\operatorname{rank}_{A\mid B}(T) \le \mathrm{R}(T)`}</InlineMath>，且对任意{' '}
              <InlineMath>{String.raw`S\subseteq J`}</InlineMath>，
              <BlockMath>{String.raw`\operatorname{rank}_{A\mid B}(\Delta_S(q)) = \begin{cases} q, & \text{若 } S\cap A \ne \emptyset \text{ 且 } S\cap B \ne \emptyset, \\ 1, & \text{其他情形.} \end{cases}`}</BlockMath>
            </li>
          </ol>
        </TheoremBox>

        <p>
          立刻看一个惊人的推论：对矩阵乘法张量{' '}
          <InlineMath>{String.raw`\langle n, n, n\rangle = E_{AB}(n)\otimes E_{BC}(n)\otimes E_{CA}(n)`}</InlineMath>，
          沿切分 <InlineMath>{String.raw`A \mid BC`}</InlineMath> 求切分秩，利用可乘性立刻算出：
        </p>
        <BlockMath>{String.raw`\mathrm{R}(\langle n,n,n\rangle) \;\ge\; \operatorname{rank}_{A\mid BC}(\langle n,n,n\rangle) = n \cdot 1 \cdot n = n^2!`}</BlockMath>
        <p>
          一行计算就证明了：任何 <InlineMath>{String.raw`n\times n`}</InlineMath> 矩阵乘法算法的乘法次数都不可能少于{' '}
          <InlineMath>{String.raw`n^2`}</InlineMath>！但切分秩本身也触及了「天花板」——它在三个对称切分下都只能给出{' '}
          <InlineMath>{String.raw`n^2`}</InlineMath>，无法突破指数 2。如何超越单个切分秩，正是第 2 章 Strassen 渐近谱理论的出发点。
        </p>

        <FlatteningRankLab />
      </Section>

      {/* ==================== SECTION 1.6: EXERCISES ==================== */}
      <Section id="sec-1-6" number="1.6" title="本章习题与巩固练习" subtitle="请先独立思考，再按需展开思路提示与完整严谨解答">
        <div className="space-y-4">
          <ExerciseCard
            id="ex-1-1"
            number={1}
            difficulty="basic"
            title="导线乘积张量与对角张量的切分秩计算"
            prompt={
              <>
                考虑三方位置集 <InlineMath>{String.raw`J=\{A,B,C\}`}</InlineMath> 上的两个张量：
                <InlineMath>{String.raw`T_1 = E_{AB}(2)\otimes E_{BC}(3)`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`T_2 = \Delta_{\{A,B,C\}}(5)`}</InlineMath>。
                请分别计算它们在三个二部切分 <InlineMath>{String.raw`A\mid BC`}</InlineMath>、
                <InlineMath>{String.raw`B\mid AC`}</InlineMath>、<InlineMath>{String.raw`C\mid AB`}</InlineMath> 下的扁平化秩，
                并判断是否存在局部线性约化 <InlineMath>{String.raw`T_1 \le T_2`}</InlineMath> 或 <InlineMath>{String.raw`T_2 \le T_1`}</InlineMath>。
              </>
            }
            hint={
              <>
                利用切分秩的张量积可乘性逐条导线相乘；若某张量 <InlineMath>{String.raw`X \le Y`}</InlineMath>，则对<strong>每一个</strong>切分都必须满足{' '}
                <InlineMath>{String.raw`\operatorname{rank}_{\mathrm{cut}}(X) \le \operatorname{rank}_{\mathrm{cut}}(Y)`}</InlineMath>。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  对 <InlineMath>{String.raw`T_1 = E_{AB}(2)\otimes E_{BC}(3)`}</InlineMath>，由可乘性：
                </p>
                <BlockMath>{String.raw`\operatorname{rank}_{A\mid BC}(T_1) = 2\cdot 1 = 2,\quad \operatorname{rank}_{B\mid AC}(T_1) = 2\cdot 3 = 6,\quad \operatorname{rank}_{C\mid AB}(T_1) = 1\cdot 3 = 3.`}</BlockMath>
                <p>
                  对 <InlineMath>{String.raw`T_2 = \Delta_{\{A,B,C\}}(5)`}</InlineMath>，三个切分都把 <InlineMath>{String.raw`\{A,B,C\}`}</InlineMath> 分割开，故三个切分秩全为 5：
                  <InlineMath>{String.raw`(5, 5, 5)`}</InlineMath>。
                </p>
                <p>
                  <strong>不可比结论</strong>：在切分 <InlineMath>{String.raw`B\mid AC`}</InlineMath> 上有 <InlineMath>{String.raw`6 > 5`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`T_1 \not\le T_2`}</InlineMath>；在切分 <InlineMath>{String.raw`A\mid BC`}</InlineMath> 上有 <InlineMath>{String.raw`5 > 2`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`T_2 \not\le T_1`}</InlineMath>。两个张量在局部约化预序下互不可比！
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-1-2"
            number={2}
            difficulty="basic"
            title="证明普通加法是直和的局部约化：X + Y ≤ X ⊕ Y"
            prompt={
              <>
                设 <InlineMath>{String.raw`X, Y \in \bigotimes_{j\in J} V_j`}</InlineMath> 是同一空间中的两个{' '}
                <InlineMath>{String.raw`J`}</InlineMath>-方张量。请显式构造局部线性映射{' '}
                <InlineMath>{String.raw`L_j: V_j \oplus V_j \to V_j`}</InlineMath>（<InlineMath>{String.raw`j\in J`}</InlineMath>），
                并严格证明 <InlineMath>{String.raw`(\bigotimes_{j\in J} L_j)(X \oplus Y) = X + Y`}</InlineMath>。
              </>
            }
            hint={
              <>
                在直和空间 <InlineMath>{String.raw`V_j \oplus V_j`}</InlineMath> 中，用自然嵌入{' '}
                <InlineMath>{String.raw`\iota_1(v)=(v,0)`}</InlineMath> 与 <InlineMath>{String.raw`\iota_2(w)=(0,w)`}</InlineMath> 表示两个分块；
                检查加法映射 <InlineMath>{String.raw`L_j(v,w) = v+w`}</InlineMath> 对两类纯张量的作用。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  记自然嵌入 <InlineMath>{String.raw`\iota_{1,j}(v)=(v,0)`}</InlineMath> 与{' '}
                  <InlineMath>{String.raw`\iota_{2,j}(w)=(0,w)`}</InlineMath>。按直和定义，
                </p>
                <BlockMath>{String.raw`X \oplus Y \;=\; \left(\bigotimes_{j\in J}\iota_{1,j}\right)(X) + \left(\bigotimes_{j\in J}\iota_{2,j}\right)(Y).`}</BlockMath>
                <p>
                  对每个 <InlineMath>{String.raw`j\in J`}</InlineMath>，定义线性映射{' '}
                  <InlineMath>{String.raw`L_j: V_j\oplus V_j \to V_j`}</InlineMath> 为 <InlineMath>{String.raw`L_j(v, w) := v + w`}</InlineMath>。
                  则复合映射满足 <InlineMath>{String.raw`L_j \circ \iota_{1,j} = \mathrm{id}_{V_j}`}</InlineMath> 且{' '}
                  <InlineMath>{String.raw`L_j \circ \iota_{2,j} = \mathrm{id}_{V_j}`}</InlineMath>。由张量积映射的线性性与函子性：
                </p>
                <BlockMath>{String.raw`\left(\bigotimes_{j\in J} L_j\right)(X\oplus Y) = \left(\bigotimes_{j\in J}(L_j\circ\iota_{1,j})\right)(X) + \left(\bigotimes_{j\in J}(L_j\circ\iota_{2,j})\right)(Y) = X + Y.`}</BlockMath>
                <p>
                  同理可推广至有限项普通和：<InlineMath>{String.raw`\sum_{i=1}^N T_i \le \bigoplus_{i=1}^N T_i`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-1-3"
            number={3}
            difficulty="intermediate"
            title="切分秩与张量秩的严格分离：证明 W-态张量满足 R(T_W) = 3"
            prompt={
              <>
                考虑任意域 <InlineMath>{String.raw`k`}</InlineMath> 上的 3-方张量{' '}
                <InlineMath>{String.raw`T_W = e_1\otimes e_2\otimes e_2 + e_2\otimes e_1\otimes e_2 + e_2\otimes e_2\otimes e_1 \in (k^2)^{\otimes 3}`}</InlineMath>。
                已知它在全部三个二部切分下的扁平化秩均为 2。请严格证明 <InlineMath>{String.raw`\mathrm{R}(T_W) = 3`}</InlineMath>。
              </>
            }
            hint={
              <>
                反证法：假设 <InlineMath>{String.raw`T_W = u_1\otimes v_1\otimes w_1 + u_2\otimes v_2\otimes w_2`}</InlineMath>。
                写出 <InlineMath>{String.raw`T_W`}</InlineMath> 沿第三个指标的两个 <InlineMath>{String.raw`2\times 2`}</InlineMath> 切面{' '}
                <InlineMath>{String.raw`S_1, S_2`}</InlineMath>，分析它们所张成的矩阵空间中秩-1 矩阵的个数。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  定义式已给出 3 项分解，故 <InlineMath>{String.raw`\mathrm{R}(T_W) \le 3`}</InlineMath>。反设{' '}
                  <InlineMath>{String.raw`\mathrm{R}(T_W) \le 2`}</InlineMath>，则存在两个秩-1 矩阵{' '}
                  <InlineMath>{String.raw`P_1 = u_1 v_1^\top`}</InlineMath>、<InlineMath>{String.raw`P_2 = u_2 v_2^\top`}</InlineMath>，使得{' '}
                  <InlineMath>{String.raw`T_W`}</InlineMath> 沿第 3 指标的两个切面
                </p>
                <BlockMath>{String.raw`S_1 = \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}, \qquad S_2 = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}`}</BlockMath>
                <p>
                  都落在 <InlineMath>{String.raw`\operatorname{span}(P_1, P_2)`}</InlineMath> 中。因为{' '}
                  <InlineMath>{String.raw`S_1, S_2`}</InlineMath> 线性无关，必有{' '}
                  <InlineMath>{String.raw`\operatorname{span}(P_1, P_2) = \operatorname{span}(S_1, S_2)`}</InlineMath>。
                </p>
                <p>
                  但考虑 <InlineMath>{String.raw`\operatorname{span}(S_1, S_2)`}</InlineMath> 中任意非零矩阵{' '}
                  <InlineMath>{String.raw`M(\lambda,\mu) = \lambda S_1 + \mu S_2 = \begin{pmatrix} 0 & \mu \\ \mu & \lambda \end{pmatrix}`}</InlineMath>：
                  其行列式为 <InlineMath>{String.raw`\det M(\lambda,\mu) = -\mu^2`}</InlineMath>！
                  因此该矩阵秩为 1 当且仅当 <InlineMath>{String.raw`\mu = 0`}</InlineMath>，即它必然是{' '}
                  <InlineMath>{String.raw`S_1`}</InlineMath> 的标量倍数！
                </p>
                <p>
                  这意味着 <InlineMath>{String.raw`P_1, P_2`}</InlineMath> 必定都与 <InlineMath>{String.raw`S_1`}</InlineMath> 共线，不可能张成二维空间{' '}
                  <InlineMath>{String.raw`\operatorname{span}(S_1, S_2)`}</InlineMath>，矛盾！故{' '}
                  <InlineMath>{String.raw`\mathrm{R}(T_W) = 3`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-1-4"
            number={4}
            difficulty="challenge"
            title="张量秩的约化刻画 T ≤ Δ_J(r) ⟺ R(T) ≤ r"
            prompt={
              <>
                证明对任意 <InlineMath>{String.raw`J`}</InlineMath>-方张量 <InlineMath>{String.raw`T \in \bigotimes_{j\in J} V_j`}</InlineMath> 和非负整数{' '}
                <InlineMath>{String.raw`r`}</InlineMath>，恒有等价关系{' '}
                <InlineMath>{String.raw`T \le \Delta_J(r) \iff \mathrm{R}(T) \le r`}</InlineMath>；
                并由此直接推出：任意非零张量均满足 <InlineMath>{String.raw`\Delta_J(1) \le T \le \Delta_J(\mathrm{R}(T))`}</InlineMath>。
              </>
            }
            hint={
              <>
                把线性映射 <InlineMath>{String.raw`L_j: k^r \to V_j`}</InlineMath> 写成它在标准基上的像{' '}
                <InlineMath>{String.raw`v_{j,s} := L_j(e_s)`}</InlineMath>；对下界 <InlineMath>{String.raw`\Delta_J(1)\le T`}</InlineMath>，
                只需在每个位置选取线性泛函 <InlineMath>{String.raw`\alpha_j \in V_j^*`}</InlineMath> 使得标量求值非零。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>（<InlineMath>{String.raw`\Leftarrow`}</InlineMath>）</strong>：若 <InlineMath>{String.raw`\mathrm{R}(T) \le r`}</InlineMath>，则可写{' '}
                  <InlineMath>{String.raw`T = \sum_{s=1}^r \bigotimes_{j\in J} v_{j,s}`}</InlineMath>。对每个 <InlineMath>{String.raw`j\in J`}</InlineMath>，
                  定义线性映射 <InlineMath>{String.raw`L_j: k^r \to V_j`}</InlineMath> 为 <InlineMath>{String.raw`L_j(e_s) := v_{j,s}`}</InlineMath>（<InlineMath>{String.raw`s=1,\dots,r`}</InlineMath>）。
                  则
                </p>
                <BlockMath>{String.raw`\left(\bigotimes_{j\in J} L_j\right)\bigl(\Delta_J(r)\bigr) = \sum_{s=1}^r \bigotimes_{j\in J} L_j(e_s) = \sum_{s=1}^r \bigotimes_{j\in J} v_{j,s} = T,`}</BlockMath>
                <p>
                  故 <InlineMath>{String.raw`T \le \Delta_J(r)`}</InlineMath>。
                </p>
                <p>
                  <strong>（<InlineMath>{String.raw`\Rightarrow`}</InlineMath>）</strong>：反之若{' '}
                  <InlineMath>{String.raw`T = (\bigotimes_j L_j)(\Delta_J(r))`}</InlineMath>，令 <InlineMath>{String.raw`v_{j,s} := L_j(e_s)`}</InlineMath> 即得{' '}
                  <InlineMath>{String.raw`T`}</InlineMath> 的一个至多 <InlineMath>{String.raw`r`}</InlineMath> 项的秩-1 分解，故 <InlineMath>{String.raw`\mathrm{R}(T) \le r`}</InlineMath>。
                </p>
                <p>
                  <strong>关于 <InlineMath>{String.raw`\Delta_J(1) \le T`}</InlineMath></strong>：若 <InlineMath>{String.raw`T \ne 0`}</InlineMath>，
                  展开在某组基下的坐标必存在某个非零系数 <InlineMath>{String.raw`c_{i^*} \ne 0`}</InlineMath>。在每个位置取对应对偶基向量{' '}
                  <InlineMath>{String.raw`\alpha_j = e_{i^*_j}^* : V_j \to k`}</InlineMath>（并在某一个位置除以 <InlineMath>{String.raw`c_{i^*}`}</InlineMath>），
                  则 <InlineMath>{String.raw`(\bigotimes_j \alpha_j)(T) = 1 = \Delta_J(1)`}</InlineMath>。
                </p>
              </div>
            }
          />
        </div>
      </Section>

      <ChapterTakeaway
        points={[
          <>
            矩阵本质上是 2-阶张量 <InlineMath>{String.raw`V^*\otimes W`}</InlineMath>；张量积空间 <InlineMath>{String.raw`V_1\otimes\dots\otimes V_r`}</InlineMath> 通过泛性质将多重线性映射无损线性化。
          </>,
          <>
            矩阵乘法张量 <InlineMath>{String.raw`\langle n,m,p\rangle = E_{AB}(m)\otimes E_{BC}(p)\otimes E_{CA}(n)`}</InlineMath> 是三角形三条独立导线之积；Strassen 用 7 项秩-1 分解打破了经典 8 项直觉。
          </>,
          <>
            <InlineMath>{String.raw`J`}</InlineMath>-方张量在局部线性约化 <InlineMath>{String.raw`\le`}</InlineMath>、直和 <InlineMath>{String.raw`\oplus`}</InlineMath> 与张量积 <InlineMath>{String.raw`\otimes`}</InlineMath> 下形成严谨代数结构，且普通和满足 <InlineMath>{String.raw`X + Y \le X \oplus Y`}</InlineMath>。
          </>,
          <>
            二部切分扁平化秩满足约化单调、直和可加与张量积可乘，但作为单一矩阵不变量，它对 <InlineMath>{String.raw`\langle n,n,n\rangle`}</InlineMath> 的界停留在 <InlineMath>{String.raw`n^2`}</InlineMath> 且无法区分 <InlineMath>{String.raw`T_W`}</InlineMath> 与秩-2 张量。
          </>,
        ]}
        nextHint="第 2 章将把视野从「单份张量」推向「大规模张量幂 T^{⊗n}」：借助大一微积分的 Fekete 次可加引理与 Strassen 渐近谱理论，把切分秩推广为全体谱点并导出全书的核心工具——普通和次可加性不等式 (Eq. 2.3)。"
      />
    </ChapterLayout>
  );
}
