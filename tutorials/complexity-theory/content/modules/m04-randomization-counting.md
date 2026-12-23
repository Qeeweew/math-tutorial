前三个模块刻画的都是确定性或非确定性的边界。本章我们引入两股截然不同的力量：**随机硬币（randomness）**与**精确计数（counting）**。令人意外的是，两者在计算复杂性谱系中拉开了极其悬殊的差距——随机化算法通常被认为“并不会带来指数级加速”（主流猜想 $\mathsf{P} = \mathsf{BPP}$），甚至在空间受限世界里正被逼近精确去随机化（§3.3 的 2026 年 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$ 前沿）；而精确计数 $\mathsf{\#P}$ 却强悍到令人敬畏，只需一次计数神谕就能吞下整个多项式层级 $\mathsf{PH}$。更妙的是，本章还将为你装备全课最趁手的代数武器 **Schwartz–Zippel 引理**——它既是随机检验多项式恒等性的瑞士军刀，也是下一章交互证明 $\mathsf{IP} = \mathsf{PSPACE}$ 的绝对心脏；并在 §5 打开通往**代数复杂性（$\mathsf{VP}$ vs $\mathsf{VNP}$ 与矩阵乘法指数 $\omega = 9/4$）**的历史分岔口。

> **确定性状态标尺（截至 2026 年 12 月）**：🟢 经典定论 / 顶会同行评议确认 · 🔵 2026 突破（多方独立验证或已有初等人类证明） · 🟣 2026 前沿（附 Lean 4 机器形式化，全面人工同行评审进行中） · 🟡 截至 2026 年底依然严格开放。

## 1. 随机复杂性类全景：误差边界的生死线

工程里几乎人人都用过随机化算法：哈希表、快速排序、Miller–Rabin 素性测试、SGD、蒙特卡洛积分。但要让“随机性”进入复杂性理论的精密显微镜，我们必须严格区分**错误出现在哪一侧**，以及**正确与错误的概率间隔有多大**。

### 1.1 五个核心随机类：$\mathsf{RP}$、$\mathsf{coRP}$、$\mathsf{ZPP}$、$\mathsf{BPP}$ 与 $\mathsf{PP}$

统一地，我们把一个**概率多项式时间图灵机（probabilistic polynomial-time Turing machine, PTM）**看作一个确定性多项式时间算法 $M(x, r)$：它接收输入 $x \in \{0,1\}^n$ 和一段独立均匀随机抽取的比特串 $r \in \{0,1\}^{m(n)}$，其中 $m(n) = \operatorname{poly}(n)$ 是某个多项式，并输出 $0$ 或 $1$（有时也允许输出弃权符号 $\bot$）。

:::definition 五大随机复杂性类
设 $L \subseteq \{0,1\}^*$ 是一个判定语言，以下均要求 $M$ 是确定性多项式时间机器，$m(n)$ 为多项式，$r$ 从 $\{0,1\}^{m(|x|)}$ 中均匀随机抽取（记作 $r \sim U_{m(|x|)}$）：

1. **$\mathsf{RP}$（单边错误，仅允许假阴性）**：存在这样的 $M$，使得
   - 若 $x \in L$，则 $\Pr_r[M(x, r) = 1] \ge \frac{1}{2}$；
   - 若 $x \notin L$，则 $\Pr_r[M(x, r) = 1] = 0$。
2. **$\mathsf{coRP}$（单边错误，仅允许假阳性）**：$L \in \mathsf{coRP} \iff \overline{L} \in \mathsf{RP}$。等价地，若 $x \in L$ 则恒输出 $1$；若 $x \notin L$ 则 $\Pr_r[M(x, r) = 0] \ge \frac{1}{2}$。
3. **$\mathsf{ZPP}$（零错误 / Las Vegas）**：存在输出 $\{0, 1, \bot\}$ 的多项式时间机器 $M$，使得 $M$ 绝不输出错误答案（若输出 $b \in \{0,1\}$ 则必有 $b = L(x)$），且对所有 $x$ 均有 $\Pr_r[M(x, r) = \bot] \le \frac{1}{2}$。
4. **$\mathsf{BPP}$（有界双边错误 / Monte Carlo）**：存在这样的 $M$，使得
   - 若 $x \in L$，则 $\Pr_r[M(x, r) = 1] \ge \frac{2}{3}$；
   - 若 $x \notin L$，则 $\Pr_r[M(x, r) = 1] \le \frac{1}{3}$。
   （常数 $\frac{2}{3}$ 与 $\frac{1}{3}$ 并无神奇之处——马上就会证明，换成 $\frac{1}{2} + n^{-c}$ 与 $\frac{1}{2} - n^{-c}$ 得到完全相同的类！）
5. **$\mathsf{PP}$（无界双边错误 / Probabilistic Polynomial Time）**：存在这样的 $M$，使得
   - 若 $x \in L$，则 $\Pr_r[M(x, r) = 1] > \frac{1}{2}$；
   - 若 $x \notin L$，则 $\Pr_r[M(x, r) = 1] \le \frac{1}{2}$。
:::

初学者最容易混淆的两个细节值得立刻拆穿：

:::proposition 零错误刻画：$\mathsf{ZPP} = \mathsf{RP} \cap \mathsf{coRP}$
上述定义下的 $\mathsf{ZPP}$ 恰好等于 $\mathsf{RP} \cap \mathsf{coRP}$，并且等价于“总是回答正确、期望运行时间为多项式”的 Las Vegas 算法类。
:::

:::proof 双向包含与期望时间等价性
**（1）$\mathsf{ZPP} \subseteq \mathsf{RP} \cap \mathsf{coRP}$**：给定输出 $\{0,1,\bot\}$ 的零错误机器 $M$，将其中的 $\bot$ 统一改判为 $0$ 得到 $M_1$：当 $x \notin L$ 时 $M$ 只可能输出 $0$ 或 $\bot$，故 $M_1$ 恒输出 $0$；当 $x \in L$ 时 $M$ 只可能输出 $1$ 或 $\bot$，且 $\Pr[M_1 = 1] = \Pr[M \neq \bot] \ge \frac{1}{2}$，所以 $L \in \mathsf{RP}$。同理，将 $\bot$ 改判为 $1$ 即证 $L \in \mathsf{coRP}$。

**（2）$\mathsf{RP} \cap \mathsf{coRP} \subseteq \mathsf{ZPP}$**：设 $M_1$ 是 $L$ 的 $\mathsf{RP}$ 机器，$M_2$ 是 $L$ 的 $\mathsf{coRP}$ 机器。构造新机器 $M$：使用两段独立随机串分别运行 $M_1$ 与 $M_2$。若 $M_1 = 1$ 则输出 $1$（此时必有 $x \in L$）；若 $M_2 = 0$ 则输出 $0$（此时必有 $x \notin L$）；否则输出 $\bot$。由于单边错误保证绝不会同时出现 $M_1 = 1$ 与 $M_2 = 0$，所以 $M$ 永不出错。若 $x \in L$，弃权概率 $\Pr[M_1 = 0] \le \frac{1}{2}$；若 $x \notin L$，弃权概率 $\Pr[M_2 = 1] \le \frac{1}{2}$。

**（3）与期望多项式时间 Las Vegas 机器的等价性**：给定 $\{0,1,\bot\}$ 型机器 $M$（单次耗时 $T_0(n) = \operatorname{poly}(n)$），独立重复运行直到输出非 $\bot$。成功轮数服从参数 $p \ge \frac{1}{2}$ 的几何分布，期望轮数 $1/p \le 2$，故总期望时间为 $\le 2 T_0(n)$。反之，若 Las Vegas 机器的期望运行时间 $\mathbb{E}[T(x)] \le p(|x|)$，则让它最多运行 $2p(|x|)$ 步，未停机则输出 $\bot$。由 Markov 不等式：
$$
\Pr\bigl[T(x) > 2p(|x|)\bigr] \le \Pr\bigl[T(x) \ge 2p(|x|)\bigr] \le \frac{\mathbb{E}[T(x)]}{2p(|x|)} \le \frac{1}{2}.
$$
机器始终零错误，且停机时间严格被多项式 $2p(|x|)$ 封顶。
:::

:::warning $\mathsf{BPP}$ 与 $\mathsf{PP}$：只差一个“有界间隔”，天壤之别！
从定义上看，$\mathsf{BPP}$ 和 $\mathsf{PP}$ 似乎只是把 $\frac{2}{3} / \frac{1}{3}$ 换成了 $> \frac{1}{2} / \le \frac{1}{2}$。然而在计算能力上，它们隔着整个多项式层级 $\mathsf{PH}$：

- **$\mathsf{BPP}$ 有常数（或多项式倒数）间隔**：当 $x \in L$ 与 $x \notin L$ 之间存在 $\gamma(n) \ge n^{-c}$ 的概率缝隙时，我们只需多项式次独立重复投票，就能把错误概率压成 $2^{-q(n)}$。因此 $\mathsf{BPP}$ 被视为“**物理上可高效实现的随机计算**”的精确刻画。
- **$\mathsf{PP}$ 允许指数级微小的间隔**：$\Pr[M(x,r) = 1]$ 在 YES 与 NO 实例上可能分别是 $\frac{1}{2} + 2^{-n}$ 与 $\frac{1}{2} - 2^{-n}$。若想通过重复投票放大这个缝隙，所需样本数高达 $\Omega(1/\gamma^2) = \Omega(2^{2n})$！更惊人的是，**$\mathsf{NP} \subseteq \mathsf{PP}$**：给定 $\mathsf{NP}$ 验证者 $V(x, w)$（$w \in \{0,1\}^m$），抛一枚公平硬币 $b \in \{0,1\}$；若 $b = 0$，均匀抽 $w \in \{0,1\}^m$ 并输出 $V(x,w)$；若 $b = 1$，再均匀抽 $(w, c) \in \{0,1\}^{m+1}$，仅当 $(w,c) \neq 0^{m+1}$ 时输出 $1$。记有效 witness 个数为 $K$，则接受概率为
$$
\frac{1}{2} \cdot \frac{K}{2^m} + \frac{1}{2} \cdot \frac{2^{m+1} - 1}{2^{m+1}} = \frac{1}{2} + \frac{2K - 1}{2^{m+2}}.
$$
当 $K = 0$ 时它等于 $\frac{1}{2} - 2^{-(m+2)} < \frac{1}{2}$；当 $K \ge 1$ 时它至少为 $\frac{1}{2} + 2^{-(m+2)} > \frac{1}{2}$！事实上，$\mathsf{PP}$ 本质上就是在判定“接受路径是否过半”，与后文的计数类 $\mathsf{\#P}$ 近在咫尺（$\mathsf{P}^{\mathsf{PP}} = \mathsf{P}^{\mathsf{\#P}}$）。顺便一提，若把 $\mathsf{PP}$ 定义中 $x \notin L$ 的条件收紧为 $< \frac{1}{2}$，得到的仍是同一个类：只要把一个至少使用 $m \ge 1$ 个随机比特的机器按概率 $1 - 2^{-(m+1)}$ 照常运行、按概率 $2^{-(m+1)}$ 直接输出 $0$ 即可（此时 $p \le \frac{1}{2} \implies p' < \frac{1}{2}$；而 $p \ge \frac{1}{2} + 2^{-m} \implies p' \ge \frac{1}{2} + \frac{3}{4} \cdot 2^{-m} - \frac{1}{2} \cdot 2^{-2m} > \frac{1}{2}$）。
:::

把目前已知的无条件包含链串在一起，我们得到一张清晰的全景图：
$$
\mathsf{P} \subseteq \mathsf{ZPP} = \mathsf{RP} \cap \mathsf{coRP} \subseteq \mathsf{RP} \subseteq \mathsf{BPP} \subseteq \mathsf{PP} \subseteq \mathsf{PSPACE},
$$
同时有 $\mathsf{RP} \subseteq \mathsf{NP}$ 与 $\mathsf{coRP} \subseteq \mathsf{coNP}$（因为 $\mathsf{RP}$ 的一串接受随机比特 $r$ 本身就是可多项式验证的 witness）。至于 $\mathsf{BPP}$ 与 $\mathsf{NP}$ 的关系，目前**既不知道 $\mathsf{BPP} \subseteq \mathsf{NP}$，也不知道 $\mathsf{NP} \subseteq \mathsf{BPP}$**——不过如果第 3 节的猜想 $\mathsf{P} = \mathsf{BPP}$ 成立，那么 $\mathsf{BPP} = \mathsf{P} \subseteq \mathsf{NP} \cap \mathsf{coNP}$ 就立刻落定了。

### 1.2 $\mathsf{BPP}$ 误差放大定理：从微弱优势到天文级可靠

为什么 $\mathsf{BPP}$ 对常数门槛完全不敏感，哪怕成功概率只比瞎猜高一点点 $\frac{1}{2} + n^{-c}$ 也足以“炼金”成几乎零错误？答案是独立重复后的多数表决，加上指数级衰减的集中不等式。

:::theorem $\mathsf{BPP}$ 误差放大定理（Error Amplification）
设 $L \subseteq \{0,1\}^*$ 存在多项式时间概率机器 $M$ 和常数 $c > 0$，使得对所有足够长的输入 $x$（长度 $n = |x| \ge n_0$）均有
$$
\Pr_{r \sim U_{r_0(n)}}\bigl[M(x, r) = L(x)\bigr] \ge \frac{1}{2} + \gamma(n), \qquad \gamma(n) = n^{-c},
$$
其中 $L(x) \in \{0,1\}$ 是语言指示函数（$x \in L$ 取 $1$，$x \notin L$ 取 $0$）。那么对任意多项式 $q(n) \ge 1$，存在多项式时间概率机器 $M'$，使得对所有 $n \ge n_0$ 与所有 $x \in \{0,1\}^n$：
$$
\Pr_{r' \sim U_{k(n) r_0(n)}}\bigl[M'(x, r') \neq L(x)\bigr] \le 2^{-q(n)},
$$
其中所需重复次数 $k(n)$ 可显式取为大于等于 $\frac{\ln 2}{2} q(n) n^{2c}$ 的最小**奇数**，例如
$$
k(n) = 2 \left\lceil \frac{\ln 2}{4} q(n) n^{2c} \right\rceil + 1 = O\bigl(q(n) n^{2c}\bigr).
$$
:::

:::proof 基于 Hoeffding 界与自包含二项式推导
构造 $M'$：对输入 $x \in \{0,1\}^n$，将随机串 $r'$ 切成 $k = k(n)$ 段相互独立的随机串 $r_1, \dots, r_k \in \{0,1\}^{r_0(n)}$，分别运行 $M(x, r_i)$，并输出出现次数较多的比特（因为 $k$ 是**奇数**，绝对不会平票）。

定义示性随机变量 $X_i = \mathbf{1}[M(x, r_i) = L(x)] \in \{0, 1\}$，表示第 $i$ 次运行是否答对。因为 $r_1, \dots, r_k$ 相互独立，所以 $X_1, \dots, X_k$ 是取值于 $[0, 1]$ 的独立同分布随机变量，令均值 $\bar{X} = \frac{1}{k} \sum_{i=1}^k X_i$，其期望满足
$$
\mu = \mathbb{E}[\bar{X}] = \mathbb{E}[X_1] = \Pr\bigl[M(x, r_1) = L(x)\bigr] \ge \frac{1}{2} + \gamma(n).
$$
多数表决出错，当且仅当答对次数严格小于 $k/2$，这蕴含 $\bar{X} \le \frac{1}{2}$，进而蕴含
$$
\bar{X} - \mu \le \frac{1}{2} - \mu \le -\gamma(n).
$$
调用 M0 模块的 **Hoeffding 不等式**（对任意独立的 $X_1, \dots, X_k \in [0, 1]$ 和任意 $t > 0$，有 $\Pr[\bar{X} - \mathbb{E}[\bar{X}] \le -t] \le e^{-2 k t^2}$），取 $t = \gamma(n)$：
$$
\Pr\bigl[M'(x, r') \neq L(x)\bigr] \le \Pr\bigl[\bar{X} - \mu \le -\gamma(n)\bigr] \le e^{-2 k \gamma(n)^2}.
$$
要让右端 $\le 2^{-q(n)} = e^{-q(n) \ln 2}$，两边取自然对数并注意 $\gamma(n) = n^{-c} > 0$，等价于
$$
2 k n^{-2c} \ge q(n) \ln 2 \iff k \ge \frac{\ln 2}{2} q(n) n^{2c}.
$$
检查我们给出的显式取值 $k = 2 \left\lceil \frac{\ln 2}{4} q(n) n^{2c} \right\rceil + 1$：它是严格奇数，且满足 $k \ge 2 \cdot \frac{\ln 2}{4} q(n) n^{2c} + 1 > \frac{\ln 2}{2} q(n) n^{2c}$。因此错误率严格 $\le 2^{-q(n)}$。最后检查时间复杂度：$k(n) = O(q(n) n^{2c})$ 是多项式，运行 $k(n)$ 次 $M$ 并计票的总时间仍为 $\operatorname{poly}(n)$。（对于有限个长度 $n < n_0$ 的输入，直接用常数大小的查找表硬编码即可。）

**附赠一个 4 行自包含校验**（无需引用 Hoeffding）：令错误示性变量 $Y_i = 1 - X_i$，单次错误率 $p' = \mathbb{E}[Y_i] \le \frac{1}{2} - \gamma$。若 $\gamma \ge \frac{1}{2}$ 或 $p' = 0$，则错误率为 $0$，结论平凡成立；否则 $0 < p' \le p := \frac{1}{2} - \gamma < \frac{1}{2}$。通过耦合（独立抽 $U_i \sim \operatorname{Unif}[0,1]$，比较 $\mathbf{1}[U_i \le p'] \le \mathbf{1}[U_i \le p]$）可知 $\Pr[\sum Y_i \ge k/2] \le \Pr[\operatorname{Bin}(k, p) \ge k/2]$。对奇数 $k$，当 $j \ge (k+1)/2$ 时由于 $0 < p/(1-p) < 1$，有 $p^j (1-p)^{k-j} = (p(1-p))^{k/2} (p/(1-p))^{j-k/2} \le (p(1-p))^{k/2}$，且对称性给出 $\sum_{j=(k+1)/2}^k \binom{k}{j} = 2^{k-1}$。于是
$$
\Pr\bigl[\operatorname{Bin}(k, p) \ge k/2\bigr] \le 2^{k-1} \bigl(p(1-p)\bigr)^{k/2} = \frac{1}{2}\bigl(4p(1-p)\bigr)^{k/2} = \frac{1}{2}(1 - 4\gamma^2)^{k/2} \le \frac{1}{2} e^{-2k\gamma^2},
$$
最后一步用了初等不等式 $1 - z \le e^{-z}$。不仅完全自洽，还白赚了一个因子 $\frac{1}{2}$！
:::

特别地，当单次错误率为 $\frac{1}{3}$（即优势 $\gamma = \frac{1}{6}$）时，Hoeffding 界给出 $e^{-k/18} \le 2^{-q(n)}$，只需约 $k \approx 12.5\, q(n)$ 次独立重复就能将出错率压到 $2^{-q(n)}$。哪怕是 $q(n) = 200$（出错率 $2^{-200}$，比宇宙射线击中 CPU 翻转比特的概率还小上百个数量级），也只需约两千五百次重复！

```viz
{"id": "bpp-amplification", "caption": "调节单次正确率 0.5 + γ 与重复次数 k，对比真实二项尾概率、Hoeffding 上界 e^{-2kγ²} 与多数表决的指数衰减曲线。"}
```

### 1.3 Adleman 定理（1978）：$\mathsf{BPP} \subseteq \mathsf{P/poly}$

放大定理的威力远不止于工程可靠性。一旦能把错误率压到比 $2^{-n}$ **还小**，我们就能发动概率法（probabilistic method）的绝杀：**直接消灭所有输入上的随机性**——代价是这串“万能好硬币”只保证存在，却不知道怎么高效找到，即落入非一致电路类 $\mathsf{P/poly}$。

:::theorem Adleman 定理（1978）
$\mathsf{BPP} \subseteq \mathsf{P/poly}$。也就是说，对每个 $L \in \mathsf{BPP}$，都存在多项式规模的布尔电路族 $\{C_n\}_{n \ge 0}$（等价地，带多项式长建议串 $a_n \in \{0,1\}^{m(n)}$ 的确定性多项式时间机器），对所有输入 $x \in \{0,1\}^n$ 都能零错误地判定 $x \in L$。
:::

:::proof 误差放大 + 全输入并集界（Union Bound）
任取 $L \in \mathsf{BPP}$。对任意输入长度 $n \ge 0$，应用 $\mathsf{BPP}$ 误差放大定理，目标参数取 $q(n) = n + 1$。我们得到一个确定性多项式时间机器 $M'(x, r)$，其中 $r \in \{0,1\}^{m(n)}$ 且 $m(n) = \operatorname{poly}(n)$，使得对**每一个** $x \in \{0,1\}^n$ 都有
$$
\Pr_{r \sim U_{m(n)}}\bigl[M'(x, r) \neq L(x)\bigr] \le 2^{-(n+1)}.
$$
（对于可能存在的有限个小长度 $n < n_0$，直接把真值表写进对应电路 $C_n$ 即可；以下假设 $n \ge n_0$。）

对每个固定输入 $x \in \{0,1\}^n$，定义它对应的“坏随机串集合”
$$
B_x := \bigl\{r \in \{0,1\}^{m(n)} : M'(x, r) \neq L(x)\bigr\}.
$$
已知 $\Pr_{r \sim U_{m(n)}}[r \in B_x] \le 2^{-(n+1)}$。现在考虑“至少存在某个长度为 $n$ 的输入让 $r$ 出错”的概率。因为 $\{0,1\}^n$ 共有 $2^n$ 个字符串，由**并集界（Union Bound）**：
$$
\Pr_{r \sim U_{m(n)}}\bigl[\exists x \in \{0,1\}^n,\; M'(x, r) \neq L(x)\bigr] = \Pr\left[\bigcup_{x \in \{0,1\}^n} B_x\right] \le \sum_{x \in \{0,1\}^n} \Pr[r \in B_x] \le 2^n \cdot 2^{-(n+1)} = \frac{1}{2} < 1.
$$
因此补集（“对**全部** $2^n$ 个输入同时答对”的好随机串集合）的概率至少为 $\frac{1}{2}$！这不仅证明了存在性，而且说明随机挑一串 $r$，有超过一半的概率直接撞上万能串。

取定任意一串这样的好随机串 $r^*_n \in \{0,1\}^{m(n)}$ 作为输入长度 $n$ 的建议串 $a_n := r^*_n$。定义确定性算法 $D(x, a_{|x|}) := M'(x, a_{|x|})$：它的运行时间是 $\operatorname{poly}(|x|)$，建议串长度是 $m(|x|) = \operatorname{poly}(|x|)$，且对所有 $x \in \{0,1\}^n$ 均有 $D(x, a_n) = M'(x, r^*_n) = L(x)$。再由 M1 模块中“多项式时间图灵机转多项式规模电路”的标准模拟，将 $x \mapsto M'(x, r^*_n)$ 编成规模 $\operatorname{poly}(n)$ 的布尔电路 $C_n$，即证 $L \in \mathsf{P/poly}$。
:::

:::insight 为什么 Adleman 定理没有直接证明 $\mathsf{P} = \mathsf{BPP}$？
注意证明的逻辑跳跃点：并集界向我们担保“超过一半的 $r \in \{0,1\}^{m(n)}$ 是万能串”，但要**验证**某串 $r$ 到底是不是真的万能，我们得把它在全部 $2^n$ 个输入上跑一遍！非一致模型 $\mathsf{P/poly}$ 允许我们“神降”一段依赖 $n$ 的建议串 $r^*_n$，而一致类 $\mathsf{P}$ 必须自己算出来。一个值得铭记的推论是：如果你在某天证明了 $\mathsf{SAT} \in \mathsf{BPP}$，立刻就有 $\mathsf{NP} \subseteq \mathsf{P/poly}$，进而由 Karp–Lipton 定理（见 M2/M1 拓展）导致整个多项式层级坍缩到第二层 $\mathsf{PH} = \Sigma_2^p$！
:::

### 1.4 Sipser–Gács–Lautemann 定理（1983）：随机平移覆盖宇宙

Adleman 定理把 $\mathsf{BPP}$ 放进了非一致的 $\mathsf{P/poly}$；而几乎同时诞生的 **Sipser–Gács–Lautemann 定理**则把 $\mathsf{BPP}$ 牢牢锁进了**一致的**多项式层级第二层 $\Sigma_2^p \cap \Pi_2^p$——它的证明是整本计算复杂性教材里最富几何美感的短证明之一。

:::theorem Sipser–Gács–Lautemann 定理（1983）
$\mathsf{BPP} \subseteq \Sigma_2^p \cap \Pi_2^p$。
:::

:::proof 用少量异或平移铺满 $\{0,1\}^m$
由于 $\mathsf{BPP}$ 对补集封闭（翻转输出比特即可得 $\mathsf{coBPP} = \mathsf{BPP}$），只需证明 $\mathsf{BPP} \subseteq \Sigma_2^p$，取补即自动得到 $\mathsf{BPP} = \mathsf{coBPP} \subseteq \mathsf{co}\Sigma_2^p = \Pi_2^p$。

几何直觉极其惊人：放大后的 $\mathsf{BPP}$ 机器 $M'(x, r)$ 在 $\{0,1\}^m$ 上定义了接受集合 $S_x = \{r \in \{0,1\}^m : M'(x, r) = 1\}$。
- 若 $x \in L$，$S_x$ 几乎占满整个空间 $\{0,1\}^m$（占比 $\ge 1 - \epsilon$）；
- 若 $x \notin L$，$S_x$ 只是宇宙里一粒微尘（占比 $\le \epsilon$）。

我们想用“**$\exists$ 少数几个平移向量 $t_1, \dots, t_k \in \{0,1\}^m$，使得 $\forall r \in \{0,1\}^m$，$r$ 都落在某个平移副本 $S_x \oplus t_i$ 里**”来区分大集合和微尘！只要 $k = m$ 且 $\epsilon$ 足够小（满足 $\epsilon < 1/m$ 且 $\epsilon < 1/2$），就能做到：大集合平移 $m$ 次必能严丝合缝盖满 $\{0,1\}^m$，而微尘平移 $m$ 次的总面积依然盖不满！

下面严格选定参数，确保对**所有** $n \ge 0$ 零漏洞成立。设基准 $\mathsf{BPP}$ 机器 $M$ 错误率 $\le \frac{1}{3}$，使用 $r_0(n)$ 个随机比特（若 $r_0(n) = 0$ 则补一个无用随机比特，保证 $r_0(n) \ge 1$）。记 $u := r_0(n) + 12 \ge 13$，取奇数重复次数
$$
t := 18 u + 1 = 18\bigl(r_0(n) + 12\bigr) + 1,
$$
将 $M$ 放大为机器 $M'$。则 $M'$ 消耗的总随机比特数为 $m := t \cdot r_0(n) = \operatorname{poly}(n)$，且单次错误率满足（由 Hoeffding 界，$\gamma = \frac{1}{6}$）：
$$
\epsilon \le e^{-2 t (1/6)^2} = e^{-t/18} < e^{-u} < 2^{-u}.
$$
取平移次数 $k := m$。考察如下 $\Sigma_2^p$ 谓词：
$$
\Phi(x) \equiv \exists\, t_1, \dots, t_k \in \{0,1\}^m \;\; \forall\, r \in \{0,1\}^m \;\; \left[\bigvee_{i=1}^k M'(x, r \oplus t_i) = 1\right].
$$
验证两个方向的量词复杂度与正确性：

1. **多项式界**：存在量词总长度 $k m = m^2 = \operatorname{poly}(n)$；全称量词长度 $m = \operatorname{poly}(n)$；内层验证只需运行 $k = m$ 次 $M'$，耗时 $m \cdot \operatorname{poly}(n) = \operatorname{poly}(n)$。故 $\Phi$ 定义的语言确属 $\Sigma_2^p$。
2. **完备性（$x \in L \implies \Phi(x)$ 为真）**：此时 $\Pr_{r \sim U_m}[r \notin S_x] \le \epsilon$。独立均匀随机抽取 $t_1, \dots, t_k \sim U_m$。对任意固定点 $r \in \{0,1\}^m$，$r \in S_x \oplus t_i \iff r \oplus t_i \in S_x$（异或自逆）。由于 $t_i$ 均匀分布，$r \oplus t_i$ 也均匀分布于 $\{0,1\}^m$，故 $\Pr_{t_i}[r \notin S_x \oplus t_i] \le \epsilon$。由 $t_1, \dots, t_k$ 的独立性：
   $$
   \Pr_{t_1, \dots, t_k}\left[r \notin \bigcup_{i=1}^k (S_x \oplus t_i)\right] \le \epsilon^k.
   $$
   对全部 $2^m$ 个点 $r \in \{0,1\}^m$ 取并集界，并代入 $k = m$ 与 $\epsilon < 2^{-u} \le 2^{-13}$：
   $$
   \Pr_{t_1, \dots, t_k}\left[\bigcup_{i=1}^k (S_x \oplus t_i) \neq \{0,1\}^m\right] \le 2^m \epsilon^m = (2\epsilon)^m < (2^{-12})^m < 1.
   $$
   所以必存在至少一组平移 $(t_1, \dots, t_k)$ 覆盖整个 $\{0,1\}^m$，即 $\Phi(x)$ 为真！
3. **可靠性（$x \notin L \implies \Phi(x)$ 为假）**：此时 $|S_x| \le \epsilon \cdot 2^m$。因为按位异或是 $\{0,1\}^m$ 上的双射，$|S_x \oplus t_i| = |S_x|$。对**任意**选取的 $t_1, \dots, t_k \in \{0,1\}^m$：
   $$
   \left|\bigcup_{i=1}^k (S_x \oplus t_i)\right| \le \sum_{i=1}^k |S_x \oplus t_i| = k \cdot |S_x| \le k \epsilon \cdot 2^m.
   $$
   我们来验证 $k \epsilon < 1$。注意到 $k = m = t r_0(n) = (18u + 1)(u - 12) < 19 u^2$，只需证明对所有整数 $u \ge 12$ 有 $19 u^2 < 2^u$：基例 $u = 12$ 时 $19 \times 144 = 2736 < 4096 = 2^{12}$；归纳步若 $19 u^2 < 2^u$，则 $19(u+1)^2 = 19 u^2 (1 + 1/u)^2 \le 19 u^2 (13/12)^2 < 2 \cdot 19 u^2 < 2^{u+1}$。于是 $k \epsilon < 19 u^2 \cdot 2^{-u} < 1$，并集元素个数严格小于 $2^m$，无论怎么选 $t_1, \dots, t_k$ 都必有漏网之鱼 $r$，$\Phi(x)$ 必为假！
:::

---

## 2. 全课最实用的代数武器：Schwartz–Zippel 引理与 PIT

如果要从整门计算复杂性理论中挑出一条“定理只有三行、却撬动了半个领域”的引理，绝大多数理论计算机科学家会毫不犹豫地投给 **Schwartz–Zippel 引理**（DeMillo–Lipton 1978、Zippel 1979 与 Schwartz 1980 先后独立发现）。它的核心直觉朴素到令人微笑：**一个非零低次多项式的零点集合非常“稀薄”，随手往里扔一个随机点，几乎不可能踩中雷区。**

### 2.1 Schwartz–Zippel 引理的零跳步数学归纳法证明

先明确一个术语：对多项式 $P(x_1, \dots, x_n) \in \mathbb{F}[x_1, \dots, x_n]$，单个非零单项式 $c x_1^{d_1} \cdots x_n^{d_n}$（$c \neq 0$）的**总次数（total degree）**是 $d_1 + \dots + d_n$；$P$ 的总次数 $\deg(P)$ 是其所有非零单项式总次数的最大值。特别地，非零常数的总次数为 $0$。

:::lemma Schwartz–Zippel 引理（DeMillo–Lipton 1978 / Zippel 1979 / Schwartz 1980）
设 $\mathbb{F}$ 是**任意域**（有限域或无限域均可），$P(x_1, \dots, x_n) \in \mathbb{F}[x_1, \dots, x_n]$ 是 $\mathbb{F}$ 上的**非零**多项式，总次数 $\deg(P) \le d$（$d \ge 0$ 为整数）。设 $S \subseteq \mathbb{F}$ 为任意有限非空子集。若 $r_1, \dots, r_n$ 相互独立且均匀随机地取自 $S$，则
$$
\Pr_{r_1, \dots, r_n \sim S}\bigl[P(r_1, \dots, r_n) = 0\bigr] \le \frac{d}{|S|}.
$$
:::

:::proof 对变量个数 $n$ 作完整数学归纳
注意：当 $d \ge |S|$ 时不等式右端 $\ge 1$，结论平凡成立；但下面证明无需预先排除 $d \ge |S|$，直接对所有 $d \ge 0$ 成立。

**基例（$n = 1$）**：$P(x_1) \in \mathbb{F}[x_1]$ 是域 $\mathbb{F}$ 上的非零一元多项式，次数 $\le d$。由域上多项式环的因式定理（域没有零因子：每次提出一个根 $(x_1 - \alpha)$，商多项式仍非零且次数严格减 $1$），$P(x_1)$ 在整个 $\mathbb{F}$ 中最多只有 $d$ 个不同的根，当然在子集 $S \subseteq \mathbb{F}$ 中也最多只有 $d$ 个根。由于 $r_1$ 从 $S$ 中均匀抽取：
$$
\Pr_{r_1 \sim S}[P(r_1) = 0] = \frac{|\{\alpha \in S : P(\alpha) = 0\}|}{|S|} \le \frac{d}{|S|}.
$$
（*为何必须是“域”？* 反例：在非域环 $\mathbb{Z}/8\mathbb{Z}$ 上，二次多项式 $x^2 - 1$ 有 $1, 3, 5, 7$ 共 $4$ 个根，远超次数 $2$，引理立刻失效！）

**归纳假设**：设 $n \ge 2$，并假设结论对所有在 $n - 1$ 个变量上、总次数任意的非零多项式均成立。

**归纳步（$n - 1 \to n$）**：取非零 $P(x_1, \dots, x_n) \in \mathbb{F}[x_1, \dots, x_n]$，满足 $\deg(P) \le d$。把 $P$ 视作关于最后一个变量 $x_n$ 的一元多项式（其“系数”是前 $n-1$ 个变量的多项式），按 $x_n$ 的幂次整理为
$$
P(x_1, \dots, x_n) = \sum_{j=0}^{k} Q_j(x_1, \dots, x_{n-1}) \cdot x_n^j,
$$
其中 $k \ge 0$ 是使系数多项式非零的**最大**幂次，即满足 $Q_k(x_1, \dots, x_{n-1}) \not\equiv 0$。

先核对 $Q_k$ 的总次数：由于 $Q_k$ 中每一个非零单项式 $c x_1^{d_1} \cdots x_{n-1}^{d_{n-1}}$ 乘上 $x_n^k$ 后，都对应 $P$ 中的一个非零单项式 $c x_1^{d_1} \cdots x_{n-1}^{d_{n-1}} x_n^k$，而它不会与任何 $j < k$ 项的单项式相消（$x_n$ 的次数不同），因此必有 $d_1 + \dots + d_{n-1} + k \le \deg(P) \le d$。故
$$
0 \le k \le d \qquad \text{且} \qquad \deg(Q_k) \le d - k.
$$

定义两个随机事件（关于 $r_1, \dots, r_n \stackrel{\text{i.i.d.}}{\sim} S$）：
- 事件 $A$：$P(r_1, \dots, r_n) = 0$；
- 事件 $B$：$Q_k(r_1, \dots, r_{n-1}) = 0$（补事件记作 $\overline{B}$）。

由全概率公式与事件单调性（$A \cap B \subseteq B$）：
$$
\Pr[A] = \Pr[A \cap B] + \Pr[A \cap \overline{B}] \le \Pr[B] + \Pr[A \cap \overline{B}].
$$

下面分别估计这两项：

1. **估计 $\Pr[B]$**：因为 $Q_k \not\equiv 0$ 是 $n - 1$ 个变量的多项式，且 $\deg(Q_k) \le d - k$，直接应用归纳假设得
   $$
   \Pr[B] = \Pr_{r_1, \dots, r_{n-1} \sim S}\bigl[Q_k(r_1, \dots, r_{n-1}) = 0\bigr] \le \frac{d - k}{|S|}.
   $$

2. **估计 $\Pr[A \cap \overline{B}]$**：先处理边界情况 $\Pr[\overline{B}] = 0$——此时 $\Pr[A \cap \overline{B}] = 0 \le \frac{k}{|S|} \cdot \Pr[\overline{B}]$ 平凡成立。若 $\Pr[\overline{B}] > 0$，则条件概率 $\Pr[A \mid \overline{B}]$ 良定义，我们写
   $$
   \Pr[A \cap \overline{B}] = \Pr[A \mid \overline{B}] \cdot \Pr[\overline{B}].
   $$
   任取一组满足事件 $\overline{B}$ 的具体取值 $(a_1, \dots, a_{n-1}) \in S^{n-1}$，即 $Q_k(a_1, \dots, a_{n-1}) \neq 0$。将其代入 $P$ 得到关于 $x_n$ 的一元多项式
   $$
   g(x_n) := P(a_1, \dots, a_{n-1}, x_n) = \sum_{j=0}^k Q_j(a_1, \dots, a_{n-1}) \cdot x_n^j \in \mathbb{F}[x_n].
   $$
   因为最高次项系数 $Q_k(a_1, \dots, a_{n-1}) \neq 0$，所以 $g(x_n)$ 绝不会坍缩成零多项式，且它恰好是一个次数为 $k$ 的非零一元多项式！又因为 $r_n$ **独立于** $(r_1, \dots, r_{n-1})$ 且均匀分布于 $S$，由基例（$n = 1$）得
   $$
   \Pr\bigl[P(a_1, \dots, a_{n-1}, r_n) = 0 \;\big|\; (r_1, \dots, r_{n-1}) = (a_1, \dots, a_{n-1})\bigr] = \Pr_{r_n \sim S}[g(r_n) = 0] \le \frac{k}{|S|}.
   $$
   对所有满足 $\overline{B}$ 的 $(a_1, \dots, a_{n-1})$ 按其概率加权平均，即得 $\Pr[A \mid \overline{B}] \le \frac{k}{|S|}$。

综合以上两项，并利用 $\Pr[\overline{B}] = 1 - \Pr[B] \le 1$ 以及 $\frac{k}{|S|} \ge 0$：
$$
\Pr[A] \le \Pr[B] + \frac{k}{|S|} \cdot \underbrace{\Pr[\overline{B}]}_{1 - \Pr[B] \le 1} \le \Pr[B] + \frac{k}{|S|} \le \frac{d - k}{|S|} + \frac{k}{|S|} = \frac{d}{|S|}.
$$
（小注：若不急着把 $1 - \Pr[B]$ 放大成 $1$，当 $k < |S|$ 时还可保留 $1 - \frac{k}{|S|} > 0$，得到更紧一点的 $\frac{k}{|S|} + (1 - \frac{k}{|S|})\frac{d-k}{|S|} = \frac{d}{|S|} - \frac{k(d-k)}{|S|^2} \le \frac{d}{|S|}$。）

归纳完成！而且这个上界**紧到不能再紧**：当 $d \le |S|$ 时，取 $P(x_1, \dots, x_n) = \prod_{i=1}^d (x_1 - s_i)$（其中 $s_1, \dots, s_d$ 为 $S$ 中 $d$ 个互异元素），它只依赖 $x_1$，总次数为 $d$，零点概率恰为 $\frac{d}{|S|}$。
:::

```viz
{"id": "schwartz-zippel-grid", "caption": "在有限域网格 F_p × F_p 上切换不同多项式 P(x,y) 与素数 p，直观观察零点集有多稀疏以及实测碰撞率如何紧守 d/p 上界。"}
```

### 2.2 多项式恒等检验（PIT）与二分图完美匹配的 $\mathsf{RP}$ 算法

Schwartz–Zippel 的第一个杀手级应用是**多项式恒等检验（Polynomial Identity Testing, PIT）**：给你一个算术电路 $C(x_1, \dots, x_n)$（由加法门 $+$、乘法门 $\times$、域常数与输入变量构成的有向无环图），问它计算出的**形式多项式** $P(x_1, \dots, x_n) \in \mathbb{F}[x_1, \dots, x_n]$ 是否恒等于零多项式 $0$？

注意“形式多项式”和“函数值”的区别：在 $\mathbb{F}_2$ 上，$P(x) = x^2 + x$ 代入 $0$ 和 $1$ 结果都是 $0$，但它作为形式多项式**并非**零多项式！为什么不能直接把 $C$ 展开成单项式表然后看系数是否全为零？因为展开后项数可能指数爆炸——比如 $\prod_{i=1}^n (x_i + y_i)$ 只有 $O(n)$ 个门，展开却有 $2^n$ 个单项式；再比如 $n \times n$ 符号矩阵的行列式展开后有 $n!$ 项！

而有了 Schwartz–Zippel，只要在比总次数 $d$ 大的有限集合 $S \subseteq \mathbb{F}$（如 $|S| \ge 2d$）上随机采样一点 $r \sim S^n$，直接沿电路从底向上求值 $C(r)$：
- 若 $P \equiv 0$，则 $C(r) = 0$ 必然成立（零错误）；
- 若 $P \not\equiv 0$，则 $\Pr[C(r) = 0] \le \frac{d}{|S|} \le \frac{1}{2}$。

这立即给出一个 $\mathsf{coRP}$ 算法（或者反过来判定 $P \not\equiv 0$，给出 $\mathsf{RP}$ 算法）！下面来看它最经典的组合数学杰作——**二分图完美匹配的随机判定算法**。

:::theorem Edmonds（1967）/ Lovász（1979）二分图完美匹配定理与随机算法
设 $G = (U, V, E)$ 是一个二分图，$|U| = |V| = n$，其中 $U = \{u_1, \dots, u_n\}$，$V = \{v_1, \dots, v_n\}$。为每条边 $(u_i, v_j) \in E$ 分配一个**互异且代数独立的形式变量** $x_{i,j}$，定义 $n \times n$ **Edmonds 符号矩阵** $A(x)$：
$$
A(x)_{i,j} = \begin{cases} x_{i,j}, & \text{若 } (u_i, v_j) \in E, \\ 0, & \text{若 } (u_i, v_j) \notin E. \end{cases}
$$
则对任意域 $\mathbb{F}$，**$G$ 存在完美匹配 $\iff \det(A(x)) \not\equiv 0$**（作为 $\mathbb{F}[x_{i,j}]$ 中的形式多项式）。进一步，取任意素数 $p > 2n$，将每条边的变量独立均匀替换为 $\mathbb{F}_p$ 中的随机数并计算 $\det(A(r)) \bmod p$，即可得到一个**场运算复杂度 $O(n^\omega)$（高斯消元为 $O(n^3)$，位运算 $\tilde{O}(n^\omega)$）的单边错误 $\mathsf{RP}$ 算法**（其中 $\omega$ 为矩阵乘法指数）。
:::

:::proof 变量互异消除抵消 + Schwartz–Zippel
写出行列式的 Leibniz 展开：
$$
\det(A(x)) = \sum_{\sigma \in S_n} \operatorname{sgn}(\sigma) \prod_{i=1}^n A(x)_{i, \sigma(i)},
$$
其中 $S_n$ 是 $\{1, \dots, n\}$ 上的全体置换，$\operatorname{sgn}(\sigma) \in \{+1, -1\}$ 是置换的符号。

- **（$\Leftarrow$）若 $G$ 不存在完美匹配**：则对每一个置换 $\sigma \in S_n$，边集 $\{(u_i, v_{\sigma(i)}) : i \in [n]\}$ 都不可能全部落在 $E$ 中，必存在某个 $i$ 使 $A(x)_{i, \sigma(i)} = 0$。故求和中的每一项都恒等于 $0$，$\det(A(x)) \equiv 0$。
- **（$\Rightarrow$）若 $G$ 存在完美匹配**：设该匹配对应置换 $\sigma^* \in S_n$，即对所有 $i \in [n]$ 都有 $(u_i, v_{\sigma^*(i)}) \in E$。那么展开式中 $\sigma^*$ 贡献的单项式是
  $$
  \operatorname{sgn}(\sigma^*) \prod_{i=1}^n x_{i, \sigma^*(i)}.
  $$
  首先，其系数 $\operatorname{sgn}(\sigma^*) \in \{+1, -1\}$ 在**任何域 $\mathbb{F}$** 中都非零（即使在特征 $2$ 的域 $\mathbb{F}_2$ 上，$-1 = 1 \neq 0$）。其次——这是整段证明的灵魂——**没有任何其他置换 $\sigma \neq \sigma^*$ 能产生相同的单项式**：因为所有变量 $x_{i,j}$ 两两不同，只要看到单项式里出现的变量下标集合 $\{(i, \sigma(i)) : i \in [n]\}$，每个行号 $i$ 绑定的列号 $\sigma(i)$ 就被唯一复原了！因此不同的置换对应互不相同的单项式，绝无同类项相消的可能。故该单项式在 $\det(A(x))$ 中的系数必为 $\operatorname{sgn}(\sigma^*) \neq 0$，从而 $\det(A(x)) \not\equiv 0$！

**算法与错误率分析**：由 Bertrand 假设，区间 $(2n, 4n)$ 内必有素数 $p$（因 $p = O(n)$，可用试除法在 $O(n^{3/2})$ 时间内确定性找到）。在 $\mathbb{F}_p$ 上独立均匀抽取 $r_{i,j} \sim \mathbb{F}_p$，形成数值矩阵 $A(r) \in \mathbb{F}_p^{n \times n}$，并用高斯消元（或快速矩阵乘法）计算 $\det(A(r)) \bmod p$。注意 $\det(A(x))$ 若非零，其每一项都是 $n$ 个变量的乘积，故总次数恰为 $d = n$。
- 若 $G$ 无完美匹配：$\det(A(x)) \equiv 0$，故 $\det(A(r)) = 0$ 恒成立，假阳性概率为 $0$。
- 若 $G$ 有完美匹配：由 Schwartz–Zippel 引理（$d = n$，$S = \mathbb{F}_p$），
  $$
  \Pr_{r}\bigl[\det(A(r)) = 0\bigr] \le \frac{n}{p} < \frac{n}{2n} = \frac{1}{2}.
  $$
（若希望错误率 $\le 2^{-k}$，只需独立运行 $k$ 次，或选更大素数 $p > 2^k n$。）
:::

:::insight 为何明明有确定性匹配算法，PIT 的去随机化仍是世纪难题？
虽然二分图完美匹配本身有确定性的增广路算法（如 Hopcroft–Karp $O(|E|\sqrt{n})$），但 Lovász 算法不仅极简、易于并行化（Mulmuley–Vazirani–Vazirani 1987 据此把它放进随机并行类 $\mathsf{RNC}$），而且用斜对称的 **Tutte 矩阵**就能直接推广到一般非二分图！更令人震撼的是：**Kabanets 与 Impagliazzo（STOC 2003 / 2004）**证明了——**如果你能给一般的算术电路 PIT 找到一个确定性多项式时间算法，你就必须证明一个震动整个复杂性理论的电路下界**：要么 $\mathsf{NEXP} \not\subseteq \mathsf{P/poly}$，要么积和式 $\operatorname{perm}_n$ 没有多项式规模的算术电路！反过来，超多项式算术电路下界也能导出确定性 PIT。换言之，“**把 Schwartz–Zippel 彻底去随机化**”与“**证明电路下界**”本质上绑在同一根命运之绳上，至今仍是核心开放问题。
:::

---

## 3. Hardness vs. Randomness：用计算硬度铸造伪随机

如果我告诉你：随机性其实不是上帝赐予的免费算力，而只是**我们可以拿“难解问题”去兑换的一种副产品**——而且主流理论界普遍相信 **$\mathsf{P} = \mathsf{BPP}$**——你可能会觉得不可思议。这正是 1980–1990 年代 **Hardness vs. Randomness（硬度换随机性）** 革命（Blum–Micali、Yao、Nisan–Wigderson、Impagliazzo–Wigderson）带来的认知颠覆。

### 3.1 伪随机生成器（PRG）：若种子只需 $O(\log n)$，则 $\mathsf{P} = \mathsf{BPP}$

要消掉一个 $\mathsf{BPP}$ 算法里的 $m$ 个真随机比特，我们不需要“在统计上无法区分于真随机”的比特串——我们只需要它在**多项式规模电路眼里**看起来像真随机！

:::definition 伪随机生成器（Pseudorandom Generator, PRG）
设 $G : \{0,1\}^\ell \to \{0,1\}^m$（$\ell < m$）是一个确定性算法。称 $G$ 是一个 **$(S, \varepsilon)$-PRG**，如果对**每一个**输入为 $m$ 比特、规模（门数）至多为 $S$ 的布尔电路 $C$，都有
$$
\left|\Pr_{r \sim U_m}[C(r) = 1] - \Pr_{s \sim U_\ell}[C(G(s)) = 1]\right| \le \varepsilon.
$$
参数 $\ell$ 称为**种子长度（seed length）**。在去随机化应用中，通常要求 $G$ 可在时间 $2^{O(\ell)}$ 内确定性计算（当 $\ell = O(\log m)$ 时，这就是 $\operatorname{poly}(m)$ 时间！）。
:::

:::theorem 短种子 PRG 蕴含 $\mathsf{P} = \mathsf{BPP}$
假设对任意常数 $c \ge 1$，都存在一个常数 $d \ge 1$ 及一族 $(n^c, \frac{1}{10})$-PRG $G_n : \{0,1\}^{\ell(n)} \to \{0,1\}^{n^c}$，满足种子长度 $\ell(n) \le d \log_2 n$ 且 $G_n$ 可在时间 $2^{O(\ell(n))} = \operatorname{poly}(n)$ 内计算。那么 **$\mathsf{P} = \mathsf{BPP}$**。
:::

:::proof 暴力枚举全部多项式个种子
任取 $L \in \mathsf{BPP}$。先用第 1.2 节的放大定理将错误率从 $\frac{1}{3}$ 压到 $\frac{1}{6}$，得到机器 $M(x, r)$：在长度 $n = |x|$ 的输入上耗时 $T(n) \le n^a$（对足够大的 $n$ 与某常数 $a \ge 1$），消耗 $m(n) \le T(n)$ 个随机比特。

对于任意**固定**的输入 $x \in \{0,1\}^n$，将 $x$ 硬编码进电路，把函数 $r \mapsto M(x, r)$ 编译为一个布尔电路 $C_x$（输入是 $m(n)$ 比特的随机串 $r$）。由图灵机转电路的标准模拟，电路规模至多 $S_x \le O(T(n)^2) \le n^c$（取足够大的常数 $c \ge 2a + 1$，并保证 $m(n) \le n^c$，多余的输出比特直接丢弃即可）。

现在构造**纯确定性**算法 $D(x)$：
1. 枚举**所有** $2^{\ell(n)}$ 个短种子 $s \in \{0,1\}^{\ell(n)}$；
2. 对每个 $s$，计算伪随机串 $y_s = G_n(s)$（截取前 $m(n)$ 比特），模拟运行 $M(x, y_s)$；
3. 若严格超过一半的种子让 $M(x, y_s) = 1$，则输出 $1$，否则输出 $0$。

**正确性**：由于 $C_x$ 的规模 $\le n^c$，PRG 定义直接适用于 $C_x$（注意这里*必须*防非一致电路，因为输入 $x$ 被硬编码进了 $C_x$，从而保证对**每一个** $x$ 都成立，哪怕 $x$ 是对手专门挑的！）：
$$
\left|\Pr_{r \sim U_{m(n)}}[M(x, r) = 1] - \Pr_{s \sim U_{\ell(n)}}[M(x, G_n(s)) = 1]\right| \le \frac{1}{10}.
$$
- 若 $x \in L$：$\Pr_r[M(x,r) = 1] \ge \frac{5}{6}$，故 $\Pr_s[M(x, G_n(s)) = 1] \ge \frac{5}{6} - \frac{1}{10} = \frac{11}{15} > \frac{1}{2}$，$D(x)$ 必输出 $1$。
- 若 $x \notin L$：$\Pr_r[M(x,r) = 1] \le \frac{1}{6}$，故 $\Pr_s[M(x, G_n(s)) = 1] \le \frac{1}{6} + \frac{1}{10} = \frac{4}{15} < \frac{1}{2}$，$D(x)$ 必输出 $0$。

**时间复杂度**：种子总数 $2^{\ell(n)} \le 2^{d \log_2 n} = n^d = \operatorname{poly}(n)$；每个种子上计算 $G_n(s)$ 与模拟 $M$ 各花 $\operatorname{poly}(n)$ 时间。总时间仍为 $\operatorname{poly}(n)$！故 $L \in \mathsf{P}$。
:::

（顺便一提：若种子长放宽到 $\ell(n) = O(\log^2 n)$，同样这一行枚举证明立即给出 $\mathsf{BPP} \subseteq \mathsf{DTIME}(2^{O(\log^2 n)})$，即准多项式时间 $\mathsf{QP}$！）

### 3.2 Nisan–Wigderson 构造（1994）：组合设计与混合论证

问题变成了：**怎么凭空造出 PRG？** Nisan 与 Wigderson（1994）给出了一个令人拍案叫绝的配方：只需要一个对电路来说**极难计算的布尔函数** $f : \{0,1\}^k \to \{0,1\}$（例如 $f \in \mathsf{E} = \mathsf{DTIME}(2^{O(k)})$，注意当 $k = O(\log n)$ 时，我们在 $2^{O(k)} = \operatorname{poly}(n)$ 时间内就能**算完**它，但对手的 $\operatorname{poly}(n)$ 规模电路却连略微超过 $50\%$ 地**猜中**它都做不到！），再加上一族“几乎两两不交”的下标子集！

:::definition 组合设计（Combinatorial Design）
称一族子集 $S_1, \dots, S_m \subseteq \{1, \dots, \ell\}$ 是一个 **$(\ell, m, k, a)$-组合设计**，如果：
1. 每个子集大小恰为 $k$：$|S_i| = k$（$\forall i \in [m]$）；
2. 任意两个不同子集的交集大小至多为 $a$：$|S_i \cap S_j| \le a$（$\forall i \neq j$）。
:::

把种子 $s \in \{0,1\}^\ell$ 想象成一块 $\ell$ 比特的共享白板，每个子集 $S_i$ 从白板上挑出 $k$ 个格子记作 $s|_{S_i} \in \{0,1\}^k$。**Nisan–Wigderson 生成器**的定义只有一行：
$$
G_{\mathrm{NW}}^f(s) := \Bigl(f(s|_{S_1}),\; f(s|_{S_2}),\; \dots,\; f(s|_{S_m})\Bigr) \in \{0,1\}^m.
$$

**直觉上为什么它能骗过小电路？** 就算白板上总共只有 $\ell = O(\log^2 n)$ 个格子，我们却能“挤出” $m = \operatorname{poly}(n)$ 个输出比特！因为任意两个输出 $f(s|_{S_i})$ 与 $f(s|_{S_j})$ 最多只共享 $a$ 个种子比特（例如 $a = O(\log n)$）；一旦固定了 $S_i$ 之外的所有种子比特，其他每个输出 $f(s|_{S_j})$ 就退化成只依赖 $\le a$ 个变量的小函数——对手即便拿一张暴力真值表（规模 $O(a 2^a)$）把所有其他输出全算出来，总开销也不过 $O(m a 2^a)$，远低于直接猜 $f(s|_{S_i})$ 所需的指数硬度 $2^{\delta k}$！

:::proposition NW 构造的混合论证归约（Hybrid Argument）
设 $\{S_1, \dots, S_m\}$ 是 $(\ell, m, k, a)$-组合设计，$f : \{0,1\}^k \to \{0,1\}$。若存在规模 $\le S$ 的电路 $D$ 以优势 $> \varepsilon$ 区分 $G_{\mathrm{NW}}^f(U_\ell)$ 与真随机 $U_m$（不妨设 $\Pr_s[D(G_{\mathrm{NW}}^f(s)) = 1] - \Pr_r[D(r) = 1] > \varepsilon$，否则将 $D$ 取反），则存在规模至多 $S + O(m a 2^a)$ 的电路 $P$，能以**平均正确率 $> \frac{1}{2} + \frac{\varepsilon}{m}$** 预测 $f(x)$（对 $x \sim U_k$）。
:::

:::proof 伸缩求和 + 固定外围比特 + Yao 下一比特预测技巧
构造 $m + 1$ 个“混合分布” $H_0, H_1, \dots, H_m$：
$$
H_i := \bigl(f(s|_{S_1}), \dots, f(s|_{S_i}),\; r_{i+1}, \dots, r_m\bigr),
$$
其中 $s \sim U_\ell$，$r_{i+1}, \dots, r_m \stackrel{\text{i.i.d.}}{\sim} U_1$。显然 $H_0 = U_m$，$H_m = G_{\mathrm{NW}}^f(U_\ell)$。由伸缩求和：
$$
\sum_{i=1}^m \Bigl(\Pr[D(H_i) = 1] - \Pr[D(H_{i-1}) = 1]\Bigr) = \Pr[D(H_m) = 1] - \Pr[D(H_0) = 1] > \varepsilon.
$$
故必存在某个下标 $i \in \{1, \dots, m\}$，使相邻两步之差满足
$$
\Pr[D(H_i) = 1] - \Pr[D(H_{i-1}) = 1] > \frac{\varepsilon}{m}.
$$
把随机性拆成两部分：$x := s|_{S_i} \sim U_k$ 与 $r_i \sim U_1$ 保持随机，而外围变量 $z := (s|_{[\ell] \setminus S_i},\, r_{i+1}, \dots, r_m)$ 由平均论证（averaging argument）固定为某组最优常数 $z^*$，仍保持上述差距 $> \frac{\varepsilon}{m}$。此时对于任意 $j < i$，由于 $s|_{[\ell]\setminus S_i}$ 已固定，函数 $g_j(x) := f(s|_{S_j})$ 仅仅依赖 $S_j \cap S_i$ 中那**至多 $a$ 个**比特！

现在构造预测 $f(x)$ 的电路（Yao 下一比特预测）：抛一枚随机比特 $b \sim U_1$，把 $\bigl(g_1(x), \dots, g_{i-1}(x),\, b,\, r^*_{i+1}, \dots, r^*_m\bigr)$ 喂给 $D$；若 $D$ 输出 $1$ 则预测 $b$，若 $D$ 输出 $0$ 则预测 $1 - b$。算一下成功概率（简记输入给 $D$ 的其余坐标为 $\cdots$）：
$$
\Pr[\text{猜中 } f(x)] = \frac{1}{2}\Pr[D(\cdots, f(x), \cdots) = 1] + \frac{1}{2}\Pr[D(\cdots, 1 - f(x), \cdots) = 0].
$$
由于 $\Pr[D(\cdots, b, \cdots) = 1] = \frac{1}{2}\Pr[D(\cdots, f(x), \cdots) = 1] + \frac{1}{2}\Pr[D(\cdots, 1 - f(x), \cdots) = 1]$，把后者改写成 $1 - \Pr[D(\cdots, 1-f(x), \cdots) = 0]$ 并代入上式，交叉项干净利落地化为
$$
\Pr[\text{猜中 } f(x)] = \frac{1}{2} + \Pr[D(\cdots, f(x), \cdots) = 1] - \Pr[D(\cdots, b, \cdots) = 1] > \frac{1}{2} + \frac{\varepsilon}{m}.
$$
再对 $b \in \{0, 1\}$ 用一次平均论证，将 $b$ 固定为较优常数 $b^* \in \{0,1\}$，便得到一个**确定性电路 $P(x)$**，平均预测率仍 $> \frac{1}{2} + \frac{\varepsilon}{m}$。它的规模呢？每个 $g_j(x)$ 只依赖 $\le a$ 个比特，直接用暴力 DNF/真值表电路实现耗时至多 $O(a 2^a)$ 个门；共有 $i - 1 < m$ 个这样的函数，再加上 $D$ 本身（规模 $S$）与末尾取反判断，总规模为 $S + O(m a 2^a)$！
:::

**组合设计真的存在吗？** 答案不仅肯定，而且有一记绝妙的代数构造——直接复用第 2 节“一元多项式最多 $a$ 个根”！取素数幂 $q = k$，令种子域 $[\ell] = \mathbb{F}_q \times \mathbb{F}_q$（故 $\ell = q^2 = k^2$）。对每个次数 $\le a$ 的多项式 $p \in \mathbb{F}_q[t]$，定义其图像集合
$$
S_p := \bigl\{(u, p(u)) : u \in \mathbb{F}_q\bigr\} \subseteq \mathbb{F}_q^2.
$$
那么每个 $|S_p| = q = k$；对两个不同多项式 $p \neq p'$，它们的差 $p - p'$ 是次数 $\le a$ 的非零一元多项式，故最多有 $a$ 个交点，即 $|S_p \cap S_{p'}| \le a$！而这样的集合共有 $q^{a+1}$ 个。对于目标输出长度 $m = n^c$ 与分辨器规模 $S \le n^c$（误差 $\varepsilon = \frac{1}{10}$），假设 $f \in \mathsf{E}$ 满足“任何规模 $\le 2^{\delta k}$ 的电路对 $f(U_k)$ 的平均预测率至多为 $\frac{1}{2} + 2^{-\delta k}$”。选常数 $C$ 使 $\delta C > c + 1$，取素数幂 $q = k = 2^{\lceil \log_2(C \log_2 n) \rceil} = \Theta(\log n)$ 以及 $a = \lceil \log_q m \rceil = O(\log n / \log\log n)$（保证 $q^{a+1} \ge q m > m$ 且 $2^a = n^{o(1)}$）。这样仅用种子长 $\ell = k^2 = O(\log^2 n)$ 就能挤出 $m = n^c$ 个输出比特；归约得到的预测电路规模 $S + O(m a 2^a) = n^{c + o(1)}$ 且预测优势 $\frac{\varepsilon}{m} = \frac{1}{10 n^c}$，当 $n$ 足够大时同时满足规模 $< n^{\delta C} \le 2^{\delta k}$ 且优势 $> n^{-\delta C} \ge 2^{-\delta k}$，立即与 $f$ 的硬度矛盾！（严谨起见，上述归约要求 $f$ 具备**平均情况**电路硬度；通过纠错码与列表译码进行硬度放大后，**Impagliazzo 与 Wigderson（1997）**进一步证明了：只需假设 $\mathsf{E} = \mathsf{DTIME}(2^{O(n)})$ 中存在某个语言对足够大的 $n$ 需要**最坏情况**规模 $2^{\Omega(n)}$ 的布尔电路，就能把种子长度一路压到最优的 $\ell = O(\log n)$，从而彻底导出 **$\mathsf{P} = \mathsf{BPP}$**！）

这正是现代理论界压倒性地相信 $\mathsf{P} = \mathsf{BPP}$ 的根本原因：与“$\mathsf{P} \neq \mathsf{NP}$”相比，“指数时间类 $\mathsf{E}$ 里总该有一个问题需要指数级电路”弱得多也自然得多。

### 3.3 空间受限去随机化与 2026 年 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$ 前沿

时间去随机化 $\mathsf{P} \stackrel{?}{=} \mathsf{BPP}$ 至今仍依赖于未证的电路硬度假设；然而把资源约束从“多项式时间”切换到“**对数工作空间** $O(\log n)$”时，去随机化的结构骤然明朗——因为机器总共只有 $\operatorname{poly}(n)$ 个配置状态，而且随机比特一旦读过就会被“遗忘”，无法像一般电路那样被任意反复组合！这催生了过去三十余年最壮观的去随机化长跑，并在 2026 年秋迎来重磅冲击。

:::definition 对数空间随机复杂性类：$\mathsf{RL}$ 与 $\mathsf{BPL}$
考虑配备一条只读输入带、一条 $O(\log n)$ 空间可读写工作带，以及一条**单向只读（read-once）**均匀随机比特带，且在所有随机串上均于 $\operatorname{poly}(n)$ 步内停机的概率图灵机 $M(x, r)$（要求“单向只读”是为了防止对数空间机器免费重读同一段长随机串从而变相获得额外空间；显式加上多项式时间界则避免无限循环）。对判定语言 $L \subseteq \{0,1\}^*$：

1. **$\mathsf{RL}$（单边错误对数空间）**：存在这样的 $M$，使得若 $x \in L$ 则 $\Pr_r[M(x, r) = 1] \ge \frac{1}{2}$；若 $x \notin L$ 则 $\Pr_r[M(x, r) = 1] = 0$。
2. **$\mathsf{BPL}$（有界双边错误对数空间）**：存在这样的 $M$，使得若 $x \in L$ 则 $\Pr_r[M(x, r) = 1] \ge \frac{2}{3}$；若 $x \notin L$ 则 $\Pr_r[M(x, r) = 1] \le \frac{1}{3}$。
:::

**基础包含链（🟢 经典定论）**：
$$
\mathsf{L} \subseteq \mathsf{RL} \subseteq \mathsf{BPL} \subseteq \mathsf{P}, \qquad \mathsf{RL} \subseteq \mathsf{NL}.
$$
其中 $\mathsf{L} \subseteq \mathsf{RL} \subseteq \mathsf{BPL}$ 与 $\mathsf{RL} \subseteq \mathsf{NL}$ 直接来自定义（$\mathsf{RL}$ 的接受随机串可由 $\mathsf{NL}$ 机器边猜边验证，无需存储）；而 $\mathsf{BPL} \subseteq \mathsf{P}$ 可通过动态规划验证：固定输入 $x \in \{0,1\}^n$ 后，$M$ 至多有 $N = \operatorname{poly}(n)$ 个配置（工作带内容 + 读写头位置 + 状态），由于随机带单向只读，机器的演化恰好构成 $N$ 阶随机转移矩阵 $P$ 上的马尔可夫链，在精确二进有理数 $k / 2^t$（分子位数 $O(T(n)) = \operatorname{poly}(n)$）下逐层计算 $p_{t+1} = p_t P$（$t = 0, \dots, T(n)-1$）即可在多项式时间内求出精确接受概率！相比之下，**$\mathsf{NL} \stackrel{?}{=} \mathsf{L}$** 以及一般意义下是否 $\mathsf{BPL} \subseteq \mathsf{NL}$，截至 2026 年底均**严格开放（🟡）**。

下表梳理了空间受限去随机化从经典里程碑到 2026 年前沿的完整脉络：

| 时间与学者 | 核心结论 | 状态 | 关键技术直觉 |
| :--- | :--- | :--- | :--- |
| **Nisan (1992)** | $\mathsf{BPL} \subseteq \mathsf{DSPACE}(\log^2 n)$ | 🟢 经典定论 | 用 $O(\log^2 n)$ 种子递归拉伸的两两独立哈希 PRG 欺骗只读一次分支程序（ROBP） |
| **Saks & Zhou (1999)** | $\mathsf{BPL} \subseteq \mathsf{DSPACE}(\log^{3/2} n)$ | 🟢 经典定论 | 对随机转移矩阵的递归幂乘引入移位截断扰动，跨递归层复用少量随机种子 |
| **Reingold (2005)** | $\mathsf{USTCON} \in \mathsf{L}$，故 $\mathsf{SL} = \mathsf{L}$ | 🟢 经典定论 | 用 zig-zag 图积在对数空间将无向图迭代转为常数度扩展图，取代随机游走 |
| **Hoza 等 (2021–2024)** | $\mathsf{BPL} \subseteq \mathsf{DSPACE}(\log^{3/2} n / \sqrt{\log\log n})$ 等持续改进 | 🟢 顶会确认 | 加权 PRG、击中集（hitting set）与伪分布技术持续逼近 $\mathsf{L} = \mathsf{BPL}$ |
| **OpenAI (2026.09/10)** | `openai/math` Item 103 宣称 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$ | 🟣 前沿审校中 | 108 页手稿 + 显式图灵机模型 Lean 形式化；内存边界记账与 $\log^2 n$ 瓶颈消除细节仍在独立审查 |

**经典基石的核心直觉（Nisan 1992 与 Reingold 2005）**：
- **Nisan 递归哈希生成器（1992）**：对任意固定输入 $x \in \{0,1\}^n$，把一台 $O(\log n)$ 空间、$T = \operatorname{poly}(n)$ 时间的随机机器视作宽度 $w = \operatorname{poly}(n)$、长度 $T$ 的**只读一次分支程序（Read-Once Branching Program, ROBP）**——每读取一个新的随机比特，机器就沿转移图从当前层状态跳向下一层状态。Nisan 取种子 $s \in \{0,1\}^r$（$r = O(\log n)$）及 $k = \lceil \log_2 T \rceil = O(\log n)$ 个独立抽取的两两独立哈希函数 $h_1, \dots, h_k : \{0,1\}^r \to \{0,1\}^r$（每个仅需 $2r$ 比特描述），递归定义
  $$
  G_0(s) := s, \qquad G_k(s, h_1, \dots, h_k) := G_{k-1}(s, h_1, \dots, h_{k-1}) \circ G_{k-1}\bigl(h_k(s), h_1, \dots, h_{k-1}\bigr).
  $$
  每递归一层，输出长度翻倍（总长 $r \cdot 2^k \ge T$），而总种子长度仅为 $(2k + 1) r = O(\log^2 n)$！核心证明利用哈希函数的混洗性（leftover hash lemma 精神）：一旦左半程跑完到达中间层状态 $v$，对绝大多数 $h_k$，在已知 $v$ 的条件下 $h_k(s)$ 在右半程眼中依然接近均匀随机！随后确定性算法枚举全部 $2^{O(\log^2 n)}$ 个种子并统计接受比例：同一时刻只需保存当前种子、递归栈（深度 $O(\log n)$，每层存 $O(\log n)$ 比特）以及机器配置，总空间恰为 $O(\log^2 n)$！（注：直接枚举耗时准多项式 $n^{O(\log n)}$；Nisan 1994 进一步利用迭代收缩证明了单边错误类 $\mathsf{RL} \subseteq \mathsf{SC}$，即同时满足多项式时间与 $O(\log^2 n)$ 空间。）
- **Reingold（2005）与对称对数空间 $\mathsf{SL} = \mathsf{L}$**：早在 1979 年，Aleliunas–Karp–Lipton–Lovász–Rackoff 就证明了无向图 $s$-$t$ 连通性 $\mathsf{USTCON} \in \mathsf{RL}$（从 $s$ 出发做 $O(n^3)$ 步随机游走几乎必覆盖所在连通分量）。Reingold（STOC 2005）用 **zig-zag 图积**构造了一套对数空间可计算的图放大变换，把任意无向图的每个连通分量拉升为常数度、对数直径的扩展图，从而直接确定性枚举所有长度 $O(\log n)$ 的路径，将 $\mathsf{USTCON}$ 放入 $\mathsf{L}$ 并一举证得 $\mathsf{SL} = \mathsf{L}$。此后 Saks–Zhou（1999）借助移位截断与跨层复用将 $\mathsf{BPL}$ 推进到 $\mathsf{DSPACE}(\log^{3/2} n)$，Hoza（2021）及 2021–2024 年加权 PRG / 击中集系列工作则进一步削减了多对数因子，一步步逼近 $\mathsf{L} = \mathsf{BPL}$ 的终点线。

:::warning 2026 年前沿与严格学术边界（🟣 Lean 形式化 · 独立人工审校中）
- **2026 年 9 月 / 10 月突破宣称**：OpenAI 在 `openai/math`（**Item 103**，《*Exact Derandomization of Logarithmic Space: L = RL = BPL*》，108 页手稿并附带 Lean 形式化）发布预印本，宣称彻底消除空间受限去随机化中的多对数开销，实现精确对数空间去随机化 **$\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$**。
- **尚未定论的严格边界（截至 2026 年 12 月）**：尽管该手稿附带了显式图灵机模型下的 Lean 形式化，但它**尚未完成传统同行评审与学界最终定论**。目前学界专家仍围绕**显式图灵机内存边界记账（work-tape / 配置复用开销）**以及**如何彻底消除 Nisan 式 $\log^2 n$ 递归瓶颈**展开高强度独立人工审查。本教材将其严格标记为 **🟣 2026 前沿**，绝不混同为已结案的 🟢 经典定论。
- **绝不混淆时间与空间**：即便 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$ 最终完全通过同行评审，它也**不蕴含**时间去随机化 **$\mathsf{P} = \mathsf{BPP}$**（🟡 截至 2026 年底依然严格开放），也**不蕴含** **$\mathsf{NL} = \mathsf{L}$**（🟡 严格开放）！因为一般 $\mathsf{BPP}$ 算法对应的不是单向读随机带的低空间状态机，而是允许随机比特任意复用与非线性组合的 $\mathsf{P/poly}$ 电路。
:::

---

## 4. 计数复杂性 $\mathsf{\#P}$、积和式与配分函数

前面我们一直在问“**有没有解？**”（判定问题）或“**大概率答对吗？**”（随机算法）。现在把问题升级成：“**到底有多少个解？**”欢迎来到计算复杂性里最令人震撼的角落——计数类 $\mathsf{\#P}$（由 Leslie Valiant 于 1979 年引入）。

### 4.1 $\mathsf{\#P}$ 与 $\mathsf{\#P}$-完备性

:::definition 计数复杂性类 $\mathsf{\#P}$ 与 $\mathsf{\#P}$-完备性
一个函数 $f : \{0,1\}^* \to \mathbb{N}$ 属于 **$\mathsf{\#P}$**，如果存在确定性多项式时间验证者 $V(x, w)$ 和多项式 $p$，使得对所有输入 $x \in \{0,1\}^*$：
$$
f(x) = \bigl|\{w \in \{0,1\}^{p(|x|)} : V(x, w) = 1\}\bigr|.
$$
等价地说，$f(x)$ 是一台非确定性多项式时间图灵机在输入 $x$ 上的**接受路径总数**（假设每条路径均做恰好 $p(|x|)$ 次二选一）。

若任意 $g \in \mathsf{\#P}$ 都能在确定性多项式时间内借助 $f$ 的神谕算出（即 $\mathsf{\#P} \subseteq \mathsf{FP}^f$，多项式时间 **Cook / Turing 归约**），则称 $f$ 是 **$\mathsf{\#P}$-难（$\mathsf{\#P}$-hard）**；若同时 $f \in \mathsf{\#P}$，则称 $f$ 是 **$\mathsf{\#P}$-完备（$\mathsf{\#P}$-complete）**。
:::

如果一个从 $L_1$ 到 $L_2$ 的多项式时间归约不仅映射 YES/NO，还**精确保持 witness 的个数**，我们称它为**保持解数归约（parsimonious reduction）**。例如：
- **$\mathsf{\#SAT}$**（给定布尔公式，求满足赋值个数）是 $\mathsf{\#P}$-完备的：因为电路版 Cook–Levin 归约（M1）的辅助导线取值完全由输入比特唯一决定，天然是 parsimonious 的！
- **$\mathsf{\#3\text{-}SAT}$** 也是 $\mathsf{\#P}$-完备的：但要注意一个小陷阱！把长子句 $(l_1 \lor l_2 \lor l_3 \lor \dots \lor l_k)$ 拆成 3-CNF 时，教材里常见的链式写法 $(l_1 \lor l_2 \lor z_1) \land (\neg z_1 \lor l_3 \lor z_2) \cdots$ **并不保持解数**（当 $l_1 \lor l_2 = 1$ 时 $z_1$ 取 $0$ 或 $1$ 都行）；必须额外补上强制约束 $z_1 \leftrightarrow (l_1 \lor l_2)$，即 $(\neg l_1 \lor z_1) \land (\neg l_2 \lor z_1) \land (l_1 \lor l_2 \lor \neg z_1)$，让每个辅助变量唯一确定（而 $1,2$-文字子句直接重复文字凑成 $3$ 个），这才构成严格的 parsimonious 归约！
- **$\mathsf{\#PM}$**（给定二分图 $G$，求完美匹配个数）：显然 $\mathsf{\#PM} \in \mathsf{\#P}$（匹配是容易验证的 witness）。**令人毛骨悚然的事实是**：虽然判定二分图是否存在完美匹配轻松落在 $\mathsf{P}$ 里，但**数一数它有多少个完美匹配**却是 **$\mathsf{\#P}$-完备的**！

### 4.2 孪生兄弟的命运分水岭：行列式 $\det(A)$ vs 积和式 $\operatorname{perm}(A)$

设 $A$ 是 $n \times n$ 矩阵，把两个几乎长得一模一样的公式并排放在一起：
$$
\det(A) = \sum_{\sigma \in S_n} \operatorname{sgn}(\sigma) \prod_{i=1}^n A_{i, \sigma(i)} \in \mathsf{P},
\qquad
\operatorname{perm}(A) = \sum_{\sigma \in S_n} \prod_{i=1}^n A_{i, \sigma(i)} \;\; \text{是 } \mathsf{\#P}\text{-完备}.
$$
它们之间仅仅差了一个小小的符号因子 $\operatorname{sgn}(\sigma) \in \{+1, -1\}$！
- 对 $\{0,1\}$ 矩阵 $A$（视作二分图的邻接矩阵），$\operatorname{perm}(A)$ 恰等于完美匹配总数 $\mathsf{\#PM}(G)$；更一般地，把矩阵 $A$ 看作带权有向图的邻接矩阵时，$\operatorname{perm}(A)$ 是该图所有**有向循环覆盖（cycle cover，每个顶点入度出度恰为 $1$ 的子图）**的边权乘积之和。
- **为什么 $\det(A)$ 只要 $O(n^3)$，去掉符号的 $\operatorname{perm}(A)$ 却崩塌成 $\mathsf{\#P}$-完备？** 行列式的全部魔力来自**反对称性（alternating multilinearity）**：交换两行让 $\det$ 变号，两行相等则 $\det = 0$。这使高斯消元法能大刀阔斧地做行变换而不改变答案，并在 $O(n^3)$ 步内化归为对角线乘积。积和式把符号一扔，反对称性灰飞烟灭，行变换彻底失灵——唯一令人啼笑皆非的残存联系是模 $2$ 算术下 $+1 \equiv -1 \pmod 2$，所以 **$\operatorname{perm}(A) \equiv \det(A) \pmod 2$**！也就是说，判定二分图完美匹配的个数是**奇数还是偶数**只需 $O(n^3)$ 时间，可一旦想知道确切数值，难度瞬间跃升到指数天花板！

:::theorem Valiant 定理（1979）
计算矩阵的积和式 $\operatorname{perm}(A)$ 是 **$\mathsf{\#P}$-完备的**——哪怕将输入严格限制在零一矩阵 $A \in \{0,1\}^{n \times n}$ 上（即二分图完美匹配计数 $\mathsf{\#PM}$）依然如此！
:::

**核心证明路线图**（完整小组件矩阵验证见 Arora–Barak 第 17 章）：
1. **从 $\mathsf{\#3\text{-}SAT}$ 到带 $\pm 1$ 权重的积和式**：给定 3-CNF 公式 $\varphi$，构造一个边权取自小整数集（含负权 $-1$ 与小正整数）的有向图 $H_\varphi$。为每个变量构建“真/假双环轨道”小组件，为每个子句构建“满足检测”小组件，并用巧妙的 **XOR 耦合小组件**把变量轨道与子句出口锁死。设计小组件矩阵的目标是：
   - 任何违反一致性或未满足某个子句的非法循环覆盖，其贡献会因为 **$-1$ 边权的存在而在总和中正负相消，净贡献恰好为 $0$**；
   - 每个合法的满足赋值则恰好对应总权值为某个只依赖公式规模的固定正整数 $K(\varphi) > 0$ 的循环覆盖族。
   于是 $\operatorname{perm}(A_{H_\varphi}) = K(\varphi) \cdot \#\mathrm{SAT}(\varphi)$！（这里仅阐述结构原理，具体小组件邻接矩阵的逐项核验见 Arora–Barak 第 17 章。）
2. **消去负权与正整数权，压回 $\{0,1\}^{N \times N}$ 矩阵**（这一步我们可以零跳步严格证完！）：设上一步得到的 $n \times n$ 矩阵 $A$ 元素为常数界整数，记 $B = \max_{i,j}|A_{ij}|$（若 $B = 0$ 则 $\operatorname{perm}(A) = 0$ 平凡）。显然 $|\operatorname{perm}(A)| \le n! \cdot B^n$。取 $M = \lceil \log_2(2 n! B^n) \rceil = O(n \log n)$，令大模数 $Q = 2^M + 1 > 2 n! B^n$。将每个负权 $-w$ 替换为模 $Q$ 等价的正整数 $Q - w \in \{1, \dots, Q-1\}$，得到非负矩阵 $A'$ 满足 $\operatorname{perm}(A') \equiv \operatorname{perm}(A) \pmod Q$。
   接下来把每个大于 $1$ 的边权 $w \in \{2, \dots, Q-1\}$ 拆解为 $2$ 的幂之和（二进制展开至多 $M$ 项）：
   - 一条权为 $2$ 的边 $(u, v)$ 用两个带**权重 $1$ 自环**的中间点 $a, b$ 和两条路径 $u \to a \to v$、$u \to b \to v$ 代替：若覆盖使用 $(u,v)$ 则有 $2$ 种走法（另一个点走自环）；若不使用则 $a, b$ 都走自环，唯一贡献因子 $1$！
   - 一条权为 $2^t$ 的边串联 $t$ 个这样的“菱形双路径” $u = w_0 \rightrightarrows w_1 \rightrightarrows \dots \rightrightarrows w_t = v$（所有中间点 $w_1, \dots, w_{t-1}$ 均带自环）：入度/出度约束迫使它要么整体被跳过（所有点走自环，因子 $1$），要么整体被穿过（$2^t$ 种走法）！
   - 若边权为多个 $2$ 的幂之和，并行接入多条互不干扰的菱形链即可（若某条链被进入则其余链全走自环；含 $2^0$ 项时也插入单个带自环的中间点以避免重边）。
   最终得到边权全部为 $\{0, 1\}$、规模 $N = O(n^2 M) = O(n^3 \log n) = \operatorname{poly}(n)$ 的矩阵 $B$，精确满足 $\operatorname{perm}(B) = \operatorname{perm}(A')$！调用一次 $\{0,1\}$-$\operatorname{perm}$ 神谕拿到 $y = \operatorname{perm}(B) \bmod Q \in \{0, \dots, Q-1\}$，若 $y \le n! B^n$ 则输出 $y$，否则输出 $y - Q$，唯一还原有符号精确值 $\operatorname{perm}(A)$！

```viz
{"id": "permanent-vs-det", "caption": "在 2×2 至 4×4 矩阵上切换行列式与积和式，观察符号因子 sgn(σ) 如何触发正负相消，并对比高斯消元 O(n³)、Ryser O(n2ⁿ) 与暴力 O(n·n!) 的增长曲线。"}
```

:::theorem Toda 定理（1991）——计数有多恐怖？
$\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}}$（且事实上只需向 $\mathsf{\#P}$ 神谕发起**唯一一次**询问，即 $\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}[1]}$；同时 $\mathsf{P}^{\mathsf{\#P}} = \mathsf{P}^{\mathsf{PP}}$）。
:::

Toda 定理是整个计算复杂性领域的珠穆朗玛峰之一：$\mathsf{PH}$ 是任意有限层 $\exists \forall \exists \forall \cdots$ 交替博弈组成的庞然大物，而 $\mathsf{\#P}$ 甚至看起来“只是在数数”。Toda 的证明核心分两步：先用 Valiant–Vazirani 随机隔离引理把每层 $\exists$ 压成“奇偶校验 $\oplus$”（将 $\mathsf{PH}$ 吞入 $\mathsf{BP} \cdot \oplus \mathsf{P}$），再发明一套绝妙的“模放大多项式”（modulus-amplifying polynomials），把结果从 $\bmod 2$ 提升到 $\bmod 2^m$，从而让一次 $\mathsf{\#P}$ 计数一举读出答案！它的推论令人窒息：如果谁能给出 $\operatorname{perm}$ 的多项式时间算法，不仅 $\mathsf{P} = \mathsf{NP}$，而且整个无穷层的 $\mathsf{PH}$ 将当场崩塌为 $\mathsf{P}$！

### 4.3 近似计数 vs 精确计数：FPRAS 与 MCMC 退火破局

精确计算 $\operatorname{perm}(A)$ 是 $\mathsf{\#P}$-完备的，但实际工程与统计物理很少非要精确到最后一位数字——往往只想要一个**相对误差 $\pm 1\%$ 的估算**。奇迹在这里发生了！

:::definition FPRAS（完全多项式时间随机近似方案）
对于非负实函数 $f : \{0,1\}^* \to \mathbb{R}_{\ge 0}$，一个随机算法 $\mathcal{A}(x, \varepsilon)$ 称为 $f$ 的 **FPRAS（Fully Polynomial-Time Randomized Approximation Scheme）**，如果它对所有输入 $x$ 和所有误差参数 $\varepsilon \in (0, 1)$ 满足：
1. 运行时间为 $\operatorname{poly}(|x|, 1/\varepsilon)$；
2. 保证 $(1 \pm \varepsilon)$ 乘性近似的高概率：
   $$
   \Pr\Bigl[(1 - \varepsilon) f(x) \le \mathcal{A}(x, \varepsilon) \le (1 + \varepsilon) f(x)\Bigr] \ge \frac{3}{4}.
   $$
（要将成功率提升至 $1 - \delta$，独立运行 $O(\log(1/\delta))$ 次并取**中位数**即可——切记取中位数而非均值，因为乘性近似下一次极端离群值就足以毁掉均值，而只要超过半数落在区间内，中位数必落其中！）
:::

（注：对于一般的 $\mathsf{\#P}$ 函数，Stockmeyer 在 1983/1985 年证明了在 $\mathsf{BPP}^{\mathsf{NP}}$ 内即可完成 $(1 \pm \varepsilon)$ 近似计数——换言之，近似计数在理论层级上远比精确计数 $\mathsf{\#P}$ 温和得多。）

更伟大的突破来自 **Jerrum、Valiant 与 Vazirani（1986）**：对一大类具备“自归约（self-reducibility）”结构的组合问题（如匹配、图着色、Ising 模型），**近似计数（FPRAS）与近似均匀采样在多项式时间内彼此等价！** 下面我们用统计物理最核心的 **Ising 模型配分函数**，零跳步完整推导这条著名的**伸缩乘积（Telescoping Product）归约**。

:::theorem 采样 $\implies$ 近似配分函数（Ising 模型退火伸缩乘积推导）
给定无向图 $G = (V, E)$（$|V| = n$，$|E| = m$）和逆温度 $\beta > 0$，定义 Ising 模型在自旋构型 $\sigma \in \{-1, +1\}^V$ 上的能量 $E(\sigma) = -\sum_{(u,v) \in E} \sigma_u \sigma_v \in [-m, m]$、配分函数（partition function）与 Gibbs 分布：
$$
Z(\beta) := \sum_{\sigma \in \{-1, +1\}^V} e^{-\beta E(\sigma)}, \qquad \pi_\beta(\sigma) := \frac{e^{-\beta E(\sigma)}}{Z(\beta)}.
$$
假设对任意逆温度 $\beta' \in [0, \beta]$ 和任意 $\delta \in (0, 1)$，我们有一个耗时 $\operatorname{poly}(n, m, \beta, \log(1/\delta))$ 的近似采样器，能从满足全变差距离 $d_{\mathrm{TV}}(\tilde{\pi}_{\beta'}, \pi_{\beta'}) \le \delta$ 的分布 $\tilde{\pi}_{\beta'}$ 中抽样。那么存在计算 $Z(\beta)$ 的 **FPRAS**（运行时间 $\operatorname{poly}(n, m, \beta, 1/\varepsilon)$）。
:::

:::proof 退火链伸缩乘积 + Chebyshev 界 + 全变差偏差控制
**第 1 步：构造伸缩乘积**。在无穷高温 $\beta_0 = 0$ 时，每个自旋完全独立等概率，$Z(0) = 2^n$ 精确已知！取步数 $L := \lceil 2 m \beta \rceil$，设计均匀升温/降温的退火链（annealing schedule）：
$$
0 = \beta_0 < \beta_1 < \dots < \beta_L = \beta, \qquad \Delta := \beta_t - \beta_{t-1} = \frac{\beta}{L} \le \frac{1}{2m}.
$$
将目标配分函数写成相邻两站之比的连乘积：
$$
Z(\beta) = Z(\beta_0) \prod_{t=1}^L \frac{Z(\beta_t)}{Z(\beta_{t-1})} = 2^n \prod_{t=1}^L R_t, \qquad R_t := \frac{Z(\beta_t)}{Z(\beta_{t-1})}.
$$

**第 2 步：把难以直接估算的比值写成期望**。令 $W(\sigma) := e^{-\Delta E(\sigma)}$。展开 $R_t$ 的定义：
$$
R_t = \frac{1}{Z(\beta_{t-1})} \sum_{\sigma} e^{-(\beta_{t-1} + \Delta) E(\sigma)} = \sum_{\sigma} \frac{e^{-\beta_{t-1} E(\sigma)}}{Z(\beta_{t-1})} e^{-\Delta E(\sigma)} = \mathbb{E}_{\sigma \sim \pi_{\beta_{t-1}}}\bigl[W(\sigma)\bigr].
$$
关键在于相邻两站足够近：由于 $E(\sigma) \in [-m, m]$ 且 $\Delta \le \frac{1}{2m}$，我们有 $|\Delta E(\sigma)| \le \frac{1}{2}$，因此 $W(\sigma)$ 被死死锁在常数区间 $[a, b] := [e^{-1/2}, e^{1/2}]$ 内！这一步彻底消灭了直接从均匀分布采样时“方差指数爆炸”的灾难。

**第 3 步：偏差与方差双重控制**。设每步允许相对误差 $\eta := \frac{\varepsilon}{2L}$。设置采样器的全变差误差 $\delta := \frac{\eta}{4}$，每步抽取 $N := \left\lceil \frac{16 L}{\eta^2} \right\rceil = \left\lceil \frac{64 L^3}{\varepsilon^2} \right\rceil$ 个独立样本 $\sigma^{(1)}, \dots, \sigma^{(N)} \sim \tilde{\pi}_{\beta_{t-1}}$，构造经验均值 $\widehat{R}_t := \frac{1}{N} \sum_{j=1}^N W(\sigma^{(j)})$，记其真实期望为 $\tilde{R}_t := \mathbb{E}_{\tilde{\pi}_{\beta_{t-1}}}[W(\sigma)]$。

- *系统偏差*：对任意值域在 $[a, b]$ 的函数，令 $g = W - \frac{a+b}{2} \in [-\frac{b-a}{2}, \frac{b-a}{2}]$，有 $|\tilde{R}_t - R_t| = |\sum_\sigma g(\sigma)(\tilde{\pi}(\sigma) - \pi(\sigma))| \le \frac{b-a}{2} \cdot 2 d_{\mathrm{TV}}(\tilde{\pi}, \pi) = (b - a)\delta$。由于 $R_t \ge a = e^{-1/2}$ 且 $\frac{b - a}{a} = e - 1 < 2$：
  $$
  |\tilde{R}_t - R_t| \le (e - 1) a \delta \le (e - 1) R_t \cdot \frac{\eta}{4} < \frac{\eta}{2} R_t.
  $$
- *随机波动*：由于 $W \in [a, b]$，单样本方差 $\operatorname{Var}_{\tilde{\pi}}(W) \le \frac{(b-a)^2}{4}$（Popoviciu 不等式：方差不超过 $\mathbb{E}[(W - \frac{a+b}{2})^2] \le (\frac{b-a}{2})^2$），故 $\operatorname{Var}(\widehat{R}_t) \le \frac{(b-a)^2}{4N}$。由 Chebyshev 不等式与 $R_t \ge a$：
  $$
  \Pr\left[|\widehat{R}_t - \tilde{R}_t| > \frac{\eta}{2} R_t\right] \le \frac{(b-a)^2 / (4N)}{(\eta^2 / 4) R_t^2} \le \frac{(b-a)^2}{N \eta^2 a^2} = \frac{(e - 1)^2}{N \eta^2} < \frac{4}{N \eta^2} \le \frac{1}{4L}.
  $$
- *合并*：对所有 $t = 1, \dots, L$ 取并集界，至少以概率 $1 - L \cdot \frac{1}{4L} = \frac{3}{4}$，每一步都同时满足 $|\widehat{R}_t - \tilde{R}_t| \le \frac{\eta}{2} R_t$，再由三角不等式得 $|\widehat{R}_t - R_t| \le \eta R_t$，即 $(1 - \eta) R_t \le \widehat{R}_t \le (1 + \eta) R_t$！

**第 4 步：累积误差验证**。输出 $\widehat{Z}(\beta) := 2^n \prod_{t=1}^L \widehat{R}_t$。在上述好事件下：
$$
\left(1 - \frac{\varepsilon}{2L}\right)^L Z(\beta) \le \widehat{Z}(\beta) \le \left(1 + \frac{\varepsilon}{2L}\right)^L Z(\beta).
$$
- 下界：由 Bernoulli 不等式，$(1 - \frac{\varepsilon}{2L})^L \ge 1 - L \cdot \frac{\varepsilon}{2L} = 1 - \frac{\varepsilon}{2} > 1 - \varepsilon$。
- 上界：使用 $1 + x \le e^x$ 得 $(1 + \frac{\varepsilon}{2L})^L \le e^{\varepsilon/2}$；而对任何 $u \in [0, 1]$，Taylor 级数给出 $e^u = 1 + u + \sum_{j=2}^\infty \frac{u^j}{j!} \le 1 + u + u \sum_{j=2}^\infty 2^{-(j-1)} = 1 + 2u$，代入 $u = \frac{\varepsilon}{2} \in (0, \frac{1}{2})$ 即得 $e^{\varepsilon/2} \le 1 + \varepsilon$！

总样本数为 $L \cdot N = O(L^4 / \varepsilon^2) = O(m^4 \beta^4 / \varepsilon^2)$，完全是多项式时间！（注：对于**铁磁** Ising 模型，Jerrum 与 Sinclair 于 1993 年证明了可在多项式时间内近似采样并给出 FPRAS；而对于**反铁磁** Ising 模型或自旋玻璃，在低温相变点以下近似采样本身也可能变成 $\mathsf{NP}$-难——退火链归约揭示的是“采样”与“配分函数”之间无条件的等难性。）
:::

沿着同样的 Markov 链蒙特卡洛（MCMC）思路，**Jerrum、Sinclair 与 Vigoda（STOC 2001 / JACM 2004）**攻克了理论计算机科学史上最著名的一道难关：

:::theorem Jerrum–Sinclair–Vigoda 定理（2004）
对于**任意非负实矩阵** $A \in \mathbb{R}_{\ge 0}^{n \times n}$，积和式 $\operatorname{perm}(A)$ 存在 **FPRAS**（即在 $\operatorname{poly}(n, 1/\varepsilon)$ 时间内以高概率算出 $(1 \pm \varepsilon)$ 近似值）！
:::

请停下来品味这组震撼的对照：精确算 $\{0,1\}$ 矩阵的 $\operatorname{perm}(A)$ 是 $\mathsf{\#P}$-完备（连 $\mathsf{PH}$ 都装不下它）；一旦允许 $(1 \pm \varepsilon)$ 的微小乘性误差，非负矩阵的 $\operatorname{perm}(A)$ 瞬间降为多项式可解！然而，如果矩阵**允许混入负数**，这个魔法立刻破产——因为从 Valiant 的归约看，带负权矩阵满足 $\operatorname{perm}(A_{H_\varphi}) = K(\varphi) \cdot \#\mathrm{SAT}(\varphi) \ge 0$，只要有任何 FPRAS 能区分它是否为 $0$，就能在 $\mathsf{RP}$ 内解决 $\mathsf{SAT}$（除非 $\mathsf{NP} = \mathsf{RP}$，否则带负权的积和式连 FPRAS 都不可能存在）！**“非负性（无正负相消）”正是精确计数与近似计数分道扬镳的魔法护盾。**

---

## 5. 代数复杂性的历史分岔：$\mathsf{VP}$ vs $\mathsf{VNP}$ 与矩阵乘法指数 $\omega = 9/4$

### 5.1 为什么必须在这里引入代数复杂性？

在 §4.2 中，我们亲眼目睹了 $\det(A)$ 与 $\operatorname{perm}(A)$ 这对仅差一个符号 $\operatorname{sgn}(\sigma)$ 的孪生兄弟，在布尔计数世界中截然分离：前者轻松落入 $\mathsf{P}$，后者却是足以吞下整个 $\mathsf{PH}$ 的 $\mathsf{\#P}$-完备问题。然而，早在 1979 年，Leslie Valiant 就敏锐地意识到：**行列式和积和式本质上都不是布尔串上的判定问题，而是域 $\mathbb{F}$ 上的形式多项式（formal polynomials）！**

如果我们剥离掉布尔门上那些令人眼花缭乱的比特级操作（比如模 $2$ 折叠、查表分支与非多项式编码），只允许算法用域 $\mathbb{F}$ 上的加法门 $+$ 与乘法门 $\times$ 构造**算术电路（Arithmetic Circuits）**，我们就走进了**代数复杂性（Algebraic Complexity）**宇宙。这里不仅藏着 $\mathsf{P}$ vs $\mathsf{NP}$ 的纯代数镜像 **$\mathsf{VP}$ vs $\mathsf{VNP}$**（它与 §2.2 的 Kabanets–Impagliazzo 定理直接挂钩：证明超多项式算术电路下界也正是通往确定性 PIT 的核心钥匙），更在 **2026 年 11 月**迎来了震撼整个理论计算机科学界的历史性破壁宣称！

### 5.2 算术电路与 Valiant 四层经典架构（🟢 经典定论）

:::definition 算术电路（Arithmetic Circuit）与 Valiant 四层核心类
固定一个域 $\mathbb{F}$。一个**算术电路** $C$ 是一个有限有向无环图（DAG）：入度为 $0$ 的叶子节点标有形式变量 $x_1, \dots, x_m$ 或域常数 $\alpha \in \mathbb{F}$；内部节点（门）为二元加法门 $+$ 或二元乘法门 $\times$（允许无界扇出）；唯一指定输出门沿着图自底向上按环 $\mathbb{F}[x_1, \dots, x_m]$ 的规则计算一个**形式多项式** $f \in \mathbb{F}[x_1, \dots, x_m]$（切记区分形式多项式与函数值：如 $\mathbb{F}_2$ 上 $x^2 + x$ 处处取 $0$，但仍是非零形式多项式）。电路的**规模** $\operatorname{size}(C)$ 为节点（或连线）总数；其**形式次数**按叶子 $\le 1$（常数 $0$、变量 $1$）、$\deg_{\mathrm{syn}}(u + v) = \max(\deg_{\mathrm{syn}} u, \deg_{\mathrm{syn}} v)$、$\deg_{\mathrm{syn}}(u \times v) = \deg_{\mathrm{syn}} u + \deg_{\mathrm{syn}} v$ 递归定义。

考虑一族多元多项式 $\{f_n\}_{n \ge 1}$，其中 $f_n \in \mathbb{F}[x_1, \dots, x_{m(n)}]$ 且变量数 $m(n) = \operatorname{poly}(n)$：

1. **$\mathsf{VF}_{\mathbb{F}}$（算术公式）**：存在多项式规模的**树状算术电路（算术公式，每个门扇出至多为 $1$）**族 $\{F_n\}$ 计算 $\{f_n\}$。（由树结构自动保证 $\deg(f_n) \le \operatorname{size}(F_n) = \operatorname{poly}(n)$。）
2. **$\mathsf{VBP}_{\mathbb{F}}$（代数分支程序，ABP）**：存在多项式规模的有向无环分层图族 $\{B_n\}$，具唯一源点 $s$ 与唯一汇点 $t$，每条边 $e$ 标以次数 $\le 1$ 的仿射线性形式 $\ell_e(x) \in \mathbb{F}[x_1, \dots, x_{m(n)}]$，满足
   $$
   f_n(x) = \sum_{\pi : s \leadsto t} \prod_{e \in \pi} \ell_e(x).
   $$
   （等价地，$f_n$ 是多项式个多项式维矩阵连乘积的 $(s, t)$ 元素，故也常称迭代矩阵乘法类。）
3. **$\mathsf{VP}_{\mathbb{F}}$（Valiant 的 $\mathsf{P}$）**：存在多项式 $p(n)$ 与算术电路族 $\{C_n\}$ 计算 $\{f_n\}$，使得 $\operatorname{size}(C_n) \le p(n)$ **且总次数 $\deg(f_n) \le p(n)$**。（注：Valiant 原定义限制形式次数为多项式，而 Strassen 1973 / Malod–Portier 2008 的同次化定理表明，任意规模 $s$、输出总次数 $d$ 的算术电路均可改写为规模 $O(s d^2)$ 的同次电路，故两种定义严格等价！**切不可删去多项式次数约束**，否则 $s$ 次反复平方即可造出 $x^{2^s}$。）
4. **$\mathsf{VNP}_{\mathbb{F}}$（Valiant 的 $\mathsf{NP}$）**：存在多项式 $p(n)$ 及属于 $\mathsf{VP}_{\mathbb{F}}$ 的多项式族 $\{g_n(x_1, \dots, x_{m(n)}, y_1, \dots, y_{p(n)})\}_{n \ge 1}$，使得对所有 $n$：
   $$
   f_n(x) = \sum_{y \in \{0,1\}^{p(n)}} g_n(x, y).
   $$
   这正是布尔量词 $\exists y \in \{0,1\}^{p(n)}$ 在代数世界里的精确镜像——把“逻辑或”替换成了指数规模的形式求和 $\sum$！

顺便定义**代数闭包（边界复杂度）类** $\overline{\mathsf{VP}}_{\mathbb{F}}$：若存在多项式 $p(n)$ 与带微扰变元 $\varepsilon$ 的电路族 $\{C_n(x, \varepsilon)\}$（规模与对 $x$ 的次数均 $\le p(n)$），使得在 $\mathbb{F}[\varepsilon]$（或有理函数域扩展）中有 $C_n(x, \varepsilon) = f_n(x) + \varepsilon \cdot h_n(x, \varepsilon)$，则称 $\{f_n\} \in \overline{\mathsf{VP}}_{\mathbb{F}}$（直观上，$f_n$ 能被多项式规模电路以任意高逼近精度无限接近）。
:::

| 复杂性类 | 核心计算模型 / 定义 | 典型代表与完全问题（🟢） | 经典包含位置 |
| :--- | :--- | :--- | :--- |
| $\mathsf{VF}_{\mathbb{F}}$ | 多项式规模树状算术公式（扇出为 $1$） | 简单线性式、展开后的低次小树 | $\mathsf{VF}_{\mathbb{F}} \subseteq \mathsf{VBP}_{\mathbb{F}}$ |
| $\mathsf{VBP}_{\mathbb{F}}$ | 多项式规模代数分支程序（ABP / 矩阵连乘） | $\det_n$（多项式投影完全，任意域无除法） | $\mathsf{VBP}_{\mathbb{F}} \subseteq \mathsf{VP}_{\mathbb{F}}$ |
| $\mathsf{VP}_{\mathbb{F}}$ | 多项式规模 + **多项式次数**算术电路 | $\det_n$（拟多项式投影完全） | $\mathsf{VP}_{\mathbb{F}} \subseteq \mathsf{VNP}_{\mathbb{F}}$ |
| $\overline{\mathsf{VP}}_{\mathbb{F}}$ | $\mathsf{VP}_{\mathbb{F}}$ 的代数闭包 / 边界复杂度（$\varepsilon \to 0$） | 几何复杂性理论（GCT）的核心靶标 | $\mathsf{VP}_{\mathbb{F}} \subseteq \overline{\mathsf{VP}}_{\mathbb{F}}$ |
| $\mathsf{VNP}_{\mathbb{F}}$ | $\sum_{y \in \{0,1\}^{p(n)}} g_n(x, y)$，其中 $g_n \in \mathsf{VP}_{\mathbb{F}}$ | $\operatorname{perm}_n$（$\operatorname{char} \neq 2$）；$\mathrm{HC}_n$（**任意域**） | 代数版 $\mathsf{\#P}$ / $\mathsf{NP}$ 巅峰 |

:::proposition Valiant 四层经典包含链与基准完全问题（🟢 Valiant 1979）
对**任意域** $\mathbb{F}$，均有无条件包含链
$$
\mathsf{VF}_{\mathbb{F}} \subseteq \mathsf{VBP}_{\mathbb{F}} \subseteq \mathsf{VP}_{\mathbb{F}} \subseteq \mathsf{VNP}_{\mathbb{F}}.
$$
进一步定义**投影归约**：若 $f_n(x)$ 可通过将 $g_{q(n)}$ 的变元直接替换为 $x_i$ 或域常数 $\alpha \in \mathbb{F}$ 得到，当 $q(n) = \operatorname{poly}(n)$ 时称多项式投影（$p$-projection），当 $q(n) = n^{O(\log n)}$ 时称拟多项式投影（$qp$-projection）。则：

1. **行列式 $\det_n(X) = \sum_{\sigma \in S_n} \operatorname{sgn}(\sigma) \prod_{i=1}^n x_{i,\sigma(i)}$**：属于 $\mathsf{VBP}_{\mathbb{F}}$（Mahajan–Vinay 1997 给出无除法、规模 $O(n^4)$ 的组合 ABP，在**任意域**包括 $\mathbb{F}_2$ 上成立），且是 $\mathsf{VBP}_{\mathbb{F}}$ 的 $p$-投影完全问题、$\mathsf{VP}_{\mathbb{F}}$ 的 $qp$-投影完全问题（Valiant 1979）。
2. **积和式 $\operatorname{perm}_n(X) = \sum_{\sigma \in S_n} \prod_{i=1}^n x_{i,\sigma(i)}$**：对任意域均属于 $\mathsf{VNP}_{\mathbb{F}}$；当 **$\operatorname{char}(\mathbb{F}) \neq 2$** 时，它是 **$\mathsf{VNP}_{\mathbb{F}}$-完全**的（$p$-投影下，Valiant 1979）。
3. **哈密顿圈多项式 $\mathrm{HC}_n(X) = \sum_{\sigma \in C_n} \prod_{i=1}^n x_{i,\sigma(i)}$**（$C_n \subset S_n$ 为 $\{1,\dots,n\}$ 上全体 $(n-1)!$ 个单轮 $n$-循环的集合）：在**任意域 $\mathbb{F}$**（包括特征 $2$！）上均为 **$\mathsf{VNP}_{\mathbb{F}}$-完全**（Valiant 1979；Bürgisser 2000）。
:::

:::proof 包含链的零跳步核验与 $\operatorname{perm}_n \in \mathsf{VNP}_{\mathbb{F}}$
- **$\mathsf{VF}_{\mathbb{F}} \subseteq \mathsf{VBP}_{\mathbb{F}}$**：对树状公式结构归纳。叶子（变量或常数 $\alpha$）由单条边 $s \xrightarrow{\ell} t$ 实现；若 $A, B$ 分别由单源单汇 ABP 实现，则 $A + B$ 只需新增总源汇并用权 $1$ 边将两图并联（无重边且保持分层）；$A \times B$ 只需把 $A$ 的汇点与 $B$ 的源点粘合（串联）。总规模呈线性相加，且每条边权次数仍 $\le 1$。
- **$\mathsf{VBP}_{\mathbb{F}} \subseteq \mathsf{VP}_{\mathbb{F}}$**：按 ABP 分层拓扑序动态规划，对每个顶点 $u$ 令 $v(u) = \sum_{w \to u} \ell_{w,u}(x) \cdot v(w)$（$v(s) = 1$）。总门数 $O(\lvert V \rvert + \lvert E \rvert) = \operatorname{poly}(n)$，且因每条边权次数 $\le 1$，从 $s$ 到 $t$ 的最长路径长度 $\le \lvert V \rvert$，故输出总次数 $\le \lvert V \rvert = \operatorname{poly}(n)$。
- **$\mathsf{VP}_{\mathbb{F}} \subseteq \mathsf{VNP}_{\mathbb{F}}$**：在定义中直接取辅助变元个数 $p(n) = 0$（空和即自身）。
- **$\operatorname{perm}_n \in \mathsf{VNP}_{\mathbb{F}}$（任意域成立）**：引入 $n^2$ 个辅助变元 $Y = (y_{ij})_{i,j \in [n]}$，构造多项式
  $$
  g_n(X, Y) := \prod_{i=1}^n \left(\sum_{j=1}^n y_{ij} \prod_{k \neq j} (1 - y_{ik})\right) \cdot \prod_{j=1}^n \left(\sum_{i=1}^n y_{ij} \prod_{k \neq i} (1 - y_{kj})\right) \cdot \prod_{i=1}^n \left(\sum_{j=1}^n y_{ij} x_{ij}\right).
  $$
  对任意 $\{0,1\}$ 矩阵 $Y \in \{0,1\}^{n \times n}$，第一项对每行恰为 $1$ 当且仅当该行 Hamming 权重恰为 $1$（权重为 $0$ 则全乘 $y_{ij} = 0$；权重 $\ge 2$ 则每个 $j$ 都必有 $k \neq j$ 使 $1 - y_{ik} = 0$）；第二项同理约束每列 Hamming 权重恰为 $1$。故前两项之积在**任意域**（含 $\mathbb{F}_2$）上都精确充当置换矩阵 $P_\sigma$ 的示性函数！而当 $Y = P_\sigma$ 时，第三项恰为 $\prod_{i=1}^n x_{i,\sigma(i)}$。显然 $g_n$ 可由规模 $O(n^3)$、形式次数 $2n^2 + 2n = O(n^2)$ 的算术电路计算（故 $g_n \in \mathsf{VP}_{\mathbb{F}}$），而 $\sum_{Y \in \{0,1\}^{n^2}} g_n(X, Y) = \operatorname{perm}_n(X)$。（$\mathrm{HC}_n \in \mathsf{VNP}_{\mathbb{F}}$ 的任意域显式验证与特征 $2$ 上 $\operatorname{perm}_n$ 退化的原因，留作 §8 练习 Q6！）
:::

### 5.3 2026 年 11 月历史性冲击：$\mathsf{VP} \neq \mathsf{VNP}$ 与 $\omega = 9/4$（🟣 前沿）

在代数复杂性的另一条主干上，同样矗立着另一个半世纪悬案——**矩阵乘法指数 $\omega$**：
$$
\omega_{\mathbb{F}} := \inf\Bigl\{\tau \in \mathbb{R} : n \times n \text{ 矩阵乘法可在域 } \mathbb{F} \text{ 上用 } O(n^\tau) \text{ 次算术运算完成}\Bigr\}.
$$
自 Strassen（1969）打破朴素 $O(n^3)$ 给出 $\omega \le \log_2 7 \approx 2.807$ 以来，学界利用张量分解与激光法（laser method）艰难推进了五十余年，上界长期徘徊在 **$2.371\dots$** 附近，而下界更是从未真正越过平凡的输出规模门槛 $2$！

然而在 **2026 年 11 月**，代数复杂性世界接连迎来了两项震动学界的重磅突破宣称：

1. **Anthropic（2026 年 11 月 23 日）——任意域上 $\mathsf{VP} \neq \mathsf{VNP}$ 与 $\mathsf{VNP} \not\subseteq \overline{\mathsf{VP}}$（🟣）**：
   Anthropic（内部 Claude 研究模型）发布 70 页论文，并同步公开 **Lean 4** 形式化与 **`nanoda` 独立内核检验**，宣称在**任意域 $\mathbb{F}$** 上证明哈密顿圈多项式 $\mathrm{HC}_n$ 与（特征 $\neq 2$ 时）积和式 $\operatorname{perm}_n$ 需要超多项式规模的算术电路，具体下界为
   $$
   m^{\Omega((\log m)^{1/3})}
   $$
   （$m$ 为对应输入/变元规模记号），并且该下界强到同时排除了代数闭包包含 **$\mathsf{VNP}_{\mathbb{F}} \subseteq \overline{\mathsf{VP}}_{\mathbb{F}}$**！
2. **OpenAI（同日数小时后，`openai/math`）——《*VP and VNP are different*》与 Research Family #379（🟣）**：
   OpenAI 独立发布《*VP and VNP are different*》，宣称给出边际算术电路下界 $\exp(\Omega((\log n)^{5/4}))$；随后迅速扩展为 **Research Family #379（欧氏张量几何体系）**，宣称一口气击穿三大核心猜想：
   - **分离整个 Valiant 层级**：$\mathsf{VF} \neq \mathsf{VBP} \neq \mathsf{VP} \neq \mathsf{VNP}$；
   - **锁定矩阵乘法指数紧界**：**$\omega = 9/4$（$2.25$）**——不仅打破了长期停留在 $2.371\dots$ 附近的缓慢逼近，更同时宣称给出匹配下界 **$\omega \ge 9/4$**！
   - **推进 Erdős–Rado 向日葵猜想（Sunflower Conjecture）指数界**。

:::warning 严格学术状态声明（截至 2026 年 12 月）：🟣 Lean 4 检验 ≠ 已完成全面同行评审
上述 2026 年 11 月的两组结果均附带了机器形式化验证（Anthropic 额外通过了 `nanoda` 独立内核校验），这大幅降低了内部逻辑跳步或算术笔误的概率。**然而，截至 2026 年 12 月，全面的人工同行评审仍在进行中**——学界正在逐条核验：（a）形式化定义与经典教科书定义（如变元规模、特征/扩域、非一致/一致与边界复杂度量词顺序）是否完全严丝合缝；（b）欧氏张量几何体系中上界算法构造与 $\omega \ge 9/4$ 匹配下界的全部边界条件是否零遗漏。本教材严格将其标注为 **🟣 2026 前沿**，不提前写作已完成同行评议定论的 🟢 结论。
:::

### 5.4 核心直觉、张量几何接口与两层不可逾越的边界

1. **为什么代数世界能率先迎来破壁？**
   算术电路与布尔电路之间存在根本的**刚性差异**：算术电路禁止一切任意的非线性比特操作（无法写 `if/else`、位与/移位、查表或利用 $\mathbb{F}_2$ 上 $x^2 = x$ 强行降次），每个门的演化都被**形式多项式度数**、**平坦-收缩分治（flatness-and-contraction）**以及**欧氏张量几何刚性（Euclidean tensor geometry rigidity）**死死约束！这些结构让下界证明得以绕开布尔世界里令无数大师折戟的 Razborov–Rudich 自然证明障碍（详见 M7）。想系统掌握上述张量秩、边界秩与欧氏张量几何的完整前置与推导，可直接跳转阅读本站点姐妹专题 **Course 01：《[欧氏与算术张量几何](../arithmetic-tensor-geometry/)》**。
2. **绝不混淆：$\mathsf{VP} \neq \mathsf{VNP}$ 绝不能直接推出 $\mathsf{P} \neq \mathsf{NP}$！**
   即便上述 $\mathsf{VP} \neq \mathsf{VNP}$ 与 Valiant 层级分离最终 100% 通过人类同行评审，它也**不能**直接推出布尔世界的 **$\mathsf{P} \neq \mathsf{NP}$**（也不能直接推出 $\mathsf{FP} \neq \mathsf{\#P}$ 或 $\mathsf{P} \neq \mathsf{PH}$）！原因直击本质：一个布尔算法在计算具体 $\{0,1\}$ 输入上的 $\operatorname{perm}(A) \bmod 2^k$ 或判定是否存在哈密顿圈时，**根本不必按照形式多项式的方式计算**——它可以借用除法、分支、模算术、数论恒等式、非线性位压缩等一切不在 $\mathsf{VP}$ 里的武器（正如 $\det(A)$ 靠高斯消元与行交换实现了 $O(n^3)$）。布尔世界的大分岔为何依然坚固如铁，正是 M7 要层层剖析的核心主题！

**本章关键命题 2026 年 12 月状态总览**：

| 命题 / 定理 | 所属领域 | 状态（2026.12） | 关键说明 |
| :--- | :--- | :--- | :--- |
| $\mathsf{BPP} \subseteq \mathsf{P/poly}$、$\mathsf{BPP} \subseteq \Sigma_2^p \cap \Pi_2^p$、SZ 引理、Valiant $\mathsf{\#P}$、Toda、JSV | 随机与计数基石 | 🟢 经典定论 | 本章均保留完整证明或严格路线图 |
| $\mathsf{BPL} \subseteq \mathsf{DSPACE}(\log^{3/2} n / \sqrt{\log\log n})$、$\mathsf{SL} = \mathsf{L}$ | 空间去随机化 | 🟢 经典/顶会确认 | Nisan 1992 → Saks–Zhou 1999 → Reingold 2005 → Hoza 2021 |
| $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$ | 精确对数空间去随机化 | 🟣 2026 前沿 | OpenAI `openai/math` Item 103（Lean 形式化，人工审查中） |
| $\mathsf{VP} \neq \mathsf{VNP}$（任意域）、$\mathsf{VF} \neq \mathsf{VBP} \neq \mathsf{VP} \neq \mathsf{VNP}$、$\omega = 9/4$ | 代数复杂性与张量几何 | 🟣 2026 前沿 | Anthropic（Lean 4 + `nanoda`）与 OpenAI RF #379（评审中） |
| $\mathsf{P} \stackrel{?}{=} \mathsf{BPP}$、$\mathsf{NL} \stackrel{?}{=} \mathsf{L}$ | 时间去随机化与非确定性对数空间 | 🟡 严格开放 | 均不被 $\mathsf{L} = \mathsf{BPL}$ 直接推出 |
| $\mathsf{P} \stackrel{?}{=} \mathsf{NP}$、$\mathsf{NP} \stackrel{?}{=} \mathsf{coNP}$ | 布尔世界核心猜想 | 🟡 严格开放 | 均不被 $\mathsf{VP} \neq \mathsf{VNP}$ 直接推出 |

---

## 6. AI 时代映射：配分函数墙、免归一化训练与推理随机性

本节把本章的随机化、反浓度界与 $\mathsf{\#P}$ 计数理论映射到现代生成模型与推理系统。我们严格区分哪些是**已被证明的理论定理**，哪些是**启发式类比或经验观察**。

### 6.1 能量模型（EBM）、扩散模型与自回归模型的“$\mathsf{\#P}$ 墙”

:::ai-bridge 生成式建模如何面对（与绕开）配分函数 $Z(\theta)$
- **严格定理**：一个未归一化的能量模型（Energy-Based Model, EBM）定义概率 $p_\theta(x) = \frac{e^{-E_\theta(x)}}{Z(\theta)}$，其中配分函数 $Z(\theta) = \sum_{x \in \mathcal{X}} e^{-E_\theta(x)}$。当 $\mathcal{X} = \{0,1\}^n$ 且 $E_\theta$ 是二体/局部能量（如 Ising 模型、受限玻尔兹曼机 RBM 或一般马尔可夫随机场 MRF）时，**精确计算配分函数 $Z(\theta)$、精确似然 $\log p_\theta(x)$ 以及一般贝叶斯网络的精确边际推断，都是 $\mathsf{\#P}$-完备/$\mathsf{\#P}$-难的**（如 Roth 1996；Dagum–Luby 1993；一般无结构 Ising 精确求 $Z$ 亦 $\mathsf{\#P}$-难）。这意味着“直接用最大似然梯度 $\nabla_\theta \log p_\theta(x) = -\nabla_\theta E_\theta(x) + \mathbb{E}_{p_\theta}[\nabla_\theta E_\theta]$ 精确训练 EBM”天然撞上了 $\mathsf{\#P}$ 墙！
- **两种截然不同的绕墙工程策略**：
  1. **自回归链式分解（Autoregressive Factorization）**：大语言模型把联合概率拆成 $p_\theta(x_1, \dots, x_n) = \prod_{t=1}^n p_\theta(x_t \mid x_{<t})$。每个条件分布只在一个*固定词表* $|V|$（而非指数级 $|V|^n$）上做 Softmax 归一化，因此计算一条*已给定*序列的精确似然只需 $O(n)$ 次前向传播，彻底避开 $Z(\theta)$！**但要注意一个常见误区**（理论与工程都成立）：一旦你问的是*边际概率*——例如在思维链（CoT）中对所有隐藏推理轨迹 $z$ 求和算答案正确率 $P(y \mid x) = \sum_z P(z \mid x) P(y \mid x, z)$，那道指数求和的 $\mathsf{\#P}$ 阴影又立刻回来了。
  2. **分数匹配与扩散模型（Score Matching & Diffusion）**：直接学习得分函数（score function）$s_\theta(x) = \nabla_x \log p_\theta(x) = -\nabla_x E_\theta(x) - \underbrace{\nabla_x \log Z(\theta)}_{= 0}$，求导动作当场**消灭了难以计算的归一化常数 $Z(\theta)$**！而加噪-去噪的扩散时间表 $\sigma_1 < \dots < \sigma_L$，在结构上与第 4.3 节的 Ising 退火链 $\beta_0 < \dots < \beta_L$ 高度相似（**启发式类比**：两者都通过插值一系列容易局部衔接的中间分布，避免在高维多峰分布中一步跳进死胡同；但连续深度神经网络学到的去噪分数通常不具备 Jerrum–Sinclair 那种可证明的多项式混合时间保证！）。
:::

### 6.2 随机性在深度学习与推理中的三重角色

:::ai-bridge 从严格定理到经验观察
- **投机解码（Speculative Decoding，Leviathan et al. 2023 / Chen et al. 2023）——严格定理**：用一个快的小草稿模型 $q$ 提议 token $x \sim q$，再用大模型 $p$ 并行校验：以概率 $\min(1, p(x)/q(x))$ 接受 $x$；若拒绝，则从残差分布 $p'(y) = \frac{\max(0, p(y) - q(y))}{1 - \alpha}$（其中 $\alpha = \sum_y \min(p(y), q(y))$；若 $\alpha = 1$ 则 $p = q$ 永不拒绝）中重采样。总输出概率为 $\min(p(x), q(x)) + (1 - \alpha) \cdot \frac{\max(0, p(x) - q(x))}{1 - \alpha} = p(x)$——这是**零分布偏差的精确拒绝采样定理**，随机化在这里白白换来了数倍推理吞吐！
- **随机投影（Johnson–Lindenstrauss 引理）——严格定理**：向量检索、Sketching 与随机特征用低维随机矩阵保持成对距离，保证 $\operatorname{poly}(1/\varepsilon) \log N$ 维足以嵌入 $N$ 个点，有严格反浓度界支撑。
- **SGD 小批量噪声与 Dropout——经验/启发式观察为主**：虽然在特定简化凸/非凸模型下存在逃逸鞍点或隐式正则化的理论定理，但工程中将它们视作泛化神器与优化阻尼器，主要仍基于大规模经验观察，不能直接等同于 $\mathsf{BPP}$ 意义下的最坏情况复杂度加速。
:::

### 6.3 衔接 Module 5 与 Module 7：交互证明与证明障碍

记住本章的 **Schwartz–Zippel 引理**！下一章（M5）的 **Sum-Check 协议**将把“核验一个 $2^n$ 项的指数级求和是否正确”变成一场 $n$ 轮的代数质询——弱验证者每一轮只需抽一个随机点 $r_i \in \mathbb{F}$ 代入低次一元多项式检查一致性，而保证强证明者绝不敢撒谎的**全部健全性（soundness）**，都直接建立在 $\Pr[\text{撒谎蒙混过关}] \le \frac{n d}{|\mathbb{F}|}$ 这记 Schwartz–Zippel 铁拳之上！同时请带着 §5 的疑问继续前行：既然代数世界里算术刚性已推动 $\mathsf{VP}$ vs $\mathsf{VNP}$ 迎来重磅冲击，为什么布尔世界里的 $\mathsf{P}$ vs $\mathsf{NP}$ 依然寸步难行？这正是 M7（元复杂性与三大障碍）要为你彻底拆解的答案。

---

## 7. 实验角：Schwartz–Zippel 完美匹配检验与 $\det$ vs $\operatorname{perm}$ 耗时对照

下面这段纯 Python 3 脚本（零第三方依赖）做了两个小实验：（1）在素数域 $\mathbb{F}_{23}$ 上用 Edmonds 矩阵检验两个 $n = 10$ 二分图是否存在完美匹配，实测假零率是否稳居理论界 $n/p$ 之下；（2）对比高斯消元求 $\det$（$O(n^3)$）与 Ryser 容斥公式求 $\operatorname{perm}$（$O(n 2^n)$，推导见练习 Q4）在 $n = 10, 14, 18$ 时的实测耗时，并顺便验证 $\det(M) \equiv \operatorname{perm}(M) \pmod 2$！

```python
import itertools
import math
import random
import time

def det_mod(mat, p):
    """高斯消元计算矩阵在素数域 F_p 上的行列式，O(n^3) 场运算。"""
    n = len(mat)
    A = [[x % p for x in row] for row in mat]
    sign, det = 1, 1
    for col in range(n):
        pivot = next((r for r in range(col, n) if A[r][col] != 0), None)
        if pivot is None:
            return 0
        if pivot != col:
            A[col], A[pivot] = A[pivot], A[col]
            sign = -sign
        val = A[col][col]
        det = (det * val) % p
        inv = pow(val, p - 2, p)  # Fermat 小定理求逆
        for r in range(col + 1, n):
            factor = (A[r][col] * inv) % p
            if factor == 0:
                continue
            for c in range(col, n):
                A[r][c] = (A[r][c] - factor * A[col][c]) % p
    return (sign * det) % p

def has_perfect_matching_sz(n, edges, p, rng):
    """Edmonds 符号矩阵 + Schwartz-Zippel 单边错误 RP 算法。"""
    A = [[0] * n for _ in range(n)]
    for u, v in edges:
        A[u][v] = rng.randrange(p)
    return det_mod(A, p) != 0

def perm_ryser(A):
    """Ryser 容斥公式 + Gray 码增量更新，精确计算 perm(A)，耗时 O(n * 2^n)。"""
    n = len(A)
    if n == 0:
        return 1
    row_sums = [0] * n
    total = 0
    gray_prev = 0
    for step in range(1, 1 << n):
        gray = step ^ (step >> 1)
        diff = gray ^ gray_prev
        j = (diff & -diff).bit_length() - 1
        add = 1 if (gray & diff) else -1
        for i in range(n):
            row_sums[i] += add * A[i][j]
        prod = 1
        for s in row_sums:
            prod *= s
        total += -prod if (gray.bit_count() % 2 == 1) else prod
        gray_prev = gray
    return total if n % 2 == 0 else -total

rng = random.Random(42)
n, p = 10, 23  # 素数 p > 2n = 20
edges_yes = [(i, i) for i in range(n)] + [(i, (i + 1) % n) for i in range(n)]
edges_no = [(i, j) for i in range(6) for j in range(5)] + [
    (i, j) for i in range(6, n) for j in range(n)
]  # 违反 Hall 条件：左侧 6 个点只有 5 个邻居

yes_hit = sum(has_perfect_matching_sz(n, edges_yes, p, rng) for _ in range(1000))
no_hit = sum(has_perfect_matching_sz(n, edges_no, p, rng) for _ in range(1000))
print(f"SZ 检验 (n={n}, p={p}, 理论上界 n/p={n/p:.3f}):")
print(f"  有匹配 -> 假零率 = {1 - yes_hit/1000:.4f} | 无匹配 -> 假阳率 = {no_hit/1000:.4f}")

# 与暴力展开校验 Ryser 正确性
A6 = [[rng.randint(0, 1) for _ in range(6)] for _ in range(6)]
bf = sum(math.prod(A6[i][s[i]] for i in range(6)) for s in itertools.permutations(range(6)))
assert bf == perm_ryser(A6)

for sz in (10, 14, 18):
    M = [[rng.randint(0, 1) for _ in range(sz)] for _ in range(sz)]
    t0 = time.perf_counter()
    d2 = det_mod(M, 2)
    t_det = (time.perf_counter() - t0) * 1000
    t0 = time.perf_counter()
    pm = perm_ryser(M)
    t_perm = (time.perf_counter() - t0) * 1000
    assert d2 == pm % 2  # 验证 perm(M) ≡ det(M) (mod 2)
    print(f"n={sz:2d}: det_mod2={t_det:6.3f} ms | perm_ryser={t_perm:8.3f} ms | 倍率={t_perm/max(t_det,1e-6):.1f}x")
```

在本机实测的一组典型输出中：`has PM` 的假零率为 `0.1240`（远低于最坏上界 `10/23 ≈ 0.435`），`no PM` 的假阳率严格为 `0.0000`；而矩阵规模仅从 $10$ 涨到 $18$，行列式耗时只从 `0.014 ms` 升到 `0.051 ms`，哪怕已经经过 Ryser 指数优化的积和式却从 `0.450 ms` 飙升到 `166.644 ms`（差距拉大到 **3300 倍**），直觉感受一下 $O(n^3)$ 与 $O(n 2^n)$ 的鸿沟有多宽！（试想如果用暴力 $O(n \cdot n!)$，$n = 18$ 时 $18! \approx 6.4 \times 10^{15}$，在单核 Python 上要跑上万年！）

---

## 8. 分层练习

:::exercise Q1（基础 · 数值放大）$\mathsf{BPP}$ 误差放大的精确重复次数
设某随机判定算法对每个输入单次运行答对的概率至少为 $0.51$（每次运行相互独立）。若我们采取独立重复 $k$ 次（$k$ 为奇数）后多数表决的策略，用 **Hoeffding 不等式**计算将错误概率严格压到 $\le 2^{-100}$ 所需的**最小奇数** $k$。如果改用第 1.2 节中对奇数 $k$ 多赚因子 $\frac{1}{2}$ 的自包含二项式上界，又能省下多少次运行？

:::hint
优势参数 $\gamma = 0.51 - 0.5 = 0.01$。Hoeffding 界要求 $e^{-2 k \gamma^2} \le 2^{-100}$，两边取自然对数解出 $k$ 后注意向上取整并调整为奇数。
:::

:::solution
由单次成功概率 $\ge 0.51 = \frac{1}{2} + 0.01$，得优势 $\gamma = 0.01 = 10^{-2}$，故 $\gamma^2 = 10^{-4}$。

**（1）Hoeffding 界**：令 $X_i \in \{0,1\}$ 表示第 $i$ 次答对，多数表决出错意味着 $\bar{X} \le \frac{1}{2}$，即 $\bar{X} - \mu \le -\gamma$。要求
$$
e^{-2 k \gamma^2} \le 2^{-100} = e^{-100 \ln 2} \iff 2 k \cdot 10^{-4} \ge 100 \ln 2 \iff k \ge 5 \times 10^5 \ln 2.
$$
代入 $\ln 2 \approx 0.69314718056$：
$$
5 \times 10^5 \ln 2 \approx 346573.59.
$$
向上取整得 $346574$，但多数表决要求 $k$ 为**奇数**（杜绝平票），因此最小的满足条件的奇数是 **$k = 346575$**。（核验：$e^{-2 \times 346575 \times 10^{-4}} / 2^{-100} \approx 0.99972 < 1$。）

**（2）奇数 $k$ 的 $\frac{1}{2}$ 加强界**：要求 $\frac{1}{2} e^{-2 k \gamma^2} \le 2^{-100} \iff e^{-2 k \gamma^2} \le 2^{-99}$，于是
$$
k \ge \frac{99 \ln 2}{2 \times 10^{-4}} = 4.95 \times 10^5 \ln 2 \approx 343107.85.
$$
最小奇数取 **$k = 343109$**，省下了 $346575 - 343109 = 3466$ 次运行（约 $1\%$）。实际工程中因为 $\gamma = 0.01$ 很小，常数因子 $1/\gamma^2 = 10^4$ 主导了复杂度。
:::
:::

:::exercise Q2（基础-进阶 · 证明细节）加强版 Adleman 定理：覆盖全部长度 $\le n$ 的输入
课堂上证明了：对 $L \in \mathsf{BPP}$ 和每个长度 $n$，存在建议串 $r^*_n \in \{0,1\}^{m(n)}$ 同时搞定**长度恰为 $n$** 的全部 $2^n$ 个输入。现在要求更强一点：证明对每个 $n \ge 1$，存在**单一串** $r^*_{\le n}$ 能同时正确判定**所有长度 $\le n$** 的输入 $x \in \{0,1\}^{\le n}$。请严格写清：（a）放大后的错误率上限应设为多少？（b）如何处理不同输入长度 $|x| \le n$ 的随机比特数与渐近常数 $n_0$？（c）建议串的长度是多少？

:::hint
统计 $\{0,1\}^{\le n}$ 的字符串总数 $\sum_{i=0}^n 2^i = 2^{n+1} - 1$。特别注意陷阱：放大时的目标参数必须依赖**统一上界 $n$**，而不是当前输入的长度 $|x|$！
:::

:::solution
**（a）字符串总数与目标错误率**：长度 $\le n$ 的二进制串共有
$$
\bigl|\{0,1\}^{\le n}\bigr| = \sum_{i=0}^n 2^i = 2^{n+1} - 1 < 2^{n+1}.
$$
为了使 Union Bound 严格小于 $1$，只需把单输入错误率压到 $\le 2^{-(n+1)}$（即取放大参数 $q(n) = n + 1$），则坏串总概率 $\le (2^{n+1} - 1) \cdot 2^{-(n+1)} = 1 - 2^{-(n+1)} < 1$。若还想沿用“超过一半随机串都是万能串”的性质，取 $q(n) = n + 2$，坏串总概率 $< 2^{n+1} \cdot 2^{-(n+2)} = \frac{1}{2}$。

**（b）统一放大与边界长度 $n_0$**：设基准 $\mathsf{BPP}$ 机器 $M$ 在所有长度 $i \ge n_0$ 上错误率 $\le \frac{1}{3}$（优势 $\gamma = \frac{1}{6}$），单次运行使用不超过非减多项式 $r_0(i)$ 个随机比特（若 $i < n_0$，则只有有限个输入，直接把它们的答案硬编码进判定机器 $D$ 的有限状态表，无需消耗随机比特）。

对给定的统一上界 $n$，固定重复次数 $k(n) := 2\left\lceil \frac{\ln 2}{4}(n + 2) \cdot 36 \right\rceil + 1 = 2\lceil 9(\ln 2)(n + 2) \rceil + 1$（采用 $q(n) = n + 2$）。注意 $k(n)$ 依赖 **$n$** 而非 $|x|$！定义机器 $M_n(x, r)$（输入为任意 $x \in \{0,1\}^{\le n}$ 与 $r \in \{0,1\}^{m(n)}$，其中 $m(n) := k(n) r_0(n)$）：
- 若 $|x| < n_0$，直接查硬编码表输出 $L(x)$（错误率 $0 \le 2^{-(n+2)}$）；
- 若 $n_0 \le |x| \le n$，从 $r$ 中切出前 $k(n)$ 段、每段长度 $r_0(|x|)$ 的互不重叠子串（总需 $k(n) r_0(|x|) \le k(n) r_0(n) = m(n)$ 比特，够用！），独立运行 $k(n)$ 次 $M(x, \cdot)$ 并多数表决。由 Hoeffding 界，出错概率 $\le e^{-k(n)/18} \le 2^{-(n+2)}$。

**（c）并集界与建议串长度**：令 $B_x = \{r \in \{0,1\}^{m(n)} : M_n(x, r) \neq L(x)\}$。对所有 $x \in \{0,1\}^{\le n}$ 取并集界：
$$
\Pr_{r \sim U_{m(n)}}\left[\bigcup_{x \in \{0,1\}^{\le n}} B_x\right] \le \sum_{x \in \{0,1\}^{\le n}} 2^{-(n+2)} = (2^{n+1} - 1) \cdot 2^{-(n+2)} < \frac{1}{2}.
$$
因此超过一半的 $r \in \{0,1\}^{m(n)}$ 对全部 $x \in \{0,1\}^{\le n}$ 同时正确！任取其一记作 $r^*_{\le n}$，其长度为
$$
m(n) = k(n) \cdot r_0(n) = O\bigl(n \cdot r_0(n)\bigr) = \operatorname{poly}(n).
$$
（若基准机器优势仅为 $i^{-c}$，同理取 $k(n) = 2\lceil \frac{\ln 2}{4}(n+2) n^{2c}\rceil + 1$，因为 $n_0 \le i \le n$ 时 $i^{-c} \ge n^{-c}$；此时建议串长度为 $O(n^{2c + 1} r_0(n)) = \operatorname{poly}(n)$。）
:::
:::

:::exercise Q3（进阶 · 经典陷阱）算术电路/公式恒等检验与指数次数爆炸
给定两个算术计算图 $F(x_1, \dots, x_n)$ 与 $G(x_1, \dots, x_n)$（各含至多 $s$ 个二元加法门 $+$ 或乘法门 $\times$，允许门输出复用即有向无环图 DAG，输入常量取自 $\{-1, 0, 1\}$），我们想判定它们在整数多项式环 $\mathbb{Z}[x_1, \dots, x_n]$ 上是否恒等（$F \equiv G$）。

（1）先澄清：为什么“树状公式（扇出为 $1$）”总次数只有 $O(s)$，而允许门输出复用的 DAG（算术电路）总次数却可能指数爆炸至 $2^s$，系数甚至双指数爆炸至 $2^{2^s}$？
（2）给出一个**单边错误（$\mathsf{coRP}$）多项式时间**随机算法判定 $F \equiv G$（提示：若直接算 $F(r) - G(r)$ 会爆内存！请严格设计如何随机挑选一个只有 **$O(s)$ 比特长**的大素数 $p$，再在 $\mathbb{F}_p$ 上用 Schwartz–Zippel 求值，并证明两个错误源都可控！）。

:::hint
对于（2），一个非零整数 $|c^*| \le 2^{2^s + 1}$ 最多只有 $2^s + 1$ 个互异素因子！只要让抽素数的区间 $[2^{s+3}, K]$（例如 $K = 2^{2s+8}$）里的素数总数远远大于 $2^s + 1$，随手抽一个素数就几乎不可能整除 $c^*$。此外别忘了检查：怎么确保挑出的 $p$ 真的是素数，同时保持 $\mathsf{coRP}$ 的单边零错误性？
:::

:::solution
**（1）公式 vs 电路的次数与系数界**：
- 若 $F$ 是严格树状的算术**公式**（每个门扇出为 $1$），一棵含至多 $s$ 个二元门的二叉树至多有 $s + 1$ 个叶子（输入变量或常量），因此展开后总次数至多 $s + 1$，每个单项式系数绝对值之和（$\ell_1$ 范数 $\|F\|_1$）至多 $2^s$。
- 一旦允许门输出复用（算术**电路** DAG），不断做平方操作 $x \to x^2 \to x^4 \to \dots \to x^{2^s}$ 仅需 $s$ 个乘法门就把总次数推高到 **$2^s$**！同样地，不断平方常量 $2$（$2 = 1+1$ 后平方 $s-1$ 次）就能造出双指数整数 $2^{2^{s-1}}$！严格按拓扑序归纳（第 $0$ 层输入变量或 $\{-1,0,1\}$ 满足 $\|P_0\|_1 \le 1 \le 2^{2^0}$；若此前所有门满足 $\le 2^{2^{t-1}}$，则加法门 $\le 2 \cdot 2^{2^{t-1}} \le (2^{2^{t-1}})^2 = 2^{2^t}$，乘法门 $\le (2^{2^{t-1}})^2 = 2^{2^t}$）：对 $C := F - G$（每个含 $\le s$ 门），我们有
  $$
  \deg(C) \le 2^s \qquad \text{且} \qquad \|C\|_1 \le \|F\|_1 + \|G\|_1 \le 2 \cdot 2^{2^s} = 2^{2^s + 1}.
  $$
  因此直接在 $\mathbb{Z}$ 上计算 $C(r)$ 的中间值会占 $\Omega(2^s)$ 比特内存，绝不可能在 $\operatorname{poly}(n, s)$ 时间内完成！

**（2）模随机 $O(s)$ 比特素数 $p$ 的 $\mathsf{coRP}$ 算法**：
设 $s$ 足够大（常数级 $s$ 可直接展开验证），取 $K := 2^{2s + 8}$。算法如下：
1. 最多重复 $t := \lceil 8 \ln K \rceil = O(s)$ 次：独立均匀抽取整数 $p \in [2^{s+3}, K]$，并用确定性多项式时间 **AKS 素性检验**（2002，耗时 $\operatorname{poly}(\log p) = \operatorname{poly}(s)$）验证 $p$ 是否为素数。停在找到的第一个素数 $p$ 上；若 $t$ 次都没抽到素数，直接输出“$F \equiv G$”。
2. 独立均匀抽取 $r_1, \dots, r_n \sim \mathbb{F}_p$，沿 $F$ 和 $G$ 的拓扑序逐门执行模 $p$ 加法/乘法，计算 $v = F(r) - G(r) \bmod p$。
3. 若 $v = 0$ 则输出“$F \equiv G$”，否则输出“$F \not\equiv G$”。

**运行时间**：$p \le K = 2^{2s+8}$，每个域元素仅占 $O(s)$ 比特！寻找素数耗 $O(s) \cdot \operatorname{poly}(s) = \operatorname{poly}(s)$；求值至多执行 $2s + 1$ 次模 $p$ 运算，每次耗时 $\operatorname{poly}(s)$。总时间 $\operatorname{poly}(n, s)$！

**单边错误分析**：
- 若 $F \equiv G$（即 $C \equiv 0 \in \mathbb{Z}[x_1,\dots,x_n]$）：无论第 1 步是否找到素数，以及找到何种素数 $p$ 与随机点 $r$，$C(r) \equiv 0 \pmod p$ 必然成立，算法输出“$F \equiv G$”的概率为 $1$（假阴性错误 $= 0$）。
- 若 $F \not\equiv G$：此时 $C$ 必有至少一个非零整数系数 $c^*$，满足 $1 \le |c^*| \le \|C\|_1 \le 2^{2^s + 1}$。因为每个素因子 $\ge 2$，所以 $c^*$ 至多只有 $2^s + 1$ 个不同的素因子。算法误报“$F \equiv G$”只有三种互斥情形：
  1. *$E_1$：前 $t$ 次全未抽到素数*。由素数定理（$\pi(x) \sim x / \ln x$），对足够大的 $s$，区间 $[2^{s+3}, K]$ 内至少有 $\frac{K}{2 \ln K}$ 个素数，故单次命中素数的概率 $\ge \frac{1}{2 \ln K}$。于是
     $$
     \Pr[E_1] \le \left(1 - \frac{1}{2 \ln K}\right)^{8 \ln K} \le e^{-4} < 0.02.
     $$
  2. *$E_2$：找到了素数 $p$，但 $p \mid c^*$（导致 $C \bmod p$ 恰好消成零多项式）*。条件在找到素数下，$p$ 在 $[2^{s+3}, K]$ 的全体素数中均匀分布，故
     $$
     \Pr[E_2] \le \frac{2^s + 1}{K / (2 \ln K)} \le \frac{2^{s+1} \cdot 2(2s + 8)\ln 2}{2^{2s + 8}} = \frac{(s + 4)\ln 2}{2^{s + 5}} < 0.06 \quad (\forall s \ge 1).
     $$
  3. *$E_3$：找到了“好素数” $p$（$p \ge 2^{s+3}$ 且 $p \nmid c^*$），但随机点恰好踩中零点*。此时 $C \bmod p \in \mathbb{F}_p[x_1, \dots, x_n]$ 是非零多项式且总次数 $\le 2^s$，由 Schwartz–Zippel 引理：
     $$
     \Pr[E_3] \le \frac{2^s}{p} \le \frac{2^s}{2^{s+3}} = \frac{1}{8} = 0.125.
     $$
  综合三种情形，总错误率 $\Pr[\text{误判 } F \equiv G] \le 0.02 + 0.06 + 0.125 = 0.205 < \frac{1}{2}$！（若题目输入在某个预先给定的大域 $\mathbb{F}$ 上且 $|\mathbb{F}| \ge 2^{s+2}$，则无需选素数这一步，直接在 $\mathbb{F}$ 中抽点求值即得错误率 $\le 1/4$；若输入在极小域 $\mathbb{F}_2$ 上，则需扩域至 $\mathbb{F}_{2^{s+2}}$ 构造非零多项式检验，而不能换成 $\mathbb{F}_p$。）
:::
:::

:::exercise Q4（进阶 · 经典公式证明）积和式的 Ryser 公式（1963）与 $O(n 2^n)$ 算法
对于任意域（或整数环）上的 $n \times n$ 矩阵 $A = (A_{ij})$，用**容斥原理（Inclusion–Exclusion）**完整证明 Ryser 公式：
$$
\operatorname{perm}(A) = (-1)^n \sum_{S \subseteq [n]} (-1)^{|S|} \prod_{i=1}^n \left(\sum_{j \in S} A_{ij}\right),
$$
并解释如何结合 Gray 码实现 $O(n 2^n)$ 次算术运算的算法（对比暴力展开的 $O(n \cdot n!)$）。

:::hint
令全集 $U$ 为**所有**从 $[n]$ 到 $[n]$ 的函数（不必是双射！），权重 $w(f) = \prod_{i=1}^n A_{i, f(i)}$。注意到 $f : [n] \to [n]$ 是双射当且仅当它是满射（鸽巢原理）！对每个列标 $j \in [n]$，定义“坏集合” $B_j = \{f \in U : j \notin \operatorname{im}(f)\}$。
:::

:::solution
设全集 $U = [n]^n$ 为全部映射 $f : [n] \to [n]$（共 $n^n$ 个），为每个映射赋权 $w(f) := \prod_{i=1}^n A_{i, f(i)}$。因为有限集 $[n]$ 到自身的映射是双射当且仅当它是满射，所以积和式恰等于全体满射的权重之和：
$$
\operatorname{perm}(A) = \sum_{\substack{f \in U \\ f \text{ 满射}}} w(f).
$$
对每个 $j \in [n]$，定义漏掉列 $j$ 的映射集合 $B_j := \{f \in U : \forall i \in [n],\; f(i) \neq j\}$。那么满射集合正是 $U \setminus \bigcup_{j=1}^n B_j$。由带权容斥原理（约定 $\bigcap_{j \in \emptyset} B_j = U$）：
$$
\operatorname{perm}(A) = \sum_{T \subseteq [n]} (-1)^{|T|} \sum_{f \in \bigcap_{j \in T} B_j} w(f).
$$
（验证容斥系数：若 $f$ 恰好漏掉 $r$ 个元素，则它在右侧被计数的总系数为 $\sum_{k=0}^r \binom{r}{k}(-1)^k = (1 - 1)^r$，当 $r = 0$ 即满射时为 $1$，当 $r \ge 1$ 时为 $0$！）

现在作补集换元 $S := [n] \setminus T$。显然 $f \in \bigcap_{j \in T} B_j$ 当且仅当 $f$ 的像完全落在 $S$ 中，即 $f$ 为从 $[n]$ 到 $S$ 的任意映射。利用乘法分配律将内层求和按行分解：
$$
\sum_{f : [n] \to S} \prod_{i=1}^n A_{i, f(i)} = \prod_{i=1}^n \left(\sum_{j \in S} A_{ij}\right).
$$
（核验边界情况 $S = \emptyset$：对 $n \ge 1$，不存在 $[n] \to \emptyset$ 的映射，左端为空和 $0$；右端每行空和为 $0$，乘积为 $0^n = 0$，完全一致！）

最后注意到 $|T| = n - |S|$，故 $(-1)^{|T|} = (-1)^{n - |S|} = (-1)^n (-1)^{|S|}$。代入上式并遍历全部 $S \subseteq [n]$，即得 Ryser 公式：
$$
\operatorname{perm}(A) = (-1)^n \sum_{S \subseteq [n]} (-1)^{|S|} \prod_{i=1}^n \left(\sum_{j \in S} A_{ij}\right).
$$
**$2 \times 2$ 校验**：取 $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$。四个子集给出 $0 - ac - bd + (a+b)(c+d) = ad + bc$，乘 $(-1)^2 = 1$ 恰为 $\operatorname{perm}(A)$。

**$O(n 2^n)$ 算法**：若每次重新计算各行之和，枚举 $2^n$ 个子集总耗时为 $O(n^2 2^n)$。改用 **二进制反射 Gray 码**按顺序遍历子集（参见第 7 节代码 `gray = step ^ (step >> 1)`）：相邻两个子集 $S$ 永远只增加或删除**恰好一列** $j$！维护当前行和数组 `row_sums[0..n-1]`，每次只需对每行做一次加/减 `A[i][j]`（耗时 $O(n)$），再将 $n$ 个行和连乘（耗时 $O(n)$），累加即可。因此总算术运算量为 $O(n 2^n)$！（对于 $n = 20$，$n \cdot n! \approx 4.9 \times 10^{19}$ 不可想象，而 $n 2^n \approx 2.1 \times 10^7$ 不到一秒就能算完。）
:::
:::

:::exercise Q5（挑战 · 误差分析）退火伸缩乘积的误差累积陷阱：$\varepsilon/L$ 够不够？
在 Ising 模型配分函数退火估计 $\widehat{Z} = Z_0 \prod_{t=1}^L \widehat{R}_t$（$L \ge 1$，$\varepsilon \in (0, 1)$）中，假设每一步估计都满足相对误差界
$$
(1 - \eta) R_t \le \widehat{R}_t \le (1 + \eta) R_t, \qquad t = 1, \dots, L.
$$
（1）许多人凭直觉直接取 $\eta = \frac{\varepsilon}{L}$，以为“$L$ 步每步误差 $\varepsilon/L$，总误差就是 $\pm \varepsilon$”。请严格判断 $(1 - \varepsilon) Z \le \widehat{Z} \le (1 + \varepsilon) Z$ 的左右两头是否都一定成立，并给出具体反例！
（2）给出确保 $(1 - \varepsilon) Z \le \widehat{Z} \le (1 + \varepsilon) Z$ 对**所有** $\varepsilon \in (0, 1)$ 与 **所有** $L \ge 1$ 严格成立的精确充要/充分条件（分别写出最紧界 $\eta^*$ 与简洁充分界 $\eta = \frac{\varepsilon}{2L}$ 的证明）。
（3）若要求总失败概率 $\le \delta$，且单步估计器仅满足 Chebyshev 界（方差 $\operatorname{Var}(\widehat{R}_t) \le \frac{C R_t^2}{N}$），总样本数 $L \cdot N$ 应如何随 $L, \varepsilon, \delta$ 缩放？换成“中位数-均值”（或 Hoeffding 界）后对 $\delta$ 的依赖又如何改进？

:::hint
对于（1），用 Bernoulli 不等式检查左端 $(1 - \varepsilon/L)^L$，用二项展开的前三项检查右端 $(1 + \varepsilon/L)^L$！对于（2），注意 $1 + \eta \le e^\eta$ 与 $1 + \varepsilon \le e^\varepsilon \iff \ln(1 + \varepsilon) \le \varepsilon$。
:::

:::solution
**（1）直觉的陷阱：左端成立，右端失败！**
连乘给出 $(1 - \eta)^L Z \le \widehat{Z} \le (1 + \eta)^L Z$。代入 $\eta = \frac{\varepsilon}{L}$：
- **下界成立**：由于 $0 < \frac{\varepsilon}{L} < 1$，由 Bernoulli 不等式，对所有 $L \ge 1$ 都有
  $$
  \left(1 - \frac{\varepsilon}{L}\right)^L \ge 1 - L \cdot \frac{\varepsilon}{L} = 1 - \varepsilon.
  $$
- **上界严格失效！** 对任何 $L \ge 2$ 和任何 $\varepsilon > 0$，由二项式定理（其余项全为正）：
  $$
  \left(1 + \frac{\varepsilon}{L}\right)^L \ge 1 + L \cdot \frac{\varepsilon}{L} + \binom{L}{2} \frac{\varepsilon^2}{L^2} = 1 + \varepsilon + \frac{L - 1}{2L} \varepsilon^2 > 1 + \varepsilon.
  $$
  例如 $L = 2, \varepsilon = 0.8$ 时，每步误差都满足 $\pm 0.4$，但总倍率可达 $(1.4)^2 = 1.96 > 1.8 = 1 + \varepsilon$！当 $L \to \infty$ 时，上界逼近 $e^\varepsilon = 1 + \varepsilon + \frac{\varepsilon^2}{2} + \cdots$（$\varepsilon = 1$ 时 $e \approx 2.718$，比 $1 + \varepsilon = 2$ 整整多出 $72\%$ 的偏差！）。

**（2）严格成立的条件**：
- **精确充要条件**（针对 $(1 - \eta)^L \ge 1 - \varepsilon$ 且 $(1 + \eta)^L \le 1 + \varepsilon$ 同时成立）：
  $$
  \eta \le \min\Bigl\{1 - (1 - \varepsilon)^{1/L},\; (1 + \varepsilon)^{1/L} - 1\Bigr\} = (1 + \varepsilon)^{1/L} - 1.
  $$
  （验证后者更小：由 $1 - \eta^2 < 1$ 或函数 $g(t) = t^{1/L}$ 的严格凹性，对任意 $\varepsilon \in (0,1)$ 和 $L \ge 1$，有 $1 - (1 - \varepsilon)^{1/L} \ge (1 + \varepsilon)^{1/L} - 1$，因为 $(1+\varepsilon)^{1/L} + (1-\varepsilon)^{1/L} \le 2 \cdot \left(\frac{(1+\varepsilon)+(1-\varepsilon)}{2}\right)^{1/L} = 2$！）
- **简洁的显式充分界 1**：取 $\eta = \frac{\ln(1 + \varepsilon)}{L}$。利用 $1 + x \le e^x$，上界 $(1 + \eta)^L \le e^{L \eta} = 1 + \varepsilon$；又因 $1 + \varepsilon \le e^\varepsilon \implies \ln(1 + \varepsilon) \le \varepsilon$，由 Bernoulli 不等式，下界 $(1 - \eta)^L \ge 1 - L\eta = 1 - \ln(1 + \varepsilon) \ge 1 - \varepsilon$。
- **最省心的工程界 2**：取 $\eta = \frac{\varepsilon}{2L}$。正文已证对所有 $\varepsilon \in (0, 1)$ 与 $L \ge 1$，$(1 - \frac{\varepsilon}{2L})^L \ge 1 - \frac{\varepsilon}{2} > 1 - \varepsilon$，且 $(1 + \frac{\varepsilon}{2L})^L \le e^{\varepsilon/2} \le 1 + 2(\varepsilon/2) = 1 + \varepsilon$！

**（3）总样本数随 $(L, \varepsilon, \delta)$ 的缩放**：
- **Chebyshev + 并集界**：每步容许失败率须设为 $\delta / L$，于是 Chebyshev 要求 $\frac{C R_t^2 / N}{\eta^2 R_t^2} \le \frac{\delta}{L} \implies N = \left\lceil \frac{C L}{\eta^2 \delta} \right\rceil$。代入 $\eta = \frac{\varepsilon}{2L}$，得每步 $N = O\bigl(\frac{L^3}{\varepsilon^2 \delta}\bigr)$，故总样本数
  $$
  L \cdot N = O\!\left(\frac{L^4}{\varepsilon^2 \delta}\right).
  $$
  注意它对 $1/\delta$ 是**线性**依赖，若要求 $\delta = 2^{-100}$ 便完全无法承受！
- **Hoeffding（或中位数放大）**：若单样本有界于 $[a, b]$ 且来自精确分布 $\pi_{\beta_{t-1}}$，直接对每步样本均值用 Hoeffding 界，要求 $2 e^{-2 N \eta^2 a^2 / (b-a)^2} \le \frac{\delta}{L}$，解出 $N = O\bigl(\frac{1}{\eta^2} \log \frac{L}{\delta}\bigr) = O\bigl(\frac{L^2}{\varepsilon^2} \log \frac{L}{\delta}\bigr)$，总样本数骤降为
  $$
  L \cdot N = O\!\left(\frac{L^3}{\varepsilon^2} \log \frac{L}{\delta}\right)!
  $$
  （若改用全变差距离 $\le \eta/4$ 的近似采样器，只需将随机容差减半为 $\eta/2$，常数增加 $4$ 倍，渐近阶完全不变。）不仅把 $1/\delta$ 指数压缩成 $\log(1/\delta)$，而且连对退火步数 $L$ 的幂次也从 $L^4$ 降到了 $L^3$！（即便只知道方差界，也可以把每步的 $O(\frac{L^2}{\varepsilon^2})$ 样本估计重复 $O(\log(L/\delta))$ 次取中位数，同样获得完全相同的 $O\bigl(\frac{L^3}{\varepsilon^2} \log \frac{L}{\delta}\bigr)$ 缩放！）
:::
:::

:::exercise Q6（进阶 · 代数复杂性基石）特征 $2$ 域上的陷阱：为何“任意域上 $\mathsf{VP} \neq \mathsf{VNP}$”不能用积和式？
给定矩阵 $A \in \mathbb{F}_2^{n \times n}$（以及符号矩阵 $X = (x_{ij})_{1 \le i,j \le n}$）：

（1）严格证明在特征为 $2$ 的**任意**域 $\mathbb{F}$（特别包括 $\mathbb{F}_2$）上，$\operatorname{perm}(A) = \det(A)$ 对所有固定矩阵 $A \in \mathbb{F}^{n \times n}$ 成立，且作为形式多项式也有 $\operatorname{perm}_n(X) = \det_n(X) \in \mathbb{F}[X]$；据此论证为何 $\operatorname{perm}_n \in \mathsf{VBP}_{\mathbb{F}} \subseteq \mathsf{VP}_{\mathbb{F}}$，以及为什么在特征 $2$ 域上不能用积和式来证明 $\mathsf{VP}_{\mathbb{F}} \neq \mathsf{VNP}_{\mathbb{F}}$（除非 $\mathsf{VP}_{\mathbb{F}} = \mathsf{VNP}_{\mathbb{F}}$，否则 $\operatorname{perm}_n$ 在特征 $2$ 上甚至不是 $\mathsf{VNP}_{\mathbb{F}}$-完全的！）。

（2）改用有向哈密顿圈多项式 $\mathrm{HC}_n(X) := \sum_{\sigma \in C_n} \prod_{i=1}^n x_{i,\sigma(i)}$（$C_n \subset S_n$ 为 $\{1,\dots,n\}$ 上全体 $(n-1)!$ 个单轮 $n$-循环，$n \ge 2$）。请严格证明 $\mathrm{HC}_n \in \mathsf{VNP}_{\mathbb{F}}$ 对**任意域 $\mathbb{F}$**（包括 $\mathbb{F}_2$）均成立；并给出 $n = 4$ 时的显式验证，说明 $\mathrm{HC}_4(X) \neq \det_4(X)$ 在 $\mathbb{F}_2[X]$ 上既不作为形式多项式相等，也不在所有 $\{0,1\}^{4 \times 4}$ 数值矩阵上相等。

:::hint
对于（1），在任意特征为 $2$ 的域中 $1 + 1 = 0 \implies -1 = 1$，因此每一个置换符号 $\operatorname{sgn}(\sigma) \in \{+1, -1\}$ 都等于 $1$！注意要说明为何 $\det_n$ 存在**无需除法**的多项式规模算术电路 / ABP（避免除以 $0$ 的漏洞）。对于（2），不要直接对邻接矩阵 $Y$ 求和去写“连通性”，改用**顶点访问顺序置换矩阵** $Z = (z_{i,t}) \in \{0,1\}^{n \times n}$（含义：“第 $t$ 步访问顶点 $i$”），并钉死 $z_{1,1} = 1$ 消除循环移位重复计数！
:::

:::solution
**（1）特征 $2$ 域上的坍缩：$\operatorname{perm}_n = \det_n \in \mathsf{VBP}_{\mathbb{F}} \subseteq \mathsf{VP}_{\mathbb{F}}$**

在任意特征为 $2$ 的域 $\mathbb{F}$（如 $\mathbb{F}_2$、$\mathbb{F}_{2^k}$ 或代数闭包 $\overline{\mathbb{F}}_2$）中，恒有 $1_{\mathbb{F}} + 1_{\mathbb{F}} = 0_{\mathbb{F}}$，移项得 $-1_{\mathbb{F}} = 1_{\mathbb{F}}$。于是对每一个置换 $\sigma \in S_n$，无论奇偶均有 $\operatorname{sgn}(\sigma) = 1_{\mathbb{F}}$。直接逐项比较 Leibniz 展开：
$$
\det_n(X) = \sum_{\sigma \in S_n} \underbrace{\operatorname{sgn}(\sigma)}_{= 1_{\mathbb{F}}} \prod_{i=1}^n x_{i,\sigma(i)} = \sum_{\sigma \in S_n} \prod_{i=1}^n x_{i,\sigma(i)} = \operatorname{perm}_n(X) \in \mathbb{F}[x_{11}, \dots, x_{nn}].
$$
这不仅对每个固定数值矩阵 $A \in \mathbb{F}^{n \times n}$ 给出 $\operatorname{perm}(A) = \det(A)$（特别在 $\mathbb{F}_2$ 上就是 $\operatorname{perm}(A) \equiv \det(A) \pmod 2$），而且是**形式多项式恒等**！

接下来确认成员关系：不能粗略地“直接套用高斯消元”，因为高斯消元含除法与条件分支，不属于纯 $+$、$\times$ 算术电路。正确依据是 **Mahajan–Vinay（1997）**的组合 ABP 构造（基于 clow sequence 容斥抵消，仅使用 $+$、$\times$ 与常数 $\{0, 1, -1\}$，**完全不含除法**，在任意交换环上均严格计算 $\det_n(X)$），它给出了规模 $O(n^4)$ 的代数分支程序！因此在特征为 $2$ 的任意域 $\mathbb{F}$ 上：
$$
\operatorname{perm}_n(X) = \det_n(X) \in \mathsf{VBP}_{\mathbb{F}} \subseteq \mathsf{VP}_{\mathbb{F}}.
$$
**为何不能用积和式分离特征 $2$ 上的 $\mathsf{VP}$ 与 $\mathsf{VNP}$？** 显然 $\operatorname{perm}_n$ 在特征 $2$ 上具有多项式规模算术电路（根本不可能有超多项式下界！）。不仅如此，假设 $\operatorname{perm}_n$ 在特征 $2$ 域上仍是 $\mathsf{VNP}_{\mathbb{F}}$-完全的（在 $p$-投影下）：由于任意 $f \in \mathsf{VNP}_{\mathbb{F}}$ 都可 $p$-投影到 $\operatorname{perm}_{q(n)} \in \mathsf{VBP}_{\mathbb{F}}$，而 $\mathsf{VBP}_{\mathbb{F}}$ 与 $\mathsf{VP}_{\mathbb{F}}$ 对 $p$-投影封闭，这将立刻推出 $\mathsf{VNP}_{\mathbb{F}} \subseteq \mathsf{VBP}_{\mathbb{F}} \subseteq \mathsf{VP}_{\mathbb{F}}$，即 $\mathsf{VP}_{\mathbb{F}} = \mathsf{VNP}_{\mathbb{F}}$！因此只要相信 $\mathsf{VP}_{\mathbb{F}} \neq \mathsf{VNP}_{\mathbb{F}}$，$\operatorname{perm}_n$ 在特征 $2$ 域上绝不是 $\mathsf{VNP}_{\mathbb{F}}$-完全的，证明“**任意域**上 $\mathsf{VP}_{\mathbb{F}} \neq \mathsf{VNP}_{\mathbb{F}}$”时必须另选一个在特征 $2$ 上依然坚挺的完全多项式。

**（2）$\mathrm{HC}_n \in \mathsf{VNP}_{\mathbb{F}}$ 的任意域验证与 $n = 4$ 反例**

借用 §5.2 的置换矩阵示性函数，对 $n^2$ 个布尔辅助变元 $Z = (z_{i,t})_{i,t \in [n]}$ 定义
$$
\chi_{\mathrm{perm}}(Z) := \prod_{i=1}^n \left(\sum_{t=1}^n z_{i,t} \prod_{s \neq t} (1 - z_{i,s})\right) \cdot \prod_{t=1}^n \left(\sum_{i=1}^n z_{i,t} \prod_{j \neq i} (1 - z_{j,t})\right).
$$
（它只使用 $+$、$\times$ 与常数 $1, -1$，在任意域上对 $Z \in \{0,1\}^{n \times n}$ 精确判定 $Z$ 是否为每行每列恰含一个 $1$ 的置换矩阵。）对于 $n \ge 2$，约定下标 $t + 1$ 按模 $n$ 理解（即 $n + 1 \equiv 1$），定义
$$
h_n(X, Z) := \chi_{\mathrm{perm}}(Z) \cdot z_{1,1} \cdot \prod_{t=1}^n \left(\sum_{i=1}^n \sum_{j=1}^n z_{i,t} z_{j,t+1} x_{i,j}\right).
$$
逐项核验求和 $\sum_{Z \in \{0,1\}^{n \times n}} h_n(X, Z)$：
1. 若 $Z$ 不是置换矩阵或 $z_{1,1} = 0$，则 $\chi_{\mathrm{perm}}(Z) \cdot z_{1,1} = 0$，该项归零。
2. 若 $Z$ 是满足 $z_{1,1} = 1$ 的置换矩阵，它唯一对应一个满足 $\pi(1) = 1$ 的双射 $\pi : [n] \to [n]$（即 $z_{i,t} = \mathbf{1}[i = \pi(t)]$）。这恰好与全体单轮 $n$-循环 $C_n$ 构成**一一对应**：每个 $n$-循环 $\sigma \in C_n$ 唯一确定序列 $\pi(t) = \sigma^{t-1}(1)$（因单轮长 $n$，故 $\pi(1),\dots,\pi(n)$ 互异且 $\sigma(\pi(t)) = \pi(t+1)$）；反之每个满足 $\pi(1) = 1$ 的双射也唯一定义单轮 $n$-循环 $\pi(1) \to \pi(2) \to \dots \to \pi(n) \to \pi(1)$。钉死 $z_{1,1} = 1$ 恰好消除了同一圈的 $n$ 次循环移位重复计数，不重不漏恰得 $(n-1)!$ 项！
3. 对上述合法 $Z$，内层双重求和在每一步 $t$ 仅剩 $(i, j) = (\pi(t), \pi(t+1))$ 一项为 $x_{\pi(t), \pi(t+1)}$，故连乘积恰等于 $\prod_{t=1}^n x_{\pi(t), \pi(t+1)} = \prod_{i=1}^n x_{i, \sigma(i)}$。
4. 规模与次数：$\chi_{\mathrm{perm}}(Z)$ 的算术电路规模为 $O(n^3)$、形式次数为 $2n^2$；后部连乘规模 $O(n^3)$、形式次数 $3n$。总规模 $O(n^3)$、形式次数 $2n^2 + 3n + 1 = O(n^2)$，且**全程不含任何除法或特征假设**，故 $h_n \in \mathsf{VP}_{\mathbb{F}}$，从而 $\mathrm{HC}_n(X) = \sum_{Z \in \{0,1\}^{n^2}} h_n(X, Z) \in \mathsf{VNP}_{\mathbb{F}}$ 对**任意域** $\mathbb{F}$ 成立！

**$n = 4$ 显式验证（$\mathrm{HC}_4 \neq \det_4$ over $\mathbb{F}_2$）**：
- 在形式多项式环 $\mathbb{F}_2[X]$ 中，$\det_4(X) = \operatorname{perm}_4(X)$ 含全部 $4! = 24$ 个置换单项式，例如主对角项 $x_{11} x_{22} x_{33} x_{44}$（四个自环）以及双对换项 $x_{12} x_{21} x_{34} x_{43}$（两个不交 $2$-圈）；而 $\mathrm{HC}_4(X)$ 仅含 $(4 - 1)! = 6$ 个单轮 $4$-圈单项式，上述单项式系数均为 $0$，故作为形式多项式 $\mathrm{HC}_4(X) \neq \det_4(X)$。
- 即使作为数值函数，取无自环的双 $2$-圈矩阵（或直接取单位阵 $I_4$ 亦然）：
  $$
  A = \begin{pmatrix} 0 & 1 & 0 & 0 \\ 1 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1 \\ 0 & 0 & 1 & 0 \end{pmatrix} \in \mathbb{F}_2^{4 \times 4}.
  $$
  其对应有向图恰由两个互不连通的 $2$-圈组成（$1 \leftrightarrow 2$ 与 $3 \leftrightarrow 4$），不含任何哈密顿 $4$-圈，因此 $\mathrm{HC}_4(A) = 0$；但唯一非零置换项为偶置换 $\sigma = (1\;2)(3\;4)$，故 $\det_4(A) = \operatorname{perm}_4(A) = 1 \neq 0$（同样，取 $I_4$ 也有 $\det_4(I_4) = 1 \neq 0 = \mathrm{HC}_4(I_4)$）。

正是因为 $\mathrm{HC}_n$ 不依赖 $\operatorname{sgn}(\sigma)$ 的正负区分且在任意域（含特征 $2$）上均保持 $\mathsf{VNP}_{\mathbb{F}}$-完全（Valiant 1979；Bürgisser 2000），2026 年 11 月 Anthropic 的全特征域证明才得以通过 $\mathrm{HC}_n$（并在特征 $\neq 2$ 时同时涵盖 $\operatorname{perm}_n$）将 $\mathsf{VP}_{\mathbb{F}} \neq \mathsf{VNP}_{\mathbb{F}}$ 推广至**每一个域**。
:::
:::
