传统计算复杂性理论课程通常会在开篇花三到四周做大量形式语言体操：最小化 DFA、构造 PDA、反复套用泵引理（Pumping Lemma），再花一周把多带图灵机一格一格搬运到单带图灵机上。对有计算机科学或 AI 工程背景的学习者而言，这套路线不仅枯燥，而且严重偏离现代主线——我们在真正关心的 Transformer 并行深度、可验证奖励（RLVR）、统计-计算鸿沟与密码学水印里，几乎不会用到泵引理。

本重构版课程选择**极简图灵机、直击资源边界**：我们只把图灵机当作“定义时间与空间资源的最小标尺”，跳过冗长的自动机分类学，在第 0 模块就立即解锁本书的第一个核心证明原语——**对角化与自指（Diagonalization & Self-Reference）**。你将亲手走完从 Cantor 不可数性、停机问题到**时间层级定理**的完整无跳步证明，再用分治思想攻克空间复杂性的里程碑 **Savitch 定理**，并一路推进至 2024–2026 年轰动学界、击穿半世纪壁垒的 **Cook–Mertz 催化树求值**与 **Ryan Williams 平方根空间模拟定理**。

---

## 1. TCS 的数学语言与概率工具速查

在把“计算”变成可证明的数学对象之前，我们需要统一三套基本语言：问题编码、渐近增长率、以及衡量随机算法误差的集中不等式。

### 1.1 字母表、语言与三类计算问题

计算理论默认所有输入与输出都编码为有限二进制串。令二进制字母表为 $\Sigma = \{0,1\}$，长度恰为 $k$ 的串集合记为 $\Sigma^k$，所有有限长度二进制串的集合记为

$$
\{0,1\}^* = \bigcup_{k=0}^{\infty} \{0,1\}^k,
$$

其中 $\varepsilon$ 表示长度为 $0$ 的空串（$|\varepsilon| = 0$）。我们可以按**长度优先、同长按字典序**（canonical order）将 $\{0,1\}^*$ 排成一个无穷序列：

$$
\varepsilon,\ 0,\ 1,\ 00,\ 01,\ 10,\ 11,\ 000,\ \dots
$$

这说明 $\{0,1\}^*$ 是**可数无穷集**（与自然数集 $\mathbb{N}$ 之间存在双射）。任何离散对象——图、布尔公式、神经网络权重矩阵、整数对 $(x,y)$ 甚至程序源码——都可以通过某种标准编码映射为串 $\langle \cdot \rangle \in \{0,1\}^*$。

一个**语言（Language）**就是 $\{0,1\}^*$ 的任意子集 $L \subseteq \{0,1\}^*$。借助语言，我们把计算问题分为三类：

1. **判定问题（Decision Problem）**：给定 $x \in \{0,1\}^*$，判断是否有 $x \in L$。这等价于计算特征函数 $\chi_L : \{0,1\}^* \to \{0,1\}$，满足 $\chi_L(x) = 1 \iff x \in L$。
2. **函数问题（Function Problem）**：给定 $x \in \{0,1\}^*$，输出唯一的目标串 $f(x) \in \{0,1\}^*$，例如“输出两数之积”。
3. **搜索问题（Search Problem）**：给定一个二元关系 $R \subseteq \{0,1\}^* \times \{0,1\}^*$ 和输入 $x$，找到**任意一个**满足 $(x,y) \in R$ 的解 $y$（若不存在则报告无解）。例如给定布尔公式 $\phi$，输出任意一组可满足赋值。我们将在 Module 1 中看到，判定与搜索并不对称，而梯度下降、纳什均衡等 AI 核心问题天然属于“保证有解”的搜索类 $\mathsf{TFNP}$。

### 1.2 渐近记号、多项式与可忽略函数

复杂性理论关心资源随输入规模 $n = |x|$ 增长的趋势。在无特别声明时，本书中 $\log n$ 均指以 $2$ 为底的对数 $\log_2 n$，自然对数写作 $\ln n$。

:::definition 渐近记号与核心函数族
设 $f, g : \mathbb{N} \to \mathbb{R}_{\ge 0}$ 为非负函数，且在讨论 $o, \omega$ 时假定 $g(n)$ 对足够大的 $n$ 严格为正：

- **上界 $f = O(g)$**：$\exists c > 0,\ \exists n_0 \in \mathbb{N},\ \forall n \ge n_0,\ f(n) \le c \cdot g(n)$。
- **下界 $f = \Omega(g)$**：$\exists c > 0,\ \exists n_0 \in \mathbb{N},\ \forall n \ge n_0,\ f(n) \ge c \cdot g(n)$。
- **紧界 $f = \Theta(g)$**：同时满足 $f = O(g)$ 与 $f = \Omega(g)$。
- **严格上界 $f = o(g)$**：$\forall c > 0,\ \exists n_0 \in \mathbb{N},\ \forall n \ge n_0,\ f(n) < c \cdot g(n)$（等价于 $\lim_{n \to \infty} f(n)/g(n) = 0$）。
- **严格下界 $f = \omega(g)$**：$\forall c > 0,\ \exists n_0 \in \mathbb{N},\ \forall n \ge n_0,\ f(n) > c \cdot g(n)$（等价于 $\lim_{n \to \infty} f(n)/g(n) = +\infty$）。

此外，两个贯穿全书的函数族记号为：

- **多项式有界函数**：$f(n) = \operatorname{poly}(n)$ 表示 $\exists c \ge 1$ 使得 $f(n) = O(n^c)$（即 $f(n) \le n^{O(1)}$）。
- **可忽略函数（Negligible Function）**：非负函数 $\mu : \mathbb{N} \to \mathbb{R}_{\ge 0}$ 称为可忽略的，记作 $\mu(n) = \operatorname{negl}(n)$，若它比**所有**多项式的倒数衰减得都快：
$$
\forall c \in \mathbb{N}_{\ge 1},\ \exists n_0 \in \mathbb{N}_{\ge 1},\ \forall n \ge n_0,\ \mu(n) < \frac{1}{n^c}.
$$
:::

一个极易混淆的量词细节：$f = O(g)$ 说的是“**存在**一个常数 $c$”，而 $f = o(g)$ 说的是“对**任意**正数 $c$”（包括 $c = 10^{-100}$）最终都成立。类似地，$2^{-n}$ 与 $n^{-\log n}$ 都是可忽略函数，而 $n^{-100}$ 不是。密码学（Module 6）中“敌手破解概率极小”的严格定义正是 $\operatorname{negl}(n)$。

### 1.3 三大集中不等式：从一阶矩到指数矩

在概率算法（Module 4）、学习理论（Module 6）乃至分析大模型采样成功率时，我们反复需要回答同一个问题：**随机变量偏离其期望值的概率到底有多小？** 以下三个不等式构成了逐级收紧的阶梯。

:::theorem Markov 不等式（一阶矩）
设 $X$ 为非负随机变量（$X \ge 0$），且数学期望 $\mathbb{E}[X]$ 有限。则对任意 $a > 0$，
$$
\Pr[X \ge a] \le \frac{\mathbb{E}[X]}{a}.
$$
:::

:::proof 证明（指示变量法）
定义指示随机变量 $\mathbf{1}_{\{X \ge a\}}$：当 $X \ge a$ 时取值为 $1$，否则取值为 $0$。因为 $X \ge 0$，对样本空间中的每一个样本点，都有如下逐点不等式：

- 若 $X \ge a$，则右边为 $a \cdot 1 = a \le X$；
- 若 $0 \le X < a$，则右边为 $a \cdot 0 = 0 \le X$。

因此恒有 $X \ge a \cdot \mathbf{1}_{\{X \ge a\}}$。对两边同时取期望，利用期望的单调性与线性性得到
$$
\mathbb{E}[X] \ge a \cdot \mathbb{E}\bigl[\mathbf{1}_{\{X \ge a\}}\bigr] = a \cdot \Pr[X \ge a].
$$
由于 $a > 0$，两边同除以 $a$ 即得 $\Pr[X \ge a] \le \mathbb{E}[X]/a$。
:::

Markov 不等式对分布形状几乎没有任何假设，代价是衰减只有 $1/a$。如果知道二阶矩（方差），立刻能把它升级为平方衰减 $1/t^2$。

:::theorem Chebyshev 不等式（二阶矩）
设随机变量 $X$ 具有有限均值 $\mu = \mathbb{E}[X]$ 和有限方差 $\operatorname{Var}[X] = \mathbb{E}[(X - \mu)^2]$。则对任意 $t > 0$，
$$
\Pr\bigl[|X - \mu| \ge t\bigr] \le \frac{\operatorname{Var}[X]}{t^2}.
$$
特别地，若标准差 $\sigma = \sqrt{\operatorname{Var}[X]} > 0$，取 $t = k\sigma$（$k > 0$）得 $\Pr[|X - \mu| \ge k\sigma] \le 1/k^2$。
:::

:::proof 证明（向 Markov 归约）
因为 $t > 0$，不等式 $|X - \mu| \ge t$ 与 $(X - \mu)^2 \ge t^2$ 完全等价。令非负随机变量 $Y = (X - \mu)^2 \ge 0$，并对阈值 $a = t^2 > 0$ 应用 Markov 不等式：
$$
\Pr\bigl[|X - \mu| \ge t\bigr] = \Pr\bigl[(X - \mu)^2 \ge t^2\bigr] \le \frac{\mathbb{E}[(X - \mu)^2]}{t^2} = \frac{\operatorname{Var}[X]}{t^2}.
$$
:::

当 $X$ 是大量**独立**伯努利试验之和时，二阶矩仍然过于浪费：利用**矩母函数（Moment Generating Function, MGF）** $M_X(t) = \mathbb{E}[e^{tX}]$（它通过泰勒展开同时编码了所有高阶矩），我们可以将尾部概率压缩为**指数衰减**。

:::theorem 乘性 Chernoff 界（独立伯努利和）
设 $X_1, \dots, X_n$ 为相互独立的伯努利随机变量，$X_i \in \{0,1\}$ 且 $\Pr[X_i = 1] = p_i \in [0,1]$。令 $X = \sum_{i=1}^n X_i$，$\mu = \mathbb{E}[X] = \sum_{i=1}^n p_i$。则：

1. **上尾界**：对任意 $\delta > 0$，
$$
\Pr\bigl[X \ge (1 + \delta)\mu\bigr] \le \left(\frac{e^\delta}{(1+\delta)^{1+\delta}}\right)^\mu \le \exp\!\left(-\frac{\delta^2 \mu}{2 + \delta}\right).
$$
特别地，当 $0 < \delta \le 1$ 时，有简化界 $\Pr[X \ge (1+\delta)\mu] \le \exp(-\delta^2 \mu / 3)$。
2. **下尾界**：对任意 $0 < \delta \le 1$，
$$
\Pr\bigl[X \le (1 - \delta)\mu\bigr] \le \exp\!\left(-\frac{\delta^2 \mu}{2}\right).
$$
:::

:::proof 证明（指数矩 / MGF 方法）
先处理退化边界 $\mu = 0$：此时所有 $p_i = 0$，$X$ 几乎必然为 $0$，上尾与下尾不等式右端均为 $e^0 = 1$，不等式平凡成立。以下假设 $\mu > 0$。

**第一步：证明上尾界。** 任取参数 $t > 0$。由于指数函数 $x \mapsto e^{tx}$ 严格单调递增，事件 $\{X \ge (1+\delta)\mu\}$ 与 $\{e^{tX} \ge e^{t(1+\delta)\mu}\}$ 完全相同。对正随机变量 $e^{tX}$ 应用 Markov 不等式：
$$
\Pr\bigl[X \ge (1+\delta)\mu\bigr] = \Pr\bigl[e^{tX} \ge e^{t(1+\delta)\mu}\bigr] \le \frac{\mathbb{E}[e^{tX}]}{e^{t(1+\delta)\mu}}.
$$
接下来利用 $X_1, \dots, X_n$ 相互独立（从而 $e^{tX_1}, \dots, e^{tX_n}$ 也相互独立），把和的指数拆成期望的乘积：
$$
\mathbb{E}[e^{tX}] = \mathbb{E}\!\left[\prod_{i=1}^n e^{tX_i}\right] = \prod_{i=1}^n \mathbb{E}[e^{tX_i}].
$$
对单个伯努利变量 $X_i$ 直接计算期望，并利用初等不等式 $1 + u \le e^u$（对所有 $u \in \mathbb{R}$ 成立，因为函数 $h(u) = e^u - 1 - u$ 满足 $h''(u) = e^u > 0$ 且在 $u=0$ 处取得最小值 $h(0)=0$）：
$$
\mathbb{E}[e^{tX_i}] = (1 - p_i)\cdot e^0 + p_i \cdot e^t = 1 + p_i(e^t - 1) \le \exp\!\bigl(p_i(e^t - 1)\bigr).
$$
将所有 $i = 1, \dots, n$ 相乘，指数直接相加得到 $\sum p_i = \mu$：
$$
\mathbb{E}[e^{tX}] \le \prod_{i=1}^n \exp\!\bigl(p_i(e^t - 1)\bigr) = \exp\!\bigl((e^t - 1)\mu\bigr).
$$
代回 Markov 上界，对任意 $t > 0$ 都有
$$
\Pr\bigl[X \ge (1+\delta)\mu\bigr] \le \exp\!\Bigl(\mu\bigl(e^t - 1 - t(1+\delta)\bigr)\Bigr).
$$
为使上界最紧，对指数中的函数 $g(t) = e^t - 1 - t(1+\delta)$ 求导：$g'(t) = e^t - (1+\delta) = 0$，解得唯一驻点 $t^* = \ln(1+\delta)$。因为 $\delta > 0$，所以 $t^* > 0$ 合法；又 $g''(t) = e^t > 0$，故 $t^*$ 是全局最小值点。代入 $t^* = \ln(1+\delta)$ 即得第一个上界：
$$
\Pr\bigl[X \ge (1+\delta)\mu\bigr] \le \exp\!\Bigl(\mu\bigl(\delta - (1+\delta)\ln(1+\delta)\bigr)\Bigr) = \left(\frac{e^\delta}{(1+\delta)^{1+\delta}}\right)^\mu.
$$
现在证明对所有 $\delta \ge 0$ 都有 $\delta - (1+\delta)\ln(1+\delta) \le -\frac{\delta^2}{2+\delta}$。构造辅助函数
$$
\phi(\delta) = (1+\delta)\ln(1+\delta) - \delta - \frac{\delta^2}{2+\delta} = (1+\delta)\ln(1+\delta) - 2\delta + 2 - \frac{4}{2+\delta}.
$$
显然 $\phi(0) = 0$。逐次求导：
$$
\phi'(\delta) = \ln(1+\delta) - 1 + \frac{4}{(2+\delta)^2}, \qquad \phi'(0) = 0,
$$
$$
\phi''(\delta) = \frac{1}{1+\delta} - \frac{8}{(2+\delta)^3} = \frac{(2+\delta)^3 - 8(1+\delta)}{(1+\delta)(2+\delta)^3} = \frac{\delta(\delta^2 + 6\delta + 4)}{(1+\delta)(2+\delta)^3}.
$$
对所有 $\delta \ge 0$，分子与分母均非负且分母严格为正，因此 $\phi''(\delta) \ge 0$。由 $\phi'(0)=0$ 推得 $\phi'(\delta) \ge 0$，再由 $\phi(0)=0$ 推得 $\phi(\delta) \ge 0$。乘以 $-\mu < 0$ 后即得 $\exp(-\delta^2 \mu/(2+\delta))$ 上界。当 $0 < \delta \le 1$ 时 $2+\delta \le 3$，立刻得到 $\exp(-\delta^2 \mu/3)$。

**第二步：证明下尾界。** 若 $\delta = 1$，则 $\Pr[X \le 0] = \prod_{i=1}^n (1 - p_i) \le \prod_{i=1}^n e^{-p_i} = e^{-\mu} \le e^{-\mu/2}$，成立。现设 $0 < \delta < 1$。任取 $t > 0$，事件 $\{X \le (1-\delta)\mu\}$ 等价于 $\{e^{-tX} \ge e^{-t(1-\delta)\mu}\}$。完全仿照上尾步骤（注意 $1 + u \le e^u$ 对负数 $u = p_i(e^{-t}-1)$ 同样成立）：
$$
\Pr\bigl[X \le (1-\delta)\mu\bigr] \le \frac{\prod_{i=1}^n \mathbb{E}[e^{-tX_i}]}{e^{-t(1-\delta)\mu}} \le \exp\!\Bigl(\mu\bigl(e^{-t} - 1 + t(1-\delta)\bigr)\Bigr).
$$
令 $r(t) = e^{-t} - 1 + t(1-\delta)$，求导 $r'(t) = -e^{-t} + (1-\delta) = 0$ 得 $t^* = -\ln(1-\delta) > 0$（且 $r''(t) = e^{-t} > 0$ 为全局最小值）。代入得
$$
\Pr\bigl[X \le (1-\delta)\mu\bigr] \le \exp\!\Bigl(\mu\bigl(-\delta - (1-\delta)\ln(1-\delta)\bigr)\Bigr).
$$
构造 $\psi(\delta) = (1-\delta)\ln(1-\delta) + \delta - \delta^2/2$，有 $\psi(0) = 0$，$\psi'(\delta) = -\ln(1-\delta) - \delta$（满足 $\psi'(0)=0$），以及 $\psi''(\delta) = \frac{1}{1-\delta} - 1 = \frac{\delta}{1-\delta} \ge 0$（对 $\delta \in [0,1)$）。从而 $\psi(\delta) \ge 0$，代回即得 $\Pr[X \le (1-\delta)\mu] \le \exp(-\delta^2 \mu/2)$。
:::

:::insight 工程直觉：为什么独立重复投票如此强大？
假设你有一个单次成功率仅 $2/3$ 的随机验证器或 AI 采样器（比如一次 Pass@1）。用 Chebyshev 界，想把多数投票出错率压到 $2^{-100}$，需要的采样次数是 $O(2^{100})$；而 Chernoff 界告诉你，出错率随采样次数 $k$ 呈 $e^{-\Omega(k)}$ 指数坍缩，**两千余次**独立采样就足以把失败概率压到比宇宙射线翻转内存比特还要低（详见文末练习 Q1）。
:::

---

## 2. 极简图灵机、编码与通用性

我们不把图灵机当作编写字符串反转程序的玩具语言，而是当作**精确计费的计算资源模型**。

### 2.1 多带确定性图灵机与模型鲁棒性

:::definition 多带确定性图灵机（Multi-tape DTM）
一台 $k$ 带确定性图灵机（$k \ge 2$）是一个七元组 $M = (Q, \Gamma, \Sigma, \delta, q_0, q_{\mathrm{acc}}, q_{\mathrm{rej}})$：

- $Q$ 为有限状态集，$q_0 \in Q$ 为起始状态，$q_{\mathrm{acc}}, q_{\mathrm{rej}} \in Q$ 分别为接受与拒绝停机状态（$q_{\mathrm{acc}} \neq q_{\mathrm{rej}}$）。
- $\Sigma = \{0,1\}$ 为输入字母表；$\Gamma \supseteq \Sigma \cup \{\sqcup, \triangleright\}$ 为有限磁带字母表，其中 $\sqcup$ 是空白符，$\triangleright$ 是不可覆盖的左端标记符。
- 机器配备 $k$ 条单向无穷磁带：第 $1$ 条为**只读输入带**（第 $0$ 格为 $\triangleright$，第 $1 \dots |x|$ 格存放输入 $x$，其后全为 $\sqcup$）；第 $2, \dots, k$ 条为**可读写工作带**（初始第 $0$ 格为 $\triangleright$，其余全为 $\sqcup$），其中最后一条工作带兼作输出带。
- 转移函数为
$$
\delta : Q \times \Gamma^k \longrightarrow Q \times \Gamma^{k-1} \times \{L, S, R\}^k,
$$
它根据当前状态和 $k$ 个磁头读到的符号，决定下一状态、在 $k-1$ 条工作带上写入的新符号，以及 $k$ 个磁头各自左移（$L$）、原地不动（$S$）或右移（$R$）。规定磁头在 $\triangleright$ 上绝不左移且不覆写 $\triangleright$；一旦进入 $q_{\mathrm{acc}}$ 或 $q_{\mathrm{rej}}$，机器立即停机并相应输出 $1$ 或 $0$。
:::

把第 $1$ 条输入带设为**只读**有一个巨大的好处：时间复杂性与空间复杂性可以共用**完全相同**的机器定义，而且亚线性空间（例如 $\mathsf{L} = \mathsf{SPACE}(\log n)$）不用把输入本身计入内存。

:::definition 确定性时间复杂性类 $\mathsf{DTIME}(T(n))$
设 $T : \mathbb{N} \to \mathbb{N}$。若存在多带 DTM $M$ 以及常数 $c > 0$，使得对所有 $x \in \{0,1\}^*$（令 $n = |x|$），$M(x)$ 都在至多 $c \cdot T(n)$ 步内停机，且 $M(x) = 1 \iff x \in L$，则称语言 $L \in \mathsf{DTIME}(T(n))$。记
$$
\mathsf{P} = \bigcup_{c \ge 1} \mathsf{DTIME}(n^c), \qquad \mathsf{E} = \bigcup_{c \ge 1} \mathsf{DTIME}(2^{cn}), \qquad \mathsf{EXPTIME} = \bigcup_{c \ge 1} \mathsf{DTIME}(2^{n^c}).
$$
:::

为什么理论计算机科学可以把“图灵机”放心当成标尺，而不必为 C++、Python 或 ARM 汇编各自建立一套复杂性类？答案是著名的多项式等价性命题。

:::proposition 计算模型的多项式等价性（略去磁带搬运细表）
设语言 $L$ 可在以下任一合理串行模型上以时间 $T(n)$ 判定：

1. $k$ 带 DTM（$k \ge 2$）；
2. 单带 DTM；
3. 对数代价模型下的字随机存取机（Word-RAM，每次访存或算术运算操作 $O(\log T)$ 比特字）。

则 $L$ 可在其它两个模型上以时间 $\operatorname{poly}(T(n))$ 判定。具体而言，单带 DTM 模拟 $k$ 带 DTM 的时间开销为 $O(T(n)^2)$；$k$ 带 DTM 模拟 Word-RAM 的时间开销为 $\operatorname{poly}(T(n))$。
:::

证明核心只需一句话（我们有意跳过繁琐的状态转移表）：单带 DTM 用 $k$ 条轨道叠放 $k$ 条磁带，模拟一步时左右各扫过至多 $O(T)$ 个已访问单元，故总时间为 $O(T^2)$；$k$ 带 DTM 用一条工作带维护 Word-RAM 的“(地址, 内容)”数组（至多 $O(T)$ 项，每项 $O(\log T)$ 比特），每次访存线性扫描一次即可，故总时间为 $\operatorname{poly}(T)$。

因此，**扩展 Church–Turing 论题（Extended Church–Turing Thesis, ECTT）** 断言：任何物理上可实现的计算过程，都能被概率图灵机在至多**多项式时间开销**内模拟。

:::warning AI 与量子时代对 ECTT 的双重反思
- **量子计算的正面挑战**：Shor 算法能在量子计算机（$\mathsf{BQP}$）上以多项式时间分解大整数，而经典概率图灵机目前没有任何已知多项式算法。如果量子计算在物理上可扩展，ECTT 的“多项式模拟”条款将被打破（详见 Module 8）。
- **GPU 与并行的工程修正**：百万核 GPU 并没有打破“多项式等价性”——$p$ 个处理器跑 $T$ 步可以被单核图灵机在 $O(pT)$ 步内模拟。但工程上把 $O(n)$ 变成 $O(n^2)$ 或把常数深度并行变成串行长链，足以决定一个系统能不能落地！这就是本课在 Module 2（电路深度与 Transformer）和 Module 3（细粒度复杂性与 Attention 二次墙）大幅超越“只区分 $\operatorname{poly}$ 与 $\exp$”的原因。
:::

### 2.2 程序即数据、前缀编码与通用图灵机

在图灵机世界里，**程序和数据没有任何本质区别**：任何一台多带 DTM $M$ 的有限描述（状态数 $|Q_M|$、带数 $k_M$、字母表大小 $|\Gamma_M|$ 及转移表 $\delta_M$）都可以序列化为一个有限二进制串。

为了在后续对角化证明中**彻底避免描述串长度与机器常数纠缠的经典漏洞**，我们设计一个极干净的**前缀自界定编码（Prefix-Free Encoding）**：

1. 先把 $M$ 的七元组与转移表写成一个有限二进制串 $s_M \in \{0,1\}^*$；
2. 将 $s_M$ 的每位**加倍**（$0 \mapsto 00,\ 1 \mapsto 11$），并在末尾附加终止标记 `01`，得到规范描述串 $\mathrm{code}(M) \in \{00, 11\}^*\{01\}$。
3. **解码规则 $x \mapsto M_x$**：对**任意**二进制串 $x \in \{0,1\}^*$，从左向右每 $2$ 位一组扫描，直到首次遇到 `01`；若到 `01` 为止的前缀恰好是某台合法 DTM 的 $\mathrm{code}(M)$，则令 $M_x := M$；否则（找不到 `01` 或前缀不合法）令 $M_x$ 为一台立刻拒绝所有输入的平凡停机机。

这个看似不起眼的编码规则同时拥有三个极为强大的性质：

- **全覆盖**：任意 $x \in \{0,1\}^*$ 都唯一对应一台良定义的 DTM $M_x$。
- **任意长度的冗余后缀（核心武器！）**：对任意一台**固定**的 DTM $M$ 和任意后缀 $z \in \{0,1\}^*$，拼接串 $x = \mathrm{code}(M) \mathbin{\|} z$ 都满足 $M_x = M$！你可以把 $|x| = |\mathrm{code}(M)| + |z|$ 拉到任意大，而底层的机器 $M$、它的状态数 $|Q_M|$、带数 $k_M$ 以及 $\mathrm{code}(M)$ 的长度**完全不变**。
- **线性时间解析**：只需扫描到第一个 `01`，耗时 $O(|\mathrm{code}(M)|) \le O(|x|)$。

有了编码，我们可以构造一台**固定**的通用图灵机（Universal Turing Machine）$\mathcal{U}$：输入为 $(\mathrm{code}(M), x)$（或直接单输入 $x$ 并从中解析出前缀 $\mathrm{code}(M_x)$），$\mathcal{U}$ 就能像 CPU 运行二进制程序一样忠实模拟 $M(x)$ 的每一步。

最朴素的模拟需要 $O_M(T^2)$ 步（因为每步都要在轨道上扫描最远 $T$ 格去定位不同磁头），但 **Hennie–Stearns 定理（1966）** 证明只需 $O_M(T \log T)$ 步！

:::theorem Hennie–Stearns 模拟开销定理（1966）
存在一台带数、字母表与状态集均**固定**的通用图灵机 $\mathcal{U}$，使得对任意多带 DTM $M$ 与任意输入 $x$：若 $M(x)$ 在 $T$ 步内停机（取 $T \ge 2$），则 $\mathcal{U}$ 模拟 $M(x)$ 至停机所需的步数至多为
$$
C_M \cdot (|x| + T \log T),
$$
其中常数 $C_M > 0$ **仅取决于 $M$（即 $|Q_M|, |\Gamma_M|, k_M$ 与 $|\mathrm{code}(M)|$）及 $\mathcal{U}$ 本身，与输入 $x$ 及 $|x|$ 完全无关**。
（若采用将 $x$ 留在 $\mathcal{U}$ 只读输入带上的实现，连 $|x|$ 项也可省去，仅需 $O(|\mathrm{code}(M)|)$ 初始化。）
:::

:::details 核心思想：指数分块队列（为什么开销只有 $\log T$ 而非 $T$？）
我们略去繁琐的低层拷贝状态表与未初始化边界处理细节，但完整核对数据结构不变量与摊还复杂度：

传统模拟慢在“模拟磁头满带乱跑”。Hennie–Stearns 反其道而行之：**让物理磁头永远停在原点块 $B_0$（容量 $1$ 格），模拟磁头右移时，把整条带的内容向左移！** 每次都搬运整条带当然是 $O(T^2)$，所以我们在 $B_0$ 左侧和右侧各布置指数增长的缓冲区 $L_1, L_2, \dots$ 与 $R_1, R_2, \dots$：

- 第 $j$ 级缓冲区 $L_j$ 和 $R_j$ 各有容量 $2^j$ 格，被视作两个大小各为 $2^{j-1}$ 的**块（block）**。
- **核心不变量**：对每个已初始化的层级 $j \ge 1$，$(L_j, R_j)$ 内已占用的块数之和恒为 $2$，即状态只能是 $(1,1)$（均衡）、$(0,2)$（左空右满）或 $(2,0)$（左满右空）。

当模拟磁头向右移 $1$ 步（带内容左移）时，寻找最小的 $i \ge 1$ 使 $R_i$ 非空（此时 $R_1, \dots, R_{i-1}$ 全空，由不变量知 $L_1, \dots, L_{i-1}$ 全满）：

1. 从 $R_i$ 取出最左边的 $1$ 块（共 $2^{i-1}$ 个符号）：第 $1$ 个放入 $B_0$，其余 $2^{i-1}-1 = \sum_{j=1}^{i-1} 2^{j-1}$ 个刚好把 $R_1, \dots, R_{i-1}$ 各填成**半满**（各 $1$ 块）。
2. 将旧 $B_0$（$1$ 个符号）与满的 $L_1, \dots, L_{i-1}$（共 $\sum_{j=1}^{i-1} 2^j = 2^i - 2$ 个符号）合并，总计 $2^i - 1$ 个符号：最左边 $2^{i-1}$ 个打包成 $1$ 块放进 $L_i$，最右边 $2^{i-1} - 1$ 个刚好把 $L_1, \dots, L_{i-1}$ 各填成**半满**。
3. 于是 $(L_i, R_i)$ 从 $(0,2) \to (1,1)$ 或 $(1,1) \to (2,0)$，不变量保持！同时所有更小层 $1 \dots i-1$ 全部回到均衡状态 $(1,1)$。

借助第二条辅助工作带暂存并按序写回，一次第 $i$ 级搬运只需扫描 $O(\sum_{j=1}^i 2^j) = O(2^i)$ 格。而在任意两次第 $i$ 级（或更高级）搬运之间，右侧 $R_1, \dots, R_{i-1}$ 中原本有 $\sum_{j=1}^{i-1} 2^{j-1} = 2^{i-1} - 1$ 个符号，必须经过净位移至少 $2^{i-1}$ 步才能把它们耗尽并再次触发第 $i$ 级搬运！因此 $T$ 步模拟中，第 $i$ 级搬运最多发生 $\lfloor T / 2^{i-1} \rfloor$ 次，且最大层级满足 $2^{i-1} \le T$（即 $i \le \lfloor \log T \rfloor + 1$）。对所有层级求和：
$$
\sum_{i=1}^{\lfloor \log T \rfloor + 1} \frac{T}{2^{i-1}} \cdot O(2^i) = \sum_{i=1}^{\lfloor \log T \rfloor + 1} O(T) = O(T \log T).
$$
对于固定机器 $M$ 的 $k_M$ 条工作带和字母表 $\Gamma_M$，$\mathcal{U}$ 将它们打包为每格占 $k_M \lceil \log |\Gamma_M| \rceil$ 比特的宏单元，并各自维护独立的 $(L_j^{(r)}, R_j^{(r)})$ 占位标记；每次扫描 $\mathrm{code}(M)$ 查表以及跨越宏单元的常数开销全部被吸收进只依赖 $M$ 的常数 $C_M$ 中。
:::

---

## 3. 对角化三部曲：本书的第一号证明原语

对角化的精髓只有八个字：**列出全部，沿着主对角线逐项取反**。它看似简单，却能一举击穿集合论、可计算性与资源层级三大壁垒。

### 3.1 第一曲：Cantor 不可数性（几乎所有语言都不可判定）

:::theorem Cantor 定理（1874）
所有无穷二进制序列的集合 $\{0,1\}^{\mathbb{N}}$ 是**不可数**的；由此推得，所有语言的集合 $\mathcal{P}(\{0,1\}^*)$ 不可数，从而存在不可数个不可判定语言。
:::

:::proof 证明
假设 $\{0,1\}^{\mathbb{N}}$ 可数，则存在满射 $f : \mathbb{N} \to \{0,1\}^{\mathbb{N}}$，将所有无穷二进制序列排成一张无穷矩阵，第 $i$ 行是 $f(i) = \bigl(f(i)_0, f(i)_1, f(i)_2, \dots\bigr)$。现在沿主对角线翻转构造一个新序列 $d \in \{0,1\}^{\mathbb{N}}$：
$$
d_i := 1 - f(i)_i \qquad (\forall i \in \mathbb{N}).
$$
显然 $d \in \{0,1\}^{\mathbb{N}}$。然而对任意 $i \in \mathbb{N}$，$d$ 与第 $i$ 行 $f(i)$ 在第 $i$ 个坐标上满足 $d_i = 1 - f(i)_i \neq f(i)_i$，故 $d \neq f(i)$。这与 $f$ 是满射矛盾！因此 $\{0,1\}^{\mathbb{N}}$ 不可数。

令 $x_0, x_1, x_2, \dots$ 为 $\{0,1\}^*$ 的规范枚举。映射 $L \mapsto \bigl(\chi_L(x_0), \chi_L(x_1), \dots\bigr)$ 给出了 $\mathcal{P}(\{0,1\}^*)$ 到 $\{0,1\}^{\mathbb{N}}$ 的双射，所以语言总数不可数。另一方面，每台 DTM 都有一个有限二进制编码 $\mathrm{code}(M) \in \{0,1\}^*$，而 $\{0,1\}^*$ 可数，故图灵机总数至多可数。一个不可数集合减去一个可数集合仍不可数——绝大多数语言根本没有对应的判定图灵机。
:::

Cantor 的证明是**非构造性**的：它只证明了“门外一定有不可判定问题”，却没有具体指出哪一个是。第二曲把对角线变成了**可执行的程序**。

### 3.2 第二曲：停机问题 $\mathsf{HALT}$ 不可判定（Turing 1936）

定义停机问题语言：
$$
\mathsf{HALT} = \bigl\{\langle M, x \rangle : \text{DTM } M \text{ 在输入 } x \text{ 上最终停机}\bigr\}.
$$

:::theorem 停机问题不可判定性
语言 $\mathsf{HALT}$ 不存在任何能对其判定停机的 DTM。
:::

:::proof 证明（自指反证法）
假设存在一台总能停机的 DTM $H$ 决定 $\mathsf{HALT}$：对任意 $\langle M, x \rangle$，若 $M(x)$ 停机则 $H(\langle M, x \rangle) = 1$，否则 $H(\langle M, x \rangle) = 0$。利用 $H$ 构造另一台反证机 $D$，它接收单个二进制串 $x$ 作为输入：

1. 使用第 2.2 节的解码规则解析出 DTM $M_x$；
2. 在内部调用 $H(\langle M_x, x \rangle)$；
3. 若 $H$ 返回 $1$（预测 $M_x(x)$ 会停机），$D$ 故意进入死循环；若 $H$ 返回 $0$（预测 $M_x(x)$ 不停机），$D$ 立刻停机并输出 $1$。

因为 $H$ 是真实存在的 DTM，且上述三步控制流完全机械，$D$ 是一台合法的 DTM，因而拥有规范编码 $d := \mathrm{code}(D) \in \{0,1\}^*$，满足 $M_d = D$。现在把 $D$ 自己的编码喂给它自己，考察 $D(d)$ 的行为：

- **情形 1**：假设 $D(d)$ 停机。由 $H$ 的正确性，必有 $H(\langle D, d \rangle) = 1$。但按第 3 步定义，此时 $D(d)$ 必须进入死循环，矛盾！
- **情形 2**：假设 $D(d)$ 不停机（死循环）。由 $H$ 的正确性，必有 $H(\langle D, d \rangle) = 0$。但按第 3 步定义，此时 $D(d)$ 必须立刻停机，矛盾！

两种穷尽情形均导出了严格矛盾，故判定机 $H$ 不存在。
:::

```viz
{"id": "diagonalization-matrix", "caption": "在 (机器 M_i, 输入 x_j) 矩阵上点击单元或开启“翻转对角线”，直观体验反证机 D 如何构造出与每一行都不同的语言。"}
```

:::insight Rice 定理直觉：语义性质全军覆没
停机问题只是冰山一角。**Rice 定理**进一步指出：关于图灵机所接受语言 $L(M)$ 的**任何非平凡语义性质**（即既存在满足它的语言也存在不满足它的语言，且判断标准只依赖 $L(M)$ 本身而非代码写法），都是不可判定的——例如“某程序是否对所有输入输出相同结果”“某神经网络/程序是否存在输入会触发死循环”。

但请务必盯紧**“语义”**二字！依赖代码**语法或运行步数**的性质（如“$M$ 的状态数不超过 $100$”，或“$M$ 是否在 $2^{|\langle M \rangle|}$ 步内停机”）**不在** Rice 定理的管辖范围内，完全可能是可判定的（见练习 Q2）。
:::

### 3.3 第三曲：确定性时间层级定理（全章承重墙）

不可判定性告诉我们“有些问题永远算不出来”。但在**可判定**的世界里，一个更贴近现实的问题是：**给算法多一点运行时间，真的能严格多算出原本算不出的问题吗？** 答案是肯定的，但证明中藏着两个极具杀伤力的技术陷阱：病态时钟漏洞（需要时间可构造函数）与机器常数 $C_M$ 随编号膨胀的漏洞（需要无穷冗余编码）。

:::definition 时间可构造函数（Time-Constructible Function）
函数 $t : \mathbb{N} \to \mathbb{N}$ 称为**时间可构造的（time-constructible）**，若满足：

1. 对所有 $n \ge 1$ 有 $t(n) \ge n$（或至少对所有充分大的 $n$ 成立）；
2. 存在一台 DTM，在任意长度为 $n$ 的输入 $x$ 上，能在 $O(t(n))$ 步内输出整数 $t(n)$ 的二进制表示。
:::

几乎所有工程与理论中遇到的常见函数——$n \log n$、$n^k$（$k \ge 1$）、$\lceil n^c \rceil$（有理数 $c \ge 1$）、$2^n$、$2^{n^2}$、$n!$——都是时间可构造的。之所以必须显式加上这个假设，是因为 **Borodin 间隙定理（Gap Theorem, 1972）** 揭示了一个反直觉事实：对任意全可计算函数 $g(n) \ge n$，都存在某个病态的全可计算函数 $f(n)$，使得 $\mathsf{DTIME}(f(n)) = \mathsf{DTIME}(g(f(n)))$！如果没有“能按时造出闹钟 $t(n)$”的保证，两档时间预算之间可能是一片没有任何图灵机落入的“时间荒漠”。

:::theorem 确定性时间层级定理（Hartmanis–Stearns 1965）
设 $f : \mathbb{N} \to \mathbb{N}_{\ge 1}$ 与 $t : \mathbb{N} \to \mathbb{N}$ 满足：$t$ 是时间可构造函数，$t(n) = \Omega(n \log n)$，且 $f(n) \log f(n) = o(t(n))$。则有严格包含关系：
$$
\mathsf{DTIME}\bigl(f(n)\bigr) \subsetneq \mathsf{DTIME}\bigl(t(n)\bigr).
$$
:::

:::warning 经典教科书初学者最常踩的证明漏洞
如果草率地把图灵机排成 $M_1, M_2, \dots$，并定义对角线语言 $L = \{1^i : M_i(1^i) \text{ 在 } t(i) \text{ 步内拒绝}\}$，在反证时声称“假设 $L$ 被 $M_k$ 在 $c_k f(n)$ 步内判定，则模拟时间 $C_{M_k} f(n)\log f(n) < t(n)$，代入 $n = k$ 得矛盾”，**这个证明是错的！**

错在哪里？$C_{M_k} f(n)\log f(n) < t(n)$ 只对**充分大的** $n \ge n_0(M_k)$ 成立，而 $M_k$ 的编号 $k$ 是一个**固定死**的数，很可能 $k < n_0(M_k)$！换言之，随着 $k$ 变大，隐藏常数 $C_{M_k}$ 完全可能比 $t(k)/(f(k)\log f(k))$ 涨得更快。下面我们用**同一台机器拥有无穷多个更长的冗余描述串**（Arora–Barak 定理 3.1 的标准技巧，配合第 2.2 节的后缀填充规则）把漏洞彻底焊死。
:::

:::proof 完整无跳步证明
**第 0 步：先证非严格包含 $\mathsf{DTIME}(f(n)) \subseteq \mathsf{DTIME}(t(n))$。**
对任意 $n \ge 1$，若 $f(n) \ge 2$ 则 $f(n) \le f(n)\log f(n)$；若 $f(n) = 1$ 则 $f(n) = 1$。因 $t(n) = \Omega(n \log n)$ 故 $1 = o(t(n))$，再结合 $f(n)\log f(n) = o(t(n))$，得 $f(n) = o(t(n))$，特别地 $f(n) = O(t(n))$。所以任何 $O(f(n))$ 时间判定的语言自然也能在 $O(t(n))$ 时间内判定。

**第 1 步：构造对角化判定机 $D$。**
采用第 2.2 节的固定通用机 $\mathcal{U}$ 与前缀自界定解码规则 $x \mapsto M_x$（回顾：对任何 DTM $M$ 与任何后缀 $z \in \{0,1\}^*$，$x = \mathrm{code}(M) \mathbin{\|} z$ 都满足 $M_x = M$）。定义如下 DTM $D$，在输入 $x \in \{0,1\}^*$（记 $n = |x|$）上依次执行：

1. **造闹钟**：利用 $t$ 的时间可构造性，在独立时钟带上计算出 $t(n)$ 的二进制表示（从低位到高位 LSB-first 存放）。
2. **解析前缀**：扫描 $x$ 直至首个 `01` 标记，提取前缀 $\mathrm{code}(M_x)$ 到描述带上；若前缀不合法，直接输出 $0$（拒绝）并停机。随后将输入磁头复位至第 $0$ 格。
3. **限时模拟**：调用 $\mathcal{U}$ 在输入 $x$ 上模拟 $M_x(x)$（直接将 $x$ 留在只读输入带上，用 $\mathcal{U}$ 的固定两条 Hennie–Stearns 工作带模拟 $M_x$ 的工作带）。每模拟 $\mathcal{U}$ 的 **1 步**，就把时钟带上的二进制计数器减 $1$；一旦计数器归零即强制中止模拟。
4. **翻转输出**：
   - 若 $\mathcal{U}$ 在 $t(n)$ 个通用机步数内模拟完 $M_x(x)$ 并停机：当 $M_x(x)$ 输出 $1$（接受）时，$D$ 输出 $0$；当 $M_x(x)$ 输出 $0$（拒绝）时，$D$ 输出 $1$。
   - 若计数器归零时 $\mathcal{U}$ 尚未停机：$D$ 输出 $0$ 并停机。

令 $L_D := \{x \in \{0,1\}^* : D(x) = 1\}$ 为 $D$ 判定的语言。

**第 2 步：证明 $L_D \in \mathsf{DTIME}(t(n))$（核对二进制减法摊还开销！）。**
这里藏着另一个常见疏漏：一个 $B = t(n)$ 的二进制计数器有 $\lceil \log t(n) \rceil$ 位；如果每次减 $1$ 都花 $O(\log t(n))$ 步，总时间会飙到 $O(t(n) \log t(n))$，直接越界！正确的做法是**从低位（LSB）向高位扫描借位**：把 $m$ 减到 $m-1$ 时，只需把末尾连续的 $0$ 翻成 $1$、遇到第一个 $1$ 翻成 $0$，再走回第 $0$ 位。设 $m$ 的二进制末尾有 $\nu_2(m)$ 个连续的 $0$，本次减法只移动 $O(\nu_2(m) + 1)$ 步。对从 $B = t(n)$ 减到 $0$ 的全部 $B$ 次操作求和（第 $j$ 位从末尾往高数，仅当 $2^j \mid m$ 时被越过，共出现 $\lfloor B / 2^j \rfloor$ 次）：
$$
\sum_{m=1}^{B} \bigl(\nu_2(m) + 1\bigr) = B + \sum_{j=1}^{\lfloor \log B \rfloor} \left\lfloor \frac{B}{2^j} \right\rfloor \le B + B \sum_{j=1}^{\infty} \frac{1}{2^j} = 2B = O\bigl(t(n)\bigr).
$$
现在汇总 $D$ 的全部开销：步骤 1 耗时 $O(t(n))$；步骤 2 最多扫描并复位 $O(n) = O(t(n))$ 步（因 $t(n) = \Omega(n \log n)$）；步骤 3 中 $\mathcal{U}$ 自身状态与带数固定，每模拟 $\mathcal{U}$ 的 $1$ 步只花 $O(1)$ 步（扫描 $\mathrm{code}(M_x)$ 的工作本就计在 $\mathcal{U}$ 的步数里），加上全部时钟减法的摊还总耗时 $O(t(n))$；步骤 4 耗时 $O(1)$。总时间严格为 $O(t(n))$，故 $L_D \in \mathsf{DTIME}(t(n))$。

*(补充注记：若采用不带隐含常数 $c$ 的严格“至多 $1 \cdot t(n)$ 步”定义，因 $t(n) = \Omega(n \log n) = \omega(n)$，由多带图灵机的线性加速定理（Linear Speedup Theorem，将多个单元打包进更大的字母表）仍可将 $c_D t(n)$ 压至严格 $\le t(n)$。)*

**第 3 步：反证 $L_D \notin \mathsf{DTIME}(f(n))$（彻底吸收常数 $C_M$！）。**
假设存在 DTM $M$ 以及常数 $c_1 \ge 1,\ n_1 \ge 1$，使得对所有 $|x| \ge n_1$，$M(x)$ 都在至多 $c_1 f(|x|)$ 步内停机并正确输出 $\chi_{L_D}(x)$。记 $m_0 := |\mathrm{code}(M)|$。

考察任意形如 $x = \mathrm{code}(M) \mathbin{\|} z$（$z \in \{0,1\}^*$）且长度 $n = |x| = m_0 + |z| \ge n_1$ 的输入。由于前缀不变，总有 $M_x = M$。步骤 2 在限时模拟开始前就已完成提取；进入步骤 3 后，由 Hennie–Stearns 定理，$\mathcal{U}$ 模拟运行至多 $T \le c_1 f(n)$ 步的 $M(x)$ 至停机，所需的 $\mathcal{U}$ 步数至多为
$$
S_M(n) \le C_M \bigl(1 + n + c_1 f(n) \log(c_1 f(n) + 2)\bigr),
$$
其中 $C_M > 0$ **仅依赖固定的 $M$ 与 $\mathcal{U}$，完全不依赖填充后缀 $z$ 与输入长度 $n$！**（这里加上 $+2$ 覆盖了 $f(n)=1$ 时对数退化为 $0$ 的边界，加上 $+n$ 同时兼容需要拷贝输入的通用机实现。）

对右端做完全初等的分类放大：
- 若 $f(n) = 1$，则 $c_1 f(n) \log(c_1 f(n) + 2) = c_1 \log(c_1 + 2)$。
- 若 $f(n) \ge 2$，则 $\log f(n) \ge 1$，且 $c_1 f(n) + 2 \le (c_1 + 1) f(n)$，于是
$$
\log\bigl(c_1 f(n) + 2\bigr) \le \log(c_1 + 1) + \log f(n) \le \bigl(1 + \log(c_1 + 1)\bigr)\log f(n).
$$

合并两种情形，令两个**仅与 $M$ 和 $c_1$ 有关的常数**为 $A_M := C_M\bigl(1 + c_1 \log(c_1 + 2)\bigr)$ 与 $B_M := C_M c_1\bigl(1 + \log(c_1 + 1)\bigr)$，则对所有 $n \ge n_1$ 都有
$$
S_M(n) \le A_M + C_M n + B_M f(n)\log f(n).
$$
现在逐项与 $t(n)$ 比较（设 $t(n) = \Omega(n \log n)$ 给出 $\alpha > 0$ 与 $N_1 \ge 2$，使 $\forall n \ge N_1,\ t(n) \ge \alpha n \log n$）：
1. 取 $N_2 \ge N_1$ 使 $\alpha N_2 \log N_2 > 3 A_M$，则 $\forall n \ge N_2,\ A_M < t(n)/3$；
2. 取 $N_3 \ge N_1$ 使 $\alpha \log N_3 > 3 C_M$，则 $\forall n \ge N_3,\ C_M n < \frac{\alpha}{3} n \log n \le t(n)/3$；
3. 利用 $f(n)\log f(n) = o(t(n))$ 的严格量词定义，取 $c = 1/(3B_M) > 0$，存在 $N_4$ 使 $\forall n \ge N_4,\ f(n)\log f(n) < \frac{1}{3B_M} t(n)$，即 $B_M f(n)\log f(n) < t(n)/3$。

令阈值 $n_0(M) := \max(n_1, N_2, N_3, N_4)$。**关键一击来了**：我们选定填充后缀 $z^* := 1^{n_0(M)}$，并构造测试串
$$
x^* := \mathrm{code}(M) \mathbin{\|} 1^{n_0(M)}.
$$
注意此时 $M_{x^*} = M$（机器没变！常数 $A_M, B_M, C_M$ 丝毫没涨！），而输入长度 $|x^*| = m_0 + n_0(M) \ge n_0(M)$！因此三项上界同时成立：
$$
S_M(|x^*|) < \frac{t(|x^*|)}{3} + \frac{t(|x^*|)}{3} + \frac{t(|x^*|)}{3} = t(|x^*|).
$$
这意味着在输入 $x^*$ 上，$D$ 的模拟**一定会在时钟归零前正常结束**！于是按步骤 4 的定义：
$$
D(x^*) = 1 - M_{x^*}(x^*) = 1 - M(x^*).
$$
然而由假设 $M$ 正确判定 $L_D$，必须有 $M(x^*) = \chi_{L_D}(x^*) = D(x^*)$。从而 $D(x^*) = 1 - D(x^*)$，彻底矛盾！故 $L_D \notin \mathsf{DTIME}(f(n))$，定理证毕。
:::

:::corollary $\mathsf{P} \subsetneq \mathsf{EXPTIME}$（甚至 $\mathsf{P} \subsetneq \mathsf{E}$）
多项式时间类严格真包含于指数时间类：$\mathsf{P} \subsetneq \mathsf{EXPTIME}$。
:::

:::proof 证明（用拟多项式函数 $n^{\lceil \log n \rceil}$ 夹逼）
定义 $f(1) = 1$，且对 $n \ge 2$ 令 $f(n) := n^{\lceil \log n \rceil}$；令 $t(n) := 2^n$。

1. **证 $\mathsf{P} \subseteq \mathsf{DTIME}(f(n))$**：任取 $L \in \mathsf{P}$，则存在常数 $c \ge 1$ 使 $L \in \mathsf{DTIME}(n^c)$。对所有 $n \ge 2^c$，均有 $\lceil \log n \rceil \ge \log n \ge c$，从而 $n^c \le n^{\lceil \log n \rceil} = f(n)$，即 $n^c = O(f(n))$。故 $L \in \mathsf{DTIME}(f(n))$。
2. **验证时间层级定理条件**：
   - $t(n) = 2^n$ 是时间可构造的：在输入长度 $n$ 上，二进制数 $2^n$ 就是 `1` 后跟 $n$ 个 `0`，只需 $O(n) = O(2^n)$ 步即可写出。
   - $t(n) = 2^n = \Omega(n \log n)$（因为 $\lim_{n\to\infty} (n \log n)/2^n = 0$）。
   - 验证 $f(n) \log f(n) = o(2^n)$：对 $n \ge 2$，两边取以 $2$ 为底的对数得
   $$
   \log\bigl(f(n) \log f(n)\bigr) = \lceil \log n \rceil \log n + \log\bigl(\lceil \log n \rceil \log n\bigr) = O(\log^2 n).
   $$
   因 $(\log^2 n)/n \to 0$，对所有充分大的 $n$ 有 $\log\bigl(f(n)\log f(n)\bigr) \le n/2$，从而
   $$
   \frac{f(n) \log f(n)}{2^n} \le \frac{2^{n/2}}{2^n} = 2^{-n/2} \xrightarrow{n \to \infty} 0.
   $$
3. **串联结论**：由时间层级定理得 $\mathsf{DTIME}(f(n)) \subsetneq \mathsf{DTIME}(2^n)$。又显然 $\mathsf{DTIME}(2^n) \subseteq \mathsf{E} \subseteq \mathsf{EXPTIME}$，故
$$
\mathsf{P} \subseteq \mathsf{DTIME}\bigl(n^{\lceil \log n \rceil}\bigr) \subsetneq \mathsf{DTIME}(2^n) \subseteq \mathsf{E} \subseteq \mathsf{EXPTIME}.
$$
:::

---

## 4. 空间复杂性与 Savitch 定理

时间一旦流逝就无法追回，但**空间是可以反复擦写复用的**。正是这一个物理差异，让空间复杂性展现出与时间截然不同的几何美感。

### 4.1 确定/非确定空间与配置图

将第 2.1 节多带 DTM 的转移函数 $\delta$ 放宽为关系 $\Delta \subseteq (Q \times \Gamma^k) \times (Q \times \Gamma^{k-1} \times \{L,S,R\}^k)$，允许每步从有限个合法动作中**非确定性地猜测**一个（等价于每次掷一枚“天使硬币”选择 $\delta_0$ 或 $\delta_1$），就得到了**非确定性图灵机（NTM）**。若至少存在一条计算路径进入 $q_{\mathrm{acc}}$，则称 $N$ 接受 $x$；若所有路径都停机且无一接受，则拒绝 $x$。

:::definition 空间复杂性类（$\mathsf{SPACE}$ 与 $\mathsf{NSPACE}$）
设 $s : \mathbb{N} \to \mathbb{N}$。称语言 $L \in \mathsf{SPACE}(s(n))$（亦常记作 $\mathsf{DSPACE}(s(n))$），若存在 DTM $M$ 决定 $L$，且存在常数 $c > 0$，使得对所有输入 $x$（$n = |x|$），$M(x)$ 在**可读写工作带**上访问的单元格总数至多为 $c \cdot s(n)$（只读输入带不计入空间）。

类似地，称 $L \in \mathsf{NSPACE}(s(n))$，若存在 NTM $N$ 决定 $L$，且在所有输入 $x$ 的**每一条**计算路径上，工作带访问的单元格总数都至多为 $c \cdot s(n)$。由此定义：
$$
\mathsf{L} = \mathsf{SPACE}(\log n), \qquad \mathsf{NL} = \mathsf{NSPACE}(\log n),
$$
$$
\mathsf{PSPACE} = \bigcup_{c \ge 1} \mathsf{SPACE}(n^c), \qquad \mathsf{NPSPACE} = \bigcup_{c \ge 1} \mathsf{NSPACE}(n^c).
$$
函数 $s(n) \ge \log n$ 称为**空间可构造的（space-constructible）**，若存在 DTM 在任意长度 $n$ 的输入上，仅用 $O(s(n))$ 工作空间就能输出 $s(n)$ 的二进制表示。
:::

*(注记：为避免 $\log n$ 在 $n=1$ 处为 $0$，定义 $\mathsf{L}, \mathsf{NL}$ 时默认取 $\max(1, \lceil \log n \rceil)$。另外，我们可以假设 $s(n)$ 空间内的 NTM 在进入 $q_{\mathrm{acc}}$ 后会自动清空全部工作带、把所有磁头归零，再进入唯一的接受状态 $q_{\mathrm{acc}}^*$——这不增加任何空间，却保证了机器拥有**唯一的接受配置** $u_{\mathrm{acc}}$。)*

空间受限机器最核心的分析工具是**配置图（Configuration Graph）**。固定一台 $k$ 带（含 $1$ 条只读输入带与 $k-1$ 条工作带）NTM $N$ 和输入串 $x$（$|x| = n$）。设 $N$ 在 $x$ 上每条工作带至多使用 $s(n)$ 个工作单元（假定 $s(n) \ge \log n$，若原有常数因子 $c$ 可并入下文的 $s'(n) = c \cdot s(n)$）。

要完全冻结机器在某一瞬间的状态（即一个**配置**），我们**不需要**存储只读输入 $x$，只需记录三样信息：

1. 当前控制状态 $q \in Q_N$：需要 $\lceil \log |Q_N| \rceil = O(1)$ 比特；
2. 只读输入带磁头位置 $h_{\mathrm{in}} \in \{0, 1, \dots, n+1\}$：需要 $\lceil \log(n+2) \rceil = O(\log n)$ 比特；
3. 每条工作带（共 $k-1$ 条）的磁头位置 $h_r \in \{0, 1, \dots, s(n)\}$ 以及第 $1 \dots s(n)$ 格的内容：需要 $(k-1)\bigl(\lceil \log(s(n)+1) \rceil + s(n)\lceil \log |\Gamma_N| \rceil\bigr) = O(s(n))$ 比特。

因为 $s(n) \ge \log n$，单个配置的精确二进制编码长度 $\ell(n)$ 满足
$$
\ell(n) := \lceil \log |Q_N| \rceil + \lceil \log(n+2) \rceil + (k-1)\Bigl(\lceil \log(s(n)+1) \rceil + s(n)\lceil \log |\Gamma_N| \rceil\Bigr) = O\bigl(s(n)\bigr).
$$
令配置图 $G_{N,x} = (V, E)$ 的顶点集为 $N$ 在 $x$ 上所有合法配置（编码均为长度 $\ell(n)$ 的二进制串），有向边 $(u, v) \in E$ 当且仅当 $N$ 在读取固定输入 $x$ 的前提下，能从配置 $u$ 经 **1 步**合法转移到达配置 $v$。于是立刻得到两个决定性结论：

- **顶点规模指数界**：$|V(G_{N,x})| \le 2^{\ell(n)} = 2^{O(s(n))}$；
- **判定等价于有向图可达性**：$x \in L \iff G_{N,x}$ 中存在从初始配置 $u_{\mathrm{start}}$ 到唯一接受配置 $u_{\mathrm{acc}}$ 的有向路径！

顺手可得空间与时间的包含链：用确定性 BFS/DFS 遍历 $G_{N,x}$ 只需 $2^{O(s(n))}$ 时间，因此对所有 $s(n) \ge \log n$，
$$
\mathsf{SPACE}(s(n)) \subseteq \mathsf{NSPACE}(s(n)) \subseteq \mathsf{DTIME}\bigl(2^{O(s(n))}\bigr).
$$
特别地，我们拥有著名的基础主干链：$\mathsf{L} \subseteq \mathsf{NL} \subseteq \mathsf{P} \subseteq \mathsf{PSPACE} \subseteq \mathsf{EXPTIME}$。

### 4.2 Savitch 定理（1970）：非确定空间只值平方代价！

在时间世界里，没人知道 $\mathsf{NTIME}(t)$ 能否在确定性 $\operatorname{poly}(t)$ 时间内模拟（这正是 $\mathsf{P}$ vs $\mathsf{NP}$ 悬案）。但在空间世界里，Walter Savitch 在 1970 年给出了震惊理论界的肯定答案：非确定性只能带来至多**二次方**的空间优势！

:::theorem Savitch 定理（1970）
对任意空间可构造函数 $s : \mathbb{N} \to \mathbb{N}$，若 $s(n) \ge \log n$，则
$$
\mathsf{NSPACE}\bigl(s(n)\bigr) \subseteq \mathsf{SPACE}\bigl(s(n)^2\bigr).
$$
:::

:::proof 完整严格证明（中点分治递归 + 空间复用）
设 $L \in \mathsf{NSPACE}(s(n))$，由工作空间至多为 $c \cdot s(n)$ 的 NTM $N$ 决定（已改造为具有唯一接受配置 $u_{\mathrm{acc}}$）。按第 4.1 节构造配置图 $G_{N,x}$，将常数 $c$ 计入后，每个配置的二进制编码长度 $\ell(n) = O(s(n))$ 可由 $s(n)$ 与 $\lceil \log(n+2) \rceil$ 在 $O(s(n))$ 空间内直接算出。令
$$
m := \ell(n) = O\bigl(s(n)\bigr),
$$
则所有合法配置总数严格满足 $|V(G_{N,x})| \le 2^{\ell(n)} = 2^m$。

**核心观察**：$G_{N,x}$ 中存在从 $u_{\mathrm{start}}$ 到 $u_{\mathrm{acc}}$ 的有向路径，当且仅当存在长度**至多为 $2^m$**（实际上至多 $|V|-1 < 2^m$）的简单路径（因为删除任何环只会严格缩短路径长度）。

为此定义递归判定谓词 $\mathrm{REACH}(u, v, i)$（其中 $u, v \in \{0,1\}^{\ell(n)}$ 为合法配置，整数 $i \ge 0$），目标语义为“$G_{N,x}$ 中是否存在从 $u$ 到 $v$、长度**至多为 $2^i$** 的有向路径”：

- **基例（$i = 0$）**：检查是否 $u = v$ 或 $(u, v) \in E(G_{N,x})$。若成立返回 `true`，否则返回 `false`。
- **递归步（$i \ge 1$）**：按字典序逐一枚举所有长度 $\ell(n)$ 的二进制串 $w \in \{0,1\}^{\ell(n)}$。跳过不合法的配置编码；对每个合法配置 $w$：
  1. 递归计算 `ok1 := REACH(u, w, i - 1)`；
  2. **彻底擦除并回收**步骤 1 占用的临时递归工作区；
  3. 仅当 `ok1 == true` 时，在**同一块**被回收的工作区上递归计算 `ok2 := REACH(w, v, i - 1)`；
  4. 若 `ok2 == true`，立即返回 `true`。
  若所有候选 $w$ 均失败，返回 `false`。

确定性判定机 $M$ 在输入 $x$ 上先用空间可构造性算出 $s(n)$ 与 $m = \ell(n)$，构造 $u_{\mathrm{start}}$ 与 $u_{\mathrm{acc}}$，然后调用并返回 $\mathrm{REACH}(u_{\mathrm{start}}, u_{\mathrm{acc}}, m)$。

**第 1 步：用数学归纳法证明正确性。**
对 $i \ge 0$ 归纳证明：$\mathrm{REACH}(u, v, i) = \text{true} \iff$ 存在 $u \leadsto v$ 的路径，长度 $\le 2^i$。

- *基例 $i = 0$*：长度 $\le 2^0 = 1$ 的路径恰为长度 $0$（$u = v$）或长度 $1$（$(u,v) \in E$），与基例判定完全等价。
- *归纳步（设 $i-1$ 成立，证 $i$ 成立）*：
  - **（$\Rightarrow$）** 若 `REACH(u, v, i)` 返回 `true`，则存在合法中点 $w$ 使 `REACH(u, w, i - 1)` 与 `REACH(w, v, i - 1)` 同时返回 `true`。由归纳假设，分别存在长度 $\le 2^{i-1}$ 的路径 $u \leadsto w$ 与 $w \leadsto v$。将两条路径首尾拼接，得到一条从 $u$ 到 $v$、长度 $\le 2^{i-1} + 2^{i-1} = 2^i$ 的路径（去掉可能出现的环后长度更短）。
  - **（$\Leftarrow$）** 若存在从 $u$ 到 $v$ 的路径 $u = v_0 \to v_1 \to \dots \to v_r = v$，其中 $0 \le r \le 2^i$。取中点 $w := v_{\lfloor r/2 \rfloor}$！检查两段长度：前段长度 $\lfloor r/2 \rfloor \le \lfloor 2^i / 2 \rfloor = 2^{i-1}$；后段长度 $r - \lfloor r/2 \rfloor = \lceil r/2 \rceil \le \lceil 2^i / 2 \rceil = 2^{i-1}$（无论 $r$ 为偶数、奇数还是 $0$ 均严格成立）。由归纳假设，`REACH(u, w, i - 1)` 与 `REACH(w, v, i - 1)` 均返回 `true`，故循环枚举到 $w$ 时必返回 `true`。

**第 2 步：精确核算工作带空间（手工调用栈）。**
在确定性图灵机上显式维护一个调用栈数组。因为两次递归调用是**顺序执行、共用同一子栈帧槽位**的，调用栈的当前深度从 $i = m$ 递减至 $i = 0$，**最大栈帧总数恒为 $m + 1 = O(s(n))$**。

每个栈帧需要保存的变量及比特数为：
- 起点配置 $u$、终点配置 $v$、当前枚举中点 $w$：各 $\ell(n)$ 比特，共 $3\ell(n)$ 比特；
- 当前层号 $i \in \{0, \dots, m\}$：$\lceil \log(m+1) \rceil = O(\log s(n))$ 比特；
- 阶段标记位（标识正在执行前半段还是后半段递归）：$1$ 比特。

因此单个栈帧大小为 $3\ell(n) + \lceil \log(m+1) \rceil + 1 = O(s(n))$ 比特。所有栈帧加总为
$$
(m + 1) \cdot O\bigl(s(n)\bigr) = O\bigl(s(n)\bigr) \cdot O\bigl(s(n)\bigr) = O\bigl(s(n)^2\bigr).
$$
此外，初始化阶段计算 $s(n)$ 与 $m$、检验基例 $u = v$ 或 $(u, v) \in E$（读取 $x$ 的第 $h_{\mathrm{in}}$ 位，只需对比单步转移规则）、检验 $w$ 语法合法性及对 $w$ 做二进制加 $1$，都只需要可复用的 $O(s(n))$ 临时空间。因此总空间严格为 $O(s(n)^2)$，证毕！
:::

:::corollary $\mathsf{NPSPACE} = \mathsf{PSPACE}$
确定性与非确定性多项式空间完全重合：$\mathsf{NPSPACE} = \mathsf{PSPACE}$。
:::

:::proof 证明
$\mathsf{PSPACE} \subseteq \mathsf{NPSPACE}$ 平凡（DTM 是 NTM 的特例）。反之，若 $L \in \mathsf{NPSPACE}$，则存在常数 $c \ge 1$ 使 $L \in \mathsf{NSPACE}(n^c)$。因 $n^c$ 是空间可构造函数且 $n^c \ge \log n$（对 $n \ge 2$），Savitch 定理立刻给出
$$
L \in \mathsf{SPACE}\bigl((n^c)^2\bigr) = \mathsf{SPACE}(n^{2c}) \subseteq \mathsf{PSPACE}.
$$
:::

```viz
{"id": "hierarchy-growth", "caption": "拖动输入规模 n 与调节资源指数，对比时间层级间隙、Savitch 二次空间开销与时间-空间指数关系。"}
```

### 4.3 对比：空间层级定理与非确定性时间层级定理

把时间与空间放在一起对照，会立刻看清资源本质的差别：

1. **空间层级定理（Stearns–Hartmanis–Lewis 1965）**：若 $s(n) \ge \log n$ 空间可构造且 $f(n) = o(s(n))$，则
$$
\mathsf{SPACE}\bigl(f(n)\bigr) \subsetneq \mathsf{SPACE}\bigl(s(n)\bigr).
$$
**为什么空间层级没有讨厌的 $\log$ 因子开销？** 因为空间可复用！通用机 $\mathcal{U}$ 不需要 Hennie–Stearns 指数分块队列，只需把 $M$ 的 $k_M$ 条工作带直接打包在一条带上的定长宏单元里，模拟空间开销仅仅是常数倍 $C_M \cdot f(n)$！再配一个长度恰好为 $s(n)$ 比特的二进制步数计数器（上限 $2^{s(n)}$，用以掐断死循环；因 $f(n) = o(s(n))$，对充分大的 $n$ 有 $2^{c_M f(n)} < 2^{s(n)}$），即可完成对角化。

2. **非确定性时间层级定理（Žák 1983）**：若 $f, t$ 时间可构造且 $f(n+1) = o(t(n))$，则 $\mathsf{NTIME}(f(n)) \subsetneq \mathsf{NTIME}(t(n))$。
**为什么不能直接照搬确定性时间层级的“翻转输出”？** 因为对一台 NTM $M$，要输出 $1 - M(x)$ 相当于判定“**所有**计算路径都不接受”，这是一个 $\mathsf{coNTIME}$ 问题；而与空间世界不同（Immerman–Szelepcsényi 定理在 1987/1988 年神奇地证明了 $\mathsf{NSPACE}(s(n)) = \mathsf{coNSPACE}(s(n))$），我们并不知道 $\mathsf{NTIME}(t) = \mathsf{coNTIME}(t)$！Žák 的解决办法是**延迟对角化（Lazy Diagonalization）**：在一段极速增长的输入长度区间 $[n_k, n_{k+1}]$ 内，除终点外一律让 $D(1^n)$ 直接模拟 $M(1^{n+1})$（无需取反，因此产生 $f(n+1)$ 项！）；唯独在终点 $n = n_{k+1}$ 处，因为 $n_{k+1}$ 远大于 $n_k$，$D$ 得以在 $O(t(n_{k+1}))$ 步内暴力穷举 $M(1^{n_k})$ 的所有路径并**翻转**它的答案。若 $M$ 在整个区间内都与 $D$ 一致，就会推出 $M(1^{n_k}) = M(1^{n_k+1}) = \dots = M(1^{n_{k+1}}) = 1 - M(1^{n_k})$ 的连环矛盾！（另注：非确定性机器可先猜后验完成磁带缩减，故这里同样没有 $\log$ 因子。）

| 复杂性资源 | 层级分离条件 | 关键障碍 | 代表推论 |
| :--- | :--- | :--- | :--- |
| 确定性时间 $\mathsf{DTIME}$ | $f(n)\log f(n) = o(t(n))$ | 通用机磁带模拟 $O(\log f)$ 因子 | $\mathsf{P} \subsetneq \mathsf{E} \subseteq \mathsf{EXPTIME}$ |
| 确定性空间 $\mathsf{SPACE}$ | $f(n) = o(s(n))$ | 无 $\log$ 开销（空间可原地复用） | $\mathsf{L} \subsetneq \mathsf{SPACE}(\log^2 n) \subsetneq \mathsf{PSPACE}$ |
| 非确定性时间 $\mathsf{NTIME}$ | $f(n+1) = o(t(n))$ | 不能直接取反，需延迟对角化 | $\mathsf{NP} \subsetneq \mathsf{NEXP}$ |
| 非确定 vs 确定空间 | $\mathsf{NSPACE}(s) \subseteq \mathsf{SPACE}(s^2)$ | 递归重算引发 $2^{O(s^2)}$ 时间 | $\mathsf{NPSPACE} = \mathsf{PSPACE}$ |

---

## 5. 60 年时空壁垒的击穿：从 HPV 到 Cook–Mertz 与 Ryan Williams 平方根空间模拟

上一节我们看到，时间层级与空间层级各自独立成立；但一个更根本的交叉问题是：**对于一台运行 $t(n)$ 步的确定性多带图灵机，究竟最少需要多少工作空间才能模拟它？** 自 1965 年 Hartmanis–Stearns 建立时间-空间框架以来，这个经典问题悬置了整整 60 年；特别是 1975 年建立的 $t/\log t$ 上界更是卡死整整 **50 年**，直到 2024–2026 年被**催化计算（Catalytic Computation）**彻底击穿！

### 5.1 五十年的壁垒：Hopcroft–Paul–Valiant 定理（1975）🟢

最平凡的模拟是 $\mathsf{DTIME}(t(n)) \subseteq \mathsf{DSPACE}(t(n))$（一台运行 $t$ 步的图灵机，每条工作带最多访问 $t$ 格）。能否**严格**省下空间？1975 年，**Hopcroft、Paul 与 Valiant（HPV, FOCS 1975 / JACM 1977）**给出了第一个非平凡节省：

:::theorem Hopcroft–Paul–Valiant（HPV）定理（1975）🟢
对任意多带确定性图灵机以及时间可构造函数 $t(n) \ge n$，都有
$$
\mathsf{DTIME}\bigl(t(n)\bigr) \subseteq \mathsf{DSPACE}\!\left(\frac{t(n)}{\log t(n)}\right).
$$
:::

HPV 的核心工具是至今仍在发光的**分块对齐图灵机（Block-Respecting Turing Machine）**：把 $t$ 步计算切分成 $B = \Theta(t/b)$ 个长度为 $b$ 的**时间块**，把每条磁带切分成每段 $b$ 格的**磁带块**，使得每个时间块内各磁头不跨出所在磁带块（仅在块边界向相邻块移动 $\{-1, 0, +1\}$）。由此构成一张**块依赖有向无环图（DAG）**：共有 $B$ 个顶点，每个顶点入度至多为常数 $d = k + 1$（仅依赖上一个时间块，以及各条磁带上一次访问同一磁带块的时间块）。

HPV 随后用图论中的**卵石博弈引理（Pebbling Lemma）**证明：任何 $B$ 个顶点、入度有界的有向无环图，都能用 $O(B / \log B)$ 枚卵石完成求值。但每枚卵石需要存下整个时间块的状态与磁带内容，占用 $\Theta(b)$ 比特！于是总空间是：
$$
O\!\left(b \cdot \frac{B}{\log B}\right) = O\!\left(b \cdot \frac{t/b}{\log(t/b)}\right) = O\!\left(\frac{t}{\log(t/b)}\right).
$$
致命的抵消清晰可见：**分子上的块长 $b$ 与分母上的 $b$ 彻底相消了！** 即使把块长拉大到 $b = \sqrt{t}$，也仅仅让分母变成 $\log(\sqrt{t}) = \frac{1}{2}\log t$，常数因子 $1/2$ 毫无渐近帮助。正是这道乘法耦合墙，让一般多带图灵机的时空模拟在 $O(t/\log t)$ 处凝固了整整 **50 年**。

### 5.2 催化计算与 Cook–Mertz（STOC 2024）：树求值的空间大跳水 🟢

破局来自一个乍看违背直觉的问题——**树求值问题（Tree Evaluation Problem, `TreeEval`）**：给定一棵高度为 $h$、扇入为常数 $d$（典型取 $d = 2$ 的满二叉树）的树，每个叶子存放一个 $b$ 比特串 $x_\ell \in \{0,1\}^b$，每个内部节点 $v$ 定义一个函数 $F_v : (\{0,1\}^b)^d \to \{0,1\}^b$（在显式版本中以真值表输入，在隐式版本中由小空间算法实时算出），目标是输出根节点的 $b$ 比特值。

用朴素 DFS 递归求值时，栈深为 $h$，每层最多要记住 $d - 1$ 个已算完的孩子值（各占 $b$ 比特），总空间为 $\Theta(d h b)$。当取 $d = 2$ 且 $h, b = \Theta(\log n)$（显式输入规模 $n = \Theta(2^h \cdot 2^{2b} \cdot b)$）时，朴素 DFS 耗费 $O(\log^2 n)$ 空间。自 2009 年 Cook 等人提出以来，学界长期猜想 `TreeEval` 必须花费 $\Omega(\log^2 n)$ 空间，甚至把它视作分离 $\mathsf{L}$ 与 $\mathsf{P}$ 的头号候选问题！

2024 年，**James Cook 与 Ian Mertz（STOC 2024）** 🟢 用**催化计算（Catalytic Computation）**彻底炸碎了这一猜想：

:::theorem Cook–Mertz 树求值定理（STOC 2024）🟢
显式输入的树求值问题 `TreeEval` 存在确定性算法，空间复杂度仅为
$$
O(\log n \cdot \log\log n) \quad \text{（而非猜想中的 } \Omega(\log^2 n)\text{）}.
$$
（随后 Oded Goldreich 在 2024 年进一步揭示其代数核心可极简地归结为单变量多项式插值与可逆寄存器复用；在面向**隐式**树求值、节点值长 $b$ 比特、固定扇入 $d$ 与高度 $h$ 的参数化精细版本中，空间开销从乘法 $\Theta(dhb)$ 塌缩为近似加法 $O\bigl(d b + h \log(d b)\bigr)$。）
:::

:::insight 什么是“催化计算”？把写满未知旧数据的“脏内存”当可逆草稿纸！
催化计算（由 Buhrman–Cleve–Koucký–Loff–Speelman 在 STOC 2014 正式提出）允许机器除了少量**干净**工作空间外，再借用一块巨大的**催化磁带（Catalytic Tape）**——上面写满了**完全未知、任意不可压缩的旧数据** $\tau$（就像你借用了别人塞满照片的硬盘作为临时草稿纸）。你可以任意读写、修改 $\tau$，**但唯一铁律是：停机时必须把每一个比特精准恢复为原来的 $\tau$，分毫不差！**

未知旧数据居然能帮上忙？只需看一眼这个 100% 初等、10 秒可验的**可逆乘加恒等式**（在任意环或有限域上）：设三个催化寄存器 $(R_1, R_2, R_3)$ 初始存着未知旧数据 $(\tau_1, \tau_2, \tau_3)$，子程序允许我们执行“就地累加/减回”操作 $R_1 \leftarrow R_1 \pm a$ 与 $R_2 \leftarrow R_2 \pm b$。我们想把乘积 $ab$ 累加进 $R_3$，同时把 $R_1, R_2$ 精准恢复原样，只需交替执行：
$$
(\tau_1 + a)(\tau_2 + b) - \tau_1(\tau_2 + b) - (\tau_1 + a)\tau_2 + \tau_1 \tau_2 = ab!
$$
展开核对：$a\tau_2$、$\tau_1 b$ 和 $\tau_1\tau_2$ 全部**精准抵消**，无论未知旧数据 $\tau_1, \tau_2$ 是什么！结束时 $R_1 = \tau_1$、$R_2 = \tau_2$ 毫发无损，而 $R_3$ 恰好变成 $\tau_3 + ab$。

Cook–Mertz 的惊人巧思正是把树上每个节点的局部函数 $F_v(u_1, \dots, u_d)$ 视作有限域上的低次插值多项式，**把子节点的值直接“叠写”进同一组常数个 $O(b)$ 比特催化寄存器里**，循环遍历插值点并线性累加消去交叉项——算完父节点时，所有催化寄存器像魔术一样恢复为初始未知状态，**无需为树上每一层 $h$ 都单独复印一份 $O(b)$ 比特的栈帧！**
:::

### 5.3 Ryan Williams（STOC 2025 Best Paper / JACM 2026）：平方根空间模拟定理 🟢

Cook–Mertz 定理发表仅仅一年后，**Ryan Williams（STOC 2025 Best Paper / JACM 2026）** 🟢 投下了一枚改写教科书的核弹《*Simulating Time With Square-Root Space*》：将卡了整整 50 年的 $t/\log t$ 指数级压缩至**平方根级别** $\sqrt{t \log t}$！

:::theorem Ryan Williams 平方根空间模拟定理（STOC 2025 Best Paper / JACM 2026）🟢
对任意多带确定性图灵机以及时间可构造函数 $t(n) \ge n$，都有
$$
\mathsf{DTIME}\bigl(t(n)\bigr) \subseteq \mathsf{DSPACE}\!\left(\sqrt{t(n)\log t(n)}\right).
$$
（即便 $t(n) \ge n$ 未必事先时间可构造，也可外层倍增试探界 $t = 2, 4, 8, \dots$ 直至停机；作为重要衍生推论，规模为 $s$ 的有界扇入布尔电路也可在 $\sqrt{s} \cdot \operatorname{polylog}(s)$ 空间内求值。）
:::

下面我们完整推导其两大核心骨架——**(1) 块大小平衡如何导出 $O(\sqrt{t \log t})$**，以及 **(2) 首次一般多项式级时空分离的零跳步 4 行证明**。

#### 骨架一：时间块图与隐式 `TreeEval` 归约蓝图

固定一台 $k$ 带确定性图灵机 $M$（$k \ge 2$ 为常数）及输入 $x$（$|x| = n$），设运行时间至多为 $t = t(n) \ge n$。选取待定块大小参数 $b$（$1 \le b \le t$）：

1. **分块对齐（复用 HPV 1975）**：在常数倍时间开销 $O(t)$ 内，将 $M$ 的计算划分为 $B = \Theta(t/b)$ 个**时间块**（每块恰含 $b$ 步），并将每条磁带划分为连续 $b$ 格的**磁带块**，确保每个时间块内磁头绝不越出当前磁带块，仅在块边界向相邻块移动 $\Delta_{i,r} \in \{-1, 0, +1\}$。
2. **外层枚举磁头位移轨迹 $\tau$**：外层循环依次枚举所有可能的块级磁头位移轨迹 $\tau = (\Delta_{i,r}) \in \{-1, 0, +1\}^{k \times B}$。因带数 $k$ 为常数，存储一整条轨迹 $\tau$ 仅占
$$
O(k \cdot B) = O\!\left(\frac{t}{b}\right) \text{ 比特}.
$$
   一旦 $\tau$ 固定，**块依赖 DAG $G_\tau$** 就完全被静态锁定了：
   - 顶点数为 $B = \Theta(t/b)$，对应时间块 $i = 1, \dots, B$；
   - 每个顶点 $i$ 的入度至多为常数 $d = k + 1$：其一为紧邻前一时间块 $i - 1$（提供当前控制状态与 $k$ 个磁头的块内偏移）；其余至多 $k$ 个前驱为各磁带 $r \in \{1,\dots,k\}$ 上**最近一次**访问同一磁带块的更早时间块 $j_r < i$（注意：**无需存一张邻接表！** 只需从 $i$ 沿 $\tau$ 逆向累加带 $r$ 的位移 $\Delta$，首次归零处便是 $j_r$，仅耗 $O(\log B) = O(\log(t/b))$ 临时空间；若不存在，则直接从只读输入带对应 $b$ 格或全空白 $\sqcup^b$ 初始化）；
   - 每个顶点 $i$ 的输出“块摘要”包含：块末控制状态（$O(1)$ 比特）、$k$ 个块内磁头偏移（$O(k \log b)$ 比特）、本块访问的 $k$ 个磁带块更新后的内容（$O(k b)$ 比特），外加 $1$ 个合法性标志位（验证所有前驱合法、且真实模拟 $b$ 步后各磁头未提前越界并在块末恰好沿 $\tau$ 指定方向离开）。于是每个节点的值长度严格为
$$
\beta = O(k b) = O(b) \text{ 比特}.
$$
3. **展开为隐式 `TreeEval` 并套用 Cook–Mertz 催化压缩**：概念上，从最终时间块 $B$ 出发沿依赖前驱向回展开 $G_\tau$，就得到一棵高度 $h \le B = \Theta(t/b)$、扇入 $d = k + 1$、节点值比特长 $\beta = O(b)$ 的树（树虽有多达 $d^h$ 个叶节点，但**绝不显式存进内存**——每当算法查询某内部节点函数 $F_v$ 时，只需利用当前 $O(b + \log t)$ 临时空间把 $M$ 原地模拟 $b$ 步即可即时算出）。对这棵隐式树调用参数化 Cook–Mertz 催化求值算法（**诚实边界说明**：如何将 $b$ 比特值紧凑打包进有限域元素、如何在无额外 $O(h b)$ 栈帧开销下实现催化寄存器的精确插值与无损还原，完整底层编码细节见 Cook–Mertz STOC 2024 与 Williams STOC 2025 / JACM 2026 原文），全部工作空间由三部分**相加**而成：
   - **催化寄存器区**（只需常数倍于节点值长 $d \cdot \beta$）：$O(b)$ 比特；
   - **跨 $h$ 层的递归路径与插值索引**（每层占 $O(\log(d \beta))$ 比特）：$O\bigl(h \log(d \beta)\bigr) = O\bigl(\frac{t}{b} \log b\bigr)$ 比特；
   - **外层轨迹 $\tau$ 与单块模拟草稿区**：$O\bigl(\frac{t}{b} + b + \log t\bigr)$ 比特。
4. **块大小平衡（精确 AM–GM 推导）**：因为 $\log b \le \log t$ 且 $1 \le \log t$（对 $t \ge 2$），把全部三项合并为极干净的加法上界：
$$
S(b) = O\!\left(b + \frac{t}{b}\log t\right).
$$
   由均值不等式（AM–GM），对任意 $b > 0$，
$$
b + \frac{t \log t}{b} \ge 2\sqrt{b \cdot \frac{t \log t}{b}} = 2\sqrt{t \log t},
$$
   且等号**恰好**在两项相等时取得：$b = \frac{t \log t}{b} \iff b^2 = t \log t$！因此取最优块长
$$
b^* := \left\lceil \sqrt{t \log t} \right\rceil = \Theta\!\left(\sqrt{t \log t}\right)
$$
   （当 $t$ 充分大时显然满足 $1 \le b^* \le t$），代回即得
$$
S(b^*) = O\!\left(\sqrt{t \log t} + \frac{t}{\sqrt{t \log t}} \cdot \log t\right) = O\!\left(\sqrt{t \log t}\right)!
$$
   外层只要在枚举到的某条轨迹 $\tau$ 上看到根节点摘要合法且结束于接受状态 $q_{\mathrm{acc}}$，即输出 $1$；全部轨迹枚举完毕仍未接受，即输出 $0$。

:::insight 一眼看懂 50 年飞跃：从“相乘”到“相加”
把 HPV 与 Williams 的空间公式并排放在一起，震撼感扑面而来：
- **HPV（1975）**：$O\!\left(b \cdot \dfrac{t/b}{\log(t/b)}\right)$ —— 卵石数 $\times$ 块大小，$b$ 被无情抵消，卡死 $O(t/\log t)$；
- **Williams（2025）**：$O\!\left(b + \dfrac{t}{b}\log t\right)$ —— 催化寄存器（**只存一份 $O(b)$**）$+$ 递归索引（$\frac{t}{b}\log t$），乘法变成加法，AM–GM 立刻把空间砸到 $O(\sqrt{t \log t})$！
:::

#### 骨架二：推论——首次一般多项式级时空分离！

这一模拟定理之所以引发震动，是因为它立刻配合第 4.3 节的**确定性空间层级定理**，给出了确定性线性空间与近二次时间之间的首次一般多项式分离！

:::corollary 线性空间对确定性时间的近二次下界（Williams, STOC 2025 / JACM 2026）🟢
存在一个可在确定性线性空间内判定的显式语言 $L^* \in \mathsf{DSPACE}(n)$，使得对**任意** $\varepsilon > 0$，都有 $L^* \notin \mathsf{DTIME}(n^{2-\varepsilon})$。特别地，对任意 $\varepsilon > 0$，
$$
\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}(n^{2-\varepsilon}).
$$
:::

:::proof 完整零跳步证明（空间层级定理 + 平方根空间模拟）
先看最精炼的 4 行版本（针对固定 $\varepsilon \in (0, 1)$ 的有理数 $\varepsilon$）：若假设 $\mathsf{DSPACE}(n) \subseteq \mathsf{DTIME}(n^{2-\varepsilon})$，套用 Williams 模拟定理立得
$$
\mathsf{DSPACE}(n) \subseteq \mathsf{DTIME}(n^{2-\varepsilon}) \subseteq \mathsf{DSPACE}\!\left(\sqrt{n^{2-\varepsilon}\log(n^{2-\varepsilon})}\right) = \mathsf{DSPACE}\!\left(n^{1-\varepsilon/2}\sqrt{\log n}\right).
$$
由于 $\varepsilon/2 > 0$，有 $n^{1-\varepsilon/2}\sqrt{\log n} = o(n)$，直接与确定性空间层级定理 $\mathsf{DSPACE}(n^{1-\varepsilon/2}\sqrt{\log n}) \subsetneq \mathsf{DSPACE}(n)$ 矛盾！

下面把量词顺序、无理数 $\varepsilon$ 与时间可构造性全部焊死，证明更强的**单个显式语言 $L^*$ 同时打败所有 $\varepsilon > 0$**：

**第一步（构造显式 $L^*$）**：令 $s(n) := n$，$f_0(1) := 1$ 且对 $n \ge 2$ 令 $f_0(n) := \lfloor n / \log n \rfloor$。显然 $s(n) = n$ 空间可构造且 $n \ge \log n$（$n \ge 1$），又 $f_0(n) / n \le 1/\log n \to 0$，即 $f_0(n) = o(n)$。由第 4.3 节确定性空间层级定理的对角化构造，存在一个显式语言 $L^* \in \mathsf{DSPACE}(n)$，满足 $L^* \notin \mathsf{DSPACE}(f_0(n))$。

**第二步（反证 $L^* \notin \mathsf{DTIME}(n^{2-\varepsilon})$）**：任取实数 $\varepsilon > 0$，假设 $L^* \in \mathsf{DTIME}(n^{2-\varepsilon})$。挑选一个有理数 $\varepsilon' \in \bigl(0, \min(\varepsilon, 1)\bigr)$，则 $1 < 2 - \varepsilon' < 2$ 且 $n^{2-\varepsilon} \le n^{2-\varepsilon'}$。令 $t(n) := \lceil n^{2-\varepsilon'} \rceil$：因 $2 - \varepsilon'$ 为大于 $1$ 的有理数，$t(n)$ 是时间可构造函数且满足 $t(n) \ge n$，并有 $L^* \in \mathsf{DTIME}(t(n))$。

套用 Williams 平方根空间模拟定理：
$$
L^* \in \mathsf{DSPACE}\!\left(\sqrt{t(n)\log t(n)}\right).
$$
对所有 $n \ge 2$，因 $n^{2-\varepsilon'} \ge n \ge 2$，有 $t(n) \le n^{2-\varepsilon'} + 1 \le 2 n^{2-\varepsilon'} \le 2 n^2$，故 $\log t(n) \le 1 + 2\log n \le 3\log n$。代回根号得
$$
\sqrt{t(n)\log t(n)} \le \sqrt{2 n^{2-\varepsilon'} \cdot 3 \log n} = \sqrt{6} \cdot n^{1-\varepsilon'/2}\sqrt{\log n}.
$$
吸收常数 $\sqrt{6}$ 后，$L^* \in \mathsf{DSPACE}\bigl(n^{1-\varepsilon'/2}\sqrt{\log n}\bigr)$。

**第三步（导出矛盾）**：计算与 $f_0(n) = \lfloor n / \log n \rfloor$ 的渐近比值（对 $n \ge 4$，有 $n/\log n \ge 2$，故 $f_0(n) \ge \frac{n}{2\log n}$）：
$$
\frac{n^{1-\varepsilon'/2}\sqrt{\log n}}{f_0(n)} \le \frac{2 (\log n)^{3/2}}{n^{\varepsilon'/2}} \xrightarrow{n \to \infty} 0
$$
（取对数得 $\log 2 + \frac{3}{2}\log\log n - \frac{\varepsilon'}{2}\log n \to -\infty$，因为 $\varepsilon'/2 > 0$）。故 $n^{1-\varepsilon'/2}\sqrt{\log n} = o(f_0(n))$，特别地 $L^* \in \mathsf{DSPACE}(f_0(n))$，与第一步矛盾！证毕。

*（精化注记：把 $t(n)$ 换成 $n^2 / (\log n)^{1+\delta}$ 对任意 $\delta > 0$，同样可得 $\sqrt{t(n)\log t(n)} = O\bigl(n / (\log n)^{\delta/2}\bigr) = o(n)$，即 $\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}\bigl(n^2 / (\log n)^{1+\delta}\bigr)$！）*
:::

| 里程碑 / 悬案 | 定量边界或断言 | 2026.12 状态 | 核心机制 / 定位 |
| :--- | :--- | :--- | :--- |
| Hopcroft–Paul–Valiant（1975） | $\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(t/\log t)$ | 🟢 经典定论 | 分块对齐 + DAG 卵石博弈（$b$ 分子分母相消） |
| Cook–Mertz（STOC 2024） | `TreeEval` 空间压至 $O(\log n \log\log n)$ | 🟢 顶会定论 | 催化计算 + 多项式插值（打破 $\Omega(\log^2 n)$ 猜想） |
| Ryan Williams（STOC 2025 / JACM 2026） | $\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(\sqrt{t\log t})$ | 🟢 Best Paper / 期刊确认 | 隐式 `TreeEval` 压缩；推得 $\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}(n^{2-\varepsilon})$ |
| $\mathsf{P}$ vs $\mathsf{PSPACE}$ | 是否 $\mathsf{P} \subsetneq \mathsf{PSPACE}$ | 🟡 严格开放 | 固定 $\alpha \in (0,1)$ 的 $t^\alpha$ 模拟仍不足以直接推出（见 Q6） |
| $\mathsf{NL}$ vs $\mathsf{L}$ | 是否 $\mathsf{NL} = \mathsf{L}$ | 🟡 严格开放 | 确定性有向连通性仍未达 $O(\log n)$（注：随机化 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$ 为 🟣，见 M4） |

---

## 6. AI 时代映射与方法论边界

:::ai-bridge Test-Time Compute、Activation Checkpointing 与平方根空间启示
本节严格区分**已证明的数学定理**与**启发式类比 / 猜想**。

**1. 增加思考 Token（Test-Time Compute）的数学原型**
- **严格定理**：确定性时间层级定理证明，只要把串行计算时间从 $f(n)$ 放宽到 $t(n)$ 且满足 $f(n)\log f(n) = o(t(n))$，就**必然**存在 $t(n)$ 时间可解但 $f(n)$ 时间绝不可解的问题。
- **启发式类比与四条本质鸿沟**：近年推理模型通过输出更长的 Chain-of-Thought（CoT）思考 token 来提升解题率，时间层级定理常被视为“增加测试时计算会严格扩展可解问题集合”的最粗粒度原型。但请勿过度外推——现代 LLM 与时间层级定理之间存在四条本质差异：
  1. **有限上下文与有限精度**：固定参数、有限上下文窗口 $L_{\max}$ 和有限浮点精度（bf16/fp8）的 Transformer 更接近有限状态机，而图灵机拥有无限可扩展磁带；
  2. **单步并行深度**：LLM 每生成一个 token，GPU 执行的是常数深度并行阈值电路（$\mathsf{TC}^0$，Module 2 将严格刻画 CoT 如何用串行步数换电路深度）；
  3. **采样与平均分布**：LLM 是随机自回归采样器，关心的是自然分布上的期望准确率，而非最坏情况下的零错误判定；
  4. **人为自指语言**：时间层级定理构造出的分离语言 $L_D$ 是人为自指语言，并不直接蕴含“在具体数学基准上多花 10 倍 token 必然跨过某个新能力阈值”。

**2. 为什么纯对角化永远证不出 $\mathsf{P} \neq \mathsf{NP}$？（预告 Module 7）**
- **严格定理（Baker–Gill–Solovay 1975）**：存在预言机（Oracle）$A$ 和 $B$，使得 $\mathsf{P}^A = \mathsf{NP}^A$ 而 $\mathsf{P}^B \neq \mathsf{NP}^B$。
- **逻辑推论**：本章使用的“把机器当黑盒调用通用机模拟并翻转答案”的对角化技巧是**相对化（Relativizing）**的——把所有图灵机同时接上任意预言机 $O$，证明中的每一行依然成立（因此 $\mathsf{P}^O \subsetneq \mathsf{EXPTIME}^O$ 对所有 $O$ 都成立）。既然世界 $A$ 中 $\mathsf{P}^A = \mathsf{NP}^A$，那么任何仅靠纯黑盒对角化的证明都**逻辑上不可能**分离 $\mathsf{P}$ 与 $\mathsf{NP}$。

**3. 工程惊人对照：Williams 平方根空间模拟 vs Activation Checkpointing（梯度检查点）**
- **惊人同构（空间从 $O(L)$ 压到 $O(\sqrt{L})$！）**：训练 $L$ 层深度网络时，标准反向传播要缓存全部 $L$ 层前向激活，显存为 $O(L)$。工程界最经典的 **Activation Checkpointing（梯度检查点，Chen et al. 2016）** 把 $L$ 层切成 $\sqrt{L}$ 段、每段 $\sqrt{L}$ 层：前向只保存 $\sqrt{L}$ 个段边界检查点，反向传播到某段时再从边界**重算**该段内部的 $\sqrt{L}$ 层激活。总显存恰好变成 $O(\sqrt{L}) + O(\sqrt{L}) = O(\sqrt{L})$——与 Ryan Williams 把 $t$ 步切成 $t/b$ 块、平衡 $b = \Theta(\sqrt{t \log t})$ 得到 $O(\sqrt{t \log t})$ 空间的“分块平衡”结构如出一辙！
- **本质差异（切勿混淆时间代价！）**：Activation Checkpointing 面对的是**静态已知的顺序链/有向无环计算图**，无需猜测访问依赖也不必可逆恢复旧内存，因此额外时间开销仅仅多跑一遍前向（$< 2\times$ 时间）；而 Williams 面对的是**一般多带图灵机的动态随机访问依赖**，必须外层枚举磁头轨迹 $\tau$ 并套用催化递归树求值，模拟时间膨胀至 $2^{O(\sqrt{t \log t})}$——它是理论时空边界的伟大胜利，而非可替代梯度检查点的 GPU 算子。
- **2026 年底的方法论启示**：许多人曾以为图灵机时空复杂性的基本定理早在 1975 年就已尘埃落定。然而从 Cook–Mertz（STOC 2024）到 Williams（STOC 2025 Best Paper / JACM 2026），五十年不动摇的核心定量壁垒竟然被一个优雅的新原语（催化计算）瞬间击穿！截至 2026 年底，这股突破浪潮正席卷细粒度算法、证明与电路复杂性（详见 M3 与 M8）——**经典地基远未僵化，新证明原语随时可能改写半个世纪的共识**。
:::

---

## 7. 实验验证：迷你对角化与 Savitch 栈深追踪

下面这段约 40 行的标准 Python 脚本直观演示了两个核心现象：（1）翻转矩阵主对角线如何构造出与每台枚举程序都不同的判定表；（2）在无捷径有向链图上，Savitch 递归算法如何把**最大调用栈深度**牢牢锁在 $\lceil \log n \rceil + 1$（即 $O(\log n)$），同时付出**总调用次数**准多项式爆炸的代价。

```python
# 1. 简化版对角化：枚举 5 个“程序”在输入 0..4 上的判定输出表
programs = [
    lambda x: 0,                  # P0: 恒拒绝
    lambda x: 1,                  # P1: 恒接受
    lambda x: x % 2,              # P2: 判奇数
    lambda x: int(x >= 3),        # P3: 判 x >= 3
    lambda x: int(x in {1, 4}),   # P4: 判 x in {1, 4}
]
table = [[p(x) for x in range(len(programs))] for p in programs]
diag_flip = [1 - table[i][i] for i in range(len(programs))]

print("对角线翻转向量 D:", diag_flip)
assert all(diag_flip != row for row in table)
for i, row in enumerate(table):
    print(f"  P{i} = {row}  |  在第 {i} 位与 D 不同 ({row[i]} != {diag_flip[i]})")

# 2. Savitch 递归可达性：追踪最大调用栈深度与递归调用总数
def savitch_trace(n, edges, start, target):
    adj = {u: set() for u in range(n)}
    for u, v in edges:
        adj[u].add(v)
    stats = {"calls": 0, "max_depth": 0}

    def reach(u, v, i, depth):
        stats["calls"] += 1
        stats["max_depth"] = max(stats["max_depth"], depth)
        if i == 0:
            return u == v or v in adj[u]
        for w in range(n):  # 依次枚举中点，复写同一块子问题工作区
            if reach(u, w, i - 1, depth + 1) and reach(w, v, i - 1, depth + 1):
                return True
        return False

    m = (n - 1).bit_length()  # 保证 2^m >= n - 1（覆盖所有简单路径）
    ans = reach(start, target, m, 1)
    return ans, m, stats["max_depth"], stats["calls"]

for n in (4, 8, 16):
    chain = [(u, u + 1) for u in range(n - 1)]  # 最坏无捷径有向链
    ok, m, max_d, calls = savitch_trace(n, chain, 0, n - 1)
    print(f"链图 n={n:2d} (m={m}): 可达={ok}, 最大栈深={max_d}, 总调用数={calls}")
```

实际运行输出如下——注意 $n$ 每次翻倍时，最大栈深仅增加 $1$，而总调用数从 $20$ 飙升到 $443$ 再到 $47038$：

```text
对角线翻转向量 D: [1, 0, 1, 0, 0]
  P0 = [0, 0, 0, 0, 0]  |  在第 0 位与 D 不同 (0 != 1)
  P1 = [1, 1, 1, 1, 1]  |  在第 1 位与 D 不同 (1 != 0)
  P2 = [0, 1, 0, 1, 0]  |  在第 2 位与 D 不同 (0 != 1)
  P3 = [0, 0, 0, 1, 1]  |  在第 3 位与 D 不同 (1 != 0)
  P4 = [0, 1, 0, 0, 1]  |  在第 4 位与 D 不同 (1 != 0)
链图 n= 4 (m=2): 可达=True, 最大栈深=3, 总调用数=20
链图 n= 8 (m=3): 可达=True, 最大栈深=4, 总调用数=443
链图 n=16 (m=4): 可达=True, 最大栈深=5, 总调用数=47038
```

---

## 8. 分层练习

:::exercise Q1（基础：Chernoff 放大与 Chebyshev 对比）
设随机算法 $\mathcal{A}$ 在任意输入 $x$ 上独立运行一次的出错概率至多为 $1/3$。现将 $\mathcal{A}(x)$ 独立重复运行 $k$ 次（$k$ 为奇数），取多数结果作为最终输出。

1. 试用第 1.3 节证明的乘性 Chernoff 上尾界 $\exp(-\delta^2 \mu / (2+\delta))$，严格证明多数投票出错概率至多为 $\exp(-k/30)$（**提示**：小心处理单次出错率严格小于 $1/3$ 时的耦合放大！）。
2. 为使出错概率 $\le 2^{-100}$，用上述 Chernoff 界至少需要多大的奇数 $k$？
3. 若改用 Chebyshev 不等式估计，需要多大的 $k$？

:::hint 提示
令 $Y_i = \mathbf{1}\{\text{第 } i \text{ 次运行出错}\}$，$p_i = \Pr[Y_i = 1] \le 1/3$。因为当 $\mu$ 变小时 $\delta = k/(2\mu) - 1$ 会变化，可先通过单调耦合构造独立伯努利变量 $Z_i \sim \operatorname{Bernoulli}(1/3)$ 使得 $Y_i \le Z_i$（例如 $Z_i = \max(Y_i, W_i)$），再对 $Z = \sum_{i=1}^k Z_i$ 取 $\mu = k/3,\ \delta = 1/2$。
:::

:::solution 完整解答
**（1）耦合放大 + Chernoff 上尾界。**
令 $Y_i \in \{0,1\}$ 表示第 $i$ 次运行出错，各 $Y_i$ 相互独立且 $p_i = \Pr[Y_i = 1] \le 1/3$。为避免 $p_i$ 过小导致均值 $\mu_Y$ 不固定，引入一组与 $\{Y_i\}$ 独立的伯努利变量 $W_i \sim \operatorname{Bernoulli}(q_i)$，其中
$$
q_i := \frac{1/3 - p_i}{1 - p_i} \in [0, 1/3],
$$
（因 $p_i \le 1/3 < 1$，分母非零且分子非负）。令 $Z_i := \max(Y_i, W_i) \in \{0,1\}$。则 $Z_1, \dots, Z_k$ 相互独立，逐点满足 $Y_i \le Z_i$，且
$$
\Pr[Z_i = 1] = 1 - \Pr[Y_i = 0]\Pr[W_i = 0] = 1 - (1 - p_i)\frac{2/3}{1 - p_i} = \frac{1}{3}.
$$
多数投票出错当且仅当 $\sum_{i=1}^k Y_i > k/2$（因 $k$ 为奇数，等价于 $\ge (k+1)/2$），从而包含于事件 $\{Z \ge k/2\}$（其中 $Z = \sum_{i=1}^k Z_i$）。此时 $\mu = \mathbb{E}[Z] = k/3$，令 $(1+\delta)\mu = k/2$ 解得 $\delta = 1/2 > 0$。代入乘性 Chernoff 上尾界：
$$
\Pr[\text{多数投票出错}] \le \Pr\!\left[Z \ge \left(1 + \frac{1}{2}\right)\frac{k}{3}\right] \le \exp\!\left(-\frac{(1/2)^2 \cdot (k/3)}{2 + 1/2}\right) = \exp\!\left(-\frac{k/12}{5/2}\right) = \exp\!\left(-\frac{k}{30}\right).
$$

**（2）Chernoff 界下的最小奇数 $k$。**
要求 $\exp(-k/30) \le 2^{-100} = \exp(-100 \ln 2)$，即
$$
k \ge 30 \times 100 \ln 2 \approx 3000 \times 0.693147 = 2079.44.
$$
取最小奇数得 $k = 2081$（核验：$e^{-2081/30} \approx 7.49 \times 10^{-31} < 7.89 \times 10^{-31} \approx 2^{-100}$；而 $k = 2079$ 时 $e^{-2079/30} \approx 8.01 \times 10^{-31} > 2^{-100}$）。

**（3）Chebyshev 不等式对比。**
同样对 $Z = \sum_{i=1}^k Z_i$（$\mu = k/3$，$\operatorname{Var}[Z] = k \cdot \frac{1}{3} \cdot \frac{2}{3} = \frac{2k}{9}$），取 $t = k/2 - k/3 = k/6$：
$$
\Pr[Z \ge k/2] \le \Pr\bigl[|Z - k/3| \ge k/6\bigr] \le \frac{2k/9}{(k/6)^2} = \frac{8}{k}.
$$
要使 $8/k \le 2^{-100}$，需 $k \ge 8 \cdot 2^{100} = 2^{103}$。相比 Chernoff 的 $2081$ 次，Chebyshev 界差了整整 $30$ 个数量级以上！
:::
:::

:::exercise Q2（辨析：界定停机问题的边界——可判定 vs 计算困难）
考虑带步数限制的停机语言：
$$
L_{\mathrm{bHALT}} = \bigl\{\mathrm{code}(M) \in \{0,1\}^* : \text{DTM } M \text{ 在空输入 } \varepsilon \text{ 上至多 } 2^{|\mathrm{code}(M)|} \text{ 步内停机}\bigr\}.
$$

1. $L_{\mathrm{bHALT}}$ 是可判定的吗？请给出严格证明，并解释为何 Rice 定理在此处**不适用**。
2. 尝试照搬第 3.2 节的停机反证机 $D$ 来“证明 $L_{\mathrm{bHALT}}$ 不可判定”，精确定位反证在哪一步瓦解。
3. 进阶：可判定是否等于容易？试利用 $\mathsf{P} \subsetneq \mathsf{DTIME}(2^n)$ 严格证明 $L_{\mathrm{bHALT}} \notin \mathsf{P}$。

:::hint 提示
第 1 问只需给通用机加上一个 $2^{|\mathrm{code}(M)|}$ 的计时器。第 2 问检查反证机 $D$ 运行 $H(\mathrm{code}(D))$ 时花了多少步——是否已经超过了 $2^{|\mathrm{code}(D)|}$？第 3 问对任意 $L \in \mathsf{DTIME}(2^n)$ 构造把输入 $x$ 硬编码进机器描述的归约 $x \mapsto \mathrm{code}(M_x)$，注意保持 $|\mathrm{code}(M_x)| = O(|x| \log |x|)$ 且若模拟结果为拒绝则故意死循环！
:::

:::solution 完整解答
**（1）可判定性证明。**
$L_{\mathrm{bHALT}}$ 是**可判定**的。构造 DTM $H$，输入 $w \in \{0,1\}^*$（设 $m = |w|$）：
1. 检查 $w$ 是否恰好为某台合法 DTM $M$ 的规范编码 $\mathrm{code}(M)$（不含多余后缀）；若不是，直接输出 $0$ 停机。
2. 在工作带上写出 $B = 2^m$ 的二进制表示（`1` 后跟 $m$ 个 `0`，耗时 $O(m)$）。
3. 调用 Hennie–Stearns 通用机 $\mathcal{U}$ 模拟 $M(\varepsilon)$。每模拟 **$M$ 的 $1$ 步**，将计数器 $B$ 减 $1$（注意：是计 $M$ 自身的步数，而不是 $\mathcal{U}$ 的步数！）。
4. 若 $M(\varepsilon)$ 在计数器归零前停机，输出 $1$；若计数器归零时 $M(\varepsilon)$ 仍未停机，输出 $0$。

由于 $M$ 运行至多 $2^m$ 步就被强行切断，步骤 3 的 $\mathcal{U}$ 步数至多为 $C_M (2^m \log(2^m + 2) + 1)$，对每台固定输入 $w$ 都是有限数，因此 $H$ 在**所有**输入上必定停机且正确判定 $L_{\mathrm{bHALT}}$。

Rice 定理**不适用**，因为它只刻画仅依赖于语言 $L(M)$ 的“语义性质”；而 $L_{\mathrm{bHALT}}$ 的定义显式依赖描述串长度 $|\mathrm{code}(M)|$ 和运行步数——同一语言可以同时有一台快速停机机和一台拖延超过 $2^{|\mathrm{code}(M)|}$ 步的慢机器。

**（2）停机反证机在哪里瓦解。**
假如照搬第 3.2 节，构造不读输入的 $D$：运行 $H(\mathrm{code}(D))$；若 $H$ 说 $1$（$D$ 会在 $2^{|\mathrm{code}(D)|}$ 步内停机），$D$ 就进入死循环；若 $H$ 说 $0$，$D$ 就立刻停机。

矛盾**完全消失了**：第 (1) 问的判定机 $H$ 在输入 $\mathrm{code}(D)$ 上需要**先模拟** $2^{|\mathrm{code}(D)|}$ 步，所以 $H(\mathrm{code}(D))$ 本身的运行时间**严格大于** $2^{|\mathrm{code}(D)|}$！于是 $H$ 会诚实回答 $0$（“$D$ 无法在 $2^{|\mathrm{code}(D)|}$ 步内停机”），而 $D$ 随后“立刻停机”——但这发生在第 $2^{|\mathrm{code}(D)|}$ 步**之后**，与 $H$ 的回答完全不冲突！

**（3）严格证明 $L_{\mathrm{bHALT}} \notin \mathsf{P}$。**
假设反例 $L_{\mathrm{bHALT}} \in \mathsf{P}$，即存在多项式时间 DTM $H$ 判定 $L_{\mathrm{bHALT}}$。我们将推出 $\mathsf{DTIME}(2^n) \subseteq \mathsf{P}$，与第 3.3 节已证明的 $\mathsf{P} \subsetneq \mathsf{DTIME}(2^n)$ 矛盾！

任取 $L \in \mathsf{DTIME}(2^n)$，设 DTM $M$ 在至多 $c_1 \cdot 2^n$ 步内决定 $L$（对所有 $n = |x| \ge 1$，不妨设 $c_1 \ge 1$ 为整数）。修改 $M$ 为 $M'$：当 $M(x)$ 接受时 $M'$ 立即停机，当 $M(x)$ 拒绝时 $M'$ 进入死循环；同时把 $M'$ 改为从某条工作带（而非只读输入带）读取待测串 $x$（步数不变）。对任意输入 $x \in \{0,1\}^n$，在多项式时间内构造机器 $M_x$：
1. 无视空输入，先用 $n$ 个依次转移的硬编码写入状态把常数串 $x$ 逐位写到工作带上（耗时恰好 $n$ 步）；
2. 把工作带磁头复位到起点（耗时 $n$ 步），再模拟 $M'$ 读取该工作带上的 $x$。

由于每个状态编号占 $O(\log n)$ 比特，$M_x$ 的规范编码长度为 $|\mathrm{code}(M_x)| = O(n \log n) = \operatorname{poly}(n)$（构造时间同样为 $O(n \log n) = \operatorname{poly}(n)$）。再在 $M_x$ 的描述模板中固定加入常数量 $c_0$ 个不可达占位状态（使 $2^{c_0} \ge c_1 + 2$，$c_0$ 仅依赖 $c_1$ 与 $M$），从而对所有 $n \ge 1$ 都有 $|\mathrm{code}(M_x)| \ge n + c_0$，于是
$$
2^{|\mathrm{code}(M_x)|} \ge 2^{n + c_0} \ge (c_1 + 2) \cdot 2^n \ge c_1 \cdot 2^n + 2n
$$
（最后一步用到对所有 $n \ge 1$ 都有 $2^n \ge n$）。检验等价性：
- 若 $x \in L$，则 $M'(x)$ 在至多 $c_1 2^n$ 步内停机，故 $M_x(\varepsilon)$ 在至多 $2n + c_1 2^n \le 2^{|\mathrm{code}(M_x)|}$ 步内停机，即 $\mathrm{code}(M_x) \in L_{\mathrm{bHALT}}$；
- 若 $x \notin L$，则 $M'(x)$ 永不停机，故 $M_x(\varepsilon)$ 永不停机，即 $\mathrm{code}(M_x) \notin L_{\mathrm{bHALT}}$。

由于构造 $\mathrm{code}(M_x)$ 耗时 $O(n \log n)$ 且其长度为 $O(n \log n)$，把它交给多项式时间判定机 $H$ 即可在 $\operatorname{poly}(n)$ 时间内决定 $L$。故 $\mathsf{DTIME}(2^n) \subseteq \mathsf{P}$，矛盾！这清楚地展示了“可判定”与“高效可解”之间隔着一道指数鸿沟。
:::
:::

:::exercise Q3（审计：时间层级定理中隐藏常数 $C_M$ 的定量漏洞）
一位同学试图把第 3.3 节时间层级定理的证明“简化”如下：
> 将所有 DTM 按编码长度递增编号为 $M_1, M_2, \dots$。定义语言 $L = \{1^i : M_i(1^i) \text{ 未在 } t(i) \text{ 步内接受}\}$。若 $L \in \mathsf{DTIME}(f(n))$，则某台 $M_k$ 在 $c_k f(n)$ 步内判定 $L$。因 $f(n)\log f(n) = o(t(n))$，模拟 $M_k$ 的步数满足 $C_{M_k} f(n)\log f(n) < t(n)$（对充分大的 $n$）。代入 $n = k$ 即得矛盾。

1. 精准指出该论证的逻辑漏洞（写明量词顺序错误）。
2. 构造一个具体数值例子说明：即便 $f(n) = n$ 且 $t(n) = n^2$，如果常数 $C_{M_k}$ 随 $k$ 增长过快，在 $n = k$ 处不等式可以**对所有 $k$ 全部失效**。
3. 说明第 3.3 节如何通过“后缀填充 $x = \mathrm{code}(M) \mathbin{\|} 1^{n_0(M)}$”彻底修复该漏洞。

:::hint 提示
先写出“$f(n)\log f(n) = o(t(n))$”展开后的量词顺序：对给定的 $C_{M_k}$，存在阈值 $n_0(M_k)$ 使得 $\forall n \ge n_0(M_k)$ 成立。然后试设 $C_{M_k} = 2^k$（实际上编码长度本身就大约是 $\Theta(\log k)$，随着机器数递增模拟常数确实会无限增长！）。
:::

:::solution 完整解答
**（1）量词顺序错误。**
“模拟 $M_k$ 耗时 $< t(n)$”展开后的严格量词是：
$$
\forall M_k,\ \exists n_0(M_k) \in \mathbb{N},\ \forall n \ge n_0(M_k),\quad C_{M_k} f(n)\log f(n) < t(n).
$$
同学的证明偷偷假设了 $k \ge n_0(M_k)$！但 $k$ 是**由 $M_k$ 在列表中的位置唯一锁死**的单个数字，而阈值 $n_0(M_k)$ 依赖于 $C_{M_k}$ 与 $c_k$，完全可能满足 $k < n_0(M_k)$。因此把 $n = k$ 代入不等式毫无依据——在该单一长度 $n = k$ 上，$D$ 完全可能因为时钟提前归零而输出 $1$（或者按规定输出 $0$），无法推出与 $M_k(1^k)$ 相反的结论！

*(附带次要问题：即使不谈常数，用二进制序号 $i$ 解出第 $i$ 台合法机器 $M_i$ 还需要额外验证“按长度枚举第 $i$ 台”本身的时间是否不超过 $O(t(i))$；使用自界定编码 $x \mapsto M_x$ 直接省掉了枚举开销。)*

**（2）具体反例。**
取 $f(n) = n$，$t(n) = n^2$（显然满足 $n \log n = o(n^2)$）。假设随机器编号增长，模拟常数达到 $C_{M_k} = 2^k$（即使现实中没这么夸张，只要随 $k$ 慢涨如 $C_{M_k} = k$，在 $n = k$ 处就有 $k \cdot k \log k = k^2 \log k > k^2$！）。当取 $n = k$ 时：
$$
C_{M_k} f(k) \log f(k) = 2^k \cdot k \log k > k^2 = t(k) \qquad (\forall k \ge 2).
$$
不等式对**每一个** $k \ge 2$ 都彻底失败！你找不到哪怕一个 $k$ 能在 $n = k$ 处完成模拟。

**（3）为什么后缀填充能彻底焊死漏洞。**
在 $x = \mathrm{code}(M) \mathbin{\|} z$ 的编码规则下，**同一个** $M$ 不再只对应唯一索引 $k$，而是对应一个无穷输入族 $\bigl\{\mathrm{code}(M) \mathbin{\|} 1^r : r \in \mathbb{N}\bigr\}$。我们**先**固定机器 $M$（从而彻底锁死 $m_0 = |\mathrm{code}(M)|$、运行常数 $c_1$、模拟常数 $C_M$ 与阈值 $n_0(M)$），**再**把后缀长度 $r$ 选为 $n_0(M)$。此时输入长度 $|x^*| = m_0 + n_0(M) \ge n_0(M)$ 自动满足了量词要求 $\forall n \ge n_0(M)$，同时机器本身与 $C_M$ 纹丝不动，严格导出 $S_M(|x^*|) < t(|x^*|)$。
:::
:::

:::exercise Q4（推导：$\mathsf{DTIME}(2^n) \subsetneq \mathsf{DTIME}(2^{2n})$ 与另一条 $\mathsf{P} \subsetneq \mathsf{EXPTIME}$ 夹逼链）
1. 逐项验证确定性时间层级定理的全部假设，严格证明 $\mathsf{DTIME}(2^n) \subsetneq \mathsf{DTIME}(2^{2n})$。
2. 利用第 (1) 问的结果，给出一套比正文中 $n^{\lceil \log n \rceil}$ 更简洁的夹逼链，再次严格证明 $\mathsf{P} \subsetneq \mathsf{EXPTIME}$，并核验链上每一步包含关系。

:::hint 提示
证明 $2^{2n}$ 时间可构造只需写出它的二进制形式。证明 $f(n)\log f(n) = o(t(n))$ 时化简比值为 $n/2^n$，并用初等不等式 $2^n \ge n^2$（$n \ge 4$）给出显式衰减界。夹逼链使用 $\mathsf{P} \subseteq \mathsf{DTIME}(2^n) \subsetneq \mathsf{DTIME}(2^{2n}) \subseteq \mathsf{EXPTIME}$。
:::

:::solution 完整解答
**（1）证明 $\mathsf{DTIME}(2^n) \subsetneq \mathsf{DTIME}(2^{2n})$。**
令 $f(n) := 2^n$，$t(n) := 2^{2n}$（显然 $f(n) \ge 1$）。逐项核验定理全部假设：

- **$t(n)$ 是时间可构造函数**：首先对所有 $n \ge 1$，$t(n) = 2^{2n} = 4^n \ge 4n > n$。其次，给定长度 $n$ 的输入 $x$，整数 $2^{2n}$ 的二进制表示恰好是字符 `1` 后接 $2n$ 个 `0`。一台 DTM 只需扫描输入 $n$ 格，每读 $1$ 格往输出带写两个 `0`，最后在首/尾补一个 `1`（若从高位到低位写则先写 `1` 再逐格写 `00`），总步数为 $O(n) = O(2^{2n})$。
- **$t(n) = \Omega(n \log n)$**：对所有 $n \ge 2$，有 $\log n \le n$，且用数学归纳法易证 $2^n \ge n^2$（$n \ge 4$：基例 $2^4 = 16 \ge 16$；归纳步 $2^{n+1} = 2 \cdot 2^n \ge 2n^2 \ge (n+1)^2 \iff n^2 - 2n - 1 \ge 0$，对 $n \ge 3$ 成立）。从而 $t(n) = 4^n = (2^n)^2 \ge n^4 \ge n^2 \ge n \log n$（$n \ge 4$）。
- **$f(n) \log f(n) = o(t(n))$**：因为 $\log f(n) = \log(2^n) = n$，所以 $f(n)\log f(n) = n \cdot 2^n$。计算比值：
$$
\frac{f(n) \log f(n)}{t(n)} = \frac{n \cdot 2^n}{2^{2n}} = \frac{n}{2^n}.
$$
对所有 $n \ge 4$，利用上面证过的 $2^n \ge n^2$ 得 $\frac{n}{2^n} \le \frac{1}{n} \xrightarrow{n \to \infty} 0$。故对任意 $c > 0$，取 $n_0 = \max(4, \lceil 1/c \rceil + 1)$，均有 $\forall n \ge n_0,\ f(n)\log f(n) < c \cdot t(n)$。

所有条件满足，由时间层级定理立得 $\mathsf{DTIME}(2^n) \subsetneq \mathsf{DTIME}(2^{2n})$。

**（2）更简洁的 $\mathsf{P} \subsetneq \mathsf{EXPTIME}$ 夹逼链。**
我们验证以下三步包含链：
$$
\mathsf{P} \subseteq \mathsf{DTIME}(2^n) \subsetneq \mathsf{DTIME}(2^{2n}) \subseteq \mathsf{EXPTIME}.
$$
- *左包含*：任取 $L \in \mathsf{P}$，存在常数 $c \ge 1$ 使 $L \in \mathsf{DTIME}(n^c)$。令整数 $r := \lceil c \rceil + 1$，则 $r - c \ge 1$。对所有 $n \ge 1$，由指数函数的泰勒展开（各项非负）有 $2^n = e^{n \ln 2} \ge \frac{(n \ln 2)^r}{r!}$，因此
$$
\frac{n^c}{2^n} \le \frac{n^c}{(n \ln 2)^r / r!} = \frac{r!}{(\ln 2)^r \cdot n^{r - c}} \xrightarrow{n \to \infty} 0.
$$
于是 $n^c = O(2^n)$，故 $L \in \mathsf{DTIME}(2^n)$，即 $\mathsf{P} \subseteq \mathsf{DTIME}(2^n)$。
- *中严格包含*：由第 (1) 问直接得出。
- *右包含*：对所有 $n \ge 2$，有 $2n \le n^2$，从而 $2^{2n} \le 2^{n^2}$，即 $2^{2n} = O(2^{n^2})$。因此 $\mathsf{DTIME}(2^{2n}) \subseteq \mathsf{DTIME}(2^{n^2}) \subseteq \bigcup_{c \ge 1} \mathsf{DTIME}(2^{n^c}) = \mathsf{EXPTIME}$。

若 $\mathsf{P} = \mathsf{EXPTIME}$，则夹逼链两端相等，迫使 $\mathsf{DTIME}(2^n) = \mathsf{DTIME}(2^{2n})$，矛盾！故 $\mathsf{P} \subsetneq \mathsf{EXPTIME}$。
:::
:::

:::exercise Q5（挑战：Savitch 算法的时间复杂度与 $\mathsf{NL}$ vs $\mathsf{L}$ 困境）
回顾第 4.2 节中判定配置图可达性的 Savitch 递归算法 $\mathrm{REACH}(u_{\mathrm{start}}, u_{\mathrm{acc}}, m)$，其中配置编码长度为 $m = \ell(n) = O(s(n))$，且 $s(n) \ge \log n$。

1. 建立关于递归层数 $i$ 的最坏运行时间递推式 $T(i)$，严格证明 Savitch 算法的总确定性运行时间为 $2^{O(s(n)^2)}$。特别地，当 $s(n) = \log n$（即模拟 $\mathsf{NL}$）时，这个时间复杂度是多少？
2. 结合空间层级定理与第 (1) 问的时间界，深入解释为什么 Savitch 定理不能直接推出 $\mathsf{NL} = \mathsf{L}$。

:::hint 提示
在每一层递归中，循环遍历至多 $2^m$ 个中点 $w$，且对每个 $w$ 最坏会触发 **2 次**第 $i-1$ 层的递归调用（因此分枝因子是 $2 \cdot 2^m = 2^{m+1}$！）。解出 $T(i) \le 2A \cdot 2^{i(m+1)}$ 后再代入 $i = m$。
:::

:::solution 完整解答
**（1）确定性时间上界证明。**
记 $A = O(s(n))$ 为单次检查合法性、检验基例 $u = v$ 或 $(u,v) \in E$、递增枚举变量 $w$ 及压栈/弹栈的总开销上界（$A \ge 1$，与层数 $i$ 无关）。设 $T(i)$ 为单次调用 $\mathrm{REACH}(u, v, i)$ 的最坏运行时间。

- 基例（$i = 0$）：$T(0) \le A$。
- 递归步（$i \ge 1$）：循环枚举所有 $w \in \{0,1\}^m$（共 $2^m$ 个），最坏情形下每个 $w$ 都要先执行 $\mathrm{REACH}(u, w, i-1)$，再执行 $\mathrm{REACH}(w, v, i-1)$（外加至多 $A$ 步局部控制开销）。因此
$$
T(i) \le 2^m \bigl(2 T(i-1) + A\bigr) = 2^{m+1} T(i-1) + 2^m A.
$$

对所有整数 $i \ge 0$（设 $m \ge 1$），用数学归纳法证明如下精确上界：
$$
T(i) \le A \cdot 2^{i(m+1)} + A \cdot 2^m \sum_{j=0}^{i-1} 2^{j(m+1)}
$$
（约定 $i = 0$ 时空和为 $0$）：
- *基例 $i = 0$*：右端为 $A \cdot 1 + 0 = A \ge T(0)$，成立。
- *归纳步（$i - 1 \to i$）*：将归纳假设代入递推式 $T(i) \le 2^{m+1} T(i-1) + 2^m A$，得
$$
T(i) \le 2^{m+1}\!\left(A \cdot 2^{(i-1)(m+1)} + A \cdot 2^m \sum_{j=0}^{i-2} 2^{j(m+1)}\right) + A \cdot 2^m = A \cdot 2^{i(m+1)} + A \cdot 2^m \sum_{j=0}^{i-1} 2^{j(m+1)}.
$$
利用等比级数求和公式，并注意对所有 $m \ge 1$ 有 $2^{m+1} - 1 = 2 \cdot 2^m - 1 \ge 2^m$（即 $\frac{2^m}{2^{m+1}-1} \le 1$），得
$$
T(i) \le A \cdot 2^{i(m+1)} + A \cdot 2^m \cdot \frac{2^{i(m+1)} - 1}{2^{m+1} - 1} \le A \cdot 2^{i(m+1)} + A \cdot \bigl(2^{i(m+1)} - 1\bigr) < 2A \cdot 2^{i(m+1)}.
$$

代入 $i = m$（顶层调用 $\mathrm{REACH}(u_{\mathrm{start}}, u_{\mathrm{acc}}, m)$），并记住 $m = O(s(n))$ 与 $A = O(s(n))$：
$$
T(m) \le 2A \cdot 2^{m(m+1)} = O\bigl(s(n) \cdot 2^{m^2 + m}\bigr) = 2^{O(s(n)^2)}.
$$
特别地，当 $s(n) = \log n$（模拟 $\mathsf{NL}$）时，$m = O(\log n)$，因此
$$
T(m) = 2^{O(\log^2 n)} = n^{O(\log n)},
$$
这是一个**准多项式时间（Quasi-polynomial Time）**上界！

**（2）为何 Savitch 定理无法直接推出 $\mathsf{NL} = \mathsf{L}$。**
主要有三层原因：
1. **二次空间间隙**：Savitch 只给出 $\mathsf{NL} = \mathsf{NSPACE}(\log n) \subseteq \mathsf{SPACE}(\log^2 n)$。而由于 $f(n) = \log n = o(\log^2 n)$ 且 $\log^2 n$ 是空间可构造的（先用 $O(\log n)$ 空间数出输入长度并算出 $k = \lceil \log n \rceil$ 的二进制，再计算 $k^2$ 并在工作带上标出 $k^2$ 格），**空间层级定理**明确告诉我们 $\mathsf{L} = \mathsf{SPACE}(\log n) \subsetneq \mathsf{SPACE}(\log^2 n)$！目标容器严格大于 $\mathsf{L}$。
2. **时间上界也远超 $\mathsf{L}$**：第 4.1 节证明了任何 $\mathsf{L}$ 机器至多运行 $2^{O(\log n)} = \operatorname{poly}(n)$ 步（即 $\mathsf{L} \subseteq \mathsf{P}$），而 Savitch 算法本身花费准多项式时间 $n^{O(\log n)}$，甚至连“模拟 $\mathsf{NL}$ 是否属于 $\mathsf{P}$”都无法靠它本身看出（事实上 $\mathsf{NL} \subseteq \mathsf{P}$ 要靠直接 BFS 遍历配置图才能证明，而 BFS 反而需要线性空间 $O(n)$）。
3. **本质难点**：有向图可达性问题 `STCON` 是 $\mathsf{NL}$-完全的。把 Savitch 的平方空间开销压成线性空间（从而解决 $\mathsf{NL} \stackrel{?}{=} \mathsf{L}$）意味着必须用确定性 $O(\log n)$ 空间解决任意有向图的 $s$-$t$ 连通性——这截至 2026 年 12 月仍是复杂性理论中严格开放的未解难题（🟡；作为对比，**无向图**可达性 `USTCON` 已由 Omer Reingold 于 2005 年利用扩展图技术成功证明属于 $\mathsf{L}$ 🟢，而随机化对数空间 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$ 的 2026 前沿进展 🟣 见 M4 与 M8）。
:::
:::

:::exercise Q6（核心推导：广义时间-空间模拟 $\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(t^\alpha)$ 的下界极限与 $\mathsf{P}$ vs $\mathsf{PSPACE}$ 门槛）
假设未来某项突破进一步改进了 Ryan Williams（STOC 2025 / JACM 2026）的平方根空间模拟定理，证明存在常数 $\alpha \in (0, 1)$，使得对一切时间可构造函数 $t(n) \ge n$ 都有
$$
\mathsf{DTIME}\bigl(t(n)\bigr) \subseteq \mathsf{DSPACE}\bigl(t(n)^\alpha\bigr).
$$

1. 模仿第 5.3 节推论的证明，严格推导它能给出线性空间 $\mathsf{DSPACE}(n)$ 对确定性时间的什么下界（证明：对任意 $\varepsilon > 0$，$\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}(n^{1/\alpha - \varepsilon})$，并推广到任意多项式空间 $\mathsf{DSPACE}(n^k)$，$k \ge 1$）。特别核对 $\alpha = 1/2$ 时恰退化为 Williams 的 $n^{2-\varepsilon}$ 下界。
2. 辨析一个极关键的量词问题：如果这一模拟仅对某个**固定常数** $\alpha \in (0, 1)$ 成立（哪怕 $\alpha$ 小到 $10^{-100}$），单靠这一步**为什么仍不足以直接推出 $\mathsf{P} \neq \mathsf{PSPACE}$**？请构造一个在形式上与该模拟假设及层级定理均不矛盾的“假想等式” $\mathsf{DTIME}(t) = \mathsf{DSPACE}(t^\alpha)$ 进行检验！
3. 反过来，若将假设量词强化为**对所有常数 $\alpha \in (0, 1)$ 同时成立**（即 $\forall \alpha \in (0,1),\ \mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(O_\alpha(t^\alpha))$，例如模拟空间达到亚多项式 $t^{o(1)}$ 或 $\operatorname{polylog}(t)$），请用 4 行严格证明此时**立刻**能推出 $\mathsf{DSPACE}(n) \not\subseteq \mathsf{P}$，从而证明 $\mathsf{P} \subsetneq \mathsf{PSPACE}$！（并简述：即便如此，它仍推不出什么？）

:::hint 提示
第 1 问选取有理数 $\varepsilon' \in (0, \min(\varepsilon, 1/\alpha - 1))$ 确保 $t(n) = \lceil n^{1/\alpha - \varepsilon'} \rceil \ge n$ 时间可构造，再算出 $t(n)^\alpha = O(n^{1 - \alpha \varepsilon'}) = o(n)$。第 2 问检验假想世界 $\mathsf{DTIME}(t) = \mathsf{DSPACE}(t^\alpha)$ 中 $\bigcup_{c \ge 1} \mathsf{DTIME}(n^c)$ 是否等于 $\bigcup_{d \ge 1} \mathsf{DSPACE}(n^d)$。第 3 问对**任意** $L \in \mathsf{P}$（故 $L \in \mathsf{DTIME}(n^c)$），专门选取依赖于 $c$ 的 $\alpha := \frac{1}{2c}$！
:::

:::solution 完整解答
**（1）线性空间与多项式空间的确定性时间下界。**
先证一般情形 $\mathsf{DSPACE}(n^k) \not\subseteq \mathsf{DTIME}(n^{k/\alpha - \varepsilon})$（对任意整数 $k \ge 1$ 与任意实数 $\varepsilon > 0$；取 $k = 1$ 即为线性空间情形）。

因为 $0 < \alpha < 1$，有 $1/\alpha > 1$，故 $k/\alpha - k > 0$。假设反例 $\mathsf{DSPACE}(n^k) \subseteq \mathsf{DTIME}(n^{k/\alpha - \varepsilon})$。挑选有理数 $\varepsilon' \in \bigl(0, \min(\varepsilon, k/\alpha - k)\bigr)$，令 $t(n) := \lceil n^{k/\alpha - \varepsilon'} \rceil$。显然 $k/\alpha - \varepsilon' > k \ge 1$ 为有理数，故 $t(n)$ 是时间可构造函数、满足 $t(n) \ge n^k \ge n$，且 $n^{k/\alpha - \varepsilon} \le t(n)$。

套用模拟假设 $\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(t^\alpha)$：
$$
\mathsf{DSPACE}(n^k) \subseteq \mathsf{DTIME}\bigl(t(n)\bigr) \subseteq \mathsf{DSPACE}\bigl(t(n)^\alpha\bigr).
$$
对 $n \ge 1$，有 $t(n) \le 2 n^{k/\alpha - \varepsilon'}$，故
$$
t(n)^\alpha \le 2^\alpha \cdot n^{\alpha(k/\alpha - \varepsilon')} = 2^\alpha \cdot n^{k - \alpha \varepsilon'}.
$$
吸收常数 $2^\alpha$ 后得 $\mathsf{DSPACE}(n^k) \subseteq \mathsf{DSPACE}(n^{k - \alpha \varepsilon'})$。然而因 $\alpha > 0$ 且 $\varepsilon' > 0$，我们有 $\alpha \varepsilon' > 0$，从而
$$
\frac{n^{k - \alpha \varepsilon'}}{n^k} = n^{-\alpha \varepsilon'} \xrightarrow{n \to \infty} 0,
$$
即 $n^{k - \alpha \varepsilon'} = o(n^k)$。又 $s(n) = n^k$ 空间可构造且满足 $n^k \ge \log n$，由确定性空间层级定理得 $\mathsf{DSPACE}(n^{k - \alpha \varepsilon'}) \subsetneq \mathsf{DSPACE}(n^k)$，直接矛盾！

因此对所有 $k \ge 1$ 与 $\varepsilon > 0$，都有 $\mathsf{DSPACE}(n^k) \not\subseteq \mathsf{DTIME}(n^{k/\alpha - \varepsilon})$。特别地，取 $k = 1$ 得 $\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}(n^{1/\alpha - \varepsilon})$（类似第 5.3 节取 $L^* \in \mathsf{DSPACE}(n) \setminus \mathsf{DSPACE}(n/\log n)$，还可得到打败所有 $\varepsilon > 0$ 的**单一**显式语言 $L^*$）。当 $\alpha = 1/2$ 时，$1/\alpha - \varepsilon = 2 - \varepsilon$，恰与 Williams 定理推论严丝合缝！

**（2）为何任意固定 $\alpha \in (0, 1)$ 仍不足以直接推出 $\mathsf{P} \neq \mathsf{PSPACE}$？**
核心原因是：**固定 $\alpha$ 只给出固定次多项式下界，而 $\mathsf{P} = \bigcup_{c \ge 1} \mathsf{DTIME}(n^c)$ 允许指数 $c$ 任意大！** 哪怕 $\alpha = 10^{-100}$，我们只证出了 $\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}(n^{10^{100} - \varepsilon})$，完全无法排除 $\mathsf{DSPACE}(n) \subseteq \mathsf{DTIME}(n^{10^{100}}) \subseteq \mathsf{P}$。

直接检验假想关系 **$\mathsf{DTIME}(t) = \mathsf{DSPACE}(t^\alpha)$**（固定 $\alpha \in (0, 1)$，对一切合理时间界 $t \ge n$）：
- **它使模拟假设与第 (1) 问下界同时成立**：$\mathsf{DSPACE}(n^k) = \mathsf{DTIME}(n^{k/\alpha})$ 确实不被包含在 $\mathsf{DTIME}(n^{k/\alpha - \varepsilon})$ 中；
- **它与经典层级定理和 $\mathsf{DSPACE}(s) \subseteq \mathsf{DTIME}(2^{O(s)})$ 均不矛盾**：$s^{1/\alpha} = \operatorname{poly}(s) \le 2^{O(s)}$，且当 $t_1 \log t_1 = o(t_2)$ 时 $t_1^\alpha = o(t_2^\alpha)$，两边层级同时严格分离；
- **然而在此假想关系下 $\mathsf{P} = \mathsf{PSPACE}$**：
$$
\mathsf{P} = \bigcup_{c \ge 1} \mathsf{DTIME}(n^c) = \bigcup_{c \ge 1} \mathsf{DSPACE}(n^{\alpha c}) = \bigcup_{d \ge 1} \mathsf{DSPACE}(n^d) = \mathsf{PSPACE}
$$
  （校验双向：对任意 $c \ge 1$ 取 $d = \max(1, \lceil \alpha c \rceil)$ 得 $n^{\alpha c} \le n^d$；对任意 $d \ge 1$ 取 $c = d/\alpha \ge 1$ 得 $n^d = n^{\alpha c}$）。可见，只要 $\alpha$ 是**固定**常数，哪怕它再小，单靠这一步都无法击穿 $\mathsf{P}$ vs $\mathsf{PSPACE}$。

**（3）当量词强化为 $\forall \alpha \in (0, 1)$ 时，立即推出 $\mathsf{P} \subsetneq \mathsf{PSPACE}$！**
1. 由确定性空间层级定理，取单一显式语言 $L^* \in \mathsf{DSPACE}(n) \setminus \mathsf{DSPACE}(\sqrt{n} \cdot \log n)$（因为 $\sqrt{n}\log n = o(n)$）。
2. 任取**任意**语言 $L \in \mathsf{P}$，则存在常数 $c \ge 1$ 使 $L \in \mathsf{DTIME}(n^c)$。
3. **关键量词翻转**：现在 $\alpha$ 可以依赖于 $c$！令 $\alpha := \frac{1}{2c} \in (0, 1)$，套用强化假设得
$$
L \in \mathsf{DTIME}(n^c) \subseteq \mathsf{DSPACE}\bigl(O_\alpha((n^c)^{1/(2c)})\bigr) = \mathsf{DSPACE}\bigl(O_\alpha(\sqrt{n})\bigr) \subseteq \mathsf{DSPACE}(\sqrt{n}\log n).
$$
   （注意：无论隐藏常数 $C_\alpha$ 有多大，因 $c$ 与 $\alpha$ 固定，总有 $C_\alpha \sqrt{n} = o(\sqrt{n}\log n)$！）
4. 故 $L \neq L^*$。因 $L \in \mathsf{P}$ 任意，得 $L^* \in \mathsf{DSPACE}(n) \setminus \mathsf{P}$，从而 $\mathsf{P} \subseteq \mathsf{DSPACE}(\sqrt{n}\log n) \subsetneq \mathsf{DSPACE}(n) \subseteq \mathsf{PSPACE}$，即 **$\mathsf{P} \subsetneq \mathsf{PSPACE}$**！（当然，更弱的条件 $\mathsf{P} \subseteq \mathsf{DSPACE}(n)$ 本身就足以通过 $\mathsf{DSPACE}(n) \subsetneq \mathsf{DSPACE}(n^2) \subseteq \mathsf{PSPACE}$ 推出 $\mathsf{P} \subsetneq \mathsf{PSPACE}$。）

**仍推不出什么？** 即便由此证出 $\mathsf{P} \subsetneq \mathsf{PSPACE}$，它依然**推不出 $\mathsf{P} \neq \mathsf{NP}$**（逻辑上仍可能 $\mathsf{P} = \mathsf{NP} \subsetneq \mathsf{PSPACE}$），也**推不出 $\mathsf{NL} = \mathsf{L}$** 或 $\mathsf{P} = \mathsf{L}$。这清楚标明了“不断压低固定根号 $\alpha$”与“跨入亚多项式 $t^{o(1)}$ / 对数空间 $\operatorname{polylog}(t)$ 模拟”之间的真正分水岭！
:::
:::
