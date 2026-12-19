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
import { AbcQualityProbesLab, TrapezoidDecodingLab } from '../labs/AbcVojtaLab';

const FLT_FROM_ABC_STEPS: GuidedProofStep[] = [
  {
    label: '第一步：将费马方程写为互素 abc 三元组',
    claim: (
      <span>
        假设存在正整数 <InlineMath>{String.raw`x, y, z`}</InlineMath> 与指数{' '}
        <InlineMath>{String.raw`n \ge 4`}</InlineMath> 满足 <InlineMath>{String.raw`x^n + y^n = z^n`}</InlineMath>。约去三者最大公因子后，不妨设{' '}
        <InlineMath>{String.raw`\gcd(x, y) = 1`}</InlineMath>（从而 <InlineMath>{String.raw`z \ge 2`}</InlineMath>），并令：
      </span>
    ),
    formula: String.raw`a = x^n, \qquad b = y^n, \qquad c = z^n \qquad (\gcd(a,b) = 1,\; a+b=c).`,
    reason: (
      <span>
        若素数 <InlineMath>{String.raw`p`}</InlineMath> 同时整除 <InlineMath>{String.raw`x^n`}</InlineMath> 和{' '}
        <InlineMath>{String.raw`y^n`}</InlineMath>，则 <InlineMath>{String.raw`p \mid \gcd(x,y)`}</InlineMath>，故互素性在取{' '}
        <InlineMath>{String.raw`n`}</InlineMath> 次幂后严格保持。
      </span>
    ),
  },
  {
    label: '第二步：根运算彻底吞掉全部高次幂指数 n',
    claim: (
      <span>
        利用根函数 <InlineMath>{String.raw`\operatorname{rad}(m)`}</InlineMath> 只保留互异素因子一次幂的性质，把{' '}
        <InlineMath>{String.raw`n`}</InlineMath> 次幂全部折叠，并用 <InlineMath>{String.raw`x, y < z`}</InlineMath> 放缩：
      </span>
    ),
    formula: String.raw`\operatorname{rad}(abc) = \operatorname{rad}\!\left((xyz)^n\right) = \operatorname{rad}(xyz) \le xyz < z^3.`,
    reason: (
      <span>
        这一步展现了 <InlineMath>{String.raw`abc`}</InlineMath> 猜想惊人的杠杆威力：无论指数{' '}
        <InlineMath>{String.raw`n`}</InlineMath> 多大，三元组乘积的根始终被压在{' '}
        <InlineMath>{String.raw`z^3`}</InlineMath> 之下！
      </span>
    ),
  },
  {
    label: '第三步：代入 abc 猜想不等式并选取 ε = 1/6',
    claim: (
      <span>
        对任意给定的 <InlineMath>{String.raw`\varepsilon > 0`}</InlineMath>，<InlineMath>{String.raw`abc`}</InlineMath> 猜想给出常数{' '}
        <InlineMath>{String.raw`K_\varepsilon > 0`}</InlineMath> 使得 <InlineMath>{String.raw`c \le K_\varepsilon \operatorname{rad}(abc)^{1+\varepsilon}`}</InlineMath>。取{' '}
        <InlineMath>{String.raw`\varepsilon = 1/6`}</InlineMath> 并代入前两步结果：
      </span>
    ),
    formula: String.raw`z^n \le K_{1/6}\,(z^3)^{1 + 1/6} = K_{1/6}\,z^{7/2} \;\Longrightarrow\; z^{n - 7/2} \le K_{1/6}.`,
    reason: (
      <span>
        这里取任何 <InlineMath>{String.raw`\varepsilon \in (0, 1/3)`}</InlineMath> 都可使{' '}
        <InlineMath>{String.raw`3(1+\varepsilon) < 4`}</InlineMath>；取 <InlineMath>{String.raw`\varepsilon = 1/6`}</InlineMath> 恰好给出整洁的{' '}
        <InlineMath>{String.raw`7/2`}</InlineMath>。
      </span>
    ),
  },
  {
    label: '第四步：由 z ≥ 2 瞬间锁定指数 n 的显式上界',
    claim: (
      <span>
        因为 <InlineMath>{String.raw`x, y \ge 1`}</InlineMath> 迫使 <InlineMath>{String.raw`z \ge 2`}</InlineMath>，两边取以{' '}
        <InlineMath>{String.raw`2`}</InlineMath> 为底的对数即得：
      </span>
    ),
    formula: String.raw`2^{n - 7/2} \le z^{n - 7/2} \le K_{1/6} \;\Longrightarrow\; n \le \frac{7}{2} + \log_2 K_{1/6}.`,
    reason: (
      <span>
        因此费马大定理对所有充分大的指数 <InlineMath>{String.raw`n > n_0`}</InlineMath> 仅需四行即告成立！如果{' '}
        <InlineMath>{String.raw`K_\varepsilon`}</InlineMath> 是显式可计算的（有效 <InlineMath>{String.raw`abc`}</InlineMath>），连剩余有限个指数与有限个解也能转化为有穷判定问题。
      </span>
    ),
  },
];

const ABC_VOJTA_PROOF_NODES: ProofNode[] = [
  {
    id: 'abc-n1',
    title: '1. 素幂重数编码 → 探针净节省',
    formula: String.raw`\frac{1}{T}\sum_v n_v \min_\ell \log \|S_{i,\ell}\|_v \le \frac{R - H}{2} + O(\epsilon H) \le -\frac{\eta}{4}H`,
    summary: '按素因子重数分解 A_ℓ = ∏ G_{ℓe}^e，构造积分探针矩阵 S_{i,ℓ}；无穷处与有限处抵消 1/2 log A 后净赚负对数范数！',
    detail: (
      <p>
        设互素三元组满足 <InlineMath>{String.raw`R = \log\operatorname{rad}(abc) \le (1-\eta)H`}</InlineMath>。在基{' '}
        <InlineMath>{String.raw`b = \lceil e^{H/k}\rceil`}</InlineMath> 下把各重数因子编码成小整数向量{' '}
        <InlineMath>{String.raw`z_i`}</InlineMath>。即使 <InlineMath>{String.raw`a = 1`}</InlineMath>，无穷处项{' '}
        <InlineMath>{String.raw`\frac{1}{2}\log A`}</InlineMath> 也与有限处精确相消，产出严格负的局部范数余额{' '}
        <InlineMath>{String.raw`\le -\frac{\eta}{4}H`}</InlineMath>（<code>abc §§3–4</code>）。
      </p>
    ),
    accent: 'blue',
  },
  {
    id: 'abc-n2',
    title: '2. 双权 Witt 射流多项式证书',
    formula: String.raw`W_s(\mathbb{F}_p):\ \deg\text{权 }p^j,\ \text{能量权 }jp^j \implies G(S_{i,1}-S_{i,\ell}) \equiv 0,\ G S_{i_*,1} \equiv I_d`,
    summary: '在截断 Witt 向量环上借单纯形四阶矩集中性造出低次多项式证书，并以特征零有理 Hermite 插值搭起输运矩阵。',
    detail: (
      <p>
        双权 Witt 射流在 <InlineMath>{String.raw`(X_1,X_2), (X_2,X_1), (X_1+X_2,X_2)`}</InlineMath> 三个坐标方向上代入{' '}
        <InlineMath>{String.raw`X = G^e`}</InlineMath> 时，自动将高次幂挤入基槽{' '}
        <InlineMath>{String.raw`G_0`}</InlineMath>（<code>Lemma 3.2</code>），且用 <InlineMath>{String.raw`P`}</InlineMath>-次幂分离使 Witt 次数独立于{' '}
        <InlineMath>{String.raw`k`}</InlineMath>！随后用有理 Hermite 插值造出输运矩阵 <InlineMath>{String.raw`R_{ij} = Q_{ij}P_0`}</InlineMath>。
      </p>
    ),
    accent: 'amber',
  },
  {
    id: 'abc-n3',
    title: '3. Adelic Theorem A.1 → 逐位选择与剩域逼近',
    formula: String.raw`H(X) \le \max_v H(Y_v) + w\log\frac{3}{2^\alpha - 1},\qquad H_p(\overline{X}) = H(X) + o(1)`,
    summary: '由阿代尔张量乘积公式导出逐位选择原理（Prop 9.3）与大素数剩域逼近（Prop 9.4），将探针优势转化为全局上界。',
    detail: (
      <p>
        在每个赋值 <InlineMath>{String.raw`v`}</InlineMath> 处选取范数最小的探针拆分{' '}
        <InlineMath>{String.raw`S_{i_*,1} = S_{i_*,a(v)} + (S_{i_*,1} - S_{i_*,a(v)})`}</InlineMath>。负的阿代尔范数余额保证前项被{' '}
        <code>Prop 9.3</code> 吸收进误差项 <InlineMath>{String.raw`E_v`}</InlineMath>，从而使堆叠张量{' '}
        <InlineMath>{String.raw`X_m`}</InlineMath> 满足与 <InlineMath>{String.raw`m`}</InlineMath> 无关的误差上界{' '}
        <InlineMath>{String.raw`H(X_m) \le mH_0 + L_c`}</InlineMath>！
      </p>
    ),
    accent: 'blue',
  },
  {
    id: 'abc-n4',
    title: '4. 四点梯形解码矛盾 → ABC 核心（Thms B,C,D）',
    formula: String.raw`w = |AT| + e,\quad e = \sqrt{1+t^2}-1 > 0 \implies e\log_2 m \text{ 撞穿 } L_c`,
    summary: '在 A,L,M,T 梯形上叠加猜测线并施加 Witt 解码器，半周长盈余净赚 ≥ 85enB，迫使反常高度区间总数有界。',
    detail: (
      <p>
        由欧氏联合凸性在足够长的高度分离反常序列中挑出局部平稳目标 <InlineMath>{String.raw`i_*`}</InlineMath>，在剩域泛函{' '}
        <InlineMath>{String.raw`H_p`}</InlineMath> 下由四点梯形半周长公式导出矛盾，直接证明 <code>Theorem D</code>（二进高度区间数{' '}
        <InlineMath>{String.raw`\le \exp(\exp(\exp(10^{12}/\eta)))`}</InlineMath>）及任意数域与曲线版本 <code>Theorems B &amp; C</code>！
      </p>
    ),
    accent: 'rose',
  },
  {
    id: 'abc-n5',
    title: '5. 单目标模拟素数 + Vojta + 秩 1 欧拉向量 → 显式 tow₆',
    formula: String.raw`h_{K_X+D}(x) \le d(F) + N_S^{(1)}(D,x) + \varepsilon h_A(x) + C,\quad c \le \max\{\operatorname{tow}_6(10^{15}N), \operatorname{rad}(abc)^{1+\varepsilon}\}`,
    summary: '以单目标模拟素数消除对反常序列的依赖，借 Campana–Păun、秩 1 欧拉向量与扭曲对数 Witt 射流攻克有效 Vojta、强 Bombieri–Lang 与显式 abc！',
    detail: (
      <p>
        先由 <code>abc</code> 独立核心推出 <code>Vojta</code>（高维截断不等式与强 Bombieri–Lang），再由{' '}
        <code>Vojta Appendix A</code> 在 <InlineMath>{String.raw`\mathbb{P}^1\setminus\{0,1,\infty\}`}</InlineMath> 上回馈{' '}
        <code>abc Theorem A</code> 的 6 层 2 指数塔界与原始递归最优常数 <InlineMath>{String.raw`K_\varepsilon`}</InlineMath>，逻辑链严格无环（DAG）！
      </p>
    ),
    accent: 'emerald',
  },
];

export default function Chapter9() {
  return (
    <ChapterLayout chapterId="ch9">
      {/* Section 9.1 */}
      <Section
        id="ch9-sec1"
        number="9.1"
        title="经典丢番图前置：根、质量、由 abc 推导费马大定理与 Weil 高度"
        subtitle="从初等整数加法与素因子分解的张力出发，自然过渡到高维射影簇上的 Vojta 截断高度不等式"
      >
        <PrerequisiteBox title="大一数论衔接：唯一素分解、互素三元组与加法-乘法张力">
          <p className="mb-2">
            整数环 <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 同时装备了<strong>乘法结构</strong>（算术基本定理：每个正整数唯一分解为素数幂乘积{' '}
            <InlineMath>{String.raw`n = \prod p_i^{e_i}`}</InlineMath>）与<strong>加法结构</strong>（方程{' '}
            <InlineMath>{String.raw`a + b = c`}</InlineMath>）。丢番图方程之所以极其艰难，本质上是因为加法会彻底打乱素因子结构：两个仅含极小素因子高次幂的数相加（例如{' '}
            <InlineMath>{String.raw`3 + 5^3 = 2^7`}</InlineMath>），其和通常很难再次全部由极少素因子构成。
          </p>
          <p>
            为了量化一个正整数由“多少个互异素数”支撑，数论中定义其<strong>根（radical）</strong>为所有互异素因子的乘积（全部指数压扁为 1）：
            <InlineMath>{String.raw`\operatorname{rad}(n) = \prod_{p \mid n} p`}</InlineMath>，例如{' '}
            <InlineMath>{String.raw`\operatorname{rad}(72) = \operatorname{rad}(2^3 \cdot 3^2) = 2 \cdot 3 = 6`}</InlineMath>。
          </p>
        </PrerequisiteBox>

        <TheoremBox
          kind="definition"
          title="abc 质量与 Masser–Oesterlé abc 猜想"
          source="Oesterlé (1985), Masser (1985) · 经典丢番图几何"
          badge="classical"
        >
          <p className="mb-2">
            对任意满足 <InlineMath>{String.raw`a + b = c`}</InlineMath> 且 <InlineMath>{String.raw`\gcd(a,b) = 1`}</InlineMath> 的正整数三元组{' '}
            <InlineMath>{String.raw`(a,b,c)`}</InlineMath>，定义其对数高度{' '}
            <InlineMath>{String.raw`H = \log c`}</InlineMath>、根对数{' '}
            <InlineMath>{String.raw`R = \log\operatorname{rad}(abc)`}</InlineMath> 与<strong>质量（quality）</strong>：
          </p>
          <BlockMath>{String.raw`q(a,b,c) \;=\; \frac{\log c}{\log\operatorname{rad}(abc)} \;=\; \frac{H}{R}.`}</BlockMath>
          <p className="mt-2">
            <strong><InlineMath>{String.raw`abc`}</InlineMath> 猜想</strong>断言：对任意实数{' '}
            <InlineMath>{String.raw`\varepsilon > 0`}</InlineMath>，仅存在<strong>有限多个</strong>互素正整数三元组满足{' '}
            <InlineMath>{String.raw`q(a,b,c) > 1 + \varepsilon`}</InlineMath>；等价地，存在仅依赖{' '}
            <InlineMath>{String.raw`\varepsilon`}</InlineMath> 的常数 <InlineMath>{String.raw`K_\varepsilon > 0`}</InlineMath>，使得对一切互素{' '}
            <InlineMath>{String.raw`a + b = c`}</InlineMath> 均有：
          </p>
          <BlockMath>{String.raw`c \;\le\; K_\varepsilon \operatorname{rad}(abc)^{1+\varepsilon}.`}</BlockMath>
        </TheoremBox>

        <p className="text-slate-700 leading-relaxed my-4">
          为什么看似如此初等的 <InlineMath>{String.raw`abc`}</InlineMath> 猜想被誉为丢番图几何的“万题之母”？下面的交互式分步推导让你仅凭大一初等代数，在 4 步之内由{' '}
          <InlineMath>{String.raw`abc`}</InlineMath> 猜想直接导出<strong>渐近费马大定理</strong>：
        </p>

        <GuidedProof
          title="经典热身：由 abc 猜想 4 步推导出渐近费马大定理"
          subtitle="观察根函数如何把高次幂指数 n 彻底折叠为常数 3，从而立即卡死方程的解"
          steps={FLT_FROM_ABC_STEPS}
        />

        <AbcQualityProbesLab />

        <p className="text-slate-700 leading-relaxed my-5">
          将 <InlineMath>{String.raw`abc`}</InlineMath> 猜想从单个整数方程推广到高维代数簇，需要两个经典几何语言：<strong>射影 Weil 高度</strong>与<strong>Vojta 截断高度猜想</strong>。回忆第 6 章的数域赋值公式：对点{' '}
          <InlineMath>{String.raw`P = [x_0 : \dots : x_n] \in \mathbb{P}^n(F)`}</InlineMath>（<InlineMath>{String.raw`F`}</InlineMath> 为数域），由于乘积公式{' '}
          <InlineMath>{String.raw`\sum_v n_v \log |\lambda|_v = 0`}</InlineMath>，绝对对数 Weil 高度{' '}
          <InlineMath>{String.raw`h(P) = \sum_{v \in M_F} n_v \log\max_i |x_i|_v`}</InlineMath> 与齐次坐标缩放及数域扩张均无关！特别地，当{' '}
          <InlineMath>{String.raw`P = [a:b:c]`}</InlineMath> 为互素正整数点时，<InlineMath>{String.raw`h([a:c]) = \log c = H`}</InlineMath>。
        </p>

        <TheoremBox
          kind="definition"
          title="高维推广：Vojta 截断高度猜想（与 abc 的精准对应）"
          source="Vojta (1987, 1998) · 经典丢番图几何"
          badge="classical"
        >
          <p className="mb-2">
            设 <InlineMath>{String.raw`X`}</InlineMath> 为数域 <InlineMath>{String.raw`K`}</InlineMath> 上的光滑射影整簇，
            <InlineMath>{String.raw`D \subset X`}</InlineMath> 为正规交叉边界除子，<InlineMath>{String.raw`K_X`}</InlineMath> 为典范除子，
            <InlineMath>{String.raw`A`}</InlineMath> 为丰沛（ample）除子，<InlineMath>{String.raw`S`}</InlineMath> 为有限赋值集合。对次数有界的代数点{' '}
            <InlineMath>{String.raw`x \in X(\overline{K})`}</InlineMath>（<InlineMath>{String.raw`[K(x):K] \le r`}</InlineMath>，记{' '}
            <InlineMath>{String.raw`F = K(x)`}</InlineMath>），记：
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm mb-2">
            <li>
              <InlineMath>{String.raw`d(F) = \frac{1}{[F:\mathbb{Q}]}\log|\operatorname{Disc}(F/\mathbb{Q})|`}</InlineMath>：对数根判别式（衡量代数点定义域的分歧复杂度；有理点 <InlineMath>{String.raw`F=\mathbb{Q}`}</InlineMath> 时 <InlineMath>{String.raw`d(\mathbb{Q})=0`}</InlineMath>）；
            </li>
            <li>
              <InlineMath>{String.raw`N_S^{(1)}(D, x)`}</InlineMath>：<strong><InlineMath>{String.raw`1`}</InlineMath>-截断计数函数</strong>，将{' '}
              <InlineMath>{String.raw`x`}</InlineMath> 与边界 <InlineMath>{String.raw`D`}</InlineMath> 在 <InlineMath>{String.raw`S`}</InlineMath> 外相交的每个素理想<strong>不论相交重数多高都只计一次</strong>（即 <InlineMath>{String.raw`\operatorname{rad}`}</InlineMath> 的高维几何化身！）。
            </li>
          </ul>
          <p className="mb-2">
            <strong>Vojta 截断高度猜想</strong>断言：对任意 <InlineMath>{String.raw`\varepsilon > 0`}</InlineMath> 与次数上界{' '}
            <InlineMath>{String.raw`r`}</InlineMath>，存在真闭例外子集 <InlineMath>{String.raw`Z \subsetneq X`}</InlineMath> 与常数{' '}
            <InlineMath>{String.raw`C`}</InlineMath>，使得对所有 <InlineMath>{String.raw`x \in (X \setminus Z)(\overline{K})`}</InlineMath>（
            <InlineMath>{String.raw`[K(x):K]\le r`}</InlineMath>）成立：
          </p>
          <BlockMath>{String.raw`h_{K_X + D}(x) \;\le\; d(F) + N_S^{(1)}(D, x) + \varepsilon h_A(x) + C.`}</BlockMath>
          <p className="mt-2 text-xs text-slate-600">
            <strong>退化检验</strong>：取 <InlineMath>{String.raw`X = \mathbb{P}^1`}</InlineMath>（<InlineMath>{String.raw`\deg K_{\mathbb{P}^1} = -2`}</InlineMath>）、三点边界{' '}
            <InlineMath>{String.raw`D = [0] + [1] + [\infty]`}</InlineMath>（故 <InlineMath>{String.raw`\deg(K_X + D) = 1`}</InlineMath>）与有理点{' '}
            <InlineMath>{String.raw`x = a/c \in \mathbb{Q}`}</InlineMath>（<InlineMath>{String.raw`1 - x = b/c`}</InlineMath>），则{' '}
            <InlineMath>{String.raw`h_{K_X+D}(x) = \log c`}</InlineMath>，<InlineMath>{String.raw`d(\mathbb{Q}) = 0`}</InlineMath>，且{' '}
            <InlineMath>{String.raw`N^{(1)}(D, x) = \log\operatorname{rad}(abc)`}</InlineMath>——上式瞬间精确退化为经典{' '}
            <InlineMath>{String.raw`abc`}</InlineMath> 不等式 <InlineMath>{String.raw`\log c \le (1+\varepsilon)\log\operatorname{rad}(abc) + C`}</InlineMath>！
          </p>
        </TheoremBox>
      </Section>

      {/* Section 9.2 */}
      <Section
        id="ch9-sec2"
        number="9.2"
        title="分支 B 的严格无环 DAG 与 abc 独立核心证明"
        subtitle="素幂探针、双权 Witt 射流证书、阿代尔逐位选择与平面四点梯形解码矛盾"
      >
        <Callout type="bridge" title="架构声明：分支 B 独立于 Hodge 且内部严格无环（DAG）">
          <p className="text-sm leading-relaxed">
            虽然 <code>The abc conjecture</code> 与 <code>Vojta&apos;s conjecture and strong Bombieri–Lang</code> 在文献目录中看似相互引用，但在定理层级两者构成<strong>严格无环的有向无环图（DAG）</strong>，且整条分支同样<strong>完全不依赖 Hodge 滤过与单值群（第 10 章）</strong>：
          </p>
          <BlockMath>{String.raw`\bigl(\text{Euclidean} + \text{Adelic Thm A.1}\bigr) \;\longrightarrow\; \underbrace{\text{abc 独立核心}}_{\text{Thms B, C, D}} \;\longrightarrow\; \underbrace{\text{有效截断 Vojta 与强 Bombieri–Lang}}_{\text{全部定理 + App. A}} \;\longrightarrow\; \underbrace{\text{显式有效 abc}}_{\text{Thm A: }\operatorname{tow}_6\text{ 与最小 }K_\varepsilon}.`}</BlockMath>
        </Callout>

        <ProofMap title="分支 B（ABC / Vojta / 强 Bombieri–Lang, Family 383）五步路线图" nodes={ABC_VOJTA_PROOF_NODES} />

        <div className="space-y-4 my-5 text-slate-700 text-sm leading-relaxed">
          <h4 className="text-base font-bold text-slate-900">1. 素因子重数编码与积分探针的阿代尔平衡</h4>
          <p>
            假设存在满足 <InlineMath>{String.raw`R = \log\operatorname{rad}(abc) \le (1-\eta)H`}</InlineMath> 的反常互素三元组。论文将{' '}
            <InlineMath>{String.raw`A_1 = a, A_2 = b, A_3 = c`}</InlineMath> 按素因子重数分组写成{' '}
            <InlineMath>{String.raw`A_\ell = \prod_{e=1}^E G_{\ell e}^e`}</InlineMath>（确保{' '}
            <InlineMath>{String.raw`\sum \log G_{\ell e} \le R + \epsilon H`}</InlineMath>），并在基{' '}
            <InlineMath>{String.raw`b = \lceil e^{H/k}\rceil`}</InlineMath> 下将各因子展开为小整数编码{' '}
            <InlineMath>{String.raw`z_i \in \mathbb{Z}^f`}</InlineMath> 与定次多项式 <InlineMath>{String.raw`a_\ell(t)`}</InlineMath>，进而构造积分<strong>探针矩阵（probes）</strong>{' '}
            <InlineMath>{String.raw`S_{i,\ell}`}</InlineMath>。核对两类赋值：
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              <strong>无穷处（阿基米德范数）</strong>：
              <InlineMath>{String.raw`\frac{1}{T}\log\|S_{i,1}\|_\infty \le \frac{H + \log A}{2} + 3\epsilon H`}</InlineMath>；
            </li>
            <li>
              <strong>有限素数处（互素分解）</strong>：每个素数至多整除 <InlineMath>{String.raw`a, b, c`}</InlineMath> 之一，取三探针最小范数给出{' '}
              <InlineMath>{String.raw`-\frac{1}{T}\sum_{v\nmid\infty}\min_\ell \log\|S_{i,\ell}\|_v \ge \frac{\log A + \log B + \log C - R}{2} - 10\epsilon H`}</InlineMath>。
            </li>
          </ul>
          <p>
            两式相加，<InlineMath>{String.raw`\frac{1}{2}\log A`}</InlineMath>（即便 <InlineMath>{String.raw`A = 1`}</InlineMath>！）精确抵消，导出净局部范数节省：
          </p>
          <BlockMath>{String.raw`\frac{1}{T}\sum_v n_v \min_\ell \log\|S_{i,\ell}\|_v \;\le\; \frac{R - H}{2} + O(\epsilon H) \;\le\; -\frac{\eta}{4}H.`}</BlockMath>

          <h4 className="text-base font-bold text-slate-900 pt-2">2. 双权 Witt 射流多项式证书与阿代尔逐位选择</h4>
          <p>
            如何在大素数 <InlineMath>{String.raw`p`}</InlineMath> 的剩余域中利用上述高重数结构？论文在第 3 节引入截断 Witt 向量环{' '}
            <InlineMath>{String.raw`W_s(\mathbb{F}_p)`}</InlineMath>，给第 <InlineMath>{String.raw`j`}</InlineMath> 槽同时赋予<strong>次数权{' '}
            <InlineMath>{String.raw`p^j`}</InlineMath></strong>与<strong>能量权 <InlineMath>{String.raw`jp^j`}</InlineMath></strong>。凭借单纯形上的四阶矩集中性（<code>Lemma 3.2</code>），低能量 Witt 多项式在{' '}
            <InlineMath>{String.raw`(X_1,X_2), (X_2,X_1), (X_1+X_2,X_2)`}</InlineMath> 三个坐标方向上代入{' '}
            <InlineMath>{String.raw`X = G^e`}</InlineMath> 时自动将高次幂挤入基槽 <InlineMath>{String.raw`G_0`}</InlineMath>，从而对目标编码{' '}
            <InlineMath>{String.raw`z_{i_*}`}</InlineMath> 造出满足 <InlineMath>{String.raw`G(S_{i,1} - S_{i,\ell}) \equiv 0`}</InlineMath> 且{' '}
            <InlineMath>{String.raw`G S_{i_*,1} \equiv I_d`}</InlineMath> 的 Witt 射流证书（且用 <InlineMath>{String.raw`P`}</InlineMath>-次幂分离使 Witt 次数独立于{' '}
            <InlineMath>{String.raw`k`}</InlineMath>！）。
          </p>
          <p>
            接着调用第 7 章的 <code>Adelic Theorem A.1</code>，提取出两大工具：<strong>逐位选择原理（<code>Prop 9.3</code>）</strong>——若每个赋值{' '}
            <InlineMath>{String.raw`v`}</InlineMath> 均有拆分 <InlineMath>{String.raw`X = E_v + Y_v`}</InlineMath> 且{' '}
            <InlineMath>{String.raw`\sum_v n_v \log F_v(E_v) \le -\sigma h`}</InlineMath>，则{' '}
            <InlineMath>{String.raw`H(X) \le \max_v H(Y_v) + w\log\frac{3}{2^\alpha - 1}`}</InlineMath>；以及<strong>剩域逼近（<code>Prop 9.4</code>）</strong>——对固定有限张量表，当{' '}
            <InlineMath>{String.raw`p \to \infty`}</InlineMath> 时存在 <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath> 上的几何泛函满足{' '}
            <InlineMath>{String.raw`H_p(\overline{X}) = H(X) + o(1)`}</InlineMath>。
          </p>

          <h4 className="text-base font-bold text-slate-900 pt-2">3. 平面四点梯形与特异位置堆叠解码矛盾</h4>
          <p>
            在欧氏平面 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 上放置四个顶点构成的梯形：
            <InlineMath>{String.raw`A=(-1,0),\; L=(0,t),\; M=(\ell,t),\; T=(\ell+1,0)`}</InlineMath>（论文记为{' '}
            <InlineMath>{String.raw`(\ell+G, 0)`}</InlineMath>，取单位标度 <InlineMath>{String.raw`G=1`}</InlineMath>）。其半周长{' '}
            <InlineMath>{String.raw`w = \sqrt{1+t^2} + \ell + 1`}</InlineMath> 严格大于底边{' '}
            <InlineMath>{String.raw`|AT| = \ell + 2`}</InlineMath>，差值 <InlineMath>{String.raw`e = w - |AT| = \sqrt{1+t^2} - 1 > 0`}</InlineMath> 竟然与顶边长{' '}
            <InlineMath>{String.raw`\ell`}</InlineMath> 完全无关！对一串高度充分分离的反常三元组，由欧氏联合凸性（<code>Lemma 11.1</code>）在平均意义下挑出一个平稳目标{' '}
            <InlineMath>{String.raw`i_*`}</InlineMath> 满足 <InlineMath>{String.raw`m_*(H(U_{i_*}) - H(U_{i_*-1})) \le 1`}</InlineMath>，并在点{' '}
            <InlineMath>{String.raw`M`}</InlineMath> 构造<strong>特异位置堆叠张量</strong>：
          </p>
          <BlockMath>{String.raw`X_m \;=\; \sum_{k=1}^{m} e_k^{(M)} \otimes U^{\otimes (k-1)} \otimes C \otimes U^{\otimes (m-k)}, \qquad C = W_{i_*} \otimes S_{i_*,1}.`}</BlockMath>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5">
              <div className="font-bold text-blue-900 mb-1">上界侧（阿代尔逐位选择）</div>
              <p className="text-xs leading-relaxed">
                在每个地方 <InlineMath>{String.raw`v`}</InlineMath> 按局部最小探针拆分{' '}
                <InlineMath>{String.raw`S_{i_*,1} = S_{i_*,a(v)} + (S_{i_*,1} - S_{i_*,a(v)})`}</InlineMath>：后项属于{' '}
                <InlineMath>{String.raw`U'`}</InlineMath> 的单张量约化，前项因净负范数被 <code>Prop 9.3</code> 吸收，直接给出{' '}
                <InlineMath>{String.raw`H(X_m) \le m H_0 + L_c`}</InlineMath>——关键在于常数 <InlineMath>{String.raw`L_c`}</InlineMath> 与堆叠深度{' '}
                <InlineMath>{String.raw`m`}</InlineMath> <strong>完全无关</strong>！
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5">
              <div className="font-bold text-rose-900 mb-1">下界侧（剩域 Witt 解码盈利）</div>
              <p className="text-xs leading-relaxed">
                切入 <InlineMath>{String.raw`H_p`}</InlineMath>，在 <InlineMath>{String.raw`A, T`}</InlineMath> 间添加一条猜测导线{' '}
                <InlineMath>{String.raw`j \in \{1,\dots,m\}`}</InlineMath>（成本 <InlineMath>{String.raw`|AT|\log m`}</InlineMath>）并对第{' '}
                <InlineMath>{String.raw`j`}</InlineMath> 槽施加 Witt 证书解码器。主项 <InlineMath>{String.raw`j = k`}</InlineMath> 将下标{' '}
                <InlineMath>{String.raw`j`}</InlineMath> 铺满四点 <InlineMath>{String.raw`A,L,M,T`}</InlineMath>，凭半周长律产出{' '}
                <InlineMath>{String.raw`w\log m = (|AT|+e)\log m`}</InlineMath>，净赚 <InlineMath>{String.raw`e\log m`}</InlineMath>（大块下{' '}
                <InlineMath>{String.raw`\ge 85 e n B`}</InlineMath>），而 <InlineMath>{String.raw`j\neq k`}</InlineMath> 错配项被矩形双割压入{' '}
                <InlineMath>{String.raw`L_c + O(n)`}</InlineMath>——当 <InlineMath>{String.raw`m > 2^{L_c/e}`}</InlineMath> 时直接触发矛盾！
              </p>
            </div>
          </div>
          <p>
            这一论证立即给出 <strong><code>Theorem D</code></strong>（反常三元组占据的二进对数高度区间{' '}
            <InlineMath>{String.raw`[2^j, 2^{j+1})`}</InlineMath> 总数不超过{' '}
            <InlineMath>{String.raw`\exp(\exp(\exp(10^{12}/\eta)))`}</InlineMath>），并通过分裂域理想分解与 Riemann–Hurwitz 推广至任意数域{' '}
            <InlineMath>{String.raw`abc`}</InlineMath> 与光滑射影曲线一致高度界（<strong><code>Theorems B &amp; C</code></strong>）。
          </p>
        </div>

        <TrapezoidDecodingLab />
      </Section>

      {/* Section 9.3 */}
      <Section
        id="ch9-sec3"
        number="9.3"
        title="高维跃迁与彻底有效化：单目标模拟素数、Campana–Păun 与秩 1 欧拉向量"
        subtitle="为何独立 abc 证明是非有效的？Vojta 论文如何用五项突破同时解锁高维几何与显式 tow₆ 算法"
      >
        <p className="text-slate-700 leading-relaxed mb-4">
          独立 <InlineMath>{String.raw`abc`}</InlineMath> 核心有一个明显的逻辑局限：为了借联合凸性找到满足{' '}
          <InlineMath>{String.raw`m_*(H(U_{i_*}) - H(U_{i_*-1})) \le 1`}</InlineMath> 的目标 <InlineMath>{String.raw`i_*`}</InlineMath>，它需要<strong>一整串</strong>高度充分分离的反常三元组做平均——因此只能限制反常区间的<strong>总个数</strong>，却无法排除一个孤立出现在天文数字高度上的极端反例（即非有效性）。
          <code>Vojta&apos;s conjecture and strong Bombieri–Lang</code> 以五项环环相扣的突破，彻底跨越了“有效化”与“高维化”两道天堑：
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wide text-blue-700">突破 1 · 消除反例序列依赖</div>
            <h4 className="text-sm font-bold text-slate-900">单目标模拟素数（Single-target Simulated Primes）</h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              先通过证明搜索与 Gödel 紧致性将问题化为排除<strong>单个</strong>无限高泛型反例{' '}
              <InlineMath>{String.raw`z_*`}</InlineMath>。接着围绕该单一目标人工造出至少{' '}
              <InlineMath>{String.raw`e^{900X}`}</InlineMath> 个<strong>模拟素数</strong>{' '}
              <InlineMath>{String.raw`\ell \in \mathcal{P}_{\mathrm{sim}}`}</InlineMath> 与小辅助元组，使{' '}
              <InlineMath>{String.raw`D_* \equiv \sum_{i\in I_\ell} D_i \pmod{\ell^{b_{\mathrm{sim}}}}`}</InlineMath>，并配合模{' '}
              <InlineMath>{String.raw`\ell^{b_{\mathrm{sim}}}`}</InlineMath> 同余的 Hermite 输运（<code>Prop 4.1</code>）与二元熵界（<code>Lemma 5.1</code>），直接从<strong>单个目标</strong>锁死{' '}
              <InlineMath>{String.raw`m_*(\mathcal{H}(U') - \mathcal{H}(U)) < 1`}</InlineMath>！
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wide text-emerald-700">突破 2 · 高维余切斜率控制</div>
            <h4 className="text-sm font-bold text-slate-900">Campana–Păun 叶状结构代数可积性</h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              在高维簇 <InlineMath>{String.raw`Z`}</InlineMath> 上，把高度比抽象为可动曲线类 <InlineMath>{String.raw`\alpha`}</InlineMath>。若对数余切丛{' '}
              <InlineMath>{String.raw`\Omega^1_Z(\log B)`}</InlineMath> 存在违背斜率界的子层，则其 Harder–Narasimhan 最大正斜率子层的零化子叶状结构{' '}
              <InlineMath>{String.raw`\mathcal{F}_0 \subset T_Z(-\log B_J)`}</InlineMath> 满足{' '}
              <InlineMath>{String.raw`\mu_{\min,\alpha}(\mathcal{F}_0) > 0`}</InlineMath>。由 <strong>Campana–Păun 代数可积性定理</strong>，该叶状结构的叶必为代数子簇，经弱环面化瞬间退回带标直线联合计数定理（<code>Theorem 2.3</code>）导出矛盾，锁定余切斜率界（<code>Theorem 9.1</code>）！
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wide text-amber-700">突破 3 · 精确系数 1 的代数奇迹</div>
            <h4 className="text-sm font-bold text-slate-900">
              秩 1 欧拉向量 <InlineMath>{String.raw`\theta_w \wedge \theta_w = 0`}</InlineMath>
            </h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              Vojta 猜想最艰深之处在于：在任意维数下，判别式 <InlineMath>{String.raw`d(F)`}</InlineMath> 与{' '}
              <InlineMath>{String.raw`1`}</InlineMath>-截断计数 <InlineMath>{String.raw`N_S^{(1)}(D, x)`}</InlineMath> 的系数必须<strong>精确等于 1</strong>（不能带维数因子{' '}
              <InlineMath>{String.raw`\dim X`}</InlineMath>！）。论文在每个好素数 <InlineMath>{String.raw`p`}</InlineMath> 的驯分歧处{' '}
              <InlineMath>{String.raw`w \mid p`}</InlineMath>（<InlineMath>{String.raw`\pi^{e_w} = p`}</InlineMath>）定义<strong>欧拉向量</strong>{' '}
              <InlineMath>{String.raw`\theta_w = \frac{\pi}{e_w}\frac{d}{d\pi} \bmod p`}</InlineMath>，并利用斜率界 + Minkowski 转移造出一组小高度对数切基{' '}
              <InlineMath>{String.raw`v_1, \dots, v_n`}</InlineMath>，其所有向量在 <InlineMath>{String.raw`p`}</InlineMath> 处的分母全落在<strong>同一个秩 1 方向 <InlineMath>{String.raw`\theta_w`}</InlineMath></strong> 上！于是代入任意交错{' '}
              <InlineMath>{String.raw`l`}</InlineMath>-形式 <InlineMath>{String.raw`\bigwedge^l`}</InlineMath> 时，凡含两个{' '}
              <InlineMath>{String.raw`\theta_w`}</InlineMath> 的项因 <InlineMath>{String.raw`\theta_w \wedge \theta_w = 0`}</InlineMath> 自动归零，分母至多出现一次（总长度{' '}
              <InlineMath>{String.raw`\le (e_w - 1) + \mathbf{1}_{\mathrm{contact}}`}</InlineMath>）——同时给出精确系数为 <strong>1</strong> 的{' '}
              <InlineMath>{String.raw`d(F)`}</InlineMath> 与 <InlineMath>{String.raw`N_S^{(1)}(D, x)`}</InlineMath>！
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wide text-rose-700">突破 4 &amp; 5 · 几何双曲性与显式 tow₆</div>
            <h4 className="text-sm font-bold text-slate-900">扭曲对数 Witt 射流 → 强 Bombieri–Lang 与显式 abc</h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              在边界处剥离 Teichmüller 代表元构造<strong>对数 Witt 射流空间</strong>，以单纯形平均造出负扭曲全局截面，证明任意一般型对数对{' '}
              <InlineMath>{String.raw`(X, D)`}</InlineMath> 上非一般型子簇的并集 <InlineMath>{String.raw`E(X, D)`}</InlineMath> 真且闭（<strong>Lang 几何猜想</strong>），并导出对数代数双曲性及特征零有限生成域上的<strong>强 Bombieri–Lang 猜想</strong>（<InlineMath>{String.raw`U(K')`}</InlineMath> 有限与整点有限性）。最后将单目标模拟素数在{' '}
              <InlineMath>{String.raw`\mathbb{P}^1 \setminus \{0,1,\infty\}`}</InlineMath> 上完全显式化，回馈 <code>abc Theorem A</code> 的 6 层指数塔界！
            </p>
          </div>
        </div>

        <TheoremBox
          kind="theorem"
          title="有效截断 Vojta 不等式与显式有效 abc（tow₆ 界与原始递归 K_ε）"
          source="Vojta Theorem A & App. A; abc Theorem A (Family 383)"
          badge="preprint-lean"
        >
          <p className="mb-2">
            <strong>1. 有效截断 Vojta（<code>Vojta Theorem A</code>）</strong>：对数域上的光滑紧致整簇{' '}
            <InlineMath>{String.raw`X`}</InlineMath>、正规交叉边界 <InlineMath>{String.raw`D`}</InlineMath>、次数界{' '}
            <InlineMath>{String.raw`r`}</InlineMath> 与有理 <InlineMath>{String.raw`\varepsilon > 0`}</InlineMath>，由有限编码可<strong>算法计算</strong>出真闭例外子集{' '}
            <InlineMath>{String.raw`Z \subsetneq X`}</InlineMath> 与常数 <InlineMath>{String.raw`C`}</InlineMath>（正维数时{' '}
            <InlineMath>{String.raw`C`}</InlineMath> 甚至可预先任意指定！），使得所有 <InlineMath>{String.raw`x \in (X\setminus Z)(\overline{K})`}</InlineMath>（
            <InlineMath>{String.raw`[K(x):K]\le r`}</InlineMath>）满足：
          </p>
          <BlockMath>{String.raw`h_{K_X + D}(x) \;\le\; d(F) + N_S^{(1)}(D, x) + \varepsilon h_A(x) + C.`}</BlockMath>
          <p className="mt-3 mb-2">
            <strong>2. 显式有效 <InlineMath>{String.raw`abc`}</InlineMath>（<code>abc Theorem A</code>）</strong>：对任意实数{' '}
            <InlineMath>{String.raw`\varepsilon > 0`}</InlineMath>，令 <InlineMath>{String.raw`N = 1 + \lceil 1/\varepsilon \rceil`}</InlineMath>，记{' '}
            <InlineMath>{String.raw`\operatorname{tow}_6(u) = 2^{2^{2^{2^{2^{2^u}}}}}`}</InlineMath> 为 6 层 2 的指数塔，则对一切互素正整数{' '}
            <InlineMath>{String.raw`a + b = c`}</InlineMath> 均有：
          </p>
          <BlockMath>{String.raw`c \;\le\; \max\!\left\{\operatorname{tow}_6\!\left(10^{15}N\right),\; \operatorname{rad}(abc)^{1+\varepsilon}\right\}.`}</BlockMath>
          <p className="mt-2">
            特别地，对任意有理数 <InlineMath>{String.raw`\varepsilon = p/q > 0`}</InlineMath>，在 <InlineMath>{String.raw`\varepsilon/2`}</InlineMath> 处截断后仅需有限穷举，存在<strong>原始递归算法</strong>列出全部达到最大值的三元组，并精确计算最小可能常数{' '}
            <InlineMath>{String.raw`K_\varepsilon^q`}</InlineMath> 与任意精度的 <InlineMath>{String.raw`K_\varepsilon`}</InlineMath>！
          </p>
        </TheoremBox>
      </Section>

      {/* Section 9.4 */}
      <Section
        id="ch9-sec4"
        number="9.4"
        title="形式化覆盖边界（Family 383）与本章练习"
        subtitle="对照 383.md 精确核验 Lean 4 Comparator 已检定理与未形式化的一致 Mordell 曲线界"
      >
        <Callout type="warning" title="Family 383（383.md）Lean 4 形式化范围与明确边界">
          <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed">
            <li>
              <strong>Lean 4 Comparator 已验证顶层命题（<code>ABC</code> 332 文件 + <code>Vojta</code> 569 文件 + <code>EffectiveVojta</code> 234 文件）</strong>：
              (1) 整数经典与显式有效 <InlineMath>{String.raw`abc`}</InlineMath>（含原始递归列出全部极大三元组并精确计算最优{' '}
              <InlineMath>{String.raw`K_\varepsilon^q`}</InlineMath>）；
              (2) 任意数域 <InlineMath>{String.raw`abc`}</InlineMath>、高维 <InlineMath>{String.raw`abc`}</InlineMath> 与四项情形最小闭例外轨迹的计算算法；
              (3) 有界次数截断 Vojta（含系数严格为 1 的 <InlineMath>{String.raw`d(F)`}</InlineMath> 与{' '}
              <InlineMath>{String.raw`N_S^{(1)}(D,x)`}</InlineMath>）、算法计算例外集与常数、以及可变基域的相对截断 Vojta；
              (4) Lang 几何猜想、对数一般型对的丰沛高度界、特征零有限生成域上的强 Bombieri–Lang 有限性与整截面有限性；
              (5) 混合 Shimura 簇的有效一致 Zilber–Pink 度界与最优子簇列表算法（其内部证明横跨第 10 章分支 C，但 Comparator 结果归档在 Family 383）。
            </li>
            <li>
              <strong>文档注明的未形式化边界</strong>：正如 <code>383.md</code> 明确指出，Lean 的强 Bombieri–Lang 有限性陈述<strong>不包含</strong>亏格{' '}
              <InlineMath>{String.raw`g \ge 2`}</InlineMath> 曲线按亏格与数域 <InlineMath>{String.raw`(g, K)`}</InlineMath> 给出的<strong>一致有理点数上界</strong>（论文正文借助经典 Caporaso–Harris–Mazur 定理导出该推论，但未在 Lean Comparator 中形式化）。
            </li>
          </ul>
        </Callout>

        <div className="space-y-4 mt-6">
          <ExerciseCard
            id="ex-9-1"
            number={1}
            difficulty="basic"
            title="计算经典高质量三元组的根、质量与阿代尔探针节省"
            prompt={
              <p>
                检验三元组 <InlineMath>{String.raw`3 + 5^3 = 2^7`}</InlineMath>（即 <InlineMath>{String.raw`3 + 125 = 128`}</InlineMath>）与{' '}
                <InlineMath>{String.raw`5 + 3^3 = 2^5`}</InlineMath>（即 <InlineMath>{String.raw`5 + 27 = 32`}</InlineMath>）的互素性，精确计算两者的{' '}
                <InlineMath>{String.raw`\operatorname{rad}(abc)`}</InlineMath>、质量 <InlineMath>{String.raw`q(a,b,c)`}</InlineMath> 以及阿代尔探针净节省{' '}
                <InlineMath>{String.raw`\frac{R - H}{2}`}</InlineMath>（保留四位小数）。
              </p>
            }
            hint={
              <p>
                两组三元组中出现的互异素因子恰好完全相同（都是 2, 3, 5），因此它们的根对数{' '}
                <InlineMath>{String.raw`R = \log 30 \approx 3.4012`}</InlineMath> 相同！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  两组三元组所含素因子均为 <InlineMath>{String.raw`\{2, 3, 5\}`}</InlineMath> 且分别归属{' '}
                  <InlineMath>{String.raw`a, b, c`}</InlineMath> 互不重合，故均满足 <InlineMath>{String.raw`\gcd(a,b)=1`}</InlineMath>，且共同拥有：
                </p>
                <BlockMath>{String.raw`\operatorname{rad}(abc) = 2 \cdot 3 \cdot 5 = 30, \qquad R = \log 30 \approx 3.4012.`}</BlockMath>
                <p>
                  1. 对 <InlineMath>{String.raw`(3, 125, 128)`}</InlineMath>：<InlineMath>{String.raw`H = \log 128 = 7\log 2 \approx 4.8520`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`q = \frac{4.8520}{3.4012} \approx 1.4266`}</InlineMath>，阿代尔探针净节省{' '}
                  <InlineMath>{String.raw`\frac{R-H}{2} \approx -0.7254 < 0`}</InlineMath>。
                </p>
                <p>
                  2. 对 <InlineMath>{String.raw`(5, 27, 32)`}</InlineMath>：<InlineMath>{String.raw`H = \log 32 = 5\log 2 \approx 3.4657`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`q = \frac{3.4657}{3.4012} \approx 1.0190`}</InlineMath>，阿代尔探针净节省{' '}
                  <InlineMath>{String.raw`\frac{R-H}{2} \approx -0.0323 < 0`}</InlineMath>（刚刚越过临界线 <InlineMath>{String.raw`q = 1`}</InlineMath>）。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-9-2"
            number={2}
            difficulty="intermediate"
            title="四点梯形的几何盈余无关性与矛盾临界堆叠深度"
            prompt={
              <p>
                设梯形四个顶点为 <InlineMath>{String.raw`A=(-1,0),\, L=(0,t),\, M=(\ell,t),\, T=(\ell+1,0)`}</InlineMath>（
                <InlineMath>{String.raw`t \ge 0,\, \ell > 0`}</InlineMath>）。
                (1) 严格计算凸包半周长 <InlineMath>{String.raw`w`}</InlineMath> 与底边长 <InlineMath>{String.raw`|AT|`}</InlineMath>，证明{' '}
                <InlineMath>{String.raw`e = w - |AT| = \sqrt{1+t^2} - 1`}</InlineMath> 与 <InlineMath>{String.raw`\ell`}</InlineMath> 无关且{' '}
                <InlineMath>{String.raw`e = 0 \iff t = 0`}</InlineMath>；
                (2) 若 <InlineMath>{String.raw`t = 3/4`}</InlineMath> 且阿代尔上界误差常数 <InlineMath>{String.raw`L_c = 5`}</InlineMath>，求使{' '}
                <InlineMath>{String.raw`e \log_2 m > L_c`}</InlineMath> 成立的最小正整数堆叠深度 <InlineMath>{String.raw`m`}</InlineMath>。
              </p>
            }
            hint={
              <p>
                梯形四条边长分别为 <InlineMath>{String.raw`\sqrt{1+t^2}, \ell, \sqrt{1+t^2}, \ell+2`}</InlineMath>；当{' '}
                <InlineMath>{String.raw`t = 3/4`}</InlineMath> 时，<InlineMath>{String.raw`\sqrt{1 + 9/16} = 5/4`}</InlineMath>！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  (1) 四边长依次为 <InlineMath>{String.raw`|AL| = \sqrt{1+t^2}`}</InlineMath>、
                  <InlineMath>{String.raw`|LM| = \ell`}</InlineMath>、<InlineMath>{String.raw`|MT| = \sqrt{1+t^2}`}</InlineMath>、
                  <InlineMath>{String.raw`|TA| = \ell + 2`}</InlineMath>。半周长为：
                </p>
                <BlockMath>{String.raw`w = \frac{2\sqrt{1+t^2} + 2\ell + 2}{2} = \sqrt{1+t^2} + \ell + 1.`}</BlockMath>
                <p>
                  因此 <InlineMath>{String.raw`e = w - |AT| = (\sqrt{1+t^2} + \ell + 1) - (\ell + 2) = \sqrt{1+t^2} - 1`}</InlineMath>，与{' '}
                  <InlineMath>{String.raw`\ell`}</InlineMath> 严格无关；显然 <InlineMath>{String.raw`\sqrt{1+t^2}-1 = 0 \iff t = 0`}</InlineMath>。
                </p>
                <p>
                  (2) 代入 <InlineMath>{String.raw`t = 3/4`}</InlineMath>，得 <InlineMath>{String.raw`e = \frac{5}{4} - 1 = \frac{1}{4}`}</InlineMath>。条件{' '}
                  <InlineMath>{String.raw`\frac{1}{4}\log_2 m > 5`}</InlineMath> 等价于{' '}
                  <InlineMath>{String.raw`\log_2 m > 20 \iff m > 2^{20} = 1{,}048{,}576`}</InlineMath>，故最小正整数为{' '}
                  <InlineMath>{String.raw`m = 2^{20} + 1 = 1{,}048{,}577`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-9-3"
            number={3}
            difficulty="intermediate"
            title="从 abc 推导渐近费马大定理的最大允许 ε 界"
            prompt={
              <p>
                回顾 9.1 节由 <InlineMath>{String.raw`abc`}</InlineMath> 猜想推出渐近费马大定理的论证。如果我们希望一次性排除所有{' '}
                <InlineMath>{String.raw`n \ge 4`}</InlineMath> 的大解（而不只是 <InlineMath>{String.raw`n \ge 6`}</InlineMath>），参数{' '}
                <InlineMath>{String.raw`\varepsilon`}</InlineMath> 最大可以取到多少？如果假设 <InlineMath>{String.raw`K_1 = 1`}</InlineMath>（即强{' '}
                <InlineMath>{String.raw`abc`}</InlineMath> 猜想 <InlineMath>{String.raw`c < \operatorname{rad}(abc)^2`}</InlineMath>），能否直接一步推出所有{' '}
                <InlineMath>{String.raw`n \ge 6`}</InlineMath> 的费马大定理？
              </p>
            }
            hint={
              <p>
                对比不等式 <InlineMath>{String.raw`z^n < K_\varepsilon z^{3(1+\varepsilon)}`}</InlineMath> 两端 <InlineMath>{String.raw`z`}</InlineMath> 的指数大小！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  由 <InlineMath>{String.raw`z^n \le K_\varepsilon \operatorname{rad}(xyz)^{1+\varepsilon} < K_\varepsilon z^{3(1+\varepsilon)}`}</InlineMath>，为了使{' '}
                  <InlineMath>{String.raw`z^{n - 3(1+\varepsilon)} < K_\varepsilon`}</InlineMath> 对 <InlineMath>{String.raw`n = 4`}</InlineMath> 给出{' '}
                  <InlineMath>{String.raw`z`}</InlineMath> 的有限上界，必须要求指数严格为正：
                </p>
                <BlockMath>{String.raw`4 - 3(1+\varepsilon) > 0 \iff 3\varepsilon < 1 \iff \varepsilon < \frac{1}{3}.`}</BlockMath>
                <p>
                  若强形式 <InlineMath>{String.raw`c < \operatorname{rad}(abc)^2`}</InlineMath> 成立（即{' '}
                  <InlineMath>{String.raw`\varepsilon = 1, K_1 = 1`}</InlineMath>），则对任意{' '}
                  <InlineMath>{String.raw`n \ge 6`}</InlineMath> 与互素解 <InlineMath>{String.raw`x^n+y^n=z^n`}</InlineMath>（
                  <InlineMath>{String.raw`z \ge 2`}</InlineMath>），立即有：
                </p>
                <BlockMath>{String.raw`z^n < (xyz)^2 < (z^3)^2 = z^6 \;\Longrightarrow\; n < 6,`}</BlockMath>
                <p>
                  矛盾！因而仅需一行即可对全体 <InlineMath>{String.raw`n \ge 6`}</InlineMath> 完整证明费马大定理（无需排除任何大底数解）。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-9-4"
            number={4}
            difficulty="challenge"
            title="外代数交错性 θ_w ∧ θ_w = 0 与 Vojta 精确系数 1"
            prompt={
              <p>
                设在有限维向量空间 <InlineMath>{String.raw`V`}</InlineMath> 上给定一组向量{' '}
                <InlineMath>{String.raw`v_1, \dots, v_l`}</InlineMath>，其中每个向量可分解为整部分加同一秩 1 极点方向上的分母：
                <InlineMath>{String.raw`v_i = u_i + \lambda_i \theta_w`}</InlineMath>（<InlineMath>{String.raw`u_i`}</InlineMath> 无极点，
                <InlineMath>{String.raw`\lambda_i \in \pi^{-r}\mathcal{O}`}</InlineMath> 含阶数至多为 <InlineMath>{String.raw`r`}</InlineMath> 的极点，
                <InlineMath>{String.raw`\theta_w \in V`}</InlineMath> 为固定非零向量）。展开外积{' '}
                <InlineMath>{String.raw`v_1 \wedge v_2 \wedge \dots \wedge v_l \in \bigwedge^l V`}</InlineMath>，证明其极点总阶数<strong>至多为 <InlineMath>{String.raw`r`}</InlineMath></strong>（而不会膨胀为 <InlineMath>{String.raw`l \cdot r`}</InlineMath>），并解释为何这决定了 Vojta 不等式中{' '}
                <InlineMath>{String.raw`d(F)`}</InlineMath> 与 <InlineMath>{String.raw`N_S^{(1)}(D,x)`}</InlineMath> 的系数恰好为 1。
              </p>
            }
            hint={
              <p>
                利用外积的多重线性性与反对称性：<InlineMath>{String.raw`\theta_w \wedge \theta_w = 0`}</InlineMath>，任何同时在两个位置选到{' '}
                <InlineMath>{String.raw`\lambda_i \theta_w`}</InlineMath> 的展开项都会恒等于零！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  按外积的多重线性性将 <InlineMath>{String.raw`(u_1 + \lambda_1\theta_w) \wedge \dots \wedge (u_l + \lambda_l\theta_w)`}</InlineMath> 完全展开为{' '}
                  <InlineMath>{String.raw`2^l`}</InlineMath> 项。对任意选择子集 <InlineMath>{String.raw`I \subseteq \{1,\dots,l\}`}</InlineMath> 表示取到{' '}
                  <InlineMath>{String.raw`\lambda_i \theta_w`}</InlineMath> 的下标集合：若{' '}
                  <InlineMath>{String.raw`|I| \ge 2`}</InlineMath>，则该项中至少出现两次相同的向量 <InlineMath>{String.raw`\theta_w`}</InlineMath>，由外代数的反对称性（
                  <InlineMath>{String.raw`\theta_w \wedge \theta_w = 0`}</InlineMath>）该项恒等于 <InlineMath>{String.raw`0`}</InlineMath>！因此仅剩{' '}
                  <InlineMath>{String.raw`|I| = 0`}</InlineMath> 与 <InlineMath>{String.raw`|I| = 1`}</InlineMath> 共 <InlineMath>{String.raw`l+1`}</InlineMath> 项存活：
                </p>
                <BlockMath>{String.raw`v_1 \wedge \dots \wedge v_l \;=\; u_1 \wedge \dots \wedge u_l \;+\; \sum_{i=1}^{l} \lambda_i\,(u_1 \wedge \dots \wedge \theta_w \wedge \dots \wedge u_l).`}</BlockMath>
                <p>
                  每一存活项中至多含有一个标量因子 <InlineMath>{String.raw`\lambda_i`}</InlineMath>，故整体极点阶数至多为{' '}
                  <InlineMath>{String.raw`r`}</InlineMath>（与维数 <InlineMath>{String.raw`l`}</InlineMath> 彻底解耦！）。在 <code>Vojta</code> 证明中，这直接保证所有驯分歧贡献与边界接触贡献在任意高维典范行列式{' '}
                  <InlineMath>{String.raw`\det(\Omega^1_X(\log D)) = \mathcal{O}_X(K_X + D)`}</InlineMath> 中均只计一次，精确锁定{' '}
                  <InlineMath>{String.raw`d(F)`}</InlineMath> 与 <InlineMath>{String.raw`N_S^{(1)}(D,x)`}</InlineMath> 前面的系数 1。
                </p>
              </div>
            }
          />
        </div>

        <ChapterTakeaway
          points={[
            '经典 abc 猜想量化了整数加法与素因子分解间的刚性张力，4 步即可推出渐近费马大定理；Vojta 截断高度猜想是其高维射影几何升级版。',
            '分支 B（Family 383）完全不依赖 Hodge 滤过与单值群，内部呈严格无环 DAG：abc 独立核心（Thms B,C,D）→ 有效截断 Vojta 与强 Bombieri–Lang → 显式有效 abc（tow₆(10¹⁵N) 与原始递归最优 K_ε）。',
            'abc 独立证明的核心是“负阿代尔探针余额 (R−H)/2 ≤ −(η/4)H + 双权 Witt 射流证书 + 平面四点梯形半周长盈余 e = √(1+t²)−1”。',
            '高维有效化依靠单目标模拟素数消除对反例序列的依赖、Campana–Păun 控制余切斜率、以及秩 1 欧拉向量 θ_w ∧ θ_w = 0 锁定精确系数 1；Lean Comparator（383.md）已检绝大部分核心定理，但不含按 (g, K) 给出的曲线一致有理点数界。',
          ]}
          nextHint="进入全书终章第 10 章：开启第三条独立分支 C——Hodge 滤过零输运、周期单值群轨道界、Schanuel 与多重 Zeta 值，并一览全书十章的统一原理与认知边界。"
        />
      </Section>
    </ChapterLayout>
  );
}
