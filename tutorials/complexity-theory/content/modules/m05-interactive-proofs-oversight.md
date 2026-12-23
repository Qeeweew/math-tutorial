当 AI 系统的推理深度与知识体量超越人类监督者时，验证-生成不对称（verification-generation asymmetry）迎来了最严峻的考验：如果一个超强模型吐出长达百万字的推导或一个极其复杂的决策，弱小的人类验证者可能连“从头到尾读完一份静态证明”的算力都没有。**交互证明（Interactive Proofs, $\mathsf{IP}$）**与**概率可检验证明（$\mathsf{PCP}$）**给出了令人震撼的理论回答——只要允许弱验证者借助**随机性**发起**交互盘问**（或者只随机抽查静态证明的**常数个比特**），验证者的能力边界便可以从 $\mathsf{NP}$ 一路跃升到整个 $\mathsf{PSPACE}$。本章从最精巧的图不同构协议出发，完整证明 $\mathsf{\#SAT} \in \mathsf{IP}$ 的灵魂引擎 **Sum-Check 协议**，推导 **Shamir 定理（$\mathsf{IP} = \mathsf{PSPACE}$）** 与 **GKR 双高效证明**，建立 **$\mathsf{PCP}$ 定理与不可近似性**的等价桥梁并剖析统治学界 24 年的**唯一博弈猜想（UGC）及其 2026 年 10 月突破（🟣）**，最后将这些数学工具精准映射到 AI 安全、对齐与 2026 科研范式的前沿支柱——**Debate、Doubly-Efficient Debate、Prover-Verifier Games、Lean 4 作为 $\mathsf{P}$ 时间终极验证器与“语义对齐鸿沟”，以及 PAC Verification**。

---

## 1. 从静态证明（$\mathsf{NP}$）到交互证明（$\mathsf{IP}$）

在 Module 1 中，我们将 $\mathsf{NP}$ 刻画为“**静态证书验证**”：对于输入 $x$，全能的证明者（Prover）一次性写下一段多项式长度的证明串 $\pi \in \{0,1\}^{\operatorname{poly}(|x|)}$，确定性的多项式时间验证者（Verifier）$V(x, \pi)$ 完整读完后给出“接受”或“拒绝”。

这个模型的两个隐含前提——**证明一次性写死**、**验证者完全确定**——都过于保守。现实中的答辩、法庭交叉质证与 AI 对齐审核，都不是“收下十万页答辩状默默盖章”，而是验证者**现场随机出题、步步追问**。

### 1.1 交互证明系统与公共币 / 私有币

在正式定义中，我们把验证者 $V$ 放松为**概率多项式时间（PPT）**交互式机器，而把证明者 $P$ 视作**算力不受限制**（但可能试图欺骗）的函数。我们约定“**一轮（round）**”通常指一问一答共两条消息，而消息总数记为 $k(n)$。

:::definition 交互证明系统（Interactive Proof System, $\mathsf{IP}$）
给定一对交互机器 $(P, V)$，其中 $P$ 算力无界，$V$ 是拥有独立随机带 $r$ 的概率多项式时间机器。在输入 $x$（长度 $n = |x|$）上，双方交替发送至多 $k(n) = \operatorname{poly}(n)$ 条消息（每条长度 $\operatorname{poly}(n)$），最终 $V$ 输出 $1$（接受）或 $0$（拒绝），记该随机输出为 $\langle P, V \rangle(x)$。

称语言 $L$ 属于 $\mathsf{IP}[k(n)]$，若存在这样的 PPT 验证者 $V$ 满足：
1. **完备性（Completeness）**：对所有 $x \in L$，存在（诚实的）证明者 $P$，使得
   $$
   \Pr_r\big[\langle P, V \rangle(x) = 1\big] \ge \frac{2}{3}.
   $$
2. **可靠性（Soundness）**：对所有 $x \notin L$，对**任意**（哪怕算力无界、采取自适应或随机策略的）作弊证明者 $P^*$，都有
   $$
   \Pr_r\big[\langle P^*, V \rangle(x) = 1\big] \le \frac{1}{3}.
   $$

定义 $\mathsf{IP} := \bigcup_{c \ge 1} \mathsf{IP}[n^c]$。若某协议的完备性达到 $1$，则称其具有**完美完备性（perfect completeness）**。
:::

:::warning 容易混淆的量词与随机币权限
1. **量词顺序决定安全性**：完备性是 $\forall x \in L,\; \exists P$（只需存在一个诚实策略能说服 $V$）；可靠性是 $\forall x \notin L,\; \forall P^*$（必须防住**所有**可能的骗子，哪怕骗子事先知道 $V$ 的代码）。
2. **私有币（private coins）vs 公共币（public coins, $\mathsf{AM}$）**：在一般 $\mathsf{IP}$ 中，验证者的随机比特 $r$ 是**保密的**，$P^*$ 只能看到 $V$ 实际发出的消息，不能直接偷看 $r$；若强迫 $V$ 每一步只把刚抛出的随机比特原样公布给 $P$（即 Arthur–Merlin 协议），所得复杂性类记为 $\mathsf{AM}[k(n)]$（常数轮特指 $\mathsf{AM} = \mathsf{AM}[2]$）。
3. **两者几乎等价**：直觉上隐藏随机币似乎更强，但 Goldwasser 与 Sipser（1986）利用集合下界协议证明了惊人的等价性：$\mathsf{IP}[k] \subseteq \mathsf{AM}[k+2]$（按消息数计）。因此常数轮交互会塌缩到 $\mathsf{AM}[2]$，而任意多项式轮的 $\mathsf{IP}$ 均可由公共币协议模拟。
:::

下表对比了“随机性”与“交互性”这两个开关的不同组合所对应的复杂性类：

| 复杂性类 | 验证者随机性 | 交互消息数 | 是否已知超出 $\mathsf{NP}$ | 直觉定位 |
| :--- | :--- | :--- | :--- | :--- |
| $\mathsf{P}$ | 无（确定性） | $0$ | 否 | 自己独立算完 |
| $\mathsf{BPP}$ | 有 | $0$ | 未知（猜想 $= \mathsf{P}$） | 自己抛硬币抽查 |
| $\mathsf{NP}$ | 无（确定性） | $1$（静态证书） | 基准 | 收到一份写死的证明 |
| $\mathsf{MA}$ | 有 | $1$（静态证书） | 未知（$\subseteq \mathsf{\Sigma}_2^p \cap \mathsf{\Pi}_2^p$） | 收到证明后随机验 |
| $\mathsf{AM}$ | 有（公共币） | $2$（一问一答） | 包含 $\mathsf{GNI}$ 等 | 先随机挑衅再收答卷 |
| $\mathsf{IP}$ | 有（私有/公共均可） | $\operatorname{poly}(n)$ | **等于 $\mathsf{PSPACE}$！** | 多轮盘问交叉质证 |

常数 $2/3$ 与 $1/3$ 同样只是约定：通过独立重复 $O(t)$ 次并取多数表决（Chernoff 界，见 Module 0），可以将双边错误率同时压到 $2^{-t}$；若具备完美完备性，则只需全票通过，错误率按单边指数衰减。

### 1.2 破局第一例：图不同构 $\mathsf{GNI} \in \mathsf{IP}$

考虑**图同构（Graph Isomorphism, $\mathsf{GI}$）**：给定两个 $n$ 顶点无向图 $G_0 = ([n], E_0)$ 与 $G_1 = ([n], E_1)$，判断是否存在顶点置换 $\pi \in S_n$ 使得 $\pi(G_0) = G_1$（其中 $\{u, v\} \in E(G_0) \iff \{\pi(u), \pi(v)\} \in E(\pi(G_0))$）。

$\mathsf{GI} \in \mathsf{NP}$ 一目了然：只要静态给出置换 $\pi$，验证者花 $O(n^2)$ 时间逐边核对即可。但其补语言**图不同构（Graph Non-Isomorphism, $\mathsf{GNI}$）**属于 $\mathsf{coNP}$，迄今仍无人能为“任意两个图不同构”写出简短的静态证明。然而，只要引入私有随机币和区区两条消息，验证者就能轻松审明真相（Goldreich–Micali–Wigderson, 1986/1991）。

:::theorem 图不同构属于交互证明（$\mathsf{GNI} \in \mathsf{IP}[2]$）
语言 $\mathsf{GNI} = \{(G_0, G_1) : G_0 \not\cong G_1\}$ 存在一个仅需 $1$ 轮（$2$ 条消息）、具有完美完备性 $1$ 和任意小可靠性 $2^{-k}$ 的私有币交互证明系统。
:::

:::proof
若 $G_0$ 与 $G_1$ 顶点数不同，验证者 $V$ 直接接受（显然不同构）。以下设两图均以 $[n]$ 为顶点集。

**单次基础协议**：
1. $V$ 独立且均匀随机地选取比特 $b \xleftarrow{\mathrm{unif}} \{0, 1\}$ 与置换 $\pi \xleftarrow{\mathrm{unif}} S_n$，构造同构乱序图 $H = \pi(G_b)$，仅将 $H$ 发送给证明者 $P$（**严格保密** $b$ 与 $\pi$）。
2. $P$ 返回一个猜测比特 $b' \in \{0, 1\}$。
3. $V$ 接受，当且仅当 $b' = b$。

显然 $V$ 采样置换与重标号图只需 $\operatorname{poly}(n)$ 时间。下面严格核验完备性与可靠性。

**1. 完备性 $= 1$**：假设 $(G_0, G_1) \in \mathsf{GNI}$，即 $G_0 \not\cong G_1$。由于 $H = \pi(G_b) \cong G_b$ 且图同构是等价关系，$H$ 不可能同时与 $G_{1-b}$ 同构。因此 $b$ 被 $H$ **唯一确定**。算力无界的诚实证明者 $P$ 只需穷举所有 $n!$ 个置换测试 $H \cong G_0$：若同构则答 $b' = 0$，否则答 $b' = 1$。无论 $V$ 抽到何种 $(b, \pi)$，都有 $b' = b$，故接受概率恒为 $1$。

**2. 可靠性 $= 1/2$**：假设 $(G_0, G_1) \notin \mathsf{GNI}$，即 $G_0 \cong G_1$。固定任意一个同构映射 $\sigma \in S_n$ 满足 $\sigma(G_0) = G_1$。我们证明：**给定 $b = 0$ 时 $H$ 的分布与给定 $b = 1$ 时完全相同**。

对顶点集 $[n]$ 上的任意图 $K$，有
$$
\Pr[H = K \mid b = 0] = \frac{|\{\pi \in S_n : \pi(G_0) = K\}|}{n!}, \qquad \Pr[H = K \mid b = 1] = \frac{|\{\tau \in S_n : \tau(G_1) = K\}|}{n!}.
$$
定义群 $S_n$ 上的映射 $\varphi(\tau) := \tau \circ \sigma$。因为 $\sigma$ 是双射，$\varphi$ 是 $S_n$ 到自身的双射；并且对每个 $\tau \in S_n$，
$$
\varphi(\tau)(G_0) = \tau(\sigma(G_0)) = \tau(G_1).
$$
因此 $\varphi$ 将集合 $\{\tau \in S_n : \tau(G_1) = K\}$ **双射**到集合 $\{\pi \in S_n : \pi(G_0) = K\}$，二者基数严格相等（即使图存在复杂的自同构群，双射论证依然无需分情况讨论）。于是对每个图 $K$ 都有 $\Pr[H = K \mid b = 0] = \Pr[H = K \mid b = 1]$。

由贝叶斯公式，对任意满足 $\Pr[H = K] > 0$ 的图 $K$，
$$
\Pr[b = 0 \mid H = K] = \frac{\frac{1}{2}\Pr[H = K \mid b = 0]}{\frac{1}{2}\Pr[H = K \mid b = 0] + \frac{1}{2}\Pr[H = K \mid b = 1]} = \frac{1}{2} = \Pr[b = 1 \mid H = K].
$$
考虑**任意**（甚至随机化的）作弊证明者 $P^*$：它在收到图 $K$ 后以概率 $q(K) \in [0, 1]$ 输出 $1$、以概率 $1 - q(K)$ 输出 $0$（其内部随机性与 $V$ 的 $(b, \pi)$ 独立）。则
$$
\Pr[b' = b \mid H = K] = q(K) \cdot \frac{1}{2} + (1 - q(K)) \cdot \frac{1}{2} = \frac{1}{2}.
$$
由全概率公式，总接受概率为 $\sum_K \Pr[H = K] \cdot \frac{1}{2} = \frac{1}{2}$。

**3. 误差放大至 $2^{-k}$**：独立并行执行 $k$ 次上述采样（$V$ 一次性发送 $k$ 个独立的随机重标号图 $\vec{H} = (H_1, \dots, H_k)$，$P$ 一次性回复 $\vec{b}' = (b'_1, \dots, b'_k)$，$V$ 当且仅当 $\vec{b}' = \vec{b}$ 时接受）。由于 $k$ 对 $(b_j, H_j)$ 相互独立，在 $G_0 \cong G_1$ 时，对任意图元组 $\vec{K} = (K_1, \dots, K_k)$ 和任意比特串 $\vec{\beta} \in \{0,1\}^k$，
$$
\Pr[\vec{b} = \vec{\beta} \mid \vec{H} = \vec{K}] = \prod_{j=1}^k \Pr[b_j = \beta_j \mid H_j = K_j] = 2^{-k}.
$$
因此哪怕 $P^*$ 联合观察全部 $k$ 张图并输出任意分布 $q(\vec{\beta} \mid \vec{K})$（满足 $\sum_{\vec{\beta}} q(\vec{\beta} \mid \vec{K}) = 1$），仍有
$$
\Pr[\vec{b}' = \vec{b} \mid \vec{H} = \vec{K}] = \sum_{\vec{\beta} \in \{0,1\}^k} q(\vec{\beta} \mid \vec{K}) \cdot 2^{-k} = 2^{-k}.
$$
取 $k = 2$ 即得可靠性 $1/4 \le 1/3$，而完备性保持为 $1$，消息数仍为 $2$ 条（$1$ 轮）！
:::

:::insight 为什么这短短两行协议颠覆了“证明必须静态写死”？
传统数学证明要求“写在纸上让任何人都能验”。但在 $\mathsf{GNI}$ 协议里，证明力量的来源恰恰在于**验证者出了道现场暗题**：若提前把 $H$ 写进静态证明里，$P^*$ 根本不需要懂图同构，只要自己先随机挑个 $b$ 生成 $H = \pi(G_b)$ 再报出 $b$ 就满分过关了。这正是为什么私有随机挑衅能完成静态证书至今未能做到的事——尽管 Babai（2015/2016）已将 $\mathsf{GI}$ 推进至准多项式时间 $2^{O((\log n)^c)}$，而 Boppana–Håstad–Zachos（1987）证明了 $\mathsf{GNI} \in \mathsf{AM}$ 蕴含“若 $\mathsf{GI}$ 是 $\mathsf{NP}$-完全则多项式层级塌缩至 $\mathsf{\Sigma}_2^p$”，但 $\mathsf{GNI}$ 是否属于 $\mathsf{NP}$ 依然是悬而未决的难题。
:::

### 1.3 缺一不可：确定性验证者退化为 $\mathsf{NP}$

读者可能会问：是不是只要有“多轮交互”就够强大，未必需要随机性？答案是否定的——去掉随机性，交互瞬间崩塌回 $\mathsf{NP}$。

:::proposition 确定性交互证明等于 $\mathsf{NP}$（$\mathsf{dIP} = \mathsf{NP}$）
若在 $\mathsf{IP}$ 定义中要求验证者 $V$ 是**确定性**多项式时间机器（不使用随机带），记所得复杂性类为 $\mathsf{dIP}$，则 $\mathsf{dIP} = \mathsf{NP}$。
:::

:::proof
**方向 $\mathsf{NP} \subseteq \mathsf{dIP}$**：若 $L \in \mathsf{NP}$，存在确定性多项式时间验证者 $V_{\mathsf{NP}}$。只需在 $1$ 条消息内让 $P$ 发送见证串 $w$，$V$ 直接输出 $V_{\mathsf{NP}}(x, w)$。完备性为 $1 \ge 2/3$，可靠性为 $0 \le 1/3$。

**方向 $\mathsf{dIP} \subseteq \mathsf{NP}$**：设 $L \in \mathsf{dIP}$，对应确定性验证者 $V$（运行至多 $t(n) = \operatorname{poly}(n)$ 轮交互）。由于 $V$ 完全确定，一旦固定证明者各轮的回复消息序列 $\tau = (m_1, m_2, \dots, m_t)$（每条长度 $\operatorname{poly}(n)$），$V$ 的全部行为——包括它自己发出的质询 $a_1 = V(x)$、$a_2 = V(x, m_1)$、……、$a_t = V(x, m_1, \dots, m_{t-1})$ 以及最终接受/拒绝——就完全确定了。

构造一个 $\mathsf{NP}$ 验证者 $V'$：把一整份证明者回复序列 $\tau = (m_1, \dots, m_t)$ 当作静态见证，在多项式时间内逐步模拟 $V$ 与这些回复的交互，接受当且仅当 $V$ 最终接受。
- 若 $x \in L$：存在（即便可能是随机化的）证明者 $P$ 使得 $\Pr_P[\langle P, V \rangle(x) = 1] \ge 2/3 > 0$。既然接受概率严格大于 $0$，就**必定至少存在一条**证明者回复序列 $\tau$ 让 $V$ 接受，故 $V'(x, \tau) = 1$。
- 若 $x \notin L$：反证，假设存在 $\tau = (m_1, \dots, m_t)$ 使得 $V'(x, \tau) = 1$。那么定义确定性作弊证明者 $P^*$ 为“不管 $V$ 问什么，第 $i$ 轮固定回复 $m_i$”。因 $V$ 确定，有 $\Pr[\langle P^*, V \rangle(x) = 1] = 1 > 1/3$，与可靠性矛盾！

故 $x \in L \iff \exists \tau \in \{0,1\}^{\operatorname{poly}(n)},\; V'(x, \tau) = 1$，即 $L \in \mathsf{NP}$。
:::

反过来，若保留随机性却去掉交互（单条静态证明），得到的是 $\mathsf{MA}$。已知 $\mathsf{MA} \subseteq \mathsf{\Sigma}_2^p \cap \mathsf{\Pi}_2^p$（由 Sipser–Gács–Lautemann 与 Babai 1985 推出），除非多项式层级塌缩，否则它远不及 $\mathsf{PSPACE}$。**随机性**与**多轮交互**就像杠杆的支点与长臂，缺一不可。

---

## 2. 算术化与 Sum-Check 协议

$\mathsf{GNI}$ 只是一个特例，1990 年之前学界普遍怀疑 $\mathsf{IP}$ 最多只能比 $\mathsf{NP}$ 大一点点。然而 Lund、Fortnow、Karloff 与 Nisan（LFKN, 1990）引入了一个改变整个复杂性理论轨迹的武器——**算术化（Arithmetization）与 Sum-Check 协议**。它的核心思想极其优雅：**把“非黑即白的布尔逻辑”翻译成“平滑刚性的低次多项式”**。布尔函数只要改一个点就能神不知鬼不觉，而两个不同的低次多项式几乎在所有随机点上都会“露出马脚”（Schwartz–Zippel 现象的 1 维基石）。

### 2.1 算术化：把布尔逻辑翻译成有限域多项式

固定一个素数 $p$ 及其有限域 $\mathbb{F}_p = \{0, 1, \dots, p-1\}$。给定不含变量共享的布尔公式（树形结构）$\phi(x_1, \dots, x_n)$，按结构递归地定义多元多项式 $P_\phi \in \mathbb{F}_p[x_1, \dots, x_n]$：

| 布尔子公式 | 算术化多项式映射 |
| :--- | :--- |
| 常量 $0, \; 1$ | $0, \; 1$ |
| 布尔变量 $x_i$ | $x_i$ |
| 否定 $\neg \alpha$ | $1 - P_\alpha$ |
| 合取 $\alpha \land \beta$ | $P_\alpha \cdot P_\beta$ |
| 析取 $\alpha \lor \beta$ | $1 - (1 - P_\alpha)(1 - P_\beta) = P_\alpha + P_\beta - P_\alpha P_\beta$ |

特别地，若 $\phi$ 是含 $m$ 个子句的 $k$-CNF 公式 $C_1 \land \cdots \land C_m$，则每个子句 $C_j = \ell_{j,1} \lor \cdots \lor \ell_{j,k}$ 被翻译为 $P_{C_j} = 1 - \prod_{t=1}^k (1 - P_{\ell_{j,t}})$，整个公式翻译为 $P_\phi = \prod_{j=1}^m P_{C_j}$。

对 $\phi$ 的结构做直接归纳，立即验证以下两条核心性质：
1. **布尔超立方体上精确一致**：对每个 $b = (b_1, \dots, b_n) \in \{0, 1\}^n$，都有 $P_\phi(b) = \phi(b) \in \{0, 1\}$（且该等式在整数环 $\mathbb{Z}$ 上就成立，因此模任意素数 $p \ge 2$ 后依然成立）。逐条检查：$1 - 0 = 1, 1 - 1 = 0$；$ab = 1 \iff a = b = 1$；$1 - (1 - a)(1 - b) = 0 \iff a = b = 0$。
2. **度数上界**：对每个变量 $x_i$，记 $\deg_{x_i}(P_\phi)$ 为 $x_i$ 在 $P_\phi$ 中的**单变量次数（individual degree）**。由于 $\neg$ 不增次数，$\land$ 与 $\lor$ 均使次数满足 $\deg_{x_i}(P_{\alpha \circ \beta}) \le \deg_{x_i}(P_\alpha) + \deg_{x_i}(P_\beta)$，归纳可知 $\deg_{x_i}(P_\phi)$ 不超过 $x_i$ 在公式 $\phi$ 中出现的次数，从而 $\deg_{x_i}(P_\phi) \le |\phi|$（且总次数 $\deg(P_\phi) \le |\phi|$）。

:::warning 两个极易踩坑的细节：电路 vs 公式，以及域大小 $p > 2^n$
1. **公式与电路的度数差异**：上面的线性度数上界要求 $\phi$ 是**公式**（每个中间节点的扇出为 $1$）。若直接对允许扇出共享的深层布尔电路做符号展开，每一层乘法都会让度数翻倍，最终产生 $2^{\text{深度}}$ 的指数级度数！处理一般电路需借助第 3.3 节的 GKR 逐层归约技术。
2. **计数问题为何必须选 $p > 2^n$**：对于 $\#\phi := \sum_{b \in \{0,1\}^n} \phi(b)$，真实解的数量落在整数区间 $\{0, 1, \dots, 2^n\}$ 中。若素数 $p \le 2^n$，不同的解数可能模 $p$ 同余发生“回绕”（例如 $p = 5$ 时 $0$ 个解与 $5$ 个解无法区分）。只要选定 $p > 2^n$，就有 $0 \le \#\phi < p$，因此有限域上的和 $\sum_{b \in \{0,1\}^n} P_\phi(b) \pmod p$ 唯一无损地等于真实整数 $\#\phi$。好消息是 $p \approx 2^n$ 的二进制位数只需 $\log_2 p = O(n)$ 比特，域上加减乘运算仍只需 $\operatorname{poly}(n)$ 时间！
:::

### 2.2 Sum-Check 协议：完整规范与归纳法证明

现在抽象出核心问题：**和检验问题（Sum-Check）**。给定素数 $p$、一个 $\mathbb{F}_p$ 上的 $n$ 元多项式 $g(x_1, \dots, x_n)$（满足对每个 $i \in [n]$ 单变量次数 $\deg_{x_i}(g) \le d$，且验证者可以在时间 $T_g$ 内本地求值 $g$ 在任意一点 $(r_1, \dots, r_n) \in \mathbb{F}_p^n$ 的取值）以及声明值 $H \in \mathbb{F}_p$。双方要验证：
$$
H \stackrel{?}{=} \sum_{b_1 \in \{0,1\}} \sum_{b_2 \in \{0,1\}} \cdots \sum_{b_n \in \{0,1\}} g(b_1, b_2, \dots, b_n).
$$

朴素做法需要把 $2^n$ 项全部加起来，耗时指数级。Sum-Check 协议的绝妙之处在于**“每次只剥掉一个求和号，用随机挑战把剩下变量锁定”**。为方便分析，定义第 $i$ 轮（给定此前随机挑战 $r_1, \dots, r_{i-1} \in \mathbb{F}_p$）的**真实部分和单变量多项式**：
$$
s_1(X_1) := \sum_{b_2, \dots, b_n \in \{0,1\}} g(X_1, b_2, \dots, b_n),
$$
$$
s_i(X_i) := \sum_{b_{i+1}, \dots, b_n \in \{0,1\}} g(r_1, \dots, r_{i-1}, X_i, b_{i+1}, \dots, b_n) \quad (2 \le i \le n).
$$
（约定 $i = n$ 时为空求和，即 $s_n(X_n) = g(r_1, \dots, r_{n-1}, X_n)$。）直接观察三条恒等式：
- 对每个 $i$，$\deg(s_i) \le \deg_{x_i}(g) \le d$；
- $s_1(0) + s_1(1) = \sum_{b \in \{0,1\}^n} g(b)$；
- 对每个 $2 \le i \le n$，$s_i(0) + s_i(1) = s_{i-1}(r_{i-1})$，且最后 $s_n(r_n) = g(r_1, \dots, r_n)$。

完整交互协议如下（若 $n = 1$，则第 $1$ 轮直接兼作最终轮）：

- **第 $1$ 轮**：
  - $P$ 发送一个单变量多项式 $g_1(X_1) \in \mathbb{F}_p[X_1]$（以其 $d+1$ 个系数给出，从而天然保证 $\deg(g_1) \le d$），声称 $g_1 = s_1$。
  - $V$ 检验 $\deg(g_1) \le d$ 以及
    $$
    g_1(0) + g_1(1) \stackrel{?}{=} H.
    $$
    任一检验失败则立即拒绝。
  - $V$ 均匀随机抽取 $r_1 \xleftarrow{\mathrm{unif}} \mathbb{F}_p$ 并发送给 $P$。
- **一般第 $i$ 轮（$2 \le i \le n - 1$）**：
  - $P$ 发送单变量多项式 $g_i(X_i) \in \mathbb{F}_p[X_i]$，声称 $g_i = s_i$。
  - $V$ 检验 $\deg(g_i) \le d$ 以及
    $$
    g_i(0) + g_i(1) \stackrel{?}{=} g_{i-1}(r_{i-1}).
    $$
    任一检验失败则立即拒绝。
  - $V$ 均匀随机抽取 $r_i \xleftarrow{\mathrm{unif}} \mathbb{F}_p$ 并发送给 $P$。
- **最终第 $n$ 轮**：
  - $P$ 发送单变量多项式 $g_n(X_n) \in \mathbb{F}_p[X_n]$，声称 $g_n = s_n$。
  - $V$ 检验 $\deg(g_n) \le d$ 以及
    $$
    g_n(0) + g_n(1) \stackrel{?}{=} g_{n-1}(r_{n-1}).
    $$
    （若 $n = 1$，右边取 $H$。）任一检验失败则立即拒绝。
  - $V$ 均匀随机抽取 $r_n \xleftarrow{\mathrm{unif}} \mathbb{F}_p$（无需再发给 $P$），**自己本地执行一次求值**计算 $g(r_1, \dots, r_n)$，当且仅当
    $$
    g_n(r_n) = g(r_1, \dots, r_n)
    $$
    时输出接受！

```viz
{"id": "sum-check-protocol", "caption": "拖动变量轮次与素数域大小 p，观察验证者如何用随机挑战 rᵢ 逐步剥离求和号并捕捉作弊多项式 gᵢ 与真实部分和 sᵢ 的偏差"}
```

:::theorem Sum-Check 协议（Lund–Fortnow–Karloff–Nisan, 1990）
对任意整数 $n \ge 1$、素数 $p$、每变量单次度数 $\le d$（$d \ge 0$）的 $n$ 元多项式 $g \in \mathbb{F}_p[x_1, \dots, x_n]$ 与声明值 $H \in \mathbb{F}_p$，上述公共币交互协议满足：
1. **完备性 $= 1$**：若 $H = \sum_{b \in \{0,1\}^n} g(b)$，诚实证明者发送 $g_i = s_i$ 可使 $V$ 以概率 $1$ 接受。
2. **可靠性 $\le \frac{nd}{p}$**：若 $H \neq \sum_{b \in \{0,1\}^n} g(b)$，则对**任意**（哪怕算力无界、自适应、随机化的）作弊证明者 $P^*$，都有
   $$
   \Pr\big[\langle P^*, V \rangle(g, H) = 1\big] \le \frac{nd}{p}.
   $$
3. **复杂度**：协议共 $n$ 轮，通信量为 $O(n(d+1)\log p)$ 比特，验证者随机比特为 $n \log p$，验证者总时间为 $O(nd \cdot \operatorname{poly}(\log p)) + T_g$，诚实证明者需执行 $O((d+1) 2^n)$ 次 $g$ 的求值。
:::

:::proof
**1. 完备性**：若 $H = \sum_{b \in \{0,1\}^n} g(b)$，诚实证明者 $P$ 在每一轮严格发送 $g_i = s_i$。由前文三条恒等式，每轮均有 $\deg(g_i) = \deg(s_i) \le d$，$g_1(0) + g_1(1) = s_1(0) + s_1(1) = H$，对 $2 \le i \le n$ 有 $g_i(0) + g_i(1) = s_i(0) + s_i(1) = s_{i-1}(r_{i-1}) = g_{i-1}(r_{i-1})$，最终轮亦有 $g_n(r_n) = s_n(r_n) = g(r_1, \dots, r_n)$。故无论随机挑战 $(r_1, \dots, r_n)$ 取何值，$V$ 均以概率 $1$ 接受。

**2. 可靠性**：首先做一次标准的**去随机化平均论证（averaging argument）**：若证明者 $P^*$ 使用内部随机币 $\rho$，则总接受概率为 $\mathbb{E}_\rho[\Pr_r[\langle P^*_\rho, V_r \rangle = 1]]$。只要对每个固定了 $\rho$ 的**确定性**自适应证明者 $P^*$ 都证明接受概率 $\le \frac{nd}{p}$，对任意随机化证明者就同样成立。以下假设 $P^*$ 是确定性的，从而在第 $1$ 轮中 $P^*$ 给出的多项式 $g_1(X_1)$ 在 $r_1$ 抽取之前就已经完全固定。

我们对变量数 $n \ge 1$ 作数学归纳。

- **归纳基（$n = 1$）**：假设 $H \neq g(0) + g(1) = s_1(0) + s_1(1)$。若 $P^*$ 发送的 $g_1$ 满足 $\deg(g_1) > d$ 或 $g_1(0) + g_1(1) \neq H$，则 $V$ 直接拒绝，接受概率为 $0 \le \frac{d}{p}$。否则，$\deg(g_1) \le d$ 且 $g_1(0) + g_1(1) = H \neq s_1(0) + s_1(1)$。由此必有 $g_1 \not\equiv s_1$（若二者是同一个多项式，它们在 $0$ 和 $1$ 处的取值之和必然相等）。因此差多项式 $h(X_1) := g_1(X_1) - s_1(X_1)$ 是域 $\mathbb{F}_p$ 上的**非零**单变量多项式，且次数至多 $d$。由域上代数学基本定理，$h$ 在 $\mathbb{F}_p$ 中至多有 $d$ 个根。因此
  $$
  \Pr_{r_1 \xleftarrow{\mathrm{unif}} \mathbb{F}_p}\big[V \text{ 接受}\big] = \Pr_{r_1 \xleftarrow{\mathrm{unif}} \mathbb{F}_p}\big[g_1(r_1) = g(r_1)\big] = \Pr_{r_1 \xleftarrow{\mathrm{unif}} \mathbb{F}_p}\big[h(r_1) = 0\big] \le \frac{d}{p}.
  $$
  （注意：即便 $d \ge p$，上式右边 $\frac{d}{p} \ge 1$ 仍平凡上界概率，不等式对所有 $d \ge 0$ 与素数 $p$ 均无条件成立。）

- **归纳步（$n \ge 2$）**：设命题对 $n - 1$ 个变量的所有多项式、所有错误声明值与所有确定性证明者均成立。现设 $H \neq \sum_{b \in \{0,1\}^n} g(b) = s_1(0) + s_1(1)$。在第 $1$ 轮，确定性证明者 $P^*$ 发出固定的 $g_1(X_1)$。
  - 若 $\deg(g_1) > d$ 或 $g_1(0) + g_1(1) \neq H$，则 $V$ 立即拒绝，接受概率为 $0 \le \frac{nd}{p}$。
  - 否则，$\deg(g_1) \le d$ 且 $g_1(0) + g_1(1) = H \neq s_1(0) + s_1(1)$，故 $g_1 \not\equiv s_1$。于是 $g_1(X_1) - s_1(X_1)$ 是 $\mathbb{F}_p$ 上次数 $\le d$ 的非零多项式。记“第 $1$ 轮幸运撞车集合”为
    $$
    S := \big\{\alpha \in \mathbb{F}_p : g_1(\alpha) = s_1(\alpha)\big\}.
    $$
    则 $|S| \le d$。

  将事件“$V$ 接受”按 $r_1 = \alpha$ 的全部 $p$ 种等可能取值拆开（直接写求和，彻底避免条件概率除以 $0$ 的边界问题）：
  $$
  \Pr\big[V \text{ 接受}\big] = \frac{1}{p}\sum_{\alpha \in S} \Pr\big[V \text{ 接受} \mid r_1 = \alpha\big] + \frac{1}{p}\sum_{\alpha \in \mathbb{F}_p \setminus S} \Pr\big[V \text{ 接受} \mid r_1 = \alpha\big].
  $$
  - 对每个 $\alpha \in S$（骗子靠运气把错和“撞”回了真值），我们放弃控制，直接用平凡上界 $\Pr[V \text{ 接受} \mid r_1 = \alpha] \le 1$。
  - 对每个 $\alpha \in \mathbb{F}_p \setminus S$，一旦 $r_1 = \alpha$ 固定并发送给 $P^*$，剩余 $n - 1$ 轮在分布和检验规则上**精确等价于**一个 $(n - 1)$ 变量的 Sum-Check 协议：输入多项式为限制多项式 $g_\alpha(x_2, \dots, x_n) := g(\alpha, x_2, \dots, x_n)$（其在每个 $x_2, \dots, x_n$ 上的单变量次数仍 $\le d$），声明和为 $H_\alpha := g_1(\alpha)$，证明者为将首条挑战硬编码为 $\alpha$ 后得到的确定性策略 $P^*_\alpha$。关键在于，由于 $\alpha \notin S$，
    $$
    H_\alpha = g_1(\alpha) \neq s_1(\alpha) = \sum_{b_2, \dots, b_n \in \{0,1\}} g(\alpha, b_2, \dots, b_n) = \sum_{b_2, \dots, b_n \in \{0,1\}} g_\alpha(b_2, \dots, b_n).
    $$
    也就是说，进入剩余 $n - 1$ 轮的声明和**依然是错的**！由归纳假设，对每个 $\alpha \in \mathbb{F}_p \setminus S$ 都有
    $$
    \Pr\big[V \text{ 接受} \mid r_1 = \alpha\big] \le \frac{(n - 1)d}{p}.
    $$

  将两组上界代回（并注意到 $\frac{p - |S|}{p} \le 1$ 以及 $|S| \le d$）：
  $$
  \Pr\big[V \text{ 接受}\big] \le \frac{|S|}{p} \cdot 1 + \frac{p - |S|}{p} \cdot \frac{(n - 1)d}{p} \le \frac{|S|}{p} + \frac{(n - 1)d}{p} \le \frac{d}{p} + \frac{(n - 1)d}{p} = \frac{nd}{p}.
  $$
  归纳完成！

**3. 复杂度核对**：共 $n$ 轮；每轮 $P$ 发送 $d + 1$ 个 $\mathbb{F}_p$ 元素（共 $(d+1)\lceil \log_2 p \rceil$ 比特），$V$ 发送 $1$ 个随机域元素（最后一轮无需发送），并在本地用霍纳法则（Horner's rule）评估 $g_i(0), g_i(1), g_i(r_i)$，耗时 $O(d \cdot \operatorname{poly}(\log p))$；最后 $V$ 仅需额外计算一次 $g(r_1, \dots, r_n)$（耗时 $T_g$）。诚实证明者在第 $i$ 轮为插值还原次数 $\le d$ 的 $s_i$，只需在 $d + 1$ 个域点上分别对 $2^{n-i}$ 个布尔后缀求和，总求值次数为 $\sum_{i=1}^n (d+1) 2^{n-i} = (d+1)(2^n - 1) < (d+1) 2^n$。
:::

:::insight “第一次幸运撞车”直觉与紧致作弊率 $1 - (1 - d/p)^n$
上述归纳证明还有个极直观的解读：一个通过全部检验却仍骗过 $V$ 的作弊过程，**在每一轮都必须维持“撒谎”或者“曾经在某轮把错和撞回真值”**。因为最终轮由 $V$ 亲自求值，骗子不可能在所有轮都没撞车的情况下过关，所以它必须在**某个最早的第 $i$ 轮**首次撞中 $g_i(r_i) = s_i(r_i)$，每轮撞车概率 $\le d/p$，并集界立刻给出 $\le \frac{nd}{p}$。

更有意思的是，这个界**几乎紧致**！当 $p > d \ge 1$ 时，作弊证明者 $P^*$ 每轮只需构造 $g_i(X_i) = s_i(X_i) + c \cdot X_i \prod_{a=2}^d (X_i - a)$，其中 $c$ 唯一选取以凑齐 $g_i(0) + g_i(1) = \text{目标错值}$（因子 $X_i$ 确保在 $0$ 处为 $0$，在 $1$ 处为 $\prod_{a=2}^d (1 - a) \not\equiv 0 \pmod p$，故 $c$ 必存在）。如此一来，$g_i$ 与 $s_i$ 在 $\{0, 2, \dots, d\}$ 共 $d$ 个点上精准撞车！只要任一轮撞中，$P^*$ 立刻转为诚实策略以概率 $1$ 赢到最后。因此最优作弊者的**精确成功概率**为
$$
1 - \left(1 - \frac{d}{p}\right)^n \le \frac{nd}{p},
$$
对应的精确抓包率为 $(1 - d/p)^n \ge 1 - \frac{nd}{p}$。我们在第 6 节的 Python 实验中将亲眼验证这一精确公式！
:::

### 2.3 立即推论：$\mathsf{\#SAT} \in \mathsf{IP}$

将 Sum-Check 直接套用到算术化公式 $P_\phi$ 上，我们就得到了第一个震撼全场的里程碑结论——连数解问题 $\mathsf{\#SAT}$ 都能被多项式验证者盘问出来！（此处用 $\mathsf{\#SAT} \in \mathsf{IP}$ 指代标准判定版 $\{(\phi, K) : \#\phi = K\} \in \mathsf{IP}$。）

:::corollary $\mathsf{\#SAT} \in \mathsf{IP}$ 与 $\mathsf{coNP} \subseteq \mathsf{IP}$
给定布尔公式 $\phi(x_1, \dots, x_n)$（规模 $m = |\phi| \ge 1$，$n \ge 1$）与整数 $K$，判断 $\#\phi = K$ 的问题存在公共币交互证明系统，验证者时间与通信量均为 $\operatorname{poly}(n, m)$。特别地，取 $K = 0$ 即得 $\mathsf{UNSAT} \in \mathsf{IP}$，从而 $\mathsf{coNP} \subseteq \mathsf{IP}$。
:::

:::proof
1. 验证者 $V$ 首先检查 $0 \le K \le 2^n$；若越界则立即拒绝。
2. 设定阈值 $M := \max(2^n, 3nm)$。由伯特兰猜想（Bertrand's postulate），区间 $(M, 2M)$ 内必存在至少一个素数 $p$。让证明者 $P$ 发送一个满足 $M < p < 2M$ 的整数 $p$，$V$ 检查范围并用确定性 AKS 素性测试（Agrawal–Kayal–Saxena, 2002）在 $\operatorname{poly}(\log p) = \operatorname{poly}(n, m)$ 时间内确认 $p$ 为素数（也可改用概率 Miller–Rabin 测试，将 $M$ 放大到 $\max(2^n, 4nm)$ 并以错误率 $\le 2^{-n}$ 验证，对 $n \ge 4$ 总可靠性仍 $\le \frac{1}{4} + 2^{-n} \le \frac{1}{3}$）。
3. 双方按第 2.1 节规则将 $\phi$ 算术化为 $\mathbb{F}_p$ 上的多项式 $P_\phi(x_1, \dots, x_n)$，其单变量次数上界 $d \le m$。随后在 $(P_\phi, H := K)$ 上执行 Sum-Check 协议。

**完备性与可靠性**：因为 $p > M \ge 2^n$，而 $\#\phi$ 与 $K$ 均处于 $\{0, 1, \dots, 2^n\}$ 中，故 $\#\phi = K$（整数意义）当且仅当 $\sum_{b \in \{0,1\}^n} P_\phi(b) = K$（$\mathbb{F}_p$ 意义）。因此：
- 若 $\#\phi = K$，诚实证明者（选取任意 $(M, 2M)$ 内素数并按 $s_i$ 应答）使 $V$ 以概率 $1$ 接受；
- 若 $\#\phi \neq K$，无论作弊证明者挑出哪个符合条件的素数 $p$，声明和 $K$ 在 $\mathbb{F}_p$ 中必不等于真实和，故由 Sum-Check 可靠性定理，$V$ 接受概率至多为
  $$
  \frac{nd}{p} \le \frac{nm}{3nm} = \frac{1}{3}.
  $$

**效率**：$V$ 计算单点值 $P_\phi(r_1, \dots, r_n)$ 只需自底向上按公式树做一次求值，耗时 $\operatorname{poly}(m, \log p) = \operatorname{poly}(n, m)$；总轮数为 $n$，验证者总时间与通信量均为 $\operatorname{poly}(n, m)$。由于 $\mathsf{UNSAT} = \{(\phi, 0) : \#\phi = 0\}$ 是 $\mathsf{coNP}$-完全问题且 $\mathsf{IP}$ 对多项式时间多一归约封闭，即得 $\mathsf{coNP} \subseteq \mathsf{IP}$。
:::

事实上，LFKN（1990）紧接着利用同样的算术化与 Sum-Check 推广证明了整个多项式层级 $\mathsf{PH} \subseteq \mathsf{IP}$！而在短短几周后，Shamir 更进一步将天花板直接捅穿到了 $\mathsf{PSPACE}$。

---

## 3. Shamir 定理：$\mathsf{IP} = \mathsf{PSPACE}$ 与双高效证明

本节完整证明复杂性理论皇冠上的明珠之一：**$\mathsf{IP} = \mathsf{PSPACE}$**（Shamir, 1990/1992；采用 Shen, 1992 的极简线性化算子表述）。它揭示了一件看似违反直觉的事实：**多项式时间交互验证的能力，不多不少，恰好等同于多项式空间计算的能力**。

### 3.1 容易方向：$\mathsf{IP} \subseteq \mathsf{PSPACE}$

直觉非常简单：既然验证者只有多项式空间且双方交流至多 $\operatorname{poly}(n)$ 轮，那么一台 $\mathsf{PSPACE}$ 机器虽然算力不能把所有东西同时存进内存，却可以**深度优先遍历整棵交互消息树**，精准算出“哪怕全宇宙最聪明的作弊证明者，最高能把 $V$ 的接受概率刷到多少”。

:::lemma $\mathsf{IP} \subseteq \mathsf{PSPACE}$
每一个拥有交互证明系统的语言都可以在确定性多项式空间内判定，即 $\mathsf{IP} \subseteq \mathsf{PSPACE}$。
:::

:::proof
设 $L \in \mathsf{IP}$，由 $(P, V)$ 判定。不失一般性，假设在长度 $n$ 的输入 $x$ 上，$V$ 使用长度 $\rho = \rho(n) = \operatorname{poly}(n)$ 的私有随机带 $r \in \{0,1\}^\rho$，双方交替执行 $m = m(n) = \operatorname{poly}(n)$ 轮：$V$ 先发 $a_1$，$P$ 回 $b_1$，……，$V$ 发 $a_m$，$P$ 回 $b_m$，每条消息定长为 $\ell = \ell(n) = \operatorname{poly}(n)$（若某方先停或末轮由 $V$ 发言，补零填充至等长）。

由于 $V$ 使用的是**私有币**，证明者回复 $b_j$ 时只能依赖已公开的历史转录（transcript）$\tau = (a_1, b_1, \dots, a_j)$，绝不能偷看 $r$。因此我们必须把**对随机带 $r$ 的求和**放在**对 $b_j$ 的最大化**之外（更准确地说，按 $V$ 实际发出的消息 $a_j$ 分支）！

对任意完整转录 $\tau = (a_1, b_1, \dots, a_m, b_m)$，定义**精确整数计数**：
$$
C_m(\tau) := \Big|\big\{r \in \{0,1\}^\rho : V(x, r) \text{ 在收到 } b_1, \dots, b_{m-1} \text{ 时依次发出 } a_1, \dots, a_m, \text{ 且最终接受 } \tau\big\}\Big|.
$$
对任意 $0 \le j \le m - 1$ 和前 $j$ 轮转录 $\tau = (a_1, b_1, \dots, a_j, b_j)$（$j = 0$ 时为空串 $\emptyset$），递归定义：
$$
C_j(\tau) := \sum_{a_{j+1} \in \{0,1\}^\ell} \max_{b_{j+1} \in \{0,1\}^\ell} C_{j+1}(\tau, a_{j+1}, b_{j+1}).
$$

我们用向后归纳法证明：对每个 $j$ 与 $\tau$，$C_j(\tau) / 2^\rho$ 精确等于**从转录 $\tau$ 出发、所有确定性证明者 $P^*$ 能取得的“$r$ 与 $\tau$ 一致且 $V$ 最终接受”的最大概率**，记为 $\max_{P^*} p_{P^*}(\tau)$。
- $j = m$ 时，交互已结束，无剩余策略可选，显然 $C_m(\tau) / 2^\rho = p_{P^*}(\tau)$。
- 若结论对 $j + 1$ 成立：固定 $\tau$ 与任意 $P^*$，按 $V$ 下一条发出消息 $a_{j+1}$ 将随机带集合做不交划分，得 $p_{P^*}(\tau) = \sum_{a_{j+1}} p_{P^*}(\tau, a_{j+1}, P^*(\tau, a_{j+1}))$。由于不同的 $a_{j+1}$ 通向彼此不相交的子树，$P^*$ 在各分支上的选择互相独立，于是
  $$
  \max_{P^*} p_{P^*}(\tau) = \sum_{a_{j+1} \in \{0,1\}^\ell} \max_{b_{j+1} \in \{0,1\}^\ell} \max_{P^*} p_{P^*}(\tau, a_{j+1}, b_{j+1}) = \frac{C_j(\tau)}{2^\rho}.
  $$

取 $j = 0$，便有 $C_0(\emptyset) / 2^\rho = \max_{P^*} \Pr_r[\langle P^*, V \rangle(x) = 1]$（由平均论证，随机化证明者也无法超过最优确定性证明者）。因此算法只需递归算出整数 $C_0(\emptyset)$，若 $3 C_0(\emptyset) \ge 2 \cdot 2^\rho$ 则接受，否则拒绝（因 $x \in L$ 时 $C_0(\emptyset)/2^\rho \ge 2/3$，$x \notin L$ 时 $\le 1/3$）。

**空间核算**：注意 $0 \le C_j(\tau) \le 2^\rho$ 恒成立，故每个累加和与最大值只需 $\rho + 1$ 比特精确整数存储。叶子节点计算 $C_m(\tau)$ 只需依次枚举所有 $r \in \{0,1\}^\rho$ 并复用 $V$ 的多项式空间与一个 $\rho$ 比特计数器；递归深度为 $m$，每层仅保留当前 $(a_{j+1}, b_{j+1})$（$2\ell$ 比特）、累加和与最大值（$2(\rho + 1)$ 比特）。总空间为 $O(m(\ell + \rho) + \operatorname{space}(V)) = \operatorname{poly}(n)$。
:::

### 3.2 困难方向：$\mathsf{TQBF} \in \mathsf{IP}$ 与线性化算子

要证明 $\mathsf{PSPACE} \subseteq \mathsf{IP}$，只需为 $\mathsf{PSPACE}$-完全问题**真量化布尔公式（$\mathsf{TQBF}$）**设计一个交互证明系统。给定前束范式公式：
$$
\Psi = Q_1 x_1\, Q_2 x_2 \cdots Q_n x_n\, \phi(x_1, \dots, x_n),
$$
其中每个 $Q_k \in \{\forall, \exists\}$，$\phi$ 是规模为 $m = |\phi|$ 的无量词布尔公式。问：$\Psi$ 是否为真？

若沿用第 2 节的直觉，把量词也算术化，会立刻撞上**两座大山**：
1. **数值双指数爆炸**：如果把 $\exists x_k$ 翻译成 $\sum_{x_k \in \{0,1\}}$ 而把 $\forall x_k$ 翻译成 $\prod_{x_k \in \{0,1\}}$，那么每遇到一个 $\forall$ 数值就被平方一次——经过 $n$ 个交替量词，真值可以从 $1$ 暴涨到 $2^{2^n}$，光是写下素数 $p$ 就要指数级比特！
2. **度数指数爆炸**：即便改用**保布尔值**的量词算子
   $$
   (\mathcal{Q}^{\forall}_{x_k} h)(x_1, \dots, x_{k-1}) := h(\dots, 0) \cdot h(\dots, 1),
   $$
   $$
   (\mathcal{Q}^{\exists}_{x_k} h)(x_1, \dots, x_{k-1}) := 1 - \big(1 - h(\dots, 0)\big)\big(1 - h(\dots, 1)\big),
   $$
   它们虽然永远把布尔点上的取值锁死在 $\{0, 1\}$ 内（彻底消灭数值爆炸！），但每经过一个量词，**剩余每个变量的单次度数都会翻倍**！经过 $n$ 个量词后，最外层变量的度数飙升至 $2^n$，验证者连读完单变量多项式的系数都做不到。

Shamir（1990）的惊天妙招与 Shen（1992）的优雅简化，用一个只有一行的**线性化算子（linearization operator）** $\mathcal{L}_{x_i}$ 彻底化解了度数爆炸！

:::definition 线性化算子（Linearization Operator, $\mathcal{L}_{x_i}$）
对域 $\mathbb{F}_p$ 上的多元多项式 $f(x_1, \dots, x_k)$ 与变量 $x_i$（$1 \le i \le k$），定义算子 $\mathcal{L}_{x_i}$ 为
$$
(\mathcal{L}_{x_i} f)(x_1, \dots, x_k) := (1 - x_i) f(x_1, \dots, x_{i-1}, 0, x_{i+1}, \dots, x_k) + x_i f(x_1, \dots, x_{i-1}, 1, x_{i+1}, \dots, x_k).
$$
从代数上看，这正是把 $f$ 中所有 $x_i^e$（$e \ge 2$）都降幂替换成 $x_i$，即对 $x_i^2 - x_i$ 取余！
:::

:::lemma 线性化算子的三条黄金性质
对任意 $f \in \mathbb{F}_p[x_1, \dots, x_k]$ 和 $1 \le i \le k$：
1. **布尔点完全保真**：若 $x_i \in \{0, 1\}$（即便其余变量 $x_j$ 取 $\mathbb{F}_p$ 中任意值），都有 $(\mathcal{L}_{x_i} f)(x_1, \dots, x_k) = f(x_1, \dots, x_k)$。
2. **目标变量强行降为一次**：$\deg_{x_i}(\mathcal{L}_{x_i} f) \le 1$。
3. **其余变量度数绝不上升**：对每个 $j \neq i$，都有 $\deg_{x_j}(\mathcal{L}_{x_i} f) \le \deg_{x_j}(f)$。
:::

:::proof
1. 当 $x_i = 0$ 时右边等于 $1 \cdot f(\dots, 0, \dots) + 0 = f(\dots, 0, \dots)$；当 $x_i = 1$ 时右边等于 $0 + 1 \cdot f(\dots, 1, \dots) = f(\dots, 1, \dots)$。
2. 两个子式 $f(\dots, 0, \dots)$ 与 $f(\dots, 1, \dots)$ 均不含 $x_i$，故 $\mathcal{L}_{x_i} f$ 可写成 $A + B x_i$ 的形式，关于 $x_i$ 的次数至多为 $1$。
3. 把 $x_i$ 代入常量 $c \in \{0, 1\}$ 只会把各项系数乘以 $c^{e_i}$，绝不会增大任何 $x_j$（$j \neq i$）的指数；再乘以 $(1 - x_i)$ 或 $x_i$ 并相加，$x_j$ 的最高指数不超过原来各项的最大值。
:::

现在，把 $\mathcal{L}_{x_1}\cdots\mathcal{L}_{x_k}$ 像“熨斗”一样插在**每一个**量词算子 $\mathcal{Q}_k$ 的外面！从内到外递推定义：
- 底层：$G_n(x_1, \dots, x_n) := \mathcal{L}_{x_1} \mathcal{L}_{x_2} \cdots \mathcal{L}_{x_n}\, P_\phi(x_1, \dots, x_n)$。
- 对 $k = n, n - 1, \dots, 2$：令 $F_{k-1} := \mathcal{Q}_k G_k$，并立即熨平全部剩余变量：
  $$
  G_{k-1} := \mathcal{L}_{x_1} \mathcal{L}_{x_2} \cdots \mathcal{L}_{x_{k-1}} F_{k-1} = \mathcal{L}_{x_1} \cdots \mathcal{L}_{x_{k-1}} \mathcal{Q}_k G_k.
  $$
- 最外层（$k = 1$）：$G_0 := \mathcal{Q}_1 G_1 \in \{0, 1\}$。

把 $G_0$ 完全展开，得到一串极其规整的算子流水线：
$$
G_0 = \mathcal{Q}_1\, \underbrace{\mathcal{L}_{x_1}}_{\text{熨平 } F_1}\, \mathcal{Q}_2\, \underbrace{\mathcal{L}_{x_1}\mathcal{L}_{x_2}}_{\text{熨平 } F_2}\, \mathcal{Q}_3 \cdots \mathcal{Q}_{n-1}\, \underbrace{\mathcal{L}_{x_1}\cdots\mathcal{L}_{x_{n-1}}}_{\text{熨平 } F_{n-1}}\, \mathcal{Q}_n\, \underbrace{\mathcal{L}_{x_1}\cdots\mathcal{L}_{x_n}}_{\text{熨平 } P_\phi}\, P_\phi(x_1, \dots, x_n).
$$

仔细核验两条不变量（对 $k = n$ 向下至 $0$ 归纳）：
1. **真值与值域**：对所有 $b \in \{0, 1\}^k$，$G_k(b) \in \{0, 1\}$ 且恰好等于子公式 $Q_{k+1}x_{k+1}\cdots Q_n x_n\, \phi(b, x_{k+1}, \dots, x_n)$ 的真值。故 $G_0 = 1 \iff \Psi$ 为真（因 $0 \not\equiv 1 \pmod p$ 对**任何**素数 $p \ge 2$ 都成立！）。
2. **严格有界度数**：每层 $G_k$ 的所有变量 $x_1, \dots, x_k$ 满足 $\deg_{x_j}(G_k) \le 1$；经过一次 $\mathcal{Q}_k$ 得到 $F_{k-1}$ 后，因 $\mathcal{Q}_k$ 是两个 $G_k$ 拷贝的乘积组合，每个剩余变量满足 $\deg_{x_j}(F_{k-1}) \le 2 \cdot 1 = 2$！再经过 $\mathcal{L}_{x_1}\cdots\mathcal{L}_{x_{k-1}}$（由性质 3，处理别的变量时度数绝不上升，处理自身时降为 $\le 1$），**在剥离 $\mathcal{L}_{x_j}$ 的那一刻，内部多项式关于 $x_j$ 的次数严格不超过 $2$**（唯独最底层的 $\mathcal{L}_{x_1}\cdots\mathcal{L}_{x_n} P_\phi$ 中，次数上界为 $\deg_{x_j}(P_\phi) \le m$）。

:::example 用 $n = 2$ 亲眼走一遍算子剥离
设 $\Psi = \forall x_1 \exists x_2\, \phi(x_1, x_2)$，展开式为 $G_0 = \mathcal{Q}_1^\forall\, \mathcal{L}_{x_1}\, \mathcal{Q}_2^\exists\, \mathcal{L}_{x_1}\, \mathcal{L}_{x_2}\, P_\phi(x_1, x_2)$。验证者起始声明为 $G_0 = 1$：
1. **剥离 $\mathcal{Q}_1^\forall$**：$P$ 发次数 $\le 1$ 的 $g^{(1)}(X_1)$ 声称等于 $G_1(X_1)$。$V$ 验 $g^{(1)}(0)g^{(1)}(1) = 1$，随机抽 $r_1$，新声明：$G_1(r_1) = g^{(1)}(r_1) =: H_1$。
2. **剥离 $\mathcal{L}_{x_1}$**：即验证 $(1 - r_1)F_1(0) + r_1 F_1(1) = H_1$。$P$ 发次数 $\le 2$ 的 $g^{(2)}(X_1)$ 声称等于 $F_1(X_1)$。$V$ 验 $(1 - r_1)g^{(2)}(0) + r_1 g^{(2)}(1) = H_1$，抽**新**随机数 $r'_1$，新声明：$F_1(r'_1) = g^{(2)}(r'_1) =: H_2$。
3. **剥离 $\mathcal{Q}_2^\exists$**：即验证 $1 - (1 - G_2(r'_1, 0))(1 - G_2(r'_1, 1)) = H_2$。$P$ 发次数 $\le 1$ 的 $g^{(3)}(X_2)$ 声称等于 $G_2(r'_1, X_2)$。$V$ 验 $1 - (1 - g^{(3)}(0))(1 - g^{(3)}(1)) = H_2$，抽 $r_2$，新声明：$G_2(r'_1, r_2) = g^{(3)}(r_2) =: H_3$。
4. **剥离 $\mathcal{L}_{x_1}$**：$P$ 发次数 $\le m$ 的 $g^{(4)}(X_1)$ 声称等于 $(\mathcal{L}_{x_2} P_\phi)(X_1, r_2)$。$V$ 验 $(1 - r'_1)g^{(4)}(0) + r'_1 g^{(4)}(1) = H_3$，抽 $r''_1$，新声明：$(\mathcal{L}_{x_2} P_\phi)(r''_1, r_2) = g^{(4)}(r''_1) =: H_4$。
5. **剥离 $\mathcal{L}_{x_2}$**：$P$ 发次数 $\le m$ 的 $g^{(5)}(X_2)$ 声称等于 $P_\phi(r''_1, X_2)$。$V$ 验 $(1 - r_2)g^{(5)}(0) + r_2 g^{(5)}(1) = H_4$，抽 $r'_2$，新声明：$P_\phi(r''_1, r'_2) = g^{(5)}(r'_2) =: H_5$。
6. **终点本地验算**：$V$ 自己算出 $P_\phi(r''_1, r'_2)$，核对是否等于 $H_5$！
:::

:::theorem Shamir 定理（1990/1992）
$\mathsf{IP} = \mathsf{PSPACE}$。
:::

:::proof
由引理 3.1 已有 $\mathsf{IP} \subseteq \mathsf{PSPACE}$。因 $\mathsf{TQBF}$ 是 $\mathsf{PSPACE}$-完全问题且 $\mathsf{IP}$ 对多项式时间多一归约封闭，只需证 $\mathsf{TQBF} \in \mathsf{IP}$。

给定含 $n \ge 1$ 个变量、无量词部分规模 $m = |\phi| \ge 1$ 的前束范式公式 $\Psi$（若 $n = 0$ 则 $V$ 直接求值）。将 $G_0$ 按上述算子序列展开，共有 $R = n + \sum_{k=1}^n k = \frac{n^2 + 3n}{2}$ 个算子。列出各轮的次数上界 $d_t$ 统计如下：

| 算子类型 | 出现轮数 | 单轮检查方程（给定当前点 $\mathbf{r}$ 与声明 $H_t$） | 单轮次数上界 $d_t$ | 次数之和 |
| :--- | :--- | :--- | :--- | :--- |
| $\mathcal{Q}_k^\forall$ / $\mathcal{Q}_k^\exists$ | $n$ | $g(0)g(1) = H_t$ 或 $1 - (1-g(0))(1-g(1)) = H_t$ | $1$ | $n$ |
| $\mathcal{L}_{x_j}$（熨平 $F_1,\dots,F_{n-1}$） | $\frac{n(n-1)}{2}$ | $(1 - r_j)g(0) + r_j g(1) = H_t$ | $2$ | $n(n-1)$ |
| $\mathcal{L}_{x_j}$（熨平底层 $P_\phi$） | $n$ | $(1 - r_j)g(0) + r_j g(1) = H_t$ | $m$ | $nm$ |

所有轮次的度数总和为：
$$
D := \sum_{t=1}^R d_t = n + n(n-1) + nm = n(n + m).
$$
令人欣喜的是，由于 $G_0 \in \{0, 1\}$ 永不回绕，$V$ 只需令 $M := 3D = 3n(n+m)$，用确定性试除法在区间 $(M, 2M)$ 内找出第一个素数 $p$（由伯特兰猜想必存在，位复杂度 $O(M^{3/2}\operatorname{poly}(\log M)) = \operatorname{poly}(n, m)$！）。随后双方逐一剥离 $R$ 个算子，最后由 $V$ 对 $P_\phi$ 做一次本地求值。

- **完备性 $= 1$**：若 $\Psi$ 为真，则 $G_0 = 1$。算力无界的诚实证明者（实际上只需 $\mathsf{PSPACE}$ 算力，按深度 $O(n^2)$ 递归求值即可）在每轮发送真实的单变量限制多项式 $s_t(X)$，由各算子的定义恒等式与 $\deg(s_t) \le d_t$，$V$ 必以概率 $1$ 接受。
- **可靠性 $\le \frac{1}{3}$**：若 $\Psi$ 为假，则起始声明 $G_0 = 1$ 是**错的**（因 $G_0 = 0 \not\equiv 1 \pmod p$）。与 Sum-Check 完全一致，对任意确定性证明者 $P^*$，按剩余算子数 $R$ 归纳：假设第 $t$ 轮当前声明 $(O_t h_t)(\mathbf{r}) \neq H_t$，若 $P^*$ 发送的 $g^{(t)}$ 通过了 $\deg(g^{(t)}) \le d_t$ 及本轮等式校验，则因真实多项式 $s_t$ 满足该等式时必等于 $(O_t h_t)(\mathbf{r}) \neq H_t$，故 $g^{(t)} \not\equiv s_t$。由于 $\deg(g^{(t)} - s_t) \le d_t$，新随机值 $r_{\text{new}} \xleftarrow{\mathrm{unif}} \mathbb{F}_p$ 使新声明“意外撞真”（$g^{(t)}(r_{\text{new}}) = s_t(r_{\text{new}})$）的概率至多 $\frac{d_t}{p}$；一旦未撞真，归纳假设控制剩余轮次接受概率。累加（同第 2.2 节无分母求和法）即得总接受概率上界：
  $$
  \sum_{t=1}^R \frac{d_t}{p} = \frac{D}{p} < \frac{D}{3D} = \frac{1}{3}.
  $$
- **复杂度**：共 $O(n^2)$ 轮，每轮发送至多 $\max(2, m) + 1$ 个 $\mathbb{F}_p$ 元素（每个元素仅 $O(\log(n+m))$ 比特），验证者时间与通信量均为 $\operatorname{poly}(n, m)$。
:::

### 3.3 从指数算力到双高效：GKR 协议

Shamir 定理虽然证明了 $\mathsf{IP} = \mathsf{PSPACE}$，却留下了一个致命的工程缺憾：**在 Sum-Check 和 $\mathsf{TQBF}$ 协议里，诚实证明者本身需要指数级算力！**（如果待验证的计算本身就在 $\mathsf{P}$ 里——比如一次大模型前向推理或一万步矩阵乘法——我们希望诚实证明者也只花多项式算力，而弱验证者甚至比“自己重算一遍”还要快得多。）

2008 年，Goldwasser、Kalai 与 Rothblum 发表了划时代的论文 *Delegating Computation: Interactive Proofs for Muggles*，提出了 **GKR 协议**——**双高效交互证明（Doubly-Efficient Interactive Proof）**的开山之作。

:::theorem GKR 协议（Goldwasser–Kalai–Rothblum, 2008）
设 $C$ 是一个规模为 $S$、深度为 $d$、输入长度为 $n$ 的对数空间一致（log-space uniform）分层布尔电路。则计算 $C(x)$ 存在一个公共币交互证明系统，满足：
- **诚实证明者时间**：$\operatorname{poly}(S)$（后续研究如 Cormode–Mitzenmacher–Thaler 2012、Thaler 2013 等进一步压至近线性甚至 $O(S)$ 级别）；
- **验证者时间**：$n \cdot \operatorname{poly}(d, \log S)$（对于规则结构电路及改进版本可达 $O(n + d \cdot \operatorname{polylog}(S))$ 级别，远小于重算电路的 $S$）；
- **通信量与轮数**：$d \cdot \operatorname{polylog}(S)$（轮数 $O(d \log S)$）。
- **可靠性**：即便作弊证明者拥有**无界算力**，欺骗成功概率仍可压至任意小的 $\operatorname{polylog}(S) / |\mathbb{F}|$（通常 $\le 1/3$）。
:::

GKR 的直觉就是**沿着电路从输出层（第 $0$ 层）逐层向下做 Sum-Check**：
1. 将第 $i$ 层的所有门值视作超立方体 $\{0,1\}^{s_i}$ 上的函数（其中 $s_i = \lceil \log_2 S_i \rceil = O(\log S)$），取其多线性延拓 $\widetilde{V}_i : \mathbb{F}^{s_i} \to \mathbb{F}$。
2. 第 $i$ 层某个门的值等于它在第 $i+1$ 层两个输入门值的布尔运算（如 $\text{ADD} / \text{MUL}$ 门关系）：
   $$
   \widetilde{V}_i(z) = \sum_{a, b \in \{0,1\}^{s_{i+1}}} \Big[\widetilde{\text{add}}_i(z, a, b)\big(\widetilde{V}_{i+1}(a) + \widetilde{V}_{i+1}(b)\big) + \widetilde{\text{mul}}_i(z, a, b)\widetilde{V}_{i+1}(a)\widetilde{V}_{i+1}(b)\Big].
   $$
3. 利用 Sum-Check 把“对第 $i$ 层随机点 $z$ 的声明 $\widetilde{V}_i(z) = v$”归约到“对第 $i+1$ 层**两个**随机点 $a^*, b^*$ 的声明 $\widetilde{V}_{i+1}(a^*), \widetilde{V}_{i+1}(b^*)$”（再用一条随机直线把两个点合并回**一个**点！）。
4. 重复 $d$ 层直抵输入层（第 $d$ 层），验证者自己用 $\tilde{O}(n)$ 时间在随机点处计算输入的多线性延拓 $\widetilde{x}(r_{\text{in}})$ 即可一锤定音！

因为每一层只对 $O(\log S)$ 个变量跑 Sum-Check，诚实证明者只需真正跑一次电路（耗时 $S$）并在线性/多项式时间内维护各层求和，**弱小验证者连看都不用看电路中间的 $S$ 个门，就能抓出算力无界骗子藏在任何一层里的哪怕一个比特的造假**。这正是第 5 节“双高效辩论”的灵魂原型！

---

## 4. $\mathsf{PCP}$ 定理、不可近似性与零知识脉络

交互证明允许验证者通过“**多轮提问**”省下阅读量。现在换一个角度问：**如果证明者把证明静态写死在硬盘上（不交互），但验证者可以用极少随机比特，只随机打开几个位置偷看呢？** 这便引出了 20 世纪最伟大的理论成果之一——**$\mathsf{PCP}$ 定理**。

### 4.1 概率可检验证明（$\mathsf{PCP}$）与 $\mathsf{PCP}$ 定理

:::definition 概率可检验证明类 $\mathsf{PCP}[r(n), q(n)]$
设 $r, q : \mathbb{N} \to \mathbb{N}$ 为函数。语言 $L$ 属于 $\mathsf{PCP}_{c, s}[r(n), q(n)]$，若存在一个概率多项式时间验证者 $V$，在输入 $x$（长度 $n$）上拥有对静态证明串 $\pi \in \{0, 1\}^*$ 的随机访问（oracle）权限，每次运行：
- 至多消耗 $r(n)$ 个随机比特；
- 至多查询并读取 $\pi$ 中的 $q(n)$ 个比特位置（默认**非自适应**，即查询位置仅由 $x$ 和随机串决定，不依赖此前读到的比特值）；
- 满足完备性：$x \in L \implies \exists \pi,\; \Pr_r[V^\pi(x; r) = 1] \ge c$；
- 满足可靠性：$x \notin L \implies \forall \pi,\; \Pr_r[V^\pi(x; r) = 1] \le s$。

无下标的简记 $\mathsf{PCP}[r(n), q(n)]$ 默认取 $c = 1, s = 1/2$。
:::

先用几个极端边界校准直觉：
- $\mathsf{PCP}[0, \operatorname{poly}(n)] = \mathsf{NP}$：不抛硬币，老老实实把整份静态证书读完。
- $\mathsf{PCP}[O(\log n), 0] = \mathsf{P}$：不读证明，只用 $O(\log n)$ 随机比特——验证者直接枚举全部 $2^{O(\log n)} = \operatorname{poly}(n)$ 种随机带，精确算出接受概率即可。
- $\mathsf{PCP}[\operatorname{poly}(n), 0] = \mathsf{coRP}$：不读证明，单边错误随机判定（双边错误则对应 $\mathsf{BPP}$）。

令人瞠目结舌的是：把随机比特压到**对数级** $O(\log n)$（只意味着多项式种可能抽查方案），同时把查询比特数压到**与输入规模完全无关的常数** $O(1)$，竟然**完整装下了整个 $\mathsf{NP}$**！

:::theorem $\mathsf{PCP}$ 定理（AS / ALMSS, 1992–1998）
$$
\mathsf{NP} = \mathsf{PCP}\big[O(\log n),\, O(1)\big].
$$
即：任何 $\mathsf{NP}$ 命题的证明都可以改写成一种“全息抗篡改”的多项式长度编码（因为非自适应下至多访问 $q \cdot 2^{O(\log n)} = \operatorname{poly}(n)$ 个位置），验证者只需用 $O(\log n)$ 个随机比特抽取**常数个比特**（如 $3$ 个比特），只要原命题是假的，无论怎么篡改证明串，都有至少常数概率当场抓包！
:::

最初 Arora–Safra（1992/1998）与 Arora–Lund–Motwani–Sudan–Szegedy（ALMSS, 1992/1998）的代数证明依赖极复杂的低次测试与多重证明组合；2007 年，Irit Dinur 给出了著名的**组合间隙放大（Gap Amplification）**证明：从任意一张约束图（违反率在 $0$ 或 $\ge 1/m$ 之间）出发，反复执行“度数规约 → 图扩充（随机游走取幂，让局部违反扩散到全图，使违反率翻倍）→ 字母表规约（把大图节点上的长标签再压回常数比特）”三步循环。每一轮仅使实例规模膨胀常数倍、违反率却翻倍，只需 $O(\log m)$ 轮就将微弱的 $1/m$ 间隙放大为常数间隙 $\varepsilon > 0$，总规模仍为 $\operatorname{poly}(m)$！

### 4.2 $\mathsf{PCP}$ 与不可近似性的等价性

$\mathsf{PCP}$ 定理不只是一项奇特的证明检验技术，它更被证明**在数学上等价于 NP 优化问题的不可近似性（Hardness of Approximation）**。

:::theorem $\mathsf{PCP}$ 与 `MAX-3-SAT` 不可近似性的等价性
以下两项陈述彼此等价（下述 $\mathsf{PCP}$ 为非自适应、每个子句至多含 $3$ 个文字的 `MAX-3-SAT`）：
1. 存在常数 $\varepsilon \in (0, 1)$，使得 $\mathsf{NP} = \mathsf{PCP}_{1, 1-\varepsilon}[O(\log n), 3]$。
2. 对每个 $L \in \mathsf{NP}$，存在多项式时间归约将输入 $x$（长度 $n$）映射为一个 3-CNF 公式 $\phi_x$（含 $M = \operatorname{poly}(n)$ 个子句），满足某常数间隙 $\delta \in (0, 1)$：
   - 若 $x \in L$，则 $\operatorname{OPT}(\phi_x) = M$（全部可满足）；
   - 若 $x \notin L$，则 $\operatorname{OPT}(\phi_x) \le (1 - \delta) M$（至多满足 $1 - \delta$ 比例的子句）。

进而，若 $\mathsf{P} \neq \mathsf{NP}$，则不存在任何多项式时间算法能以优于常数因子 $1 - \delta$ 的近似比求解 `MAX-3-SAT`（特别地，不存在 PTAS）。
:::

:::proof
**(1) $\implies$ (2)**：任取 $L \in \mathsf{NP}$，存在常数 $c > 0$ 与 $L$ 的 $\mathsf{PCP}_{1, 1-\varepsilon}[c \log n, 3]$ 验证者 $V$（对足够大的 $n$ 取整数随机比特数 $\ell(n) \le c \log_2 n$，记 $R_n := 2^{\ell(n)} \le n^c$；有限个小输入 $n$ 直接硬编码输出固定可满足或不可满足 3-CNF）。将待检证明串 $\pi$ 的每一个可能被访问到的比特视作一个布尔变量 $y_i$（总变量数 $N \le 3 R_n \le 3 n^c = \operatorname{poly}(n)$）。

对每一个随机串 $r \in \{0,1\}^{\ell(n)}$，$V$ 非自适应地读取 $3$ 个比特 $(y_{i_1(r)}, y_{i_2(r)}, y_{i_3(r)})$ 并判定某个 $3$ 元布尔谓词 $f_{x, r}$。将 $f_{x, r}$ 写成合取范式：对每个令 $f_{x, r}(a_1, a_2, a_3) = 0$ 的赋值 $a \in \{0,1\}^3$，加入一条相应的 $3$ 文字子句 $C_{r, a}$（仅在 $a$ 上为假）。记 $t_r := |f_{x, r}^{-1}(0)| \le 8$，将所有子句合并成 3-CNF 公式 $\phi_x$，总子句数为 $M = \sum_r t_r \le 8 R_n \le 8 n^c$（若 $M = 0$ 则所有谓词恒真，接受概率为 $1 > 1-\varepsilon$，故必有 $x \in L$，直接输出单条恒可满足子句 $(y_1)$；以下设 $M \ge 1$）。由于 $R_n \le n^c$ 为多项式，构造 $\phi_x$ 只需 $\operatorname{poly}(n)$ 时间。
- 若 $x \in L$：存在证明串 $\pi$ 使 $f_{x, r}$ 对**全部** $r$ 成立，将 $\pi$ 视作变量赋值即可满足 $\phi_x$ 的全部 $M$ 个子句，故 $\operatorname{OPT}(\phi_x) = M$。
- 若 $x \notin L$：对**任意**赋值 $\pi$，由可靠性至少有 $\varepsilon R_n$ 个随机串 $r$ 使 $f_{x, r}$ 失败；每个失败的 $r$ 至少令其对应的一条子句 $C_{r, a}$ 为假。因此被破坏的子句比例至少为
  $$
  \frac{\varepsilon R_n}{M} \ge \frac{\varepsilon R_n}{8 R_n} = \frac{\varepsilon}{8}.
  $$
  故 $\operatorname{OPT}(\phi_x) \le (1 - \delta) M$，其中常数 $\delta := \varepsilon / 8 > 0$。

**由 (2) 推出不可近似性（5 行反证）**：假设存在多项式时间算法 $\mathcal{A}$，对任意 3-CNF 公式 $\phi$ 输出满足至少 $\rho \cdot \operatorname{OPT}(\phi)$ 个子句的赋值，其中常数 $\rho > 1 - \delta$。对任意 $L \in \mathsf{NP}$ 及输入 $x$：
1. 在 $\operatorname{poly}(n)$ 时间内构造间隙实例 $\phi_x$（$M$ 个子句）；
2. 运行 $\mathcal{A}(\phi_x)$，记其返回赋值满足的子句数为 $v$；
3. 当且仅当 $v > (1 - \delta) M$ 时接受。
- 若 $x \in L$，则 $\operatorname{OPT}(\phi_x) = M \implies v \ge \rho M > (1 - \delta) M$，必定接受；
- 若 $x \notin L$，则 $v \le \operatorname{OPT}(\phi_x) \le (1 - \delta) M$，必定拒绝。
于是 $L \in \mathsf{P}$，推出 $\mathsf{P} = \mathsf{NP}$！

**(2) $\implies$ (1)**：任取 $L \in \mathsf{NP}$，先用 (2) 中的多项式时间间隙归约将输入 $x$ 映射为 $M = \operatorname{poly}(n)$ 条子句的 3-CNF 公式 $\phi_x$（若 $M = 0$ 则直接接受，以下设 $M \ge 1$）。设计 $\mathsf{PCP}$ 验证者如下：令 $k := \lceil \log_2 M \rceil = O(\log n)$，用 $k$ 个随机比特均匀抽样 $j \in \{1, \dots, 2^k\}$；若 $j > M$ 直接接受，否则查询证明串 $\pi$（即赋值）中第 $j$ 个子句 $C_j$ 涉及的 $3$ 个变量，检查 $C_j$ 是否满足。完备性为 $1$；若 $x \notin L$，则因 $M / 2^k > 1/2$，任意证明串被接受的概率至多 $\frac{2^k - M}{2^k} + \frac{M}{2^k}(1 - \delta) = 1 - \frac{M}{2^k}\delta < 1 - \frac{\delta}{2}$！故取 $\varepsilon := \delta / 2$（仅依赖于 (2) 的统一常数 $\delta$）即得 $\mathsf{NP} \subseteq \mathsf{PCP}_{1, 1-\varepsilon}[O(\log n), 3]$（反向包含显然，因非自适应 $O(\log n)$ 随机比特下验证者可化为 $\mathsf{NP}$ 验证者去猜测那多项式个被查询比特）。
:::

注意：一般 $\mathsf{PCP}[O(\log n), O(1)]$ 有常数 $q$ 个查询，只需把每个 $q$ 元谓词通过引入辅助变量拆分（或利用更强的 $3$-查询 $\mathsf{PCP}$ 构造）即可归约到 `MAX-3-SAT`。而利用傅里叶分析与长码（Long Code），Johan Håstad 推算出了惊世骇俗的**紧不可近似阈值**：

:::theorem Håstad 最优不可近似定理（Håstad, 2001）
1. **`MAX-E3-LIN-2`**（每条方程形如 $x_i \oplus x_j \oplus x_k = b \pmod 2$）：对任意 $\varepsilon > 0$，区分“至少 $1 - \varepsilon$ 比例可满足”与“至多 $\frac{1}{2} + \varepsilon$ 比例可满足”是 $\mathsf{NP}$-困难的。（此处不可达到完备性 $1$，因为 $100\%$ 可满足的 $\mathbb{F}_2$ 线性方程组可用高斯消元在 $\mathsf{P}$ 内解出！）
2. **`MAX-E3-SAT`**（每条子句恰好包含 $3$ 个**不同**变量的文字）：对任意 $\varepsilon > 0$，区分“**完全可满足（$\operatorname{OPT} = 1$）**”与“至多 $\frac{7}{8} + \varepsilon$ 比例可满足”是 $\mathsf{NP}$-困难的。

因此，除非 $\mathsf{P} = \mathsf{NP}$，任何多项式时间算法都无法将 `MAX-E3-SAT` 近似到 $\frac{7}{8} + \varepsilon$ 以内——而最傻瓜的“独立抛硬币随机赋值”就已经能拿到期望 $\frac{7}{8}$！
:::

### 4.3 唯一博弈猜想（UGC）与 2026 年 10 月突破

Håstad（2001）用精妙的傅里叶分析与长码证明了 `MAX-E3-SAT` 的 $7/8$ 紧阈值（🟢），但学界很快发现：一旦转向 `MAX-CUT`、`Vertex Cover`、乃至一般的 2-变量约束满足问题（2-CSP），传统 $\mathsf{PCP}$ 构造就似乎撞上了一堵看不见的墙——比如对于 `MAX-CUT`，Goemans–Williamson（1995）半定规划（SDP）算法达到 $\alpha_{\mathrm{GW}} \approx 0.87856$，而无条件 $\mathsf{NP}$-硬度长期卡在 $16/17 \approx 0.94118$。2002 年，Subhash Khot 在 STOC 上提出了后来统治不可近似性整整 **24 年**的核心猜想：**唯一博弈猜想（Unique Games Conjecture, UGC）**。

:::definition 唯一博弈（Unique Games）与 Khot 唯一博弈猜想（UGC, STOC 2002）
给定一个带约束置换的二部图（等价地，也可取任意定向边集的一般图）$G = (U, V, E)$（设 $\lvert E \rvert \ge 1$）、有限字母表 $[q] = \{1, 2, \dots, q\}$（$q \ge 2$），以及置换族 $\Pi = \{\pi_e : e \in E\}$，其中每条边 $e = (u, v) \in E$ 都配有一个**双射置换（bijection）** $\pi_e : [q] \to [q]$。

称一个标签赋值 $\sigma : U \cup V \to [q]$ **满足**边 $e = (u, v)$，当且仅当
$$
\pi_e(\sigma(u)) = \sigma(v).
$$
（所谓“**唯一**”，指的正是双射性带来的双向锁死：一旦固定左端 $u$ 的标签 $\sigma(u)$，右端 $v$ 的**唯一**合法标签 $\pi_e(\sigma(u))$ 立刻被锁死；反过来一旦固定 $\sigma(v)$，由于 $\pi_e$ 可逆，$u$ 的唯一合法标签 $\pi_e^{-1}(\sigma(v))$ 也立刻被锁死。）

定义该唯一博弈实例的**最优满足比例**为
$$
\operatorname{val}(G, \Pi) := \max_{\sigma : U \cup V \to [q]} \frac{\big|\{e = (u, v) \in E : \pi_e(\sigma(u)) = \sigma(v)\}\big|}{|E|}.
$$
对任意常数 $0 < \delta < 1 - \varepsilon < 1$，定义承诺问题 $\mathrm{GapUG}_q(1 - \varepsilon, \delta)$ 为区分以下两类实例：
- **YES 实例**：$\operatorname{val}(G, \Pi) \ge 1 - \varepsilon$（存在赋值满足至少 $1 - \varepsilon$ 比例的边）；
- **NO 实例**：$\operatorname{val}(G, \Pi) \le \delta$（任何赋值至多满足 $\delta$ 比例的边）。

**唯一博弈猜想（UGC）**断言：对**任意**常数 $\varepsilon, \delta > 0$，存在足够大的字母表规模 $q = q(\varepsilon, \delta) \in \mathbb{N}$，使得 $\mathrm{GapUG}_q(1 - \varepsilon, \delta)$ 是 $\mathsf{NP}$-困难的。
:::

:::insight 为什么必须允许“不完美完备性” $1 - \varepsilon$ 与增长的字母表 $q(\varepsilon, \delta)$？
1. **$\varepsilon = 0$ 时瞬间退化为 $\mathsf{P}$**：若要判定是否存在满足**全部**边（$100\%$）的赋值，只需对每个连通分量任选一个起点 $u_0$，依次枚举它全部 $q$ 种可能标签；由于每条边的 $\pi_e$ 与 $\pi_e^{-1}$ 都唯一确定相邻顶点的标签，一次 BFS/DFS 即可在 $O(q(\lvert V \rvert + \lvert E \rvert))$ 时间内检验是否存在零矛盾赋值。这与第 4.2 节中 `MAX-E3-LIN-2` 不能要求完备性 $1$（否则高斯消元直接解出）如出一辙——**双射性既造就了惊人的结构刚性，也迫使完备性必须略微让步至 $1 - \varepsilon$**。
2. **注意量词顺序 $\forall \varepsilon, \delta > 0,\; \exists q = q(\varepsilon, \delta)$**：如果把 $q$ 固定为常数 $2$，则唯一博弈本质上是关于布尔异或的 2-变量线性约束，借助半定规划在 YES 实例值 $\ge 1 - \varepsilon$ 时总能高效找到满足至少 $1 - O(\sqrt{\varepsilon})$ 比例的赋值，因此不可能让 $\delta$ 任意趋近 $0$。$q$ 必须允许随 $(\varepsilon, \delta)$ 增大。
:::

#### 为什么 UGC 统治了不可近似性整整 24 年？

与一般 $\mathsf{PCP}$ 归约不同，唯一博弈的结构如此干净对称，以至于它可以充当一台“**万能不可近似性转换器**”：只要假设 UGC 成立，大批悬而未决数十年的优化问题瞬间就能得到与已知最优算法**精确咬合**的不可近似下界。下表汇总了这一宏大理论体系（严格区分“条件定理”与“无条件定论”）：

| 核心结果（作者与年份） | 状态标尺 | 核心结论 | 意义与距离 |
| :--- | :--- | :--- | :--- |
| **KKMO**（Khot–Kindler–Mossel–O'Donnell, FOCS 2004 / SIAM J. Comput. 2007） | 🟢 经典条件定理（依赖 UGC） | 对任意 $\varepsilon > 0$，在 UGC 下 `MAX-CUT` 无法做到优于 Goemans–Williamson 常数 $\alpha_{\mathrm{GW}} = \min_{0 < \theta \le \pi} \frac{2\theta}{\pi(1 - \cos\theta)} \approx 0.87856$ 的近似 | 若 UGC 成立且 $\mathsf{P} \neq \mathsf{NP}$，GW 1995 SDP 算法已是人类所能达到的绝对极限 |
| **Khot–Regev**（STOC 2003 / JCSS 2008） | 🟢 经典条件定理（依赖 UGC） | 对任意 $\varepsilon > 0$，在 UGC 下最小顶点覆盖（`Vertex Cover`）无法做到优于 $2 - \varepsilon$ 近似 | 精确匹配最朴素极大匹配算法的 $2$-近似（无条件长期仅推进至 $\sqrt{2} - \varepsilon$） |
| **Raghavendra**（STOC 2008） | 🟢 经典条件定理（依赖 UGC） | 对**任何**约束满足问题（CSP），基础半定规划（basic SDP）松弛配合通用舍入所给出的近似比，就是多项式时间能达到的最优界 | **惊人大一统**：把成百上千个 CSP 的最紧近似比问题一口气归结为 UGC 这一个猜想 |
| **2-to-2 Games 定理**（DKKMS 2018；Khot–Minzer–Safra, FOCS 2018 / *Annals of Math.* 2023） | 🟢 经典定论（无条件已证） | 无条件证明带不完美完备性的 2-to-2 博弈硬度（区分值 $\ge 1 - \varepsilon$ 与 $\le \delta$），直接推出 $\mathrm{GapUG}_q(\frac{1}{2} - \varepsilon, \delta)$ 是 $\mathsf{NP}$-困难的 | 人类无条件推进到的“**半步版本**”：并给出 `Vertex Cover` 的 $\sqrt{2} - \varepsilon$ 无条件硬度，但卡在完备性 $1/2$ 处 |

值得玩味的是 KMS（2018）如何从 2-to-2 博弈迈出“半步”：一条 2-to-2 约束把字母表划分为若干 $2 \times 2$ 完全二部子块 $\{a_1, a_2\} \leftrightarrow \{b_1, b_2\}$。对每条边独立均匀地在两种匹配双射（$a_1 \mapsto b_1, a_2 \mapsto b_2$ 与 $a_1 \mapsto b_2, a_2 \mapsto b_1$）中随机挑一种，就会得到一个**唯一博弈**实例——任何原本满足该 2-to-2 边的赋值恰有 $1/2$ 概率在新边上继续满足（而 NO 实例的满足比例绝不会变大），于是完备性从 $1 - \varepsilon$ 恰好腰斩到 $\frac{1}{2} - \varepsilon$！**恰恰是如何绕开这致命的 $1/2$ 天花板、将完备性抬升至 $1 - \varepsilon$，阻挡了全世界最顶尖的复杂性理论家长达 8 年。**

#### 2026 年 10–11 月重大进展：Outer PCP — 广义 Hadamard 舍入编码

- **2026 年 10 月 6 日（🟣 `openai/math` Family 102）**：OpenAI 发布了由内部前沿模型生成的 **UGC 证明手稿（*The Unique Games Theorem*）与配套 Lean 4 形式化**（归档于开源仓库 `openai/math` 的 **Family 102**：*Ordinary NP-hardness at the basic semidefinite threshold*），同时给出针对 `MAX-CUT`、`Vertex Cover`、`Min-UnCut` 等标志性问题的直接 $\mathsf{NP}$-hardness 归约。
- **2026 年 11 月下旬（Dana Moshkovitz, ECCC TR26-353）**：由于机器生成的原始手稿与 Lean 代码高度晦涩庞杂，德克萨斯大学奥斯汀分校（UT Austin）教授 **Dana Moshkovitz** 在 ECCC 发表专题技术导读 **TR26-353**《*On The Proof of The Unique Games Conjecture*》，首次将其还原为人类学者可以完整阅读和检验的经典 **Outer PCP – Inner Code（外层 PCP — 内层编码）**架构。其核心数学创新非常精巧：
  1. **特征为 $2$ 的大有限域上的广义 Hadamard 码“舍入（rounding）”**：新构造放弃了直接套用传统线性长码，而是构造了一种**非线性、平移等变（shift-equivariant）**的码字映射，可直观理解为对大特征 $2$ 有限域上的广义 Hadamard 码施加某种“舍入”操作；
  2. **导出唯一噪声测试（Unique Noise Test）**：该舍入编码在保持诚实码字高稳定性的同时，配合一种专门设计的双查询噪声测试，天然生成满足**双射唯一性约束**的内层检验（并部分复用了 2-to-2 博弈的草曼图伪随机工具），成功突破了困扰人类 8 年的 $\frac{1}{2}$ 完备性壁垒，将完备性推升至 $1 - \varepsilon$！

:::warning 确定性状态标注：🟣 2026 前沿 · 附 Lean 4 形式化，全面人工同行评审进行中
截至 **2026 年 12 月**，尽管该证明已附 Lean 4 形式化代码，并已有 Dana Moshkovitz（TR26-353）等顶尖学者（以及参与审读的 Khot、Håstad 等专家）开展系统拆解，**全面的学界人工同行评审与形式规范审计仍在推进中**。本教材严格将其标定为 **🟣 前沿状态**，绝不与历经数十年检验的 $\mathsf{PCP}$ 定理或 KMS（2018）2-to-2 定理（🟢）混同。

**若最终全面站稳**：整整 24 年悬挂在“假设 UGC 成立”之下的不可近似性皇冠——从 Goemans–Williamson 的 `MAX-CUT` $\alpha_{\mathrm{GW}} \approx 0.87856$ 阈值、到 `Vertex Cover` 的 $2 - \varepsilon$、再到 Raghavendra（2008）关于**全部** CSP 的基础 SDP 最优性——都将整体跃升为**无条件 $\mathsf{NP}$-硬度定理**（在 $\mathsf{P} \neq \mathsf{NP}$ 假设下宣告多项式时间近似算法的终极边界）！但请注意，这仍**不会**解决 $\mathsf{P}$ vs $\mathsf{NP}$ 或 $\mathsf{NP}$ vs $\mathsf{coNP}$（二者截至 2026.12 依然 🟡 严格开放），它回答的是“**假设 $\mathsf{P} \neq \mathsf{NP}$，高效近似到底能逼近最优解多近**”。
:::

### 4.4 一脉相承：零知识证明（ZK）与现代 zk-SNARKs

顺着本章的脉络回望，现代密码学与区块链/可验证 AI 推理的底层技术栈 **zk-SNARKs / STARKs** 并非凭空降世，而是 **$\mathsf{GNI}$ 的零知识思想 + Sum-Check / GKR + $\mathsf{PCP}$** 三线合流的工程结晶：
- **零知识性（Zero-Knowledge）**：在图同构 $\mathsf{GI}$ 的交互协议中，证明者除了让验证者确信“两图确实同构”，还能做到**不泄露哪怕 1 比特关于同构映射 $\pi$ 的信息**（模拟器无需知道 $\pi$ 就能采样出与真实对话分布完全一致的转录）。
- **从 $\mathsf{PCP}$ 到 IOP 与 STARK**：经典 $\mathsf{PCP}$ 的证明串虽是多项式长却太臃肿，现代系统将其升级为**交互预言机证明（IOP）**——融合了多轮交互（像 $\mathsf{IP}$ / Sum-Check）与低次多项式随机抽查（像 $\mathsf{PCP}$ / Reed-Solomon 编码）。
- **从交互到非交互简洁证明（SNARK）**：借助密码学多项式承诺（KZG、FRI 等）与 Fiat–Shamir 启发式（用哈希函数替代公共币验证者），把多轮 Sum-Check 或 GKR 压成一份几百字节、毫秒级验证的静态证明——今天已用于**可验证机器学习推理（zkML）**与隐私合规审计。

---

## 5. AI 时代核心映射：可扩展监督与模型验证

现在，回到开篇的核心追问：**如果未来的 AI 系统在代码、数学、科研甚至策略推演上远超人类，算力弱小的人类验证者该如何有效监管它？** 这正是 AI 对齐领域最核心的课题——**可扩展监督（Scalable Oversight）**。而本章证明的全部工具，恰恰构成了可扩展监督的数学骨架。

```viz
{"id": "debate-game-tree", "caption": "在双人辩论博弈树中切换诚实/欺骗策略与交替量词节点，观察弱裁判如何只检查叶节点单步事实就能在指数级空间中定位撒谎者"}
```

### 5.1 AI Safety via Debate：交替量词的现实投影

2018 年，Irving、Christiano 与 Amodei 提出了极具影响力的 **AI Safety via Debate** 框架：不要让人独自审阅超强 AI 的万字长文，而是让**两名超强 AI 辩手（Alice 与 Bob）**在人类裁判面前展开零和辩论，互相拆台、揪出对方逻辑里最细微的漏洞，直到争议被压缩到**一个人类一眼能判定真假的微小事实点（叶节点）**，由人类裁判宣判胜负。

:::ai-bridge Debate 与 $\mathsf{PSPACE} = \mathsf{APTIME} = \mathsf{IP}$
- **严格证明的理论定理**：交替多项式时间图灵机（$\mathsf{APTIME}$，即 $\exists$ 玩家与 $\forall$ 玩家交替走步、多项式时间裁判判定叶节点的双人完美信息零和博弈）严格满足 $\mathsf{APTIME} = \mathsf{PSPACE} = \mathsf{IP}$（Chandra–Kozen–Stockmeyer, 1981；结合本章 Shamir 定理）。在这一理想博弈模型中，只要裁判是多项式时间的，辩论就拥有整个 $\mathsf{PSPACE}$ 的裁决能力。
- **启发式建模与致命瓶颈**：将上述定理映射为“两名超强 LLM 辩论可对齐人类价值观”，**属于概念类比与对齐假说，而非已证明定理**。更重要的是，原始 Debate 框架从纯计算角度暴露出三大硬伤：
  1. **诚实 AI 的算力灾难**：如同第 3.2 节的 $\mathsf{TQBF}$ 协议与二分查找一样，在经典辩论构造中，**诚实辩手本身需要指数级模拟算力**才能在每个分歧点算出真相！这在现实中根本无法部署。
  2. **混淆论证攻击（Obfuscated Arguments）**：欺骗者可以把一个极其隐蔽的错误埋藏在冗长复杂的推导深处，使算力有限的诚实辩手来不及定位反驳。
  3. **确定性假设**：真实 AI 系统往往是随机化/概率采样（stochastic）的，而非确定性布尔电路。
:::

### 5.2 双高效辩论（Doubly-Efficient Debate）

为了修补原始 Debate 的致命算力缺陷，Brown-Cohen、Irving 与 Piliouras（Google DeepMind, arXiv 2023; **ICML 2024**）发表了 *Scalable AI Safety via Doubly-Efficient Debate*，直接把 **GKR 式双高效交互证明**搬进了 AI 辩论博弈！

:::ai-bridge 双高效辩论：不对称算力下的可验证监督
- **严格证明的理论定理（在形式化计算模型下）**：该论文针对随机化（probabilistic）计算验证构造了**双高效辩论协议**，核心突破在于极端有利的**资源不对称性**：
  1. **诚实辩手仅需多项式时间**：相比原始 Debate 的指数算力要求，诚实 AI 只需要执行**多项式步**模拟即可稳定赢得辩论并说服弱人类裁判；
  2. **抗指数级骗子**：即使**欺骗者拥有指数级算力**，试图通过精心构造的混淆论证欺骗裁判，诚实策略依然以压倒性高概率胜出；
  3. **原生支持随机化 AI 系统**：能够验证带有随机采样的计算与概率性 AI 行为，突破了早期确定性轨迹辩论的限制。
- **核心机制直觉**：正如第 3.3 节 GKR 协议不让证明者重算指数级空间、而是在电路的每一层做 Sum-Check 一样，双高效辩论把对长计算轨迹的争议用低次代数/随机抽样检验分解，逼迫撒谎者在每一层留下可被多项式诚实辩手快速击破的数学裂缝。
- **诚实的理论边界**：上述定理严格适用于**可形式化规约为电路/概率计算且允许随机挑战的模型**。如何把开放式自然语言推理、模糊的价值判断无损编译成“可抽查约束”，以及强化学习训练是否真的会收敛到理论上的诚实均衡，仍是活跃的开放研究问题。
:::

### 5.3 Prover-Verifier Games：让推理链变得“易核验”

即便暂不涉及深层代数协议，仅仅把“强证明者 vs 弱验证者”的博弈结构搬进 LLM 训练，也已产生了惊人的实证效果。2024 年 7 月，OpenAI 的 Kirchner、Chen、Edwards、Leike、McAleese 与 Burda 发表了 *Prover-Verifier Games Improve Legibility of LLM Outputs*。

:::ai-bridge Prover-Verifier Games（Kirchner et al., OpenAI 2024）
- **核心实证发现（非最坏情况复杂度定理，属经验观察与训练方法创新）**：
  1. **只优化最终正确率的陷阱**：作者发现，如果在数学题（如 GSM8K）上**只用最终答案是否正确**来优化大模型的思维链（CoT），模型确实答得更准了，但推理链的**可读性（legibility）反而恶化**——会出现跳步、晦涩绕圈或人类难以核查的捷径；**时间受限的人类检查者在这种输出上的判断错误率几乎翻倍**！
  2. **三方博弈训练框架**：受交互证明启发，论文引入三个角色交替迭代训练：
     - **Weak Verifier（弱验证者）**：一个规模更小的模型，任务是区分正确答案与欺骗性错解；
     - **Helpful Prover（诚实强证明者）**：大模型，目标是在答对的同时把推理写得让弱验证者顺利通过；
     - **Sneaky Prover（狡猾强证明者）**：大模型，专门编造看似严密的错误推理去骗倒弱验证者。
  3. **向人类监督迁移**：随着博弈轮数增加，弱验证者越来越难被忽悠，被迫倒逼 Helpful Prover 输出清晰、分步、便于逐行检查的论证；关键实验表明，这种为“小模型代理”优化出的易核验性，**直接迁移给了时间受限的人类审核员**，人类识别对错的准确率显著回升。
- **与本章理论的清晰边界**：这里的小模型代理不具备密码学/代数意义的“最坏情况无界抗欺骗可靠性 $\le 1/3$”，因此 PVG 是一种**基于交互证明直觉的启发式训练算法与经验验证结果**，但它有力印证了核心洞见：**没有对抗性验证压力，“正确”不等于“可监督”。**
:::

### 5.4 2026 范式落地：Lean 4 作为 $\mathsf{P}$ 时间终极验证器与“语义对齐鸿沟”

回望 2026 年计算复杂性理论与数学界经历的历史性震荡，一个发人深省的问题浮出水面：**为什么 AI 在纯数学与复杂性理论里率先实现了“集中破壁”（例如 2026 年 10 月的 UGC 突破 🟣，以及 3SUM、APSP、ETH 证伪等一系列里程碑 🔵），但在开放式软件工程、科学实验设计与价值对齐问题上，依然步履维艰？**

本章的核心理论——**验证-生成不对称（$\mathsf{NP}$ 验证器）**——给出了最干净的第一性原理回答。在纯数学与复杂性理论中，**Lean 4** 等形式化证明助手（配合独立精简检查内核，例如用 Rust 从零实现的轻量类型检查器 **`nanoda`** 以及 `lean4lean` 等多内核交叉核验架构）充当了一个**绝对客观、确定性 $\mathsf{P}$ 时间、零欺骗、零贿赂的终极 Verifier**！
- **Prover 端（极度昂贵）**：AI 系统通过大规模推理搜索、回溯试错与强化学习，不断生成并修改数万行候选证明草稿；
- **Verifier 端（极度廉价）**：Lean 4 内核只需运行确定的多项式时间类型检查算法，就能冷酷地判定每一步推理是否严丝合缝地服从依赖类型论公理（并拦截任何未证占位符 `sorry` 或非预期公理），不存在“靠文采忽悠人类审稿人”的空间。

这正是 $\mathsf{NP}$ 验证器理念在现实世界迄今最震撼的落地——**只要一个领域存在廉价、客观、不可作弊的 $\mathsf{P}$ 时间验证器，AI 的搜索算力就会瞬间转化为突破性的发现能力**；反之，在没有此类客观 Verifier 的开放式工程与人类价值问题中，模型仍受困于幻觉、捷径与奖励黑客。

:::warning 核心警示：为什么 `Lean 4 绿灯通过` $\neq$ `学界立刻盖章通过`？——语义对齐鸿沟
许多人初次接触 2026 年的 AI 形式化突破时，常产生一个危险的错觉：“既然 Lean 4 内核已经编译通过且零 `sorry`，定理不就 100% 确定成立了吗？” **答案是否定的！** 因为形式内核的保证永远存在一道本质裂隙——**形式内核正确性（Kernel Soundness）与人类语义对齐（Specification Alignment Gap）之间的鸿沟**。

Lean 4 内核只能担保：**“从公理出发，代码里写下的那个形式命题 $S_{\mathrm{formal}}$ 的确成立。”** 它**完全无法**自动判断：**“$S_{\mathrm{formal}}$ 是否忠实表达了人类数学家脑海中的真实定理 $S_{\mathrm{human}}$！”** 以下是复杂性理论形式化中最致命的三类“规范漂移”漏洞：
1. **输入定义被悄然写弱（Vacuous / Weakened Definition）**：如果在形式化归约中把 `3-SAT` 的定义写窄了（例如无意中排除了某些边界子句、漏掉了空公式情形，或强加了额外结构前提），那么“从 `3-SAT` 归约到唯一博弈”的证明哪怕让 `nanoda` 内核亮起 100% 绿灯，证出来的也只是一个弱化甚至平凡的假靶子。
2. **量词顺序与隐藏假设**：把一致性要求 $\forall \varepsilon, \delta > 0,\; \exists q$ 错写为更弱的量词形态，或在庞杂的辅助库中悄悄夹带了看似无害、实则强于标准假设的 `axiom`、类型类实例错配。
3. **计算模型与复杂度计费偏离**：复杂性理论的结果高度敏感于底层计算模型——如果在 Lean 4 中把多精度整数乘法、大有限域求逆、无界随机存取查表或非一致预计算计费为 $O(1)$ 步，就会偏离标准多带图灵机或标准 Word-RAM，导致内核放行一个“在标准模型下并不成立或尚未证明”的结论！
:::

下表清晰划分了 2026 年高可信数学成果从“AI 生成”到“成为教材 🟢 定论”的完整验证阶梯：

| 验证层级 | 核心核验机制 | 能防住的错误 | 依然**防不住**的盲区 |
| :--- | :--- | :--- | :--- |
| **1. Lean 4 主内核编译** | 官方 C++ 类型检查器（$\mathsf{P}$ 时间） | 推导跳步、代数算错、`sorry` 占位符 | 语义规范漂移；极罕见的内核实现 soundness bug |
| **2. 独立精简内核交叉检查** | `nanoda`（Rust 重写）· `lean4lean` 等多内核复核 | 主内核自身的实现 bug 与环境污染 | 命题定义 $S_{\mathrm{formal}}$ 本身写弱、复杂度计费失真 |
| **3. 规范对齐审计（Spec Audit）** | 人类专家逐行核对定义树、`#print axioms`、量词与计费模型 | 弱化定义、隐藏公理、量词倒置、模型偏差 | 缺乏人类直觉洞见，难以复用于其他问题 |
| **4. 人类可读导读与全面评审** | 如 Moshkovitz **TR26-353**（UGC）· 初等证明重构（如 ETH） | 彻底打通“可读性—可迁移性—社会共识”闭环 | 耗时最长（数月至数年），这正是 🟣 走向 🔵/🟢 的必经之路 |

:::ai-bridge 从“验证推导每一步”到“验证规范本身”：可扩展监督的新前线
Lean 4 的全面落地非但没有让本章的 **Debate 与 Prover-Verifier Games（PVG）** 过时，反而把可扩展监督的问题推进到了更深、更本质的一层：
- **过去（前 Lean 时代）**：弱验证者被迫耗费巨大精力去检查“几万字推导里的第 413 步不等式有没有放缩错”。
- **现在（2026 范式）**：这一“局部推导检验”已被确定性的 $\mathsf{P}$ 时间形式内核彻底接管；真正难住人类监督者的，变成了**“如何验证 AI 写下的几千行形式定义、边界条件与复杂度规范，确实精准对齐了人类的真实意图？”**

这既呼应了本课程实战手册 `proof-toolkit.md` 中的**量词、概率与开销合规审计清单**（以及 Lean 4 核验流程），也为 **Module 7（元复杂性与障碍理论）** 埋下伏笔：在 AI 可以自动化搜索形式化证明的时代，人类研究者的核心不可替代性正迁移向**提出正确定义、审计形式规范、识别证明障碍与提炼结构化理解**。
:::

### 5.5 PAC Verification：验证机器学习需要多少样本？

最后，还有一类更贴近机器学习日常的问题：**如果我花不起天价算力或海量标注数据去亲自训练一个模型，我能不能直接让不可信的外部算力提供商（Prover）帮我训好，我只用少量数据通过交互来“验收”它的模型确实是好模型（PAC 正确）？**

Goldwasser、Rothblum、Shafer 与 Yehudayoff（**ITCS 2021**）在 *Interactive Proofs for Verifying Machine Learning* 中正式奠定了 **PAC 验证（PAC Verification）** 的理论框架。

:::ai-bridge PAC Verification 三大主结果（Goldwasser et al., ITCS 2021）
以下均为**严格证明的理论定理**（针对标准 PAC 学习与交互证明模型）：
1. **单轮（$\mathsf{NP}$ 式）验证加速**：存在具体的假设类，使得在**单轮**交互证明下，验证一个假设是否近似正确所需的**随机样本数**，严格且显著地少于从头 PAC 学习该类所需的样本数（同时也少于传统无证明的分布/属性测试 closeness testing 所需样本数）。
2. **多轮（$\mathsf{IP}$ 式）傅里叶稀疏布尔函数验证**：对于广泛的**傅里叶稀疏布尔函数类**，存在多轮交互证明协议（引入了交互式 Goldreich–Levin 思想）：不可信的证明者拥有更强的**成员查询（membership queries）**权限，而弱验证者仅依靠**被动随机样本**，就能高效验证学习结果是否近似正确。
3. **验证并非万能药（下界）**：存在某些概念类，即便允许交互证明，**验证所需的样本复杂度在渐近意义上（至多相差对数因子）依然与从头学习一样高**——并非所有 ML 任务都能通过“外包训练 + 廉价验收”获得样本加速！
:::

这三条结论冷静地划出了 AI 可验证性的真实边界：验证**往往**比生成/学习更便宜（这给了 RLVR、Debate 与外包审计以理论根基），但也**绝非永远**便宜。

---

## 6. 实验：在 $\mathbb{F}_p$ 上实现 3 变量 Sum-Check 与作弊抓包

理论公式看十遍，不如亲自抓一次骗子。下面这段零依赖 Python 3 脚本在有限域 $\mathbb{F}_p$ 上完整实现了针对
$$
g(x_1, x_2, x_3) = x_1^2 x_2 + x_2^2 x_3 + 3 x_1 x_3^2 + 5 \pmod p
$$
（变量数 $n = 3$，每变量单次度数 $d = 2$）的 Sum-Check 协议。作弊证明者采用第 2.2 节中推导出的**最坏情况最优策略**：谎称 $H = H^* + 1$，且每当尚未撞车时，精确构造一个与真实 $s_i$ 在 $\{0, 2\}$ 共 $d = 2$ 个点上重合的篡改多项式 $g_i$；一旦某轮随机点撞车成功，立刻转为诚实策略蒙混过关。

```python
import random


def eval_poly(x1, x2, x3, p):
    """g(x1, x2, x3) = x1^2*x2 + x2^2*x3 + 3*x1*x3^2 + 5 (mod p)."""
    return (x1 * x1 * x2 + x2 * x2 * x3 + 3 * x1 * x3 * x3 + 5) % p


def poly_add(a, b, p):
    length = max(len(a), len(b))
    return [
        ((a[i] if i < len(a) else 0) + (b[i] if i < len(b) else 0)) % p
        for i in range(length)
    ]


def poly_eval(coeffs, x, p):
    """使用霍纳法则计算多项式在 x 处的取值 (mod p)."""
    val = 0
    for c in reversed(coeffs):
        val = (val * x + c) % p
    return val


def poly_from_roots(roots, p):
    """构造首一多项式 prod_{a in roots} (X - a) mod p."""
    coeffs = [1]
    for a in roots:
        nxt = [0] * (len(coeffs) + 1)
        for i, c in enumerate(coeffs):
            nxt[i] = (nxt[i] - c * a) % p
            nxt[i + 1] = (nxt[i + 1] + c) % p
        coeffs = nxt
    return coeffs


def true_partial_poly(prefix, p):
    """计算真实部分和 s_i(X_i) 的系数 [c0, c1, c2] (deg <= 2)."""
    i = len(prefix) + 1  # 当前轮次（从 1 开始）
    vals = []
    for x in (0, 1, 2):
        total = 0
        rem = 3 - i
        for mask in range(1 << rem):
            tail = [(mask >> b) & 1 for b in range(rem)]
            pt = prefix + [x] + tail
            total = (total + eval_poly(pt[0], pt[1], pt[2], p)) % p
        vals.append(total)
    # 过 (0, y0), (1, y1), (2, y2) 的唯一二次拉格朗日插值
    y0, y1, y2 = vals
    inv2 = pow(2, -1, p)
    c0 = y0 % p
    c2 = ((y2 - 2 * y1 + y0) * inv2) % p
    c1 = (y1 - y0 - c2) % p
    return [c0, c1, c2]


def optimal_cheat_poly(s_coeffs, claimed_sum, d, p):
    """构造次数 <= d、满足 g_i(0)+g_i(1)=claimed_sum 且与 s_i 在 d 个点重合的伪造多项式."""
    true_sum = (poly_eval(s_coeffs, 0, p) + poly_eval(s_coeffs, 1, p)) % p
    delta = (claimed_sum - true_sum) % p
    roots = [0] + list(range(2, d + 1))  # 共 d 个互异点（要求 p > d）
    q = poly_from_roots(roots, p)
    q_sum = (poly_eval(q, 0, p) + poly_eval(q, 1, p)) % p
    scale = (delta * pow(q_sum, -1, p)) % p
    return poly_add(s_coeffs, [(c * scale) % p for c in q], p)


def run_sumcheck(p, d=2, cheat=False, rng=None):
    rng = rng or random.Random()
    true_H = sum(
        eval_poly((m >> 2) & 1, (m >> 1) & 1, m & 1, p) for m in range(8)
    ) % p
    target = (true_H + 1) % p if cheat else true_H
    prefix = []

    for _round in range(1, 4):
        s_i = true_partial_poly(prefix, p)
        s_sum = (poly_eval(s_i, 0, p) + poly_eval(s_i, 1, p)) % p
        if target == s_sum:
            g_i = s_i  # 诚实证明者，或骗子此前已经撞车成功
        else:
            g_i = optimal_cheat_poly(s_i, target, d, p)

        # 验证者检查：1. 次数 <= d；2. g_i(0) + g_i(1) == target
        if len(g_i) > d + 1:
            return False
        if (poly_eval(g_i, 0, p) + poly_eval(g_i, 1, p)) % p != target:
            return False

        r_i = rng.randrange(p)
        prefix.append(r_i)
        target = poly_eval(g_i, r_i, p)

    # 最终验证者本地仅做一次 g(r1, r2, r3) 求值
    return target == eval_poly(prefix[0], prefix[1], prefix[2], p)


def simulate(p, trials=1000, seed=42):
    rng = random.Random(seed)
    n, d = 3, 2
    honest_acc = sum(run_sumcheck(p, d, cheat=False, rng=rng) for _ in range(trials))
    cheat_acc = sum(run_sumcheck(p, d, cheat=True, rng=rng) for _ in range(trials))
    catch_rate = 1.0 - cheat_acc / trials
    exact_catch = (1.0 - d / p) ** n
    bound_catch = 1.0 - (n * d) / p
    print(
        f"p={p:4d} | honest_acc={honest_acc}/{trials} "
        f"| cheat_caught={trials - cheat_acc}/{trials} ({catch_rate*100:5.2f}%) "
        f"| exact=(1-d/p)^n={exact_catch*100:5.2f}% "
        f"| bound=1-nd/p={bound_catch*100:5.2f}%"
    )


if __name__ == "__main__":
    for p in (31, 101, 1009):
        simulate(p, trials=1000, seed=42)
```

实测输出（`seed=42`，每组 $1000$ 次蒙特卡洛试验）：

```text
p=  31 | honest_acc=1000/1000 | cheat_caught=826/1000 (82.60%) | exact=(1-d/p)^n=81.87% | bound=1-nd/p=80.65%
p= 101 | honest_acc=1000/1000 | cheat_caught=950/1000 (95.00%) | exact=(1-d/p)^n=94.18% | bound=1-nd/p=94.06%
p=1009 | honest_acc=1000/1000 | cheat_caught=996/1000 (99.60%) | exact=(1-d/p)^n=99.41% | bound=1-nd/p=99.41%
```

三条现象与理论丝丝入扣：（1）诚实证明者在所有 $3000$ 次运行中实现 $100\%$ 通过（完美完备性）；（2）哪怕面临全知的最优作弊者，抓包率也紧贴精确理论值 $(1 - d/p)^n$ 并稳定高于 Sum-Check 保守下界 $1 - nd/p$；（3）仅将素数域从 $p = 31$ 扩大到 $p = 1009$（只需多出 $5$ 个比特！），抓包率便从 $82.6\%$ 飙升至 $99.6\%$。

---

## 7. 分层练习

:::exercise Q1（入门 · 手算演练）：在 $\mathbb{F}_{11}$ 上走完一次 Sum-Check
考虑 $\mathbb{F}_{11}$ 上的 $2$ 变量多项式 $g(x_1, x_2) = x_1^2 x_2 + x_2 + 1$。
1. 精确计算真实和 $H^* = \sum_{b_1, b_2 \in \{0,1\}} g(b_1, b_2) \pmod{11}$。
2. 写出诚实证明者在两轮交互中发出的 $s_1(X_1)$ 和 $s_2(X_2)$，并按随机挑战 $r_1 = 3, r_2 = 5$ 逐步完成验证者的全部检查。
3. 若作弊证明者谎称 $H = 9$，请显式构造一个次数 $\le 2$、能通过第 $1$ 轮检查且与 $s_1$ 在 $\{0, 2\}$ 处重合的伪造多项式 $g_1(X_1)$；检查当 $r_1 = 3$ 时它是否把错误传递进了第 $2$ 轮，并算出在允许 $d_1 = 2, d_2 = 1$ 时该骗子的总逃逸概率。

:::hint
$s_1(X_1) = g(X_1, 0) + g(X_1, 1)$。构造作弊多项式时令 $g_1(X_1) = s_1(X_1) + c X_1(X_1 - 2) \pmod{11}$，利用 $g_1(0) + g_1(1) \equiv 9 \pmod{11}$ 反解 $c$（注意模 $11$ 的减法与求逆）。
:::

:::solution
**1. 真实和**：逐点计算模 $11$ 的值：
$$
g(0,0) = 1,\quad g(0,1) = 2,\quad g(1,0) = 1,\quad g(1,1) = 3.
$$
因此 $H^* = 1 + 2 + 1 + 3 = 7 \pmod{11}$。

**2. 诚实交互流程**：
- **第 $1$ 轮**：$s_1(X_1) = g(X_1, 0) + g(X_1, 1) = 1 + (X_1^2 + 2) = X_1^2 + 3 \pmod{11}$。
  - 验证者核对 $\deg(s_1) = 2 \le 2$，$s_1(0) + s_1(1) = 3 + 4 = 7 = H^*$，通过。
  - 抽取 $r_1 = 3$，新目标值为 $s_1(3) = 9 + 3 = 12 \equiv 1 \pmod{11}$。
- **第 $2$ 轮**：$s_2(X_2) = g(3, X_2) = 9X_2 + X_2 + 1 = 10X_2 + 1 \pmod{11}$。
  - 验证者核对 $\deg(s_2) = 1 \le 1$，$s_2(0) + s_2(1) = 1 + 11 \equiv 1 \pmod{11} = s_1(3)$，通过。
  - 抽取 $r_2 = 5$，计算 $s_2(5) = 50 + 1 = 51 \equiv 7 \pmod{11}$。
  - 本地直接求值：$g(3, 5) = 9 \cdot 5 + 5 + 1 = 51 \equiv 7 \pmod{11}$，完全吻合，接受！

**3. 作弊检验**：设 $g_1(X_1) = s_1(X_1) + c X_1(X_1 - 2) \pmod{11}$。由 $g_1(0) + g_1(1) = 7 + c(0 + 1 \cdot (-1)) = 7 - c \equiv 9 \pmod{11}$，得 $-c \equiv 2 \implies c \equiv 9 \pmod{11}$。展开得
$$
g_1(X_1) = (X_1^2 + 3) + 9(X_1^2 - 2X_1) = 10X_1^2 - 18X_1 + 3 \equiv 10X_1^2 + 4X_1 + 3 \pmod{11}.
$$
核验：
- $g_1(0) = 3 = s_1(0)$，$g_1(1) = 10 + 4 + 3 = 17 \equiv 6$，$g_1(0) + g_1(1) = 9 = H$（成功骗过第 $1$ 轮）；
- $g_1(2) = 40 + 8 + 3 = 51 \equiv 7 = s_1(2)$（恰好在 $r_1 \in \{0, 2\}$ 时撞车）；
- 当 $r_1 = 3$ 时，$g_1(3) = 90 + 12 + 3 = 105 \equiv 6 \not\equiv 1 = s_1(3) \pmod{11}$，错误确实被传递进第 $2$ 轮！

此时 $P^*$ 必须在第 $2$ 轮继续伪造满足 $g_2(0) + g_2(1) = 6$ 且 $\deg(g_2) \le 1$ 的多项式（例如 $g_2(X_2) = s_2(X_2) + 5X_2 \equiv 4X_2 + 1 \pmod{11}$，仅在 $r_2 = 0$ 时撞车；在 $r_2 = 5$ 时 $g_2(5) = 21 \equiv 10 \neq 7 = g(3, 5)$ 被当场抓获）。因此该最优骗子的精确逃逸概率为
$$
\frac{2}{11} + \frac{9}{11} \cdot \frac{1}{11} = \frac{31}{121} \approx 25.62\% \le \frac{2 + 1}{11} = \frac{3}{11} \approx 27.27\%.
$$
:::
:::

:::exercise Q2（基础 · 严谨证明）：证明随机性缺席时的退化 $\mathsf{dIP} = \mathsf{NP}$
请完整重现（或独立严谨证明）：如果在 $\mathsf{IP}$ 的定义中移除验证者的随机带（允许证明者仍是算力无界且**可能随机化**的），且保持完备性 $\ge 2/3$ 与可靠性 $\le 1/3$，那么所得复杂性类 $\mathsf{dIP}$ 严格等于 $\mathsf{NP}$。特别地，请明确处理“若完备证明者使用了内部随机性”这一边界情况。

:::hint
不要假设完备证明者是确定性的！只需使用“$\Pr_P[\langle P, V \rangle(x) = 1] \ge 2/3 > 0$ 必然意味着至少存在一条让 $V$ 接受的确定性交互转录”，然后在反方向把接受转录硬编码成一个确定性作弊证明者 $P^*$，得出接受概率 $= 1 > 1/3$ 的矛盾。
:::

:::solution
见第 1.3 节命题证明；核心核验两点：
1. **$\mathsf{NP} \subseteq \mathsf{dIP}$**：让证明者一条消息发出 $\mathsf{NP}$ 见证串 $w$，确定性验证者运行 $V_{\mathsf{NP}}(x, w)$。完备性 $1 \ge 2/3$，可靠性 $0 \le 1/3$。
2. **$\mathsf{dIP} \subseteq \mathsf{NP}$**：设 $L \in \mathsf{dIP}$，确定性验证者 $V$ 至多交互 $t(n) = \operatorname{poly}(n)$ 轮。构造 $\mathsf{NP}$ 验证者 $V'(x, \tau)$，其中静态见证 $\tau = (m_1, \dots, m_t)$ 为证明者各轮消息列表（每条长度 $\operatorname{poly}(n)$）。$V'$ 从头模拟 $V$：第 $i$ 轮喂入 $m_i$ 并推进状态，接受当且仅当模拟结束时 $V$ 接受。显然 $V'$ 是确定性多项式时间算法。
   - **若 $x \in L$**：存在（可能随机化的）$P$ 使 $\Pr_\rho[\langle P_\rho, V \rangle(x) = 1] \ge 2/3 > 0$。因此至少存在某个固定随机带 $\rho_0$ 令确定性交互 $\langle P_{\rho_0}, V \rangle(x) = 1$。记该次运行中 $P_{\rho_0}$ 实际发出的全部消息序列为 $\tau_0 = (m_1, \dots, m_t)$，则 $V'(x, \tau_0) = 1$。
   - **若 $x \notin L$**：反证，假设存在某个 $\tau = (m_1, \dots, m_t)$ 使 $V'(x, \tau) = 1$。定义确定性证明者 $P^*$ 为：在第 $i$ 轮无视 $V$ 的提问、恒定发送 $m_i$。因 $V$ 完全确定，$V$ 的内部状态演化和全部提问与 $V'(x, \tau)$ 的模拟逐步完全一致，故 $\Pr[\langle P^*, V \rangle(x) = 1] = 1 > 1/3$，违背可靠性！
   综上 $L \in \mathsf{NP}$。
:::
:::

:::exercise Q3（进阶 · 代数核验）：线性化算子 $\mathcal{L}_{x_i}$ 的完整性质检验
给定 $\mathbb{F}_p$ 上的多元多项式 $f(x_1, \dots, x_n)$ 与线性化算子
$$
(\mathcal{L}_{x_i} f)(x_1, \dots, x_n) = (1 - x_i) f(x_1, \dots, 0, \dots, x_n) + x_i f(x_1, \dots, 1, \dots, x_n).
$$
1. 证明：对任意 $b \in \{0, 1\}^n$，$(\mathcal{L}_{x_i} f)(b) = f(b)$。
2. 证明：$\deg_{x_i}(\mathcal{L}_{x_i} f) \le 1$。
3. 证明：对任意 $j \neq i$，$\deg_{x_j}(\mathcal{L}_{x_i} f) \le \deg_{x_j}(f)$；并构造一个具体例子表明不等号可以**严格成立**（即其它变量的度数可能下降）。
4. （附加）验证两个不同变量的线性化算子是否可交换：$\mathcal{L}_{x_i} \mathcal{L}_{x_j} f \stackrel{?}{=} \mathcal{L}_{x_j} \mathcal{L}_{x_i} f$（$i \neq j$）。

:::hint
第 3 题要构造严格下降的例子，只需让 $f$ 在 $x_i = 0$ 与 $x_i = 1$ 时同时把含 $x_j$ 高次幂的项消掉——想想因子 $x_i(x_i - 1)$！
:::

:::solution
1. 设 $b = (b_1, \dots, b_n) \in \{0, 1\}^n$。若 $b_i = 0$，则 $(\mathcal{L}_{x_i} f)(b) = (1 - 0) f(b_1, \dots, 0, \dots, b_n) + 0 = f(b)$；若 $b_i = 1$，则 $(\mathcal{L}_{x_i} f)(b) = 0 + 1 \cdot f(b_1, \dots, 1, \dots, b_n) = f(b)$。（甚至当 $x_j$ 取任意域元素而仅 $x_i \in \{0,1\}$ 时依然成立。）
2. 记 $A = f(\dots, 0, \dots)$ 与 $B = f(\dots, 1, \dots)$，二者均不含有变量 $x_i$。于是 $\mathcal{L}_{x_i} f = A + (B - A) x_i$，显然 $x_i$ 的最高次幂至多为 $1$，即 $\deg_{x_i}(\mathcal{L}_{x_i} f) \le 1$。
3. 把 $f$ 写成单项式之和 $\sum_e c_e \prod_{\ell=1}^n x_\ell^{e_\ell}$。将 $x_i$ 设为常数 $a \in \{0, 1\}$ 后，每个单项式变为 $(c_e a^{e_i}) \prod_{\ell \neq i} x_\ell^{e_\ell}$（合并同类项后只会抵消系数、不会产生新指数），故 $\deg_{x_j}(A) \le \deg_{x_j}(f)$ 且 $\deg_{x_j}(B) \le \deg_{x_j}(f)$。因 $(1 - x_i)$ 与 $x_i$ 不含 $x_j$，两项相加后 $\deg_{x_j}(\mathcal{L}_{x_i} f) \le \max(\deg_{x_j}(A), \deg_{x_j}(B)) \le \deg_{x_j}(f)$。
   - **严格下降反例**：取 $f(x_1, x_2) = x_1(x_1 - 1) x_2^3$，有 $\deg_{x_2}(f) = 3$。但 $f(0, x_2) = 0$ 且 $f(1, x_2) = 0$，故 $(\mathcal{L}_{x_1} f)(x_1, x_2) \equiv 0$，关于 $x_2$ 的度数骤降为零多项式度数！
4. **可交换**。设 $i \neq j$，直接展开：
   $$
   (\mathcal{L}_{x_i}\mathcal{L}_{x_j} f) = \sum_{a \in \{0,1\}} (1-x_i)^{1-a} x_i^a \sum_{c \in \{0,1\}} (1-x_j)^{1-c} x_j^c\, f(\dots, x_i=a, \dots, x_j=c, \dots).
   $$
   按有限和交换求和顺序即得 $(\mathcal{L}_{x_j}\mathcal{L}_{x_i} f)$。因此 $\mathcal{L}_{x_1}\cdots\mathcal{L}_{x_n} f$ 无关乎算子顺序，正是 $f|_{\{0,1\}^n}$ 的唯一多线性延拓！
:::
:::

:::exercise Q4（进阶 · 不可近似归约）：Håstad $7/8$ 阈值与随机赋值对比
1. 证明：对于任意 `MAX-E3-SAT` 实例 $\phi$（共 $m$ 条子句，每条子句恰好包含 $3$ 个**互异**变量的文字），独立均匀随机赋值在期望意义下能满足 $\frac{7}{8} m$ 条子句，从而构成一个期望 $\frac{7}{8}$-近似算法（简要说明为何还能去随机化）。
2. 利用 Håstad（2001）定理严谨证明：对任意固定常数 $\varepsilon > 0$，若存在多项式时间算法能将 `MAX-E3-SAT` 近似到因子 $\frac{7}{8} + \varepsilon$，则会推出 $\mathsf{P} = \mathsf{NP}$。

:::hint
第 1 问使用期望线性性；注意必须强调每条子句的 $3$ 个变量互不相同，否则失败概率不一定是 $(1/2)^3$。第 2 问调用 Håstad 定理时把间隙参数设为 $\varepsilon' = \varepsilon / 2$，留出严格不等号的空间！
:::

:::solution
1. **随机赋值期望 $\frac{7}{8}$**：对每个变量独立均匀随机地取 $0$ 或 $1$（各概率 $1/2$）。任取一条子句 $C_j = (\ell_1 \lor \ell_2 \lor \ell_3)$。因三个文字对应的底层变量**彼此互异**，它们取值为假的事件相互独立，各发生概率均为 $1/2$。故
   $$
   \Pr[C_j \text{ 被满足}] = 1 - \Pr[\ell_1 = \ell_2 = \ell_3 = 0] = 1 - \left(\frac{1}{2}\right)^3 = \frac{7}{8}.
   $$
   定义指示随机变量 $I_j = \mathbb{1}[C_j \text{ 被满足}]$，由期望线性性（不要求子句之间独立！），
   $$
   \mathbb{E}\left[\sum_{j=1}^m I_j\right] = \sum_{j=1}^m \mathbb{E}[I_j] = \frac{7}{8} m \ge \frac{7}{8} \operatorname{OPT}(\phi).
   $$
   （通过**条件期望法 method of conditional expectations**：按顺序依次决定 $x_1, \dots, x_n$，每次计算“给定当前前缀赋值时剩余随机变量令满足子句数的期望”——因每条子句仅含 $3$ 个变量，该精确条件期望可在 $O(m)$ 时间内算出——并贪心选择期望不降的那一支，即可确定性地在多项式时间内找到满足至少 $\lceil \frac{7}{8} m \rceil$ 条子句的赋值！）

2. **反证 $\mathsf{P} = \mathsf{NP}$**：固定任意 $\varepsilon > 0$，假设存在多项式时间算法 $\mathcal{A}$ 能对任意 `MAX-E3-SAT` 实例 $\phi$ 输出满足至少 $(\frac{7}{8} + \varepsilon)\operatorname{OPT}(\phi)$ 条子句的赋值。取 $\varepsilon' := \varepsilon / 2 > 0$。由 Håstad 定理，存在多项式时间归约 $R$，将任意 $\mathsf{SAT}$ 实例 $x$ 映射为含 $m = \operatorname{poly}(|x|)$ 条子句的 `MAX-E3-SAT` 实例 $\phi_x$，满足：
   - $x \in \mathsf{SAT} \implies \operatorname{OPT}(\phi_x) = m$；
   - $x \notin \mathsf{SAT} \implies \operatorname{OPT}(\phi_x) \le (\frac{7}{8} + \frac{\varepsilon}{2}) m$。

   构造判定 $\mathsf{SAT}$ 的算法如下：给定 $x$，先计算 $\phi_x = R(x)$，再运行 $\mathcal{A}(\phi_x)$ 统计其输出赋值满足的子句数 $v$，当且仅当 $v > (\frac{7}{8} + \frac{\varepsilon}{2}) m$ 时接受。
   - 若 $x \in \mathsf{SAT}$，则 $v \ge (\frac{7}{8} + \varepsilon)\operatorname{OPT}(\phi_x) = (\frac{7}{8} + \varepsilon) m > (\frac{7}{8} + \frac{\varepsilon}{2}) m$，必定接受；
   - 若 $x \notin \mathsf{SAT}$，则 $v \le \operatorname{OPT}(\phi_x) \le (\frac{7}{8} + \frac{\varepsilon}{2}) m$，必定拒绝。

   因 $R$ 与 $\mathcal{A}$ 均运行在多项式时间，故 $\mathsf{SAT} \in \mathsf{P}$，从而 $\mathsf{P} = \mathsf{NP}$！
:::
:::

:::exercise Q5（综合 · 可扩展监督协议设计）：长度 $2^k$ 确定性轨迹的二分查找辩论
设确定性状态转移函数 $F$ 可在多项式时间 $T_F$ 内计算，计算轨迹为 $s_0, s_1, \dots, s_{2^k}$，其中 $s_{t+1} = F(s_t)$ 且真实起点 $s_0^{\text{true}}$ 公开已知。现有两名辩手 Alice 与 Bob，对终点各执一词：$a_{2^k} \neq b_{2^k}$（约定 $a_0 = b_0 = s_0^{\text{true}}$），且已知**至少有一名辩手是诚实的**（始终报出真实轨迹状态 $s_t^{\text{true}}$）。
1. 设计一个共 $k$ 轮的确定性“二分查找辩论”协议，使弱裁判最终只需计算**一次** $F$ 即可精准淘汰撒谎者（并写出 $k = 2$、长度 $4$ 时的具体走步示例）。
2. 用循环不变量严格证明：诚实辩手必胜（概率为 $1$），不管对手如何撒谎。
3. 分别计算弱裁判与诚实辩手的计算复杂度，并说明这如何精准揭示原始 AI Safety via Debate 的算力瓶颈。

:::hint
维护区间 $[\ell, r]$（初始 $[0, 2^k]$）上的双边不变量：“左端点两人一致（$a_\ell = b_\ell$），右端点两人分歧（$a_r \neq b_r$）”，每轮查询中点 $m = (\ell + r) / 2$ 并保持不变量减半区间长度。
:::

:::solution
**1. 协议设计（共 $k$ 轮）**：
初始化区间 $[\ell, r] \leftarrow [0, 2^k]$（此时已知 $a_0 = b_0 = s_0^{\text{true}}$ 且 $a_{2^k} \neq b_{2^k}$）。
- 第 $j$ 轮（$j = 1, 2, \dots, k$）：令整数中点 $m := (\ell + r) / 2$。
  - Alice 与 Bob 分别提交各自声称的第 $m$ 步状态 $a_m$ 与 $b_m$（即使顺序提交、让后者看到前者也完全安全）。
  - 若 $a_m = b_m$，更新 $[\ell, r] \leftarrow [m, r]$；
  - 若 $a_m \neq b_m$，更新 $[\ell, r] \leftarrow [\ell, m]$。
- **裁判终审（$k$ 轮后 $r - \ell = 1$）**：记最终区间为 $[t^*, t^* + 1]$。裁判自己仅执行**一次**单步转移运算 $z := F(a_{t^*})$：
  - 若 $a_{t^*+1} = z$ 且 $b_{t^*+1} \neq z$，判 Alice 胜；
  - 若 $b_{t^*+1} = z$ 且 $a_{t^*+1} \neq z$，判 Bob 胜（否则双方皆判负）。

*具体示例（$k = 2$，轨迹 $s_0 \to s_1 \to s_2 \to s_3 \to s_4$）*：设真实轨迹为 $0 \to 1 \to 2 \to 3 \to 4$（$F(s) = s + 1$）。诚实的 Alice 报 $a_4 = 4$，撒谎的 Bob 在第 $3$ 步篡改，报 $b_4 = 9$。
- 第 $1$ 轮（$[0, 4]$，中点 $m = 2$）：Alice 报 $a_2 = 2$，Bob 若也报 $b_2 = 2$，双方一致，区间缩至 $[2, 4]$；
- 第 $2$ 轮（$[2, 4]$，中点 $m = 3$）：Alice 报 $a_3 = 3$，Bob 报 $b_3 = 8 \neq 3$，双方分歧，区间缩至 $[2, 3]$；
- 裁判验算 $F(2) = 3 = a_3 \neq 8 = b_3$，**判 Alice 胜！**（即使 Bob 在第 $2$ 轮谎称 $b_3 = 3$，区间将缩至 $[3, 4]$，裁判验算 $F(3) = 4 = a_4 \neq 9 = b_4$，Alice 依然稳赢！）

**2. 正确性证明（循环不变量）**：
不失一般性设 Alice 诚实，即对所有 $t$ 都有 $a_t = s_t^{\text{true}}$（Bob 诚实时完全对称）。验证不变量：“第 $j$ 轮开始时，区间长度 $r - \ell = 2^{k-j+1}$，且 $a_\ell = b_\ell$、$a_r \neq b_r$。”
- **初始（$j = 1$）**：$r - \ell = 2^k$，$a_0 = b_0 = s_0^{\text{true}}$ 且 $a_{2^k} \neq b_{2^k}$，成立。
- **保持**：因 $r - \ell$ 为偶数，中点 $m$ 为整数且两半区间长度均为 $2^{k-j}$。若 $a_m = b_m$，则新区间 $[m, r]$ 满足左端相等、右端仍不等；若 $a_m \neq b_m$，则新区间 $[\ell, m]$ 满足左端仍相等、右端不等。
- **终止与必胜**：$k$ 轮后长度减至 $2^0 = 1$，得 $[t^*, t^* + 1]$ 满足 $a_{t^*} = b_{t^*}$ 且 $a_{t^*+1} \neq b_{t^*+1}$。因 Alice 诚实，必有 $a_{t^*} = s_{t^*}^{\text{true}}$ 及 $a_{t^*+1} = s_{t^*+1}^{\text{true}} = F(s_{t^*}^{\text{true}}) = F(a_{t^*}) = z$，同时 $b_{t^*+1} \neq a_{t^*+1} = z$。故无论 Bob 采取何种策略，裁判**必定以概率 $1$ 判 Alice 胜！**

**3. 算力分析与 AI 安全启示**：
- **弱裁判复杂度**：仅进行 $k = \log_2 T$ 轮状态比对与 $1$ 次 $F$ 调用，总时间 $O(k |s| + T_F)$，相对完整回放 $T = 2^k$ 实现了**指数级压缩**。
- **诚实辩手复杂度**：为了准确回答中点 $m = 2^{k-1}, \dots$ 的状态查询，诚实辩手必须把确定性计算真正推进到第 $\Theta(2^k)$ 步，耗时 $\Theta(T \cdot T_F)$——**关于参数 $k$ 是指数级的！**
- **映射启示**：这个玩具协议精准浓缩了原始 Debate 的优势与死穴：弱裁判确实只用看一步就能辨真伪，但**一旦把问题放宽到超长计算轨迹甚至非确定性的 $\mathsf{TQBF}$ 博弈，诚实辩手自己就会因为算力爆炸而被迫弃权**。这正是为什么 AI 安全社区不得不引入基于 GKR 精神的**双高效辩论（Doubly-Efficient Debate）**——目标不再只是“压低裁判算力”，而是同时确保“**诚实辩手的多项式算力足以碾压欺骗者的指数算力**”。
:::
:::

:::exercise Q6（2026 前沿 · 概念与归约）：唯一博弈的双射性与无条件 `MAX-CUT` 硬度
1. 请用**一句话**严格解释：在唯一博弈约束 $\pi_e(\sigma(u)) = \sigma(v)$ 中，为什么 $\pi_e : [q] \to [q]$ 的**双射性**是关键？如果去掉双射性、放宽为任意二元谓词 $R_e \subseteq [q] \times [q]$，该问题会退化成什么经典问题（它与 UGC 有何本质差异）？
2. 结合第 4.3 节的 KKMO（2007）条件定理与 2026 年 10 月的 UGC 证明进展（🟣，Family 102 + Moshkovitz TR26-353），严格说明：如果该 UGC 证明最终通过全面人工同行评审，为何会直接推出 `MAX-CUT` 优于 $\alpha_{\mathrm{GW}} \approx 0.87856$ 的近似是**无条件 $\mathsf{NP}$-困难**（并在 $\mathsf{P} \neq \mathsf{NP}$ 下排除相应的多项式时间近似算法）？

:::hint
第 1 问紧扣“单值双向锁死（$\pi_e$ 与 $\pi_e^{-1}$ 均唯一确定邻居标签）”与一般 **Label Cover / 2-CSP** 的对比——别忘了一般 2-CSP 的间隙 $\mathsf{NP}$-硬度早就无需 UGC 而无条件成立！第 2 问用标准的假言推理（modus ponens）区分“$\mathsf{NP}$-hardness 本身”与“需要 $\mathsf{P} \neq \mathsf{NP}$ 才能推出不存在多项式时间算法”。
:::

:::solution
**1. 双射性的关键作用**：双射性确保了约束在两个方向上都具有**单值可逆的唯一锁死效应**——一旦固定任一端点的标签，另一端点的唯一合法标签（$\pi_e(\sigma(u))$ 或 $\pi_e^{-1}(\sigma(v))$）即刻确定（既使 $\varepsilon = 0$ 时可在 $\mathsf{P}$ 内判定，又赋予基础 SDP 松弛以极其紧致的对称结构，使其能充当全 CSP 的万能转换器）。如果去掉双射性、允许任意二元关系 $R_e \subseteq [q] \times [q]$，它就会直接退化为普通的 **2-CSP（亦即一般的多对多 Label Cover / 投影标签覆盖）**：这类普通 2-CSP 的常数间隙 $\mathsf{NP}$-硬度早已由 $\mathsf{PCP}$ 定理与并行重复定理无条件确立，却因丧失了双射唯一性而**无法**导出 KKMO 或 Raghavendra 那样的紧 SDP 最优近似阈值。

**2. 为何会令 `MAX-CUT` 优于 $0.87856$ 成为无条件 $\mathsf{NP}$-困难**：
- **经典条件蕴含（🟢）**：KKMO（Khot–Kindler–Mossel–O'Donnell, 2007）早已严格证明了蕴含式——“若 UGC 成立，则对任意固定常数 $\varepsilon > 0$，区分 `MAX-CUT` 的对应间隙实例（从而计算 `MAX-CUT` 的 $(\alpha_{\mathrm{GW}} + \varepsilon)$-近似，其中 $\alpha_{\mathrm{GW}} = \min_{0 < \theta \le \pi} \frac{2\theta}{\pi(1 - \cos\theta)} \approx 0.87856$）是 $\mathsf{NP}$-困难的。”
- **卸下前提（假言推理）**：一旦 2026 年 10 月的 UGC 证明（🟣，`openai/math` Family 102 与 Moshkovitz ECCC TR26-353）通过全面人工同行评审与规范对齐审计，成为无条件定理，则蕴含式的前提被满足，上述结论立刻从“条件定理”跃升为**无条件 $\mathsf{NP}$-hardness 定理**（注：Family 102 亦同时报告了直接面向 `MAX-CUT` 的 $\mathsf{NP}$-hardness 归约）。
- **排除多项式时间算法**：需注意“$\mathsf{NP}$-困难”本身不依赖 $\mathsf{P} \neq \mathsf{NP}$；再结合假设 $\mathsf{P} \neq \mathsf{NP}$，立即推出**不存在**任何多项式时间算法能为 `MAX-CUT` 实现优于 $0.87856$（即 $\alpha_{\mathrm{GW}} + \varepsilon$，对任何 $\varepsilon > 0$）的近似比——Goemans–Williamson（1995）半定规划算法由此成为无条件的理论极限。
:::
:::
