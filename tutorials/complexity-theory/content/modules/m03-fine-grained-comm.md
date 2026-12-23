在 Module 1 中，我们将整个 $\mathsf{P}$ 统统视作“可高效求解”；在 Module 2 中，我们把视角切进 $\mathsf{P}$ 的内部，主要关注**并行电路深度**（$\mathsf{AC}^0, \mathsf{TC}^0, \mathsf{NC}^1$）。然而，一旦走出教科书、走进长上下文大模型的训练与推理基础设施，你会立刻撞上两堵更直接的物理墙：**时间墙**（上下文长度 $n$ 从一千拉长到一百万时，$O(n)$ 与 $O(n^2)$ 隔着三个数量级）和**信息墙**（显存带宽、KV-Cache 容量、单层 Attention 的路由带宽）。

这一章我们拿出两把手术刀：**细粒度复杂性（Fine-Grained Complexity）**负责在 $\mathsf{P}$ 内部精准分辨 $n$ 与 $n^2$；**通信复杂性（Communication Complexity）**负责在系统的任意切面上量化“最少必须搬运多少比特”。而在 **2026 年 12 月**回顾这两把武器，历史给出了极具戏剧性的分水岭：**2026 年 10–11 月，细粒度复杂性爆发了建域以来最剧烈的大地震**——昔日被视作承重基石的 $\mathsf{3SUM}$、$\mathsf{APSP}$、$\mathsf{ETH}$ 与 $\mathsf{SETH}$ 猜想接连被证伪（🔵），只留下 **正交向量假设（$\mathsf{OV}$）** 孤悬为最后的主要堡垒（🟡），迫使 Alman 与 Song（2023）的 **Attention 二次时间下界**从 $\mathsf{SETH}$ 条件重标定为 $\mathsf{OV}$ 条件；与此同时，Peng、Narayanan 与 Papadimitriou（2024）的 **单层函数复合瓶颈**、流式 **KV-Cache 显存墙** 与 **Karchmer–Wigderson 博弈（1988）** 背后的**通信复杂性**则是**绝对无条件**的数学定论（🟢）——不管未来 AI 再发现多少银河系算法，信息论下界都纹丝不动。

:::insight 本章四级确定性标尺导读（截至 2026 年 12 月）
为了绝不混淆“永恒定论”“机器形式化/人类简化突破”与“依然开放的猜想”，本章所有关键定理与假设均严格标注四级状态：

- **🟢 经典定论 / 顶会同行评议确认**：如 IPZ 稀疏化引理、Williams (2005) 归约定理本身（`SETH ⇒ OV 硬度`）、Alman–Song 上界泰勒低秩算法、愚弄集/矩阵秩/`INDEX`/`DISJ` 通信下界、单层 Transformer 函数复合瓶颈与 Karchmer–Wigderson 定理。
- **🔵 2026 突破 · 多方独立验证或已有初等人类证明**：如 2026.10 的 `3SUM` $O(n^{1.9992})$ 与 `APSP` $O(n^{2.9995})$ 证伪（及 Lovett/Karingula 简化），以及 2026.10–11 的 `ETH` / `SETH` 证伪（双独立 Lean 4 形式化 + Mazor–Pass 初等 GIR 人类证明）。
- **🟣 2026 前沿 · 附 Lean 4 机器形式化，全面人工同行评审进行中**：本章不直接依赖此类前沿结果（详见 Module 4–8）。
- **🟡 截至 2026.12 依然严格开放**：如 $\mathsf{P} \stackrel{?}{=} \mathsf{NP}$、对数秩猜想（Log-Rank Conjecture），以及如今孤悬细粒度前线的 **正交向量假设（$\mathsf{OV}$）** 与以它为条件的 Attention 亚二次下界。
:::

---

## 1. 为什么 $\mathsf{P}$ 内部需要放大镜？

经典 Cobham–Edmonds 论题将多项式时间 $\mathsf{P}$ 视为“可行”的代名词：在这个粗分辨率镜头下，$O(n)$ 的线性扫描、$O(n^2)$ 的自注意力、乃至 $O(n^{100})$ 的算法都被归进同一个篮子。但在长上下文推理（Long-Context Inference）的真实尺度下，这个等价类早已彻底失效。

| 上下文长度 $n$ | 线性成本 $n$ | 二次成本 $n^2$ | 三次成本 $n^3$ | $n^2 / n$（相对膨胀倍数） |
| :--- | :---: | :---: | :---: | :---: |
| $1{,}000$（1K） | $10^3$ | $10^6$ | $10^9$ | $1{,}000\times$ |
| $10{,}000$（10K） | $10^4$ | $10^8$ | $10^{12}$ | $10{,}000\times$ |
| $100{,}000$（100K） | $10^5$ | $10^{10}$ | $10^{15}$ | $100{,}000\times$ |
| $1{,}000{,}000$（1M） | $10^6$ | $10^{12}$ | $10^{18}$ | $1{,}000{,}000\times$ |

更严酷的约束往往还不是纯粹的浮点算力（FLOPs），而是**存储与通信的物理墙**：

1. **显存墙（Memory Capacity Wall）**：显式保存 $n \times n$ 的注意力矩阵，在 $n = 10^6$、FP16（2 字节）下仅单头单层就需要 $2\times 10^{12}$ 字节，即 **2 TB** 显存，远远超出单张加速卡的容量。即便不保存 $n \times n$ 矩阵，自回归解码时的 **KV-Cache** 也随上下文长度 $n$ 线性膨胀——我们会在第 5.1 节证明，想无损回忆任意历史位置的信息，这个 $\Omega(n)$ 空间是信息论铁律，任何压缩算法都绕不开。
2. **带宽墙（IO / Communication Wall）**：在现代 GPU 上，算术单元的峰值吞吐远高于片外高带宽显存（HBM）的读写带宽，也远高于跨卡/跨节点互联网络的通信带宽。把输入切成两半放在两台机器（或同一模型的前后两段 Token）上，真正决定延迟下界的往往不是每边算了多少步，而是**跨切面必须传输多少比特**。

因此，本章需要两套超越“是不是多项式”的新标尺：

- **细粒度复杂性**：把放大镜对准指数 $c$，问“某个已有 $O(n^c)$ 算法的问题，能不能把指数哪怕撬动 $\varepsilon = 0.0005$，改进到 $O(n^{c-\varepsilon})$？”——我们把形如 $O(n^{c-\varepsilon})$（存在常数 $\varepsilon > 0$）的算法称为**真正亚 $n^c$ 时间（truly sub-$n^c$）算法**（特别地，$O(n^{2-\varepsilon})$ 叫真正亚二次算法，$O(n^{3-\varepsilon})$ 叫真正亚三次算法；像 $O(n^2 / \log^2 n)$ 这种只砍掉对数因子的改进**不算**真正亚二次）。
- **通信复杂性**：暂时忘掉一切本地算力（允许双方拥有无限计算能力），只数跨切面传递的比特数。这样得到的下界是**无条件的**——不依赖 $\mathsf{P} \neq \mathsf{NP}$、$\mathsf{SETH}$、$\mathsf{OV}$ 或任何猜想，直接由组合计数、线性代数和香农熵铁板钉钉地锁死。

2026 年的学术地震恰恰印证了这两把标尺的本质区别：**条件性的细粒度猜想哪怕屹立二十余年，也可能被精妙的银河系算法骤然击穿；而无条件的信息通信墙，在逻辑上永远不可逾越。**

---

## 2. 细粒度复杂性：经典锚点、归约范本与 2026 大地震

由于我们至今连 $\mathsf{P} \neq \mathsf{NP}$ 都证不出（🟡），不可能无条件证明某个 $\mathsf{P}$ 内问题“不存在 $O(n^{1.99})$ 算法”。细粒度复杂性的经典策略与 NP 完全性理论如出一辙：**先选定少数几个被广泛相信极难加速的“锚点猜想”，再用极度克制的归约把它们的硬度传递到目标问题上**。但要看懂 2026 年底的坍塌现场，必须先精准写下这些经典假设的定义、归约定理以及逻辑蕴含方向。

### 2.1 历史上的四大假设：$s_k$、$\mathsf{ETH}$、$\mathsf{SETH}$、$\mathsf{3SUM}$、$\mathsf{APSP}$ 与 $\mathsf{OV}$

对于固定整数 $k \ge 3$，$k\text{-SAT}$ 问题给定一个含 $n$ 个布尔变量、$m$ 个子句的 $k$-CNF 公式 $\varphi$（每个子句是至多 $k$ 个文字的析取），判定是否存在满足赋值。先删去重复子句与永真子句后，必有 $m \le (2n)^k$，因此暴力枚举只需 $O(2^n \operatorname{poly}(n))$ 时间。为了刻画 $k\text{-SAT}$ 的**精确指数常数**，定义：

$$
s_k := \inf\bigl\{\delta > 0 : k\text{-SAT} \text{ 存在确定性 } O(2^{\delta n})\text{-时间算法}\bigr\}.
$$

（若把确定性改为随机化算法，则得到相应的随机化变体 $\mathsf{rETH}$ / $\mathsf{rSETH}$；本章默认确定性表述。）显然 $0 \le s_3 \le s_4 \le \cdots \le 1$。

:::definition 指数时间假设（ETH）与强指数时间假设（SETH）（2026.10–11 均已证伪 🔵）
由 Impagliazzo 与 Paturi（2001）提出（在 2026 年 10 月以前长期充当细粒度与参数复杂性的核心承重墙；如今均已被证伪，见第 2.3 节）：

1. **指数时间假设（Exponential Time Hypothesis, $\mathsf{ETH}$）**：$s_3 > 0$。换言之，存在常数 $\varepsilon_0 > 0$，使得 $3\text{-SAT}$ 不存在 $O(2^{\varepsilon_0 n})$ 时间的算法。
2. **强指数时间假设（Strong Exponential Time Hypothesis, $\mathsf{SETH}$）**：$\lim_{k \to \infty} s_k = 1$。等价地说，对**任意**常数 $\varepsilon > 0$，都**存在**某个整数 $k \ge 3$，使得 $k\text{-SAT}$ 不存在 $O(2^{(1-\varepsilon)n})$ 时间的算法。
:::

:::warning 读准 $\mathsf{SETH}$ 的量词顺序！
即便在讨论其证伪机制时，也必须把量词读准：$\mathsf{SETH}$ **并不是**说“对固定 $k = 3$，$3\text{-SAT}$ 不能做到 $O(1.99^n)$”——事实上早在 2026 年之前，$3\text{-SAT}$ 就已存在 $O(1.307^n)$ 左右的算法，即 $s_3 < 1$。$\mathsf{SETH}$ 说的是：随着子句宽度 $k$ 越来越大，$s_k$ 的极限无限逼近 $1$，找不到**独立于 $k$ 的统一常数 $\varepsilon > 0$** 能把**所有** $k\text{-SAT}$ 都压到 $O(2^{(1-\varepsilon)n})$ 之内。反过来，若对所有固定 $k \ge 3$ 甚至都有 $s_k = 0$（第 2.3 节将用稀疏化引理严密推出），$\mathsf{SETH}$ 便以最强可能的方式彻底崩溃。
:::

在连接 $k\text{-SAT}$ 与其他问题时，最核心的预处理武器是 **稀疏化引理（Sparsification Lemma，🟢）**，它能把可能多达 $\Theta(n^k)$ 条子句的稠密公式“拆解”成不太多的**线性子句数**公式之析取：

:::lemma 稀疏化引理（Sparsification Lemma，Impagliazzo–Paturi–Zane, 2001）🟢
对任意整数 $k \ge 3$ 与任意常数 $\eta > 0$，存在常数 $C = C(k, \eta) > 0$ 以及一个运行时间为 $O(2^{\eta n} \operatorname{poly}(n))$ 的算法：输入任意含 $n$ 个变量的 $k$-CNF 公式 $\varphi$（已去除重复子句），输出 $t \le 2^{\eta n}$ 个 $k$-CNF 公式 $\varphi_1, \dots, \varphi_t$，每个公式仍只含相同的 $n$ 个变量且至多包含 $C n$ 条子句，并满足：

$$
\varphi \text{ 可满足} \iff \bigvee_{\ell=1}^{t} \bigl(\varphi_\ell \text{ 可满足}\bigr).
$$
:::

我们不在本章展开稀疏化引理的证明（它通过反复寻找“高频变量子集”做分支剪枝实现），但要牢记它在 2026 年发挥了双刃剑般的作用：历史上它曾用于确立包含链 **$\mathsf{SETH} \implies \mathsf{ETH}$**（绿色定论 🟢）；而在 2026 年 10 月 $3\text{-SAT}$ 出现 $2^{o(n)}$ 算法后，它的逆否命题 **$\neg\mathsf{ETH} \implies \neg\mathsf{SETH}$** 瞬间变成了推倒第二张多米诺骨牌的铁锤（完整 5 行严格证明见第 2.3 节）！

经典多项式归约只要保证归约时间是 $\operatorname{poly}(n)$ 就行——这在 $\mathsf{P}$ 内部太粗糙了，因为一个 $O(n^2)$ 时间的归约会瞬间抹平 $O(n^{1.5})$ 与 $O(n^2)$ 的差别。细粒度归约必须**盯紧运行时间指数**：

:::definition 细粒度归约（Fine-Grained Reduction）
设问题 $A$ 与 $B$ 各自带有时间基准函数 $a(n)$ 与 $b(m)$（例如 $a(n) = n^2$，$b(m) = m^2$，或 $a(n) = 2^n$）。我们称 $(A, a)$ 可**细粒度归约**到 $(B, b)$（记作 $(A, a) \le_{\mathrm{fg}} (B, b)$），如果对**任意**常数 $\varepsilon > 0$，都存在常数 $\delta > 0$ 以及一个使用 $B$ 作为预言机（Oracle）求解 $A$ 的算法 $\mathcal{M}$，使得：

1. 若每次调用规模为 $m_i$ 的 $B$ 预言机只需 $O(b(m_i)^{1-\varepsilon})$ 时间，则 $\mathcal{M}$ 求解规模为 $n$ 的 $A$ 实例的总时间（含预处理与调用开支）至多为 $O(a(n)^{1-\delta})$。
2. 特别地，只要 $B$ 存在真正亚 $b$ 时间算法，$A$ 就必然存在真正亚 $a$ 时间算法；换言之，若假设 $A$ 不存在真正亚 $a$ 时间算法，则 $B$ 也不存在真正亚 $b$ 时间算法。
:::

现在一览历史上支撑细粒度大厦的**四大锚点**及其截至 **2026 年 12 月**的真实命运：

| 核心假设（锚点） | 问题定义（规模 $n$） | 朴素上界 | 2025 年前最强上界 | 2026.12 状态与代表突破 | 典型下游问题 |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **$\mathsf{ETH}$ / $\mathsf{SETH}$** | 固定 $k$ 的 $k\text{-SAT}$；假设 $s_3 > 0$ 或 $\lim s_k = 1$ | $O(2^n \operatorname{poly}(n))$ | $3\text{-SAT}$ 约 $O(1.307^n)$ | 🔵 **均已证伪**：$2^{o(n)}$ 确定性 #3-SAT（OpenAI & Anthropic 2026.10；Mazor–Pass TR26-347 2026.11） | 参数化复杂性、曾为 $\mathsf{OV}$ 提供支撑 |
| **$\mathsf{3SUM}$ 假设** | 给 $n$ 个整数（多项式值域）判 $\exists a,b,c$ 使 $a+b+c=0$ | $O(n^2)$ | 实数上 $O(n^2 (\log\log n / \log n)^{2/3})$（Grønlund–Pettie, 2014） | 🔵 **已证伪**：整数确定性 $O(n^{1.9992})$（Alman–Vassilevska Williams + Claude, arXiv:2610.06783） | 计算几何共线/覆盖、三角形枚举、动态图数据结构 |
| **$\mathsf{APSP}$ 假设** | 给 $n$ 顶点多项式权重有向图求全源最短路 | $O(n^3)$ | $n^3 / 2^{\Omega(\sqrt{\log n})}$（Williams, 2014） | 🔵 **已证伪**：确定性 $O(n^{2.9995})$，击穿 Exact Triangle 与 Zero-Weight $k$-Clique（同上） | 图半径/直径、$(\min,+)$-矩阵乘积等价类 |
| **$\mathsf{OV}$ 假设** | 给 $A, B \subseteq \{0,1\}^d$ 各 $n$ 个向量判 $\exists a \in A, b \in B$ 使 $a \cdot b = 0$ | $O(n^2 d)$ | $n^{2 - 1/O(\log(d/\log n))}$（Abboud–Williams–Yu, 2015） | 🟡 **依然开放（最后堡垒）**：失去 $\mathsf{SETH}$ 支撑，但尚无真正亚二次算法 | 编辑距离、LCS、Fréchet 距离、**Softmax Attention** |

### 2.2 依然永恒的归约范本：Williams (2005) 定理（🟢 归约本身永久有效）

你可能会问：既然 $\mathsf{SETH}$ 在 2026 年 10 月已经被证伪了，我们为什么还要保留 **Williams (2005) Split-and-List 归约**的完整证明？原因有二：

1. **条件定理本身永恒为真（🟢）**：一个蕴含式“$P \implies Q$”的真理性，绝不因为前提 $P$ 被证伪而失效！定理“若 $\mathsf{OV}_{N, d}$ 存在 $O(N^{2-\varepsilon} d^c)$ 算法，则 $\mathsf{SETH}$ 不成立”依然是一块零瑕疵的数学晶体。
2. **它是细粒度归约技术的顶级模板**：Split-and-List 把指数搜索问题拆分编码为多项式内积问题的手法，至今仍是学习细粒度复杂性最核心的基本功；而且理解它，才能看清第 2.3 节中 **为什么 $\neg\mathsf{SETH}$ 推不出 $\neg\mathsf{OV}$**！

:::definition 正交向量问题（Orthogonal Vectors, $\mathsf{OV}_{N, d}$）
给定两个各含 $N$ 个布尔向量的列表（或集合）$A, B \subseteq \{0, 1\}^d$，判定是否存在 $a \in A$ 与 $b \in B$，使得它们的实数内积为零：

$$
\langle a, b \rangle = \sum_{r=1}^{d} a_r b_r = 0.
$$

等价地说，对每一个坐标 $r \in \{1, \dots, d\}$，至少有 $a_r = 0$ 或 $b_r = 0$。**正交向量假设（$\mathsf{OV}$ Hypothesis，🟡）**断言：对任意常数 $\varepsilon > 0$，不存在能在 $O(N^{2-\varepsilon} \operatorname{poly}(d))$ 时间内求解 $\mathsf{OV}_{N, d}$ 的算法（强形式则针对 $d = \omega(\log N)$ 不存在 $O(N^{2-\varepsilon})$ 时间算法）。
:::

:::theorem Williams 归约定理（2005，🟢 条件蕴含本身永久成立）：$\mathsf{SETH} \implies \mathsf{OV}$ 二次壁垒
若存在常数 $\varepsilon > 0$ 与 $c > 0$，使得 $\mathsf{OV}_{N, d}$ 可以在 $O(N^{2-\varepsilon} d^c)$ 时间内求解，则 $\mathsf{SETH}$ 不成立。更精确地说，对任意 $\varepsilon > 0$，即使仅对 $d = \omega(\log N)$（例如 $d = \log^2 N$）的 $\mathsf{OV}_{N, d}$ 实例存在 $O(N^{2-\varepsilon})$ 时间算法，$\mathsf{SETH}$ 也将失效。
:::

:::proof 完整证明（Split-and-List 归约）
假设存在常数 $\varepsilon > 0$ 和 $c > 0$，以及一个在 $O(N^{2-\varepsilon} d^c)$ 时间内求解 $\mathsf{OV}_{N, d}$ 的算法 $\mathcal{A}$。不妨设 $0 < \varepsilon \le 1$（若 $\varepsilon > 1$，将算法时间上界放松为 $O(N^{2-1} d^c)$ 即可，保证 $1 - \varepsilon/2 \ge 1/2$）。

我们将证明：对**每一个**整数 $k \ge 3$，$k\text{-SAT}$ 都存在 $O(2^{(1-\delta)n})$ 时间的算法，其中常数 $\delta := \varepsilon / 8 > 0$ **完全不依赖 $k$**，从而直接推翻 $\mathsf{SETH}$。

**第 1 步：稀疏化预处理。**
任取整数 $k \ge 3$ 与含 $n$ 个变量的 $k$-CNF 公式 $\varphi$。先在多项式时间内删去重复子句和永真子句（同时含 $x_i$ 与 $\neg x_i$），若出现空子句则直接返回 UNSAT，若无子句则直接返回 SAT。随后设定 $\eta := \varepsilon / 4 > 0$，调用稀疏化引理（见 2.1 节）。在 $O(2^{\eta n} \operatorname{poly}(n))$ 时间内，我们得到 $t \le 2^{\eta n}$ 个 $k$-CNF 公式 $\varphi_1, \dots, \varphi_t$，每个公式仍定义在这 $n$ 个变量上，子句数至多为 $m_{\max} := \lfloor C(k, \eta) n \rfloor$，且 $\varphi$ 可满足当且仅当至少有一个 $\varphi_\ell$ 可满足。因此只需逐一判定每个 $\varphi_\ell$。

**第 2 步：变量对半拆分（Split）。**
固定某个稀疏化公式 $\varphi_\ell$，设其包含 $m$ 条子句（若 $m = 0$ 直接返回 SAT，故设 $1 \le m \le C(k, \eta) n$）。将 $n$ 个变量任意划分为两个互不相交的子集 $X_1$ 与 $X_2$，大小分别为：

$$
n_1 := \lfloor n / 2 \rfloor, \qquad n_2 := \lceil n / 2 \rceil,
$$

满足 $n_1 + n_2 = n$ 以及 $n_1 \le n_2 \le n/2 + 1/2$。令目标向量集合规模为：

$$
N := 2^{n_2} \le \sqrt{2} \cdot 2^{n/2}.
$$

**第 3 步：列举半赋值并编码为布尔向量（List）。**
对每一个 $X_1$ 上的部分赋值 $\alpha : X_1 \to \{0, 1\}$，构造一个 $m$ 维布尔向量 $a(\alpha) \in \{0, 1\}^m$，其第 $r$ 个分量（对应第 $r$ 条子句 $C_r$，$r \in [m]$）定义为：

$$
a(\alpha)_r := \begin{cases}
0, & \text{若 } \alpha \text{ 至少满足子句 } C_r \text{ 中出现在 } X_1 \text{ 里的一个文字}, \\
1, & \text{否则}.
\end{cases}
$$

完全对称地，对每一个 $X_2$ 上的部分赋值 $\beta : X_2 \to \{0, 1\}$，构造向量 $b(\beta) \in \{0, 1\}^m$：

$$
b(\beta)_r := \begin{cases}
0, & \text{若 } \beta \text{ 至少满足子句 } C_r \text{ 中出现在 } X_2 \text{ 里的一个文字}, \\
1, & \text{否则}.
\end{cases}
$$

（注意一个边界情况：如果某条子句 $C_r$ 根本不包含 $X_1$ 中的变量，那么 $\alpha$ 不满足其中任何来自 $X_1$ 的文字，故 $a(\alpha)_r = 1$，这正好把满足 $C_r$ 的责任完全交给了 $\beta$ 的分量 $b(\beta)_r$！）

**第 4 步：正确性校验（充要条件）。**
由于 $a(\alpha)_r, b(\beta)_r \in \{0, 1\}$，它们的乘积非负且只能取 $0$ 或 $1$。因此：

$$
\langle a(\alpha), b(\beta) \rangle = \sum_{r=1}^{m} a(\alpha)_r b(\beta)_r = 0
\iff \forall r \in [m],\; a(\alpha)_r b(\beta)_r = 0
\iff \forall r \in [m],\; \bigl(a(\alpha)_r = 0 \text{ 或 } b(\beta)_r = 0\bigr).
$$

对任意子句 $C_r$，因为 $X_1 \cap X_2 = \emptyset$ 且 $X_1 \cup X_2$ 覆盖全部变量，联合赋值 $(\alpha, \beta)$ 满足 $C_r$，当且仅当 $\alpha$ 满足 $C_r$ 中属于 $X_1$ 的某个文字，**或** $\beta$ 满足 $C_r$ 中属于 $X_2$ 的某个文字，即恰好等价于 $a(\alpha)_r = 0$ 或 $b(\beta)_r = 0$。从而：

$$
\langle a(\alpha), b(\beta) \rangle = 0 \iff (\alpha, \beta) \text{ 满足 } \varphi_\ell \text{ 的全部 } m \text{ 条子句}.
$$

**第 5 步：处理规模补齐与去重细节。**
现在 $B$ 恰好有 $2^{n_2} = N$ 个向量，而当 $n$ 为奇数时 $A$ 只有 $2^{n_1} = N/2$ 个向量。我们先花 $O(Nm)$ 时间分别扫描 $A$ 与 $B$，检查是否存在全零向量 $\mathbf{0}_m$：若某个 $a \in A$ 或 $b \in B$ 为 $\mathbf{0}_m$，则对应半赋值已独自满足全部子句，直接返回 SAT 即可。排除全零向量后，任何 $a \in A$ 与 $b \in B$ 都至少含有一个分量 $1$，从而与全一向量 $\mathbf{1}_m$ 的内积必 $\ge 1$。因此往 $A$ 中补入 $N - 2^{n_1}$ 个 $\mathbf{1}_m$ 不会产生任何虚假正交对。若 $\mathsf{OV}_{N, d}$ 定义要求 $A, B$ 是**互异元素集合**而非多重列表，可先合并重复向量（不改变是否存在正交对，且保证 $1 \le \lvert A \rvert, \lvert B \rvert \le N$），再在所有向量末尾追加 $2s$ 个辅助坐标（$s := \lceil \log_2 N \rceil$，分为前后两段）：真实向量两端均填 $0^s$；$A$ 的第 $i$ 个补齐哑向量填 $(\mathbf{1}_m, \operatorname{bin}(i), 0^s)$，$B$ 的第 $j$ 个补齐哑向量填 $(\mathbf{1}_m, 0^s, \operatorname{bin}(j))$（其中 $\operatorname{bin}(i) \in \{0, 1\}^s \setminus \{0^s\}$ 互不相同，因 $2^s - 1 \ge N - 1$ 必然够用）。如此所有向量两两互异，且任意哑向量与任意另一侧向量（无论真实或哑向量）在前 $m$ 维的内积至少为 $1$，绝不引入虚假正交对；维度 $d = m + 2s = O_{k, \eta}(n)$。

**第 6 步：时间、空间核算与矛盾。**
构造 $A, B$ 并扫描全零向量时，每个赋值需遍历至多 $m$ 条、每条至多 $k$ 个文字，耗时 $O(N \cdot m \cdot k) = O(2^{n/2} \cdot n)$（因 $k, C(k, \eta)$ 对固定 $k$ 是常数）。调用算法 $\mathcal{A}$ 求解 $\mathsf{OV}_{N, d}$ 耗时：

$$
O(N^{2-\varepsilon} d^c) = O\!\left((\sqrt{2} \cdot 2^{n/2})^{2-\varepsilon} \cdot n^c\right) = O\!\left(2^{(1 - \varepsilon/2)n} \cdot n^c\right).
$$

由于 $0 < \varepsilon \le 1$，有 $1 - \varepsilon/2 \ge 1/2$，故 $2^{n/2} n \le 2^{(1 - \varepsilon/2)n} n$。加上稀疏化预处理与遍历全部 $t \le 2^{\eta n}$ 个子公式，求解 $\varphi$ 的总时间为：

$$
T(n) = O(2^{\eta n} \operatorname{poly}(n)) + t \cdot O\!\left(2^{(1 - \varepsilon/2)n} \operatorname{poly}(n)\right) = O\!\left(2^{(\eta + 1 - \varepsilon/2)n} \operatorname{poly}(n)\right).
$$

代入 $\eta = \varepsilon/4$，指数为 $1 - \varepsilon/4$；再把 $\operatorname{poly}(n) = O(2^{(\varepsilon/8)n})$ 吸收进去，便得到：

$$
T(n) = O\!\left(2^{(1 - \varepsilon/8)n}\right).
$$

（顺便核对空间复杂度：保存 $A, B$ 需 $O(N d) = O(2^{n/2} n)$ 比特。$\mathsf{SETH}$ 仅限制运行时间而不限制空间，因此指数空间完全合法！）

由于 $\delta = \varepsilon / 8 > 0$ 完全独立于 $k$，上述算法对**所有** $k \ge 3$ 均成立，故 $s_k \le 1 - \varepsilon/8$ 对所有 $k$ 成立，从而 $\lim_{k \to \infty} s_k \le 1 - \varepsilon/8 < 1$，与 $\mathsf{SETH}$ 矛盾！

至于更强的“$d = \omega(\log N)$ 时不存在 $O(N^{2-\varepsilon})$ 算法”结论：因为 $N = 2^{\lceil n/2 \rceil}$，有 $n = \Theta(\log N)$，从而上述归约生成的维度为 $d = O_{k, \eta}(\log N)$。对于任何增长速度满足 $d(N) = \omega(\log N)$ 的函数，无论 $k$ 和 $\eta$ 多大，只要 $N$ 足够大就必定有 $O_{k, \eta}(\log N) \le d(N)$（不足的坐标补 $0$ 即可）！于是任何针对 $d = \omega(\log N)$ 的 $O(N^{2-\varepsilon})$ 算法都能解决所有固定 $k$ 的 $k\text{-SAT}$，同样推翻 $\mathsf{SETH}$。
:::

:::insight 为什么要大费周章请出稀疏化引理？
如果不做稀疏化，直接用原公式的子句数 $m \le (2n)^k$，那 $\operatorname{poly}(m) = O(n^{ck}) = 2^{o(n)}$，对于证明“不存在 $O(N^{2-\varepsilon} \operatorname{poly}(d))$ 算法”这一弱版本确实也能推出矛盾。稀疏化引理真正不可替代的地方在于**压住维度 $d$**：如果不稀疏化，当 $k = 100$ 时 $m$ 可达 $\Theta(n^{100}) = \Theta((\log N)^{100})$，根本塞不进 $d = \log^2 N$ 的 $\mathsf{OV}$ 实例！而稀疏化把**任意固定 $k$** 的子句数都线性化为 $O_k(n) = O_k(\log N)$，这才严格保证了在 $d = \omega(\log N)$（例如 $d = \log^2 N$，乃至后续向编辑距离、Softmax Attention 归约时所需的 $d = O(\log N)$ 机制）下 $\mathsf{SETH} \implies \mathsf{OV}$ 依然成立。
:::

### 2.3 2026 年 10–11 月细粒度大地震：三支柱倒塌与 $\mathsf{OV}$ 孤堡（🔵）

2026 年 10 月，短短三周之内，细粒度复杂性赖以立命的四根主支柱中的**三根**（$\mathsf{3SUM}$、$\mathsf{APSP}$ 以及 $\mathsf{ETH}$/$\mathsf{SETH}$）相继被击穿。下面我们用一张全局推演台与四层严谨解剖，厘清**到底什么倒了、什么连锁倒了、什么在逻辑上绝没倒、以及现实世界究竟受了多大影响**。

```viz
{"id": "fine-grained-domino", "caption": "2026 年细粒度复杂性多米诺推演台：切换 3SUM / APSP / ETH 被证伪的开关，观察 SETH 如何随 IPZ 稀疏化连锁倒塌，而 OV 孤堡与无条件通信复杂性为何稳立不倒。"}
```

#### 第一击：$\mathsf{3SUM}$ 与 $\mathsf{APSP}$ 假设双双被证伪（2026.10.05）🔵

2026 年 10 月 5 日，**Josh Alman 与 Virginia Vassilevska Williams** 公布论文《*Truly Subquadratic 3SUM and Truly Subcubic APSP via Triangles in Sparse Lopsided Graphs*》（arXiv:2610.06783；核心算法突破由 Anthropic 的 Claude 意外发现，附 Lean 4 机器形式化；随后 **Shachar Lovett**、**Sankeerth Rao Karingula** 等人类学者给出了大幅简化的可读证明，因而达到 🔵 状态）：

- **$\mathsf{3SUM}$ 假设倒塌**：给出确定性 **$O(n^{1.9992})$** 时间算法，求解多项式值域整数上的 $\mathsf{3SUM}$ 问题（正式打破持续数十年的 $O(n^2)$ 壁垒）；
- **$\mathsf{APSP}$ 假设倒塌**：给出确定性 **$O(n^{2.9995})$** 时间算法，求解多项式权重有向图上的全源最短路 $\mathsf{APSP}$ 问题（正式打破 $O(n^3)$ 壁垒），并同步击穿等价归约网中的 **Exact Triangle（精确权三角形）** 与 **Zero-Weight $k$-Clique（零权 $k$-团）** 假设！

这套突破背后的核心算法引擎极具启发意义：**它并不是强行加速了一般稠密方阵乘法，而是学会了“只算你真正关心的那几个稀疏输出格子”**！具体脉络分为两步：

1. **稀疏指定位置薄矩阵乘积（Selected-Entry / Thin Matrix Product）**：研究者改造了经典的 **Schönhage 10-乘法矩形矩阵乘积恒等式**（针对高度不对称的偏斜矩形双线性结构），构造出一种专门的薄矩阵乘积算法——给定两个稠密的薄矩形矩阵，以及一个预先指定的**稀疏输出坐标子集**，算法**无需算出整个输出矩阵**，即可比朴素逐项内积真正多项式级更快地精确算出这些指定坐标上的乘积值。
2. **打通稀疏偏斜图三角形与 $(\min, +)$-乘积**：在多项式整数 $\mathsf{3SUM}$ 与多项式权重 $\mathsf{APSP}$ 的标准归约中，核心瓶颈都可化约为**稀疏偏斜图中的三角形检测**及相应的 $(\min, +)$-乘积计算（其中我们并不需要完整输出所有顶点对的稠密乘积，只需查询稀疏边集对应的位置）。将上述“稀疏指定位置薄矩阵乘积”嵌入这一结构，同时撕开了 $n^2$ 与 $n^3$ 两条防线。

（诚实标注：完整算法构造及精确常数优化涉及偏斜图切分、双线性恒等式组合与多项式编码细节，超出本章篇幅；此处重在讲清其核心范式转移，并特别区分——上述已验证结论针对的是**多项式值域整数 $\mathsf{3SUM}$** 与**多项式权重有向图 $\mathsf{APSP}$**，不要盲目扩大到任意无界实数算术模型。）

#### 第二击：$\mathsf{ETH}$ 与 $\mathsf{SETH}$ 全面被证伪（2026.10.26 – 2026.11）🔵

仅隔三周，**2026 年 10 月 26 日**，两支团队同一天投下更大震撼弹：

- **OpenAI** 发布《*The Exponential Time Hypothesis is False*》（67 页论文 + Lean 形式化）；
- **Anthropic** 发布由 Claude 独立发现的《*A $2^{o(n)}$ Time Algorithm for 3-SAT*》（49 页论文 + Lean 4 形式化，并经 `nanoda` 独立验证内核复核）。

两者均给出**确定性亚指数时间 $2^{o(n)}$**（典型上界量级如 $2^{O(n \log\log n / \sqrt{\log n})}$）的 **$\#3\text{-SAT}$ / $k\text{-CNF}$ 精确计数与判定算法**，主要技术路线围绕**稀疏化 + 张量网络递归收缩 / 低次多项式插值替换**展开。紧接着在 **2026 年 11 月**，人类学者 **Noam Mazor 与 Rafael Pass** 发表 ECCC TR26-347《*Counting from Geographic Information Retrieval: An Elementary Refutation of ETH*》，给出了一份**完全独立、初等且自洽的人类证明**，彻底巩固了该突破的确定性等级（🔵）：

- **Mazor–Pass 的全新原语——地理信息检索（Geographic Information Retrieval, GIR）**：给数据项与查询读者按照预定的查询模式分配空间地址，保证各坐标轴上的分布均匀分散；通过预处理一段极短的公共提示信息，使得每一位读者仅需读取自己空间近邻处的数据，即可无损恢复远端依赖信息。
- **从 GIR 到亚指数 $\#3\text{-SAT}$**：将这一原语与 IPZ 稀疏化引理（以及常规的变量拆分归约）相结合，算法可以在 $2^{o(n)}$ 时间内精确计数“每个变量至多出现 $3$ 次”的 **3-有界出现 $\#3\text{-SAT}$** 实例，从而直接证伪 $\mathsf{ETH}$（即 $s_3 = 0$）！

一旦 $\mathsf{ETH}$ 倒塌（$s_3 = 0$），**$\mathsf{SETH}$ 连一秒钟都活不下去**。与尚未展开全文的 GIR 证明不同，这第二张多米诺骨牌我们现在就能**零跳步、100% 自洽地亲手推倒**：

:::theorem 链式坍塌定理（🟢 逻辑蕴含本身永恒成立）：$\neg\mathsf{ETH} \implies \neg\mathsf{SETH}$
若 $3\text{-SAT}$ 存在亚指数时间算法（即 $s_3 = 0$，特别是存在 2026 年 10–11 月的确定性 $2^{o(n)}$ 算法），则对**每一个**固定整数 $k \ge 3$ 均有 $s_k = 0$。从而 $\lim_{k \to \infty} s_k = 0 \neq 1$，$\mathsf{SETH}$ 彻底不成立。
:::

:::proof 完整 5 行核心证明（通过 IPZ 稀疏化引理）
任取固定整数 $k \ge 3$ 以及**任意**常数 $\varepsilon \in (0, 1)$。给定含 $n$ 个变量的 $k$-CNF 公式 $\varphi$（先删重、删永真子句，空公式/空子句直接返回）：

1. **稀疏化分裂**：令 $\eta := \varepsilon / 2$，调用 IPZ 稀疏化引理（见 2.1 节）。在 $O(2^{(\varepsilon/2)n} \operatorname{poly}(n))$ 时间内将 $\varphi$ 等价拆成 $t \le 2^{(\varepsilon/2)n}$ 个 $k$-CNF 公式 $\varphi_1, \dots, \varphi_t$，每个含 $n$ 个变量且至多有 $m_\ell \le C(k, \varepsilon/2) n$ 条子句。
2. **宽度压回 3**：对每个 $\varphi_\ell$，逐条将宽度 $w > 3$ 的子句 $(l_1 \lor \cdots \lor l_w)$ 用 $w - 3$ 个新辅助变量 $z_1, \dots, z_{w-3}$ 替换为 $(l_1 \lor l_2 \lor z_1) \land (\neg z_1 \lor l_3 \lor z_2) \land \cdots \land (\neg z_{w-3} \lor l_{w-1} \lor l_w)$（宽度 $\le 3$ 的子句原样保留）。该局部替换严格保持可满足性，耗时 $\operatorname{poly}(n)$，得到等可满足的 3-CNF 公式 $\psi_\ell$。
3. **核算新变量数**：每个 $\psi_\ell$ 的变量总数满足 $N_\ell \le n + (k - 3) C(k, \varepsilon/2) n =: K_{k, \varepsilon} n$，其中 $K_{k, \varepsilon} \ge 1$ 为仅依赖 $(k, \varepsilon)$ 的常数。
4. **调用 $3\text{-SAT}$ 亚指数算法**：因为 $s_3 = 0$，取 $\delta := \frac{\varepsilon}{4 K_{k, \varepsilon}} > 0$，存在确定性算法 $\mathcal{A}_\delta$ 在 $O(2^{\delta N})$ 时间内求解 $N$ 变量 $3\text{-SAT}$。逐一运行 $\mathcal{A}_\delta(\psi_\ell)$，单次耗时 $O(2^{\delta K_{k, \varepsilon} n}) = O(2^{(\varepsilon/4)n})$。
5. **总时间与结论**：合并全部 $t \le 2^{(\varepsilon/2)n}$ 个子公式及预处理开销，总时间为：

$$
T(n) = O\!\left(2^{(\varepsilon/2)n}\operatorname{poly}(n)\right) + 2^{(\varepsilon/2)n} \cdot O\!\left(\operatorname{poly}(n) + 2^{(\varepsilon/4)n}\right) = O\!\left(2^{(3\varepsilon/4)n}\operatorname{poly}(n)\right) = O\!\left(2^{\varepsilon n}\right).
$$

因 $\varepsilon \in (0, 1)$ 任意，故 $s_k = 0$ 对所有固定 $k \ge 3$ 成立，从而 $\lim_{k \to \infty} s_k = 0 < 1$，与 $\mathsf{SETH}$ 矛盾！
:::

（顺便一提：该定理证明中第 2 步的局部替换等价性细节与参数量化检查，我们将在练习 Q6 中要求你亲自完整验算。）

#### 第三层必讲逻辑辨析：为什么 $\mathsf{SETH}$ 倒了，却推不出 $\mathsf{OV}$ 为假？

2026 年 10 月末，学术界与技术媒体中最常出现的逻辑滑坡就是：“既然 $\mathsf{SETH}$ 倒了，那 $\mathsf{OV}$、编辑距离、Softmax Attention 的二次下界不就一起倒了吗？”——**错！绝对不能这样推！**

:::warning 严防否定前件谬误：$\neg\mathsf{SETH} \;\not\!\!\implies \neg\mathsf{OV}$！
必须从**命题逻辑**与**参数/计数障碍**两个层面同时把关：

1. **命题逻辑铁律**：第 2.2 节 Williams（2005）定理的形式是 $\mathsf{SETH} \implies \mathsf{OV}\text{-Hardness}$（等价于 $\exists$ 真正亚二次 $\mathsf{OV} \implies \neg\mathsf{SETH}$）。已知 $A \implies B$ 且 $\neg A$，在经典逻辑中**绝不能推出 $\neg B$**！这就像“下大雨 $\implies$ 地面湿”，看到没下大雨（$\neg A$），地面完全可能依然是湿的（有人刚洒过水）。
2. **归约方向是反向的（规模与计数障碍）**：能不能反过来，把 $\mathsf{OV}_{N, d}$ 直接丢进 2026 年的 $2^{o(n)}$ $3\text{-SAT}$ 算法来加速 $\mathsf{OV}$？答案是否定的：
   - 一个 $\mathsf{OV}_{N, d}$ 实例本身是一道 $\mathsf{P}$ 内问题，输入包含 $2Nd$ 比特的任意布尔向量。若经 Tseitin 变换把它编码成等价的 $3\text{-CNF}$ 公式，辅助变量数高达 $n' = \Omega(Nd)$；套用 $2^{o(n')}$ 的 $3\text{-SAT}$ 求解器总时间是 $2^{o(Nd)}$，比暴力双重循环 $O(N^2 d)$ **慢了指数级**！
   - 若有人幻想绕开 Tseitin、直接把 $\mathsf{OV}_{N, d}$ 压成仅含 $n = 2\log_2 N$ 个变量的 $3\text{-CNF}$（以匹配 Williams 归约里的 $N = 2^{n/2}$），一个简单的计数论证立刻判死刑：$n = 2\log_2 N$ 个变量上不同的 $3\text{-CNF}$ 子句至多 $(2n)^3$ 条，故不同的 $3\text{-CNF}$ 公式总数至多 $2^{O(\log^3 N)}$，远远装不下 $2^{2Nd}$ 个不同的 $\mathsf{OV}_{N, d}$ 实例！
   - （而若放宽为宽度 $k = \Theta(\log N)$ 的变宽 CNF，IPZ 稀疏化中的常数 $C(k, \varepsilon)$ 会随 $k$ 爆炸，亚指数算法同样无从下手。）
3. **2026.12 真实版图**：此外，目前也无已知归约能用 $O(n^{1.9992})$ $\mathsf{3SUM}$ 或 $O(n^{2.9995})$ $\mathsf{APSP}$ 推出真正亚二次 $\mathsf{OV}$ 算法。因此，**$\mathsf{OV}$ 假设截至 2026 年 12 月依然严格开放（🟡）**，成为细粒度复杂性孤悬的最后主要堡垒——它只是**失去了来自 $\mathsf{SETH}$ 的理论保护伞**，正在承受剧烈的研究冲击！
:::

| 命题 / 假设 | 2025 年前角色 | 2026.12 状态 | 连锁影响说明 |
| :--- | :--- | :---: | :--- |
| $\mathsf{ETH}$（$s_3 > 0$） | 细粒度与参数复杂性基石 | 🔵 已证伪 | $s_3 = 0$（OpenAI / Anthropic Lean 4 + Mazor–Pass TR26-347） |
| $\mathsf{SETH}$（$\lim s_k = 1$） | $\mathsf{OV}$ / 编辑距离 / Attention 上游 | 🔵 已证伪 | 由 $\neg\mathsf{ETH}$ 经 IPZ 稀疏化引理 5 行连锁推翻 |
| $\mathsf{3SUM}$ 假设（整数） | 几何与动态图锚点 | 🔵 已证伪 | $O(n^{1.9992})$（arXiv:2610.06783 + 人类简化） |
| $\mathsf{APSP}$ 假设（有向图） | 路径、半径与 Exact Triangle 锚点 | 🔵 已证伪 | $O(n^{2.9995})$（同上；Zero-Weight $k$-Clique 同步击穿） |
| **$\mathsf{OV}$ 假设** | $\mathsf{SETH}$ 的核心下游锚点 | 🟡 **依然开放** | 失去 $\mathsf{SETH}$ 支撑，成为孤悬最后的主要堡垒 |
| 编辑距离 / LCS / Attention 下界 | 常标作“$\mathsf{SETH}$-hard” | 🟡 **重标定为 $\mathsf{OV}$-hard** | 下游归约链 $\mathsf{OV} \implies \text{下游}$ 依然严格有效（🟢） |
| 通信复杂性（愚弄集 / 秩 / `INDEX`） | 信息切面硬下界 | 🟢 **绝对无条件永恒成立** | 不依赖任何猜想，完全免疫一切算法突破 |

#### 第四层元教训：银河系算法（Galactic Algorithms）与现实世界

在宣布“教科书被改写”的同时，一个成熟的理论计算机科学家必须保持冷峻的物理直觉。Richard Lipton 早就命名了一类算法叫 **银河系算法（Galactic Algorithms）**：它们在渐近意义 $n \to \infty$ 时严格击败经典壁垒，但在人类乃至可观测宇宙能构造出来的任何输入规模上，都**永远不可能比暴力算法快**。

2026 年 10–11 月的细粒度突破正是银河系算法的巅峰写照：

- **$2^{o(n)}$ 的 $3\text{-SAT}$ 算法**：只有当变量数超过 **$n > 10^{108}$**（比可观测宇宙的原子总数 $\approx 10^{80}$ 还高出二十八个数量级！）时，其渐近优势才开始压过暴力枚举 $2^n$。
- **$O(n^{1.9992})$ 的 $\mathsf{3SUM}$ 与 $O(n^{2.9995})$ 的 $\mathsf{APSP}$**：指数只撬动了 $0.0008$ 与 $0.0005$，同时携带天文数字级的常数因子与复杂代数变换开销。

因此，必须清晰区分**理论大厦重绘**与**工程现实影响**：

- **被彻底改变的**：渐近复杂性地图——我们再也不能把 $\mathsf{ETH}$、$\mathsf{SETH}$、$\mathsf{3SUM}$ 或 $\mathsf{APSP}$ 当作稳固猜想来书写条件性下界；同时它也标志着“AI 发现 + Lean 4 形式化 + 人类独立简化”协同证明范式的成熟。
- **丝毫未受实际影响的**：工程界的 CDCL SAT 求解器、Dijkstra / 分层路网图算法、现代公钥与格密码基础设施，**没有任何一条产线需要改动一行代码**；更重要的是，**$\mathsf{P} \stackrel{?}{=} \mathsf{NP}$（🟡）依然纹丝不动**——亚指数 $2^{o(n)}$ 距离多项式时间 $n^{O(1)}$ 之间，仍横亘着深不见底的鸿沟！

---

## 3. AI 映射一：Softmax Attention 的二次时间相变（Alman & Song, 2023；2026 重标定）

在 Transformer 架构中，自注意力（Self-Attention）是唯一让所有 Token 两两交互的模块。工程社区花费了巨大精力尝试造出“线性时间且无损近似 Softmax Attention”的算法。2023 年，Josh Alman 与 Zhao Song 在 NeurIPS 发表论文《*Fast Attention Requires Bounded Entries*》，刻画了一条锋利的相变线 $B = \Theta(\sqrt{\log n})$。在 **2026 年 12 月**的学术坐标系下，这项经典结果的**上下两半**经历了截然不同的命运：上界算法是**无条件永恒定论（🟢）**；下界则必须剥离已倒塌的 $\mathsf{SETH}$，**准确重标定为 $\mathsf{OV}$-条件硬度（🟡）**！

### 3.1 精确问题定义与重标定后的尖锐相变定理

:::definition 近似 Softmax Attention 问题（$\mathsf{Att}(n, d, B, \varepsilon)$）
给定三个实矩阵 $Q, K, V \in [-B, B]^{n \times d}$（查询、键、值矩阵，行向量分别记作 $q_i, k_j, v_j \in [-B, B]^d$），定义未归一化指数核矩阵 $A \in \mathbb{R}^{n \times n}$ 为：

$$
A_{ij} := \exp\!\left(\frac{q_i^\top k_j}{d}\right), \qquad \forall i, j \in \{1, \dots, n\}.
$$

精确的 Softmax Attention 输出矩阵为：

$$
\operatorname{Att}(Q, K, V) := \operatorname{diag}(A \mathbf{1}_n)^{-1} A V \in \mathbb{R}^{n \times d},
$$

其中 $\mathbf{1}_n \in \mathbb{R}^n$ 为全 $1$ 向量。任务目标是在误差容限 $\varepsilon > 0$（通常取 $\varepsilon = 1/\operatorname{poly}(n)$）下输出矩阵 $T \in \mathbb{R}^{n \times d}$，满足逐元素加性误差界：

$$
\|T - \operatorname{Att}(Q, K, V)\|_{\infty} := \max_{i \in [n],\, t \in [d]} \bigl|T_{it} - \operatorname{Att}(Q, K, V)_{it}\bigr| \le \varepsilon.
$$
:::

注意这里分母上的缩放因子是 $d$（而不是工程里常用的 $\sqrt{d}$）。当每个元素满足 $|Q_{it}|, |K_{jt}| \le B$ 时，内积的绝对值至多为 $|q_i^\top k_j| \le \sum_{t=1}^d |Q_{it}||K_{jt}| \le d B^2$，因此输入指数函数的 Logit 恰好落在对称区间：

$$
x_{ij} := \frac{q_i^\top k_j}{d} \in [-B^2, B^2].
$$

（请牢记 $x_{ij} \in [-B^2, B^2]$！这正是阈值里冒出**平方根** $\sqrt{\log n}$ 的根源：$B = \Theta(\sqrt{\log n}) \iff B^2 = \Theta(\log n)$！）

:::theorem Alman–Song 尖锐相变定理（NeurIPS 2023；2026.12 精确重标定）
假设特征维度为对数尺度 $d = O(\log n)$，目标精度为 $\varepsilon = 1/\operatorname{poly}(n)$。则 Softmax Attention 问题的计算复杂性在输入元素界 $B = \Theta(\sqrt{\log n})$ 处发生急剧相变：

1. **上界（近线性算法，🟢 无条件定论）**：当 $B = o(\sqrt{\log n})$ 时，存在运行时间为 $n^{1 + o(1)}$ 的算法求解 $\mathsf{Att}(n, d, B, \varepsilon)$。
2. **下界（$\mathsf{OV}$-条件硬度，🟡 依赖 $\mathsf{OV}$ 假设）**：存在常数 $C > 0$，使得当 $B = C \sqrt{\log n}$（以及任何更大的 $B = \Omega(\sqrt{\log n})$，常数足够大）时，不存在任何真正亚二次时间 $O(n^{2-\delta})$（$\delta > 0$）的算法求解 $\mathsf{Att}(n, d, B, \varepsilon)$，**除非正交向量假设（$\mathsf{OV}$）失效**。
:::

:::warning 2026 下界条件重标定说明（剥离 $\mathsf{SETH}$，保留 $\mathsf{OV}$！）
在 Alman & Song（2023）原论文中，第 2 条下界最初写作“除非 $\mathsf{SETH}$ 失效”，因为它走了一条两步归约链：

$$
\mathsf{SETH} \;\xRightarrow{\;\text{Williams (2005)}\;}\; \mathsf{OV}\text{-Hardness} \;\xRightarrow{\;\text{Alman–Song (2023)}\;}\; \mathsf{Att}\text{-Hardness}.
$$

在 2026 年 10–11 月 $\mathsf{SETH}$ 被证伪后，**这条链的第一步已失去前提**（不能再说“除非 $\mathsf{SETH}$ 失效”）；但**第二步（$\mathsf{OV} \implies \mathsf{Att}$）本身是独立而严密的归约定理（🟢），丝毫未受损伤**！因此，截至 2026 年底，Alman–Song 下界应准确表述为 **$\mathsf{OV}$-条件下的亚二次不可突破性（🟡）**——这也意味着，如果未来连最后堡垒 $\mathsf{OV}$ 也被攻破，Attention 的细粒度二次下界就将彻底失去保护伞！
:::

（注：原论文还进一步给出了精确的常系数过渡区间，并处理了多头与浮点精度细节；在上面陈述的 $B = o(\sqrt{\log n})$ vs $B = \Theta(\sqrt{\log n})$ 形式下，上下界之间已经几乎严丝合缝。）

```viz
{"id": "attention-threshold", "caption": "拖动元素上界 B 与上下文长度 n 观察相变：当 B² = o(log n) 时低次泰勒展开迅速收敛、特征维数保持在 n^{o(1)}；一旦 B 跨过 Θ(√log n)，所需阶数 g 与多项式核维数立即发生爆炸。"}
```

### 3.2 上界核心完整证明：泰勒截断 + 低秩核分解（🟢）

既然我们要把 $n \times n$ 的指数矩阵 $A_{ij} = \exp(q_i^\top k_j / d)$ 在不显式构造 $A$ 的前提下算出来，核心念头极其优雅——**用低次多项式逼近 $\exp(x)$，再用多项式特征映射把 $A$ 拆成低秩矩阵乘积 $\Phi(Q)\Phi(K)^\top$，最后借助矩阵乘法结合律绕开 $O(n^2)$！** 下面我们把每一步常数、余项与维度膨胀全都亲手算穿，不省一行。

:::proof Alman–Song 相变定理（第 1 部分：上界 $n^{1+o(1)}$ 算法）完整证明
设 $d \le \alpha \ln n$（$\alpha > 0$ 为常数），目标加性误差 $\varepsilon = n^{-c}$（$c \ge 1$ 为常数），且 $B = o(\sqrt{\ln n})$。若 $B = 0$，则 $V = 0$，输出全零矩阵即可。否则记 $B' := \max(B, 1)$ 与 $M := B^2$；显然仍有 $B' = o(\sqrt{\ln n})$ 且 $M = B^2 \le (B')^2 = o(\ln n)$。对所有 $i, j \in [n]$，有 $x_{ij} = q_i^\top k_j / d \in [-M, M]$。

**第 1 步：泰勒截断与几何级数尾项界。**
定义 $g$ 阶泰勒多项式 $P_g(x) := \sum_{\ell=0}^{g} \frac{x^\ell}{\ell!}$，并用 $\tilde{A}_{ij} := P_g(x_{ij})$ 近似 $A_{ij} = e^{x_{ij}}$。对任意 $|x| \le M$，余项满足：

$$
\bigl|e^x - P_g(x)\bigr| = \left|\sum_{\ell=g+1}^{\infty} \frac{x^\ell}{\ell!}\right| \le \sum_{\ell=g+1}^{\infty} \frac{M^\ell}{\ell!}.
$$

只要我们选取的阶数满足 $g + 1 \ge 2M$，那么对所有 $t \ge 0$ 都有 $\frac{M}{g + 2 + t} \le \frac{M}{2M} = \frac{1}{2}$，于是尾项级数被公比为 $1/2$ 的几何级数压住：

$$
\sum_{\ell=g+1}^{\infty} \frac{M^\ell}{\ell!}
= \frac{M^{g+1}}{(g+1)!} \sum_{t=0}^{\infty} \frac{M^t}{(g+2)\cdots(g+1+t)}
\le \frac{M^{g+1}}{(g+1)!} \sum_{t=0}^{\infty} 2^{-t}
= 2 \cdot \frac{M^{g+1}}{(g+1)!}.
$$

接下来用初等阶乘下界 $k! \ge (k/e)^k$（验证一行就够：$e^k = \sum_{t=0}^{\infty} \frac{k^t}{t!} \ge \frac{k^k}{k!}$，移项即得！），立刻得到：

$$
\bigl|e^x - P_g(x)\bigr| \le 2 \left(\frac{eM}{g+1}\right)^{g+1}.
$$

**第 2 步：把矩阵误差传递到 Softmax 比值输出。**
假设我们把逐元素误差控制到 $|\tilde{A}_{ij} - A_{ij}| \le \delta$，其中：

$$
\delta := \frac{\varepsilon}{4 B'} e^{-M}.
$$

逐项校验分子与分母：因为 $x_{ij} \ge -M$，所以 $A_{ij} \ge e^{-M}$，第 $i$ 行精确分母 $s_i := \sum_{j=1}^n A_{ij}$ 满足 $s_i \ge n e^{-M}$。记近似分母 $\tilde{s}_i := \sum_{j=1}^n \tilde{A}_{ij}$，精确分子第 $t$ 维 $u_{it} := \sum_{j=1}^n A_{ij} V_{jt}$，近似分子 $\tilde{u}_{it} := \sum_{j=1}^n \tilde{A}_{ij} V_{jt}$。则：

1. 分母误差：$|\tilde{s}_i - s_i| \le n \delta = \frac{\varepsilon}{4B'} n e^{-M} \le \frac{\varepsilon}{4B'} s_i$。因为 $\varepsilon \le 1$ 且 $B' \ge 1$，有 $\frac{\varepsilon}{4B'} \le \frac{1}{4}$，故 $\tilde{s}_i \ge \frac{3}{4} s_i > 0$（**严格非零，绝无除零风险！**）。
2. 分子误差：因 $|V_{jt}| \le B \le B'$，故 $|\tilde{u}_{it} - u_{it}| \le n \delta B' = \frac{\varepsilon}{4} n e^{-M} \le \frac{\varepsilon}{4} s_i$。
3. 精确分子上界：$|u_{it}| \le \sum_{j=1}^n A_{ij} |V_{jt}| \le B' s_i$。

用三角不等式把输出比值拆成两项：

$$
\left|\frac{\tilde{u}_{it}}{\tilde{s}_i} - \frac{u_{it}}{s_i}\right|
= \left|\frac{\tilde{u}_{it} - u_{it}}{\tilde{s}_i} + \frac{u_{it}}{s_i} \cdot \frac{s_i - \tilde{s}_i}{\tilde{s}_i}\right|
\le \frac{\frac{\varepsilon}{4} s_i}{\frac{3}{4} s_i} + B' \cdot \frac{\frac{\varepsilon}{4B'} s_i}{\frac{3}{4} s_i}
= \frac{\varepsilon}{3} + \frac{\varepsilon}{3}
= \frac{2\varepsilon}{3} < \varepsilon.
$$

（连常数都留了 $1/3$ 余量！）

**第 3 步：精确选择阶数 $g$。**
为了避开 $B$ 极小（例如 $B = n^{-10}$）导致分母 $\ln f(n)$ 过大的边界情况，我们定义：

$$
f(n) := \min\!\left(\frac{\ln n}{(B')^2},\; \ln n\right).
$$

因为 $B' = \max(B, 1) = o(\sqrt{\ln n})$，所以 $\frac{\ln n}{(B')^2} \to \infty$，从而 $f(n) \to \infty$ 且始终满足 $f(n) \le \ln n$ 与 $M \le (B')^2 \le \frac{\ln n}{f(n)}$。令：

$$
g := \left\lceil \frac{2(c + 1) \ln n}{\ln f(n)} \right\rceil.
$$

由于 $f(n) \le \ln n$，有 $\frac{2(c+1)\ln n}{\ln f(n)} \ge \frac{2(c+1)\ln n}{\ln\ln n} \to \infty$，故对所有足够大的 $n$ 有 $g \le \frac{3(c+1)\ln n}{\ln f(n)}$。同时：

$$
\frac{g}{eM} \ge \frac{2(c+1)}{e} \cdot \frac{f(n)}{\ln f(n)} \ge \sqrt{f(n)} \ge e > 2
$$

（对所有足够大的 $n$ 成立，因为 $u / \ln u \gg \sqrt{u}$）。这一次性满足了两个条件：① $g + 1 > g > 2eM > 2M$，第 1 步的几何级数尾项界合法；② $\frac{eM}{g+1} < \frac{eM}{g} \le f(n)^{-1/2} < 1$，因此：

$$
2\left(\frac{eM}{g+1}\right)^{g+1} \le 2\left(\frac{eM}{g}\right)^g \le 2 \cdot f(n)^{-g/2} = 2\exp\!\left(-\frac{g \ln f(n)}{2}\right) \le 2 n^{-(c+1)}.
$$

另一方面，由于 $B' = o(\sqrt{\ln n})$，对足够大的 $n$ 有 $B' \le \sqrt{\ln n}$、$M / \ln n \le 1/f(n) < 1/2$ 且 $8\sqrt{\ln n} < n^{1/2}$，因此：

$$
\delta = \frac{n^{-c}}{4 B'} e^{-M} \ge \frac{n^{-c - 1/2}}{4\sqrt{\ln n}} = \frac{2 n^{-(c+1)}}{8\sqrt{\ln n} / n^{1/2}} > 2 n^{-(c+1)}.
$$

故截断阶数 $g$ 严格达标！

**第 4 步：多项式特征映射与结合律加速。**
把 $P_g(q^\top k / d)$ 按多项式定理展开：

$$
P_g\!\left(\frac{q^\top k}{d}\right)
= \sum_{\ell=0}^{g} \frac{1}{\ell!\, d^\ell} \left(\sum_{t=1}^{d} q_t k_t\right)^\ell
= \sum_{\ell=0}^{g} \sum_{\substack{\gamma \in \mathbb{N}^d \\ |\gamma| = \ell}} \frac{1}{\ell!\, d^\ell} \cdot \frac{\ell!}{\gamma_1! \cdots \gamma_d!} \prod_{t=1}^{d} (q_t k_t)^{\gamma_t}
= \sum_{|\gamma| \le g} \phi_\gamma(q)\,\phi_\gamma(k),
$$

其中 $\gamma = (\gamma_1, \dots, \gamma_d) \in \mathbb{N}^d$ 是多重指标，$|\gamma| := \sum_{t=1}^d \gamma_t$，且特征映射 $\phi : \mathbb{R}^d \to \mathbb{R}^r$ 的每个坐标定义为：

$$
\phi_\gamma(z) := \frac{1}{\sqrt{\gamma_1! \cdots \gamma_d!\, d^{|\gamma|}}} \prod_{t=1}^{d} z_t^{\gamma_t}.
$$

有多少个满足 $|\gamma| \le g$ 的非负整数向量 $\gamma \in \mathbb{N}^d$？引入松弛变量 $\gamma_0 := g - |\gamma| \ge 0$，即等价于 $\gamma_0 + \gamma_1 + \cdots + \gamma_d = g$ 的非负整数解个数；由经典隔板法（Stars and Bars），精确特征维数为：

$$
r = \binom{d + g}{g}.
$$

把 $\phi(q_1), \dots, \phi(q_n)$ 和 $\phi(k_1), \dots, \phi(k_n)$ 按行堆叠为矩阵 $\Phi(Q), \Phi(K) \in \mathbb{R}^{n \times r}$，就有精确分解 $\tilde{A} = \Phi(Q)\Phi(K)^\top$！现在利用**矩阵乘法结合律**，绝不生成 $n \times n$ 中间矩阵：

1. 递推构造 $\Phi(Q), \Phi(K)$：沿 $|\gamma|$ 从小到大递推 $\phi_{\gamma + e_t}(z) = \phi_\gamma(z) \cdot \frac{z_t}{\sqrt{(\gamma_t + 1) d}}$，每个元素耗时 $O(1)$，共耗时 $O(nr)$。
2. 计算近似分子：先算 $W := \Phi(K)^\top V \in \mathbb{R}^{r \times d}$（耗时 $O(nrd)$），再算 $\tilde{U} := \Phi(Q) W \in \mathbb{R}^{n \times d}$（耗时 $O(nrd)$）。
3. 计算近似分母：先算 $w := \Phi(K)^\top \mathbf{1}_n \in \mathbb{R}^r$（耗时 $O(nr)$），再算 $\tilde{s} := \Phi(Q) w \in \mathbb{R}^n$（耗时 $O(nr)$）。
4. 逐行归一化输出 $T_{it} = \tilde{U}_{it} / \tilde{s}_i$（耗时 $O(nd)$）。

总运行时间为 $O(nrd)$。

**第 5 步：验证特征维数 $r = n^{o(1)}$！**
利用初等二项式上界 $\binom{d+g}{g} \le \frac{(d+g)^g}{g!} \le \left(\frac{e(d+g)}{g}\right)^g$（再次用到 $g! \ge (g/e)^g$！），取自然对数：

$$
\ln r \le g \ln\!\left(\frac{e(d+g)}{g}\right) = g \ln\!\left(e + \frac{ed}{g}\right).
$$

代入 $d \le \alpha \ln n$ 以及 $\frac{2(c+1)\ln n}{\ln f(n)} \le g \le \frac{3(c+1)\ln n}{\ln f(n)}$，注意 $\frac{d}{g} \le \frac{\alpha}{2(c+1)} \ln f(n)$，于是：

$$
\ln r \le \frac{3(c+1)\ln n}{\ln f(n)} \cdot \ln\!\left(e + \frac{e\alpha}{2(c+1)} \ln f(n)\right)
= \ln n \cdot \underbrace{3(c+1)\frac{\ln(e + C_1 \ln f(n))}{\ln f(n)}}_{\to\, 0\text{，因 } f(n) \to \infty}
= o(\ln n)!
$$

因此 $r = e^{o(\ln n)} = n^{o(1)}$。再结合 $d = O(\log n) = n^{o(1)}$，总运行时间为 $O(nrd) = n^{1 + o(1)}$！（在字长 $O(\log n)$ 比特的 RAM 模型下，每个多项式项的算术精度亦可由 $O(\log n)$ 比特承载。）
:::

看清楚刚才最后一行的魔力了吗？如果 $B = 1$（常数），$f(n) = \ln n$，截断阶数只需要 $g = \Theta(\frac{\ln n}{\ln\ln n})$，特征维数是 $\exp\!\left(O(\frac{\ln n \cdot \ln\ln\ln n}{\ln\ln n})\right) = n^{o(1)}$。即使 $B = \sqrt{\ln n / \ln\ln n}$（几乎贴着相变线！），$f(n) = \ln\ln n$，此时 $\frac{\ln\ln\ln\ln n}{\ln\ln\ln n}$ **依然**趋于 $0$，所以 $r$ 依然是 $n^{o(1)}$！而一旦 $B = c' \sqrt{\ln n}$，$f(n)$ 掉回常数 $1/(c')^2$，$g$ 被迫涨到 $\Theta(\ln n)$，特征维数 $\binom{d+g}{g}$ 瞬间从 $n^{o(1)}$ **爆炸**为 $n^{\Omega(1)}$（我们在练习 Q2 中会亲手把这一爆炸下界也严密证出！）。

### 3.3 下界直觉与工程辨析：FlashAttention 与线性注意力

为什么 $B = C \sqrt{\log n}$ 时的下界能挡住**一切**真正亚二次算法（而不仅仅是泰勒展开算法）？Alman 与 Song（2023）的归约源头正是我们刚解剖过的**正交向量问题 $\mathsf{OV}_{n, d}$**（$d = O(\log n)$）：

- **从正交性到内积峰值**：给定两个集合 $A, B \subseteq \{0, 1\}^d$。对每个向量 $a \in A$ 与 $b \in B$，可以构造查询向量 $q_i$ 和键向量 $k_j$（用 $2$ 倍左右维度把 $\{0, 1\}$ 映射为 $\{+B, -B\}$ 或补齐常数偏置），使得 $\langle a, b \rangle = 0$ 时 $\frac{q_i^\top k_j}{d}$ 取得最大峰值 $M_0$，而 $\langle a, b \rangle \ge 1$ 时 $\frac{q_i^\top k_j}{d} \le M_0 - \Delta$，间隔 $\Delta = \Theta(B^2 / d)$。
- **指数放大效应**：一旦 $B = C \sqrt{\log n}$ 且 $d = O(\log n)$，间隔配合多维放大（或近似最近邻式的阈值构造，使 $\langle a, b \rangle = 0$ 与 $\langle a, b \rangle \ge 1$ 之间拉开 $\Omega(\log n)$ 的 Logit 差），$\exp(\cdot)$ 就把“零内积 vs 非零内积”放大成**多项式倍的权重悬殊**：只要第 $i$ 行存在至少一个正交向量 $b_j$，Softmax 就几乎把 $100\%$ 的注意力砸在 $b_j$ 上，使 $V$ 的输出值逼近 $+B$；若无正交向量，则输出贴近 $0$！从而 $1/\operatorname{poly}(n)$ 加性近似足以判定每一行是否存在正交向量，在 $O(n^{2-\delta})$ 时间内直接攻破细粒度最后堡垒 $\mathsf{OV}$ 假设（🟡）——而不再需要绕道 2026 年已被证伪的 $\mathsf{SETH}$！

（诚实说明：上述是核心归约机制的直觉勾勒；完整的 Alman–Song 证明还需细致构造值矩阵、处理负项/归一化分母平衡以及把 $\mathsf{OV}$ 的 $\forall i\,\exists j$ 与 Softmax 的行内加权平均精确衔接，此处不再展开技术细节。）

:::ai-bridge 理论定理 vs. 工程实践：FlashAttention、QK-Norm 与线性注意力
先严格区分**理论定理（含 2026 条件重标定）**与**启发式工程观察**：

- **已严格证明的理论结论**：Alman–Song（2023）定理表明，在 $d = O(\log n)$、要求 $1/\operatorname{poly}(n)$ 逐元素加性近似、且无额外结构假设的最坏情形下，$B = o(\sqrt{\log n})$ 存在 $n^{1+o(1)}$ 算法（🟢）；而 $B = \Omega(\sqrt{\log n})$（常数足够大）不存在真正亚二次时间算法，**现以 $\mathsf{OV}$ 假设为条件（🟡）**。
- **FlashAttention 为什么“快”却不违背定理？** FlashAttention（Dao 等人，2022/2023）做的是**精确** Softmax Attention，它的 FLOPs 仍然是 $\Theta(n^2 d)$——从未突破二次时间壁垒！它之所以在 GPU 上提速数倍、省掉 $O(n^2)$ 显存，是因为它利用分块（Tiling）与在线 Softmax（Online Softmax）把 **HBM 读写 IO 次数**降到了 $O(n^2 d^2 / M_{\mathrm{SRAM}})$，打通的是我们第 1 节说的**带宽墙与显存墙**，而非算法复杂度指数。
- **线性/核注意力（Linear Attention / Performer / Mamba）为什么看似绕过了定理？** 它们要么用固定的低维随机特征/可学习核直接**替换**了 Softmax（不再保证 $1/\operatorname{poly}(n)$ 逼近任意尖锐的 Softmax 分布），要么在有限状态里压缩历史——这立刻付出了在长上下文“大海捞针（Needle-in-a-Haystack）”精确检索上的能力折扣，原因正将在第 5 节由**无条件**通信复杂性揭晓。
- **启发式关联（非严格等价）**：现代大模型训练中广泛采用的 **QK-Norm**、温度缩放、乃至对数尺度下的温和权重正则化，经验上都能抑制 Logit 爆炸并改善数值稳定性；这与“有界元素让注意力矩阵更低秩、更好近似”在直觉上呼应，但要注意：实际训练中 $d$（如 $128$）与 $n$（如 $10^6$）及误差要求均不等同于渐近定理里的最坏情形假设，不能把 QK-Norm 直接宣称为“已实现 $n^{1+o(1)}$ 精确注意力”。
:::

---

## 4. 无条件通信复杂性：当条件猜想接连倒塌，为什么信息切面空前珍贵？（🟢）

读完第 2–3 节，你应该深刻体会到一种学术清醒：**在 2026 年，任何建立在未证复杂性猜想（$\mathsf{ETH}$、$\mathsf{SETH}$、$\mathsf{3SUM}$、$\mathsf{APSP}$ 乃至孤悬的 $\mathsf{OV}$）之上的时间下界，本质上都是“签了保质期免责条款的合同”**——只要有人类或 AI 发现哪怕一个常数高达 $10^{108}$ 的银河系算法，整片推导树就可能在一夜间重绘。

而现在我们换上 Yao（1979）创立的第二把武器——**通信复杂性（Communication Complexity）**。它给出的愚弄集下界、矩阵秩下界与 $\mathsf{INDEX}$ 香农熵下界，全部都是**绝对无条件（Unconditional）的数学定理（🟢）**：不依赖 $\mathsf{ETH}$、不依赖 $\mathsf{SETH}$、不依赖 $\mathsf{3SUM}$/$\mathsf{APSP}$、不依赖 $\mathsf{OV}$，甚至不依赖 $\mathsf{P} \neq \mathsf{NP}$！无论未来 AI 发现多少银河系算法，**流式 KV-Cache 的 $\Omega(n)$ 显存墙**与 **Peng–Narayanan–Papadimitriou 单层函数复合的通信宽度墙**，都绝对不可能被攻破。

### 4.1 确定性、单向与随机化协议模型

设 $\mathcal{X}, \mathcal{Y}$ 为有限输入集合，$f : \mathcal{X} \times \mathcal{Y} \to \mathcal{Z}$ 为目标函数（通常取 $\mathcal{X} = \mathcal{Y} = \{0, 1\}^n$，$\mathcal{Z} = \{0, 1\}$）。Alice 私有持有 $x \in \mathcal{X}$，Bob 私有持有 $y \in \mathcal{Y}$，两人算力无限，约定好一套协议 $P$ 交替发送比特，目标是共同算出 $f(x, y)$。

:::definition 通信矩阵与三类通信复杂度
1. **通信矩阵（Communication Matrix）** $M_f \in \mathcal{Z}^{|\mathcal{X}| \times |\mathcal{Y}|}$：以 $x \in \mathcal{X}$ 为行索引、$y \in \mathcal{Y}$ 为列索引，定义 $M_f[x, y] := f(x, y)$。
2. **确定性双向协议 $P$ 与 $D(f)$**：一棵带标号的有限二叉树。每个内部节点 $v$ 归属 Alice（配函数 $g_v : \mathcal{X} \to \{0, 1\}$）或 Bob（配函数 $h_v : \mathcal{Y} \to \{0, 1\}$），决定下一比特往左子还是右子走；每个叶子 $\ell$ 标有输出值 $z_\ell \in \mathcal{Z}$。若对所有 $(x, y) \in \mathcal{X} \times \mathcal{Y}$ 到达叶子的标号均等于 $f(x, y)$（这意味着**双方均已知晓输出**），称 $P$ 正确计算 $f$。协议代价为其树高（最坏输入下的总通信比特数）；**确定性通信复杂度** $D(f)$ 为所有正确协议的最小代价。
3. **确定性单向复杂度 $D^\to(f)$**：仅允许 Alice 发一条消息 $m(x) \in \{0, 1\}^c$ 给 Bob，随后 Bob 独立输出 $g(m(x), y) = f(x, y)$；最小比特数 $c$ 记作 $D^\to(f)$。
4. **随机化复杂度 $R_\varepsilon(f)$**：允许协议以误差至多 $\varepsilon$（通常取 $\varepsilon = 1/3$）正确计算 $f(x, y)$。按随机源分为**私有随机（private-coin）** $R_\varepsilon^{\mathrm{priv}}(f)$（Alice 与 Bob 各自独立掷硬币）和**共享随机（public-coin）** $R_\varepsilon^{\mathrm{pub}}(f)$（两人共享一串公共随机比特），显然 $R_\varepsilon^{\mathrm{pub}}(f) \le R_\varepsilon^{\mathrm{priv}}(f) \le D(f)$。
:::

（补充一个极实用的桥梁：**Newman 定理（1991，🟢）**证明，对于任意定义在 $\{0, 1\}^n \times \{0, 1\}^n$ 上的布尔函数 $f$ 和任意 $\delta > 0$，共享随机最多只比私有随机省掉 $O(\log n + \log(1/\delta))$ 比特，即：

$$
R_{\varepsilon + \delta}^{\mathrm{priv}}(f) \le R_{\varepsilon}^{\mathrm{pub}}(f) + O(\log n + \log(1/\delta)).
$$

因此在讨论线性下界 $\Omega(n)$ 时，私有随机和共享随机几乎没有区别；只有在 $O(1)$ vs $O(\log n)$ 这种精细处才会拉开差距。）

我们先记住本章反复登场的三个经典函数（均设 $x, y \in \{0, 1\}^n$，必要时将 $x, y$ 视作 $[n] = \{1, \dots, n\}$ 的子集特征向量）：

- **相等性（Equality）**：$\mathsf{EQ}_n(x, y) := \mathbf{1}[x = y]$。
- **索引（Indexing）**：$\mathsf{INDEX}_n(x, i) := x_i$，其中 $x \in \{0, 1\}^n$，$i \in [n]$。
- **集合不相交（Set Disjointness）**：$\mathsf{DISJ}_n(x, y) := \mathbf{1}[x \cap y = \emptyset] = \mathbf{1}\bigl[\sum_{r=1}^n x_r y_r = 0\bigr]$。

### 4.2 工具一：组合矩形划分与愚弄集（Fooling Set）下界

通信协议每交换 $1$ 比特，都在通信矩阵 $M_f$ 上干了一件几何上非常规整的事：**要么横着把行切成两半（Alice 说话），要么竖着把列切成两半（Bob 说话）！** 由此生长出整个通信复杂性最基础的组合定理。

:::definition 组合矩形与单色划分
集合 $R \subseteq \mathcal{X} \times \mathcal{Y}$ 称为**组合矩形（combinatorial rectangle）**，如果存在 $S \subseteq \mathcal{X}$ 与 $T \subseteq \mathcal{Y}$ 使得 $R = S \times T$（注意 $S, T$ 不必是矩阵里连续相邻的行或列）。若 $f$ 在 $R$ 上取常数，称 $R$ 是 **$f$-单色的（monochromatic）**。记 $\chi(M_f)$ 为将整个 $\mathcal{X} \times \mathcal{Y}$ 划分为**两两不相交**的 $f$-单色矩形所需的最少矩形数。
:::

:::lemma 矩形划分引理与愚弄集（Fooling Set）下界（🟢）
对任意函数 $f : \mathcal{X} \times \mathcal{Y} \to \mathcal{Z}$：

1. $D(f) \ge \lceil \log_2 \chi(M_f) \rceil$。
2. 称子集 $F = \{(x_1, y_1), \dots, (x_t, y_t)\} \subseteq \mathcal{X} \times \mathcal{Y}$ 为 $f$ 的一个**愚弄集（Fooling Set）**（对应输出值 $z \in \mathcal{Z}$），如果：
   - 对所有 $i \in [t]$，都有 $f(x_i, y_i) = z$；
   - 对任意一对不同下标 $i \neq j \in [t]$，至少有 $f(x_i, y_j) \neq z$ 或 $f(x_j, y_i) \neq z$。

若 $F$ 是 $f$ 的愚弄集，则 $\chi(M_f) \ge |F|$，从而：

$$
D(f) \ge \lceil \log_2 \chi(M_f) \rceil \ge \lceil \log_2 |F| \rceil.
$$
:::

:::proof 完整证明
**证明（1）：** 设 $P$ 是代价为 $c = D(f)$ 的最优确定性协议。对树中每个节点 $v$，记 $R_v := \{(x, y) \in \mathcal{X} \times \mathcal{Y} : \text{在输入 } (x, y) \text{ 上协议执行经过节点 } v\}$。我们对节点深度做数学归纳，证明每个 $R_v$ 都是组合矩形，且同一层的节点集合构成不相交划分：

- **基础**：对根节点 $v_{\mathrm{root}}$，$R_{v_{\mathrm{root}}} = \mathcal{X} \times \mathcal{Y}$，显然是组合矩形。
- **归纳步**：设 $R_v = S \times T$。若 $v$ 归 Alice 所有（判断函数为 $g_v : \mathcal{X} \to \{0, 1\}$），则它的两个子节点 $v_0, v_1$ 对应的输入集为：

$$
R_{v_0} = \{x \in S : g_v(x) = 0\} \times T, \qquad R_{v_1} = \{x \in S : g_v(x) = 1\} \times T.
$$

它们都是组合矩形，两两不相交，且并集恰好是 $S \times T = R_v$！（若 $v$ 归 Bob 所有，对称地切分 $T$ 即可。）

在协议终止的每一个叶子 $\ell$ 上，所有 $(x, y) \in R_\ell$ 都得到同一叶子标号 $z_\ell$，由正确性知 $f(x, y) = z_\ell$，故 $R_\ell$ 是 $f$-单色矩形。全部叶子对应的 $\{R_\ell\}$ 构成 $\mathcal{X} \times \mathcal{Y}$ 的两两不相交单色矩形划分，因此 $\chi(M_f) \le \text{叶子数}$。又因为高度为 $c$ 的二叉树至多有 $2^c$ 个叶子，故 $\chi(M_f) \le 2^{D(f)}$。因 $D(f)$ 为整数，取对数即得 $D(f) \ge \lceil \log_2 \chi(M_f) \rceil$。

**证明（2）：** 取任意一个将 $M_f$ 划分为 $\chi(M_f)$ 个 $f$-单色矩形的方案。我们断言：**没有任何一个单色矩形 $R = S \times T$ 能同时包含愚弄集 $F$ 中的两个不同元素 $(x_i, y_i)$ 和 $(x_j, y_j)$**。反证：若 $(x_i, y_i), (x_j, y_j) \in S \times T$，则 $x_i, x_j \in S$ 且 $y_i, y_j \in T$，由此笛卡尔积必然同时包含两个“交叉项” $(x_i, y_j) \in S \times T$ 和 $(x_j, y_i) \in S \times T$。因为 $R$ 是单色的且 $f(x_i, y_i) = z$，必有 $f(x_i, y_j) = f(x_j, y_i) = z$，直接违背愚弄集的第 2 条定义！因此由鸽巢原理，$|F|$ 个元素必须落进 $|F|$ 个**彼此不同**的单色矩形里，即 $\chi(M_f) \ge |F|$。代入第（1）问即证。
:::

:::example 立即应用：$\mathsf{EQ}_n$ 的确定性通信复杂度恰好是 $n + 1$（$n \ge 1$）
取对角线集合 $F := \{(x, x) : x \in \{0, 1\}^n\}$，大小为 $|F| = 2^n$。对所有 $x$ 有 $\mathsf{EQ}_n(x, x) = 1$；对任意 $x \neq y$ 有 $\mathsf{EQ}_n(x, y) = 0 \neq 1$。因此 $F$ 是值 $z = 1$ 的愚弄集，立即给出 $\chi(M_{\mathsf{EQ}_n}) \ge 2^n$，从而 $D(\mathsf{EQ}_n) \ge n$。

再多看一眼那**精确的 $+1$**：当 $n \ge 1$ 时，刚才那 $2^n$ 个矩形全都是 **$1$-单色**矩形；但矩阵中还有 $2^{2n} - 2^n \ge 2$ 个 **$0$-元素**（比如 $(0^n, 1^n)$），它们绝不可能挤进任何 $1$-单色矩形，所以至少还需要 $1$ 个 **$0$-单色**矩形！于是：

$$
\chi(M_{\mathsf{EQ}_n}) \ge 2^n + 1 \implies D(\mathsf{EQ}_n) \ge \lceil \log_2(2^n + 1) \rceil = n + 1.
$$

上界显然匹配：Alice 把 $n$ 比特 $x$ 全发给 Bob，Bob 比对后回传 $1$ 比特 $\mathbf{1}[x = y]$，共 $n + 1$ 比特！故 $D(\mathsf{EQ}_n) = n + 1$（**注**：如果放宽定义，只要求 **Bob** 一人知道输出，则省掉最后一比特，$D_{\mathrm{Bob}}(\mathsf{EQ}_n) = n$，此时 Alice 直接发 $x$ 已最优！）。
:::

### 4.3 工具二：矩阵秩下界（Rank Lower Bound）

愚弄集依赖肉眼找“交叉项破坏”，有时并不容易；而矩阵秩把通信下界直接翻译成了大学一年级的线性代数！

:::theorem 矩阵秩下界（Mehlhorn & Schmidt, 1982，🟢）
设 $f : \mathcal{X} \times \mathcal{Y} \to \{0, 1\}$ 为非常值零的布尔函数，任意选定一个域 $\mathbb{F}$（最常用实数域 $\mathbb{R}$ 或二元域 $\mathbb{F}_2$），将通信矩阵 $M_f$ 的 $0, 1$ 元素嵌入 $\mathbb{F}$。则：

$$
D(f) \ge \bigl\lceil \log_2 \operatorname{rank}_{\mathbb{F}}(M_f) \bigr\rceil.
$$

进一步地，若 $M_f$ 同时包含 $0$ 和 $1$，还有 $D(f) \ge \lceil \log_2(\operatorname{rank}_{\mathbb{F}}(M_f) + 1) \rceil$。
:::

:::proof 完整证明
取最优确定性协议 $P$（树高 $D(f)$），它把 $\mathcal{X} \times \mathcal{Y}$ 划分为 $L \le 2^{D(f)}$ 个**两两不相交**的单色矩形 $R_1, \dots, R_L$，设第 $\ell$ 个矩形 $R_\ell = S_\ell \times T_\ell$ 上的常数值为 $z_\ell \in \{0, 1\}$。对每个 $\ell \in [L]$，构造与 $M_f$ 同尺寸的矩阵 $M_\ell \in \mathbb{F}^{|\mathcal{X}| \times |\mathcal{Y}|}$：

$$
M_\ell[x, y] := \begin{cases}
z_\ell, & \text{若 } (x, y) \in S_\ell \times T_\ell, \\
0, & \text{否则}.
\end{cases}
$$

用集合 $S_\ell, T_\ell$ 的指示列向量 $\mathbf{1}_{S_\ell} \in \mathbb{F}^{|\mathcal{X}|}$、$\mathbf{1}_{T_\ell} \in \mathbb{F}^{|\mathcal{Y}|}$ 来写，矩阵 $M_\ell$ 恰好是一个外积：

$$
M_\ell = z_\ell \cdot \mathbf{1}_{S_\ell} \mathbf{1}_{T_\ell}^\top.
$$

因此当 $z_\ell = 1$ 时 $\operatorname{rank}_{\mathbb{F}}(M_\ell) = 1$，当 $z_\ell = 0$ 时 $M_\ell$ 是零矩阵、$\operatorname{rank}_{\mathbb{F}}(M_\ell) = 0$！

关键来了：因为矩形划分 $R_1, \dots, R_L$ **两两不相交且覆盖全集**，每个坐标 $(x, y)$ 恰好只落在一个 $R_\ell$ 中，其他矩阵在该处全为 $0$——绝没有任何重复相加或进位问题！所以在**任意域 $\mathbb{F}$** 上（包括特征为 $2$ 的 $\mathbb{F}_2$！）都严格成立：

$$
M_f = \sum_{\ell=1}^{L} M_\ell.
$$

由矩阵秩的次可加性（$\operatorname{col}(A + B) \subseteq \operatorname{col}(A) + \operatorname{col}(B)$ 故 $\operatorname{rank}_{\mathbb{F}}(A + B) \le \operatorname{rank}_{\mathbb{F}}(A) + \operatorname{rank}_{\mathbb{F}}(B)$），立即得：

$$
\operatorname{rank}_{\mathbb{F}}(M_f) \le \sum_{\ell=1}^{L} \operatorname{rank}_{\mathbb{F}}(M_\ell) = L_1,
$$

其中 $L_1$ 是 $1$-单色矩形的个数。显然 $L_1 \le L \le 2^{D(f)}$，取对数即得 $D(f) \ge \lceil \log_2 \operatorname{rank}_{\mathbb{F}}(M_f) \rceil$。若 $M_f$ 还至少包含一个 $0$，则 $0$-单色矩形数 $L_0 \ge 1$，从而 $2^{D(f)} \ge L = L_1 + L_0 \ge \operatorname{rank}_{\mathbb{F}}(M_f) + 1$。
:::

来看矩阵秩下界的两组精彩威力展示：

1. **秒杀 $\mathsf{EQ}_n$ 与 $\mathsf{DISJ}_n$**：$M_{\mathsf{EQ}_n} = I_{2^n}$ 满秩 $2^n$，一秒得 $D(\mathsf{EQ}_n) \ge n + 1$。更妙的是 $\mathsf{DISJ}_n$：因为 $\prod_{r=1}^n (1 - x_r y_r)$ 可逐位分解，它的通信矩阵恰好是 $n$ 重克罗内克积：

$$
M_{\mathsf{DISJ}_n} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^{\otimes n}.
$$

因为 $\det \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix} = -1 \neq 0$（在 $\mathbb{R}$ 和 $\mathbb{F}_2$ 上均非零！），由 $\operatorname{rank}(A \otimes B) = \operatorname{rank}(A)\operatorname{rank}(B)$ 立即得 $\operatorname{rank}_{\mathbb{F}}(M_{\mathsf{DISJ}_n}) = 2^n$，从而 $D(\mathsf{DISJ}_n) = n + 1$！

2. **选对域 $\mathbb{F}$ 可以带来指数级差距！** 考虑模 $2$ 内积函数 $\mathsf{IP}_n(x, y) := \langle x, y \rangle \bmod 2$：
   - 在 $\mathbb{F}_2$ 上，$M_{\mathsf{IP}_n} = X Y^\top$（$X, Y \in \mathbb{F}_2^{2^n \times n}$ 列满秩），因此 $\operatorname{rank}_{\mathbb{F}_2}(M_{\mathsf{IP}_n}) = n$，只能给出平庸的 $\lceil \log_2 n \rceil$ 下界。
   - 在 $\mathbb{R}$ 上，符号矩阵 $H_n = (-1)^{\langle x, y \rangle} = \mathbf{1}_{2^n}\mathbf{1}_{2^n}^\top - 2 M_{\mathsf{IP}_n}$ 是著名的 Hadamard 矩阵，满足 $H_n H_n^\top = 2^n I_{2^n}$，满秩 $2^n$！由秩的次可加性，$2^n = \operatorname{rank}_{\mathbb{R}}(H_n) \le \operatorname{rank}_{\mathbb{R}}(\mathbf{1}_{2^n}\mathbf{1}_{2^n}^\top) + \operatorname{rank}_{\mathbb{R}}(M_{\mathsf{IP}_n}) = 1 + \operatorname{rank}_{\mathbb{R}}(M_{\mathsf{IP}_n})$，故 $\operatorname{rank}_{\mathbb{R}}(M_{\mathsf{IP}_n}) \ge 2^n - 1$；又因 $x = 0^n$ 对应的首行全为零，精确得到 $\operatorname{rank}_{\mathbb{R}}(M_{\mathsf{IP}_n}) = 2^n - 1$，一口气锁死 $D(\mathsf{IP}_n) \ge n$！

那么反过来，矩阵秩下界总是紧的吗？这就是通信复杂性最著名的未解难题——**对数秩猜想（Log-Rank Conjecture，Lovász & Saks, 1988，🟡 截至 2026.12 依然开放）**：是否对所有总布尔函数 $f$ 都有 $D(f) \le (\log_2 \operatorname{rank}_{\mathbb{R}}(M_f))^{O(1)}$？已知最强上界仍停留在 $D(f) = O(\sqrt{\operatorname{rank}_{\mathbb{R}}(M_f)} \log \operatorname{rank}_{\mathbb{R}}(M_f))$（Lovett, 2014），而下界方面 Göös、Pitassi 与 Watson（2015）构造出函数实现了接近平方级的分离 $D(f) = \tilde{\Omega}\bigl((\log \operatorname{rank}_{\mathbb{R}}(M_f))^2\bigr)$——上下界之间仍横亘着指数级鸿沟。

```viz
{"id": "communication-matrix", "caption": "切换 EQ / DISJ / INDEX / GT / IP 观察通信矩阵的组合矩形结构、愚弄集对角元素，以及实数秩与 F₂ 秩的剧烈差异。"}
```

### 4.4 随机化的两极分化：$\mathsf{EQ}$ 的奇迹、$\mathsf{INDEX}$ 的铁律与 $\mathsf{DISJ}$ 锚点

允许一点点错误概率（比如 $\varepsilon = 1/3$），通信复杂度的版图瞬间天翻地覆：**有些问题从 $\Theta(n)$ 雪崩到 $O(1)$ / $O(\log n)$，另一些问题却纹丝不动死守 $\Omega(n)$！**

#### （1）$\mathsf{EQ}_n$ 的随机化奇迹：有限域指纹 $O(\log n)$ 与共享随机 $O(1)$

:::proposition 相等性测试的随机化上界（🟢）
1. **私有随机**：$R_{1/3}^{\mathrm{priv}}(\mathsf{EQ}_n) = O(\log n)$（单边错误，当 $x = y$ 时错误率为 $0$）。
2. **共享随机**：$R_{1/3}^{\mathrm{pub}}(\mathsf{EQ}_n) = O(1)$（仅需 $2$ 比特即可将单边错误压至 $1/4$）。
:::

:::proof 完整证明
**私有随机（Reed–Solomon 多项式求值指纹）：** 把 $x = (x_0, \dots, x_{n-1})$ 与 $y = (y_0, \dots, y_{n-1}) \in \{0, 1\}^n$ 分别编码为次数至多 $n - 1$ 的多项式：

$$
p_x(t) := \sum_{j=0}^{n-1} x_j t^j, \qquad p_y(t) := \sum_{j=0}^{n-1} y_j t^j.
$$

双方事先约定一个素数 $p \in (3n, 6n)$（对所有 $n \ge 1$，由伯特兰公设 Bertrand's postulate——对任意整数 $m \ge 2$，区间 $(m, 2m)$ 内必存在素数——取 $m = 3n \ge 3$ 保证存在）。在有限域 $\mathbb{F}_p$ 上执行：

1. Alice 用私有随机源均匀抽取 $r \sim \mathrm{Unif}(\mathbb{F}_p)$，计算 $v := p_x(r) \bmod p$，把数对 $(r, v)$ 发给 Bob。消息长度为 $2 \lceil \log_2 p \rceil \le 2 \lceil \log_2(6n) \rceil = 2\log_2 n + O(1)$ 比特（若双方均需知道答案，Bob 再回传 $1$ 比特）。
2. Bob 自行计算 $p_y(r) \bmod p$，若等于 $v$ 则输出 $1$，否则输出 $0$。

**正确性分析**：若 $x = y$，则 $p_x \equiv p_y$，无论 $r$ 取何值必有 $p_x(r) = p_y(r)$，错误率为 $0$。若 $x \neq y$，则差多项式 $q(t) := p_x(t) - p_y(t)$ 是有限域 $\mathbb{F}_p$ 上一个**非零**且次数至多 $n - 1$ 的多项式。域上非零 $d$ 次多项式至多有 $d$ 个根，因此：

$$
\Pr_{r \sim \mathrm{Unif}(\mathbb{F}_p)}\bigl[p_x(r) = p_y(r)\bigr] = \Pr_{r}[q(r) = 0] \le \frac{n - 1}{p} < \frac{n}{3n} = \frac{1}{3}.
$$

**共享随机（随机内积指纹）：** Alice 与 Bob 共享两个独立均匀随机向量 $s_1, s_2 \sim \mathrm{Unif}(\{0, 1\}^n)$。Alice 只发 $2$ 比特 $b_1 = \langle x, s_1 \rangle \bmod 2$ 和 $b_2 = \langle x, s_2 \rangle \bmod 2$；Bob 检查是否同时等于 $\langle y, s_1 \rangle \bmod 2$ 与 $\langle y, s_2 \rangle \bmod 2$。若 $x = y$，必相等；若 $x \neq y$，至少有一位 $j^*$ 满足 $x_{j^*} \neq y_{j^*}$，固定 $s_\ell$ 的其余位后，随 $s_{\ell, j^*} \sim \mathrm{Unif}(\{0, 1\})$ 变化，内积相等的概率**精确为 $1/2$**，两次独立重复故误判率精确为 $(1/2)^2 = 1/4 < 1/3$！
:::

（注：已知私有随机下 $R_{1/3}^{\mathrm{priv}}(\mathsf{EQ}_n) = \Omega(\log n)$ 也是紧的，这与 Newman 定理恰好严丝合缝。）

#### （2）$\mathsf{INDEX}_n$ 的信息论铁律：单向随机下界 $\Omega(n)$

先看一个令人拍案的反差：对于 $\mathsf{INDEX}_n(x, i) = x_i$（$x \in \{0, 1\}^n$，$i \in [n]$），它的通信矩阵尺寸是 $2^n \times n$，矩阵秩只有 $n$；**如果允许双向通信**，Bob 只需把索引 $i$ 发给 Alice（$\lceil \log_2 n \rceil$ 比特），Alice 回传 $x_i$（$1$ 比特），总成本仅 $D(\mathsf{INDEX}_n) = \lceil \log_2 n \rceil + 1$！

但**一旦禁止 Bob 开口（单向通信）**，哪怕给双方无限共享随机比特、并允许 $1/3$ 的错误率，Alice 依然躲不过发送 $\Omega(n)$ 比特的命运！下面我们用香农熵给出完全自洽、一步不跳的证明。

回顾几个基本记号与性质（全文对数均取底 $2$，熵单位为比特）：离散随机变量的香农熵 $H(U) := -\sum_u p(u) \log_2 p(u)$；二元熵函数 $h_2(p) := -p\log_2 p - (1-p)\log_2(1-p)$（约定 $0\log_2 0 = 0$）；互信息 $I(U; V) := H(U) - H(U \mid V) = H(V) - H(V \mid U)$。我们只用到三条初等性质：① 支撑集大小上界 $H(U) \le \log_2 |\operatorname{supp}(U)|$；② 条件降低熵 $H(U \mid V, W) \le H(U \mid V)$；③ 链式法则 $H(U_1, \dots, U_n \mid M) = \sum_{i=1}^n H(U_i \mid U_1, \dots, U_{i-1}, M)$。

:::theorem $\mathsf{INDEX}_n$ 的单向随机化下界（🟢 无条件信息论定论）
对任意错误率 $\delta \in (0, 1/2)$，任何单向随机化协议（即便拥有共享随机比特）若要对所有 $(x, i) \in \{0, 1\}^n \times [n]$ 以至少 $1 - \delta$ 的概率输出 $x_i$，其定长消息比特数 $c$ 必满足：

$$
R_\delta^{\to, \mathrm{pub}}(\mathsf{INDEX}_n) \ge \bigl(1 - h_2(\delta)\bigr) n.
$$

特别地，取 $\delta = 1/3$ 时，$h_2(1/3) = \log_2 3 - \frac{2}{3} \approx 0.9183$，故：

$$
R_{1/3}^{\to, \mathrm{pub}}(\mathsf{INDEX}_n) \ge \bigl(1 - h_2(1/3)\bigr) n \approx 0.0817\, n = \Omega(n).
$$
:::

:::proof 完整证明（Yao 平均法 + 香农熵 + 一步法二元 Fano）
**第 1 步：固定随机硬币，转入分布平均。**
设协议 $P$ 的消息长度固定为 $c$ 比特（即消息 $M \in \{0, 1\}^c$），使用公共随机串 $R$（若 Alice、Bob 还有私有随机串，一并打包进 $R$ 即可）。让 $X \sim \mathrm{Unif}(\{0, 1\}^n)$ 与 $I \sim \mathrm{Unif}([n])$ 彼此独立，并与 $R$ 独立。由最坏情形正确性知，对每个 $(x, i)$ 有 $\Pr_R[P(x, i; R) \neq x_i] \le \delta$；对 $(X, I)$ 取期望并交换期望顺序：

$$
\mathbb{E}_{R}\Bigl[\Pr_{X, I}\bigl[P(X, I; R) \neq X_I\bigr]\Bigr] \le \delta.
$$

因此必存在某一组固定的随机硬币 $r^*$，使得固定后的**确定性**单向协议（Alice 发送 $M = m(X) \in \{0, 1\}^c$，Bob 输出 $\hat{X}_i := g(M, i)$）满足平均错误率：

$$
\bar{p} := \frac{1}{n} \sum_{i=1}^{n} p_i \le \delta, \qquad \text{其中 } p_i := \Pr_{X}\bigl[g(m(X), i) \neq X_i\bigr].
$$

**第 2 步：用链式法则与二元 Fano 不等式压低条件熵 $H(X \mid M)$。**
依次应用链式法则和“条件降低熵”：

$$
H(X \mid M) = \sum_{i=1}^{n} H(X_i \mid X_1, \dots, X_{i-1}, M) \le \sum_{i=1}^{n} H(X_i \mid M).
$$

对每个固定的 $i \in [n]$，Bob 的预测 $\hat{X}_i = g(M, i)$ 完全由 $M$ 决定，故 $H(X_i \mid M) = H(X_i \mid M, \hat{X}_i) \le H(X_i \mid \hat{X}_i)$。令错误指示变量 $E_i := \mathbf{1}[\hat{X}_i \neq X_i] \in \{0, 1\}$，则 $\Pr[E_i = 1] = p_i$。因为 $X_i$ 是二元比特，一旦给定 $\hat{X}_i$，映射 $E_i \mapsto \hat{X}_i \oplus E_i = X_i$ 是 $\{0, 1\}$ 上的双射！由此一行推出二元 Fano 不等式：

$$
H(X_i \mid \hat{X}_i) = H(\hat{X}_i \oplus E_i \mid \hat{X}_i) = H(E_i \mid \hat{X}_i) \le H(E_i) = h_2(p_i).
$$

对全部 $i = 1, \dots, n$ 求和，注意 $h_2$ 是 $[0, 1]$ 上的**凹函数**且在 $[0, 1/2]$ 上**单调递增**；由 Jensen 不等式以及 $\bar{p} \le \delta < 1/2$，立刻得出：

$$
H(X \mid M) \le \sum_{i=1}^{n} h_2(p_i) \le n \cdot h_2\!\left(\frac{1}{n} \sum_{i=1}^{n} p_i\right) = n \cdot h_2(\bar{p}) \le n \cdot h_2(\delta).
$$

**第 3 步：互信息夹逼消息长度 $c$。**
一方面，$X$ 在 $\{0, 1\}^n$ 上均匀分布，故 $H(X) = n$；另一方面，$M$ 取值于 $\{0, 1\}^c$（至多 $2^c$ 种可能），故 $H(M) \le \log_2(2^c) = c$；再由 $M = m(X)$ 是 $X$ 的确定性函数知 $H(M \mid X) = 0$。联立互信息的两种写法：

$$
c \ge H(M) = H(M) - H(M \mid X) = I(X; M) = H(X) - H(X \mid M) \ge n - h_2(\delta) n = \bigl(1 - h_2(\delta)\bigr) n.
$$

（注：若协议允许变长消息 $M \in \{0, 1\}^{\le c}$，因 $|\{0, 1\}^{\le c}| = 2^{c+1} - 1 < 2^{c+1}$，只需把 $c$ 换成 $c + 1$，得 $c \ge (1 - h_2(\delta))n - 1$。）
:::

#### （3）$\mathsf{DISJ}_n$：通信归约界的“无条件万能锚点”

与只需单向发难的 $\mathsf{INDEX}_n$ 不同，**集合不相交（$\mathsf{DISJ}_n$）**哪怕开放**无限轮双向通信**并允许**公共随机比特**，依然死守线性下界：

:::theorem Set Disjointness 紧下界（Kalyanasundaram & Schnitger, 1992；Razborov, 1992，🟢）
$$
R_{1/3}^{\mathrm{pub}}(\mathsf{DISJ}_n) = \Omega(n).
$$
:::

（该定理的经典证明利用非乘积“硬分布”上的偏差/损坏论证，Bar-Yossef–Jayram–Kumar–Sivakumar 在 2004 年还给出了基于信息复杂性的极简重构；与脆弱的条件性细粒度猜想不同，它是证明流式算法、图算法、隐私学习与分布式计算下界的**无条件**“万能归约源”。）

下面这张总览表收拢了三类核心函数的全部边界（均为 🟢 无条件定论）：

| 函数 | $D(f)$（双方知输出） | $D^\to(f)$ | $R_{1/3}^{\mathrm{priv}}(f)$ | $R_{1/3}^{\mathrm{pub}}(f)$ | $R_{1/3}^{\to, \mathrm{pub}}(f)$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| $\mathsf{EQ}_n$ | $n + 1$ | $n$ | $\Theta(\log n)$ | $O(1)$ | $O(1)$ |
| $\mathsf{INDEX}_n$ | $\lceil \log_2 n \rceil + 1$ | $n$ | $\Theta(\log n)$ | $\Theta(\log n)$ | $\Theta(n)$ |
| $\mathsf{DISJ}_n$ | $n + 1$ | $n$ | $\Theta(n)$ | $\Theta(n)$ | $\Theta(n)$ |

---

## 5. AI 时代映射二：无条件 KV-Cache 墙、单层组合瓶颈与电路深度大闭环（🟢）

带着 $\mathsf{INDEX}_n$ 这把绝不受 2026 细粒度地震动摇的无条件铁锤，我们一气呵成打通三个永恒成立的理论连接：**流式 KV-Cache 空间下界**、**单层 Transformer 多跳组合瓶颈**，以及 **Karchmer–Wigderson 电路深度大闭环**。

### 5.1 流式算法与 KV-Cache 空间下界

任何单遍扫描序列 $x_1, x_2, \dots, x_n \in \{0, 1\}$ 的模型——无论是经典流式算法、固定隐藏状态维数的 RNN / 状态空间模型（SSM），还是试图把 KV-Cache 压缩到固定大小 $S(n)$ 比特的压缩器——本质上都在执行一次**单向通信**：

:::proposition 无损随机历史检索的 $\Omega(n)$ 空间下界（🟢 无条件定论）
设 $\mathcal{A}$ 为任意单遍流式（确定性或随机化）算法：按顺序读取输入比特流 $x_1, \dots, x_n \in \{0, 1\}$ 后，仅保留一份至多 $S(n)$ 比特的内存状态 $s$；随后收到任意查询下标 $i \in [n]$，仅根据 $(s, i)$ 以至少 $2/3$ 的概率正确输出 $x_i$。则必有：

$$
S(n) \ge \bigl(1 - h_2(1/3)\bigr) n \approx 0.0817\, n = \Omega(n).
$$
:::

:::proof 完整证明（5 行 $\mathsf{INDEX}_n$ 归约）
Alice 持有 $\mathsf{INDEX}_n$ 的输入串 $x = (x_1, \dots, x_n) \in \{0, 1\}^n$，Bob 持有查询下标 $i \in [n]$。

1. Alice 在本地把 $x_1, \dots, x_n$ 逐位喂给流式算法 $\mathcal{A}$，读完后将最终状态 $s$（补齐至恰好 $S(n)$ 比特）**单向**发给 Bob。
2. Bob 收到 $s$ 后，直接在本地用 $(s, i)$ 调用 $\mathcal{A}$ 的查询阶段并输出结果。
3. 因为模拟完全忠实，Bob 对任意 $(x, i)$ 输出 $x_i$ 的正确率至少为 $2/3$。
4. 这构成了一个消息长度为 $S(n)$ 的单向随机化 $\mathsf{INDEX}_n$ 协议。
5. 由 $\mathsf{INDEX}_n$ 单向随机化下界定理（见 4.4 节）立即得出 $S(n) \ge (1 - h_2(1/3)) n = \Omega(n)$！（若使用变长状态 $\le S(n)$ 比特，则 $S(n) \ge (1 - h_2(1/3))n - 1$。）
:::

这个只有 5 行的无条件证明直击 SSM / 固定状态架构的命门：如果模型把任意长度的上下文压进一个常数维数、有限精度（如 $D \times p$ 比特）的隐藏状态，一旦上下文长度 $n$ 远远越过 $D \cdot p$，它就**数学上不可能**无损回答任意随机位置的历史精确检索任务（例如大海捞针或无损复制）！注意诚实界定适用前提：这证明的是**最坏情况、高熵均匀历史下的无损随机检索**下界；真实自然语言具有极高的统计冗余（低熵）且许多任务只需要有损语义摘要，因此压缩 KV-Cache 与线性状态模型在日常文本上依然非常有效。

### 5.2 单层 Transformer 的函数复合瓶颈（Peng, Narayanan & Papadimitriou, 2024）

为什么大模型哪怕能完美回答“Alice 的母亲是谁？”和“Bob 的母亲是谁？”，有时却会在“Alice 的外婆是谁？”这种两跳组合查询上毫无征兆地编造幻觉？2024 年，Binghui Peng、Srini Narayanan 与 Christos Papadimitriou 在 COLM 发表论文《*On Limitations of the Transformer Architecture*》，用一次教科书级的 `INDEX` 归约无条件证明了：**单层多头 Transformer 在结构上就无法突破函数复合的信息瓶颈！**

先定义核心任务——**两跳函数复合（Function Composition, $\mathsf{COMP}_N$）**：给定定义域大小 $N$，两个任意映射 $f : [N] \to [N]$ 与 $g : [N] \to [N]$（以键值列表 $(u, f(u))$ 与 $(v, g(v))$ 的形式写成 Prompt Token），以及查询元素 $x \in [N]$，模型需要在最后一个位置输出复合结果 $g(f(x)) \in [N]$。

设一个**单层**因果（或双向）Transformer 层 $\mathcal{L}$ 具有 $H$ 个注意力头、嵌入/每头值向量维度 $d$、以及 $p$ 比特的数值精度（单个标量占 $p$ 比特）。注意：允许 $\mathcal{L}$ 后面接任意强大的逐位置 MLP 和输出头，也允许任意位置编码（只要 Token 位置固定、不随函数值变动）。

:::theorem 单层 Transformer 函数复合不可能定理（Peng–Narayanan–Papadimitriou, COLM 2024，🟢 无条件定论）
考虑定义域大小为 $N$ 的函数复合问题 $\mathsf{COMP}_N$（输入 $(f, g, x)$ 在 $[N]^N \times [N]^N \times [N]$ 上均匀随机分布）。对于任意 $H$ 头、维度 $d$、精度 $p$ 比特的单层 Transformer $\mathcal{L}$，记通信容量为 $C := H(d + 1)p$。

1. **原论文精确陈述**：若 $R := N \log_2 N - H(d + 1)p > 0$，则 $\mathcal{L}$ 无法正确求解 $\mathsf{COMP}_N$，且其出错概率至少为 $\frac{R}{3 N \log_2 N}$。
2. **自洽可证的熵界（本章完整证明）**：对任意 $N \ge 2$，若 $R = N \log_2 N - H(d + 1)p > 0$，则 $\mathcal{L}$ 的平均出错概率 $\delta$ 必满足：

$$
\delta \ge \frac{R}{N \log_2 N} - \frac{1}{\log_2 N}.
$$

特别地，当 $H(d+1)p \le \frac{1}{2} N \log_2 N$ 且 $N \ge 16$ 时，$\delta \ge \frac{1}{4}$；甚至若扩展到允许 $m$ 个并行摘要通道（或 $m$ 次重复传递同等规模的注意力摘要，使总容量放大到 $m H(d+1)p$），只要 $m H d p \ll N$，依然必然发生常数级错误！
:::

:::proof 自洽熵界完整证明（Alice–Bob 切分 + 单向注意力分解 + 通用 Fano 不等式）
**第 1 步：为什么 2-跳复合能被单向通信模拟，而 1-跳查表不能？**
先体会这个绝妙的洞察！在单层 Transformer 中，假设输入序列排成：前 $N$ 个 Token 存放 $g$ 的键值表（下标集合记作 $S_A$），中间 $N$ 个 Token 存放 $f$ 的键值表（下标集合记作 $S_B$），最后一个位置 $T = 2N + 1$ 存放查询 Token $x$。（即使 $f, g$ 的 Token 任意交错排列，只要位置固定、属于 $g$ 的下标归 $S_A$、属于 $f$ 与 $x$ 的下标归 $S_B$，以下证明完全照样成立！）

在第一层尚未做任何注意力交互之前，位置 $T$ 的查询向量 $q_h = W_Q^h e(x, T)$（$h \in [H]$）**只取决于 $x$ 与固定位置 $T$**，完全不依赖 $f$ 和 $g$！而在第 $h$ 个头中，位置 $T$ 的 Softmax Attention 输出为：

$$
o_h = \frac{\sum_{i \in S_A} e^{\langle q_h, k_i \rangle} v_i + \sum_{j \in S_B} e^{\langle q_h, k_j \rangle} v_j}{\sum_{i \in S_A} e^{\langle q_h, k_i \rangle} + \sum_{j \in S_B} e^{\langle q_h, k_j \rangle}}.
$$

分子和分母关于 $S_A$ 与 $S_B$ 是**完全可加分离**的！

**第 2 步：构造从 $\mathsf{COMP}_N$ 到大字母表 $\mathsf{INDEX}$ 的单向协议。**
令 $G \sim \mathrm{Unif}([N]^N)$、$F \sim \mathrm{Unif}([N]^N)$、$X \sim \mathrm{Unif}([N])$ 彼此独立，且 $\mathcal{L}$ 的平均错误率为 $\delta := \Pr_{G, F, X}[\mathcal{L}(G, F, X) \neq G(F(X))]$（若 $\mathcal{L}$ 自身带随机性，先按平均法固定其内部随机比特）。

对 $X$ 取平均，必存在某个**固定**查询元素 $x^* \in [N]$，使得条件错误率 $\Pr_{G, F}[\mathcal{L}(G, F, x^*) \neq G(F(x^*))] \le \delta$。把 $x^*$ 写死进协议，双方均知晓 $x^*$！

现在定义 $Y := F(x^*) \in [N]$，并让 Alice 持有整张表 $G \in [N]^N$，Bob 仅持有下标 $Y \in [N]$。显然 $Y \sim \mathrm{Unif}([N])$ 且与 $G$ 独立，Bob 的目标就是猜出 $G(Y)$（这正是**字母表为 $[N]$ 的单向 $\mathsf{INDEX}$ 问题**！）：

1. **Alice 发送摘要**：因为 Alice 既知道 $x^*$（从而算出全部 $H$ 个头的 $q_h = W_Q^h e(x^*, T)$），又持有 $G$（从而算出所有 $i \in S_A$ 的 $k_i, v_i$），她对每个头 $h \in [H]$ 算出自己的分子部分和 $u_A^{(h)} := \sum_{i \in S_A} e^{\langle q_h, k_i \rangle} v_i \in \mathbb{R}^d$ 与分母部分和 $s_A^{(h)} := \sum_{i \in S_A} e^{\langle q_h, k_i \rangle} \in \mathbb{R}$。每个标量占 $p$ 比特，总消息 $M = M(G)$ 的长度至多为：

$$
C = H \cdot (d + 1) \cdot p \text{ 比特}.
$$

（注意：即便显式额外发送最大值偏置 $\mu_A^{(h)} = \max_{i \in S_A} \langle q_h, k_i \rangle$ 以做数值稳定的 Log-Sum-Exp 拼接，每个头也仅多出 $1$ 个标量，总长度 $H(d+2)p$，阶数毫无变化。）

2. **Bob 补全并输出**：Bob 使用私有随机串 $R_B$，令 $F(x^*) = Y$，并对其余所有 $u \neq x^*$ 独立均匀采样 $F(u) \sim \mathrm{Unif}([N])$。此时 $(G, F)$ 的联合分布**精确等于** $[N]^N \times [N]^N$ 上的均匀分布！Bob 凭 $F$ 和 $x^*$ 算出 $S_B$ 上的部分和，与 Alice 发来的 $M(G)$ 相加、逐头做除法并运行后续逐位置 MLP 与输出头，得到预测值 $\hat{g}(Y; M(G), R_B)$。

因为 Bob 对 $R_B$ 的平均出错率恰等于 $\Pr_{G, F}[\mathcal{L}(G, F, x^*) \neq G(F(x^*))] \le \delta$，再次固定一组最优的 $r_B^*$，就得到确定性预测器 $\hat{G}_Y := \hat{g}(Y; M(G), r_B^*)$，满足：

$$
\delta' := \Pr_{G, Y}\bigl[\hat{G}_Y \neq G(Y)\bigr] \le \delta.
$$

**第 3 步：大字母表 Fano 不等式压出定量下界。**
先给出 3 行自洽的通用 Fano 不等式：设随机变量 $U \in [N]$（$N \ge 2$），预测值 $\hat{U}$ 由侧信息 $V$ 确定，误差指示器 $E := \mathbf{1}[\hat{U} \neq U]$，记 $q := \Pr[E = 1]$。把 $H(U, E \mid V)$ 展开两次：

- $H(U, E \mid V) = H(U \mid V) + H(E \mid U, V) = H(U \mid V)$（因为 $U$ 与 $\hat{U}(V)$ 确定 $E$）。
- $H(U, E \mid V) = H(E \mid V) + H(U \mid E, V) \le H(E) + (1 - q)\cdot 0 + q \log_2(N - 1) = h_2(q) + q \log_2(N - 1)$（因为 $E = 0$ 时 $U = \hat{U}(V)$ 确定无疑；$E = 1$ 时 $U$ 至多取剩余 $N - 1$ 个值）。

将它套用在 $U = G(Y)$、$V = (M, Y)$ 与 $\hat{U} = \hat{G}_Y$ 上，并利用 $h_2(\delta') \le 1$ 及 $\delta' \le \delta$：

$$
H(G(Y) \mid M, Y) \le h_2(\delta') + \delta' \log_2(N - 1) \le 1 + \delta \log_2 N.
$$

另一方面，因为 $Y \sim \mathrm{Unif}([N])$ 独立于 $(G, M)$，再用链式法则的反向次可加性（$H(G \mid M) \le \sum_{y=1}^N H(G(y) \mid M)$）：

$$
H(G(Y) \mid M, Y) = \frac{1}{N} \sum_{y=1}^{N} H(G(y) \mid M) \ge \frac{1}{N} H(G \mid M) = \frac{H(G) - I(G; M)}{N}.
$$

代入 $H(G) = N \log_2 N$ 以及 $I(G; M) \le H(M) \le C = H(d + 1)p$：

$$
\log_2 N - \frac{C}{N} \le 1 + \delta \log_2 N.
$$

两边同除以 $\log_2 N$ 并移项，便得到：

$$
\delta \ge 1 - \frac{C}{N \log_2 N} - \frac{1}{\log_2 N} = \frac{R}{N \log_2 N} - \frac{1}{\log_2 N}.
$$

（注：回看为什么 **1-跳查表** $g(y)$ 不被这个定理拦住！在 1-跳查表里，最后的查询 Token 直接就是 $y$ 本身，于是 $q_h = W_Q^h e(y, T)$ 依赖 Bob 的私有变量 $y$，Alice 根本不知道 $q_h$，无法预先算出她的部分和——于是 1 层 Transformer 只需设 $k_{(v, g(v))} = e_v$、$q_y = e_y$ 就能轻松完成 1-跳检索！正是 2-跳复合把 $y = f(x)$ 藏在了 Bob 的表里，让单层查询向量只能看到 $x$，才被一剑封喉！）
:::

```viz
{"id": "pointer-chasing", "caption": "在单层 vs 双层 vs CoT 三种模式下运行 2-跳/多跳指针追踪：观察单层模型如何在固定查询 q(x) 处被迫把整个 g 表压进 H(d+1)p 比特摘要，而双层或 CoT 只需发送 log N 比特的中间指针 y = f(x) 即可破局。"}
```

:::ai-bridge 诚实边界：多层、Pointer Jumping 与 Chain-of-Thought 如何破局？
单层 Transformer 函数复合不可能定理**绝对不是**在宣称“Transformer 不能做推理”！它精准刻画的只是**单层、无中间 Token 展开**的极限：

- **双层 Transformer**：第 1 层在位置 $T$ 处根据 $x$ 查出 $y = f(x)$ 并写入残差流；到了第 2 层，查询向量 $q_h^{(2)}$ 已经依赖 $y$（对应通信上 Bob 先把 $y$ 用仅 $\log_2 N$ 比特发给 Alice，变成两轮通信！），因此 **2 层**就能轻松完成 $g(f(x))$！
- **多跳复合（$K$-hop）**：如果把层数扩充到 $L$ 层，借助类似倍增/指针跳跃（Pointer Jumping）的并行组合，$L$ 层原则上可处理指数级跳数（但要注意每一层的嵌入容量与精度约束；彭等人 2024 的后续结果也刻画了多层和 CoT 在多跳组合上的相应下界）。
- **思维链（CoT）**：哪怕只有 1 层 Transformer，只要允许它先生成一个中间 Token 输出 $y = f(x)$，下一步再拿 $y$ 当作新查询 Token 去查 $g(y)$，也同样用“串行步数”击穿了单步通信切面——这与我们在 Module 2 中看到的“CoT 用串行步数换电路深度”如出一辙！
:::

### 5.3 大闭环：Karchmer–Wigderson 博弈与 Module 2 的焊合

在 Module 2 里，我们千辛万苦地给电路深度（$\mathsf{NC}^1$、$\mathsf{AC}^0$ 等）找下界工具；在 Module 3 里，我们又学了通信复杂度的矩形、秩与信息论下界。1988 年，Mauricio Karchmer 与 Avi Wigderson 揭示了一个惊世骇俗的无条件恒等式：**布尔电路深度根本就是另一种语言写成的通信复杂度！**

:::definition Karchmer–Wigderson 博弈（$KW_f$）
设 $f : \{0, 1\}^n \to \{0, 1\}$ 为非常值布尔函数。定义双人**关系博弈** $KW_f$：

- Alice 获得任意一个 $1$-输入 $x \in f^{-1}(1)$；
- Bob 获得任意一个 $0$-输入 $y \in f^{-1}(0)$。

因为 $f(x) = 1 \neq 0 = f(y)$，必有 $x \neq y$，故存在至少一个下标 $i \in [n]$ 使 $x_i \neq y_i$。两人的目标是**找出任意一个**满足 $x_i \neq y_i$ 的下标 $i \in [n]$（注意：这是允许多个合法答案的搜索关系，而非单值函数）。记 $D(KW_f)$ 为解决该关系博弈所需的最少确定性双向通信比特数。
:::

:::theorem Karchmer–Wigderson 定理（1988，🟢 无条件定论）
对任意非常值布尔函数 $f : \{0, 1\}^n \to \{0, 1\}$，计算 $f$ 的最小扇入-2 德摩根布尔电路（允许 $\land, \lor$ 门以及文字 $x_1, \dots, x_n, \neg x_1, \dots, \neg x_n$）的**深度** $\operatorname{depth}(f)$，**精确等于** $KW_f$ 的确定性通信复杂度：

$$
\operatorname{depth}(f) = D(KW_f).
$$
:::

:::proof 完整双向证明（12 行焊死电路与通信！）
**方向 1（$\operatorname{depth}(f) \ge D(KW_f)$，电路转协议）：**
设 $C$ 是深度为 $d$ 计算 $f$ 的扇入-2 德摩根电路。Alice 与 Bob 从顶层输出门出发维护不变量：“当前门 $g$ 满足 $g(x) = 1$ 且 $g(y) = 0$”（根门处即 $f(x) = 1$ 与 $f(y) = 0$，自然成立！）。每一步考察当前门 $g$ 的两个子门 $g_0, g_1$：

- 若 $g = g_0 \land g_1$：因为 $g(x) = 1$，必有 $g_0(x) = g_1(x) = 1$；因为 $g(y) = 0$，必有某个 $b \in \{0, 1\}$ 使 $g_b(y) = 0$。于是 **Bob 发 $1$ 比特 $b$**，两人移步 $g_b$，不变量保持！
- 若 $g = g_0 \lor g_1$：对称地，**Alice 发 $1$ 比特 $b$** 指出使 $g_b(x) = 1$ 的子门，不变量保持！

最多走 $d$ 步（发 $d$ 比特）便抵达输入文字门 $x_i$ 或 $\neg x_i$。因不变量保证 $g(x) = 1 \neq 0 = g(y)$，无论该文字是正还是负，都必有 $x_i \neq y_i$，两人直接输出 $i$！故 $D(KW_f) \le \operatorname{depth}(f)$。

**方向 2（$D(KW_f) \ge \operatorname{depth}(f)$，协议转电路）：**
设 $P$ 是代价为 $c = D(KW_f)$ 的最优确定性协议。先剪除所有 $S_v = \emptyset$ 或 $T_v = \emptyset$ 的不可达分支（这不会增大树高）。我们对协议树的每个节点 $v$（对应非空矩形 $S_v \times T_v \subseteq f^{-1}(1) \times f^{-1}(0)$）自底向上构造一个电路 $C_v$，保持性质：对所有 $x \in S_v$ 有 $C_v(x) = 1$，对所有 $y \in T_v$ 有 $C_v(y) = 0$，且 $\operatorname{depth}(C_v) \le \operatorname{height}(v)$：

- **叶子 $\ell$**：协议输出某个下标 $i \in [n]$，满足对一切 $x \in S_\ell, y \in T_\ell$ 都有 $x_i \neq y_i$。因 $S_\ell, T_\ell$ 均非空，如果 $S_\ell$ 中同时存在 $x_i = 1$ 和 $x'_i = 0$ 的输入，那么任意 $y \in T_\ell$ 都要同时满足 $y_i \neq 1$ 和 $y_i \neq 0$，矛盾！因此要么（$S_\ell$ 上恒有 $x_i = 1$ 且 $T_\ell$ 上恒有 $y_i = 0$），取 $C_\ell := x_i$；要么相反，取 $C_\ell := \neg x_i$。深度为 $0$，严格满足性质！
- **内部节点 $v$**（子节点 $v_0, v_1$）：若 $v$ 归 Alice 说话，则 $S_v = S_{v_0} \sqcup S_{v_1}$ 且 $T_{v_0} = T_{v_1} = T_v$，令 $C_v := C_{v_0} \lor C_{v_1}$。检查：任意 $x \in S_v$ 必属某个 $S_{v_b}$，故 $C_{v_b}(x) = 1 \implies C_v(x) = 1$；任意 $y \in T_v$ 同时在 $T_{v_0}, T_{v_1}$ 中，故 $C_{v_0}(y) = C_{v_1}(y) = 0 \implies C_v(y) = 0$！若 $v$ 归 Bob 说话，则 $T_v = T_{v_0} \sqcup T_{v_1}$ 且 $S_{v_0} = S_{v_1} = S_v$，对称地令 $C_v := C_{v_0} \land C_{v_1}$！显然 $\operatorname{depth}(C_v) = 1 + \max(\operatorname{depth}(C_{v_0}), \operatorname{depth}(C_{v_1})) \le \operatorname{height}(v)$。

在根节点 $v_{\mathrm{root}}$ 处，$S_{v_{\mathrm{root}}} = f^{-1}(1)$ 且 $T_{v_{\mathrm{root}}} = f^{-1}(0)$，故 $C_{v_{\mathrm{root}}}$ 精确计算 $f$，且 $\operatorname{depth}(f) \le \operatorname{height}(v_{\mathrm{root}}) = D(KW_f)$！
:::

（更精彩的是它的**单调版本** $KW_f^+$：把要求加强为找出满足 $x_i = 1$ 且 $y_i = 0$ 的下标 $i$，它的通信复杂度恰好等于**单调电路深度**！这正是 Karchmer 与 Wigderson 证明图连通性问题不存在对数深度单调电路——即 $\mathsf{st\text{-}CONN} \notin \mathsf{mNC}^1$——的传奇路径。从此，**证明电路下界 $\iff$ 证明通信下界**，Module 2 与 Module 3 彻底合二为一。）

---

## 6. 动手实验：Python 验证两堵物理墙

下面是一段**纯 Python（零第三方依赖）**的短实验脚本，你可以直接复制运行，亲眼看见：① 随着元素幅值 $B$ 增大，6 阶泰勒多项式近似 Softmax Attention 的误差如何爆炸（同时对比“均匀随机输入”与“最坏对抗对齐输入”的天壤之别！）；② 用精确有理数消元与 $\mathbb{F}_2$ 消元算出 `EQ_4`、`DISJ_4`、`GT_4`、`INDEX_4`、`IP_4` 的通信矩阵秩。

```python
import math
import random
from fractions import Fraction


def taylor_exp(x: float, degree: int) -> float:
    total = 1.0
    term = 1.0
    for j in range(1, degree + 1):
        term *= x / j
        total += term
    return total


def attention_random_error(n=64, d=16, B=1.0, degree=6, seed=42):
    rng = random.Random(seed)
    Q = [[rng.uniform(-B, B) for _ in range(d)] for _ in range(n)]
    K = [[rng.uniform(-B, B) for _ in range(d)] for _ in range(n)]
    V = [[rng.uniform(-B, B) for _ in range(d)] for _ in range(n)]
    max_s = max_err = max_ref = 0.0
    for i in range(n):
        scores = [sum(Q[i][t] * K[j][t] for t in range(d)) / d for j in range(n)]
        max_s = max(max_s, max(abs(s) for s in scores))
        s_max = max(scores)
        w_exact = [math.exp(s - s_max) for s in scores]
        d_exact = sum(w_exact)
        w_approx = [taylor_exp(s, degree) for s in scores]
        d_approx = sum(w_approx)
        for t in range(d):
            o_ex = sum(w_exact[j] * V[j][t] for j in range(n)) / d_exact
            o_ap = sum(w_approx[j] * V[j][t] for j in range(n)) / d_approx
            max_err = max(max_err, abs(o_ap - o_ex))
            max_ref = max(max_ref, abs(o_ex))
    return max_err / (max_ref + 1e-12), max_s


def attention_aligned_error(B=1.0, degree=6):
    # 最坏对齐情形：半数键与 q 同向（score = +B^2, v = +1），半数反向（-B^2, v = -1）
    ex_p, ex_n = math.exp(B * B), math.exp(-B * B)
    exact = (ex_p - ex_n) / (ex_p + ex_n)
    ap_p, ap_n = taylor_exp(B * B, degree), taylor_exp(-B * B, degree)
    approx = (ap_p - ap_n) / (ap_p + ap_n)
    return abs(approx - exact), exact, approx


def rank_over_Q(M):
    A = [[Fraction(x) for x in row] for row in M]
    rows, cols = len(A), len(A[0])
    r = 0
    for c in range(cols):
        piv = next((i for i in range(r, rows) if A[i][c] != 0), None)
        if piv is None:
            continue
        A[r], A[piv] = A[piv], A[r]
        inv = 1 / A[r][c]
        A[r] = [v * inv for v in A[r]]
        for i in range(rows):
            if i != r and A[i][c] != 0:
                fac = A[i][c]
                A[i] = [A[i][j] - fac * A[r][j] for j in range(cols)]
        r += 1
    return r


def rank_over_F2(M):
    A = [[x % 2 for x in row] for row in M]
    rows, cols = len(A), len(A[0])
    r = 0
    for c in range(cols):
        piv = next((i for i in range(r, rows) if A[i][c] == 1), None)
        if piv is None:
            continue
        A[r], A[piv] = A[piv], A[r]
        for i in range(rows):
            if i != r and A[i][c] == 1:
                A[i] = [A[i][j] ^ A[r][j] for j in range(cols)]
        r += 1
    return r


if __name__ == "__main__":
    print("=== 实验 1：6 阶泰勒近似 Softmax Attention 误差 ===")
    for B in [0.5, 1.0, 1.5, 2.0, 2.5, 3.0]:
        rel, max_s = attention_random_error(B=B, degree=6)
        adv_err, ex, ap = attention_aligned_error(B=B, degree=6)
        print(
            f"B={B:.1f} (B^2={B*B:4.2f}) | 随机 max|S|={max_s:.2f}, rel={rel:.2e} "
            f"| 对抗 exact={ex:.4f}, approx={ap:.4f}, abs_err={adv_err:.2e}"
        )

    print("\n=== 实验 2：n=4 通信矩阵在 R(Q) 与 F_2 上的精确秩 ===")
    n, N = 4, 16
    matrices = {
        "EQ_4": [[int(x == y) for y in range(N)] for x in range(N)],
        "DISJ_4": [[int((x & y) == 0) for y in range(N)] for x in range(N)],
        "GT_4": [[int(x > y) for y in range(N)] for x in range(N)],
        "INDEX_4": [[(x >> i) & 1 for i in range(n)] for x in range(N)],
        "IP_4": [[bin(x & y).count("1") % 2 for y in range(N)] for x in range(N)],
    }
    for name, M in matrices.items():
        print(f"{name:8s} shape=({len(M):2d},{len(M[0]):2d}) rank_R={rank_over_Q(M):2d} rank_F2={rank_over_F2(M):2d}")
```

典型运行输出如下：

| $B$（$B^2$） | 均匀随机输入 $\max \lvert S \rvert$ | 随机相对误差 | 对抗对齐 exact | 对抗对齐 approx（$g=6$） | 对抗绝对误差 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| $0.5$（$0.25$） | $0.09$ | $9.00 \times 10^{-13}$ | $0.2449$ | $0.2449$ | $1.17 \times 10^{-8}$ |
| $1.0$（$1.00$） | $0.36$ | $1.45 \times 10^{-8}$ | $0.7616$ | $0.7615$ | $1.18 \times 10^{-4}$ |
| $1.5$（$2.25$） | $0.81$ | $4.08 \times 10^{-6}$ | $0.9780$ | $0.9685$ | $9.48 \times 10^{-3}$ |
| $2.0$（$4.00$） | $1.44$ | $1.99 \times 10^{-4}$ | $0.9993$ | $0.9150$ | $8.43 \times 10^{-2}$ |
| $2.5$（$6.25$） | $2.25$ | $3.50 \times 10^{-3}$ | $1.0000$ | $0.7574$ | $2.43 \times 10^{-1}$ |
| $3.0$（$9.00$） | $3.24$ | $2.99 \times 10^{-2}$ | $1.0000$ | $0.5912$ | $4.09 \times 10^{-1}$ |

而通信矩阵秩的精确结果为：`EQ_4`（$16\times 16$）$\operatorname{rank}_{\mathbb{R}} = \operatorname{rank}_{\mathbb{F}_2} = 16$；`DISJ_4`（$16\times 16$）均为 $16$；`GT_4`（$16\times 16$）均为 $15$；`INDEX_4`（$16\times 4$）均为 $4$；以及最戏剧性的 `IP_4`（$16\times 16$）——$\operatorname{rank}_{\mathbb{R}} = 15$，而 $\operatorname{rank}_{\mathbb{F}_2} = 4$！试着把代码里的 `degree=6` 改成奇数 `degree=5`，看看 $B=3.0$ 时负指数项把近似分母拖成负数或零的崩溃奇观。

---

## 7. 分层练习

:::exercise 练习 Q1（归约技术范本 → 2026 反思）：$\mathsf{SETH} \implies$ 3-OV 不存在真正亚三次算法
定义 **3-正交向量问题（$\mathsf{3\text{-}OV}_{N, d}$）**：给定三个各含 $N$ 个布尔向量的列表 $A, B, C \subseteq \{0, 1\}^d$，判定是否存在 $a \in A, b \in B, c \in C$，使得：

$$
\sum_{r=1}^{d} a_r b_r c_r = 0.
$$

作为细粒度归约技术的经典范本练习（条件蕴含本身永久成立 🟢），请用 Split-and-List 归约完整证明：若存在常数 $\varepsilon > 0$ 与 $c > 0$，使得 $\mathsf{3\text{-}OV}_{N, d}$ 存在 $O(N^{3-\varepsilon} d^c)$ 时间算法，则 $\mathsf{SETH}$ 失效。最后补充思考：**2026 年 10–11 月 $\mathsf{SETH}$ 被证伪后，$\mathsf{3\text{-}OV}$ 假设的独立逻辑地位是什么？它与 $\mathsf{2\text{-}OV}$ 假设谁更保守？**

:::hint
模仿第 2.2 节 Williams（2005）归约，把 $n$ 个变量平均拆成**三份** $X_1, X_2, X_3$（每份规模至多 $\lceil n/3 \rceil$），设置 $N = 2^{\lceil n/3 \rceil}$。小心检查补齐三份列表时的“两两已满足全部子句”边界情况，以及稀疏化参数 $\eta$ 的选择。思考部分可利用按位积 $b \odot c$ 把 $\mathsf{3\text{-}OV}$ 拆成 $N$ 次 $\mathsf{2\text{-}OV}$！
:::

:::solution
假设存在常数 $\varepsilon > 0, c > 0$ 与求解 $\mathsf{3\text{-}OV}_{N, d}$ 的 $O(N^{3-\varepsilon} d^c)$ 算法 $\mathcal{A}$。不妨设 $0 < \varepsilon \le 1$（确保 $3 - \varepsilon \ge 2$）。

对任意固定整数 $k \ge 3$ 与含 $n$ 个变量的 $k$-CNF 公式 $\varphi$（先删重与永真子句，处理空公式/空子句）：

1. **稀疏化**：取 $\eta := \varepsilon / 6 > 0$，调用稀疏化引理（见 2.1 节），在 $O(2^{\eta n}\operatorname{poly}(n))$ 时间内得到 $t \le 2^{\eta n}$ 个 $k$-CNF 公式 $\varphi_1, \dots, \varphi_t$，每个含 $n$ 个变量、$m \le C(k, \eta) n$ 条子句。
2. **三等分变量与编码**：固定一个 $\varphi_\ell$（设 $m \ge 1$），将变量划分为三个两两不相交的子集 $X_1, X_2, X_3$，规模均在 $\{\lfloor n/3 \rfloor, \lceil n/3 \rceil\}$ 内，令 $N := 2^{\lceil n/3 \rceil} \le 2 \cdot 2^{n/3}$。对任意部分赋值 $\alpha : X_1 \to \{0, 1\}$、$\beta : X_2 \to \{0, 1\}$、$\gamma : X_3 \to \{0, 1\}$，分别定义向量 $a(\alpha), b(\beta), c(\gamma) \in \{0, 1\}^m$：

$$
a(\alpha)_r := \begin{cases} 0, & \text{若 } \alpha \text{ 满足 } C_r \text{ 中属于 } X_1 \text{ 的至少一个文字}, \\ 1, & \text{否则}, \end{cases}
$$

$b(\beta)_r, c(\gamma)_r$ 对称定义于 $X_2, X_3$。

3. **充要性检验**：因 $a(\alpha)_r, b(\beta)_r, c(\gamma)_r \in \{0, 1\}$，乘积非负，故：

$$
\sum_{r=1}^m a(\alpha)_r b(\beta)_r c(\gamma)_r = 0
\iff \forall r \in [m],\; \bigl(a(\alpha)_r = 0 \lor b(\beta)_r = 0 \lor c(\gamma)_r = 0\bigr)
\iff (\alpha, \beta, \gamma) \text{ 满足 } \varphi_\ell.
$$

4. **规模补齐**：在 $O(N^2 m)$ 时间内分别枚举所有 $(a, b) \in A \times B$、$(b, c) \in B \times C$、$(a, c) \in A \times C$，检查是否已存在某对向量满足对应坐标乘积全为 $0$（例如 $\forall r, a_r b_r = 0$）；若存在，则该对赋值加上 $X_3$ 上任意赋值即满足 $\varphi_\ell$，直接返回 SAT。排除上述情况后，向不足 $N$ 个元素的列表补入哑向量 $\mathbf{1}_m$ 绝不会造出新的三元正交组（例如 $(\mathbf{1}_m, b, c)$ 正交当且仅当 $\forall r, b_r c_r = 0$，已被预先排除！若要求互异集合，同样可追加 $O(\log N)$ 辅助坐标处理）。
5. **时间核算**：单次预检查耗时 $O(N^2 m) = O(2^{2n/3} n)$；调用 $\mathcal{A}$ 耗时：

$$
O(N^{3-\varepsilon} m^c) = O\!\left((2 \cdot 2^{n/3})^{3-\varepsilon} n^c\right) = O\!\left(2^{(1 - \varepsilon/3)n} n^c\right).
$$

因为 $0 < \varepsilon \le 1$，有 $2/3 \le 1 - \varepsilon/3$，故预检查与构造列表（耗时 $O(N m k)$）均被 $O(2^{(1-\varepsilon/3)n} n^c)$ 主导。汇总全部 $t \le 2^{\eta n}$ 个子公式及稀疏化阶段：

$$
T(n) = O\!\left(2^{(\eta + 1 - \varepsilon/3)n} \operatorname{poly}(n)\right) = O\!\left(2^{(1 - \varepsilon/6)n} \operatorname{poly}(n)\right) = O\!\left(2^{(1 - \varepsilon/12)n}\right).
$$

常数 $\delta := \varepsilon / 12 > 0$ 完全独立于 $k$，故 $\lim_{k \to \infty} s_k \le 1 - \varepsilon/12 < 1$，与 $\mathsf{SETH}$ 矛盾！

**2026 年独立逻辑地位反思**：$\mathsf{SETH}$ 被证伪后，上述归约本身依然成立，只是 $\mathsf{3\text{-}OV}$ 假设失去了来自 $\mathsf{SETH}$ 的支撑；由 $\neg\mathsf{SETH}$ 无法推出 $\mathsf{3\text{-}OV}$ 存在真正亚三次算法，故截至 2026.12 **$\mathsf{3\text{-}OV}$ 假设依然独立开放（🟡）**。此外，若 $\mathsf{2\text{-}OV}$ 存在 $O(N^{2-\varepsilon} d^c)$ 算法（不妨设 $0 < \varepsilon \le 1$），则对每个 $c \in C$ 构造按位乘积列表 $B_c := \{b \odot c : b \in B\}$（耗时 $O(Nd)$）并调用一次 $\mathsf{2\text{-}OV}(A, B_c)$，即可在 $N \cdot O(Nd + N^{2-\varepsilon} d^c) = O(N^{3-\varepsilon} d^c)$ 时间内解出 $\mathsf{3\text{-}OV}$！取逆否得：**$\mathsf{3\text{-}OV}$ 假设 $\implies$ $\mathsf{2\text{-}OV}$ 假设**。因此 $\mathsf{2\text{-}OV}$ 假设在逻辑上比 $\mathsf{3\text{-}OV}$ 更弱、更保守（更难被攻破）。
:::
:::

:::exercise 练习 Q2（分析计算）：$B = c'\sqrt{\ln n}$ 时的泰勒阶数与特征维数爆炸
设特征维度 $d = c \ln n$（$c > 0$ 为常数），输入界为 $B = c' \sqrt{\ln n}$（$c' > 0$ 为常数），因此 $x = q_i^\top k_j / d$ 的取值范围可达 $[-M, M]$，其中 $M = B^2 = (c')^2 \ln n$。

1. 证明：对任意常数 $\gamma > 0$，当 $n$ 足够大时，若 $g$ 阶泰勒多项式 $P_g(x) = \sum_{\ell=0}^g \frac{x^\ell}{\ell!}$ 满足 $\sup_{|x| \le M} |e^x - P_g(x)| \le n^{-\gamma}$，则必有 $g + 1 > e M = e(c')^2 \ln n$。（**不仅**证明第 3.2 节误差上界会失败，而是直接证明在 $x = M$ 处的**真实余项**无法达标！）
2. 进一步证明：即便允许把指数矩阵整体缩放 $e^{-M}$（即改为逼近值域在 $(0, 1]$ 的 $e^{x-M}$），只要要求 $|e^0 - e^{-M} P_g(M)| \le 1/2$，也仍然必有 $g > M/2 = \frac{(c')^2}{2}\ln n$。
3. 证明：对于任意 $d = c \ln n$ 与 $g \ge \beta_0 \ln n$（$\beta_0 > 0$ 为常数），多项式特征维数必然爆炸至多项式级：

$$
\binom{d + g}{g} \ge n^{\beta_0 \ln(1 + c/\beta_0)} = n^{\Omega(1)}.
$$

:::hint
第 1 问：取 $x = M$，余项 $> \frac{M^{g+1}}{(g+1)!}$，再证初等阶乘上界 $k! \le e(k+1)(k/e)^k$（积分比较 $\sum_{t=1}^k \ln t \le \int_1^{k+1} \ln u\,du$）。第 2 问：对所有 $0 \le \ell \le g \le M/2$ 用 $M^\ell / \ell! \le (eM/g)^g$ 放大并注意 $2/e < 1$。第 3 问：先证 $\binom{a}{b} \ge (a/b)^b$，再求导说明 $h(g) = g \ln(1 + d/g)$ 关于 $g > 0$ 严格递增。
:::

:::solution
**（1）真实泰勒余项下界：**
在 $x = M > 0$ 处，全部余项均为正，故：

$$
e^M - P_g(M) = \sum_{\ell=g+1}^{\infty} \frac{M^\ell}{\ell!} > \frac{M^{g+1}}{(g+1)!}.
$$

对任意正整数 $k \ge 1$，因为 $\ln u$ 单调递增，积分比较给出：

$$
\ln(k!) = \sum_{t=1}^{k} \ln t \le \int_{1}^{k+1} \ln u\,du = (k+1)\ln(k+1) - k = k\ln\!\left(\frac{k}{e}\right) + k\ln\!\left(1 + \frac{1}{k}\right) + \ln(k+1).
$$

因 $\ln(1 + 1/k) \le 1/k$，有 $k \ln(1 + 1/k) \le 1$，取指数即得 $k! \le e(k+1)(k/e)^k$。代入 $k = g + 1$：

$$
e^M - P_g(M) > \frac{1}{e(g+2)} \left(\frac{eM}{g+1}\right)^{g+1}.
$$

如果 $g + 1 \le eM$，那么 $\left(\frac{eM}{g+1}\right)^{g+1} \ge 1$，从而：

$$
e^M - P_g(M) > \frac{1}{e(g+2)} \ge \frac{1}{e(e(c')^2 \ln n + 1)} = \Omega\!\left(\frac{1}{\ln n}\right),
$$

对任意 $\gamma > 0$ 和足够大的 $n$，这都严格大于 $n^{-\gamma}$！因此必有 $g + 1 > eM = e(c')^2 \ln n$。

**（2）整体缩放 $e^{-M}$ 后的初等下界：**
假设 $0 \le g \le M/2$（且 $M \ge 1$）。若 $g = 0$，则 $e^{-M} P_0(M) = e^{-M} \le (2/e)^{M/2}$。若 $1 \le g \le M/2$，注意函数 $\psi(t) := (eM/t)^t$ 的对数为 $t(1 + \ln M - \ln t)$，其导数为 $\ln(M/t) > 0$（对 $0 < t < M$），故 $\psi(t)$ 在 $(0, M]$ 上严格递增。结合 $\ell! \ge (\ell/e)^\ell$（对 $\ell = 0$ 亦成立，$M^0/0! = 1 \le (eM/g)^g$ 因 $eM/g \ge 2e > 1$），每一项都满足 $M^\ell / \ell! \le (eM/g)^g$，于是：

$$
e^{-M} P_g(M) = \sum_{\ell=0}^{g} e^{-M} \frac{M^\ell}{\ell!}
\le (g + 1) e^{-M} \left(\frac{eM}{g}\right)^g
\le (g + 1) e^{-M} (2e)^{M/2}
= (g + 1) \left(\frac{2}{e}\right)^{M/2}.
$$

因为 $2 < e \approx 2.71828$，所以 $2/e < 1$，而 $M = (c')^2 \ln n \to \infty$、$g + 1 = O(\ln n)$，因此上式趋于 $0$！对所有足够大的 $n$，都有 $e^{-M} P_g(M) < 1/2$，从而 $|1 - e^{-M} P_g(M)| > 1/2$。故必须有 $g > M/2 = \frac{(c')^2}{2}\ln n$。

**（3）特征维数爆炸：**
对任意正整数 $a \ge b \ge 1$，每个 $i \in \{0, \dots, b - 1\}$ 都满足 $\frac{a - i}{b - i} \ge \frac{a}{b}$（交叉相乘即 $ab - bi \ge ab - ai \iff ai \ge bi$，显然成立！），连乘即得：

$$
\binom{a}{b} = \prod_{i=0}^{b-1} \frac{a - i}{b - i} \ge \left(\frac{a}{b}\right)^b.
$$

因此 $\binom{d+g}{g} \ge \left(1 + \frac{d}{g}\right)^g = \exp\!\bigl(g \ln(1 + d/g)\bigr)$。考察函数 $h(t) := t \ln(1 + d/t)$（$t > 0$，固定 $d > 0$）：求导并令 $u := d/t > 0$，得：

$$
h'(t) = \ln(1 + u) - \frac{u}{1 + u} = \int_{0}^{u} \left(\frac{1}{1 + s} - \frac{1}{1 + u}\right) ds > 0.
$$

故 $h(t)$ 严格递增！代入 $g \ge \beta_0 \ln n$ 与 $d = c \ln n$：

$$
\binom{d + g}{g} \ge \exp\!\bigl(h(\beta_0 \ln n)\bigr) = \exp\!\bigl(\beta_0 \ln n \cdot \ln(1 + c/\beta_0)\bigr) = n^{\beta_0 \ln(1 + c/\beta_0)}.
$$

因 $c, \beta_0 > 0$，指数 $\beta_0 \ln(1 + c/\beta_0)$ 是严格大于 $0$ 的常数，即特征维数爆炸至 $n^{\Omega(1)}$！（注：该结论解释了为何多项式特征方法在 $B = \Theta(\sqrt{\ln n})$ 处失效；而真正排除**一切**真正亚二次算法则需要 Alman–Song 的 **$\mathsf{OV}$-条件归约下界（🟡）**。）
:::
:::

:::exercise 练习 Q3（基础）：构造 $\mathsf{DISJ}_n$ 的显式愚弄集
不使用矩阵秩定理，直接为 $\mathsf{DISJ}_n$ 构造一个大小为 $2^n$ 的显式愚弄集 $F$，严格验证每个交叉项的正确性，并据此证明 $D(\mathsf{DISJ}_n) \ge n$（以及在双方均知输出且 $n \ge 1$ 时 $D(\mathsf{DISJ}_n) = n + 1$）。

:::hint
把输入 $x, y \in \{0, 1\}^n$ 看作 $[n]$ 的子集 $S, T \subseteq [n]$，考虑补集配对 $(S, \bar{S})$，其中 $\bar{S} = [n] \setminus S$。
:::

:::solution
将 $\{0, 1\}^n$ 与幂集 $2^{[n]}$ 一一对应，定义集合：

$$
F := \bigl\{(S, \bar{S}) : S \subseteq [n]\bigr\}, \qquad \text{其中 } \bar{S} := [n] \setminus S.
$$

逐条验证愚弄集定义（目标值 $z = 1$）：

1. **规模**：$[n]$ 共有 $2^n$ 个不同子集，且不同 $S$ 对应的第一个分量各不相同，故 $|F| = 2^n$。
2. **对角项全为 $1$**：对任意 $S \subseteq [n]$，显然 $S \cap \bar{S} = \emptyset$，故 $\mathsf{DISJ}_n(S, \bar{S}) = 1$。
3. **交叉项至少有一处为 $0$**：任取两个不同的集合对 $(S, \bar{S}) \neq (T, \bar{T})$，即 $S \neq T$。既然 $S \neq T$，就不可能同时成立 $S \subseteq T$ 与 $T \subseteq S$，必属以下两种情况之一：
   - **情况 A（$S \not\subseteq T$）**：存在元素 $u \in S$ 且 $u \notin T$。因为 $u \notin T$，所以 $u \in \bar{T}$，从而 $u \in S \cap \bar{T} \neq \emptyset$，故 $\mathsf{DISJ}_n(S, \bar{T}) = 0 \neq 1$。
   - **情况 B（$T \not\subseteq S$）**：对称地存在 $v \in T \setminus S = T \cap \bar{S} \neq \emptyset$，故 $\mathsf{DISJ}_n(T, \bar{S}) = 0 \neq 1$。
   （特别留意：若 $S \subsetneq T$，则 $S \cap \bar{T} = \emptyset$ 使 $\mathsf{DISJ}_n(S, \bar{T}) = 1$，但另一个交叉项 $\mathsf{DISJ}_n(T, \bar{S}) = 0$——这正说明了为什么愚弄集定义只要求“**至少一个**交叉项破坏单色性”即可！）

由矩形划分引理与愚弄集下界（见 4.2 节），$F$ 中 $2^n$ 个元素必须落入 $2^n$ 个不同的 $1$-单色矩形，故 $\chi(M_{\mathsf{DISJ}_n}) \ge 2^n$，因此 $D(\mathsf{DISJ}_n) \ge \lceil \log_2 2^n \rceil = n$。

当 $n \ge 1$ 且双方均需知晓输出时，注意输入 $([n], [n])$ 满足 $[n] \cap [n] = [n] \neq \emptyset$，即 $\mathsf{DISJ}_n([n], [n]) = 0$，它无法放进任何一个 $1$-单色矩形，因此至少还需 $1$ 个 $0$-单色矩形。故 $\chi(M_{\mathsf{DISJ}_n}) \ge 2^n + 1 \implies D(\mathsf{DISJ}_n) \ge \lceil \log_2(2^n + 1) \rceil = n + 1$。而 Alice 发送 $S$（$n$ 比特）、Bob 回传判定比特（$1$ 比特）正好达成上界 $n + 1$，因此 $D(\mathsf{DISJ}_n) = n + 1$。
:::
:::

:::exercise 练习 Q4（AI 映射）：$o(n)$ 比特压缩 KV-Cache 的错误率下界
假设某流式 KV-Cache 压缩器按顺序读取 $n$ 个键值对 $(1, v_1), \dots, (n, v_n)$（其中 $v_j \in \{0, 1\}$），输出一份至多 $s(n) = o(n)$ 比特的压缩状态 $M$；随后接收任意查询 $(q, b) \in [n] \times \{0, 1\}$，仅凭 $(M, q, b)$ 判定“第 $q$ 个值是否等于 $b$”（即输出 $\mathbf{1}[v_q = b]$）。

用 $\mathsf{INDEX}_n$ 单向随机化下界定理（见 4.4 节）严格证明：在最坏输入分布下，该压缩器的错误率 $\delta(n)$ 满足：

$$
\delta(n) \ge \frac{1}{2} - \sqrt{\frac{\ln 2}{2} \cdot \frac{s(n)}{n}} = \frac{1}{2} - o(1).
$$

（换言之，只要记忆预算为 $o(n)$，错误率必然逼近盲猜的 $50\%$！）

:::hint
先通过把 $b$ 固定为 $1$ 将任务归约自 $\mathsf{INDEX}_n$；若 $\delta(n) > 1/2$ 结论平凡成立；若 $\delta(n) \le 1/2$，套用 $\mathsf{INDEX}_n$ 单向随机化下界定理得到 $s(n) \ge (1 - h_2(\delta(n))) n$，再把 $1 - h_2(\frac{1}{2} - \gamma)$ 做泰勒展开证明精确不等式 $1 - h_2(\frac{1}{2} - \gamma) \ge \frac{2}{\ln 2}\gamma^2$（每一项系数都非负！）。
:::

:::solution
**第 1 步：归约自 $\mathsf{INDEX}_n$。**
设压缩器在 $(v, q, b)$ 处于某最坏分布下错误率为 $\delta(n)$。事实上，我们直接取均匀分布 $V = (v_1, \dots, v_n) \sim \mathrm{Unif}(\{0, 1\}^n)$、$Q \sim \mathrm{Unif}([n])$（两者独立）并固定查询目标 $b = 1$！此时 $\mathbf{1}[v_Q = 1] = v_Q = \mathsf{INDEX}_n(V, Q)$。让 Alice 将 $(1, v_1), \dots, (n, v_n)$ 喂给压缩器，把状态 $M$（补齐至恰好 $s(n)$ 比特）单向发给 Bob；Bob 用 $(M, Q, 1)$ 查询输出 $\hat{v}_Q$。记此分布上的平均错误率为 $\bar{\delta}(n) := \Pr[\hat{v}_Q \neq v_Q]$；最坏分布（或最坏输入）下的错误率满足 $\delta(n) \ge \bar{\delta}(n)$。

（注意：$\mathsf{INDEX}_n$ 单向随机化下界定理的证明事实上只需要**分布平均错误率** $\bar{p} \le \bar{\delta}(n)$！）

**第 2 步：套用熵界。**
若 $\bar{\delta}(n) \ge 1/2$，则 $\delta(n) \ge 1/2 \ge \frac{1}{2} - \sqrt{\frac{\ln 2}{2} \cdot \frac{s(n)}{n}}$ 平凡成立。下面设 $0 \le \bar{\delta}(n) < 1/2$。直接应用 $\mathsf{INDEX}_n$ 单向随机化下界定理证明中的第 1–3 步（固定内部随机比特后有 $\frac{1}{n}\sum_{q=1}^n p_q \le \bar{\delta}(n) < 1/2$）：

$$
s(n) \ge \bigl(1 - h_2(\bar{\delta}(n))\bigr) n.
$$

**第 3 步：精确二次下界 $1 - h_2(\frac{1}{2} - \gamma) \ge \frac{2}{\ln 2}\gamma^2$。**
令 $\gamma := \frac{1}{2} - \bar{\delta}(n) \in (0, 1/2]$，则 $2\gamma \in (0, 1]$，展开二元熵（用 $\ln(1 \pm t) = \pm t - \frac{t^2}{2} \pm \frac{t^3}{3} - \cdots$ 对 $|t| < 1$ 收敛）：

$$
\begin{aligned}
1 - h_2\!\left(\frac{1}{2} - \gamma\right)
&= \frac{1}{2}\log_2(1 - 2\gamma) + \frac{1}{2}\log_2(1 + 2\gamma) + \gamma\log_2\!\left(\frac{1 + 2\gamma}{1 - 2\gamma}\right) \\
&= \frac{1}{2\ln 2}\bigl[\ln(1 - 2\gamma) + \ln(1 + 2\gamma)\bigr] + \frac{\gamma}{\ln 2}\bigl[\ln(1 + 2\gamma) - \ln(1 - 2\gamma)\bigr].
\end{aligned}
$$

逐项合并幂级数（奇次项在第一括号抵消，偶次项在第二括号抵消）：

- $\frac{1}{2}[\ln(1 - t) + \ln(1 + t)] = -\sum_{k=1}^{\infty} \frac{t^{2k}}{2k}$；
- $\frac{t}{2}[\ln(1 + t) - \ln(1 - t)] = t \sum_{k=1}^{\infty} \frac{t^{2k-1}}{2k - 1} = \sum_{k=1}^{\infty} \frac{t^{2k}}{2k - 1}$。

两式相加（代入 $t = 2\gamma$）：

$$
1 - h_2\!\left(\frac{1}{2} - \gamma\right) = \frac{1}{\ln 2} \sum_{k=1}^{\infty} \left(\frac{1}{2k - 1} - \frac{1}{2k}\right) (2\gamma)^{2k} = \frac{1}{\ln 2} \sum_{k=1}^{\infty} \frac{(2\gamma)^{2k}}{2k(2k - 1)}.
$$

（由连续性，该等式在端点 $2\gamma = 1$ 时亦成立。）每一项均严格非负，仅保留 $k = 1$ 首项即得：

$$
1 - h_2\!\left(\frac{1}{2} - \gamma\right) \ge \frac{(2\gamma)^2}{2 \ln 2} = \frac{2}{\ln 2} \gamma^2.
$$

**第 4 步：解出错误率下界。**
联立第 2、3 步：

$$
s(n) \ge \frac{2}{\ln 2} \gamma^2 n \implies \gamma = \frac{1}{2} - \bar{\delta}(n) \le \sqrt{\frac{\ln 2}{2} \cdot \frac{s(n)}{n}}.
$$

移项即得：

$$
\delta(n) \ge \bar{\delta}(n) \ge \frac{1}{2} - \sqrt{\frac{\ln 2}{2} \cdot \frac{s(n)}{n}}.
$$

当 $s(n) = o(n)$ 时，$\frac{s(n)}{n} \to 0$，于是 $\delta(n) \ge \frac{1}{2} - o(1)$——即对任何常数 $\varepsilon > 0$，充分大的 $n$ 下错误率必定高于 $\frac{1}{2} - \varepsilon$！（注意：若将查询改为“任意 $k$ 比特值是否匹配目标”，甚至可以把下界加强到 $\Omega(n k)$。）
:::
:::

:::exercise 练习 Q5（基础巩固）：$\mathsf{GREATER\text{-}THAN}$ 的确定性通信下界
定义比较函数 $\mathsf{GT}_n : \{0, \dots, 2^n - 1\} \times \{0, \dots, 2^n - 1\} \to \{0, 1\}$ 为 $\mathsf{GT}_n(x, y) := \mathbf{1}[x > y]$。证明 $D(\mathsf{GT}_n) \ge n$（以及双方均知输出且 $n \ge 1$ 时 $D(\mathsf{GT}_n) = n + 1$），并用矩阵秩定理再做一次交叉验证。

:::hint
找值 $z = 0$ 的对角线愚弄集；交叉验证时，把 $M_{\mathsf{GT}_n}$ 写成按 $0, 1, \dots, 2^n - 1$ 排序的矩阵，观察它是严格下三角矩阵。
:::

:::solution
**方法一（愚弄集）：**
选取对角线集合 $F := \{(x, x) : x \in \{0, 1, \dots, 2^n - 1\}\}$，目标值为 $z = 0$。

1. **规模**：$|F| = 2^n$。
2. **对角项**：对每个 $x$，有 $x \not> x$，故 $\mathsf{GT}_n(x, x) = 0$。
3. **交叉项**：任取两个不同元素 $x \neq y$。由于整数集满足全序律（Trichotomy），要么 $x > y$（此时 $\mathsf{GT}_n(x, y) = 1 \neq 0$），要么 $y > x$（此时 $\mathsf{GT}_n(y, x) = 1 \neq 0$）。故至少有一个交叉项不等于 $0$！

由愚弄集下界（见 4.2 节）得 $\chi(M_{\mathsf{GT}_n}) \ge 2^n$，从而 $D(\mathsf{GT}_n) \ge \lceil \log_2 2^n \rceil = n$。当 $n \ge 1$ 时，元素 $(1, 0)$ 满足 $\mathsf{GT}_n(1, 0) = 1$，无法进入任何 $0$-单色矩形，故 $\chi(M_{\mathsf{GT}_n}) \ge 2^n + 1 \implies D(\mathsf{GT}_n) \ge n + 1$。上界由“Alice 发送 $n$ 比特 $x$，Bob 回传 $1$ 比特 $\mathbf{1}[x > y]$”达成，故 $D(\mathsf{GT}_n) = n + 1$。

**方法二（矩阵秩交叉验证）：**
按升序 $0, 1, \dots, 2^n - 1$ 排列行和列，$M_{\mathsf{GT}_n}$ 是一个主对角线及其上方全为 $0$、主对角线下方全为 $1$ 的 $2^n \times 2^n$ 矩阵。删去全零的第 $0$ 行和全零的第 $2^n - 1$ 列后，剩下的 $(2^n - 1) \times (2^n - 1)$ 子阵恰好是**主对角线全为 $1$ 的下三角矩阵**！它的行列式为 $1$（在任意域 $\mathbb{F}$ 上均非零），故 $\operatorname{rank}_{\mathbb{F}}(M_{\mathsf{GT}_n}) = 2^n - 1$。由矩阵秩下界定理（见 4.3 节）直接给出（对 $n \ge 1$）：

$$
D(\mathsf{GT}_n) \ge \bigl\lceil \log_2\bigl((2^n - 1) + 1\bigr) \bigr\rceil = n
$$

（注：虽然秩下界这里只卡到 $n$、略逊愚弄集给出的 $n + 1$，但两者都能一眼锁死线性复杂度。顺便一提，如果放开随机化，Alice 与 Bob 可以用类似“带噪声二分查找”的协议在 $O(\log n)$ 比特内解出 $\mathsf{GT}_n$——你可以课后自己想想这怎么做！）
:::
:::

:::exercise 练习 Q6（2026 核心逻辑检验）：$\neg\mathsf{ETH} \implies \neg\mathsf{SETH}$，但 $\neg\mathsf{SETH} \;\not\!\!\implies \neg\mathsf{OV}$
假设存在一个确定性亚指数时间算法 $\mathcal{B}$，对任意含 $N$ 个变量的 $3\text{-CNF}$ 公式均可在 $2^{o(N)}$ 时间内判定其可满足性。

1. **严格证明 $\neg\mathsf{ETH} \implies \neg\mathsf{SETH}$**：结合 IPZ 稀疏化引理（见 2.1 节），完整写出从 $k\text{-CNF}$ 到 $3\text{-CNF}$ 的子句拆分替换（并严格证明其**双方向可满足等价性**），处理所有边界情形（空子句、空公式、宽度 $w \le 3$ 的子句、以及 $2^{o(N)}$ 的量词定义），证明对一切固定整数 $k \ge 3$ 均有 $s_k = 0$，从而 $\mathsf{SETH}$ 不成立。
2. **严格辨析为何无法由此推出 $\mathsf{OV}_{N, d} \in O(N^{2-\varepsilon})$**：请分别给出①命题逻辑论证（针对 Williams 2005 归约的方向）；② Tseitin 编码的变量膨胀计算；③ 为什么无法把 $\mathsf{OV}_{N, d}$ 压缩为仅含 $n = 2\log_2 N$ 个变量的 $3\text{-CNF}$（提示：比较公式总数与输入总数）。

:::hint
第 1 问：设 $\mathcal{B}$ 运行时间为 $O(2^{\alpha(N) N})$ 且 $\lim_{N \to \infty} \alpha(N) = 0$。对任意 $\varepsilon \in (0, 1)$ 与固定 $k \ge 3$，先取 $\eta = \varepsilon/2$ 稀疏化，再把宽度 $w \ge 4$ 的子句拆分并验证当所有原文字均为假时辅助变量链必然推出矛盾，反之任一原文字 $l_j = 1$ 时显式给出 $z_1, \dots, z_{w-3}$ 的赋值！第 2 问：注意 $n = 2\log_2 N$ 个变量上最多只有 $(2n)^3 = O(\log^3 N)$ 个不同的 $3$-文字子句！
:::

:::solution
**第 1 问：严格证明 $\forall k \ge 3,\; s_k = 0$（从而 $\neg\mathsf{SETH}$）**

先精确展开假设：$\mathcal{B}$ 在 $N$ 变量 $3\text{-CNF}$ 上的运行时间满足 $T_{\mathcal{B}}(N) \le c_0 \cdot 2^{\alpha(N) N}$（其中 $c_0 > 0$ 为常数，且 $\lim_{N \to \infty} \alpha(N) = 0$）。对于任意常数 $\delta > 0$，必存在阈值 $N_0(\delta)$，使得对一切 $N \ge N_0(\delta)$ 有 $\alpha(N) \le \delta$；而对有限个 $N < N_0(\delta)$，运行时间受常数 $C_0(\delta) := \max_{N < N_0(\delta)} T_{\mathcal{B}}(N)$ 控制。故对一切 $N \ge 1$ 均有：

$$
T_{\mathcal{B}}(N) \le \max(c_0, C_0(\delta)) \cdot 2^{\delta N} = O_\delta(2^{\delta N}).
$$

现任取固定整数 $k \ge 3$ 与任意常数 $\varepsilon \in (0, 1)$。我们构造判定 $n$ 变量 $k\text{-CNF}$ 公式 $\varphi$ 的确定性算法：

1. **预处理**：在 $\operatorname{poly}(n)$ 时间内删除重复子句与永真子句（同时含某变量的正负文字）。若出现空子句则返回 UNSAT；若子句为空集则返回 SAT。
2. **IPZ 稀疏化**：取 $\eta := \varepsilon / 2 > 0$，调用稀疏化引理（见 2.1 节）。在 $O(2^{(\varepsilon/2)n}\operatorname{poly}(n))$ 时间内得到 $t \le 2^{(\varepsilon/2)n}$ 个 $k\text{-CNF}$ 公式 $\varphi_1, \dots, \varphi_t$，每个含 $n$ 个变量、至多 $m_\ell \le C(k, \varepsilon/2) n$ 条子句，且 $\varphi$ 可满足当且仅当存在 $\ell \in [t]$ 使 $\varphi_\ell$ 可满足。
3. **子句宽度拆分（严格等价性验证）**：固定某个 $\varphi_\ell$。若某条子句宽度 $w \le 3$（含单文字、双文字、三文字子句），原样保留；若某条子句宽度 $w \ge 4$，写成 $C = (l_1 \lor l_2 \lor \cdots \lor l_w)$，引入 $w - 3$ 个全新的辅助变量 $z_1, \dots, z_{w-3}$（不同子句使用互不相同的辅助变量），替换成 $w - 2$ 条宽度恰好为 $3$ 的子句：

$$
C' := (l_1 \lor l_2 \lor z_1) \land (\neg z_1 \lor l_3 \lor z_2) \land \cdots \land (\neg z_{w-4} \lor l_{w-2} \lor z_{w-3}) \land (\neg z_{w-3} \lor l_{w-1} \lor l_w).
$$

检验双向等价性（对任意原变量赋值 $\sigma$）：

- **（$\Leftarrow$）若存在 $z$ 使 $(\sigma, z)$ 满足 $C'$，则 $\sigma$ 必满足 $C$**：反证，假设 $\sigma$ 把 $l_1, \dots, l_w$ 全赋为 $0$。则第 1 条子句 $(0 \lor 0 \lor z_1)$ 迫使 $z_1 = 1$；依归纳，若 $z_{r-1} = 1$，则第 $r$ 条子句 $(\neg 1 \lor 0 \lor z_r)$ 迫使 $z_r = 1$（$2 \le r \le w - 3$）；最终 $z_{w-3} = 1$，导致最后一条子句 $(\neg 1 \lor 0 \lor 0) = 0$，矛盾！
- **（$\Rightarrow$）若 $\sigma$ 满足 $C$，则存在 $z$ 使 $(\sigma, z)$ 满足 $C'$**：取使 $\sigma(l_j) = 1$ 成立的某个下标 $j \in \{1, \dots, w\}$，按三种情形显式赋值：
  - 若 $j \in \{1, 2\}$：令 $z_1 = \cdots = z_{w-3} = 0$。第 1 条由 $l_j = 1$ 满足；其余各条均含 $\neg z_{r-1} = 1$ 而满足。
  - 若 $j \in \{w - 1, w\}$：令 $z_1 = \cdots = z_{w-3} = 1$。最后一条由 $l_j = 1$ 满足；此前各条均含 $z_r = 1$ 而满足。
  - 若 $3 \le j \le w - 2$：令 $z_1 = \cdots = z_{j-2} = 1$ 且 $z_{j-1} = \cdots = z_{w-3} = 0$。前 $j - 2$ 条均含 $z_r = 1$；第 $j - 1$ 条 $(\neg z_{j-2} \lor l_j \lor z_{j-1})$ 由 $l_j = 1$ 满足；第 $j$ 条及以后（包括最后一条）均含 $\neg z_{r-1} = 1$（因 $r - 1 \ge j - 1$）而满足！

由于各子句辅助变量互不相交，合并得到与 $\varphi_\ell$ 等可满足的 $3\text{-CNF}$ 公式 $\psi_\ell$，构建耗时 $\operatorname{poly}(n)$。

4. **变量数上界与时间核算**：每条子句至多引入 $k - 3$ 个新变量，故 $\psi_\ell$ 的变量数为：

$$
N_\ell \le n + (k - 3) C(k, \varepsilon/2) n =: K_{k, \varepsilon} n,
$$

其中 $K_{k, \varepsilon} \ge 1$ 不依赖 $n$。选取 $\delta := \frac{\varepsilon}{4 K_{k, \varepsilon}} > 0$，调用 $\mathcal{B}(\psi_\ell)$ 的单次耗时为 $O_{k,\varepsilon}(2^{\delta N_\ell}) = O_{k,\varepsilon}(2^{(\varepsilon/4)n})$。汇总稀疏化与全部 $t \le 2^{(\varepsilon/2)n}$ 个子公式：

$$
T(n) = O_{k,\varepsilon}\!\left(2^{(\varepsilon/2)n} \operatorname{poly}(n)\right) + 2^{(\varepsilon/2)n} \cdot O_{k,\varepsilon}\!\left(\operatorname{poly}(n) + 2^{(\varepsilon/4)n}\right) = O_{k,\varepsilon}\!\left(2^{(3\varepsilon/4)n}\operatorname{poly}(n)\right) = O_{k,\varepsilon}\!\left(2^{\varepsilon n}\right).
$$

因对每个固定 $k \ge 3$ 和每个 $\varepsilon \in (0, 1)$ 上式皆成立，故 $s_k = \inf\{\delta > 0 : k\text{-SAT} \in O(2^{\delta n})\} = 0$。于是 $\lim_{k \to \infty} s_k = 0 \neq 1$，$\mathsf{SETH}$ 被彻底推翻！

（细微补注：常数 $K_{k, \varepsilon}$ 依赖 $k$ 与 $\varepsilon$，因此本证明直接否定 $\mathsf{SETH}$ 的定义——甚至对任意固定 $\varepsilon = 0.9999$ 都有 $\forall k, k\text{-SAT} \in O_k(2^{(1-\varepsilon)n})$——而无需假定一个不依赖 $k$ 的统一算法常数。）

**第 2 问：为什么推不出 $\mathsf{OV}_{N, d} \in O(N^{2-\varepsilon})$？**

1. **命题逻辑障碍（否定前件谬误）**：Williams（2005）定理是单向蕴含：$\bigl(\exists \varepsilon > 0,\; \mathsf{OV}_{N, d} \in O(N^{2-\varepsilon} \operatorname{poly}(d))\bigr) \implies \neg\mathsf{SETH}$，即等价逆否式 $\mathsf{SETH} \implies \mathsf{OV}\text{-Hardness}$。在 $A \implies B$ 中，已知前提 $A$（$\mathsf{SETH}$）为假，逻辑上对结论 $B$（$\mathsf{OV}$ 不存在真正亚二次算法）不产生任何约束！
2. **Tseitin 编码的变量膨胀障碍**：尝试反方向归约——把 $\mathsf{OV}_{N, d}$ 实例 $(A, B)$ 编码为电路“输入索引 $u, v \in [N]$，读取向量 $a_u, b_v \in \{0, 1\}^d$，判定 $\sum_{r=1}^d a_{u,r} b_{v,r} = 0$”，再用 Tseitin 变换转为等价 $3\text{-CNF}$。该电路必须硬编码 $A, B$ 的全部 $2Nd$ 个输入比特，故电路规模及产生的 $3\text{-CNF}$ 变量数至少为 $n' = \Omega(Nd)$。将 $n'$ 代入 $2^{o(n')}$ 算法，得到耗时 $2^{o(Nd)}$——对任意非退化增长函数，这都远大于朴素双重循环的 $O(N^2 d)$（例如若 $d = \log^2 N$ 且算法时间为 $2^{n'/\sqrt{\log n'}}$，则耗时为 $2^{\Omega(N \log^{3/2} N)}$，是指数级惨败！）。
3. **无辅助变量压缩的计数障碍**：若试图绕开辅助变量，把输入列表 $B$（或其代表的谓词 $f_B(u) := \exists b \in B : \langle a_u, b \rangle = 0$）压缩成**仅含 $n = O(\log N)$ 个变量**的 $3\text{-CNF}$ 公式再交给 $\mathcal{B}$ 判定，我们来数个数！在 $n = c\log_2 N$ 个布尔变量上，不同的文字有 $2n$ 个，不同的至多 $3$-文字子句总数不超过 $1 + 2n + (2n)^2 + (2n)^3 = O(n^3)$ 条。因此，**所有互不相同的 $n$ 变量 $3\text{-CNF}$ 公式总数**至多为：

$$
2^{O(n^3)} = 2^{O(\log^3 N)}.
$$

另一方面，哪怕只取 $d = 2m$（$m := \lceil \log_2 N \rceil$），为每个 $i \in [N]$ 构造平衡向量 $u_i := (\operatorname{bin}(i-1), \overline{\operatorname{bin}(i-1)}) \in \{0, 1\}^{2m}$ 及互补向量 $\bar{u}_i := \mathbf{1}_d - u_i$（其中 $\operatorname{bin}(i-1)$ 为 $m$ 位二进制编码，$\overline{\operatorname{bin}(i-1)}$ 为逐位取反），则每个 $u_i, \bar{u}_i$ 恰好含 $m \ge 1$ 个 $1$，从而 $\langle u_i, \bar{u}_j \rangle = 0 \iff u_i = u_j \iff i = j$，且与全一向量 $\mathbf{1}_d$ 的内积恒 $\ge m \ge 1$。对任意子集 $S \subseteq [N]$，构造列表 $B_S := \{\bar{u}_i : i \in S\}$（其余位置补 $\mathbf{1}_d$ 至规模 $N$），并测试单元素列表 $A_{\{i\}} := \{u_i\}$（其余位置补 $\mathbf{1}_d$）：

$$
\mathsf{OV}(A_{\{i\}}, B_S) = 1 \iff i \in S.
$$

这给出了 $2^N$ 个在测试族 $\{A_{\{i\}}\}_{i \in [N]}$ 上两两可区分的布尔函数 $f_S(i) := \mathbf{1}[i \in S]$！因 $2^N \gg 2^{O(\log^3 N)}$，**任何把 $\mathsf{OV}$ 实例的数据表 $B$ 无损编码为 $O(\log N)$ 变量 $3\text{-CNF}$ 的方案在信息论上都绝对不可能**（当然，归约也不可能在 $o(N^2)$ 时间内自己先把答案算出来再吐出一个常数 SAT/UNSAT 公式；而改用宽度 $k = \Theta(\log N)$ 的变宽 CNF，又会使 IPZ 稀疏化常数 $C(k, \varepsilon)$ 随 $k$ 爆炸，同样无法调用固定 $k$ 的亚指数算法）。

综上，**$\mathsf{OV}$ 假设截至 2026 年 12 月依然严格独立开放（🟡）**。
:::
:::
