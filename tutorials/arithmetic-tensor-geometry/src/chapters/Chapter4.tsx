import { BlockMath, InlineMath } from '../components/MathTex';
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
import type { GuidedProofStep, ProofNode } from '../types/course';
import { BehrendZonotopeLab, EuclideanPriceExplorerLab } from '../labs/EuclideanPriceLab';

const THEOREM_5_3_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1 · 凸包不变性与闵可夫斯基次可加性',
    claim: (
      <>
        在欧氏谱平坦 <InlineMath>{String.raw`\mathbb{R}^D`}</InlineMath> 上，对角容量{' '}
        <InlineMath>{String.raw`\delta(V)`}</InlineMath> 仅依赖于凸包{' '}
        <InlineMath>{String.raw`K=\operatorname{conv}(V)`}</InlineMath>，且经齐次化（Lemma 5.1）后满足闵可夫斯基次可加性与 Hausdorff Lipschitz 连续性。
      </>
    ),
    formula: String.raw`\delta(K+L)\;\le\;\delta(K)+\delta(L),\qquad \delta(V)=\delta(\operatorname{conv} V)`,
    reason: (
      <>
        固定 <InlineMath>{String.raw`V`}</InlineMath> 并给对角张量附加一条新腿置于 <InlineMath>{String.raw`z`}</InlineMath>：该价格关于{' '}
        <InlineMath>{String.raw`z`}</InlineMath> 是凸函数，且在每个顶点 <InlineMath>{String.raw`v\in V`}</InlineMath>{' '}
        处可由局部拷贝免费得到，值恒等于 <InlineMath>{String.raw`\delta(V)`}</InlineMath>，因此在整个凸包{' '}
        <InlineMath>{String.raw`\operatorname{conv}(V)`}</InlineMath> 上不超过 <InlineMath>{String.raw`\delta(V)`}</InlineMath>（舍弃新腿又给反向不等式）。对凸包{' '}
        <InlineMath>{String.raw`K,L`}</InlineMath> 的顶点对 <InlineMath>{String.raw`(x_i,y_j)`}</InlineMath>{' '}
        构造多腿对角张量，将第 <InlineMath>{String.raw`(i,j)`}</InlineMath> 条腿分别置于{' '}
        <InlineMath>{String.raw`x_i`}</InlineMath>、置于 <InlineMath>{String.raw`y_j`}</InlineMath> 及其中点{' '}
        <InlineMath>{String.raw`\tfrac12(x_i+y_j)`}</InlineMath>，由联合凸性与正齐次性立得{' '}
        <InlineMath>{String.raw`\delta(K+L)\le\delta(K)+\delta(L)`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 2 · 上界：Behrend 无三项等差数列集筛',
    claim: (
      <>
        对任意三角形 <InlineMath>{String.raw`T=\{a,b,c\}\subset\mathbb{R}^D`}</InlineMath>，三条边上的独立导线经无 3-AP 集合局部筛选，可抽出规模为{' '}
        <InlineMath>{String.raw`n^{2-o(1)}`}</InlineMath> 的三方对角张量，迫使{' '}
        <InlineMath>{String.raw`\delta(T)`}</InlineMath> 不超过半周长。
      </>
    ),
    formula: String.raw`2\delta(T)\;\le\; d(a,b)+d(b,c)+d(c,a)\;=\;2W(T)`,
    reason: (
      <>
        在边 <InlineMath>{String.raw`ab,bc,ca`}</InlineMath> 上各放置维度为 <InlineMath>{String.raw`n`}</InlineMath>{' '}
        的独立导线，标签记为 <InlineMath>{String.raw`i,j,k\in[n]`}</InlineMath>；其总价格为{' '}
        <InlineMath>{String.raw`(|ab|+|bc|+|ca|)\log_2 n`}</InlineMath>。取无非平凡三项等差数列的 Behrend 集合{' '}
        <InlineMath>{String.raw`B\subseteq[\lfloor n/3\rfloor]`}</InlineMath>（满足{' '}
        <InlineMath>{String.raw`|B|=n^{1-o(1)}`}</InlineMath>）。在三顶点分别施加局部投影，仅保留满足{' '}
        <InlineMath>{String.raw`j-i\in B`}</InlineMath>、<InlineMath>{String.raw`k-j\in B`}</InlineMath>、以及{' '}
        <InlineMath>{String.raw`k-i\in 2B=\{2u:u\in B\}`}</InlineMath> 的坐标对。由于{' '}
        <InlineMath>{String.raw`(j-i)+(k-j)=k-i=2u`}</InlineMath> 且 <InlineMath>{String.raw`B`}</InlineMath>{' '}
        不含 3-AP，必然强制 <InlineMath>{String.raw`j-i=k-j=u`}</InlineMath>！每个幸存三元组由任一顶点的坐标对唯一确定，至少产生{' '}
        <InlineMath>{String.raw`\lfloor n/3\rfloor |B|=n^{2-o(1)}`}</InlineMath> 个对角项。取价格除以{' '}
        <InlineMath>{String.raw`\log_2 n`}</InlineMath> 并令 <InlineMath>{String.raw`n\to\infty`}</InlineMath>，即得{' '}
        <InlineMath>{String.raw`2\delta(T)\le |ab|+|bc|+|ca|`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 3 · 线段闵可夫斯基精确可加性',
    claim: (
      <>
        利用 Proposition 5.2 的公共标签拷贝次模性，将任意凸多胞体 <InlineMath>{String.raw`K`}</InlineMath>{' '}
        沿向量 <InlineMath>{String.raw`v`}</InlineMath> 拉伸为 <InlineMath>{String.raw`K+[0,v]`}</InlineMath>{' '}
        时，对角容量精确增加线段长度 <InlineMath>{String.raw`|v|`}</InlineMath>。
      </>
    ),
    formula: String.raw`\delta\bigl(K+[0,v]\bigr)\;=\;\delta(K)+|v|`,
    reason: (
      <>
        对任意正整数 <InlineMath>{String.raw`m`}</InlineMath>，将点集{' '}
        <InlineMath>{String.raw`\bigcup_{j=0}^m (S+jv)`}</InlineMath> 逐步粘合：第 <InlineMath>{String.raw`j`}</InlineMath>{' '}
        步并入 <InlineMath>{String.raw`(S+(j-1)v)\cup(S+jv)`}</InlineMath>，其与前序并集的交包含{' '}
        <InlineMath>{String.raw`S+(j-1)v`}</InlineMath>。反复应用次模性（Proposition 5.2）与平移不变性得到：
        <InlineMath>{String.raw`m|v|\le\delta(K+[0,mv])\le\delta(K)+m\bigl(\delta(K+[0,v])-\delta(K)\bigr)`}</InlineMath>
        （左端来自相距 <InlineMath>{String.raw`m|v|`}</InlineMath> 的两点导线）。两边除以{' '}
        <InlineMath>{String.raw`m`}</InlineMath> 令 <InlineMath>{String.raw`m\to\infty`}</InlineMath> 得{' '}
        <InlineMath>{String.raw`\delta(K+[0,v])\ge\delta(K)+|v|`}</InlineMath>；结合步骤 1 的次可加性{' '}
        <InlineMath>{String.raw`\delta(K+[0,v])\le\delta(K)+\delta([0,v])=\delta(K)+|v|`}</InlineMath>，精确等号成立！
      </>
    ),
  },
  {
    label: '步骤 4 · 下界与等号：中心对称六边形 T + (−T) 夹逼',
    claim: (
      <>
        三角形与其中心反射的闵可夫斯基和 <InlineMath>{String.raw`T+(-T)`}</InlineMath>{' '}
        恰好等于三条有向边线段生成的 Zonotope，把上下界夹逼成精确等号！
      </>
    ),
    formula: String.raw`\delta(K)+2W(T)\;=\;\delta\bigl(K+T+(-T)\bigr)\;\le\;\delta(K+T)+W(T)\;\le\;\delta(K)+2W(T)`,
    reason: (
      <>
        记三角形 <InlineMath>{String.raw`T`}</InlineMath> 的三条有向边向量为{' '}
        <InlineMath>{String.raw`e_1,e_2,e_3`}</InlineMath>（满足 <InlineMath>{String.raw`e_1+e_2+e_3=0`}</InlineMath>）。
        这三个向量的全部子集和恰好给出 <InlineMath>{String.raw`0`}</InlineMath> 与全部顶点差，从而构成几何恒等式{' '}
        <InlineMath>{String.raw`T+(-T)=[0,e_1]+[0,e_2]+[0,e_3]`}</InlineMath>（差一个平移）。连续三次应用步骤 3 的线段可加性得{' '}
        <InlineMath>{String.raw`\delta(K+T+(-T))=\delta(K)+|e_1|+|e_2|+|e_3|=\delta(K)+2W(T)`}</InlineMath>。
        另一方面，由次可加性与步骤 2 上界有{' '}
        <InlineMath>{String.raw`\delta(K+T+(-T))\le\delta(K+T)+\delta(-T)\le\delta(K)+\delta(T)+\delta(-T)\le\delta(K)+2W(T)`}</InlineMath>。
        首尾相等迫使中间全部取等，遂得 <InlineMath>{String.raw`\delta(K+T)=\delta(K)+W(T)`}</InlineMath>！
      </>
    ),
  },
  {
    label: '步骤 5 · 支撑函数稠密性（Lemma 5.4）推广到一切多胞体',
    claim: (
      <>
        三角形支撑函数在球面连续函数空间 <InlineMath>{String.raw`C(\mathbb{S}^{D-1})`}</InlineMath>{' '}
        中张成一致稠密子空间，从而由 Hausdorff 连续性将 <InlineMath>{String.raw`\delta(K)=W(K)`}</InlineMath>{' '}
        推广到一切凸多胞体。
      </>
    ),
    formula: String.raw`\|s_K - (s_{P_+}-s_{P_-})\|_\infty \le \varepsilon \implies d_H(K+P_-,\,P_+)\le\varepsilon \implies \delta(K)=W(K)`,
    reason: (
      <>
        Lemma 5.4 通过对偶测度证明：若有限符号测度 <InlineMath>{String.raw`\mu`}</InlineMath>{' '}
        正交于所有三角形支撑函数，则取退化差商可得其在任意闭半球上正交于全部 <InlineMath>{String.raw`|\langle w,u\rangle|`}</InlineMath>；
        与高斯变量卷积测试函数 <InlineMath>{String.raw`b(a)=\mathbb{E}|G_1+a|`}</InlineMath> 求各阶偶导数迫使偶部为零，再由半球覆盖推出{' '}
        <InlineMath>{String.raw`\mu=0`}</InlineMath>（Hahn–Banach 定理给出稠密性）。把逼近线性组合按正负系数分组写为{' '}
        <InlineMath>{String.raw`s_{P_+}-s_{P_-}`}</InlineMath>（二者均为有限个三角形的闵可夫斯基和），于是{' '}
        <InlineMath>{String.raw`K+P_-`}</InlineMath> 与 <InlineMath>{String.raw`P_+`}</InlineMath> 的 Hausdorff 距离不超过{' '}
        <InlineMath>{String.raw`\varepsilon`}</InlineMath>。结合步骤 4 的三角形可加性与 Lipschitz 连续性，令{' '}
        <InlineMath>{String.raw`\varepsilon\to 0`}</InlineMath> 即得 <InlineMath>{String.raw`\delta(K)=W(K)`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 6 · 去除齐次化假设与 q 元对角张量推广',
    claim: (
      <>
        未预先齐次化的原始谱价格在 <InlineMath>{String.raw`t\downarrow 0`}</InlineMath> 与{' '}
        <InlineMath>{String.raw`t\to\infty`}</InlineMath> 两端极限均为{' '}
        <InlineMath>{String.raw`W(K)`}</InlineMath>，单调性直接锁定 <InlineMath>{String.raw`t=1`}</InlineMath>{' '}
        处精确等于 <InlineMath>{String.raw`W(K)`}</InlineMath>。
      </>
    ),
    formula: String.raw`W(K)=\lim_{t\downarrow 0}\frac{\delta(tK)}{t}\;\le\;\delta(K)\;\le\;\lim_{t\to\infty}\frac{\delta(tK)}{t}=W(K),\quad H(\Delta_V(q))=W(V)\log_2 q`,
    reason: (
      <>
        因为 <InlineMath>{String.raw`\delta(0)=0`}</InlineMath> 且 <InlineMath>{String.raw`t\mapsto\delta(tK)`}</InlineMath>{' '}
        为凸函数，斜率函数 <InlineMath>{String.raw`t\mapsto\delta(tK)/t`}</InlineMath> 单调不减。
        按 Lemma 5.1 对 <InlineMath>{String.raw`t\downarrow 0`}</InlineMath> 与 <InlineMath>{String.raw`t\to\infty`}</InlineMath>{' '}
        分别取缩放极限，均产出保持原欧氏导线长度的齐次欧氏谱价格，因此前五步强制两端极限同为{' '}
        <InlineMath>{String.raw`W(K)`}</InlineMath>。于是 <InlineMath>{String.raw`\delta(K)=W(K)`}</InlineMath>{' '}
        对任意原始欧氏谱平坦无条件成立；最后由对角张量幂缩放得{' '}
        <InlineMath>{String.raw`H(\Delta_V(q))=W(V)\log_2 q`}</InlineMath>。
      </>
    ),
  },
];

const EXISTENCE_PROOF_NODES: ProofNode[] = [
  {
    id: 'exterior',
    title: '1. 外代数反对易子与测地联合凸性',
    formula: String.raw`D_j L_i + L_i D_j = \delta_{ij} I \quad (\text{over }\mathbb{Z}\text{ on }\bigwedge\nolimits^b k^Q)`,
    summary: '在任意域（含特征 2）上建立精确测地插入与张量位置联合凸性（§3）',
    accent: 'blue',
    detail: (
      <div className="space-y-2 text-sm leading-relaxed">
        <p>
          首先由严格谱比较（Lemma 2.2）证明<strong>精确扩张定理（Theorem 3.1）</strong>：在任意两点{' '}
          <InlineMath>{String.raw`a,b`}</InlineMath> 之间按任意比例{' '}
          <InlineMath>{String.raw`\lambda_a+\lambda_b=d(a,b)`}</InlineMath>{' '}
          插入新点并保持一切旧张量价格不变，完备化后得到测地谱空间。
        </p>
        <p>
          接着在外代数 <InlineMath>{String.raw`\bigwedge^b k^Q`}</InlineMath> 上利用左乘{' '}
          <InlineMath>{String.raw`L_i`}</InlineMath> 与收缩 <InlineMath>{String.raw`D_j`}</InlineMath>{' '}
          在整系数有序子集基下的精确反对易关系 <InlineMath>{String.raw`D_j L_i + L_i D_j = \delta_{ij} I`}</InlineMath>（Lemma 3.2），
          将穿过中点的单指标拆解为两条低秩路径之和，经多指标二分逼近推得<strong>联合凸性（Proposition 3.3）</strong>与{' '}
          Busemann 凸性 <InlineMath>{String.raw`d([a,b]_t,[c,e]_t)\le(1-t)d(a,c)+t\,d(b,e)`}</InlineMath>（Corollary 3.4）。
        </p>
      </div>
    ),
  },
  {
    id: 'fermion-cat0',
    title: '2. 整系数自由费米子与 CAT(0) 刚性',
    formula: String.raw`E_{X_+X_-}(2^{nt+o(n)})\,E_{Y_+Y_-}(2^{nu+o(n)})=T_+ + T_-,\quad \operatorname{rank}(T_\pm)\le 2^{n\sqrt{t^2+u^2\pm\delta}+o(n)}`,
    summary: '移位交叉分解迫使赋范平面满足对偶平行四边形法则，证明所有完备测地谱空间皆为 CAT(0)（§4）',
    accent: 'emerald',
    detail: (
      <div className="space-y-2 text-sm leading-relaxed">
        <p>
          利用 <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 上的正规序自由费米子场{' '}
          <InlineMath>{String.raw`Y_I(z)={:}\prod_{i\in I}\partial_z^{(i)}\psi(z){:}`}</InlineMath>（其对易系数矩阵为幺模 Pascal 子式，在{' '}
          <InlineMath>{String.raw`\mathbb{Z}`}</InlineMath> 上可逆，故对<strong>任意域</strong>生效）及费米子配分函数{' '}
          <InlineMath>{String.raw`\log_2 D(H)\sim c\sqrt{H}`}</InlineMath>，构造<strong>移位交叉分解（Theorem 4.1）</strong>，可在两条对角割之间以平方和方式交易内部秩。
        </p>
        <p>
          将其置于任意赋范平面检验，若范数违反对偶平行四边形法则 <InlineMath>{String.raw`\|tf+ug\|_*^2+\|tf-ug\|_*^2\le 2(t^2+u^2)`}</InlineMath>，
          移动两对辅助中心点即可使 <InlineMath>{String.raw`T_+,T_-`}</InlineMath> 价格均严格低于原导线乘积，与普通和次可加性矛盾（<strong>Norm Rigidity, Lemma 4.2</strong>）。
          在测地中点缩放取超极限，最终证明<strong>曲率定理（Theorem 4.3）</strong>：一切完备测地谱空间必为{' '}
          <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath>（Hadamard）非正曲率空间，满足中点平方不等式与四点四边形不等式！
        </p>
      </div>
    ),
  },
  {
    id: 'cube-exclusion',
    title: '3. 模 p 归约与 (k+1)-超立方体排除',
    formula: String.raw`\text{最大平坦维数 } k \ge 1 \text{ over } \mathbb{F}_p \implies \inf_{\text{spectral}} d_{\mathrm{mat}}\!\left(Q_{k+1},\,\text{Spec}\right) > 0`,
    summary: '反证法起点：将问题归约至有限素域，有限最大维数 k 统一排除了 (k+1) 维单位立方体（§7）',
    accent: 'amber',
    detail: (
      <div className="space-y-2 text-sm leading-relaxed">
        <p>
          由域扩张与模 <InlineMath>{String.raw`p`}</InlineMath> 归约（Lemma 2.3 & Lemma 7.1），要证明对任意域存在任意有限维欧氏谱平坦{' '}
          <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath>，只需对每个素域{' '}
          <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath> 证明。一维平坦 <InlineMath>{String.raw`\mathbb{R}^1`}</InlineMath>{' '}
          恒存在（沿两点测地线拉伸即得）。
        </p>
        <p>
          假设 <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath> 上存在最大的欧氏平坦维数{' '}
          <InlineMath>{String.raw`k\ge 1`}</InlineMath>。由 §4 末尾的矩形/立方体填充分割引理，只要任意序列的谱空间中出现逼近欧氏{' '}
          <InlineMath>{String.raw`(k+1)`}</InlineMath>-维单位立方体 <InlineMath>{String.raw`Q_{k+1}`}</InlineMath>{' '}
          顶点的构型，即可依次填充坐标、缩放并取超极限造出 <InlineMath>{String.raw`\mathbb{R}^{k+1}`}</InlineMath>{' '}
          平坦，与最大化假设矛盾！因此，存在一致正间隙，使所有 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath>{' '}
          谱空间都均匀避开 <InlineMath>{String.raw`Q_{k+1}`}</InlineMath>（<strong>超立方体排除</strong>）。
        </p>
      </div>
    ),
  },
  {
    id: 'dual-engines',
    title: '4. 双路径放大：左路端口压缩 + 右路催化剂路由',
    formula: String.raw`\underbrace{\text{Port Graphs} + \tfrac{31}{16}<2 \text{ 精确压缩}}_{\text{左路（§§11–14）}}\;+\;\underbrace{\text{借用催化剂线} + \text{Bregman 探测} \Rightarrow \operatorname{Tag}(h,h)}_{\text{右路（§§8–10）}}`,
    summary: '同一几何障碍同时在两条路径被放大为张量网络的超对数级尺寸塌缩',
    accent: 'slate',
    detail: (
      <div className="space-y-2 text-sm leading-relaxed">
        <p>
          <strong>左路（精确网络压缩，§§11–14）</strong>：超立方体排除在{' '}
          <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath>-Grassmannian <InlineMath>{String.raw`\mathrm{Gr}(m,\mathbb{F}_2^{2m})`}</InlineMath>{' '}
          上打破四边形不等式等号，催生一致非线性 Poincaré 间隙，结合 Mendel–Naor / RVW 替换积降度造出有界度<strong>端口图（Port Graphs, Prop 11.2）</strong>；再借{' '}
          <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 六点省能不等式（系数 <InlineMath>{String.raw`\tfrac{31}{16}<2`}</InlineMath>，Lemma 12.2）导出精确导线替换恒等式（Theorem 12.1），允许在调用带标记置换门{' '}
          <InlineMath>{String.raw`\operatorname{Tag}(h,h)`}</InlineMath> 的前提下实现精确网络缩容（Prop 14.1）。
        </p>
        <p>
          <strong>右路（催化剂借线与廉价置换门，§§8–10）</strong>：在各待测位置挂接 <InlineMath>{String.raw`k`}</InlineMath>{' '}
          组长度为 <InlineMath>{String.raw`2M`}</InlineMath> 的正交<strong>借用导线（催化剂{' '}
          <InlineMath>{String.raw`I`}</InlineMath>）</strong>。由{' '}
          <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 分裂与立方体排除，任何横向偏离都会生出 <InlineMath>{String.raw`Q_{k+1}`}</InlineMath>，迫使局部邻域刚性退化为精确{' '}
          <InlineMath>{String.raw`\mathbb{R}^k`}</InlineMath> 坐标（Lemma 9.5）；利用 Bregman 散度自适应探测得到精确路由协议（Theorem 9.2），递归压低开销，以仅{' '}
          <InlineMath>{String.raw`O(2^h h^{1+\varepsilon})`}</InlineMath> 个三价节点在误差价格{' '}
          <InlineMath>{String.raw`< H(I)`}</InlineMath> 内实现 <InlineMath>{String.raw`\operatorname{Tag}(h,h)`}</InlineMath>（Theorem 10.1）。
        </p>
      </div>
    ),
  },
  {
    id: 'diagonalization',
    title: '5. 通用 RAM 压缩与自指对角化矛盾',
    formula: String.raw`V = 2^w \;\leadsto\; \text{均摊规模 } \le V/w^A \;\implies\; Z = \widehat{Z} + I \;\text{ 矛盾于 }\; H(Z-\widehat{Z}) < H(I)`,
    summary: '在原网格上自指运行被压缩的仿真程序，直接撞破误差价格上界，证毕 Theorem 1.2（§§15–16）',
    accent: 'rose',
    detail: (
      <div className="space-y-2 text-sm leading-relaxed">
        <p>
          将右路的近似 <InlineMath>{String.raw`\operatorname{Tag}(h,h)`}</InlineMath> 门代入左路精确压缩并沿网格线复用催化剂导线，得到{' '}
          <strong>Theorem 15.1</strong>：任意规模 <InlineMath>{String.raw`V=2^w`}</InlineMath> 的有界度通用 RAM 计算，可在均摊意义下被压缩至{' '}
          <InlineMath>{String.raw`V/w^A`}</InlineMath>（对任意大的固定常数 <InlineMath>{String.raw`A`}</InlineMath>），且满足近似误差价格严格小于借用催化剂线的价格{' '}
          <InlineMath>{String.raw`H(Z-\widehat{Z}) < H(I)`}</InlineMath>。
        </p>
        <p>
          由于压缩后的仿真体积极度缩小，原来的 <InlineMath>{String.raw`k`}</InlineMath>-维网格自身就有足够容量执行加速后的仿真追踪，并将其编程为精确输出{' '}
          <InlineMath>{String.raw`Z = \widehat{Z} + I`}</InlineMath>！此时误差恰好为 <InlineMath>{String.raw`Z-\widehat{Z}=I`}</InlineMath>，直接与{' '}
          <InlineMath>{String.raw`H(Z-\widehat{Z}) < H(I)`}</InlineMath> 矛盾！故任意素域均无最大平坦维数，任意有限维欧氏谱平坦{' '}
          <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath> 恒存在；再由高维高斯随机投影集中性（Theorem 6.1）即可推广至任意实 Hilbert 空间。
        </p>
      </div>
    ),
  },
];

export default function Chapter4() {
  return (
    <ChapterLayout chapterId="ch4">
      {/* ================================================================
          Section 4.1: Wire Metric & Diagonal Capacity
         ================================================================ */}
      <Section
        id="ch4-sec1"
        number="4.1"
        title="从 Strassen 谱点到度量空间：导线度量与对角容量"
        subtitle="把代数张量的渐近谱泛函取对数，赋予位置集合天然的度量与几何结构"
      >
        <PrerequisiteBox title="承接第一编（第 1–3 章）核心工具回顾" tag="前置衔接" defaultOpen={false}>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
            <li>
              <strong>张量约化与基础张量（第 1 章）</strong>：局部线性映射约化记为{' '}
              <InlineMath>{String.raw`X\le Y`}</InlineMath>；两点共享 <InlineMath>{String.raw`q`}</InlineMath>{' '}
              态标签的<strong>导线（wire）</strong>为{' '}
              <InlineMath>{String.raw`E_{uv}(q)=\sum_{s=1}^q e_s^{(u)}\otimes e_s^{(v)}`}</InlineMath>，有限点集{' '}
              <InlineMath>{String.raw`S`}</InlineMath> 共享一个 <InlineMath>{String.raw`q`}</InlineMath> 态标签的<strong>对角张量</strong>为{' '}
              <InlineMath>{String.raw`\Delta_S(q)=\sum_{s=1}^q \bigotimes_{j\in S} e_s^{(j)}`}</InlineMath>。
            </li>
            <li>
              <strong>Strassen 谱点与普通和次可加性（第 2 章）</strong>：谱点{' '}
              <InlineMath>{String.raw`F`}</InlineMath> 满足单调、张量积可乘、直和可加与{' '}
              <InlineMath>{String.raw`F(0)=0,F(1)=1`}</InlineMath>；严格谱比较定理（Lemma 2.2）给出渐近约化判据，且直和可加性直接推出普通和次可加性（Eq. 2.3）。
            </li>
            <li>
              <strong>平均宽度与 CAT(0) 空间（第 3 章）</strong>：凸集{' '}
              <InlineMath>{String.raw`K\subset\mathbb{R}^D`}</InlineMath> 的归一化高斯平均宽度为{' '}
              <InlineMath>{String.raw`W(K)=\sqrt{2\pi}\,\mathbb{E}\max_{x\in K}\langle g,x\rangle`}</InlineMath>，在二维平面上由 Cauchy 公式精确等于半周长{' '}
              <InlineMath>{String.raw`\tfrac12\operatorname{Per}(K)`}</InlineMath>；<InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath>{' '}
              空间由中点平方不等式 <InlineMath>{String.raw`d(z,x)^2+d(z,y)^2\ge 2d(z,m)^2+\tfrac12 d(x,y)^2`}</InlineMath> 刻画。
            </li>
          </ul>
        </PrerequisiteBox>

        <p className="text-[15px] leading-relaxed text-[#171C26]">
          进入第二编，我们正式研读 <code className="text-xs px-1.5 py-0.5 rounded bg-slate-100">openai/math</code>{' '}
          整座理论大厦的第一块基石——<em>Euclidean geometry in the asymptotic spectrum of tensors</em>（2026 年 11 月 24 日，Family 379）。
          它的出发点是一个极其纯粹的几何问题：把一个张量的各个指标（legs）安放在欧氏空间{' '}
          <InlineMath>{String.raw`\mathbb{R}^D`}</InlineMath>（乃至任意实 Hilbert 空间 <InlineMath>{String.raw`K`}</InlineMath>）的点位{' '}
          <InlineMath>{String.raw`x=(x_1,\dots,x_r)`}</InlineMath> 上。能否存在一套与一切局部线性约化、张量积和直和都相容的<strong>谱价格（spectral price）</strong>，使得任意两点{' '}
          <InlineMath>{String.raw`u,v`}</InlineMath> 之间一条二元导线 <InlineMath>{String.raw`E_{uv}(2)`}</InlineMath>{' '}
          的价格恰好等于它们的欧氏距离 <InlineMath>{String.raw`\|u-v\|`}</InlineMath>？如果存在，多点共享标签{' '}
          <InlineMath>{String.raw`\Delta_S(q)`}</InlineMath> 的价格又必然等于什么？
        </p>

        <TheoremBox
          kind="definition"
          title="谱价格、导线度量与对角容量"
          source="Euclidean, Section 2 (The calculus of prices)"
          badge="preprint-lean"
        >
          <p className="mb-2">
            固定域 <InlineMath>{String.raw`k`}</InlineMath> 与有限位置集 <InlineMath>{String.raw`J`}</InlineMath>。对任意谱点{' '}
            <InlineMath>{String.raw`F`}</InlineMath>，取以 <InlineMath>{String.raw`2`}</InlineMath> 为底的对数定义<strong>价格（price）</strong>{' '}
            <InlineMath>{String.raw`H(T)=\log_2 F(T)`}</InlineMath>（约定 <InlineMath>{String.raw`H(0)=-\infty`}</InlineMath>），并定义：
          </p>
          <BlockMath>{String.raw`d(u,v)\;=\;H\bigl(E_{uv}(2)\bigr),\qquad \delta(S)\;=\;H\bigl(\Delta_S(2)\bigr)\qquad (\emptyset\ne S\subseteq J).`}</BlockMath>
          <p className="mt-2">
            由此自动成立以下三条基本度量与代数律：
          </p>
          <ol className="list-decimal pl-5 space-y-1 mt-1.5 text-sm">
            <li>
              <strong>伪度量与生成树夹逼</strong>：两条导线在公共端点收缩即得第三条导线，故{' '}
              <InlineMath>{String.raw`d`}</InlineMath> 满足三角不等式；对任意非空子集 <InlineMath>{String.raw`S`}</InlineMath>{' '}
              和连接 <InlineMath>{String.raw`S`}</InlineMath> 的任意生成树 <InlineMath>{String.raw`\mathcal{T}`}</InlineMath>，有{' '}
              <InlineMath>{String.raw`\operatorname{diam}(S)\le \delta(S)\le \sum_{ab\in \mathcal{T}} d(a,b)`}</InlineMath> 且{' '}
              <InlineMath>{String.raw`H(\Delta_S(q))=\delta(S)\log_2 q`}</InlineMath>。
            </li>
            <li>
              <strong>指标移动的 Lipschitz 界（Eq. 2.2）</strong>：保持张量系数阵列不变，将第 <InlineMath>{String.raw`i`}</InlineMath>{' '}
              条维数为 <InlineMath>{String.raw`q_i`}</InlineMath> 的指标从 <InlineMath>{String.raw`x_i`}</InlineMath> 移至{' '}
              <InlineMath>{String.raw`y_i`}</InlineMath>，只需消耗一条 <InlineMath>{String.raw`q_i`}</InlineMath>-导线，故
              <BlockMath>{String.raw`\bigl|H(T;x)-H(T;y)\bigr|\;\le\;\sum_{i=1}^r d(x_i,y_i)\log_2 q_i.`}</BlockMath>
            </li>
            <li>
              <strong>普通和次可加性（Eq. 2.3）</strong>：若 <InlineMath>{String.raw`T_1,\dots,T_N`}</InlineMath>{' '}
              共用位于 <InlineMath>{String.raw`S`}</InlineMath> 上的输出空间（即使各自内部使用了完全不同的辅助点位！），则
              <BlockMath>{String.raw`H\!\left(\sum_{i=1}^N T_i\right)\;\le\;\delta(S)\log_2\sum_{i=1}^N 2^{H(T_i)/\delta(S)}\;\le\;\max_{1\le i\le N} H(T_i)+\delta(S)\log_2 N.`}</BlockMath>
            </li>
          </ol>
        </TheoremBox>

        <Callout type="rigor" title="回顾：为何随机超平面切分秩平均无法替代真正的谱点？">
          <p>
            在第 2 章我们已通过正方形四顶点反例看到：将各超平面切分的矩阵扁平化对数秩取平均，虽然在单个导线和单个对角张量{' '}
            <InlineMath>{String.raw`\Delta_S(q)`}</InlineMath> 上也能积分出平均宽度，但它在直和{' '}
            <InlineMath>{String.raw`U\oplus V`}</InlineMath> 上严格破坏可加性（<InlineMath>{String.raw`3\ne 2\sqrt{2}`}</InlineMath>），因而<strong>丧失了普通和次可加性（Eq. 2.3）</strong>，甚至连谱度量的四点四边形不等式都会违反！
            真正困难且珍贵之处，在于为<strong>全体张量</strong>同时构造满足全部 Strassen 公理的兼容谱点系统。
          </p>
        </Callout>
      </Section>

      {/* ================================================================
          Section 4.2: Main Theorem (Theorem 1.1 & Theorem 5.3) + Lab 4.1
         ================================================================ */}
      <Section
        id="ch4-sec2"
        number="4.2"
        title="主定理：欧氏谱价格系统与平均宽度 / 半周长律"
        subtitle="任意域与实 Hilbert 空间上的等距不变谱价格存在且唯一锁死多点共享容量"
      >
        <p className="text-[15px] leading-relaxed text-[#171C26]">
          称一个赋予了兼容谱价格且满足 <InlineMath>{String.raw`H(E_{uv}(2))=\|u-v\|`}</InlineMath> 的欧氏空间{' '}
          <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath>（或其等距嵌入像）为 <strong><InlineMath>{String.raw`d`}</InlineMath>-维欧氏谱平坦（spectral flat）</strong>。
          整篇论文由两大支柱构成：<strong>唯一性规律（Theorem 5.3）</strong>断言一旦存在欧氏谱平坦，一切共享标签价格就被平均宽度唯一锁死；<strong>存在性定理（Theorem 1.2 &amp; Theorem 1.1）</strong>则证明在任意域上任意维谱平坦都真实存在，并能延拓至任意实 Hilbert 空间。
        </p>

        <TheoremBox
          kind="theorem"
          title="欧氏谱价格系统与平均宽度律（Euclidean Prices & Mean Width Law）"
          source="Euclidean, Theorem 1.1 & Theorem 5.3"
          badge="preprint-lean"
        >
          <p className="mb-2">
            设 <InlineMath>{String.raw`k`}</InlineMath> 为任意域，<InlineMath>{String.raw`K`}</InlineMath> 为任意实 Hilbert 空间。则存在一套对{' '}
            <InlineMath>{String.raw`k`}</InlineMath> 上全体张量及其任意有限点位配置{' '}
            <InlineMath>{String.raw`x=(x_1,\dots,x_r)\in K^r`}</InlineMath> 兼容的谱价格系统{' '}
            <InlineMath>{String.raw`H(T;x)`}</InlineMath>，满足：
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-sm">
            <li>
              <strong>导线距离与平均宽度律（唯一强制）</strong>：两点二元导线价格等于欧氏距离{' '}
              <InlineMath>{String.raw`H(E_{uv}(2))=\|u-v\|`}</InlineMath>；更一般地，对任意非空有限点集{' '}
              <InlineMath>{String.raw`S\subset K`}</InlineMath> 与任意整数 <InlineMath>{String.raw`q\ge 1`}</InlineMath>，
              <BlockMath>{String.raw`H\bigl(\Delta_S(q)\bigr)\;=\;W(S)\log_2 q,\qquad W(S)=\sqrt{2\pi}\,\mathbb{E}_{g\sim\mathcal{N}(0,I)}\max_{s\in S}\langle g,s\rangle.`}</BlockMath>
              特别地，当 <InlineMath>{String.raw`S\subset\mathbb{R}^2`}</InlineMath> 位于平面上时，{' '}
              <InlineMath>{String.raw`W(S)=\tfrac12\operatorname{Per}(\operatorname{conv} S)`}</InlineMath>（对三角形即半周长{' '}
              <InlineMath>{String.raw`\tfrac12(|ab|+|bc|+|ca|)`}</InlineMath>；对线段则周长计两倍，恰给出线段长度）。
              <strong>Theorem 5.3</strong> 证明：在任何欧氏谱平坦上，该公式是唯一可能的值，不依赖于具体价格系统的选取。
            </li>
            <li>
              <strong>局部谱点兼容性</strong>：对每个正直径有限集 <InlineMath>{String.raw`S\subset K`}</InlineMath>，存在真正的 Strassen 谱点{' '}
              <InlineMath>{String.raw`F_S`}</InlineMath>，使落于 <InlineMath>{String.raw`S`}</InlineMath> 上的全体张量满足{' '}
              <InlineMath>{String.raw`H(T;x)=W(S)\log_2 F_S(T)`}</InlineMath>；扩大承载点集 <InlineMath>{String.raw`S`}</InlineMath> 保持价格严格不变。
            </li>
            <li>
              <strong>等距不变性、齐次性与联合凸性</strong>：对每个非零张量 <InlineMath>{String.raw`T`}</InlineMath>，{' '}
              <InlineMath>{String.raw`H(T;x)`}</InlineMath> 仅依赖于成对欧氏距离 <InlineMath>{String.raw`\|x_i-x_j\|`}</InlineMath>，且关于点位{' '}
              <InlineMath>{String.raw`x`}</InlineMath> 是平移不变、<InlineMath>{String.raw`1`}</InlineMath>-齐次（<InlineMath>{String.raw`H(T;tx)=tH(T;x)`}</InlineMath>）的联合凸半范数；对所有点位施加线性压缩映射只能降低价格。
            </li>
          </ol>
        </TheoremBox>

        <Callout type="rigor" title="Lean 4 形式化覆盖边界声明（来源：math/lean/docs/379.md）">
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>
              <strong>Lean Comparator 已形式化</strong>：在<strong>任意域</strong>上，对<strong>任意有限维</strong>欧氏空间{' '}
              <InlineMath>{String.raw`\mathbb{R}^D`}</InlineMath> 构造兼容谱价格使两点共享比特等于欧氏距离；并在{' '}
              <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 空间内具联合凸对角价格的有限维凸欧氏图卡上，严格形式化证明了{' '}
              <InlineMath>{String.raw`\delta(V)=W(\operatorname{conv} V)`}</InlineMath>（三点即三角形半周长）。
            </li>
            <li>
              <strong>明确标注未形式化</strong>：论文第 6 节（Theorem 6.1）由高维高斯随机投影集中性将有限维谱平坦扩张至<strong>无穷维实 Hilbert 空间</strong>{' '}
              <InlineMath>{String.raw`K`}</InlineMath> 的部分，在当前 Lean 4 仓库中尚未形式化。
            </li>
          </ul>
        </Callout>

        <p className="text-[15px] leading-relaxed text-[#171C26]">
          在进入严格证明之前，先在下方交互实验室中亲手拖拽二维点集 <InlineMath>{String.raw`S\subset\mathbb{R}^2`}</InlineMath>，直观感受「多点共享一个标签的精确价格{' '}
          <InlineMath>{String.raw`H(\Delta_S(q))`}</InlineMath>」「凸包内部免费拷贝」以及「次模不等式」之间的几何联动：
        </p>

        <EuclideanPriceExplorerLab />
      </Section>

      {/* ================================================================
          Section 4.3: Complete Two-Sided Proof of Theorem 5.3 + Lab 4.2
         ================================================================ */}
      <Section
        id="ch4-sec3"
        number="4.3"
        title="平均宽度律的完整双边证明：次模性、Behrend 集与 Zonotope"
        subtitle="为什么欧氏导线距离会毫无余地地迫使对角容量精确等于半周长与平均宽度？"
      >
        <p className="text-[15px] leading-relaxed text-[#171C26]">
          假设我们已经在手头拥有了一个欧氏谱平坦 <InlineMath>{String.raw`\mathbb{R}^D`}</InlineMath>。单靠公理，为什么{' '}
          <InlineMath>{String.raw`\delta(T)`}</InlineMath> 对三角形不能取半周长之外的任何其他数值？证明的核心在于先建立一条适用于<strong>任意谱空间</strong>的增量拷贝不等式（Proposition 5.2），再用它配合 Behrend 无三项等差数列集与中心对称六边形{' '}
          <InlineMath>{String.raw`T+(-T)`}</InlineMath> 完成双向夹逼。
        </p>

        <TheoremBox
          kind="proposition"
          title="拷贝公共标签的增量上界与次模性（Copying a Common Label）"
          source="Euclidean, Proposition 5.2"
          badge="preprint-lean"
          proof={
            <div className="space-y-2.5 text-sm leading-relaxed">
              <p>
                若 <InlineMath>{String.raw`|I|=1`}</InlineMath>，直接用一条导线拷贝即得。设{' '}
                <InlineMath>{String.raw`I=\{1,\dots,r\}\;(r\ge 2)`}</InlineMath>，记共享标签为{' '}
                <InlineMath>{String.raw`h\in\{0,\dots,q-1\}`}</InlineMath>。由域扩张保价（Lemma 2.3）可在代数闭包上工作。目标是从{' '}
                <InlineMath>{String.raw`T\otimes\Delta_{I\cup\{z\}}(L)`}</InlineMath>（其中{' '}
                <InlineMath>{String.raw`L=2r(q-1)+1=O_r(q)`}</InlineMath>）经约化与 Zariski 退化（Lemma 2.1）构造出{' '}
                <InlineMath>{String.raw`T'\otimes\Delta_I(q)`}</InlineMath>：
              </p>
              <ol className="list-decimal pl-5 space-y-1.5">
                <li>
                  在点 <InlineMath>{String.raw`j\in I`}</InlineMath> 引入辅助指标{' '}
                  <InlineMath>{String.raw`v_j\in\{0,\dots,q-1\}`}</InlineMath>，在点{' '}
                  <InlineMath>{String.raw`z`}</InlineMath> 引入目标指标{' '}
                  <InlineMath>{String.raw`g\in\{0,\dots,q-1\}`}</InlineMath>。通过次数至多{' '}
                  <InlineMath>{String.raw`2r(q-1)`}</InlineMath> 的单项式乘积插值（只需{' '}
                  <InlineMath>{String.raw`L`}</InlineMath> 个求值点，由 <InlineMath>{String.raw`\Delta_{I\cup\{z\}}(L)`}</InlineMath>{' '}
                  同步供给），精确提取满足整系数线性约束{' '}
                  <InlineMath>{String.raw`g = h + \sum_{j=2}^r v_j - (r-1)v_1`}</InlineMath> 的支撑项（对任意特征均有效）。
                </li>
                <li>
                  <strong>第一次二次 Laurent 退化</strong>：在该约束下，将 <InlineMath>{String.raw`(g-h)^2 = g^2 - 2hg + h^2`}</InlineMath>{' '}
                  交叉项中的 <InlineMath>{String.raw`g`}</InlineMath> 替换为右侧表达，由于每个点{' '}
                  <InlineMath>{String.raw`j\in I`}</InlineMath> 均持有公共标签 <InlineMath>{String.raw`h`}</InlineMath>，于是{' '}
                  <InlineMath>{String.raw`(g-h)^2`}</InlineMath> 拆解为纯局域整数权之和！对各局域基向量乘以参数{' '}
                  <InlineMath>{String.raw`\varepsilon`}</InlineMath> 的相应幂次，总指数恒非负，令{' '}
                  <InlineMath>{String.raw`\varepsilon\to 0`}</InlineMath> 精确筛出 <InlineMath>{String.raw`g=h`}</InlineMath>（成功拷贝标签至{' '}
                  <InlineMath>{String.raw`z`}</InlineMath>），剩余约束为 <InlineMath>{String.raw`\sum_{j=2}^r v_j=(r-1)v_1`}</InlineMath>。
                </li>
                <li>
                  <strong>第二次二次退化</strong>：在剩余支撑上，局域权和满足恒等式{' '}
                  <InlineMath>{String.raw`\sum_{j=2}^r v_j^2 - (r-1)v_1^2 = \sum_{j=2}^r (v_j - v_1)^2 \ge 0`}</InlineMath>。
                  再次退化令 <InlineMath>{String.raw`\varepsilon\to 0`}</InlineMath> 精确迫使{' '}
                  <InlineMath>{String.raw`v_1=v_2=\dots=v_r`}</InlineMath>（且独立于 <InlineMath>{String.raw`h`}</InlineMath>），完美析出独立因子{' '}
                  <InlineMath>{String.raw`\Delta_I(q)`}</InlineMath>！
                </li>
              </ol>
              <p>
                由 Lemma 2.1（退化保价）得 <InlineMath>{String.raw`H(T')+\delta(I)\log_2 q \le H(T)+\delta(I\cup\{z\})\log_2 L`}</InlineMath>。
                对张量幂 <InlineMath>{String.raw`T^{\otimes m}`}</InlineMath>（标签数 <InlineMath>{String.raw`q^m`}</InlineMath>）应用此式，两边除以{' '}
                <InlineMath>{String.raw`m`}</InlineMath> 并令 <InlineMath>{String.raw`m\to\infty`}</InlineMath>（因{' '}
                <InlineMath>{String.raw`m^{-1}\log_2(2r(q^m-1)+1)\to\log_2 q`}</InlineMath>）即证增量界。
                对 <InlineMath>{String.raw`A`}</InlineMath> 上的对角张量从 <InlineMath>{String.raw`I=A\cap B`}</InlineMath>{' '}
                出发逐一追加 <InlineMath>{String.raw`B\setminus A`}</InlineMath> 的点并裂项求和，即得次模不等式。
              </p>
            </div>
          }
        >
          <p>
            设 <InlineMath>{String.raw`I`}</InlineMath> 是任意谱空间中的非空有限点集，张量 <InlineMath>{String.raw`T`}</InlineMath>{' '}
            在 <InlineMath>{String.raw`I`}</InlineMath> 的每个点位均携带同一个 <InlineMath>{String.raw`q`}</InlineMath>-态基标签。设{' '}
            <InlineMath>{String.raw`T'`}</InlineMath> 是将该公共标签额外拷贝一份到新点位{' '}
            <InlineMath>{String.raw`z\notin I`}</InlineMath> 所得的张量，则：
          </p>
          <BlockMath>{String.raw`H(T')\;\le\; H(T)+\bigl(\delta(I\cup\{z\})-\delta(I)\bigr)\log_2 q.`}</BlockMath>
          <p className="mt-1.5">
            特别地，<InlineMath>{String.raw`\delta`}</InlineMath> 在任意相交有限集（<InlineMath>{String.raw`A\cap B\ne\emptyset`}</InlineMath>）上满足<strong>次模性（submodularity）</strong>：
          </p>
          <BlockMath>{String.raw`\delta(A\cup B)+\delta(A\cap B)\;\le\;\delta(A)+\delta(B).`}</BlockMath>
        </TheoremBox>

        <p className="text-[15px] leading-relaxed text-[#171C26]">
          拥有 Proposition 5.2 这把利器之后，Theorem 5.3 的证明宛如精密齿轮严丝合缝地咬合。请逐步展开下方 6 步引导证明，追踪从 Behrend 集上界到 Zonotope 夹逼、再到球面支撑函数稠密性的每一环：
        </p>

        <GuidedProof
          title="Theorem 5.3 完整证明：欧氏谱平坦上的平均宽度与三角形半周长律"
          subtitle="结合 Behrend 无 3-AP 集（上界）、Proposition 5.2 线段可加性与 T + (−T) Zonotope（下界）以及 Lemma 5.4（多胞体推广）"
          steps={THEOREM_5_3_STEPS}
        />

        <p className="text-[15px] leading-relaxed text-[#171C26]">
          为了把证明中最具洞察力的两步——<strong>Behrend 无 3-AP 筛为何能零串扰抽出对角张量</strong>，以及{' '}
          <strong><InlineMath>{String.raw`T+(-T)`}</InlineMath> 为何恰好是三条边生成的 Zonotope</strong>——看得一清二楚，请操作下方的双标签交互检验器：
        </p>

        <BehrendZonotopeLab />
      </Section>

      {/* ================================================================
          Section 4.4: Existence Theorem (Theorem 1.2) & 5-Node ProofMap
         ================================================================ */}
      <Section
        id="ch4-sec4"
        number="4.4"
        title="存在性定理（Theorem 1.2）：自由费米子 CAT(0) 与超立方体排除"
        subtitle="如何从零证明任意域上都存在任意高维的欧氏谱平坦？"
      >
        <p className="text-[15px] leading-relaxed text-[#171C26]">
          Theorem 5.3 回答了「如果欧氏谱平坦存在，它的价格必须是什么」，但更深的问题是：<strong>为什么在任意域{' '}
          <InlineMath>{String.raw`k`}</InlineMath>（哪怕是仅有两元素的有限域 <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath>！）上，必然存在任意高维{' '}
          <InlineMath>{String.raw`d`}</InlineMath> 的欧氏谱平坦 <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath>？</strong>
        </p>

        <TheoremBox
          kind="theorem"
          title="任意维欧氏谱平坦的存在性（Existence of Spectral Flats）"
          source="Euclidean, Theorem 1.2"
          badge="preprint-lean"
        >
          <p>
            在任意域 <InlineMath>{String.raw`k`}</InlineMath> 上，对任意正整数维数 <InlineMath>{String.raw`d\ge 1`}</InlineMath>，均存在一个{' '}
            <InlineMath>{String.raw`d`}</InlineMath>-维欧氏谱平坦（即等距拷贝的 <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath>，其二元导线价格精确等于欧氏距离，且在一切有限子集上由兼容的 Strassen 谱点实现）。
          </p>
        </TheoremBox>

        <p className="text-[15px] leading-relaxed text-[#171C26]">
          令人震撼的是，论文并不是「显式写出一个解析公式」来构造 <InlineMath>{String.raw`\mathbb{R}^d`}</InlineMath> 谱点，而是先用<strong>外代数反对易子</strong>与<strong>整系数自由费米子交叉分解</strong>证明「所有完备测地谱空间天然都是{' '}
          <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 非正曲率空间（Theorem 4.3）」，随后采取<strong>反证法</strong>：假设某个素域{' '}
          <InlineMath>{String.raw`\mathbb{F}_p`}</InlineMath> 的平坦维数封顶于有限整数 <InlineMath>{String.raw`k\ge 1`}</InlineMath>，从而一致排除{' '}
          <InlineMath>{String.raw`(k+1)`}</InlineMath>-维立方体 <InlineMath>{String.raw`Q_{k+1}`}</InlineMath>——这一几何缺口竟然允许人们将任意通用计算网络压缩到违背对角化定理的程度！
        </p>

        <Callout type="intuition" title="为什么「计算复杂度的对角化」能用来证明纯几何存在性？">
          <p>
            这与 Ryan Williams「更快的算法蕴含电路下界」的思想遥相呼应，而此处走向了更高一层的反向转化：如果谱空间里<strong>缺少</strong>高维欧氏几何（即缺少{' '}
            <InlineMath>{String.raw`(k+1)`}</InlineMath>-维立方体），那么每一个非平凡张量网络都会被迫出现「几何松弛空间」（非正曲率中点与端口图能量盈余），这些盈余能通过 Strassen 严格比较被编译成真实的<strong>张量网络压缩恒等式</strong>，最终把一台通用 RAM 机器压缩到足以在自身网格上自指构造{' '}
            <InlineMath>{String.raw`Z=\widehat{Z}+I`}</InlineMath> 的荒谬境地！因此，<strong>高维欧氏几何必然存在于张量渐近谱之中，正是计算不可任意压缩性的几何投影</strong>。
          </p>
        </Callout>

        <p className="text-[15px] leading-relaxed text-[#171C26]">
          点击下方 5 节点证明全景图中的任意节点，展开查看每一步的关键定理、精确代数恒等式与几何逻辑衔接：
        </p>

        <ProofMap title="Theorem 1.2（存在性定理）五阶段反证路线全景图" nodes={EXISTENCE_PROOF_NODES} />

        <TheoremBox
          kind="theorem"
          title="移位交叉分解与 CAT(0) 非正曲率（Shifted Crossing & Curvature）"
          source="Euclidean, Theorem 4.1, Lemma 4.2 & Theorem 4.3"
          badge="preprint-lean"
        >
          <p className="mb-2">
            对任意 <InlineMath>{String.raw`t,u>0`}</InlineMath>、记 <InlineMath>{String.raw`S=t^2+u^2`}</InlineMath> 及任意位移{' '}
            <InlineMath>{String.raw`-S<\delta<S`}</InlineMath>，存在整系数张量分解（从而在<strong>一切域</strong>上成立）
          </p>
          <BlockMath>{String.raw`E_{X_+X_-}\!\bigl(2^{nt+o(n)}\bigr)\,E_{Y_+Y_-}\!\bigl(2^{nu+o(n)}\bigr)\;=\;T_+ + T_-,`}</BlockMath>
          <p className="my-2">
            使得 <InlineMath>{String.raw`T_+`}</InlineMath> 跨割 <InlineMath>{String.raw`X_+Y_+\mid X_-Y_-`}</InlineMath>{' '}
            与 <InlineMath>{String.raw`T_-`}</InlineMath> 跨割 <InlineMath>{String.raw`X_+Y_-\mid X_-Y_+`}</InlineMath> 的矩阵扁平化秩分别不超过{' '}
            <InlineMath>{String.raw`2^{n\sqrt{S+\delta}+o(n)}`}</InlineMath> 与 <InlineMath>{String.raw`2^{n\sqrt{S-\delta}+o(n)}`}</InlineMath>。
            由此导出：
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>
              <strong>赋范平面刚性（Lemma 4.2）</strong>：任何局部可由谱导线度量实现的实赋范平面必满足对偶平行四边形法则，从而必为欧氏内积空间！
            </li>
            <li>
              <strong>全局非正曲率（Theorem 4.3）</strong>：一切完备测地谱空间均为{' '}
              <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath>（Hadamard）空间，满足中点平方不等式{' '}
              <InlineMath>{String.raw`d(z,x)^2+d(z,y)^2\ge 2d(z,m)^2+\tfrac12 d(x,y)^2`}</InlineMath> 与四点四边形不等式{' '}
              <InlineMath>{String.raw`d(A,C)^2+d(B,D)^2\le d(A,B)^2+d(B,C)^2+d(C,D)^2+d(D,A)^2`}</InlineMath>。
            </li>
          </ul>
        </TheoremBox>
      </Section>

      {/* ================================================================
          Section 4.5: Exercises (ex-4-1 .. ex-4-4)
         ================================================================ */}
      <Section
        id="ch4-sec5"
        number="4.5"
        title="本章习题与严谨检验"
        subtitle="巩固欧氏价格计算、Behrend 筛选机制、次模拷贝不等式与赋范平面刚性"
      >
        <div className="space-y-4">
          <ExerciseCard
            id="ex-4-1"
            number={1}
            difficulty="basic"
            title="凸包内外加点的欧氏张量价格与边际增量"
            prompt={
              <div className="space-y-1.5">
                <p>
                  在平面 <InlineMath>{String.raw`\mathbb{R}^2`}</InlineMath> 上考虑 3-4-5 直角三角形顶点集{' '}
                  <InlineMath>{String.raw`S=\{(0,0),(4,0),(0,3)\}`}</InlineMath>，取共享字母表大小{' '}
                  <InlineMath>{String.raw`q=8`}</InlineMath>。
                </p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>
                    计算精确共享标签价格 <InlineMath>{String.raw`H(\Delta_S(8))`}</InlineMath>，并与三边独立导线总价比较。
                  </li>
                  <li>
                    若分别向 <InlineMath>{String.raw`S`}</InlineMath> 新增重心 <InlineMath>{String.raw`v_1=(4/3,1)`}</InlineMath>{' '}
                    或外部顶点 <InlineMath>{String.raw`v_2=(4,3)`}</InlineMath>，求两种情形下的边际增量{' '}
                    <InlineMath>{String.raw`H(\Delta_{S\cup\{v_i\}}(8))-H(\Delta_S(8))`}</InlineMath>。
                  </li>
                </ol>
              </div>
            }
            hint={
              <>
                利用二维半周长律 <InlineMath>{String.raw`W(A)=\tfrac12\operatorname{Per}(\operatorname{conv} A)`}</InlineMath>{' '}
                以及 <InlineMath>{String.raw`\log_2 8 = 3`}</InlineMath>；判断 <InlineMath>{String.raw`v_1,v_2`}</InlineMath>{' '}
                是否属于 <InlineMath>{String.raw`\operatorname{conv}(S)`}</InlineMath>。
              </>
            }
            solution={
              <div className="space-y-2 text-sm leading-relaxed">
                <p>
                  1. 三角形边长分别为 <InlineMath>{String.raw`4,3,5`}</InlineMath>，周长{' '}
                  <InlineMath>{String.raw`\operatorname{Per}(\operatorname{conv} S)=12`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`W(S)=6`}</InlineMath>。由于 <InlineMath>{String.raw`\log_2 8=3`}</InlineMath>，有
                  <BlockMath>{String.raw`H(\Delta_S(8)) = W(S)\log_2 8 = 6\times 3 = 18.`}</BlockMath>
                  而三边独立导线张量积的价格为 <InlineMath>{String.raw`(4+3+5)\log_2 8 = 36`}</InlineMath>，恰好是对角张量价格的{' '}
                  <InlineMath>{String.raw`2`}</InlineMath> 倍。
                </p>
                <p>
                  2. 重心 <InlineMath>{String.raw`v_1=\tfrac13(0,0)+\tfrac13(4,0)+\tfrac13(0,3)\in\operatorname{conv}(S)`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`\operatorname{conv}(S\cup\{v_1\})=\operatorname{conv}(S)`}</InlineMath>，边际增量为{' '}
                  <InlineMath>{String.raw`0`}</InlineMath>！
                  而加入 <InlineMath>{String.raw`v_2=(4,3)`}</InlineMath> 后凸包变为 <InlineMath>{String.raw`4\times 3`}</InlineMath>{' '}
                  矩形，周长为 <InlineMath>{String.raw`2(4+3)=14`}</InlineMath>，<InlineMath>{String.raw`W(S\cup\{v_2\})=7`}</InlineMath>，故边际增量为{' '}
                  <InlineMath>{String.raw`(7-6)\log_2 8 = 3`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-4-2"
            number={2}
            difficulty="intermediate"
            title="为何 Behrend 筛选必须「无三项等差数列」？"
            prompt={
              <p>
                在 Theorem 5.3 上界证明的局部筛选中，我们在三顶点分别保留{' '}
                <InlineMath>{String.raw`j-i\in B`}</InlineMath>、<InlineMath>{String.raw`k-j\in B`}</InlineMath>、{' '}
                <InlineMath>{String.raw`k-i\in 2B`}</InlineMath>。假设有人错误地选取了包含 3-AP 的集合{' '}
                <InlineMath>{String.raw`B=\{1,2,3\}`}</InlineMath>（取 <InlineMath>{String.raw`n=9`}</InlineMath>），请显式找出至少两组具有相同{' '}
                <InlineMath>{String.raw`(i,k)`}</InlineMath> 端点对但不同 <InlineMath>{String.raw`j`}</InlineMath> 值的幸存三元组，并说明这为什么破坏了对角张量{' '}
                <InlineMath>{String.raw`\Delta_T`}</InlineMath> 的结构。
              </p>
            }
            hint={
              <>
                利用 <InlineMath>{String.raw`1+3=2\cdot 2`}</InlineMath>，固定 <InlineMath>{String.raw`i=1`}</InlineMath> 与{' '}
                <InlineMath>{String.raw`k=5`}</InlineMath>，检验 <InlineMath>{String.raw`j\in\{2,3,4\}`}</InlineMath> 哪些满足全部三个条件。
              </>
            }
            solution={
              <div className="space-y-2 text-sm leading-relaxed">
                <p>
                  取 <InlineMath>{String.raw`i=1, k=5`}</InlineMath>，此时 <InlineMath>{String.raw`k-i=4=2\cdot 2\in 2B`}</InlineMath>。
                  对 <InlineMath>{String.raw`j=2,3,4`}</InlineMath> 分别检验差值对 <InlineMath>{String.raw`(j-i,k-j)`}</InlineMath>：
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <InlineMath>{String.raw`(i,j,k)=(1,2,5)`}</InlineMath>：<InlineMath>{String.raw`j-i=1\in B,\;k-j=3\in B`}</InlineMath>（非对角串扰项！）；
                  </li>
                  <li>
                    <InlineMath>{String.raw`(i,j,k)=(1,3,5)`}</InlineMath>：<InlineMath>{String.raw`j-i=2\in B,\;k-j=2\in B`}</InlineMath>（主对角项）；
                  </li>
                  <li>
                    <InlineMath>{String.raw`(i,j,k)=(1,4,5)`}</InlineMath>：<InlineMath>{String.raw`j-i=3\in B,\;k-j=1\in B`}</InlineMath>（非对角串扰项！）。
                  </li>
                </ul>
                <p>
                  在对角张量 <InlineMath>{String.raw`\Delta_T(N)=\sum_{\alpha=1}^N e_\alpha^{(a)}\otimes e_\alpha^{(b)}\otimes e_\alpha^{(c)}`}</InlineMath>{' '}
                  中，三个顶点的局域基下标之间必须构成严格的一一对应（任意一个顶点看到自己的坐标对即可唯一确定整个三元组）。
                  上述三个幸存三元组在第三个顶点处共享完全相同的坐标对 <InlineMath>{String.raw`(i,k)=(1,5)`}</InlineMath>，却对应三个不同的{' '}
                  <InlineMath>{String.raw`j`}</InlineMath>，因而出现秩坍缩/串扰，不再是规模为 <InlineMath>{String.raw`m|B|`}</InlineMath> 的对角张量。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-4-3"
            number={3}
            difficulty="intermediate"
            title="从两点共享到第三点的精确边际上界"
            prompt={
              <p>
                在任意谱空间（不假设欧氏平坦！）中，结合 Proposition 5.2 与三角形 Behrend 上界{' '}
                <InlineMath>{String.raw`2\delta(\{a,b,z\})\le d(a,b)+d(b,z)+d(z,a)`}</InlineMath>，证明：若张量{' '}
                <InlineMath>{String.raw`T`}</InlineMath> 在两点 <InlineMath>{String.raw`a,b`}</InlineMath> 已共享一个{' '}
                <InlineMath>{String.raw`q`}</InlineMath>-态标签，则将其额外拷贝到第三点 <InlineMath>{String.raw`z`}</InlineMath>{' '}
                所得张量 <InlineMath>{String.raw`T'`}</InlineMath> 满足
                <BlockMath>{String.raw`H(T') - H(T)\;\le\;\frac{1}{2}\bigl(d(a,z)+d(z,b)-d(a,b)\bigr)\log_2 q.`}</BlockMath>
                由此说明：在任何测地谱空间中，把公共标签拷贝到连接 <InlineMath>{String.raw`a,b`}</InlineMath> 的测地线段上任意一点，额外代价为{' '}
                <InlineMath>{String.raw`0`}</InlineMath>。
              </p>
            }
            hint={
              <>
                直接令 Proposition 5.2 中的 <InlineMath>{String.raw`I=\{a,b\}`}</InlineMath>，并代入{' '}
                <InlineMath>{String.raw`\delta(\{a,b\})=d(a,b)`}</InlineMath> 与 Behrend 上界。
              </>
            }
            solution={
              <div className="space-y-2 text-sm leading-relaxed">
                <p>
                  令 Proposition 5.2 中 <InlineMath>{String.raw`I=\{a,b\}`}</InlineMath>，注意到两点对角张量即导线，故{' '}
                  <InlineMath>{String.raw`\delta(\{a,b\})=d(a,b)`}</InlineMath>，于是
                  <BlockMath>{String.raw`H(T')-H(T)\;\le\;\bigl(\delta(\{a,b,z\})-d(a,b)\bigr)\log_2 q.`}</BlockMath>
                  再代入 Behrend 筛选给出的一般谱空间上界{' '}
                  <InlineMath>{String.raw`\delta(\{a,b,z\})\le \tfrac12\bigl(d(a,b)+d(b,z)+d(z,a)\bigr)`}</InlineMath>（该步只用到局部投影和导线价格，无需欧氏平坦！），立即得到：
                  <BlockMath>{String.raw`\delta(\{a,b,z\})-d(a,b)\;\le\;\frac{1}{2}\bigl(d(a,z)+d(z,b)-d(a,b)\bigr).`}</BlockMath>
                  当 <InlineMath>{String.raw`z`}</InlineMath> 落在连接 <InlineMath>{String.raw`a,b`}</InlineMath> 的测地线段上时，{' '}
                  <InlineMath>{String.raw`d(a,z)+d(z,b)=d(a,b)`}</InlineMath>，右端精确为 <InlineMath>{String.raw`0`}</InlineMath>；又因舍弃点{' '}
                  <InlineMath>{String.raw`z`}</InlineMath> 的拷贝恢复 <InlineMath>{String.raw`T`}</InlineMath>（单调性给{' '}
                  <InlineMath>{String.raw`H(T')\ge H(T)`}</InlineMath>），故额外代价严格等于 <InlineMath>{String.raw`0`}</InlineMath>。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-4-4"
            number={4}
            difficulty="challenge"
            title="检验 Lemma 4.2（赋范平面刚性）为何排除 ℓ∞ 平面"
            prompt={
              <div className="space-y-1.5">
                <p>
                  考虑二维赋范空间 <InlineMath>{String.raw`V=(\mathbb{R}^2,\|\cdot\|_\infty)`}</InlineMath>，其范数为{' '}
                  <InlineMath>{String.raw`\|(u_1,u_2)\|_\infty=\max(|u_1|,|u_2|)`}</InlineMath>，对偶范数为{' '}
                  <InlineMath>{String.raw`\|(f_1,f_2)\|_* = \|(f_1,f_2)\|_1 = |f_1|+|f_2|`}</InlineMath>。
                </p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>
                    在光滑单位向量 <InlineMath>{String.raw`x=(1,0)`}</InlineMath> 与 <InlineMath>{String.raw`y=(0,1)`}</InlineMath>{' '}
                    处求范数的导数（对偶单位向量）<InlineMath>{String.raw`f,g`}</InlineMath>，并取 <InlineMath>{String.raw`t=u=1`}</InlineMath>，
                    计算 <InlineMath>{String.raw`A_\pm=\|f\pm g\|_1`}</InlineMath>，检验它们严格违反对偶平行四边形不等式{' '}
                    <InlineMath>{String.raw`A_+^2+A_-^2\le 2(t^2+u^2)`}</InlineMath>。
                  </li>
                  <li>
                    在移位交叉定理（Theorem 4.1）中取 <InlineMath>{String.raw`S=t^2+u^2=2`}</InlineMath>，应如何选取{' '}
                    <InlineMath>{String.raw`\delta\in(-2,2)`}</InlineMath> 以及中心方向 <InlineMath>{String.raw`z_\pm`}</InlineMath>（满足{' '}
                    <InlineMath>{String.raw`\|z_\pm\|_\infty=1`}</InlineMath>），使 <InlineMath>{String.raw`T_+`}</InlineMath> 与{' '}
                    <InlineMath>{String.raw`T_-`}</InlineMath> 的线性省价系数 <InlineMath>{String.raw`A_\pm-\sqrt{S\pm\delta}`}</InlineMath>{' '}
                    同时严格为正，从而推翻 <InlineMath>{String.raw`\ell_\infty`}</InlineMath> 平面可由谱导线度量实现？
                  </li>
                </ol>
              </div>
            }
            hint={
              <>
                在 <InlineMath>{String.raw`(1,0)`}</InlineMath> 附近 <InlineMath>{String.raw`\|(1+\Delta_1,\Delta_2)\|_\infty = 1+\Delta_1`}</InlineMath>，
                故 <InlineMath>{String.raw`f=(1,0)`}</InlineMath>；同理 <InlineMath>{String.raw`g=(0,1)`}</InlineMath>。利用{' '}
                <InlineMath>{String.raw`S-A_-^2 < \delta < A_+^2-S`}</InlineMath> 选择 <InlineMath>{String.raw`\delta`}</InlineMath>。
              </>
            }
            solution={
              <div className="space-y-2 text-sm leading-relaxed">
                <p>
                  1. 在 <InlineMath>{String.raw`x=(1,0)`}</InlineMath> 附近 <InlineMath>{String.raw`|x_1|>|x_2|`}</InlineMath>，范数局部等于{' '}
                  <InlineMath>{String.raw`x_1`}</InlineMath>，其导数为 <InlineMath>{String.raw`f=(1,0)`}</InlineMath>；同理在{' '}
                  <InlineMath>{String.raw`y=(0,1)`}</InlineMath> 处导数为 <InlineMath>{String.raw`g=(0,1)`}</InlineMath>。取{' '}
                  <InlineMath>{String.raw`t=u=1`}</InlineMath> 得：
                  <BlockMath>{String.raw`A_+=\|f+g\|_1=|(1,1)|_1=2,\qquad A_-=\|f-g\|_1=|(1,-1)|_1=2.`}</BlockMath>
                  于是 <InlineMath>{String.raw`A_+^2+A_-^2=4+4=8 > 4 = 2(1^2+1^2)`}</InlineMath>，严格违背对偶平行四边形法则！
                </p>
                <p>
                  2. 此时 <InlineMath>{String.raw`S=t^2+u^2=2`}</InlineMath>，条件 <InlineMath>{String.raw`S-A_-^2<\delta<A_+^2-S`}</InlineMath>{' '}
                  即 <InlineMath>{String.raw`-2<\delta<2`}</InlineMath>，最对称的选择就是 <InlineMath>{String.raw`\delta=0`}</InlineMath>！
                  取使 <InlineMath>{String.raw`(f\pm g)(z_\pm)`}</InlineMath> 取最大值 <InlineMath>{String.raw`2`}</InlineMath> 的单位向量{' '}
                  <InlineMath>{String.raw`z_+=(1,1)`}</InlineMath> 与 <InlineMath>{String.raw`z_-=(1,-1)`}</InlineMath>（均有{' '}
                  <InlineMath>{String.raw`\|z_\pm\|_\infty=1`}</InlineMath>）。当辅助中心置于 <InlineMath>{String.raw`\pm\varepsilon z_+`}</InlineMath>{' '}
                  和 <InlineMath>{String.raw`\pm\varepsilon z_-`}</InlineMath> 时，两个因子 <InlineMath>{String.raw`T_+,T_-`}</InlineMath>{' '}
                  的归一化价格均为
                  <BlockMath>{String.raw`2 - \varepsilon\bigl(2-\sqrt{2}\bigr) + o(\varepsilon) \;<\; 2`}</BlockMath>
                  （线性省价系数 <InlineMath>{String.raw`2-\sqrt{2}\approx 0.586 > 0`}</InlineMath>！）。由普通和次可加性，
                  <InlineMath>{String.raw`T_++T_-`}</InlineMath> 的渐近价格严格小于 <InlineMath>{String.raw`2`}</InlineMath>，与原两条导线乘积价格{' '}
                  <InlineMath>{String.raw`t+u=2`}</InlineMath> 矛盾！故 <InlineMath>{String.raw`\ell_\infty`}</InlineMath> 平面永远无法被任何谱导线度量实现。
                </p>
              </div>
            }
          />
        </div>
      </Section>

      <ChapterTakeaway
        points={[
          <>
            <strong>核心恒等式（Theorem 1.1 &amp; 5.3）</strong>：在任意域与任意有限维欧氏空间中（Lean 4 已形式化），存在兼容谱价格使两点导线等于欧氏距离、多点共享标签等于归一化平均宽度{' '}
            <InlineMath>{String.raw`H(\Delta_S(q))=W(S)\log_2 q`}</InlineMath>（二维即半周长）。
          </>,
          <>
            <strong>双边锁定引擎</strong>：Behrend 无 3-AP 集筛给出上界 <InlineMath>{String.raw`2\delta(T)\le\operatorname{Per}(T)`}</InlineMath>；二次 Laurent 退化（Proposition 5.2）给出次模性与线段可加性，再借 Zonotope{' '}
            <InlineMath>{String.raw`T+(-T)=[0,e_1]+[0,e_2]+[0,e_3]`}</InlineMath> 与球面支撑函数稠密性（Lemma 5.4）锁死精确等号。
          </>,
          <>
            <strong>曲率与存在性</strong>：外代数反对易子与整系数自由费米子移位交叉强制一切完备测地谱空间均为{' '}
            <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 空间；假设平坦维数封顶将触发 <InlineMath>{String.raw`(k+1)`}</InlineMath>-超立方体排除，借左路端口图压缩与右路催化剂路由导出通用 RAM 自指对角化矛盾。
          </>,
        ]}
        nextHint="下一章（第 5 章）将立即把欧氏张量几何与非欧 CAT(0) 三脚架投入实战：一口气攻克 Valiant 层次分离、ω = 9/4 矩阵乘法精确指数、FFT 与整数乘法对数指数 1/2，以及 Erdős–Rado 向日葵指数界！"
      />
    </ChapterLayout>
  );
}
