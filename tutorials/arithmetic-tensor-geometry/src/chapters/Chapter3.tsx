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
import { SupportCauchyLab, Cat0ComparisonLab } from '../labs/ConvexCat0Lab';

const CAUCHY_PROOF_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：将二维标准高斯期望写作极坐标二重积分',
    claim: (
      <>
        设 <InlineMath>{String.raw`K \subset \mathbb{R}^2`}</InlineMath> 为非空紧凸集，
        <InlineMath>{String.raw`g = (g_1, g_2) \sim \mathcal{N}(0, I_2)`}</InlineMath> 为二维标准正态随机向量，密度为{' '}
        <InlineMath>{String.raw`\frac{1}{2\pi} e^{-(x^2+y^2)/2}`}</InlineMath>。作极坐标代换{' '}
        <InlineMath>{String.raw`x = r\cos\theta,\; y = r\sin\theta`}</InlineMath>（<InlineMath>{String.raw`dx\,dy = r\,dr\,d\theta`}</InlineMath>）。
      </>
    ),
    formula: String.raw`W(K) = \sqrt{2\pi}\,\mathbb{E}\bigl[h_K(g)\bigr] = \sqrt{2\pi}\int_0^{2\pi}\!\int_0^\infty h_K(r\,u_\theta)\,\frac{1}{2\pi}e^{-r^2/2}\,r\,dr\,d\theta,`,
    reason: (
      <>
        其中 <InlineMath>{String.raw`u_\theta = (\cos\theta, \sin\theta)`}</InlineMath> 是极角 <InlineMath>{String.raw`\theta`}</InlineMath> 方向的单位向量。
      </>
    ),
  },
  {
    label: '步骤 2：利用支撑函数的正 1-齐次性分离径向与角向积分',
    claim: (
      <>
        因为 <InlineMath>{String.raw`h_K(r u_\theta) = r\, h_K(u_\theta)`}</InlineMath>（<InlineMath>{String.raw`r \ge 0`}</InlineMath>），
        二重积分立刻因式分解为两个独立的一元积分之积。
      </>
    ),
    formula: String.raw`W(K) = \frac{\sqrt{2\pi}}{2\pi}\left(\int_0^\infty r^2 e^{-r^2/2}\,dr\right)\left(\int_0^{2\pi} h_K(u_\theta)\,d\theta\right).`,
    reason: (
      <>
        这一分离把「高斯半径分布」与「凸体在单位圆周上的几何轮廓」完全解耦！
      </>
    ),
  },
  {
    label: '步骤 3：用分部积分精确算出径向常数，合并系数恰好等于 1/2',
    claim: (
      <>
        对 <InlineMath>{String.raw`\int_0^\infty r \cdot (r e^{-r^2/2})\,dr`}</InlineMath> 作一次分部积分，并代入高斯积分{' '}
        <InlineMath>{String.raw`\int_0^\infty e^{-r^2/2}\,dr = \sqrt{\pi/2}`}</InlineMath>。
      </>
    ),
    formula: String.raw`\int_0^\infty r^2 e^{-r^2/2}\,dr = \Bigl[-r\,e^{-r^2/2}\Bigr]_0^\infty + \int_0^\infty e^{-r^2/2}\,dr = \sqrt{\frac{\pi}{2}}, \qquad \frac{\sqrt{2\pi}}{2\pi}\cdot\sqrt{\frac{\pi}{2}} = \frac{\pi}{2\pi} = \frac{1}{2}.`,
    reason: (
      <>
        令人愉悦的抵消！定义中看似神秘的归一化系数 <InlineMath>{String.raw`\sqrt{2\pi}`}</InlineMath>，恰好在这里化简为简洁的{' '}
        <InlineMath>{String.raw`\frac{1}{2}`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 4：将角向区间 [0, 2π] 对折为 [0, π]，引入方向宽度 w_K(θ)',
    claim: (
      <>
        将积分区间拆分为 <InlineMath>{String.raw`[0, \pi]`}</InlineMath> 与 <InlineMath>{String.raw`[\pi, 2\pi]`}</InlineMath>，在后一段令{' '}
        <InlineMath>{String.raw`\theta' = \theta - \pi`}</InlineMath>（此时 <InlineMath>{String.raw`u_{\theta'+\pi} = -u_{\theta'}`}</InlineMath>）。
      </>
    ),
    formula: String.raw`W(K) = \frac{1}{2}\int_0^\pi \bigl(h_K(u_\theta) + h_K(-u_\theta)\bigr)\,d\theta = \frac{1}{2}\int_0^\pi w_K(\theta)\,d\theta.`,
    reason: (
      <>
        因为 <InlineMath>{String.raw`w_K(\theta) = h_K(u_\theta) + h_K(-u_\theta)`}</InlineMath> 正是 <InlineMath>{String.raw`K`}</InlineMath> 沿方向{' '}
        <InlineMath>{String.raw`u_\theta`}</InlineMath> 的一维正交投影线段长度（即该方向的宽度）。
      </>
    ),
  },
  {
    label: '步骤 5：对凸多边形边界做投影双重覆盖计数，得出半周长等式',
    claim: (
      <>
        设 <InlineMath>{String.raw`K`}</InlineMath> 是具有边向量 <InlineMath>{String.raw`e_1,\dots,e_m`}</InlineMath>（边长{' '}
        <InlineMath>{String.raw`\ell_j = \|e_j\|`}</InlineMath>）的凸多边形。对几乎所有方向 <InlineMath>{String.raw`u_\theta`}</InlineMath>，
        投影区间的每个内点恰好被凸多边形的「上边界」与「下边界」各覆盖一次！
      </>
    ),
    formula: String.raw`w_K(\theta) = \frac{1}{2}\sum_{j=1}^m |\langle u_\theta, e_j\rangle| \quad \Longrightarrow \quad W(K) = \frac{1}{4}\sum_{j=1}^m \ell_j \underbrace{\int_0^\pi |\cos(\theta - \alpha_j)|\,d\theta}_{=\, 2} = \frac{1}{2}\sum_{j=1}^m \ell_j = \frac{1}{2}\operatorname{Per}(K).`,
    reason: (
      <>
        对任意角度 <InlineMath>{String.raw`\alpha_j`}</InlineMath>，由周期性 <InlineMath>{String.raw`\int_0^\pi |\cos(\theta-\alpha_j)|\,d\theta = \int_0^\pi |\cos t|\,dt = 2`}</InlineMath>。
        退化情形（线段 <InlineMath>{String.raw`[p,q]`}</InlineMath> 视作两条重合边，周长 <InlineMath>{String.raw`2\|p-q\|`}</InlineMath>）同样精确给出{' '}
        <InlineMath>{String.raw`W([p,q]) = \|p-q\|`}</InlineMath>！
      </>
    ),
  },
];

const QUAD_PROOF_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1：对角线 AC 的中点 m 分别向 B 与 D 施加 CAT(0) 中点平方不等式',
    claim: (
      <>
        设 <InlineMath>{String.raw`A, B, C, D`}</InlineMath> 是 CAT(0) 空间 <InlineMath>{String.raw`(X, d)`}</InlineMath> 中任意四点，
        取测地线段 <InlineMath>{String.raw`[A, C]`}</InlineMath> 的中点 <InlineMath>{String.raw`m = [A, C]_{1/2}`}</InlineMath>。
      </>
    ),
    formula: String.raw`\begin{aligned}
d(B, A)^2 + d(B, C)^2 &\ge 2\,d(B, m)^2 + \tfrac{1}{2}\,d(A, C)^2, \\
d(D, A)^2 + d(D, C)^2 &\ge 2\,d(D, m)^2 + \tfrac{1}{2}\,d(A, C)^2.
\end{aligned}`,
    reason: (
      <>
        直接分别对三角形 <InlineMath>{String.raw`\triangle BAC`}</InlineMath> 与 <InlineMath>{String.raw`\triangle DAC`}</InlineMath> 代入 CAT(0) 中点平方不等式（<code>Euclidean Eq. 4.3</code>）。
      </>
    ),
  },
  {
    label: '步骤 2：将两条不等式直接相加',
    claim: (
      <>
        左边恰好凑出四边形全部四条边长的平方和，右边含有一倍对角线 <InlineMath>{String.raw`d(A,C)^2`}</InlineMath>。
      </>
    ),
    formula: String.raw`d(A,B)^2 + d(B,C)^2 + d(C,D)^2 + d(D,A)^2 \;\ge\; d(A,C)^2 + 2\bigl(d(B,m)^2 + d(m,D)^2\bigr).`,
    reason: (
      <>
        整理对称项 <InlineMath>{String.raw`d(B,A)=d(A,B)`}</InlineMath>、<InlineMath>{String.raw`d(D,C)=d(C,D)`}</InlineMath> 即可。
      </>
    ),
  },
  {
    label: '步骤 3：用三角不等式与初等均值不等式消去中点 m',
    claim: (
      <>
        由三角不等式 <InlineMath>{String.raw`d(B,D) \le d(B,m) + d(m,D)`}</InlineMath> 及{' '}
        <InlineMath>{String.raw`(u+v)^2 \le 2(u^2+v^2)`}</InlineMath>：
      </>
    ),
    formula: String.raw`d(B, D)^2 \;\le\; \bigl(d(B,m) + d(m,D)\bigr)^2 \;\le\; 2\bigl(d(B,m)^2 + d(m,D)^2\bigr).`,
    reason: (
      <>
        当且仅当 <InlineMath>{String.raw`m`}</InlineMath> 同时位于 <InlineMath>{String.raw`[B,D]`}</InlineMath> 上且 <InlineMath>{String.raw`d(B,m)=d(m,D)`}</InlineMath>（即{' '}
        <InlineMath>{String.raw`m`}</InlineMath> 也是对角线 <InlineMath>{String.raw`BD`}</InlineMath> 的中点）时取等号！
      </>
    ),
  },
  {
    label: '步骤 4：合并得出四点四边形不等式（Euclidean Eq. 4.5）',
    claim: (
      <>
        将步骤 3 代入步骤 2，立刻得到完全不涉及中点 <InlineMath>{String.raw`m`}</InlineMath> 的纯距离判据：
      </>
    ),
    formula: String.raw`d(A, C)^2 + d(B, D)^2 \;\le\; d(A, B)^2 + d(B, C)^2 + d(C, D)^2 + d(D, A)^2.`,
    reason: (
      <>
        在欧氏空间中，它化为 <InlineMath>{String.raw`\|A-C\|^2+\|B-D\|^2 = \|A-B\|^2+\|B-C\|^2+\|C-D\|^2+\|D-A\|^2 - 4\|m_{AC}-m_{BD}\|^2`}</InlineMath>；
        而在一般 CAT(0) 空间中，取等号强迫四点共构成一个精确的欧氏平行四边形（见第 4 章矩形填充论证）。
      </>
    ),
  },
];

export default function Chapter3() {
  return (
    <ChapterLayout chapterId="ch3">
      <PrerequisiteBox
        title="大一多元微积分、概率与度量空间前置补给：高斯积分、正交不变性与范数公理"
        defaultOpen={true}
      >
        <p className="mb-3 text-sm leading-relaxed">
          本章连接第 0 章的<strong>内积空间</strong>与大一<strong>多元微积分</strong>，为第 4 章欧氏张量几何准备好全部凸几何与度量几何语言。
          先补齐三条高频核心推导，让后文的归一化常数 <InlineMath>{String.raw`\sqrt{2\pi}`}</InlineMath>、旋转不变性与范数刚性全都「有根可溯」：
        </p>

        <div className="space-y-4 text-sm leading-relaxed">
          {/* 1. Gaussian integral & E[|Z|] */}
          <div className="rounded-lg border border-amber-200/80 bg-white/90 p-3.5">
            <div className="mb-1.5 font-semibold text-slate-900">
              1. 高斯积分 <InlineMath>{String.raw`\int_{-\infty}^\infty e^{-x^2/2}\,dx = \sqrt{2\pi}`}</InlineMath> 与期望{' '}
              <InlineMath>{String.raw`\mathbb{E}[|Z|] = \sqrt{2/\pi}`}</InlineMath> 的完整推导
            </div>
            <p className="mb-1.5">
              记 <InlineMath>{String.raw`I := \int_{-\infty}^\infty e^{-x^2/2}\,dx > 0`}</InlineMath>。虽然 <InlineMath>{String.raw`e^{-x^2/2}`}</InlineMath> 没有初等原函数，
              但平方后化为平面二重积分，再作极坐标代换 <InlineMath>{String.raw`x = r\cos\theta,\; y = r\sin\theta`}</InlineMath>（雅可比行列式 <InlineMath>{String.raw`dx\,dy = r\,dr\,d\theta`}</InlineMath>）：
            </p>
            <BlockMath>{String.raw`I^2 = \left(\int_{-\infty}^\infty e^{-x^2/2}\,dx\right)\!\left(\int_{-\infty}^\infty e^{-y^2/2}\,dy\right) = \iint_{\mathbb{R}^2} e^{-(x^2+y^2)/2}\,dx\,dy = \int_0^{2\pi}\!\int_0^\infty e^{-r^2/2}\,r\,dr\,d\theta = 2\pi\Bigl[-e^{-r^2/2}\Bigr]_0^\infty = 2\pi,`}</BlockMath>
            <p className="mb-1.5">
              开方即得 <InlineMath>{String.raw`I = \sqrt{2\pi}`}</InlineMath>。于是标准正态分布 <InlineMath>{String.raw`Z \sim \mathcal{N}(0,1)`}</InlineMath> 的概率密度为{' '}
              <InlineMath>{String.raw`\varphi(x) = \frac{1}{\sqrt{2\pi}} e^{-x^2/2}`}</InlineMath>。立刻算出绝对值与正部的期望：
            </p>
            <BlockMath>{String.raw`\mathbb{E}[|Z|] = \frac{2}{\sqrt{2\pi}}\int_0^\infty x\,e^{-x^2/2}\,dx = \sqrt{\frac{2}{\pi}}\Bigl[-e^{-x^2/2}\Bigr]_0^\infty = \sqrt{\frac{2}{\pi}}, \qquad \mathbb{E}[\max(0, Z)] = \frac{1}{2}\mathbb{E}[|Z|] = \frac{1}{\sqrt{2\pi}}.`}</BlockMath>
            <p className="text-slate-700">
              <strong>为什么高斯平均宽度 <InlineMath>{String.raw`W(K) = \sqrt{2\pi}\,\mathbb{E}[h_K(g)]`}</InlineMath> 前面恰好乘一个 <InlineMath>{String.raw`\sqrt{2\pi}`}</InlineMath>？</strong>
              因为对长度为 1 的单位线段 <InlineMath>{String.raw`[0,1]`}</InlineMath>，<InlineMath>{String.raw`h_{[0,1]}(Z) = \max(0, Z)`}</InlineMath> 的期望恰好是{' '}
              <InlineMath>{String.raw`1/\sqrt{2\pi}`}</InlineMath>！乘以 <InlineMath>{String.raw`\sqrt{2\pi}`}</InlineMath> 正是为了把单位线段的宽度精准归一化为{' '}
              <InlineMath>{String.raw`1`}</InlineMath>——它不是凭空凑出来的神秘常数，而是 <InlineMath>{String.raw`1/\mathbb{E}[\max(0,Z)]`}</InlineMath>。
            </p>
          </div>

          {/* 2. Orthogonal invariance of standard Gaussian vector */}
          <div className="rounded-lg border border-amber-200/80 bg-white/90 p-3.5">
            <div className="mb-1.5 font-semibold text-slate-900">
              2. 标准高斯向量 <InlineMath>{String.raw`g \sim \mathcal{N}(0, I_d)`}</InlineMath> 的正交旋转不变性（<InlineMath>{String.raw`Q g \stackrel{d}{=} g`}</InlineMath>）
            </div>
            <p className="mb-1.5">
              设 <InlineMath>{String.raw`g = (g_1,\dots,g_d)^\top`}</InlineMath> 的各分量独立同分布于 <InlineMath>{String.raw`\mathcal{N}(0,1)`}</InlineMath>，则其联合密度仅依赖于欧氏长度平方：
            </p>
            <BlockMath>{String.raw`p_g(x) = \prod_{i=1}^d \frac{1}{\sqrt{2\pi}} e^{-x_i^2/2} = (2\pi)^{-d/2} e^{-\|x\|^2/2}.`}</BlockMath>
            <p>
              任取正交矩阵 <InlineMath>{String.raw`Q \in O(d)`}</InlineMath>（<InlineMath>{String.raw`Q^\top Q = I_d`}</InlineMath>，故{' '}
              <InlineMath>{String.raw`|\det Q^\top| = 1`}</InlineMath> 且 <InlineMath>{String.raw`\|Q^\top y\|^2 = \|y\|^2`}</InlineMath>）。令{' '}
              <InlineMath>{String.raw`Y = Q g`}</InlineMath>，由多元随机变量换元公式（<InlineMath>{String.raw`x = Q^\top y`}</InlineMath>）：
            </p>
            <BlockMath>{String.raw`p_Y(y) = p_g(Q^\top y)\,|\det Q^\top| = (2\pi)^{-d/2} e^{-\|Q^\top y\|^2/2}\cdot 1 = p_g(y) \quad\Longrightarrow\quad Q g \stackrel{d}{=} g.`}</BlockMath>
            <p className="text-slate-700">
              推论：对任意单位方向 <InlineMath>{String.raw`u \in \mathbb{S}^{d-1}`}</InlineMath>，可取正交阵把 <InlineMath>{String.raw`u`}</InlineMath> 旋至 <InlineMath>{String.raw`e_1`}</InlineMath>，故投影{' '}
              <InlineMath>{String.raw`\langle g, u\rangle \sim \mathcal{N}(0,1)`}</InlineMath>，且 <InlineMath>{String.raw`W(QK) = W(K)`}</InlineMath>！
            </p>
          </div>

          {/* 3. Metric Space & Norm Axioms + l1, l2, l_infty unit balls */}
          <div className="rounded-lg border border-amber-200/80 bg-white/90 p-3.5">
            <div className="mb-1.5 font-semibold text-slate-900">
              3. 度量空间与范数公理：<InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 中 <InlineMath>{String.raw`\ell_1, \ell_2, \ell_\infty`}</InlineMath> 单位球与平行四边形测试
            </div>
            <p className="mb-2">
              <strong>度量空间 <InlineMath>{String.raw`(X, d)`}</InlineMath></strong> 要求三公理：（i）正定性 <InlineMath>{String.raw`d(x,y)\ge 0`}</InlineMath> 且{' '}
              <InlineMath>{String.raw`d(x,y)=0 \iff x=y`}</InlineMath>；（ii）对称性 <InlineMath>{String.raw`d(x,y)=d(y,x)`}</InlineMath>；（iii）三角不等式{' '}
              <InlineMath>{String.raw`d(x,z)\le d(x,y)+d(y,z)`}</InlineMath>。
              <strong>向量空间上的范数 <InlineMath>{String.raw`\|\cdot\|`}</InlineMath></strong> 要求正定性、绝对齐次性{' '}
              <InlineMath>{String.raw`\|\lambda v\| = |\lambda|\|v\|`}</InlineMath> 与三角不等式 <InlineMath>{String.raw`\|u+v\|\le\|u\|+\|v\|`}</InlineMath>，它自动通过{' '}
              <InlineMath>{String.raw`d(x,y):=\|x-y\|`}</InlineMath> 诱导平移不变度量。
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-center">
                <div className="text-xs font-bold text-slate-800">
                  <InlineMath>{String.raw`\ell_1`}</InlineMath> 曼哈顿范数（菱形球）
                </div>
                <svg viewBox="0 0 110 86" className="mx-auto my-1.5 h-20 w-24">
                  <line x1={12} y1={43} x2={98} y2={43} stroke="#CBD5E1" />
                  <line x1={55} y1={6} x2={55} y2={80} stroke="#CBD5E1" />
                  <polygon points="55,13 85,43 55,73 25,43" fill="rgba(185,28,28,0.12)" stroke="#B91C1C" strokeWidth={2} />
                </svg>
                <div className="font-mono text-[11px] text-rose-800">
                  <InlineMath>{String.raw`\|u+v\|_1^2 + \|u-v\|_1^2 = 8 > 4`}</InlineMath>
                </div>
              </div>
              <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-2.5 text-center">
                <div className="text-xs font-bold text-blue-900">
                  <InlineMath>{String.raw`\ell_2`}</InlineMath> 欧氏范数（圆盘球）
                </div>
                <svg viewBox="0 0 110 86" className="mx-auto my-1.5 h-20 w-24">
                  <line x1={12} y1={43} x2={98} y2={43} stroke="#CBD5E1" />
                  <line x1={55} y1={6} x2={55} y2={80} stroke="#CBD5E1" />
                  <circle cx={55} cy={43} r={30} fill="rgba(29,78,216,0.12)" stroke="#1D4ED8" strokeWidth={2} />
                </svg>
                <div className="font-mono text-[11px] text-blue-900">
                  <InlineMath>{String.raw`\|u+v\|_2^2 + \|u-v\|_2^2 = 4 = 4`}</InlineMath>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-center">
                <div className="text-xs font-bold text-slate-800">
                  <InlineMath>{String.raw`\ell_\infty`}</InlineMath> 切比雪夫范数（方形球）
                </div>
                <svg viewBox="0 0 110 86" className="mx-auto my-1.5 h-20 w-24">
                  <line x1={12} y1={43} x2={98} y2={43} stroke="#CBD5E1" />
                  <line x1={55} y1={6} x2={55} y2={80} stroke="#CBD5E1" />
                  <rect x={25} y={13} width={60} height={60} fill="rgba(180,83,9,0.12)" stroke="#B45309" strokeWidth={2} />
                </svg>
                <div className="font-mono text-[11px] text-amber-800">
                  <InlineMath>{String.raw`\|u+v\|_\infty^2 + \|u-v\|_\infty^2 = 2 < 4`}</InlineMath>
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-700">
              上图中统一取 <InlineMath>{String.raw`u=(1,0),\, v=(0,1)`}</InlineMath>（<InlineMath>{String.raw`u\pm v = (1,\pm 1)`}</InlineMath>，右端{' '}
              <InlineMath>{String.raw`2(\|u\|^2+\|v\|^2)=4`}</InlineMath>）：只有 <InlineMath>{String.raw`\ell_2`}</InlineMath> 满足平行四边形等式！
              这提前剧透了 3.3 节的 Jordan–von Neumann 定理以及第 4 章的欧氏范数刚性。
            </p>
          </div>
        </div>
      </PrerequisiteBox>

      {/* ==================== SECTION 3.1 ==================== */}
      <Section
        id="sec-3-1"
        number="3.1"
        title="凸集、凸包、支撑函数与 Minkowski 加法"
        subtitle="如何把一个几何形状的边界信息，无损编码为一个关于方向 u 的凸函数"
      >
        <p>
          在第 4 章的欧氏张量几何中，放置在一组欧氏点位 <InlineMath>{String.raw`S \subset \mathbb{R}^d`}</InlineMath> 上的多方共享对角张量{' '}
          <InlineMath>{String.raw`\Delta_S(q)`}</InlineMath>，其价格竟然只取决于点集 <InlineMath>{String.raw`S`}</InlineMath> 的<strong>凸包</strong>！
          为了精确度量凸包的「平均尺寸」，我们需要凸几何中最基础的三个概念：凸包、支撑函数与 Minkowski 和。
        </p>

        <TheoremBox kind="definition" title="凸集、凸包、支撑函数与 Minkowski 和" badge="classical">
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>
              <strong>凸集与凸包</strong>：集合 <InlineMath>{String.raw`K \subseteq \mathbb{R}^d`}</InlineMath> 称为<strong>凸集</strong>，
              若对任意 <InlineMath>{String.raw`x, y \in K`}</InlineMath> 与 <InlineMath>{String.raw`t\in[0,1]`}</InlineMath> 均有{' '}
              <InlineMath>{String.raw`(1-t)x + ty \in K`}</InlineMath>。任意点集 <InlineMath>{String.raw`S \subset \mathbb{R}^d`}</InlineMath> 所含的最小凸集称为其<strong>凸包</strong>：
              <BlockMath>{String.raw`\operatorname{conv}(S) \;:=\; \left\{\,\sum_{i=1}^m \lambda_i x_i \;\middle|\; m\ge 1,\; x_i \in S,\; \lambda_i \ge 0,\; \sum_{i=1}^m \lambda_i = 1 \,\right\}.`}</BlockMath>
            </li>
            <li>
              <strong>支撑函数（Support Function）与方向宽度</strong>：对非空紧集 <InlineMath>{String.raw`K \subset \mathbb{R}^d`}</InlineMath>，定义其支撑函数为
              <BlockMath>{String.raw`h_K(u) \;:=\; \max_{x \in K} \langle u, x\rangle \qquad (u \in \mathbb{R}^d).`}</BlockMath>
              对单位方向向量 <InlineMath>{String.raw`u \in \mathbb{S}^{d-1}`}</InlineMath>，<InlineMath>{String.raw`K`}</InlineMath> 恰好夹在两条平行支撑超平面{' '}
              <InlineMath>{String.raw`\langle u, x\rangle = h_K(u)`}</InlineMath> 与 <InlineMath>{String.raw`\langle u, x\rangle = -h_K(-u)`}</InlineMath> 之间，
              两者间距称为 <InlineMath>{String.raw`K`}</InlineMath> 沿方向 <InlineMath>{String.raw`u`}</InlineMath> 的<strong>方向宽度</strong>：
              <BlockMath>{String.raw`w_K(u) \;:=\; h_K(u) + h_K(-u) \;=\; \max_{x, y \in K} \langle u, x - y\rangle.`}</BlockMath>
            </li>
            <li>
              <strong>Minkowski 加法</strong>：两个集合 <InlineMath>{String.raw`K, L \subset \mathbb{R}^d`}</InlineMath> 的 Minkowski 和定义为逐点向量和：
              <BlockMath>{String.raw`K + L \;:=\; \{\, x + y \mid x \in K,\; y \in L \,\}.`}</BlockMath>
            </li>
          </ul>
        </TheoremBox>

        <TheoremBox
          kind="proposition"
          title="支撑函数的五大代数性质（含 Minkowski 可加性）"
          badge="classical"
          proof={
            <div className="space-y-2 text-sm">
              <p>
                <strong>1–2（正齐次与次可加）</strong>：对 <InlineMath>{String.raw`\lambda \ge 0`}</InlineMath>，
                <InlineMath>{String.raw`\max_{x\in K}\langle \lambda u, x\rangle = \lambda\max_{x\in K}\langle u, x\rangle`}</InlineMath>；
                对任意 <InlineMath>{String.raw`u, v`}</InlineMath>，<InlineMath>{String.raw`\max_{x\in K}(\langle u,x\rangle+\langle v,x\rangle) \le \max_{x\in K}\langle u,x\rangle + \max_{y\in K}\langle v,y\rangle`}</InlineMath>。
              </p>
              <p>
                <strong>3（平移与凸包不变）</strong>：线性函数在凸组合上的最大值必在端点取到，故 <InlineMath>{String.raw`h_{\operatorname{conv}(S)}(u) = h_S(u)`}</InlineMath>。
              </p>
              <p>
                <strong>4（Minkowski 可加性）</strong>：因为 <InlineMath>{String.raw`x \in K`}</InlineMath> 与 <InlineMath>{String.raw`y \in L`}</InlineMath> 彼此独立自由选取，
              </p>
              <BlockMath>{String.raw`h_{K+L}(u) = \max_{x\in K,\, y\in L} \langle u, x+y\rangle = \max_{x\in K}\langle u, x\rangle + \max_{y\in L}\langle u, y\rangle = h_K(u) + h_L(u).`}</BlockMath>
            </div>
          }
        >
          <p>
            对任意非空紧集 <InlineMath>{String.raw`K, L \subset \mathbb{R}^d`}</InlineMath> 及任意 <InlineMath>{String.raw`u, v, a \in \mathbb{R}^d`}</InlineMath>：
          </p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-sm">
            <li>正 1-齐次：<InlineMath>{String.raw`h_K(\lambda u) = \lambda h_K(u)`}</InlineMath>（<InlineMath>{String.raw`\lambda \ge 0`}</InlineMath>）；</li>
            <li>次可加（因而凸）：<InlineMath>{String.raw`h_K(u+v) \le h_K(u) + h_K(v)`}</InlineMath>；</li>
            <li>凸包不变：<InlineMath>{String.raw`h_{\operatorname{conv}(S)}(u) = h_S(u)`}</InlineMath>；</li>
            <li>平移公式：<InlineMath>{String.raw`h_{K+\{a\}}(u) = h_K(u) + \langle u, a\rangle`}</InlineMath>（故方向宽度 <InlineMath>{String.raw`w_K(u)`}</InlineMath> 平移不变）；</li>
            <li><strong>Minkowski 精确可加性</strong>：<InlineMath>{String.raw`h_{K+L}(u) = h_K(u) + h_L(u)`}</InlineMath>！</li>
          </ol>
        </TheoremBox>
      </Section>

      {/* ==================== SECTION 3.2 ==================== */}
      <Section
        id="sec-3-2"
        number="3.2"
        title="高斯平均宽度与二维 Cauchy 半周长公式"
        subtitle="一个在任意维欧氏空间（乃至无穷维 Hilbert 空间）都无需更改定义的几何不变量"
      >
        <p>
          在二维平面里，我们可以用周长衡量多边形的大小；在三维空间里，有多面体的边长、表面积与体积。
          有没有一个单一的几何量，既在二维退化为半周长、在一维线段上退化为线段长度，又对任意高维嵌入维数完全不敏感，且完美满足 Minkowski 加法？
          答案就是<strong>高斯平均宽度（Gaussian Mean Width）</strong>。
        </p>

        <TheoremBox kind="definition" title="高斯平均宽度 W(K)" source="Euclidean §1" badge="classical">
          <p>
            设 <InlineMath>{String.raw`K \subset \mathbb{R}^d`}</InlineMath> 为非空紧集（或有限点集 <InlineMath>{String.raw`S \subset \mathbb{R}^d`}</InlineMath>），
            <InlineMath>{String.raw`g \sim \mathcal{N}(0, I_d)`}</InlineMath> 为标准 <InlineMath>{String.raw`d`}</InlineMath> 维高斯随机向量。
            定义 <InlineMath>{String.raw`K`}</InlineMath> 的<strong>归一化高斯平均宽度</strong>为：
          </p>
          <BlockMath>{String.raw`W(K) \;:=\; \sqrt{2\pi}\,\mathbb{E}_{g \sim \mathcal{N}(0, I_d)}\!\left[\max_{x \in K} \langle g, x\rangle\right] \;=\; \sqrt{2\pi}\,\mathbb{E}\bigl[h_K(g)\bigr].`}</BlockMath>
        </TheoremBox>

        <p>
          立刻检验它的几条神奇性质——每一条都将在第 4 章与欧氏张量价格 <InlineMath>{String.raw`H(\Delta_S(2))`}</InlineMath> 严丝合缝地对接：
        </p>
        <ul className="my-2 list-disc space-y-1.5 pl-6 text-sm leading-relaxed">
          <li>
            <strong>环境维数无关性</strong>：把 <InlineMath>{String.raw`K \subset \mathbb{R}^d`}</InlineMath> 嵌入更高的{' '}
            <InlineMath>{String.raw`\mathbb{R}^{d+k}`}</InlineMath>（后 <InlineMath>{String.raw`k`}</InlineMath> 个坐标补 0），内积{' '}
            <InlineMath>{String.raw`\langle g, x\rangle`}</InlineMath> 不受多出的高斯分量影响，故 <InlineMath>{String.raw`W(K)`}</InlineMath> 只依赖 <InlineMath>{String.raw`K`}</InlineMath> 自身的内蕴欧氏几何！
          </li>
          <li>
            <strong>平移、旋转不变与 1-齐次性</strong>：平移 <InlineMath>{String.raw`K + \{a\}`}</InlineMath> 仅加上零均值高斯变量{' '}
            <InlineMath>{String.raw`\langle g, a\rangle`}</InlineMath>（期望为 0），正交变换不改变 <InlineMath>{String.raw`\mathcal{N}(0,I_d)`}</InlineMath> 分布，缩放满足 <InlineMath>{String.raw`W(tK) = tW(K)`}</InlineMath>（<InlineMath>{String.raw`t\ge 0`}</InlineMath>）。
          </li>
          <li>
            <strong>Minkowski 可加性</strong>：由期望线性性与 <InlineMath>{String.raw`h_{K+L} = h_K + h_L`}</InlineMath>，立得{' '}
            <InlineMath>{String.raw`W(K + L) = W(K) + W(L)`}</InlineMath>！
          </li>
          <li>
            <strong>线段归一验证</strong>：对长度为 <InlineMath>{String.raw`L = \|v\|`}</InlineMath> 的线段 <InlineMath>{String.raw`[0, v]`}</InlineMath>，
            旋转使 <InlineMath>{String.raw`v = (L, 0, \dots, 0)`}</InlineMath>，则 <InlineMath>{String.raw`h_{[0,v]}(g) = L\max(0, g_1)`}</InlineMath>，算得
            <BlockMath>{String.raw`W([0, v]) = \sqrt{2\pi}\,L\int_0^\infty x \frac{1}{\sqrt{2\pi}} e^{-x^2/2}\,dx = L\Bigl[-e^{-x^2/2}\Bigr]_0^\infty = L = \|v\|!`}</BlockMath>
            这正是归一化常数取 <InlineMath>{String.raw`\sqrt{2\pi}`}</InlineMath> 的全部奥秘！
          </li>
        </ul>

        <TheoremBox kind="theorem" title="二维 Cauchy 半周长公式" source="A.-L. Cauchy (1841); Euclidean §1" badge="classical">
          <p>
            对平面 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 上任意紧凸集（特别是凸多边形）<InlineMath>{String.raw`K`}</InlineMath>，
            其高斯平均宽度精确等于方向宽度的积分均值，也精确等于其边界周长 <InlineMath>{String.raw`\operatorname{Per}(K)`}</InlineMath> 的一半：
          </p>
          <BlockMath>{String.raw`W(K) \;=\; \frac{1}{2}\int_0^\pi w_K(\theta)\,d\theta \;=\; \frac{1}{2}\operatorname{Per}(K).`}</BlockMath>
        </TheoremBox>

        <GuidedProof
          title="交互逐步推导：从高斯期望出发严格导出二维 Cauchy 半周长公式"
          subtitle="仅用极坐标变换与分部积分，完整打通概率定义与平面周长"
          steps={CAUCHY_PROOF_STEPS}
        />

        <SupportCauchyLab />
      </Section>

      {/* ==================== SECTION 3.3 ==================== */}
      <Section
        id="sec-3-3"
        number="3.3"
        title="测地度量空间、平行四边形法则与 CAT(0) 非正曲率"
        subtitle="怎样不借助微积分里的黎曼曲率张量，仅用「距离」就严格定义非正曲率？"
      >
        <p>
          第 2 章告诉我们：每个 Strassen 谱点都会在位置集合上诱导一个导线度量 <InlineMath>{String.raw`d(a,b)`}</InlineMath>。
          但一般度量空间千奇百怪（比如 <InlineMath>{String.raw`\ell_1`}</InlineMath> 曼哈顿距离、球面距离、离散树度量），
          为什么论文最终能证明<strong>一切完备测地谱空间必然具有非正曲率</strong>？在进入第 4 章之前，我们先严格建立度量几何的这套经典词汇。
        </p>

        <TheoremBox kind="definition" title="测地线段与测地度量空间" badge="classical">
          <p>
            设 <InlineMath>{String.raw`(X, d)`}</InlineMath> 为度量空间。连接 <InlineMath>{String.raw`x, y \in X`}</InlineMath> 的一条<strong>测地线段（geodesic segment）</strong>，
            是指等距映射 <InlineMath>{String.raw`\gamma: [0, L] \to X`}</InlineMath>（其中 <InlineMath>{String.raw`L = d(x,y)`}</InlineMath>），满足{' '}
            <InlineMath>{String.raw`\gamma(0)=x`}</InlineMath>、<InlineMath>{String.raw`\gamma(L)=y`}</InlineMath>，且对一切{' '}
            <InlineMath>{String.raw`s, t \in [0, L]`}</InlineMath> 成立 <InlineMath>{String.raw`d(\gamma(s), \gamma(t)) = |s - t|`}</InlineMath>。
            按比例参数化记点 <InlineMath>{String.raw`[x, y]_s := \gamma(sL)`}</InlineMath>（<InlineMath>{String.raw`s\in[0,1]`}</InlineMath>），特别称{' '}
            <InlineMath>{String.raw`m = [x,y]_{1/2}`}</InlineMath> 为中点。若 <InlineMath>{String.raw`X`}</InlineMath> 中任意两点间均存在测地线段，则称{' '}
            <InlineMath>{String.raw`(X, d)`}</InlineMath> 为<strong>测地度量空间</strong>。
          </p>
        </TheoremBox>

        <TheoremBox kind="theorem" title="Jordan–von Neumann 平行四边形法则（1935）" source="P. Jordan & J. von Neumann, Ann. Math. (1935)" badge="classical">
          <p>
            实赋范线性空间 <InlineMath>{String.raw`(V, \|\cdot\|)`}</InlineMath> 的范数由某个内积诱导（即 <InlineMath>{String.raw`\|v\| = \sqrt{\langle v, v\rangle}`}</InlineMath>），
            当且仅当它对所有 <InlineMath>{String.raw`u, v \in V`}</InlineMath> 满足<strong>平行四边形等式</strong>：
          </p>
          <BlockMath>{String.raw`\|u + v\|^2 + \|u - v\|^2 \;=\; 2\bigl(\|u\|^2 + \|v\|^2\bigr).`}</BlockMath>
          <p className="mt-1.5">
            令 <InlineMath>{String.raw`u = z - x,\, v = z - y`}</InlineMath> 及中点 <InlineMath>{String.raw`m = \frac{x+y}{2}`}</InlineMath>（于是{' '}
            <InlineMath>{String.raw`u+v = 2(z-m)`}</InlineMath>、<InlineMath>{String.raw`u-v = y-x`}</InlineMath>），该法则改写为欧氏三角形的 <strong>Apollonius 中线公式</strong>：
          </p>
          <BlockMath>{String.raw`d(z, x)^2 + d(z, y)^2 \;=\; 2\,d(z, m)^2 + \frac{1}{2}\,d(x, y)^2.`}</BlockMath>
        </TheoremBox>

        <p>
          Aleksandrov（1951）与 Gromov（1987）由此提出了一个天才想法：把欧氏平面上的「中线等号」放宽为<strong>不等号</strong>，
          就能把「非正曲率」的概念推广到完全没有微分结构的一般度量空间（包括离散树、粘合多面体、以及本书的 Strassen 谱空间）！
        </p>

        <TheoremBox kind="definition" title="Aleksandrov 比较三角形与 CAT(0) 非正曲率空间" source="Bridson–Haefliger Ch. II.1; Euclidean §4.3" badge="classical">
          <p>
            对测地度量空间 <InlineMath>{String.raw`(X, d)`}</InlineMath> 中任意测地三角形 <InlineMath>{String.raw`\triangle xyz`}</InlineMath>，
            在欧氏平面 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 中总存在与之三边长完全相等的<strong>欧氏比较三角形</strong>{' '}
            <InlineMath>{String.raw`\triangle \bar{x}\bar{y}\bar{z}`}</InlineMath>（由三角不等式保证存在且在刚体运动下唯一）。
          </p>
          <p className="mt-2">
            称 <InlineMath>{String.raw`(X, d)`}</InlineMath> 为 <strong>CAT(0) 空间</strong>（非正曲率空间；当同时完备时称为 <strong>Hadamard 空间</strong>），
            若每个测地三角形都不比其欧氏比较三角形更「胖」：对底边上任意点 <InlineMath>{String.raw`p = [x,y]_s`}</InlineMath> 及其在{' '}
            <InlineMath>{String.raw`[\bar{x},\bar{y}]`}</InlineMath> 上的对应点 <InlineMath>{String.raw`\bar{p} = [\bar{x},\bar{y}]_s`}</InlineMath>，恒有{' '}
            <InlineMath>{String.raw`d(z, p) \le d_{\mathbb{R}^2}(\bar{z}, \bar{p})`}</InlineMath>。
          </p>
          <p className="mt-2">
            <strong>等价的纯代数中点判据（CN / 平方中点不等式，<code>Euclidean Lemma 4.4 / Eq. 4.3</code>）</strong>：
            测地度量空间 <InlineMath>{String.raw`(X, d)`}</InlineMath> 是 CAT(0) 空间，当且仅当对任意 <InlineMath>{String.raw`x, y, z \in X`}</InlineMath> 及中点{' '}
            <InlineMath>{String.raw`m = [x,y]_{1/2}`}</InlineMath> 恒满足：
          </p>
          <BlockMath>{String.raw`d(z, x)^2 + d(z, y)^2 \;\ge\; 2\,d(z, m)^2 + \frac{1}{2}\,d(x, y)^2.`}</BlockMath>
          <p>
            （通过对二进有理点 <InlineMath>{String.raw`s = k/2^n`}</InlineMath> 反复套用上式并取极限，等价于强凸不等式{' '}
            <InlineMath>{String.raw`d(z, [x,y]_s)^2 \le (1-s)d(z,x)^2 + s\,d(z,y)^2 - s(1-s)d(x,y)^2`}</InlineMath>。）
          </p>
        </TheoremBox>

        <Callout type="bridge" title="直觉指南：正曲率「胖」、欧氏「平」、负曲率与树「瘦」">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>
              <strong>球面 <InlineMath>{String.raw`S^2`}</InlineMath>（正曲率）</strong>：测地三角形向外鼓起（内角和{' '}
              <InlineMath>{String.raw`> 180^\circ`}</InlineMath>），中线长度 <InlineMath>{String.raw`d(z,m) > d(\bar{z},\bar{m})`}</InlineMath>，违反 CAT(0)。
            </li>
            <li>
              <strong>欧氏空间 <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath>（零曲率）</strong>：恰好踩在 CAT(0) 边界等号上。
            </li>
            <li>
              <strong>双曲平面 <InlineMath>{String.raw`\mathbb{H}^2`}</InlineMath>（负曲率）与度量树 / 三脚架 <InlineMath>{String.raw`T_3`}</InlineMath>（曲率{' '}
              <InlineMath>{String.raw`-\infty`}</InlineMath>）</strong>：测地三角形向内收紧，中线更短，严格满足 CAT(0)！
              尤其请记住<strong>度量三脚架 <InlineMath>{String.raw`T_3`}</InlineMath></strong>——第 5 章我们将看到，
              为了把矩阵乘法指数 <InlineMath>{String.raw`\omega`}</InlineMath> 的下界从欧氏平面的 2 推到{' '}
              <InlineMath>{String.raw`9/4`}</InlineMath>，论文正是离开了欧氏平坦，走进了非欧 CAT(0) 三脚架！
            </li>
          </ul>
        </Callout>

        <GuidedProof
          title="交互逐步证明：从 CAT(0) 中点平方不等式导出四点四边形不等式"
          subtitle="对应 Euclidean Eq. (4.5)，是后续判定欧氏矩形嵌入与超立方体排除的关键判据"
          steps={QUAD_PROOF_STEPS}
        />

        <Cat0ComparisonLab />
      </Section>

      {/* ==================== SECTION 3.4: EXERCISES ==================== */}
      <Section id="sec-3-4" number="3.4" title="本章习题与巩固练习" subtitle="亲手演练支撑函数、高维立方体平均宽度、范数刚性与三脚架 CAT(0) 验证">
        <div className="space-y-4">
          <ExerciseCard
            id="ex-3-1"
            number={1}
            difficulty="basic"
            title="平行四边形的支撑函数与平均宽度"
            prompt={
              <>
                设 <InlineMath>{String.raw`u, v \in \mathbb{R}^d`}</InlineMath> 为两个非零向量，将平行四边形写成两条线段的 Minkowski 和{' '}
                <InlineMath>{String.raw`P = [0, u] + [0, v]`}</InlineMath>。利用支撑函数的 Minkowski 可加性，
                直接写出 <InlineMath>{String.raw`h_P(w)`}</InlineMath> 的闭式表达，并证明无论 <InlineMath>{String.raw`u, v`}</InlineMath> 夹角是多少，恒有{' '}
                <InlineMath>{String.raw`W(P) = \|u\| + \|v\|`}</InlineMath>（验证这与二维半周长公式完全一致！）。
              </>
            }
            hint={
              <>
                对单条线段 <InlineMath>{String.raw`[0, u]`}</InlineMath>，有 <InlineMath>{String.raw`h_{[0,u]}(w) = \max(0, \langle w, u\rangle)`}</InlineMath>；
                再直接应用 <InlineMath>{String.raw`W(K+L) = W(K) + W(L)`}</InlineMath>。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  对线段 <InlineMath>{String.raw`[0, u]`}</InlineMath>，支撑函数为 <InlineMath>{String.raw`h_{[0,u]}(w) = \max(0, \langle w, u\rangle)`}</InlineMath>。
                  由 Minkowski 可加性立得：
                </p>
                <BlockMath>{String.raw`h_P(w) = h_{[0,u]}(w) + h_{[0,v]}(w) = \max(0, \langle w, u\rangle) + \max(0, \langle w, v\rangle).`}</BlockMath>
                <p>
                  两边代入 <InlineMath>{String.raw`w = g \sim \mathcal{N}(0, I_d)`}</InlineMath> 取期望再乘 <InlineMath>{String.raw`\sqrt{2\pi}`}</InlineMath>：
                </p>
                <BlockMath>{String.raw`W(P) = W([0,u]) + W([0,v]) = \|u\| + \|v\|.`}</BlockMath>
                <p>
                  检查平面周长：平行四边形四条边长分别为 <InlineMath>{String.raw`\|u\|, \|v\|, \|u\|, \|v\|`}</InlineMath>，半周长恰为{' '}
                  <InlineMath>{String.raw`\frac{1}{2}(2\|u\| + 2\|v\|) = \|u\| + \|v\|`}</InlineMath>，竟然完全不依赖夹角！
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-3-2"
            number={2}
            difficulty="basic"
            title="二维圆盘与三维单位立方体的高斯平均宽度"
            prompt={
              <>
                （1）用二维 Cauchy 公式与直接高斯定义两种方法，计算半径为 <InlineMath>{String.raw`R`}</InlineMath> 的二维圆盘{' '}
                <InlineMath>{String.raw`D_R = \{x\in\mathbb{R}^2 : \|x\|\le R\}`}</InlineMath> 的高斯平均宽度 <InlineMath>{String.raw`W(D_R)`}</InlineMath>；
                （2）利用 Minkowski 可加性，一行算出 <InlineMath>{String.raw`d`}</InlineMath> 维单位超立方体{' '}
                <InlineMath>{String.raw`[0,1]^d \subset \mathbb{R}^d`}</InlineMath> 的精确高斯平均宽度 <InlineMath>{String.raw`W([0,1]^d)`}</InlineMath>！
              </>
            }
            hint={
              <>
                对于（1），圆盘在任意方向的宽度恒为直径 <InlineMath>{String.raw`2R`}</InlineMath>，而 <InlineMath>{String.raw`h_{D_R}(g) = R\|g\|`}</InlineMath>；
                对于（2），把 <InlineMath>{String.raw`[0,1]^d`}</InlineMath> 写成 <InlineMath>{String.raw`d`}</InlineMath> 条标准基线段的 Minkowski 和。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>（1）圆盘 <InlineMath>{String.raw`D_R`}</InlineMath></strong>：
                  方法一（Cauchy 公式）：各方向宽度恒为 <InlineMath>{String.raw`w_{D_R}(\theta) = 2R`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`W(D_R) = \frac{1}{2}\int_0^\pi 2R\,d\theta = \pi R = \frac{1}{2}\operatorname{Per}(D_R)`}</InlineMath>。
                  方法二（直接高斯定义）：由 Cauchy–Schwarz，<InlineMath>{String.raw`h_{D_R}(g) = R\|g\|`}</InlineMath>，用极坐标计算：
                </p>
                <BlockMath>{String.raw`W(D_R) = \sqrt{2\pi}\, R \int_0^{2\pi}\!\int_0^\infty r \cdot \frac{1}{2\pi} e^{-r^2/2} r\,dr\,d\theta = \sqrt{2\pi}\,R\cdot \sqrt{\frac{\pi}{2}} = \pi R.`}</BlockMath>
                <p>
                  <strong>（2）<InlineMath>{String.raw`d`}</InlineMath> 维单位超立方体</strong>：
                  观察到 <InlineMath>{String.raw`[0,1]^d = [0, e_1] + [0, e_2] + \dots + [0, e_d]`}</InlineMath>！由 Minkowski 可加性立即得到：
                </p>
                <BlockMath>{String.raw`W\bigl([0,1]^d\bigr) = \sum_{i=1}^d W([0, e_i]) = \sum_{i=1}^d \|e_i\| = d!`}</BlockMath>
                <p>
                  （三维立方体的平均宽度等于 3，而不是其 12 条棱总长的一半 6——这清晰说明「半周长等式」是二维特有的美妙退化，而高维的本质量是高斯平均宽度！）
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-3-3"
            number={3}
            difficulty="intermediate"
            title="一般 ℓ_p 范数的平行四边形判别（仅 p = 2 来自内积）"
            prompt={
              <>
                在前置补给中我们已经看到 <InlineMath>{String.raw`\ell_1`}</InlineMath> 与 <InlineMath>{String.raw`\ell_\infty`}</InlineMath> 均违背平行四边形法则。
                更一般地，对任意实数 <InlineMath>{String.raw`1 \le p < \infty`}</InlineMath>，在 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 上定义{' '}
                <InlineMath>{String.raw`\ell_p`}</InlineMath> 范数 <InlineMath>{String.raw`\|x\|_p := (|x_1|^p + |x_2|^p)^{1/p}`}</InlineMath>。
                取 <InlineMath>{String.raw`u=(1,0),\, v=(0,1)`}</InlineMath> 检验 Jordan–von Neumann 平行四边形法则，严格证明{' '}
                <InlineMath>{String.raw`(\mathbb{R}^2, \|\cdot\|_p)`}</InlineMath> 由内积诱导<strong>当且仅当 <InlineMath>{String.raw`p = 2`}</InlineMath></strong>，
                并指出 <InlineMath>{String.raw`1 \le p < 2`}</InlineMath> 与 <InlineMath>{String.raw`p > 2`}</InlineMath> 各自偏向哪一侧不等号。
              </>
            }
            hint={
              <>
                直接计算 <InlineMath>{String.raw`\|(1,1)\|_p = \|(1,-1)\|_p = 2^{1/p}`}</InlineMath>，
                再将左端 <InlineMath>{String.raw`2\cdot 2^{2/p}`}</InlineMath> 与右端 <InlineMath>{String.raw`4`}</InlineMath> 比较大小。
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  对 <InlineMath>{String.raw`u=(1,0),\, v=(0,1)`}</InlineMath>，有{' '}
                  <InlineMath>{String.raw`\|u\|_p = \|v\|_p = 1`}</InlineMath>（故右端恒为{' '}
                  <InlineMath>{String.raw`2(\|u\|_p^2+\|v\|_p^2) = 4`}</InlineMath>），且{' '}
                  <InlineMath>{String.raw`\|u+v\|_p = \|u-v\|_p = (1^p + 1^p)^{1/p} = 2^{1/p}`}</InlineMath>。于是左端为：
                </p>
                <BlockMath>{String.raw`\|u+v\|_p^2 + \|u-v\|_p^2 = 2\cdot 2^{2/p} = 2^{1 + 2/p}.`}</BlockMath>
                <p>
                  令左端等于右端 <InlineMath>{String.raw`4 = 2^2`}</InlineMath>，得 <InlineMath>{String.raw`1 + \frac{2}{p} = 2 \iff p = 2`}</InlineMath>！
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>
                    当 <InlineMath>{String.raw`1 \le p < 2`}</InlineMath> 时，<InlineMath>{String.raw`2^{1+2/p} > 4`}</InlineMath>（偏向 <InlineMath>{String.raw`\ell_1`}</InlineMath> 侧）；
                  </li>
                  <li>
                    当 <InlineMath>{String.raw`p > 2`}</InlineMath>（含极限 <InlineMath>{String.raw`p\to\infty`}</InlineMath>）时，<InlineMath>{String.raw`2^{1+2/p} < 4`}</InlineMath>（偏向 <InlineMath>{String.raw`\ell_\infty`}</InlineMath> 侧）。
                  </li>
                </ul>
                <p>
                  结合第 4 章的移位交叉恒等式与范数刚性（<code>Euclidean Lemma 4.2</code>），
                  一切 <InlineMath>{String.raw`p \ne 2`}</InlineMath> 的 <InlineMath>{String.raw`\ell_p`}</InlineMath> 平面都被直接排除在 Strassen 谱空间之外！
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-3-4"
            number={4}
            difficulty="challenge"
            title="度量三脚架 T₃ 的精确 CAT(0) 间隙 4ab 与树空间的四边形不等式"
            prompt={
              <>
                设度量三脚架 <InlineMath>{String.raw`T_3`}</InlineMath> 由三条射线在中心节点 <InlineMath>{String.raw`o`}</InlineMath> 处粘合而成，
                两点间距离为沿树的最短路径长度。在第一、二条臂上取距 <InlineMath>{String.raw`o`}</InlineMath> 为 <InlineMath>{String.raw`a > 0`}</InlineMath> 的点{' '}
                <InlineMath>{String.raw`x, y`}</InlineMath>，在第三条臂上取距 <InlineMath>{String.raw`o`}</InlineMath> 为 <InlineMath>{String.raw`b > 0`}</InlineMath> 的点 <InlineMath>{String.raw`z`}</InlineMath>。
                （1）计算精确中点间隙 <InlineMath>{String.raw`\Delta_{\mathrm{mid}}`}</InlineMath> 并证明其恒等于 <InlineMath>{String.raw`4ab > 0`}</InlineMath>；
                （2）证明任意度量树都满足 CAT(0) 中点平方不等式。
              </>
            }
            hint={
              <>
                对于（1），直接代入 <InlineMath>{String.raw`d(x,y)=2a, d(z,x)=d(z,y)=a+b, d(z,m)=b`}</InlineMath>；
                对于（2），在树中任意三点 <InlineMath>{String.raw`x,y,z`}</InlineMath> 唯一张成一棵至多有一个分叉点 <InlineMath>{String.raw`c`}</InlineMath> 的退化三脚架，令三条臂长分别为 <InlineMath>{String.raw`\alpha, \beta, \gamma \ge 0`}</InlineMath> 分情况讨论 <InlineMath>{String.raw`m`}</InlineMath> 落在哪条臂上！
              </>
            }
            solution={
              <div className="space-y-2 text-sm">
                <p>
                  <strong>（1）</strong><InlineMath>{String.raw`[x,y]`}</InlineMath> 的中点恰为节点 <InlineMath>{String.raw`m = o`}</InlineMath>，故
                </p>
                <BlockMath>{String.raw`\Delta_{\mathrm{mid}} = d(z,x)^2 + d(z,y)^2 - 2d(z,o)^2 - \tfrac{1}{2}d(x,y)^2 = 2(a+b)^2 - 2b^2 - \tfrac{1}{2}(2a)^2 = 4ab > 0.`}</BlockMath>
                <p>
                  <strong>（2）一般度量树</strong>：树中任意三点 <InlineMath>{String.raw`x,y,z`}</InlineMath> 决定的最短路并集是一个以某唯一分叉点 <InlineMath>{String.raw`c`}</InlineMath> 为中心的三脚架，设{' '}
                  <InlineMath>{String.raw`d(c,x)=\alpha, d(c,y)=\beta, d(c,z)=\gamma \ge 0`}</InlineMath>。
                  不失一般性设 <InlineMath>{String.raw`\alpha \ge \beta`}</InlineMath>，则 <InlineMath>{String.raw`[x,y]`}</InlineMath> 的中点 <InlineMath>{String.raw`m`}</InlineMath> 落在{' '}
                  <InlineMath>{String.raw`[c,x]`}</InlineMath> 上，且 <InlineMath>{String.raw`d(c,m) = \frac{\alpha-\beta}{2}`}</InlineMath>。
                  因此 <InlineMath>{String.raw`d(z,m) = \gamma + \frac{\alpha-\beta}{2}`}</InlineMath>，代入计算：
                </p>
                <BlockMath>{String.raw`\begin{aligned}
\Delta_{\mathrm{mid}} &= (\alpha+\gamma)^2 + (\beta+\gamma)^2 - 2\left(\gamma + \frac{\alpha-\beta}{2}\right)^2 - \frac{1}{2}(\alpha+\beta)^2 \\
&= (\alpha^2+\beta^2+2\gamma^2+2\alpha\gamma+2\beta\gamma) - \left(2\gamma^2 + 2(\alpha-\beta)\gamma + \frac{(\alpha-\beta)^2}{2}\right) - \frac{(\alpha+\beta)^2}{2} \\
&= 4\beta\gamma \;\ge\; 0!
\end{aligned}`}</BlockMath>
                <p>
                  极其优美的结果：<InlineMath>{String.raw`\Delta_{\mathrm{mid}} = 4\min(\alpha,\beta)\,\gamma \ge 0`}</InlineMath>，证明了一切度量树都是 CAT(0) 空间！
                </p>
              </div>
            }
          />
        </div>
      </Section>

      <ChapterTakeaway
        points={[
          <>
            凸集的几何轮廓由<strong>支撑函数</strong> <InlineMath>{String.raw`h_K(u) = \max_{x\in K}\langle u,x\rangle`}</InlineMath> 完整刻画，且在 Minkowski 加法下精确线性：<InlineMath>{String.raw`h_{K+L} = h_K + h_L`}</InlineMath>。
          </>,
          <>
            <strong>高斯平均宽度</strong> <InlineMath>{String.raw`W(K) = \sqrt{2\pi}\,\mathbb{E}[h_K(g)]`}</InlineMath> 兼具维数无关、等距不变与 Minkowski 可加三大美德；在二维平面上由极坐标积分精确导出 <strong>Cauchy 半周长公式</strong> <InlineMath>{String.raw`W(K) = \frac{1}{2}\operatorname{Per}(K)`}</InlineMath>。
          </>,
          <>
            <strong>Jordan–von Neumann 平行四边形法则</strong>刻画欧氏内积空间；将其松弛为中点平方不等式 <InlineMath>{String.raw`d(z,x)^2+d(z,y)^2 \ge 2d(z,m)^2+\frac{1}{2}d(x,y)^2`}</InlineMath> 即得 <strong>CAT(0) 非正曲率空间</strong>（及其四点四边形推论）。
          </>,
          <>
            至此，<strong>第一编（代数与几何前置基石）全部就位</strong>！你已经掌握了阅读 <code>openai/math</code> 核心前沿理论所需的全部本科基础工具。
          </>,
        ]}
        nextHint="下一章正式步入第二编·核心理论（第 4 章：欧氏张量几何）：我们将见证第 2 章的纯代数 Strassen 谱点公理，如何借助外代数与自由费米子交叉恒等式，「迫使」导线度量成为第 3 章的 CAT(0) 空间，并「锁定」共享标签价格精确等于高斯平均宽度！"
      />
    </ChapterLayout>
  );
}
