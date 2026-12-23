如果说上一模块（Module 0）建立了计算能力的绝对标尺——有些问题连图灵机都无法判定，有些问题只要多给一点时间或空间就能解出——那么本模块要回答的是整个现代计算机科学与人工智能最核心的日常经验：**为什么验证一个答案，往往比凭空找到它容易得多？** 从写代码与跑单元测试、写数学证明与 Lean 4 形式化内核校验（正是 2025–2026 年 AI 集中攻克复杂性理论悬案的第一性原理），到用可验证奖励强化学习（RLVR）训练推理大模型，背后的支点都是“验证—生成不对称”。更进一步，当我们从最坏情况的判定问题走向 AI 优化与多智能体博弈时，问题常常“保证有解”却依然难解——这将带领我们穿过电路版 Cook-Levin 定理、四个范式归约与多项式层级 $\mathsf{PH}$，进入 $\mathsf{TFNP}$、$\mathsf{PLS}$、$\mathsf{PPAD}$、梯度下降的 $\mathsf{CLS}$ 完全性，以及现代 SAT 求解器的底层天花板：证明复杂性与随机 3-SAT 相变（并在文末直面 2026 年底一个必须澄清的大新闻：为什么 ETH 已被证伪，却丝毫不动摇 $\mathsf{P} \stackrel{?}{=} \mathsf{NP}$ 与工业 CDCL 求解器？）。

---

## 1. 用验证者重新定义 $\mathsf{NP}$

传统教材常把 $\mathsf{NP}$ 介绍为“非确定性图灵机（Nondeterministic Turing Machine）在多项式时间内能分身猜出答案”。这种比喻虽然形象，却极易让人误以为 $\mathsf{NP}$ 依赖某种玄学的“并行宇宙”。在现代复杂性理论中，我们直接抛弃“分身”叙事，改用最朴素、也最贴近工程实践的**确定性验证者（Verifier）**来定义 $\mathsf{NP}$。

### 1.1 多项式时间验证者与基本包含关系

:::definition $\mathsf{P}$、$\mathsf{NP}$、$\mathsf{coNP}$ 与 $\mathsf{EXPTIME}$
设语言 $L \subseteq \{0, 1\}^*$ 是一个判定问题。

1. **多项式时间（$\mathsf{P}$）**：存在确定性图灵机 $M$ 和常数 $c \ge 1$，使得对所有输入 $x \in \{0, 1\}^*$，$M(x)$ 在 $O(|x|^c)$ 步内停机，且 $M(x) = 1 \iff x \in L$。
2. **非确定性多项式时间（$\mathsf{NP}$）**：存在确定性图灵机（称为**验证者**，Verifier）$V$ 以及多项式 $p, q$，使得 $V(x, w)$ 的运行时间至多为 $q(|x|)$（**注意：只依赖 $|x|$，而不依赖 $|w|$**），并且对所有 $x \in \{0, 1\}^*$：
$$
x \in L \iff \exists w \in \{0, 1\}^{\le p(|x|)}, \quad V(x, w) = 1.
$$
满足 $V(x, w) = 1$ 的字符串 $w$ 称为 $x \in L$ 的**证据 / 证书**（Witness / Certificate）。（我们也可以无失一般性地要求 $|w| = p(|x|) + 1$：只需采用单射编码 $w \mapsto 0^{p(|x|)-|w|} 1 w$，把所有长度 $\le p(|x|)$ 的串统一嵌入到 $\{0, 1\}^{p(|x|)+1}$ 中，并让验证者直接拒绝全零串 $0^{p(|x|)+1}$。）
3. **余非确定性多项式时间（$\mathsf{coNP}$）**：定义为 $\mathsf{NP}$ 中语言的补集类，即 $L \in \mathsf{coNP} \iff \overline{L} = \{0, 1\}^* \setminus L \in \mathsf{NP}$。展开量词后等价于：
$$
x \in L \iff \forall w \in \{0, 1\}^{\le p(|x|)}, \quad V(x, w) = 1,
$$
其中 $V(x, w)$ 是运行时间受限于 $\mathrm{poly}(|x|)$ 的确定性验证者（反例 $w$ 使得 $V(x, w) = 0$，即构成 $x \notin L$ 的短证据）。
4. **指数时间（$\mathsf{EXPTIME}$）**：$\mathsf{EXPTIME} = \bigcup_{c \ge 1} \mathsf{DTIME}(2^{n^c})$。
:::

:::warning 为何必须把 $V$ 的时间界定为 $q(|x|)$ 且把 $|w|$ 限制为 $\le p(|x|)$？
如果只要求 $V$ 在 $\mathrm{poly}(|x| + |w|)$ 时间内运行、却不限制 $|w|$ 的长度，那么对于一个超长问题，我们可以把一张指数规模的穷举表塞进 $w$ 里；$V$ 哪怕只是把 $w$ 读一遍就够了。加上 $|w| \le p(|x|)$ 后，所有合法证据的搜索空间被锁死在规模至多 $2^{p(|x|)+1}-1$ 的有限集合内，这正是“简短可验证”的严格含义。此外，当 $x$ 很大时，$V(x, w)$ 甚至不必检查所有比特之外的垃圾——时间界 $q(|x|)$ 直接防止了恶意过长的 $w$ 拖慢验证。
:::

从定义可以立刻读出几条基本包含关系。

:::proposition 基本包含关系
$\mathsf{P} \subseteq \mathsf{NP} \cap \mathsf{coNP}$，且 $\mathsf{NP} \cup \mathsf{coNP} \subseteq \mathsf{EXPTIME}$。
:::

:::proof 包含关系验证
**第一部分（$\mathsf{P} \subseteq \mathsf{NP} \cap \mathsf{coNP}$）**：若 $L \in \mathsf{P}$，由确定性多项式时间机器 $M$ 判定。取空证据多项式 $p(n) = 0$，定义验证者 $V(x, w) = M(x)$（忽略 $w$）。显然 $V$ 在 $\mathrm{poly}(|x|)$ 时间内运行，且 $x \in L \iff M(x) = 1 \iff \exists w \in \{0,1\}^0, V(x, w) = 1$，故 $L \in \mathsf{NP}$。同时，$\overline{L}$ 可由将 $M$ 的接受/拒绝状态互换得到的多项式时间机器 $\overline{M}$ 判定，故 $\overline{L} \in \mathsf{P} \subseteq \mathsf{NP}$，即 $L \in \mathsf{coNP}$。因此 $\mathsf{P} \subseteq \mathsf{NP} \cap \mathsf{coNP}$。

**第二部分（$\mathsf{NP} \subseteq \mathsf{EXPTIME}$）**：设 $L \in \mathsf{NP}$，对应验证者 $V$、证据长度界 $p(n)$ 和时间界 $q(n)$（不妨取 $p, q$ 为非负系数多项式，且 $p(n) \le c_1 n^{d_1}$、$q(n) \le c_2 n^{d_2}$）。构造确定性机器 $M$：给定长度为 $n = |x|$ 的输入 $x$，按长度从 $0$ 到 $p(n)$、同长度按字典序依次枚举所有 $w \in \{0, 1\}^{\le p(n)}$，对每个 $w$ 模拟运行 $V(x, w)$；若某次返回 $1$ 则立即接受并停机；若全部返回 $0$ 则拒绝。

- **正确性**：$M$ 接受 $x \iff$ 集合 $\{0,1\}^{\le p(n)}$ 中存在 $w$ 使 $V(x,w) = 1 \iff x \in L$。
- **运行时间**：枚举的总证据数为 $\sum_{k=0}^{p(n)} 2^k = 2^{p(n)+1} - 1 < 2^{p(n)+1}$。每次维护计数器 $w$ 与模拟 $V(x, w)$ 的开销为 $O(p(n) + q(n))$。因此总步数为
$$
T(n) = O\!\left(2^{p(n)+1} \cdot (p(n) + q(n))\right) \le 2^{n^c}
$$
对取定常数 $c = d_1 + 1$ 及所有足够大的 $n$ 成立（有限个小输入可通过硬编码查表在 $O(1)$ 内判定）。故 $L \in \mathsf{DTIME}(2^{n^c}) \subseteq \mathsf{EXPTIME}$。

**第三部分（$\mathsf{coNP} \subseteq \mathsf{EXPTIME}$）**：若 $L \in \mathsf{coNP}$，则 $\overline{L} \in \mathsf{NP} \subseteq \mathsf{EXPTIME}$。因为确定性时间类对补集封闭（翻转接受与拒绝状态不增加运行时间），所以 $L \in \mathsf{EXPTIME}$。
:::

顺手还能得到一条非常优雅的推论：**如果 $\mathsf{NP} \neq \mathsf{coNP}$，那么 $\mathsf{P} \neq \mathsf{NP}$**。证明只需看逆否命题：假设 $\mathsf{P} = \mathsf{NP}$。因为 $\mathsf{P}$ 对补集封闭（把确定性判定机的输出 `0/1` 反转即可），对任意 $L \in \mathsf{coNP}$ 有 $\overline{L} \in \mathsf{NP} = \mathsf{P}$，从而 $L = \overline{\overline{L}} \in \mathsf{P} = \mathsf{NP}$；同理 $\mathsf{NP} = \mathsf{P} \subseteq \mathsf{coNP}$。于是 $\mathsf{NP} = \mathsf{coNP}$。换言之，证明 $\mathsf{NP} \neq \mathsf{coNP}$ 甚至比直接证明 $\mathsf{P} \neq \mathsf{NP}$ 更强！

### 1.2 搜索到判定的自归约（Search-to-Decision Self-Reduction）

人们经常怀疑：“$\mathsf{P}$ vs $\mathsf{NP}$ 问的是**判定**有没有解（`YES`/`NO`），万一存在一个神奇的多项式时间判定器，却还是找不到具体解怎么办？”对许多结构良好的问题（特别是 $\mathsf{NP}$-完全问题），这个担忧是不存在的。我们以 **$\mathsf{3\text{-}SAT}$** 为例证明：只要能判定可满足性，就能在多项式时间内把解逐比特“逼”出来。

在这里我们约定：一个合取范式（CNF）公式是若干子句（Clause）的合取，每个子句是文字（Literal，即变量 $x_i$ 或其否定 $\neg x_i$）的析取；$\mathsf{3\text{-}SAT}$ 判定每个子句至多含 $3$ 个文字的 CNF 公式是否存在满足赋值。（即使要求严格每个子句恰好 $3$ 个文字，我们也可以通过重复文字将 $(\ell_1)$ 填充为 $(\ell_1 \lor \ell_1 \lor \ell_1)$、将 $(\ell_1 \lor \ell_2)$ 填充为 $(\ell_1 \lor \ell_2 \lor \ell_2)$，真值表完全不变。）

:::theorem $\mathsf{3\text{-}SAT}$ 的搜索到判定自归约
假设存在多项式时间算法（或预言机）$\mathcal{O}_{\mathsf{3\text{-}SAT}}$，能够判定任意 3-CNF 公式是否可满足。那么存在一个确定性多项式时间算法，输入任意含有 $n$ 个变量、$m$ 个子句的 3-CNF 公式 $\phi(x_1, \dots, x_n)$，若 $\phi$ 可满足，则输出一个具体的满足赋值 $\alpha \in \{0, 1\}^n$；否则输出 `UNSAT`。
:::

:::proof 逐变量固定与归纳验证
先定义公式在部分赋值 $x_i = b \in \{0, 1\}$ 下的**化简操作** $\phi|_{x_i = b}$：
- 若某子句包含在 $x_i = b$ 下取值为真的文字（$b=1$ 时为 $x_i$，$b=0$ 时为 $\neg x_i$），删除整个子句；
- 对其余子句，删除其中在 $x_i = b$ 下取值为假的文字（$b=1$ 时为 $\neg x_i$，$b=0$ 时为 $x_i$）；
- 若某个子句被删空，得到空子句 $\square$，则 $\phi|_{x_i = b}$ 恒假（不可满足）；若所有子句均被删去，得到空公式 $\top$，则 $\phi|_{x_i = b}$ 恒真（任何对剩余变量的赋值都满足它）。

注意：化简只会减少子句数和子句长度，因此只要不含空子句 $\square$，所得公式仍是合法的 3-CNF 公式（若需要恰好 3 个文字，按前述重复文字方式填充，规模至多乘以 $3$），且规模不超过 $|\phi|$。定义一个辅助查询过程 `IsSat(ψ)`：若 $\psi$ 含 $\square$ 则直接返回 `False`；若 $\psi = \top$ 则直接返回 `True`；否则调用 $\mathcal{O}_{\mathsf{3\text{-}SAT}}(\psi)$ 返回结果。

**算法流程**：
1. 先调用 `IsSat(φ)`。若返回 `False`，直接输出 `UNSAT` 并停机。
2. 令 $\psi_0 := \phi$。对 $i = 1, 2, \dots, n$ 依次执行：
   - 计算 $\psi' := \psi_{i-1}|_{x_i = 1}$。
   - 若 `IsSat(ψ')` 返回 `True`，置 $\alpha_i := 1$，并令 $\psi_i := \psi'$。
   - 否则，置 $\alpha_i := 0$，并令 $\psi_i := \psi_{i-1}|_{x_i = 0}$。
3. 输出赋值 $\alpha = (\alpha_1, \dots, \alpha_n)$。

**正确性（对 $i$ 做数学归纳）**：维护循环不变量：“第 $i$ 步结束时，$\psi_i = \phi|_{x_1=\alpha_1, \dots, x_i=\alpha_i}$ 是可满足的。”
- *归纳基础（$i = 0$）*：因为通过了步骤 1，$\psi_0 = \phi$ 可满足。
- *归纳步骤*：假设 $\psi_{i-1}$ 可满足。那么存在某个对变量 $(x_i, \dots, x_n)$ 的赋值使 $\psi_{i-1}$ 为真。按该赋值中 $x_i$ 的取值是 $1$ 还是 $0$，必有 $\psi_{i-1}|_{x_i = 1}$ 可满足或 $\psi_{i-1}|_{x_i = 0}$ 可满足（二者至少其一成立）。
  - 若 `IsSat(ψ_{i-1}|_{x_i=1})` 为 `True`，则 $\alpha_i = 1$ 且 $\psi_i = \psi_{i-1}|_{x_i=1}$ 可满足；
  - 若其为 `False`，则 $\psi_{i-1}|_{x_i=1}$ 不可满足，因此必然是 $\psi_{i-1}|_{x_i=0}$ 可满足，故算法置 $\alpha_i = 0$ 且 $\psi_i = \psi_{i-1}|_{x_i=0}$ 可满足。
- *终止结论（$i = n$）*：所有变量都被赋值，所以 $\psi_n$ 要么是 $\top$ 要么含 $\square$。由不变量 $\psi_n$ 可满足，故 $\psi_n = \top$，即 $\phi(\alpha_1, \dots, \alpha_n) = 1$。

**复杂度**：算法至多调用预言机 $n + 1$ 次（步骤 1 一次，循环内每次至多一次）。每次化简耗时 $O(|\phi|)$，且查询的公式长度 $|\psi'| = O(|\phi|)$ 不会增长。设 $\mathcal{O}_{\mathsf{3\text{-}SAT}}$ 运行时间为 $T_{\mathcal{O}}(L) = \mathrm{poly}(L)$，则总时间为 $O(n \cdot (|\phi| + T_{\mathcal{O}}(O(|\phi|)))) = \mathrm{poly}(|\phi|)$。
:::

:::insight 这一证明揭示了什么？
搜索能归约到判定，依赖的不是某种通用魔法，而是 $\mathsf{3\text{-}SAT}$ 的**向下自归约性（Downward Self-Reducibility）**：固定一个变量后，剩下的问题仍然是同一个类型且规模更小的实例。由于 $\mathsf{3\text{-}SAT}$ 是下面即将证明的 $\mathsf{NP}$-完全问题，**只要 $\mathsf{P} = \mathsf{NP}$，每一个 $\mathsf{NP}$ 验证者的有效证据都能在多项式时间内被找出来**！
:::

---

## 2. 电路版 Cook-Levin 定理

要在 $\mathsf{NP}$ 庞大的问题海洋里抓住“最难的那一批”，我们需要一把比较问题难度的标尺——归约（Reduction）。

### 2.1 Karp 归约、$\mathsf{NP}$-完全性与传递性

:::definition Karp 归约与 $\mathsf{NP}$-完全性
设 $A, B \subseteq \{0, 1\}^*$ 为两个语言。
1. **Karp（多对一多项式时间）归约**（记作 $A \le_p B$）：存在确定性多项式时间可计算函数 $f : \{0, 1\}^* \to \{0, 1\}^*$，使得对所有 $x \in \{0, 1\}^*$：
$$
x \in A \iff f(x) \in B.
$$
2. **$\mathsf{NP}$-难（$\mathsf{NP}$-hard）**：如果对**所有**语言 $L \in \mathsf{NP}$ 都有 $L \le_p B$，则称 $B$ 是 $\mathsf{NP}$-难的。（注意：$B$ 本身不必属于 $\mathsf{NP}$，它甚至可以是不可判定的！）
3. **$\mathsf{NP}$-完全（$\mathsf{NP}$-complete）**：如果同时满足 $B \in \mathsf{NP}$ 且 $B$ 是 $\mathsf{NP}$-难的，则称 $B$ 是 $\mathsf{NP}$-完全的。
:::

归约之所以能形成一条“多米诺骨牌链”，全靠它的传递性。

:::lemma Karp 归约的传递性
若 $A \le_p B$ 且 $B \le_p C$，则 $A \le_p C$。由此推论：若 $A$ 是 $\mathsf{NP}$-完全的，且 $A \le_p B$、$B \in \mathsf{NP}$，则 $B$ 也是 $\mathsf{NP}$-完全的；若存在某个 $\mathsf{NP}$-难问题属于 $\mathsf{P}$，则 $\mathsf{P} = \mathsf{NP}$。
:::

:::proof 构造复合函数并严格检验多项式时间
设 $f$ 将 $A$ 归约到 $B$（运行时间受多项式 $p_1(n)$ 界定），$g$ 将 $B$ 归约到 $C$（运行时间受多项式 $p_2(m)$ 界定；不妨取 $p_1, p_2$ 单调不减）。定义复合函数 $h(x) = g(f(x))$。
- **正确性**：对任意 $x \in \{0, 1\}^*$，$x \in A \iff f(x) \in B \iff g(f(x)) \in C$。
- **多项式时间**：计算 $f(x)$ 耗时至多 $p_1(|x|)$。因为图灵机每步至多写出一个新字符，输出长度必然满足 $|f(x)| \le p_1(|x|)$。接着在 $f(x)$ 上计算 $g(f(x))$ 耗时至多 $p_2(|f(x)|) \le p_2(p_1(|x|))$。两个多项式的复合 $p_1(n) + p_2(p_1(n))$ 仍是关于 $n$ 的多项式。因此 $h$ 多项式时间可计算，即 $A \le_p C$。

推论验证：若 $A$ 是 $\mathsf{NP}$-完全的且 $A \le_p B$，则对任意 $L \in \mathsf{NP}$ 有 $L \le_p A \le_p B$，由传递性得 $L \le_p B$，故 $B$ 是 $\mathsf{NP}$-难的；若再有 $B \in \mathsf{NP}$，则 $B$ 是 $\mathsf{NP}$-完全的。若某 $\mathsf{NP}$-难问题 $B \in \mathsf{P}$（判定时间 $q$），则任意 $L \in \mathsf{NP}$ 都可通过先计算 $f(x)$ 再运行 $B$ 的判定算法在 $p_1(|x|) + q(p_1(|x|)) = \mathrm{poly}(|x|)$ 时间内判定，故 $\mathsf{NP} \subseteq \mathsf{P}$，结合 $\mathsf{P} \subseteq \mathsf{NP}$ 得 $\mathsf{P} = \mathsf{NP}$。
:::

### 2.2 为什么先证 $\mathsf{CKT\text{-}SAT}$？

经典教科书常直接把图灵机塞进一个巨型 CNF 公式里证明 $\mathsf{3\text{-}SAT}$ 是 $\mathsf{NP}$-完全的，过程中要同时对付“唯一状态约束”“磁头位置约束”“单步转移子句”，很容易让人迷失在符号丛林里。现代观点更清晰：我们把 Cook-Levin 定理拆成极其干净的两步——**第一步，把图灵机计算轨迹展开成布尔电路（$\mathsf{CKT\text{-}SAT}$）；第二步，用 Tseitin 变换把每个逻辑门翻译成至多 3 条局部子句（$\mathsf{3\text{-}SAT}$）**。电路直接对应硬件、计算图与神经网络，证明也干净得多。

首先明确布尔电路的定义：一个有向无环图（DAG）$C$，包含 $n$ 个**自由输入节点** $x_1, \dots, x_n$，若干个**逻辑门**（扇入为 $2$ 的 $\mathsf{AND}$/$\mathsf{OR}$ 门、扇入为 $1$ 的 $\mathsf{NOT}$ 门，以及常数节点 $0, 1$），允许任意扇出，并指定唯一一个**输出门** $g_{\text{out}}$。我们记逻辑门（含常数节点）的总数为电路规模 $|C|$。（若无逻辑门，即输入或常数直接作为输出，称为退化电路。）判定问题 $\mathsf{CKT\text{-}SAT}$ 询问：给定布尔电路 $C$，是否存在输入 $w \in \{0, 1\}^n$ 使 $C(w) = 1$？

:::theorem 电路版 Cook-Levin 定理（$\mathsf{CKT\text{-}SAT}$ 是 $\mathsf{NP}$-完全的）
语言 $\mathsf{CKT\text{-}SAT} = \{ \langle C \rangle : \exists w \in \{0, 1\}^n,\ C(w) = 1 \}$ 是 $\mathsf{NP}$-完全的。
:::

:::proof 完整计算轨迹（Tableau）电路化证明
**第一步：证明 $\mathsf{CKT\text{-}SAT} \in \mathsf{NP}$**。
以输入赋值 $w \in \{0, 1\}^n$ 作为证据（显然 $|w| = n \le |\langle C \rangle|$）。验证者 $V(\langle C \rangle, w)$ 首先检查 $\langle C \rangle$ 是否为合法的 DAG 电路编码（例如用拓扑排序检查无环、检查每个门扇入合法），然后按拓扑顺序逐个计算每个门的输出值，最后接受当且仅当输出门值为 $1$。拓扑排序与逐门求值均只需 $O(|\langle C \rangle|^2)$（用邻接表可达 $O(|\langle C \rangle|)$）的确定性时间。这同时说明了电路求值问题（Circuit Value）在 $\mathsf{P}$ 中，故 $\mathsf{CKT\text{-}SAT} \in \mathsf{NP}$。

**第二步：证明 $\mathsf{CKT\text{-}SAT}$ 是 $\mathsf{NP}$-难的**。
任取语言 $L \in \mathsf{NP}$。由定义，存在确定性单带图灵机验证者 $V(x, w)$（单向向右无限延伸的纸带，格位编号 $0, 1, 2, \dots$；若 $V$ 原先是多带机器，只需通过多项式开销模拟转化为单带机器），证据长度经统一填充编码后恰好为 $p(|x|)$，运行时间至多为 $T_0(|x|)$ 步（均为多项式）。

我们对 $V$ 做两个不改变语言识别的标准化约定：
1. **停机后自环**：状态集 $Q$ 含唯一接受态 $q_{\text{acc}}$ 与拒绝态 $q_{\text{rej}}$，转移函数 $\delta : Q \times \Sigma \to Q \times \Sigma \times \{L, R, S\}$（左移、右移、不动）满足对 $q \in \{q_{\text{acc}}, q_{\text{rej}}\}$ 及任意 $a \in \Sigma$，$\delta(q, a) = (q, a, S)$。此外若读写头已在左边界 $j = 0$ 却试图执行 $L$，则停留在 $j = 0$。
2. **统一轨迹时长与空间界**：取多项式 $T(n) = \max(T_0(n) + 1,\, n + p(n) + 2)$。那么初始配置在 $T(n)$ 格内放得下，且 $V(x, w)$ 恰好在执行 $T(n) - 1$ 次转移后停在某停机态（如果它提前进入 $q_{\text{acc}}$，之后会一直停留在 $q_{\text{acc}}$）。

下面构造一个多项式时间算法，输入 $x \in \{0, 1\}^n$，输出布尔电路 $C_x$（以自由变量 $w = (w_1, \dots, w_{p(n)})$ 为输入），使得 $\exists w, V(x, w) = 1 \iff \exists w, C_x(w) = 1$。

**(a) 扩展字母表与 $T \times T$ 计算轨迹（Tableau）**：
简写 $T = T(n)$。由于读写头从格 $0$ 出发，每步至多移动 $1$ 格，在前 $T - 1$ 步内它永远不会越出下标 $\{0, 1, \dots, T - 1\}$。为了把“纸带符号、读写头位置与当前状态”统统装进网格，定义**扩展单元格字母表**：
$$
\Gamma = \Sigma \cup (Q \times \Sigma).
$$
这里 $\Sigma$ 含 `0`, `1`, 左端标记 $\triangleright$, 输入-证据分隔符 `#` 与空白符 $\sqcup$。在时间 $t \in \{0, \dots, T - 1\}$ 的配置里，第 $j$ 格存的是：
- 若读写头此刻**位于**格 $j$，且机器处于状态 $q$、读到符号 $a$，则存有序对 $(q, a) \in Q \times \Sigma$；
- 若读写头此刻**不在**格 $j$，则只存纸带符号 $a \in \Sigma$。

我们在左右两侧各加一列固定哨兵 $\bot \notin \Gamma$，令 $\mathrm{cell}_{t, -1} = \mathrm{cell}_{t, T} = \bot$。因为 $V$ 是固定语言 $L$ 的固定机器，$|Q|$ 和 $|\Sigma|$ 都是**与 $n$ 无关的常数**！所以我们可以给每个符号 $\gamma \in \Gamma \cup \{\bot\}$ 分配一个固定长度 $s = \lceil \log_2(|\Gamma| + 1) \rceil = O(1)$ 的二进制编码；特别约定：符号 `0` 编码为 $0^{s-1}0$，符号 `1` 编码为 $0^{s-1}1$（这保证任意自由比特 $w_k$ 对应的单元格只需 $s-1$ 个常数 $0$ 与一根输入线 $w_k$ 即可表示！）。

**(b) 初始行（$t = 0$）：固定输入 $x$ 与自由输入 $w$**：
第 $0$ 行直接按 $V$ 的初始配置硬编码：
- $\mathrm{cell}_{0, 0} = (q_0, \triangleright)$（常数线）；
- $\mathrm{cell}_{0, j} = x_j$（对 $1 \le j \le n$，依 $x$ 的真实比特硬编码为常数线）；
- $\mathrm{cell}_{0, n+1} = \#$（常数线）；
- $\mathrm{cell}_{0, n+1+k} = w_k$（对 $1 \le k \le p(n)$，编码为 $(0, \dots, 0, w_k)$，**这里是 $C_x$ 仅有的自由输入线**）；
- $\mathrm{cell}_{0, j} = \sqcup$（对 $n + p(n) + 2 \le j \le T - 1$，常数线）。

**(c) 单步局部转移函数 $F$（只依赖上一行相邻 3 格！）**：
对每一个 $t \in \{1, \dots, T - 1\}$ 和 $j \in \{0, \dots, T - 1\}$，单元格 $\mathrm{cell}_{t, j}$ 完全由上一行的局部窗口 $(c_L, c_M, c_R) = (\mathrm{cell}_{t-1, j-1}, \mathrm{cell}_{t-1, j}, \mathrm{cell}_{t-1, j+1})$ 决定！我们显式写出 $F : (\Gamma \cup \{\bot\})^3 \to \Gamma$：
1. **读写头从左侧进入**：若 $c_L = (q, a) \in Q \times \Sigma$ 且 $\delta(q, a) = (q', a', R)$，且 $c_M \in \Sigma$，则 $F(c_L, c_M, c_R) = (q', c_M)$。
2. **读写头从右侧进入**：若 $c_R = (q, a) \in Q \times \Sigma$ 且 $\delta(q, a) = (q', a', L)$，且 $c_M \in \Sigma$，则 $F(c_L, c_M, c_R) = (q', c_M)$。
3. **读写头原本就在本格**：若 $c_M = (q, a) \in Q \times \Sigma$ 且 $\delta(q, a) = (q', a', d)$：
   - 若 $d = S$，则 $F = (q', a')$；
   - 若 $d = R$，则当 $c_R \neq \bot$ 时 $F = a'$，否则 $F = (q', a')$；
   - 若 $d = L$，则当 $c_L \neq \bot$ 时 $F = a'$，否则 $F = (q', a')$（在左墙 $j = 0$ 撞墙保持原地）。
4. **其余情况**（读写头既不在 $j$，也不从 $j \pm 1$ 迁入）：本格不变，$F(c_L, c_M, c_R) = c_M$（若 $c_M$ 为合法 $\Gamma$ 元素；若遇异常非法输入可默认输出 $\sqcup$）。

验证互斥性与单步正确性：只要第 $t - 1$ 行是合法配置（**恰好有一格**属于 $Q \times \Sigma$，其余格属于 $\Sigma$，哨兵格为 $\bot$），那么对任何 $j$，三元组 $(c_L, c_M, c_R)$ 中至多有一个属于 $Q \times \Sigma$，因此规则 1、2、3 严格互斥！设唯一读写头在第 $t - 1$ 步位于 $h \in \{0, \dots, T - 2\}$（注意 $t - 1 \le T - 2$，读写头不可能到达 $T - 1$，故 $c_R \neq \bot$），且读到 $(q, a)$，$\delta(q, a) = (q', a', d)$：
- 若 $d = R$：格 $h$ 命中规则 3 变成 $a' \in \Sigma$，格 $h+1$ 命中规则 1 变成 $(q', \mathrm{cell}_{t-1, h+1}) \in Q \times \Sigma$，其余格命中规则 4 保持原状；
- 若 $d = S$：格 $h$ 命中规则 3 变成 $(q', a') \in Q \times \Sigma$，其余格保持原状；
- 若 $d = L$ 且 $h > 0$：格 $h$ 命中规则 3 变成 $a'$，格 $h - 1$ 命中规则 2 变成 $(q', \mathrm{cell}_{t-1, h-1})$，其余格保持原状；
- 若 $d = L$ 且 $h = 0$：因 $c_L = \bot$，格 $0$ 命中规则 3 变成 $(q', a')$，其余格保持原状。

四种情形下，第 $t$ 行均**唯一且精确**地等于 $V$ 的下一配置，且仍保持“恰好一格在 $Q \times \Sigma$”！

关键在于电路化：$F$ 的二进制版本是一个从 $\{0, 1\}^{3s}$ 到 $\{0, 1\}^s$ 的**固定布尔函数**。因为 $s = O(1)$ 是与 $n$ 无关的常数，用最朴素的 DNF 真值表展开即可把 $F$ 实现为一个规模 $K = O(s \cdot 2^{3s}) = O(1)$ 的固定常数小电路 $C_F$！把 $C_F$ 复制粘贴到网格的每一个位置 $(t, j) \in \{1, \dots, T - 1\} \times \{0, \dots, T - 1\}$，用导线把第 $t - 1$ 行相邻 3 格的 $s$ 根输出线连到 $(t, j)$ 的 $C_F$ 输入端，就搭出了整张计算轨迹电路。（注意：它显然是分层的 DAG，从第 $0$ 行逐层流向第 $T - 1$ 行，不可能有环。）

**(d) 接受判定顶层**：
构造另一个常数规模 $O(1)$ 的检测电路 $C_{\text{acc}} : \{0, 1\}^s \to \{0, 1\}$，当输入编码属于 $\{q_{\text{acc}}\} \times \Sigma$ 时输出 $1$，否则输出 $0$。对最后一行 $t = T - 1$ 的每个单元格 $j \in \{0, \dots, T - 1\}$ 接入一份 $C_{\text{acc}}$，再用一棵包含 $T - 1$ 个 $\mathsf{OR}$ 门的汇聚树把它们的输出合并成唯一的输出门 $z_{\text{out}}$。

**第三步：规模、构造时间与双向正确性**。
- **电路规模**：第 $0$ 行至多 $s T$ 个常数/输入节点；中间转移层有 $T(T - 1)$ 份 $C_F$，共 $K \cdot T(T - 1) = O(T^2)$ 个门；顶层检测有 $T$ 份 $C_{\text{acc}}$ 外加 $T - 1$ 个 $\mathsf{OR}$ 门，共 $O(T)$ 个门。总规模 $|C_x| = O(T(n)^2) = \mathrm{poly}(n)$。（如果要求电路禁用常数 $0, 1$，只要在 $p(n) \ge 1$ 时用 $w_1 \land \neg w_1$ 生成 $0$、用 $w_1 \lor \neg w_1$ 生成 $1$ 即可，多耗费 $O(1)$ 个门。）
- **构造时间**：规约算法只需两层循环遍历 $(t, j)$，为每个格输出 $C_F$ 的固定模板与按下标算出的上游门编号（编号长度为 $O(\log T)$ 比特），故输出 $\langle C_x \rangle$ 耗时 $O(T(n)^2 \log T(n)) = \mathrm{poly}(n)$。
- **双向蕴含**：固定任意 $w \in \{0, 1\}^{p(n)}$。由上面的数学归纳法，对每个 $t = 0, \dots, T - 1$，电路 $C_x(w)$ 在第 $t$ 行输出的 $sT$ 根线**必然**精确编码机器 $V(x, w)$ 在第 $t$ 步的唯一配置。
  - ($\Rightarrow$) 若 $x \in L$，存在 $w \in \{0, 1\}^{p(n)}$ 使 $V(x, w)$ 在至多 $T - 1$ 步内进入 $q_{\text{acc}}$。因 $q_{\text{acc}}$ 自环，第 $T - 1$ 步配置中必有某格属于 $\{q_{\text{acc}}\} \times \Sigma$，故顶层 $\mathsf{OR}$ 树输出 $C_x(w) = 1$，即 $\langle C_x \rangle \in \mathsf{CKT\text{-}SAT}$。
  - ($\Leftarrow$) 若 $\langle C_x \rangle \in \mathsf{CKT\text{-}SAT}$，则存在 $w \in \{0, 1\}^{p(n)}$ 使 $C_x(w) = 1$。这意味第 $T - 1$ 行存在某格编码属于 $\{q_{\text{acc}}\} \times \Sigma$；由归纳结论，这正是 $V(x, w)$ 在第 $T - 1$ 步的真实配置，故 $V(x, w)$ 接受，即 $x \in L$。

综上，任意 $L \in \mathsf{NP}$ 均满足 $L \le_p \mathsf{CKT\text{-}SAT}$，结合 $\mathsf{CKT\text{-}SAT} \in \mathsf{NP}$，定理得证。
:::

### 2.3 Tseitin 变换：$\mathsf{CKT\text{-}SAT} \le_p \mathsf{3\text{-}SAT}$

一个朴素的想法是把电路直接展开成逻辑公式再分配律变成 CNF，但这会导致电路规模发生**指数爆炸**（每次展开扇出为 $2$ 的门，公式长度翻倍！）。**Tseitin 变换（Tseitin Transformation, 1968）**的天才之处在于：**给每个逻辑门的输出引入一个新鲜的辅助布尔变量 $z_g$，只用至多 $3$ 条局部子句“钉死”该门输入输出之间的真值关系**。

:::theorem $\mathsf{3\text{-}SAT}$ 是 $\mathsf{NP}$-完全的（Tseitin 变换）
存在线性时间归约将任意布尔电路 $C$（含 $n$ 个输入与 $|C| \ge 1$ 个逻辑门）转化为 3-CNF 公式 $\phi_C$，使得：
1. 变量总数至多 $|C| + n$；
2. 子句总数至多 $3|C| + 1 \le 4|C|$；
3. $\phi_C$ 与 $C$ **等价可满足**（Equisatisfiable）：$\exists x \in \{0, 1\}^n,\ C(x) = 1 \iff \exists (x, z) \in \{0, 1\}^{n+|C|},\ \phi_C(x, z) = 1$。

从而 $\mathsf{3\text{-}SAT}$ 是 $\mathsf{NP}$-完全的。
:::

:::proof 逐门约束构造、真值表穷举验证与双向等价
先验证 $\mathsf{3\text{-}SAT} \in \mathsf{NP}$：以赋值 $\alpha \in \{0, 1\}^n$ 为证据，逐子句代入检验每个子句是否至少含一个真文字，耗时 $O(|\phi|)$，故 $\mathsf{3\text{-}SAT} \in \mathsf{NP}$。

再构造归约 $C \mapsto \phi_C$：保留输入变量 $x_1, \dots, x_n$，并为电路 $C$ 的每个逻辑门（含常数门）$g$ 新建一个专属变量 $z_g$。设任意门 $g$ 的直接输入线（可能是某个 $x_i$，也可能是上游门变量 $z_{g'}$）记为 $a$ 或 $a, b$。对每个门 $g$，我们添加以下“等价约束子句”，最后添加单文字子句 $(z_{\text{out}})$ 强迫输出为真：

| 门类型 | 局部语义 | 生成的 CNF 子句 | 子句数 |
| :--- | :--- | :--- | :---: |
| $\mathsf{NOT}$ | $z \leftrightarrow \neg a$ | $(a \lor z) \land (\neg a \lor \neg z)$ | $2$ |
| $\mathsf{AND}$ | $z \leftrightarrow (a \land b)$ | $(\neg a \lor \neg b \lor z) \land (a \lor \neg z) \land (b \lor \neg z)$ | $3$ |
| $\mathsf{OR}$ | $z \leftrightarrow (a \lor b)$ | $(a \lor b \lor \neg z) \land (\neg a \lor z) \land (\neg b \lor z)$ | $3$ |
| 常数 `1` / `0` | $z \leftrightarrow 1$ / $z \leftrightarrow 0$ | $(z)$ / $(\neg z)$ | $1$ |
| 顶层输出 | $z_{\text{out}} = 1$ | $(z_{\text{out}})$ | $1$ |

（注：若某版本的 $\mathsf{3\text{-}SAT}$ 要求每子句**恰好**含 $3$ 个文字，只需将单/双文字子句重复文字补齐至 $3$ 个；若进一步要求同一子句内 $3$ 个变量**互不相同**，则引入两个辅助变量 $d_1, d_2$，将 $(\ell_1 \lor \ell_2)$ 替换为 $(\ell_1 \lor \ell_2 \lor d_1) \land (\ell_1 \lor \ell_2 \lor \neg d_1)$，将 $(\ell)$ 替换为全部 $4$ 种 $(d_1, d_2)$ 符号组合，仍保持等价可满足且规模为 $O(|C|)$。）

**逐门真值表完全验证**（确保每个子句集合**精确**等价于逻辑门功能）：

- **$\mathsf{NOT}$ 门** $(a \lor z) \land (\neg a \lor \neg z)$：

| $a$ | $z$ | $\neg a$ | $a \lor z$ | $\neg a \lor \neg z$ | 合取结果 | 是否匹配 $z = \neg a$ |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 0 | 0 | 1 | **0** | 1 | **0** | 是（不匹配） |
| 0 | 1 | 1 | 1 | 1 | **1** | 是（匹配） |
| 1 | 0 | 0 | 1 | 1 | **1** | 是（匹配） |
| 1 | 1 | 0 | 1 | **0** | **0** | 是（不匹配） |

- **$\mathsf{AND}$ 门** $(\neg a \lor \neg b \lor z) \land (a \lor \neg z) \land (b \lor \neg z)$：

| $a$ | $b$ | $z$ | $a \land b$ | $\neg a \lor \neg b \lor z$ | $a \lor \neg z$ | $b \lor \neg z$ | 合取结果 |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 0 | 0 | 0 | 0 | 1 | 1 | 1 | **1** |
| 0 | 0 | 1 | 0 | 1 | **0** | **0** | **0** |
| 0 | 1 | 0 | 0 | 1 | 1 | 1 | **1** |
| 0 | 1 | 1 | 0 | 1 | **0** | 1 | **0** |
| 1 | 0 | 0 | 0 | 1 | 1 | 1 | **1** |
| 1 | 0 | 1 | 0 | 1 | 1 | **0** | **0** |
| 1 | 1 | 0 | 1 | **0** | 1 | 1 | **0** |
| 1 | 1 | 1 | 1 | 1 | 1 | 1 | **1** |

- **$\mathsf{OR}$ 门** $(a \lor b \lor \neg z) \land (\neg a \lor z) \land (\neg b \lor z)$：

| $a$ | $b$ | $z$ | $a \lor b$ | $a \lor b \lor \neg z$ | $\neg a \lor z$ | $\neg b \lor z$ | 合取结果 |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 0 | 0 | 0 | 0 | 1 | 1 | 1 | **1** |
| 0 | 0 | 1 | 0 | **0** | 1 | 1 | **0** |
| 0 | 1 | 0 | 1 | 1 | 1 | **0** | **0** |
| 0 | 1 | 1 | 1 | 1 | 1 | 1 | **1** |
| 1 | 0 | 0 | 1 | 1 | **0** | 1 | **0** |
| 1 | 0 | 1 | 1 | 1 | 1 | 1 | **1** |
| 1 | 1 | 0 | 1 | 1 | **0** | **0** | **0** |
| 1 | 1 | 1 | 1 | 1 | 1 | 1 | **1** |

可见三张真值表在所有 $4 + 8 + 8 = 20$ 行上全部精确吻合！（直觉记忆法：把 $z \leftrightarrow (a \land b)$ 拆成蕴含式 $(a \land b \to z) \land (z \to a) \land (z \to b)$，再用 $p \to q \equiv \neg p \lor q$ 立即得到三条子句。）

**规模统计**：输入变量 $n$ 个，门变量 $|C|$ 个，故变量总数恰好为 $|C| + n$。每个门生成至多 $3$ 条子句，加上顶层 $1$ 条输出子句，故子句总数至多 $3|C| + 1$。因 $|C| \ge 1$，有 $3|C| + 1 \le 4|C|$。整个转换只需单遍扫描电路的门列表，耗时 $O(|C| + n)$。（若退化情形 $|C| = 0$，即输出直接连到常数 $0$/$1$ 或单输入线 $x_i$，直接输出对应平凡公式即可。）

**等价可满足性（以及更强的解的一一对应）**：
- ($\Rightarrow$) 若存在 $x \in \{0, 1\}^n$ 使 $C(x) = 1$，则按电路 DAG 的拓扑顺序定义 $z_g := \mathrm{val}_C(g; x)$（门 $g$ 在输入 $x$ 下的真实求值）。由上述真值表，每个门的局部子句全部为真；同时 $z_{\text{out}} = C(x) = 1$，满足顶层子句 $(z_{\text{out}})$。故 $(x, z)$ 满足 $\phi_C$。
- ($\Leftarrow$) 若存在赋值 $(x, z)$ 满足 $\phi_C$，我们对门 $g$ 按拓扑顺序归纳证明 $z_g = \mathrm{val}_C(g; x)$：由于 $g$ 的输入线值均已等于其在 $x$ 下的真实求值，而 $(x, z)$ 满足门 $g$ 的全部局部子句，由真值表，$z_g$ 被唯一锁定为门 $g$ 的真实输出 $\mathrm{val}_C(g; x)$。特别地，由顶层子句 $(z_{\text{out}})$ 得 $C(x) = \mathrm{val}_C(g_{\text{out}}; x) = z_{\text{out}} = 1$。

值得注意的是，上面其实证明了**比等价可满足更强的性质**：Tseitin 变换保持了满足赋值的**精确个数**（因为每个 $x$ 唯一决定所有 $z_g$）！这种归约被称为**吝啬归约（Parsimonious Reduction）**，它在 Module 4 研究计数类 $\mathsf{\#P}$ 时极其关键。至此由 $\mathsf{CKT\text{-}SAT} \le_p \mathsf{3\text{-}SAT}$ 与传递性，$\mathsf{3\text{-}SAT}$ 是 $\mathsf{NP}$-完全的。
:::

```viz
{"id": "circuit-cook-levin", "caption": "交互式探索验证者计算轨迹展开为布尔电路、并经 Tseitin 变换逐门映射为 3-CNF 局部子句的全过程"}
```

---

## 3. 精选 4 个范式归约：Gadget 方法论

经典教材动辄罗列二十多个图论 $\mathsf{NP}$-完全归约，对现代 AI 视角而言性价比很低。只要吃透 **4 个最具代表性的小组件（Gadget）范式**，就能掌握从逻辑约束翻译到图论、离散优化与着色问题的全部核心手艺：

1. **选择 + 冲突模型**：`3-SAT` $\le_p$ `Independent Set`
2. **对偶补集转化**：`Independent Set` $\le_p$ `Vertex Cover`
3. **代数松弛视角**：`3-SAT` $\le_p$ `0-1 ILP`（连接组合优化与深度学习调度）
4. **调色板 + 逻辑门模拟**：`3-SAT` $\le_p$ `3-Coloring`

### 3.1 `3-SAT` $\le_p$ `Independent Set`（完整证明）

**最大独立集判定问题（$\mathsf{IS}$）**：给定无向图 $G = (V, E)$ 和整数 $k$，判断是否存在顶点子集 $S \subseteq V$ 满足 $|S| \ge k$ 且 $S$ 中任意两顶点之间没有边相连。显然 $\mathsf{IS} \in \mathsf{NP}$（以 $S$ 为证据，检查大小与两两无边耗时 $O(|V|^2)$）。

:::theorem $\mathsf{3\text{-}SAT} \le_p \mathsf{Independent\ Set}$
给定含 $n$ 个变量、$m$ 个子句的 3-CNF 公式 $\phi = \bigwedge_{j=1}^m C_j$（每子句 $C_j = (\ell_{j,1} \lor \ell_{j,2} \lor \ell_{j,3})$；若某子句少于 $3$ 个文字，重复文字补至 $3$ 个），可在 $O(m^2)$ 时间内构造图 $G_\phi = (V, E)$，使得：
$$
\phi \text{ 可满足} \iff G_\phi \text{ 存在大小为 } k = m \text{ 的独立集}.
$$
:::

:::proof 子句三角形、变量冲突结构与双向等价
**图构造**（若 $m = 0$，空公式恒真，输出空图与 $k = 0$ 即可；以下设 $m \ge 1$）：
1. **子句小组件（子句三角形）**：对每个子句 $C_j$，创建 $3$ 个顶点 $u_{j,1}, u_{j,2}, u_{j,3}$，分别标记为对应文字 $\ell_{j,1}, \ell_{j,2}, \ell_{j,3}$。在同子句的这 $3$ 个顶点之间连全 $3$ 条边，形成一个三角形 $K_3$。含义：**每个子句最多只能挑出一个“负责令它为真”的文字**。
2. **变量冲突边（变量一致性小组件）**：对来自不同子句 $j \neq j'$ 的任意两个顶点 $u_{j, r}$ 与 $u_{j', r'}$，只要它们的标签**互补**（即一个为 $x_i$，另一个为 $\neg x_i$），就在二者之间连一条边。每个变量 $x_i$ 的所有正出现与所有负出现之间因此构成一个完全二分图 $K_{p_i, q_i}$。含义：**不能同时选中 $x_i$ 和 $\neg x_i$**。（注：另一种等价写法是额外为每个变量 $x_i$ 建一条边 $(v_i, \bar{v}_i)$，把 $v_i$ 连向所有 $\neg x_i$ 顶点、$\bar{v}_i$ 连向所有 $x_i$ 顶点，此时目标独立集大小为 $k = n + m$；本文采用更紧凑的 $k = m$ 版本，两者本质完全一致。）

顶点数 $|V| = 3m$，边数 $|E| \le 3m + \binom{3m}{2} = O(m^2)$，构造时间显然为 $O(m^2)$。

**双向正确性**：
- ($\Rightarrow$) 设 $\alpha \in \{0, 1\}^n$ 满足 $\phi$。则每个子句 $C_j$ 中至少存在一个文字 $\ell_{j, r_j}$ 在 $\alpha$ 下取值为真。选取集合 $S = \{ u_{j, r_j} : 1 \le j \le m \}$。显然 $|S| = m$。检查独立性：任意两个不同顶点 $u_{j, r_j}, u_{j', r_{j'}} \in S$ 必属于不同子句（$j \neq j'$），故二者间没有三角形边；同时二者标签在 $\alpha$ 下**均为真**，不可能一个是 $x_i$ 另一个是 $\neg x_i$，故也没有冲突边。因此 $S$ 是大小为 $m$ 的独立集。
- ($\Leftarrow$) 设 $S \subseteq V$ 是满足 $|S| \ge m$ 的独立集。因为 $V$ 被划分为 $m$ 个互不相交的三角形，每个三角形内任意两点相邻，故 $S$ 在每个三角形中**至多**含 $1$ 个顶点，于是 $|S| \le m$；结合 $|S| \ge m$ 知 $|S| = m$，且 $S$ 在每个三角形中**恰好**含 $1$ 个顶点。现在构造赋值 $\alpha$：
  - 若 $S$ 中存在标为 $x_i$ 的顶点，置 $\alpha(x_i) = 1$；
  - 若 $S$ 中存在标为 $\neg x_i$ 的顶点，置 $\alpha(x_i) = 0$；
  - 若变量 $x_i$ 的任何文字均未出现在 $S$ 中，任置 $\alpha(x_i) = 0$。
  
  **良定义性**：$\alpha(x_i)$ 会不会同时被要求为 $1$ 和 $0$？不会！因为若 $S$ 同时包含标为 $x_i$ 和标为 $\neg x_i$ 的两个顶点，无论二者在同子句（有三角形边）还是异子句（有冲突边），它们必然相邻，与 $S$ 是独立集矛盾。
  
  **满足性**：对每个子句 $C_j$，$S$ 恰好含有一个属于 $C_j$ 的顶点 $u_{j, r_j}$，按 $\alpha$ 的定义其标签 $\ell_{j, r_j}$ 取值为真，从而 $C_j(\alpha) = 1$。故 $\phi(\alpha) = 1$。
:::

### 3.2 `Independent Set` $\le_p$ `Vertex Cover`（补集等价）

**最小顶点覆盖判定问题（$\mathsf{VC}$）**：给定无向图 $G = (V, E)$ 和整数 $k'$，判断是否存在子集 $C \subseteq V$ 满足 $|C| \le k'$ 且每条边 $\{u, v\} \in E$ 至少有一个端点在 $C$ 中。显然 $\mathsf{VC} \in \mathsf{NP}$。

归约映射极其优雅：$(G, k) \mapsto (G, |V| - k)$（若输入满足退化情况 $k > |V|$ 则输出一个固定 `NO` 实例；若 $k \le 0$ 则输出固定 `YES` 实例）。

:::proof 两行严格补集等价
设 $S \subseteq V$ 且 $C = V \setminus S$。则：
$$
S \text{ 是独立集} \iff \forall \{u, v\} \in E,\ \neg(u \in S \land v \in S) \iff \forall \{u, v\} \in E,\ (u \in C \lor v \in C) \iff C \text{ 是顶点覆盖}.
$$
并且 $|S| \ge k \iff |V| - |S| \le |V| - k \iff |C| \le |V| - k$。映射仅需一次减法，耗时线性，故 $\mathsf{VC}$ 也是 $\mathsf{NP}$-完全的。
:::

### 3.3 `3-SAT` $\le_p$ `0-1 ILP`（与线性规划松弛鸿沟）

**0-1 整数线性规划可行性（$\mathsf{0\text{-}1\ ILP}$）**：给定整数矩阵 $A \in \mathbb{Z}^{m \times n}$ 和向量 $b \in \mathbb{Z}^m$，判断是否存在布尔向量 $x \in \{0, 1\}^n$ 满足 $A x \le b$。显然 $\mathsf{0\text{-}1\ ILP} \in \mathsf{NP}$（以 $x$ 为证据直接做矩阵乘法校验）。

**归约构造**：保留布尔变量 $x_1, \dots, x_n \in \{0, 1\}$，将每个文字映射为线性表达式：$\tilde{x}_i = x_i$，$\widetilde{\neg x_i} = 1 - x_i$。每个子句 $(\ell_1 \lor \ell_2 \lor \ell_3)$ 等价于“至少一个文字为真”，即：
$$
\tilde{\ell}_1 + \tilde{\ell}_2 + \tilde{\ell}_3 \ge 1.
$$
例如子句 $(x_1 \lor \neg x_2 \lor x_3)$ 变成 $x_1 + (1 - x_2) + x_3 \ge 1$，整理成标准形 $Ax \le b$ 即为 $-x_1 + x_2 - x_3 \le 0$。由于 $x_i \in \{0, 1\}$，三个 $\{0, 1\}$ 值之和 $\ge 1$ 当且仅当至少有一个值为 $1$，双向等价一目了然！

:::insight 离散约束 vs 连续松弛：$\mathsf{P}$ 与 $\mathsf{NP}$ 的一道深谷
如果我们把整数约束 $x_i \in \{0, 1\}$ 放松为连续区间 $x_i \in [0, 1]$，问题瞬间变成**线性规划（LP）**——它可在多项式时间内求解（椭球法 / 内点法，属于 $\mathsf{P}$）。但这个松弛有多“离谱”？考察一个把 3 个变量全部 8 种极性子句都写进去的**显然不可满足**的 3-SAT 公式：
$$
\bigwedge_{s_1, s_2, s_3 \in \{0, 1\}} \left(\ell_1^{(s_1)} \lor \ell_2^{(s_2)} \lor \ell_3^{(s_3)}\right), \qquad \text{其中 } \ell_i^{(1)} = x_i,\ \ell_i^{(0)} = \neg x_i.
$$
它在 $\{0, 1\}^3$ 上无解，但在连续松弛 $[0, 1]^3$ 上，只需无脑填入 $x_1 = x_2 = x_3 = \tfrac{1}{2}$，每条不等式左边都等于 $\tfrac{1}{2} + \tfrac{1}{2} + \tfrac{1}{2} = \tfrac{3}{2} \ge 1$，**永远可行**！在深度学习系统调度（显存切分、算子融合、量化位宽分配）以及神经网络鲁棒性精确验证（将 ReLU 分段线性关系编码为 Big-M 的 `0-1 ILP`）中，工程师真正抗衡的就是这种“LP 松弛容易、整数精确解极难”的鸿沟。
:::

### 3.4 `3-SAT` $\le_p$ `3-Coloring`（三色调色板与 OR-Gadget）

**图 3-着色问题（$\mathsf{3\text{-}Coloring}$）**：给定无向图 $G = (V, E)$，判断是否存在着色 $c : V \to \{T, F, B\}$，使每条边两端颜色不同。

构造核心包含三个组件：
1. **调色板三角形（Palette）**：建立两两相连的 3 个顶点 $\{T, F, B\}$。任何合法 3-着色必给它们分配互不相同的 3 种颜色；利用颜色重命名对称性，无失一般性固定 $c(T) = T, c(F) = F, c(B) = B$。
2. **变量小组件**：对每个变量 $x_i$，建一对相连顶点 $(v_i, \bar{v}_i)$，并将二者均连向 $B$。于是 $\{c(v_i), c(\bar{v}_i)\} = \{T, F\}$，天然编码布尔赋值及其否定。
3. **2-输入 OR 小组件与串接**：对任意两个取值限定在 $\{T, F\}$ 的输入顶点 $(a, b)$，新建一个三角形 $(u, v, w)$，连边 $(a, u), (b, v), (w, B)$（故 $w \in \{T, F\}$）。该组件的关键性质是：**存在令输出 $w = T$ 的合法着色扩展，当且仅当 $a \lor b = T$**！

检验表（全部 4 种输入组合）：

| 输入 $(a, b)$ | 能否扩展使 $w = T$？ | 合法着色 $(u, v, w)$ 或矛盾证明 | 能否扩展使 $w = F$？ |
| :---: | :---: | :--- | :---: |
| $(F, F)$ | **否** | 若 $w=T$，则 $u$ 禁 $F,T$ 只能取 $B$，$v$ 禁 $F,T$ 只能取 $B$，与边 $(u, v)$ 矛盾！ | 可：$(T, B, F)$ |
| $(F, T)$ | **是** | $(u, v, w) = (B, F, T)$（满足 $a\ne u, b\ne v, w\ne B$ 且三色互异） | 可：$(T, B, F)$ |
| $(T, F)$ | **是** | $(u, v, w) = (F, B, T)$ | 可：$(B, T, F)$ |
| $(T, T)$ | **是** | $(u, v, w) = (F, B, T)$ | **否**（若 $w=F$，则 $u=v=B$ 冲突） |

对于每个 3-文字子句 $(\ell_1 \lor \ell_2 \lor \ell_3)$，只需把两个 2-输入 OR 小组件串联：第一级输入 $(\ell_1, \ell_2)$ 输出 $w_1$（只连向 $B$），第二级输入 $(w_1, \ell_3)$ 输出 $w_2$（**同时连向 $B$ 和 $F$**，强行锁定 $w_2 = T$）。若 $\ell_1 = \ell_2 = \ell_3 = F$，第一级逼出 $w_1 = F$，第二级收到 $(F, F)$ 逼出 $w_2 = F$，与边 $(w_2, F)$ 冲突；若至少一文字为 $T$，总能选中合法着色使 $w_2 = T$（当 $\ell_1 \lor \ell_2 = T$ 时选 $w_1 = T$，当 $\ell_1 = \ell_2 = F, \ell_3 = T$ 时选 $w_1 = F$）。全图仅 $3 + 2n + 6m$ 个顶点，多项式可构造，故 $\mathsf{3\text{-}Coloring}$ 也是 $\mathsf{NP}$-完全的。

---

## 4. $\mathsf{coNP}$ 与多项式层级 $\mathsf{PH}$：双人博弈视角

$\mathsf{NP}$ 问的是“**是否存在**一个好的证据 $y$”；$\mathsf{coNP}$ 问的是“是否**所有**挑战 $y$ 都无法击倒我”。现实中大量的 AI 与工程问题恰恰需要**交替出现**的量词：例如对抗训练（$\exists$ 模型参数 $\theta$，$\forall$ 扰动 $\|\delta\| \le \epsilon$，分类正确），或者“电路最小化”（$\exists$ 规模 $\le s$ 的电路 $C$，$\forall$ 输入 $x$，$C(x) = f(x)$）。这自然催生了**多项式层级（Polynomial Hierarchy, $\mathsf{PH}$）**。

### 4.1 交替量词定义与双人有限轮博弈

:::definition 多项式层级 $\mathsf{PH}$
令 $\Sigma_0^p = \Pi_0^p = \mathsf{P}$。对每个整数 $k \ge 1$：
- 语言 $L \in \Sigma_k^p$ 当且仅当存在多项式 $p$ 与确定性多项式时间验证者 $V$，使得对所有 $x \in \{0, 1\}^*$：
$$
x \in L \iff \exists y_1 \in \{0, 1\}^{\le p(|x|)}\ \forall y_2 \in \{0, 1\}^{\le p(|x|)}\ \exists y_3 \cdots Q_k y_k \in \{0, 1\}^{\le p(|x|)}, \quad V(x, y_1, \dots, y_k) = 1,
$$
其中 $Q_k$ 在 $k$ 为奇数时是 $\exists$、在 $k$ 为偶数时是 $\forall$。
- 语言 $L \in \Pi_k^p$ 当且仅当 $L$ 的补集在 $\Sigma_k^p$ 中（即 $\Pi_k^p = \mathsf{co}\Sigma_k^p$）。由德摩根定律逐层取反，等价于量词从 $\forall$ 开始交替：
$$
x \in L \iff \forall y_1\ \exists y_2\ \forall y_3 \cdots \overline{Q}_k y_k, \quad V(x, y_1, \dots, y_k) = 1.
$$
- **多项式层级**定义为 $\mathsf{PH} = \bigcup_{k \ge 0} \Sigma_k^p = \bigcup_{k \ge 0} \Pi_k^p$。
:::

特别地，$\Sigma_1^p = \mathsf{NP}$，$\Pi_1^p = \mathsf{coNP}$；并且允许引入不使用的“哑量词”即可立即验证 $\Sigma_k^p \cup \Pi_k^p \subseteq \Sigma_{k+1}^p \cap \Pi_{k+1}^p$。

**博弈直觉**：把交替量词 $\exists y_1 \forall y_2 \exists y_3 \cdots$ 看作两个算力无限的玩家（Alice 代表 $\exists$，目标让裁判 $V$ 输出 $1$；Bob 代表 $\forall$，目标让 $V$ 输出 $0$）进行的 **$k$ 轮完全信息零和博弈**。每轮各方提交一条长度 $\le p(|x|)$ 的招法，最后由多项式时间裁判 $V$ 判定胜负。于是 $x \in L$ **精确等价于 Alice 拥有必胜策略**！例如，“白棋 5 步内必杀”就是一个固定轮数交替量词问题（若轮数随输入 $n$ 增长，就从 $\mathsf{PH}$ 跃升至 Module 5 的 $\mathsf{PSPACE}$）。

### 4.2 坍缩定理：$\mathsf{NP} = \mathsf{coNP}$ 会震塌整座高塔

大多数理论学者相信 $\mathsf{PH}$ 是严格无穷的（即对所有 $k$ 都有 $\Sigma_k^p \subsetneq \Sigma_{k+1}^p$）。支撑这一信念的关键证据之一是下面的**坍缩定理**：只要某一层发生相等，整座无穷高塔就会瞬间塌扁！

:::proposition 若某个 $\mathsf{NP}$-完全问题属于 $\mathsf{coNP}$，则 $\mathsf{NP} = \mathsf{coNP}$
设 $A$ 是 $\mathsf{NP}$-完全问题。如果 $A \in \mathsf{coNP}$，则 $\mathsf{NP} = \mathsf{coNP}$。
:::

:::proof 补集归约与闭性
先证 $\mathsf{NP} \subseteq \mathsf{coNP}$。任取 $L \in \mathsf{NP}$。因 $A$ 是 $\mathsf{NP}$-难的，存在多项式时间函数 $f$ 使 $x \in L \iff f(x) \in A$，两边同时取反即得 $x \in \overline{L} \iff f(x) \in \overline{A}$，即 $\overline{L} \le_p \overline{A}$。由假设 $A \in \mathsf{coNP}$，故 $\overline{A} \in \mathsf{NP}$，设其验证者为 $V_{\overline{A}}$。于是我们可以构造 $\overline{L}$ 的多项式时间验证者：给定 $(x, w)$，先计算 $f(x)$，再输出 $V_{\overline{A}}(f(x), w)$（运行时间与证据长度 $|w| \le p_{\overline{A}}(|f(x)|)$ 均受关于 $|x|$ 的多项式控制）。故 $\overline{L} \in \mathsf{NP}$，即 $L \in \mathsf{coNP}$。

再证 $\mathsf{coNP} \subseteq \mathsf{NP}$：任取 $L \in \mathsf{coNP}$，则 $\overline{L} \in \mathsf{NP} \subseteq \mathsf{coNP}$，故 $L = \overline{\overline{L}} \in \mathsf{NP}$。两向合并得 $\mathsf{NP} = \mathsf{coNP}$。
:::

:::theorem 多项式层级第一层坍缩定理
若 $\mathsf{NP} = \mathsf{coNP}$，则整座多项式层级坍缩至第一层：对所有 $k \ge 1$，$\Sigma_k^p = \Pi_k^p = \mathsf{NP}$，从而 $\mathsf{PH} = \mathsf{NP}$。
:::

:::proof 消去量词交替的引擎（$\Sigma_2^p = \mathsf{NP}$ 与归纳）
先看核心引擎——如何把 $\exists y_1 \forall y_2$ 合并成一个 $\exists$。任取 $L \in \Sigma_2^p$，存在单调不减多项式 $p$ 与确定性多项式时间验证者 $V$，使得：
$$
x \in L \iff \exists y_1 \in \{0, 1\}^{\le p(|x|)}\ \forall y_2 \in \{0, 1\}^{\le p(|x|)}, \quad V(x, y_1, y_2) = 1.
$$
定义辅助语言（使用标准无歧义二元组编码 $\langle x, y_1 \rangle$，满足 $|\langle x, y_1 \rangle| \ge |x|$ 且 $|\langle x, y_1 \rangle| \le r(|x|)$ 对某多项式 $r$ 成立）：
$$
L' = \left\{ \langle x, y_1 \rangle : |y_1| \le p(|x|) \text{ 且 } \forall y_2 \in \{0, 1\}^{\le p(|x|)}, \, V(x, y_1, y_2) = 1 \right\}.
$$
检查 $L' \in \mathsf{coNP}$：其补集 $\overline{L'}$ 的验证者在收到 $(\langle x, y_1 \rangle, y_2)$ 时，先检查编码格式与 $|y_1| \le p(|x|)$（若不合法直接接受，表示不在 $L'$ 中），再检查是否满足 $|y_2| \le p(|x|)$ 且 $V(x, y_1, y_2) = 0$。因 $|x| \le |\langle x, y_1 \rangle|$ 且 $p$ 单调不减，证据长度与运行时间均被 $\mathrm{poly}(|\langle x, y_1 \rangle|)$ 界定。故 $\overline{L'} \in \mathsf{NP}$，即 $L' \in \mathsf{coNP}$。

现在动用假设 $\mathsf{NP} = \mathsf{coNP}$！我们得到 $L' \in \mathsf{NP}$，即存在确定性多项式时间验证者 $V'$ 与单调多项式 $q$，使 $\langle x, y_1 \rangle \in L' \iff \exists z \in \{0, 1\}^{\le q(|\langle x, y_1 \rangle|)}, V'(\langle x, y_1 \rangle, z) = 1$。代回 $L$ 的定义：
$$
x \in L \iff \exists y_1 \in \{0, 1\}^{\le p(|x|)}\ \exists z \in \{0, 1\}^{\le q(r(|x|))}, \quad V'(\langle x, y_1 \rangle, z) = 1.
$$
把两个连续的 $\exists$ 打包成一个证据 $w = \langle y_1, z \rangle$！其长度与 $V'$ 的运行时间均受关于 $|x|$ 的多项式控制，故 $L \in \mathsf{NP}$。即 $\Sigma_2^p \subseteq \mathsf{NP}$，结合 $\mathsf{NP} \subseteq \Sigma_2^p$ 得 $\Sigma_2^p = \mathsf{NP}$；再取补得 $\Pi_2^p = \mathsf{co}\Sigma_2^p = \mathsf{coNP} = \mathsf{NP}$。

对一般 $k \ge 1$ 的完整归纳（以及更一般的 $\Sigma_k^p = \Pi_k^p \implies \mathsf{PH} = \Sigma_k^p$ 练习），思路完全相同：把 $\Sigma_{k+1}^p$ 写成 $\exists y_1 (\langle x, y_1 \rangle \in L')$（其中 $L' \in \Pi_k^p$），由归纳假设 $\Pi_k^p = \mathsf{NP}$，再次合并两个 $\exists$ 即可得到 $\Sigma_{k+1}^p = \mathsf{NP}$ 与 $\Pi_{k+1}^p = \mathsf{coNP} = \mathsf{NP}$！（我们在文末练习 Q5 中留出完整写清全部归纳细节与多项式界验证的训练。）
:::

---

## 5. $\mathsf{TFNP}$：当解必然存在时

到目前为止，我们都在问“解存不存在”。然而在 AI、优化与博弈论里，绝大多数核心问题都有一个截然不同的特征——**数学定理早就保证了答案一定存在**：
- 有限图上的局部最优割？势函数单调增加且状态有限，**必然存在**！
- 有限多人博弈的纳什均衡？Nash (1951) 早就用不动点定理证明，**必然存在**！
- 有界闭区域 $[0, 1]^d$ 上光滑函数的近似驻点（KKT 点）？连续函数在紧集上必取极小值，**必然存在**！

此类问题的判定版本（“解是否存在？”）恒为 `YES`，毫无难度可言。它们的真实难度在**搜索**上——这就是 **$\mathsf{TFNP}$（Total Function NP）** 的舞台！

### 5.1 严格定义与 Megiddo–Papadimitriou 定理

:::definition $\mathsf{FNP}$、$\mathsf{TFNP}$ 与 $\mathsf{FP}$
称二元关系 $R \subseteq \{0, 1\}^* \times \{0, 1\}^*$ 是**多项式平衡且多项式可判定的**，如果存在多项式 $p$ 使 $(x, y) \in R \implies |y| \le p(|x|)$，且判定 $(x, y) \stackrel{?}{\in} R$ 属于 $\mathsf{P}$。
1. **$\mathsf{FNP}$**：由上述关系 $R$ 定义的搜索问题——给定 $x$，若存在 $y$ 使 $(x, y) \in R$，则输出任一这样的 $y$；否则输出 $\bot$。
2. **$\mathsf{TFNP}$（全函数搜索问题）**：$\mathsf{FNP}$ 的子类，额外要求**全性保证（Totality）**：
$$
\forall x \in \{0, 1\}^*, \quad \exists y \in \{0, 1\}^{\le p(|x|)}, \quad (x, y) \in R.
$$
也就是说，合法实例上永远不可能输出 $\bot$。
3. **$\mathsf{FP}$**：存在确定性多项式时间算法解决的搜索问题。显然 $\mathsf{FP} \subseteq \mathsf{TFNP} \subseteq \mathsf{FNP}$。
:::

那么，一个 $\mathsf{TFNP}$ 问题能不能像 $\mathsf{3\text{-}SAT}$ 一样成为 $\mathsf{FNP}$-完全的呢？**Megiddo 与 Papadimitriou (1991)** 给出了经典的否定性证据。

:::definition 搜索归约（多项式时间多对一搜索归约）
称搜索问题 $R_1$ 多项式时间归约到 $R_2$（记作 $R_1 \le_{\text{F}} R_2$），若存在确定性多项式时间函数 $f, g$，使得对所有输入 $x$：对任意 $R_2$ 的合法解 $y$（即满足 $(f(x), y) \in R_2$；若 $f(x)$ 无解则取 $y = \bot$），$g(x, y)$ 都是 $x$ 关于 $R_1$ 的合法解（若 $x$ 无解则 $g(x, y) = \bot$）。
:::

:::theorem Megiddo–Papadimitriou (1991)
如果存在某个 $R \in \mathsf{TFNP}$ 是 $\mathsf{FNP}$-完全的（在多项式时间搜索归约 $\le_{\text{F}}$ 下），则 $\mathsf{NP} = \mathsf{coNP}$。
（事实上，即使在更强的多项式时间图灵归约意义下，只要存在确定性多项式时间预言机算法 $M^R$ 能判定 $\mathsf{SAT}$——且要求无论预言机对每次查询返回 $R$ 的哪一个合法解，$M^R$ 都给出正确判定——同样推出 $\mathsf{NP} = \mathsf{coNP}$！）
:::

:::proof 借助“全性”为不可满足性构造短证据
以 $\mathsf{FSAT} \in \mathsf{FNP}$ 为例：输入布尔公式 $\phi$，输出满足赋值 $\alpha$，若不可满足则输出 $\bot$。假设 $R \in \mathsf{TFNP}$ 是 $\mathsf{FNP}$-难的，则存在多项式时间函数 $f, g$ 实现 $\mathsf{FSAT} \le_{\text{F}} R$。设 $R$ 的证据长度界为多项式 $p$。

核心观察：**利用 $R$ 的全性，我们可以直接证明 $\overline{\mathsf{SAT}} \in \mathsf{NP}$！** 主张：
$$
\phi \notin \mathsf{SAT} \iff \exists y \in \{0, 1\}^{\le p(|f(\phi)|)}, \quad \Big((f(\phi), y) \in R \;\land\; g(\phi, y) = \bot\Big).
$$
严格检验双向蕴含：
- ($\Rightarrow$) 假设 $\phi \notin \mathsf{SAT}$。因为 $R \in \mathsf{TFNP}$ 满足**全性**，对于实例 $f(\phi)$ 必定**存在**至少一个 $y \in \{0, 1\}^{\le p(|f(\phi)|)}$ 满足 $(f(\phi), y) \in R$。由归约的正确性，由于 $\phi$ 不可满足，$g(\phi, y)$ 必须输出 $\bot$。故右侧成立。
- ($\Leftarrow$) 假设存在 $y$ 同时满足 $(f(\phi), y) \in R$ 且 $g(\phi, y) = \bot$。反证：若 $\phi \in \mathsf{SAT}$，那么按照搜索归约定义，对于 $f(\phi)$ 的**每一个**合法解 $y$，$g(\phi, y)$ 都必须是一个满足赋值（不可能等于 $\bot$！），矛盾！因此 $\phi \notin \mathsf{SAT}$。

检查验证时间：给定 $(\phi, y)$，在多项式时间内计算 $f(\phi)$、检验 $|y| \le p(|f(\phi)|)$、判定 $(f(\phi), y) \in R$、计算并检查 $g(\phi, y) = \bot$。故 $\overline{\mathsf{SAT}} \in \mathsf{NP}$，即 $\mathsf{SAT} \in \mathsf{coNP}$。因为 $\mathsf{SAT}$ 是 $\mathsf{NP}$-完全的，由 4.2 节命题立即得 $\mathsf{NP} = \mathsf{coNP}$！

（图灵归约推广只需一行补充：把证据改为预言机交互答复序列 $(y_1, \dots, y_t)$，其中 $t = \mathrm{poly}(|\phi|)$；验证者从 $\phi$ 与 $(y_1, \dots, y_{i-1})$ 确定性模拟 $M$ 算出第 $i$ 次查询 $q_i$，逐一校验 $|y_i| \le p(|q_i|)$ 且 $(q_i, y_i) \in R$，最后检查 $M$ 停机并输出 `NO`——由 $R$ 的全性与多项式运行时间，当 $\phi \notin \mathsf{SAT}$ 时必然存在合法交互记录且必输出 `NO`；反之只要存在一条使 $M$ 输出 `NO` 的合法交互记录，因 $M$ 对任何合法解序列都须正确判定，故必有 $\phi \notin \mathsf{SAT}$。）
:::

这个定理彻底解释了为什么学者普遍认为 **$\mathsf{TFNP}$ 内部没有单个“统领全局的完全问题”**（而且 $\mathsf{TFNP}$ 是一个依赖“数学证明全性”的**语义类**，难以直接枚举）。于是 **Papadimitriou (1994)** 提出了一个天才的分类法：**不按应用场景分类，而是按“证明解必然存在时所用到的组合定理”把 $\mathsf{TFNP}$ 切分成若干个语法子类（Syntactic Subclasses）！**

### 5.2 $\mathsf{PLS}$ 与 $\mathsf{PPAD}$：势函数下降 vs 有向奇偶走廊

#### 子类一：$\mathsf{PLS}$（Polynomial Local Search）
由 **Johnson, Papadimitriou & Yannakakis (1988)** 引入，刻画“**有限有向无环势函数下降必达局部极小值**”这一存在性原理。

一个 $\mathsf{PLS}$ 问题由三个多项式时间算法 $(A_{\text{init}}, c, N)$ 定义：
- **初始可行解** $A_{\text{init}}(x) \in S(x)$（保证解空间 $S(x) \subseteq \{0, 1\}^{p(|x|)}$ 非空）；
- **势函数 / 代价** $c(x, s) \in \mathbb{Z}$（整数值，编码长度多项式，因此取值范围可达指数级 $2^{\mathrm{poly}(n)}$）；
- **局部邻域改进** $N(x, s)$：要么返回一个邻居 $s' \in S(x)$ 满足**严格下降** $c(x, s') < c(x, s)$，要么报告 $s$ 已是局部极小值。

目标：找到任意一个局部极小值 $s^* \in S(x)$（即 $N(x, s^*)$ 报告无改进）。全性一目了然：有限非空集合上整数函数 $c$ 必取全局最小值，该点必然无严格更优邻居。虽然沿 $N$ 一直下降终将停机，但因为 $c$ 的取值范围是指数级的，最坏情况下下降路径可能需要 $2^{\Omega(n)}$ 步！最著名的 $\mathsf{PLS}$-完全问题是 **`LOCAL-MAX-CUT`**（带权无向图上翻转单个顶点无法增加割权重，由 Schäffer & Yannakakis 1991 证明完全性）。纯势博弈、k-means 的局部收敛与 Hopfield 神经网络稳态也都天然栖息在 $\mathsf{PLS}$ 里。

#### 子类二：$\mathsf{PPAD}$（Polynomial Parity Argument on Directed graphs）
由 **Papadimitriou (1994)** 引入，刻画“**在隐式指数大有向图中，若每个点入度、出度均 $\le 1$，且已知一个源点，则必有另一个端点**”。

其标准完全问题叫 **`END-OF-THE-LINE`（$\mathsf{EOL}$）**：输入两个规模为 $\mathrm{poly}(n)$ 的布尔电路 $P, S : \{0, 1\}^n \to \{0, 1\}^n$（分别计算候选“前驱”与“后继”）。我们在指数规模顶点集 $V = \{0, 1\}^n$ 上**隐式**定义有向边：
$$
(u \to v) \in E \iff u \neq v \;\land\; S(u) = v \;\land\; P(v) = u.
$$
这个巧妙的“双向握手”条件在**语法层面**强制了每个顶点满足 $\deg^+(v) \le 1$ 且 $\deg^-(v) \le 1$（无需信任输入电路！）。如果已知源点 $0^n$ 满足 $\deg^+(0^n) = 1, \deg^-(0^n) = 0$，任务是找出另一个总度数为 $1$ 的端点 $v \neq 0^n$（若 $0^n$ 不满足该源点条件，规定直接输出 $0^n$ 即可保持绝对语法全性）。全性由握手引理 $\sum_v (\deg^+(v) - \deg^-(v)) = 0$ 保证（见文末练习 Q3 的完整证明）。

下面我们来完整证明一个支撑不动点与博弈论的经典组合定理——**二维 Sperner 引理**，并亲眼看见它如何变成一条 `PPAD` 走廊！

:::lemma 二维 Sperner 引理
将大三角形 $\Delta = \mathrm{conv}(v_1, v_2, v_3)$ 剖分为有限个互不重叠的小三角形（合法单纯剖分：任意两小三角形若相交，只能共顶点或共一整条边，不能有“悬挂顶点”）。对剖分中的所有顶点进行 3-着色 $c : V \to \{1, 2, 3\}$，满足 **Sperner 条件**：
1. 三个角顶点颜色互异：$c(v_1) = 1,\ c(v_2) = 2,\ c(v_3) = 3$；
2. 每条大边 $v_i v_j$ 上的任意顶点，颜色只能取自 $\{i, j\}$；
3. 内部顶点颜色任意取自 $\{1, 2, 3\}$。

那么，同时包含颜色 $\{1, 2, 3\}$ 的**彩虹小三角形（Trichromatic Triangle）的个数一定是奇数**，从而至少存在 $1$ 个！
:::

:::proof 双计法与奇偶走廊（零跳步）
把两端点颜色恰好为 $\{1, 2\}$ 的小边称为一扇**“门”（Door）**。构造一个辅助无向（对偶）图 $G^*$：它的顶点是所有小三角形 $T$，外加一个代表大三角形外部区域的节点 $T_{\text{out}}$；每有一扇“门” $e$，就在 $e$ 两侧的两个区域之间连一条边。

我们用两种方法计算集合 $\mathcal{P} = \{ (T, e) : T \text{ 是小三角形},\ e \text{ 是 } T \text{ 的一扇门} \}$ 的基数 $|\mathcal{P}| = \sum_T \deg_{G^*}(T)$：

**方法一：按小三角形 $T$ 统计（遍历 3 个顶点的所有颜色多重集）**。
3 个顶点从 $\{1, 2, 3\}$ 取色共有 $\binom{3+3-1}{3} = 10$ 种多重集：
- **彩虹三角形 $\{1, 2, 3\}$**：三条边颜色对为 $\{1,2\}, \{2,3\}, \{1,3\}$ $\implies$ 恰好 **$1$ 扇门**（奇数，记此类三角形有 $r$ 个）；
- **$\{1, 1, 2\}$ 或 $\{1, 2, 2\}$**：三条边中恰好有 **$2$ 扇门**（偶数，记此类三角形有 $m$ 个）；
- **其余 7 种**（$\{1,1,1\}, \{2,2,2\}, \{3,3,3\}, \{1,1,3\}, \{1,3,3\}, \{2,2,3\}, \{2,3,3\}$）：根本不包含同时出现 `1` 和 `2` 的边 $\implies$ **$0$ 扇门**。

因此：
$$
|\mathcal{P}| = 1 \cdot r + 2 \cdot m + 0 \equiv r \pmod{2}.
$$

**方法二：按“门” $e$ 统计**。
每一扇**内部**门恰好被 $2$ 个小三角形共用，对 $|\mathcal{P}|$ 贡献 $2$；每一扇位于大边界 $\partial \Delta$ 上的**外门**恰好属于 $1$ 个小三角形，贡献 $1$。设内部门有 $|E_{\text{int}}|$ 扇、外门有 $d_{\text{out}}$ 扇，则：
$$
|\mathcal{P}| = 2 |E_{\text{int}}| + d_{\text{out}} \equiv d_{\text{out}} \pmod{2}.
$$

**统计边界外门 $d_{\text{out}}$**：
- 大边 $v_1 v_3$ 上只出现颜色 $\{1, 3\}$ $\implies$ $0$ 扇门；
- 大边 $v_2 v_3$ 上只出现颜色 $\{2, 3\}$ $\implies$ $0$ 扇门；
- 大边 $v_1 v_2$ 上的顶点依次记为 $p_0 (= v_1), p_1, \dots, p_s (= v_2)$，颜色序列全由 `1` 和 `2` 组成，且起点 $c(p_0) = 1$、终点 $c(p_s) = 2$。设序列中相邻发生 $1 \to 2$ 跳变的次数为 $a$，发生 $2 \to 1$ 跳变的次数为 $b$。因为从 `1` 开始、以 `2` 结束，每离开一次 `1`（除最后一次外）都必须回到一次 `1`，故精确有 $a - b = 1$！于是 $v_1 v_2$ 上的门总数为：
$$
d_{\text{out}} = a + b = (b + 1) + b = 2b + 1 \equiv 1 \pmod{2}.
$$

联立两种计数方式即得 $r \equiv |\mathcal{P}| \equiv d_{\text{out}} \equiv 1 \pmod{2}$。因此彩虹三角形个数 $r$ 必为奇数，故 $r \ge 1$！
:::

:::details 补充推导：为什么二维 Sperner 属于 $\mathsf{PPAD}$，又如何通向 Brouwer 不动点与 Nash 均衡？
**走向 $\mathsf{PPAD}$**：给每扇 $\{1, 2\}$-门加上**定向**——穿过门走进一个三角形时，规定颜色 `1` 在左手边、颜色 `2` 在右手边！此时：
- 每个 $\{1,1,2\}$ 或 $\{1,2,2\}$ 三角形恰好是一条走廊的过道（入度 $= 1$、出度 $= 1$）；
- 每个彩虹三角形要么是死胡同（入度 $= 1$, 出度 $= 0$），要么是源头（入度 $= 0$, 出度 $= 1$）。

只要在底边 $p_0, \dots, p_s$ 下方人为贴上一条仅含颜色 $\{1, 2\}$ 的辅助三角形带，使最外底边顶点着色为 `1, 1, ..., 1, 2`（**恰好只有 $1$ 扇边界入口门**，且新增三角形都不含颜色 `3` 故绝不产生伪彩虹），我们就把二维 Sperner 精确变成了一个唯一的源点出发的 `END-OF-THE-LINE` 实例！沿着这扇唯一入口门走，最终停下的端点必然是原剖分中的彩虹三角形。

**通向 Brouwer 不动点定理**：设 $f : \Delta_2 \to \Delta_2$ 是 2-维单纯形 $\Delta_2 = \{x \in \mathbb{R}_{\ge 0}^3 : x_1 + x_2 + x_3 = 1\}$ 上的连续映射。对每个点 $x \in \Delta_2$，定义着色 $c(x) = \min \{ i \in \{1, 2, 3\} : x_i > 0 \text{ 且 } f_i(x) \le x_i \}$。这个集合**永远非空**（否则对所有 $x_i > 0$ 有 $f_i(x) > x_i$，而对 $x_i = 0$ 有 $f_i(x) \ge 0 = x_i$，相加得 $\sum f_i(x) > \sum x_i = 1$，矛盾！），并且满足 Sperner 边界条件（若 $x_k = 0$ 则不可能选颜色 $k$）。对直径趋于 $0$ 的一系列剖分反复调用 Sperner 引理，得到一列彩虹小三角形 $\Delta^{(t)}$，其三个顶点 $a^{(t)}, b^{(t)}, c^{(t)}$ 分别满足 $f_1(a^{(t)}) \le a^{(t)}_1, f_2(b^{(t)}) \le b^{(t)}_2, f_3(c^{(t)}) \le c^{(t)}_3$。由紧致性抽出收敛子列，极限点 $x^*$ 满足 $f_i(x^*) \le x^*_i$ 对所有 $i = 1, 2, 3$ 成立；再由 $\sum f_i(x^*) = \sum x^*_i = 1$，必然逐分量取等号，即 $f(x^*) = x^*$！

**通向 Nash 均衡**：Nash (1951) 正是通过构造策略空间上的连续 Brouwer/Kakutani 映射证明了有限博弈必存在混合纳什均衡。历经半个世纪后，**Daskalakis, Goldberg & Papadimitriou (STOC 2006 / SICOMP 2009)** 证明了三人一般和博弈 Nash 均衡是 $\mathsf{PPAD}$-完全的，**Chen, Deng & Teng (FOCS 2006 / JACM 2009)** 进一步将其压至**二人博弈**依然是 $\mathsf{PPAD}$-完全的——这意味着如果某天找到求 2 人 Nash 均衡的多项式时间算法，整个 $\mathsf{PPAD}$ 将塌缩至 $\mathsf{FP}$！
:::

### 5.3 梯度下降的复杂性：$\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$

现在来到了本章最惊艳的交汇点：**连续非凸优化里的梯度下降，究竟住在 $\mathsf{TFNP}$ 的哪个房间？**

看一眼梯度下降的两张面孔：
1. **势函数下降面孔（$\mathsf{PLS}$）**：只要步长合适，每一步 $x_{t+1} = \Pi_{[0,1]^d}(x_t - \eta \nabla f(x_t))$ 都让光滑目标函数 $f(x)$ 严格下降。把 $[0, 1]^d$ 离散成网格，这活脱脱就是一个 $\mathsf{PLS}$ 局部搜索！
2. **连续拓扑不动点面孔（$\mathsf{PPAD}$）**：梯度下降停下的点满足 $x^* = \Pi_{[0,1]^d}(x^* - \eta \nabla f(x^*))$——它恰恰是连续更新映射 $g(x) = \Pi_{[0,1]^d}(x - \eta \nabla f(x))$ 的一个 **Brouwer 不动点**（在线性约束下等价于一阶 **KKT 驻点**）！

正因同时拥有这两种保证，**Daskalakis & Papadimitriou (FOCS 2011)** 专门定义了 **$\mathsf{CLS}$（Continuous Local Search，连续局部搜索）**：给定定义在 $[0, 1]^d$ 上、由算术电路表示的 $L$-Lipschitz 函数 $f : [0, 1]^d \to [0, 1]$ 与 $L$-Lipschitz 更新映射 $g : [0, 1]^d \to [0, 1]^d$ 以及精度 $\epsilon > 0$，求一点 $x$ 使 $f(g(x)) \ge f(x) - \epsilon$（若不存在——那必然意味着 $f$ 或 $g$ 某处违背了 $L$-Lipschitz 性质，则输出一对违背 Lipschitz 条件的见证点 $(x, y)$，这确保了 $\mathsf{CLS}$ 的绝对语法全性！）。易见：
$$
\mathsf{CLS} \subseteq \mathsf{PPAD} \cap \mathsf{PLS}.
$$
整整十年间，理论界普遍猜想 $\mathsf{CLS}$ 是 $\mathsf{PPAD} \cap \mathsf{PLS}$ 的真子类——毕竟同时要求“连续光滑”和“有势函数下降”，听起来应该温和得多，说不定梯度下降比两者交集更容易！

然而，**Fearnley, Goldberg, Hollender & Savani (STOC 2021 / JACM 2022)** 掷出了一颗重磅炸弹：

:::theorem 梯度下降的复杂性（Fearnley, Goldberg, Hollender & Savani, 2021）
1. **复杂性类塌缩相等**：$\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$。
2. **低维梯度下降 KKT 完全性**：给定由算术电路计算的光滑（$L$-Lipschitz 值与 $L$-Lipschitz 梯度）函数 $f : [0, 1]^2 \to \mathbb{R}$ 以及二进制给出的精度 $\epsilon > 0$，即使在**二维有界凸域 $[0, 1]^2$** 上求一个 $\epsilon$-近似 KKT 驻点（或违背光滑性条件的见证点），也是 **$\mathsf{PPAD} \cap \mathsf{PLS}$-完全（即 $\mathsf{CLS}$-完全）**的。
:::

*(诚实边界说明：该定理的完整归约需要将任意 $\mathsf{PPAD}$ 隐式路径图与 $\mathsf{PLS}$ 势函数同时嵌入二维连续光滑地形的“双层迷宫管道”中，并精细控制梯度光滑性以免出现捷径，完整构造长达数十页、超出单章篇幅；这里重点把握其几何结构与定义含义。)*

直观理解：哪怕只在区区二维平面 $[0, 1]^2$ 上画一座光滑山谷，只要精度的二进制位数允许随输入变大（即 $\epsilon = 2^{-\mathrm{poly}(n)}$）且山谷允许由多项式规模网络/算术电路构造出蜿蜒曲折的“峡谷迷宫”，**梯度下降在最坏情况下就足以同时编码 $\mathsf{PLS}$ 的指数长下坡和 $\mathsf{PPAD}$ 的指数长走廊！**

```viz
{"id": "cls-landscape", "caption": "在二维有界域上探索势函数下降（PLS）与连续拓扑不动点（PPAD）交汇形成的 CLS 复杂地形与梯度下降轨迹"}
```

---

## 6. Proof Complexity 与随机 3-SAT 相变

前面讨论了 $\mathsf{NP}$ 找不到短解怎么办；现在反过来问：**当一个公式根本无解（属于 $\mathsf{coNP}$）时，证明它“无解”最短需要写多少行？** 这正是 **证明复杂性（Proof Complexity）** 的核心问题（若能证明某个命题系统对所有重言式都有多项式证明，就能推出 $\mathsf{NP} = \mathsf{coNP}$！）。同时，它与现代工业级 **SAT 求解器（CDCL）** 的底层引擎严丝合缝。

### 6.1 Resolution 归结证明系统与 CDCL 求解器

**Resolution（归结）** 是最简单、也最著名的命题反驳系统。给定待证不可满足的 CNF 公式 $\phi$，证明从 $\phi$ 的初始子句集出发，反复应用一条极简的推导规则：
$$
\frac{A \lor x \qquad B \lor \neg x}{A \lor B}
$$
（其中 $A, B$ 是文字集合的析取，重复文字自动合并；新推出的 $A \lor B$ 称为**归结式**）。当推出**空子句 $\square$** 时，反驳成功。证明的**规模**（Size）是推导序列中的子句总数，**宽度**（Width）是证明中出现过的最长子句的文字数。

:::proposition Resolution 的可靠性与完备性
一个 CNF 公式 $\phi$ 不可满足，**当且仅当**存在从 $\phi$ 出发推导出空子句 $\square$ 的有限 Resolution 反驳。
:::

:::proof 可靠性（2 行）与完备性（变量归纳）
**可靠性（$\Leftarrow$）**：任取赋值 $\alpha$。若 $\alpha$ 同时满足前提 $(A \lor x)$ 与 $(B \lor \neg x)$，则：若 $\alpha(x) = 1$，则 $\neg x$ 为假，故 $\alpha$ 必满足 $B$；若 $\alpha(x) = 0$，则 $x$ 为假，故 $\alpha$ 必满足 $A$。无论哪种情形，$\alpha$ 都满足 $(A \lor B)$。归纳可知，由 $\phi$ 推出的每条子句都是 $\phi$ 的逻辑推论；而空子句 $\square$ 不被任何赋值满足，故若推出 $\square$，则 $\phi$ 必无解。

**完备性（$\Rightarrow$）**：对变量个数 $n$ 作归纳。
- *基例 $n = 0$*：不含变量的不可满足 CNF 必然直接包含空子句 $\square$。
- *归纳步*：设结论对 $n - 1$ 个变量成立。给定含 $n$ 个变量的不可满足 CNF $\phi$。丢弃同时含 $x_n$ 与 $\neg x_n$ 的恒真子句（不影响可满足性），将剩余子句分为三组：$\phi^+ = \{A_i \lor x_n\}$、$\phi^- = \{B_j \lor \neg x_n\}$、$\phi^0$（不含 $x_n$ 或 $\neg x_n$）。定义仅含 $n - 1$ 个变量的新公式：
$$
\phi' = \phi^0 \cup \{ A_i \lor B_j : (A_i \lor x_n) \in \phi^+,\ (B_j \lor \neg x_n) \in \phi^- \}.
$$
显然 $\phi' \setminus \phi^0$ 中的每条子句都只需对 $\phi$ 做 $1$ 次 Resolution 得到。主张 **$\phi'$ 不可满足**：反证，若某赋值 $\alpha$（定义在 $x_1, \dots, x_{n-1}$ 上）满足 $\phi'$，那么它满足 $\phi^0$；而且它不可能既令某个 $A_i$ 为假、又令某个 $B_j$ 为假（否则 $\alpha$ 将令 $A_i \lor B_j \in \phi'$ 为假！）。于是要么所有 $A_i$ 为真（扩展 $\alpha(x_n) = 0$ 即满足全部 $\phi$），要么所有 $B_j$ 为真（扩展 $\alpha(x_n) = 1$ 即满足全部 $\phi$），均与 $\phi$ 不可满足矛盾！

由归纳假设，存在从 $\phi'$ 到 $\square$ 的 Resolution 反驳；在该反驳前先用 $1$ 步归结生成所需的 $A_i \lor B_j$，即得从 $\phi$ 到 $\square$ 的完整反驳。
:::

**为什么工程界极其关心 Resolution？** 因为现代工业 SAT 求解器（MiniSat、CaDiCaL、Kissat 等）采用的 **CDCL（Conflict-Driven Clause Learning，冲突驱动子句学习）** 核心，本质上就是一台高度工程化的 Resolution 证明机！每当决策与单位传播撞上冲突时，沿着蕴含图回溯分析（如 1-UIP 规则）学到一条新冲突子句，数学上正是**对导致冲突的若干已知子句执行一连串 Resolution 归结**。因此，每当一个纯 CDCL 求解器（不引入新辅助变量）输出 `UNSAT`，它的运行日志都直接对应一个规模不超过运行时间多项式倍的 Resolution 反驳！

### 6.2 鸽笼原理与 Haken (1985) 指数下界

尽管 Resolution 完备，它却出奇地“笨”。考察人人小学就懂的**鸽笼原理（Pigeonhole Principle, $\mathrm{PHP}_n^{n+1}$）**：要把 $n + 1$ 只鸽子塞进 $n$ 个洞里，每个洞至多 1 只。引入变量 $p_{i, j} \in \{0, 1\}$ 表示“鸽子 $i$ 进洞 $j$”，写出公式（$n(n+1)$ 个变量，$O(n^3)$ 条子句）：
- 鸽子子句（每只鸽子至少选一洞）：对 $i \in \{1, \dots, n+1\}$，$\bigvee_{j=1}^n p_{i, j}$；
- 洞子句（每洞不能塞两只鸽子）：对 $j \in \{1, \dots, n\}$ 及 $1 \le i < i' \le n+1$，$(\neg p_{i, j} \lor \neg p_{i', j})$。

:::theorem Haken (1985) 与 Ben-Sasson–Wigderson (2001) 宽度-规模下界
1. **Haken 定理（1985）**：任何证明 $\mathrm{PHP}_n^{n+1}$ 不可满足的 Resolution 反驳，其规模必定是指数级的：$S(\mathrm{PHP}_n^{n+1} \vdash \square) = 2^{\Omega(n)}$。
2. **Ben-Sasson–Wigderson 宽度-规模关系（2001）**：对任意含 $N$ 个变量、初始最大子句宽度为 $w(\phi)$ 的不可满足 CNF 公式 $\phi$，其最短 Resolution 反驳规模 $S(\phi \vdash \square)$ 与最小反驳宽度 $w(\phi \vdash \square)$ 满足：
$$
S(\phi \vdash \square) \ge \exp\!\left( \Omega\!\left( \frac{\big(w(\phi \vdash \square) - w(\phi)\big)^2}{N} \right) \right).
$$
:::

:::warning 参数代入的经典陷阱
切勿直接把 $\mathrm{PHP}_n^{n+1}$ 的 $N = n(n+1) = \Theta(n^2)$ 与 $w(\phi \vdash \square) = \Theta(n)$ 往上面的通用宽度-规模公式里硬套——那样分子分母都是 $\Theta(n^2)$，只能算出平庸的 $\Omega(1)$！Haken (1985) 原始证明使用了专门针对鸽笼结构的随机限制与瓶颈子句计数法，才挖出 $2^{\Omega(n)}$ 的指数墙。相反，BSW 通用公式在**变量数为 $N = n$、初始宽度仅为 $w(\phi) = 3$ 的随机 3-SAT** 上大杀四方：只要证明反驳宽度必达 $\Omega(n)$，立刻白捡 $S \ge \exp(\Omega(n^2 / n)) = 2^{\Omega(n)}$（重新得到 Chvátal–Szemerédi 1988 的随机 3-SAT 指数下界）！
:::

工程后果立竿见影：因为纯 CDCL 运行在 Resolution 之下，**任何不添加扩展变量或对称性破除的工业级 CDCL 求解器，在 $n = 15$ 只洞的鸽笼原理上就会被拖入天文数字般的回溯深渊**！你可以马上用本模块第 8 节的代码亲眼验证这一现象。

### 6.3 随机 3-SAT 相变与一阶矩上界证明

从最坏情况（$\mathrm{PHP}_n^{n+1}$）转向“典型随机实例”，我们会撞见计算科学里最迷人的自然现象之一：**随机 $k$-SAT 相变（Phase Transition）**。

考虑最经典的随机 3-SAT 分布 $\mathcal{F}_3(n, m)$：在 $n$ 个布尔变量上，独立均匀随机抽取 $m = \alpha n$ 条 3-文字子句（无论是允许变量重复的 $(2n)^3$ 种有序三元组，还是要求 3 个变量互异的 $2^3 \binom{n}{3}$ 种无序三元组，下面的一阶矩计算完全相同！）。比率 $\alpha = m / n$ 称为**子句密度（Clause Density）**。

:::theorem 随机 3-SAT 的一阶矩上界
对于任意常数密度 $\alpha > \alpha_{\text{first}} = \dfrac{1}{\log_2(8/7)} \approx 5.1909$，设 $m = \lceil \alpha n \rceil$，则随机公式 $\phi \sim \mathcal{F}_3(n, m)$ 可满足的概率随 $n$ 指数衰减至 $0$：
$$
\Pr_{\phi \sim \mathcal{F}_3(n, m)}[\phi \text{ 可满足}] \le 2^{-\delta n} \xrightarrow{n \to \infty} 0,
$$
其中 $\delta = \alpha \log_2(8/7) - 1 > 0$。
:::

:::proof 一阶矩方法（First-Moment Method）完整推导
对每个固定赋值 $\sigma \in \{0, 1\}^n$，定义指示随机变量 $X_\sigma = \mathbf{1}[\phi(\sigma) = 1]$，则满足赋值的总个数为 $Z = \sum_{\sigma \in \{0, 1\}^n} X_\sigma$。

**第一步：计算单个赋值满足单个随机子句的概率**。
任取一条随机 3-文字子句 $C_j$。无论其 3 个变量是如何选定的，它们各自的极性（正文字或负文字）都是独立等概率随机抽取的（各占 $1/2$）。在固定赋值 $\sigma$ 下，每个文字为假的概率恰好为 $1/2$；子句 $C_j$ 被 $\sigma$ 证伪，当且仅当全部 3 个文字同时为假，概率为 $(1/2)^3 = 1/8$。因此：
$$
\Pr[C_j(\sigma) = 1] = 1 - \frac{1}{8} = \frac{7}{8}.
$$

**第二步：计算期望满足赋值个数 $\mathbb{E}[Z]$**。
因 $m$ 条子句互相独立，故 $\Pr[\phi(\sigma) = 1] = \prod_{j=1}^m \Pr[C_j(\sigma) = 1] = (7/8)^m$。下面使用**期望的线性性**——关键提醒：期望的线性性**完全不要求**不同赋值 $\sigma$ 与 $\sigma'$ 对应的事件独立！因此：
$$
\mathbb{E}[Z] = \sum_{\sigma \in \{0, 1\}^n} \mathbb{E}[X_\sigma] = 2^n \left(\frac{7}{8}\right)^m = 2^{\,n - m \log_2(8/7)}.
$$

**第三步：Markov 不等式收口**。
因为 $Z$ 是非负整数随机变量，“$\phi$ 可满足”等价于“$Z \ge 1$”。由 Markov 不等式：
$$
\Pr[\phi \text{ 可满足}] = \Pr[Z \ge 1] \le \frac{\mathbb{E}[Z]}{1} = 2^{\,n - m \log_2(8/7)}.
$$
将 $m = \lceil \alpha n \rceil \ge \alpha n$ 代入，并设 $\delta = \alpha \log_2(8/7) - 1$。当 $\alpha > \frac{1}{\log_2(8/7)} \approx 5.1909$ 时，$\delta > 0$，于是：
$$
\Pr[Z \ge 1] \le 2^{\,n - \alpha n \log_2(8/7)} = 2^{-\delta n} \xrightarrow{n \to \infty} 0.
$$
证毕！
:::

**一阶矩 vs 真实相变阈值**：一阶矩只给了 $\alpha_{\text{first}} \approx 5.191$ 这个严谨上界。大量实验与统计物理的**空腔法（Cavity Method）**预示，随机 3-SAT 在密度 **$\alpha_c \approx 4.267$** 附近就会经历从“几乎必然可满足”到“几乎必然不可满足”的陡峭相变！（学术严谨注记：对充分大的 $k$，Ding, Sly & Sun 在 STOC 2015 严格证明了随机 $k$-SAT 尖锐阈值猜想；对具体的 $k = 3$，严格数学界已把阈值夹逼在紧区间内，而 $\alpha_c \approx 4.267$ 是广为验证的渐近猜想/数值阈值。）

为什么把一阶矩反过来做的**二阶矩方法**（$\Pr[Z > 0] \ge \frac{(\mathbb{E}[Z])^2}{\mathbb{E}[Z^2]}$）不能直接逼近 $4.267$？根源在于**解空间的几何聚类（Clustering）**：靠近临界点 $\alpha_c$ 时，虽然解的期望个数仍是指数级的（比如 $\mathbb{E}[Z] \approx 2^{0.2n}$），但这些解并不是均匀撒在超立方体里的，而是高度抱团成少数几个被巨高能量壁垒隔开的“孤岛/团簇”！一旦某次抽样刚好撞中一个团簇，解就成千上万地涌现，导致方差（二阶矩 $\mathbb{E}[Z^2]$）相比 $(\mathbb{E}[Z])^2$ 指数爆炸，普通二阶矩彻底失效。求解器耗时也在 $\alpha_c \approx 4.267$ 处呈现剧烈的 **Easy–Hard–Easy（易—难—易）** 尖峰：低密度处遍地是解，高密度处很快就能找到短反驳，唯独刀锋上的实例让搜索树疯狂膨胀！

```viz
{"id": "random-sat-phase", "caption": "拖动子句密度 α，观察随机 3-SAT 可满足概率在 αc ≈ 4.267 处的陡峭相变、求解难度尖峰与一阶矩上界 5.191 的差距"}
```

:::warning 2026 重大辨析：ETH 已遭证伪（🔵），但为何 $\mathsf{P} \stackrel{?}{=} \mathsf{NP}$ 与工业 CDCL 毫发无损？
2026 年 10–11 月，计算复杂性领域迎来里程碑突破：**OpenAI 与 Anthropic 分别给出了附 Lean 4 形式化的 $2^{o(n)}$ 时间确定性 $\#\mathsf{3\text{-}SAT}$ 算法，2026 年 11 月 Noam Mazor 与 Rafael Pass（ECCC TR26-347）进一步给出了初等 GIR 人类证明**，正式证伪了指数时间假说（ETH）乃至更强的 SETH（🔵 多方独立验证与初等人类证明，详见 **M3**）。

初学者极易因此产生三大误解，必须当场精准辟谣：

1. **它丝毫不动摇 $\mathsf{P} \stackrel{?}{=} \mathsf{NP}$（🟡 严格开放）**：亚指数时间 $2^{o(n)}$（指数衰减极为缓慢）与多项式时间 $n^c = 2^{c \log n}$ 之间依然隔着一道天堑！就像发现 $2^{\sqrt{n}}$ 或 $n^{\log n}$ 算法并不等于证明 $\mathsf{P} = \mathsf{NP}$ 一样，证伪 ETH 距离判定 $\mathsf{P} \stackrel{?}{=} \mathsf{NP}$ 仍极其遥远。
2. **它丝毫不动摇 $\mathsf{3\text{-}SAT}$ 的 $\mathsf{NP}$-完全性（🟢 经典定论）**：Cook–Levin 定理与 Tseitin 变换断言的是“任意 $L \in \mathsf{NP}$ 都满足 $L \le_p \mathsf{3\text{-}SAT}$”，这是无条件的多项式时间归约结构定理，压根不依赖 $\mathsf{3\text{-}SAT}$ 是否需要 $2^{\Omega(n)}$ 时间。
3. **它丝毫不动摇工业 CDCL 求解器与 Resolution 证明复杂性（🟢）的实用格局**：
   - **理论层面**：Haken（1985）对 $\mathrm{PHP}_n^{n+1}$ 的 $2^{\Omega(n)}$ 下界以及 Chvátal–Szemerédi（1988）对随机 3-SAT 的 $2^{\Omega(n)}$ 下界，约束的是 **Resolution 归结证明系统**本身（纯 CDCL 的底层），并不会因非 Resolution 算法的存在而失效；
   - **工程层面（“银河系常数”）**：2026 年的 $2^{o(n)}$ 算法是典型的**银河系算法（Galactic Algorithm）**——其相较朴素枚举产生真实加速的交叉点（crossover point）超过 **$n > 10^{108}$**（作为对比，可观测宇宙的基本粒子总数也仅约 $10^{80}$）。因此，在一切物理可实现的规模 $n$ 上，工业 CDCL（CaDiCaL、Kissat 等）的实战格局、以及随机 3-SAT 在 $\alpha_c \approx 4.267$ 处的 Easy–Hard–Easy 相变悬崖，**均原封不动**！

| 命题 / 工程结论 | 2026.12 状态 | 受 ETH 证伪影响吗？ | 核心原因 |
| :--- | :--- | :--- | :--- |
| ETH / SETH（`3-SAT` 需 $2^{\Omega(n)}$） | 🔵 已被证伪 | 直接证伪 | 2026.10 双 Lean 4 与 2026.11 Mazor–Pass TR26-347 给出 $2^{o(n)}$ `#3-SAT` |
| $\mathsf{P} \stackrel{?}{=} \mathsf{NP}$ | 🟡 严格开放 | 无实质动摇 | $2^{o(n)}$ 仍远非 $\operatorname{poly}(n)$（详证边界见 M3 与 M7） |
| $\mathsf{3\text{-}SAT}$ 的 $\mathsf{NP}$-完全性 | 🟢 经典定论 | 完全不受影响 | 归约结构不依赖下界；$\mathsf{P} = \mathsf{NP} \iff \mathsf{3\text{-}SAT} \in \mathsf{P}$ 恒成立 |
| Resolution 下界与工业 CDCL 格局 | 🟢 定论与现实不变 | 完全不受影响 | 下界针对证明系统本身；2026 算法交叉点 $n > 10^{108}$（银河系常数） |
:::

---

## 7. AI 时代映射

:::ai-bridge Lean 4 终极验证器、RLVR 第一性原理与非凸训练悖论
让我们严格区分哪些结论是**已严格证明的数学定理**，哪些是**2026 前沿进展（注明确定性级别）**与**启发式类比 / 开放猜想**。

**1. 为什么 2025–2026 年 AI 在数学与复杂性理论出现大爆发？Lean 4 = $\mathsf{P}$ 时间的终极 Verifier**
- **理论事实（严格 🟢）**：$\mathsf{P}$ vs $\mathsf{NP}$ 刻画的正是“确定性多项式验证 $V(x, w)$”与“从零寻找 $w$”的根本不对称；固定证明长度上界 $p(|x|)$ 后，“命题 $x$ 是否存在长度 $\le p(|x|)$ 的形式化证明 $w$”正是标准的 $\mathsf{NP}$ 搜索问题（若放开证明长度限制，则退回 M0 的半可判定类 $\mathsf{RE}$）。
- **2026 现象的第一性原理（严格结构 + 工程映射）**：2025–2026 年间，大模型在理论计算机科学与纯数学悬案上密集产出突破——包括 ETH/SETH 证伪（🔵 2026.10 OpenAI + Anthropic 双独立 Lean 4 形式化与 2026.11 Mazor–Pass TR26-347 人类证明）、3SUM $O(n^{1.9992})$ 与 APSP $O(n^{2.9995})$ 亚二次/亚三次突破（🔵 2026.10 Alman–Vassilevska Williams + Claude 及 Lovett/Karingula 简化），以及仍在接受全面人工同行评审的 $\mathsf{VP} \neq \mathsf{VNP}$ over every field（🟣 2026.11 Anthropic + OpenAI，附 Lean 4）与 UGC 突破（🟣 2026.10 OpenAI，附 Lean 4 与 Moshkovitz ECCC TR26-353 导读）。**这背后的共同引擎正是：Lean 4 内核把极其艰难的“证明发现（搜索/生成）”配上了近似 $\mathsf{P}$ 时间、零幻觉的机械类型检查验证器（Verifier）！**（在工程上，定义展开与宇宙层级检查受资源预算限制，但内核本身极小、确定且绝不“放水”。）
- **RLVR 飞轮**：无论是算法竞赛、单元测试代码，还是 Lean 4 形式化数学，都完美放大了本模块 §1 定义的**验证—生成不对称性**——只要采样与搜索策略能触达正确候选，便宜、抗作弊的 $\mathsf{P}$ 级验证器就能提供无噪声奖励信号，驱动强化学习闭环。
- **至关重要的诚实警示（预告 M7！）**：**Lean 4 内核检验“证明无逻辑漏洞” $\neq$ “形式化定义与人类数学意图语义对齐”！** 若模型把目标猜想悄悄写成含退化假设、错误编码或弱化结论的 Lean 定理陈述，内核仍会欢快地在多项式时间内亮起绿灯（`No goals accomplished`），却证明了一个偏题甚至平凡的命题。因此 2026 年最稀缺的人类审稿环节，正从“逐行查算草”转向“**审计形式化定义与定理陈述的语义忠实度**”（详论见 **M7**）。
- **反过来，哪些真实任务甚至不在 $\mathsf{NP}$ 里？** 并非所有人类任务都能写成 $\exists w, V(x, w) = 1$：
  - *鲁棒性与安全性保证*（“对**所有**恶意输入都不输出危险内容”）是 $\mathsf{coNP}$ 风格的全称量词——单元测试永远验不完；
  - *对抗博弈与鲁棒策略*（“存在策略应对对手的一切反制”）属于多项式层级 $\mathsf{PH}$ 乃至 $\mathsf{PSPACE}$；
  - *开放式科研审美、产品设计、人类主观偏好*甚至连形式化可计算的验证者 $V$ 都没有，难以直接套用 RLVR 闭环（这恰恰引出 Module 5 的“可扩展监督 / 辩论博弈”：当裁判自身变弱时怎么办？）。

**2. 非凸深度学习训练的 $\mathsf{CLS}$ 悖论（严格定理 + 开放科学问题）**
- **严格证明的定理（🟢）**：Fearnley, Goldberg, Hollender & Savani (2021) 证明，即便在二维 $[0, 1]^2$ 上求光滑函数的近似 KKT 驻点也是 $\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$-完全的。换言之，**在最坏情况下，保证“梯度下降一定能停下来”并不意味着它能在多项式时间内停下来**。
- **经验观察与未解猜想（🟡）**：然而在现实中，拥有千亿参数的深度神经网络非凸损失景观，却能用最朴素的 SGD/Adam 在有限步内顺畅降到极低训练误差甚至泛化良好！为什么理论下界和工程经验反差如此之大？**两者并不矛盾**——$\mathsf{CLS}$-完全性说的是**对抗性构造的最坏情况算术电路函数与指数小精度 $\epsilon$**；而现实机器学习满足三个逃逸条件：
  1. **精度 $\epsilon$ 是常数或多项式倒数 $1/\mathrm{poly}(n)$**（梯度下降本身就能在 $O(L/\epsilon^2)$ 步内找到 $\epsilon$-驻点——注意这是关于 $1/\epsilon$ 的多项式时间，只有当 $\epsilon = 2^{-n}$ 时才指数爆炸！）；
  2. **过参数化与隐式正则化**改变了局部地形的几何（如 NTK / 特征学习区域）；
  3. **真实数据分布远非最坏情况**。这正是我们要在 **Module 6（平均情况复杂性与统计—计算鸿沟）** 中系统拆解的核心谜题！

**3. 理论算法 vs 工业求解器：警惕“银河系常数”**
- **工程辨析（🔵 + 🟢）**：正如 §6.3 末的警示框所示，尽管 2026 年 10–11 月的 $2^{o(n)}$ `#3-SAT` 算法已证伪 ETH（🔵），但其交叉点超过 $n > 10^{108}$，对现实中的 SAT 求解与芯片/软件验证毫无直接加速；工业界依然依赖基于 Resolution 归结的 CDCL 求解器与启发式剪枝。阅读任何复杂性突破新闻时，请养成第一反应：**先问渐近量词（$2^{o(n)}$ 还是 $\operatorname{poly}(n)$？），再问模型与常数（交叉点在 $n = 10^3$ 还是 $n = 10^{108}$？）！**
:::

---

## 8. 动手实验：随机 3-SAT 相变与鸽笼原理指数爆炸

安装开源求解器 `python-sat`（`pip install python-sat`），运行以下简短脚本，亲自观测两条核心现象：随机 3-SAT 在 $\alpha \approx 4.267$ 处的相变悬崖与难度尖峰，以及工业级 CDCL 求解器在小学生都知道无解的 $\mathrm{PHP}_n^{n+1}$ 上的冲突次数爆炸。

```python
import random
import statistics
import time
from pysat.solvers import Solver


def random_3sat(n: int, m: int, rng: random.Random) -> list[list[int]]:
    """从 3 个互异变量 + 随机符号独立生成 m 条子句。"""
    clauses = []
    for _ in range(m):
        vars_ = rng.sample(range(1, n + 1), 3)
        clause = [v * rng.choice((-1, 1)) for v in vars_]
        clauses.append(clause)
    return clauses


def sweep_phase_transition(n: int = 50, trials: int = 30) -> None:
    print(f"=== 随机 3-SAT 密度扫描 (n={n}, trials={trials}) ===")
    print(f"{'alpha':>6} | {'P(SAT)':>7} | {'median_conflicts':>16}")
    rng = random.Random(42)
    for step in range(30, 58, 2):  # alpha: 3.0 -> 5.6
        alpha = step / 10.0
        m = round(alpha * n)
        sat_count = 0
        conflicts = []
        for _ in range(trials):
            cnf = random_3sat(n, m, rng)
            with Solver(name="m22", bootstrap_with=cnf) as solver:
                sat_count += int(solver.solve())
                conflicts.append(solver.accum_stats()["conflicts"])
        med_c = statistics.median(conflicts)
        print(f"{alpha:6.1f} | {sat_count / trials:7.2f} | {med_c:16.1f}")


def php_clauses(n: int) -> list[list[int]]:
    """编码 PHP_n^{n+1}: n+1 只鸽子塞进 n 个洞。变量 p_{i,j} 编号 (i-1)*n + j。"""
    var = lambda i, j: (i - 1) * n + j
    clauses = []
    # 每只鸽子至少进一个洞（宽度 n）
    for i in range(1, n + 2):
        clauses.append([var(i, j) for j in range(1, n + 1)])
    # 每个洞最多容一只鸽子（宽度 2）
    for j in range(1, n + 1):
        for i in range(1, n + 2):
            for i2 in range(i + 1, n + 2):
                clauses.append([-var(i, j), -var(i2, j)])
    return clauses


def benchmark_php(max_n: int = 9) -> None:
    print("\n=== 鸽笼原理 PHP_n^{n+1} CDCL 冲突次数（Haken 指数下界体验） ===")
    print(f"{'n':>3} | {'vars':>5} | {'clauses':>7} | {'SAT?':>5} | {'conflicts':>10} | {'ms':>7}")
    for n in range(4, max_n + 1):
        cnf = php_clauses(n)
        t0 = time.perf_counter()
        with Solver(name="m22", bootstrap_with=cnf) as solver:
            sat = solver.solve()
            conf = solver.accum_stats()["conflicts"]
        ms = (time.perf_counter() - t0) * 1000.0
        print(f"{n:3d} | {n * (n + 1):5d} | {len(cnf):7d} | {str(sat):>5} | {conf:10d} | {ms:7.1f}")


if __name__ == "__main__":
    sweep_phase_transition(n=50, trials=30)
    benchmark_php(max_n=9)
```

实验观察引导：尝试把 `benchmark_php` 的 `max_n` 改到 `12`，注意观察 `conflicts` 是否几乎每增加 $1$ 个洞就暴增数倍（即便总共才一百多个布尔变量！）；再试试把 `sweep_phase_transition` 的 `n` 从 `50` 提到 `80`，观察 `P(SAT)` 的下跌曲线如何在 $\alpha \approx 4.27$ 处变得愈发陡峭、且远低于一阶矩上界 $5.191$。

---

## 9. 分层练习

:::exercise Q1（基础–进阶）带基数下界约束的 SAT 自归约
定义语言 $\mathsf{AT\text{-}LEAST\text{-}k\text{-}SAT}$：输入一个 3-CNF 公式 $\phi(x_1, \dots, x_n)$ 和整数 $k \in \{0, 1, \dots, n\}$，判定是否存在满足赋值 $\alpha \in \{0, 1\}^n$，使得 $\phi(\alpha) = 1$ 且真变量个数 $\sum_{i=1}^n \alpha_i \ge k$。

假设你拥有该判定问题的多项式时间预言机 $\mathcal{O}(\phi, k)$。请设计一个多项式时间算法，在有解时输出一个**满足且至少含 $k$ 个真变量**的具体赋值 $\alpha$（无解则输出 `UNSAT`），并严格证明其正确性与复杂度。（特别留意退化边界：$k = 0$、剩余变量数少于 $k$、以及空子句/空公式情形。）

:::hint
沿用 1.2 节的逐变量固定思想。当你试探 $x_i = 1$ 时，剩余变量还需要贡献多少个 `1`？试探 $x_i = 0$ 时又需要贡献多少个 `1`？注意化简后即使某个变量从子句中消失了，它仍然算作“剩余变量”。
:::

:::solution
**边界判定函数 `Check(ψ, rem_vars, need)`**：
- 若 `need > rem_vars`（即使把剩余变量全设为 $1$ 也凑不够），直接返回 `False`；
- 若 $\psi$ 含空子句 $\square$，返回 `False`；
- 若 $\psi$ 为空公式 $\top$（所有子句都已满足），则因为此时已有 `need <= rem_vars`，总可以把剩下的任意 $\max(0, \text{need})$ 个变量设为 $1$ 来满足基数约束，故返回 `True`；
- 否则，令 $k' = \max(0, \text{need})$，必要时把含 $1$ 或 $2$ 个文字的子句重复文字补齐为 3-CNF，把未出现在 $\psi$ 中的剩余变量视为公式里的自由占位变量（注意在调用 $\mathcal{O}$ 时要把剩余变量个数与 `k'` 匹配传入——若预言机只接受出现的变量，可对每个消失的自由变量 $x_j$ 添加一条恒真哑子句 $(x_j \lor \neg x_j \lor x_j)$ 使其保留在公式里！），返回 $\mathcal{O}(\psi', k')$。

**算法流程**：
1. 若 `Check(φ, n, k)` 为 `False`，直接输出 `UNSAT`。
2. 初始化 $\psi_0 := \phi$，$k_0 := k$（记录还需要至少多少个 `1`）。
3. 对 $i = 1, 2, \dots, n$：
   - 计算 $\psi' := \psi_{i-1}|_{x_i = 1}$，以及更新后需要的真变量数 $k' := \max(0, k_{i-1} - 1)$。
   - 若 `Check(ψ', n - i, k')` 为 `True`：置 $\alpha_i := 1$，$\psi_i := \psi'$，$k_i := k'$。
   - 否则：置 $\alpha_i := 0$，$\psi_i := \psi_{i-1}|_{x_i = 0}$，$k_i := k_{i-1}$。
4. 输出 $\alpha = (\alpha_1, \dots, \alpha_n)$。

**正确性（归纳法）**：维护循环不变量：“第 $i$ 步结束时，存在剩余变量 $(x_{i+1}, \dots, x_n)$ 的赋值 $\beta$，使得 $\psi_i(\beta) = 1$ 且 $\sum_{j=i+1}^n \beta_j \ge k_i$（且 $\sum_{j=1}^i \alpha_j + k_i \ge k$）。”
- *基例（$i = 0$）*：通过步骤 1 且 $k_0 = k$，显然成立。
- *归纳步*：设第 $i-1$ 步存在满足 $\psi_{i-1}$ 的赋值 $(\beta_i, \beta_{>i})$ 满足 $\beta_i + \sum_{j > i} \beta_j \ge k_{i-1}$。
  - 若 $\beta_i = 1$，则 $\sum_{j > i} \beta_j \ge k_{i-1} - 1$，因和为非负整数，等价于 $\sum_{j > i} \beta_j \ge \max(0, k_{i-1} - 1)$，且 $\psi_{i-1}|_{x_i = 1}(\beta_{>i}) = 1$；故 `Check(ψ', n-i, k')` 必为 `True`。
  - 若 `Check(ψ', n-i, k')` 为 `True`，算法选 $\alpha_i = 1$，$k_i = \max(0, k_{i-1}-1)$，由 `Check` 语义，不变量成立（且 $1 + k_i \ge k_{i-1}$）。
  - 若 `Check(ψ', n-i, k')` 为 `False`，由逆否，任何合法解必有 $\beta_i = 0$，从而 $\psi_{i-1}|_{x_i = 0}$ 必存在含至少 $k_{i-1}$ 个 `1` 的解，故算法置 $\alpha_i = 0$、$k_i = k_{i-1}$，不变量同样保持。
- *终止（$i = n$）*：不变量给出 $\psi_n = \top$ 且 $k_n = 0$（因为剩余 $0$ 个变量之和必须 $\ge k_n$，故 $k_n = 0$），同时 $\sum_{j=1}^n \alpha_j + 0 \ge k$，即 $\alpha$ 同时满足 $\phi$ 与基数下界！

**复杂度**：共至多 $n + 1$ 次调用 $\mathcal{O}$。添加哑子句后公式规模不超过 $3|\phi| + O(n)$，仍为 $O(|\phi|)$，总运行时间为 $\mathrm{poly}(|\phi|)$。
:::
:::

:::exercise Q2（基础）手算 `3-SAT` $\le_p$ `Independent Set` 小实例
给定 3-CNF 公式：
$$
\phi = \underbrace{(x_1 \lor x_2 \lor x_3)}_{C_1} \land \underbrace{(\neg x_1 \lor \neg x_2 \lor x_3)}_{C_2} \land \underbrace{(x_1 \lor \neg x_2 \lor \neg x_3)}_{C_3}.
$$
1. 按 3.1 节的 $k = m$ 构造完整写出图 $G_\phi = (V, E)$ 的全部顶点标签、子句三角形边、变量冲突边及参数 $k$；
2. 找出一个大小为 $k$ 的独立集 $S$，还原出对应赋值 $\alpha$ 并验证 $\phi(\alpha) = 1$；
3. 举出一个“每个三角形恰好选 $1$ 点、却不是独立集”的反例集合，说明它为什么会被冲突边拦截。

:::hint
共有 $3 \times 3 = 9$ 个顶点、$9$ 条三角形边；对每个变量数一下它的正出现数 $p_i$ 和负出现数 $q_i$，该变量贡献的冲突边数恰为 $p_i \cdot q_i$。
:::

:::solution
1. **图构造（$k = m = 3$）**：
   - 9 个顶点及标签：
     - $C_1$：$a_1(x_1),\ a_2(x_2),\ a_3(x_3)$
     - $C_2$：$b_1(\neg x_1),\ b_2(\neg x_2),\ b_3(x_3)$
     - $C_3$：$c_1(x_1),\ c_2(\neg x_2),\ c_3(\neg x_3)$
   - 9 条子句三角形边：
     - $\{a_1, a_2\}, \{a_2, a_3\}, \{a_1, a_3\}$
     - $\{b_1, b_2\}, \{b_2, b_3\}, \{b_1, b_3\}$
     - $\{c_1, c_2\}, \{c_2, c_3\}, \{c_1, c_3\}$
   - 变量冲突边（按变量检查 $p_i \cdot q_i$）：
     - $x_1$（正：$\{a_1, c_1\}$，负：$\{b_1\}$，共 $2 \times 1 = 2$ 条）：$\{a_1, b_1\},\ \{c_1, b_1\}$
     - $x_2$（正：$\{a_2\}$，负：$\{b_2, c_2\}$，共 $1 \times 2 = 2$ 条）：$\{a_2, b_2\},\ \{a_2, c_2\}$
     - $x_3$（正：$\{a_3, b_3\}$，负：$\{c_3\}$，共 $2 \times 1 = 2$ 条）：$\{a_3, c_3\},\ \{b_3, c_3\}$
   - 总计 $|V| = 9$，$|E| = 9 + 6 = 15$，目标大小 $k = 3$。

2. **独立集与解码验证**：
   - 取 $S = \{a_1, b_2, c_3\}$（对应标签 $x_1, \neg x_2, \neg x_3$）。三点分别位于 $C_1, C_2, C_3$，无三角形边；涉及变量 $x_1, x_2, x_3$ 互异，无冲突边。故 $S$ 是大小为 $3$ 的独立集。
   - 解码赋值：$\alpha(x_1) = 1,\ \alpha(x_2) = 0,\ \alpha(x_3) = 0$。
   - 代回验证：$C_1 = (1 \lor 0 \lor 0) = 1$，$C_2 = (0 \lor 1 \lor 0) = 1$，$C_3 = (1 \lor 1 \lor 1) = 1$，故 $\phi(\alpha) = 1$！
   - （另一组合法解：$S'' = \{a_3, b_3, c_1\}$，还原出 $x_1 = 1, x_3 = 1$，$x_2$ 任取 $0$ 或 $1$ 均满足 $\phi$。）

3. **非法集合反例**：
   - 取 $T = \{a_2, b_1, c_1\}$（每三角形恰选 1 点）。标签为 $x_2, \neg x_1, x_1$，试图同时令 $x_1 = 0$（靠 $b_1$ 满足 $C_2$）和 $x_1 = 1$（靠 $c_1$ 满足 $C_3$）——这正是冲突边 $\{b_1, c_1\}$ 拦截的矛盾，故 $T$ 不是独立集。
:::
:::

:::exercise Q3（基础）证明 $\mathsf{PPAD}$ 的基本组合引理
设 $G = (V, E)$ 是任意有限简单有向图（不含自环），且每个顶点 $v \in V$ 都满足 $\deg^+(v) \le 1$ 与 $\deg^-(v) \le 1$。若存在已知源点 $s \in V$ 满足 $\deg^+(s) = 1$ 且 $\deg^-(s) = 0$，请严格证明：**必然存在另一个顶点 $t \neq s$ 满足 $\deg^+(t) + \deg^-(t) = 1$**（事实上，甚至必然存在一个汇点 $t \neq s$ 满足 $\deg^-(t) = 1$ 且 $\deg^+(t) = 0$）。分别用“度数平衡求和”和“最大有向路径”两种视角给出完整论证。

:::hint
第一种视角：每条有向边同时贡献 $+1$ 到起点的出度、$+1$ 到终点的入度。第二种视角：从 $s$ 出发顺着唯一出边一直走，它既不能无限走下去，也不可能撞回已走过的点（检查 $\deg^-$ 限制！）。
:::

:::solution
**证法一（度数平衡 / 握手引理）**：
每条有向边 $e = (u \to v) \in E$ 恰为起点 $u$ 贡献 $1$ 个出度、为终点 $v$ 贡献 $1$ 个入度，因此：
$$
\sum_{v \in V} \deg^+(v) = |E| = \sum_{v \in V} \deg^-(v) \implies \sum_{v \in V} \big(\deg^+(v) - \deg^-(v)\big) = 0.
$$
把已知点 $s$ 拆出来：因 $\deg^+(s) - \deg^-(s) = 1 - 0 = 1$，故：
$$
\sum_{v \in V \setminus \{s\}} \big(\deg^+(v) - \deg^-(v)\big) = -1.
$$
如果所有 $v \in V \setminus \{s\}$ 都满足 $\deg^+(v) - \deg^-(v) \ge 0$，则左端之和 $\ge 0$，与 $-1$ 矛盾。因此必存在某个 $t \in V \setminus \{s\}$ 满足 $\deg^+(t) - \deg^-(t) \le -1$。因为已知 $0 \le \deg^+(t), \deg^-(t) \le 1$，唯一可能就是 $\deg^+(t) = 0$ 且 $\deg^-(t) = 1$，此时 $t \neq s$ 是一个汇点，且总度数 $\deg^+(t) + \deg^-(t) = 1$。

**证法二（极大有向路径）**：
从 $v_0 = s$ 出发构造尽可能长的有向路径 $v_0 \to v_1 \to v_2 \to \cdots$，规则为：若当前顶点 $v_i$ 有出边（唯一），就沿它走到 $v_{i+1}$；若 $\deg^+(v_i) = 0$，停止。
- **不会产生重复顶点**：反设首次发生重复，设 $v_k = v_j$（$0 \le j < k$）。
  - 若 $j = 0$：则 $v_{k-1} \to s$ 是一条进入 $s$ 的有向边，故 $\deg^-(s) \ge 1$，与 $\deg^-(s) = 0$ 矛盾。
  - 若 $j \ge 1$：则 $v_j$ 同时拥有来自 $v_{j-1}$ 与来自 $v_{k-1}$ 的入边。因 $k$ 是首次重复的下标且 $j < k$，必有 $v_{j-1} \neq v_{k-1}$（若 $j-1 = k-1$ 则 $j = k$ 矛盾；若 $j-1 < k-1$ 则重复发生在 $k-1$ 而非首次在 $k$，矛盾！）。故 $\deg^-(v_j) \ge 2$，与 $\deg^-(v_j) \le 1$ 矛盾。
- **必然终止于另一个汇点**：因 $V$ 有限且路径上所有顶点两两互异，路径长度至多为 $|V| - 1$，必在某步 $t = v_m$ 停止。因 $\deg^+(s) = 1$，至少走出了第一步（$m \ge 1$），从而 $t = v_m \neq v_0 = s$。停止条件给出 $\deg^+(t) = 0$，而入边 $v_{m-1} \to t$ 给出 $\deg^-(t) \ge 1$，结合 $\deg^-(t) \le 1$ 得 $\deg^-(t) = 1$。故 $t \neq s$ 满足 $\deg^+(t) + \deg^-(t) = 1$（且为汇点）。
:::
:::

:::exercise Q4（进阶）一般随机 $k$-SAT 的一阶矩上界与渐近展开
对于任意固定整数 $k \ge 2$，考察随机 $k$-SAT 模型 $\mathcal{F}_k(n, m)$（在 $n$ 个变量上独立均匀随机抽取 $m = \lceil \alpha n \rceil$ 条长度恰为 $k$ 的子句）。
1. 推广 6.3 节的一阶矩方法，证明当 $\alpha > \alpha_k^{\text{first}} = \dfrac{1}{-\log_2(1 - 2^{-k})}$ 时，$\Pr[\phi \text{ 可满足}] \to 0$（指数衰减）；
2. 严格证明当 $k \to \infty$ 时，$\alpha_k^{\text{first}}$ 满足渐近展开：
$$
\alpha_k^{\text{first}} = 2^k \ln 2 - \frac{\ln 2}{2} + O(2^{-k}) \sim 2^k \ln 2.
$$

:::hint
第 2 问先将 $-\log_2(1 - u)$ 换底为 $\frac{-\ln(1 - u)}{\ln 2}$，其中 $u = 2^{-k} \in (0, \tfrac{1}{4}]$；再利用级数 $-\ln(1 - u) = u + \frac{u^2}{2} + \frac{u^3}{3} + \cdots$ 给出上下夹逼不等式。
:::

:::solution
1. **一般 $k$-SAT 一阶矩上界**：
   固定任意赋值 $\sigma \in \{0, 1\}^n$。任一随机 $k$-文字子句 $C_j$ 被 $\sigma$ 证伪，当且仅当其中全部 $k$ 个随机极性文字都取假，概率为 $2^{-k}$。故 $\Pr[C_j(\sigma) = 1] = 1 - 2^{-k}$。由 $m$ 条子句的独立性与期望线性性，令 $Z$ 为满足赋值的个数：
   $$
   \mathbb{E}[Z] = \sum_{\sigma \in \{0, 1\}^n} \Pr[\phi(\sigma) = 1] = 2^n \left(1 - 2^{-k}\right)^m = 2^{\,n + m \log_2(1 - 2^{-k})}.
   $$
   注意 $0 < 1 - 2^{-k} < 1$，所以 $c_k := -\log_2(1 - 2^{-k}) > 0$。当 $m = \lceil \alpha n \rceil \ge \alpha n$ 且常数 $\alpha > \alpha_k^{\text{first}} = 1 / c_k$ 时，令 $\delta = \alpha c_k - 1 > 0$。由 Markov 不等式：
   $$
   \Pr[\phi \text{ 可满足}] = \Pr[Z \ge 1] \le \mathbb{E}[Z] = 2^{n - c_k m} \le 2^{-\delta n} \xrightarrow{n \to \infty} 0.
   $$

2. **渐近展开的严格夹逼**：
   记 $u = 2^{-k}$。因为 $k \ge 2$，有 $0 < u \le \tfrac{1}{4}$。换底得：
   $$
   \alpha_k^{\text{first}} = \frac{\ln 2}{-\ln(1 - u)}.
   $$
   对 $u \in (0, 1)$ 使用 Taylor 级数 $-\ln(1 - u) = \sum_{j=1}^\infty \frac{u^j}{j}$：
   - 下界：显然 $-\ln(1 - u) \ge u + \frac{u^2}{2}$；
   - 上界：$-\ln(1 - u) \le u + \frac{u^2}{2} + \frac{u^3}{3}\sum_{j=0}^\infty u^j = u + \frac{u^2}{2} + \frac{u^3}{3(1 - u)} \le u + \frac{u^2}{2} + \frac{4}{9} u^3$（因 $u \le \tfrac{1}{4} \implies \frac{1}{1-u} \le \frac{4}{3}$）。

   统一记 $-\ln(1 - u) = u\left(1 + \frac{u}{2} + \epsilon_u\right)$，其中 $0 \le \epsilon_u \le \frac{4}{9} u^2$。直接通分计算倒数与 $1 - \frac{u}{2}$ 之差：
   $$
   \frac{1}{1 + \frac{u}{2} + \epsilon_u} - \left(1 - \frac{u}{2}\right) = \frac{1 - \left(1 - \frac{u}{2}\right)\left(1 + \frac{u}{2} + \epsilon_u\right)}{1 + \frac{u}{2} + \epsilon_u} = \frac{\frac{u^2}{4} - \epsilon_u\left(1 - \frac{u}{2}\right)}{1 + \frac{u}{2} + \epsilon_u}.
   $$
   由于分母 $> 1$，而分子的绝对值满足 $\left|\frac{u^2}{4} - \epsilon_u\left(1 - \frac{u}{2}\right)\right| \le \frac{u^2}{4} + \frac{4}{9}u^2 < u^2$，故误差严格受 $u^2$ 约束！乘上 $\frac{\ln 2}{u} = 2^k \ln 2$ 即得：
   $$
   \left|\alpha_k^{\text{first}} - \left(2^k \ln 2 - \frac{\ln 2}{2}\right)\right| \le (\ln 2)\, u = (\ln 2)\, 2^{-k} = O(2^{-k}).
   $$
   特别地，核验数值：$k = 3$ 时 $2^3 \ln 2 - \frac{\ln 2}{2} \approx 5.5452 - 0.3466 = 5.1986$，与精确值 $5.1909$ 仅差 $0.0077$！而 $k \to \infty$ 时 $\alpha_k^{\text{first}} / (2^k \ln 2) \to 1$，即 $\alpha_k^{\text{first}} \sim 2^k \ln 2$。
:::
:::

:::exercise Q5（挑战）完整证明 $\mathsf{NP} = \mathsf{coNP} \implies \mathsf{PH} = \mathsf{NP}$
请给出完整的数学归纳证明，不能省略任何多项式长度界、输入配对编码不等式、退化层 $k = 0$ 或量词合并细节：若 $\mathsf{NP} = \mathsf{coNP}$，则对所有整数 $k \ge 0$ 都有 $\Sigma_k^p \subseteq \mathsf{NP}$ 与 $\Pi_k^p \subseteq \mathsf{NP}$（特别地，对所有 $k \ge 1$，$\Sigma_k^p = \Pi_k^p = \mathsf{NP}$，故 $\mathsf{PH} = \mathsf{NP}$）。

:::hint
使用标准无歧义二进制编码 $\langle x, y \rangle$，明确写出长度关系 $|x| \le |\langle x, y \rangle| \le 2(|x| + |y|) + 2$。在归纳步中，证明 $\Sigma_{k+1}^p \subseteq \mathsf{NP}$ 时先切出后缀 $\Pi_k^p$ 语言 $L'$，再应用归纳假设 $\Pi_k^p \subseteq \mathsf{NP}$。
:::

:::solution
约定无歧义配对编码 $\langle x, y \rangle$：将 $x$ 的每个比特翻倍（`0`$\mapsto$`00`，`1`$\mapsto$`11`），加上分隔符 `01`，再接上 $y$。显然对任意 $x, y \in \{0, 1\}^*$，编码与解码均可在线性时间内完成，且满足严格长度夹逼：
$$
|x| + |y| + 2 \le |\langle x, y \rangle| = 2|x| + |y| + 2 \le 2(|x| + |y| + 1).
$$
特别地，$|x| \le |\langle x, y \rangle|$ 恒成立！

我们同时假设已知 $\mathsf{NP} = \mathsf{coNP}$，对 $k \ge 0$ 用数学归纳法证明命题 $P(k)$：**$\Sigma_k^p \subseteq \mathsf{NP}$ 且 $\Pi_k^p \subseteq \mathsf{NP}$**。

- **归纳基础（$k = 0$）**：$\Sigma_0^p = \Pi_0^p = \mathsf{P}$。由 1.1 节命题 $\mathsf{P} \subseteq \mathsf{NP}$，故 $P(0)$ 成立。
  （同时检查 $k = 1$：$\Sigma_1^p = \mathsf{NP} \subseteq \mathsf{NP}$；$\Pi_1^p = \mathsf{coNP} = \mathsf{NP}$ 由前提直接给出，故 $P(1)$ 亦成立。）

- **归纳步骤**：固定 $k \ge 1$，假设 $P(k)$ 成立，即 $\Sigma_k^p \subseteq \mathsf{NP}$ 且 $\Pi_k^p \subseteq \mathsf{NP}$。我们要证 $P(k + 1)$：

  1. **先证 $\Sigma_{k+1}^p \subseteq \mathsf{NP}$**：
     任取语言 $L \in \Sigma_{k+1}^p$。利用 1.1 节的单射定长编码技巧，无失一般性设存在单调不减多项式 $p$ 与确定性验证者 $V$（运行时间受单调多项式 $t(|x|)$ 界定），使得对所有 $x \in \{0, 1\}^*$：
     $$
     x \in L \iff \exists y_1 \in \{0, 1\}^{p(|x|)}\ \forall y_2 \in \{0, 1\}^{p(|x|)} \cdots Q_{k+1} y_{k+1} \in \{0, 1\}^{p(|x|)}, \quad V(x, y_1, y_2, \dots, y_{k+1}) = 1.
     $$
     定义辅助语言 $L' \subseteq \{0, 1\}^*$：
     $$
     L' = \left\{ \langle x, y_1 \rangle : |y_1| = p(|x|) \text{ 且 } \forall y_2 \in \{0, 1\}^{p(|x|)} \cdots Q_{k+1} y_{k+1} \in \{0, 1\}^{p(|x|)}, \, V(x, y_1, y_2, \dots, y_{k+1}) = 1 \right\}.
     $$
     **严格验证 $L' \in \Pi_k^p$**：在 $\Pi_k^p$ 的定义中，对输入 $u$，量词范围须统一写作 $\{0, 1\}^{\le p(|u|)}$（而非依赖 $x$ 的 $p(|x|)$）。为此引入定长投影 $\pi_m : \{0, 1\}^* \to \{0, 1\}^m$：若 $|y| \ge m$ 则截取前 $m$ 位；若 $|y| < m$ 则在右侧补 `0` 至长度 $m$。构造确定性验证者 $W(u, y_2, \dots, y_{k+1})$：先解码 $u$；若 $u$ 不是合法的 $\langle x, y_1 \rangle$ 编码或 $|y_1| \neq p(|x|)$，直接输出 $0$（拒绝，故此类 $u \notin L'$）；否则返回 $V(x, y_1, \pi_{p(|x|)}(y_2), \dots, \pi_{p(|x|)}(y_{k+1}))$。
     - **满射保真**：因为 $|u| = |\langle x, y_1 \rangle| \ge |x|$ 且 $p$ 单调不减，必有 $p(|u|) \ge p(|x|)$，从而 $\pi_{p(|x|)} : \{0, 1\}^{\le p(|u|)} \to \{0, 1\}^{p(|x|)}$ 是**满射**！对任意一串交替量词 $\forall/\exists$，沿满射取值不改变公式的真值，故
     $$
     u \in L' \iff \forall y_2 \in \{0, 1\}^{\le p(|u|)} \cdots Q_{k+1} y_{k+1} \in \{0, 1\}^{\le p(|u|)}, \quad W(u, y_2, \dots, y_{k+1}) = 1.
     $$
     - **多项式时间**：解码 $u$ 与执行截断/补零均耗时 $O(k \cdot p(|u|) + |u|)$，运行 $V$ 耗时 $\le t(|x|) \le t(|u|)$，均是关于 $|u|$ 的多项式。因此 $L' \in \Pi_k^p$！

     由归纳假设 $P(k)$，$\Pi_k^p \subseteq \mathsf{NP}$，故 $L' \in \mathsf{NP}$！因此存在单调不减多项式 $q$ 与确定性多项式时间验证者 $V'$（时间界多项式 $t'$），使得对所有 $u$：
     $$
     u \in L' \iff \exists z \in \{0, 1\}^{\le q(|u|)}, \quad V'(u, z) = 1.
     $$
     代回 $L$ 的定义：
     $$
     x \in L \iff \exists y_1 \in \{0, 1\}^{p(|x|)}\ \exists z \in \{0, 1\}^{\le q(|\langle x, y_1 \rangle|)}, \quad V'(\langle x, y_1 \rangle, z) = 1.
     $$
     设 $r(n) = 2(n + p(n) + 1)$，则在 $|y_1| = p(|x|)$ 下有 $|\langle x, y_1 \rangle| \le r(|x|)$，进而 $|z| \le q(r(|x|))$。定义 $L$ 的单证据验证者 $\widehat{V}(x, w)$：解码 $w = \langle y_1, z \rangle$（若非法或 $|y_1| \neq p(|x|)$ 或 $|z| > q(|\langle x, y_1 \rangle|)$ 则拒绝），然后输出 $V'(\langle x, y_1 \rangle, z)$。
     - 证据长度界：$|w| = |\langle y_1, z \rangle| \le 2(p(|x|) + q(r(|x|)) + 1)$，是关于 $|x|$ 的多项式；
     - 运行时间：解码 $w$ 与编码 $\langle x, y_1 \rangle$ 耗时 $O(|x| + p(|x|) + q(r(|x|)))$，调用 $V'$ 耗时 $\le t'(r(|x|))$，亦是关于 $|x|$ 的多项式。
     - 正确性：$\exists w, \widehat{V}(x, w) = 1 \iff x \in L$。

     因此 $L \in \mathsf{NP}$，证明了 $\Sigma_{k+1}^p \subseteq \mathsf{NP}$！

  2. **再证 $\Pi_{k+1}^p \subseteq \mathsf{NP}$**：
     任取 $L \in \Pi_{k+1}^p$。由定义 $\overline{L} \in \Sigma_{k+1}^p \subseteq \mathsf{NP}$（刚刚证完！）。故 $L \in \mathsf{coNP}$。再由前提假设 $\mathsf{coNP} = \mathsf{NP}$，得 $L \in \mathsf{NP}$。因此 $\Pi_{k+1}^p \subseteq \mathsf{NP}$！

由数学归纳法，对所有 $k \ge 0$ 有 $\Sigma_k^p \subseteq \mathsf{NP}$ 与 $\Pi_k^p \subseteq \mathsf{NP}$。再结合对所有 $k \ge 1$ 有 $\mathsf{NP} = \Sigma_1^p \subseteq \Sigma_k^p$ 与 $\mathsf{NP} = \mathsf{coNP} = \Pi_1^p \subseteq \Pi_k^p$，得 $\Sigma_k^p = \Pi_k^p = \mathsf{NP}$。最后取并集：
$$
\mathsf{NP} \subseteq \mathsf{PH} = \bigcup_{k \ge 0} \Sigma_k^p \subseteq \mathsf{NP} \implies \mathsf{PH} = \mathsf{NP}.
$$
证毕！
:::
:::
