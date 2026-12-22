计算复杂性理论常被戏称为“复杂性动物园（Complexity Zoo）”，但真正支撑现代算法、密码学与 AI 理论核心骨架的类只有约 **30 个**。阅读本图谱时，只需抓住三个正交坐标：**消耗什么资源**（时间 / 空间 / 电路深度 / 随机性 / 查询数）、**允许什么模型**（确定性 / 非确定性 / 并行 / 交互 / 量子）、以及**接受语义是什么**（判定 / 搜索 / 计数 / 近似 / 局部抽检）。

:::warning 读表前先分清“一致（Uniform）”与“非一致（Non-uniform）”
电路类（$\mathsf{AC}^0, \mathsf{TC}^0, \mathsf{NC}^1, \mathsf{NC}$）有两个版本：**非一致版**允许每个输入长度 $n$ 自由换一张毫不相关的电路（因此它们全部自动落在 $\mathsf{P/poly}$ 里，甚至可能包含不可计算语言！）；**一致版**（如 $\mathsf{L}$-uniform 或 $\mathsf{DLOGTIME}$-uniform）要求存在对数空间/对数时间算法把第 $n$ 张电路生成出来，这样才能与 $\mathsf{L}, \mathsf{NL}, \mathsf{P}$ 做严格包含比较。例如 Merrill & Sabharwal (2023) 证明对数精度 Transformer 落在 **$\mathsf{L}$-uniform $\mathsf{TC}^0$** 内。
:::

## 0. 核心包含关系总览图

下面这张骨架图展示了课程 M0–M8 最常用的主链（箭头或 $\subseteq$ 表示“左/下包含于右/上”；标 `≠` 为**已严格证明**的真包含，其余绝大多数真包含仍为开放猜想）：

```text
【不可判定之外】  RE  (停机问题、MIP* = RE)
                  │
【指数层级】      NEXP  (≠ NP, ⊈ ACC⁰)
                  │
                  EXPTIME  (≠ P)
                  │
【多项式空间】    PSPACE  =  NPSPACE  =  IP
                  │
【计数与量子】    P^#P = P^PP  ⊇  PH  (Toda 定理)
                  │
                  PP  ⊇  BQP  ⊇  BPP  (另: BPP ⊆ P/poly, BPP ⊆ Σ₂^P ∩ Π₂^P)
                  │
【验证与交互】    AM ⊇ NP (与 coNP, BPP 关系均开放；RP ⊆ NP ∩ BPP)
                  │
【搜索族 TFNP】   FP ⊆ CLS = PPAD ∩ PLS ⊆ {PPAD, PLS} ⊆ TFNP ⊆ FNP
                  │
【经典多项式】    P  ⊇  NC  ⊇  NC²  ⊇  NL (= coNL)  ⊇  L  ⊇  NC¹
                  │
【浅层并行电路】  TC⁰  ⊇  ACC⁰  ⊇  AC⁰[p]  ≠  AC⁰   (均在相应一致意义下 ⊆ P；非一致版 ⊆ P/poly)
```

---

## 1. 并行与电路族

所有电路类默认由多项式规模 $n^{O(1)}$ 的布尔电路族组成；无界扇入（unbounded fan-in）门允许任意多个输入连入同一门，有界扇入（bounded fan-in）门输入数至多为 $2$。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离 | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{AC}^0$ | 常数深度、多项式规模、含无界扇入 `AND/OR/NOT` 门的电路族 | `OR`、`AND`、任意常数项 CNF/DNF；**不含** `PARITY`、`MAJ` | $\mathsf{AC}^0 \subsetneq \mathsf{AC}^0[p] \subsetneq \mathsf{TC}^0$（已证：Furst–Saxe–Sipser、Ajtai、Håstad） | 常数精度、常数层、无阈值能力的极简 Transformer 上界（Li et al. 2024）— **M2** |
| $\mathsf{AC}^0[p]$ | 在 $\mathsf{AC}^0$ 基础上允许无界扇入 `MOD_p` 门（$p$ 为固定素数） | `MOD_p`；**不含** `MOD_q`（素数 $q \neq p$）及 `MAJ` | $\mathsf{AC}^0 \subsetneq \mathsf{AC}^0[p]$；对不同素数 $p \neq q$，$\mathsf{AC}^0[p]$ 与 $\mathsf{AC}^0[q]$ 均不含对方（Razborov–Smolensky） | 说明低次 $\mathbb{F}_p$ 多项式逼近能力边界，区分奇偶与一般模数计数 — **M2** |
| $\mathsf{ACC}^0$ | 常数深度、多项式规模、允许 `AND/OR/NOT` 及固定常数 $m \ge 2$ 的 `MOD_m` 门（即 $\bigcup_{m \ge 2} \mathsf{AC}^0[m]$） | 所有固定常数模计数 `MOD_m` | $\mathsf{AC}^0[p] \subseteq \mathsf{ACC}^0 \subseteq \mathsf{TC}^0$；$\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（非一致，Williams 2011/2014，已证）；与 $\mathsf{TC}^0$ 分离**开放** | 常数深度代数/模门表达天花板；算法方法反推电路下界的标杆 — **M2, M7** |
| $\mathsf{TC}^0$ | 常数深度、多项式规模、含无界扇入阈值门 `THR`（等价于 `MAJ`）的电路族 | 迭代整数乘法、排序、`MAJ`、`PARITY` | $\mathsf{ACC}^0 \subseteq \mathsf{TC}^0 \subseteq \mathsf{NC}^1$；$\mathsf{TC}^0 \neq \mathsf{NC}^1$ **开放** | **核心**：对数精度 Transformer 与线性 SSM（S4/Mamba）的共同上界（$\mathsf{L}$-uniform $\mathsf{TC}^0$）— **M2** |
| $\mathsf{NC}^1$ | $O(\log n)$ 深度、多项式规模、有界扇入（扇入 $2$）`AND/OR/NOT` 电路族 | 布尔公式求值（`BFV`）、正则语言（`NC¹` 包含全部正则语言，如 $S_5$ 字问题 `NC¹`-complete） | $\mathsf{TC}^0 \subseteq \mathsf{NC}^1 \subseteq \mathsf{L}$；与 $\mathsf{TC}^0$、$\mathsf{L}$ 分离均**开放**；等价于宽 $5$ 分支程序（Barrington 1989） | 衡量“能否追踪非交换有限状态（如 $S_5$、棋局/代码变量状态）”的标尺 — **M2** |
| $\mathsf{NC}$ | 对某个常数 $k \ge 1$，$O(\log^k n)$ 深度、多项式规模、有界扇入电路族（$\bigcup_k \mathsf{NC}^k$） | 行列式计算、图连通性、矩阵求逆（均在 $\mathsf{NC}^2$ 中） | $\mathsf{NC}^1 \subseteq \mathsf{L} \subseteq \mathsf{NL} \subseteq \mathsf{NC}^2 \subseteq \mathsf{NC} \subseteq \mathsf{P}$；$\mathsf{NC} \neq \mathsf{P}$ **开放** | $O(\log n)$ 层 Transformer / MPC 多轮并行计算能高效求解的问题族（Sanford–Hsu–Telgarsky 2024）— **M2** |
| $\mathsf{P/poly}$ | 非一致多项式规模布尔电路族（等价于带多项式长度建议串 `advice` 的 $\mathsf{P}$） | 包含一切 $\mathsf{P}$、$\mathsf{BPP}$ 及部分不可判定一元语言 | $\mathsf{P} \subseteq \mathsf{BPP} \subseteq \mathsf{P/poly}$（Adleman 1978）；若 $\mathsf{NP} \subseteq \mathsf{P/poly}$ 则 $\mathsf{PH}$ 坍塌至第二层（Karp–Lipton 1980） | 固定参数规模、允许随长度 $n$ 自由更换权重的前馈神经网络表达边界 — **M2, M4, M7** |

---

## 2. 空间族

空间复杂性只计算**读写工作带**所占用的单元数（输入带只读、不计入空间），因此允许亚线性空间如 $O(\log n)$。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离 | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{L}$ | 确定性图灵机在 $O(\log n)$ 工作空间内可判定的语言类 | 无向图可达性 `UST-CONN`（Reingold 2008，算法在 $\mathsf{L}$ 中） | $\mathsf{NC}^1 \subseteq \mathsf{L} \subseteq \mathsf{NL}$；$\mathsf{L} \subsetneq \mathsf{PSPACE}$（空间层级定理，已证） | 极小固定状态（$O(\log n)$ 比特记忆）的流式推理与单遍扫描算法上限 — **M0, M2, M3** |
| $\mathsf{NL}$ | 非确定性图灵机在 $O(\log n)$ 工作空间内可判定的语言类 | 有向图可达性 `ST-CONN`、`2-SAT`（均为 $\mathsf{NL}$-complete） | $\mathsf{L} \subseteq \mathsf{NL} = \mathsf{coNL} \subseteq \mathsf{NC}^2$（Immerman–Szelepcsényi 1988）；$\mathsf{L} \neq \mathsf{NL}$ **开放** | 对数内存下的图搜索与逻辑蕴含链校验；常作为线性 CoT 的对照界 — **M0, M2** |
| $\mathsf{PSPACE}$ | 确定性图灵机在 $\mathrm{poly}(n)$ 工作空间内可判定的语言类 | 真量化布尔公式 `TQBF`、广义地理游戏（`PSPACE`-complete） | $\mathsf{PH} \subseteq \mathsf{PSPACE} = \mathsf{NPSPACE} = \mathsf{IP}$；与 $\mathsf{P}$、$\mathsf{NP}$、$\mathsf{EXPTIME}$ 分离均**开放** | 双人完美信息零和博弈（如 AI 辩论理想均衡）的计算能力上限 — **M0, M5** |
| $\mathsf{NPSPACE}$ | 非确定性图灵机在 $\mathrm{poly}(n)$ 工作空间内可判定的语言类 | 同 $\mathsf{PSPACE}$ | $\mathsf{NPSPACE} = \mathsf{PSPACE}$（Savitch 1970，已证，空间仅平方膨胀） | 表明在多项式工作空间预算下，“猜路径”不比“确定性搜索”更强 — **M0** |

---

## 3. 时间与验证族

这一族刻画“串行计算步数”与“可验证性不对称”，是整个复杂性理论与现代测试时计算（Test-Time Compute）的基石。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离 | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{P}$ | 确定性图灵机在 $\mathrm{poly}(n)$ 时间内可判定的语言类 | 电路求值 `CVP`、线性规划、最大流（`CVP` 为 $\mathsf{P}$-complete） | $\mathsf{P} \subseteq \mathsf{NP} \cap \mathsf{coNP}$；$\mathsf{P} \subsetneq \mathsf{EXPTIME}$（时间层级定理，已证） | 多项式步数 CoT 赋能对数精度 Transformer 精确刻画的上限（Merrill–Sabharwal 2024）— **M0, M1, M2** |
| $\mathsf{NP}$ | 存在多项式长度证据 $y$ 及 $\mathsf{P}$ 内验证器 $V$，使 $x \in L \iff \exists y\, V(x,y)=1$ | `SAT`、`3-SAT`、`IND-SET`、`Circuit-SAT`（Cook–Levin 1971） | $\mathsf{P} \subseteq \mathsf{NP} \subseteq \mathsf{PH} \subseteq \mathsf{PSPACE}$；$\mathsf{P} \neq \mathsf{NP}$ 与 $\mathsf{NP} \neq \mathsf{coNP}$ 均**开放** | **RLVR 第一性原理**：生成答案难、验证奖励容易；$\mathsf{NP}$ 覆盖单轮可验证任务 — **M1, M5** |
| $\mathsf{coNP}$ | 补语言在 $\mathsf{NP}$ 中的语言类，即 $x \in L \iff \forall y\, V(x,y)=1$ | 重言式 `TAUT`、`UNSAT`（均为 $\mathsf{coNP}$-complete） | $\mathsf{P} \subseteq \mathsf{NP} \cap \mathsf{coNP}$；一般猜想 $\mathsf{NP} \neq \mathsf{coNP}$（否则命题证明系统有多项式证明） | 验证“不存在反例 / 模型绝无漏洞”比给出一个反例难得多的形式根源 — **M1** |
| $\mathsf{PH}$ | 多项式层级：$\bigcup_{k \ge 0} \Sigma_k^{\mathsf{P}}$，其中 $\Sigma_k^{\mathsf{P}}$ 允许常数 $k$ 轮 $\exists/\forall$ 交替量词验证（等价于反复挂 $\mathsf{NP}$ 预言机） | 第 $k$ 层有 $\Sigma_k\text{-SAT}$ 完备；整个 $\mathsf{PH}$ 若有完全问题则会在有限层坍塌 | $\mathsf{NP} \cup \mathsf{coNP} \subseteq \mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}} \subseteq \mathsf{PSPACE}$；是否无限真分层**开放** | 多轮有限次“提方案—找漏洞—再修补”博弈及 AI 安全鲁棒验证层级 — **M1, M4, M5** |
| $\mathsf{EXPTIME}$ | 确定性图灵机在 $2^{\mathrm{poly}(n)}$ 时间内可判定的语言类 | 广义 $n \times n$ 国际象棋（无五十步和棋限制）及带指数步数时钟的模拟问题 | $\mathsf{P} \subsetneq \mathsf{EXPTIME}$（时间层级定理，已证）；$\mathsf{PSPACE} \subseteq \mathsf{EXPTIME}$ | 穷举超大规模策略树与暴力搜索参数空间的现实算力高墙 — **M0, M1** |
| $\mathsf{NEXP}$ | 非确定性图灵机在 $2^{\mathrm{poly}(n)}$ 时间内可判定的语言类 | 简洁编码电路的 `Succinct-3SAT`（输入长度仅 $\log$ 级，展开后为指数级 3-SAT） | $\mathsf{NP} \subsetneq \mathsf{NEXP}$（非确定性时间层级定理，已证）；$\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（Williams 2011/2014） | 元复杂性与电路下界突破口；对应多证明者交互 $\mathsf{MIP}=\mathsf{NEXP}$ — **M0, M7** |

---

## 4. 搜索与优化族

深度学习训练和博弈均衡不是问“解存不存在”（解**保证存在**！），而是问“**怎么把它找出来**”——这正是总搜索问题 $\mathsf{TFNP}$ 的舞台。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离 | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{FNP}$ | 搜索问题类：给定多项式可检验关系 $R(x,y)$（$\lvert y \rvert \le \mathrm{poly}(\lvert x \rvert)$），求一个满足 $R(x,y)$ 的 $y$（不存在则答“无”） | `FSAT`（找出 `SAT` 的具体满足赋值） | $\mathsf{FP} \subseteq \mathsf{TFNP} \subseteq \mathsf{FNP}$；$\mathsf{FP}=\mathsf{FNP} \iff \mathsf{P}=\mathsf{NP}$ | 一般约束求解与无保证可解的程序综合搜索问题 — **M1** |
| $\mathsf{TFNP}$ | 全函数搜索类：$\mathsf{FNP}$ 中**保证每个输入都存在解**（$\forall x\,\exists y\, R(x,y)$）的问题子类 | 无已知完全问题（语义类）；包含 $\mathsf{PLS}, \mathsf{PPAD}, \mathsf{CLS}$ | 若某个 $\mathsf{TFNP}$ 问题在多一搜索归约下是 $\mathsf{FNP}$-hard，则 $\mathsf{NP}=\mathsf{coNP}$ | 涵盖梯度下降驻点、不动点与均衡计算的总搜索宇宙 — **M1, M8** |
| $\mathsf{PLS}$ | 多项式局部搜索：由多项式可计算的势函数、初始解与邻域组成，求任一**局部极值** | 加权图 `LOCAL-MAX-CUT`（翻转单点邻域） | $\mathsf{FP} \subseteq \mathsf{CLS} \subseteq \mathsf{PLS} \subseteq \mathsf{TFNP}$；$\mathsf{FP} \neq \mathsf{PLS}$ **开放** | 离散组合优化、贪心局部下降算法终止态的复杂度 — **M1** |
| $\mathsf{PPAD}$ | 指数大有向图中已知一个入度 $0$ 出度 $1$ 起点，按有向奇偶论证求另一个端点 | `End-of-the-Line`、`2D-Sperner`、双人纳什均衡 `Nash` | $\mathsf{FP} \subseteq \mathsf{CLS} \subseteq \mathsf{PPAD} \subseteq \mathsf{TFNP}$；$\mathsf{FP} \neq \mathsf{PPAD}$ **开放** | 多智能体博弈、GAN/RL 对抗均衡与不动点计算（Daskalakis–Goldberg–Papadimitriou）— **M1, M8** |
| $\mathsf{CLS}$ | 连续局部搜索：既有连续势函数下降、又有 Brouwer 不动点保证的连续驻点搜索 | 约束梯度下降 **KKT 驻点**（Fearnley et al. STOC 2021） | **$\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$**（已证）；$\mathsf{FP} \neq \mathsf{CLS}$ **开放** | **非凸优化与梯度下降最坏情况复杂性的精确归宿** — **M1** |

---

## 5. 随机、计数与量子族

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离 | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{RP}$ | 单边有错随机多项式时间：$x \in L \implies \Pr[M(x)=1] \ge 1/2$；$x \notin L \implies \Pr[M(x)=1] = 0$ | 组合语言中的单边随机检测（如“多项式**非**恒等”`non-PIT`） | $\mathsf{P} \subseteq \mathsf{ZPP} \subseteq \mathsf{RP} \subseteq \mathsf{NP} \cap \mathsf{BPP}$；$\mathsf{P}=\mathsf{RP}$ **开放** | “抓到反例就百分百确诊”的随机测试与漏洞挖掘 — **M4** |
| $\mathsf{coRP}$ | $\mathsf{RP}$ 的补类：$x \in L \implies \Pr[M(x)=1] = 1$；$x \notin L \implies \Pr[M(x)=1] \le 1/2$ | 多项式恒等测试 `PIT`（Schwartz–Zippel 引理） | $\mathsf{P} \subseteq \mathsf{ZPP} \subseteq \mathsf{coRP} \subseteq \mathsf{BPP} \cap \mathsf{coNP}$；$\mathsf{P}=\mathsf{coRP}$ **开放** | 神经网络代数算子与计算图等价性的随机指纹校验 — **M4** |
| $\mathsf{ZPP}$ | 零误差期望多项式时间（Las Vegas 算法），等价于 $\mathsf{RP} \cap \mathsf{coRP}$ | 零误差素性测试原型、多项式根查找 | $\mathsf{P} \subseteq \mathsf{ZPP} = \mathsf{RP} \cap \mathsf{coRP} \subseteq \mathsf{BPP}$ | 输出结果百分百可靠、仅运行时间带随机波动的算法 — **M4** |
| $\mathsf{BPP}$ | 双边有错随机多项式时间：$x \in L \implies \Pr[M(x)=1] \ge 2/3$；$x \notin L \implies \Pr[M(x)=1] \le 1/3$ | 多数随机采样检验、多项式近似算法（放大后误差可指数小） | $\mathsf{P} \subseteq \mathsf{BPP} \subseteq \mathsf{P/poly}$ 且 $\subseteq \Sigma_2^{\mathsf{P}} \cap \Pi_2^{\mathsf{P}}$；$\mathsf{P}=\mathsf{BPP}$ **开放**（主流猜想为相等） | 随机梯度/随机校验算法的标准模型；“硬度换随机性”的主角 — **M4, M6** |
| $\mathsf{PP}$ | 无界误差概率多项式时间：$x \in L \iff \Pr[M(x)=1] > 1/2$（允许优势指数小） | `MAJ-SAT`（超过一半赋值满足给定公式） | $\mathsf{NP} \cup \mathsf{coNP} \cup \mathsf{BQP} \subseteq \mathsf{PP} \subseteq \mathsf{PSPACE}$；$\mathsf{P}^{\mathsf{PP}} = \mathsf{P}^{\mathsf{\#P}}$ | 精细概率归一化与全局多数表决；因优势可指数小，现实中无法直接采样模拟 — **M4, M8** |
| $\mathsf{\#P}$ | 函数计数类：统计某个 $\mathsf{NP}$ 验证器对给定输入 $x$ 的合法证据总数 $\lvert\{y : V(x,y)=1\}\rvert$ | `#SAT`、`0-1` 矩阵积和式 `Permanent`（Valiant 1979，均为 $\mathsf{\#P}$-complete） | $\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}}$（Toda 1991）；`Det` $\in \mathsf{P}$ 但 `Perm` 为 $\mathsf{\#P}$-complete | **概率生成模型配分函数 $Z$**、精确贝叶斯边际概率的计算高墙（需 MCMC 破局）— **M4** |
| $\mathsf{BQP}$ | 量子多项式时间：多项式规模一致量子电路族以双边误差 $\le 1/3$ 判定的（承诺）问题类 | 整数分解（Shor 离散对数/因数分解）、结构化代数问题；无结构搜索仅二次加速（Grover / BBBV） | $\mathsf{BPP} \subseteq \mathsf{BQP} \subseteq \mathsf{PP} \subseteq \mathsf{PSPACE}$；$\mathsf{BQP}$ 与 $\mathsf{NP}$ 关系**开放**（普遍猜想 $\mathsf{NP} \not\subseteq \mathsf{BQP}$） | 量子机器学习边界：破 RSA/ECC，但**不**能靠暴力加速击穿一般 $\mathsf{NP}$ 搜索 — **M8** |

---

## 6. 交互与局部检验族

这一族彻底改写了“什么是证明”：证明不再是一张静态死板的纸，而是一场**靠随机挑战与博弈逼真**的动态协议，或一份**只需抽查常数个比特**的编码卷子。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离 | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{IP}$ | 交互式证明：$\mathsf{BPP}$ 验证者 $V$ 与无界证明者 $P$ 交互 $\mathrm{poly}(n)$ 轮（允许私币或公币），完备性 $\ge 2/3$、健全性 $\le 1/3$ | `TQBF`、Sum-Check、`#SAT`（$\mathsf{IP}$-complete） | **$\mathsf{IP} = \mathsf{PSPACE}$**（LFKN 1990、Shamir 1992，已证）；公币与私币在能力上等价 | **可扩展监督（Scalable Oversight）**：弱验证者监督强模型的理论上限、双高效辩论 — **M5** |
| $\mathsf{AM}$ | Arthur–Merlin 协议：2 轮**公币**交互（$V$ 发随机币 $\to$ $P$ 回复证据 $\to$ $V$ 确定性多项式检验）；等价于任意常数轮公币交互 | 图不同构 `GNI` $\in \mathsf{AM}$（故图同构 `GI` $\in \mathsf{NP} \cap \mathsf{coAM}$） | $\mathsf{NP} \subseteq \mathsf{AM} \subseteq \Pi_2^{\mathsf{P}} \cap \mathsf{IP}$；猜想 $\mathsf{AM} = \mathsf{NP}$（与去随机化紧密相关） | “随机抽题考强模型”的单轮监督框架；若 `coNP` $\subseteq \mathsf{AM}$ 则 $\mathsf{PH}$ 坍塌 — **M5** |
| $\mathsf{PCP}$ | 概率可检验证明：$\mathsf{PCP}(r(n), q(n))$ 表示 $V$ 消耗 $O(r(n))$ 随机比特、**仅非自适应读取 $O(q(n))$ 个证明比特**即可检验，完备性 $1$、健全性 $1/2$ | **$\mathsf{NP} = \mathsf{PCP}(O(\log n), O(1))$**；衍生出 `MAX-3SAT` 近似硬度 | $\mathsf{PCP}$ 定理（Arora–Safra 1992/1998、ALMSS 1992/1998、Dinur 2007）；奠定几乎全部近似下界 | 超短抽检（如抽查推理链常数个位置）与 **AI 不可近似优化障碍** — **M5** |

:::details 补充边界：多证明者交互 $\mathsf{MIP}$ 与量子纠缠 $\mathsf{MIP}^*$
如果把证明者增加为**两个相互隔离、不能串通**的无界证明者，能力立刻从 $\mathsf{PSPACE}$ 暴涨至 **$\mathsf{MIP} = \mathsf{NEXP}$**（Babai–Fortnow–Lund 1991）；如果再允许两个隔离证明者预先共享量子纠缠比特，更是惊人地达到停机问题层级 **$\mathsf{MIP}^* = \mathsf{RE}$**（Ji–Natarajan–Vidick–Wright–Yuen 2020）。这解释了为什么 AI 对齐研究中“隔离双智能体交叉盘问”在模型假设上远比单证明者更强——但也最怕发生暗中串通（collusion）。
:::

---

## 7. “已严格证明 vs 主流猜想未决”速查红绿灯表

写论文、做技术报告或使用 AI 总结复杂性结论时，最危险的错误就是**把主流猜想说成已证定理**。下表可供随时核对：

| 状态 | 命题 / 关系 | 依据或当前状态说明 |
| --- | --- | --- |
| 🟢 已严格证明 | $\mathsf{AC}^0 \subsetneq \mathsf{AC}^0[p] \subsetneq \mathsf{TC}^0$ | 随机限制 / 开关引理（Håstad）与低次多项式方法（Razborov–Smolensky），`PARITY` $\notin \mathsf{AC}^0$ |
| 🟢 已严格证明 | $\mathsf{AC}^0[p] \not\subseteq \mathsf{AC}^0[q]$（素数 $p \neq q$） | Razborov–Smolensky 多项式逼近下界 |
| 🟢 已严格证明 | $\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（非一致） | Williams (2011/2014) 算法方法（更强至 $\mathsf{NEXP}$ 之外的若干类亦已分离） |
| 🟢 已严格证明 | $\mathsf{P} \subsetneq \mathsf{EXPTIME}$、$\mathsf{NP} \subsetneq \mathsf{NEXP}$、$\mathsf{L} \subsetneq \mathsf{PSPACE}$ | 确定性/非确定性时间层级定理与空间层级定理（对角化 + 时钟） |
| 🟢 已严格证明 | $\mathsf{NL} = \mathsf{coNL}$、$\mathsf{NPSPACE} = \mathsf{PSPACE}$ | Immerman–Szelepcsényi (1988) 归纳计数、Savitch (1970) 递归中点分治 |
| 🟢 已严格证明 | $\mathsf{IP} = \mathsf{PSPACE}$、$\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}}$ | LFKN (1990) + Shamir (1992) 算术化；Toda (1991) 随机奇偶规约 |
| 🟢 已严格证明 | $\mathsf{NP} = \mathsf{PCP}(O(\log n), O(1))$ | Arora–Safra、ALMSS (1992/1998) 及 Dinur (2007) 组合放大证明 |
| 🟢 已严格证明 | $\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$ | Fearnley–Goldberg–Hollender–Savani (STOC 2021) |
| 🟢 已严格证明 | $\mathsf{BPP} \subseteq \mathsf{P/poly}$、$\mathsf{BPP} \subseteq \Sigma_2^{\mathsf{P}} \cap \Pi_2^{\mathsf{P}}$ | Adleman (1978) 概率放大；Sipser–Gács–Lautemann (1983) 移位覆盖 |
| 🟡 主流猜想未决 | $\mathsf{P} \neq \mathsf{NP}$ | 千禧年难题；受三大障碍（相对化、自然证明、代数化）阻挡 |
| 🟡 主流猜想未决 | $\mathsf{NP} \neq \mathsf{coNP}$ | 若相等则存在多项式长度的 `UNSAT` 证明（证明复杂性核心猜想） |
| 🟡 主流猜想未决 | $\mathsf{TC}^0 \neq \mathsf{NC}^1$ | **AI 界高频易错！** 说“Transformer 不能解 $S_5$ 字问题”均**条件于** $\mathsf{TC}^0 \neq \mathsf{NC}^1$ |
| 🟡 主流猜想未决 | $\mathsf{NC}^1 \neq \mathsf{L}$、$\mathsf{L} \neq \mathsf{NL}$、$\mathsf{NC} \neq \mathsf{P}$ | 甚至 $\mathsf{L} \neq \mathsf{P}$ 亦未证明！ |
| 🟡 主流猜想未决 | $\mathsf{P} = \mathsf{BPP}$ 与 $\mathsf{AM} = \mathsf{NP}$ | 主流猜想二者**相等**（若有足够强的电路下界如 Impagliazzo–Wigderson 1997 则成立） |
| 🟡 主流猜想未决 | $\mathsf{PH}$ 无限真分层（不坍塌） | 只要 $\mathsf{P}=\mathsf{NP}$ 或 $\mathsf{NP}\subseteq \mathsf{P/poly}$，$\mathsf{PH}$ 就坍塌 |
| 🟡 主流猜想未决 | $\mathsf{FP} \neq \mathsf{CLS}$、$\mathsf{PPAD}$、$\mathsf{PLS}$ | 梯度下降、纳什均衡与局部搜索最坏情况的多项式不可解性均未无条件证明 |
| 🟡 主流猜想未决 | $\mathsf{NP} \not\subseteq \mathsf{BQP}$ 与 $\mathsf{BPP} \neq \mathsf{BQP}$ | 即使量子计算机存在，也没有无条件证明它严格强于经典随机计算机 |
| 🟡 主流猜想未决 | 单向函数（$\mathrm{OWF}$）存在、$\mathrm{SETH}$ 成立 | 分别撑起整个现代密码学/无损水印与细粒度 Attention 二次壁垒下界 |
| 🔴 常见误传辟谣 | “$\mathsf{BPP} \subseteq \mathsf{NP}$ 已证明” | **错！** 目前只证出 $\mathsf{BPP} \subseteq \Sigma_2^{\mathsf{P}} \cap \Pi_2^{\mathsf{P}}$，是否落入 $\mathsf{NP}$ 依然开放 |
| 🔴 常见误传辟谣 | “非一致 $\mathsf{TC}^0 \subseteq \mathsf{P}$” | **错！** 非一致电路可编码停机问题的一元版本，只有**一致版** $\mathsf{TC}^0$ 才在 $\mathsf{P}$ 内 |
| 🔴 常见误传辟谣 | “$\mathsf{P} \not\subseteq \mathsf{ACC}^0$（或 $\mathsf{ACC}^0 \subsetneq \mathsf{P}$）已证明” | **错！** Williams 只证明了 $\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（非一致，以及若干更强指数类），甚至 $\mathsf{P}$ 能否放进非一致 $\mathsf{ACC}^0$ 仍开放 |
| 🔴 常见误传辟谣 | “$\mathsf{TFNP}$ 已被证明存在完全问题” | **错！** 它属于语义类，目前只有语法子类（$\mathsf{PLS}, \mathsf{PPAD}, \mathsf{CLS}$ 等）有完全问题 |

---

## 8. 已知的跨界坍塌与等价奇迹清单

复杂性理论最令人震撼的时刻，是两个**看起来风马牛不相及的数学宇宙**突然被证明完全相等：

1. **Savitch 定理（1970）—— $\mathsf{NPSPACE} = \mathsf{PSPACE}$**：在多项式空间世界里，非确定性“猜出正确路径”居然没有任何额外威力（只需递归枚举中点 $m$，空间代价从 $s$ 变成 $s^2$，不像时间会指数爆炸）。
2. **Barrington 定理（1989）—— $\mathsf{NC}^1 =$ 宽度 $5$ 群分支程序**：看起来平平无奇的“只有 $5$ 个状态的有限自动机式指令流”，只要允许反复读输入且长度多项式，竟然能精确计算整个对数深度电路类 $\mathsf{NC}^1$——核心秘密在于非可解群 $S_5$ 中两个 $5$-轮换的换位子仍是非平凡 $5$-轮换！
3. **Shamir 定理（1992，基于 LFKN 1990）—— $\mathsf{IP} = \mathsf{PSPACE}$**：原本被以为只是“$\mathsf{NP}$ 加点随机交互”的协议类，通过**算术化 + Sum-Check + 降次算子**直接冲破整个多项式层级 $\mathsf{PH}$，一路撞上 $\mathsf{PSPACE}$ 天花板。这是第一批绕开**相对化障碍**的里程碑定理。
4. **PCP 定理（Arora–Safra 1992/1998；ALMSS 1992/1998；Dinur 2007）—— $\mathsf{NP} = \mathsf{PCP}(O(\log n), O(1))$**：任意冗长的数学证明都可以改写为多项式长度的特殊编码，使审稿人**只需随机翻看常数个比特（如 3 个比特！）**就能以常数概率逮住错误。它同时开启了整个近似算法不可近似性理论。
5. **Toda 定理（1991）—— $\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}}$**：仅仅赋予多项式时间图灵机一次“数解个数”的奇偶/计数能力，就足以碾压**任意有限层交替量词**构建的整个多项式层级 $\mathsf{PH}$——这意味着近似采样/配分函数估计在理论难度上远超常规决策与验证。
6. **梯度下降完全性定理（Fearnley–Goldberg–Hollender–Savani, STOC 2021）—— $\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$**：原本被人为拼凑出的连续局部搜索交集类，竟被证明精确等价于寻找最朴素的**约束梯度下降 KKT 驻点**，将连续优化、算法博弈论与总搜索复杂性彻底焊在一起。
7. **Liu–Pass 定理（FOCS 2020）—— $\mathrm{OWF}$ 存在 $\iff K^t$ 平均情况微难**：对于任意多项式时间界 $t(n) \ge (1+\varepsilon)n$（$\varepsilon > 0$），**整个对称密码学（Minicrypt）能否成立**，不多不少正好等价于“时间受限 Kolmogorov 复杂性 $K^t$ 是否无法被多项式算法在绝大多数随机字符串上算准”。“压缩即智能”与“单向密码学”在此正式合流。

:::ai-bridge 另外两个常被低估的“隐形奇迹”
- **Immerman–Szelepcsényi 定理（1988）**：$\mathsf{NL} = \mathsf{coNL}$，说明在对数空间下“证明有向图 $s$ **走不到** $t$”竟然和“猜出一条从 $s$ 到 $t$ 的路”一样容易（利用归纳计数逐层统计可达点个数）。
- **Reingold 定理（2008）**：无向图连通性 `UST-CONN` $\in \mathsf{L}$，用之字形扩展图积（zig-zag product）将游走空间压到纯确定性 $O(\log n)$ 比特。
（二者均为严格证明的理论定理，常在评估受限显存/流式图推理能力时作为对照基准。）
:::
