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
import { MonodromyPeriodsLab, SchanuelZagierLab } from '../labs/PeriodsSchanuelLab';

const PERIOD_PROOF_NODES: ProofNode[] = [
  {
    id: 'per-n1',
    title: '1. Adelic Thm A.1 → CAT(0) 云度量与 Pad',
    formula: String.raw`v(T) = P_v(T) - \text{wire price},\qquad d(A,C)\ \text{完备 }\mathrm{CAT}(0)`,
    summary: '在枢纽 (h,0) 与云腿 (0, t/√B) 上构造完备 CAT(0) 云度量（Thm B.7）、GHZ 公寓模板与酉不变 Maxwell 态。',
    detail: (
      <p>
        由 <code>Adelic Theorem A.1</code> 的局部泛函 <InlineMath>{String.raw`P_v`}</InlineMath> 减去导线价定义归一化对数体积{' '}
        <InlineMath>{String.raw`v(T)`}</InlineMath>，在正原始表示格点上导出完备{' '}
        <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 云度量（<code>Theorem B.7</code>）；借助复插值输运能量{' '}
        <InlineMath>{String.raw`J`}</InlineMath>（<code>Theorem C.29</code>）和二进制双无限延展 Pad（<code>Def E.1</code>），经旋转平均造出酉不变 Maxwell 态（<code>Theorem E.13</code>）。
      </p>
    ),
    accent: 'blue',
  },
  {
    id: 'per-n2',
    title: '2. 二维 Hodge 网格与 Griffiths 零输运',
    formula: String.raw`\nabla = D_H + \theta + \theta^*,\ \theta: H^{i,j}\to H^{i-1,j+1} \implies J(y) \le o(r/k)\operatorname{area}(C)`,
    summary: '将偏振整 VHS 的每个 (i,j) 型向量放入 Hodge 网格 W_{ij}，Griffiths 横截性经相位平均杀掉交叉项，令输运能量趋零！',
    detail: (
      <p>
        用 <InlineMath>{String.raw`\Gamma(3)\backslash\mathbb{H}`}</InlineMath> 上的 <InlineMath>{String.raw`\theta`}</InlineMath> 函数构造低泄漏椭圆激活态{' '}
        <InlineMath>{String.raw`A^+, A^-`}</InlineMath>（<code>Theorem F.16</code>）并拼出二维 Hodge 网格{' '}
        <InlineMath>{String.raw`\{W_{ij}\}`}</InlineMath>。由于 Higgs 场 <InlineMath>{String.raw`\theta`}</InlineMath> 仅移动相邻格点，交叉相位完全抵消，直接证出 <code>Theorem G.12</code>！
      </p>
    ),
    accent: 'emerald',
  },
  {
    id: 'per-n3',
    title: '3. 算术输运比较（Adelic Theorem H.1）',
    formula: String.raw`\lim_{\mathcal{U}} d(y, gy)^2\Big|_{\mathrm{Ref}} = \lim_{\mathcal{U}} d(y, gy)^2\Big|_{\mathrm{Comp}} \ge 2\lim_{\mathcal{U}}\frac{H(gE\mid E)}{r}`,
    summary: '以 CAT(0) 四边形交换不等式消去未知滤过 y，使 Reference 与 Comparison 两复嵌入包向同一确定极限集中！',
    detail: (
      <p>
        无需预设任何 de Rham 比较同构！利用 <code>Lemma H.6</code> 的 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 四边形交换不等式将未知的{' '}
        <InlineMath>{String.raw`d(y, gy)^2`}</InlineMath> 改写为仅含已知模板与算术矩阵的实验量，再把 <code>Theorem A.1</code> 与{' '}
        <code>Prop A.12</code> 施于算术张量幂，迫使两个复嵌入的归一化体积锁死在同一极限 <InlineMath>{String.raw`E_\infty`}</InlineMath>。
      </p>
    ),
    accent: 'amber',
  },
  {
    id: 'per-n4',
    title: '4. 双尺度滤过态与固定线测试',
    formula: String.raw`\limsup_{k\to\infty} \frac{h(F'_b)}{q} \le \frac{3 - \eta_0}{2\eta_0}a \quad (\text{与截断阶 }n\text{ 无关！})`,
    summary: '用 Fitting 分解把滤过平均阶 h(F) 编码进有限带格点大小；同一嵌入同时比较给出与 n 无关的平均阶上界。',
    detail: (
      <p>
        构造双尺度滤过态 <InlineMath>{String.raw`L(V, F; G)`}</InlineMath>（<code>Theorem 5.2</code>），活跃因子步长{' '}
        <InlineMath>{String.raw`\eta \ge \eta_0 > 0`}</InlineMath> 远离零。在单点处无横截性约束，故若存在代数 de Rham 向量{' '}
        <InlineMath>{String.raw`v`}</InlineMath> 满足 <InlineMath>{String.raw`e(c_U^{-1}v)=0`}</InlineMath>，强行赋以任意大滤过指标{' '}
        <InlineMath>{String.raw`n \to \infty`}</InlineMath> 立即撞穿该无 <InlineMath>{String.raw`n`}</InlineMath> 上界（<code>Prop 7.1, Cor 7.2</code>）！
      </p>
    ),
    accent: 'rose',
  },
  {
    id: 'per-n5',
    title: '5. 周期单值群轨道界（Monodromy Thm 7.3）',
    formula: String.raw`P(c_U^{-1}) = 0 \implies P(g c_U^{-1}) = 0\ (\forall g\in G(\mathbb{C})),\quad \operatorname{trdeg}_{\overline{\mathbb{Q}}}\overline{\mathbb{Q}}(c_U) \ge \dim G`,
    summary: '连通 2-进代数单值群降为 ℚ-代数群 G，一切多项式关系在整条轨道上成立，一举打通五大超越数论与算术几何硕果！',
    detail: (
      <p>
        由此分别投入 <InlineMath>{String.raw`1`}</InlineMath>-动机、Deligne–Goncharov 路径挠子、阿贝尔簇、复-到-<InlineMath>{String.raw`p`}</InlineMath>-进双通道与混合 Shimura 族，逐一导出复与{' '}
        <InlineMath>{String.raw`p`}</InlineMath>-进 Schanuel 猜想、奇 Zeta 值独立与 Zagier MZV 公式、Mumford–Tate 猜想与有效一致 Zilber–Pink！
      </p>
    ),
    accent: 'emerald',
  },
];

const MONODROMY_GUIDED_STEPS: GuidedProofStep[] = [
  {
    label: '第一步：用双尺度滤过态把平均阶 h(F) 编码进有限带格点大小',
    claim: (
      <span>
        在 <code>Monodromy Theorem 5.2</code> 中，借助扩张 <InlineMath>{String.raw`t = e^{-k^\beta}`}</InlineMath> 的 Fitting 分解，把二维 Hodge 网格区间拆成记录任意 Griffiths 横截 de Rham 滤过{' '}
        <InlineMath>{String.raw`F`}</InlineMath> 的<strong>活跃因子</strong>与记录背景 Hodge 滤过{' '}
        <InlineMath>{String.raw`G`}</InlineMath> 的<strong>休眠因子</strong>，并证明活跃步长{' '}
        <InlineMath>{String.raw`\eta \ge \eta_0(\beta_+) > 0`}</InlineMath> 一致远离零：
      </span>
    ),
    formula: String.raw`h(F) = \sum_p p\,\dim \operatorname{gr}_F^p \;\longleftrightarrow\; \text{有限带格点状态 } L(V, F; G)\text{ 的体积大小}.`,
    reason: (
      <span>
        这一步完成了从抽象代数几何滤过到可量化张量信息的精确翻译：滤过的权跳变越高，对应的格点大小越大。
      </span>
    ),
  },
  {
    label: '第二步：用 Adelic Theorem H.1 在同一嵌入上比较全部 2-进 Galois 平移',
    claim: (
      <span>
        设 <InlineMath>{String.raw`e`}</InlineMath> 为整 Betti 行向量，其 <InlineMath>{String.raw`2`}</InlineMath>-进单值平移{' '}
        <InlineMath>{String.raw`e g_1, \dots, e g_r`}</InlineMath> 在有限商格上仅有很小的公共核。对每个{' '}
        <InlineMath>{String.raw`i`}</InlineMath> 取共轭嵌入包使算术输运模 <InlineMath>{String.raw`2^m`}</InlineMath> 恰好作用为{' '}
        <InlineMath>{String.raw`g_i`}</InlineMath>，则逆输运把行 <InlineMath>{String.raw`e g_i`}</InlineMath> 变回{' '}
        <InlineMath>{String.raw`e`}</InlineMath>。由 <code>Theorem 5.5</code> 把全部像搬回<strong>同一个复嵌入</strong>并应用格点大小次可加性，得到与截断阶{' '}
        <InlineMath>{String.raw`n`}</InlineMath> <strong>完全无关</strong>的平均阶上界（<code>Prop 7.1</code>）：
      </span>
    ),
    formula: String.raw`\limsup_{k\to\infty} \frac{h(F'_b)}{q} \;\le\; \frac{3 - \eta_0}{2\eta_0}\,a.`,
    reason: (
      <span>
        注意右端只依赖固定几何参数 <InlineMath>{String.raw`\eta_0, a`}</InlineMath>，与我们在单点处人为挑选的滤过指标{' '}
        <InlineMath>{String.raw`n`}</InlineMath> 毫无关系！
      </span>
    ),
  },
  {
    label: '第三步：单点固定线测试（Corollary 7.2）引爆无穷大滤过矛盾',
    claim: (
      <span>
        在单个基点处没有微分 Griffiths 横截性束缚！若存在非零代数 de Rham 向量{' '}
        <InlineMath>{String.raw`v \in U_{\mathrm{dR}}(\overline{\mathbb{Q}})`}</InlineMath> 满足周期配对消没{' '}
        <InlineMath>{String.raw`e(c_U^{-1} v) = 0`}</InlineMath>，则可强行给直线{' '}
        <InlineMath>{String.raw`\mathbb{C}v`}</InlineMath> 赋以任意巨大的滤过指标 <InlineMath>{String.raw`n`}</InlineMath>：
      </span>
    ),
    formula: String.raw`\frac{h(F'_b)}{q} \;\gtrsim\; \frac{n}{\dim U} \;\xrightarrow{n \to \infty}\; +\infty \;>\; \frac{3-\eta_0}{2\eta_0}a \quad (\text{矛盾！}).`,
    reason: (
      <span>
        因此不存在只在单点消没却不沿整条单值轨道消没的代数关系——任何关系必须被整个 <InlineMath>{String.raw`2`}</InlineMath>-进单值群平移不变地继承！
      </span>
    ),
  },
  {
    label: '第四步：降为 ℚ-代数群 G 并锁定周期超越次数下界（Theorem 7.3）',
    claim: (
      <span>
        结合实际轨道估计（<code>Theorem 6.1</code>），连通 <InlineMath>{String.raw`2`}</InlineMath>-进代数单值群在 Betti 坐标下必然下降为{' '}
        <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-代数群 <InlineMath>{String.raw`G`}</InlineMath>，且周期矩阵的逆{' '}
        <InlineMath>{String.raw`c_U^{-1}`}</InlineMath> 满足：
      </span>
    ),
    formula: String.raw`P(c_U^{-1}) = 0 \;\Longrightarrow\; P\!\left(g\,c_U^{-1}\right) = 0 \quad (\forall g\in G(\mathbb{C})), \qquad \operatorname{trdeg}_{\overline{\mathbb{Q}}}\overline{\mathbb{Q}}(c_U) \;\ge\; \dim G.`,
    reason: (
      <span>
        几何上，包含点 <InlineMath>{String.raw`c_U^{-1}`}</InlineMath> 的最小 <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath>-代数子簇必然包含整条{' '}
        <InlineMath>{String.raw`G(\mathbb{C})`}</InlineMath>-轨道，故其维数（即域扩张的超越次数）至少等于群维数{' '}
        <InlineMath>{String.raw`\dim G`}</InlineMath>！
      </span>
    ),
  },
];

export default function Chapter10() {
  return (
    <ChapterLayout chapterId="ch10">
      {/* Section 10.1 */}
      <Section
        id="ch10-sec1"
        number="10.1"
        title="经典超越数论与周期前置：超越次数、周期积分、单值群与多重 Zeta 值"
        subtitle="从大一线性代数与复积分出发，精确理解周期关系为何本质上是单值群对称性问题"
      >
        <PrerequisiteBox title="大一线性代数与复变函数衔接：代数无关、超越次数与围道积分">
          <p className="mb-2">
            复数 <InlineMath>{String.raw`\alpha \in \mathbb{C}`}</InlineMath> 称为<strong>代数数</strong>（记作{' '}
            <InlineMath>{String.raw`\alpha \in \overline{\mathbb{Q}}`}</InlineMath>），如果它满足某个非零有理系数多项式方程{' '}
            <InlineMath>{String.raw`P(\alpha) = 0`}</InlineMath>；否则称为<strong>超越数</strong>（如 Hermite 于 1873 年证{' '}
            <InlineMath>{String.raw`e`}</InlineMath> 超越、Lindemann 于 1882 年证 <InlineMath>{String.raw`\pi`}</InlineMath> 超越）。
          </p>
          <p className="mb-2">
            更一般地，一组复数 <InlineMath>{String.raw`\alpha_1, \dots, \alpha_m`}</InlineMath> 在域 <InlineMath>{String.raw`k`}</InlineMath>（通常取{' '}
            <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 或 <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath>）上<strong>代数独立</strong>，是指不存在非零多元多项式{' '}
            <InlineMath>{String.raw`P(X_1,\dots,X_m) \in k[X_1,\dots,X_m]`}</InlineMath> 使 <InlineMath>{String.raw`P(\alpha_1,\dots,\alpha_m) = 0`}</InlineMath>。扩张域{' '}
            <InlineMath>{String.raw`L/k`}</InlineMath> 中极大代数独立子集的基数称为<strong>超越次数</strong>，记作{' '}
            <InlineMath>{String.raw`\operatorname{trdeg}_k(L)`}</InlineMath>——它恰是线性代数中“维数”在多项式代数世界里的精确推广！
          </p>
        </PrerequisiteBox>

        <TheoremBox
          kind="definition"
          title="周期（Periods）与解析延拓的单值群（Monodromy）"
          source="Kontsevich–Zagier (2001) · 经典代数与超越数论"
          badge="classical"
        >
          <p className="mb-2">
            许多数学核心常数并非凭空出现，而是有理系数代数微分形式在代数不等式围成区域上的积分——称为<strong>周期（periods）</strong>：
          </p>
          <BlockMath>{String.raw`\pi = \iint_{x^2+y^2 \le 1} dx\,dy, \qquad \log \alpha = \int_1^\alpha \frac{du}{u}, \qquad \zeta(3) = \iiint_{0 < t_1 < t_2 < t_3 < 1} \frac{dt_1\,dt_2\,dt_3}{(1-t_1)\,t_2\,t_3}.`}</BlockMath>
          <p className="mt-2">
            当把积分路径放入复流形（例如穿孔复平面 <InlineMath>{String.raw`\mathbb{C}\setminus\{0\}`}</InlineMath>）中连续变形时，如果路径绕奇点{' '}
            <InlineMath>{String.raw`0`}</InlineMath> 多转 <InlineMath>{String.raw`k \in \mathbb{Z}`}</InlineMath> 圈，由 Cauchy 留数定理积分值会跳变{' '}
            <InlineMath>{String.raw`2\pi i k`}</InlineMath>：<InlineMath>{String.raw`\int_{\gamma_k} \frac{du}{u} = \operatorname{Log}(y) + 2\pi i k`}</InlineMath>。基本群{' '}
            <InlineMath>{String.raw`\pi_1`}</InlineMath> 的环路作用在周期向量空间上生成的线性变换群称为<strong>单值群（Monodromy Group）</strong>。
            <strong>Grothendieck 周期猜想</strong>预言：周期之间的全部代数关系完全由代数几何对称性决定，从而周期矩阵生成的域之超越次数应等于相应动机 Galois 群 / 单值群的维数！
          </p>
        </TheoremBox>

        <MonodromyPeriodsLab />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <TheoremBox
            kind="definition"
            title="Schanuel 猜想（指数函数超越性的总纲）"
            source="Schanuel (1960s) · Lang《Introduction to Transcendental Numbers》"
            badge="classical"
          >
            <p className="text-sm leading-relaxed mb-2">
              若复数 <InlineMath>{String.raw`z_1, \dots, z_m \in \mathbb{C}`}</InlineMath> 在{' '}
              <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上线性无关，则由它们及其指数生成的域扩张满足：
            </p>
            <BlockMath>{String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}\!\left(z_1, \dots, z_m, e^{z_1}, \dots, e^{z_m}\right) \;\ge\; m.`}</BlockMath>
            <p className="text-xs text-slate-600 mt-1">
              它一眼就能导出 <InlineMath>{String.raw`e`}</InlineMath> 与 <InlineMath>{String.raw`\pi`}</InlineMath> 代数独立、Lindemann–Weierstrass 定理、Baker 对数线性形式定性理论及四指数猜想，并经 Macintyre–Wilkie 定理推出 Tarski 关于实指数域{' '}
              <InlineMath>{String.raw`(\mathbb{R}, +, \cdot, \exp)`}</InlineMath> 一阶理论可判定性的世纪难题！
            </p>
          </TheoremBox>

          <TheoremBox
            kind="definition"
            title="多重 Zeta 值（MZV）、Hoffman 基与 Zagier 维数公式"
            source="Euler (1775), Zagier (1994), Hoffman (1997)"
            badge="classical"
          >
            <p className="text-sm leading-relaxed mb-2">
              对满足 <InlineMath>{String.raw`s_1 \ge 2,\, s_2,\dots,s_r \ge 1`}</InlineMath> 的整数元组，定义权重{' '}
              <InlineMath>{String.raw`w = s_1 + \dots + s_r`}</InlineMath> 的多重 Zeta 值：
            </p>
            <BlockMath>{String.raw`\zeta(s_1, \dots, s_r) = \sum_{n_1 > n_2 > \dots > n_r \ge 1} \frac{1}{n_1^{s_1} n_2^{s_2} \cdots n_r^{s_r}}.`}</BlockMath>
            <p className="text-xs text-slate-600 mt-1">
              由于迭代积分洗牌（shuffle）与级数重排（stuffle）恒等式（如 <InlineMath>{String.raw`\zeta(2,1) = \zeta(3)`}</InlineMath>），权重{' '}
              <InlineMath>{String.raw`w`}</InlineMath> 的 <InlineMath>{String.raw`2^{w-2}`}</InlineMath> 个容许值间存在大量有理线性关系。<strong>Zagier 猜想</strong>预言其{' '}
              <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-线性张成维数 <InlineMath>{String.raw`d_w`}</InlineMath> 满足生成函数{' '}
              <InlineMath>{String.raw`\sum_{w\ge 0} d_w t^w = (1 - t^2 - t^3)^{-1}`}</InlineMath>（Padovan 递推{' '}
              <InlineMath>{String.raw`d_w = d_{w-2} + d_{w-3}`}</InlineMath>），且 <strong>Hoffman 猜想</strong>预言全部仅含{' '}
              <InlineMath>{String.raw`\{2, 3\}`}</InlineMath> 的字恰好构成一组精确基！
            </p>
          </TheoremBox>
        </div>
      </Section>

      {/* Section 10.2 */}
      <Section
        id="ch10-sec2"
        number="10.2"
        title="分支 C 架构：Hodge 滤过零输运与周期单值群轨道界"
        subtitle="如何把偏振整 Hodge 结构变分装进二维张量网格，并由 Adelic Theorem A.1 推导出 Monodromy Theorem 7.3"
      >
        <p className="text-slate-700 leading-relaxed mb-4">
          前面第 8 章与第 9 章展示了 <code>Adelic Theorem A.1</code> 在解析数论与丢番图几何中的独立威力。现在进入第三条独立引擎——<strong>分支 C（Family 382）</strong>：它首次将古典代数几何的核心对象<strong>Hodge 滤过（Hodge Filtrations）</strong>完整编码进平面张量几何之中。
        </p>

        <ProofMap title="分支 C（Hodge 滤过、周期单值群与超越数论, Family 382）五步路线图" nodes={PERIOD_PROOF_NODES} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
            <h4 className="text-sm font-bold text-slate-900">1. 云度量（Cloud Metric）与二维 Hodge 网格</h4>
            <p>
              在 <code>Adelic §§B–F</code> 中，作者在枢纽 <InlineMath>{String.raw`(h,0)`}</InlineMath>（<InlineMath>{String.raw`h \to +\infty`}</InlineMath>）放置寄存器、在云腿{' '}
              <InlineMath>{String.raw`(0, t/\sqrt{B})`}</InlineMath> 放置“温度 <InlineMath>{String.raw`t`}</InlineMath>”读出端（
              <InlineMath>{String.raw`\lambda = B^{-1/2}`}</InlineMath>），由 <code>Adelic Theorem A.1</code> 的局部泛函{' '}
              <InlineMath>{String.raw`P_v`}</InlineMath> 减去导线价构造出完备 <strong><InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 云度量</strong>{' '}
              <InlineMath>{String.raw`d(A, C)`}</InlineMath>（<code>Theorem B.7</code>）。
            </p>
            <p>
              随后经复插值输运能量（<code>Theorem C.29</code>）、二进制双无限 Pad（<code>Def E.1</code>）、酉不变 Maxwell 态（<code>Theorem E.13</code>）以及{' '}
              <InlineMath>{String.raw`\Gamma(3)\backslash\mathbb{H}`}</InlineMath> 上的 <InlineMath>{String.raw`\theta`}</InlineMath> 函数激活态，组装出二维<strong>Hodge 网格</strong>{' '}
              <InlineMath>{String.raw`\{W_{ij}\}_{-N \le i,j \le N}`}</InlineMath>。
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
            <h4 className="text-sm font-bold text-slate-900">2. Griffiths 横截性零输运（Theorem G.12）与算术输运（Theorem H.1）</h4>
            <p>
              对穿孔双曲曲线 <InlineMath>{String.raw`C`}</InlineMath> 上任意零权偏振整 Hodge 结构变分（VHS）<InlineMath>{String.raw`\mathbb{V}_\mathbb{Z}`}</InlineMath>，在其标准正交 Hodge 标架的每个{' '}
              <InlineMath>{String.raw`(i,j)`}</InlineMath> 型向量上放置 <InlineMath>{String.raw`W_{ij}`}</InlineMath> 并取张量积（酉不变性保证与标架选取无关）。奇迹发生于 <strong>Griffiths 横截性</strong>：联络分解{' '}
              <InlineMath>{String.raw`\nabla = D_H + \theta + \theta^*`}</InlineMath> 中 Higgs 场{' '}
              <InlineMath>{String.raw`\theta: H^{i,j} \to H^{i-1,j+1}`}</InlineMath> 仅移动相邻格点，经相位平均杀掉所有交叉项，直接推出整个 VHS 场的输运能量趋零：
            </p>
            <BlockMath>{String.raw`J(y) \;\le\; o(r/k)\,\operatorname{area}(C) \qquad (\text{Theorem G.12}).`}</BlockMath>
            <p>
              再结合 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 四边形交换不等式（<code>Lemma H.6</code>）消去未知滤过{' '}
              <InlineMath>{String.raw`y`}</InlineMath>，导出跨复嵌入的<strong>算术输运比较定理（<code>Theorem H.1</code>）</strong>！
            </p>
          </div>
        </div>

        <GuidedProof
          title="分步推导：从 Adelic Theorem H.1 锁定周期单值群轨道界（Monodromy Theorem 7.3）"
          subtitle="观察“与截断阶 n 无关的平均阶上界”如何经单点固定线测试迫使多项式关系覆盖整条单值轨道"
          steps={MONODROMY_GUIDED_STEPS}
        />

        <Callout type="intuition" title="立竿见影的几何检验：无复乘椭圆曲线的四个周期独立性">
          <p className="text-sm leading-relaxed">
            对定义在 <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath> 上且无几何复乘（non-CM）的椭圆曲线{' '}
            <InlineMath>{String.raw`E`}</InlineMath>，经典 Serre 开像定理给出其 <InlineMath>{String.raw`2`}</InlineMath>-进 Galois 像在{' '}
            <InlineMath>{String.raw`\operatorname{GL}_2(\mathbb{Z}_2)`}</InlineMath> 中开，故下降后的 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-代数群为{' '}
            <InlineMath>{String.raw`G = \operatorname{GL}_2`}</InlineMath>（<InlineMath>{String.raw`\dim G = 4`}</InlineMath>）。直接代入{' '}
            <code>Monodromy Theorem 7.3</code> 立即得出{' '}
            <InlineMath>{String.raw`\operatorname{trdeg}_{\overline{\mathbb{Q}}}\overline{\mathbb{Q}}(\omega_1, \omega_2, \eta_1, \eta_2) \ge 4`}</InlineMath>——两个周期与两个拟周期四者联合代数独立（突破了经典 Chudnovsky 定理长期停留在超越次数{' '}
            <InlineMath>{String.raw`\ge 2`}</InlineMath> 的瓶颈）！
          </p>
        </Callout>
      </Section>

      {/* Section 10.3 */}
      <Section
        id="ch10-sec3"
        number="10.3"
        title="五大里程碑应用一览与交互推演"
        subtitle="将五类经典算术几何对象送入 Monodromy Theorem 7.3 与算术张量引擎，统一攻克世纪名题"
      >
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white my-4">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-800">
                <th className="py-3 px-3.5 font-bold w-[20%]">应用论文</th>
                <th className="py-3 px-3.5 font-bold w-[32%]">核心定理与推论</th>
                <th className="py-3 px-3.5 font-bold w-[48%]">送入 Monodromy / Adelic / Transfer 的关键构造</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 align-top">
              <tr>
                <td className="py-3 px-3.5 font-semibold text-slate-900">1. 复 Schanuel 猜想</td>
                <td className="py-3 px-3.5">
                  复 Schanuel 猜想；<InlineMath>{String.raw`e, \pi, \log\pi, e^\pi, \pi^e`}</InlineMath> 联合代数独立；强四指数；由 Macintyre–Wilkie 导出{' '}
                  <strong>Tarski 实指数域一阶理论可判定</strong>。
                </td>
                <td className="py-3 px-3.5">
                  将 <InlineMath>{String.raw`z_i = \int_1^{e^{z_i}} du/u`}</InlineMath> 编码为相对同调{' '}
                  <InlineMath>{String.raw`H_1(\mathbb{G}_m, \{1, y_i\}; \mathbb{Q})`}</InlineMath>（<InlineMath>{String.raw`1`}</InlineMath>-动机扩张），Kummer 理论定出{' '}
                  <InlineMath>{String.raw`2`}</InlineMath>-进单值群 <InlineMath>{String.raw`H \subset \mathbb{G}_m \ltimes \mathbb{G}_a^s`}</InlineMath>；超越端点在极小反例簇上结合 <code>Thm 6.1 + Prop 7.1</code> 证微分独立性（<code>Thm 1.5</code>）。
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-slate-900">2. 奇 Zeta 值与 MZV</td>
                <td className="py-3 px-3.5">
                  <InlineMath>{String.raw`\pi, \zeta(3), \zeta(5), \dots`}</InlineMath> 在{' '}
                  <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath> 上联合代数独立；Hoffman{' '}
                  <InlineMath>{String.raw`\{2,3\}`}</InlineMath>-字构成 MZV 精确基；<strong>Zagier 维数公式</strong>{' '}
                  <InlineMath>{String.raw`(1-t^2-t^3)^{-1}`}</InlineMath>。
                </td>
                <td className="py-3 px-3.5">
                  取 Deligne–Goncharov 截断幂零路径挠子 <InlineMath>{String.raw`M_N`}</InlineMath>（<InlineMath>{String.raw`\mathbb{P}^1\setminus\{0,1,\infty\}`}</InlineMath> 切基点路径），经 Beilinson 相对上同调与<strong>迭代仿射悬架</strong>{' '}
                  <InlineMath>{String.raw`u_i v_i = f_i`}</InlineMath> 嵌入光滑仿射簇普通上同调；由 Rost–Voevodsky 证 <InlineMath>{String.raw`2`}</InlineMath>-进 Galois 像稠密，直接调用 <code>Thm 7.3</code> + Brown 动机洗牌定理！
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-slate-900">3. Mumford–Tate 猜想</td>
                <td className="py-3 px-3.5">
                  数域上阿贝尔簇在<strong>全素数 <InlineMath>{String.raw`\ell`}</InlineMath></strong> 的 Mumford–Tate 猜想、<InlineMath>{String.raw`1`}</InlineMath>-动机情形、以及周期超越次数{' '}
                  <InlineMath>{String.raw`= \dim\operatorname{MT}(A)`}</InlineMath>。
                </td>
                <td className="py-3 px-3.5">
                  对 <InlineMath>{String.raw`U = \operatorname{End}(H_1)^{\oplus r}`}</InlineMath> 调用 <code>Thm 6.1</code> 将 <InlineMath>{String.raw`G_2`}</InlineMath> 降为{' '}
                  <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-群 <InlineMath>{String.raw`R`}</InlineMath>；再用经典 Siegel 模簇 Hecke 点插值证明{' '}
                  <InlineMath>{String.raw`\operatorname{MT}(A)`}</InlineMath> 正规化 <InlineMath>{String.raw`R^{\mathrm{der}}`}</InlineMath> 的每个{' '}
                  <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-单因子，经 Larsen–Pink 传遍一切素数 <InlineMath>{String.raw`\ell`}</InlineMath>。
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-slate-900">4. 全 p-进 Schanuel 猜想</td>
                <td className="py-3 px-3.5">
                  对全体素数 <InlineMath>{String.raw`p`}</InlineMath> 在 <InlineMath>{String.raw`p`}</InlineMath>-进指数收敛盘上的完整{' '}
                  <InlineMath>{String.raw`p`}</InlineMath>-进 Schanuel 猜想、指数图交局部维数公式与满秩点有限性。
                </td>
                <td className="py-3 px-3.5">
                  先承接无环前置 <code>Leopoldt Thm 1.1</code>（纯 <code>Transfer</code> 证明！）排除全代数端点；用{' '}
                  <InlineMath>{String.raw`L^m`}</InlineMath> 次根 Kummer 标记（<InlineMath>{String.raw`p=2`}</InlineMath> 时借高斯割公式换底{' '}
                  <InlineMath>{String.raw`L=5`}</InlineMath>）建立<strong>复-到-<InlineMath>{String.raw`p`}</InlineMath>-进双通道比较</strong>与多重对数弧输运，导出双通道核长矛盾！
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-slate-900">5. 有效一致 Zilber–Pink</td>
                <td className="py-3 px-3.5">
                  复混合 Shimura 簇最优子簇总次数可计算界 <InlineMath>{String.raw`F_S(d)`}</InlineMath>、一致 Manin–Mumford、
                  <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath> 上最优子簇与特异闭包列表算法（Lean 归档于 Family 383）。
                </td>
                <td className="py-3 px-3.5">
                  用自嵌入万能纤维幂族将复子簇归约至单个 <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath>-簇；把 <code>Adelic + Monodromy</code> 扩展至非定常伴随变分，以 <strong>Koszul 反对易子</strong>将移动方程{' '}
                  <InlineMath>{String.raw`P=0`}</InlineMath> 乘入喷射而不破坏横截性，证有限精度周期淹没导出维数界{' '}
                  <InlineMath>{String.raw`\delta(Y) \le \delta(Z)`}</InlineMath>。
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <SchanuelZagierLab />
      </Section>

      {/* Section 10.4: Grand Synthesis & Epistemic Boundary Dashboard */}
      <Section
        id="ch10-sec4"
        number="10.4"
        title="全书总览与认知边界仪表盘（第 1–10 章全景综合）"
        subtitle="提炼贯穿整套理论的四条统一数学原理，并完整核对四大结果家族的 Lean 4 Comparator 形式化边界"
      >
        <h3 className="text-base font-bold text-slate-900 mb-3">
          一、贯穿第 1–10 章的四条统一数学原理
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-7">
          <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-1.5">
            <div className="text-xs font-bold text-blue-800">原理 01 · 多体几何成本取代二体矩阵秩</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              经典复杂性与数论长期困守于二体切分秩与标量高度。Strassen 谱泛函赋予位置集合以欧氏结构后，三点及以上共享信息的<strong>平均宽度 / 半周长律</strong>与<strong>普通和次可加性</strong>（Eq. 2.3）形成了刚性多体不变量——既能分离 Valiant 算术层次、锁死{' '}
              <InlineMath>{String.raw`\omega = 9/4`}</InlineMath>，也能在数论中对 Galois 共轭域迹求和而不损失几何下界。
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-1.5">
            <div className="text-xs font-bold text-emerald-800">原理 02 · CAT(0) 非正曲率是一切刚性的几何源头</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              从整系数自由费米子交叉强迫所有完备谱空间满足 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 中点不等式，到超立方体排除驱动端口图压缩，再到 ERH 中随机置换迫使两页平面等距展开成整条带（<code>Theorem 16.1</code>），以及 Hodge 比较中四边形交换不等式把未知滤过消元（<code>Lemma H.6</code>），底层反复收割着非正曲率的测地唯一性与分裂刚性。
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-1.5">
            <div className="text-xs font-bold text-amber-800">原理 03 · 阿代尔张量乘积公式打通“分析—算术—代数”</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              <code>Adelic Theorem A.1</code> 把标量乘积公式升级为平面张量的全局-局部不等式，使无穷处的阿基米德复杂度与有限素数处的同余/剩域张量价能在同一把天平上直接对账，随后干净分叉为三条彼此独立的引擎：Dwork 素数超额（ERH）、Witt 射流与四点梯形（ABC/Vojta）、以及 Griffiths 零输运与单值群（Periods）。
            </p>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-1.5">
            <div className="text-xs font-bold text-rose-800">原理 04 · 无限算术压成有限比特带上的张量电路容量比较</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              无论是 ERH 把 <InlineMath>{String.raw`A = \lfloor\sqrt{\log m}\rfloor`}</InlineMath> 个额外{' '}
              <InlineMath>{String.raw`q`}</InlineMath>-进位藏入中心标记张量，还是 ABC/Vojta 在四点梯形上叠加特异位置张量{' '}
              <InlineMath>{String.raw`X_m`}</InlineMath>，抑或是 Monodromy 把滤过平均阶编码进双尺度有限带格点大小，整套范式共享同一种精确逻辑：将数论反例翻译为“信息容量超额的张量网络”，再由阿代尔几何价格定律判处矛盾。
            </p>
          </div>
        </div>

        <h3 className="text-base font-bold text-slate-900 mb-3">
          二、Families 379, 382, 383, 384：Lean 4 Comparator 已检范围 vs 未形式化边界总览
        </h3>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white mb-5">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-800">
                <th className="py-2.5 px-3 font-bold w-[10%]">家族</th>
                <th className="py-2.5 px-3 font-bold w-[16%]">对应章节与主题</th>
                <th className="py-2.5 px-3 font-bold w-[40%]">Lean 4 Comparator 已验证顶层陈述</th>
                <th className="py-2.5 px-3 font-bold w-[34%]">官方 Lean 文档注明的未形式化 / 开放边界</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 align-top">
              <tr>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-800">379</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">
                  第 4–5 章<br />欧氏张量几何与复杂度
                </td>
                <td className="py-2.5 px-3 leading-relaxed">
                  有限维欧氏平均宽度律；<InlineMath>{String.raw`\mathrm{VF} \subsetneq \mathrm{VBP} \subsetneq \mathrm{VP} \subsetneq \mathrm{VNP}`}</InlineMath>；哈密顿圈与积和式超多项式下界；精确矩阵乘法指数{' '}
                  <InlineMath>{String.raw`\omega = 9/4`}</InlineMath>、对偶指数 <InlineMath>{String.raw`\alpha = 1/2`}</InlineMath> 与矩形公式；FFT 与 Weak ETH 下整数乘法对数指数{' '}
                  <InlineMath>{String.raw`1/2`}</InlineMath>；向日葵指数界 <InlineMath>{String.raw`C_r^k`}</InlineMath>。
                </td>
                <td className="py-2.5 px-3 leading-relaxed text-amber-950 bg-amber-50/35">
                  无穷维实 Hilbert 空间扩张；网格显式界 <InlineMath>{String.raw`n^{\Omega((\log n)^{1/12})}`}</InlineMath>；哈密顿圈{' '}
                  <InlineMath>{String.raw`\exp(c(\log N)^2/(\log\log N)^2)`}</InlineMath> 界；多项式乘法下界、整数除法/开方界；有限尺寸{' '}
                  <InlineMath>{String.raw`\lceil n^{9/4}/2\rceil`}</InlineMath> 门下界；向日葵显式底数{' '}
                  <InlineMath>{String.raw`\log B_r`}</InlineMath> 公式（<code>379.md</code>）。
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">382</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">
                  第 7 &amp; 10 章<br />超越数论与周期
                </td>
                <td className="py-2.5 px-3 leading-relaxed">
                  复与 <InlineMath>{String.raw`p`}</InlineMath>-进 Schanuel 猜想；<InlineMath>{String.raw`e, \pi`}</InlineMath> 代数独立与{' '}
                  <InlineMath>{String.raw`e^e, 2^e`}</InlineMath> 超越；复与 <InlineMath>{String.raw`p`}</InlineMath>-进四指数；复与{' '}
                  <InlineMath>{String.raw`p`}</InlineMath>-进对数代数独立；Leopoldt 与 Gross–Kuz&apos;min；<InlineMath>{String.raw`\pi, \zeta(3), \zeta(5), \dots`}</InlineMath> 独立；Hoffman 基与 Zagier 公式；曲线周期无理指数 2 与子空间定理。
                </td>
                <td className="py-2.5 px-3 leading-relaxed text-amber-950 bg-amber-50/35">
                  一般张量界；Hodge 滤过阿代尔比较定理；周期关系的单值群轨道定理；阿贝尔簇 Mumford–Tate 猜想；实指数域一阶理论可判定性；Gross 领项公式；<InlineMath>{String.raw`p`}</InlineMath>-进指数图局部维数公式（<code>382.md</code>）。
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono font-bold text-amber-800">383</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">
                  第 9 章<br />ABC、Vojta 与 Zilber–Pink
                </td>
                <td className="py-2.5 px-3 leading-relaxed">
                  经典与显式有效 <InlineMath>{String.raw`abc`}</InlineMath>（含原始递归计算所有极大三元组与精确 <InlineMath>{String.raw`K_\varepsilon^q`}</InlineMath>）；数域与高维{' '}
                  <InlineMath>{String.raw`abc`}</InlineMath> 及四项最小闭例外算法；有界次数与相对截断 Vojta（含系数 1）；Lang 几何猜想与强 Bombieri–Lang 有限性；混合 Shimura 簇有效 Zilber–Pink 列表算法。
                </td>
                <td className="py-2.5 px-3 leading-relaxed text-amber-950 bg-amber-50/35">
                  亏格 <InlineMath>{String.raw`g \ge 2`}</InlineMath> 曲线仅依赖亏格与数域 <InlineMath>{String.raw`(g, K)`}</InlineMath> 的一致有理点数上界（论文经 Caporaso–Harris–Mazur 导出，但未纳入 Lean 有限性陈述；<code>383.md</code>）。
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono font-bold text-rose-800">384</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">
                  第 8 章<br />推广黎曼猜想（ERH）
                </td>
                <td className="py-2.5 px-3 leading-relaxed">
                  全体数域 Dedekind <InlineMath>{String.raw`\zeta_K(s)`}</InlineMath> 的 ERH；经典 RH；本原 Dirichlet 特征的 GRH；有限阶 Hecke{' '}
                  <InlineMath>{String.raw`L`}</InlineMath>-函数在开带内的全纯性与零点位置；Artin <InlineMath>{String.raw`L`}</InlineMath>-函数在开带内的零点与极点均位于{' '}
                  <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath>。
                </td>
                <td className="py-2.5 px-3 leading-relaxed text-amber-950 bg-amber-50/35">
                  论文与 Lean 均明确不排除 Artin <InlineMath>{String.raw`L`}</InlineMath>-函数恰好在临界线{' '}
                  <InlineMath>{String.raw`\Re s = 1/2`}</InlineMath> 上存在极点（Artin 全纯猜想在临界线上仍开放；<code>384.md</code>）。
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <Callout type="warning" title="严谨的科学认知定位：原始前沿研究数据与独立同行评议">
          <p className="text-sm leading-relaxed">
            本教材完整忠实呈现了 <code>openai/math</code> 仓库中 2026 年 11–12 月发布的欧氏与算术张量几何理论架构。按照该仓库 <code>README.md</code> 与 <code>lean/docs/</code> 的如实说明：上述手稿由 AI 模型生成，属于<strong>原始前沿研究数据（raw research data）</strong>。尽管四个家族的核心顶层结论已经在 Lean 4 Comparator 基准中通过了逾 21 万个形式化文件的机器核查，但上表右侧明确列出的若干中层核心桥梁与推论尚未完成 Lean 形式化，且整套预印本陈述、定义兼容性与形式化公理审计均仍有待全球数学共同体的长期、独立同行评议。作为学习者，我们既要深入欣赏其惊艳的数学结构统一性，也要始终保持严谨的科学审慎态度。
          </p>
        </Callout>
      </Section>

      {/* Section 10.5 */}
      <Section
        id="ch10-sec5"
        number="10.5"
        title="本章练习与全书结语"
        subtitle="亲手实践 Schanuel 推演、Padovan 维数与单值群轨道维数检验"
      >
        <div className="space-y-4">
          <ExerciseCard
            id="ex-10-1"
            number={1}
            difficulty="basic"
            title="Schanuel 猜想的严格 ℚ-秩检验与代数独立性推演"
            prompt={
              <p>
                假定复 Schanuel 猜想成立，分别对元组 <InlineMath>{String.raw`(1, e)`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`(i\pi, \log 2, \pi \log 2)`}</InlineMath> 完成两步严格证明：
                (1) 说明为何每组输入数在 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上线性无关；
                (2) 写出对应的指数像、生成域及其导出的代数独立性结论。
              </p>
            }
            hint={
              <p>
                利用已知的经典事实：<InlineMath>{String.raw`e`}</InlineMath> 与 <InlineMath>{String.raw`\pi`}</InlineMath> 均为无理数，且{' '}
                <InlineMath>{String.raw`\log 2 \neq 0`}</InlineMath> 为实数而 <InlineMath>{String.raw`i\pi`}</InlineMath> 为纯虚数。
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  <strong>1. 元组 <InlineMath>{String.raw`(1, e)`}</InlineMath>：</strong>
                  若 <InlineMath>{String.raw`a\cdot 1 + b\cdot e = 0`}</InlineMath>（<InlineMath>{String.raw`a, b \in \mathbb{Q}`}</InlineMath>）且{' '}
                  <InlineMath>{String.raw`b \neq 0`}</InlineMath>，则 <InlineMath>{String.raw`e = -a/b \in \mathbb{Q}`}</InlineMath>，与{' '}
                  <InlineMath>{String.raw`e`}</InlineMath> 无理矛盾；故 <InlineMath>{String.raw`a = b = 0`}</InlineMath>，<InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-秩为 2。
                  指数像为 <InlineMath>{String.raw`(e, e^e)`}</InlineMath>，生成域为{' '}
                  <InlineMath>{String.raw`\mathbb{Q}(1, e, e, e^e) = \mathbb{Q}(e, e^e)`}</InlineMath>。由 Schanuel 猜想得{' '}
                  <InlineMath>{String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(e, e^e) \ge 2`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`e`}</InlineMath> 与 <InlineMath>{String.raw`e^e`}</InlineMath> 在 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath> 上代数独立。
                </p>
                <p>
                  <strong>2. 元组 <InlineMath>{String.raw`(i\pi, \log 2, \pi\log 2)`}</InlineMath>：</strong>
                  设 <InlineMath>{String.raw`a(i\pi) + b\log 2 + c(\pi\log 2) = 0`}</InlineMath>（<InlineMath>{String.raw`a,b,c \in \mathbb{Q}`}</InlineMath>）。取虚部得{' '}
                  <InlineMath>{String.raw`a\pi = 0 \implies a = 0`}</InlineMath>；对实部同除以 <InlineMath>{String.raw`\log 2 \neq 0`}</InlineMath> 得{' '}
                  <InlineMath>{String.raw`b + c\pi = 0`}</InlineMath>，由 <InlineMath>{String.raw`\pi`}</InlineMath> 无理得 <InlineMath>{String.raw`b = c = 0`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-秩为 3。指数像为{' '}
                  <InlineMath>{String.raw`(-1, 2, 2^\pi)`}</InlineMath>，生成域（添入代数数 <InlineMath>{String.raw`i`}</InlineMath> 后）为{' '}
                  <InlineMath>{String.raw`\mathbb{Q}(i, \pi, \log 2, 2^\pi)`}</InlineMath>。由 Schanuel 界得{' '}
                  <InlineMath>{String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(\pi, \log 2, 2^\pi) \ge 3`}</InlineMath>，故三者代数独立！
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-10-2"
            number={2}
            difficulty="intermediate"
            title="计算权重 w = 9 的 Zagier 维数与完整 Hoffman {2,3}-基"
            prompt={
              <p>
                由生成函数 <InlineMath>{String.raw`\sum_{w\ge 0} d_w t^w = \frac{1}{1 - t^2 - t^3}`}</InlineMath> 推导递推关系{' '}
                <InlineMath>{String.raw`d_w = d_{w-2} + d_{w-3}`}</InlineMath>（<InlineMath>{String.raw`w \ge 3`}</InlineMath>），逐项算出{' '}
                <InlineMath>{String.raw`d_0`}</InlineMath> 至 <InlineMath>{String.raw`d_9`}</InlineMath>，并完整写出权重{' '}
                <InlineMath>{String.raw`w = 9`}</InlineMath> 的全部 Hoffman <InlineMath>{String.raw`\{2,3\}`}</InlineMath>-基元素，核对两者是否完全一致。
              </p>
            }
            hint={
              <p>
                将 <InlineMath>{String.raw`(1 - t^2 - t^3)\sum_{w\ge 0} d_w t^w = 1`}</InlineMath> 按 <InlineMath>{String.raw`t^w`}</InlineMath> 比较系数；权重 9 的{' '}
                <InlineMath>{String.raw`\{2,3\}`}</InlineMath>-分拆只能包含 3 个 3，或者 1 个 3 配 3 个 2！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  由 <InlineMath>{String.raw`(1 - t^2 - t^3)\sum_{w\ge 0} d_w t^w = 1`}</InlineMath> 比较系数得初值{' '}
                  <InlineMath>{String.raw`d_0 = 1,\ d_1 = 0,\ d_2 = 1`}</InlineMath> 及递推{' '}
                  <InlineMath>{String.raw`d_w = d_{w-2} + d_{w-3}`}</InlineMath>（<InlineMath>{String.raw`w \ge 3`}</InlineMath>）。依次计算：
                </p>
                <BlockMath>{String.raw`d_0=1,\ d_1=0,\ d_2=1,\ d_3=1,\ d_4=1,\ d_5=2,\ d_6=2,\ d_7=3,\ d_8=4,\ d_9 = d_7 + d_6 = 3 + 2 = 5.`}</BlockMath>
                <p>
                  枚举所有元素取自 <InlineMath>{String.raw`\{2,3\}`}</InlineMath> 且和为 <InlineMath>{String.raw`9`}</InlineMath> 的有序字：
                  (a) 含三个 3：<InlineMath>{String.raw`\zeta(3,3,3)`}</InlineMath>（1 个）；
                  (b) 含一个 3 与三个 2：<InlineMath>{String.raw`\zeta(3,2,2,2),\ \zeta(2,3,2,2),\ \zeta(2,2,3,2),\ \zeta(2,2,2,3)`}</InlineMath>（4 个）。
                  总计恰好 <InlineMath>{String.raw`1 + 4 = 5 = d_9`}</InlineMath> 个基字，而全部容许 MZV 字共有{' '}
                  <InlineMath>{String.raw`2^{9-2} = 128`}</InlineMath> 个——代数关系将维数从 128 压缩到了 5！
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-10-3"
            number={3}
            difficulty="challenge"
            title="周期单值群轨道界与 Lean 形式化认知边界辨析"
            prompt={
              <p>
                设 <InlineMath>{String.raw`E`}</InlineMath> 为定义在 <InlineMath>{String.raw`\overline{\mathbb{Q}}`}</InlineMath> 上的椭圆曲线，其第一同调的周期与拟周期构成{' '}
                <InlineMath>{String.raw`2\times 2`}</InlineMath> 周期矩阵 <InlineMath>{String.raw`c_U`}</InlineMath>（含 Legendre 关系{' '}
                <InlineMath>{String.raw`\det c_U = 2\pi i`}</InlineMath>）。
                (1) 若 <InlineMath>{String.raw`E`}</InlineMath> 有复乘（CM，如 <InlineMath>{String.raw`y^2 = x^3 - x`}</InlineMath>），其 Mumford–Tate 群（也是{' '}
                <InlineMath>{String.raw`2`}</InlineMath>-进单值群降下的 <InlineMath>{String.raw`\mathbb{Q}`}</InlineMath>-群 <InlineMath>{String.raw`G`}</InlineMath>）为 2 维环面，对比无复乘（<InlineMath>{String.raw`G = \operatorname{GL}_2`}</InlineMath>）情形，<code>Monodromy Theorem 7.3</code> 分别预测怎样的周期超越次数？
                (2) 对照 <code>382.md</code>，说明该单值群定理与 Mumford–Tate 猜想本身目前是否包含在 Lean Comparator 基准中。
              </p>
            }
            hint={
              <p>
                无复乘时 <InlineMath>{String.raw`\dim\operatorname{GL}_2 = 4`}</InlineMath>，有复乘时环面维数为 2（对应 <InlineMath>{String.raw`\omega_2 = \tau \omega_1`}</InlineMath> 中{' '}
                <InlineMath>{String.raw`\tau`}</InlineMath> 为二次代数数，且拟周期可由周期与 <InlineMath>{String.raw`\pi`}</InlineMath> 代数表出）；同时回查 10.4 节 Family 382 表格！
              </p>
            }
            solution={
              <div className="space-y-2">
                <p>
                  (1) <code>Monodromy Theorem 7.3</code> 给出{' '}
                  <InlineMath>{String.raw`\operatorname{trdeg}_{\overline{\mathbb{Q}}}\overline{\mathbb{Q}}(c_U) \ge \dim G`}</InlineMath>（并与经典上界{' '}
                  <InlineMath>{String.raw`\le \dim\operatorname{MT}(E)`}</InlineMath> 吻合）：
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>无复乘（non-CM）</strong>：<InlineMath>{String.raw`G = \operatorname{GL}_2`}</InlineMath>，<InlineMath>{String.raw`\dim G = 4`}</InlineMath>，故四个周期与拟周期{' '}
                    <InlineMath>{String.raw`\omega_1, \omega_2, \eta_1, \eta_2`}</InlineMath> 的超越次数为 <strong>4</strong>（彼此无任何代数关系）。
                  </li>
                  <li>
                    <strong>有复乘（CM）</strong>：<InlineMath>{String.raw`G`}</InlineMath> 为 2 维代数环面，<InlineMath>{String.raw`\dim G = 2`}</InlineMath>，预测超越次数为 <strong>2</strong>（实际上恰由基本周期{' '}
                    <InlineMath>{String.raw`\omega_1`}</InlineMath> 与 <InlineMath>{String.raw`\pi`}</InlineMath> 生成，这与 Chudnovsky 经典定理完全一致！）。
                  </li>
                </ul>
                <p>
                  (2) 根据 <code>382.md</code> 的明确说明：Lean 4 Comparator 已经形式化了复与 <InlineMath>{String.raw`p`}</InlineMath>-进 Schanuel、奇 Zeta 值独立、Hoffman 基、Zagier 公式、Leopoldt 以及曲线周期无理指数 2 等具体超越结论，但<strong>并未</strong>将一般张量界、Hodge 滤过阿代尔比较、单值群周期轨道定理（<code>Theorem 7.3</code>）以及阿贝尔簇 Mumford–Tate 猜想本身纳入 Comparator 顶层声明之中。
                </p>
              </div>
            }
          />
        </div>

        <ChapterTakeaway
          points={[
            '周期是代数微分形式在代数区域上的积分，其解析延拓产生单值群；Grothendieck 周期猜想的本质是将周期的代数独立性归结为单值群维数。',
            '分支 C（Family 382）经由 CAT(0) 云度量、二维 Hodge 网格与 Griffiths 横截性零输运（Theorem G.12）搭建出算术输运比较（Theorem H.1），再通过双尺度滤过态与固定线测试锁定 Monodromy Theorem 7.3。',
            '将不同算术几何对象送入单值群轨道引擎，统一产出复与 p-进 Schanuel 猜想、奇 Zeta 值代数独立与 Zagier MZV 公式、Mumford–Tate 猜想及有效一致 Zilber–Pink。',
            '回顾全书十章：多体平均宽度、CAT(0) 非正曲率、阿代尔张量乘积公式与有限带信息容量比较构成统一主脉；与此同时，严格区分经典定理、Lean Comparator 已检陈述与未形式化研究边界，是阅读当代前沿数学的根本素养。',
          ]}
          nextHint="恭喜你完成全部十章的学习！你可以随时返回首页交互式依赖总图回顾各章脉络，或在术语与符号表（Glossary）中按主题速查全部核心概念。"
        />
      </Section>
    </ChapterLayout>
  );
}
