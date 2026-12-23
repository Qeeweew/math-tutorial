经典复杂性教材通常把布尔电路（Boolean Circuits）塞在学期后半段的“非一致模型”选修章里；但在 GPU 与大模型主导的 AI 时代，它才是最贴近真实硬件与神经网络架构的第一性计算模型。一次固定层数的 Transformer 前向传播，并不是一台在磁带上逐格移动的串行图灵机，而是一张在数万个并行核心上同时求值的**常数深度阈值电路**；而思维链（Chain-of-Thought, CoT）的本质，正是用**串行生成步数换取电路深度**。本章将从 $\mathsf{P/poly}$、Shannon 计数下界和并行深度层级 $\mathsf{AC}^0 / \mathsf{TC}^0 / \mathsf{NC}^1 / \mathsf{P}$ 出发，完整、零跳步地证明电路下界经典承重墙 **Razborov–Smolensky 定理**，再把整套工具直接映射到 Transformer、SSM（S4/Mamba）、MPC 并行等价性与 CoT 表达力定理群。

## 1. 为什么在 AI 时代把电路复杂性提到第 2 章？

在上一章（Module 1）中，为了证明电路版 Cook–Levin 定理，我们已经把图灵机的整张时空轨迹摊平成了一张静态有向无环图（DAG）。现在把视角彻底倒过来：不要再问“算法跑多少步图灵机时间”，而是问两个更贴近深度学习系统的问题：

1. **参数（权重）在计算模型中扮演什么角色？** 训练完成后，神经网络权重 $\theta$ 被固化在显存里，面对同一长度区间内的**任意**输入 $x$ 都复用同一份电路拓扑与参数。在复杂性理论中，这种“为每个输入长度 $n$ 提前准备好一份独立线路/建议串”的模型，叫作**非一致计算（Non-uniform Computation）**。
2. **层数（Depth）和宽度（Width）分别对应什么硬件代价？** 一块 GPU 可以在一个时钟窗口内并行计算数百万个矩阵乘加单元（大宽度），但每一层的输出必须等上一层算完才能继续传播（串行深度）。因此，**电路深度**直接刻画了“不可并行化的最长依赖链”，而**电路规模**刻画了总算力与参数量。

:::ai-bridge 神经网络与布尔电路：严格映射 vs 启发式类比
- **启发式类比 / 工程视角**：把训练好的大模型权重比作复杂性理论里的“建议串（Advice String）”。严格来说，固定参数量的单一模型权重 $\theta$ 并不会随输入长度 $n$ 无限增长；只有当把“针对不同任务规模 $n$ 分别训练规模为 $\operatorname{poly}(n)$ 的模型家族 $\{\theta_n\}$”视为一个整体时，才对应 $\mathsf{P/poly}$ 的非一致设定。
- **严格证明的理论对应**：当限定数值精度（例如 $O(\log n)$ 位或 $O(1)$ 位）与固定层数时，Transformer 与对角线性 SSM 的**单次前向传播**可以被严格证明落入常数深度阈值电路类 $\mathsf{TC}^0$（甚至 $\mathsf{AC}^0$）之内；而加上 $\operatorname{poly}(n)$ 步自回归 CoT 后，模型能严格刻画 $\mathsf{P}$（或非一致版本 $\mathsf{P/poly}$）。第 5 节会逐一给出精确前提。
:::

## 2. 布尔电路、一致性与非一致类 $\mathsf{P/poly}$

### 2.1 形式定义：电路族、规模、深度与 $\mathsf{P/poly}$

一个布尔电路把输入比特流送入一张没有环的逻辑门网络，从底向上逐层求值，最终从指定输出门读出 $0$ 或 $1$。

:::definition 布尔电路、规模、深度与电路族
固定一个**门基（Basis）** $\mathcal{B}$（集合中的每个元素是一个布尔函数）。对于整数 $n \ge 1$，一个 $n$ 输入**布尔电路（Boolean Circuit）** $C_n$ 是一个有限有向无环图（DAG），满足：
- 有 $n$ 个入度为 $0$ 的**输入节点**，分别标记为变量 $x_1, \dots, x_n$；
- 其余节点称为**内部门（Internal Gates）**，每个门标记为 $\mathcal{B}$ 中的某个布尔函数（例如 $\mathsf{AND}, \mathsf{OR}, \mathsf{NOT}$，以及可选的常数门 $0, 1$），其输入连线数称为**扇入（Fan-in）**；
- 指定一个节点作为**输出节点**。给定 $x \in \{0,1\}^n$，按拓扑顺序计算每个节点的值，输出节点的值记作 $C_n(x) \in \{0,1\}$。

若允许的门基中每个门的扇入至多为 $2$（典型为标准基 $\{\mathsf{AND}_2, \mathsf{OR}_2, \mathsf{NOT}\}$ 及常数 $0,1$），称为**有界扇入（Bounded Fan-in）**电路；若 $\mathsf{AND}, \mathsf{OR}$ 等门可以接收任意多个输入，称为**无界扇入（Unbounded Fan-in）**电路。

- **规模（Size）** $s(C_n)$：默认指内部门个数（对于有界扇入 $2$ 的电路，连线总数至多 $2s(C_n)$，计门数与计连线数仅差常数倍；对于无界扇入电路，计门数与计连线数在多项式规模下等价，但在精确指数下界中我们会在证明里明确声明所计对象）。
- **深度（Depth）** $d(C_n)$：从任意输入节点到输出节点的最长有向路径所包含的边数（即串行经过的最多门层数）。

一个语言 $L \subseteq \{0,1\}^*$ 由**电路族（Circuit Family）** $\{C_n\}_{n \ge 0}$ **判定**，是指对每个 $n \ge 0$ 和每个 $x \in \{0,1\}^n$，都有 $C_n(x) = 1 \iff x \in L$（$n=0$ 时 $C_0$ 为常数门判定空串 $\varepsilon \in L$）。
:::

由于单个电路 $C_n$ 只能处理固定长度 $n$ 的输入，要判定包含任意长度字符串的语言 $L \subseteq \{0,1\}^*$，必须使用无穷序列 $\{C_n\}_{n \ge 0}$。这就立刻引出两个关键问题：**电路族的大小如何随 $n$ 增长**，以及**谁来构造第 $n$ 个电路 $C_n$**？

:::definition 非一致类 $\mathsf{P/poly}$ 与建议串视角
**$\mathsf{P/poly}$** 是所有存在多项式 $p(n)$ 和有界扇入电路族 $\{C_n\}_{n \ge 0}$、满足 $s(C_n) \le p(n)$ 且判定 $L$ 的语言类。

等价地，$L \in \mathsf{P/poly}$ 当且仅当存在多项式时间确定性图灵机 $M$、多项式 $q(n)$ 以及一列只依赖输入长度 $n$ 的**建议串（Advice Strings）** $\{\alpha_n\}_{n \ge 0}$（其中 $\alpha_n \in \{0,1\}^{q(n)}$），使得对所有 $n \ge 0$ 和所有 $x \in \{0,1\}^n$：
$$
x \in L \iff M(x, \alpha_n) = 1.
$$
:::

:::proof 两种定义的等价性
- **电路 $\Rightarrow$ 建议串**：给定规模 $\le p(n)$ 的电路族 $\{C_n\}$，把 $C_n$ 的拓扑结构与门类型编码为二进制串 $\alpha_n = \langle C_n \rangle$，其长度约为 $O(p(n) \log p(n)) = \operatorname{poly}(n)$。图灵机 $M$ 读入 $(x, \alpha_n)$ 后，按拓扑顺序逐门模拟求值，耗时 $\operatorname{poly}(n)$。
- **建议串 $\Rightarrow$ 电路**：给定带建议串的多项式时间图灵机 $M(x, \alpha_n)$，对每个固定 $n$，利用下一小节定理 2.2 的轨迹构造，把 $M$ 在总输入 $(x, \alpha_n)$ 上运行 $T(n) = \operatorname{poly}(n)$ 步的轨迹展开成规模 $O(T(n)^2)$ 的电路；再把建议串 $\alpha_n$ 的每一位**硬连线**为常数门 $0$ 或 $1$，即得到只接收 $x$ 且规模为 $\operatorname{poly}(n)$ 的电路 $C_n$。
:::

现在来区分“谁来生成 $C_n$”——即**一致性（Uniformity）**：

- **非一致（Non-uniform）**：对 $\{C_n\}$ 的构造算法不做任何要求；即使不存在任何图灵机能从 $n$ 计算出 $\langle C_n \rangle$，也算合法电路族。$\mathsf{P/poly}$ 默认是非一致的。
- **$\mathsf{P}$-一致（$\mathsf{P}$-uniform）**：存在多项式时间图灵机，输入 $1^n$ 输出 $\langle C_n \rangle$。此时 $\mathsf{P}$-一致的 $\mathsf{P/poly}$ 恰好退化为 $\mathsf{P}$（因为可以先算出 $C_n$，再在多项式时间内模拟求值）。
- **$\mathsf{L}$-一致（Logspace-uniform）**：存在仅用 $O(\log n)$ 工作空间的图灵机，输入 $1^n$ 输出 $\langle C_n \rangle$。
- **$\mathsf{DLOGTIME}$-一致（Direct-Connection Uniformity）**：在研究 $\mathsf{AC}^0, \mathsf{TC}^0, \mathsf{NC}^1$ 等比 $\mathsf{L}$ 还弱的类时，用 $\mathsf{L}$-一致甚至会“太强”而掩盖类本身的能力（Barrington–Immerman–Straubing, 1990）。因此通常要求一个拥有输入随机访问权限、运行时间仅 $O(\log n)$ 的确定性图灵机，能在给定 $(n, g, h, t)$（其中 $n$ 与门编号 $g, h$ 均以二进制编码，长度 $O(\log n)$）时判定：“在电路 $C_n$ 中，门 $g$ 的类型是否为 $t$，且门 $h$ 是否是门 $g$ 的输入（直接连线语言 $L_{\mathrm{DC}}$）”。

### 2.2 $\mathsf{P} \subseteq \mathsf{P/poly}$：重用电路版 Cook–Levin 轨迹

每个多项式时间算法都可以被“编译”成一张多项式规模的布尔电路。这正是把串行图灵机翻译成静态硬件线路的经典定理。

:::theorem $\mathsf{P} \subseteq \mathsf{P/poly}$
每个在 $\mathsf{P}$ 中的语言 $L$ 都存在规模为 $O(T(n)^2)$、深度为 $O(T(n))$ 的有界扇入布尔电路族（其中 $T(n) = \operatorname{poly}(n)$ 是判定 $L$ 的单带图灵机时间上界）。特别地，$\mathsf{P} \subseteq \mathsf{P/poly}$。
:::

:::proof 轨迹表格展开（复用 M1 电路版 Cook–Levin 构造）
设 $L \in \mathsf{P}$ 由单带确定性图灵机 $M = (Q, \Sigma, \Gamma, \delta, q_0, q_{\mathrm{acc}}, q_{\mathrm{rej}})$ 在时间 $T(n) = \operatorname{poly}(n)$ 内判定（不失一般性设 $T(n) \ge n + 1$，并约定 $n=0$ 的情形直接由单个常数门硬连线处理，以下固定 $n \ge 1$）。做两个标准化约定（均不改变时间阶）：
1. **半无限带与左哨兵**：纸带格子编号为 $0, 1, 2, \dots$，第 $0$ 格永久存放左端哨兵 $\triangleright \notin \Sigma$（转移函数遇到 $\triangleright$ 时必定向右移回，读写头不会跌破 $0$ 号格）；初始时刻 $t=0$ 时，读写头位于第 $1$ 格、状态为 $q_0$，输入 $x_1 \dots x_n$ 写在 $1 \dots n$ 格，其余格子为空白符 $\sqcup$。
2. **停机状态自环**：一旦进入 $q_{\mathrm{acc}}$ 或 $q_{\mathrm{rej}}$，此后每步均保持原状态、不改写字符、读写头原地不动。这样 $x \in L$ 当且仅当第 $T(n)$ 步处于状态 $q_{\mathrm{acc}}$。

由于读写头从第 $1$ 格出发、每步至多右移 $1$ 格，在 $t \in \{0, 1, \dots, T(n)\}$ 内读写头只可能访问格子 $j \in \{0, 1, \dots, T(n)+1\}$。定义扩展字母表
$$
\widetilde{\Gamma} = \Gamma \cup (Q \times \Gamma),
$$
其大小 $K = |\Gamma| + |Q||\Gamma|$ 是只依赖机器 $M$、与输入长度 $n$ 无关的**常数**。用 $r = \lceil \log_2 K \rceil = O(1)$ 个布尔比特编码 $\widetilde{\Gamma}$ 中的每个符号，并在 $(T(n)+1) \times (T(n)+2)$ 的二维表格中，用表格元 $(t, j)$ 表示时刻 $t$ 第 $j$ 格的内容：若读写头不在第 $j$ 格，则记录该格字符 $a \in \Gamma$；若读写头正好在第 $j$ 格且状态为 $q$，则记录二元组 $(q, a) \in Q \times \Gamma$。

**关键局部性（3 格窗口规则）**：对于任意 $t \in \{1, \dots, T(n)\}$ 和任意 $j \in \{0, \dots, T(n)+1\}$，时刻 $t$ 第 $j$ 格的内容**完全由**时刻 $t-1$ 的三个相邻格子 $(t-1, j-1), (t-1, j), (t-1, j+1)$ 决定（对越界邻居 $j=-1$ 与 $j=T(n)+2$，统一代入常数符号 $\sqcup$，因为它永远不含读写头）。逐一检查单步转移可能发生的全部情况：
- 若 $(t-1, j-1) = (q, a)$ 且 $\delta(q, a) = (q', b, R)$，则读写头从左侧进入第 $j$ 格，故 $(t, j) = (q', c)$（其中 $c$ 是 $(t-1, j)$ 的原字符）；
- 若 $(t-1, j+1) = (q, a)$ 且 $\delta(q, a) = (q', b, L)$，则读写头从右侧进入第 $j$ 格，故 $(t, j) = (q', c)$；
- 若 $(t-1, j) = (q, a)$ 且 $\delta(q, a) = (q', b, D)$，则若 $D = S$（原地不动）有 $(t, j) = (q', b)$，否则读写头离开，有 $(t, j) = b$；
- 否则，读写头既不在第 $j$ 格也不进入第 $j$ 格，$(t, j) = (t-1, j)$。

因为图灵机只有一个读写头，上述三种读写头事件互斥，因此存在一个**与 $n, t, j$ 均无关**的局部转移函数 $\Phi : \widetilde{\Gamma}^3 \to \widetilde{\Gamma}$。该函数在比特级映射 $\{0,1\}^{3r} \to \{0,1\}^r$ 上只有有限张真值表（$2^{3r}$ 行），因此可以用一个规模与深度均为 $O(1)$ 的有界扇入布尔小电路实现（其具体大小只依赖机器 $M$，与 $n$ 无关）。

**组装整张电路 $C_n$**：
- **第 $0$ 行（输入层）**：第 $0$ 格硬连线为 $\triangleright$；第 $1$ 格用 $O(1)$ 个门将 $x_1$ 映射为 $(q_0, x_1)$；第 $2, \dots, n$ 格直接映射为 $x_j$；第 $n+1, \dots, T(n)+1$ 格硬连线为 $\sqcup$。总规模 $O(T(n))$，深度 $O(1)$。
- **第 $1$ 至 $T(n)$ 行**：对每个 $(t, j)$ 安放一份 $\Phi$ 的常数规模小电路，输入接自上一行的 $(t-1, j-1), (t-1, j), (t-1, j+1)$。总计 $T(n)(T(n)+2)$ 份小电路，总规模 $O(T(n)^2)$，深度每行增加 $O(1)$、累计 $O(T(n))$。
- **输出层**：检查第 $T(n)$ 行是否存在某个格子 $j \in \{0, \dots, T(n)+1\}$ 存放了 $(q_{\mathrm{acc}}, a)$（对某个 $a \in \Gamma$）。每格检测需 $O(1)$ 个门，再用一棵平衡 $\mathsf{OR}_2$ 二叉树合并这 $T(n)+2$ 个布尔信号，耗费 $T(n)+1$ 个门、深度 $\lceil \log_2(T(n)+2) \rceil$。

累加三部分：总规模为 $O(T(n)^2) = \operatorname{poly}(n)$，总深度为 $O(T(n))$。而且整张电路结构高度规整，实际上还是 $\mathsf{P}$-一致（甚至 $\mathsf{L}$-一致 / $\mathsf{DLOGTIME}$-一致）的。
:::

:::insight 两个值得顺手记住的注记
1. 上述表格展开给出了 $O(T(n)^2)$ 规模。Pippenger 与 Fischer（1979）利用“不知情图灵机（Oblivious TM）”——其读写头移动轨迹与具体输入 $x$ 无关，只依赖长度 $n$——进一步把规模压缩到了 $O(T(n)\log T(n))$。
2. 观察深度：电路版 Cook–Levin 把“$T(n)$ 步串行时间”直接变成了“$O(T(n))$ 层深度”，宽度则是 $O(T(n))$。至于能否把**任意**多项式时间算法压缩到 $O(\operatorname{polylog} n)$ 深度，正是著名的开放问题 $\mathsf{P} \stackrel{?}{=} \mathsf{NC}$。
:::

### 2.3 $\mathsf{P/poly}$ 包含不可判定语言：存在小电路 $\neq$ 能训练出来

既然非一致电路族允许为每个 $n$ “凭空指定”一份线路，它到底能有多强大？答案令人警醒：它甚至能判定**任何图灵机都永远无法判定**的语言。

:::theorem $\mathsf{P/poly}$ 包含不可判定语言（故 $\mathsf{P} \subsetneq \mathsf{P/poly}$）
存在一个语言 $UH \subseteq \{0,1\}^*$，使得 $UH \in \mathsf{P/poly}$，但 $UH$ 是**不可判定（Undecidable）**的。
:::

:::proof 一元编码的停机语言 $UH$
建立所有确定性图灵机与正整数 $\mathbb{N}_{\ge 1}$ 之间的标准可计算枚举 $M_1, M_2, M_3, \dots$（例如：将任意二进制串 $w$ 前置一个 `1` 视为正整数 $n$ 的二进制表示；若 $w$ 是合法的图灵机编码，则 $M_n$ 为该图灵机，否则约定 $M_n$ 为永远原地空转不停机的平凡图灵机）。

定义**一元停机语言（Unary Halting Language）**：
$$
UH = \bigl\{\, 1^n : n \ge 1 \text{ 且图灵机 } M_n \text{ 在空输入 } \varepsilon \text{ 上停机} \,\bigr\}.
$$

**第一步：证明 $UH \in \mathsf{P/poly}$。** 对每个输入长度 $n \ge 0$，我们只需要构造一个电路 $C_n$：
- 若 $n = 0$，令 $C_0$ 为常数门 $0$（因为 $\varepsilon \notin UH$）。
- 若 $n \ge 1$ 且 $1^n \notin UH$，令 $C_n(x_1, \dots, x_n)$ 为单个常数门 $0$（规模 $1$）。
- 若 $n \ge 1$ 且 $1^n \in UH$，令 $C_n(x_1, \dots, x_n) = x_1 \wedge x_2 \wedge \dots \wedge x_n$（当 $n=1$ 时直接将 $x_1$ 作为输出节点，规模 $0$；当 $n \ge 2$ 时用 $n-1$ 个 $\mathsf{AND}_2$ 门搭成二叉树，规模 $n-1$）。

验证正确性：若 $1^n \notin UH$，长度 $n$ 的输入全不在 $UH$ 中，$C_n \equiv 0$ 正确；若 $1^n \in UH$，长度 $n$ 的输入里**唯有**全 $1$ 串 $1^n$ 属于 $UH$，$C_n(x) = \bigwedge_{i=1}^n x_i$ 恰在 $x = 1^n$ 时输出 $1$。对所有 $n$，都有 $s(C_n) \le n$，故 $UH \in \mathsf{P/poly}$（甚至每个长度只需要 $1$ 比特建议串 $\alpha_n = \mathbf{1}[1^n \in UH]$！）。

**第二步：证明 $UH$ 不可判定。** 假设存在判定 $UH$ 的图灵机 $D$。我们来构造判定经典停机问题 $H = \{(\langle M \rangle, w) : M(w) \text{ 停机}\}$ 的图灵机 $D'$：
1. 读入 $(\langle M \rangle, w)$；
2. 构造新图灵机 $M'$ 的编码 $\langle M' \rangle$：$M'$ 忽略自身输入，先在纸带上写下固定串 $w$，然后模拟 $M$ 在 $w$ 上的运行；
3. 计算 $M'$ 在枚举中的正整数编号 $n$（即解析二进制串 `1` + $\langle M' \rangle$ 得到整数 $n$）；
4. 在纸带上显式写出 $n$ 个连续的 `1`（即字符串 $1^n$），调用 $D(1^n)$ 并原样返回其结果。

根据构造，$M'(\varepsilon)$ 停机 $\iff M(w)$ 停机 $\iff 1^n \in UH \iff D(1^n)$ 接受。因此 $D'$ 判定了停机问题 $H$，与停机问题的不可判定性（见 M0 对角化证明）矛盾！

（严谨注记：第 4 步写出 $1^n$ 需要耗时 $O(n) = O(2^{|\langle M' \rangle|})$，这对“多项式时间归约”是非法的，但这里我们反证的是**可计算性 / 可判定性**，指数级有限时间完全合法！）
:::

:::warning 存在性 $\neq$ 可计算性 $\neq$ 可训练性
把刚才的论证再推进一步：上述构造其实表明**任何**一元语言 $L \subseteq \{1\}^*$ 都属于 $\mathsf{P/poly}$。一元语言共有 $2^{\aleph_0}$（不可数）个，而图灵机只有 $\aleph_0$（可数）台！这意味着在 $\mathsf{P/poly}$ 中，绝大多数语言连算法上都无法生成其电路族。对 AI 而言，这提醒我们永远把两件事分开：**“存在一组小网络权重能表达某函数”**（非一致存在性），与**“SGD 或任何多项式时间学习算法能从数据中找到它”**（一致可构建性 / 可学习性），两者之间隔着一道深渊。
:::

### 2.4 Shannon 计数定理（1949）：几乎所有函数都需要指数电路

既然 $\mathsf{P/poly}$ 强大到连停机问题都能“硬编码”进去，那反过来问：是不是**所有**布尔函数都有小电路？Shannon 在 1949 年用一个惊人初等的计数论证给出了否定答案——几乎每一个 $n$ 元布尔函数都需要指数规模的电路，多项式规模电路在函数宇宙中只是微不足道的尘埃。

:::theorem Shannon 计数定理（1949）
考虑所有 $n$ 元布尔函数 $f : \{0,1\}^n \to \{0,1\}$（共 $2^{2^n}$ 个），以及基于完整二元门基 $\mathcal{B}_2$（全部 $16$ 个二元函数 $g : \{0,1\}^2 \to \{0,1\}$，自动包含 $\mathsf{AND}_2, \mathsf{OR}_2, \mathsf{NOT}$ 及常数门 $0, 1$）的有界扇入电路。对于所有 $n \ge 18$，记 $s = \left\lfloor \frac{2^n}{10n} \right\rfloor$，则能由规模不超过 $s$ 的电路计算的 $n$ 元布尔函数总数 $N(s)$ 满足
$$
\frac{N(s)}{2^{2^n}} \le 2^{-2^n / 2}.
$$
换言之，随着 $n \to \infty$，占比至少为 $1 - 2^{-2^n/2}$ 的 $n$ 元布尔函数（几乎所有函数）都需要规模 $\Omega(2^n / n)$ 的布尔电路。
:::

:::proof 极小电路对称性消除 + 初等阶乘界（零跳步）
对每个 $t \ge 0$，记 $M(t)$ 为**极小电路规模恰好等于 $t$** 的 $n$ 元布尔函数个数，则 $N(s) = M(0) + \sum_{t=1}^s M(t)$。

- **当 $t = 0$ 时**：没有内部门，输出只能是某个输入变量 $x_i$，故 $M(0) \le n$。（若额外把常数 $0,1$ 视为免费输入终端而非 $\mathcal{B}_2$ 中的门，也不过是 $M(0) \le n + 2$，后文的不等式仍完全成立。）
- **当 $t \ge 1$ 时**：为每个 $M(t)$ 中的函数 $f$ 固定一个极小电路 $C_f$，它有 $n$ 个输入节点 $x_1, \dots, x_n$ 和 $t$ 个内部门，其输出节点必为某个内部门 $v_{\mathrm{out}}$（否则 $f$ 可由 $0$ 个门计算，与极小规模为 $t \ge 1$ 矛盾）。

**核心观察（消除自同构陷阱）**：在极小电路 $C_f$ 中，这 $t$ 个内部门计算出的布尔函数**两两互不相同**！证明只有两行：若两个不同门 $u \neq v$ 计算出完全相同的布尔函数，由于 $C_f$ 是 DAG，至少有一个方向不成祖先关系（不妨设 $u$ 不是 $v$ 的祖先，从而把 $u$ 的输入改接或删去 $u$ 不会影响 $v$）；把原本所有连自 $u$ 的出边全部改接到 $v$ 上（若 $u = v_{\mathrm{out}}$ 则改指定 $v$ 为输出），再删去门 $u$，得到规模 $t - 1$ 却仍计算 $f$ 的电路，与极小性矛盾！

现在将 $C_f$ 的非输出内部门（共 $t - 1$ 个）与标签集合 $\{1, \dots, t-1\}$ 建立任意双射 $\phi$，并固定 $\phi(v_{\mathrm{out}}) = t$，同时保持输入节点 $x_1, \dots, x_n$ 身份不变。这样的双射 $\phi$ 共有 $(t-1)!$ 个。每个 $\phi$ 都给出一条**有标签电路描述**
$$
D_f(\phi) = \bigl((\mathrm{type}_i,\, u_i,\, v_i)\bigr)_{i=1}^{t},
$$
其中 $\mathrm{type}_i \in \mathcal{B}_2$（$16$ 种选择）是标签为 $i$ 的门的类型，$u_i, v_i \in \{x_1, \dots, x_n, 1, \dots, t\}$（各 $n+t$ 种选择）是该门的有序双输入来源。检验单射性：
1. **同一函数 $f$ 的不同 $\phi_1 \neq \phi_2$**：必满足 $D_f(\phi_1) \neq D_f(\phi_2)$。否则由同一张有向无环图按拓扑顺序唯一求值，标签 $i$ 在图上计算的布尔函数应同时等于 $\mathrm{func}_{C_f}(\phi_1^{-1}(i))$ 与 $\mathrm{func}_{C_f}(\phi_2^{-1}(i))$；但极小电路的 $t$ 个门函数两两不同，这迫使 $\phi_1^{-1}(i) = \phi_2^{-1}(i)$ 对所有 $i$ 成立，矛盾！
2. **不同函数 $f_1 \neq f_2$**：对任意 $\phi_1, \phi_2$，有 $D_{f_1}(\phi_1) \neq D_{f_2}(\phi_2)$，因为标签 $t$（输出门）在两者中分别计算 $f_1$ 与 $f_2$。

因此，所有极小规模为 $t$ 的函数总共贡献了至少 $M(t) \cdot (t-1)!$ 条**互不相同**的有标签描述。而这类描述的总数（哪怕不剔除含环的非法图！）至多为 $\bigl(16(n+t)^2\bigr)^t$。于是：
$$
M(t) \le \frac{16^t (n+t)^{2t}}{(t-1)!} = \frac{t \cdot 16^t (n+t)^{2t}}{t!}.
$$

利用泰勒级数的单一项 $e^t = \sum_{k=0}^\infty \frac{t^k}{k!} \ge \frac{t^t}{t!}$，直接得初等下界 $t! \ge (t/e)^t$（无需调用 Stirling 公式！）。代入得：
$$
M(t) \le t \left(\frac{16 e (n+t)^2}{t}\right)^t.
$$

**验证 $s \ge n$ 与单调性**：先检查 $n = 10$ 时 $\frac{2^{10}}{10 \cdot 10^2} = \frac{1024}{1000} > 1$；而且对于 $n \ge 10$，数列 $a_n = \frac{2^n}{10n^2}$ 满足 $\frac{a_{n+1}}{a_n} = 2\left(\frac{n}{n+1}\right)^2 \ge 2\left(\frac{10}{11}\right)^2 = \frac{200}{121} > 1$，故对所有 $n \ge 10$ 都有 $s = \left\lfloor \frac{2^n}{10n} \right\rfloor \ge n$。

于是对所有 $1 \le t \le s$，都有 $n + t \le 2s$，从而
$$
M(t) \le t \left(\frac{64 e s^2}{t}\right)^t \le s \cdot \exp\!\left(g(t)\right), \qquad g(t) = t \ln\!\left(\frac{64 e s^2}{t}\right).
$$
对 $g(t)$ 求导：$g'(t) = \ln\!\left(\frac{64 e s^2}{t}\right) - 1 = \ln\!\left(\frac{64 s^2}{t}\right)$。当 $1 \le t \le s$ 时，$64 s^2 > s \ge t$，故 $g'(t) > 0$，$g(t)$ 在 $[1, s]$ 上严格递增，在 $t = s$ 处取得最大值 $s \ln(64 e s)$！因此对每个 $1 \le t \le s$ 都有 $M(t) \le s (64 e s)^s$。

汇总所有 $0 \le t \le s$（并用 $n \le s \le s^2$）：
$$
N(s) = M(0) + \sum_{t=1}^s M(t) \le n + s \cdot s (64 e s)^s \le 2 s^2 (64 e s)^s.
$$

**最后代入 $s = \left\lfloor \frac{2^n}{10n} \right\rfloor$（取 $n \ge 18$）**：数值核验 $64 e \approx 173.97 < 180 = 10 \cdot 18$，故对所有 $n \ge 18$ 都有
$$
64 e s \le \frac{64 e}{10n} \cdot 2^n < 2^n \implies \log_2(64 e s) < n.
$$
同时 $s < 2^n$ 给出 $\log_2 s < n$。两边取以 $2$ 为底的对数：
$$
\log_2 N(s) \le 1 + 2\log_2 s + s \log_2(64 e s) < 1 + 2n + \frac{2^n}{10n} \cdot n = \frac{2^n}{10} + 2n + 1.
$$
检查 $n \ge 18$ 时 $2n + 1 \le 0.4 \cdot 2^n$（$n=18$ 时左侧为 $37$，右侧为 $0.4 \times 262144 = 104857.6$，且右侧增长速率远超左侧），于是 $\log_2 N(s) < \frac{2^n}{2}$，即：
$$
\frac{N(s)}{2^{2^n}} \le \frac{2^{2^n / 2}}{2^{2^n}} = 2^{-2^n / 2}.
$$
证毕！
:::

:::insight 为什么要费劲除以 $(t-1)!$？
如果不除以 $(t-1)!$，上界 $16^t (2t)^{2t}$ 的对数约为 $2t \log_2 t \approx 2tn$，也能得到 $\Omega(2^n/n)$（例如 $s = \frac{2^n}{10n}$ 时对数约 $\frac{2^n}{5} < 2^n$）。但除以 $(t-1)!$ 恰好消掉了 $(2t)^t$ 里的一个 $t^t$ 因子，把 $\log_2 N(s)$ 压到约 $t \log_2 t \approx tn$——从而只要 $s \le (1-\varepsilon)\frac{2^n}{n}$ 就足以推出占比趋于 $0$。Lupanov（1958）进一步证明了匹配的上界 $(1+o(1))\frac{2^n}{n}$，说明 Shannon 下界连常数 $1$ 都是紧的！另外注意：**极小电路**技巧堵死了“两个对称子树互换导致标签描述重复、轨道大小不足 $s!$”的经典证明漏洞。
:::

### 2.5 Karp–Lipton 定理（1980）：堆参数规模能解 $\mathsf{NP}$-complete 吗？

Shannon 告诉我们随机函数没有多项式电路，但那不代表 $\mathsf{SAT}$ 这种结构化问题没有多项式电路。能不能通过“提前做无穷无尽的离线预训练，把解法压缩进多项式长度的模型权重/建议串 $\alpha_n$”，从而在固定多项式规模的前向传播里直接解掉 $\mathsf{NP}$-complete 问题？Karp–Lipton 定理给出了极具说服力的反面证据（这里仅陈述结论，证明留作进阶阅读）。

:::theorem Karp–Lipton 定理（1980，陈述）
如果 $\mathsf{NP} \subseteq \mathsf{P/poly}$，那么多项式层级（Polynomial Hierarchy）坍缩至第二层：
$$
\mathsf{PH} = \Sigma_2^p.
$$
（具体而言，$\Pi_2^p = \Sigma_2^p$，从而 $\Sigma_k^p = \Pi_k^p = \Sigma_2^p$ 对所有 $k \ge 2$ 成立。）
:::

:::ai-bridge Karp–Lipton 与“Scaling Law 能否解 NP-complete”
- **严格定理含义**：复杂性理论界普遍猜想 $\mathsf{PH}$ 是无穷严格层级（不坍缩）。在这个猜想成立的前提下，Karp–Lipton 表明：**不存在**任何多项式规模的参数/电路族能在最坏情况下判定 $\mathsf{SAT}$——即便允许我们在训练阶段花费任意多（甚至不可计算的！）算力去搜索权重 $\theta_n$。
- **必须声明的边界**：Karp–Lipton 约束的是**最坏情况、精确判定、所有长度 $n$ 的多项式规模电路**。它并**不**排除一个大模型在自然数据分布的典型实例（平均情况）上给出高准确率的启发式求解，也不约束当输入规模固定时用指数级参数硬背局部查表。关于平均情况硬度与真实可学边界，我们将在 Module 6 深入探讨。
:::

## 3. 并行深度层级：从 $\mathsf{AC}^0$ 到 $\mathsf{P}$

仅仅知道“规模是多项式”（$\mathsf{P/poly}$）远远不够——两张规模同为 $O(n^3)$ 的电路，一张深度只有 $3$（GPU 一瞬间算完），另一张深度高达 $O(n^2)$（必须串行等待无数轮）。我们必须按**深度**与**门能力**精细切分多项式规模电路宇宙。

### 3.1 核心电路类定义与包含链

以下所有电路类默认均要求**多项式规模** $s(n) = \operatorname{poly}(n)$（在未特别标注时指非一致家族；加上“$\mathsf{DLOGTIME}$-一致”或“$\mathsf{L}$-一致”前缀即得对应一致版本）：

| 电路类 | 门基（Basis） | 扇入限制 | 深度限制 | 典型可计算问题 / 代表角色 |
| :--- | :--- | :--- | :--- | :--- |
| $\mathsf{AC}^0$ | $\mathsf{AND}, \mathsf{OR}, \mathsf{NOT}$ | 无界 | $O(1)$ | 两个 $n$ 位二进制整数加法、比较；**不能**做 $\mathsf{PARITY}$ |
| $\mathsf{AC}^0[p]$（素数 $p$） | $\mathsf{AND}, \mathsf{OR}, \mathsf{NOT}, \mathsf{MOD}_p$ | 无界 | $O(1)$ | 能做模 $p$ 求和；**不能**做 $\mathsf{MOD}_q$（$q \neq p$）或 $\mathsf{MAJ}$ |
| $\mathsf{ACC}^0$ | $\bigcup_{m \ge 2} \mathsf{AC}^0[m]$（允许任意固定模数 $m$） | 无界 | $O(1)$ | 可解群字问题；$\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（Williams, 2011） |
| $\mathsf{TC}^0$ | $\mathsf{AND}, \mathsf{OR}, \mathsf{NOT}, \mathsf{MAJ}$（或阈值门） | 无界 | $O(1)$ | 多数表决、排序、迭代加法、整数乘法与除法；**Log-precision Transformer 上界** |
| $\mathsf{NC}^1$ | $\mathsf{AND}_2, \mathsf{OR}_2, \mathsf{NOT}$ | 有界（$\le 2$） | $O(\log n)$ | 布尔公式求值（BFVP）、$S_5$ 置换复合（宽度 5 分支程序） |
| $\mathsf{NC}^k$（$k \ge 1$） | $\mathsf{AND}_2, \mathsf{OR}_2, \mathsf{NOT}$ | 有界（$\le 2$） | $O(\log^k n)$ | $\mathsf{NC}^2$ 含矩阵求逆、行列式、图可达性（$\mathsf{NL} \subseteq \mathsf{NC}^2$） |
| $\mathsf{NC}$ | $\bigcup_{k \ge 1} \mathsf{NC}^k$ | 有界（$\le 2$） | $\operatorname{polylog}(n)$ | “高效可并行化”问题的标准理论刻画 |

这里我们统一约定模门定义：$\mathsf{MOD}_m(x_1, \dots, x_k) = 1 \iff \sum_{i=1}^k x_i \equiv 0 \pmod m$（搭配 $\mathsf{NOT}$ 门即可与“非零模 $m$”版本互相模拟，深度仅差 $1$）。

整个并行深度层级构成下面这条著名包含链（其中 $\subsetneq$ 表示**已严格证明真包含**，$\subseteq$ 表示包含但**是否真包含仍是开放问题**）：

$$
\mathsf{AC}^0 \;\subsetneq\; \mathsf{AC}^0[p] \;\subsetneq\; \mathsf{TC}^0 \;\subseteq\; \mathsf{NC}^1 \;\subseteq\; \mathsf{L} \;\subseteq\; \mathsf{NL} \;\subseteq\; \mathsf{NC}^2 \;\subseteq\; \mathsf{NC} \;\subseteq\; \mathsf{P}.
$$

务必严守三处极易写错的开放边界：
1. 对任意素数 $p$，$\mathsf{AC}^0 \subsetneq \mathsf{AC}^0[p] \subsetneq \mathsf{TC}^0$ 是**严格真包含**（由 Furst–Saxe–Sipser / Ajtai / Håstad 与 Razborov–Smolensky 严格证出，🟢 经典定论）。
2. 对于合数模数并集 $\mathsf{ACC}^0 = \bigcup_{m \ge 2} \mathsf{AC}^0[m]$，我们只知道 $\mathsf{ACC}^0 \subseteq \mathsf{TC}^0$；**$\mathsf{ACC}^0 \stackrel{?}{=} \mathsf{TC}^0$ 截至 2026 年 12 月依然严格开放**（甚至连 $\mathsf{MAJ} \notin \mathsf{AC}^0[6]$ 都尚未被证明，🟡）。
3. 同样地，**$\mathsf{TC}^0 \stackrel{?}{=} \mathsf{NC}^1$** 与 **$\mathsf{NC} \stackrel{?}{=} \mathsf{P}$** 截至 2026 年 12 月也都是严格开放的核心问题（🟡；与 2026 年代数电路突破的本质分岔见 §4.3 末尾专栏）。

```viz
{"id": "circuit-hierarchy-explorer", "caption": "点击切换 AC⁰、AC⁰[p]、TC⁰、NC¹ 与 P 层级，比较门扇入、允许的深度与各层代表性问题（包括 Transformer/SSM/CoT 所在位置）"}
```

### 3.2 每层电路究竟能算什么？

为了让这张表变成活生生的直觉，我们快速拆解每一层最有代表性的“超能力”（顺手证掉几条极干净的小结论）：

- **$\mathsf{AC}^0$：能做加法，却算不出奇偶性。** 两个 $n$ 位二进制数相加 $a + b$ 时，第 $i$ 位是否产生进位 $c_i$ 等价于：“存在某个低位 $j < i$，使得第 $j$ 位产生进位（$a_j \wedge b_j$），且中间所有位 $j < k < i$ 都传播进位（$a_k \vee b_k$）”。这直接写成一个深度 $3$ 的 $\mathsf{OR}\text{-}\mathsf{AND}\text{-}\mathsf{OR}$ 表达式（超前加法器 Carry-Lookahead），总规模仅 $O(n^3)$！然而面对所有位平等贡献的 $\mathsf{PARITY}_n$，常数深度 $\mathsf{AC}^0$ 却需要指数规模（第 4 节证明）。

- **$\mathsf{TC}^0$：阈值门的威力远超想象。** 先说明阈值门（Threshold Gate）与多数表决门（$\mathsf{MAJ}$）的等价性：给定整数权值 $w_i$ 与阈值 $\theta$ 的线性阈值门 $\mathbf{1}[\sum_{i=1}^k w_i x_i \ge \theta]$，只要 $|w_i|, |\theta| \le \operatorname{poly}(n)$，就能把输入 $x_i$ 复制 $|w_i|$ 份（负权重用 $1 - x_i$ 替代并调整 $\theta$），再用少量常数 $0, 1$ 填充转化为单个**无权** $\mathsf{MAJ}$ 门。更强地，Goldmann–Håstad–Razborov（1992）证明了即使权重是指数级（$O(n)$ 比特整数），也可被常数深度无权 $\mathsf{MAJ}$ 门模拟。
  - **为什么 $\mathsf{ACC}^0 \subseteq \mathsf{TC}^0$？** 对任意固定整数 $m \ge 2$，先用 $\mathsf{MAJ}$ 实现任意阈值 $\mathsf{THR}_{\ge t}(x_1,\dots,x_k) = \mathbf{1}[\sum x_i \ge t]$（取 $k - t + 1$ 个常数 $1$ 和 $t$ 个常数 $0$ 与输入一起送入 $2k+1$ 输入的 $\mathsf{MAJ}$ 门，总和 $\ge k + 1 \iff \sum x_i \ge t$）；再写精确等于 $\mathsf{EQ}_t(x) = \mathsf{THR}_{\ge t}(x) \wedge \mathsf{THR}_{\ge -t}(-x)$；最后 $\mathsf{MOD}_m(x) = \bigvee_{r=0}^{\lfloor k/m \rfloor} \mathsf{EQ}_{rm}(x)$，仅需深度 $3$、规模 $O(k^2)$！
  - **$\mathsf{TC}^0$ 还能做什么？** 两个 $n$ 位数乘法（化归为 $n$ 个 $n$ 位数的**迭代加法**，可在深度 $O(1)$ 内完成），甚至 $n$ 个 $n$ 位数的迭代乘法与整数除法都已被证明位于 $\mathsf{DLOGTIME}$-一致的 $\mathsf{TC}^0$ 中（Hesse, 2001；Hesse–Allender–Barrington, 2002）！
  - **一个常见误区澄清：$\mathsf{Dyck}_k$（$k$ 种固定括号的匹配语言）其实也在 $\mathsf{TC}^0$ 中！** 在并行视角下，我们不必用栈从左往右扫描：先用迭代加法并行算出每个前缀的括号净深度 $h_i = \#\text{左} - \#\text{右}$，检查 $h_n = 0$ 且所有 $h_i \ge 0$；再对每个左括号位置 $i$，并行找出它右侧第一个满足 $h_j = h_i - 1$ 的位置 $j$（即满足 $\forall m \in (i, j),\, h_m \ge h_i$ 且 $h_j = h_i - 1$ 的唯一 $j$），检查 $w_j$ 是否与 $w_i$ 类型匹配！所有量词都是多项式范围上的 $\mathsf{AND}/\mathsf{OR}$，故 $\mathsf{Dyck}_k \in \mathsf{TC}^0$。因此，**真正**被猜想落在 $\mathsf{TC}^0$ 之外（且为 $\mathsf{NC}^1$-完全）的代表问题，不是 $\mathsf{Dyck}_k$ 或 $\mathsf{PARITY}$，而是**布尔公式求值（BFVP）**与**非可解群（如 $S_5$）字问题**！

- **$\mathsf{NC}^1$：分支程序与不可并行化的有限状态追踪。** $\mathsf{NC}^1$ 刻画了所有能由多项式长度布尔公式（tree-like circuits）计算的函数，也包含所有正则语言。一个极其反直觉的里程碑定理揭示了它的精确代数灵魂：

:::theorem Barrington 定理（1989，陈述）
一个语言 $L$ 属于非一致 $\mathsf{NC}^1$，当且仅当它能被一族**宽度为 $5$、长度为多项式 $\operatorname{poly}(n)$** 的分支程序（Branching Program）判定。等价地，对 $5$ 元对称群 $S_5$（最小非可解群）的输入序列做复合求值（Word Problem over $S_5$）：给定 $\sigma_1, \dots, \sigma_n \in S_5$，判定 $\sigma_1 \circ \sigma_2 \circ \dots \circ \sigma_n = \mathrm{id}$ 是否成立，是 **$\mathsf{NC}^1$-完全**问题！
:::

注意这里“非可解群（Non-solvable Group）”的深刻意义：对于像循环群 $\mathbb{Z}_m$（对应 $\mathsf{MOD}_m$ / `Parity`）或可解群这样能分解成阿贝尔层的代数结构，运算可以在 $\mathsf{ACC}^0 \subseteq \mathsf{TC}^0$ 中常深度并行搞定；一旦跨入像 $S_5$ 这样包含换位子自指结构的非可解群，状态追踪就一跃成为 $\mathsf{NC}^1$-完全问题——也是第 5 节戳破 Transformer 与 SSM 表达力天花板的关键试金石。

## 4. 经典电路下界承重墙：Razborov–Smolensky 定理（1987）

既然要证明“$\mathsf{AC}^0[p]$ 算不出某些简单函数”，我们不能靠数数（Shannon 只证明随机函数很难，证明不了具体显式函数如 $\mathsf{PARITY}$ 很难）。Razborov（1987）和 Smolensky（1987）发明了一套惊艳全场的代数武器——**多项式方法（Polynomial Method）**：把常数深度电路里的每个逻辑门都近似成**低次随机多项式**，于是整张电路被压扁成一个总次数不高的多项式 $p$；再证明任何低次多项式都无法在大多数输入上拟合 $\mathsf{PARITY}$！

### 4.1 证明蓝图与 $\mathbb{F}_3$ 代数表示

我们证明最干净、最经典的 $\mathbb{F}_3$ 版本：**$\mathsf{PARITY} \notin \mathsf{AC}^0[3]$**。为什么挑素域 $\mathbb{F}_3 = \{0, 1, 2\}$（常写作 $\{0, 1, -1\}$，因为 $2 \equiv -1 \pmod 3$）？两个原因：
1. 在 $\mathbb{F}_3$ 上，费马小定理 $x^2 \equiv 1 \pmod 3$（对一切 $x \neq 0$）让 $\mathsf{MOD}_3$ 门**零误差、二次精确表示**为 $1 - (\sum x_i)^2$；
2. 线性双射 $y_i = 1 + x_i \pmod 3$ 把 $\{0,1\}$ 送到 $\{1, -1\} \subset \mathbb{F}_3$，立刻把 $\mathsf{PARITY}_n(x)$ 变成全体变量的乘积 $\prod_{i=1}^n y_i$——这让“降次论证”干净得像艺术品！

整个证明分为四步（四个引理）：
1. **单门逼近**：在 $\mathbb{F}_3$ 上用度 $\le 2\ell$ 的随机多项式逼近单个无界扇入 $\mathsf{OR}/\mathsf{AND}$ 门，单门错率 $\le 3^{-\ell}$；$\mathsf{NOT}$ 和 $\mathsf{MOD}_3$ 门则零误差、度 $\le 2$。
2. **电路复合与平均化**：深度 $d$、规模 $S$ 的电路复合后总次数 $\le (2\ell)^d$，Union Bound 给出错率 $\le S \cdot 3^{-\ell}$；由平均原则固定出一枚**确定性**低次多项式 $q$，在至少 $\frac{9}{10}$ 的输入上算对 $\mathsf{PARITY}_n$。
3. **域变换与多项式生成**：在好集合 $G$（$|G| \ge 0.9 \cdot 2^n$）上用 $p(y)$ 替代 $\prod_{i=1}^n y_i$，从而把**任意**函数 $f: G \to \mathbb{F}_3$ 都写成次数不超过 $\lfloor n/2 \rfloor + D$ 的多线性多项式。
4. **维度/计数矛盾**：若 $D \le \sqrt{n}/5$ 且 $n \ge 100$，低次多线性多项式的数量至多 $3^{0.8 \cdot 2^n}$，严格小于 $G$ 上全部函数的数量 $3^{|G|} \ge 3^{0.9 \cdot 2^n}$——矛盾！

### 4.2 四个引理，零跳步完整证明

以下所有多项式运算与等式均在有限域 $\mathbb{F}_3$ 上进行（即模 $3$ 同余）。布尔比特 $0, 1$ 直接嵌入为 $\mathbb{F}_3$ 中的 $0, 1$。

:::lemma 引理 1：$\mathbb{F}_3$ 上的低次概率多项式逼近单门
设 $\ell \ge 1$ 为任意整数，$k \ge 0$ 为扇入数。在 $\mathbb{F}_3$ 上：
1. $\mathsf{NOT}(x) = 1 - x$ 对所有 $x \in \{0,1\}$ **精确成立**，总次数为 $1$，错率为 $0$。
2. $\mathsf{MOD}_3(x_1, \dots, x_k) = 1 - \left(\sum_{i=1}^k x_i\right)^2$ 对所有 $x \in \{0,1\}^k$（乃至所有 $x \in \mathbb{F}_3^k$）**精确成立**，总次数至多 $2$，错率为 $0$。
3. 存在随机多项式 $P_{\mathsf{OR}}$（与 $P_{\mathsf{AND}}$），总次数均至多 $2\ell$，使得对任意**固定**的布尔输入 $x \in \{0,1\}^k$，都有
$$
\Pr\bigl[P_{\mathsf{OR}}(x) \neq \mathsf{OR}_k(x)\bigr] \le 3^{-\ell}, \qquad \Pr\bigl[P_{\mathsf{AND}}(x) \neq \mathsf{AND}_k(x)\bigr] \le 3^{-\ell}.
$$
:::

:::proof 逐门构造与精确错率验证
1. **$\mathsf{NOT}$**：$x=0 \mapsto 1$，$x=1 \mapsto 0$，显见正确，次数 $1$。
2. **$\mathsf{MOD}_3$**：记 $s = \sum_{i=1}^k x_i \pmod 3$（空和为 $0$）。逐一枚举 $\mathbb{F}_3$ 中全部三个元素：
   - $s \equiv 0 \implies 1 - 0^2 = 1$（此时 $\sum x_i \equiv 0 \pmod 3$，门应输出 $1$）；
   - $s \equiv 1 \implies 1 - 1^2 = 0$（门应输出 $0$）；
   - $s \equiv 2 \equiv -1 \implies 1 - (-1)^2 = 1 - 1 = 0$（门应输出 $0$）。
   因此精确等于 $\mathsf{MOD}_3(x)$，总次数 $\le 2$。（若读者习惯“非零模 $3$ 输出 $1$”的约定，去掉最外层 $1 -$ 即得 $(\sum x_i)^2$，次数仍为 $2$。）
3. **$\mathsf{OR}_k$**：若 $k = 0$，取常数多项式 $0$（错率 $0$）。对 $k \ge 1$，独立且均匀随机地抽取 $\ell$ 个系数向量 $r^{(1)}, \dots, r^{(\ell)} \in \mathbb{F}_3^k$，定义线性形式 $L_j(x) = \sum_{i=1}^k r^{(j)}_i x_i$，并构造随机多项式：
$$
P_{\mathsf{OR}}(x_1, \dots, x_k) = 1 - \prod_{j=1}^{\ell} \bigl(1 - L_j(x)^2\bigr).
$$
   - **次数核验**：每个 $L_j(x)$ 次数至多 $1$，故 $1 - L_j(x)^2$ 次数至多 $2$，$\ell$ 个因子相乘后总次数至多 $2\ell$。
   - **全零输入 $x = (0, \dots, 0)$**：对每个 $j$ 恒有 $L_j(0) = 0$，从而每个因子 $1 - L_j(0)^2 = 1$，于是 $P_{\mathsf{OR}}(0) = 1 - 1 = 0 = \mathsf{OR}_k(0)$，**错误概率为 $0$**。
   - **非零输入 $x \in \{0,1\}^k \setminus \{\mathbf{0}\}$**：必存在某个下标 $t \in \{1, \dots, k\}$ 使得 $x_t = 1$。对于单个试验 $j$，先固定除 $r^{(j)}_t$ 外的其余所有随机系数，记 $a = \sum_{i \neq t} r^{(j)}_i x_i \in \mathbb{F}_3$。则
     $$
     L_j(x) = r^{(j)}_t \cdot 1 + a \equiv 0 \pmod 3 \iff r^{(j)}_t \equiv -a \pmod 3.
     $$
     因为 $r^{(j)}_t$ 在 $\mathbb{F}_3 = \{0, 1, 2\}$ 上均匀取值，恰好只有 $1$ 个取值满足该同余式，故 $\Pr[L_j(x) = 0] = \frac{1}{3}$。（即便对一般非零向量 $x \in \mathbb{F}_3^k$，只需 $x_t \neq 0$ 可逆，概率仍恰好是 $1/3$。）
     若存在**至少一个** $j$ 使 $L_j(x) \neq 0$，则由费马小定理 $L_j(x)^2 \equiv 1 \pmod 3$，对应因子 $1 - L_j(x)^2 = 0$，整条连乘积归零，从而 $P_{\mathsf{OR}}(x) = 1 - 0 = 1 = \mathsf{OR}_k(x)$。
     因此 $P_{\mathsf{OR}}(x)$ 出错**当且仅当**全部 $\ell$ 个线性组合同时为零。由各 $r^{(j)}$ 相互独立：
     $$
     \Pr\bigl[P_{\mathsf{OR}}(x) \neq 1\bigr] = \prod_{j=1}^{\ell} \Pr\bigl[L_j(x) = 0\bigr] = \left(\frac{1}{3}\right)^{\ell} = 3^{-\ell}.
     $$
4. **$\mathsf{AND}_k$**：利用 De Morgan 定律 $\mathsf{AND}_k(x) = 1 - \mathsf{OR}_k(1 - x_1, \dots, 1 - x_k)$，直接定义
$$
P_{\mathsf{AND}}(x_1, \dots, x_k) = 1 - P_{\mathsf{OR}}(1 - x_1, \dots, 1 - x_k) = \prod_{j=1}^{\ell} \bigl(1 - L_j(\mathbf{1} - x)^2\bigr).
$$
   由于仿射替换 $x_i \mapsto 1 - x_i$ 不增加总次数，且将 $\{0,1\}^k$ 双射回自身（把全 $1$ 映射到全 $0$），$P_{\mathsf{AND}}$ 的总次数仍至多 $2\ell$，且对任意固定 $x \in \{0,1\}^k$ 错率仍不超过 $3^{-\ell}$（全 $1$ 时错率为 $0$，含至少一个 $0$ 时错率恰好为 $3^{-\ell}$）。
:::

:::lemma 引理 2：整张 $\mathsf{AC}^0[3]$ 电路的确定性低次多项式逼近
设 $C$ 是一个深度为 $d \ge 1$、包含 $S \ge 1$ 个内部门的无界扇入电路（门基为 $\{\mathsf{AND}, \mathsf{OR}, \mathsf{NOT}, \mathsf{MOD}_3\}$）。取整数 $\ell = \lceil \log_3(10S) \rceil$。则存在一个**确定性**多项式 $q(x_1, \dots, x_n) \in \mathbb{F}_3[x_1, \dots, x_n]$，满足：
$$
\deg(q) \le (2\ell)^d, \qquad \Pr_{x \sim \mathrm{Unif}(\{0,1\}^n)}\bigl[q(x) \neq C(x)\bigr] \le \frac{1}{10}.
$$
:::

:::proof 组合度界 + 真实值事件 Union Bound + 平均论证
为电路 $C$ 的每个内部门 $g$ 独立赋予引理 1 构造的多项式 $P_g$（参数均为 $\ell = \lceil \log_3(10S) \rceil \ge \lceil \log_3 10 \rceil = 3$；对 $\mathsf{NOT}$ 与 $\mathsf{MOD}_3$ 门则是确定性多项式）。按 DAG 拓扑顺序把它们复合起来，得到随机多项式 $\widetilde{C}(x_1, \dots, x_n) \in \mathbb{F}_3[x_1, \dots, x_n]$。

**第一步：总次数上界。** 对电路中每个节点 $v$ 的高度 $h(v)$（从输入到 $v$ 的最长有向路径长度，输入节点高度为 $0$，输出门高度至多为 $d$）作数学归纳，证明节点 $v$ 处的多项式 $\widetilde{v}(x)$ 满足 $\deg(\widetilde{v}) \le (2\ell)^{h(v)}$：
- 基准 $h(v) = 0$：$v$ 是输入变量 $x_i$，次数为 $1 = (2\ell)^0$。
- 归纳步 $h(v) \ge 1$：其所有子输入节点 $u_1, \dots, u_k$ 满足 $h(u_i) \le h(v) - 1$，故由归纳假设 $\deg(\widetilde{u}_i) \le (2\ell)^{h(v)-1}$。门 $v$ 的多项式 $P_v$ 总次数至多为 $\max(1, 2, 2\ell) = 2\ell$（因为 $\ell \ge 3$）。把总次数 $\le (2\ell)^{h(v)-1}$ 的多项式代入总次数 $\le 2\ell$ 的多项式，每个单项式的总次数最多相乘，故
  $$
  \deg(\widetilde{v}) \le 2\ell \cdot (2\ell)^{h(v)-1} = (2\ell)^{h(v)}.
  $$
因输出门高度 $\le d$，整张随机电路的总次数满足 $\deg(\widetilde{C}) \le (2\ell)^d$（该界对每一次随机采样均成立）。

**第二步：逐输入错误率上界（小心规避“非布尔值传播”陷阱！）。** 固定任意输入 $x \in \{0,1\}^n$。记 $v_g(x) \in \{0,1\}$ 为原始电路 $C$ 中门 $g$ 的**真实**布尔值，记 $\widetilde{v}_g(x) \in \mathbb{F}_3$ 为随机多项式在该门算出的值。对每个内部门 $g$（其子输入节点记为 $u_1, \dots, u_k$），定义坏事件 $E_g$ 为：
$$
E_g \;:\; P_g\bigl(v_{u_1}(x), \dots, v_{u_k}(x)\bigr) \neq v_g(x).
$$
注意事件 $E_g$ 检查的是 $P_g$ 在**真实布尔输入向量** $(v_{u_1}(x), \dots, v_{u_k}(x)) \in \{0,1\}^k$ 上是否出错——该向量是确定性的，与随机性完全无关！因此可以直接套用引理 1 得到 $\Pr[E_g] \le 3^{-\ell}$。

声称：若所有坏事件均未发生（即 $\bigcap_g \overline{E_g}$ 成立），则 $\widetilde{C}(x) = C(x)$。沿 DAG 拓扑顺序归纳即得：假设门 $g$ 的所有子输入都算对了（$\widetilde{v}_{u_i}(x) = v_{u_i}(x)$），那么
$$
\widetilde{v}_g(x) = P_g\bigl(\widetilde{v}_{u_1}(x), \dots, \widetilde{v}_{u_k}(x)\bigr) = P_g\bigl(v_{u_1}(x), \dots, v_{u_k}(x)\bigr) = v_g(x),
$$
最后一个等号恰好来自 $\overline{E_g}$！因此坏结果必然触发至少一个 $E_g$，由联合界（Union Bound）：
$$
\Pr_{P}\bigl[\widetilde{C}(x) \neq C(x)\bigr] \le \Pr_{P}\!\left[\bigcup_{g} E_g\right] \le \sum_{g} \Pr[E_g] \le S \cdot 3^{-\ell} \le S \cdot \frac{1}{10S} = \frac{1}{10}.
$$
（最后一个不等号利用 $\ell = \lceil \log_3(10S) \rceil \ge \log_3(10S) \implies 3^{\ell} \ge 10S$。）

**第三步：去随机化（平均论证）。** 对有限集 $\{0,1\}^n$ 与有限随机采样空间交换求和顺序（Fubini / 期望线性性）：
$$
\mathbb{E}_{P}\!\left[\Pr_{x \sim \{0,1\}^n}\bigl[\widetilde{C}(x) \neq C(x)\bigr]\right] = \mathbb{E}_{x \sim \{0,1\}^n}\!\left[\Pr_{P}\bigl[\widetilde{C}(x) \neq C(x)\bigr]\right] \le \frac{1}{10}.
$$
既然随机变量 $\Pr_x[\widetilde{C}(x) \neq C(x)]$ 的期望不超过 $1/10$，则必存在**至少一次**具体的随机抽样实现 $q = \widetilde{C}$，使得 $\Pr_{x \sim \{0,1\}^n}[q(x) \neq C(x)] \le \frac{1}{10}$，且其总次数 $\deg(q) \le (2\ell)^d$。
:::

:::lemma 引理 3：好集合 $G$ 上的降次生成论证
假设存在多项式 $q \in \mathbb{F}_3[x_1, \dots, x_n]$ 满足 $\deg(q) \le D$ 且在至少 $\frac{9}{10} \cdot 2^n$ 个输入 $x \in \{0,1\}^n$ 上等于 $\mathsf{PARITY}_n(x)$。做线性坐标变换 $y_i = 1 + x_i \pmod 3$（把 $0 \mapsto 1$、$1 \mapsto 2 \equiv -1$），并定义多项式
$$
p(y_1, \dots, y_n) = 1 + q(y_1 - 1, \dots, y_n - 1) \in \mathbb{F}_3[y_1, \dots, y_n]
$$
以及“好集合” $G = \bigl\{ y \in \{-1, 1\}^n : p(y) = \prod_{i=1}^n y_i \bigr\}$。则：
1. $|G| \ge \frac{9}{10} \cdot 2^n$ 且 $\deg(p) \le D$；
2. 对于**任意**函数 $f : G \to \mathbb{F}_3$，都存在一个由次数不超过 $\lfloor n/2 \rfloor + D$ 的**多线性单项式**（每个变量次数至多 $1$）线性组合而成的多项式 $r(y) \in \mathbb{F}_3[y_1, \dots, y_n]$，使得对所有 $y \in G$ 均有 $r(y) = f(y)$。
:::

:::proof 指示函数插值 + 奇偶乘积替换
1. **核验双射与集合大小**：检查 $x_i \mapsto y_i = 1 + x_i \pmod 3$：$x_i = 0 \implies y_i = 1$；$x_i = 1 \implies y_i = 2 \equiv -1 \pmod 3$。其逆映射为 $x_i = y_i - 1 \pmod 3$（$1 \mapsto 0$，$-1 \mapsto -2 \equiv 1$），故 $\{0,1\}^n$ 与 $\{-1,1\}^n$ 一一对应。由于 $y_i - 1$ 是一次多项式，替换不升高次数，得 $\deg(p) \le \deg(q) \le D$。此外，对于 $x \in \{0,1\}^n$ 与对应的 $y \in \{-1,1\}^n$：
   - 若 $\sum x_i$ 为偶数，$\mathsf{PARITY}_n(x) = 0$，此时 $1 + \mathsf{PARITY}_n(x) = 1 = (-1)^{\sum x_i} = \prod_{i=1}^n y_i$；
   - 若 $\sum x_i$ 为奇数，$\mathsf{PARITY}_n(x) = 1$，此时 $1 + \mathsf{PARITY}_n(x) = 2 \equiv -1 = (-1)^{\sum x_i} = \prod_{i=1}^n y_i$。
   故 $p(y) = \prod_{i=1}^n y_i \iff 1 + q(x) = 1 + \mathsf{PARITY}_n(x) \iff q(x) = \mathsf{PARITY}_n(x)$，从而 $|G| \ge \frac{9}{10} \cdot 2^n$。

2. **先把 $f$ 写成多线性多项式**：将 $f : G \to \mathbb{F}_3$ 任意延拓为 $\tilde{f} : \{-1, 1\}^n \to \mathbb{F}_3$（例如对 $y \notin G$ 取 $0$）。对每个点 $a = (a_1, \dots, a_n) \in \{-1,1\}^n$，定义点指示多项式
   $$
   \delta_a(y) = \prod_{i=1}^n \bigl(2(1 + a_i y_i)\bigr) \pmod 3.
   $$
   验证每个因子：若 $y_i = a_i$，则 $a_i y_i = a_i^2 = 1$，$2(1+1) = 4 \equiv 1 \pmod 3$；若 $y_i = -a_i$，则 $a_i y_i = -1$，$2(1-1) = 0 \pmod 3$。因此 $\delta_a(y) = \mathbf{1}[y = a]$ 对所有 $y \in \{-1,1\}^n$ 成立，从而 $\tilde{f}(y) = \sum_{a \in \{-1,1\}^n} \tilde{f}(a)\delta_a(y)$ 在 $\{-1,1\}^n$（自然也在 $G$）上精确表示 $f$。展开该多项式，并反复使用在 $\{-1,1\}^n$ 上恒成立的 $y_i^2 = 1$ 消去一切平方及更高次幂，便将 $f$ 写成多线性单项式 $y_S := \prod_{i \in S} y_i$（$S \subseteq \{1, \dots, n\}$）的 $\mathbb{F}_3$-线性组合。

3. **在 $G$ 上把所有高次单项式压低到 $\lfloor n/2 \rfloor + D$**：对每个出现在上述线性组合中的多线性单项式 $y_S$：
   - 若 $|S| \le n/2$，其次数已经 $\le \lfloor n/2 \rfloor \le \lfloor n/2 \rfloor + D$，保持不变。
   - 若 $|S| > n/2$，令补集 $\overline{S} = \{1, \dots, n\} \setminus S$。对所有 $y \in \{-1,1\}^n$，因 $y_i^2 = 1$：
     $$
     \left(\prod_{i=1}^n y_i\right) \cdot y_{\overline{S}} = \left(\prod_{i \in S} y_i\right) \cdot \left(\prod_{i \in \overline{S}} y_i^2\right) = \prod_{i \in S} y_i = y_S.
     $$
     当 $y$ 被限制在好集合 $G$ 上时，我们恰好有 $\prod_{i=1}^n y_i = p(y)$！因此对所有 $y \in G$：
     $$
     y_S = p(y) \cdot y_{\overline{S}}.
     $$
     此时它的总次数是多少？因为 $|S|$ 是严格大于 $n/2$ 的整数，无论 $n$ 为偶数 $2m$（$|S| \ge m+1 \implies n-|S| \le m-1 \le m$）还是奇数 $2m+1$（$|S| \ge m+1 \implies n-|S| \le m$），总有 $|\overline{S}| = n - |S| \le \lfloor n/2 \rfloor$！因此
     $$
     \deg\bigl(p(y) \cdot y_{\overline{S}}\bigr) \le D + n - |S| \le \lfloor n/2 \rfloor + D.
     $$
   把所有 $|S| > n/2$ 的项替换完毕后，展开并再次反复应用 $y_i^2 = 1$（该操作每次消去一对重复变量，只会降低或保持单项式总次数！），最终得到在 $G$ 上与 $f$ 恒等、且只含次数 $\le \lfloor n/2 \rfloor + D$ 之多线性单项式的 $\mathbb{F}_3$-多项式 $r(y)$。
:::

:::lemma 引理 4：中心二项式系数初等界与计数矛盾
对于任意整数 $n \ge 1$，都有
$$
\binom{n}{\lfloor n/2 \rfloor} \le \frac{2^n}{\sqrt{n}}.
$$
进一步，若 $n \ge 100$ 且非负整数 $D \le \frac{\sqrt{n}}{5}$，则引理 3 的结论不可能成立（即不存在误差 $\le 1/10$、次数 $\le D$ 的 $\mathbb{F}_3$-多项式 $q$ 逼近 $\mathsf{PARITY}_n$）。
:::

:::proof 望远镜乘积 + 鸽巢计数
**第一步：证明 $\binom{n}{\lfloor n/2 \rfloor} \le \frac{2^n}{\sqrt{n}}$（不用 Stirling 公式！）。**
- 若 $n = 2m$ 为偶数（$m \ge 1$）：把阶乘中的奇数项与偶数项配对，
  $$
  \frac{\binom{2m}{m}}{2^{2m}} = \frac{(2m)!}{2^{2m}(m!)^2} = \frac{1 \cdot 3 \cdot 5 \cdots (2m-1)}{2 \cdot 4 \cdot 6 \cdots (2m)} = \prod_{k=1}^{m} \frac{2k-1}{2k}.
  $$
  注意到 $(2k-1)(2k+1) = 4k^2 - 1 < 4k^2 = (2k)^2$，故对每个 $k \ge 1$ 有 $\frac{2k-1}{2k} < \frac{2k}{2k+1}$。将该乘积平方并把第二个因子逐项放大，相邻项像望远镜一样全部约去：
  $$
  \left(\frac{\binom{2m}{m}}{2^{2m}}\right)^2 < \prod_{k=1}^{m} \frac{2k-1}{2k} \cdot \prod_{k=1}^{m} \frac{2k}{2k+1} = \frac{1}{2m+1} < \frac{1}{2m} = \frac{1}{n}.
  $$
  开平方即得 $\binom{2m}{m} < \frac{2^{2m}}{\sqrt{2m}}$。
- 若 $n = 2m+1$ 为奇数：$m=0$（$n=1$）时 $\binom{1}{0} = 1 < 2 = \frac{2^1}{\sqrt{1}}$；$m \ge 1$ 时利用 $\frac{2m+1}{m+1} < 2$ 和偶数情形中更紧的 $\frac{1}{\sqrt{2m+1}}$ 界：
  $$
  \binom{2m+1}{m} = \frac{2m+1}{m+1} \binom{2m}{m} < 2 \cdot \frac{2^{2m}}{\sqrt{2m+1}} = \frac{2^{2m+1}}{\sqrt{2m+1}} = \frac{2^n}{\sqrt{n}}.
  $$

**第二步：低次多线性单项式总数上界。** 令 $K = \lfloor n/2 \rfloor + D$。因 $n \ge 100$ 且 $D \le \sqrt{n}/5$，有 $K \le 0.5n + 0.02n < n$。由二项式系数的对称性 $\binom{n}{j} = \binom{n}{n-j}$：
- 偶数 $n = 2m$ 时：$\sum_{j=0}^{m} \binom{2m}{j} = \frac{1}{2}\bigl(2^{2m} + \binom{2m}{m}\bigr) \le \frac{2^n}{2} + \binom{n}{\lfloor n/2 \rfloor}$；
- 奇数 $n = 2m+1$ 时：$\sum_{j=0}^{m} \binom{2m+1}{j} = \frac{2^n}{2} \le \frac{2^n}{2} + \binom{n}{\lfloor n/2 \rfloor}$。

又因中心二项式系数最大（$\binom{n}{j} \le \binom{n}{\lfloor n/2 \rfloor}$ 对一切 $j$ 成立），再添上 $j = \lfloor n/2 \rfloor + 1, \dots, \lfloor n/2 \rfloor + D$ 这 $D$ 项，得：
$$
\left|\mathcal{M}_K\right| := \sum_{j=0}^{\lfloor n/2 \rfloor + D} \binom{n}{j} \le \frac{2^n}{2} + (D + 1)\binom{n}{\lfloor n/2 \rfloor} \le \left(\frac{1}{2} + \frac{D + 1}{\sqrt{n}}\right) 2^n.
$$
当 $n \ge 100$（故 $\frac{1}{\sqrt{n}} \le 0.1$）且 $D \le 0.2\sqrt{n}$ 时，括号内至多为 $0.5 + 0.2 + 0.1 = 0.8$，于是
$$
|\mathcal{M}_K| \le 0.8 \cdot 2^n.
$$

**第三步：维度 / 函数计数矛盾。** $G$ 上全部函数 $f : G \to \mathbb{F}_3$ 共有 $3^{|G|}$ 个（组成维度为 $|G|$ 的 $\mathbb{F}_3$-向量空间）。而引理 3 说明，每个这样的函数都等于某个位于 $\mathcal{M}_K$ 张成空间里的多项式（总系数选法最多 $3^{|\mathcal{M}_K|}$ 种）在 $G$ 上的限制！因此，限制映射是满射，必有
$$
3^{|G|} \le 3^{|\mathcal{M}_K|} \implies |G| \le |\mathcal{M}_K|.
$$
然而由引理 3 有 $|G| \ge 0.9 \cdot 2^n$，结合第二步得到
$$
0.9 \cdot 2^n \le |G| \le |\mathcal{M}_K| \le 0.8 \cdot 2^n,
$$
显见矛盾！
:::

现在把四个引理严丝合缝地拼装成主定理：

:::theorem Razborov–Smolensky 定理（1987，针对 $\mathsf{AC}^0[3]$）
固定任意深度常数 $d \ge 1$。对于所有 $n \ge 100$，任何深度至多为 $d$、门基为无界扇入 $\{\mathsf{AND}, \mathsf{OR}, \mathsf{NOT}, \mathsf{MOD}_3\}$ 且计算 $\mathsf{PARITY}_n$ 的布尔电路，其内部门数 $S$ 必须满足
$$
S > \frac{1}{30} \cdot 3^{\,\alpha_d n^{1/(2d)}}, \qquad \alpha_d = \frac{1}{2 \cdot 5^{1/d}} > 0.
$$
特别地，不存在多项式规模的常数深度电路（即 $\mathsf{PARITY} \notin \mathsf{AC}^0[3]$），因而对于任意固定深度 $d$，有 $S = 2^{\Omega_d(n^{1/(2d)})}$。
:::

:::proof 汇总引理 1–4
设 $C$ 是深度 $\le d$、规模 $S$、计算 $\mathsf{PARITY}_n$（$n \ge 100$）的 $\{\mathsf{AND}, \mathsf{OR}, \mathsf{NOT}, \mathsf{MOD}_3\}$ 电路。显见 $S \ge 1$（无内部门只能输出单个变量 $x_i$，无法计算 $n \ge 100$ 的奇偶性）。

取 $\ell = \lceil \log_3(10S) \rceil \ge 3$，应用引理 2 得到确定性多项式 $q \in \mathbb{F}_3[x_1,\dots,x_n]$，其总次数 $\deg(q) \le (2\ell)^d =: D$，且在 $\{0,1\}^n$ 上与 $\mathsf{PARITY}_n$ 不一致的比例不超过 $\frac{1}{10}$。

由引理 4，若 $D \le \frac{\sqrt{n}}{5}$，立即产生 $0.9 \cdot 2^n \le 0.8 \cdot 2^n$ 的矛盾。因此必然有：
$$
(2\ell)^d > \frac{\sqrt{n}}{5} \implies 2\ell > 5^{-1/d} n^{1/(2d)} \implies \ell > \frac{1}{2 \cdot 5^{1/d}} n^{1/(2d)} = \alpha_d n^{1/(2d)}.
$$
又因 $\ell = \lceil \log_3(10S) \rceil < \log_3(10S) + 1$，故
$$
\log_3(10S) > \alpha_d n^{1/(2d)} - 1 \implies 10S > \frac{1}{3} \cdot 3^{\alpha_d n^{1/(2d)}} \implies S > \frac{1}{30} \cdot 3^{\alpha_d n^{1/(2d)}}.
$$
由于对足够大的 $n$（依赖固定常数 $d$）有 $\alpha_d (\log_2 3) n^{1/(2d)} - \log_2 30 \ge \frac{\alpha_d \log_2 3}{2} n^{1/(2d)}$，故 $S = 2^{\Omega_d(n^{1/(2d)})}$。
:::

:::corollary $\mathsf{AC}^0[3] \subsetneq \mathsf{TC}^0$（及一般素数 $p$ 的推广说明）
因为 $\mathsf{PARITY} = \neg\mathsf{MOD}_2 \in \mathsf{TC}^0$（第 3.2 节已构造深度 $O(1)$ 的 $\mathsf{TC}^0$ 电路）而 $\mathsf{PARITY} \notin \mathsf{AC}^0[3]$，立得 $\mathsf{AC}^0[3] \subsetneq \mathsf{TC}^0$。

Smolensky（1987）进一步把该证明推广到任意**不同素数** $p \neq q$（在扩域 $\mathbb{F}_p(\omega)$ 上引入 $q$ 次单位根 $\omega$，把 $\mathsf{MOD}_q$ 转化为 $\prod \omega^{x_i}$），证出 $\mathsf{MOD}_q \notin \mathsf{AC}^0[p]$，并且同样得到 $\mathsf{MAJ}_n \notin \mathsf{AC}^0[p]$（否则利用 $\mathsf{MOD}_q$ 可由常数层 $\mathsf{MAJ}$ 模拟的事实，就会反推出 $\mathsf{MOD}_q \in \mathsf{AC}^0[p]$！），从而对**每一个素数 $p$** 都严格确立 $\mathsf{AC}^0[p] \subsetneq \mathsf{TC}^0$。
:::

```viz
{"id": "poly-approx-parity", "caption": "在 𝔽₃ 上调节随机线性组合次数 ℓ 与输入规模 n，直观观察单门错率 3⁻ℓ、电路多项式总次数 (2ℓ)ᵈ 与维度计数阈值 0.8·2ⁿ vs 0.9·2ⁿ 的矛盾交叉点"}
```

### 4.3 更紧的界与随机限制：Håstad Switching Lemma（1986）

Razborov–Smolensky 给出的 $\mathsf{PARITY}$ 下界指数是 $n^{1/(2d)}$。如果电路里**没有** $\mathsf{MOD}_3$ 门（纯粹的 $\mathsf{AC}^0$），指数还能进一步拧紧吗？

先做一个 $d = 2$ 的热身检查：任意计算 $\mathsf{PARITY}_n$ 的 DNF（$\mathsf{OR}$-of-$\mathsf{AND}$），其每一个与项（term）**必须包含全部 $n$ 个变量**——否则只要翻转缺失的那个变量，该与项仍为真，但整体奇偶性却变了！于是每个奇数权重的输入（共 $2^{n-1}$ 个）都要独占一个与项，DNF 规模至少为 $2^{n-1} = 2^{\Omega(n^{1/(2-1)})}$。

Håstad（1986）用**随机限制（Random Restrictions）**与著名的 **Switching Lemma** 把这个直觉推广到了任意深度 $d \ge 2$：随机把大多数输入变量固定成 $0$ 或 $1$（仅留比例 $p$ 的变量自由），此时宽度（每项变量数）受限的小 DNF 会以极高概率“坍缩”成一个宽度受限的 CNF（反之亦然）！每塌缩一次，就把原本交错的 $\mathsf{OR}$-$\mathsf{AND}$ 两层合并成一层，将深度从 $d$ 压到 $d - 1$；重复 $d - 2$ 轮后只剩几乎不可能计算剩余变量奇偶性的常数函数，最终证明深度 $d$ 的 $\mathsf{AC}^0$ 计算 $\mathsf{PARITY}_n$ 必须具有规模
$$
S = 2^{\Omega\!\left(n^{1/(d-1)}\right)},
$$
这与已知深度 $d$ 的分块奇偶树上界 $2^{O(n^{1/(d-1)})}$ 在指数阶上完全紧匹配！

:::insight 2026 历史大分岔：为何代数电路 $\mathsf{VP} \neq \mathsf{VNP}$ 迎来突破，而布尔 $\mathsf{TC}^0 \stackrel{?}{=} \mathsf{NC}^1$ 依然纹丝不动？
2026 年底，计算复杂性领域出现了一幕极具戏剧性的“双轨分岔”：**算术（代数）电路世界**迎来了四十余年来最剧烈的松动，而紧贴 Transformer/SSM 表达力边界的**布尔电路世界**却依旧纹丝不动。理解这一反差，能帮读者一眼看清前沿的真实边界：

- **代数电路世界（🟣 2026.11 突破，Lean 4 形式化 · 人工评议进行中）**：2026 年 11 月，Anthropic（Claude 团队发布的 70 页预印本 *"VP ≠ VNP over every field"*）与 OpenAI（`openai/math` 独立版本，其变更日志将内部里程碑标定为 2026 年 11 月 6 日）独立发布了在**任意域**上确立 **$\mathsf{VP} \neq \mathsf{VNP}$** 的超多项式下界预印本与 **Lean 4 机器形式化**（全面人工同行评审与形式化定义对齐审计仍在进行中；完整脉络与技术拆解见 Module 4 与同站 Course 01）。需要格外强调：该分离针对的是用多项式加乘门计算显式多项式族（例如非特征 $2$ 域上的积和式 $\operatorname{perm}$ 与一般域上的哈密顿回路多项式），**并无任何已知路线能直接推导出布尔 $\mathsf{P} \neq \mathsf{NP}$**。
- **布尔电路世界（🟡 截至 2026.12 全部严格开放）**：与上述代数突破形成鲜明对比，截至 2026 年 12 月，不仅 **$\mathsf{P} \stackrel{?}{=} \mathsf{NP}$** 与 **$\mathsf{P} \stackrel{?}{=} \mathsf{NC}$** 依然严格开放，就连紧贴大模型单次前向传播边界的 **$\mathsf{TC}^0 \stackrel{?}{=} \mathsf{NC}^1$** 和 **$\mathsf{ACC}^0 \stackrel{?}{=} \mathsf{TC}^0$**（甚至看似温和的 $\mathsf{MAJ} \notin \mathsf{AC}^0[6]$），也**全部依然严格开放**！

| 战场 / 核心问题 | 基础门基 | 主导数学机制 / 阻碍 | 截至 2026.12 状态 |
| :--- | :--- | :--- | :--- |
| 代数：$\mathsf{VP}$ vs $\mathsf{VNP}$（任意域） | 域上的多项式加法与乘法门 | 次数、偏导数秩、张量秩与代数几何刚性 | 🟣 2026.11 突破预印本（Lean 4 已核验，人工同行评议进行中） |
| 布尔：$\mathsf{ACC}^0$ vs $\mathsf{TC}^0$（含 $\mathsf{MAJ} \notin \mathsf{AC}^0[6]$） | 逻辑门与合数模门 vs 阈值门 | 合数模相位混合导致低次多项式失效，且逼近自然证明边界 | 🟡 严格开放 |
| 布尔：$\mathsf{TC}^0$ vs $\mathsf{NC}^1$ | 常数深度阈值门 vs $O(\log n)$ 深度有界扇入门 | $\mathsf{TC}^0$ 内可构造强 PRF，直接触发 Razborov–Rudich 自然证明障碍 | 🟡 严格开放 |
| 布尔：$\mathsf{P}$ vs $\mathsf{NP}$（及 $\mathsf{NC}$ vs $\mathsf{P}$） | 多项式规模布尔电路 / 图灵机 | 相对化、自然证明与代数化三大障碍叠加 | 🟡 严格开放 |

**为什么“只差一层布尔非线性”，难度却天差地别？（衔接 M4 与 M7）**
1. **代数世界的几何刚性**：算术门只能做域上的加、乘运算，禁止按比特截断、比较或阈值揉碎，因此完整保存了多项式次数、偏导数矩阵秩、张量秩以及代数簇几何等极高刚性的不变量。我们在 §4.2 的 Razborov–Smolensky 证明里其实已经尝到了代数刚性的甜头——一旦把门搬到 $\mathbb{F}_3$ 多项式环里，次数上限就能立刻锁死表达力。
2. **布尔世界的“自然证明”铁锁卡死在 $\mathsf{TC}^0$ 门口**：布尔门尤其是 $\mathsf{TC}^0$ 的阈值门允许任意比特级非线性揉碎与进位折叠。更致命的是，**Razborov–Rudich（1994）自然证明障碍**与现代密码学伪随机函数（PRF）形成了直接互锁——在标准数论或格密码假设下（如 **Naor–Reingold（1997/2004）** 基于 DDH / 因数分解的构造，以及基于 **LWE** 的常数深度变体），**仅在 $\mathsf{TC}^0$ 内部就足以构造安全的强 PRF**！这意味着任何同时满足“构造性（高效可检）”与“广泛性（覆盖绝大多数随机函数）”的布尔下界证明技术，都会立刻沦为区分 PRF 与真随机函数的攻击算法而击穿密码学（详述见 M7）。

**对第 5 节 AI 表达力定理的影响确认**：无论是 2026 年 10 月的 **ETH 证伪**（见 M3：OpenAI 与 Anthropic 双独立 Lean 4 证伪及 2026.11 Noam Mazor & Rafael Pass ECCC TR26-347 初等 GIR 人类证明 🔵——它给出的是最坏情况 3-SAT 的极端银河系级 $2^{o(n)}$ 算法，不改变电路包含链），还是 2026 年 11 月的 **代数 $\mathsf{VP} \neq \mathsf{VNP}$ 突破**（🟣），**均不改变**下节将要学习的 Merrill–Sabharwal（TACL 2023 / ICLR 2024）、Merrill–Petty–Sabharwal（ICML 2024）、Sanford–Hsu–Telgarsky（ICML 2024）与 Li–Liu–Zhou–Ma（ICLR 2024）关于 Transformer、SSM（S4/Mamba）、MPC 与 CoT 的**所有表达力定理**。这些定理确立的是无条件的电路模拟与等价关系（如 $\mathsf{TC}^0$ 上界、$O(\log n)$ 轮 MPC 等价、$\operatorname{CoT}[\operatorname{poly}(n)] = \mathsf{P}$）；而“常数层 Transformer 或对角 SSM 不能解 $S_5$ 置换复合”等负推论，仍一如既往地以**依然严格开放的布尔猜想 $\mathsf{TC}^0 \subsetneq \mathsf{NC}^1$（🟡）**为前提。
:::

## 5. AI 时代核心定理群：架构表达力大统一

有了前面打牢的电路复杂性兵器库，现在我们终于能用极其锐利的手术刀，解剖当代三大主流序列建模范式：**并行 Transformer**、**状态空间模型（S4/Mamba）** 与 **Chain-of-Thought（CoT）推理**。先把全景图摆在一张总表上：

| 架构与推理设定 | 数值精度 / 宽度 | 层数（深度） | 思维链步数 $T(n)$ | 理论刻画（代表文献） | 核心前提与诚实边界 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Transformer（无 CoT） | $O(1)$ 位精，$O(\log n)$ 维 | $O(1)$ | $0$ | $\subseteq \mathsf{AC}^0$（Li et al., ICLR 2024） | 硬注意力/有界精度；难算 $\mathsf{PARITY}$ |
| Transformer（无 CoT） | $O(\log n)$ 位精，$\operatorname{poly}(n)$ 宽 | $O(1)$ | $0$ | $\subseteq \mathsf{L}\text{-uniform }\mathsf{TC}^0$（Merrill & Sabharwal, TACL 2023） | 单次前向；假定 $\mathsf{TC}^0 \subsetneq \mathsf{NC}^1$ 则难解 BFVP/$S_5$ |
| SSM（S4 / Mamba，对角或固定 $A$） | $O(\log n)$ 位精 | $O(1)$ | $0$ | $\subseteq \mathsf{L}\text{-uniform }\mathsf{TC}^0$（Merrill, Petty & Sabharwal, ICML 2024） | 并行扫描可化为标量积+和；非对角输入依赖 $A(x_t)$ 可破壁 |
| 对数深度 Transformer | MPC 等价参数设定 | $O(\log n)$ | $0$ | 等价于 $O(\log n)$ 轮 MPC（Sanford, Hsu & Telgarsky, ICML 2024） | 可做指针倍增、图连通性等并行任务 |
| Decoder Transformer + CoT | $O(\log n)$ 位精，固定词表，projected pre-norm | $O(1)$ | $O(\log n)$ / $O(n)$ / $\operatorname{poly}(n)$ | $\subseteq \mathsf{L}$ / 含正则且 $\subseteq \mathsf{CSL}$ / **$=\mathsf{P}$**（Merrill & Sabharwal, ICLR 2024） | 一致权重（不随 $n$ 变）；exact 检索需 projected pre-norm |
| Decoder Transformer + CoT | $O(1)$ 位精，$O(\log n)$ 维 | $O(1)$ | $T(n)$（如 $\operatorname{poly}(n)$） | 模拟 $\mathsf{SIZE}(T(n))$；$T=\operatorname{poly}$ 刻画 **$\mathsf{P/poly}$**（Li et al., ICLR 2024） | 非一致电路视角；含必要步骤下界 |

### 5.1 单次前向传播的 $\mathsf{TC}^0$ 天花板（Merrill & Sabharwal, TACL 2023）

:::theorem 对数精度 Transformer 的 $\mathsf{TC}^0$ 上界（Merrill & Sabharwal, TACL 2023）
任何固定深度（$O(1)$ 层）、多项式宽度、数值精度为 $O(\log n)$ 比特（且 MLP 参数与操作可在线性空间内近似计算）的 Transformer，其在输入长度 $n$ 上的单次前向传播所识别的语言，均属于 **$\mathsf{L}$-一致的 $\mathsf{TC}^0$**。
（后续工作如 Merrill & Sabharwal, NeurIPS 2023 进一步将一致性收紧至 $\mathsf{DLOGTIME}$-一致 $\mathsf{TC}^0$。）
:::

**为什么注意力加权和恰好落在 $\mathsf{TC}^0$ 里？** 把单层 Transformer 拆成三个原子步骤，每一个都精准命中第 3.2 节的 $\mathsf{TC}^0$ 工具箱：
1. **注意力打分（$Q_i K_j^\top$）与 Softmax 归一化**：每对 $(i, j)$ 的内积只有常数或多项式项的 $O(\log n)$-位整数乘加，全部 $n^2$ 对可以完全并行地在 $\mathsf{TC}^0$ 内算出；对 $O(\log n)$-位定点数做指数逼近（$e^z$ 的截断有理/多项式逼近）同样停留在 $\mathsf{TC}^0$。
2. **加权求和（$\sum_{j=1}^n \alpha_{ij} V_j$）**：这是最关键的一步——把 $n$ 个 $O(\log n)$-位数值加起来再除以分母 $\sum_{j=1}^n e^{s_{ij}}$。这恰好是 **迭代加法（Iterated Addition）** 与 **整数除法**，二者全部位于 $\mathsf{TC}^0$ 中（Hesse, 2001）！
3. **残差连接、LayerNorm 与逐位置 MLP**：均是对单个位置向量（不跨位置交互）的 $O(\log n)$-位算术运算（含开方逼近），可在 $\mathsf{TC}^0$ 内常数深度完成。
4. **固定层数复合**：常数个 $\mathsf{TC}^0$ 电路串联，总深度仍为 $O(1) \times O(1) = O(1)$，规模仍为 $\operatorname{poly}(n)$！

:::warning 千万别混淆这三组前提差异！
1. **精确任务分级**：`Parity` $\notin \mathsf{AC}^0$，但 `Parity` $\in \mathsf{TC}^0$！`Dyck-k`（固定 $k$ 种括号）也在 $\mathsf{TC}^0$ 内！真正逼近 $\mathsf{TC}^0$ 理论天花板之外的，是 **$\mathsf{NC}^1$-完全**问题（如布尔公式求值 BFVP、$S_5$ 置换复合）、**$\mathsf{L}$-完全**问题（无向图连通性、带空产生式的某些 CFG 判定）和 **$\mathsf{P}$-完全**问题（一般电路求值 CVP）——而且这些负结论都以“$\mathsf{TC}^0 \subsetneq \mathsf{NC}^1$”等标准猜想为前提！
2. **精度设定决定边界**：硬注意力/常数精度模型（如 Hahn 2020；Li et al. 2024 的无 CoT 上界）甚至被压到 $\mathsf{AC}^0$ 以下，连 `Parity` 都表达不了；而若强行假设**无限实数精度**，注意力权重可以在单一实数里打包编码整段历史，上述 $\mathsf{TC}^0$ 上界立即失效。
3. **表达力 $\neq$ 长度外推（Length Extrapolation）**：即使 `Parity` 理论上在 $\mathsf{TC}^0$ 内，固定权重 Transformer 靠 Softmax 平均注意力在长序列上也会遭遇信号衰减与优化困难，在训练长度之外往往严重掉点。
:::

### 5.2 SSM（S4 / Mamba）的“状态幻觉”（Merrill, Petty & Sabharwal, ICML 2024）

Mamba、S4 等状态空间模型（SSM）常被寄予厚望：“它们长得像 RNN，维护着递推隐状态 $h_t$，总该能克服 Transformer 不能追踪状态的毛病吧？”然而，它们之所以在 GPU 上训练得像 Transformer 一样快，正是因为其递推可以写成**结合律并行前缀扫描（Associative Parallel Scan）**——这恰恰暴露了同样的并行天花板！

考虑广义线性状态递推（S4 / S6 / Mamba 的核心算子）：
$$
h_t = A(x_t)\, h_{t-1} + b(x_t), \qquad t = 1, \dots, n.
$$
正如本章练习 Q4 将要严格推导的，把仿射变换 $(A_t, b_t)$ 嵌入 $(d+1) \times (d+1)$ 分块上三角矩阵后，序列前缀状态 $h_1, \dots, h_n$ 只需 $O(\log n)$ 深度就能并行扫描完毕。更致命的是，在主流 SSM 中还有两重结构退化：
- **情况 A（输入无关矩阵，如原始 S4）**：$A(x_t) \equiv A$ 是固定常数矩阵（哪怕非对角！）。此时展开递推得 $h_t = \sum_{s=1}^{t} A^{t-s} b(x_s)$，矩阵幂 $A^{t-s}$ 完全不依赖输入，整条递推退化成固定核线性卷积——只是一次**加权求和（迭代加法）**，严格落在 $\mathsf{TC}^0$ 内！
- **情况 B（输入依赖但对角矩阵，如 Mamba / S6）**：$A(x_t) = \operatorname{diag}\bigl(\lambda_1(x_t), \dots, \lambda_d(x_t)\bigr)$。此时矩阵乘法退化为逐维**标量连乘**：
  $$
  h_{t, i} = \sum_{s=1}^{t} \left(\prod_{j=s+1}^{t} \lambda_i(x_j)\right) b_i(x_s).
  $$
  标量连乘（Iterated Multiplication）与加权和（Iterated Addition）在 $O(\log n)$-位精度下**双双位于 $\mathsf{TC}^0$ 内**！

:::theorem SSM 的“状态幻觉”（Merrill, Petty & Sabharwal, ICML 2024）
在 $O(\log n)$-位精度与固定层数设定下，广义对角/输入无关线性状态空间模型（覆盖 S4、S4D 与 Mamba 架构的核心递推层）所能识别的语言严格受限于 **$\mathsf{L}$-一致的 $\mathsf{TC}^0$**。因此，若 $\mathsf{TC}^0 \subsetneq \mathsf{NC}^1$，它们与 Transformer 一样，无法在常数深度内解决 **$S_5$ 置换复合**等非可解群状态追踪任务。
:::

**怎么才能真正打破 SSM 的“状态幻觉”？** 关键在于**非交换性（Non-commutativity）**：只有当转移矩阵 $A(x_t)$ **同时**满足“输入依赖”且“非对角”（例如允许输入选出不同的 $5 \times 5$ 置换矩阵 $P_{\sigma(x_t)}$，因为 $P_{\sigma_2} P_{\sigma_1} = P_{\sigma_2 \circ \sigma_1}$），其连乘 $A(x_n)\cdots A(x_1)$ 才变成真正的**迭代矩阵乘法（Iterated Matrix Multiplication）**，从而突破 $\mathsf{TC}^0$ 并具备 $\mathsf{NC}^1$-完全的表达力——但代价是失去低成本标量并行扫描，或必须加深网络层数（如 $O(\log n)$ 层树状复合）。

### 5.3 正面图景：与 MPC 并行计算的等价性（Sanford, Hsu & Telgarsky, ICML 2024）

不要误以为电路复杂性只带来“这也不行、那也不行”的坏消息！从正面看，Self-Attention 拥有一种极为罕见的全局通信能力：**任意两个位置之间只需 $1$ 层就能直接交换信息**。Sanford、Hsu 与 Telgarsky 用分布式计算模型 **MPC（Massively Parallel Computation）** 给出了精准刻画。

在 MPC 模型中，$n$ 个输入数据分散存放在若干台处理器（机器）上，每台机器局部内存为 $O(n^\delta)$（$\delta \in (0,1)$ 常数），总内存为 $\operatorname{poly}(n)$；每一轮通信中，各台机器并行地向其他机器收发总量不超过自身内存的消息，随后执行局部计算。

:::theorem Transformer 与 MPC 的等价性（Sanford, Hsu & Telgarsky, ICML 2024，陈述）
在适当的宽度、嵌入维度与精度（对数级至亚线性局部内存对应参数）下，常数层 Self-Attention Transformer 与 **常数轮 MPC 算法** 可以相互模拟；因此，**$O(\log n)$ 层 Transformer** 恰好能高效解决那些只需 $O(\log n)$ 轮 MPC 的并行图与组合问题（如链表可达性、图连通分量、最小生成树等）。
:::

**直观引擎：指针倍增（Pointer Doubling）。** 想象一条长度为 $n$ 的单向链表（或函数图）分散在 $n$ 个 token 上，每个 token $u$ 只知道自己的直接后继 `next[u]`。串行图灵机（或单遍 RNN）要从头追到尾需要 $O(n)$ 步；而 $O(\log n)$ 层的 Transformer 在第 $r$ 层让所有 token **同时**把“我现在的目标 $p^{(r-1)}(u)$”当作 Query，去 Attention 检索目标节点上的指针 $p^{(r-1)}(p^{(r-1)}(u))$，一步就把跳跃跨度**翻倍**（$1 \to 2 \to 4 \to \dots \to 2^r$）！只需 $R = \lceil \log_2 n \rceil$ 层，跨度便覆盖整条链表（练习 Q5 将要求你严密写出带目标检测标记的循环不变式）。对比之下，在通信复杂性视角下（Module 3 将证明），固定 $1$ 层低带宽架构连跳 $2$ 步（`Pointer Chasing`）都会撞墙！

### 5.4 Chain-of-Thought 的复杂性本质：用时间换深度

既然固定常数层 Transformer 被锁死在 $\mathsf{TC}^0$，那为什么大模型只要写出一行行草稿纸（Chain-of-Thought），就能做多步算术、代码调试乃至复杂的符号推理？复杂性理论给出了最透彻的一句话：**CoT 把 Transformer 从“常数深度并行电路”升级成了“每步读写显存草稿的串行图灵机”——用自回归步数 $T(n)$ 换取原本缺失的深度！**

:::theorem CoT 赋予 Transformer 的精确表达力（Merrill & Sabharwal, ICLR 2024）
考虑一个**固定深度、固定有限词表、$O(\log n)$-位精度、权重一致（不随 $n$ 变化）**且采用 **projected pre-norm**（标准 pre-norm 的线性投影推广，用于在变长上下文中避免层归一化冲淡位置/计数精度）的 Decoder-Only Transformer，允许其在给出最终答案前自回归生成 $T(n)$ 个 CoT 中间 token。记其可识别语言类为 $\operatorname{CoT}[T(n)]$，则：
1. **对数步数**：$\operatorname{CoT}[O(\log n)] \subseteq \mathsf{L}$（相比无 CoT 的 $\mathsf{TC}^0$ 仅小幅跃升）；
2. **线性步数**：$\operatorname{CoT}[O(n)]$ 包含**所有正则语言**（含 $S_5$ 置换复合等 $\mathsf{NC}^1$-完全语言！），且仍受限于线性空间语言 $\mathsf{DSPACE}(O(n)) \subseteq \mathsf{CSL}$（上下文有关语言）；
3. **多项式步数**：当允许 $T(n) = \operatorname{poly}(n)$ 步 CoT 时，精确刻画确定性多项式时间：
$$
\operatorname{CoT}\bigl[\operatorname{poly}(n)\bigr] = \mathsf{P}.
$$
:::

**核心构造蓝图（不跳过关键技巧！）：**
- **上界（为什么不能超出 $\mathsf{L}$ / $\mathsf{DSPACE}(O(n))$ / $\mathsf{P}$？）**：每个 CoT token 来自固定有限词表（仅 $O(1)$ 比特），故存储已生成的 $T(n)$ 个 token 只需 $O(T(n))$ 比特空间。每生成下一个 token，只需在长度为 $n + T(n)$ 的上下文上运行**一次**固定深度、$O(\log n)$ 精度的前向传播；由定理 5.1，单次前向位于 $\mathsf{L}$-一致 $\mathsf{TC}^0$，额外工作空间只需 $O(\log(n + T(n)))$（每步复用），总耗时 $\operatorname{poly}(n + T(n))$。
  - $T(n) = O(\log n) \implies$ 总空间 $O(\log n) \implies \subseteq \mathsf{L}$；
  - $T(n) = O(n) \implies$ 总空间 $O(n) \implies \subseteq \mathsf{DSPACE}(O(n)) \subseteq \mathsf{CSL}$；
  - $T(n) = \operatorname{poly}(n) \implies$ 总时间 $T(n) \cdot \operatorname{poly}(n + T(n)) = \operatorname{poly}(n) \implies \subseteq \mathsf{P}$！
- **下界（$\mathsf{P} \subseteq \operatorname{CoT}[\operatorname{poly}(n)]$：如何用固定词表模拟任意图灵机？）**：给定在时间 $T(n) = \operatorname{poly}(n)$ 内运行（并带左边界约定）的单带图灵机 $M$，每生成一个 CoT token $c_t$，代表图灵机第 $t$ 步的**局部更新记录** $(q_t, a_t, d_t)$，其中 $q_t \in Q$ 为新状态，$a_t \in \Gamma$ 为刚写入字符，$d_t \in \{-1, 0, +1\}$ 为读写头移动方向。全部合法三元组只有有限个（$O(1)$ 词表大小！）。难点在于：**词表放不下 $O(\log n)$ 比特的读写头坐标 $j_t$，模型怎么知道当前读写头下面原本写着什么字符？** 构造精妙地只用了常数层注意力：
  1. **隐式求和算坐标**：位置 $t$ 利用均匀平均注意力汇总此前全部移动增量 $d_s$（$s < t$），配合 projected pre-norm 保留长度缩放信息，直接在 $O(\log n)$-位残差流里恢复出当前精确坐标 $j_t = \sum_{s < t} d_s$（历史每个位置 $s$ 也同步算出自己的 $j_s$）；
  2. **二次惩罚 + 最近优先检索**：下一层注意力以 $-(j_s - j_t)^2$ 惩罚一切与当前坐标不重合的历史位置 $s < t$，并叠加一个极小的单调递增位置偏置，强制注意力权重集中到**满足 $j_s = j_t$ 的最大（最近一次写入）下标 $s^*$** 上，取回当时写入的字符 $a_{s^*}$！（若此前从未访问过 $j_t$，则改从输入区位置 $j_t$ 读取 $x_{j_t}$ 或空白符 $\sqcup$。）
  3. **查表转移并吐出 token**：有了当前状态 $q_{t-1}$ 与刚取回的字符 $a_{\mathrm{cur}}$，逐位置 MLP 执行有限查表 $\delta(q_{t-1}, a_{\mathrm{cur}}) = (q_t, a_t, d_t)$ 并输出下一个 CoT token！
  - 对于正则语言，DFA 只需单向扫描输入，总步数 $T(n) = n$，故 $\mathsf{REG} \subseteq \operatorname{CoT}[O(n)]$！对于一般 $\mathsf{P}$ 问题，总步数 $T(n) = \operatorname{poly}(n)$，精确匹配 $\mathsf{P}$！

```viz
{"id": "cot-depth-time", "caption": "拖动 CoT 草稿步数预算 T(n)（0 → O(log n) → O(n) → poly(n)），对比固定深度 Transformer 的计算路径展开过程及其对应的复杂性类跃迁（TC⁰ → L → CSL/含 REG → P）"}
```

此外，**Li, Liu, Zhou 与 Ma（ICLR 2024）** 从一个互补的**非一致 / 电路求值**角度给出了更紧的对照结论，专门刻画了“本质串行问题”：

:::proposition 常数精度 CoT 的电路模拟定理（Li, Liu, Zhou & Ma, ICLR 2024，陈述）
对于固定深度、**常数比特精度**（$O(1)$-bit precision）、嵌入维度 $O(\log n)$ 的 Decoder-Only Transformer：
1. **无 CoT 时**：单次前向传播只能解决 **$\mathsf{AC}^0$** 中的问题（比对数精度版本的 $\mathsf{TC}^0$ 还要严格更弱！）；
2. **有 $T(n)$ 步 CoT 时**：它可以精确模拟任意规模为 $T(n)$ 的布尔电路（即 **$\mathsf{SIZE}(T(n))$**，因为每步 CoT 只需用注意力按编号检索前面已算好的至多 $2$ 个子门结果，再执行一个常数门运算并吐出该门的输出比特！）。特别地，取 $T(n) = \operatorname{poly}(n)$ 恰好刻画 **$\mathsf{P/poly}$**。
:::

两篇 ICLR 2024 论文完美互补：Merrill & Sabharwal 锁定在**一致权重 + $O(\log n)$ 精度 $\iff \mathsf{P}$**；Li et al. 锁定在**非一致回路 + $O(1)$ 精度 $\iff \mathsf{P/poly}$**，并揭示了 $T(n)$ 的下界与电路规模（串行依赖步数）的直接耦合。

:::ai-bridge 严格证明的边界 vs 现实大模型的鸿沟
- **严格定理**：给定无限精确的 $O(\log n)$ 缩放和合适归一化，固定层数 Transformer 配上 $\operatorname{poly}(n)$ 步 CoT 在**表达力**上等于 $\mathsf{P}$——这意味着“思考更久（Test-Time Compute）”并非工程玄学，而是从根本上突破了 $\mathsf{TC}^0$ 并发壁垒。
- **经验观察 / 猜想 / 工程差距**：
  1. 理论只保证“**存在**一份权重能模拟图灵机”，并不保证梯度下降在自然文本上能学到那份精巧的 $-(j_s - j_t)^2$ 检索电路，也不保证生成的草稿不会累积错误。
  2. 真实 LLM 面临上下文窗口 $L_{\max}$ 上限（有限 $L_{\max}$ 下退化为有限状态/固定规模电路），以及浮点精度（`bf16` 只有 7 位尾数）与 $\Theta(\log n)$ 需求之间的长期张力。
  3. CoT 之所以能解 `P`，前提是允许**串行生成 $\operatorname{poly}(n)$ token**；至于在**非确定性猜测 + 可验证性（$\mathsf{NP}$）**方面，单条贪心 CoT 仍受限于 $\mathsf{P}$，要突破 $\mathsf{P}$ 就得结合搜索/采样与验证器（回到 M1 的 RLVR 与验证不对称！）。
:::

## 6. 最小 PyTorch 实验骨架：无 CoT、CoT 与对角线性递推的长度外推

下面这段紧凑的 PyTorch 代码搭建了一个对比实验台，用于直观检验本章核心理论现象：在 **Parity**（$\notin \mathsf{AC}^0$, $\in \mathsf{TC}^0$）与 **$S_5$ 置换复合**（$\mathsf{NC}^1$-完全，猜测 $\notin \mathsf{TC}^0$）两项任务上，比较三种极简架构——(1) 无 CoT 并行 Transformer、(2) 带逐步状态草稿的自回归 CoT Transformer、(3) 对角线性递推（SSM 风格）——在训练长度（例如 $n \le 16$）上的拟合能力，以及向更长序列（$n = 32, 64$）**长度外推（OOD）**时的崩塌规律。

```python
import random
from itertools import permutations
import torch
import torch.nn as nn
import torch.nn.functional as F

# ---------- 1. 数据生成：Parity 与 S_5 置换复合 ----------
S5_LIST = list(permutations(range(5)))           # |S_5| = 120
S5_TO_ID = {p: i for i, p in enumerate(S5_LIST)}

def compose_s5(p, q):
    return tuple(p[q[i]] for i in range(5))

def make_s5_batch(batch_size: int, seq_len: int, device: str = "cpu"):
    """返回输入置换序列 [B, L] 与每一步的前缀复合标签 [B, L]"""
    xs = torch.randint(0, len(S5_LIST), (batch_size, seq_len))
    ys = torch.zeros_like(xs)
    for b in range(batch_size):
        acc = (0, 1, 2, 3, 4)                    # 单位元 id
        for t in range(seq_len):
            acc = compose_s5(S5_LIST[xs[b, t].item()], acc)
            ys[b, t] = S5_TO_ID[acc]
    return xs.to(device), ys.to(device)

def make_parity_batch(batch_size: int, seq_len: int, device: str = "cpu"):
    xs = torch.randint(0, 2, (batch_size, seq_len))
    ys = torch.cumsum(xs, dim=1) % 2             # 每一步的前缀奇偶性 [B, L]
    return xs.to(device), ys.to(device)

# ---------- 2. 三种极简架构 ----------
class NoCoTTransformer(nn.Module):
    """固定深度并行 Transformer，直接从末位隐状态预测最终答案（无中间状态监督/自回归）"""
    def __init__(self, vocab_size: int, num_classes: int, d: int = 64, nlayer: int = 2, max_len: int = 128):
        super().__init__()
        self.tok = nn.Embedding(vocab_size, d)
        self.pos = nn.Embedding(max_len, d)
        layer = nn.TransformerEncoderLayer(d_model=d, nhead=4, dim_feedforward=2 * d, batch_first=True)
        self.enc = nn.TransformerEncoder(layer, num_layers=nlayer)
        self.head = nn.Linear(d, num_classes)

    def forward(self, x):
        B, L = x.shape
        pos = torch.arange(L, device=x.device).unsqueeze(0)
        h = self.enc(self.tok(x) + self.pos(pos))
        return self.head(h[:, -1])               # [B, C] 只输出最终状态

class CoTStateTransformer(nn.Module):
    """自回归 CoT：逐 token 输出前缀中间状态 s_1, ..., s_L（推理时串行喂回）"""
    def __init__(self, vocab_size: int, num_classes: int, d: int = 64, nlayer: int = 2, max_len: int = 128):
        super().__init__()
        self.in_tok = nn.Embedding(vocab_size, d)
        self.state_tok = nn.Embedding(num_classes + 1, d)  # num_classes 作为 <BOS>
        self.pos = nn.Embedding(max_len, d)
        layer = nn.TransformerEncoderLayer(d_model=d, nhead=4, dim_feedforward=2 * d, batch_first=True)
        self.enc = nn.TransformerEncoder(layer, num_layers=nlayer)
        self.head = nn.Linear(d, num_classes)
        self.bos = num_classes

    def forward(self, x, prev_states):
        """训练时 teacher-forcing: prev_states = [<BOS>, y_0, ..., y_{L-2}]"""
        B, L = x.shape
        pos = torch.arange(L, device=x.device).unsqueeze(0)
        h = self.tok_mix(x, prev_states) + self.pos(pos)
        mask = torch.triu(torch.ones(L, L, device=x.device, dtype=torch.bool), diagonal=1)
        return self.head(self.enc(h, mask=mask)) # [B, L, C]

    def tok_mix(self, x, prev_states):
        return self.in_tok(x) + self.state_tok(prev_states)

    @torch.no_grad()
    def generate_final(self, x):
        B, L = x.shape
        states = torch.full((B, 1), self.bos, dtype=torch.long, device=x.device)
        for t in range(L):                       # T(n) = L 步串行 CoT！
            logits = self.forward(x[:, : t + 1], states)
            nxt = logits[:, -1].argmax(dim=-1, keepdim=True)
            states = torch.cat([states, nxt], dim=1)
        return states[:, -1]

class DiagonalSSM(nn.Module):
    """极简对角线性递推 h_t = diag(a(x_t)) * h_{t-1} + b(x_t)（等价于可并行扫描）"""
    def __init__(self, vocab_size: int, num_classes: int, d: int = 64):
        super().__init__()
        self.emb = nn.Embedding(vocab_size, d)
        self.to_a = nn.Linear(d, d)
        self.to_b = nn.Linear(d, d)
        self.head = nn.Linear(d, num_classes)

    def forward(self, x):
        B, L = x.shape
        u = self.emb(x)
        # sigmoid 将对角系数限制在 (0, 1) 以模拟常见稳定衰减 SSM；亦可去掉对比符号翻转
        a = torch.sigmoid(self.to_a(u))
        b = self.to_b(u)
        h = torch.zeros(B, a.shape[-1], device=x.device)
        for t in range(L):                       # 数学上等价于 O(log L) 深度并行扫描
            h = a[:, t] * h + b[:, t]
        return self.head(h)                      # [B, C]

# ---------- 3. 实验主循环骨架 ----------
def quick_eval(task="s5", train_len=12, test_lens=(12, 24, 48), steps=400, device="cpu"):
    vocab, ncls, maker = (2, 2, make_parity_batch) if task == "parity" else (120, 120, make_s5_batch)
    models = {
        "NoCoT-TF": NoCoTTransformer(vocab, ncls).to(device),
        "CoT-TF":   CoTStateTransformer(vocab, ncls).to(device),
        "Diag-SSM": DiagonalSSM(vocab, ncls).to(device),
    }
    for name, m in models.items():
        opt = torch.optim.AdamW(m.parameters(), lr=3e-3)
        for _ in range(steps):
            L = random.randint(2, train_len)
            x, y = maker(64, L, device)
            opt.zero_grad()
            if name == "CoT-TF":
                bos = torch.full((x.size(0), 1), m.bos, dtype=torch.long, device=device)
                logits = m(x, torch.cat([bos, y[:, :-1]], dim=1))
                loss = F.cross_entropy(logits.reshape(-1, ncls), y.reshape(-1))
            else:
                loss = F.cross_entropy(m(x), y[:, -1])
            loss.backward()
            opt.step()
        m.eval()
        accs = {}
        for Lt in test_lens:
            xt, yt = maker(256, Lt, device)
            with torch.no_grad():
                pred = m.generate_final(xt) if name == "CoT-TF" else m(xt).argmax(dim=-1)
            accs[Lt] = round((pred == yt[:, -1]).float().mean().item(), 3)
        print(f"[{task}] {name:9s} -> exact acc by len: {accs}")

if __name__ == "__main__":
    quick_eval("parity")
    quick_eval("s5")
```

**动手观察建议**：在 `s5` 任务中试着给 `CoT-TF` 使用相对/无位置编码的局部注意力（只关注最新输入 $x_t$ 和上一状态 $s_{t-1}$），你会看到它在长度 $n = 24, 48$ 上近乎完美外推；而把 `Diag-SSM` 的 `torch.sigmoid` 改成 `torch.tanh`（允许 $-1$ 特征值）后，它在 `parity` 上的表现会戏剧性改善（因为 $(-1)^{\sum x_i}$ 恰是标量乘积！），但在非交换的 $S_5$ 上依然撞上理论天花板！

## 7. 分层练习

:::exercise 练习 Q1（基础）：手动核验 $\mathbb{F}_3$ 上的单门多项式逼近
1. 在 $\mathbb{F}_3$ 上验证多项式 $1 - (x_1 + x_2 + x_3)^2 \pmod 3$ 在全部 $8$ 个输入 $(x_1, x_2, x_3) \in \{0,1\}^3$ 上精确等于 $\mathsf{MOD}_3(x_1, x_2, x_3)$。
2. 对 $\mathsf{OR}_2(x_1, x_2)$ 构造引理 1 的随机多项式 $P_{\mathsf{OR}}$（分别取 $r^{(j)} \sim \mathrm{Unif}(\mathbb{F}_3^2)$ 与 $r^{(j)} \sim \mathrm{Unif}(\{0,1\}^2)$）。对每个输入 $(x_1, x_2) \in \{0,1\}^2$ 精确枚举计算 $\ell = 1$ 与 $\ell = 2$ 时的错误概率，比较两种随机分布的差异。
3. 为什么对无界扇入 $\mathsf{OR}_k$ **不能**直接用精确多线性多项式 $1 - \prod_{i=1}^k (1 - x_i)$？指出它的精确次数。

:::hint
第 1 问按汉明权重 $w = x_1 + x_2 + x_3 \in \{0, 1, 2, 3\}$ 分组即可。第 2 问对 $(1, 1)$ 枚举 $\mathbb{F}_3^2$ 的 $9$ 个系数对 $(r_1, r_2)$，数一数有多少对满足 $r_1 + r_2 \equiv 0 \pmod 3$。第 3 问展开后看最高次项 $x_1 x_2 \cdots x_k$ 在 $\mathbb{F}_3$ 里的系数是否非零。
:::

:::solution
1. **$\mathsf{MOD}_3$ 验证**：令 $w = x_1 + x_2 + x_3$：
   - $w = 0$（$(0,0,0)$）：$1 - 0^2 = 1$（且 $0 \equiv 0 \pmod 3$，匹配）；
   - $w = 1$（$(1,0,0),(0,1,0),(0,0,1)$）：$1 - 1^2 = 0$（匹配）；
   - $w = 2$（$(1,1,0),(1,0,1),(0,1,1)$）：$1 - 4 = -3 \equiv 0 \pmod 3$（匹配）；
   - $w = 3$（$(1,1,1)$）：$1 - 9 = -8 \equiv 1 \pmod 3$（且 $3 \equiv 0 \pmod 3$，匹配）。
   全部 $8$ 个布尔输入均零误差精确匹配。

2. **$\mathsf{OR}_2$ 错误概率精确枚举**：
   - **分布 A：$r^{(j)} \sim \mathrm{Unif}(\mathbb{F}_3^2)$（共 $9$ 种等概率组合）**。单次试验 $L(x) = r_1 x_1 + r_2 x_2 \equiv 0 \pmod 3$ 的计数：
     - $x = (0,0)$：恒为 $0$，输出 $0$ 正确，故 $\ell=1,2$ 错误率均为 **$0$**；
     - $x = (1,0)$：$r_1 = 0$（$(0,0),(0,1),(0,2)$ 共 $3$ 种），单次错率 $3/9 = 1/3$，故 $\ell=1$ 为 **$1/3$**，$\ell=2$ 为 $(1/3)^2 =$ **$1/9$**；
     - $x = (0,1)$：对称，单次 **$1/3$**，$\ell=2$ 为 **$1/9$**；
     - $x = (1,1)$：$r_1 + r_2 \equiv 0 \pmod 3$（$(0,0),(1,2),(2,1)$ 共 $3$ 种），单次错率 $3/9 = 1/3$，故 $\ell=1$ 为 **$1/3$**，$\ell=2$ 为 **$1/9$**。
   - **分布 B：$r^{(j)} \sim \mathrm{Unif}(\{0,1\}^2)$（共 $4$ 种等概率组合）**：
     - $x = (0,0)$：错率 **$0$**；
     - $x = (1,0)$：$r_1 = 0$（$(0,0),(0,1)$ 共 $2$ 种），错率 **$1/2$**（$\ell=2$ 为 **$1/4$**）；
     - $x = (0,1)$：对称，错率 **$1/2$**（$\ell=2$ 为 **$1/4$**）；
     - $x = (1,1)$：$r_1 + r_2 \in \{0,1,2\}$，模 $3$ 为 $0$ 当且仅当 $(0,0)$（$1$ 种），错率 **$1/4$**（$\ell=2$ 为 **$1/16$**）。
   **比较**：分布 A 在最坏非零输入上的错误率严格更优（$1/3$ 对比 $1/2$），且对一切非零输入均匀等于 $1/3$；分布 B 只在权重恰为 $2$ 时因 $1+1=2 \not\equiv 0$ 偶然占优，但在权重 $1$ 上退化到 $1/2$。

3. **为何必须引入随机化**：布尔函数 $\{0,1\}^k \to \mathbb{F}_3$ 在 $\mathbb{F}_3$ 上有**唯一**的多线性多项式表示（因为多线性单项式共有 $2^k$ 个，恰好构成维度 $2^k$ 的函数空间的一组基）。对 $\mathsf{OR}_k$，这个唯一多项式是 $1 - \prod_{i=1}^k (1 - x_i)$，其最高次单项式 $x_1 x_2 \cdots x_k$ 的系数为 $-(-1)^k = (-1)^{k-1} \in \{1, -1\}$，在 $\mathbb{F}_3$ 中**非零**！因此精确表示的次数高达 $k$，当 $k = n$ 时深度 $1$ 就耗尽了所有次数预算；只有允许 $3^{-\ell}$ 错误率，才能把次数压到与扇入 $k$ **完全无关**的 $2\ell$。
:::
:::

:::exercise 练习 Q2（进阶）：阈值电路的 Shannon 参数计数下界
设一个无界扇入**有界权重阈值电路**有 $n$ 个输入与 $s$ 个内部阈值门，每个门计算 $\mathbf{1}\bigl[\sum_{u} w_u z_u \ge \theta\bigr]$，其中每条可能输入连线的整数权重满足 $|w_u| \le W$（$w_u = 0$ 表示无连线），$W \ge 1$ 为整数（可将其看作 $b = \lceil \log_2(2W+1) \rceil$ 比特量化权重），阈值 $\theta$ 为任意整数。
1. 证明：当 $s \ge n$ 时，能被此类规模不超过 $s$ 的阈值电路计算的 $n$ 元布尔函数总数满足
   $$
   N_{\mathrm{THR}}(s) \le 2 s \cdot \bigl(2W(n+s) + 1\bigr)^s \cdot (2W+1)^{s(n+s)}.
   $$
2. 由此推出：对于固定位宽 $b = \lceil \log_2(2W+1) \rceil$（$b \ge 2$），当 $n$ 充分大时，几乎所有 $n$ 元布尔函数都需要至少 $s = \Omega\!\left(2^{n/2} / \sqrt{b}\right)$ 个阈值门（即总参数量 $P = s(n+s) = \Omega(2^n / b)$）！并与有界扇入电路的 $\Omega(2^n / n)$ 门数下界对比解释。

:::hint
对于单个阈值门，其输入节点集合最多有 $n + s$ 个，故权重向量有 $(2W+1)^{n+s}$ 种选择；由于每个 $z_u \in \{0,1\}$ 且 $|w_u| \le W$，加权和 $\sum w_u z_u$ 必定落在整数区间 $[-W(n+s), W(n+s)]$ 内，因此不同等效阈值 $\theta$ 只有 $2W(n+s)+1$ 种（外加全 $0$/全 $1$ 可直接由两端阈值覆盖）。对 $t = 0, \dots, s$ 求和后取以 $2$ 为底的对数，并与 $2^n$ 比较即可。
:::

:::solution
1. **计数上界**：先固定精确门数 $t$（$1 \le t \le s$）。每个内部门 $g_i$（$i = 1, \dots, t$）的完整描述包括：
   - 对全部 $n + t$ 个节点（$n$ 个输入 + $t$ 个内部门）赋予整数权重 $w_{i, u} \in \{-W, \dots, W\}$，共 $(2W+1)^{n+t}$ 种选择（未连线等价于权重 $0$；不排除环路只会放大上界）。
   - 阈值 $\theta_i$：因所有 $z_u \in \{0,1\}$，总和 $S_i = \sum_u w_{i,u} z_u$ 恒满足 $-W(n+t) \le S_i \le W(n+t)$。故对任意 $\theta_i \le -W(n+t)$ 该门恒为 $1$（可统一取权重全 $0$、$\theta_i = 0$）；对任意 $\theta_i > W(n+t)$ 该门恒为 $0$（可统一取权重全 $0$、$\theta_i = 1 \in [-W(n+t), W(n+t)]$，因 $W \ge 1, n+t \ge 2$）。因此仅取 $\theta_i \in \{-W(n+t), \dots, W(n+t)\}$（共 $2W(n+t)+1$ 种）即已覆盖全部可能布尔行为。
   - 固定输出门为 $g_t$（在极小电路中输出必为某个内部门，可任意重标为 $g_t$）。
   于是规模恰为 $t$ 的阈值函数个数 $M_{\mathrm{THR}}(t) \le \bigl[(2W(n+t)+1)(2W+1)^{n+t}\bigr]^t$。注意到 $t \mapsto \bigl[(2W(n+t)+1)(2W+1)^{n+t}\bigr]^t$ 随 $t$ 递增，故对 $1 \le t \le s$ 每项均不超过 $t = s$ 时的值；再计入 $t = 0$（至多 $n \le s$ 个函数），得到
   $$
   N_{\mathrm{THR}}(s) \le n + s \cdot \bigl(2W(n+s)+1\bigr)^s (2W+1)^{s(n+s)} \le 2s \cdot \bigl(2W(n+s)+1\bigr)^s (2W+1)^{s(n+s)}.
   $$

2. **渐近门数与参数量下界**：利用 $b = \lceil \log_2(2W+1) \rceil \ge \log_2(2W+1)$ 及 $2W(n+s)+1 \le (2W+1)(n+s) \le 2^b \cdot 2s$（假设 $s \ge n$，则 $n + s \le 2s$），两边取 $\log_2$：
   $$
   \log_2 N_{\mathrm{THR}}(s) \le 1 + \log_2 s + s\bigl(b + 1 + \log_2 s\bigr) + 2 b s^2.
   $$
   选取 $s = \left\lfloor \frac{2^{n/2}}{2\sqrt{b}} \right\rfloor$（设 $b$ 固定或 $b = O(\operatorname{poly}(n))$，当 $n$ 充分大时 $s \ge n$ 且 $2 b s^2 \le 2b \cdot \frac{2^n}{4b} = \frac{1}{2} 2^n$）。同时次要项 $s(b + 1 + \log_2 s) = O(2^{n/2} \cdot (n + \sqrt{b})) = o(2^n)$！因此对充分大的 $n$：
   $$
   \log_2 N_{\mathrm{THR}}(s) \le \frac{1}{2} 2^n + o(2^n) \le \frac{3}{4} 2^n \implies \frac{N_{\mathrm{THR}}(s)}{2^{2^n}} \le 2^{-2^n / 4} \to 0.
   $$
   故几乎所有 $n$ 元布尔函数都需要 $s > \frac{2^{n/2}}{2\sqrt{b}} = \Omega\!\left(2^{n/2}/\sqrt{b}\right)$ 个门！

   **本质对比**：有界扇入电路每个门只带 $O(1)$ 个参数（$2$ 条连线），所以门数 $s$ 与参数量同阶，均为 $\Omega(2^n / n)$；而无界扇入门的单个神经元可以连接所有 $n + s$ 个前驱节点，携带 $O(s)$ 个参数，总参数量是 $P = \Theta(s^2)$。因此从“信息比特总数必须盖过 $2^n$ 比特函数真值表”看，两者**完全统一**：总参数比特数 $b \cdot P$ 都必须达到 $\Omega(2^n)$，故阈值网络总参数量仍需 $\Omega(2^n / b)$，只是平方根效应把“门数”从 $2^n/n$ 压成了 $2^{n/2}/\sqrt{b}$！
:::
:::

:::exercise 练习 Q3（进阶）：一元语言与 $\mathsf{P/poly}$ 的不可数性
1. 证明：**每一个**一元语言 $L \subseteq \{1\}^*$ 都属于 $\mathsf{P/poly}$（哪怕 $L$ 完全不可计算）。
2. 利用第 1 问说明 $|\mathsf{P/poly}| = 2^{\aleph_0}$（不可数），而所有可判定语言集合 $\mathsf{R}$ 与 $\mathsf{P}$ 都是可数的（$\aleph_0$），从而从基数角度再一次确认 $\mathsf{P} \subsetneq \mathsf{P/poly}$。
3. 简述：如果把 $\mathsf{P/poly}$ 替换为 $\mathsf{P}$-一致 $\mathsf{P/poly}$，上述一元停机语言 $UH$ 还在其中吗？为什么？

:::hint
第 1 问直接照搬定理 2.3 第一步的“常数 $0$ 或全 $1$ 与树”构造。第 2 问指出 $\{1\}^*$ 是可数无穷集，其幂集 $\mathcal{P}(\{1\}^*)$ 与实数集等势（$2^{\aleph_0}$），而每台图灵机都有有限二进制描述。第 3 问用“$\mathsf{P}$-一致电路族可在多项式时间内求出 $C_n$ 并求值”导出矛盾。
:::

:::solution
1. 任取 $L \subseteq \{1\}^*$。对每个 $n \ge 0$ 定义电路 $C_n$：若 $1^n \notin L$（$n=0$ 时指 $\varepsilon \notin L$），取常数门 $0$（规模 $\le 1$）；若 $1^n \in L$，取 $C_0 \equiv 1$，取 $C_1(x_1) = x_1$，对 $n \ge 2$ 取平衡 $\mathsf{AND}_2$ 二叉树计算 $\bigwedge_{i=1}^n x_i$（规模 $n-1$）。对一切 $n$，长度 $n$ 的输入里除 $1^n$ 外全不属于 $L$，故 $C_n$ 精确判定 $L \cap \{0,1\}^n$，且 $s(C_n) \le n = \operatorname{poly}(n)$。因此 $L \in \mathsf{P/poly}$。

2. 一元字符串集合 $\{1\}^* = \{1^0, 1^1, 1^2, \dots\}$ 与自然数 $\mathbb{N}$ 一一对应，故其全部子集（全部一元语言）的基数为 $|\mathcal{P}(\{1\}^*)| = 2^{\aleph_0}$。由第 1 问，$\mathcal{P}(\{1\}^*) \subseteq \mathsf{P/poly} \subseteq \mathcal{P}(\{0,1\}^*)$，由 Cantor–Bernstein 定理得 $|\mathsf{P/poly}| = 2^{\aleph_0}$（不可数）。相反，每个可判定语言都对应至少一台图灵机，而每台图灵机都有有限二进制编码（位于可数集合 $\{0,1\}^*$ 中），故 $|\mathsf{P}| \le |\mathsf{R}| \le \aleph_0$。两类基数不等，立刻推出 $\mathsf{P} \subsetneq \mathsf{R} \subsetneq \mathsf{P/poly}$。

3. **不在**。若 $UH$ 属于 $\mathsf{P}$-一致 $\mathsf{P/poly}$，则存在确定性多项式时间图灵机 $G$ 在输入 $1^n$ 上输出 $\langle C_n \rangle$。于是判定 $UH$ 的算法就很简单：输入 $x$（长度 $n$），先调用 $G(1^n)$ 算出 $\langle C_n \rangle$，再按拓扑顺序模拟 $C_n(x)$ 并返回结果。整个过程甚至在多项式时间内停机！这与 $UH$ 不可判定直接矛盾。（事实上，$\mathsf{P}$-一致 $\mathsf{P/poly} = \mathsf{P}$。）因此非一致 $\mathsf{P/poly}$ 真正多出来的能力来自“无需算法即可免费指定无穷序列 $\{C_n\}$”。
:::
:::

:::exercise 练习 Q4（核心映射）：仿射递推的 $O(\log n)$ 深度并行扫描
考虑任意广义线性状态递推（S4 / Mamba 均属其特例）：给定初始向量 $h_0 \in \mathbb{R}^d$ 与输入相关的矩阵-向量序列 $\{(A_t, b_t)\}_{t=1}^n$（$A_t \in \mathbb{R}^{d \times d}, b_t \in \mathbb{R}^d$），按
$$
h_t = A_t h_{t-1} + b_t \qquad (t = 1, \dots, n)
$$
生成全部状态 $h_1, \dots, h_n$。
1. 定义二元算子 $(A_2, b_2) \circ (A_1, b_1) = (A_2 A_1,\, A_2 b_1 + b_2)$。证明 $\circ$ 满足**结合律**，并用 $(d+1)\times(d+1)$ 分块矩阵解释它的本质。
2. 设计一个并行算法，在 **$O(\log n)$ 并行深度**、**$O(n)$ 次 $\circ$ 运算**（总工作量）内同时算出全部前缀状态 $h_1, \dots, h_n$。
3. 结合该公式说明：为什么 $A_t$ 为**对角矩阵**时（如 Mamba）整体落入 $\mathsf{TC}^0$，而当 $A_t$ 可取任意 $5 \times 5$ **置换矩阵**时，该递推就能解决 $\mathsf{NC}^1$-完全的 $S_5$ 字问题？

:::hint
第 1 问既可直接展开三重复合验证，也可嵌入齐次矩阵 $M_t = \begin{pmatrix} A_t & b_t \\ \mathbf{0}^\top & 1 \end{pmatrix}$ 并利用普通矩阵乘法结合律。第 2 问使用经典的 Blelloch 上扫-下扫（Up-sweep / Down-sweep）二叉树前缀扫描（或简化版倍增 Hillis–Steele 扫描，但注意 Hillis–Steele 是 $O(n\log n)$ 次运算，Blelloch 才是严格 $O(n)$ 次！）。第 3 问验证 $(P_\sigma)_{i,j} = \mathbf{1}[i = \sigma(j)]$ 满足 $P_{\sigma_2} P_{\sigma_1} = P_{\sigma_2 \circ \sigma_1}$。
:::

:::solution
1. **结合律与分块矩阵嵌入**：先做直接代数验证。对于任意三组仿射对 $(A_3, b_3), (A_2, b_2), (A_1, b_1)$：
   $$
   \begin{aligned}
   \bigl((A_3, b_3) \circ (A_2, b_2)\bigr) \circ (A_1, b_1) &= (A_3 A_2,\, A_3 b_2 + b_3) \circ (A_1, b_1) \\
   &= \bigl(A_3 A_2 A_1,\, A_3 A_2 b_1 + A_3 b_2 + b_3\bigr), \\
   (A_3, b_3) \circ \bigl((A_2, b_2) \circ (A_1, b_1)\bigr) &= (A_3, b_3) \circ (A_2 A_1,\, A_2 b_1 + b_2) \\
   &= \bigl(A_3 A_2 A_1,\, A_3(A_2 b_1 + b_2) + b_3\bigr) \\
   &= \bigl(A_3 A_2 A_1,\, A_3 A_2 b_1 + A_3 b_2 + b_3\bigr).
   \end{aligned}
   $$
   两者完全相等！而且其本质就是齐次坐标下的 $(d+1)\times(d+1)$ 分块矩阵乘法：
   $$
   M_t = \begin{pmatrix} A_t & b_t \\ \mathbf{0}^\top & 1 \end{pmatrix}, \qquad M_2 M_1 = \begin{pmatrix} A_2 A_1 & A_2 b_1 + b_2 \\ \mathbf{0}^\top & 1 \end{pmatrix}, \qquad \begin{pmatrix} h_t \\ 1 \end{pmatrix} = (M_t M_{t-1} \cdots M_1) \begin{pmatrix} h_0 \\ 1 \end{pmatrix}.
   $$
   由于矩阵乘法天然满足结合律，$\circ$ 必定满足结合律，且单位元为 $(I_d, \mathbf{0})$。

2. **$O(\log n)$ 深度、$O(n)$ 工作量的并行前缀扫描（Blelloch 算法）**：设 $n = 2^k$（否则末尾补单位元 $(I_d, \mathbf{0})$ 至最近 $2$ 的幂，长度至多翻倍）。令 $g_t = (A_t, b_t)$，目标是算出一切前缀积 $P_t = g_t \circ g_{t-1} \circ \dots \circ g_1$（注意顺序不可颠倒，因为矩阵乘法不交换！），再输出 $h_t = P_t(h_0)$。搭一棵以 $g_1, \dots, g_n$ 为叶节点的满二叉树（高 $k = \log_2 n$）：
   - **上扫阶段（Up-sweep，深度 $k$）**：从底向上逐层并行计算每个内部节点 $v$ 覆盖区间 $[l_v, r_v]$ 的**区间总复合**
     $$
     T[v] = g_{r_v} \circ \dots \circ g_{l_v} = T[\mathrm{right}(v)] \circ T[\mathrm{left}(v)].
     $$
     注意**右乘左**！每层节点数减半，总运算数 $n/2 + n/4 + \dots + 1 = n - 1$。
   - **下扫阶段（Down-sweep，深度 $k$）**：从根向下传递每个节点 $v$ 的“严格左侧前缀积” $L[v] = g_{l_v - 1} \circ \dots \circ g_1$。根节点置单位元 $L[\mathrm{root}] = (I_d, \mathbf{0})$；已知父节点 $L[v]$ 后，并行更新其左右孩子：
     $$
     L[\mathrm{left}(v)] = L[v], \qquad L[\mathrm{right}(v)] = T[\mathrm{left}(v)] \circ L[v].
     $$
     核验不变式：左孩子的左前缀等于父节点左前缀；右孩子区间左侧恰多了父节点的左半段 $[l_v, m_v]$，故把 $T[\mathrm{left}(v)]$ 左复合到 $L[v]$ 上即得 $g_{m_v} \circ \dots \circ g_{l_v} \circ g_{l_v-1} \circ \dots \circ g_1$！下扫每层每个内部节点只做 $1$ 次 $\circ$ 运算，总计 $n - 1$ 次。
   - **收尾（深度 $1$）**：并行在每个叶节点 $t$ 计算 $P_t = g_t \circ L[t]$ 与 $h_t = P_t^{(A)} h_0 + P_t^{(b)}$（计 $n$ 次 $\circ$）。

   合计深度 $2\log_2 n + 1 = O(\log n)$，总 $\circ$ 运算数 $3n - 2 = O(n)$！

3. **对角 vs 非对角置换矩阵的复杂性分水岭**：
   - 当 $A_t = \operatorname{diag}(\lambda_{t,1}, \dots, \lambda_{t,d})$ 对角时，各坐标完全解耦：$P_t^{(A)}$ 的第 $i$ 个对角元是标量连乘 $\prod_{j=1}^t \lambda_{j,i}$，$P_t^{(b)}$ 的第 $i$ 维是 $\sum_{s=1}^t \bigl(\prod_{j=s+1}^t \lambda_{j,i}\bigr) b_{s,i}$。因对数位宽数的迭代乘法和迭代加法均位于 $\mathsf{TC}^0$，该递推可被压缩到**常数深度** $\mathsf{TC}^0$ 内！
   - 反之，取 $d = 5, b_t = \mathbf{0}, h_0 = e_1$（标准基向量），并将每个输入置换 $\sigma_t \in S_5$ 编码为 $5 \times 5$ 置换矩阵 $(A_t)_{i,j} = \mathbf{1}[i = \sigma_t(j)]$。直接验证：
     $$
     (P_{\sigma_2} P_{\sigma_1})_{i, j} = \sum_{m=1}^{5} \mathbf{1}[i = \sigma_2(m)] \mathbf{1}[m = \sigma_1(j)] = \mathbf{1}[i = \sigma_2(\sigma_1(j))] = (P_{\sigma_2 \circ \sigma_1})_{i, j}.
     $$
     因此 $h_n = (P_{\sigma_n}\cdots P_{\sigma_1}) e_j = e_{(\sigma_n \circ \dots \circ \sigma_1)(j)}$！更妙的是，置换矩阵相乘永不发生比特位膨胀（所有元素始终在 $\{0, 1\}$ 内！）。若输入全排列序列 $\sigma_1,\dots,\sigma_n$，并行检查所有 $j \in \{1,\dots,5\}$ 是否满足 $P_{\sigma_n}\cdots P_{\sigma_1} e_j = e_j$ 即可判定 $\sigma_n \circ \dots \circ \sigma_1 = \mathrm{id}$——由 Barrington 定理（1989），这正是 **$\mathsf{NC}^1$-完全**问题，在 $\mathsf{TC}^0 \subsetneq \mathsf{NC}^1$ 猜想下绝不可能被常数深度对角 SSM 实现！
:::
:::

:::exercise 练习 Q5（挑战）：$O(\log n)$ 轮指针倍增（Pointer Doubling）严格证明
给定一个包含 $n$ 个节点 $V = \{1, \dots, n\}$ 的有向图，其中每个节点 $u$ 的出度**恰好为 $1$**，记其唯一后继为 $\mathrm{next}(u) \in V$（涵盖单向链表——尾节点自环 $\mathrm{next}(\mathrm{tail}) = \mathrm{tail}$——以及末尾带环的 $\rho$ 形图）。给定起点 $s \in V$ 与目标点 $t \in V$，判定是否存在非负整数 $k \ge 0$ 使得 $\mathrm{next}^k(s) = t$（即 $t$ 可从 $s$ 到达）。
1. 设计一个每轮全节点并行更新、总轮数仅 $R = \lceil \log_2 n \rceil$ 的指针倍增算法（提示：除了跳转指针 $p^{(r)}(u)$，还须维护一个布尔标记 $b^{(r)}(u)$，以防止 $t$ 是中间节点而非尾节点时“跳过了 $t$”！）。
2. 用数学归纳法严格证明每轮的循环不变式，并证明 $R = \lceil \log_2 n \rceil$ 轮后 $b^{(R)}(s) = 1$ 当且仅当 $t$ 可从 $s$ 到达。
3. 简述每一轮如何由 $O(1)$ 层 Self-Attention Transformer（以 $n$ 个 token 表示 $n$ 个节点，精度 $O(\log n)$ 比特）并行实现。

:::hint
初始化 $p^{(0)}(u) = \mathrm{next}(u)$，$b^{(0)}(u) = \mathbf{1}[u = t \lor \mathrm{next}(u) = t]$。第 $r$ 轮合并两段长度为 $2^{r-1}$ 的跳跃：从 $u$ 到 $p^{(r-1)}(u)$ 以及从 $p^{(r-1)}(u)$ 再跳 $2^{r-1}$ 步。至于为何 $2^R \ge n - 1$ 足够，利用鸽巢原理：从 $s$ 出发的前 $n$ 个位置 $\mathrm{next}^0(s), \dots, \mathrm{next}^{n-1}(s)$ 要么全不重复（已遍布全部 $n$ 个节点），要么在某处首次重复进入环！
:::

:::solution
1. **并行指针倍增算法**：
   - **初始化（$r = 0$）**：对所有 $u \in V$ 并行设置
     $$
     p^{(0)}(u) = \mathrm{next}(u), \qquad b^{(0)}(u) = \mathbf{1}\bigl[u = t \;\lor\; \mathrm{next}(u) = t\bigr].
     $$
   - **迭代更新（$r = 1, 2, \dots, R$，其中 $R = \lceil \log_2 n \rceil$）**：对所有 $u \in V$ 并行令 $v = p^{(r-1)}(u)$，同步更新
     $$
     p^{(r)}(u) = p^{(r-1)}(v), \qquad b^{(r)}(u) = b^{(r-1)}(u) \;\lor\; b^{(r-1)}(v).
     $$
     （注意：所有节点必须读取上一轮 $r-1$ 的旧值，同步写入本轮 $r$ 的新值。）
   - **输出**：返回 $b^{(R)}(s)$。

2. **循环不变式与严格归纳证明**：
   **不变式 $I(r)$**：对所有 $r \in \{0, 1, \dots, R\}$ 及所有 $u \in V$，同时成立：
   - (a) $p^{(r)}(u) = \mathrm{next}^{2^r}(u)$；
   - (b) $b^{(r)}(u) = 1 \iff t \in \bigl\{\mathrm{next}^0(u),\, \mathrm{next}^1(u),\, \dots,\, \mathrm{next}^{2^r}(u)\bigr\}$。

   **归纳基准（$r = 0$）**：$2^0 = 1$。$p^{(0)}(u) = \mathrm{next}(u) = \mathrm{next}^1(u)$；且 $b^{(0)}(u) = 1 \iff t \in \{u, \mathrm{next}(u)\} = \{\mathrm{next}^0(u), \mathrm{next}^1(u)\}$，成立！

   **归纳步（假设 $I(r-1)$ 对所有节点成立，证 $I(r)$）**：任取 $u \in V$，记 $v = p^{(r-1)}(u) = \mathrm{next}^{2^{r-1}}(u)$。
   - 验证 (a)：由 $I(r-1)$(a) 应用于节点 $v$，
     $$
     p^{(r)}(u) = p^{(r-1)}(v) = \mathrm{next}^{2^{r-1}}\!\left(\mathrm{next}^{2^{r-1}}(u)\right) = \mathrm{next}^{2^{r-1}+2^{r-1}}(u) = \mathrm{next}^{2^r}(u).
     $$
   - 验证 (b)：由 $I(r-1)$(b) 分别应用于 $u$ 和 $v = \mathrm{next}^{2^{r-1}}(u)$，
     $$
     \begin{aligned}
     b^{(r)}(u) = 1 &\iff b^{(r-1)}(u) = 1 \;\lor\; b^{(r-1)}(v) = 1 \\
     &\iff t \in \bigl\{\mathrm{next}^0(u), \dots, \mathrm{next}^{2^{r-1}}(u)\bigr\} \;\cup\; \bigl\{\mathrm{next}^0(v), \dots, \mathrm{next}^{2^{r-1}}(v)\bigr\} \\
     &\iff t \in \bigl\{\mathrm{next}^0(u), \dots, \mathrm{next}^{2^{r-1}}(u)\bigr\} \;\cup\; \bigl\{\mathrm{next}^{2^{r-1}}(u), \dots, \mathrm{next}^{2^r}(u)\bigr\} \\
     &\iff t \in \bigl\{\mathrm{next}^0(u), \dots, \mathrm{next}^{2^r}(u)\bigr\}.
     \end{aligned}
     $$
   故 $I(r)$ 对一切 $r \ge 0$ 成立！

   **终止正确性**：设存在最小非负整数 $k^*$ 使 $\mathrm{next}^{k^*}(s) = t$。则节点序列 $\mathrm{next}^0(s), \mathrm{next}^1(s), \dots, \mathrm{next}^{k^*}(s)$ 必**两两互不相同**（否则若 $\mathrm{next}^i(s) = \mathrm{next}^j(s)$ 且 $0 \le i < j \le k^*$，去掉环路后 $\mathrm{next}^{k^* - (j-i)}(s) = t$，与 $k^*$ 极小性矛盾！）。由于 $|V| = n$，互异节点个数 $k^* + 1 \le n$，故 $k^* \le n - 1$。因为 $R = \lceil \log_2 n \rceil$ 满足 $2^R \ge n > n - 1 \ge k^*$，所以 $t$ 可从 $s$ 到达 $\iff t \in \{\mathrm{next}^0(s), \dots, \mathrm{next}^{2^R}(s)\} \iff b^{(R)}(s) = 1$！

3. **Transformer 层级实现**：将每个节点 $u \in \{1, \dots, n\}$ 置于一个 token，其 $O(\log n)$-位残差向量编码 $(u,\, p^{(r-1)}(u),\, b^{(r-1)}(u))$（当 $n=1$ 时直接输出 $\mathbf{1}[s=t]$，以下设 $n \ge 2$）。在第 $r$ 层：
   - 节点 $v$ 公开的 **Key** 编码自己的编号 $v$（或二进制向量 $e_v \in \{-1, +1\}^{\lceil \log_2 n \rceil}$），**Value** 编码 $\bigl(p^{(r-1)}(v),\, b^{(r-1)}(v)\bigr)$；
   - 节点 $u$ 发出的 **Query** 编码目标编号 $p^{(r-1)}(u)$（对应的二进制向量 $e_{p^{(r-1)}(u)}$）；
   - 使用带有放大因子 $\beta = 2 \ln n$ 的点积注意力得分 $\beta \cdot \langle e_{p^{(r-1)}(u)}, e_v \rangle$：唯一匹配位置 $v = p^{(r-1)}(u)$ 的内积为 $\lceil \log_2 n \rceil$，其余任何节点内积至多 $\lceil \log_2 n \rceil - 2$（至少差 $2$！），故所有非匹配节点的 Softmax 总权重不超过 $(n-1) e^{-2\beta} = (n-1) n^{-4} < n^{-3}$；对于取值不超过 $n$ 的指针与标记向量，加权平均误差严格小于 $n \cdot n^{-3} = n^{-2} < 1/2$（取 $n \ge 2$），四舍五入（或对数精度量化）即可精确拉回 $\bigl(p^{(r-1)}(v),\, b^{(r-1)}(v)\bigr)$！
   - 最后由逐位置 MLP 更新 $p^{(r)}(u) \leftarrow p^{(r-1)}(v)$ 并计算布尔或 $b^{(r)}(u) \leftarrow b^{(r-1)}(u) \lor b^{(r-1)}(v)$。

   整套算法仅需 **$R = O(\log n)$ 层**（共 $O(\log n)$ 次全局并行通信），在 $O(\log n)$ 深度内破解了原本需 $O(n)$ 步顺序追赶的链表可达性问题！
:::
:::
