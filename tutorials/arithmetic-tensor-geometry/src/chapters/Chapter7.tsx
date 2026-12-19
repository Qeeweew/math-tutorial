import {
  Callout,
  ChapterLayout,
  ChapterTakeaway,
  ExerciseCard,
  GuidedProof,
  PrerequisiteBox,
  ProofMap,
  Section,
  TheoremBox,
} from '../components/PedagogyBlocks';
import { BlockMath, InlineMath } from '../components/MathTex';
import { AdelicInequalityLab, DualErrorTheoremLab } from '../labs/DualErrorAdelicLab';
import type { GuidedProofStep, ProofNode } from '../types/course';

const DUAL_ERROR_PROOF_NODES: ProofNode[] = [
  {
    id: 'mod-semiring',
    title: '1. 模预序半环与 CAT(0) 完备化',
    formula: String.raw`X^{\otimes n} = P_n + G_n + L_n,\quad G_n \in 2^{cn}\mathbb{Z},\ |L_n| \le 2^{-cn}`,
    summary: '在允许双误差与线性高度二进映射的前提下，验证 ⪯_M 是良定义的交换半环预序，并构建完备测地 CAT(0) 模谱空间。',
    accent: 'blue',
    detail: (
      <p>
        关键难点在于验证传递性（<code>Lemma 5.2</code>）：将内层逼近代入外层线性映射时，外层二进映射的分母会侵蚀{' '}
        <InlineMath>{String.raw`G_n`}</InlineMath> 的 2-进整除指数，而映射系数绝对值会放大 <InlineMath>{String.raw`L_n`}</InlineMath>。
        由于定义 5.1 要求对<strong>任意大</strong>速率 <InlineMath>{String.raw`c \ge 1`}</InlineMath> 均成立，提前增大内层速率即可同时吸收两类损失；再仿照第 4 章中点插入与超极限，得到完备测地{' '}
        <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 模谱空间（<code>Proposition 5.7</code>）。
      </p>
    ),
  },
  {
    id: 'cube-exclusion',
    title: '2. (k+1)-立方体排除与维数归纳',
    formula: String.raw`\operatorname{dist}_\infty\bigl(D(X),\, D(Q_{k+1})\bigr) \ge \delta_0 > 0`,
    summary: '反设不存在 (k+1) 维模欧氏平坦：单位立方体距离矩阵与一切模谱空间保持一致正距，迫使网络压缩与自适应路由在 k 维平坦内撞车。',
    accent: 'slate',
    detail: (
      <p>
        两点扁平化秩自动给出 1 维模直线（<InlineMath>{String.raw`k \ge 1`}</InlineMath>）。若 <InlineMath>{String.raw`k+1`}</InlineMath>{' '}
        是首个缺失平坦维数，论文在 Parts II–III 中将第 4 章的整套机械——端口图非线性 Poincaré 间隙、六点能量节省压缩、催化剂自适应路由与对角化——全部搬进双误差模半环中，在已有{' '}
        <InlineMath>{String.raw`k`}</InlineMath>-平坦内造出违背下界的张量，从而反证对一切 <InlineMath>{String.raw`d \ge 1`}</InlineMath> 必存在{' '}
        <InlineMath>{String.raw`d`}</InlineMath> 维模欧氏平坦（<code>Theorem 5.8</code>）。
      </p>
    ),
  },
  {
    id: 'stage1-gram',
    title: '3. 第一阶段分离：随机符号与 Gram 恒等式隔离 G_n',
    formula: String.raw`Z_n + G_n = Y^{\otimes n} - L_n \;\Longrightarrow\; \text{Gram cancels high } L_n\text{-powers}`,
    summary: '最致命陷阱：直接展开 (Z_n + G_n + L_n)^⊗m 会让微小的 L_n 乘上无界的 ‖G_n‖_∞！第一阶段把 Z_n+G_n 捆绑在一起彻底隔离 G_n。',
    accent: 'amber',
    detail: (
      <p>
        这是两阶段格子盒误差分离（<code>Sections 7–8</code>）的灵魂所在：在把 <InlineMath>{String.raw`Y^{\otimes n} = (Z_n + G_n) + L_n`}</InlineMath>{' '}
        放入多份拷贝格子盒并取张量幂时，<strong>先绝对不拆开 <InlineMath>{String.raw`Z_n + G_n`}</InlineMath></strong>！
        利用独立随机符号置换与 Gram 恒等式，可以把所有包含过多 <InlineMath>{String.raw`L_n`}</InlineMath> 因子的项在欧氏范数下指数级消灭——这一步全程只见到{' '}
        <InlineMath>{String.raw`\|Y\|_F`}</InlineMath> 与 <InlineMath>{String.raw`\|L_n\|_F`}</InlineMath>，与{' '}
        <InlineMath>{String.raw`\|G_n\|_\infty`}</InlineMath> 完全绝缘！
      </p>
    ),
  },
  {
    id: 'stage2-mod',
    title: '4. 第二阶段分离：模 2^{Ω(n)} Z 展开与分母位宽控制',
    formula: String.raw`b_n / q_n \to 0 \;\Longrightarrow\; \beta_n = \frac{b_n}{b_n + q_n} \to 0`,
    summary: '剥离掉 L_n 后，再对纯粹的算术项 Z_n + G_n 做展开：只要 b_n = o(q_n)，一切含 G_n 的交叉项全部干净落入 2^{Ω(n)} Z。',
    accent: 'emerald',
    detail: (
      <p>
        当欧氏误差 <InlineMath>{String.raw`L_n`}</InlineMath> 已被隔离后，再把 <InlineMath>{String.raw`Z_n + G_n`}</InlineMath>{' '}
        的乘积按二项式展开：纯 <InlineMath>{String.raw`Z_n`}</InlineMath> 项由谱泛函控制，而任何至少含一个 <InlineMath>{String.raw`G_n \in 2^{q_n}\mathbb{Z}`}</InlineMath>{' '}
        的项，即使乘上其他拷贝的 <InlineMath>{String.raw`Z_n \in 2^{-b_n}\mathbb{Z}`}</InlineMath>，只要分母位宽 <InlineMath>{String.raw`b_n`}</InlineMath>{' '}
        远小于同余指数 <InlineMath>{String.raw`q_n`}</InlineMath>（<InlineMath>{String.raw`b_n/q_n \to 0`}</InlineMath>），其 2-进整除深度仍然维持在{' '}
        <InlineMath>{String.raw`2^{\Omega(q_n)}\mathbb{Z}`}</InlineMath> 中，可直接归入高误差！
      </p>
    ),
  },
  {
    id: 'planar-rigidity',
    title: '5. 平面半周长刚性与普通和下界',
    formula: String.raw`\liminf_{n\to\infty}\frac{\mathcal{P}(Z_n)}{n} \ge w(Y) = \sum_\nu \Delta(I_\nu)\log_2 d_\nu`,
    summary: '将 2 维模欧氏平坦与第 4 章的半周长公式及普通和次可加性结合，得出与 ‖G_n‖_∞ 完全无关的单份容量下界。',
    accent: 'rose',
    detail: (
      <p>
        对平面上的共享指标积 <InlineMath>{String.raw`Y = \bigotimes_\nu D_{I_\nu}(d_\nu)`}</InlineMath>，任何兼容平面谱泛函均满足{' '}
        <InlineMath>{String.raw`H(Y^{\otimes n}) = n w(Y)`}</InlineMath>。代入定量不等式（Eq. 1.1）并除以{' '}
        <InlineMath>{String.raw`n`}</InlineMath> 即得 <code>Corollary 1.2</code>；再结合普通和次可加性，证明{' '}
        <InlineMath>{String.raw`2^{o(n)}`}</InlineMath> 个导线乘积之和中必有一项加权线长至少为 <InlineMath>{String.raw`n w(Y) - o(n)`}</InlineMath>。
      </p>
    ),
  },
];

const TRACE_TRANSFER_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：高次张量幂与双截断构造 U',
    claim: (
      <>
        设 <InlineMath>{String.raw`T`}</InlineMath> 是数域 <InlineMath>{String.raw`K`}</InlineMath> 上有界高度的张量，在特殊嵌入{' '}
        <InlineMath>{String.raw`\iota : K \hookrightarrow \mathbb{C}`}</InlineMath> 处极高精度逼近高成本目标{' '}
        <InlineMath>{String.raw`X`}</InlineMath>（代价 <InlineMath>{String.raw`w`}</InlineMath>），而在总权重为{' '}
        <InlineMath>{String.raw`\rho > 0`}</InlineMath> 的其余选定阿基米德位（selected places）处能以 <InlineMath>{String.raw`Q`}</InlineMath> 比特精度被谱价不超过{' '}
        <InlineMath>{String.raw`w - g`}</InlineMath> 的张量逼近。取高次幂 <InlineMath>{String.raw`U = T^{\otimes t}`}</InlineMath>（同余情形用截断多项式）。
      </>
    ),
    formula: String.raw`\|\iota(U) - X^{\otimes t}\|_F \ll J^{-\omega(1)},\qquad \sigma(U) = Z_\sigma + E_\sigma\ \ (\sigma\text{ selected}),`,
    reason: (
      <>
        在每个选定嵌入 <InlineMath>{String.raw`\sigma`}</InlineMath> 处，把 <InlineMath>{String.raw`\sigma(T) = V + E`}</InlineMath>（<InlineMath>{String.raw`\|E\|_F \le 2^{-Q}`}</InlineMath>）代入{' '}
        <InlineMath>{String.raw`\sigma(T)^{\otimes t}`}</InlineMath> 并只保留含至多 <InlineMath>{String.raw`k = \lfloor g^2 t \rfloor`}</InlineMath> 个误差因子{' '}
        <InlineMath>{String.raw`E`}</InlineMath> 的项组成 <InlineMath>{String.raw`Z_\sigma`}</InlineMath>。于是剩余尾项{' '}
        <InlineMath>{String.raw`\|E_\sigma\|_F \le 2^{3tH - g^2 t Q}`}</InlineMath> 极小，而保留项 <InlineMath>{String.raw`Z_\sigma`}</InlineMath>{' '}
        的谱证书上界被压至 <InlineMath>{String.raw`t(w - g/2)`}</InlineMath>！
      </>
    ),
  },
  {
    label: '步骤 2：用 Minkowski 几何挑选数域乘子 ξ ∈ K',
    claim: (
      <>
        利用数域几何覆盖引理，在 <InlineMath>{String.raw`K`}</InlineMath> 中寻找一个非零乘子 <InlineMath>{String.raw`\xi \in K`}</InlineMath>，在各类赋值位上同时满足精准的尺寸分工：
      </>
    ),
    formula: String.raw`\begin{cases} \xi \in 2^q \cdot \mathfrak{d}(U) & (\text{at all finite places}), \\ |\iota(\xi) - e_\iota^{-1}| \le 2^{-4tH} & (\text{at special place }\iota,\ e_\iota=[K_\iota:\mathbb{R}]), \\ |\sigma(\xi)| \le 2^{g^2 t Q / 3} & (\text{at selected places of weight }\rho), \\ |\sigma(\xi)| \le 2^{-4tH} & (\text{at all other }\infty\text{ places}). \end{cases}`,
    reason: (
      <>
        根据数域乘积公式与 Minkowski 凸体定理，只要允许放大的总对数体积超过压缩消耗，这样的 <InlineMath>{String.raw`\xi`}</InlineMath> 就必然存在！条件{' '}
        <InlineMath>{String.raw`\rho Q \ge H / g^4`}</InlineMath> 恰好保证选定位给出的正预算{' '}
        <InlineMath>{String.raw`\rho g^2 t Q / 3 \ge t H / (3g^2)`}</InlineMath> 轻松压倒有限位与其余无穷位的负预算{' '}
        <InlineMath>{String.raw`-q - 5tH`}</InlineMath>！
      </>
    ),
  },
  {
    label: '步骤 3：逐分量取域迹，自然合成 2^q Z 整张量 G',
    claim: (
      <>
        对数域张量 <InlineMath>{String.raw`\xi U`}</InlineMath> 逐分量施加第 6.3 节建立的域迹{' '}
        <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}`}</InlineMath>：
      </>
    ),
    formula: String.raw`G := \operatorname{Tr}_{K/\mathbb{Q}}(\xi U) = \sum_{\sigma : K \hookrightarrow \mathbb{C}} \sigma(\xi)\,\sigma(U) \;\in\; 2^q \mathbb{Z}.`,
    reason: (
      <>
        由于乘子 <InlineMath>{String.raw`\xi`}</InlineMath> 乘上了 <InlineMath>{String.raw`2^q`}</InlineMath> 倍的 <InlineMath>{String.raw`U`}</InlineMath>{' '}
        的公共分母理想 <InlineMath>{String.raw`\mathfrak{d}(U)`}</InlineMath>，<InlineMath>{String.raw`\xi U`}</InlineMath> 的每一个分量都落在{' '}
        <InlineMath>{String.raw`2^q \mathcal{O}_K`}</InlineMath> 中。由第 6.3 节定理，其所有复嵌入之和必为精确落在{' '}
        <InlineMath>{String.raw`2^q \mathbb{Z}`}</InlineMath> 中的整张量！
      </>
    ),
  },
  {
    label: '步骤 4：移项分离特殊嵌入，自动生成双误差分解 X^⊗t = Z + G + L',
    claim: (
      <>
        把域迹总和按嵌入类型拆成三段：特殊位（贡献 <InlineMath>{String.raw`X^{\otimes t}`}</InlineMath>）、选定位（留作{' '}
        <InlineMath>{String.raw`-Z`}</InlineMath>）以及其余位与截断尾项（归入微小欧氏误差 <InlineMath>{String.raw`L`}</InlineMath>）：
      </>
    ),
    formula: String.raw`X^{\otimes t} = \underbrace{\Bigl(-\sum_{\sigma\text{ selected}} \sigma(\xi)\, Z_\sigma\Bigr)}_{Z} \;+\; \underbrace{\operatorname{Tr}_{K/\mathbb{Q}}(\xi U)}_{G \in 2^q\mathbb{Z}} \;+\; \underbrace{L}_{\|L\|_F \le J^{-\omega(1)}}.`,
    reason: (
      <>
        请欣赏这一步的惊人配合：在选定位处 <InlineMath>{String.raw`|\sigma(\xi)|`}</InlineMath> 高达{' '}
        <InlineMath>{String.raw`2^{g^2 t Q / 3}`}</InlineMath>，这使得 <InlineMath>{String.raw`G`}</InlineMath> 的阿基米德范数大到天文数字——但因为{' '}
        <InlineMath>{String.raw`G \in 2^q\mathbb{Z}`}</InlineMath>，<code>Theorem 1.1</code> 对 <InlineMath>{String.raw`\|G\|_\infty`}</InlineMath> 的大小
        <strong>完全不敏感</strong>！同时在选定位处 <InlineMath>{String.raw`|\sigma(\xi)| \cdot \|E_\sigma\|_F \le 2^{3tH - \frac{2}{3}g^2 t Q}`}</InlineMath> 依然指数衰减，确保{' '}
        <InlineMath>{String.raw`\|L\|_F`}</InlineMath> 极小！
      </>
    ),
  },
  {
    label: '步骤 5：标量不变性 + 普通和次可加性击穿半周长下界！',
    claim: (
      <>
        用第 4 章的<strong>普通和次可加性</strong>估算 <InlineMath>{String.raw`Z = -\sum_{\sigma\text{ selected}} \sigma(\xi) Z_\sigma`}</InlineMath> 的谱价，直接撞穿{' '}
        <code>Corollary 1.2</code> 给出的下界 <InlineMath>{String.raw`t w - o(t)`}</InlineMath>：
      </>
    ),
    formula: String.raw`\frac{\mathcal{P}(Z)}{t} \;\le\; \left(w - \frac{g}{2}\right) + \frac{\Delta(S)}{t}\log_2(\#\text{terms}) \;=\; w - \frac{g}{2} + o(g) \;<\; w!`,
    reason: (
      <>
        一方面，谱泛函具有<strong>非零标量不变性</strong>，巨大的乘子 <InlineMath>{String.raw`-\sigma(\xi)`}</InlineMath> 在求谱价时瞬间消失；另一方面，尽管各共轭项{' '}
        <InlineMath>{String.raw`Z_\sigma`}</InlineMath> 的低秩结构方向完全不同，<strong>普通和次可加性</strong>只付出项数的对数代价{' '}
        <InlineMath>{String.raw`O(t g^2 \log(1/g)) = o(tg)`}</InlineMath>！上下界产生尖锐矛盾，证明此类数域张量序列不可能存在！
      </>
    ),
  },
];

export default function Chapter7() {
  return (
    <ChapterLayout chapterId="ch7">
      <p className="mb-6 text-base leading-relaxed text-slate-700">
        经过前六章的铺垫，我们手里已经握齐了两条线索：第 4 章的<strong>欧氏张量几何</strong>（在单个域上通过精确线性约化锁定半周长代价{' '}
        <InlineMath>{String.raw`H(\Delta_S(q)) = W(S)\log_2 q`}</InlineMath> 与普通和次可加性）与第 6 章的<strong>代数数论基础</strong>（<InlineMath>{String.raw`p`}</InlineMath>-进赋值、域迹{' '}
        <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}`}</InlineMath>、数域标量乘积公式与阿代尔环 <InlineMath>{String.raw`\mathbb{A}_K`}</InlineMath>）。
      </p>

      <p className="mb-6 text-base leading-relaxed text-slate-700">
        本章将把这两条线索正式锻造成 2026 年 12 月 11 日 OpenAI 算术主干的两座核心引擎：首先通过{' '}
        <em>Arithmetic tensor geometry</em> 将欧氏张量几何升级为允许<strong>双误差</strong>的模谱理论与<strong>域迹转移定理</strong>（直接收获 Leopoldt 与 Gross–Kuz&apos;min 猜想）；随后通过{' '}
        <em>Adelic comparison for tensors and Hodge filtrations</em> 的 Appendix A，把经典标量乘积公式{' '}
        <InlineMath>{String.raw`\sum_v n_v\ln|x|_v = 0`}</InlineMath> 推广为<strong>阿代尔张量乘积不等式（<code>Adelic Theorem A.1</code>）</strong>——成为第四编全部三大独立数论应用分支的共同总枢纽！
      </p>

      <PrerequisiteBox title="前置速览与对数底数约定（log₂ vs ln）" defaultOpen={false}>
        <div className="space-y-3 text-sm text-slate-700">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-amber-200/80 bg-white p-3">
              <div className="mb-1 font-semibold text-amber-950">来自第 4 章的几何工具</div>
              <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed">
                <li>平面共享标签价：<InlineMath>{String.raw`H(D_I(d)) = \Delta(I)\log_2 d`}</InlineMath>（<InlineMath>{String.raw`\Delta(I)`}</InlineMath> 为凸包半周长）。</li>
                <li>普通和次可加性：<InlineMath>{String.raw`H(\sum_{i=1}^N T_i) \le \max_i H(T_i) + \Delta(S)\log_2 N`}</InlineMath>。</li>
                <li><InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 非正曲率与 <InlineMath>{String.raw`(k+1)`}</InlineMath>-立方体排除归纳框架。</li>
              </ul>
            </div>
            <div className="rounded-lg border border-amber-200/80 bg-white p-3">
              <div className="mb-1 font-semibold text-amber-950">来自第 6 章的算术工具</div>
              <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed">
                <li><InlineMath>{String.raw`p`}</InlineMath>-进同余与绝对值 <InlineMath>{String.raw`|x|_p = p^{-v_p(x)}`}</InlineMath>。</li>
                <li>域迹把代数整数的所有嵌入之和压回普通整数：<InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(2^q \mathcal{O}_K) \subseteq 2^q\mathbb{Z}`}</InlineMath>。</li>
                <li>归一化局部权重 <InlineMath>{String.raw`n_v = [K_v:\mathbb{Q}_{v_0}]/[K:\mathbb{Q}]`}</InlineMath> 与全局乘积公式 <InlineMath>{String.raw`\sum_v n_v\ln|x|_v = 0`}</InlineMath>。</li>
              </ul>
            </div>
          </div>
          <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-950">
            <strong>对数底数提示（与原论文严格对齐）：</strong>
            本节 7.2–7.3 对应 <em>Arithmetic tensor geometry</em>，沿用信息论习惯使用<strong>以 2 为底的对数 <InlineMath>{String.raw`\log_2`}</InlineMath></strong>（比特）；
            而 7.4 节对应 <em>Adelic comparison</em> Appendix A，沿用分析学习惯使用<strong>自然对数 <InlineMath>{String.raw`\ln`}</InlineMath></strong>（奈特）。两者仅差常数因子{' '}
            <InlineMath>{String.raw`\ln 2`}</InlineMath>，下文均明确标注底数以避免任何混淆。
          </div>
        </div>
      </PrerequisiteBox>

      {/* =====================================================================
       * Section 7.1: Why Exact Rank Collapses under Archimedean Approximation
       * ===================================================================== */}
      <Section
        id="sec-7-1"
        number="7.1"
        title="精确秩为何在阿基米德逼近下崩溃？"
        subtitle="从 2×2 矩阵的奇异值跃迁到三阶张量的边界秩陷阱：为什么数论应用不能直接套用精确约化？"
      >
        <p className="mb-4 leading-relaxed text-slate-700">
          在纯粹的代数复杂性理论里，我们要求构造出的张量与目标张量<strong>逐分量精确相等</strong>。但在数论中，当我们试图用多项式或级数去逼近{' '}
          <InlineMath>{String.raw`e, \pi, \zeta(3)`}</InlineMath> 或 <InlineMath>{String.raw`p`}</InlineMath>-进对数时，等式两端永远伴随着
          <strong>阿基米德分析误差</strong>（例如 Frobenius 范数极小的截断余项 <InlineMath>{String.raw`L`}</InlineMath>）与
          <strong><InlineMath>{String.raw`p`}</InlineMath>-进同余误差</strong>（例如域迹产生的高次整除项 <InlineMath>{String.raw`G \in 2^q\mathbb{Z}`}</InlineMath>）。
        </p>

        <p className="mb-4 leading-relaxed text-slate-700">
          然而，线性代数和多重线性代数里一个众所周知的事实告诉我们：<strong>精确代数秩对阿基米德扰动极其脆弱</strong>！
        </p>

        <TheoremBox kind="counterexample" title="阿基米德秩不连续性（T_ε）与三阶张量的边界秩坍缩" badge="classical">
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              <strong>1. 矩阵秩的下半连续性（不连续性）：</strong>考察 <InlineMath>{String.raw`2\times 2`}</InlineMath> 实对称矩阵族：
            </p>
            <BlockMath>{String.raw`T_\varepsilon := \begin{pmatrix} 1 & 1 \\ 1 & 1 + \varepsilon \end{pmatrix}, \qquad T_0 = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}.`}</BlockMath>
            <p>
              对任意微小的 <InlineMath>{String.raw`\varepsilon > 0`}</InlineMath>，行列式 <InlineMath>{String.raw`\det(T_\varepsilon) = \varepsilon \ne 0`}</InlineMath>，故{' '}
              <InlineMath>{String.raw`\operatorname{rank}(T_\varepsilon) = 2`}</InlineMath>；但当 <InlineMath>{String.raw`\varepsilon = 0`}</InlineMath> 时，秩骤降至{' '}
              <InlineMath>{String.raw`\operatorname{rank}(T_0) = 1`}</InlineMath>，而相对欧氏距离 <InlineMath>{String.raw`\|T_\varepsilon - T_0\|_F / \|T_0\|_F = \varepsilon / 2`}</InlineMath>{' '}
              可以任意小！其最小奇异值按 <InlineMath>{String.raw`\sigma_2(T_\varepsilon) = \varepsilon / \sigma_1(T_\varepsilon) \approx \varepsilon/2`}</InlineMath> 连续趋于零。
            </p>
            <p>
              <strong>2. 三阶张量的更深陷阱——边界秩（Border Rank）：</strong>在矩阵中，秩为 1 的矩阵集合是闭集，因此秩不会在取极限时“向上跳变”；但对于三阶及以上张量，低秩张量集合不再封闭！考虑 Coppersmith–Winograd 退化原型：
            </p>
            <BlockMath>{String.raw`T_{\mathrm{CW}}(\varepsilon) := \frac{1}{\varepsilon}\Bigl((e_0 + \varepsilon e_1)^{\otimes 3} - e_0^{\otimes 3}\Bigr) = \underbrace{\bigl(e_1\otimes e_0\otimes e_0 + e_0\otimes e_1\otimes e_0 + e_0\otimes e_0\otimes e_1\bigr)}_{W\text{-tensor (exact rank } 3)} + O(\varepsilon).`}</BlockMath>
            <p>
              每一个 <InlineMath>{String.raw`T_{\mathrm{CW}}(\varepsilon)`}</InlineMath>（<InlineMath>{String.raw`\varepsilon \ne 0`}</InlineMath>）显然是 2 个简单张量之差，即<strong>秩为 2</strong>；但它却可以任意高精度逼近精确秩为 <strong>3</strong> 的 <InlineMath>{String.raw`W`}</InlineMath>-张量！
            </p>
          </div>
        </TheoremBox>

        <Callout type="intuition" title="看穿边界秩魔术的命门：系数分母的爆炸！">
          <p className="text-sm leading-relaxed">
            为什么 <InlineMath>{String.raw`T_{\mathrm{CW}}(\varepsilon)`}</InlineMath> 能用秩 2 骗过精确秩 3？仔细看公式最前面的因子{' '}
            <InlineMath>{String.raw`\frac{1}{\varepsilon}`}</InlineMath>：为了把近似误差压到 <InlineMath>{String.raw`O(\varepsilon)`}</InlineMath>，逼近张量内部必须发生剧烈的“大数相消”，其系数分母（或二进精度位数{' '}
            <InlineMath>{String.raw`b`}</InlineMath>）必须随误差倒数一起发散！如果同时要求误差允许一个与 <InlineMath>{String.raw`2^q\mathbb{Z}`}</InlineMath> 对齐的同余项{' '}
            <InlineMath>{String.raw`G`}</InlineMath>，那么只要把逼近项 <InlineMath>{String.raw`Z \in 2^{-b}\mathbb{Z}`}</InlineMath> 的分母位宽{' '}
            <InlineMath>{String.raw`b`}</InlineMath> 严格限制在 <InlineMath>{String.raw`o(q)`}</InlineMath> 之内，大数相消的作弊通道就被彻底封死！
          </p>
        </Callout>
      </Section>

      {/* =====================================================================
       * Section 7.2: Modular Preorder, Modular Euclidean Flats & Theorem 1.1
       * ===================================================================== */}
      <Section
        id="sec-7-2"
        number="7.2"
        title="模预序、模欧氏平坦与平面双误差半周长下界"
        subtitle="Arithmetic tensor geometry 的核心突破：同时容忍欧氏小误差 L_n 与任意巨大的 2-进同余误差 G_n"
      >
        <p className="mb-4 leading-relaxed text-slate-700">
          为了在数论的双向误差环境下重建第 4 章的整个欧氏张量几何，<em>Arithmetic tensor geometry</em>（2026 年 12 月 11 日）首先把 Strassen 的精确线性约化预序{' '}
          <InlineMath>{String.raw`X \le Y`}</InlineMath> 推广为二进有理数上的<strong>模预序（modular preorder）<InlineMath>{String.raw`\preceq_{\mathrm{M}}`}</InlineMath></strong>：
        </p>

        <TheoremBox
          kind="definition"
          title="模预序（Modular Preorder ⪯_M）"
          source="Arithmetic tensor geometry, Definition 5.1"
          badge="preprint-raw"
        >
          <p className="mb-2 text-sm leading-relaxed">
            设 <InlineMath>{String.raw`X, Y`}</InlineMath> 是放置在同一组至少两个点上的二进有理张量。记 <InlineMath>{String.raw`X \preceq_{\mathrm{M}} Y`}</InlineMath>，如果对任意{' '}
            <InlineMath>{String.raw`\epsilon > 0`}</InlineMath> 与任意正整数精度速率 <InlineMath>{String.raw`c \ge 1`}</InlineMath>，对一切充分大的{' '}
            <InlineMath>{String.raw`n`}</InlineMath> 存在不超过 <InlineMath>{String.raw`2^{\epsilon n}`}</InlineMath> 份 <InlineMath>{String.raw`Y^{\otimes n}`}</InlineMath> 直和的张量约化{' '}
            <InlineMath>{String.raw`P_n`}</InlineMath>（所用局部线性映射的二进系数高度为 <InlineMath>{String.raw`O_{X,Y,c,\epsilon}(n)`}</InlineMath>），使得逐分量成立双误差分解：
          </p>
          <BlockMath>{String.raw`X^{\otimes n} = P_n + G_n + L_n, \qquad (G_n)_i \in 2^{cn}\mathbb{Z}, \qquad |(L_n)_i| \le 2^{-cn}.`}</BlockMath>
          <p className="mt-2 text-xs text-slate-600">
            文中将 <InlineMath>{String.raw`G_n`}</InlineMath> 称为<strong>高误差（high error）</strong>——它被 <InlineMath>{String.raw`2^{cn}`}</InlineMath> 整除，但其绝对值大小<strong>没有任何上界限制</strong>；将{' '}
            <InlineMath>{String.raw`L_n`}</InlineMath> 称为<strong>低误差（low error）</strong>——它绝对值指数级微小，但<strong>无需满足任何同余条件</strong>。
          </p>
        </TheoremBox>

        <p className="my-4 leading-relaxed text-slate-700">
          与第 4 章令人惊叹地平行，论文证明 <InlineMath>{String.raw`\preceq_{\mathrm{M}}`}</InlineMath> 依然构成良定义的交换半环预序，且可以套用自由费米子交叉、
          <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 完备化与 <InlineMath>{String.raw`(k+1)`}</InlineMath>-立方体排除下的端口压缩与对角化，建立任意维模欧氏平坦的存在性：
        </p>

        <TheoremBox
          kind="theorem"
          title="模欧氏平坦存在性（Euclidean Flats for Modular Comparison）"
          source="Arithmetic tensor geometry, Prop 5.7 & Theorem 5.8"
          badge="preprint-raw"
        >
          <p className="text-sm leading-relaxed">
            每一个有限模谱空间都保值嵌入到完备测地 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 模谱空间中；并且对每一个正整数{' '}
            <InlineMath>{String.raw`d \ge 1`}</InlineMath>，都存在与模预序 <InlineMath>{String.raw`\preceq_{\mathrm{M}}`}</InlineMath> 兼容的{' '}
            <InlineMath>{String.raw`d`}</InlineMath>-维<strong>欧氏模谱平坦</strong>（由此可进一步导出任意实 Hilbert 空间上的等距不变模谱泛函族，即论文中的希尔伯特空间推论）。
          </p>
        </TheoremBox>

        <p className="my-4 leading-relaxed text-slate-700">
          将 <InlineMath>{String.raw`d = 2`}</InlineMath> 平面模欧氏平坦落实到具体有限张量分解，便得到 <em>Arithmetic tensor geometry</em> 面向全篇应用的主定理与推论：
        </p>

        <TheoremBox
          kind="theorem"
          title="平面双误差半周长下界（Theorem 1.1 & Corollary 1.2）"
          source="Arithmetic tensor geometry, Theorem 1.1 & Corollary 1.2"
          badge="preprint-raw"
        >
          <div className="space-y-2.5 text-sm leading-relaxed">
            <p>
              记 <InlineMath>{String.raw`\mathcal{P} = \sup H`}</InlineMath> 取遍欧氏平面上一切满足{' '}
              <InlineMath>{String.raw`H(D_I(d)) = \Delta(I)\log_2 d`}</InlineMath> 的兼容复谱泛函系统（<InlineMath>{String.raw`\Delta(I)`}</InlineMath> 为凸包{' '}
              <InlineMath>{String.raw`\operatorname{conv}(I)`}</InlineMath> 半周长）。设 <InlineMath>{String.raw`Y = \bigotimes_\nu D_{I_\nu}(d_\nu)`}</InlineMath>{' '}
              是平面有限点集 <InlineMath>{String.raw`S`}</InlineMath> 上若干共享指标的张量积，总几何代价为{' '}
              <InlineMath>{String.raw`w(Y) = \sum_\nu \Delta(I_\nu)\log_2 d_\nu`}</InlineMath>。
            </p>
            <p>
              对任意整数 <InlineMath>{String.raw`b \ge 0,\ q \ge 1`}</InlineMath> 与分解 <InlineMath>{String.raw`Y = Z + G + L`}</InlineMath>（其中逐分量{' '}
              <InlineMath>{String.raw`Z \in 2^{-b}\mathbb{Z}`}</InlineMath> 且 <InlineMath>{String.raw`G \in 2^q\mathbb{Z}`}</InlineMath>），只要{' '}
              <InlineMath>{String.raw`\alpha + \beta < 1`}</InlineMath>，必满足定量不等式：
            </p>
            <BlockMath>{String.raw`(1 - \alpha - \beta)\bigl(\mathcal{P}(Y) - \mathcal{P}(Z)\bigr) \;\le\; (\alpha + \beta)\operatorname{diam}(S)\log_2 D_Y + \Delta(S)\log_2 3,`}</BlockMath>
            <p className="text-xs text-slate-600">
              其中 <InlineMath>{String.raw`D_Y`}</InlineMath> 为 <InlineMath>{String.raw`Y`}</InlineMath> 的总分量个数（含零元），
              <InlineMath>{String.raw`\alpha := \log_2\!\bigl(1 + 3\|L\|_F / \|Y\|_F\bigr)`}</InlineMath>，且{' '}
              <InlineMath>{String.raw`\beta := \dfrac{b}{b + q}`}</InlineMath>。
            </p>
            <p className="pt-1 font-medium text-slate-900">
              <strong>推论 1.2（单份渐近下界）：</strong>若张量幂分解 <InlineMath>{String.raw`Y^{\otimes n} = Z_n + G_n + L_n`}</InlineMath> 满足{' '}
              <InlineMath>{String.raw`b_n / q_n \to 0`}</InlineMath> 与 <InlineMath>{String.raw`\|L_n\|_F / \|Y\|_F^n \to 0`}</InlineMath>（对{' '}
              <InlineMath>{String.raw`\|G_n\|_\infty`}</InlineMath> <strong>无任何限制</strong>），则必有：
            </p>
            <BlockMath>{String.raw`\liminf_{n\to\infty} \frac{\mathcal{P}(Z_n)}{n} \;\ge\; w(Y).`}</BlockMath>
            <p className="text-xs text-slate-600">
              特别地，若 <InlineMath>{String.raw`Z_n`}</InlineMath> 是 <InlineMath>{String.raw`2^{o(n)}`}</InlineMath> 个导线乘积张量约化之和，则其中至少有一项的加权导线长度达到{' '}
              <InlineMath>{String.raw`n w(Y) - o(n)`}</InlineMath>（例如单位等边三角形共享 <InlineMath>{String.raw`n`}</InlineMath> 比特至少需要{' '}
              <InlineMath>{String.raw`\frac{3}{2}n - o(n)`}</InlineMath> 比特加权导线容量）。
            </p>
          </div>
        </TheoremBox>

        <ProofMap title="证明地图：两阶段格子盒误差分离如何彻底屏蔽无界的 G_n" nodes={DUAL_ERROR_PROOF_NODES} />

        <DualErrorTheoremLab />
      </Section>

      {/* =====================================================================
       * Section 7.3: Field-Trace Transfer (Thms 16.4 & 16.7) & Leopoldt Payoff
       * ===================================================================== */}
      <Section
        id="sec-7-3"
        number="7.3"
        title="域迹转移定理与 Leopoldt / Gross–Kuz'min 直接收获"
        subtitle="把第 6 章的域迹 Tr_{K/Q} 接入双误差下界：数域上的不同赋值位为什么不能“各自为战”？"
      >
        <p className="mb-4 leading-relaxed text-slate-700">
          拿到 <code>Theorem 1.1</code> 后，如何把它变成攻克代数数论猜想的利器？关键一步正是 <em>Arithmetic tensor geometry</em> 第 16 节的<strong>域迹转移定理（<code>Theorems 16.4 &amp; 16.7</code>）</strong>。其核心思想极具诗意：如果一个定义在数域{' '}
          <InlineMath>{String.raw`K`}</InlineMath> 上的张量 <InlineMath>{String.raw`T`}</InlineMath> 在某个“特殊嵌入” <InlineMath>{String.raw`\iota`}</InlineMath>{' '}
          处表现得像高几何成本张量 <InlineMath>{String.raw`X`}</InlineMath>（代价 <InlineMath>{String.raw`w`}</InlineMath>），那么它在其他无穷位（或有限素数{' '}
          <InlineMath>{String.raw`p`}</InlineMath> 之上的位）处就<strong>不可能</strong>同时以超高精度落入谱价严格小于 <InlineMath>{String.raw`w - g`}</InlineMath> 的低成本区域！
        </p>

        <TheoremBox
          kind="theorem"
          title="阿基米德转移定理（Theorem 16.4）与有限素数转移定理（Theorem 16.7）"
          source="Arithmetic tensor geometry, Theorems 16.4 & 16.7"
          badge="preprint-raw"
        >
          <div className="space-y-2.5 text-sm leading-relaxed">
            <p>
              <strong>1. 阿基米德转移（<code>Theorem 16.4</code>）：</strong>设 <InlineMath>{String.raw`X`}</InlineMath> 是目标共享标签张量（代价 <InlineMath>{String.raw`w`}</InlineMath>），
              <InlineMath>{String.raw`1/\operatorname{poly} \le g = o(1)`}</InlineMath>。不存在数域 <InlineMath>{String.raw`K`}</InlineMath> 上有界高度（<InlineMath>{String.raw`\le H`}</InlineMath>）的张量序列{' '}
              <InlineMath>{String.raw`T`}</InlineMath> 同时满足：
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li>在所有复嵌入 <InlineMath>{String.raw`\sigma : K \hookrightarrow \mathbb{C}`}</InlineMath> 下，<InlineMath>{String.raw`\sigma(T)`}</InlineMath> 均有不超过 <InlineMath>{String.raw`w + 1`}</InlineMath> 的谱证书；</li>
              <li>在某个特殊嵌入 <InlineMath>{String.raw`\iota`}</InlineMath> 处，高精度逼近目标：<InlineMath>{String.raw`\|\iota(T) - X\|_F \le 2^{-P^{1/5}}`}</InlineMath>（或逼近某整张量 <InlineMath>{String.raw`Y \equiv X \pmod{2^q}`}</InlineMath>）；</li>
              <li>在排除 <InlineMath>{String.raw`\iota`}</InlineMath> 后总权重为 <InlineMath>{String.raw`\rho > 0`}</InlineMath> 的若干其他阿基米德位处，<InlineMath>{String.raw`T`}</InlineMath> 能以 <InlineMath>{String.raw`Q`}</InlineMath> 比特精度被谱价不超过{' '}
                <InlineMath>{String.raw`w - g`}</InlineMath> 的张量逼近，且满足增益阈值 <InlineMath>{String.raw`\rho Q \ge H / g^4`}</InlineMath>。</li>
            </ul>
            <p className="pt-1">
              <strong>2. 有限素数转移（<code>Theorem 16.7</code>）：</strong>将条件 (iii) 换成素数 <InlineMath>{String.raw`p`}</InlineMath> 之上一族总权重{' '}
              <InlineMath>{String.raw`\ge 1/\operatorname{poly}`}</InlineMath> 的有限位 <InlineMath>{String.raw`\Sigma`}</InlineMath>：若在每个 <InlineMath>{String.raw`v \in \Sigma`}</InlineMath>{' '}
              处，<InlineMath>{String.raw`T`}</InlineMath> 能在 <InlineMath>{String.raw`p`}</InlineMath>-进范数下以 <InlineMath>{String.raw`2^{-Q}`}</InlineMath> 精度被多项式张量{' '}
              <InlineMath>{String.raw`F_v(\theta_v)`}</InlineMath> 逼近，且 <InlineMath>{String.raw`\sigma(F_v)`}</InlineMath> 在复多圆盘正测度集上可被谱价{' '}
              <InlineMath>{String.raw`w - g`}</InlineMath> 的张量逼近，同样导出矛盾！
            </p>
          </div>
        </TheoremBox>

        <GuidedProof
          title="分步推导：域迹转移（Theorem 16.4）如何制造双误差矛盾"
          subtitle="亲眼见证第 6 章的域迹 Tr_{K/Q}、第 4 章的普通和次可加性与 Theorem 1.1 严丝合缝地咬合在一起"
          steps={TRACE_TRANSFER_STEPS}
        />

        <TheoremBox
          kind="corollary"
          title="独立直接收获：Leopoldt 猜想、Gross–Kuz'min 猜想与 p-进对数代数独立性"
          source="The conjectures of Leopoldt and Gross–Kuz'min (Dec 8, 2026) & lean/docs/382.md"
          badge="preprint-lean"
        >
          <div className="space-y-2.5 text-sm leading-relaxed">
            <p>
              <strong>架构亮点：</strong>这篇论文<strong>完全不需要</strong>后文的阿代尔张量比较定理（<code>Adelic Theorem A.1</code>）或 Hodge 滤过理论！它直接把{' '}
              <em>Arithmetic tensor geometry</em> 的 <code>Theorem 1.1</code> 与 <code>Theorems 16.4 &amp; 16.7</code> 应用于{' '}
              <InlineMath>{String.raw`p`}</InlineMath>-进对数（归一化满足 <InlineMath>{String.raw`\log_p p = 0`}</InlineMath>）：
            </p>
            <p>
              假设若干非零代数数的 <InlineMath>{String.raw`p`}</InlineMath>-进对数 <InlineMath>{String.raw`L_1, \dots, L_s`}</InlineMath> 在{' '}
              <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上线性无关，却在 <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath>{' '}
              上满足某个非平凡多项式关系。在素数 <InlineMath>{String.raw`p`}</InlineMath> 处沿该代数关系的核投影会诱发块重复压缩，把原本放置在三角形三顶点{' '}
              <InlineMath>{String.raw`A, B, C`}</InlineMath> 上、需要半周长代价 <InlineMath>{String.raw`\frac{|AB|+|BC|+|AC|}{2}`}</InlineMath> 的共享比特，绕过顶点{' '}
              <InlineMath>{String.raw`B`}</InlineMath> 压缩为直连导线 <InlineMath>{String.raw`AC`}</InlineMath>（代价仅为 <InlineMath>{String.raw`|AC|`}</InlineMath>）。经有限素数域迹转移（<code>Theorem 16.7</code>）直接触发双误差半周长矛盾！
            </p>
            <p className="rounded-lg bg-emerald-50/80 p-2.5 text-xs text-emerald-950">
              <strong>Lean Comparator 覆盖边界（<code>382.md</code>）：</strong>
              Lean 4 Comparator 精确覆盖了 <InlineMath>{String.raw`p`}</InlineMath>-进对数的代数独立性、收敛盘上的 <InlineMath>{String.raw`p`}</InlineMath>-进四指数猜想、对一切数域与一切素数成立的
              <strong> Leopoldt 调节子秩公式</strong>以及 <strong>Gross–Kuz&apos;min 局部范数公式</strong>（<code>PadicLogarithms.lean</code>）；同时文档明确注明，论文中的 Gross <InlineMath>{String.raw`p`}</InlineMath>-进{' '}
              <InlineMath>{String.raw`L`}</InlineMath>-函数零点领项公式<strong>不在</strong> Comparator 声明覆盖范围内。
            </p>
          </div>
        </TheoremBox>

        <Callout type="rigor" title="附注：Arithmetic 附录 A 与 B 的两大通用计算工具">
          <p className="text-sm leading-relaxed">
            <em>Arithmetic tensor geometry</em> 末尾还配备了两条极有力的显式计算工具：
            <strong>附录 A（<code>Theorem A.1</code>，阿贝尔码高斯割公式）</strong>证明有限阿贝尔群子群 <InlineMath>{String.raw`C \le \prod_j A_j`}</InlineMath>{' '}
            诱导的编码张量 <InlineMath>{String.raw`T_C`}</InlineMath> 在任意平坦谱泛函下的取值精确等于高斯随机超平面切分对数秩的期望积分；
            <strong>附录 B（<code>Theorem B.1</code>，计分外幂公式）</strong>给出多色行列式张量加权扇区的渐近自由能。下一节 <code>Adelic Theorem A.1</code> 在无穷处精确拿到{' '}
            <InlineMath>{String.raw`\lambda/2`}</InlineMath> 增益的奇偶校验格子盒构造，正是直接调用了这条高斯割公式！
          </p>
        </Callout>
      </Section>

      {/* =====================================================================
       * Section 7.4: Adelic Tensor Product Inequality (Adelic Theorem A.1)
       * ===================================================================== */}
      <Section
        id="sec-7-4"
        number="7.4"
        title="阿代尔张量比较定理（Adelic Theorem A.1）"
        subtitle="将经典标量乘积公式 ∑ n_v ln|x|_v = 0 升维至平面放置张量——第四编三大独立数论分支的共同总枢纽"
      >
        <p className="mb-4 leading-relaxed text-slate-700">
          回望第 6.4 节的经典标量乘积公式：<InlineMath>{String.raw`\sum_v n_v \ln|x|_v = 0`}</InlineMath>（<InlineMath>{String.raw`x \in K^\times`}</InlineMath>）。它只记录了一个孤立数在所有赋值位上的绝对值平衡，却完全看不见高维数组中“哪些指标放在同一个点上允许联合线性变换、哪些指标被空间隔开”。
        </p>

        <p className="mb-4 leading-relaxed text-slate-700">
          <em>Adelic comparison for tensors and Hodge filtrations</em>（2026 年 12 月 11 日）的 Appendix A 完成了整套理论最关键的一次概念跃迁：对全虚数域{' '}
          <InlineMath>{String.raw`K`}</InlineMath>（随时可添加 <InlineMath>{String.raw`i`}</InlineMath> 得到），将每个完备域{' '}
          <InlineMath>{String.raw`K_v`}</InlineMath> 赋予权重 <InlineMath>{String.raw`n_v = [K_v:\mathbb{Q}_{v_0}]/[K:\mathbb{Q}]`}</InlineMath>，对放置在平面{' '}
          <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 中的非零张量 <InlineMath>{String.raw`T`}</InlineMath> 定义局部系数范数{' '}
          <InlineMath>{String.raw`F_v(T)`}</InlineMath>（无穷位取欧氏/Frobenius 范数，有限位取最大分量范数），并采用自然对数{' '}
          <InlineMath>{String.raw`\ln`}</InlineMath> 下的平滑最大直和运算：
        </p>
        <BlockMath>{String.raw`W(S) = \sqrt{2\pi}\,\mathbb{E}\max_{x\in S}\langle x, g\rangle, \qquad \operatorname{soft}_w(a_j) := w\ln\sum_j e^{a_j / w}\quad (w > 0).`}</BlockMath>

        <TheoremBox
          kind="theorem"
          title="阿代尔张量比较定理（Adelic Comparison Theorem for Tensors）"
          source="Adelic comparison for tensors and Hodge filtrations, Theorem A.1"
          badge="preprint-raw"
          proof={
            <div className="space-y-3 text-sm leading-relaxed">
              <p>
                <strong>(A) 退化到标量的检验：</strong>取单点标量张量 <InlineMath>{String.raw`T = c \in K^\times`}</InlineMath>。由标量不变性与可加性得{' '}
                <InlineMath>{String.raw`H(c) = 0`}</InlineMath>；由公理 (2) 得 <InlineMath>{String.raw`P_v(c) = \lambda\ln|c|_v`}</InlineMath>，且{' '}
                <InlineMath>{String.raw`F_v(c) = |c|_v`}</InlineMath>。于是局部亏损 <InlineMath>{String.raw`H(c) + \lambda\ln F_v(c) - P_v(c) \equiv 0`}</InlineMath>，而全局不等式{' '}
                <InlineMath>{String.raw`\sum_v n_v(P_v(c) - H(c)) = \lambda \sum_v n_v \ln|c|_v = 0`}</InlineMath> 精确还原经典 Artin–Whaples 乘积公式！
              </p>
              <p>
                <strong>(B) 单位距离对角张量 <InlineMath>{String.raw`T = \operatorname{diag}(1, p^m)`}</InlineMath> 显式验算（<code>Adelic §A.1</code>）：</strong>
                当两点间距为 1 时，<InlineMath>{String.raw`W(\{x,y\}) = 1`}</InlineMath>，故 <InlineMath>{String.raw`H(T) = \operatorname{soft}_1(0, 0) = \ln 2`}</InlineMath>。
                在 <InlineMath>{String.raw`p`}</InlineMath> 之上有限位 <InlineMath>{String.raw`v`}</InlineMath> 处，直和公理给出{' '}
                <InlineMath>{String.raw`P_v(T) = \operatorname{soft}_1(0, \lambda\ln|p^m|_v) = \ln(1 + p^{-m\lambda})`}</InlineMath>；因为{' '}
                <InlineMath>{String.raw`F_v(T) = \max(1, p^{-m}) = 1`}</InlineMath>，局部亏损 <InlineMath>{String.raw`\ln 2 - \ln(1+p^{-m\lambda})`}</InlineMath> 随{' '}
                <InlineMath>{String.raw`m`}</InlineMath> <strong>严格递增</strong>——尽管 <InlineMath>{String.raw`T \bmod p`}</InlineMath> 的矩阵秩恒为 1！
                而在无穷位处，直和公理给出 <InlineMath>{String.raw`P_\infty(T) = (1+\tfrac{\lambda}{2})\ln\bigl(1 + p^{m\lambda/(1+\lambda/2)}\bigr)`}</InlineMath>，由 Hölder 不等式严格满足{' '}
                <InlineMath>{String.raw`P_\infty(T) \le \ln 2 + \tfrac{\lambda}{2}\ln(1+p^{2m})`}</InlineMath>（见习题 7.4！）。
              </p>
              <p>
                <strong>(C) 定理证明如何承接 <code>Arithmetic tensor geometry</code>：</strong>
                (1) 在 <code>Theorem 5.8</code> 给出的 2 维模欧氏平坦上，用 Zorn 引理选取逐点极小的齐次模谱泛函 <InlineMath>{String.raw`H`}</InlineMath>（<code>Lemma A.5</code>）；
                (2) 证明核心高度估计（<code>Lemma A.6</code>）：若张量高次幂在有限位集合上均可拆为严格降价项加总对数范数 <InlineMath>{String.raw`< 0`}</InlineMath> 的误差项，则将{' '}
                <InlineMath>{String.raw`J^2`}</InlineMath> 份瓦片排布在单位正方形网格上，在大扩张 <InlineMath>{String.raw`L/K`}</InlineMath> 中对块映射做
                <strong>随机中心化提升</strong>（非指定提升处均值归零以二阶矩杀死小范数尾项），再取未归一化域迹 <InlineMath>{String.raw`\operatorname{Tr}_{L/K}`}</InlineMath> 与中国剩余定理拼装导出矛盾；
                (3) 用带奇偶校验的格子盒配合 <code>Arithmetic Theorem A.1</code>（阿贝尔码高斯割公式）在无穷位精确锁定 <InlineMath>{String.raw`\lambda/2`}</InlineMath> 增益（<code>Lemma A.11</code>），最后由紧凸 Radon 测度分离选出全部位上的概率分布 <InlineMath>{String.raw`P_v`}</InlineMath>。
              </p>
            </div>
          }
          proofTitle="展开标量退化检验、对角矩阵算例与证明路线"
        >
          <div className="space-y-2.5 text-sm leading-relaxed">
            <p>
              对全虚数域 <InlineMath>{String.raw`K`}</InlineMath>，存在定义在平面放置张量上的<strong>全局几何张量泛函 <InlineMath>{String.raw`H`}</InlineMath></strong>，以及对每个参数{' '}
              <InlineMath>{String.raw`\lambda > 0`}</InlineMath> 与每个赋值位 <InlineMath>{String.raw`v \in M_K`}</InlineMath>，存在局部张量泛函{' '}
              <InlineMath>{String.raw`P_v = P_{v,\lambda}`}</InlineMath>（定义于 <InlineMath>{String.raw`K_v`}</InlineMath> 上）的平移不变 Borel 概率分布，满足：
            </p>
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                <strong>全局泛函公理：</strong><InlineMath>{String.raw`H`}</InlineMath> 非零标量不变、对平面正伸缩 1-齐次、张量积可加、张量约化单调不增，且在点集{' '}
                <InlineMath>{String.raw`S`}</InlineMath> 上按 <InlineMath>{String.raw`\operatorname{soft}_{W(S)}`}</InlineMath> 合并直和。
              </li>
              <li>
                <strong>局部泛函公理：</strong>每个 <InlineMath>{String.raw`P_v`}</InlineMath> 张量积可加，在标量上取{' '}
                <InlineMath>{String.raw`P_v(c) = \lambda\ln|c|_v`}</InlineMath>，在单点算子范数 <InlineMath>{String.raw`\le 1`}</InlineMath> 的线性映射下单调不增；其直和法则在
                <strong>无穷位取 <InlineMath>{String.raw`\operatorname{soft}_{W(S) + \lambda/2}`}</InlineMath></strong>，在
                <strong>有限位取 <InlineMath>{String.raw`\operatorname{soft}_{W(S)}`}</InlineMath></strong>；<InlineMath>{String.raw`\exp(P_v)`}</InlineMath> 连续，且无穷位{' '}
                <InlineMath>{String.raw`P_v`}</InlineMath> 多重次调和。
              </li>
              <li>
                <strong>局部上界与全局阿代尔乘积不等式：</strong>对一切非零张量 <InlineMath>{String.raw`T`}</InlineMath> over <InlineMath>{String.raw`K`}</InlineMath>：
                <BlockMath>{String.raw`P_v(T) \;\le\; H(T) + \lambda\ln F_v(T)\quad (\forall\, v \in M_K), \qquad \sum_{v \in M_K} n_v\bigl(\mathbb{E}P_v(T) - H(T)\bigr) \;\ge\; 0.`}</BlockMath>
                两式相减立得等价的<strong>总期望亏损界（Expected Deficit Bound）</strong>：
                <BlockMath>{String.raw`\sum_{v \in M_K} n_v\,\mathbb{E}\Bigl[H(T) + \lambda\ln F_v(T) - P_v(T)\Bigr] \;\le\; \lambda \sum_{v \in M_K} n_v \ln F_v(T) = \lambda\, h_K(T).`}</BlockMath>
              </li>
              <li>
                <strong>线性操作增幅传递：</strong>若 <InlineMath>{String.raw`K`}</InlineMath>-线性操作 <InlineMath>{String.raw`L`}</InlineMath> 使 <InlineMath>{String.raw`H`}</InlineMath> 的一致增幅不超过{' '}
                <InlineMath>{String.raw`a`}</InlineMath>，则它使 <InlineMath>{String.raw`P_v`}</InlineMath> 的一致增幅不超过 <InlineMath>{String.raw`a + \lambda\ln\|L\|_v`}</InlineMath>。
              </li>
            </ol>
          </div>
        </TheoremBox>

        <AdelicInequalityLab />

        <Callout type="rigor" title="学术诚信与 Lean 4 Comparator 形式化精确边界（引自 lean/docs/382.md）">
          <div className="space-y-2 text-sm leading-relaxed">
            <p>
              为了保持严格的学术透明度，必须明确区分 <code>openai/math</code> 仓库中<strong>已由 Lean Comparator 验证的顶层数论定理</strong>与
              <strong>尚未被 Comparator 覆盖的中间张量定理</strong>（直接摘自 <code>math/lean/docs/382.md</code>）：
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li>
                <strong>Comparator 暂未覆盖的声明：</strong>论文中的<strong>一般张量界</strong>（包括本章的 <code>Arithmetic Theorem 1.1</code>、<code>Theorems 16.4 &amp; 16.7</code> 与{' '}
                <strong><code>Adelic Theorem A.1</code> 本身</strong>）、Hodge 滤过的阿代尔比较、周期单值群定理以及 Mumford–Tate 猜想均<strong>未</strong>列入 Comparator 顶层声明。
              </li>
              <li>
                <strong>Comparator 已覆盖的下游数论成果：</strong>复与 <InlineMath>{String.raw`p`}</InlineMath>-进 Schanuel、Leopoldt 与 Gross–Kuz&apos;min、奇 Zeta 值独立性与 Zagier 公式（Family 382），经典与有效{' '}
                <InlineMath>{String.raw`abc`}</InlineMath>、Vojta 与强 Bombieri–Lang（Family 383），以及全部数域的推广黎曼猜想 ERH（Family 384）。
              </li>
              <li>
                <strong>研究状态声明：</strong>上述 2026 年 12 月预印本属于 AI 生成的原始研究手稿（raw research data），即便部分顶层命题在仓库中配有 Lean 形式化，整套理论的完整数学可靠性仍有待数学界独立同行评审与全面核查。
              </li>
            </ul>
          </div>
        </Callout>

        <Callout type="bridge" title="总枢纽分叉预告：第四编的三条彼此独立的前沿数论之路">
          <p className="mb-2 text-sm leading-relaxed">
            从 <code>Adelic Theorem A.1</code> 出发，整套理论干净地分叉为<strong>三条彼此完全独立的证明分支</strong>（切记：第 8 章的 ERH 与第 9 章的 ABC/Vojta 均<strong>不依赖</strong> Hodge 滤过或单值群！）：
          </p>
          <div className="grid gap-3 md:grid-cols-3 text-xs leading-relaxed">
            <div className="rounded-lg border border-blue-200 bg-white p-3">
              <div className="mb-1 font-semibold text-blue-900">第 8 章 · 分支 A（解析数论 / ERH）</div>
              <code>Adelic Thm A.1</code> + 对称代数 Bose 压 + Dwork 分裂函数 + 随机置换诱导的 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 双页反射。
            </div>
            <div className="rounded-lg border border-emerald-200 bg-white p-3">
              <div className="mb-1 font-semibold text-emerald-900">第 9 章 · 分支 B（丢番图几何 / ABC &amp; Vojta）</div>
              <code>Adelic Thm A.1</code> + 双权 Witt 射流 + 四点梯形解码 + 单目标模拟素数 + Campana–Păun 叶状结构与秩 1 欧拉向量。
            </div>
            <div className="rounded-lg border border-amber-200 bg-white p-3">
              <div className="mb-1 font-semibold text-amber-900">第 10 章 · 分支 C（超越数论 / Hodge &amp; 周期）</div>
              <code>Adelic Thm A.1</code> + 云度量与二维 Hodge 网格 + Griffiths 横截性零输运 <InlineMath>{String.raw`\to`}</InlineMath> 单值群轨道界 <InlineMath>{String.raw`\to`}</InlineMath> Schanuel / 奇 Zeta / Zilber–Pink。
            </div>
          </div>
        </Callout>
      </Section>

      {/* =====================================================================
       * Exercises for Chapter 7 (ex-7-1 .. ex-7-4)
       * ===================================================================== */}
      <Section id="sec-7-exercises" number="7.5" title="本章习题（从双误差到阿代尔张量不等式）">
        <div className="space-y-4">
          <ExerciseCard
            id="ex-7-1"
            number={1}
            difficulty="basic"
            title="精确计算扰动矩阵 T_ε 的奇异值与极限斜率"
            prompt={
              <p>
                对任意 <InlineMath>{String.raw`\varepsilon > 0`}</InlineMath>，考虑实对称矩阵{' '}
                <InlineMath>{String.raw`T_\varepsilon = \begin{pmatrix} 1 & 1 \\ 1 & 1+\varepsilon \end{pmatrix}`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`T_0 = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}`}</InlineMath>。
                (1) 求 <InlineMath>{String.raw`T_\varepsilon`}</InlineMath> 的精确特征值 <InlineMath>{String.raw`\lambda_+ > \lambda_- > 0`}</InlineMath>；
                (2) 证明最小奇异值与 Frobenius 扰动之比满足 <InlineMath>{String.raw`\lim_{\varepsilon \to 0^+} \frac{\sigma_2(T_\varepsilon)}{\|T_\varepsilon - T_0\|_F} = \frac{1}{2}`}</InlineMath>。
              </p>
            }
            hint={
              <p>
                由实对称正定性，奇异值就是特征值 <InlineMath>{String.raw`\sigma_1 = \lambda_+,\ \sigma_2 = \lambda_-`}</InlineMath>。利用 Vieta 关系{' '}
                <InlineMath>{String.raw`\lambda_+ \lambda_- = \det(T_\varepsilon) = \varepsilon`}</InlineMath> 计算极限最简洁！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  <strong>(1)</strong> 特征多项式为 <InlineMath>{String.raw`\det(\lambda I - T_\varepsilon) = (\lambda - 1)(\lambda - 1 - \varepsilon) - 1 = \lambda^2 - (2+\varepsilon)\lambda + \varepsilon`}</InlineMath>。
                  由求根公式得两正根：
                </p>
                <BlockMath>{String.raw`\lambda_\pm = \frac{(2+\varepsilon) \pm \sqrt{(2+\varepsilon)^2 - 4\varepsilon}}{2} = 1 + \frac{\varepsilon}{2} \pm \sqrt{1 + \frac{\varepsilon^2}{4}}.`}</BlockMath>
                <p>
                  因为 <InlineMath>{String.raw`T_\varepsilon`}</InlineMath> 实对称且两特征值均为正，故奇异值为 <InlineMath>{String.raw`\sigma_1 = \lambda_+,\ \sigma_2 = \lambda_-`}</InlineMath>。
                </p>
                <p>
                  <strong>(2)</strong> 注意 <InlineMath>{String.raw`\|T_\varepsilon - T_0\|_F = \varepsilon`}</InlineMath>，且 <InlineMath>{String.raw`\sigma_1 \sigma_2 = \det(T_\varepsilon) = \varepsilon`}</InlineMath>，故：
                </p>
                <BlockMath>{String.raw`\frac{\sigma_2(T_\varepsilon)}{\|T_\varepsilon - T_0\|_F} = \frac{\varepsilon / \sigma_1(T_\varepsilon)}{\varepsilon} = \frac{1}{1 + \frac{\varepsilon}{2} + \sqrt{1 + \frac{\varepsilon^2}{4}}} \;\xrightarrow{\;\varepsilon \to 0^+\;}\; \frac{1}{2}.`}</BlockMath>
              </div>
            }
          />

          <ExerciseCard
            id="ex-7-2"
            number={2}
            difficulty="intermediate"
            title="尺度分离条件 b_n/q_n → 0 为何不可或缺？"
            prompt={
              <p>
                回顾 <code>Arithmetic Theorem 1.1</code>（Eq. 1.1）应用于单位等边三角形共享比特{' '}
                <InlineMath>{String.raw`Y = \Delta_S(2)`}</InlineMath>（<InlineMath>{String.raw`w(Y) = \frac{3}{2},\ \operatorname{diam}(S) = 1,\ D_Y = 8`}</InlineMath>）的{' '}
                <InlineMath>{String.raw`n`}</InlineMath> 次幂。
                (1) 证明 <InlineMath>{String.raw`b_n / q_n \to 0`}</InlineMath> 当且仅当 <InlineMath>{String.raw`\beta_n = \frac{b_n}{b_n + q_n} \to 0`}</InlineMath>；
                (2) 若学生把分母位宽取成 <InlineMath>{String.raw`b_n = q_n`}</InlineMath>（即便欧氏误差完全为零 <InlineMath>{String.raw`\epsilon_n = 0`}</InlineMath>），计算 Eq. (1.1) 给出的单份下界极限，说明为什么此时公式给出负值而彻底失去信息！
              </p>
            }
            hint={
              <p>
                把 <InlineMath>{String.raw`\beta_n`}</InlineMath> 分子分母同除以 <InlineMath>{String.raw`q_n`}</InlineMath> 写出与{' '}
                <InlineMath>{String.raw`r_n = b_n/q_n`}</InlineMath> 的双射关系；对于 (2)，直接代入{' '}
                <InlineMath>{String.raw`\alpha_n = 0,\ \beta_n = \frac{1}{2},\ \log_2 D_Y = 3`}</InlineMath>！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  <strong>(1)</strong> 记 <InlineMath>{String.raw`r_n = b_n / q_n \ge 0`}</InlineMath>。则{' '}
                  <InlineMath>{String.raw`\beta_n = \frac{r_n}{1 + r_n}`}</InlineMath>，且反解得{' '}
                  <InlineMath>{String.raw`r_n = \frac{\beta_n}{1 - \beta_n}`}</InlineMath>。函数 <InlineMath>{String.raw`r \mapsto \frac{r}{1+r}`}</InlineMath> 在{' '}
                  <InlineMath>{String.raw`[0, \infty)`}</InlineMath> 上连续严格递增且在 0 处取 0，故 <InlineMath>{String.raw`r_n \to 0 \iff \beta_n \to 0`}</InlineMath>。
                </p>
                <p>
                  <strong>(2)</strong> 当 <InlineMath>{String.raw`b_n = q_n`}</InlineMath> 且 <InlineMath>{String.raw`\epsilon_n = 0`}</InlineMath> 时，有{' '}
                  <InlineMath>{String.raw`\alpha_n = 0`}</InlineMath> 与 <InlineMath>{String.raw`\beta_n = \frac{1}{2}`}</InlineMath>。代入 Eq. (1.1) 并除以 <InlineMath>{String.raw`n`}</InlineMath>：
                </p>
                <BlockMath>{String.raw`\frac{\mathcal{P}(Z_n)}{n} \ge w(Y) - \frac{\beta_n \operatorname{diam}(S)\log_2 D_Y + \frac{1}{n}\Delta(S)\log_2 3}{1 - \beta_n} \;\xrightarrow{\;n\to\infty\;}\; \frac{3}{2} - \frac{\frac{1}{2}\cdot 1 \cdot 3}{1 - \frac{1}{2}} = \frac{3}{2} - 3 = -\frac{3}{2} < 0!`}</BlockMath>
                <p>
                  因为谱价对非零张量本就非负，负下界 <InlineMath>{String.raw`-3/2`}</InlineMath> 是完全平凡的，说明缺乏{' '}
                  <InlineMath>{String.raw`b_n = o(q_n)`}</InlineMath> 的尺度分离后，<code>Theorem 1.1</code> 不再提供有效障碍。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-7-3"
            number={3}
            difficulty="intermediate"
            title="从 Adelic Theorem A.1 推导期望亏损界与标量特例"
            prompt={
              <p>
                已知 <code>Adelic Theorem A.1</code> 第 (3) 条对非零张量 <InlineMath>{String.raw`T`}</InlineMath> 给出两条不等式：
                <InlineMath>{String.raw`P_v(T) \le H(T) + \lambda\ln F_v(T)`}</InlineMath>（对一切 <InlineMath>{String.raw`v`}</InlineMath>）与{' '}
                <InlineMath>{String.raw`\sum_v n_v\bigl(\mathbb{E}P_v(T) - H(T)\bigr) \ge 0`}</InlineMath>。
                (1) 严格推导总期望亏损界{' '}
                <InlineMath>{String.raw`\sum_v n_v\,\mathbb{E}\bigl[H(T) + \lambda\ln F_v(T) - P_v(T)\bigr] \le \lambda \sum_v n_v \ln F_v(T)`}</InlineMath>，并写出等号成立的充要条件；
                (2) 验证当 <InlineMath>{String.raw`T = c \in K^\times`}</InlineMath> 为标量时，两式精确还原 Artin–Whaples 乘积公式。
              </p>
            }
            hint={
              <p>
                对亏损定义 <InlineMath>{String.raw`\mathrm{Gap}_v(T) = H(T) + \lambda\ln F_v(T) - P_v(T)`}</InlineMath> 两边取期望并按权重{' '}
                <InlineMath>{String.raw`n_v`}</InlineMath> 求和，拆成 <InlineMath>{String.raw`\lambda\sum_v n_v\ln F_v(T)`}</InlineMath> 减去全局平衡项！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  <strong>(1)</strong> 对每个赋值位 <InlineMath>{String.raw`v`}</InlineMath>，由局部上界知随机变量{' '}
                  <InlineMath>{String.raw`\mathrm{Gap}_v(T) := H(T) + \lambda\ln F_v(T) - P_v(T) \ge 0`}</InlineMath>。按权重 <InlineMath>{String.raw`n_v > 0`}</InlineMath> 求和并利用期望线性性：
                </p>
                <BlockMath>{String.raw`\sum_v n_v\,\mathbb{E}\bigl[\mathrm{Gap}_v(T)\bigr] = \lambda\sum_v n_v\ln F_v(T) - \underbrace{\sum_v n_v\bigl(\mathbb{E}P_v(T) - H(T)\bigr)}_{\ge\; 0} \;\le\; \lambda\sum_v n_v\ln F_v(T).`}</BlockMath>
                <p>
                  显然等号成立当且仅当全局乘积不等式取等，即 <InlineMath>{String.raw`\sum_v n_v\bigl(\mathbb{E}P_v(T) - H(T)\bigr) = 0`}</InlineMath>。
                </p>
                <p>
                  <strong>(2)</strong> 当 <InlineMath>{String.raw`T = c \in K^\times`}</InlineMath> 时，<InlineMath>{String.raw`H(c) = 0`}</InlineMath>、
                  <InlineMath>{String.raw`F_v(c) = |c|_v`}</InlineMath> 且 <InlineMath>{String.raw`P_v(c) = \lambda\ln|c|_v`}</InlineMath>（确定性常数）。故{' '}
                  <InlineMath>{String.raw`\mathrm{Gap}_v(c) = 0`}</InlineMath> 逐位恒成立，由 <InlineMath>{String.raw`0 \le \lambda \sum_v n_v \ln|c|_v`}</InlineMath> 对 <InlineMath>{String.raw`c`}</InlineMath> 与{' '}
                  <InlineMath>{String.raw`c^{-1}`}</InlineMath> 同时应用即得 <InlineMath>{String.raw`\sum_v n_v \ln|c|_v = 0`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-7-4"
            number={4}
            difficulty="challenge"
            title="用 Hölder 与 AM–GM 独立证明对角张量的 Adelic Theorem A.1"
            prompt={
              <p>
                在全虚二次域 <InlineMath>{String.raw`K = \mathbb{Q}(i)`}</InlineMath> 中，取惰性素数 <InlineMath>{String.raw`p \equiv 3 \pmod 4`}</InlineMath>（如{' '}
                <InlineMath>{String.raw`p = 3`}</InlineMath>，唯一有限位 <InlineMath>{String.raw`v_p = (p)`}</InlineMath> 权重 <InlineMath>{String.raw`n_{v_p} = 1`}</InlineMath>），考察两点单位距离上的对角矩阵{' '}
                <InlineMath>{String.raw`T = \operatorname{diag}(1, p^m)`}</InlineMath>（<InlineMath>{String.raw`m \ge 1`}</InlineMath>）与任意 <InlineMath>{String.raw`\lambda > 0`}</InlineMath>。已知：
                <InlineMath>{String.raw`H(T) = \ln 2`}</InlineMath>，
                <InlineMath>{String.raw`P_\infty(T) = \bigl(1+\tfrac{\lambda}{2}\bigr)\ln\bigl(1 + p^{m\lambda/(1+\lambda/2)}\bigr)`}</InlineMath>，
                <InlineMath>{String.raw`P_{v_p}(T) = \ln(1 + p^{-m\lambda})`}</InlineMath>，其余一切有限位满足 <InlineMath>{String.raw`P_v(T) = \ln 2`}</InlineMath>。
                (1) 用 Hölder 不等式证明无穷位局部上界 <InlineMath>{String.raw`P_\infty(T) \le H(T) + \lambda\ln F_\infty(T)`}</InlineMath>；
                (2) 证明全局乘积不等式严格成立：<InlineMath>{String.raw`\sum_v n_v\bigl(P_v(T) - H(T)\bigr) > 0`}</InlineMath>！
              </p>
            }
            hint={
              <p>
                (1) 令 <InlineMath>{String.raw`t = \frac{\lambda/2}{1+\lambda/2} \in (0,1)`}</InlineMath>，对向量{' '}
                <InlineMath>{String.raw`(1, 1)`}</InlineMath> 与 <InlineMath>{String.raw`(1, p^{2mt})`}</InlineMath> 用共轭指数{' '}
                <InlineMath>{String.raw`\bigl(\frac{1}{1-t}, \frac{1}{t}\bigr)`}</InlineMath> 的 Hölder 不等式。
                (2) 记 <InlineMath>{String.raw`x = p^{m\lambda} > 1`}</InlineMath>、<InlineMath>{String.raw`w = 1+\frac{\lambda}{2} > 1`}</InlineMath>，求导证明{' '}
                <InlineMath>{String.raw`f(w) = w\ln(1 + x^{1/w})`}</InlineMath> 关于 <InlineMath>{String.raw`w > 0`}</InlineMath> 严格递增，再比较 <InlineMath>{String.raw`w = 1`}</InlineMath> 处的 AM–GM！
              </p>
            }
            solution={
              <div className="space-y-2.5">
                <p>
                  <strong>(1) 无穷位局部上界：</strong>这里 <InlineMath>{String.raw`F_\infty(T) = \sqrt{1 + p^{2m}}`}</InlineMath>，需证：
                </p>
                <BlockMath>{String.raw`\left(1 + \frac{\lambda}{2}\right)\ln\!\left(1 + p^{\frac{m\lambda}{1+\lambda/2}}\right) \;\le\; \ln 2 + \frac{\lambda}{2}\ln(1 + p^{2m}).`}</BlockMath>
                <p>
                  令 <InlineMath>{String.raw`t = \frac{\lambda/2}{1+\lambda/2} \in (0, 1)`}</InlineMath>，则{' '}
                  <InlineMath>{String.raw`1 - t = \frac{1}{1+\lambda/2}`}</InlineMath> 且 <InlineMath>{String.raw`\frac{\lambda}{1+\lambda/2} = 2t`}</InlineMath>。两边同除以{' '}
                  <InlineMath>{String.raw`1+\lambda/2`}</InlineMath> 并取指数，不等式等价于：
                </p>
                <BlockMath>{String.raw`1 \cdot 1^{2t} + 1 \cdot (p^m)^{2t} \;\le\; 2^{1-t}\bigl(1^2 + p^{2m}\bigr)^t.`}</BlockMath>
                <p>
                  对指数对 <InlineMath>{String.raw`(r, s) = \bigl(\frac{1}{1-t}, \frac{1}{t}\bigr)`}</InlineMath> 直接应用 Hölder 不等式：
                  <InlineMath>{String.raw`1\cdot 1 + 1\cdot p^{2mt} \le (1^r + 1^r)^{1/r}\bigl(1 + (p^{2mt})^s\bigr)^{1/s} = 2^{1-t}(1+p^{2m})^t`}</InlineMath>，得证！
                </p>
                <p>
                  <strong>(2) 全局乘积不等式：</strong>因为所有 <InlineMath>{String.raw`v \notin \{\infty, v_p\}`}</InlineMath> 贡献为 0，且{' '}
                  <InlineMath>{String.raw`n_\infty = n_{v_p} = 1`}</InlineMath>，记 <InlineMath>{String.raw`x = p^{m\lambda} > 1`}</InlineMath> 与{' '}
                  <InlineMath>{String.raw`w = 1 + \frac{\lambda}{2} > 1`}</InlineMath>，全局和为：
                </p>
                <BlockMath>{String.raw`\sum_v n_v\bigl(P_v(T) - H(T)\bigr) = w\ln(1 + x^{1/w}) + \ln(1 + x^{-1}) - 2\ln 2.`}</BlockMath>
                <p>
                  考察函数 <InlineMath>{String.raw`f(w) := w\ln(1 + x^{1/w})`}</InlineMath>，令 <InlineMath>{String.raw`u = x^{1/w} > 0`}</InlineMath>（<InlineMath>{String.raw`\ln x = w\ln u`}</InlineMath>），直接求导得：
                </p>
                <BlockMath>{String.raw`f'(w) = \ln(1+u) - \frac{u\ln u}{1+u} = \frac{\ln(1+u) + u\ln(1 + u^{-1})}{1+u} > 0\qquad (\forall\, u > 0).`}</BlockMath>
                <p>
                  故对任意 <InlineMath>{String.raw`w > 1`}</InlineMath> 必有 <InlineMath>{String.raw`f(w) > f(1) = \ln(1 + x)`}</InlineMath>。再利用初等 AM–GM 不等式{' '}
                  <InlineMath>{String.raw`(1+x)(1+x^{-1}) = 2 + x + x^{-1} \ge 4`}</InlineMath>（对 <InlineMath>{String.raw`x > 1`}</InlineMath> 严格大于 4），立得：
                </p>
                <BlockMath>{String.raw`\sum_v n_v\bigl(P_v(T) - H(T)\bigr) > \ln(1+x) + \ln(1+x^{-1}) - \ln 4 = \ln\!\left(\frac{2 + x + x^{-1}}{4}\right) > 0.`}</BlockMath>
              </div>
            }
          />
        </div>
      </Section>

      <ChapterTakeaway
        points={[
          <>
            <strong>双误差半周长刚性（<code>Arithmetic Theorem 1.1 &amp; Corollary 1.2</code>）：</strong>在分解{' '}
            <InlineMath>{String.raw`Y^{\otimes n} = Z_n + G_n + L_n`}</InlineMath> 中，只要二进分母位宽 <InlineMath>{String.raw`b_n = o(q_n)`}</InlineMath> 且欧氏相对误差{' '}
            <InlineMath>{String.raw`\|L_n\|_F/\|Y\|_F^n \to 0`}</InlineMath>，便有 <InlineMath>{String.raw`\liminf \mathcal{P}(Z_n)/n \ge w(Y)`}</InlineMath>——<strong>对 <InlineMath>{String.raw`\|G_n\|_\infty`}</InlineMath> 完全免疫</strong>！
          </>,
          <>
            <strong>两阶段格子盒误差分离：</strong>先保持 <InlineMath>{String.raw`Z_n + G_n = Y^{\otimes n} - L_n`}</InlineMath> 捆绑并用随机符号 Gram 恒等式消灭过多{' '}
            <InlineMath>{String.raw`L_n`}</InlineMath> 因子，彻底隔离巨型 <InlineMath>{String.raw`\|G_n\|_\infty`}</InlineMath>，再在算术阶段展开 <InlineMath>{String.raw`G_n \in 2^{q_n}\mathbb{Z}`}</InlineMath>。
          </>,
          <>
            <strong>域迹转移与 Leopoldt / Gross–Kuz&apos;min：</strong>逐分量取域迹 <InlineMath>{String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\xi U) \in 2^q\mathbb{Z}`}</InlineMath> 配合普通和次可加性构成 <code>Theorems 16.4 &amp; 16.7</code>，无需阿代尔比较或 Hodge 理论即可独立推出 <InlineMath>{String.raw`p`}</InlineMath>-进对数代数独立性、Leopoldt 与 Gross–Kuz&apos;min 猜想。
          </>,
          <>
            <strong>阿代尔张量乘积不等式（<code>Adelic Theorem A.1</code>）：</strong>将标量乘积公式升维至平面张量，证明{' '}
            <InlineMath>{String.raw`P_v(T) \le H(T)+\lambda\ln F_v(T)`}</InlineMath> 与 <InlineMath>{String.raw`\sum_v n_v(\mathbb{E}P_v(T)-H(T)) \ge 0`}</InlineMath>（无穷位自带精确 <InlineMath>{String.raw`\lambda/2`}</InlineMath> 增益），同时明确其本身未列入 <code>382.md</code> 的 Lean Comparator 顶层声明。
          </>,
        ]}
        nextHint="至此，全书的代数、几何与算术共同主干已经全部建成！从第 8 章开始，我们将步入第四编，依次见证 Adelic Theorem A.1 如何驱动 ERH（第 8 章）、ABC 与有效 Vojta（第 9 章）以及周期单值群与超越数论（第 10 章）三大彼此独立的世纪应用！"
      />
    </ChapterLayout>
  );
}
