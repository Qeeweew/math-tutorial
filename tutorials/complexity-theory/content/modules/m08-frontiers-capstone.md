在前八个模块中，我们沿着“经典图灵机与归约（M0–M1）→ 并行电路、通信与显存瓶颈（M2–M3）→ 随机、计数与交互监督（M4–M5）→ 平均情况、密码学、压缩与证明障碍（M6–M7）”的主干，几乎走完了现代计算复杂性理论在 AI 时代的核心版图。这最后一章做两件事：**补齐两大前沿拼图**（量子计算 $\mathsf{BQP}$ 的精确边界与 2026 结构化格银河系量子算法，以及多智能体博弈均衡的 $\mathsf{PPAD}$ 墙与无悔学习出路），然后**完成全课程九大模块在 2026 年 12 月的大合龙**——按四级确定性标尺（🟢 经典定论 / 🔵 2026 多方验证与初等简化 / 🟣 Lean 4 形式化审校中 / 🟡 严格开放）厘清哪些历史高墙已被撬动、哪些堡垒依然坚固，并给出四大硬核毕业 Capstone 路线（含 2026 前沿证明拆解与 Lean 4 规范审计）。

---

## 1. 量子复杂性全景定位：从线性代数到包含链

讨论量子计算不需要先修整学期量子力学。从计算复杂性的视角看，量子电路无非是把经典随机电路里的“非负概率向量 + 随机矩阵（$L_1$ 范数守恒）”替换成“复数振幅向量 + 酉矩阵（$L_2$ 范数守恒）”。多出来的那一丁点自由度——**负振幅与复相位引起的相消干涉（destructive interference）**——正是全部量子加速与全部模拟困难的来源。

### 1.1 最小量子计算模型

:::definition 量子比特、态空间、酉演化与 Born 规则
1. **量子比特（Qubit）**：一个二能级量子系统的纯态是二维复向量空间 $\mathbb{C}^2$ 中的单位向量：
$$
|\psi\rangle = \alpha |0\rangle + \beta |1\rangle, \qquad \alpha, \beta \in \mathbb{C}, \qquad |\alpha|^2 + |\beta|^2 = 1.
$$
   这里 $|0\rangle = \binom{1}{0}$ 与 $|1\rangle = \binom{0}{1}$ 称为**计算基（computational basis）**。
2. **$n$ 比特态空间**：由 $n$ 个量子比特组成的系统生活在张量积空间 $(\mathbb{C}^2)^{\otimes n} \cong \mathbb{C}^{2^n}$ 中，其标准正交基为 $\{|x\rangle : x \in \{0,1\}^n\}$。任意纯态可写为 $|\psi\rangle = \sum_{x \in \{0,1\}^n} \alpha_x |x\rangle$，满足归一化条件 $\sum_x |\alpha_x|^2 = 1$。向量内积定义为 $\langle \phi | \psi \rangle = \sum_x \phi_x^* \psi_x$，欧氏范数为 $\||\psi\rangle\| = \sqrt{\langle \psi | \psi \rangle}$。
3. **酉变换（Unitary Evolution）**：不含测量的封闭量子演化是一个线性算子 $U : \mathbb{C}^{2^n} \to \mathbb{C}^{2^n}$，满足 $U^\dagger U = U U^\dagger = I$（其中 $U^\dagger = (U^*)^\top$ 为共轭转置）。酉矩阵严格保持内积与欧氏范数：$\|U|\psi\rangle\| = \||\psi\rangle\|$，因此始终把单位向量映到单位向量，且天然可逆。
4. **测量（Born 规则）**：在计算基下对 $|\psi\rangle$ 执行测量，观测到经典比特串 $x \in \{0,1\}^n$ 的概率为
$$
\Pr[\text{outcome} = x] = |\langle x | \psi \rangle|^2 = |\alpha_x|^2.
$$
   由归一化条件可知 $\sum_x |\alpha_x|^2 = 1$，构成合法概率分布。若仅测量第 $1$ 个比特，则观测到 $1$ 的概率等于所有首比特为 $1$ 的基态概率之和：$\sum_{y : y_1 = 1} |\langle y | \psi \rangle|^2$。
5. **量子电路与通用门集**：一个规模为 $T$ 的量子电路由 $T$ 个局部量子门 $U_1, \dots, U_T$ 依次作用在 $m$ 个量子比特上（每个门仅作用于常数个比特，其余比特乘以恒等矩阵 $I$）。典型有限通用门集包括 $\{H, T_{\pi/4}, \mathrm{CNOT}\}$（其中 $H = \frac{1}{\sqrt{2}}\begin{pmatrix}1 & 1 \\ 1 & -1\end{pmatrix}$ 为 Hadamard 门，$T_{\pi/4} = \mathrm{diag}(1, e^{i\pi/4})$），以及实数通用门集 $\{H, X, \mathrm{CCNOT}\}$（其中 $X = \begin{pmatrix}0 & 1\\ 1 & 0\end{pmatrix}$ 为非门，$\mathrm{CCNOT}$ 为 Toffoli 门）。
:::

:::warning 经典概率向量 vs 量子振幅向量
为什么经典随机算法难以直接模拟量子电路？经典概率状态 $p \in \mathbb{R}_{\ge 0}^{2^n}$ 只有**相长叠加**，所有路径权重都非负；而量子状态 $\alpha \in \mathbb{C}^{2^n}$ 允许不同计算路径携带相反符号或不同相位。两条到达错误答案的路径可以**精确抵消为零**，把概率质量集中到正确答案上。
:::

### 1.2 严格定义 $\mathsf{BQP}$ 与包含关系链

正如 $\mathsf{BPP}$ 刻画经典计算机借助随机性可高效解决的问题，**$\mathsf{BQP}$（Bounded-Error Quantum Polynomial Time）** 刻画量子计算机在多项式时间内、以有界错误率可解决的判定问题。

:::definition 复杂性类 $\mathsf{BQP}$
语言 $L \subseteq \{0,1\}^*$ 属于 $\mathsf{BQP}$，当且仅当存在一个多项式时间图灵机，给定输入长度 $n$ 能输出一个规模为 $T(n) = \mathrm{poly}(n)$ 的量子电路 $C_n$（作用在 $n + a(n)$ 个量子比特上，$a(n) = \mathrm{poly}(n)$ 为辅助比特数，电路门取自某个固定有限通用门集，如 $\{H, T_{\pi/4}, \mathrm{CNOT}\}$），使得对任意输入 $x \in \{0,1\}^n$，将初始态设为 $|x, 0^{a(n)}\rangle$、执行 $C_n$ 并测量第 $1$ 个比特时：
- 若 $x \in L$，测得 $1$ 的概率 $p_{\mathrm{acc}}(x) \ge \frac{2}{3}$；
- 若 $x \notin L$，测得 $1$ 的概率 $p_{\mathrm{acc}}(x) \le \frac{1}{3}$。

（与 M4 的 $\mathsf{BPP}$ 完全一样，通过独立重复 $O(k)$ 次并取多数表决，可将错误率从 $1/3$ 指数放大至 $2^{-k}$；同时，由 Solovay–Kitaev 定理，任意固定有限通用门集之间相互逼近至算子范数误差 $\varepsilon$ 仅需 $O(\mathrm{polylog}(1/\varepsilon))$ 倍门数开销，因此 $\mathsf{BQP}$ 的定义对有限通用门集的选择不敏感。要求电路由多项式时间图灵机生成称为**均匀性（uniformity）**，防止像 $\mathsf{P/poly}$ 那样在电路里偷藏不可计算建议位。）
:::

下面的定理把 $\mathsf{BQP}$ 精确锚定在经典复杂性层级中。

:::theorem $\mathsf{BQP}$ 的经典上下界包含链
$$
\mathsf{P} \subseteq \mathsf{BPP} \subseteq \mathsf{BQP} \subseteq \mathsf{PP} \subseteq \mathsf{PSPACE}.
$$
:::

:::proof 完整证明（含 Feynman 路径求和与精确 $\mathsf{PP}$ 归约）
我们逐一验证四个包含关系。

**第一步：$\mathsf{P} \subseteq \mathsf{BPP}$。** 忽略随机比特即可，显然成立。

**第二步：$\mathsf{BPP} \subseteq \mathsf{BQP}$。** 设 $L \in \mathsf{BPP}$ 由多项式规模经典随机电路决定：输入 $x$，读取 $r \in \{0,1\}^R$（$R = \mathrm{poly}(n)$）个均匀随机比特，输出 $f(x,r) \in \{0,1\}$。我们分两步把它量子化：
1. **可逆化**：经典布尔门 $\{\mathrm{AND}, \mathrm{NOT}\}$ 可由量子门 $\{X, \mathrm{CCNOT}\}$ 无损模拟（例如 $|a,b,0\rangle \mapsto |a,b, a \wedge b\rangle$），每一步仅消耗一个辅助比特 $|0\rangle$ 保存垃圾信息 $g(x,r)$。因为 $\{X, \mathrm{CCNOT}\}$ 在计算基上是置换矩阵，必然是酉矩阵。
2. **抛硬币**：对 $R$ 个辅助比特各施加一个 Hadamard 门，将 $|0^R\rangle$ 变为均匀叠加态 $2^{-R/2}\sum_{r \in \{0,1\}^R} |r\rangle$。再接上上述可逆电路，终态为
$$
|\psi_{\mathrm{final}}\rangle = \frac{1}{2^{R/2}} \sum_{r \in \{0,1\}^R} |r\rangle |f(x,r)\rangle |g(x,r)\rangle.
$$
   由于不同的 $|r\rangle$ 相互正交，计算基下不同随机串的分支之间绝不会产生干涉！测量输出比特得到 $1$ 的概率恰为
$$
\sum_{r : f(x,r)=1} \left|\frac{1}{2^{R/2}}\right|^2 = \frac{|\{r \in \{0,1\}^R : f(x,r)=1\}|}{2^R} = \Pr_{r \sim \{0,1\}^R}[f(x,r) = 1].
$$
   因此完备性与健全性边界（$\ge 2/3$ 与 $\le 1/3$）原样保留。

**第三步：直接用 Feynman 路径求和证明 $\mathsf{BQP} \subseteq \mathsf{PSPACE}$（Bernstein–Vazirani, 1997）。**
设 $C_n = U_T \cdots U_1$ 作用在 $m = n + a(n)$ 个比特上，初始态为 $|z_0\rangle = |x, 0^{a(n)}\rangle$。在每两个相邻门之间插入计算基恒等分解 $I = \sum_{z_t \in \{0,1\}^m} |z_t\rangle\langle z_t|$，则任意终态 $|y\rangle$（$y \in \{0,1\}^m$）的振幅等于所有长度为 $T$ 的计算路径振幅之和：
$$
\alpha_y = \langle y | U_T \cdots U_1 | z_0 \rangle = \sum_{z_1, \dots, z_{T-1} \in \{0,1\}^m} \prod_{t=1}^{T} \langle z_t | U_t | z_{t-1} \rangle.
$$
这就是著名的 **Feynman 路径求和（path integral）**。虽然路径总数高达 $2^{m(T-1)}$（指数级），但我们**不需要把整条指数维态向量存进内存**，只需像深度优先枚举一样逐条重算并累加：
- 取有限通用门集 $\{H, T_{\pi/4}, \mathrm{CNOT}\}$，注意到 $2\cdot\mathrm{CNOT}$、$2H = \begin{pmatrix}\sqrt{2} & \sqrt{2}\\ \sqrt{2} & -\sqrt{2}\end{pmatrix}$ 与 $2T_{\pi/4} = \begin{pmatrix}2 & 0\\ 0 & \sqrt{2}+i\sqrt{2}\end{pmatrix}$ 的所有矩阵元都落在整系数环 $\mathbb{Z}[i, \sqrt{2}] = \{c_0 + c_1\sqrt{2} + c_2 i + c_3 i\sqrt{2} : c_j \in \mathbb{Z}\}$ 中，且每个坐标绝对值 $\le 2$。
- 每乘以一个单步因子（其中 $c_0' = 2(c_1-c_3),\, c_1' = c_0-c_2,\, c_2' = 2(c_1+c_3),\, c_3' = c_0+c_2$ 为最坏情形），四个整数坐标的最大绝对值至多放大 $4$ 倍。故每条路径的放大后振幅 $\tilde{a} = 2^T \prod_{t=1}^T \langle z_t | U_t | z_{t-1} \rangle$ 的每个坐标绝对值至多 $4^T = 2^{2T}$。
- 枚举所有 $2^{m(T-1)}$ 条路径（仅需维护当前路径 $z_1, \dots, z_{T-1}$，占 $O(mT)$ 比特空间），把各路径的 $\tilde{a}$ 累加进 4 个整数寄存器，总绝对值不超过 $2^{m(T-1) + 2T}$，仅需 $O(mT) = \mathrm{poly}(n)$ 比特即可**零误差精确保存** $\tilde{\alpha}_y = 2^T \alpha_y = (A_y + B_y\sqrt{2}) + i(C_y + D_y\sqrt{2})$。
- 于是 $|\tilde{\alpha}_y|^2 = (A_y^2 + 2B_y^2 + C_y^2 + 2D_y^2) + 2(A_y B_y + C_y D_y)\sqrt{2}$ 仍是 $E_y + F_y\sqrt{2}$ 形式的精确整数对。再外层枚举所有首比特 $y_1 = 1$ 的 $y \in \{0,1\}^m$ 并累加，得到 $4^T p_{\mathrm{acc}}(x) = E + F\sqrt{2}$（$E, F \in \mathbb{Z}$，位长 $O(mT)$）。
- 判定 $p_{\mathrm{acc}}(x) \ge \frac{1}{2}$ 等价于判定 $u + v\sqrt{2} \ge 0$（其中 $u = 2E - 4^T,\, v = 2F \in \mathbb{Z}$）：若 $u, v$ 同号直接出结论；若异号则比较整数 $u^2$ 与 $2v^2$ 的大小。全程仅使用 $\mathrm{poly}(n)$ 空间，故 $\mathsf{BQP} \subseteq \mathsf{PSPACE}$。

**第四步：强化为 $\mathsf{BQP} \subseteq \mathsf{PP} \subseteq \mathsf{PSPACE}$（Adleman–DeMarrais–Huang, 1997）。**
$\mathsf{BQP} \subseteq \mathsf{PP}$ 的技巧甚至更简洁。先将复数态 $|\psi\rangle = |\psi_R\rangle + i|\psi_I\rangle$ 用一个额外比特编码为实数态 $|0\rangle|\psi_R\rangle + |1\rangle|\psi_I\rangle$（每个作用在 $2$ 个比特上的复数酉门 $U = U_R + iU_I$ 变为作用在该 $2$ 比特与实虚部标记比特上的 $3$ 比特实正交矩阵 $\begin{pmatrix}U_R & -U_I\\ U_I & U_R\end{pmatrix}$，Born 概率 $\langle y|\psi_R\rangle^2 + \langle y|\psi_I\rangle^2 = |\langle y|\psi\rangle|^2$ 精确不变）。记实数电路规模为 $T' = \mathrm{poly}(n)$。再借助实数通用门集 $\{H, X, \mathrm{CCNOT}\}$（Shi 2002；Aharonov 2003）以及构造性 Solovay–Kitaev 逼近，将每个实正交门逼近到算子范数误差 $\frac{1}{24T'}$（门数仅放大 $O(\mathrm{polylog}(T'))$ 倍，总规模仍为 $\mathrm{poly}(n)$）；由酉乘积三角不等式，终态欧氏误差至多 $\frac{1}{24}$——又因为任意投影算子 $\Pi$ 满足 $|\|\Pi|\psi'\rangle\|^2 - \|\Pi|\psi\rangle\|^2| \le 2\||\psi'\rangle - |\psi\rangle\| \le \frac{1}{12}$，新电路仍满足 $x \in L \implies p_{\mathrm{acc}}(x) \ge \frac{7}{12}$，$x \notin L \implies p_{\mathrm{acc}}(x) \le \frac{5}{12}$。

假设新电路含 $k$ 个 $H$ 门（其余均为确定性的 $X$ 或 $\mathrm{CCNOT}$ 门）。每个 $H$ 门在计算基上分裂出两个等权分支，赋予符号 $(-1)^{z_{t-1,j}\cdot b}$ 与因子 $1/\sqrt{2}$。因此给定随机比特串 $r \in \{0,1\}^k$，可在多项式时间内唯一确定一条非零路径终态 $z_T(r)$ 与符号 $\mathrm{sgn}(r) \in \{+1,-1\}$，且 $\alpha_y = 2^{-k/2} \sum_{r : z_T(r)=y} \mathrm{sgn}(r)$。把 $\alpha_y^2$ 展开成**双路径配对求和**：
$$
p_{\mathrm{acc}}(x) = \sum_{y : y_1 = 1} \alpha_y^2 = \frac{1}{2^k} \sum_{y : y_1 = 1} \sum_{r, r' \in \{0,1\}^k :\, z_T(r)=z_T(r')=y} \mathrm{sgn}(r)\mathrm{sgn}(r') = \frac{S_+ - S_-}{2^k},
$$
其中 $S_+$（resp. $S_-$）是满足 $z_T(r)=z_T(r')$、首比特为 $1$ 且 $\mathrm{sgn}(r)\mathrm{sgn}(r')=+1$（resp. $-1$）的路径对 $(r,r') \in \{0,1\}^{2k}$ 的个数。

现在构造多项式时间概率图灵机 $M(x)$：
- 先抛一枚公平硬币 $b \in \{0,1\}$。
- 若 $b = 0$：均匀采样 $(r, r') \in \{0,1\}^{2k}$。若 $z_T(r)=z_T(r')$ 且首比特为 $1$，则在 $\mathrm{sgn}(r)\mathrm{sgn}(r')=+1$ 时输出 $1$，否则输出 $0$；其余情况再抛一枚公平硬币输出 $0$ 或 $1$。该分支输出 $1$ 的概率为
$$
\frac{S_+}{2^{2k}} + \frac{1}{2}\cdot\frac{2^{2k} - S_+ - S_-}{2^{2k}} = \frac{1}{2} + \frac{S_+ - S_-}{2^{2k+1}} = \frac{1}{2} + \frac{p_{\mathrm{acc}}(x)}{2^{k+1}}.
$$
- 若 $b = 1$：均匀采样 $u \in \{0,1\}^{k+1}$。若 $u = 0^{k+1}$ 输出 $0$，否则抛公平硬币输出 $0$ 或 $1$。该分支输出 $1$ 的概率为 $\frac{2^{k+1}-1}{2^{k+2}} = \frac{1}{2} - \frac{1}{2^{k+2}}$。

合并两分支，得到精确等式：
$$
\Pr[M(x) = 1] = \frac{1}{2}\left(\frac{1}{2} + \frac{p_{\mathrm{acc}}(x)}{2^{k+1}}\right) + \frac{1}{2}\left(\frac{1}{2} - \frac{1}{2^{k+2}}\right) = \frac{1}{2} + \frac{p_{\mathrm{acc}}(x) - \frac{1}{2}}{2^{k+2}}.
$$
于是 $x \in L \implies \Pr[M(x)=1] > \frac{1}{2}$，$x \notin L \implies \Pr[M(x)=1] < \frac{1}{2}$！这恰好是 $\mathsf{PP}$ 的定义。最后，多项式空间枚举 $M(x)$ 的全部随机比特并计数即可判定接受路径是否过半，故 $\mathsf{PP} \subseteq \mathsf{PSPACE}$。
:::

:::insight 为什么 $\mathsf{BQP}$ 与 $\mathsf{NP}$ 彼此的包含关系至今未知？
尽管我们知道 $\mathsf{BQP} \subseteq \mathsf{PP} \subseteq \mathsf{PSPACE}$，但 **$\mathsf{NP} \subseteq \mathsf{BQP}$** 与 **$\mathsf{BQP} \subseteq \mathsf{NP}$**（乃至 $\mathsf{BQP} \subseteq \mathsf{PH}$）全部仍是开放问题，主流猜测是**互不包含**。在相对化（神谕）世界里这一点已被严格证实：
- **BBBV（1997）** 构造了神谕 $A$，使得 $\mathsf{NP}^A \not\subseteq \mathsf{BQP}^A$（无结构搜索的 $\Omega(\sqrt{N})$ 下界直接给出）；
- **Raz 与 Tal（2019）** 利用 Forrelation 问题构造了神谕 $A$，使得 $\mathsf{BQP}^A \not\subseteq \mathsf{PH}^A$（从而特别地 $\mathsf{BQP}^A \not\subseteq \mathsf{NP}^A$）。

换言之，任何想证明 $\mathsf{NP} \subseteq \mathsf{BQP}$ 或 $\mathsf{BQP} \subseteq \mathsf{NP}$ 的理论，都必须绕开 M7 讨论过的相对化障碍！顺便一提：因为 Toda 定理给出 $\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}} = \mathsf{P}^{\mathsf{PP}}$，即便将来真有 $\mathsf{BQP} \not\subseteq \mathsf{PH}$，也完全不与 $\mathsf{BQP} \subseteq \mathsf{PP}$ 矛盾。
:::

---

## 2. 无结构搜索的精确上下界：Grover 算法与 BBBV 定理

在面对“大海捞针”式的无结构搜索——从 $N = 2^n$ 个元素里寻找唯一标记项 $w$——量子计算机究竟能快多少？这一节给出**紧匹配**的上下界：Grover（1996）证明 $O(\sqrt{N})$ 次查询足够，BBBV（1997）证明 $\Omega(\sqrt{N})$ 次查询必不可少。

### 2.1 Grover 搜索算法（1996）的几何严格推导

设 $N = 2^n \ge 2$，未知目标 $w \in \{0,1\}^n$ 由**相位神谕（phase oracle）**给出：
$$
O_w |x\rangle = (-1)^{\mathbf{1}_{x=w}} |x\rangle = (I - 2|w\rangle\langle w|)|x\rangle.
$$
（若原始输入是标准比特神谕 $U_w|x\rangle|b\rangle = |x\rangle|b \oplus \mathbf{1}_{x=w}\rangle$，只需把辅助比特固定为 $|-\rangle = \frac{|0\rangle - |1\rangle}{\sqrt{2}}$，利用**相位回踢（phase kickback）** $U_w|x\rangle|-\rangle = (-1)^{\mathbf{1}_{x=w}}|x\rangle|-\rangle$ 即可用 $1$ 次查询精确实现 $O_w$。）

算法从均匀叠加态 $|s\rangle = H^{\otimes n}|0^n\rangle = \frac{1}{\sqrt{N}} \sum_{x=0}^{N-1} |x\rangle$ 出发，重复施加 **Grover 迭代算子** $G = D O_w$，其中
$$
D = 2|s\rangle\langle s| - I = H^{\otimes n}(2|0^n\rangle\langle 0^n| - I)H^{\otimes n}
$$
称为**扩散算子（diffusion operator）**，即“关于均值振幅做反转”。（验证 $D$ 酉：$D^\dagger = D$ 且 $D^2 = 4|s\rangle\langle s| - 4|s\rangle\langle s| + I = I$。）

:::theorem Grover 振幅放大精确公式
定义二维子空间 $\mathcal{V} = \mathrm{span}\{|s'\rangle, |w\rangle\}$，其中非目标均匀态为
$$
|s'\rangle = \frac{1}{\sqrt{N-1}} \sum_{x \neq w} |x\rangle.
$$
令 $\theta \in (0, \pi)$ 由 $\sin\frac{\theta}{2} = \frac{1}{\sqrt{N}}$ 唯一确定。则 $\mathcal{V}$ 在 $O_w$ 与 $D$ 下不变，且对任意非负整数 $k$：
$$
G^k |s\rangle = \cos\!\left(\frac{2k+1}{2}\theta\right)|s'\rangle + \sin\!\left(\frac{2k+1}{2}\theta\right)|w\rangle.
$$
特别地，取 $k_{\mathrm{opt}} = \left\lfloor \frac{\pi}{2\theta} \right\rfloor$ 次查询后测量，命中 $w$ 的概率满足 $P_{k_{\mathrm{opt}}} \ge 1 - \frac{1}{N}$；对大 $N$ 有 $\frac{\pi}{2\theta} = \frac{\pi}{4}\sqrt{N} - O(N^{-1/2})$，经典近似公式为 $k^* = \left\lfloor \frac{\pi}{4}\sqrt{N} \right\rfloor$。
:::

:::proof 完整几何与代数证明
**1. 构造正交归一基并表示初始态。** 由于 $N \ge 2$，$|s'\rangle$ 定义良好。显然 $\langle w | w \rangle = 1$、$\langle s' | s' \rangle = \frac{N-1}{N-1} = 1$ 且 $\langle s' | w \rangle = 0$。把 $|s\rangle$ 拆成目标与非目标两部分：
$$
|s\rangle = \sqrt{\frac{N-1}{N}}|s'\rangle + \frac{1}{\sqrt{N}}|w\rangle = \cos\frac{\theta}{2}|s'\rangle + \sin\frac{\theta}{2}|w\rangle,
$$
其中因为 $\frac{\theta}{2} \in (0, \frac{\pi}{2})$，有 $\cos\frac{\theta}{2} = \sqrt{1 - \frac{1}{N}} = \sqrt{\frac{N-1}{N}}$。可见 $|s\rangle \in \mathcal{V}$，在以 $|s'\rangle$ 为横轴、$|w\rangle$ 为纵轴的平面内，$|s\rangle$ 的极角为 $+\frac{\theta}{2}$。

**2. 计算 $O_w$ 与 $D$ 在 $\mathcal{V}$ 上的作用（两次反射 = 一次旋转）。**
取 $\mathcal{V}$ 内任意极角为 $\phi$ 的单位向量 $|v_\phi\rangle = \cos\phi\,|s'\rangle + \sin\phi\,|w\rangle$。
- **作用 $O_w$**：因 $O_w|s'\rangle = |s'\rangle$ 且 $O_w|w\rangle = -|w\rangle$，
$$
O_w |v_\phi\rangle = \cos\phi\,|s'\rangle - \sin\phi\,|w\rangle = \cos(-\phi)\,|s'\rangle + \sin(-\phi)\,|w\rangle = |v_{-\phi}\rangle.
$$
  几何上，$O_w$ 是**关于横轴 $|s'\rangle$ 的镜面反射**，把角度从 $\phi$ 翻转为 $-\phi$。
- **作用 $D$**：注意到 $|s\rangle \in \mathcal{V}$，因此对任意 $|v_\beta\rangle \in \mathcal{V}$ 都有 $D|v_\beta\rangle = 2\langle s | v_\beta \rangle |s\rangle - |v_\beta\rangle \in \mathcal{V}$。计算内积：
$$
\langle s | v_\beta \rangle = \cos\frac{\theta}{2}\cos\beta + \sin\frac{\theta}{2}\sin\beta = \cos\!\left(\beta - \frac{\theta}{2}\right).
$$
  代入 $D$ 并应用积化和差公式：
  - $|s'\rangle$ 的系数：$2\cos\!\left(\beta - \frac{\theta}{2}\right)\cos\frac{\theta}{2} - \cos\beta = \big[\cos\beta + \cos(\beta - \theta)\big] - \cos\beta = \cos(\theta - \beta)$；
  - $|w\rangle$ 的系数：$2\cos\!\left(\beta - \frac{\theta}{2}\right)\sin\frac{\theta}{2} - \sin\beta = \big[\sin\beta - \sin(\beta - \theta)\big] - \sin\beta = \sin(\theta - \beta)$。
  故 $D|v_\beta\rangle = |v_{\theta - \beta}\rangle$——几何上，$D$ 是**关于 $|s\rangle$（角度 $\frac{\theta}{2}$）的镜面反射**。

**3. 复合并归纳。** 令 $\beta = -\phi$，立即得到
$$
G|v_\phi\rangle = D(O_w|v_\phi\rangle) = D|v_{-\phi}\rangle = |v_{\theta - (-\phi)}\rangle = |v_{\phi + \theta}\rangle.
$$
（等价地，在有序基 $(|s'\rangle, |w\rangle)$ 下，$G\vert_{\mathcal{V}} = \begin{pmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{pmatrix}$。）两次反射复合，恰好把状态向量逆时针旋转 $+\theta$！对 $k$ 做归纳（基例 $k=0$ 时 $|s\rangle = |v_{\theta/2}\rangle$），得
$$
G^k |s\rangle = |v_{(k + 1/2)\theta}\rangle = \cos\!\left(\frac{2k+1}{2}\theta\right)|s'\rangle + \sin\!\left(\frac{2k+1}{2}\theta\right)|w\rangle.
$$

**4. 最优步数与命中概率下界。** 测量命中 $w$ 的概率为 $P_k = \sin^2\!\left(\frac{2k+1}{2}\theta\right)$。令 $k_{\mathrm{opt}} = \left\lfloor \frac{\pi}{2\theta} \right\rfloor$，由取整定义 $\frac{\pi}{2\theta} - 1 < k_{\mathrm{opt}} \le \frac{\pi}{2\theta}$，乘以 $\theta$ 并加 $\frac{\theta}{2}$ 得
$$
\frac{\pi}{2} - \frac{\theta}{2} < \frac{2k_{\mathrm{opt}}+1}{2}\theta \le \frac{\pi}{2} + \frac{\theta}{2}.
$$
于是偏差 $|\delta| = \left|\frac{2k_{\mathrm{opt}}+1}{2}\theta - \frac{\pi}{2}\right| \le \frac{\theta}{2} < \frac{\pi}{2}$，故
$$
P_{k_{\mathrm{opt}}} = \sin^2\!\left(\frac{\pi}{2} \pm \delta\right) = \cos^2\delta \ge \cos^2\!\left(\frac{\theta}{2}\right) = 1 - \frac{1}{N}.
$$
最后，因 $\arcsin x = x + \frac{x^3}{6} + O(x^5)$，有 $\frac{\theta}{2} = \frac{1}{\sqrt{N}}\left(1 + \frac{1}{6N} + O(N^{-2})\right)$，故 $\frac{\pi}{2\theta} = \frac{\pi}{4}\sqrt{N}\left(1 - \frac{1}{6N} + O(N^{-2})\right) = \frac{\pi}{4}\sqrt{N} - O(N^{-1/2})$。经典式 $k^* = \lfloor \frac{\pi}{4}\sqrt{N} \rfloor$ 与 $k_{\mathrm{opt}}$ 在绝大多数 $N$ 上完全重合，即便偶有差 $1$ 步，失败概率仍仅 $O(1/N)$。
:::

:::warning 转过头会变差！Grover 搜索的周期性陷阱
Grover 不是单调收敛算法，而是**平面内的匀速圆周运动**！当步数 $k$ 超过 $k_{\mathrm{opt}}$ 后，状态向量越过 $|w\rangle$（$\frac{\pi}{2}$ 方向）向 $-|s'\rangle$（$\pi$ 方向）滑落；跑到约 $2k_{\mathrm{opt}}$ 步时，命中概率会跌至接近 $0$，甚至比一次查询都不做的盲猜（$1/N$）还要惨得多（见练习 Q1 的 $N = 1024$ 数值）。若目标数量 $M$ 未知，需配合指数递增猜步长或量子计数（Quantum Counting）来避免“转过头”。
:::

```viz
{"id": "bqp-grover", "caption": "拖动搜索空间大小 N 与迭代步数 k，观察二维平面 (|s'⟩, |w⟩) 中 O_w 与 D 两次反射如何将振幅旋转 +θ，以及过转后命中概率的周期性坍塌与 BBBV 的 √N 理论底线。"}
```

### 2.2 BBBV 下界（1997）：量子版混合论证的完整证明

会不会有某位天才再发明一种更诡异的干涉算法，只需 $O(\log N)$ 次查询就能解无结构搜索？Bennett、Bernstein、Brassard 与 Vazirani（1997）用极其优雅的**量子混合论证（Hybrid Argument）**关上了这扇门——它与 M6 中密码学的混合论证如出一辙。

:::theorem BBBV 无结构搜索下界（Bennett–Bernstein–Brassard–Vazirani, 1997）
考虑任意允许辅助工作比特的 $T$ 次查询量子算法 $\mathcal{A}$，从与神谕无关的初态 $|\psi_0\rangle$ 出发，交替施加固定酉变换 $U_1, \dots, U_T$ 与相位神谕 $O$（满足 $O_w |x, a\rangle = (-1)^{\mathbf{1}_{x=w}}|x, a\rangle$，空神谕 $O_0 = I$）：
$$
|\psi_t\rangle = U_t O_0 |\psi_{t-1}\rangle, \qquad |\psi_t^w\rangle = U_t O_w |\psi_{t-1}^w\rangle \qquad (t = 1, \dots, T).
$$
设 $q_t(w) = \|P_w |\psi_t\rangle\|^2 = \sum_a |\langle w, a | \psi_t \rangle|^2$ 为**空神谕**运行在第 $t$ 次查询之前对位置 $w$ 的查询幅值平方（$P_w = |w\rangle\langle w| \otimes I_{\mathrm{anc}}$）。则：
1. 对每个 $w \in [N]$，终态欧氏距离满足 $\||\psi_T^w\rangle - |\psi_T\rangle\| \le 2 \sum_{t=0}^{T-1} \sqrt{q_t(w)}$；
2. 对所有 $w \in [N]$ 取平均，有
$$
\frac{1}{N} \sum_{w=1}^N \||\psi_T^w\rangle - |\psi_T\rangle\| \le \frac{2T}{\sqrt{N}}.
$$
从而任何能以平均成功率 $\ge \frac{2}{3}$ 找出唯一标记项 $w$（或以常数优势将均匀随机的 $O_w$ 与 $O_0$ 区分开）的量子算法，必有 $T = \Omega(\sqrt{N})$。
:::

:::proof 完整严格证明（零跳步版）
**第一步：构造“先空后真”的混合序列。**
固定任意 $w \in [N]$。对 $t = 0, 1, \dots, T$，定义混合终态 $|\phi_t^w\rangle$ 为：**前 $t$ 次查询使用空神谕 $O_0$，后 $T - t$ 次查询使用标记神谕 $O_w$**：
$$
|\phi_t^w\rangle = (U_T O_w \cdots U_{t+1} O_w)(U_t O_0 \cdots U_1 O_0)|\psi_0\rangle = (U_T O_w \cdots U_{t+1} O_w)|\psi_t\rangle.
$$
（这里特意把 $O_0$ 放在前面，是为了让下一步的差异矩阵恰好作用在与 $w$ 无关的 $|\psi_t\rangle$ 上！若反过来放置，就会牵扯到依赖 $w$ 的 $|\psi_t^w\rangle$，无法对 $w$ 求和。）

检查两端点：$|\phi_0^w\rangle = |\psi_T^w\rangle$，$|\phi_T^w\rangle = |\psi_T\rangle$。

**第二步：比较相邻混合态（酉保范性）。**
对每个 $t \in \{0, 1, \dots, T-1\}$，把 $|\phi_t^w\rangle$ 与 $|\phi_{t+1}^w\rangle$ 写成同一后缀算子作用在仅第 $t+1$ 次查询不同的两个态上：
$$
|\phi_t^w\rangle - |\phi_{t+1}^w\rangle = \underbrace{(U_T O_w \cdots U_{t+2} O_w U_{t+1})}_{V_{t+1}^w}(O_w - O_0)|\psi_t\rangle.
$$
（当 $t = T - 1$ 时，$V_T^w = U_T$。）因为 $V_{t+1}^w$ 是若干酉矩阵的乘积，自身也是酉矩阵，严格保持欧氏范数！因此：
$$
\||\phi_t^w\rangle - |\phi_{t+1}^w\rangle\| = \|(O_w - O_0)|\psi_t\rangle\|.
$$
又因 $O_0 = I$ 且 $O_w = I - 2P_w$，所以 $O_w - O_0 = -2P_w$，故
$$
\||\phi_t^w\rangle - |\phi_{t+1}^w\rangle\| = 2\|P_w|\psi_t\rangle\| = 2\sqrt{q_t(w)}.
$$
（注：若换成比特神谕 $U_w|x,b,a\rangle = |x, b\oplus \mathbf{1}_{x=w}, a\rangle$，对任意单位态 $|\xi\rangle = \alpha|0\rangle + \beta|1\rangle$，有 $\|(U_w - I)|w\rangle|\xi\rangle\| = \sqrt{2}|\beta - \alpha| \le 2\sqrt{|\alpha|^2+|\beta|^2} = 2$，因此 $\|(U_w - I)|\psi_t\rangle\| \le 2\|P_w|\psi_t\rangle\|$ 照样成立！）

**第三步：望远镜求和与三角不等式。**
$$
|\psi_T^w\rangle - |\psi_T\rangle = |\phi_0^w\rangle - |\phi_T^w\rangle = \sum_{t=0}^{T-1}\big(|\phi_t^w\rangle - |\phi_{t+1}^w\rangle\big).
$$
取范数并套用三角不等式，即得结论 (1)：
$$
\||\psi_T^w\rangle - |\psi_T\rangle\| \le \sum_{t=0}^{T-1} \||\phi_t^w\rangle - |\phi_{t+1}^w\rangle\| = 2\sum_{t=0}^{T-1} \sqrt{q_t(w)}.
$$

**第四步：对 $w$ 求平均与 Cauchy–Schwarz 不等式。**
把结论 (1) 对所有 $w \in [N]$ 求平均并交换求和顺序：
$$
\frac{1}{N}\sum_{w=1}^N \||\psi_T^w\rangle - |\psi_T\rangle\| \le \frac{2}{N} \sum_{t=0}^{T-1} \sum_{w=1}^N \sqrt{q_t(w)}.
$$
对内层和式套用 Cauchy–Schwarz 不等式 $\sum_{w=1}^N 1 \cdot \sqrt{q_t(w)} \le \sqrt{N}\sqrt{\sum_{w=1}^N q_t(w)}$。因为各查询子空间 $\{P_w\}_{w=1}^N$ 两两正交（即便神谕允许“不查询”标记 $\bot$，仍有 $\sum_{w=1}^N P_w \preceq I$），且空神谕演化保范（$\||\psi_t\rangle\| = 1$），所以
$$
\sum_{w=1}^N q_t(w) = \sum_{w=1}^N \|P_w|\psi_t\rangle\|^2 \le \||\psi_t\rangle\|^2 = 1.
$$
代入即得结论 (2)：
$$
\frac{1}{N}\sum_{w=1}^N \||\psi_T^w\rangle - |\psi_T\rangle\| \le \frac{2}{N}\sum_{t=0}^{T-1} \sqrt{N} = \frac{2T}{\sqrt{N}}.
$$

**第五步：从态距离转为测量概率差（纯态迹距离界）。**
先证一个通用的 3 行小引理：对任意两个单位纯态 $|\phi\rangle, |\psi\rangle$ 与任意测量投影算子 $\Pi$（$0 \preceq \Pi \preceq I$），记 $p_\phi = \langle \phi | \Pi | \phi \rangle$、$p_\psi = \langle \psi | \Pi | \psi \rangle$，则
$$
|p_\phi - p_\psi| \le \||\phi\rangle - |\psi\rangle\|.
$$
证明如下：令无迹 Hermitian 矩阵 $\Delta = |\phi\rangle\langle\phi| - |\psi\rangle\langle\psi|$。其秩至多 $2$ 且 $\mathrm{tr}(\Delta) = 0$，故非零特征值成对出现为 $+\lambda, -\lambda$（$\lambda \ge 0$）。计算 $\mathrm{tr}(\Delta^2) = 2\lambda^2 = 2 - 2|\langle\phi|\psi\rangle|^2$，得 $\lambda = \sqrt{1 - |\langle\phi|\psi\rangle|^2}$。写成谱分解 $\Delta = \lambda|+\rangle\langle+| - \lambda|-\rangle\langle-|$，于是 $p_\phi - p_\psi = \mathrm{tr}(\Pi\Delta) \le \lambda\langle+|\Pi|+\rangle \le \lambda$（对称地 $p_\psi - p_\phi \le \lambda$）。最后注意 $\||\phi\rangle - |\psi\rangle\|^2 = 2 - 2\mathrm{Re}\langle\phi|\psi\rangle \ge 2(1 - |\langle\phi|\psi\rangle|) \ge (1 + |\langle\phi|\psi\rangle|)(1 - |\langle\phi|\psi\rangle|) = \lambda^2$，开方即得 $|p_\phi - p_\psi| \le \lambda \le \||\phi\rangle - |\psi\rangle\|$。

现在设算法输出猜测 $\hat{w} \in [N]$（对应一组两两正交的投影算子 $\{\Pi_w\}$，满足 $\sum_{w=1}^N \Pi_w \preceq I$）。记 $r_w = \langle \psi_T^w | \Pi_w | \psi_T^w \rangle$ 为在 $O_w$ 下正确猜出 $w$ 的概率，$r_0(w) = \langle \psi_T | \Pi_w | \psi_T \rangle$ 为在空神谕下碰巧输出 $w$ 的概率。由于 $\sum_{w=1}^N r_0(w) \le 1$，若平均成功率 $\frac{1}{N}\sum_{w=1}^N r_w \ge \frac{2}{3}$，则
$$
\frac{2}{3} - \frac{1}{N} \le \frac{1}{N}\sum_{w=1}^N \big(r_w - r_0(w)\big) \le \frac{1}{N}\sum_{w=1}^N \||\psi_T^w\rangle - |\psi_T\rangle\| \le \frac{2T}{\sqrt{N}}.
$$
整理即得 $T \ge \frac{1}{2}\left(\frac{2}{3} - \frac{1}{N}\right)\sqrt{N} = \Omega(\sqrt{N})$！（对 $O_w$ 与 $O_0$ 的区分任务，同样套用 $|\Pr[A^{O_w}=1] - \Pr[A^{O_0}=1]| \le \frac{2T}{\sqrt{N}}$，若区分优势为常数 $\gamma > 0$，必有 $T \ge \frac{\gamma}{2}\sqrt{N}$。）
:::

这个证明揭示了量子加速的物理直觉：算法如果**提前不知道 $w$ 在哪**，它在空神谕下只能把总查询权重 $\sum_w q_t(w) \le 1$ 摊平到 $N$ 个位置上；但振幅是范数平方的开方（$L_2$ 而非 $L_1$），摊平后的单个振幅贡献从经典随机查询的 $\frac{1}{N}$ 变成了 $\frac{1}{\sqrt{N}}$！这恰好是为什么量子能比经典快一个平方根，又**不可能**更快。

### 2.3 结构性加速、2026 结构化格银河系量子算法与热力学边界

量子加速并非均匀洒在所有问题上，而是极度依赖**代数与几何结构**。截至 2026 年 12 月，经典量子算法版图（特别是后量子格密码一栏）必须精确区分“一般无结构格”与“代数结构化格”——把二者混为一谈是 2026 年底最常见的误传源头：

| 问题类型 | 代表算法 / 文献 | 相对已知最佳经典算法（含确定性标尺） | 加速根源 / 关键结构 |
| :--- | :--- | :--- | :--- |
| **无结构搜索** | Grover（1996）+ BBBV（1997） | 🟢 严格二次：$O(\sqrt{N})$ vs $\Omega(N)$ | 振幅放大（无全局代数结构） |
| **整数分解 / 离散对数** | Shor（1994） | 🟢 疑似指数：$\mathrm{poly}(n)$ vs 亚指数 $L_N[1/3]$ | 隐藏阿贝尔周期 + 量子傅里叶变换（QFT） |
| **一般无结构格密码（General LWE / GapSVP）** | Regev（2005） | 🟡 截至 2026.12 **无已知量子亚指数或准多项式加速** | 最坏到平均量子归约；缺乏可用 QFT 提取的阿贝尔周期或环代数结构 |
| **结构化格密码（Ideal / Module Lattices & Module-LWE，NIST ML-KEM / ML-DSA 理论基础）** | Anthropic + Claude（2026.11，四篇论文 + Lean 4） | 🟣 **准多项式量子上界** $2^{O((k^4+k^2\log n)^2)}$（审校中；银河系算法，不威胁现实参数） | 对偶整格离散高斯量子采样器 + 规范稠密子格滤链（sublattice filtration） |
| **量子采样优势** | BosonSampling（2011）/ RCS | 🟢 特定条件下难以经典精确采样（NISQ 攻防持续） | 振幅对应 $\mathsf{\#P}$-难积和式 / 复杂干涉 |

**Shor 算法为何击穿 RSA/ECC，而一般无结构 LWE 依然稳坐堡垒？** Shor（1994）把大整数 $M$ 的分解问题归约到求模幂函数 $f(x) = a^x \bmod M$ 的最小周期 $r$。利用量子傅里叶变换（QFT），函数在时域上的隐藏周期在频域里会相干叠加成尖锐峰（落在 $k/r$ 附近），再由经典连分数算法在多项式时间内读出 $r$。椭圆曲线离散对数（ECC）同样是**阿贝尔群隐藏子群问题（Abelian HSP）**，因此也被 Shor 一锅端。相比之下，**一般无结构 LWE**（带误差学习，见 M6）与一般维度格上的最短向量问题（SVP/GapSVP）既缺乏阿贝尔隐藏子群结构，也没有可利用的分圆环自同构；Regev（2005）证明了从最坏情况一般格难题到平均情况 LWE 的**量子归约**——截至 2026 年 12 月，一般无结构 LWE 依然未见任何量子准多项式或亚指数加速（🟡）。

:::proposition 2026 年 11 月前沿冲击（🟣 Lean 4 形式化 · 审校中）：有界秩模格与理想格的银河系准多项式量子算法
2026 年 11 月，Anthropic 发布了由 Claude 发现的四篇系列论文（主论文长达 283 页，题为 *Galactic Quasi-Polynomial Quantum Algorithms for Integral and Module Lattices*，并附完整 Lean 4 机器形式化），针对**有界秩模格（bounded-rank module lattices，模秩为 $k$）**与**分圆环 $\mathbb{Z}[x]/(x^n+1)$ 上的理想格**提出了一类量子算法：
- **渐近运行时间上界**：
$$
T_{\mathrm{Q}}(n, k) = 2^{O((k^4 + k^2 \log n)^2)}.
$$
  当模秩 $k = O(1)$ 固定（含理想格特例）时，指数部分仅为 $O(\log^2 n)$，因此关于环阶 $n$ 达到**准多项式时间（quasi-polynomial time）** $n^{O(\log n)}$！而当 $k$ 随问题维度多项式增长（退化回一般无结构格）时，该上界完全失效。
- **核心机制概览**：该算法并非套用 Shor 的周期查找，而是构造了一个针对**对偶整格离散高斯分布**的新型量子采样器，借此在迭代中逐步提取出一串**规范的稠密子格滤链（canonical dense sublattice filtration）**。沿着滤链逐层细化基向量，即可近似求解模格与理想格上的 SVP / SIVP / CVP，并进一步求解随机 search Module-LWE。
- **当前确定性状态**：尽管核心定理附有 Lean 4 形式化，截至 2026 年 12 月**全面人工同行评审与顶层规范审计仍在进行中**（严格标为 🟣，绝不可提前视作已完全消化的 🟢 定论）。
:::

:::warning 三条极其关键的安全边界：为什么它绝不威胁现实部署的 NIST ML-KEM / ML-DSA？
听到“模格与理想格出现准多项式量子算法”时，外界极易陷入密码学恐慌。把理论陈述与物理工程严格分开，必须牢记以下三条硬边界：

1. **适用对象边界（结构化 vs 一般无结构）**：NIST 在 2024 年 8 月正式发布的后量子标准 **ML-KEM（FIPS 203）** 与 **ML-DSA（FIPS 204）** 确实建立在分圆环 $\mathbb{Z}[x]/(x^n+1)$ 上的 Module-LWE / Module-SIS 结构之上；但此次 2026.11 冲击**仅涉及有界秩结构化格**，对**一般无结构格（General LWE / GapSVP）**、基于哈希签名（SLH-DSA）与基于编码的密码体制均不适用。
2. **银河系常数与物理热力学边界（CIRG + Landauer + Margolus–Levitin）**：独立密码学应急评审组（**CIRG**）联合物理热力学界的核算一致指出，该算法是教科书级的**银河系算法（galactic algorithm）**。即便对现实中最轻量的实用参数——如 ML-KEM-512（环阶 $n = 256$、模秩 $k = 2$）与 ML-DSA-44（环阶 $n = 256$、$4 \times 4$ 模维度）——其中间归约步骤要求的模秩/维度规模也会飙升至超过 **$2^{10400}$**。两条不可违背的物理学定律直接宣判了它在可观测宇宙内的不可执行性：
   - **Landauer 原理（1961）**：在环境温度 $T$ 下，不可逆地擦除 $1$ 比特信息至少耗散热量 $k_B T \ln 2$（即使以宇宙微波背景辐射 $T \approx 2.7\,\mathrm{K}$ 为制冷底线，把可观测宇宙全部质能 $\sim 10^{70}\,\mathrm{J}$ 全烧光，至多也只能擦除约 $2^{309}$ 比特量级）；
   - **Margolus–Levitin 能量-时间量子速度极限（1998）**：平均能量高于基态 $E$ 的量子系统，完成一次正交态跃迁至少需要时间 $\tau_{\perp} \ge \frac{\pi \hbar}{2E}$，故在物理时间 $t$ 内至多执行 $\frac{2Et}{\pi \hbar}$ 次基本量子操作（将可观测宇宙总质能与宇宙年龄 $\sim 4.3 \times 10^{17}\,\mathrm{s}$ 代入，总量级仍仅约 $2^{405}$ 次操作）。
   二者与 $> 2^{10400}$ 之间相隔近**一万个二进制数量级**！因此，**现行部署的 NIST ML-KEM 与 ML-DSA 在可预见的工程尺度上并未遭到实用破译**。
3. **2026 年的宏大科学课（渐近革命 vs 银河系鸿沟）**：请把这篇 2026.11 论文与 **2026.10 ETH/SETH 证伪**（仅在 $n > 10^{108}$ 才战胜暴力枚举 🔵）及 **2026.10 3SUM $O(n^{1.9992})$ / APSP $O(n^{2.9995})$**（🔵）放在一起看——它们共同刻下了 2026 年理论计算机科学最震撼的一课：**渐近复杂度上界的历史性坍塌，与现实工程计算及实用密码安全之间，横亘着深不见底的“银河系鸿沟”。** 当然，密码学不能靠“常数大”永久高枕无忧：持续审校该算法后续能否被大幅压低常数（见 §4.2A），并保持无结构格、编码密码与哈希签名的多路线密码敏捷性，才是理性态度。
:::

**关于采样优势（BosonSampling / RCS）的诚实注脚**：Aaronson 与 Arkhipov（2011）提出的 BosonSampling 将光子输出振幅直接挂钩到 M4 中 $\mathsf{\#P}$-难的**积和式（Permanent）**；Google 等团队在随机电路采样（RCS，如 2019 年 Sycamore 及 2024 年 Willow 实验）上展示了远超早期经典模拟估算的采样速率。但必须诚实注明：这是一场**持续的攻防战**——经典张量网络收缩、低秩/噪声利用等算法（如 Pan–Chen–Zhang 2022 等）不断刷新可模拟规模，在含噪中等规模量子（NISQ）区间里，“到底有没有不可逾越的实用量子优势”仍高度依赖噪声率与任务定义。

:::ai-bridge 澄清：量子计算会不会让通用大模型“免费秒解”一切？
**严格结论 vs 工程现实**：
1. **严格定理层面**：BBBV 证明对无结构搜索至多二次加速；主流猜想 $\mathsf{NP} \not\subseteq \mathsf{BQP}$ 截至 2026.12 依然开放（🟡），量子计算机**不会**把通用 $\mathsf{NP}$-complete 组合优化或验证难题变成多项式时间。对 M3 中的集合不交性（Disjointness）通信问题，量子通信复杂性也仍有 $\Omega(\sqrt{n})$ 下界（Razborov, 2003；Aaronson–Ambainis, 2003），无法绕开根本性的信息瓶颈。即便 2026.11 出现了结构化格上的银河系准多项式量子算法（🟣），它也是高度依赖环与整格对偶结构的专用算法，而非通用 AI 加速器。
2. **现实工程瓶颈（极常被科普文隐瞒）**：
   - **数据加载墙（QRAM）**：把 $N$ 条无结构经典数据（如万亿参数权重或海量语料）编进 $\log N$ 比特量子态，在没有高效硬件 QRAM 的前提下本身就需要 $\Omega(N)$ 时间，往往直接吞掉 Grover 的 $O(\sqrt{N})$ 加速！
   - **读出墙**：对 $d$ 维量子态做一次测量只返回 $\log d$ 比特信息，想把向量完整读回经典显存做梯度更新仍需 $\Omega(d)$ 级别采样。
   - **容错纠错墙**：实用 Shor 或大规模 Grover 需要百万级物理比特来做量子纠错（QEC），更不用说维度 $> 2^{10400}$ 的银河系算法。
   因此，短期内量子计算的确定性主战场是**量子化学/材料模拟**（本质上是哈密顿量演化，无经典数据加载墙）与**密码学敏捷迁移**，而非直接替代 GPU 训练通用 LLM。
:::

---

## 3. 多智能体系统与算法博弈复杂性

前面各章大多假设“世界里只有一个学习者或一个证明者”。但 AI 时代的真实图景越来越像一个**多智能体生态**：自动化竞价代理、多个 LLM Agent 相互谈判/协作、RLHF 里的对抗裁判、AI 市场上的资源分配。一个自然的问题随之而来：**当多个理性/自利 Agent 并行交互时，系统会“自动”停在稳定平衡点（纳什均衡）上吗？**

### 3.1 纳什均衡的 $\mathsf{PPAD}$ 完全性与哲学冲击

在一个有限**正则式博弈（normal-form game）**中，有 $K$ 个参与者，参与者 $i$ 拥有有限动作集 $S_i$（$|S_i| = m_i$）与效用函数 $u_i : \prod_{j=1}^K S_j \to \mathbb{R}$。每个参与者可采用混合策略（概率分布）$\sigma_i \in \Delta(S_i)$。策略组合 $\sigma^* = (\sigma_1^*, \dots, \sigma_K^*)$ 是一个**纳什均衡（Nash Equilibrium, NE）**，若对每个参与者 $i$ 和每个偏离动作 $a_i \in S_i$ 都有
$$
u_i(\sigma_i^*, \sigma_{-i}^*) \ge u_i(a_i, \sigma_{-i}^*).
$$
Nash（1950）用 Brouwer/Kakutani 不动点定理证明：任何有限博弈**必然至少存在一个**混合纳什均衡。回忆 M1：因为解总存在且给定候选解可多项式时间验证，`NASH` 不会是 $\mathsf{NP}$-complete（除非 $\mathsf{NP} = \mathsf{coNP}$），它天然落在全搜索问题类 **$\mathsf{TFNP}$** 中——更精确地，落在靠有向图奇偶路径端点保证解存在的子类 **$\mathsf{PPAD}$** 中。

真正震撼经济学界与计算机科学界的是它的下界：

:::theorem 双人一般和纳什均衡的 $\mathsf{PPAD}$ 完全性
- **Daskalakis, Goldberg & Papadimitriou（2006 / JACM 2009）**：证明 $K$ 人有限博弈（先 $K \ge 4$，随后压到 $K \ge 3$）中寻找混合纳什均衡是 **$\mathsf{PPAD}$-complete**。
- **Chen & Deng（2006, FOCS）；Chen, Deng & Teng（2009, JACM）**：彻底压到极限——即使在**双人一般和有限博弈（2-NASH）**中，寻找混合纳什均衡（甚至误差为 $\varepsilon = 1/\mathrm{poly}(n)$ 的近似均衡）依然是 **$\mathsf{PPAD}$-complete**。
:::

（该定理的完整归约通过构造模拟算术电路不动点的博弈小组件，把 $\mathsf{PPAD}$ 完全问题 `END-OF-LINE` 编码为双人收益矩阵；因篇幅所限此处陈述结论而不展开小组件细节，其所在复杂性类 $\mathsf{TFNP}/\mathsf{PPAD}$ 的定义见 M1。）

:::insight “如果你的笔记本算不出来，市场也算不出来”
经济学家 Kamal Jain（由 Papadimitriou 广为引用）曾用一句话总结这一结果的哲学冲击：**“If your laptop can't find it, neither can the market.”**（如果高效算法找不到市场均衡，就不能假定市场天然处在均衡状态！）

把这句话平移到 AI 时代同样锋利：如果两个自利 Agent 之间的双人博弈在多项式时间内都找不到均衡（除非 $\mathsf{PPAD} \subseteq \mathsf{P}$），那么无论我们把多 Agent 强化学习（MARL）或 LLM 谈判框架训练多少轮，都没有任何理论依据指望它们“自动收敛到纳什均衡”。事实上，Rubinstein（2016）进一步在面向 $\mathsf{PPAD}$ 的指数时间假设下排除了双人博弈存在常数误差 PTAS 的可能。
:::

### 3.2 可计算理性：相关均衡（CE）、CCE 与乘法权重更新（MWU / Hedge）

如果完全理性的纳什均衡在计算上不可及，多智能体理论给出了一套**可计算的有限理性（computationally bounded rationality）**替代方案：放宽解概念，从“独立随机化均衡”走向“相关均衡”与“无悔学习”。

1. **相关均衡（Correlated Equilibrium, CE, Aumann 1974）**：引入一个可信协调者，按公开的联合分布 $p \in \Delta(S_1 \times \cdots \times S_K)$ 抽取动作组合 $a$，并私下向每个 Agent $i$ 建议动作 $a_i$。若在收到建议 $a_i$ 后没人愿意单方面改成 $a_i'$，即对所有 $i$ 及所有 $a_i, a_i' \in S_i$ 满足
$$
\sum_{a_{-i}} p(a_i, a_{-i})\big(u_i(a_i, a_{-i}) - u_i(a_i', a_{-i})\big) \ge 0,
$$
   则 $p$ 称为相关均衡。**神奇的是**：这组不等式与 $p(a) \ge 0$、$\sum_a p(a) = 1$ 全是关于变量 $p(a)$ 的**线性约束**！在显式给出的正则式博弈中（输入本身包含 $\prod_i m_i$ 个效用项），求一个相关均衡（甚至最大化总社会福利的 CE）只需解一次**线性规划（LP）**，因此落在 $\mathsf{P}$ 中！（注：对紧凑表示的多数多人博弈，Papadimitriou–Roughgarden 2008 进一步用椭球法在多项式时间内找到了 CE。）
2. **粗相关均衡（Coarse Correlated Equilibrium, CCE）**：比 CE 更弱——只要求 Agent 在**看到建议之前**觉得“听协调者的”不比“无脑固定选某个动作 $a_i'$”差：
$$
\mathbb{E}_{a \sim p}[u_i(a_i, a_{-i})] \ge \mathbb{E}_{a \sim p}[u_i(a_i', a_{-i})] \qquad \forall i, \forall a_i' \in S_i.
$$
   它和在线学习中的**无悔算法（No-Regret Learning）**之间有一条极其漂亮的桥梁！

:::theorem 无悔学习收敛到 $\varepsilon$-CCE 与 Hedge/MWU 悔值界
1. **无悔 $\implies$ $\varepsilon$-CCE**：在重复博弈的第 $t = 1, \dots, T$ 轮，每个参与者 $i$ 独立使用在线学习策略产生混合策略 $\sigma_i^{(t)}$（设效用 $u_i \in [0,1]$），其外部平均悔值为
$$
\frac{R_i(T)}{T} = \frac{1}{T}\max_{a_i' \in S_i}\sum_{t=1}^T \Big(u_i(a_i', \sigma_{-i}^{(t)}) - u_i(\sigma_i^{(t)}, \sigma_{-i}^{(t)})\Big).
$$
   若每个参与者都满足 $R_i(T)/T \le \varepsilon$，则历史平均联合分布 $\bar{p} = \frac{1}{T}\sum_{t=1}^T \big(\sigma_1^{(t)} \times \cdots \times \sigma_K^{(t)}\big)$ 必为一个 **$\varepsilon$-粗相关均衡**。
2. **乘法权重更新（MWU / Hedge，Littlestone–Warmuth 1994；Freund–Schapire 1997）**：面对任意 $m \ge 2$ 个专家与损失序列 $\ell_t \in [0,1]^m$（对博弈只需令 $\ell_t(j) = 1 - u_i(j, \sigma_{-i}^{(t)})$），初始化权重 $w_1(j) = 1$；每轮按 $p_t(j) = w_t(j) / \Phi_t$（其中 $\Phi_t = \sum_j w_t(j)$）出牌，观察损失后按 $w_{t+1}(j) = w_t(j) e^{-\eta \ell_t(j)}$ 更新。取学习率 $\eta = \sqrt{\frac{2\ln m}{T}}$，则总悔值满足
$$
R(T) = \sum_{t=1}^T \langle p_t, \ell_t \rangle - \min_{j^* \in [m]} \sum_{t=1}^T \ell_t(j^*) \le \sqrt{2T\ln m} = O\!\left(\sqrt{T\ln m}\right).
$$
   从而仅需 $T \ge \frac{2\ln m}{\varepsilon^2}$ 轮分布式更新，所有 Agent 的经验平均分布即收敛至 $\varepsilon$-CCE！
:::

:::proof 完整简洁证明
**第 1 部分**：按定义展开 $\bar{p}$ 上的期望即可。对任意参与者 $i$ 与固定动作 $a_i' \in S_i$：
$$
\mathbb{E}_{a \sim \bar{p}}\big[u_i(a_i', a_{-i}) - u_i(a_i, a_{-i})\big] = \frac{1}{T}\sum_{t=1}^T \Big(u_i(a_i', \sigma_{-i}^{(t)}) - u_i(\sigma_i^{(t)}, \sigma_{-i}^{(t)})\Big) \le \frac{R_i(T)}{T} \le \varepsilon.
$$
（因为 $\sigma_i^{(t)}$ 与 $\sigma_{-i}^{(t)}$ 乘积独立，直接满足 $\varepsilon$-CCE 定义。）

**第 2 部分（势函数法）**：记当轮期望损失 $L_t = \sum_{j=1}^m p_t(j)\ell_t(j)$。利用初等不等式 $e^{-z} \le 1 - z + \frac{z^2}{2}$（对所有 $z \ge 0$ 成立：令 $f(z) = 1 - z + \frac{z^2}{2} - e^{-z}$，则 $f(0) = f'(0) = 0$ 且 $f''(z) = 1 - e^{-z} \ge 0$），代入 $z = \eta \ell_t(j) \ge 0$ 并利用 $\ell_t(j)^2 \le 1$，得 $e^{-\eta\ell_t(j)} \le 1 - \eta\ell_t(j) + \frac{\eta^2}{2}$。

**势函数上界**：
$$
\Phi_{t+1} = \sum_{j=1}^m w_t(j) e^{-\eta\ell_t(j)} \le \sum_{j=1}^m w_t(j)\left(1 - \eta\ell_t(j) + \frac{\eta^2}{2}\right) = \Phi_t\left(1 - \eta L_t + \frac{\eta^2}{2}\right) \le \Phi_t \exp\!\left(-\eta L_t + \frac{\eta^2}{2}\right),
$$
最后一步用了 $1 + u \le e^u$（$\forall u \in \mathbb{R}$）。连乘 $t = 1, \dots, T$（注意 $\Phi_1 = m$）：
$$
\Phi_{T+1} \le m \exp\!\left(-\eta\sum_{t=1}^T L_t + \frac{\eta^2 T}{2}\right).
$$

**势函数下界**：对任意单个固定专家 $j^* \in [m]$，各项非负，故
$$
\Phi_{T+1} = \sum_{j=1}^m w_{T+1}(j) \ge w_{T+1}(j^*) = \exp\!\left(-\eta\sum_{t=1}^T \ell_t(j^*)\right).
$$

联立上下界并两边取自然对数：
$$
-\eta\sum_{t=1}^T \ell_t(j^*) \le \ln m - \eta\sum_{t=1}^T L_t + \frac{\eta^2 T}{2}.
$$
移项除以 $\eta > 0$，得
$$
\sum_{t=1}^T L_t - \sum_{t=1}^T \ell_t(j^*) \le \frac{\ln m}{\eta} + \frac{\eta T}{2}.
$$
代入 $\eta = \sqrt{\frac{2\ln m}{T}}$（使右侧两项相等，达到 AM–GM 最小值），立即得到 $R(T) \le \sqrt{2T\ln m}$！
:::

:::warning 不要混淆 CCE 与 Nash 均衡！
无悔学习的快速收敛是“**经验平均分布**落入 $\varepsilon$-CCE”，并不代表逐轮策略 $\sigma^{(t)}$ 会收敛到 Nash 均衡！在一般和博弈中，MWU 动力学经常陷入周期循环，甚至把权重留在某些被支配或低福利的联合策略上；即便在双人零和博弈中，标准 MWU 的**末轮迭代（last iterate）**也会围绕均衡点不停绕圈（需改用乐观 MWU 等变体才能获得末轮收敛）。
:::

### 3.3 机制设计与 AI 激励相容的计算瓶颈

博弈论的逆问题是**机制设计（Mechanism Design）**：如何设计规则，让自利 Agent 为了最大化自身利益而主动说真话、做对齐行为？经典的**揭示原理（Revelation Principle，Gibbard 1973；Myerson 1981）**表明：任何机制在均衡下实现的结果，都可由一个“让 Agent 直接诚实上报私有偏好”的机制来实现。而 **VCG（Vickrey–Clarke–Groves）机制**则给出了完美的激励相容模板：挑选最大化总社会福利的配置 $x^* = \arg\max_{x \in \mathcal{X}} \sum_i v_i(x)$，并让每位参与者支付她因自身参与而给他人造成的“外部性损失”，从而保证**说真话是占优策略（DSIC）**。

但在计算复杂性面前，VCG 立刻撞墙：
1. **优化本身 $\mathsf{NP}$-难**：在组合拍卖（比如向多个 Agent 分配异构 GPU 集群与算力槽位）中，精确求解 $\arg\max_x \sum_i v_i(x)$ 是 $\mathsf{NP}$-难问题，且一般不可在多项式时间内近似到合理倍数。
2. **近似算法会毁掉诚实性**：更致命的是，如果把一个启发式或近似算法直接塞进 VCG 的支付公式，**占优策略激励相容性会彻底崩塌**——聪明的 Agent 会故意虚报偏好来诱导近似算法犯对自己有利的错误！这正是 Nisan 与 Ronen（1999）开创**算法机制设计（Algorithmic Mechanism Design）**的出发点，也是今天 AI 系统里“如何设计难以被 Reward Hacking 或虚报欺骗的多 Agent 激励协议”的深层理论约束。

---

## 4. 2026 年底全课程全景大合龙与真正悬而未决的开放问题

站在 2026 年 12 月的学术前沿回望 M0–M8，计算复杂性理论刚刚经历了半个世纪以来最剧烈的范式地震。为严防“把刚挂出 Lean 4 的预印本误当作已定案教科书定理”，本章所有论断严格执行**四级确定性标尺**：

- 🟢 **经典定论 / 顶会同行评议确认**（含 Cook–Mertz STOC 2024、Ryan Williams STOC 2025 / JACM 2026 平方根空间模拟）；
- 🔵 **2026 突破 · 多方独立验证或已有初等人类证明**（仍需关注后续常数优化与完整学界吸收）；
- 🟣 **2026 前沿 · 附 Lean 4 机器形式化，全面人工同行评审进行中**（机器确认了相对于其形式化声明的逻辑链，但顶层规范等价性与人类可读理解仍在审校）；
- 🟡 **截至 2026.12 依然严格开放**。

### 4.1 五大终极边界映射表（M0–M8 全景合龙）

| 终极边界 | 涉及模块 | 核心证明原语 | 里程碑定理与 2025–2026 状态标尺 | AI 时代直接映射 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 表达力与空间边界**（哪些架构根本算不了什么；时间能省多少空间） | **M0** 计算地基；**M2** 电路与深度 | 对角化；多项式逼近（Razborov–Smolensky）；树求值模拟归约 | 🟢 时间/空间层级定理 · $\mathsf{AC}^0 \subsetneq \mathsf{TC}^0 \subseteq \mathsf{NC}^1$ · Cook–Mertz（STOC 2024） · **Ryan Williams（STOC 2025 / JACM 2026）** $\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(\sqrt{t\log t})$；🟡 $\mathsf{TC}^0 \stackrel{?}{=} \mathsf{NC}^1$ · $\mathsf{ACC}^0 \stackrel{?}{=} \mathsf{TC}^0$ | 常数层 Transformer/SSM 落在 $\mathsf{TC}^0$，难以无 CoT 追踪 $S_5$ 状态；CoT 用串行步数换深度跃迁至 $\mathsf{P}$；平方根空间模拟揭示时间—显存重计算的根本非平凡可压缩性 |
| **2. 效率、显存与博弈边界**（即使能算，瓶颈卡在哪） | **M0**；**M1** $\mathsf{TFNP}/\mathsf{CLS}$；**M3** 细粒度与通信；**M8** 量子与博弈 | 归约小组件；薄矩阵乘积与 GIR；愚弄集与矩阵秩；量子混合论证 | 🟢 梯度下降 $\mathsf{CLS}$-complete · Disjointness $\Omega(n)$ 无条件通信墙 · BBBV $\Omega(\sqrt{N})$ · 2-NASH $\mathsf{PPAD}$-complete；🔵 **ETH/SETH 证伪**（2026.10 双独立 Lean 4；2026.11 Mazor–Pass ECCC TR26-347） · **3SUM $O(n^{1.9992})$ 与 APSP $O(n^{2.9995})$**（2026.10 Alman–Vassilevska Williams + Claude；Lovett/Karingula 简化）；🟡 **OV 假设孤堡** | Attention 有界幅值二次相变现由孤悬的 OV 与无条件通信墙守卫（KV-Cache 显存与单层多跳瓶颈）；ETH（$n>10^{108}$）、3SUM/APSP 突破属银河系渐近阶，未改写现实算子工程；多 Agent 均衡难以自动到达 |
| **3. 验证、去随机与监督边界**（验解比找解容易多少；结构算法新图景） | **M1** $\mathsf{P}/\mathsf{NP}$；**M4** 随机、对数空间与 $\mathsf{\#P}$；**M5** 交互证明与 PCP；**M8** 博弈机制 | 电路 Cook–Levin；反浓度与对数空间去随机化；算术化、并行重复与 Lean 4 核验 | 🟢 Schwartz–Zippel · 积和式 $\mathsf{\#P}$-complete · Sum-Check · $\mathsf{IP}=\mathsf{PSPACE}$ · PCP 定理；🟣 **$\mathsf{L}=\mathsf{RL}=\mathsf{BPL}$**（2026.09/10 OpenAI） · **$\mathsf{VP}\neq\mathsf{VNP}$（任意域）**（2026.11 Anthropic + OpenAI） · **$\omega = 9/4$ 与 Valiant 层级分离**（2026.11 OpenAI） · **UGC 2026**（2026.10 OpenAI + Moshkovitz ECCC TR26-353 导读） | RLVR 可验证奖励的第一性原理；**Lean 4 内核本质上是确定的 $\mathsf{P}$ 类验证器**，让 AI 搜索超长证明成为可机检的可信监督闭环；双高效辩论与 PVG 监督；VCG 近似失真 |
| **4. 学习、压缩与后量子密码边界**（为何有的分布学不动，哪些格结构被撬动） | **M4** 去随机化；**M6** 平均情况与密码学；**M7** 元复杂性；**M8** 量子算法 | 硬度换随机性；混合论证与 SQ 下界；压缩归约；对偶整格离散高斯量子采样与子格滤链 | 🟢 Impagliazzo 五世界 · SQ/低次界 · PRF 水印/后门 · Liu–Pass 定理（$\text{OWF} \iff \text{Avg-Case } K^t$）；🟣 **有界秩模格/理想格准多项式量子算法** $2^{O((k^4+k^2\log n)^2)}$（2026.11 Anthropic，银河系算法）；🟡 一般无结构 LWE（Regev 2005） · 经典 Pessiland 与 Quantum Pessiland | LPN / Planted Clique 统计-计算三相图；“压缩即智能”受时间界 $K^t$ 约束；白盒不可检测后门与无损隐形水印；NIST ML-KEM/ML-DSA 现实参数（$n=256$）受 $>2^{10400}$ 热力学墙保护，但须关注 Quantum Pessiland（微密码与无 OWF 边界） |
| **5. 证明自身极限**（三大障碍何处仍固若金汤、何处出现破壁） | **M0** 对角化；**M7** 三大障碍与代数电路；**M8** 量子相对化 | 自指与障碍诊断（Relativization / Natural Proofs / Algebrization）；Algorithmic Method | 🟢 Baker–Gill–Solovay · Razborov–Rudich · Aaronson–Wigderson · Williams $\mathsf{NEXP}\not\subseteq\mathsf{ACC}^0$ · Raz–Tal（$\mathsf{BQP}^A \not\subseteq \mathsf{PH}^A$）；🟣 **代数破壁候选**（$\mathsf{VP}\neq\mathsf{VNP}$ over every field）；🟡 布尔三大障碍未破（$\mathsf{P}\stackrel{?}{=}\mathsf{NP}$ · $\mathsf{BQP}$ vs $\mathsf{NP}$） | 揭示为何“人类 + AI + Lean 4”能在非布尔代数分离、上界搜索与特定障碍薄弱区撕开突破口，却仍未正面击穿最顽固的布尔电路主峰与量子相对化高墙 |

### 4.2 截至 2026 年 12 月：哪些大地震仍在审校（🔵/🟣），哪些堡垒依然真正开放（🟡）？

把“仍在深度同行评审与简化中的震撼突破”与“截至 2026 年底依然严格开放的终极问题”分栏列清，是保持学术诚实性的第一准则。

#### A. 2026 年大地震中处于深度人工审校与简化期的核心命题（🔵 / 🟣）

1. **ETH / SETH 证伪的最终公认与最优亚指数阶（🔵）**：2026 年 10 月 OpenAI 与 Anthropic 先后给出双独立 Lean 4 形式化证伪（仅在 $n > 10^{108}$ 显出优于暴力枚举的渐近优势），2026 年 11 月 Noam Mazor 与 Rafael Pass（ECCC TR26-347）进一步给出了基于 **GIR 原语**的初等人类证明。目前焦点已从“是否真伪”转向完整学界消化吸收、压低巨大常数，以及追问 $k$-SAT 的最优亚指数时间阶究竟落在哪里。
2. **3SUM $O(n^{1.9992})$ 与 APSP $O(n^{2.9995})$ 及其常数压降（🔵）**：2026 年 10 月 Alman–Vassilevska Williams 与 Claude 协作打破了多项式时间细粒度两大经典壁垒，随后已有 Shachar Lovett 与 Karingula 的简化证明。学界正检验这些薄矩阵乘积新技巧能将指数继续压低多少，以及它会如何重绘细粒度归约拓扑。
3. **$\mathsf{VP} \neq \mathsf{VNP}$（任意域）、$\omega = 9/4$ 与 Valiant 层级分离（🟣）**：2026 年 11 月 Anthropic 与 OpenAI 联合推进了任意域上的 $\mathsf{VP} \neq \mathsf{VNP}$ 分离，同期 OpenAI 发布了 $\omega = 9/4$（矩阵乘法指数突破）与 Valiant 层级分离，均附 Lean 4 形式化。全面人工同行评审仍在进行中——除了逐项审计形式化依赖与代数特征边缘条件外，学界最渴望从中提炼出人类可直觉把握的几何不变量，并看清 $\omega = 9/4$ 是否又是一道新的结构墙。
4. **UGC（唯一博弈猜想）2026 证明的全面验证（🟣）**：2026 年 10 月 OpenAI 发布了附 Lean 4 形式化的 UGC 证明，配合 Moshkovitz（ECCC TR26-353）导读。由于 UGC 牵动 MAX-CUT、Vertex Cover 等一整片最优化问题的不可近似紧界，全面人工审校与逐引理核验仍是 2027 年的核心任务。
5. **$\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$ 的内存记账与规范核验（🟣）**：2026 年 9–10 月 OpenAI 发布附 Lean 4 形式化的 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$。对数空间类对机器模型极其敏感（只读输入带、单向/双向随机带、精确工作带位宽记账），审校核心在于严格确认形式化陈述与经典复杂性教科书定义毫无“规范偏移”——且即便它完全坐实，非确定性的 $\mathsf{NL} \stackrel{?}{=} \mathsf{L}$ 依然开放（🟡）。
6. **有界秩结构化格量子算法的常数能否压低到非银河系级别？（🟣）**：围绕 Anthropic 2026 年 11 月的 283 页主论文与 Lean 4 形式化，密码学与理论界不仅在开展全面人工通读，更盯着一个牵动全球基础设施的问题：针对 ML-KEM-512 / ML-DSA-44 实用参数所需的 $> 2^{10400}$ 中间维度，究竟是离散高斯采样 + 子格滤链方法无法规避的内在壁垒，还是可能被后续论文压低到非银河系级别？

:::insight 2026 年新常识：Lean 4 编译通过 ≠ 人工同行评审完成
机器形式化证明内核（如 Lean 4）是一个确定的 $\mathsf{P}$-时间验证器：它保证**只要顶层定理陈述与公理集本身正确，推导过程就零逻辑漏洞**。但它**不能**自动防止“形式化定义悄悄放宽了条件、偷换了计算模型或遗漏了特征/边界限制”（即**规范对齐漏洞**），也不能自动替人类凝练可迁移的概念理解。这正是上述 🟣 命题至今仍标为“审校中”的原因。
:::

#### B. 截至 2026 年 12 月依然严格开放的 6 大终极堡垒（🟡）

以下六个核心问题截至 2026 年 12 月**全部仍处于严格开放状态**——任何声称“已用某个大模型或机器搜索彻底证明了它们”的说法都违背数学诚实性：

1. **$\mathsf{P} \stackrel{?}{=} \mathsf{NP}$ 与 $\mathsf{NP} \stackrel{?}{=} \mathsf{coNP}$（以及 $\mathsf{P} \stackrel{?}{=} \mathsf{BPP}$）**：尽管代数世界传出 $\mathsf{VP} \neq \mathsf{VNP}$（🟣）与低空间去随机化 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$（🟣）的捷报，布尔电路与多项式时间层的三座主峰依然纹丝不动；与之相伴，**$\mathsf{NL} \stackrel{?}{=} \mathsf{L}$**、**$\mathsf{BQP}$ vs $\mathsf{NP}$** 及**一般无结构 LWE** 的量子困难性也全部严格开放。
2. **$\mathsf{TC}^0 \stackrel{?}{=} \mathsf{NC}^1$ 与 $\mathsf{ACC}^0 \stackrel{?}{=} \mathsf{TC}^0$**：即便在非均匀设定下，我们仍无法无条件分离常数深度多数门电路与对数深度公式电路（以及常数模门与多数门）。这直接决定固定层数 Transformer 与并行化 SSM 在无 CoT、有界精度条件下，是否被绝对锁死在无法解 $S_5$ 等正则语言字问题的笼子里。
3. **孤悬的 OV 假设（Orthogonal Vectors Hypothesis）**：在 ETH、SETH、3SUM 与 APSP 先后被 2026 年突破撕开缺口（🔵）后，过去借助 SETH 建立的 Softmax Attention、编辑距离与 LCS 二次下界归约链失去了上游支柱，**OV 假设成为硕果仅存的细粒度孤堡**。未来几年最扣人心弦的悬念之一是：OV 究竟会守住 Attention 的亚二次下界，还是成为下一张倒下的多米诺骨牌？
4. **经典 Pessiland 是否存在、强平均情况 $\mathsf{NP}$ 下界与 $\mathsf{MCSP}$ 是否 $\mathsf{NP}$-complete**：虽然 M7 的 Liu–Pass 定理打通了平均情况 $K^t$ 困难性与单向函数（OWF），但我们仍无法排除经典 **Pessiland**（平均情况 $\mathsf{NP}$ 难、却无单向函数的最糟世界），也未完全厘清其量子对应物（**Quantum Pessiland** / 无经典 OWF 却存在量子微密码原语的边界）。同时，元复杂性暴风眼中心——最小电路规模问题 $\mathsf{MCSP}$ 是否 $\mathsf{NP}$-complete——依然悬而未决。
5. **真实自然数据分布为何绕开 $\mathsf{CLS}$ 与 SQ 墙**：最坏情况非凸驻点寻找是 $\mathsf{CLS}$-complete，奇偶性与种植团在统计查询（SQ）和低次多项式框架下存在显著计算鸿沟；但自然语言、视觉与物理信号却能被 SGD/AdamW 高效拟合。至今仍缺乏一个既贴合真实分布、又能给出严格收敛保证与可证伪预测的“隐式结构数学刻画”。
6. **从 Lean 4 形式规范对齐到开放世界的可扩展监督**：2026 年 AI 数学海啸恰恰印证了 M5 的深刻预言——**凡是存在确定性 $\mathsf{P}$-时间验证器（如 Lean 4 内核）的封闭域，AI 证明发现与强化搜索就能爆发式扩展**。但现实开放世界缺乏完美无漏洞的形式内核：从“形式定理陈述是否忠实表达人类意图”的规范对齐风险，到真实 LLM 辩手之间**高度相关的系统性错误**、分布偏移与验证器被 Reward Hacking 欺骗，如何把严谨健全性迁移到开放世界仍是 AI 安全理论最紧迫的缺口。

---

## 5. 四大硬核毕业 Capstone 路线

理解复杂性理论最好的检验，不是背诵二十个复杂性类的包含符号，而是**把其中的一个边界真正搬到代码、实验相图或形式化规范审计报告上**。下面的规划器内置了全部四条 Capstone 路线（A 架构边界 / B 可扩展监督 / C 统计-计算相变 / D 2026 前沿证明拆解与 Lean 4 规范审计），支持勾选进度并一键生成 Markdown 规格书；请务必遵守两条科研底线：**严格区分有限规模 $n$ 下的实证相变曲线与渐近意义上的数学定理**，以及**严格区分机器形式化“编译通过”与人工同行评审确认的语义等价定理**。

```viz
{"id": "capstone-planner", "caption": "交互切换全部四条 Capstone 路线（含新增路线 D：2026 前沿证明拆解与 Lean 4 规范审计），勾选里程碑并一键生成 Markdown 项目规格书。"}
```

### 路线 A：架构边界实证（连接 M2 + M3）
- **核心问题**：在控制参数量、数据规模与数值精度的前提下，混合架构（如 **Hybrid SSM–Attention** 或 **Looped / Universal Transformer**）能否跨过标准定深 Transformer 的 $\mathsf{TC}^0$ 状态追踪上限，或突破 Attention 的有界元素二次相变墙（如今由孤悬的 OV 假设守卫）？
- **实验设计**：
  1. 复现基准：实现 $S_5$ 群元素乘积序列追踪（对比可解群 $A_4/C_m$ 与不可解群 $S_5$）及 CoT 步数缩放实验（对照 Merrill–Sabharwal 2023/2024 与 Feng et al. 2023 预测），或复现 Alman–Song（2023）Softmax Attention 矩阵元素界 $B$ 跨越 $\sqrt{\ln n}$ 时的亚二次近似相变。
  2. 受控对照：在同一任务族上横扫序列长度 $n$（训练分布内与长度外推 $2n, 4n$）、循环/网络深度 $L$、浮点精度（`bf16` vs `fp32` vs `fp64`），绘制“准确率/近似误差”二维热力相图。
- **关键指标与防坑清单**：报告长度外推准确率、所需 CoT/循环步数与理论深度下界的比值；务必排除“模型靠背诵训练长度模数或词表捷径”的假阳性，并显式记录优化器收敛失败 vs 表达力上限的区分消融。

### 路线 B：可扩展监督原型（连接 M1 + M5 + M8）
- **核心问题**：当监督裁判（weak verifier）算力或上下文窗口严格弱于求解者（strong prover）时，对抗性交互证明 / 辩论博弈能否真正提升弱裁判的“抓包率”与人类/弱模型可读性？对照具备 Lean 4 确定性 $\mathsf{P}$-验证器的封闭域，无形式内核的开放域监督究竟损失在哪？
- **实验设计**：
  1. 任务选型：选择**可程序化精确判真、但难以靠弱裁判一眼看出**的推理任务，如小型布尔电路/算术电路求值、3-SAT 不可满足性局部检验或有向图 $s$-$t$ 连通性。
  2. 协议对比：搭建两组对比系统——基线为“仅奖励最终答案正确率（RLVR）”；实验组为**双高效辩论（Debate）**或 **Prover–Verifier Game（PVG，参考 Irving–Christiano–Amodei 2018 与 Kirchner et al. 2024）**，并在不同“狡猾造假者（sneaky prover）”强度与裁判预算下评测。
- **关键指标与防坑清单**：量化**健全性漏洞（false accept rate）**、**完备性（true accept rate）**、**混淆度（obfuscation / 弱裁判置信度校准误差）**与辩论轮数开销；重点记录“双方共享盲区导致相关错误”的真实失败案例，而非只展示成功样张。

### 路线 C：统计-计算相变实验台（连接 M4 + M6 + M7）
- **核心问题**：在存在严格理论统计-计算鸿沟（Statistical-Computational Gap）的合成任务上，真实梯度下降 / Adam / 小型 Transformer 到底停在哪条理论边界上——信息论界、SQ 界，还是低次多项式界？
- **实验设计**：
  1. 任务选型：实现带噪稀疏奇偶性（Sparse $k$-Parity / **LPN** 简化版）或 **Planted Clique** 检测任务。
  2. 理论基准线叠加：在同一坐标系上精确标出**信息论样本门槛**（$\Theta(k\log n)$ 级别 / $K \approx 2\log_2 n$）、**SQ 或低次多项式门槛**（如奇偶性对应 $\Omega(n^{\Omega(k)})$、种植团对应 $K \approx \sqrt{n}$），再叠加上 MLP/Transformer 在 SGD、AdamW、不同学习率与权重衰减下的实测收敛样本量与时间。
- **关键指标与防坑清单**：绘制“任务参数（如 $k, \eta$ 或团大小 $K$）× 训练计算量/样本量 $m$”的**三相相图**（不可能区 / 计算困难区 / 高效可学区）；务必通过多随机种子统计检验区分“真平台期（plateau）”与“偶然初始化卡死”，并明确标注有限 $n$ 下常数因子带来的过渡带宽度。

### 路线 D：2026 前沿证明拆解与形式化规范审计（连接 M0 + M3 + M4 + M5 + M7 + M8）
- **核心问题**：面对 2025–2026 年“人类 + AI + Lean 4”催生的超长证明海啸，如何从只会背诵结论的旁观者，成长为能**独立拆解核心归约原语、审计机器形式化顶层规范对齐漏洞**的研究者？
- **三选一攻坚轨道**：
  1. **轨道 D1（🟢 经典确认突破精读）：Ryan Williams（STOC 2025 / JACM 2026）平方根空间模拟** —— 完整拆解 $\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(\sqrt{t\log t})$ 如何将带时间界计算转化为对 **Cook–Mertz（STOC 2024）树求值（Tree Evaluation）**算法的归约，逐行核算 $\sqrt{\log t}$ 空间因子的来源，并用 Python/Rust 编写一个玩具参数规模的树求值模拟器验证空间复用机制。
  2. **轨道 D2（🔵 初等人类简化证明复现）：GIR 初等 ETH 证伪或 3SUM 薄矩阵乘积** —— 二选一：完整复现并讲透 **Noam Mazor & Rafael Pass（ECCC TR26-347，2026.11）** 的 **GIR 原语与初等 ETH 证伪**（显式核算实用阈值 $n_0$ 如何飙升至天文量级）；或者拆解 **Shachar Lovett**（及 Karingula）对 **Alman–Vassilevska Williams + Claude（2026.10）3SUM $O(n^{1.9992})$ 薄矩阵乘积**的简化证明，并实测对比其与传统 $O(n^2)$ 算法的运行曲线及理论交叉点。
  3. **轨道 D3（🟣 Lean 4 顶层定理规范审计报告）**：克隆 `anthropics/formal-math` 或 `openai/math` 中一个具体 Lean 4 仓库（可选方向：$\mathsf{L}=\mathsf{RL}=\mathsf{BPL}$、$\mathsf{VP}\neq\mathsf{VNP}$、$\omega=9/4$、UGC 或有界秩结构化格量子算法），**无需硬啃全部数万行内部引理**，而是交付一份可复现的**规范对齐审计报告（Specification Alignment Audit）**：
     - 逐项核对顶层 `theorem` 声明用到的核心定义（如只读输入带/随机带/对数空间位宽、代数电路模型与域特征假设、格参数与误差阈值、量词先后顺序）是否与经典复杂性教科书定义严格等价；
     - 运行 `lake` 构建与 `#print axioms`，核查证明仅依赖 Lean 4 标准公理（`propext`、`Classical.choice`、`Quot.sound`），排除 `sorry`、自定义 `axiom` 或隐藏公理扩展；
     - 审查退化边界与隐含常数（如“对充分大的 $n \ge n_0$”是否遮蔽了银河系量级常数），并按本课程四级确定性标尺给出诚实评估。
- **关键指标与防坑清单**：报告必须包含一份“**声明 vs 经典定义逐条对照表**”、一份可复现的依赖/公理验证日志（轨道 D3），或一段清晰的常数与交叉点核算（轨道 D1/D2）；严禁把 🟣 审校中的预印本写成已完全同行评议定论的 🟢 定理，严禁将“代码编译通过”等同于“规范语义无漏洞”。

---

## 6. 分层练习

:::exercise Q1（基础计算）Grover 的精确命中率与“过转灾难”
设搜索空间大小 $N = 2^{10} = 1024$，存在唯一标记项 $w$。
1. 计算精确旋转半角 $\frac{\theta}{2}$、理论最优步数 $k_{\mathrm{opt}} = \left\lfloor \frac{\pi}{2\theta} \right\rfloor$ 与经典近似步数 $k^* = \left\lfloor \frac{\pi}{4}\sqrt{N} \right\rfloor$，验证二者是否一致；
2. 求出执行 $k^*$ 步后测量命中 $w$ 的精确概率 $P_{k^*}$（保留至少 5 位有效数字），并与下界 $1 - \frac{1}{N}$ 以及相邻步数 $P_{k^*-1}, P_{k^*+1}$ 对比；
3. 若工程师误以为“多跑一倍更保险”，实际运行了 $2k^*$ 步，命中概率 $P_{2k^*}$ 会跌到多少？它与完全不查询时的盲猜概率 $P_0 = \frac{1}{N}$ 相比如何？

:::hint
直接使用公式 $\sin\frac{\theta}{2} = \frac{1}{\sqrt{N}} = \frac{1}{32}$ 与 $P_k = \sin^2\!\left(\frac{2k+1}{2}\theta\right)$。计算 $2k^* = 50$ 时，注意角度 $\frac{101}{2}\theta$ 距离 $\pi$ 有多近！
:::

:::solution
**1. 旋转角与最优步数**

由 $\sqrt{N} = 32$ 得
$$
\frac{\theta}{2} = \arcsin\!\left(\frac{1}{32}\right) \approx 0.03125509\text{ rad}, \qquad \theta = 2\arcsin\!\left(\frac{1}{32}\right) \approx 0.06251018\text{ rad}.
$$
计算两个取整指标：
- $\frac{\pi}{2\theta} \approx \frac{3.14159265}{0.12502035} \approx 25.128649 \implies k_{\mathrm{opt}} = 25$；
- $\frac{\pi}{4}\sqrt{N} = 8\pi \approx 25.132741 \implies k^* = 25$。

二者在 $N = 1024$ 上完全一致，最优步数为 $25$ 步（而经典随机无放回搜索期望需约 $N/2 = 512$ 次查询）。

**2. 最优步数与相邻步数的命中概率**

在 $k^* = 25$ 步时，极角为
$$
\phi_{25} = \frac{2\cdot 25 + 1}{2}\theta = 51 \arcsin\!\left(\frac{1}{32}\right) \approx 1.59400951\text{ rad}.
$$
相比 $\frac{\pi}{2} \approx 1.57079633\text{ rad}$ 仅微微越过 $\delta_{25} \approx +0.02321319\text{ rad}$。因此：
$$
P_{25} = \sin^2(1.59400951) = \cos^2(0.02321319) \approx 0.999461 \quad (99.95\%).
$$
验证理论下界：$1 - \frac{1}{1024} \approx 0.999023$，确实有 $P_{25} > 1 - \frac{1}{N}$！对比相邻两步：
- $P_{24} = \sin^2\!\left(49\arcsin\frac{1}{32}\right) \approx 0.998457$（$99.85\%$）；
- $P_{26} = \sin^2\!\left(53\arcsin\frac{1}{32}\right) \approx 0.992669$（$99.27\%$）。

$k^* = 25$ 确实是全局峰值！

**3. 误跑 $2k^* = 50$ 步后的灾难性跌落**

当 $k = 50$ 时，极角转到了
$$
\phi_{50} = \frac{2\cdot 50 + 1}{2}\theta = 101 \arcsin\!\left(\frac{1}{32}\right) \approx 3.15676394\text{ rad},
$$
刚好跨过 $\pi \approx 3.14159265\text{ rad}$ 约 $+0.01517128\text{ rad}$！因此
$$
P_{50} = \sin^2(3.15676394) = \sin^2(0.01517128) \approx 0.000230 \quad (0.023\%).
$$
而完全不做任何查询、直接随机盲猜的命中概率是 $P_0 = \frac{1}{1024} \approx 0.000977$（$0.098\%$）。也就是说，**花了双倍查询成本，命中率反而暴跌到盲猜的四分之一左右**！
:::
:::

:::exercise Q2（定理运用）BBBV 定理给出少查询区分优势上界
假设给定一个黑盒相位神谕 $O$，要么是空神谕 $O_0 = I$，要么是从 $[N]$ 中均匀随机选出单个目标 $w$ 构造的 $O_w$（先抛公平硬币 $b \in \{0,1\}$ 决定给 $O_0$ 还是 $O_w$）。若量子算法 $\mathcal{A}$ 只被允许进行 $T = \frac{1}{10}\sqrt{N}$ 次查询：
1. 利用 2.2 节的 BBBV 精确不等式与纯态迹距离界，求算法输出区分优势 $\mathrm{Adv} = \left|\Pr_{w \sim [N]}[\mathcal{A}^{O_w} = 1] - \Pr[\mathcal{A}^{O_0} = 1]\right|$ 的严格上界；
2. 由此推导算法正确猜出硬币 $b$ 的最大成功概率 $\Pr[\hat{b} = b]$ 的上界；
3. （加分思考）实际用 Grover 跑 $T = \frac{1}{10}\sqrt{N}$ 步时命中目标的概率约是多少？这说明 BBBV 的 $O(T/\sqrt{N})$ 上界紧吗？

:::hint
对于第 1 问，设测量输出 $1$ 对应投影算子 $\Pi$，先用三角不等式把 $\left|\frac{1}{N}\sum_{w=1}^N (p_w - p_0)\right|$ 放缩到 $\frac{1}{N}\sum_{w=1}^N |p_w - p_0|$，再套用 $|p_w - p_0| \le \||\psi_T^w\rangle - |\psi_T\rangle\|$。第 2 问注意 $\Pr[\hat b = b] = \frac{1}{2} + \frac{1}{2}\mathrm{Adv}$。
:::

:::solution
**1. 区分优势 $\mathrm{Adv}$ 的上界**

设算法测量“判定为 $O_w$（输出 $1$）”对应的投影算子为 $\Pi$（$0 \preceq \Pi \preceq I$），记 $p_w = \langle \psi_T^w | \Pi | \psi_T^w \rangle$、$p_0 = \langle \psi_T | \Pi | \psi_T \rangle$。由全概率公式、三角不等式、2.2 节证明的纯态迹距离引理（$|p_w - p_0| \le \||\psi_T^w\rangle - |\psi_T\rangle\|$）以及 BBBV 平均距离上界：
$$
\mathrm{Adv} = \left|\frac{1}{N}\sum_{w=1}^N p_w - p_0\right| \le \frac{1}{N}\sum_{w=1}^N |p_w - p_0| \le \frac{1}{N}\sum_{w=1}^N \||\psi_T^w\rangle - |\psi_T\rangle\| \le \frac{2T}{\sqrt{N}}.
$$
代入 $T = \frac{1}{10}\sqrt{N}$：
$$
\mathrm{Adv} \le \frac{2 \cdot \frac{1}{10}\sqrt{N}}{\sqrt{N}} = \frac{1}{5} = 0.2.
$$
（注：若只用较粗的初等不等式 $|p_w - p_0| \le 2\||\psi_T^w\rangle - |\psi_T\rangle\|$，会得到更松的界 $0.4$；使用纯态迹距离界可精确紧到 $0.2$。）

**2. 猜测 $b \in \{0,1\}$ 的最大成功概率上界**

因为 $b = 0$（给出 $O_0$）与 $b = 1$（给出均匀随机 $O_w$）各占概率 $\frac{1}{2}$，算法输出 $\hat{b} \in \{0,1\}$ 的正确率为
$$
\Pr[\hat{b} = b] = \frac{1}{2}\Pr_{w}[\mathcal{A}^{O_w}=1] + \frac{1}{2}\big(1 - \Pr[\mathcal{A}^{O_0}=1]\big) = \frac{1}{2} + \frac{1}{2}\Big(\Pr_{w}[\mathcal{A}^{O_w}=1] - \Pr[\mathcal{A}^{O_0}=1]\Big) \le \frac{1}{2} + \frac{1}{2}\mathrm{Adv}.
$$
代入 $\mathrm{Adv} \le \frac{2T}{\sqrt{N}} = 0.2$：
$$
\Pr[\hat{b} = b] \le \frac{1}{2} + \frac{T}{\sqrt{N}} = 0.6.
$$
即使查询量达到 $0.1\sqrt{N}$，算法最多也只能比瞎猜（$0.5$）高出 $10$ 个百分点，绝不可能把错误率压到 $1/3$ 以下（$\ge 2/3$）。

**3. 与 Grover 实际表现的对比（扩展注记）**

当 $T = \frac{1}{10}\sqrt{N}$ 且 $N$ 较大时，Grover 旋转后的极角为 $\frac{2T+1}{2}\theta \approx 0.2\text{ rad}$，目标基态上的概率约 $\sin^2(0.2) \approx 0.0395 = \Theta(T^2/N)$！可见在 $T \ll \sqrt{N}$ 的极少查询区间，BBBV 的线性界 $O(T/\sqrt{N})$ 并不是最紧的——后续 Zalka（1999）与 Beals 等人的多项式方法表明，真正紧的区分/搜索成功率上界按 $\Theta(T^2/N)$ 缩放；但只要关注常数成功概率 $\Omega(1)$，二者都给出相同的最优复杂度阈值 $T = \Theta(\sqrt{N})$。
:::
:::

:::exercise Q3（核心证明）双人零和博弈 $\in \mathsf{P}$ vs 一般和博弈 $\mathsf{PPAD}$-complete
设双人零和有限博弈由收益矩阵 $A \in \mathbb{Q}^{m \times n}$ 定义：行玩家选混合策略 $x \in \Delta_m = \{x \in \mathbb{R}_{\ge 0}^m : \sum_{i=1}^m x_i = 1\}$，列玩家选 $y \in \Delta_n = \{y \in \mathbb{R}_{\ge 0}^n : \sum_{j=1}^n y_j = 1\}$，行玩家收益为 $x^\top A y$，列玩家收益为 $-x^\top A y$。
1. 将行玩家的极大极小问题 $\max_{x \in \Delta_m}\min_{y \in \Delta_n} x^\top A y$ 精确转化为一个线性规划（LP），写出全部约束与目标函数；
2. 利用 Lagrangian 推导出它的对偶 LP，并严格证明：由 LP 强对偶性得到的最优解对 $(x^*, y^*)$ 必构成该博弈的一个混合纳什均衡，且可在输入比特长度的多项式时间内（即 $\mathsf{P}$）求得；
3. 从代数结构上解释，为什么把条件改成“双人一般和博弈 $(A, B)$”（其中 $B \neq -A$）后，同样的 LP 魔法立刻失效，复杂性跳到了 $\mathsf{PPAD}$-complete？

:::hint
第 1 问利用线性函数在单纯形 $\Delta_n$ 上的最小值必在某个顶点 $j \in [n]$ 处取到，引入标量 $v$ 代表最低收益下界。第 2 问为不等式引入非负对偶变量 $y_j \ge 0$、为等式 $\sum_i x_i = 1$ 引入无符号限制的 $w \in \mathbb{R}$。
:::

:::solution
**1. 构造行玩家的原问题 LP（P）**

对任意固定的 $x \in \Delta_m$，函数 $y \mapsto x^\top A y = \sum_{j=1}^n y_j (A^\top x)_j$ 是概率分布 $y$ 的加权平均，故最小值必然在纯策略（顶点）处取到：
$$
\min_{y \in \Delta_n} x^\top A y = \min_{j \in [n]} \sum_{i=1}^m A_{ij} x_i.
$$
引入自由标量变量 $v \in \mathbb{R}$ 作为所有列回应收益的下界，得到**原问题 LP（P）**：
$$
\begin{aligned}
\max_{x \in \mathbb{R}^m,\, v \in \mathbb{R}} \quad & v \\
\text{s.t.} \quad & \sum_{i=1}^m A_{ij} x_i \ge v \qquad (\forall j \in [n]), \\
& \sum_{i=1}^m x_i = 1, \\
& x_i \ge 0 \qquad (\forall i \in [m]).
\end{aligned}
$$

**2. 推导对偶 LP（D）、验证均衡与多项式时间**

为 $n$ 条不等式 $\sum_i A_{ij}x_i - v \ge 0$ 引入非负乘子 $y_j \ge 0$（$j \in [n]$），为等式 $1 - \sum_i x_i = 0$ 引入无符号约束乘子 $w \in \mathbb{R}$，写出 Lagrangian：
$$
\mathcal{L}(x, v; y, w) = v + \sum_{j=1}^n y_j\left(\sum_{i=1}^m A_{ij}x_i - v\right) + w\left(1 - \sum_{i=1}^m x_i\right) = w + v\left(1 - \sum_{j=1}^n y_j\right) + \sum_{i=1}^m x_i\left(\sum_{j=1}^n A_{ij}y_j - w\right).
$$
要使 $\sup_{x \ge 0,\, v \in \mathbb{R}} \mathcal{L}(x, v; y, w) < +\infty$，自由变量 $v$ 的系数必须为 $0$，非负变量 $x_i$ 的系数必须 $\le 0$。于是得到**对偶问题 LP（D）**（恰为列玩家的极小极大问题）：
$$
\begin{aligned}
\min_{y \in \mathbb{R}^n,\, w \in \mathbb{R}} \quad & w \\
\text{s.t.} \quad & \sum_{j=1}^n A_{ij} y_j \le w \qquad (\forall i \in [m]), \\
& \sum_{j=1}^n y_j = 1, \\
& y_j \ge 0 \qquad (\forall j \in [n]).
\end{aligned}
$$

- **可行性与强对偶**：（P）显然可行（任取 $x \in \Delta_m$ 并设 $v = \min_j (A^\top x)_j$）；（D）也显然可行（任取 $y \in \Delta_n$ 并设 $w = \max_i (Ay)_i$）。由线性规划强对偶定理（同时给出 von Neumann 1928 极大极小定理的简明证明），二者均达到有限最优解 $(x^*, v^*)$ 与 $(y^*, w^*)$，且满足 $v^* = w^*$。
- **验证纳什均衡**：显然 $x^* \in \Delta_m,\, y^* \in \Delta_n$。对任意 $y \in \Delta_n$，由（P）的约束有 $(x^*)^\top A y = \sum_j y_j(A^\top x^*)_j \ge \sum_j y_j v^* = v^*$；对任意 $x \in \Delta_m$，由（D）的约束有 $x^\top A y^* = \sum_i x_i(Ay^*)_i \le \sum_i x_i w^* = w^* = v^*$。特别地把 $x = x^*, y = y^*$ 同时代入，夹逼得 $(x^*)^\top A y^* = v^*$。因此：
  - 对所有 $x \in \Delta_m$：$x^\top A y^* \le v^* = (x^*)^\top A y^*$（行玩家无利可图）；
  - 对所有 $y \in \Delta_n$：$-(x^*)^\top A y \le -v^* = -(x^*)^\top A y^*$（列玩家无利可图）。
  故 $(x^*, y^*)$ 是精确混合纳什均衡！
- **$\mathsf{P}$ 成员资格**：（P）与（D）均含 $O(m+n)$ 个变量与约束，且系数由有理矩阵 $A$ 直接给出，比特规模关于输入长度多项式有界。借助椭球法（Khachiyan, 1979）或内点法（Karmarkar, 1984），可在关于 $(m, n)$ 与 $A$ 的总比特长度的多项式时间内算出精确有理均衡解（即属于 $\mathsf{P}$）。

**3. 为何双人一般和博弈陡然跳到 $\mathsf{PPAD}$-complete？**

在一般和博弈 $(A, B)$ 中，两人的目标不再相反（$B \neq -A$），因此失去了“一人最大化 = 另一人最小化”的鞍点/对偶结构，也无法把均衡写成单个凸优化问题。纳什均衡的充要条件变为（互补松弛形式）：
$$
\begin{aligned}
& x \in \Delta_m, \; y \in \Delta_n, \quad Ay \le v_1 \mathbf{1}, \quad x^\top B \le v_2 \mathbf{1}^\top, \\
& x_i \big(v_1 - (Ay)_i\big) = 0 \; (\forall i), \qquad y_j \big(v_2 - (x^\top B)_j\big) = 0 \; (\forall j).
\end{aligned}
$$
注意最后两行是**非凸的双线性互补约束**（线性互补问题 LCP 的双矩阵版）：如果强行枚举“哪些动作概率 $> 0$”（支撑集 support），候选支撑组合高达 $2^{m+n}$ 个！虽然 Lemke–Howson 路径跟踪算法利用奇偶端点结构保证了均衡存在，但它本质上是 $\mathsf{PPAD}$ 中的有向路径追踪（最坏情况需指数步），正如 Chen–Deng（2006/2009）证明的那样，寻找一般和双人均衡已经是 $\mathsf{PPAD}$-complete。
:::
:::

:::exercise Q4（开放综合）为你的 AI 系统撰写“复杂性理论四维诊断卡”
从你的工作或研究领域挑选**一个**具体 AI 系统问题（例如：**长文本 RAG 检索增强生成**、**多步 Agent 规划**、**大模型知识蒸馏**、**LLM 隐形水印防篡改**），用全课程的理论透镜写一张“**复杂性理论四维诊断卡**”：
1. **计算模型维度**：它映射到哪种受限计算模型（$\mathsf{TC}^0$ / 带 CoT 的 $\mathsf{P}$ / 流式通信 / 量子电路 / 博弈）？真正的物理瓶颈是深度、显存还是通信轮数？
2. **最坏情况 vs 平均情况维度**：问题的最坏情况属于哪个类？真实工程场景为何能（或不能）绕开它？是否存在明显的统计-计算相变或 $\mathsf{TFNP}/\mathsf{CLS}/\mathsf{PPAD}$ 特征？
3. **验证不对称维度**：找到好解与验证好解的复杂性差多少？能否套用 RLVR、Sum-Check 或双高效辩论来设计可扩展监督？
4. **信息论或密码学下界维度**：它是否存在绕不过去的通信矩阵秩下界、SQ 下界、Kolmogorov 时间界 $K^t$，或者密码学假设（OWF / PRF / LWE）支撑或限制？

:::hint
不要写泛泛的“大模型很复杂”，务必给出**具体的数学对象**（如输入长度 $n$、上下文窗口 $W$、状态空间 $S$、安全参数 $\lambda$）并诚实标注哪些下界是**已证定理**、哪些只是你的**建模猜想**！
:::

:::solution
下面给出一份**满分示范模板**（以“**LLM 无损隐形水印与防改写鲁棒性**”为例），你可以对照四个维度检查自己的诊断卡是否达到同等精确度。

| 诊断维度 | 针对“LLM 无损隐形水印（安全参数 $\lambda$，输出长度 $T$）”的诊断 | 结论性质 |
| :--- | :--- | :--- |
| **1. 计算模型** | 生成端为一个受限时间 $t(\lambda)$ 的概率采样器（$\mathsf{BPP}$ 算法），持有私钥 $sk \in \{0,1\}^\lambda$；检测端持有 $sk$（对称检测）或公钥 $pk$（公开检测）；攻击者在时间 $\mathrm{poly}(\lambda)$ 内做改写（语义保持映射）。核心瓶颈在于**单步采样延迟（$O(1)$ 额外前向）**与**低熵文本上可用随机性比特数**。 | 建模定义 |
| **2. 最坏 vs 平均** | 我们需要的不是“最坏某一段输出能检出”，而是**对平均意义上的自然语言分布**无损不可区分（无水印分布与有水印分布对任意多项式时间无密钥观察者不可区分），且对高熵输出以压倒性概率检出。当文本熵极低（如重复词或确定性代码题）时，无损与高检出之间出现不可避免的相变。 | 严格框架（如 Christ–Gunn–Zamir 2024） |
| **3. 验证不对称** | 拥有私钥的检测者能在 $O(T)$ 时间内完成统计假设检验；没有私钥的外部用户（或伪造者）则无法区分水印文本与原始文本。若希望**无需泄露密钥也能公开验证**（类似非对称签名），则要面对“一旦人人可高效验证，攻击者就能用验证器做拒绝采样洗掉水印”的博弈反制！ | 理论洞察 + 部分定理 |
| **4. 信息与密码学下界** | **支撑端**：无损水印的存在性可由**伪随机函数（PRF）/ 单向函数（OWF）**严格构造（见 M6）——无密钥者统计上察觉不到任何分布偏移，且不能在不知道私钥时稳定去除水印而不破坏语义。；**限制端**：**信息论下界**表明，任何无损水印的检出信噪比受限于生成序列的经验熵 $H(x)$（确定性输出熵为 $0$ 时，完全无损与可检出逻辑矛盾）；**攻击端**，若攻击者能跑一个独立同等强度的改写模型把文本重新采样到语义等价流形上，任何只依赖局部 $n$-gram 统计的水印都会被擦除（Zhang et al. 2024 证明在强改写假设下存在根本鲁棒性权衡）。 | 密码学定理 + 信息论极限 |

**自检清单（供批改你自己的诊断卡）**：是否明确写出了输入规模参数？是否至少引用了一个本课程里具体学过的定理/下界工具（而非只说“很难”）？是否把“已证明的硬边界”与“需要实验验证的猜想”分栏标清？如果三条全满足，这份诊断卡就已经达到了把理论真正带回工程与科研一线的毕业水准！
:::
:::
