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
import { TripodOmegaLab, ValiantSunflowerLab } from '../labs/ComplexityTripodLab';

const TRIPOD_OMEGA_STEPS: GuidedProofStep[] = [
  {
    label: '步骤 1 · 矩阵乘法张量作为三边导线三角',
    claim: (
      <>
        将 <InlineMath>{String.raw`n\times n`}</InlineMath> 矩阵乘法张量{' '}
        <InlineMath>{String.raw`T_n`}</InlineMath> 的三个指标组分别置于谱空间的三点{' '}
        <InlineMath>{String.raw`A,B,C`}</InlineMath>，其精确价格等于三边导线长之和乘以{' '}
        <InlineMath>{String.raw`\log_2 n`}</InlineMath>。
      </>
    ),
    formula: String.raw`T_n=\sum_{i,j,k=1}^n e_{ij}^{(A)}\otimes e_{jk}^{(B)}\otimes e_{ki}^{(C)} \;\simeq\; E_{AB}(n)\otimes E_{BC}(n)\otimes E_{CA}(n) \implies H(T_n)=\bigl(d(A,B)+d(B,C)+d(C,A)\bigr)\log_2 n`,
    reason: (
      <>
        三个哑指标 <InlineMath>{String.raw`i,j,k\in[n]`}</InlineMath> 各自恰好在两个位置出现，因此{' '}
        <InlineMath>{String.raw`T_n`}</InlineMath> 精确分解为三条独立 <InlineMath>{String.raw`n`}</InlineMath>-维导线的张量积。
        由价格的张量积可加性，记周长 <InlineMath>{String.raw`P=d(A,B)+d(B,C)+d(C,A)`}</InlineMath>，即有{' '}
        <InlineMath>{String.raw`H(T_n)=P\log_2 n`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 2 · 秩分解给出的普遍周长/共享率下界',
    claim: (
      <>
        若 <InlineMath>{String.raw`T_n`}</InlineMath> 拥有秩为 <InlineMath>{String.raw`r`}</InlineMath>{' '}
        的双线性分解（乃至几何边界秩 <InlineMath>{String.raw`\le r`}</InlineMath>），则单个三方共享标签{' '}
        <InlineMath>{String.raw`\Delta_{\{A,B,C\}}(r)`}</InlineMath> 经局部映射即可生成{' '}
        <InlineMath>{String.raw`T_n`}</InlineMath>，迫使矩阵乘法指数不小于周长与共享率之比。
      </>
    ),
    formula: String.raw`T_n \le \Delta_{\{A,B,C\}}(r) \implies P\log_2 n \le D\log_2 r \implies \omega_F \;\ge\; \frac{P}{D}\qquad\bigl(D=\delta(\{A,B,C\})\bigr)`,
    reason: (
      <>
        在秩-<InlineMath>{String.raw`r`}</InlineMath> 分解{' '}
        <InlineMath>{String.raw`T_n=\sum_{\ell=1}^r u_\ell^{(A)}\otimes v_\ell^{(B)}\otimes w_\ell^{(C)}`}</InlineMath>{' '}
        中，三个位置共享同一个项号 <InlineMath>{String.raw`\ell\in[r]`}</InlineMath> 并各自施加线性映射{' '}
        <InlineMath>{String.raw`e_\ell\mapsto u_\ell,v_\ell,w_\ell`}</InlineMath>。由价格单调性（及 Zariski 闭包保价 Lemma 2.1）立刻给出{' '}
        <InlineMath>{String.raw`\log_2 r / \log_2 n \ge P/D`}</InlineMath>，对张量幂取极限得 <InlineMath>{String.raw`\omega_F\ge P/D`}</InlineMath>。
      </>
    ),
  },
  {
    label: '步骤 3 · 欧氏平坦的根本天花板：为何永远停在 2？',
    claim: (
      <>
        在任意欧氏谱平坦 <InlineMath>{String.raw`\mathbb{R}^D`}</InlineMath> 上，第 4 章 Theorem 5.3 强制{' '}
        <InlineMath>{String.raw`D=W(\{A,B,C\})=P/2`}</InlineMath>，导致比值恒死锁在 <InlineMath>{String.raw`2`}</InlineMath>。
      </>
    ),
    formula: String.raw`\text{在任意欧氏平坦 }\mathbb{R}^D\text{ 中：}\quad \frac{P}{D}\;=\;\frac{P}{P/2}\;=\;2`,
    reason: (
      <>
        无论怎么在欧氏空间中拉伸、旋转或选择高维三角形，三点对角容量永远精确等于半周长 <InlineMath>{String.raw`P/2`}</InlineMath>。
        这说明：任何依赖欧氏平坦的谱价格，至多只能证明平凡的输入/输出规模下界 <InlineMath>{String.raw`\omega_F\ge 2`}</InlineMath>；
        要突破 <InlineMath>{String.raw`2`}</InlineMath>，<strong>必须主动离开欧氏平坦，寻找真正的非欧 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 谱空间！</strong>
      </>
    ),
  },
  {
    label: '步骤 4 · 转向非欧 CAT(0) 三脚架：精确击中 9/4',
    claim: (
      <>
        取三条单位臂汇于中心 <InlineMath>{String.raw`O`}</InlineMath> 的非欧 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath>{' '}
        三脚架（tripod）：三端点两两测地距离为 <InlineMath>{String.raw`2`}</InlineMath>（周长 <InlineMath>{String.raw`P=6`}</InlineMath>），
        而非欧三方共享标签率仅为 <InlineMath>{String.raw`D=8/3`}</InlineMath>，精准导出 <InlineMath>{String.raw`9/4`}</InlineMath>！
      </>
    ),
    formula: String.raw`d(A,B)=d(B,C)=d(C,A)=2 \implies P=6,\qquad D=\frac{8}{3} < 3 \implies \omega_F \;\ge\; \frac{6}{8/3}\;=\;\frac{9}{4}=2.25`,
    reason: (
      <>
        在度量三脚架上，任意两端点间的最短路都必须绕经中心枢纽 <InlineMath>{String.raw`O`}</InlineMath>，因此周长为{' '}
        <InlineMath>{String.raw`2+2+2=6`}</InlineMath>（在欧氏平面上不可能有 4 个点满足三外点到中心距 1 且彼此两两距 2！）。
        当共享标签率取到临界值 <InlineMath>{String.raw`D=8/3`}</InlineMath>（由矩形乘法解码器与多项式乘法刚性决定）时，
        下界直接触达已知上界 <InlineMath>{String.raw`9/4`}</InlineMath>！
      </>
    ),
  },
  {
    label: '步骤 5 · 反证法闭环：三脚架排除 ⇒ 球面张量压缩 ⇒ 互异性检验矛盾',
    claim: (
      <>
        若存在任意域上严格低于 <InlineMath>{String.raw`9/4`}</InlineMath> 的矩阵乘法算法，则上述单位三脚架在所有谱空间中被一致排除；
        这一排除驱动球面张量价格同步与网络迭代压缩，最终撞碎多表互异性检验的绝对下界！
      </>
    ),
    formula: String.raw`\omega_F < \frac{9}{4} \;\implies\; \text{三脚架排除} \;\implies\; \text{均摊网络体积 } O(w^\eta) \;\text{ 矛盾于 }\; \Omega(w^\sigma)`,
    reason: (
      <>
        具体逻辑分为四环（对应预印本 Parts I–IV）：① 将假设的严格省幂算法特化至有限域，三脚架排除迫使「球面张量（sphere tensors）」在单次扩张中实现价格同步；
        ② 结合同步价格与费米子收缩，造出每条记录开销 <InlineMath>{String.raw`O(u^p)\;(p<2)`}</InlineMath> 的稳定排序/批量查表（Part II）以及降低平方腿宽和的局域集中（Part III）；
        ③ 迭代压缩把任意含 <InlineMath>{String.raw`e`}</InlineMath> 外部比特、规模 <InlineMath>{String.raw`\le e^{1.05}`}</InlineMath> 的三价张量网络的张量幂压低对数幂次（张量幂压缩定理）；
        ④ 应用于「判定 <InlineMath>{String.raw`t\le 2^w`}</InlineMath> 个长为 <InlineMath>{String.raw`2^w`}</InlineMath> 的 <InlineMath>{String.raw`2w`}</InlineMath>-比特词表是否各自无重复」的互异性检验网络，压至{' '}
        <InlineMath>{String.raw`O(w^\eta)`}</InlineMath> 每输入比特，与无条件批量下界 <InlineMath>{String.raw`\Omega(w^\sigma)`}</InlineMath>（多表互异性下界定理）彻底矛盾！
      </>
    ),
  },
];

const MATRIX_ROADMAP_NODES: ProofNode[] = [
  {
    id: 'strict-saving',
    title: '1. 假设存在严格省幂：ω < 9/4',
    formula: String.raw`\exists\,\varepsilon>0:\; \operatorname{rank}_{\mathbb{F}_q}(T_n) \le n^{9/4-\varepsilon}`,
    summary: '将假设的快速双线性算法特化到有限域，并触发非欧 CAT(0) 三脚架的一致排除',
    accent: 'rose',
    detail: (
      <p className="text-sm leading-relaxed">
        单个给出 <InlineMath>{String.raw`\omega < 9/4`}</InlineMath> 的双线性算法经有限生成环特化可落入某个有限域{' '}
        <InlineMath>{String.raw`\mathbb{F}_q`}</InlineMath>。在此假设下，带有三条单位臂、端点间距 <InlineMath>{String.raw`2`}</InlineMath> 且三方共享率为{' '}
        <InlineMath>{String.raw`8/3`}</InlineMath> 的齐次 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 三脚架不可能出现在任何谱空间中。
      </p>
    ),
  },
  {
    id: 'sphere-sync',
    title: '2. 球面张量价格同步（Part I）',
    formula: String.raw`\text{Tripod Exclusion} \implies \text{Preferred Site Rigidity on Sphere Tensors}`,
    summary: '排除三脚架迫使一整族带标记点的球面张量在同一谱扩张下同步取到最优中心输运价',
    accent: 'blue',
    detail: (
      <p className="text-sm leading-relaxed">
        如果变动张量参数会导致它在谱空间中的最优中心点分叉漂移，这种移动在极限下必然生长出一个齐次三脚架；
        再由矩形乘法解码器与多项式乘法刚性将该三脚架的共享率锁定为 <InlineMath>{String.raw`8/3`}</InlineMath>（三脚架刚性命题）。
        因此三脚架排除直接锁定了球面张量的同步极值价格，为后续并行网络改写提供精确的几何计价尺。
      </p>
    ),
  },
  {
    id: 'sort-conc',
    title: '3. 稳定排序 (p<2) 与费米子局域集中（Parts II–III）',
    formula: String.raw`\text{Sort cost } O(u^p)\;(p<2) \quad\wedge\quad \sum (\text{leg width})^2 \text{ controlled}`,
    summary: '双轮驱动：批量稳定排序摊销查表代价，费米子收缩把外部比特集中到更少站点',
    accent: 'emerald',
    detail: (
      <p className="text-sm leading-relaxed">
        由球面张量导出的关联不等式给出针对 <InlineMath>{String.raw`2^u`}</InlineMath> 条 <InlineMath>{String.raw`O(u)`}</InlineMath>-宽记录的稳定排序网络，单条代价仅{' '}
        <InlineMath>{String.raw`O(u^p)\;(p<2)`}</InlineMath>；严格不等式 <InlineMath>{String.raw`p<2`}</InlineMath> 至关重要，因为碰撞局域集中控制的恰是腿宽的<strong>平方和</strong>！
        两路结合实现逐轮核心宽度减半（核心宽度缩减引理）与有界度重置。
      </p>
    ),
  },
  {
    id: 'power-compress',
    title: '4. 张量幂体积迭代压缩（Part IV）',
    formula: String.raw`\operatorname{Vol}(\text{Batch}) / \text{input bit} \;=\; O(w^\eta)\quad(\forall\,\eta>0)`,
    summary: '在不融合外部比特的前提下，对任意三价网络反复压缩每份拷贝的对数体积',
    accent: 'amber',
    detail: (
      <p className="text-sm leading-relaxed">
        从初始排序检验网络出发（规模满足 <InlineMath>{String.raw`\le e^{1.05}`}</InlineMath>），执行固定次数的张量幂压缩，
        保持所有 <InlineMath>{String.raw`t\le 2^w`}</InlineMath> 份独立词表的外部比特各自可单独访问，把均摊体积压到任意小的{' '}
        <InlineMath>{String.raw`O(w^\eta)`}</InlineMath> 每输入比特。
      </p>
    ),
  },
  {
    id: 'distinct-contradict',
    title: '5. 撞破独立表互异性检验下界',
    formula: String.raw`O(w^\eta) \;<\; \Omega(w^\sigma)\quad (\eta < \sigma) \;\implies\; \bot \;\implies\; \omega_F = \frac{9}{4}`,
    summary: '与多表互异性检验的绝对路由/计数下界矛盾，完成任意域上 ω = 9/4 的全部证明',
    accent: 'slate',
    detail: (
      <p className="text-sm leading-relaxed">
        判定 <InlineMath>{String.raw`t\le 2^w`}</InlineMath> 份独立输入的 <InlineMath>{String.raw`2^w`}</InlineMath>-词列表是否各自无重复（输出全部检验结果的乘积），
        即便允许不同列表的内部导线任意交织共享，其每输入比特的三价网络体积仍必然超过 <InlineMath>{String.raw`w^\sigma`}</InlineMath>（由标记记录路由与计数下界导出）。
        取 <InlineMath>{String.raw`\eta<\sigma`}</InlineMath> 即产生彻底矛盾！
      </p>
    ),
  },
];

export default function Chapter5() {
  return (
    <ChapterLayout chapterId="ch5">
      {/* ================================================================
          Section 5.1: Prerequisites of Algebraic Complexity Theory
         ================================================================ */}
      <Section
        id="ch5-sec1"
        number="5.1"
        title="代数复杂度论前置基础：算术电路、Valiant 层次与边界复杂度"
        subtitle="从大一多项式与矩阵行列式出发，严格定义 VF、VBP、VP、VNP 与次数分量边界规模"
      >
        <p className="text-[15px] leading-relaxed text-[#171C26]">
          在展示第 4 章的欧氏张量几何如何连破六大复杂度与极值组合难题之前，我们先为大一读者完整搭建<strong>代数复杂度理论（Algebraic Complexity Theory）</strong>的严格定义。
          与图灵机研究「比特串语言判定」不同，代数复杂度理论研究的是：给定任意域 <InlineMath>{String.raw`F`}</InlineMath>，用最少次数的加法、减法与乘法门，如何把一族多元多项式{' '}
          <InlineMath>{String.raw`\{f_n(x_1,\dots,x_{v(n)})\}_{n\ge 1}`}</InlineMath> <strong>作为形式多项式（formal polynomials）</strong>精确计算出来。
        </p>

        <PrerequisiteBox
          title="形式多项式 vs 函数求值（在有限域上极易混淆！）"
          tag="代数基本功"
          defaultOpen={false}
        >
          <p className="text-sm text-slate-700 leading-relaxed">
            在有限域 <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 上，多项式 <InlineMath>{String.raw`x^2`}</InlineMath> 与{' '}
            <InlineMath>{String.raw`x`}</InlineMath> 在每个元素 <InlineMath>{String.raw`0,1\in\mathbb{F}_2`}</InlineMath> 上取值相同，但作为多项式环{' '}
            <InlineMath>{String.raw`\mathbb{F}_2[x]`}</InlineMath> 中的<strong>形式多项式</strong>，它们系数不同，是两个完全不同的对象！
            本章全部算术模型（Valiant 层次、矩阵乘法、FFT、积和式与哈密顿圈）均要求计算结果与目标多项式（或有理函数）作为<strong>形式恒等式</strong>系数逐项一致——这使得结论在包括{' '}
            <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 在内的任意域上都意义严谨。
          </p>
        </PrerequisiteBox>

        <TheoremBox
          kind="definition"
          title="四大代数计算模型与 Valiant 复杂性层次（VF, VBP, VP, VNP）"
          source="Valiant (1979); Valiant's hierarchy, Section 1 & 379.md"
          badge="classical"
        >
          <p className="mb-2">
            考察域 <InlineMath>{String.raw`F`}</InlineMath> 上的形式多项式族{' '}
            <InlineMath>{String.raw`\{f_n\}`}</InlineMath>，要求变元个数与总次数均关于指标{' '}
            <InlineMath>{String.raw`n`}</InlineMath> 呈多项式有界（<InlineMath>{String.raw`\le n^{O(1)}`}</InlineMath>）。按「复用中间结果的自由度」由弱到强定义四个经典复杂性类：
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-sm">
            <li>
              <strong>算术公式类 <InlineMath>{String.raw`\mathrm{VF}(F)`}</InlineMath>（Arithmetic Formulas）</strong>：
              由标量常数与变元作叶节点、二元 <InlineMath>{String.raw`+,-,\times`}</InlineMath> 作内部节点组成的<strong>树状表达式</strong>（每个中间结果扇出为 1，不可复用）。若存在多项式规模的公式计算{' '}
              <InlineMath>{String.raw`f_n`}</InlineMath>，则 <InlineMath>{String.raw`\{f_n\}\in\mathrm{VF}(F)`}</InlineMath>。
            </li>
            <li>
              <strong>代数分支程序类 <InlineMath>{String.raw`\mathrm{VBP}(F)`}</InlineMath>（Algebraic Branching Programs）</strong>：
              带源点 <InlineMath>{String.raw`s`}</InlineMath> 与汇点 <InlineMath>{String.raw`t`}</InlineMath> 的有向无环图，每条边标以变元的仿射线性形式，输出全部{' '}
              <InlineMath>{String.raw`s\to t`}</InlineMath> 路径边权乘积之和（等价于迭代矩阵乘积的单个元素，也等价于多项式阶矩阵的行列式投影，故{' '}
              <InlineMath>{String.raw`\det_n\in\mathrm{VBP}`}</InlineMath>）。
            </li>
            <li>
              <strong>算术电路类 <InlineMath>{String.raw`\mathrm{VP}(F)`}</InlineMath>（Arithmetic Circuits）</strong>：
              允许任意复用中间结果的<strong>有向无环图（DAG）</strong>，门为二元 <InlineMath>{String.raw`+,-,\times`}</InlineMath>；多项式规模精确电路可计算的多项式族构成{' '}
              <InlineMath>{String.raw`\mathrm{VP}(F)`}</InlineMath>。显然有包含链{' '}
              <InlineMath>{String.raw`\mathrm{VF}(F)\subseteq\mathrm{VBP}(F)\subseteq\mathrm{VP}(F)`}</InlineMath>。
            </li>
            <li>
              <strong>非确定性算术类 <InlineMath>{String.raw`\mathrm{VNP}(F)`}</InlineMath>（Valiant's NP）</strong>：
              若存在多项式 <InlineMath>{String.raw`p(n)`}</InlineMath> 与验证者电路族 <InlineMath>{String.raw`\{g_n\}\in\mathrm{VP}(F)`}</InlineMath>，使得
              <BlockMath>{String.raw`f_n(x)\;=\;\sum_{e\in\{0,1\}^{p(n)}} g_n(x,e),`}</BlockMath>
              则称 <InlineMath>{String.raw`\{f_n\}\in\mathrm{VNP}(F)`}</InlineMath>。经典代表包括：
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>
                  <strong>积和式（Permanent）</strong>：<InlineMath>{String.raw`\operatorname{Per}_N(X)=\sum_{\pi\in S_N}\prod_{i=1}^N X_{i,\pi(i)}`}</InlineMath>（在{' '}
                  <InlineMath>{String.raw`\operatorname{char} F\ne 2`}</InlineMath> 时 <InlineMath>{String.raw`\mathrm{VNP}`}</InlineMath>-完全）；
                </li>
                <li>
                  <strong>有向哈密顿圈多项式</strong>：<InlineMath>{String.raw`\operatorname{HC}_N(X)=\sum_{\text{单圈 }\pi\in S_N}\prod_{i=1}^N X_{i,\pi(i)}`}</InlineMath>（在<strong>任意域</strong>上均{' '}
                  <InlineMath>{String.raw`\mathrm{VNP}`}</InlineMath>-完全）；
                </li>
                <li>
                  <strong>图状态和（Graph State Sum）</strong>：对有限无环多重图 <InlineMath>{String.raw`G=(V,E)`}</InlineMath> 与每边{' '}
                  <InlineMath>{String.raw`q`}</InlineMath> 个状态，每个顶点 <InlineMath>{String.raw`v`}</InlineMath> 放一张独立变元表{' '}
                  <InlineMath>{String.raw`X_{v,\alpha}\;(\alpha\in[q]^{E(v)})`}</InlineMath>，定义
                  <BlockMath>{String.raw`Z_{G,q}(X)\;=\;\sum_{a\in[q]^E}\prod_{v\in V} X_{v,\,a|_{E(v)}}.`}</BlockMath>
                </li>
              </ul>
            </li>
          </ol>
        </TheoremBox>

        <TheoremBox
          kind="definition"
          title="次数分量边界规模（Degree-Component Border Complexity）"
          source="Hamiltonian & Permanent, Section 1"
          badge="classical"
        >
          <p className="text-sm leading-relaxed">
            对于 <InlineMath>{String.raw`D`}</InlineMath> 次齐次多项式 <InlineMath>{String.raw`f`}</InlineMath>，其<strong>次数分量边界规模</strong>{' '}
            <InlineMath>{String.raw`\operatorname{bsz}_F^{[D]}(f)`}</InlineMath> 定义为最小的门数 <InlineMath>{String.raw`s`}</InlineMath>，使得{' '}
            <InlineMath>{String.raw`f`}</InlineMath> 属于代数闭包 <InlineMath>{String.raw`\overline{F}`}</InlineMath> 上所有规模{' '}
            <InlineMath>{String.raw`\le s`}</InlineMath> 的电路输出取「<InlineMath>{String.raw`D`}</InlineMath> 次齐次分量」所得集合的 <strong>Zariski 闭包</strong>（允许任意常数、仿射输入、极限逼近以及电路在其他次数输出任意垃圾项）。
            因此，证明 <InlineMath>{String.raw`\operatorname{bsz}_F^{[D]}(f)`}</InlineMath> 的下界<strong>严格强于</strong>普通精确电路下界与标准边界复杂度下界（回应 Bürgisser 边界猜想）！
            它与第 4 章的接口极为自然：<strong>Lemma 2.1 已经证明谱价格上界在 Zariski 闭包下完全封闭！</strong>
          </p>
        </TheoremBox>
      </Section>

      {/* ================================================================
          Section 5.2: Valiant Hierarchy, Hamiltonian Cycle & Permanent
         ================================================================ */}
      <Section
        id="ch5-sec2"
        number="5.2"
        title="Valiant 层次严格分离、哈密顿圈与积和式下界"
        subtitle="一套欧氏正交摆放机制，用路径、完全二叉树与方形网格一举分离全部四个算术复杂性类"
      >
        <p className="text-[15px] leading-relaxed text-[#171C26]">
          图状态和 <InlineMath>{String.raw`Z_{G,q}(X)`}</InlineMath> 的系数张量具有惊人的简洁性：每个单项式在每个顶点挑选一个表项，其系数为{' '}
          <InlineMath>{String.raw`1`}</InlineMath> 当且仅当每条边两端所选状态一致——换言之，<strong><InlineMath>{String.raw`Z_{G,q}`}</InlineMath> 的系数张量恰好是图中全部边上独立导线{' '}
          <InlineMath>{String.raw`\bigotimes_{e\in E} E_e(q)`}</InlineMath> 的张量积！</strong>
          把每条边的两个端点分别安放在各自专属的欧氏正交坐标轴的单位向量 <InlineMath>{String.raw`+e_i`}</InlineMath> 与 <InlineMath>{String.raw`-e_i`}</InlineMath> 上，欧氏张量几何立即给出{' '}
          <InlineMath>{String.raw`Z_{G,q}`}</InlineMath> 的精确总价为 <InlineMath>{String.raw`2|E|\log_2 q`}</InlineMath>。
        </p>

        <TheoremBox
          kind="theorem"
          title="Valiant 层次全分离、图分类定理与哈密顿圈 / 积和式下界"
          source="Valiant's hierarchy, Theorem 1.1; Hamiltonian & Permanent, Theorem 1.1; 379.md"
          badge="preprint-lean"
        >
          <p className="mb-2">
            在<strong>任意域 <InlineMath>{String.raw`F`}</InlineMath></strong> 上，Valiant 算术层次的四个类全部严格分离：
          </p>
          <BlockMath>{String.raw`\mathrm{VF}(F)\;\subsetneq\;\mathrm{VBP}(F)\;\subsetneq\;\mathrm{VP}(F)\;\subsetneq\;\mathrm{VNP}(F).`}</BlockMath>
          <ul className="list-disc pl-5 space-y-1.5 text-sm mt-2">
            <li>
              <strong>三类显式图状态和见证（每边 <InlineMath>{String.raw`n`}</InlineMath> 状态）</strong>：
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>
                  <InlineMath>{String.raw`n`}</InlineMath>-顶点<strong>路径 <InlineMath>{String.raw`P_n`}</InlineMath></strong>：属于{' '}
                  <InlineMath>{String.raw`\mathrm{VBP}`}</InlineMath>，边界公式规模 <InlineMath>{String.raw`\ge n^{\Omega(\log\log n)}`}</InlineMath>（同时推出{' '}
                  <InlineMath>{String.raw`n\times n`}</InlineMath> 行列式 <InlineMath>{String.raw`\det_n`}</InlineMath> 边界公式规模{' '}
                  <InlineMath>{String.raw`\ge n^{\Omega(\log\log n)}`}</InlineMath>）；
                </li>
                <li>
                  <InlineMath>{String.raw`\lfloor\log_2(2n)\rfloor`}</InlineMath> 层<strong>完全二叉树 <InlineMath>{String.raw`T`}</InlineMath></strong>：属于{' '}
                  <InlineMath>{String.raw`\mathrm{VP}`}</InlineMath>，边界 ABP 规模 <InlineMath>{String.raw`\ge n^{\Omega(\sqrt{\log\log n})}`}</InlineMath>；
                </li>
                <li>
                  <InlineMath>{String.raw`n\times n`}</InlineMath> <strong>方形网格 <InlineMath>{String.raw`G_n`}</InlineMath></strong>：属于{' '}
                  <InlineMath>{String.raw`\mathrm{VNP}`}</InlineMath>，次数分量边界电路规模 <InlineMath>{String.raw`\ge n^{\Omega((\log n)^{1/12})}`}</InlineMath>（Lean 形式化排除了任意多项式规模次数分量边界电路；显式指数 <InlineMath>{String.raw`(\log n)^{1/12}`}</InlineMath> 未形式化）。
                </li>
              </ul>
            </li>
            <li>
              <strong>图族复杂性完整刻画（图分类定理）</strong>：<InlineMath>{String.raw`Z_{G,q}`}</InlineMath> 关于{' '}
              <InlineMath>{String.raw`|V(G)|+q`}</InlineMath> 存在一致多项式规模的充要条件分别是——对公式：<strong>最大度与最大连通分支顶点数有界</strong>；对 ABP：<strong>切宽（cutwidth）有界</strong>；对电路：<strong>树宽（treewidth）与最大度同时有界</strong>！
            </li>
            <li>
              <strong>哈密顿圈与积和式下界</strong>：对任意固定指数 <InlineMath>{String.raw`C`}</InlineMath> 与特征{' '}
              <InlineMath>{String.raw`q`}</InlineMath>，有向哈密顿圈 <InlineMath>{String.raw`\operatorname{HC}_N`}</InlineMath>（任意域）与积和式{' '}
              <InlineMath>{String.raw`\operatorname{Per}_N`}</InlineMath>（<InlineMath>{String.raw`q\ne 2`}</InlineMath>）均需要超过{' '}
              <InlineMath>{String.raw`N^C`}</InlineMath> 个精确算术门（Lean 已形式化）；预印本进一步将次数分量边界电路下界强化至
              <BlockMath>{String.raw`\operatorname{bsz}_F^{[N]}(\operatorname{HC}_N),\;\operatorname{bsz}_F^{[N]}(\operatorname{Per}_N)\;\ge\;\exp\!\left(c\,\frac{(\log N)^2}{(\log\log N)^2}\right)\qquad(\operatorname{Per}_N\text{ 需 }\operatorname{char} F\ne 2),`}</BlockMath>
              且对带符号路径计数多项式 <InlineMath>{String.raw`P_n^\star`}</InlineMath>，Lean 已形式化 <InlineMath>{String.raw`2^{c(\log_2 n)^{5/4}}`}</InlineMath> 精确电路下界。
            </li>
          </ul>
        </TheoremBox>

        <Callout type="intuition" title="欧氏张量几何如何一举击穿三种计算模型？">
          <p className="text-sm leading-relaxed">
            关键就在于<strong>把「低秩切分」翻译成「移动辅助供点节省欧氏导线长度」</strong>，再用第 4 章的<strong>普通和次可加性（Eq. 2.3）</strong>汇总全部项！
            如果一个小电路（或 ABP / 公式）把系数张量拆成多项之和，其中每一项在某个切分{' '}
            <InlineMath>{String.raw`A\mid B`}</InlineMath> 上矩阵秩仅为 <InlineMath>{String.raw`R`}</InlineMath>：
            我们在该项里可以专门针对它的切分摆放两个辅助供点，用一条 <InlineMath>{String.raw`R`}</InlineMath>-导线连接它们。
            往跨割边汇聚的方向微移供点，每条跨割边都会缩短欧氏长度——只要跨割边足够多且 <InlineMath>{String.raw`R`}</InlineMath> 足够小，该项价格便严格低于原图张量！
            最妙的是，<strong>即使不同求和项使用了截然不同的低秩切分</strong>，由于所有终端位置固定不变，同一个欧氏谱价格通过 Eq. (2.3) 就能直接控制整个和式的价格，绝不惧怕任意深度的复用与相消！
          </p>
        </Callout>
      </Section>

      {/* ================================================================
          Section 5.3: Matrix Multiplication Exponent ω = 9/4 & CAT(0) Tripod
         ================================================================ */}
      <Section
        id="ch5-sec3"
        number="5.3"
        title="矩阵乘法精确指数 ω = 9/4：走出欧氏平坦，拥抱 CAT(0) 三脚架"
        subtitle="完整矩形公式 ω(F; a, b, c)、对偶指数 α = 1/2，以及为何 2 与 9/4 之差恰好是平直与负曲率之差"
      >
        <p className="text-[15px] leading-relaxed text-[#171C26]">
          自从 1969 年 Volker Strassen 以 7 次乘法打破 <InlineMath>{String.raw`O(n^3)`}</InlineMath> 常规算法以来，确定方阵乘法指数{' '}
          <InlineMath>{String.raw`\omega_F`}</InlineMath>（以及检验著名猜想 <InlineMath>{String.raw`\omega=2`}</InlineMath> 是否成立）一直是代数复杂度理论最核心的公开难题。
          在 2026 年 11 月的系列论文与 Lean 4 Comparator 中，矩阵乘法指数——连同任意矩形权重{' '}
          <InlineMath>{String.raw`(a,b,c)`}</InlineMath> 的精确指数与对偶指数 <InlineMath>{String.raw`\alpha(F)`}</InlineMath>——被彻底精确锁定！
        </p>

        <TheoremBox
          kind="theorem"
          title="方阵、对偶与矩形矩阵乘法精确指数定理"
          source="Matrix multiplication, Theorem 1.1, Corollaries 1.2–1.3 & 379.md (MatrixExponent.lean)"
          badge="preprint-lean"
        >
          <p className="mb-2">
            在<strong>任意域 <InlineMath>{String.raw`F`}</InlineMath></strong> 上（对形式算术电路，无论是否允许除法门）：
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-sm">
            <li>
              <strong>方阵指数精确等于 <InlineMath>{String.raw`9/4`}</InlineMath></strong>：
              <BlockMath>{String.raw`\omega_{\mathrm{MM}}(F)\;=\;\omega(F;\,1,1,1)\;=\;\frac{9}{4}\;=\;2.25.`}</BlockMath>
              特别地，对任意 <InlineMath>{String.raw`n\ge 2`}</InlineMath>，矩阵乘法张量 <InlineMath>{String.raw`T_n`}</InlineMath> 的几何边界秩满足下界{' '}
              <InlineMath>{String.raw`\underline{\mathrm{R}}(T_n)\ge n^{9/4}`}</InlineMath>（例如 <InlineMath>{String.raw`\underline{\mathrm{R}}(T_2)=7>2^{9/4}`}</InlineMath>），而其在基域 <InlineMath>{String.raw`F`}</InlineMath> 上的渐近秩精确等于{' '}
              <InlineMath>{String.raw`\underset{\sim}{\mathrm{R}}(T_n)=n^{9/4}`}</InlineMath>（从而证伪了 Strassen 1994 年关于紧张量渐近秩为{' '}
              <InlineMath>{String.raw`n^2`}</InlineMath> 的猜想！）。预印本进一步推出有限阶电路至少需要{' '}
              <InlineMath>{String.raw`\lceil n^{9/4}/2\rceil`}</InlineMath> 个非标量乘除门（Lean 形式化验证了乘除门数{' '}
              <InlineMath>{String.raw`\ge\tfrac12\mathrm{R}_{\overline{F}}(T_n)`}</InlineMath>，但未形式化逐个有限{' '}
              <InlineMath>{String.raw`n`}</InlineMath> 的 <InlineMath>{String.raw`\lceil n^{9/4}/2\rceil`}</InlineMath> 下界）。
            </li>
            <li>
              <strong>精确对偶指数 <InlineMath>{String.raw`\alpha(F)=1/2`}</InlineMath></strong>：
              满足 <InlineMath>{String.raw`\omega(F;1,1,t)=2`}</InlineMath> 的最大指数{' '}
              <InlineMath>{String.raw`t\in[0,1]`}</InlineMath> 精确等于 <InlineMath>{String.raw`\alpha(F)=\tfrac12`}</InlineMath>（即{' '}
              <InlineMath>{String.raw`N\times N^{1/2}`}</InlineMath> 乘 <InlineMath>{String.raw`N^{1/2}\times N`}</InlineMath> 是能以{' '}
              <InlineMath>{String.raw`N^{2+o(1)}`}</InlineMath> 完成的严格极限宽度）。
            </li>
            <li>
              <strong>一般矩形乘法精确公式（<InlineMath>{String.raw`N^a\times N^b`}</InlineMath> 乘 <InlineMath>{String.raw`N^b\times N^c`}</InlineMath>）</strong>：
              将正权重 <InlineMath>{String.raw`a,b,c>0`}</InlineMath> 按降序排为{' '}
              <InlineMath>{String.raw`x\ge y\ge z>0`}</InlineMath>，则精确指数为
              <BlockMath>{String.raw`\omega(F;\,a,b,c)\;=\;x+y+\frac{\bigl[\max\bigl(0,\,(x+y)z-xy\bigr)\bigr]^2}{4xyz}.`}</BlockMath>
            </li>
          </ol>
        </TheoremBox>

        <p className="text-[15px] leading-relaxed text-[#171C26]">
          这个 <InlineMath>{String.raw`9/4`}</InlineMath> 究竟从何而来？为什么第 4 章威力无穷的欧氏谱平坦在这里偏偏止步于{' '}
          <InlineMath>{String.raw`2`}</InlineMath>？下面的 5 步引导推导给出全部几何真谛：
        </p>

        <GuidedProof
          title="从欧氏平坦天花板（2）到非欧 CAT(0) 三脚架（9/4）"
          subtitle="理解为什么多出来的 1/4 恰好是脱离欧氏平坦后负曲率分支结构的直接代价"
          steps={TRIPOD_OMEGA_STEPS}
        />

        <ProofMap title="ω = 9/4 下界反证法完整路线图（Matrix multiplication, Parts I–IV）" nodes={MATRIX_ROADMAP_NODES} />

        <TripodOmegaLab />
      </Section>

      {/* ================================================================
          Section 5.4: FFT, Integer Multiplication & Erdős-Rado Sunflowers
         ================================================================ */}
      <Section
        id="ch5-sec4"
        number="5.4"
        title="傅里叶变换、多带整数乘法与 Erdős–Rado 向日葵指数界"
        subtitle="欧氏张量价格在其他三大经典复杂度与极值组合战场的决定性推进"
      >
        <p className="text-[15px] leading-relaxed text-[#171C26]">
          除 Valiant 层次与矩阵乘法之外，Family 379 还利用同一套欧氏谱价格工具，一举给出了有限阿贝尔群快速傅里叶变换（FFT）、多带图灵机整数乘法以及组合数学中悬置逾六十年的 Erdős–Rado 向日葵猜想（固定花瓣数版本）的精确渐近刻画。
        </p>

        {/* 5.4.1 FFT */}
        <TheoremBox
          kind="theorem"
          title="有限阿贝尔群傅里叶变换与多项式卷积的对数指数 1/2"
          source="Finite Fourier transforms, Theorem 1.1 & 1.2; 379.md"
          badge="preprint-lean"
        >
          <p className="text-sm leading-relaxed mb-2">
            设 <InlineMath>{String.raw`G_1,\dots,G_J`}</InlineMath> 为公共阶为 <InlineMath>{String.raw`N\ge 2`}</InlineMath> 的有限阿贝尔群（<InlineMath>{String.raw`J\ge 1`}</InlineMath>），域{' '}
            <InlineMath>{String.raw`K`}</InlineMath> 中 <InlineMath>{String.raw`N`}</InlineMath> 可逆且含各群指数阶的本原单位根（涵盖复数域上任意阶 DFT 以及 Walsh–Hadamard 变换）。
            令 <InlineMath>{String.raw`T`}</InlineMath> 为这 <InlineMath>{String.raw`J`}</InlineMath> 个（可混选正/逆）傅里叶变换的直和，则二元加权线性电路最小门数 <InlineMath>{String.raw`C_K(T)`}</InlineMath> 满足：
          </p>
          <BlockMath>{String.raw`c\,J N\sqrt{\log_2 N}\;\le\;C_K(T)\;\le\;C_\varepsilon\,J N(1+\log_2 N)^{1/2+\varepsilon}\qquad(\forall\,\varepsilon>0),`}</BlockMath>
          <p className="text-sm leading-relaxed mt-2">
            其中 <InlineMath>{String.raw`c>0`}</InlineMath> 为绝对常数（即使允许所有 <InlineMath>{String.raw`J`}</InlineMath> 个变换共享门、引入反馈状态、取 Zariski 闭包极限，并同时容忍秩{' '}
            <InlineMath>{String.raw`\le \beta JN`}</InlineMath> 的低秩误差与支集 <InlineMath>{String.raw`\le \eta JN\cdot 2^{\sqrt{\log_2 N}/8}`}</InlineMath> 的稀疏误差，下界依然稳固！）。
            对于形式多项式乘法，Lean 已形式化任意域特化的整系数电路上界 <InlineMath>{String.raw`O_\varepsilon(n(1+\log n)^{1/2+\varepsilon})`}</InlineMath>；预印本中相应的{' '}
            <InlineMath>{String.raw`\Omega(Jn\sqrt{\log n})`}</InlineMath> 多项式乘积下界尚未在 Lean 中形式化。
          </p>
        </TheoremBox>

        {/* 5.4.2 Integer Multiplication on Tapes */}
        <TheoremBox
          kind="theorem"
          title="多带图灵机整数乘法：时间 n(log n)^{1/2+o(1)} 与 Weak ETH 下界"
          source="Integer multiplication on tapes, Theorem 1.1 & 1.2; 379.md"
          badge="preprint-lean"
        >
          <ol className="list-decimal pl-5 space-y-2 text-sm leading-relaxed">
            <li>
              <strong>一致确定性上界（线性空间）</strong>：存在一台<strong>固定</strong>的确定性多带图灵机，对任意{' '}
              <InlineMath>{String.raw`n\ge 1`}</InlineMath> 精确输出两个 <InlineMath>{String.raw`n`}</InlineMath>-比特整数的完整{' '}
              <InlineMath>{String.raw`2n`}</InlineMath>-比特乘积，最坏时间不超过{' '}
              <InlineMath>{String.raw`n(\log n)^{1/2+o(1)}`}</InlineMath>（超越经典的 Harvey–van der Hoeven <InlineMath>{String.raw`O(n\log n)`}</InlineMath> 界！），且仅访问{' '}
              <InlineMath>{String.raw`O(n)`}</InlineMath> 个带格。其核心是通过快速磁带矩阵转置与分块短傅里叶变换大幅减少磁带扫描次数。
            </li>
            <li>
              <strong>Weak ETH 下的匹配下界</strong>：假设<strong>变元数弱指数时间假说（Variable-count Weak ETH）</strong>——即对任何固定{' '}
              <InlineMath>{String.raw`0<\eta<1`}</InlineMath>，确定性算法无法在 <InlineMath>{String.raw`2^{O(v^{1-\eta})}L^{O(1)}`}</InlineMath> 时间内判定{' '}
              <InlineMath>{String.raw`v`}</InlineMath>-变元 3-SAT——则即便只求乘积的低 <InlineMath>{String.raw`n`}</InlineMath> 位，最坏时间也必为{' '}
              <InlineMath>{String.raw`\Omega(n\sqrt{\log_2 n})`}</InlineMath>（并且同样适用于成功率 <InlineMath>{String.raw`\ge 2^{-n/100}`}</InlineMath> 的随机与非确定性多带机！）。
              由此确立 <InlineMath>{String.raw`1/2`}</InlineMath> 是精确确定性多带整数乘法可达到的对数指数下确界（端点{' '}
              <InlineMath>{String.raw`r=1/2`}</InlineMath> 能否取到仍开放；预印本中整数除法与开方的对应界尚未在 Lean 中形式化）。
            </li>
          </ol>
        </TheoremBox>

        {/* 5.4.3 Erdős-Rado Sunflowers */}
        <TheoremBox
          kind="theorem"
          title="Erdős–Rado 固定花瓣数向日葵指数界（Fixed-Petal Sunflowers）"
          source="Sunflowers, Theorem 1.1 & 379.md (Sunflower.lean)"
          badge="preprint-lean"
        >
          <p className="text-sm leading-relaxed mb-2">
            称 <InlineMath>{String.raw`r`}</InlineMath> 个互异集合 <InlineMath>{String.raw`A_1,\dots,A_r`}</InlineMath> 构成一个 <strong><InlineMath>{String.raw`r`}</InlineMath>-向日葵（<InlineMath>{String.raw`r`}</InlineMath>-petal sunflower）</strong>，若存在公共<strong>核（core）</strong>{' '}
            <InlineMath>{String.raw`K`}</InlineMath> 使一切两两交集均满足 <InlineMath>{String.raw`A_i\cap A_j = K\;(i\ne j)`}</InlineMath>（等价地，各<strong>花瓣</strong>{' '}
            <InlineMath>{String.raw`A_i\setminus K`}</InlineMath> 两两严格不交）。
            对每个整数 <InlineMath>{String.raw`r\ge 3`}</InlineMath>，存在仅依赖于 <InlineMath>{String.raw`r`}</InlineMath>、完全独立于{' '}
            <InlineMath>{String.raw`k`}</InlineMath> 的常数 <InlineMath>{String.raw`C_r\ge 1`}</InlineMath>，使得任何包含超过{' '}
            <InlineMath>{String.raw`C_r^k`}</InlineMath> 个互异 <InlineMath>{String.raw`k`}</InlineMath>-元集的有限集合族必含一个 <InlineMath>{String.raw`r`}</InlineMath>-向日葵！
          </p>
          <BlockMath>{String.raw`M_r(k)\;\le\;B_r^k,\qquad \log_2 B_r\;=\;O\bigl((\log r)^4(\log\log(2r))^{5/2}\bigr)`}</BlockMath>
          <p className="text-xs text-slate-600 mt-1.5">
            注：Lean Comparator 已形式化「对每个 <InlineMath>{String.raw`r\ge 3`}</InlineMath> 存在固定底数 <InlineMath>{String.raw`C_r\ge 1`}</InlineMath> 使无{' '}
            <InlineMath>{String.raw`r`}</InlineMath>-向日葵的 <InlineMath>{String.raw`k`}</InlineMath>-一致族规模不超过 <InlineMath>{String.raw`C_r^k`}</InlineMath>」；上述关于{' '}
            <InlineMath>{String.raw`\log_2 B_r`}</InlineMath> 的显式多对数上界在 Lean 中尚未形式化（同时最优底数是否满足{' '}
            <InlineMath>{String.raw`b_r=O(r)`}</InlineMath> 仍为公开问题）。
          </p>
        </TheoremBox>

        <Callout type="bridge" title="向日葵猜想怎么会和欧氏张量价格扯上关系？">
          <p className="text-sm leading-relaxed">
            关键桥梁叫做<strong>消除「部分重复（partial repetition）」的坐标滤波器</strong>！
            通过随机染色（至多损失 <InlineMath>{String.raw`e^k`}</InlineMath> 因子），把每个 <InlineMath>{String.raw`k`}</InlineMath>-元集写成长度为{' '}
            <InlineMath>{String.raw`k`}</InlineMath> 的词。任意 <InlineMath>{String.raw`r`}</InlineMath> 个词构成向日葵，当且仅当每一列要么<strong>全相等</strong>（进入核{' '}
            <InlineMath>{String.raw`K`}</InlineMath>），要么<strong>两两互异</strong>（分入 <InlineMath>{String.raw`r`}</InlineMath> 片花瓣）——绝不允许某个符号出现{' '}
            <InlineMath>{String.raw`\ge 2`}</InlineMath> 次却未出现满 <InlineMath>{String.raw`r`}</InlineMath> 次！
            在无 <InlineMath>{String.raw`r`}</InlineMath>-向日葵的族 <InlineMath>{String.raw`\mathcal{F}`}</InlineMath>（<InlineMath>{String.raw`|\mathcal{F}|=N`}</InlineMath>）中，如果我们在每个坐标列施加一个<strong>杀死所有部分重复、并保留常数列</strong>的张量算子，则唯有{' '}
            <InlineMath>{String.raw`N`}</InlineMath> 个全相等重复词对角项幸存，等价于把 <InlineMath>{String.raw`r`}</InlineMath> 组独立词标签转化成了一个跨越全部{' '}
            <InlineMath>{String.raw`r`}</InlineMath> 组的共享标签！
            利用欧氏平均宽度把 <InlineMath>{String.raw`r`}</InlineMath> 组点摆放出严格正的超额共享率 <InlineMath>{String.raw`\rho>0`}</InlineMath>，并在平面上借{' '}
            <InlineMath>{String.raw`\{x,x+p\}`}</InlineMath> 配对消去构造净价格 <InlineMath>{String.raw`\le f`}</InlineMath>（<strong>完全不依赖字母表大小！</strong>）的单列滤波器，立刻得出：
          </p>
          <BlockMath>{String.raw`\rho\log_2 N\;\le\;k\cdot f \;\implies\; N\;\le\;2^{(f/\rho)k}\;=\;C_r^k!`}</BlockMath>
        </Callout>

        <ValiantSunflowerLab />
      </Section>

      {/* ================================================================
          Section 5.5: Family 379 Complete Lean 4 Comparator Scope Table
         ================================================================ */}
      <Section
        id="ch5-sec5"
        number="5.5"
        title="Family 379 完整 Lean 4 形式化边界对照表"
        subtitle="严格逐项核对 math/lean/docs/379.md：明确区分机器已检验顶层定理与预印本未形式化部分"
      >
        <p className="text-[15px] leading-relaxed text-[#171C26]">
          诚实透明地标明研究边界，是现代数学学习与审查的铁律。下表完整汇总了 Family 379（2026 年 11 月 24 日全部 7 篇论文）在{' '}
          <code className="text-xs px-1.5 py-0.5 rounded bg-slate-100">math/lean/docs/379.md</code> 中记录的 Lean 4 Comparator 验证范围与未形式化项：
        </p>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs my-4">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF8F4] border-b border-slate-200 text-[#171C26]">
                <th className="py-3 px-3.5 font-bold w-40">研究方向</th>
                <th className="py-3 px-3.5 font-bold">Lean 4 Comparator 已形式化验证的顶层结论</th>
                <th className="py-3 px-3.5 font-bold w-64">预印本中明确标注尚未形式化的部分</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-slate-700">
              <tr>
                <td className="py-3 px-3.5 font-semibold text-[#171C26] align-top">1. 欧氏张量几何</td>
                <td className="py-3 px-3.5 align-top">
                  任意域、任意<strong>有限维</strong>欧氏空间兼容谱价格（两点导线 = 欧氏距离）；CAT(0) 空间内有限维凸欧氏图卡上的平均宽度律与三角形半周长律。
                </td>
                <td className="py-3 px-3.5 align-top text-amber-800 bg-amber-50/30">
                  向<strong>无穷维实 Hilbert 空间</strong>的扩张（Theorem 6.1）。
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-[#171C26] align-top">2. Valiant 算术层次</td>
                <td className="py-3 px-3.5 align-top">
                  任意域上 <InlineMath>{String.raw`\mathrm{VF}\subsetneq\mathrm{VBP}\subsetneq\mathrm{VP}\subsetneq\mathrm{VNP}`}</InlineMath>（路径/二叉树/方形网格见证）；方形网格排除多项式规模次数分量边界电路；显式{' '}
                  <InlineMath>{String.raw`2n`}</InlineMath>-变元 <InlineMath>{String.raw`n`}</InlineMath> 次多线性 VNP-完全族超多项式下界。
                </td>
                <td className="py-3 px-3.5 align-top text-amber-800 bg-amber-50/30">
                  方形网格显式量化下界 <InlineMath>{String.raw`n^{\Omega((\log n)^{1/12})}`}</InlineMath>（以及路径/二叉树的显式量化指数）。
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-[#171C26] align-top">3. 哈密顿圈与积和式</td>
                <td className="py-3 px-3.5 align-top">
                  对任意固定 <InlineMath>{String.raw`C`}</InlineMath> 与特征 <InlineMath>{String.raw`q`}</InlineMath>，<InlineMath>{String.raw`\operatorname{HC}_N`}</InlineMath>（一切特征）与{' '}
                  <InlineMath>{String.raw`\operatorname{Per}_N`}</InlineMath>（<InlineMath>{String.raw`q\ne 2`}</InlineMath>）需 <InlineMath>{String.raw`>N^C`}</InlineMath> 精确门；带符号路径计数{' '}
                  <InlineMath>{String.raw`P_n^\star`}</InlineMath> 的 <InlineMath>{String.raw`2^{c(\log_2 n)^{5/4}}`}</InlineMath> 精确电路下界。
                </td>
                <td className="py-3 px-3.5 align-top text-amber-800 bg-amber-50/30">
                  更强的次数分量边界电路下界 <InlineMath>{String.raw`\exp\!\bigl(c(\log N)^2/(\log\log N)^2\bigr)`}</InlineMath>。
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-[#171C26] align-top">4. 有限阿贝尔群 FFT</td>
                <td className="py-3 px-3.5 align-top">
                  单变换与 <InlineMath>{String.raw`J`}</InlineMath>-批量变换（含反馈+Zariski 极限+低秩与稀疏误差）的{' '}
                  <InlineMath>{String.raw`\Omega(JN\sqrt{\log N})`}</InlineMath> 与 <InlineMath>{String.raw`O_\varepsilon(JN(\log N)^{1/2+\varepsilon})`}</InlineMath>；形式多项式乘法上界。
                </td>
                <td className="py-3 px-3.5 align-top text-amber-800 bg-amber-50/30">
                  形式多项式乘法的 <InlineMath>{String.raw`\Omega(Jn\sqrt{\log n})`}</InlineMath> 下界（即使单次乘积也尚未形式化）。
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-[#171C26] align-top">5. 多带整数乘法</td>
                <td className="py-3 px-3.5 align-top">
                  固定确定性多带机 <InlineMath>{String.raw`n(\log n)^{1/2+o(1)}`}</InlineMath> 时间与 <InlineMath>{String.raw`O(n)`}</InlineMath> 空间；Weak ETH 下确定/随机/非确定机低 <InlineMath>{String.raw`n`}</InlineMath> 位{' '}
                  <InlineMath>{String.raw`\Omega(n\sqrt{\log n})`}</InlineMath> 下界，确立最优对数指数下确界 <InlineMath>{String.raw`1/2`}</InlineMath>。
                </td>
                <td className="py-3 px-3.5 align-top text-amber-800 bg-amber-50/30">
                  整数精确除法与整数平方根的对应上下界（且端点 <InlineMath>{String.raw`r=1/2`}</InlineMath> 能否取到仍开放）。
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-[#171C26] align-top">6. 矩阵乘法指数</td>
                <td className="py-3 px-3.5 align-top">
                  任意域上精确方阵指数 <InlineMath>{String.raw`\omega=9/4`}</InlineMath>、精确对偶指数 <InlineMath>{String.raw`\alpha=1/2`}</InlineMath>、完整矩形公式{' '}
                  <InlineMath>{String.raw`\omega(F;a,b,c)`}</InlineMath>；允许除法保持方阵指数，且乘除门数 <InlineMath>{String.raw`\ge\tfrac12\mathrm{R}_{\overline{F}}(T_n)`}</InlineMath>。
                </td>
                <td className="py-3 px-3.5 align-top text-amber-800 bg-amber-50/30">
                  每个有限阶 <InlineMath>{String.raw`n\ge 2`}</InlineMath> 的精确非标量乘除门下界 <InlineMath>{String.raw`\lceil n^{9/4}/2\rceil`}</InlineMath>。
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3.5 font-semibold text-[#171C26] align-top">7. Erdős–Rado 向日葵</td>
                <td className="py-3 px-3.5 align-top">
                  对每个 <InlineMath>{String.raw`r\ge 3`}</InlineMath> 存在仅赖 <InlineMath>{String.raw`r`}</InlineMath> 的常数 <InlineMath>{String.raw`C_r\ge 1`}</InlineMath>，使超过{' '}
                  <InlineMath>{String.raw`C_r^k`}</InlineMath> 个 <InlineMath>{String.raw`k`}</InlineMath>-元集必含 <InlineMath>{String.raw`r`}</InlineMath>-向日葵。
                </td>
                <td className="py-3 px-3.5 align-top text-amber-800 bg-amber-50/30">
                  显式量化底数界 <InlineMath>{String.raw`\log_2 B_r = O((\log r)^4(\log\log(2r))^{5/2})`}</InlineMath>（及 <InlineMath>{String.raw`\le k`}</InlineMath> 集表述）。
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <Callout type="bridge" title="第二编到第三编的关键跃迁：为何纯欧氏张量几何还打不动数论？">
          <p className="text-sm leading-relaxed">
            纵观第 4–5 章的全部成就，它们有一个共同前提：<strong>所有张量都定义在单个固定域 <InlineMath>{String.raw`k`}</InlineMath> 上，约化误差为零（或仅取 Zariski 闭包）</strong>。
            可一旦迈入数论世界（黎曼猜想、<InlineMath>{String.raw`abc`}</InlineMath> 猜想、超越数论），一个整数或代数数同时生活在<strong>无穷多个赋值</strong>之下：既要看无穷处的欧氏/复模大小（阿基米德范数 <InlineMath>{String.raw`|\cdot|_\infty`}</InlineMath>），又要看每个素数处的整除重数（<InlineMath>{String.raw`p`}</InlineMath>-进同余 <InlineMath>{String.raw`|\cdot|_p`}</InlineMath>）！
            因此，下一编（第 6–7 章）将先补齐赋值论、<InlineMath>{String.raw`p`}</InlineMath>-进数、数域与阿代尔环基础，再把欧氏张量几何升级为同时容纳「<InlineMath>{String.raw`2`}</InlineMath>-进同余误差与阿基米德范数误差」的<strong>算术张量几何与阿代尔张量乘积公式</strong>！
          </p>
        </Callout>
      </Section>

      {/* ================================================================
          Section 5.6: Exercises (ex-5-1 .. ex-5-4)
         ================================================================ */}
      <Section
        id="ch5-sec6"
        number="5.6"
        title="本章习题与严谨检验"
        subtitle="亲手推演矩形相变公式、循环边界秩推论、特征 2 积和式陷阱与向日葵分块下界"
      >
        <div className="space-y-4">
          <ExerciseCard
            id="ex-5-1"
            number={1}
            difficulty="basic"
            title="矩形矩阵乘法相变公式的 C¹ 光滑性与对称形式"
            prompt={
              <div className="space-y-1.5">
                <p>
                  利用精确矩形指数公式（排序 <InlineMath>{String.raw`x\ge y\ge z>0`}</InlineMath>）：
                  <BlockMath>{String.raw`\omega(F;\,a,b,c)\;=\;x+y+\frac{\bigl[\max(0,\,(x+y)z-xy)\bigr]^2}{4xyz},`}</BlockMath>
                </p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>
                    写出 <InlineMath>{String.raw`f(t)=\omega(F;1,1,t)`}</InlineMath> 在 <InlineMath>{String.raw`t\in(0,2]`}</InlineMath>{' '}
                    上的显式分段解析式，验证在 <InlineMath>{String.raw`t=1/2`}</InlineMath> 处函数值与一阶导数均连续（<InlineMath>{String.raw`C^1`}</InlineMath> 相变），但二阶导数跳跃。
                  </li>
                  <li>
                    证明在超临界区 <InlineMath>{String.raw`(x+y)z>xy`}</InlineMath>（等价于{' '}
                    <InlineMath>{String.raw`\tfrac1x+\tfrac1y>\tfrac1z`}</InlineMath>）内，公式可化为关于 <InlineMath>{String.raw`(x,y,z)`}</InlineMath>{' '}
                    完全对称的表达{' '}
                    <InlineMath>{String.raw`\frac{x+y+z}{2}+\frac{1}{4}\bigl(\frac{xy}{z}+\frac{yz}{x}+\frac{zx}{y}\bigr)`}</InlineMath>。
                  </li>
                </ol>
              </div>
            }
            hint={
              <>
                分 <InlineMath>{String.raw`0<t\le 1/2`}</InlineMath>、<InlineMath>{String.raw`1/2<t\le 1`}</InlineMath>、{' '}
                <InlineMath>{String.raw`1<t\le 2`}</InlineMath> 三段排序 <InlineMath>{String.raw`(x,y,z)`}</InlineMath>，展开分子平方并逐项约分。
              </>
            }
            solution={
              <div className="space-y-2 text-sm leading-relaxed">
                <p>
                  1. 当 <InlineMath>{String.raw`0<t\le 1/2`}</InlineMath> 时，<InlineMath>{String.raw`(x,y,z)=(1,1,t)`}</InlineMath> 且{' '}
                  <InlineMath>{String.raw`(x+y)z-xy=2t-1\le 0`}</InlineMath>，故 <InlineMath>{String.raw`f(t)=2`}</InlineMath>。
                  当 <InlineMath>{String.raw`1/2\le t\le 1`}</InlineMath> 时，<InlineMath>{String.raw`(x,y,z)=(1,1,t)`}</InlineMath> 且{' '}
                  <InlineMath>{String.raw`2t-1\ge 0`}</InlineMath>，故
                  <BlockMath>{String.raw`f(t)=2+\frac{(2t-1)^2}{4t}=2+\frac{4t^2-4t+1}{4t}=1+t+\frac{1}{4t}.`}</BlockMath>
                  当 <InlineMath>{String.raw`t>1`}</InlineMath> 时，<InlineMath>{String.raw`(x,y,z)=(t,1,1)`}</InlineMath>，<InlineMath>{String.raw`(t+1)\cdot 1 - t = 1 > 0`}</InlineMath>，故{' '}
                  <InlineMath>{String.raw`f(t)=t+1+\frac{1}{4t}`}</InlineMath>——与 <InlineMath>{String.raw`[1/2,1]`}</InlineMath> 为同一解析式！
                  检验 <InlineMath>{String.raw`t=1/2`}</InlineMath>：右极限 <InlineMath>{String.raw`f(1/2^+)=1+0.5+0.5=2=f(1/2^-)`}</InlineMath>；右导数{' '}
                  <InlineMath>{String.raw`f'(t)=1-\frac{1}{4t^2}\to 0=f'(1/2^-)`}</InlineMath>；右二阶导数{' '}
                  <InlineMath>{String.raw`f''(1/2^+)=\frac{1}{2t^3}\big|_{t=1/2}=4\ne 0=f''(1/2^-)`}</InlineMath>，正是经典的二阶相变（<InlineMath>{String.raw`C^1`}</InlineMath> 光滑）。
                </p>
                <p>
                  2. 在 <InlineMath>{String.raw`(x+y)z>xy`}</InlineMath> 时直接展开平方：
                  <BlockMath>{String.raw`x+y+\frac{(x+y)^2 z^2 - 2xy(x+y)z + x^2y^2}{4xyz} = x+y+\frac{x^2z+2xyz+y^2z}{4xy}-\frac{x+y}{2}+\frac{xy}{4z} = \frac{x+y+z}{2}+\frac{1}{4}\!\left(\frac{xy}{z}+\frac{yz}{x}+\frac{zx}{y}\right).`}</BlockMath>
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-5-2"
            number={2}
            difficulty="intermediate"
            title="从方阵指数 9/4 推导循环矩形边界秩下界与 α ≤ 2/3"
            prompt={
              <p>
                利用矩阵乘法张量的循环张量积恒等式{' '}
                <InlineMath>{String.raw`T_{a,b,c}\otimes T_{b,c,a}\otimes T_{c,a,b}\simeq T_{abc}`}</InlineMath> 以及方阵下界{' '}
                <InlineMath>{String.raw`\underline{\mathrm{R}}(T_n)\ge n^{9/4}`}</InlineMath>（与渐近秩{' '}
                <InlineMath>{String.raw`\underset{\sim}{\mathrm{R}}(T_n)=n^{9/4}`}</InlineMath>），证明 Corollary 1.3：对所有正整数{' '}
                <InlineMath>{String.raw`a,b,c`}</InlineMath>，几何边界秩与渐近秩均满足
                <BlockMath>{String.raw`\underline{\mathrm{R}}(T_{a,b,c})\;\ge\;\underset{\sim}{\mathrm{R}}(T_{a,b,c})\;\ge\;\max\bigl\{ab,\;bc,\;ca,\;(abc)^{3/4}\bigr\}.`}</BlockMath>
                由此说明为何单靠方阵指数只能导出 <InlineMath>{String.raw`\alpha_F\le 2/3`}</InlineMath>，而精确确定 <InlineMath>{String.raw`\alpha_F=1/2`}</InlineMath> 需要更精细的矩形理论。
              </p>
            }
            hint={
              <>
                三项扁平化秩直接给出 <InlineMath>{String.raw`ab,bc,ca`}</InlineMath>；对循环张量积利用次可乘性与轮换对称性。
              </>
            }
            solution={
              <div className="space-y-2 text-sm leading-relaxed">
                <p>
                  三个单因子扁平化矩阵分别对应 <InlineMath>{String.raw`ab,bc,ca`}</InlineMath> 维恒等映射，其矩阵秩作为几何边界秩与渐近秩的下界立即给出{' '}
                  <InlineMath>{String.raw`\underline{\mathrm{R}}(T_{a,b,c})\ge\underset{\sim}{\mathrm{R}}(T_{a,b,c})\ge\max\{ab,bc,ca\}`}</InlineMath>。
                </p>
                <p>
                  又因渐近秩（及几何边界秩）在三因子循环置换下不变且张量积次可乘，故
                  <BlockMath>{String.raw`\underset{\sim}{\mathrm{R}}(T_{a,b,c})^3 \;=\; \underset{\sim}{\mathrm{R}}(T_{a,b,c})\,\underset{\sim}{\mathrm{R}}(T_{b,c,a})\,\underset{\sim}{\mathrm{R}}(T_{c,a,b}) \;\ge\; \underset{\sim}{\mathrm{R}}(T_{abc}) \;=\; (abc)^{9/4}.`}</BlockMath>
                  两边开立方即得 <InlineMath>{String.raw`\underline{\mathrm{R}}(T_{a,b,c})\ge\underset{\sim}{\mathrm{R}}(T_{a,b,c})\ge (abc)^{3/4}`}</InlineMath>。
                  代入 <InlineMath>{String.raw`a=c=n,\;b=\lfloor n^\beta\rfloor`}</InlineMath>，仅得到下界{' '}
                  <InlineMath>{String.raw`n^{3(2+\beta)/4}`}</InlineMath>，令指数 <InlineMath>{String.raw`\le 2`}</InlineMath> 仅推出{' '}
                  <InlineMath>{String.raw`\beta\le 2/3`}</InlineMath>；因此要将 <InlineMath>{String.raw`2/3`}</InlineMath> 进一步收紧到真实的{' '}
                  <InlineMath>{String.raw`\alpha_F=1/2`}</InlineMath>，必须直接分析非等臂三脚架几何与完整矩形指数公式。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-5-3"
            number={3}
            difficulty="intermediate"
            title="特征 2 的微妙陷阱：为什么积和式下界必须排除 char F = 2？"
            prompt={
              <p>
                在 Theorem 5.2 中，积和式 <InlineMath>{String.raw`\operatorname{Per}_N`}</InlineMath> 的超多项式电路下界附加了条件{' '}
                <InlineMath>{String.raw`\operatorname{char} F\ne 2`}</InlineMath>，而有向哈密顿圈 <InlineMath>{String.raw`\operatorname{HC}_N`}</InlineMath>{' '}
                与方形网格状态和 <InlineMath>{String.raw`Z_{G_n,n}`}</InlineMath> 却在<strong>一切域（含特征 2）</strong>上成立。请给出严格的代数解释。
              </p>
            }
            hint={
              <>
                比较 <InlineMath>{String.raw`\operatorname{Per}_N(X)`}</InlineMath> 与 <InlineMath>{String.raw`\det_N(X)`}</InlineMath> 的定义式在{' '}
                <InlineMath>{String.raw`-1 = 1`}</InlineMath> 时的关系；回顾 <InlineMath>{String.raw`\det_N`}</InlineMath> 在哪个复杂性类中。
              </>
            }
            solution={
              <div className="space-y-2 text-sm leading-relaxed">
                <p>
                  当 <InlineMath>{String.raw`\operatorname{char} F = 2`}</InlineMath> 时，域中有 <InlineMath>{String.raw`-1 = 1`}</InlineMath>，
                  因此任何置换 <InlineMath>{String.raw`\pi\in S_N`}</InlineMath> 的符号都满足{' '}
                  <InlineMath>{String.raw`\operatorname{sgn}(\pi)=1`}</InlineMath>，从而作为形式多项式恒等式有
                  <BlockMath>{String.raw`\operatorname{Per}_N(X)\;=\;\sum_{\pi\in S_N}\prod_{i=1}^N X_{i,\pi(i)}\;=\;\sum_{\pi\in S_N}\operatorname{sgn}(\pi)\prod_{i=1}^N X_{i,\pi(i)}\;=\;\det\nolimits_N(X).`}</BlockMath>
                  然而 Berkowitz 算法表明 <InlineMath>{String.raw`\det_N`}</InlineMath> 在<strong>任意域（含特征 2）</strong>上都拥有多项式规模的无除法算术电路（属于{' '}
                  <InlineMath>{String.raw`\mathrm{VBP}\subseteq\mathrm{VP}`}</InlineMath>）！因此特征 2 下 <InlineMath>{String.raw`\operatorname{Per}_N`}</InlineMath> 是容易计算的，不可能具有超多项式下界。
                </p>
                <p>
                  相反，哈密顿圈多项式 <InlineMath>{String.raw`\operatorname{HC}_N`}</InlineMath> 只对<strong>单圈置换</strong>求和，在特征 2 下绝不退化为行列式（它是任意域上的{' '}
                  <InlineMath>{String.raw`\mathrm{VNP}`}</InlineMath>-完全多项式）；方形网格状态和 <InlineMath>{String.raw`Z_{G_n,n}`}</InlineMath> 的欧氏谱价格论证也源自整系数结构，对包括{' '}
                  <InlineMath>{String.raw`\mathbb{F}_2`}</InlineMath> 在内的一切域无条件生效。
                </p>
              </div>
            }
          />

          <ExerciseCard
            id="ex-5-4"
            number={4}
            difficulty="challenge"
            title="向日葵极值下界构造：证明最优底数满足 b_r ≥ r − 1"
            prompt={
              <p>
                将大小为 <InlineMath>{String.raw`k(r-1)`}</InlineMath> 的基集划分为 <InlineMath>{String.raw`k`}</InlineMath> 个两两不交、每块恰含{' '}
                <InlineMath>{String.raw`r-1`}</InlineMath> 个元素的块 <InlineMath>{String.raw`U_1,\dots,U_k`}</InlineMath>。令{' '}
                <InlineMath>{String.raw`\mathcal{F}`}</InlineMath> 为所有从每块恰好挑选 1 个元素组成的 <InlineMath>{String.raw`k`}</InlineMath>-元集之族（显然{' '}
                <InlineMath>{String.raw`|\mathcal{F}|=(r-1)^k`}</InlineMath>）。证明 <InlineMath>{String.raw`\mathcal{F}`}</InlineMath> 不含任何{' '}
                <InlineMath>{String.raw`r`}</InlineMath>-向日葵，从而推出指数级增长不可避免（<InlineMath>{String.raw`M_r(k)\ge (r-1)^k`}</InlineMath>）。
              </p>
            }
            hint={
              <>
                反证：假设存在 <InlineMath>{String.raw`r`}</InlineMath> 个互异集合 <InlineMath>{String.raw`A_1,\dots,A_r\in\mathcal{F}`}</InlineMath>{' '}
                构成向日葵。在每个块 <InlineMath>{String.raw`U_j`}</InlineMath> 上使用鸽巢原理，并结合「无部分重复」性质！
              </>
            }
            solution={
              <div className="space-y-2 text-sm leading-relaxed">
                <p>
                  反证法。假设 <InlineMath>{String.raw`A_1,\dots,A_r\in\mathcal{F}`}</InlineMath> 是 <InlineMath>{String.raw`r`}</InlineMath> 个<strong>互异</strong>集合且构成{' '}
                  <InlineMath>{String.raw`r`}</InlineMath>-向日葵，核为 <InlineMath>{String.raw`K`}</InlineMath>。
                  考察任意一个块 <InlineMath>{String.raw`U_j\;(1\le j\le k)`}</InlineMath>：
                </p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>
                    每个集合 <InlineMath>{String.raw`A_i`}</InlineMath> 在 <InlineMath>{String.raw`U_j`}</InlineMath> 中恰好选中 1 个元素{' '}
                    <InlineMath>{String.raw`a_{i,j}\in U_j`}</InlineMath>。
                  </li>
                  <li>
                    由于 <InlineMath>{String.raw`|U_j|=r-1 < r`}</InlineMath>，由鸽巢原理，必存在两个不同下标{' '}
                    <InlineMath>{String.raw`p\ne q`}</InlineMath> 使得 <InlineMath>{String.raw`a_{p,j}=a_{q,j}=x_j`}</InlineMath>。
                  </li>
                  <li>
                    于是 <InlineMath>{String.raw`x_j\in A_p\cap A_q = K`}</InlineMath>。因为 <InlineMath>{String.raw`K`}</InlineMath>{' '}
                    包含于全部 <InlineMath>{String.raw`r`}</InlineMath> 个集合中，且每个 <InlineMath>{String.raw`A_i`}</InlineMath> 在{' '}
                    <InlineMath>{String.raw`U_j`}</InlineMath> 内仅取 1 个元素，从而强制{' '}
                    <InlineMath>{String.raw`a_{1,j}=a_{2,j}=\dots=a_{r,j}=x_j`}</InlineMath>！
                  </li>
                </ol>
                <p>
                  上述结论对<strong>全部 <InlineMath>{String.raw`j=1,\dots,k`}</InlineMath></strong> 均成立，导致{' '}
                  <InlineMath>{String.raw`A_1=A_2=\dots=A_r=\{x_1,\dots,x_k\}`}</InlineMath>，与「<InlineMath>{String.raw`r`}</InlineMath> 个集合互异」矛盾！
                  故 <InlineMath>{String.raw`\mathcal{F}`}</InlineMath> 绝不含 <InlineMath>{String.raw`r`}</InlineMath>-向日葵，证得{' '}
                  <InlineMath>{String.raw`M_r(k)\ge (r-1)^k`}</InlineMath>。
                </p>
              </div>
            }
          />
        </div>
      </Section>

      <ChapterTakeaway
        points={[
          <>
            <strong>Valiant 全层次分离</strong>：利用高维欧氏正交摆放 + 普通和次可加性，路径 <InlineMath>{String.raw`P_n`}</InlineMath>、完全二叉树{' '}
            <InlineMath>{String.raw`T_h`}</InlineMath> 与方形网格 <InlineMath>{String.raw`G_n`}</InlineMath> 在一切域上严格分离{' '}
            <InlineMath>{String.raw`\mathrm{VF}\subsetneq\mathrm{VBP}\subsetneq\mathrm{VP}\subsetneq\mathrm{VNP}`}</InlineMath>，并给出哈密顿圈与非特征 2 积和式的超多项式下界。
          </>,
          <>
            <strong>矩阵乘法 <InlineMath>{String.raw`\omega=9/4`}</InlineMath> 与非欧三脚架</strong>：欧氏平坦受制于半周长律永远停在{' '}
            <InlineMath>{String.raw`P/(P/2)=2`}</InlineMath>；非欧 <InlineMath>{String.raw`\mathrm{CAT}(0)`}</InlineMath> 三脚架凭周长{' '}
            <InlineMath>{String.raw`6`}</InlineMath> 与共享率 <InlineMath>{String.raw`8/3`}</InlineMath> 精准锁定{' '}
            <InlineMath>{String.raw`\omega=9/4`}</InlineMath>、<InlineMath>{String.raw`\alpha=1/2`}</InlineMath> 以及矩形相变公式{' '}
            <InlineMath>{String.raw`\omega(F;a,b,c)`}</InlineMath>。
          </>,
          <>
            <strong>统一方法横扫多领域</strong>：有限阿贝尔群 FFT 与多带整数乘法精确锁死对数指数 <InlineMath>{String.raw`1/2`}</InlineMath>（后者下界依赖 Weak ETH）；坐标滤波器配合欧氏平均宽度证明固定花瓣数向日葵指数界{' '}
            <InlineMath>{String.raw`M_r(k)\le C_r^k`}</InlineMath>。
          </>,
        ]}
        nextHint="第二编圆满收官！下一编（第 6 章）将进入数论世界：从零补齐赋值论、p 进数、数域域迹与阿代尔环，为「算术张量几何」架设跨赋值桥梁。"
      />
    </ChapterLayout>
  );
}
