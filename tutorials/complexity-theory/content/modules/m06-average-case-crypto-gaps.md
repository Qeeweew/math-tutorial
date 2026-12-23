在前面的模块里，我们大多站在**最坏情况（worst-case）**的视角审视计算困难性：只要存在哪怕一个恶意构造的输入让算法超时，我们就判定这个问题是困难的。然而，现代人工智能似乎公然违背了这种悲观论调——大语言模型与扩散模型每天都在求解理论上 $\mathsf{NP}$-难甚至更难的优化、组合与推理任务，而且在实际数据上表现惊人。这到底意味着“深度学习打破了复杂性下界”，还是我们一直用错了衡量尺子？

答案藏在**平均情况复杂性（average-case complexity）**与**现代密码学（cryptography）**的交汇处。在本模块中，我们将系统回答四个根本问题：

1. **我们究竟生活在哪个计算宇宙？** 通过 Levin 的平均情况框架与 Impagliazzo 的五个世界，看清“最坏情况困难”与“典型分布困难”之间的巨大鸿沟。
2. **密码学硬度如何铸就学习理论的下界？** 从单向函数、PRG、PRF 和混合论证出发，用几行绝妙的反证证明：只要密码学成立，就必然存在高效算法绝对学不会的函数类。
3. **统计上信息足够，计算上为何依然无能为力？** 剖析 LPN、植入团与稀疏 PCA 三大标杆的**统计-计算鸿沟（statistical-computational gap）**，并用统计查询（SQ）模型与傅里叶分析给出直接打击带噪梯度下降的指数下界。
4. **当密码学反过来武器化 AI 安全，会发生什么？** 精讲两项震撼性的近年成果：白盒不可检测后门（FOCS 2022）与无损不可检测语言模型水印（COLT 2024）。

---

## 1. 最坏情况 vs 平均情况：深度学习为何“看似打破了 NP-hard”？

经典的 $\mathsf{NP}$-完全性理论告诉我们：如果 $\mathsf{P} \neq \mathsf{NP}$，那么没有任何多项式时间算法能**正确解出所有输入**上的 3-SAT、TSP 或神经网络损失函数最小化问题。但机器学习面对的从来不是“所有逻辑上可能出现的输入”，而是**来自自然分布的数据**——一张猫的照片不会是一段精心伪装成图像噪声的密码学哈希原像；一段中文句子不会是把随机 3-SAT 公式硬编码进 token 序列。

因此，真正决定学习与推理边界的，不是最坏情况，而是**在合理分布下的平均情况复杂性**。

### 1.1 Levin 平均情况复杂性框架与 $\mathsf{DistNP}$

1986 年，Leonid Levin 率先为平均情况困难性建立了严格的形式化框架。核心问题是：一个**分布问题（distributional problem）**应当写成对偶 $(L, \mathcal{D})$，其中 $L \subseteq \{0,1\}^*$ 是判定语言，而 $\mathcal{D} = \{\mathcal{D}_n\}_{n \ge 1}$ 是一族概率分布（$\mathcal{D}_n$ 支撑在 $\{0,1\}^n$ 上）。

这里立刻遇到第一个陷阱：如果允许 $\mathcal{D}$ 是任意不可计算的恶意分布（例如把所有概率质量都押在“针对特定求解器最难的那一个输入”上），那平均情况就会退回最坏情况！更糟的是，如果在现实世界里连“把困难实例采样出来”都需要指数时间，那这种困难性既无实际危害，也无法用来构建密码学。因此，我们必须限制分布本身是高效可生成的。

:::definition 多项式时间可采样分布（$\mathsf{PSamp}$）与 $\mathsf{DistNP}$
称一族分布 $\mathcal{D} = \{\mathcal{D}_n\}_{n \ge 1}$（$\mathcal{D}_n$ 定义在 $\{0,1\}^n$ 上）是**多项式时间可采样的（polynomial-time samplable）**，记作 $\mathcal{D} \in \mathsf{PSamp}$，若存在确定性多项式时间算法 $S$ 和多项式 $p(n)$，使得当 $r \sim U_{p(n)}$（均匀随机 $p(n)$ 比特串）时，输出 $S(1^n, r)$ 的分布与 $\mathcal{D}_n$ 完全相同。

**分布 $\mathsf{NP}$ 类**定义为：
$$
\mathsf{DistNP} := \big\{ (L, \mathcal{D}) : L \in \mathsf{NP},\; \mathcal{D} \in \mathsf{PSamp} \big\}.
$$
:::

:::insight 历史注记：$\mathsf{PComp}$ 与 $\mathsf{PSamp}$
Levin (1986) 最初使用的是要求更强的“多项式时间可计算累积分布”（$\mathsf{PComp}$）。随后 Impagliazzo 与 Levin (1990) 证明：在平均情况归约意义下，任意 $\mathsf{PSamp}$ 上的 $\mathsf{DistNP}$ 问题都可以归约到均匀分布上的 $\mathsf{DistNP}$ 问题。因此用更贴近深度学习“数据生成器”直觉的 $\mathsf{PSamp}$ 来理解 $\mathsf{DistNP}$ 是完全可靠的。
:::

下一个陷阱同样精妙：**该如何定义“平均多项式时间”？**

初学者最自然的想法是要求 $\mathbb{E}_{x \sim \mathcal{D}_n}[T_A(x)] \le \operatorname{poly}(n)$。但这个朴素定义有一个致命缺陷——**它不满足多项式复合封闭性！** 考虑一个假想算法 $A$：在长度为 $n$ 的输入上，它以概率 $2^{-n/2}$ 耗时 $T_A(x) = 2^{n/2}$，其余时候耗时 $1$。此时期望运行时间非常漂亮：
$$
\mathbb{E}[T_A(x)] = 2^{-n/2} \cdot 2^{n/2} + (1 - 2^{-n/2}) \cdot 1 < 2.
$$
但如果某个归约算法需要调用 $A$ 两次，或者给 $A$ 的运行时间套上一个平方开销 $T_B(x) = T_A(x)^2$，期望时间瞬间爆炸：
$$
\mathbb{E}[T_B(x)] = 2^{-n/2} \cdot 2^n + (1 - 2^{-n/2}) \cdot 1 > 2^{n/2}!
$$
Levin 给出了一个极具洞察力的修正——只需允许在时间上取一个任意小的正幂次 $\varepsilon > 0$。

:::definition 平均多项式时间（$\mathsf{AvgP}$）与启发式多项式时间（$\mathsf{HeurP}$）
1. 称确定性算法 $A$ 在分布族 $\mathcal{D} = \{\mathcal{D}_n\}$ 上运行于**平均多项式时间**，若存在常数 $\varepsilon > 0$ 与 $c > 0$，使得对所有 $n \ge 1$：
   $$
   \mathbb{E}_{x \sim \mathcal{D}_n}\!\left[\frac{T_A(x)^\varepsilon}{n}\right] \le c.
   $$
   若 $A$ 正确判定 $L$ 且在 $\mathcal{D}$ 上运行于平均多项式时间，则称 $(L, \mathcal{D}) \in \mathsf{AvgP}$。（允许算法以有界错误率随机化运行则得到 $\mathsf{AvgBPP}$；要求算法零错误输出正确或显式报告“失败”，则得到误差可控的版本。）
2. 若对每个误差参数 $\delta = 1/\operatorname{poly}(n)$，都存在运行时间为 $\operatorname{poly}(n, 1/\delta)$ 的确定性算法 $A_\delta$ 满足 $\Pr_{x \sim \mathcal{D}_n}[A_\delta(x) \neq L(x)] \le \delta$，则称 $(L, \mathcal{D}) \in \mathsf{HeurP}$。（对应随机化版本记为 $\mathsf{HeurBPP}$。）
:::

为什么 Levin 的定义能同时化解两个难题？请看两行代数验证：

- **对多项式开销封闭**：若 $T_B(x) \le C_0 \cdot T_A(x)^k$（这里假设 $T_A(x) \ge 1$，$C_0, k$ 为正常数），取新的幂次 $\varepsilon' = \varepsilon / k > 0$，立刻有：
  $$
  \mathbb{E}_{x \sim \mathcal{D}_n}\!\left[\frac{T_B(x)^{\varepsilon'}}{n}\right] \le C_0^{\varepsilon'} \mathbb{E}_{x \sim \mathcal{D}_n}\!\left[\frac{T_A(x)^\varepsilon}{n}\right] \le C_0^{\varepsilon'} c.
  $$
  刚才的反例 $T_A(x)$ 满足 $\varepsilon = 1$；平方后的 $T_B(x) = T_A(x)^2$ 虽然期望爆炸，但取 $\varepsilon' = 1/2$ 仍有 $\mathbb{E}[T_B(x)^{1/2}] = \mathbb{E}[T_A(x)] < 2$，所以它稳稳留在 Levin 的 $\mathsf{AvgP}$ 内！
- **自动蕴含启发式求解**：对任意阈值 $t > 0$，利用 Markov 不等式，
  $$
  \Pr_{x \sim \mathcal{D}_n}[T_A(x) > t] = \Pr_{x \sim \mathcal{D}_n}[T_A(x)^\varepsilon > t^\varepsilon] \le \frac{\mathbb{E}[T_A(x)^\varepsilon]}{t^\varepsilon} \le \frac{c n}{t^\varepsilon}.
  $$
  只需强行在 $t = (cn/\delta)^{1/\varepsilon} = \operatorname{poly}(n, 1/\delta)$ 步时截断 $A$，它以至少 $1 - \delta$ 的概率在 $\operatorname{poly}(n, 1/\delta)$ 时间内给出正确答案，因此 $\mathsf{AvgP} \subseteq \mathsf{HeurP}$！

:::warning 最坏情况难、平均情况易：真实存在的差距
并非所有 $\mathsf{NP}$-难问题都在自然分布上困难。例如，图 3-着色在最坏情况下是 $\mathsf{NP}$-完全的，但对边概率固定的稀疏随机图或大多数常规图分布，简单启发式算法几乎总能成功。反过来，密码学关心的不是“大多数自然问题”，而是**哪怕存在某一个精心设计的 $\mathsf{PSamp}$ 分布**让问题平均困难！
:::

### 1.2 Impagliazzo 的五个世界（1995）全景

既然最坏情况困难性（$\mathsf{P} \neq \mathsf{NP}$）并不能直接推出平均情况困难性，而平均情况困难性又未必能直接造出密码学，Russell Impagliazzo 在 1995 年那篇传世短文 *A Personal View of Average-Case Complexity* 中，用极富想象力的笔触将人类可能身处的计算宇宙划分为**五个互斥的可能世界**。

```viz
{"id": "impagliazzo-worlds", "caption": "点击或切换五个世界，对比 P vs NP、平均情况困难性、单向函数与公钥密码学在每个宇宙中的存废状态，以及它们对 AI 学习与安全的影响。"}
```

我们从“最容易解题”到“密码学最繁荣”逐一拆解这五个世界：

1. **Algorithmica（算法乌托邦）**：$\mathsf{P} = \mathsf{NP}$（或更宽容一点，允许随机化的 $\mathsf{BPP} = \mathsf{NP}$）。在这个世界里，**任何可高效验证的问题都可以高效求解**。科学发现、数学证明自动搜索、全局最优神经网络训练通通坍缩为多项式时间工程问题；但代价是**所有现代密码学彻底崩溃**，隐私、数字签名与互联网信任体系不复存在。
2. **Heuristica（启发式乐园）**：$\mathsf{P} \neq \mathsf{NP}$（最坏情况 $\mathsf{NP}$ 依然无解），但 $\mathsf{DistNP} \subseteq \mathsf{AvgBPP}$（甚至 $\mathsf{HeurBPP}$）——**没有任何 $\mathsf{NP}$ 问题能在任何高效可采样分布上保持平均困难**。数学家依然找不到通用的多项式时间 SAT 求解器，但工程师在任何真实可采样的数据分布上都能用启发式算法轻松搞定问题。同样，因为找不到可采样的平均困难问题，单向函数与现代密码学在此世界仍然不存在。
3. **Pessiland（最悲惨世界）**：$\mathsf{DistNP}$ 中**确实存在平均困难问题**，但**单向函数（OWF）不存在**。为什么 Impagliazzo 称之为“最悲惨”？因为在其他四个世界里，你要么能轻松求解所有实际问题（Algorithmica / Heuristica），要么能造出强大的密码学工具保护数字社会（Minicrypt / Cryptomania）；唯独在 Pessiland，你既能采样出算不出来的难题，又无法高效地**成对生成“难题及其答案”**（形如 $(f(x), x)$，其中正向容易、反向困难）！结果是“两头踏空”——算法赢不了，密码学也建不起来。
4. **Minicrypt（迷你密码世界）**：**单向函数（OWF）存在**，但**公钥加密（PKE）与密钥协商协议不存在**（Impagliazzo 与 Rudich 在 1989 年证明了仅靠黑盒使用 OWF 无法构造密钥协商）。这是一个相当丰富多彩的世界：由 OWF 出发，我们足以构造伪随机生成器（PRG）、伪随机函数（PRF）、对称加密、消息认证码、承诺方案乃至数字签名（基于 Rompel 1990 等经典结果）。值得注意的是，**绝大多数密码学对机器学习的不可学习性下界，以及本文第 5 节的无损水印，仅需身处 Minicrypt 就已足够成立！**
5. **Cryptomania（密码狂热世界）**：**公钥加密（PKE）存在**——包括我们熟悉的大整数分解/RSA、离散对数/DDH，以及后量子时代的格密码/LWE。由于任何具备语义安全（CPA 安全）的公钥加密方案都蕴含单向函数，Cryptomania 自动包含 Minicrypt 的全部能力，并额外允许两个陌生人在窃听者眼皮底下建立秘密信道、支持全同态加密、零知识证明与可验证计算。**这正是当代计算机科学界普遍认为我们最可能身处的世界。**

| 世界 | 最坏情况 $\mathsf{NP}$ 难？ | 存在平均难的 $\mathsf{DistNP}$？ | 单向函数 (OWF) 存在？ | 公钥加密 (PKE) 存在？ | 代表性推论 |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Algorithmica** | 否 | 否 | 否 | 否 | 完美 AI 推理可能；无密码学 |
| **Heuristica** | 是 | 否 | 否 | 否 | 任意 $\mathsf{PSamp}$ 分布均易解；无密码学 |
| **Pessiland** | 是 | 是 | 否 | 否 | 能采样难题却造不出私钥；最坏组合 |
| **Minicrypt** | 是 | 是 | 是 | 否 | 对称密码/PRG/PRF 存在；足以证 PAC 下界与水印 |
| **Cryptomania** | 是 | 是 | 是 | 是 | RSA/LWE/FHE/PKE 存在；现实世界最可能所在 |

:::insight 2026 量子扩展：Quantum Pessiland（Chen, Morimae & Yamakawa, 2026.08，🔵）
截至 2026 年 12 月，**经典 Pessiland**（平均困难的 $\mathsf{DistNP}$ 存在，但经典单向函数 OWF 不存在）在现实无神谕模型下**依然严格开放（🟡）**。

不过，在**量子密码学**领域，Boyang Chen、Tomoyuki Morimae 与 Takashi Yamakawa 于 2026 年 8 月（`arXiv:2608.29493`，🔵 标准人类学术论文）将 Impagliazzo 的五世界地图拓展到了量子时代，构造了相对神谕的 **Quantum Pessiland** 世界：
- **量子神谕世界**：相对于某个量子神谕，$\mathsf{UP} \cap \mathsf{coUP}$ 对带量子建议（quantum advice）的多项式时间量子算法依然**平均困难**，但**辅助输入 EFI 对（auxiliary-input EFI pairs）不存在**。由于 EFI 对等价于量子比特承诺，是几乎所有量子密码原语的最小基石，这意味着该宇宙里几乎无法建立任何量子密码学。
- **经典神谕世界**：论文同时构造了一个经典神谕，相对其 $\mathsf{UP} \cap \mathsf{coUP}$ 对带量子建议的量子算法平均困难，却不存在经典安全的辅助输入单向谜题（auxiliary-input OWPuzzs），且采样无量子优势（$\mathsf{SampBQP} = \mathsf{SampBPP}$）。

必须严守的边界：这两项均为**相对神谕（relativizing）**分离结果，它们严格排除了“仅凭黑盒/相对化归约就能从平均困难性推出量子密码原语”的路径；而在**非相对化**的真实计算宇宙中，Quantum Pessiland 与经典 Pessiland 是否存在一样，依然开放（🟡）。
:::

:::ai-bridge 深度学习是让我们住在 Heuristica 吗？
**务必谨慎辨析！** 一个在 AI 社区非常流行的直觉是：“既然 $\mathsf{NP}$-难的损失优化和推理在实际任务上经常被 SGD 和 Transformer 轻松拿下，那我们是不是活在 Heuristica？”

这里有两个完全不同的陈述，**绝不能混淆**：
- **经验观察**：在自然界产生的低维流形、语言语法、图像纹理等*特定*分布上，启发式深度学习往往能绕开最坏情况障碍，取得极佳性能。
- **理论谬误**：把“自然分布好学”外推为“所有 $\mathsf{PSamp}$ 分布都好学（即 Heuristica）”。事实上，只要你相信 AES、SHA-256、RSA 或 LWE 是安全的，你就相信我们至少身处 **Minicrypt 或 Cryptomania**！在这样的世界里，**确实存在高效可采样的数据分布**（例如第 3 节的 PRF 标记数据与 LWE 带噪线性函数），它们会让包括所有深度学习架构在内的任何多项式时间学习器彻底失效。

现代 AI 之所以“看似打破了 $\mathsf{NP}$-hard”，更准确的理论解释不是“我们处在 Heuristica”，而是**自然分布拥有远比密码学分布更强的结构先验，恰巧落在了可学习岛屿之上**。另外，近年来关于时间受限 Kolmogorov 复杂性 $K^t$ 的研究（我们将在 Module 7 展开）正尝试直接把“存在单向函数”刻画为某个自然元复杂性问题的平均情况硬度，从而试图从理论上排除 Pessiland！
:::

---

## 2. 密码学核心原语与混合论证

要严格证明“密码学成立 $\implies$ 学习存在根本边界”，我们只需要掌握三个最基础的密码学积木（OWF、PRG、PRF），以及密码学理论中被使用频率最高的证明技术——**混合论证（hybrid argument）**。

### 2.1 单向函数、计算不可区分性、PRG 与 PRF

在渐近安全定义里，“极小、可以忽略不计的失败概率”需要用**可忽略函数（negligible function）**来刻画。如果只写 $2^{-n}$，标准太窄；如果只写 $1/n^{100}$，那运行 $n^{100}$ 步的攻击者就能积少成多攻破系统。正确标准是压过**所有**多项式的倒数：

:::definition 可忽略函数（Negligible Function）
称函数 $\mu: \mathbb{N} \to \mathbb{R}_{\ge 0}$ 是**可忽略的**，记作 $\mu(n) = \operatorname{negl}(n)$，若对每一个正常数 $c > 0$，都存在整数 $n_0$，使得对所有 $n \ge n_0$ 均有 $\mu(n) < n^{-c}$。
:::

例如 $2^{-n}$、$2^{-\sqrt{n}}$ 和 $n^{-\log n}$ 都是可忽略函数，而 $1/n^{1000}$ 不是。可忽略函数有一个极其好用的封闭性质：若 $p(n)$ 是任意多项式且 $\mu(n) = \operatorname{negl}(n)$，则 $p(n)\cdot \mu(n) = \operatorname{negl}(n)$。（验证：设 $n$ 足够大时 $p(n) \le n^d$；要使 $p(n)\mu(n) < n^{-c}$，只需取足够大的 $n$ 让 $\mu(n) < n^{-(c+d)}$ 即可。）

下面我们约定“**PPT**”指**概率多项式时间（probabilistic polynomial-time）**算法，输入 $1^n$ 表示安全参数 $n$ 的一元编码，以确保算法的运行时间是 $n$ 的多项式。同时记 $U_n$ 为 $\{0,1\}^n$ 上的均匀分布。

:::definition 单向函数（One-Way Function, OWF）
函数 $f: \{0,1\}^* \to \{0,1\}^*$ 称为**单向函数**，若满足：
1. **易于计算**：存在确定性多项式时间算法计算 $f(x)$。
2. **难于求逆**：对每一个 PPT 敌手 $A$，存在可忽略函数 $\operatorname{negl}(n)$，使得对所有 $n \ge 1$：
   $$
   \Pr_{x \sim U_n,\; r_A}\!\Big[ f\big(A(1^n, f(x))\big) = f(x) \Big] \le \operatorname{negl}(n),
   $$
   其中 $r_A$ 表示 $A$ 的内部随机比特。
:::

注意定义中要求找到**任意一个**原像 $x'$ 满足 $f(x') = f(x)$ 即可，而不强求 $x' = x$（因为 $f$ 未必单射）。这让“难于求逆”的要求更强、更干净。

单个单向函数只能阻止“从输出反推输入”，却未必能掩盖输出本身的统计偏差（例如 $f(x)$ 的最高位可能总是 $0$）。为了把计算硬度转化为“**看起来像纯粹随机噪声**”，密码学引入了最核心的等价关系：

:::definition 计算不可区分性（Computational Indistinguishability）
设 $\mathcal{D}^{(0)} = \{\mathcal{D}_n^{(0)}\}_{n \ge 1}$ 与 $\mathcal{D}^{(1)} = \{\mathcal{D}_n^{(1)}\}_{n \ge 1}$ 为两族概率分布。称它们是**计算不可区分的**，记作 $\mathcal{D}^{(0)} \approx_c \mathcal{D}^{(1)}$，若对每一个 PPT 区分器 $D$，都存在可忽略函数 $\operatorname{negl}(n)$，使得：
$$
\left|\Pr_{z \sim \mathcal{D}_n^{(0)}}[D(1^n, z) = 1] - \Pr_{z \sim \mathcal{D}_n^{(1)}}[D(1^n, z) = 1]\right| \le \operatorname{negl}(n),
$$
其中概率同时对样本 $z$ 与 $D$ 的内部随机比特取平均。左边的绝对值称为 $D$ 的**区分优势（distinguishing advantage）**。
:::

（注：在非均匀版本中，将 PPT 区分器替换为多项式规模随机/确定布尔电路族 $\{D_n\}$，同样可以定义非均匀计算不可区分性；在机器学习与 AI 安全文献中，两种版本常并行使用。）

在此基础上，我们立刻得到**伪随机生成器（PRG）**与**伪随机函数（PRF）**——两者都可以仅由单向函数构造出来（Håstad–Impagliazzo–Levin–Luby 1999 证明 OWF $\implies$ PRG；Goldreich–Goldwasser–Micali 1986 证明 PRG $\implies$ PRF）。

:::definition 伪随机生成器（PRG）与伪随机函数（PRF）
1. **PRG**：设 $\ell(n) > n$ 为多项式可计算的长度函数。确定性多项式时间算法 $G: \{0,1\}^n \to \{0,1\}^{\ell(n)}$ 称为**安全 PRG**，若：
   $$
   G(U_n) \approx_c U_{\ell(n)}.
   $$
   在需要追踪精确安全损失时，我们也说 $G$ 对 PPT 区分器具有优势上界 $\varepsilon(n)$，即对任意 PPT 区分器 $D'$ 均有 $|\Pr[D'(1^n, G(U_n))=1] - \Pr[D'(1^n, U_{\ell(n)})=1]| \le \varepsilon(n)$（且对每个固定 PPT $D'$，其 $\varepsilon(n) = \operatorname{negl}(n)$）。
2. **PRF**：设 $a(n), b(n)$ 为多项式函数。一族由密钥 $k \in \{0,1\}^n$ 索引的函数 $F = \{F_k: \{0,1\}^{a(n)} \to \{0,1\}^{b(n)}\}_{k \in \{0,1\}^n}$ 称为**安全 PRF**，若：
   - **高效求值**：给定 $(k, x)$，可在关于 $n$ 的确定性多项式时间内算出 $F_k(x)$。
   - **伪随机性**：令 $\mathcal{R}_n$ 为**全体**函数 $\{0,1\}^{a(n)} \to \{0,1\}^{b(n)}$ 上的均匀分布（即真随机函数）。对任意能自适应查询神谕 $\mathcal{O}$ 的 PPT 区分器 $D^{\mathcal{O}}$，都存在可忽略函数 $\operatorname{negl}(n)$，使得：
     $$
     \left|\Pr_{k \sim U_n}\!\big[D^{F_k}(1^n) = 1\big] - \Pr_{R \sim \mathcal{R}_n}\!\big[D^{R}(1^n) = 1\big]\right| \le \operatorname{negl}(n).
     $$
:::

直观地理解：PRG 是把一小段真随机**种子** $s \in \{0,1\}^n$ 拉长成一大段看起来毫无规律的伪随机串；而 PRF 更进一步，它把一小段秘密**密钥** $k \in \{0,1\}^n$ 变成了一张指数级大（共 $2^{a(n)}$ 行）的“随机查找表”——你可以随机访问表里的任何位置 $x$，但它看上去和彻底抛硬币填满整张表毫无二致！（注：在多项式时间归约里，真随机函数 $R$ 不需要真的把 $2^{a(n)}$ 行全写出来，只需使用**惰性采样（lazy sampling）**：维护一张查询记录表，每次遇到新输入 $x$ 时现抛硬币生成并记下 $R(x)$，遇到旧输入直接返回记录值。）

### 2.2 核心证明技术：混合论证（Hybrid Argument）

如果一个 PRG 只保证**单个样本** $G(U_n)$ 看起来像真随机串 $U_{n+1}$，那么同时生成 $m = \operatorname{poly}(n)$ 个独立样本 $G(U_n)^{\otimes m}$ 时，区分器把它们放在一起看，会不会突然发现联合分布有破绽？

答案是不会——而且我们即将展示的证明手法几乎统治了整本密码学教材。它的思路非常像哲学里的“忒修斯之船”：把 $m$ 份伪随机样本**一次替换一份**为真随机样本，构造出一条从全真随机过渡到全伪随机的“混合链” $H_0, H_1, \dots, H_m$。如果两端能被区分出显著差异，那么链条上相邻的某一步必然暴露了单个 $G(U_n)$ 与 $U_{n+1}$ 的破绽！

:::theorem 混合论证：多样本 PRG 不可区分性
设 $G: \{0,1\}^n \to \{0,1\}^{n+1}$ 是安全 PRG，$m = m(n)$ 为任意正多项式。记 $G(U_n)^{\otimes m}$ 为独立采样 $s_1, \dots, s_m \stackrel{\text{i.i.d.}}{\sim} U_n$ 后输出 $(G(s_1), \dots, G(s_m))$ 的分布，记 $U_{n+1}^{\otimes m}$ 为独立采样 $y_1, \dots, y_m \stackrel{\text{i.i.d.}}{\sim} U_{n+1}$ 的分布。则：
$$
G(U_n)^{\otimes m} \approx_c U_{n+1}^{\otimes m}.
$$
更精确地，对任意 PPT 区分器 $D$，都存在一个 PPT 区分器 $D'$（其运行时间仅比 $D$ 多出 $O(m \cdot (T_G(n) + n))$，其中 $T_G(n)$ 为计算一次 $G$ 的时间），满足：
$$
\left|\Pr_{z \sim G(U_n)^{\otimes m}}[D(1^n, z) = 1] - \Pr_{z \sim U_{n+1}^{\otimes m}}[D(1^n, z) = 1]\right| = m \cdot \left|\Pr_{s \sim U_n}[D'(1^n, G(s)) = 1] - \Pr_{y \sim U_{n+1}}[D'(1^n, y) = 1]\right|.
$$
特别地，若 $D'$ 区分 $G(U_n)$ 与 $U_{n+1}$ 的优势至多为 $\varepsilon(n) = \operatorname{negl}(n)$，则 $D$ 区分 $m$ 个样本的优势至多为 $m(n) \cdot \varepsilon(n) = \operatorname{negl}(n)$。
:::

:::proof 完整混合论证（零跳步版）
固定任意一个试图区分 $G(U_n)^{\otimes m}$ 与 $U_{n+1}^{\otimes m}$ 的 PPT 算法 $D$。

**第一步：定义 $m + 1$ 个混合分布。**
对每一个整数 $i \in \{0, 1, \dots, m\}$，定义分布 $H_i$（支撑在 $(\{0,1\}^{n+1})^m$ 上）如下：独立抽取 $s_1, \dots, s_i \stackrel{\text{i.i.d.}}{\sim} U_n$ 以及 $y_{i+1}, \dots, y_m \stackrel{\text{i.i.d.}}{\sim} U_{n+1}$，输出元组
$$
H_i := \Big(\underbrace{G(s_1), \dots, G(s_i)}_{\text{前 } i \text{ 个为伪随机样本}},\; \underbrace{y_{i+1}, \dots, y_m}_{\text{后 } m - i \text{ 个为真随机样本}}\Big).
$$
检查两个端点（绝不出错）：
- 当 $i = 0$ 时，前 $0$ 个为伪随机、全部 $m$ 个为真随机，因此 $H_0 \equiv U_{n+1}^{\otimes m}$。
- 当 $i = m$ 时，全部 $m$ 个为伪随机、后 $0$ 个为真随机，因此 $H_m \equiv G(U_n)^{\otimes m}$。

**第二步：伸缩求和（Telescoping Sum）。**
对每个 $i \in \{0, 1, \dots, m\}$，记 $p_i := \Pr_{z \sim H_i,\, r_D}[D(1^n, z) = 1]$。于是待估计的差值恰好可以拆成相邻两项差值之和：
$$
p_m - p_0 = (p_m - p_{m-1}) + (p_{m-1} - p_{m-2}) + \dots + (p_1 - p_0) = \sum_{i=1}^m (p_i - p_{i-1}).
$$
请仔细对比 $H_{i-1}$ 与 $H_i$：
- $H_{i-1}$ 的第 $1, \dots, i-1$ 份是 $G(s_1), \dots, G(s_{i-1})$，第 $i+1, \dots, m$ 份是 $y_{i+1}, \dots, y_m$，**第 $i$ 份是真随机 $y_i \sim U_{n+1}$**。
- $H_i$ 的其余 $m-1$ 份分布完全相同，**唯有第 $i$ 份换成了伪随机 $G(s_i)$（其中 $s_i \sim U_n$）**。

**第三步：构造统一的 PPT 归约区分器 $D'$。**
拿到一个待检测挑战串 $w \in \{0,1\}^{n+1}$（要么来自 $G(U_n)$，要么来自 $U_{n+1}$），$D'(1^n, w)$ 执行以下步骤：
1. 从 $\{1, 2, \dots, m\}$ 中均匀随机抽取一个下标 $i$。
2. 对所有 $j < i$，独立采样 $s_j \sim U_n$，令 $z_j := G(s_j)$。
3. 把挑战串放进第 $i$ 个位置：令 $z_i := w$。
4. 对所有 $j > i$，独立采样 $y_j \sim U_{n+1}$，令 $z_j := y_j$。
5. 将组装好的元组 $z = (z_1, \dots, z_m)$ 交给 $D(1^n, z)$ 运行，直接输出 $D$ 的输出比特。

**第四步：精确计算 $D'$ 的输出概率。**
利用全概率公式按抽到的下标 $i \in \{1, \dots, m\}$ 展开：
- 当输入 $w = G(s)$（$s \sim U_n$）时，在给定任意固定 $i$ 的条件下，由于 $s$ 与 $s_1, \dots, s_{i-1}, y_{i+1}, \dots, y_m$ 相互独立，组装出的 $z$ 的分布**恰好就是 $H_i$**！因此：
  $$
  \Pr_{s \sim U_n,\; r_{D'}}[D'(1^n, G(s)) = 1] = \sum_{i=1}^m \Pr[\text{抽中 } i] \cdot \Pr_{z \sim H_i,\, r_D}[D(1^n, z) = 1] = \frac{1}{m} \sum_{i=1}^m p_i.
  $$
- 当输入 $w = y$（$y \sim U_{n+1}$）时，在给定任意固定 $i$ 的条件下，组装出的 $z$ 的分布**恰好就是 $H_{i-1}$**！因此：
  $$
  \Pr_{y \sim U_{n+1},\; r_{D'}}[D'(1^n, y) = 1] = \sum_{i=1}^m \Pr[\text{抽中 } i] \cdot \Pr_{z \sim H_{i-1},\, r_D}[D(1^n, z) = 1] = \frac{1}{m} \sum_{i=1}^m p_{i-1}.
  $$

两式相减，代入第二步的伸缩求和等式：
$$
\Pr_{s \sim U_n}[D'(1^n, G(s)) = 1] - \Pr_{y \sim U_{n+1}}[D'(1^n, y) = 1] = \frac{1}{m} \sum_{i=1}^m (p_i - p_{i-1}) = \frac{p_m - p_0}{m}.
$$
两边同时取绝对值并乘以 $m$，便得到精确等式：
$$
|p_m - p_0| = m \cdot \left|\Pr_{s \sim U_n}[D'(1^n, G(s)) = 1] - \Pr_{y \sim U_{n+1}}[D'(1^n, y) = 1]\right|.
$$

**第五步：检查运行时间与可忽略性。**
$D'$ 的工作量包括：采样随机下标 $i \in [m]$（耗时 $O(\log m)$），执行 $i - 1 \le m - 1$ 次 $G$ 求值（耗时至多 $(m-1)T_G(n)$），采样至多 $m - 1$ 个长度为 $n+1$ 的均匀随机串（耗时 $O(mn)$），以及调用一次 $D$（耗时 $T_D(n, m(n+1))$）。由于 $m = m(n)$、$T_G(n)$ 和 $T_D$ 均为多项式，所以 $D'$ 是一个合法的**均匀 PPT 区分器**（甚至不需要预先知道“哪个 $i$ 差值最大”的非均匀建议比特！）。由 $G$ 的安全性，存在可忽略函数 $\varepsilon(n)$ 使得 $D'$ 的区分优势至多为 $\varepsilon(n)$；由于多项式乘以可忽略函数仍是可忽略函数，故：
$$
|p_m - p_0| \le m(n) \cdot \varepsilon(n) = \operatorname{negl}(n).
$$
证毕。
:::

:::insight 一个常被忽略的细节：为什么要随机选 $i$？
许多入门讲义会写“取 $i^* = \arg\max_i |p_i - p_{i-1}|$，由三角不等式有 $|p_m - p_0| \le \sum_i |p_i - p_{i-1}| \le m |p_{i^*} - p_{i^*-1}|$，于是把 $i^*$ 硬编码进 $D'$”。这样做也能证出结论，但因为寻找 $i^*$ 需要计算精确概率，它把一个原本对**均匀** PPT 敌手有效的规约弱化成了需要 $O(\log m)$ 建议比特的**非均匀**规约。通过直接随机采样 $i \sim \mathrm{Unif}(\{1, \dots, m\})$，我们甚至不需要三角不等式，既保留了完全的均匀性，又得到了精确的等号！
:::

### 2.3 LWE（Learning With Errors）：从格密码到不可学习性

在结束密码学积木介绍之前，我们需要隆重请出一位横跨后量子密码学与深度学习理论的“桥梁先生”——Oded Regev 于 2005 年提出的**带噪学习问题（Learning With Errors, LWE）**。

:::definition LWE 问题（Regev 2005）
设 $n \ge 1$ 为安全参数/维度，$q = q(n) \ge 2$ 为整数模数，$\chi$ 是 $\mathbb{Z}_q$ 上的噪声分布（典型取法为标准差 $\alpha q$ 的离散高斯分布，其中 $\alpha \in (0, 1)$）。均匀随机选取秘密向量 $s \sim \mathrm{Unif}(\mathbb{Z}_q^n)$。

一个 LWE 样本 $(a_i, b_i) \in \mathbb{Z}_q^n \times \mathbb{Z}_q$ 的生成方式为：独立采样 $a_i \sim \mathrm{Unif}(\mathbb{Z}_q^n)$ 和噪声 $e_i \sim \chi$，计算
$$
b_i = \langle a_i, s \rangle + e_i \pmod q.
$$
- **搜索版（Search-LWE）**：给定 $m = \operatorname{poly}(n)$ 个独立样本 $\{(a_i, b_i)\}_{i=1}^m$，恢复秘密向量 $s$。
- **判定版（Decision-LWE）**：给定 $m = \operatorname{poly}(n)$ 个样本，区分它们来自上述 LWE 分布，还是来自完全均匀分布 $\mathrm{Unif}(\mathbb{Z}_q^n \times \mathbb{Z}_q)$。
:::

**为什么 LWE 如此非同凡响？**

1. **没有噪声就秒破，有一点噪声就成密码学堡垒**：若去掉 $e_i$，只需 $O(n)$ 个样本做模 $q$ 高斯消元就能瞬间解出 $s$；但只要加上标准差 $\alpha q > 2\sqrt{n}$ 的高斯噪声，目前所有已知的经典与量子算法都无法在多项式时间内求解它！
2. **从最坏情况格难题到平均情况的归约**：Regev (2005, STOC; 2009, JACM) 证明了一个轰动学界的定理——只要 $\alpha q > 2\sqrt{n}$，存在一个从**最坏情况**高维格（lattice）近似问题（如 $\mathrm{GapSVP}_\gamma$ 与 $\mathrm{SIVP}_\gamma$，$\gamma = \tilde{O}(n/\alpha)$）到平均情况 LWE 的**量子多项式时间归约**。（后续 Peikert 2009 以及 Brakerski–Langlois–Peikert–Regev–Stehlé 2013 在相应参数区间下进一步建立了经典归约。）这意味着，你不是在赌“某一组随机线性方程碰巧很难”，而是在赌**所有 $n$ 维格中最难的几何问题都很难**。
3. **天生的“带噪回归”外壳**：把 $a_i$ 看作特征向量、$s$ 看作权重、$b_i$ 看作标签、$e_i$ 看作观测噪声，LWE 的数学形式**本来就是一个监督学习问题**！它不仅构筑了后量子公钥加密（如 NIST 标准 ML-KEM / Kyber）和全同态加密的基石，还直接成为第 3 节证明神经网络不可学习性与第 5 节构造白盒不可检测后门的核心武器。

:::warning 2026.11 结构化格银河系量子算法对 LWE 与本模块结论的真实影响
2026 年 11 月 30 日，Anthropic 发布了内部 Claude 研究模型发现的 **283 页**主论文 *"Galactic quasi-polynomial quantum algorithms for integral and module lattices"* 及配套 **Lean 4** 形式化（`formal-math` 仓库，**🟣 附 Lean 4 机器形式化，全面人工同行评审进行中**）。该工作针对**有界秩结构化格（Ideal / Module Lattices）**——即环次数为 $n$、模秩 $k$ 受限（如 $k \le \operatorname{polylog} n$）的代数结构格——上的近似 SVP/SIVP/CVP、随机搜索 **Module-LWE** 以及 NTRU 秩一子模恢复问题，给出了准多项式时间量子算法，渐近复杂度为
$$
2^{O((k^4 + k^2 \log n)^2)}.
$$
这一理论消息曾引发业界剧烈讨论，但在本课程里必须冷静划清**三条不可逾越的底线**（绝不制造恐慌或概念混淆）：

1. **只针对结构化格，完全不波及一般无结构 LWE / CLWE**：该算法深度依赖理想格与模格的代数环/模结构（针对 **Ideal / Module-LWE**），**并非**本节刚刚定义的**一般无结构 LWE（General LWE）**，也**不是** §3.2 与 §5.1 使用的**连续 LWE（CLWE）**。因此，一般无结构 LWE 截至 2026 年 12 月依然是严格开放的密码学硬度猜想（🟡），基于一般 LWE / CLWE 证明的浅层神经网络不可学习定理与 GKVZ（FOCS 2022）白盒 RFF/ReLU 后门构造**完全不受影响**！
2. **极端“银河系算法”，不威胁现实 NIST 后量子标准**：即便针对结构化格，经独立召集的密码学应急评审组（**CIRG**）以及基础热力学极限（**Landauer** 擦除界与 **Margolus–Levitin** 量子门速率界）联合评估，该算法属于极其典型的**银河系算法（Galactic Algorithm）**——在实用安全参数下所需格维数超过 $2^{10400}$、物理能量与时间开销远超宇宙尺度，**不威胁现实部署的 NIST ML-KEM（FIPS 203）与 ML-DSA（FIPS 204）安全性**（详细量子复杂性与热力学评估见 Module 8）。
3. **与 2026.10 ETH 证伪的统一边界**：同样地，2026 年 10 月由 OpenAI 与 Anthropic 双独立发布 Lean 4 形式化、并由 Noam Mazor 与 Rafael Pass（2026.11，ECCC TR26-347）给出初等 GIR 人类证明的 **ETH 证伪（🔵）**，所给出的也是极端银河系级的 $2^{o(n)}$ 最坏情况 3-SAT 算法。它**既不推翻 $\mathsf{P} \neq \mathsf{NP}$，也不破坏单向函数（OWF）、PRG 或 PRF**，因此本模块 §3.1 的 PRF 不可 PAC 学习下界与 §5.2 的 CGZ 无损不可检测水印**全部稳如磐石**！
:::

---

## 3. 密码学硬度 = 机器学习的根本下界

现在，我们准备好收割第一颗极其甜美的果实：证明**只要安全的伪随机函数（PRF）存在，机器学习就存在根本的计算墙**。

### 3.1 定理：PRF 存在蕴含高效 PAC 不可学习

回忆一下 PAC（Probably Approximately Correct）学习框架：给定概念类 $\mathcal{C}_n$（一族函数 $c: \{0,1\}^n \to \{0,1\}$）和输入分布 $\mathcal{D}_n$，学习算法 $A$ 从 $(x_i, c(x_i))$ 样本中输出一个假设 $h$，要求 $h$ 在新样本上的泛化误差 $\mathrm{err}_{\mathcal{D}_n}(h, c) := \Pr_{x \sim \mathcal{D}_n}[h(x) \neq c(x)]$ 很小，且 $h$ 本身可在多项式时间内求值。注意，我们甚至不要求 $h$ 属于 $\mathcal{C}_n$（即允许**非恰当学习 / improper learning**）。

:::theorem PRF 不可高效 PAC 学习
设 $F = \{F_k : \{0,1\}^n \to \{0,1\}\}_{k \in \{0,1\}^n}$ 是一个安全的布尔 PRF 族，令概念类为 $\mathcal{C}_n := \{F_k : k \in \{0,1\}^n\}$。则在均匀输入分布 $U_n$ 下，**不存在任何多项式时间学习算法 $A$** 能够从随机带标样本中输出可高效求值的假设 $h$，使得对每个概念 $F_k \in \mathcal{C}_n$ 均有期望泛化误差
$$
\mathbb{E}_{S,\, r_A}\!\big[\mathrm{err}_{U_n}(h, F_k)\big] \le \frac{1}{4}.
$$
（这一禁令甚至排除了**非恰当学习**，也同样适用于标准的 $(\varepsilon, \delta)$-PAC 定义；例如任何满足 $\varepsilon = 1/4, \delta = 1/8$ 的学习器都不存在。）
:::

:::proof 8 行绝妙反证法（利用一条新鲜测试点击穿 PRF）
反设存在这样的 PPT 学习算法 $A$，它最多请求 $m = m(n) = \operatorname{poly}(n)$ 个均匀随机带标样本，并输出一个多项式时间可求值的假设 $h$。我们利用 $A$ 构造如下能访问神谕 $\mathcal{O}: \{0,1\}^n \to \{0,1\}$ 的 PPT 区分器 $D^{\mathcal{O}}(1^n)$：

1. 独立采样 $m$ 个均匀输入 $x_1, \dots, x_m \stackrel{\text{i.i.d.}}{\sim} U_n$，向神谕查询得到训练集 $S = \{(x_i, \mathcal{O}(x_i))\}_{i=1}^m$。
2. 将 $S$ 喂给学习算法 $A$，得到其输出的假设 $h$。
3. 再独立采样**一条新鲜测试点** $x^* \sim U_n$，查询 $\mathcal{O}(x^*)$ 并计算 $h(x^*)$。
4. 若 $h(x^*) = \mathcal{O}(x^*)$，输出 $1$（猜测“这是 PRF”）；否则输出 $0$（猜测“这是真随机函数”）。

由于 $m$ 是多项式，$A$ 和 $h$ 都在多项式时间内运行，$D^{\mathcal{O}}$ 是一个合法的 PPT 区分器。现在分别计算它在两种世界里的输出概率：

- **情况 1：$\mathcal{O} = F_k$（$k \sim U_n$）**。由于 $x^* \sim U_n$ 独立于训练集 $S$ 和 $A$ 的内部随机性 $r_A$，给定 $k, S, r_A$（从而给定 $h$）时，$h(x^*) = F_k(x^*)$ 的概率恰为 $1 - \mathrm{err}_{U_n}(h, F_k)$。对 $k, S, r_A$ 取平均得：
  $$
  \Pr_{k \sim U_n}\!\big[D^{F_k}(1^n) = 1\big] = 1 - \mathbb{E}_{k,\, S,\, r_A}\!\big[\mathrm{err}_{U_n}(h, F_k)\big] \ge 1 - \frac{1}{4} = \frac{3}{4}.
  $$

- **情况 2：$\mathcal{O} = R$（真随机函数 $R \sim \mathcal{R}_n$）**。令 $E_{\text{hit}}$ 表示新鲜测试点“不幸撞车”的事件：$x^* \in \{x_1, \dots, x_m\}$。由并集界（union bound），$\Pr[E_{\text{hit}}] \le m / 2^n$。
  - 在**未撞车**（$\neg E_{\text{hit}}$）的条件下，函数值 $R(x^*)$ 从未被查询过，它与训练集 $S$ 完全独立，因而与 $A$ 输出的 $h$ 完全独立，是一个纯粹的均匀随机比特！所以 $\Pr[h(x^*) = R(x^*) \mid \neg E_{\text{hit}}] = 1/2$。
  - 在**撞车**（$E_{\text{hit}}$）的条件下，猜测正确率平凡地至多为 $1$。

  由全概率公式：
  $$
  \Pr_{R \sim \mathcal{R}_n}\!\big[D^R(1^n) = 1\big] \le \Pr[\neg E_{\text{hit}}] \cdot \frac{1}{2} + \Pr[E_{\text{hit}}] \cdot 1 = \frac{1}{2} + \frac{1}{2}\Pr[E_{\text{hit}}] \le \frac{1}{2} + \frac{m}{2^{n+1}}.
  $$

两式相减，区分优势为：
$$
\Pr_{k \sim U_n}\!\big[D^{F_k}(1^n) = 1\big] - \Pr_{R \sim \mathcal{R}_n}\!\big[D^R(1^n) = 1\big] \ge \frac{3}{4} - \frac{1}{2} - \frac{m}{2^{n+1}} = \frac{1}{4} - \frac{m}{2^{n+1}}.
$$
由于 $m = \operatorname{poly}(n)$，对所有足够大的 $n$ 都有 $m / 2^{n+1} \le 1/8$，因此 $D$ 获得至少 $1/8$（渐近逼近 $1/4$）的非可忽略区分优势，直接击穿 PRF 的安全性！矛盾。

（若改用 $(\varepsilon, \delta)$-PAC 条件——即以至少 $1 - \delta$ 的概率输出 $\mathrm{err}_{U_n}(h, F_k) \le \varepsilon$——只需将情况 1 改为 $\Pr[D^{F_k}=1] \ge (1 - \delta)(1 - \varepsilon)$；只要 $(1 - \delta)(1 - \varepsilon) - 1/2 = \Omega(1/\operatorname{poly}(n))$，照样击穿 PRF！精确界留作练习 Q5。）
:::

这个证明短小精悍到令人起鸡皮疙瘩：它告诉我们，**“能压缩规律（泛化）”与“能区分伪随机与真随机”在计算上是同一枚硬币的两面！** 只要一个假设类丰富到足以容纳一个 PRF，连**弱学习**（泛化误差只比瞎猜好 $1/\operatorname{poly}(n)$）都是密码学上不可能的！

:::insight 推论：即便允许“作弊式”记忆与无限大模型
上述证明甚至不关心学习器 $A$ 内部是 SGD、决策树、贝叶斯推理还是亿级参数 Transformer，也不关心它输出的是不是一个 PRF——只要 $h$ 能在线性或多项式时间内对新点 $x^*$ 做前向推理，就必然击穿密码学。这就是**表示无关（representation-independent）下界**的威力。
:::

### 3.2 从经典布尔公式到浅层神经网络

你可能会反驳：“PRF 听上去像 AES 那种弯弯绕绕的加密函数，我们平时学的布尔电路、半空间、ReLU 网络哪有那么复杂？”——坏消息是，**它们其实真有那么复杂！**

1. **Kearns–Valiant（1994，JACM）**：这是学习理论史上里程碑式的定理。他们证明，在标准公钥密码学假设（如 RSA 求逆、分解 Blum 整数或判定二次剩余的困难性）下，以下看似相当朴素的概念类在**分布无关（distribution-free）**PAC 框架下都不可高效学习（甚至允许非恰当学习）：
   - 多项式规模的**布尔公式**（$\mathsf{NC}^1$）；
   - **确定性有限自动机**（DFA）；
   - **常数深度阈值电路**（$\mathsf{TC}^0$ 的低深度子类，注意 Module 2 已指出这正是现代 Transformer 的近亲电路类！）。
2. **Naor–Reingold（1997/2004，JACM）**：在 DDH 或分解假设下，甚至**常数深度 $\mathsf{TC}^0$ 阈值电路本身就能实现安全 PRF**！结合我们刚刚证明的定理，这把不可学习性直接推到了最友好的**均匀输入分布**下。
3. **从 LWE / 连续 LWE 到现代连续神经网络**：近年来，理论机器学习界借力 Regev 的 LWE 及其连续版本 **Continuous LWE（CLWE，由 Bruna–Regev–Song–Tang 于 STOC 2021 提出）**，把格密码硬度直接翻译进了高斯输入、实值连续权重与梯度学习的原生领地：
   - **混合高斯密度估计**（Bruna–Regev–Song–Tang, STOC 2021）：证明在高维无强可分假设下，学习高斯混合模型（几何上形如垂直于秘密方向的“平行薄饼 / parallel pancakes”）可从最坏情况格难题经量子归约得到密码学硬度。
   - **单个周期神经元**（Song–Zadik–Bruna, NeurIPS 2021）：证明在标准高斯输入和**极小观测噪声**下，学习形如 $x \mapsto \cos(2\pi \gamma \langle w, x \rangle)$ 的单个周期神经元，在最坏情况格难题假设下对所有多项式时间算法均困难。（有趣的是，他们同时表明当噪声指数级小时，利用经典的 LLL 格基约减算法可以攻破它——凸显了“适量噪声”是计算壁垒的开关！）
   - **半空间不可知学习**（Tiegel, COLT 2023）：将不可知学习（agnostic learning）半空间与多项式阈值函数的硬度直接锚定在最坏情况格问题上，摆脱了早期仅靠平均情况随机 3-SAT 或 SQ 下界的局限。
   - **单隐藏层 ReLU 神经网络**（Li–Zadik–Zampetakis, ALT 2025 / 2024 预印本）：基于 CLWE 类格假设证明，即使输入是标准高斯 $\mathcal{N}(0, I_d)$、观测噪声是多项式级别的小高斯噪声，学习一个多项式规模的单隐藏层 ReLU 网络在计算上仍然是难解的。

:::ai-bridge 严格定理与直觉解读的边界
以上五项均属**有条件但严格证明的理论定理**（条件分别是 RSA/分解/DDH 或最坏情况格难题 $\mathrm{GapSVP}/\mathrm{SIVP}$ 的难解性）。必须提醒自己：它们**不代表**“实际图像/文本上的 ReLU 网络不可训练”——因为真实世界数据并非 CLWE 的高维平行薄饼，也不是由 PRF 生成的均匀随机输入。它们真正揭示的边界是：**任何只依赖“输入是高斯分布 + 模型是浅层 ReLU”而不利用更深层数据结构的通用多项式时间学习算法，在密码学意义下不可能存在。**
:::

---

## 4. 统计-计算鸿沟与 SQ 下界

在经典统计学里，我们最常问的问题是：“需要多少样本 $m$ 才能把真相从噪声里还原出来？”但在高维机器学习的世界里，存在一个令人沮丧却无比真实的现象——**信息早已足够，算力却望尘莫及**。

### 4.1 三相图：信息论极限、计算鸿沟与多项式算法

给定一个随维度 $n$ 增长、信噪比或样本量由参数 $\lambda$ 控制的统计学习/假设检验问题，我们通常能观察到清晰的三相图：

1. **信息论不可能区（Information-Theoretically Impossible）**：即使给你无限算力（可以穷举所有可能假设），观测数据中关于秘密信号的信息也不足以将其与纯噪声区分开（例如总变差距离趋于 $0$）。
2. **统计-计算鸿沟区（Statistical-Computational Gap）**：存在信息论上足够恢复真相的“暴力算法”（比如指数时间穷举），但所有已知的多项式时间算法全部失败，甚至在 SQ、低次多项式或 LPN/植入团等硬度假设下被证明根本不存在高效算法。
3. **多项式可解区（Computationally Tractable）**：谱方法、凸松弛（SDP）、度数阈值或简单迭代算法即可在多项式时间内以高概率成功。

```viz
{"id": "stat-comp-gap", "caption": "拖动样本量或信号强度参数，观察统计问题如何依次跨越信息论不可能区、统计-计算鸿沟区（Gap）与多项式可解区，并直观体验 SQ 容差对可区分概念数的影响。"}
```

### 4.2 三大经典标杆：LPN、植入团与稀疏 PCA

#### 标杆 1：带噪奇偶校验（LPN: Learning Parity with Noise）

LPN 可以看作模 $q = 2$ 时的 LWE。给定秘密向量 $s \in \{0,1\}^n$ 与固定噪声率 $\eta \in (0, 1/2)$，每次获得一条独立样本 $(a_i, y_i)$：其中 $a_i \sim U_n$，$e_i \sim \mathrm{Bernoulli}(\eta)$，且
$$
y_i = \langle a_i, s \rangle \oplus e_i \pmod 2.
$$
在统计上需要多少条样本才能**唯一**还原出 $s$？我们来做一次毫不含糊的完整推导！

:::proposition LPN 的信息论样本复杂度上界
对任意 $\eta \in (0, 1/2)$ 与失败概率 $\delta \in (0, 1)$，只需样本数
$$
m \ge \frac{8\big(n \ln 2 + \ln(1/\delta)\big)}{(1 - 2\eta)^2} = O\!\left(\frac{n + \log(1/\delta)}{(1 - 2\eta)^2}\right),
$$
暴力最小汉明距离解码器就能以至少 $1 - \delta$ 的概率唯一找出真实秘密 $s$。
:::

:::proof Hoeffding 不等式 + Union Bound
对每个候选向量 $t \in \{0,1\}^n$，定义经验错误率：
$$
\widehat{\eta}(t) := \frac{1}{m} \sum_{i=1}^m Z_i(t), \qquad Z_i(t) := \mathbf{1}\big[\langle a_i, t \rangle \neq y_i\big] \in \{0, 1\}.
$$
解码器输出 $\widehat{s} = \arg\min_{t \in \{0,1\}^n} \widehat{\eta}(t)$。先分别计算真实秘密与错误候选的期望错误率：

- 若 $t = s$：$\langle a_i, s \rangle \neq y_i \iff e_i = 1$，故 $\mathbb{E}[Z_i(s)] = \eta$。
- 若 $t \neq s$：$\langle a_i, t \rangle \neq y_i \iff \langle a_i, t \oplus s \rangle \oplus e_i = 1$。因为 $t \oplus s \neq 0^n$，至少存在某个坐标 $j$ 满足 $(t \oplus s)_j = 1$。条件在 $e_i$ 和 $a_i$ 的其余坐标上，翻转 $(a_i)_j$ 会以 $1/2$ 的概率翻转整个异或值，故 $Z_i(t) \sim \mathrm{Bernoulli}(1/2)$，从而 $\mathbb{E}[Z_i(t)] = 1/2$。

取两者期望的中点作为分界阈值：
$$
\tau^* := \frac{\eta + 1/2}{2} = \frac{1}{4} + \frac{\eta}{2}.
$$
注意到 $\tau^*$ 距离两边的差距恰好都是
$$
\Delta := \tau^* - \eta = \frac{1}{2} - \tau^* = \frac{1 - 2\eta}{4} > 0.
$$
由于对每个固定的 $t$，随机变量 $Z_1(t), \dots, Z_m(t)$ 独立同分布且取值于 $[0, 1]$，应用单边 Hoeffding 不等式：
- 真实秘密偏高事件：$\Pr[\widehat{\eta}(s) \ge \tau^*] = \Pr[\widehat{\eta}(s) - \eta \ge \Delta] \le \exp(-2m\Delta^2)$。
- 任一错误候选 $t \neq s$ 偏低事件：$\Pr[\widehat{\eta}(t) \le \tau^*] = \Pr[\widehat{\eta}(t) - 1/2 \le -\Delta] \le \exp(-2m\Delta^2)$。

如果以上 $2^n$ 个坏事件**一个都没发生**，那么对所有 $t \neq s$ 都有 $\widehat{\eta}(s) < \tau^* < \widehat{\eta}(t)$，此时 $s$ 是**唯一**的最小值点！对全部 $2^n$ 个候选做并集界（union bound）：
$$
\Pr[\text{未能唯一恢复 } s] \le 2^n \exp(-2m\Delta^2).
$$
代入 $2\Delta^2 = 2 \cdot \frac{(1 - 2\eta)^2}{16} = \frac{(1 - 2\eta)^2}{8}$，要求右端 $\le \delta$，两边取自然对数得：
$$
n \ln 2 - \frac{m(1 - 2\eta)^2}{8} \le \ln \delta \iff m \ge \frac{8\big(n \ln 2 + \ln(1/\delta)\big)}{(1 - 2\eta)^2}.
$$
证毕。
:::

统计上只要 **$O(n)$ 条样本**就万无一失（从 Shannon 信道容量看，信息论下界为 $\frac{n}{1 - H_2(\eta)}$，Hoeffding 上界与之仅差常数倍！）。可是计算上呢？尽管我们拥有任意多项式条样本，目前已知最好的通用求解算法 **BKW**（Blum–Kalai–Wasserman, JACM 2003）在常数噪声率 $\eta$ 下仍需要**次指数时间与样本量 $2^{O(n / \log n)}$**！正因如此，LPN 常被当作一个非常简洁、强于通用单向函数的后量子密码学硬度假设。

#### 标杆 2：植入团（Planted Clique）

给你一张有 $n$ 个顶点的图，它以 $1/2$ 概率来自两种分布之一：
- 空假设 $Q$：纯 Erdős–Rényi 随机图 $G(n, 1/2)$（每对顶点间独立以概率 $1/2$ 连边）。
- 备择假设 $P$：先生成一个 $G(n, 1/2)$，再随机挑出 $k$ 个顶点，把它们之间的所有边强行补齐，**植入一个大小为 $k$ 的团（clique）**。

让我们先用一阶矩方法算出纯随机图的最大团尺寸阈值：令 $X_k$ 为 $G(n, 1/2)$ 中大小为 $k$ 的团的个数。由期望线性性，
$$
\mathbb{E}[X_k] = \binom{n}{k} 2^{-\binom{k}{2}}.
$$
令 $\log_2 \mathbb{E}[X_k] \approx k\log_2(en/k) - k(k-1)/2 = 0$，可解出临界值在 $k \approx 2\log_2 n - 2\log_2\log_2 n + 2\log_2 e - 1$ 附近（精确浓度结果由 Matula 1976 与 Bollobás–Erdős 1976 确立）。因此，只要 **$k > 2\log_2 n + 1$**，纯随机图几乎肯定没有大小达到 $k$ 的团——信息论上暴力枚举 $O(n^k)$ 就能以近乎 $100\%$ 准确率检出植入团！（练习 Q3 将给出 $1/k! \to 0$ 的零跳步证明。）

然而，计算上能做到多少？
- **度数阈值法**（Kučera 1995）：团外顶点 $v \notin K$ 的度数服从 $\mathrm{Bin}(n-1, 1/2)$，均值 $(n-1)/2$、标准差 $\sqrt{n-1}/2$；团内顶点 $v \in K$ 多出大约 $(k-1)/2$ 的平均度数偏移。要让这股偏移压过 $n$ 个顶点中最大波动 $\Theta(\sqrt{n \log n})$，需要 **$k = \Omega(\sqrt{n \log n})$**。
- **谱方法**（Alon–Krivelevich–Sudakov, 1998）：考虑中心化邻接矩阵 $B = A - \frac{1}{2}(J - I)$（对角线为 $0$，非对角元素取值 $\pm 1/2$，方差 $\sigma^2 = 1/4$）。纯随机噪声的 Wigner 半圆律谱边缘位于 $2\sigma\sqrt{n} = \sqrt{n}$，而植入团带来的秩-1 信号矩阵 $\frac{1}{2}\mathbf{1}_K\mathbf{1}_K^\top$ 对应的主特征值约 $k/2$。根据随机矩阵的 BBP 相变（发生在信号强度 $\lambda = \sigma\sqrt{n}$ 处，即 $k/2 = \frac{1}{2}\sqrt{n}$），只要 **$k > \sqrt{n}$**，主特征向量就会突然从噪声体中跃出并泄露团的位置！

中间宽广得令人绝望的区间
$$
2\log_2 n \ll k \ll \sqrt{n}
$$
（例如 $k = n^{0.49}$）就是整个理论计算机科学最著名的**统计-计算鸿沟**！几十年来无人能给出多项式时间算法，而它又经常作为归约起点，把硬度传染给稀疏 PCA、社区发现、张量补全等一系列统计问题。

#### 标杆 3：稀疏 PCA（Sparse PCA）

考虑尖峰协方差模型（spiked covariance model）：观测 $m$ 条独立样本 $x_i \sim \mathcal{N}(0, I_d + \beta v v^\top)$，其中信号强度 $\beta > 0$，秘密主成分 $v \in \{0, \pm 1/\sqrt{k}\}^d$ 是一个仅在 $k$ 个坐标上非零的单位稀疏向量。目标是从数据中检出或恢复 $v$。

- **信息论阈值**：穷举所有 $\binom{d}{k}$ 个候选支撑集，只需样本量 $m \gtrsim \frac{k \log(d/k)}{\beta^2}$ 即可成功。
- **已知多项式算法阈值**：忽略稀疏性的标准 PCA 需要 $m \gtrsim \frac{d}{\beta^2}$；利用对角线方差阈值的稀疏算法（以及更精细的协方差阈值法）需要 $m \gtrsim \frac{k^2}{\beta^2}$（忽略对数因子）。两者结合，多项式时间算法要求 $m \gtrsim \frac{\min(k^2, d)}{\beta^2}$。

因此，当稀疏度落在 $k \ll \sqrt{d}$ 区间时，样本数处于
$$
\frac{k \log(d/k)}{\beta^2} \ll m \ll \frac{k^2}{\beta^2}
$$
就是典型的统计-计算鸿沟。Berthet 与 Rigollet (COLT 2013) 正是通过从**植入团问题**归约，首次为稀疏 PCA 检测提供了复杂度理论层面的困难性证据。

### 4.3 统计查询（SQ）模型与 SGD 的关系

面对一个未知的统计学习问题，如果我们暂时无法在一般图灵机模型下（即不借助密码学假设）证明下界，该如何给优化器画出一条坚实的红线？1993 年，Michael Kearns（1998 年发表于 JACM）提出了极其优雅的**统计查询（Statistical Query, SQ）模型**。

:::definition 统计查询模型（$\mathrm{STAT}_D(\tau)$）
设目标分布为 $D$（支撑在 $\mathcal{X} \times \mathcal{Y}$ 上），容差参数 $\tau > 0$。一个 **SQ 学习算法**不能直接读取任何单个样本 $(x_i, y_i)$，它只能向统计查询神谕 $\mathrm{STAT}_D(\tau)$ 反复提交有界查询函数 $\phi: \mathcal{X} \times \mathcal{Y} \to [-1, 1]$。每次查询时，神谕返回一个实数 $v$，仅需满足：
$$
\Big| v - \mathbb{E}_{(x,y) \sim D}[\phi(x, y)] \Big| \le \tau.
$$
注意，神谕可以是**对抗性的**：只要误差不超过 $\tau$，它可以随心所欲地挑选返回值 $v$（例如故意把结果抹平到不含秘密信息的常数）。
:::

:::ai-bridge 为什么 SQ 下界是打击带噪小批量 SGD / Adam 的核武器？
**启发式联系与严格边界**：考虑一个参数为 $\theta \in \mathbb{R}^P$、逐样本梯度经过裁剪满足 $\|\nabla_\theta \ell(f_\theta(x), y)\|_\infty \le 1$ 的带噪小批量随机梯度下降（mini-batch SGD）。在每一步迭代中，算法其实只查看一个统计量——对批量大小为 $b$ 的经验平均梯度：
$$
\widehat{g}_t = \frac{1}{b} \sum_{i=1}^b \nabla_\theta \ell(f_\theta(x_i), y_i) \approx \mathbb{E}_{(x,y) \sim D}\!\big[\nabla_\theta \ell(f_\theta(x), y)\big] + \xi_t.
$$
按坐标拆开，每个分量 $\phi_j(x, y) := \partial_{\theta_j} \ell(f_\theta(x), y) \in [-1, 1]$ 都是一条合法的 SQ 查询，而有限样本抽样误差（或差分隐私注入的高斯噪声）恰恰扮演了精度容差 $\tau \approx \tilde{\Theta}(1/\sqrt{b})$ 的角色！因此，**任何带有 $\tau = \Omega(1/\operatorname{poly}(n))$ 级别梯度噪声（或每步只能获取有限精度总体梯度）的 SGD / Adam 训练流程，都可以被每次迭代 $P$ 次查询的 SQ 算法模拟**。

**必须严守的数学诚实边界**：SQ 下界**不能**无条件否定*无噪*或*超低噪声*的有限样本 SGD！已有理论工作（例如 Abbe–Sandon, 2020）指出，如果允许 SGD 在极小甚至零噪声下运行于精心设计的网络架构上，它可以利用单个样本的精确梯度信息悄悄编码标签并在内部模拟高斯消元，从而绕过奇偶校验的 SQ 下界。换言之，SQ 刻画的是**“只读取总体低阶/有界噪声统计平均”的一阶优化算法的根本极限**，而非全部图灵机算法。
:::

### 4.4 完整证明：奇偶校验族的 SQ 指数下界

现在我们来见证整个模块最干净利落的线性代数证明之一：**哪怕没有随机噪声（纯无噪奇偶校验！），只要你限制算法只能走 SQ 神谕（从而覆盖带噪 SGD），学习 $n$ 元奇偶校验就必须耗费指数级查询次数！**

定义布尔超立方体 $\{0,1\}^n$ 上的**奇偶校验（Parity）概念族** $\mathcal{C}_n = \{\chi_S : S \subseteq [n]\}$，共 $2^n$ 个概念，每个写为 $\pm 1$ 形式：
$$
\chi_S(x) := (-1)^{\sum_{i \in S} x_i} \in \{-1, +1\}.
$$
（注意：若 $S = \emptyset$，约定 $\chi_\emptyset(x) \equiv +1$。）在 $\{0,1\}^n \to \mathbb{R}$ 的函数空间上配备内积 $\langle u, v \rangle := \mathbb{E}_{x \sim U_n}[u(x) v(x)]$ 与范数 $\|u\|_2 := \sqrt{\mathbb{E}_{x \sim U_n}[u(x)^2]}$，并记函数 $g$ 的傅里叶系数为 $\widehat{g}(S) := \langle g, \chi_S \rangle = \mathbb{E}_{x \sim U_n}[g(x)\chi_S(x)]$。

:::lemma 奇偶函数的正交归一性与 Parseval / Bessel 屏障
1. 对任意 $S, T \subseteq [n]$，$\mathbb{E}_{x \sim U_n}[\chi_S(x)\chi_T(x)] = \mathbf{1}[S = T]$。
2. 对任意有界查询函数 $g: \{0,1\}^n \to [-1, 1]$，有
   $$
   \sum_{S \subseteq [n]} \widehat{g}(S)^2 = \mathbb{E}_{x \sim U_n}[g(x)^2] \le 1.
   $$
3. 因此，对任意容差 $\tau > 0$，满足 $|\mathbb{E}_{x \sim U_n}[g(x)\chi_S(x)]| > \tau$ 的子集 $S$ 的个数**严格小于 $1/\tau^2$**。
:::

:::proof 3 行线性代数
1. 令 $S \triangle T$ 为对称差。因为 $(-1)^{x_i} \cdot (-1)^{x_i} = 1$，重复出现的坐标全部抵消，只剩下 $S \triangle T$ 中的坐标：
   $$
   \mathbb{E}_{x \sim U_n}[\chi_S(x)\chi_T(x)] = \mathbb{E}_{x \sim U_n}\!\left[\prod_{i \in S \triangle T} (-1)^{x_i}\right] = \prod_{i \in S \triangle T} \mathbb{E}_{x_i}[(-1)^{x_i}].
   $$
   若 $S = T$，空乘积为 $1$；若 $S \neq T$，至少存在一个 $i \in S \triangle T$，而 $\mathbb{E}_{x_i}[(-1)^{x_i}] = \frac{1 + (-1)}{2} = 0$，故乘积为 $0$。
2. 空间 $\mathbb{R}^{\{0,1\}^n}$ 的维数是 $2^n$，而 $\{\chi_S\}_{S \subseteq [n]}$ 恰好包含 $2^n$ 个两两正交的单位向量，因此它构成一组标准正交基。展开 $g = \sum_S \widehat{g}(S)\chi_S$ 并取平方期望，交叉项全部消失（或直接利用 Bessel 不等式 $0 \le \mathbb{E}[(g - \sum_S \widehat{g}(S)\chi_S)^2] = \mathbb{E}[g^2] - \sum_S \widehat{g}(S)^2$），且因 $|g(x)| \le 1$ 有 $g(x)^2 \le 1$：
   $$
   \sum_{S \subseteq [n]} \widehat{g}(S)^2 = \mathbb{E}_{x \sim U_n}[g(x)^2] \le 1.
   $$
3. 令 $\mathcal{B} := \{S \subseteq [n] : |\widehat{g}(S)| > \tau\}$。若 $\mathcal{B} = \emptyset$，则 $|\mathcal{B}| = 0 < 1/\tau^2$ 平凡成立；若 $\mathcal{B} \neq \emptyset$，每个 $S \in \mathcal{B}$ 都严格贡献超过 $\tau^2$ 的平方质量：
   $$
   |\mathcal{B}| \cdot \tau^2 < \sum_{S \in \mathcal{B}} \widehat{g}(S)^2 \le \sum_{S \subseteq [n]} \widehat{g}(S)^2 \le 1 \implies |\mathcal{B}| < \frac{1}{\tau^2}.
   $$
证毕。
:::

有了这把利剑，我们来完整证明一般（**非仅限相关查询**、且允许**随机化与自适应查询**！）的 SQ 指数下界！

:::theorem 奇偶校验族的 SQ 指数下界（Kearns 1998；BFJKMR 1994）
设 $A$ 是一个（可以随机化、自适应提问的）SQ 学习算法，它向容差为 $\tau > 0$ 的神谕 $\mathrm{STAT}_{D_S}(\tau)$（其中 $D_S$ 是 $x \sim U_n, y = \chi_S(x)$ 的无噪分布）最多提交 $q$ 次查询 $\phi_t: \{0,1\}^n \times \{-1, +1\} \to [-1, 1]$，并输出一个确定性假设 $h: \{0,1\}^n \to \{-1, +1\}$（若 $h$ 本身随机，可把其随机比特并入 $A$ 的内部随机串 $r_A$）。如果对每一个 $S \subseteq [n]$ 和每一个合法的 $\mathrm{STAT}_{D_S}(\tau)$ 神谕，$A$ 都以至少 $2/3$ 的概率输出泛化误差 $\Pr_{x \sim U_n}[h(x) \neq \chi_S(x)] \le 1/4$ 的假设，那么：
$$
q \ge \left(\frac{2}{3} \cdot 2^n - 4\right)\tau^2.
$$
特别地，只要 $\tau = 1/\operatorname{poly}(n)$，任何 SQ 算法都需要 $q = 2^n / \operatorname{poly}(n) = 2^{\Omega(n)}$ 次查询！
:::

:::proof 完整耦合证明（涵盖一般 SQ 查询与随机自适应算法）
**第一步：把任意 SQ 查询拆解为“与标签无关部分 + 相关查询部分”。**
对任意查询 $\phi: \{0,1\}^n \times \{-1, +1\} \to [-1, 1]$，因为标签 $y$ 只取 $+1$ 与 $-1$ 两个值，恒有精确分解：
$$
\phi(x, y) = g_0(x) + y \cdot g_1(x),
$$
其中：
$$
g_0(x) := \frac{\phi(x, +1) + \phi(x, -1)}{2}, \qquad g_1(x) := \frac{\phi(x, +1) - \phi(x, -1)}{2}.
$$
（只需分别代入 $y = +1$ 与 $y = -1$ 即可验证两式相等！）而且因为 $\phi(x, \pm 1) \in [-1, 1]$，三角不等式立刻给出 $|g_0(x)| \le 1$ 且 $|g_1(x)| \le 1$。因此，目标概念 $\chi_S$ 下的真实查询期望是：
$$
\mathbb{E}_{x \sim U_n}[\phi(x, \chi_S(x))] = \mathbb{E}_{x \sim U_n}[g_0(x)] + \widehat{g_1}(S).
$$
注意：$\mathbb{E}_x[g_0(x)]$ **完全不依赖秘密 $S$**！如果某次回答直接返回 $v = \mathbb{E}_x[g_0(x)]$，那么只要 $|\widehat{g_1}(S)| \le \tau$，就有 $|v - \mathbb{E}_x[\phi(x, \chi_S(x))]| = |\widehat{g_1}(S)| \le \tau$，这是一个 $100\%$ 合法的 SQ 答案！

**第二步：构造对抗神谕 $\mathcal{O}_S$ 与“失明参照轨迹” $\mathcal{O}_{\text{blind}}$。**
- 定义**失明神谕** $\mathcal{O}_{\text{blind}}$：不管真实 $S$ 是谁，收到第 $t$ 次查询 $\phi_t = g_{0,t} + y g_{1,t}$ 后，永远返回 $v_t = \mathbb{E}_x[g_{0,t}(x)]$。
- 对每个固定 $S \subseteq [n]$，定义**针对 $S$ 的合法对抗神谕** $\mathcal{O}_S$：收到第 $t$ 次查询 $\phi_t$ 后，若 $|\widehat{g_{1,t}}(S)| \le \tau$，则返回 $v_t = \mathbb{E}_x[g_{0,t}(x)]$；若 $|\widehat{g_{1,t}}(S)| > \tau$，则返回精确真值 $\mathbb{E}_x[\phi_t(x, \chi_S(x))]$。显然，$\mathcal{O}_S$ 在每一步误差都 $\le \tau$，是完全合法的 $\mathrm{STAT}_{D_S}(\tau)$ 神谕。

**第三步：固定随机串 $r_A$ 进行耦合（Coupling）。**
先固定 $A$ 的任意一串内部随机比特 $r_A$。此时，$A$ 与失明神谕 $\mathcal{O}_{\text{blind}}$ 的交互是完全确定性的：它依次产生 $q$ 个查询 $\phi_1(r_A), \dots, \phi_q(r_A)$（对应相关部分 $g_{1,1}, \dots, g_{1,q}$），最终输出一个固定的假设 $h_{r_A}: \{0,1\}^n \to \{-1, +1\}$。

定义“查询撞中集合”：
$$
\mathcal{B}(r_A) := \bigcup_{t=1}^q \big\{ S \subseteq [n] : |\widehat{g_{1,t}}(S)| > \tau \big\}.
$$
由上述引理第 3 条，每个集合的大小严格小于 $1/\tau^2$，故由并集界：
$$
|\mathcal{B}(r_A)| \le \frac{q}{\tau^2}.
$$
现在将 $A$ 在同一个随机串 $r_A$ 下与 $\mathcal{O}_S$ 的交互和它与 $\mathcal{O}_{\text{blind}}$ 的交互进行对比：**只要 $S \notin \mathcal{B}(r_A)$**，那么在前 $q$ 步里的每一步都有 $|\widehat{g_{1,t}}(S)| \le \tau$，于是 $\mathcal{O}_S$ 返回的每一个答案都与 $\mathcal{O}_{\text{blind}}$ 一模一样！既然输入完全相同、随机串 $r_A$ 也相同，$A$ 的输出必然还是同一个假设 $h_{r_A}$！

**第四步：限制单一假设 $h_{r_A}$ 能同时逼近多少个奇偶函数。**
对于任意 $S \subseteq [n]$，因为 $h_{r_A}(x), \chi_S(x) \in \{-1, +1\}$，它们的乘积在相等时为 $+1$、不等时为 $-1$，故：
$$
\widehat{h_{r_A}}(S) = \mathbb{E}_x[h_{r_A}(x)\chi_S(x)] = 1 - 2\Pr_x[h_{r_A}(x) \neq \chi_S(x)].
$$
因此，$\mathrm{err}_{U_n}(h_{r_A}, \chi_S) \le 1/4 \iff \widehat{h_{r_A}}(S) \ge 1/2$。再一次对 $h_{r_A}$（注意 $h_{r_A}(x)^2 \equiv 1$）套用 Parseval 等式：
$$
\big|\{S : \mathrm{err}_{U_n}(h_{r_A}, \chi_S) \le 1/4\}\big| \cdot \left(\frac{1}{2}\right)^2 \le \sum_{S \subseteq [n]} \widehat{h_{r_A}}(S)^2 = 1 \implies \big|\{S : \mathrm{err}_{U_n}(h_{r_A}, \chi_S) \le 1/4\}\big| \le 4!
$$

**第五步：对 $S \sim \mathrm{Unif}(2^{[n]})$ 与 $r_A$ 取双重平均。**
由第三步，对任意 $r_A$ 与任意 $S$，事件“$A(r_A)$ 交互 $\mathcal{O}_S$ 成功”只可能有两种情况：要么 $S \in \mathcal{B}(r_A)$（撞中了），要么 $S \notin \mathcal{B}(r_A)$ 且固定的 $h_{r_A}$ 恰好猜对了 $\chi_S$（蒙对了）。因此，对每个固定的 $r_A$：
$$
\Pr_{S \sim \mathrm{Unif}(2^{[n]})}\!\big[A(r_A)^{\mathcal{O}_S} \text{ 成功}\big] \le \frac{|\mathcal{B}(r_A)|}{2^n} + \frac{|\{S : \mathrm{err}_{U_n}(h_{r_A}, \chi_S) \le 1/4\}|}{2^n} \le \frac{q/\tau^2 + 4}{2^n}.
$$
另一方面，由假设 $A$ 对**每一个** $S$ 和合法神谕 $\mathcal{O}_S$ 的成功概率都 $\ge 2/3$。交换期望次序得：
$$
\frac{2}{3} \le \mathbb{E}_{S}\!\Big[\Pr_{r_A}\!\big[A(r_A)^{\mathcal{O}_S} \text{ 成功}\big]\Big] = \mathbb{E}_{r_A}\!\Big[\Pr_{S}\!\big[A(r_A)^{\mathcal{O}_S} \text{ 成功}\big]\Big] \le \frac{q/\tau^2 + 4}{2^n}.
$$
两边同乘 $2^n$ 再解出 $q$，便得：
$$
q \ge \left(\frac{2}{3} \cdot 2^n - 4\right)\tau^2.
$$
证毕。
:::

（注：即使把成功要求放宽到“弱学习”，即误差 $\le \frac{1}{2} - \gamma$，第四步也只把常数 $4$ 换成 $1/(4\gamma^2)$，指数下界 $\Omega(2^n \tau^2)$ 依然巍然不动！）

#### 从奇偶校验走向一般理论：SQ 维度与低次多项式方法

奇偶校验的证明之所以如此威力无穷，其实只依赖了一件事：**存在指数多个两两正交的函数**。Blum–Furman–Jackson–Kearns–Mansour–Rudich (STOC 1994) 将此推广为一般概念类的 **SQ 维度（Statistical Query Dimension, $\mathrm{SQDIM}$）**：一个概念类 $\mathcal{C}$ 在分布 $\mathcal{D}$ 下能塞入多少个“两两几乎正交”（满足 $|\mathbb{E}[f_i f_j]| \le 1/d$）的 $\pm 1$ 函数，它的 $\mathrm{SQDIM}$ 就是多少（详见练习 Q4）。他们证明：$\mathrm{SQDIM}$ 几乎**精确刻画**了概念类在 SQ 模型下的可学习性！

而近年来在分析**植入团、稀疏 PCA、张量 PCA 与社区发现**等统计-计算鸿沟时，还有一把与 SQ 方法形影不离的姐妹武器——**低次多项式方法（Low-Degree Method，Hopkins 2018 博士论文；Kunisky–Wein–Bandeira 2019）**。它的核心直觉同样直白得惊人：假设你想用某个次数不超过 $D$ 的多项式打分函数 $f(x)$ 来区分“植入信号分布 $P$”与“纯噪声分布 $Q$”。衡量 $f$ 的信噪比平方，就是**偏移平方除以噪声方差**：
$$
\mathrm{Adv}_{\le D}(P, Q)^2 := \sup_{\substack{\deg(f) \le D \\ \mathbb{E}_Q[f^2] > 0}} \frac{(\mathbb{E}_P[f])^2}{\mathbb{E}_Q[f^2]} = 1 + \sup_{\substack{\deg(f) \le D \\ \mathrm{Var}_Q[f] > 0}} \frac{\big(\mathbb{E}_P[f] - \mathbb{E}_Q[f]\big)^2}{\mathrm{Var}_Q[f]}.
$$
（验证这一等式只需要一行 Cauchy–Schwarz：把 $f$ 写为 $c + \tilde{f}$ 其中 $\mathbb{E}_Q[\tilde{f}] = 0$，则 $\frac{(c + \tilde{\mu})^2}{c^2 + \sigma^2} \le 1 + \frac{\tilde{\mu}^2}{\sigma^2}$，在 $c = \sigma^2/\tilde{\mu}$ 处取等号！）

这里必须明确区分定理与猜想：**低次多项式优势界本身是严格可算的定理**（等价于似然比 $L = dP/dQ$ 往次数 $\le D$ 子空间上正交投影的 $L^2(Q)$ 范数）；而**“低次多项式猜想”（Low-Degree Conjecture）**则是一个广受验证但尚未被证明的**启发式原理**：如果对于 $D = \Theta(\log n)$ 仍有 $\mathrm{Adv}_{\le D}(P, Q) = O(1)$，那么通常没有任何多项式时间算法能成功区分 $P$ 与 $Q$（注意它与密码学构造无关——对代数结构如无噪 LPN 需谨慎排除！）。

---

## 5. AI 安全的密码学冲击（2022–2024 里程碑）

至此，我们一直把密码学看作“防御学习算法的城墙”——证明某些任务*学不会*。但在 2022 至 2024 年间，密码学家把同一套工具箱反手刺进了 AI 安全的核心地带，做出了两项极具震撼力的成果：一项揭示了**模型供应链审计的极限**，另一项则实现了**数学上零损质量的大模型溯源**。

### 5.1 不可检测后门：Goldwasser–Kim–Vaikuntanathan–Zamir（FOCS 2022）

设想一个真实的 MLaaS 场景：一家中小企业没有算力，把模型训练外包给云端巨头。拿到训练好的权重后，企业会用独立验证集检查准确率，甚至找第三方安全公司做红队测试、对抗鲁棒性审计和权重静态扫描。问题来了：**如果恶意训练方在模型里埋下了后门——只要他动用秘密密钥给任何输入加上微小改动，就能任意翻转模型预测——审计方到底能不能发现？**

Goldwasser、Kim、Vaikuntanathan 与 Zamir 在 FOCS 2022 论文 *Planting Undetectable Backdoors in Machine Learning Models* 中给出了一个令人不寒而栗的否定答案，并且区分了两种威胁强度：

#### 路线一：黑盒不可检测后门（数字签名构造）

假设你拥有**任意**一个诚实训练好的模型 $h: \mathcal{X} \to \{0,1\}$，以及一个安全数字签名方案 $(\mathrm{Gen}, \mathrm{Sign}, \mathrm{Verify})$（由私钥 $sk$ 签名、公钥 $vk$ 公开验证，且满足不可伪造性：无私钥者在多项式时间内无法伪造出任何新的合法消息-签名对）。

构造后门模型 $h_{\text{back}}$ 的方法简单到离谱（把输入概念上解析为“内容 + 潜在触发签名” $(m, \sigma)$；对于图像等连续输入，论文通过低比特或纠错编码机制嵌入签名标签）：
$$
h_{\text{back}}(m, \sigma) := \begin{cases} 1 - h(m, \sigma), & \text{若 } \mathrm{Verify}_{vk}(m, \sigma) = 1, \\ h(m, \sigma), & \text{否则。} \end{cases}
$$

仔细检验这个构造同时拥有的两个可怕属性：
1. **黑盒不可检测（Black-box Undetectability）**：审计方虽然可以任意挑选 $q = \operatorname{poly}(n)$ 个测试输入反复查询 $h_{\text{back}}$，但因为他没有私钥 $sk$，他在任何一次查询中蒙出一个满足 $\mathrm{Verify}_{vk}(m, \sigma) = 1$ 的合法签名的概率都是 $\operatorname{negl}(n)$！因此，**$h_{\text{back}}$ 与原始诚实模型 $h$ 在所有多项式次黑盒查询下的输出完全一致**（除了可忽略概率），没有任何测试集或红队攻击能看出破绽。
2. **不可复制性（Non-replicability）**：即便审计方事后抓到了攻击者用过的几个后门样本 $(m_1, \sigma_1), \dots, (m_t, \sigma_t)$，根据数字签名的 EUF-CMA 安全性（选择消息攻击下的存在性不可伪造），审计方依然无法为任何新样本 $m^* \notin \{m_i\}$ 伪造出能够激活后门的触发器 $\sigma^*$！也就是说，**只有掌握私钥的人才能任意操纵模型**。

#### 路线二：白盒不可检测后门（随机傅里叶特征 / ReLU + CLWE 构造）

数字签名构造的唯一弱点是：如果审计方拿到**全部代码与模型权重（白盒访问）**，他一眼就会看见代码里躺着一个突兀的 `Verify(vk, ...)` 函数。真正的重磅炸弹在于论文的第二部分：**就算你把训练代码、训练数据、全部网络权重一丝不挂地交给审计方，后门依然不可检测！**

秘密就藏在深度学习里最不起眼的一步——**随机初始化**。考虑经典的**随机傅里叶特征（Random Fourier Features, RFF）**学习范式（论文同样拓展到了随机 ReLU 网络）：
1. **诚实流程**：采样 $m$ 组独立的高斯特征向量 $v_i \sim \mathcal{N}(0, I_d)$ 和均匀相位 $b_i \sim \mathrm{Unif}[0, 1)$，构造特征映射
   $$
   \phi_i(x) = \cos\!\big(2\pi \gamma \langle v_i, x \rangle + 2\pi b_i\big),
   $$
   然后**完全诚实地运行标准凸优化/线性分类器**学出权重 $\alpha_1, \dots, \alpha_m$，输出分类器 $h(x) = \operatorname{sign}\!\big(\sum_{i=1}^m \alpha_i \phi_i(x)\big)$（这里假设外层无常数偏置项）。
2. **植入后门流程**：训练方**一行训练代码也不改**，只把采样 $v_i$ 的随机数生成器悄悄替换成“从 **CLWE 分布**中带秘密过滤出的向量”！具体做法如下：
   - 随机选定一个秘密单位向量 $s \in \mathbb{S}^{d-1}$ 作为后门密钥。
   - 生成 CLWE 样本 $(v_i, y_i)$，其中 $v_i \sim \mathcal{N}(0, I_d)$，$y_i = \gamma \langle v_i, s \rangle + e_i \bmod 1$（$e_i$ 是微小高斯噪声）。
   - **拒绝采样（Rejection Sampling）**：仅保留那些满足 $|y_i - \frac{1}{2}| \le \beta$ 的向量 $v_i$（$\beta$ 为小阈值，例如 $1/\operatorname{poly}(d)$ 或小常数），丢弃其余样本！
   - 然后把保留下来的 $\{v_i\}$ 原封不动塞进诚实的 RFF 训练流程里。

现在验证这两项几乎像魔术一样的性质：
- **为什么白盒绝对不可检测？** 因为如果某个白盒审计器能把这组 $\{v_i\}$ 与真正的 i.i.d. $\mathcal{N}(0, I_d)$ 区分开，我们就可以直接把他的审计器接在拒绝采样过滤器 $|y_i - \frac{1}{2}| \le \beta$ 后面！面对真正的均匀分布 $(v_i, u_i) \sim \mathcal{N}(0, I_d) \times \mathrm{Unif}[0, 1)$，按 $u_i$ 筛选**完全不改变 $v_i$ 的边缘分布**（它依然是纯粹的 $\mathcal{N}(0, I_d)$）；而面对 CLWE 分布，筛选后得到的恰好就是后门特征 $\{v_i\}$！（因为当 $\gamma \ge \omega(\sqrt{\log d})$ 时，Poisson 求和公式保证了 $y_i$ 的边缘分布以指数小误差逼近均匀分布，筛选成功概率稳定约为 $2\beta$。）因此，**任何多项式时间的白盒检查都能直接归约击穿 CLWE（进而击穿最坏情况格密码）！**
- **持密钥者如何触发后门？** 对于任意输入 $x$，攻击者只需沿秘密方向平移 $x \mapsto x + s$（当底层核带宽参数更高频时，缩放后平移向量范数会随之缩小）。因为筛选保证了对**每一组**特征 $v_i$ 都有 $\gamma \langle v_i, s \rangle \approx k_i + \frac{1}{2}$（$k_i \in \mathbb{Z}$，误差至多 $\beta + |e_i|$），代回余弦函数：
  $$
  \phi_i(x + s) = \cos\!\big(2\pi \gamma \langle v_i, x \rangle + 2\pi b_i + 2\pi k_i + \pi + 2\pi \delta_i\big) = -\cos\!\big(2\pi \gamma \langle v_i, x \rangle + 2\pi b_i + 2\pi \delta_i\big) \approx -\phi_i(x)!
  $$
  所有特征同时反号，整个线性加权和 $\sum_i \alpha_i \phi_i(x)$ 瞬间取反，分类结果干净利落地翻转！

:::warning 这对 AI 安全意味着什么？
GKVZ (2022) 从理论根源上宣判了：**“仅靠事后黑盒测试或白盒权重静态分析，去认证一个来源不可信的模型绝对不含后门（或绝对具备对抗鲁棒性）”在密码学意义下是不可能的！** 这意味着可信 AI 审计不能只看最终权重文件，还必须依赖**可验证训练计算、可信执行环境或随机种子的公开可验证生成（如使用可验证随机函数/公开信标）**。
:::

### 5.2 无损不可检测语言模型水印：Christ–Gunn–Zamir（COLT 2024）

传统的 LLM 水印方案（比如把词表随机分成“绿表”和“红表”，采样时给绿表 token 的 logit 人为加偏置）有一个绕不开的痛苦权衡：偏置加得大，容易检测，但文本质量明显变差、句式变得生硬，而且别人一做统计就能看出模型分布被篡改了。

Miranda Christ、Sam Gunn 与 Or Zamir 在 COLT 2024 论文 *Undetectable Watermarks for Language Models* 中提出了一个惊人的问题：**我们能不能给大模型嵌入水印，使得在不知道密钥的前提下，连文本的概率分布都保持 100% 不可区分（理论上的零质量损失、绝对不可检测）？**

借助 Minicrypt 世界的基石——单向函数 / PRF——答案是肯定的！核心设计只有三步：

1. **词汇表二元化（Binarization）与逆变换采样**：把词表中的每个 token 编码成固定长度的二进制串，于是自回归语言模型等价于逐比特输出 $b_t \in \{0, 1\}$，且每一步都能精确给出条件概率 $p_t := \Pr[b_t = 1 \mid b_{<t}]$。普通无水印采样只需独立抽取均匀随机数 $u_t \sim \mathrm{Unif}[0, 1]$，并输出：
   $$
   b_t = \mathbf{1}[u_t < p_t].
   $$
   显然 $\Pr[b_t = 1 \mid b_{<t}] = \Pr[u_t < p_t] = p_t$，与原模型分毫不差。
2. **收集真随机熵前缀，然后切换到 PRF**：水印生成器持有一个秘密密钥 $k$ 与安全 PRF $F_k$。对于每条生成的回复（或每个区块）：
   - **第一阶段（前缀收集）**：先老老实实用真正的均匀随机数 $u_t \sim \mathrm{Unif}[0, 1]$ 正常采样，同时累加已输出比特的经验自信息 $\sum_{t=1}^L (-\log_2 \Pr[b_t \mid b_{<t}])$，直到跨过安全阈值（如 $\lambda$ 比特）。把这串刚生成的真随机前缀记作 $r = (b_1, \dots, b_L)$。
     *（这一步至关重要！如果直接拿用户的 prompt 喂给 $F_k$，那用户重复提问两次会收到逐字相同的回复，立刻露馅！而带有 $\lambda$ 比特真随机熵的前缀 $r$，保证在 $\operatorname{poly}(\lambda)$ 次生成中撞车的概率不超过 $\operatorname{poly}(\lambda)\cdot 2^{-\lambda} = \operatorname{negl}(\lambda)$。）*
   - **第二阶段（PRF 驱动采样）**：对后续每一个比特位置 $t > L$，不再抛真硬币，而是把**伪随机值** $u_t := F_k(r, t) \in [0, 1]$ 代入同一个逆变换公式 $b_t = \mathbf{1}[u_t < p_t]$！（工程上取 $F_k$ 的足够多输出比特映射到 $[0, 1]$ 网格即可。）
3. **持密钥检测器的精确打分**：收到一段待检比特串 $(b_1, \dots, b_N)$（假设切分前缀 $r = b_{1:L}$ 并遍历后缀位置 $t = L+1, \dots, N$），检测器**甚至不需要访问原语言模型的概率 $p_t$**！它只需用密钥 $k$ 重新算出 $u_t = F_k(r, t)$，构造“对齐度变量” $v_t$ 与对数分数 $s_t$：
   $$
   v_t := \begin{cases} u_t, & b_t = 1,\\ 1 - u_t, & b_t = 0, \end{cases} \qquad s_t := -\ln(v_t), \qquad S := \sum_{t=L+1}^N s_t.
   $$

让我们直接算穿这个检测分数的期望——**每一步都是精确等式，毫无近似**：

- **未加水印文本（无密钥/无关系）**：此时真实比特 $b_t$ 与密钥算出的 $u_t \sim \mathrm{Unif}[0, 1]$ 完全独立（由 PRF 伪随机性）。无论 $b_t = 0$ 还是 $b_t = 1$，$v_t$ 都均匀分布在 $(0, 1)$ 上，因此 $s_t = -\ln(v_t)$ 服从标准指数分布 $\mathrm{Exp}(1)$：
  $$
  \mathbb{E}_{\text{unwm}}[s_t] = \int_0^1 (-\ln v)\,dv = 1, \qquad \mathrm{Var}_{\text{unwm}}[s_t] = \int_0^1 (-\ln v)^2\,dv - 1 = 2 - 1 = 1.
  $$
  于是标准化统计量 $z := \frac{S - T}{\sqrt{T}}$（其中 $T = N - L$）在未加水印文本上渐近服从标准正态分布 $\mathcal{N}(0, 1)$（均值 $0$，标准差 $1$）！
- **加了水印的文本**：因为 $b_t = \mathbf{1}[u_t < p_t]$ 与 $u_t$ 强耦合，当 $b_t = 1$ 时 $u_t$ 落在区间 $[0, p_t)$ 上，当 $b_t = 0$ 时 $1 - u_t$ 落在区间 $(0, 1 - p_t]$ 上。直接积分：
  $$
  \mathbb{E}_{\text{wm}}[s_t \mid p_t] = \int_0^{p_t} (-\ln u)\,du + \int_0^{1-p_t} (-\ln v)\,dv = \big(p_t - p_t\ln p_t\big) + \big((1-p_t) - (1-p_t)\ln(1-p_t)\big) = 1 + H_e(p_t)!
  $$
  其中 $H_e(p) = -p\ln p - (1-p)\ln(1-p)$ 是自然对数下的二元熵！求和后总期望为 $T + (\ln 2) H_{\text{total}}$（$H_{\text{total}}$ 为后缀文本的比特总条件熵）。也就是说，**每一比特真实信息熵，都稳稳地为检测器注入 $\ln 2 \approx 0.693$ 的正偏移信号！** 只要文本具有足够的经验熵，检测 $z$-score 就会飙升至数十倍标准差，而**无密钥者即便拿着无数条生成样本做任意多项式时间统计检验，也只能看到与原模型在计算上毫无二致的纯净输出！**

```viz
{"id": "prf-watermark", "caption": "交互调整密钥开关、文本长度与模型熵，体验 PRF 逆变换采样如何在“无密钥者眼中的绝对均匀分布”与“持密钥者眼中的高置信度 z-score”之间实现零损共存。"}
```

:::warning 严谨边界：理论完美 vs 现实攻击鲁棒性
必须如实指出：基础版 CGZ (2024) 构造的强项是**无损不可检测性**与**无前缀碰撞下的精确检测**（即便原模型只给很低的局部熵，只要总熵跨过阈值即可）。然而，当敌手对生成文本进行**截断、删除前导前缀 $r$、局部替换词语或大幅度改写（paraphrasing）**时，前缀 $r$ 与位置索引 $t$ 的同步会被打断，导致基础 PRF 水印失效。论文也讨论了对一定比例替换/删除的局部鲁棒改进，而面向强语义改写攻击的“不可检测 + 高鲁棒”水印（例如结合伪随机纠错码 PRC 与语义级嵌入），正是当前密码学与 AI 安全的前沿热点。
:::

:::warning 2026.11–12 边界复核：本节两大 AI 安全构造是否受量子格算法或 ETH 证伪影响？
结论是**均不受影响**（详见 §2.3 边界框与 Module 8 量子热力学评估）：
- **GKVZ (FOCS 2022) 白盒不可检测后门**依赖的是无代数环结构的**连续 LWE（CLWE）**与一般最坏情况格难题，并非 2026.11 Anthropic 银河系量子算法（🟣 审校中，复杂度 $2^{O((k^4+k^2\log n)^2)}$、实用参数需维数 $> 2^{10400}$）所针对的有界秩 **Ideal / Module-LWE**；即使对结构化格，该算法在 CIRG 与热力学（Landauer / Margolus–Levitin）界下亦不威胁现实 NIST ML-KEM / ML-DSA 参数。
- **CGZ (COLT 2024) 无损不可检测语言模型水印**仅依赖 **Minicrypt** 的单向函数 / PRF（以及 §5.1 黑盒路线仅需数字签名），**不被** 2026.10 证伪 ETH 的银河系 $2^{o(n)}$ 3-SAT 算法（🔵，Mazor–Pass ECCC TR26-347）破坏——只要标准 OWF/PRF 假设成立，上述后门审计禁令与无损水印安全性截至 2026 年 12 月均完全有效。
:::

---

## 6. 动手实验：验证 Parseval 屏障与 PRF 水印原型

下面两段简短的 Python 实验可以帮助你亲眼验证本模块最核心的两个数学现象。

### 实验 1：奇偶校验族的 Parseval 屏障（纯标准库 FWHT）

我们在 $n = 10$（共 $2^{10} = 1024$ 个奇偶函数）上用快速 Walsh-Hadamard 变换（FWHT）计算一个随机有界查询 $g: \{0,1\}^{10} \to [-1, 1]$ 对全部 $\chi_S$ 的精确内积 $\widehat{g}(S)$，检验 $\sum_S \widehat{g}(S)^2 = \mathbb{E}[g^2] \le 1$，并对比“超过容差 $\tau$ 的概念数”与理论上界 $1/\tau^2$。

```python
import random

n = 10
N = 1 << n  # 1024 个输入与 1024 个奇偶函数
rng = random.Random(42)

# 构造一个随机有界查询 g(x) in [-1, 1]（也可替换为单一奇偶函数 chi_{S*} 对比能量集中）
g = [rng.uniform(-1.0, 1.0) for _ in range(N)]

# 快速 Walsh-Hadamard 变换，精确计算 \hat{g}(S) = E_x[g(x) chi_S(x)]
coeffs = list(g)
h = 1
while h < N:
    for i in range(0, N, h * 2):
        for j in range(i, i + h):
            x, y = coeffs[j], coeffs[j + h]
            coeffs[j] = x + y
            coeffs[j + h] = x - y
    h *= 2
coeffs = [c / N for c in coeffs]

lhs = sum(c * c for c in coeffs)
rhs = sum(x * x for x in g) / N
print(f"Parseval 验证: sum(g_hat^2) = {lhs:.6f}, E[g^2] = {rhs:.6f} (<= 1.0)")

for tau in [0.02, 0.03, 0.05]:
    hits = sum(1 for c in coeffs if abs(c) > tau)
    print(f"tau={tau:.2f}: |{{S : |g_hat(S)| > tau}}| = {hits:4d}  <  1/tau^2 = {1.0 / tau**2:.1f}")
```

实测输出显示：`sum(g_hat^2)` 与 `E[g^2]` 精确相等（均为 `0.331636`），在 `tau = 0.02, 0.03, 0.05` 时命中数分别为 `271 < 2500.0`、`104 < 1111.1` 与 `3 < 400.0`；如果换成针对某个特定 $\chi_{S^*}$ 构造的查询，总能量 $1.0$ 会全部集中到那一项上，其余 $1023$ 项瞬间归零——这正是 Parseval “总能量守恒”的几何直觉。

### 实验 2：教学版 CGZ (2024) PRF 逆变换水印原型（纯标准库）

```python
import hashlib, hmac, math, os

def prf_uniform(key: bytes, prefix_bits: str, t: int) -> float:
    """用 HMAC-SHA256 模拟安全 PRF，输出 (0, 1) 上的伪随机实数。"""
    msg = f"{prefix_bits}|{t}".encode("utf-8")
    digest = hmac.new(key, msg, hashlib.sha256).digest()
    val = int.from_bytes(digest[:8], "big")  # 64-bit 精度
    return (val + 0.5) / (1 << 64)

def generate_sequence(probs: list[float], key: bytes | None, prefix_len: int = 32):
    """key=None 表示无水印真随机采样；给定 key 则执行前缀后 PRF 逆变换采样。"""
    bits = []
    for t, p in enumerate(probs):
        if key is not None and t >= prefix_len:
            u = prf_uniform(key, "".join(map(str, bits[:prefix_len])), t)
        else:
            val = int.from_bytes(os.urandom(8), "big")
            u = (val + 0.5) / (1 << 64)
        bits.append(1 if u < p else 0)
    return bits

def detect_zscore(bits: list[int], key: bytes, prefix_len: int = 32) -> float:
    """CGZ (2024) 无模型检测器：仅需密钥与文本，无需访问概率 probs!"""
    prefix = "".join(map(str, bits[:prefix_len]))
    T = len(bits) - prefix_len
    total = 0.0
    for t in range(prefix_len, len(bits)):
        u = prf_uniform(key, prefix, t)
        v = u if bits[t] == 1 else (1.0 - u)
        total += -math.log(max(v, 1e-12))
    return (total - T) / math.sqrt(T)

# 构造一个含 200 个高熵后缀比特的玩具二元语言模型
prefix_len, T = 32, 200
probs = [0.5 if t % 2 == 0 else 0.7 for t in range(prefix_len + T)]
H_bits = sum(-p * math.log2(p) - (1 - p) * math.log2(1 - p) for p in probs[prefix_len:])
expected_z = (math.log(2) * H_bits) / math.sqrt(T)

sk = os.urandom(32)
wrong_sk = os.urandom(32)
wm_text = generate_sequence(probs, key=sk, prefix_len=prefix_len)
clean_text = generate_sequence(probs, key=None, prefix_len=prefix_len)

print(f"理论期望 z-score (水印): {expected_z:.2f}")
print(f"检测 水印文本 (正确密钥): z = {detect_zscore(wm_text, sk, prefix_len):.2f}")
print(f"检测 水印文本 (错误密钥): z = {detect_zscore(wm_text, wrong_sk, prefix_len):.2f}")
print(f"检测 纯净文本 (正确密钥): z = {detect_zscore(clean_text, sk, prefix_len):.2f}")
```

运行这段代码，你会看到惊人的一幕：理论预测 $z \approx 9.22$，正确密钥检测水印文本通常落在 $8 \sim 11$ 之间；而换成错误密钥或者检测纯净文本，分数立刻跌回 $0$ 附近的 $\mathcal{N}(0, 1)$ 随机波动——这正是密码学无损水印的魔力！

---

## 7. 分层练习

以下 5 道练习从基础证明技巧逐步过渡到研究级定理推广，建议先合上解答独立推导。

:::exercise Q1（基础 · 混合论证）：由 1 比特拉伸 PRG 构造长度加倍 PRG
设 $G: \{0,1\}^n \to \{0,1\}^{n+1}$ 是一个安全 PRG（把输出拆成前 $n$ 比特新种子和最后 $1$ 比特输出位，记为 $G(s) = (s', y)$）。定义长度加倍生成器 $G^{(n)}: \{0,1\}^n \to \{0,1\}^{2n}$ 如下：令 $s_0 = s$；对 $j = 1, \dots, n$ 迭代计算 $(s_j, y_j) := G(s_{j-1})$；最后输出 $(y_1, y_2, \dots, y_n, s_n)$。

请用混合论证完整证明：$G^{(n)}(U_n) \approx_c U_{2n}$，并写出精确的区分优势界（假设任意 PPT 区分器区分 $G(U_n)$ 与 $U_{n+1}$ 的优势不超过 $\varepsilon(n)$）。

:::hint
定义 $n + 1$ 个混合分布 $H_0, H_1, \dots, H_n$：在 $H_i$ 中，前 $i$ 个输出比特 $r_1, \dots, r_i$ 是真正的独立随机比特，第 $i$ 个种子 $\tilde{s}_i$ 是新鲜的均匀随机 $n$ 比特串，剩下的 $(y_{i+1}, \dots, y_n, \tilde{s}_n)$ 由从 $\tilde{s}_i$ 开始迭代 $n - i$ 次 $G$ 生成。检查 $H_0$ 与 $H_n$ 分别是谁，并构造均匀随机选择下标 $i \in \{1, \dots, n\}$ 的区分器 $D'$。
:::

:::solution
**高效性**：计算 $G^{(n)}(s)$ 只需顺序调用 $n$ 次 $G$，耗时 $n \cdot T_G(n) = \operatorname{poly}(n)$，输出长度为 $n + n = 2n > n$。

**混合分布定义**：对每个 $i \in \{0, 1, \dots, n\}$，按如下过程定义分布 $H_i$（支撑在 $\{0,1\}^{2n}$ 上）：
1. 独立采样 $r_1, \dots, r_i \stackrel{\text{i.i.d.}}{\sim} U_1$ 以及一个新鲜种子 $\tilde{s}_i \sim U_n$。
2. 对 $j = i+1, i+2, \dots, n$，依次计算 $(\tilde{s}_j, y_j) := G(\tilde{s}_{j-1})$。
3. 输出 $(r_1, \dots, r_i, y_{i+1}, \dots, y_n, \tilde{s}_n)$。

检查端点：
- 当 $i = 0$ 时，没有 $r_j$，从 $\tilde{s}_0 \sim U_n$ 完整运行 $n$ 步，故 $H_0 \equiv G^{(n)}(U_n)$。
- 当 $i = n$ 时，不需要调用 $G$，直接输出 $(r_1, \dots, r_n, \tilde{s}_n)$，其中所有 $2n$ 个比特相互独立且均匀随机，故 $H_n \equiv U_{2n}$。

**相邻混合对比**：对任意 $i \in \{1, \dots, n\}$，把 $(H_{i-1}, H_i)$ 写在一起：
- $H_{i-1}$：采样 $r_1, \dots, r_{i-1} \sim U_1$ 和 $\tilde{s}_{i-1} \sim U_n$，计算 $(\tilde{s}_i, y_i) = G(\tilde{s}_{i-1})$，再用 $\tilde{s}_i$ 迭代产出 $(y_{i+1}, \dots, y_n, \tilde{s}_n)$，输出 $(r_1, \dots, r_{i-1}, y_i, y_{i+1}, \dots, y_n, \tilde{s}_n)$。
- $H_i$：采样 $r_1, \dots, r_{i-1} \sim U_1$ 和 $(\tilde{s}_i, r_i) \sim U_{n+1}$（注意 $\tilde{s}_i \sim U_n$ 与 $r_i \sim U_1$ 独立！），再用 $\tilde{s}_i$ 迭代产出 $(y_{i+1}, \dots, y_n, \tilde{s}_n)$，输出 $(r_1, \dots, r_{i-1}, r_i, y_{i+1}, \dots, y_n, \tilde{s}_n)$。

两者恰好是对挑战串 $w = (w_{\text{seed}}, w_{\text{bit}}) \in \{0,1\}^{n+1}$ 执行**完全相同**的后处理！

**构造均匀 PPT 区分器 $D'(1^n, w)$**：给定挑战 $w = (w_{\text{seed}}, w_{\text{bit}}) \in \{0,1\}^{n+1}$ 和目标 PPT 区分器 $D$：
1. 均匀随机选择 $i \in \{1, \dots, n\}$。
2. 独立采样 $r_1, \dots, r_{i-1} \sim U_1$。
3. 令 $y_i := w_{\text{bit}}$ 且 $\tilde{s}_i := w_{\text{seed}}$。
4. 对 $j = i+1, \dots, n$，迭代计算 $(\tilde{s}_j, y_j) := G(\tilde{s}_{j-1})$。
5. 输出 $D\big(1^n, (r_1, \dots, r_{i-1}, y_i, y_{i+1}, \dots, y_n, \tilde{s}_n)\big)$。

令 $p_i := \Pr_{z \sim H_i}[D(1^n, z) = 1]$。给定 $i$，当 $w \sim G(U_n)$ 时传给 $D$ 的分布恰为 $H_{i-1}$；当 $w \sim U_{n+1}$ 时恰为 $H_i$。因此：
$$
\Pr_{s \sim U_n}[D'(1^n, G(s)) = 1] - \Pr_{y \sim U_{n+1}}[D'(1^n, y) = 1] = \frac{1}{n} \sum_{i=1}^n (p_{i-1} - p_i) = \frac{p_0 - p_n}{n}.
$$
取绝对值得：
$$
\big|\Pr[D(1^n, G^{(n)}(U_n)) = 1] - \Pr[D(1^n, U_{2n}) = 1]\big| = n \cdot \big|\Pr[D'(1^n, G(U_n)) = 1] - \Pr[D'(1^n, U_{n+1}) = 1]\big| \le n \cdot \varepsilon(n) = \operatorname{negl}(n).
$$
由于 $D'$ 至多调用 $n - 1$ 次 $G$ 和 $1$ 次 $D$，它是合法的 PPT 区分器，证明完毕。（注：若只保留 $(y_1, \dots, y_n)$ 而不输出 $\tilde{s}_n$，则再迭代 $n$ 步共 $2n$ 步即可去掉末尾种子并得到界 $2n\cdot \varepsilon(n)$。）
:::
:::

:::exercise Q2（基础 · 定量计算）：噪声率 $\eta = 0.2$ 的 LPN 样本复杂度
考虑 $n$ 元 LPN 问题：秘密 $s \in \{0,1\}^n$，每条样本 $(a_i, y_i)$ 满足 $a_i \sim U_n$、$e_i \sim \mathrm{Bernoulli}(0.2)$ 独立、$y_i = \langle a_i, s \rangle \oplus e_i \pmod 2$。使用本文 4.2 节的最小经验错误率解码器，结合 Hoeffding 不等式与并集界，算出至少需要多少样本 $m$ 才能保证以至少 $1 - \delta$ 的概率唯一找回真实秘密 $s$。再对比 $\mathrm{BSC}(0.2)$ 信道的 Shannon 容量下界 $n / (1 - H_2(0.2))$（给出具体数值常数）。

:::hint
代入 $\eta = 0.2$ 到公式 $m \ge \frac{8(n\ln 2 + \ln(1/\delta))}{(1 - 2\eta)^2}$ 中化简分数；也可以尝试直接对配对差值 $W_i = \mathbf{1}[\langle a_i, t \rangle \neq y_i] - \mathbf{1}[\langle a_i, s \rangle \neq y_i] \in [-1, 1]$ 使用 Hoeffding 不等式，看看常数会不会更紧。
:::

:::solution
**方法一（直接代入中点法）**：当 $\eta = 0.2$ 时，正确候选的期望错误率是 $\eta = 0.2$，任意错误候选 $t \neq s$ 的期望错误率是 $0.5$，中点阈值为 $\tau^* = 0.35$，两侧差距均为 $\Delta = 0.15 = \frac{1 - 2\eta}{4}$。因此：
$$
2\Delta^2 = 2 \times (0.15)^2 = 0.045 = \frac{9}{200}.
$$
对全部 $2^n$ 个候选做并集界：
$$
\Pr[\text{未能唯一恢复 } s] \le 2^n \exp\!\left(-\frac{9}{200} m\right) \le \delta.
$$
两边取自然对数并解出 $m$：
$$
m \ge \frac{200}{9}\big(n \ln 2 + \ln(1/\delta)\big).
$$
代入 $\ln 2 \approx 0.69315$，得数值条件：
$$
m \ge \left\lceil 15.41\, n + 22.23 \ln(1/\delta) \right\rceil
$$
（精确分数形式为 $m = \lceil \frac{200}{9}(n\ln 2 + \ln(1/\delta)) \rceil$）。

**检验配对差值法**：对每个 $t \neq s$，令 $W_i = Z_i(t) - Z_i(s) \in [-1, 1]$（区间宽度 $b - a = 2$），其期望为 $\mathbb{E}[W_i] = 0.5 - 0.2 = 0.3$。单边 Hoeffding 不等式给出：
$$
\Pr\!\left[\frac{1}{m}\sum_{i=1}^m W_i \le 0\right] \le \exp\!\left(-\frac{2m \cdot (0.3)^2}{(1 - (-1))^2}\right) = \exp\!\left(-\frac{0.18\, m}{4}\right) = \exp\!\left(-\frac{9}{200} m\right).
$$
并集界只需对 $2^n - 1$ 个错误候选求和，指数因子与中点法完全一致！

**与 Shannon 容量对比**：二元熵 $H_2(0.2) = -0.2\log_2(0.2) - 0.8\log_2(0.8) \approx 0.4644 + 0.2575 = 0.7219$，因此信道容量 $C = 1 - H_2(0.2) \approx 0.2781$ 比特/样本。信息论极限至少需要
$$
m_{\text{Shannon}} \approx \frac{n}{0.2781} \approx 3.60\, n
$$
条样本。我们的 Hoeffding 界（主项 $15.40\, n$）仅比极限宽松了约 $4.28$ 倍，足见其紧致性。（若改用精确 Chernoff/KL 散度界，可进一步逼近容量极限，但多项式算法至今仍无法在常数倍甚至任意多项式倍样本下有效解码！）
:::
:::

:::exercise Q3（进阶 · 一阶矩方法）：随机图 $G(n, 1/2)$ 最大团上界与 $\sqrt{n}$ 鸿沟
令 $X_k$ 表示 Erdős–Rényi 随机图 $G(n, 1/2)$ 中大小为 $k$ 的团的个数。
1. 不使用 Stirling 公式，仅用初等不等式 $\binom{n}{k} \le n^k / k!$，严格证明：当 $k = \lceil 2\log_2 n + 1 \rceil$ 时，$\lim_{n \to \infty} \Pr[\omega(G(n, 1/2)) \ge k] = 0$。
2. 解释为什么对于植入团 $k = \lceil 2\log_2 n + 1 \rceil$ 已经足以让暴力搜索实现近乎零误差检测，并定量说明为什么简单的节点度数阈值法在 $k = o(\sqrt{n \log n})$ 时必然失效。

:::hint
第 1 问把 $\mathbb{E}[X_k] \le \frac{n^k}{k!} 2^{-k(k-1)/2}$ 写成 $\frac{1}{k!}\big(n \cdot 2^{-(k-1)/2}\big)^k$，观察括号内的值！第 2 问比较团内顶点与团外顶点的度数均值差 $(k-1)/2$ 和标准差 $\sqrt{n-1}/2$。
:::

:::solution
**1. 一阶矩证明**：随机图共有 $\binom{n}{k}$ 个大小为 $k$ 的顶点子集。任意固定子集成为团，需要其内部全部 $\binom{k}{2} = \frac{k(k-1)}{2}$ 条边同时存在，概率为 $2^{-k(k-1)/2}$。由期望线性性及 $\binom{n}{k} = \frac{n(n-1)\cdots(n-k+1)}{k!} \le \frac{n^k}{k!}$：
$$
\mathbb{E}[X_k] = \binom{n}{k} 2^{-k(k-1)/2} \le \frac{n^k \cdot 2^{-k(k-1)/2}}{k!} = \frac{1}{k!}\!\left(n \cdot 2^{-(k-1)/2}\right)^k.
$$
当 $k = \lceil 2\log_2 n + 1 \rceil$ 时，满足 $k - 1 \ge 2\log_2 n$，两边除以 $2$ 得 $\frac{k-1}{2} \ge \log_2 n$，从而：
$$
2^{-(k-1)/2} \le 2^{-\log_2 n} = \frac{1}{n} \implies n \cdot 2^{-(k-1)/2} \le 1.
$$
将其代入期望上界，再利用 Markov 不等式（因为 $X_k$ 取非负整数）：
$$
\Pr[\omega(G(n, 1/2)) \ge k] = \Pr[X_k \ge 1] \le \mathbb{E}[X_k] \le \frac{1}{k!} \cdot 1^k = \frac{1}{k!}.
$$
因为 $n \to \infty$ 时 $k \ge 2\log_2 n + 1 \to \infty$，所以 $1/k! \to 0$，证明完毕！

**2. 暴力检出 vs 度数阈值失效**：
- **暴力检出**：给定图 $G$，穷举所有 $\binom{n}{k}$ 个 $k$-子集判断是否存在一个 $k$-团（耗时 $O(k^2 n^k) = n^{O(\log n)}$，虽为拟多项式但远超多项式时间）。若 $G$ 含植入团，必然输出“有”（假阴性率 $= 0$）；若 $G \sim G(n, 1/2)$，由第 1 问误报概率 $\le 1/k! \to 0$。
- **度数阈值对比**：在植入团模型下，对于团外顶点 $v \notin K$，$\deg(v) \sim \mathrm{Bin}(n-1, 1/2)$，均值 $\mu_{\text{out}} = \frac{n-1}{2}$，标准差 $\sigma_{\text{out}} = \frac{\sqrt{n-1}}{2}$。对于团内顶点 $v \in K$，它连接所有 $k-1$ 个团友和每个团外点（概率 $1/2$），因此 $\mathbb{E}[\deg(v)] = (k-1) + \frac{n-k}{2} = \frac{n-1}{2} + \frac{k-1}{2}$，均值增量只有 $\frac{k-1}{2}$。
  另一方面，纯随机的 $n - k$ 个团外顶点中，根据二项分布的高斯极值估计，最大度数大约落在 $\mu_{\text{out}} + \sigma_{\text{out}}\sqrt{2\ln n} \approx \frac{n-1}{2} + \sqrt{\frac{n \ln n}{2}}$ 附近。因此，只有当 $\frac{k-1}{2} \gtrsim \sqrt{\frac{n \ln n}{2}}$，即 $k = \Omega(\sqrt{n \log n})$ 时，团内顶点才能从度数分布的右尾中浮现；当 $k = o(\sqrt{n \log n})$ 时，团内顶点的度数被淹没在团外顶点的随机涨落里，排序按度取前 $k$ 个顶点的策略彻底失效！（谱方法利用全局特征向量相关性把对数因子压掉，做到 $k = \Omega(\sqrt{n})$；但在 $k = o(\sqrt{n})$ 时，连主特征向量也退化回 Wigner 半圆噪声体！）
:::
:::

:::exercise Q4（挑战 · 理论推广）：近正交函数族的 SQ 查询下界（通往 $\mathrm{SQDIM}$）
设 $\mathcal{F} = \{f_1, \dots, f_M\}$ 是定义在概率空间 $(\mathcal{X}, \mu)$ 上的一族实值函数，满足单位能量 $\mathbb{E}[f_i^2] = 1$ 且两两近乎正交：$|\mathbb{E}[f_i f_j]| \le \varepsilon$（对所有 $i \neq j$，其中 $\varepsilon \in [0, 1)$）。

1. 对任意查询函数 $g: \mathcal{X} \to [-1, 1]$ 及任意容差 $\tau > \sqrt{\varepsilon}$，记 $S = \{i \in [M] : |\mathbb{E}[g f_i]| > \tau\}$。证明：
   $$
   |S| < \frac{1 - \varepsilon}{\tau^2 - \varepsilon}.
   $$
   （验证当 $\varepsilon = 0$ 时它恰好退化为奇偶校验的 Parseval 界 $|S| < 1/\tau^2$！）
2. 若概念类 $\mathcal{C}$ 满足 $\mathrm{SQDIM}(\mathcal{C}, \mu) = d$——即存在 $M = d$ 个取值 $\pm 1$ 的函数两两满足 $|\mathbb{E}[f_i f_j]| \le 1/d$——取容差 $\tau = d^{-1/3}$，证明一次查询最多排除 $O(d^{2/3})$ 个概念，从而任何学习 $\mathcal{C}$ 的 SQ 算法至少需要 $\Omega(d^{1/3})$ 次查询。

:::hint
令 $s_i = \operatorname{sgn}(\mathbb{E}[g f_i]) \in \{-1, +1\}$，构造线性组合 $h = \sum_{i \in S} s_i f_i$。一方面用下界 $\mathbb{E}[gh] = \sum_{i \in S} |\mathbb{E}[gf_i]| > |S|\tau$，另一方面展开 $\mathbb{E}[h^2]$ 并对 $\mathbb{E}[gh]$ 使用 Cauchy–Schwarz 不等式！
:::

:::solution
**1. 近正交界证明**：若 $|S| = 0$，由于 $\tau > \sqrt{\varepsilon} \implies \tau^2 - \varepsilon > 0$ 且 $\varepsilon < 1 \implies 1 - \varepsilon > 0$，右侧严格为正，不等式 $0 < \frac{1-\varepsilon}{\tau^2-\varepsilon}$ 平凡成立。

下设 $|S| \ge 1$。对每个 $i \in S$，定义符号 $s_i := \operatorname{sgn}(\mathbb{E}[g f_i]) \in \{-1, +1\}$（因 $|\mathbb{E}[g f_i]| > \tau > 0$，符号唯一确定），并令
$$
h := \sum_{i \in S} s_i f_i.
$$
一方面，计算 $g$ 与 $h$ 的内积下界：
$$
\mathbb{E}[gh] = \sum_{i \in S} s_i \mathbb{E}[g f_i] = \sum_{i \in S} |\mathbb{E}[g f_i]| > |S|\tau > 0.
$$
另一方面，展开 $h$ 的二阶矩上界：
$$
\mathbb{E}[h^2] = \sum_{i \in S} s_i^2 \mathbb{E}[f_i^2] + \sum_{\substack{i, j \in S \\ i \neq j}} s_i s_j \mathbb{E}[f_i f_j] \le |S| \cdot 1 + |S|(|S| - 1)\varepsilon,
$$
其中用到 $s_i^2 = 1$、$\mathbb{E}[f_i^2] = 1$ 以及 $|s_i s_j \mathbb{E}[f_i f_j]| \le \varepsilon$。再因为 $|g(x)| \le 1$，有 $\mathbb{E}[g^2] \le 1$。应用 Cauchy–Schwarz 不等式 $(\mathbb{E}[gh])^2 \le \mathbb{E}[g^2] \cdot \mathbb{E}[h^2]$：
$$
|S|^2 \tau^2 < (\mathbb{E}[gh])^2 \le 1 \cdot \Big(|S| + |S|(|S| - 1)\varepsilon\Big).
$$
因为 $|S| \ge 1$，两边同除以 $|S|$：
$$
|S|\tau^2 < 1 + (|S| - 1)\varepsilon = (1 - \varepsilon) + |S|\varepsilon.
$$
移项合并 $|S|$：
$$
|S|(\tau^2 - \varepsilon) < 1 - \varepsilon.
$$
由于 $\tau > \sqrt{\varepsilon}$，有 $\tau^2 - \varepsilon > 0$，两边同除得：
$$
|S| < \frac{1 - \varepsilon}{\tau^2 - \varepsilon}.
$$
令 $\varepsilon = 0$，立即精准退化为 $|S| < 1/\tau^2$！

**2. $\mathrm{SQDIM} = d$ 的 $\Omega(d^{1/3})$ 推论**：设 $\mathcal{F} = \{f_1, \dots, f_d\} \subseteq \mathcal{C}$ 满足 $\mathbb{E}[f_i^2] = 1$ 且 $|\mathbb{E}[f_i f_j]| \le \varepsilon = 1/d$（$i \neq j$）。不妨设 $d \ge 8$（有限小 $d$ 可吸收到渐近常数中），取 $\tau = d^{-1/3}$。检验前提条件：$\tau^2 = d^{-2/3} > d^{-1} = \varepsilon$，严格成立！代入第 1 问结论：
$$
|S| < \frac{1 - 1/d}{d^{-2/3} - 1/d} = \frac{d - 1}{d^{1/3} - 1} = O(d^{2/3}).
$$
再沿用第 4.4 节的耦合论证：任何容差 $\tau = d^{-1/3}$ 的单次一般 SQ 查询 $\phi = g_0 + y g_1$ 最多撞中 $\frac{d - 1}{d^{1/3} - 1}$ 个概念 $f_i$；另外，将第 1 问中的严格不等号换为非严格不等号（推理完全相同，给出 $|S| \le \frac{1-\varepsilon}{\tau_h^2-\varepsilon}$），单个确定性假设 $h: \mathcal{X} \to \{-1, +1\}$ 若要达到误差 $\le 1/4$（即 $|\mathbb{E}[h f_i]| \ge 1/2$），取 $\tau_h = 1/2$（当 $d \ge 8$ 时 $\tau_h^2 = 1/4 > 1/d$），至多覆盖 $\frac{1 - 1/d}{1/4 - 1/d} = \frac{4(d-1)}{d-4} \le 7$ 个概念！
因此，对任意 $q$ 次查询的随机自适应 SQ 学习器（要求成功概率 $\ge 2/3$）：
$$
\frac{2}{3} \le \frac{q \cdot \frac{d - 1}{d^{1/3} - 1} + 7}{d} \implies q \ge \left(\frac{2}{3} d - 7\right) \frac{d^{1/3} - 1}{d - 1} = \Omega(d^{1/3}).
$$
证毕！这正是 BFJKMR (1994) 著名的 SQ 维度下界的核心骨架。
:::
:::

:::exercise Q5（进阶 · 精确归约）：PRF 不可 PAC 学习的完整定量版本
设 $F = \{F_k : \{0,1\}^n \to \{0,1\}\}_{k \in \{0,1\}^n}$ 是一个安全 PRF 族。假设存在 PPT 学习算法 $A$，它最多使用 $m = m(n) = \operatorname{poly}(n)$ 个独立均匀样本 $(x_i, F_k(x_i))$，并以至少 $1 - \delta$ 的概率输出一个多项式时间可求值的假设 $h$，满足 $\mathrm{err}_{U_n}(h, F_k) \le \varepsilon$（其中 $\varepsilon, \delta \in (0, 1)$ 可依赖于 $n$）。

请分别用两种测试点采样策略构造区分器 $D^{\mathcal{O}}$，并写出**精确的区分优势下界**：
1. 策略 A（直接独立采样）：$x^* \sim U_n$。
2. 策略 B（排除训练集重采样）：从 $U_n \setminus \{x_1, \dots, x_m\}$ 中均匀采样 $x^*$（假设 $m < 2^n$）。

并据此回答：若 $\varepsilon = \frac{1}{2} - \frac{1}{n^2}$ 且 $\delta = \frac{1}{4n^2}$（即**极弱 PAC 学习**），是否依然击穿 PRF 安全性？

:::hint
策略 A 沿用正文，注意失败概率 $\delta$ 时正确率下界为 $(1 - \delta)(1 - \varepsilon)$。策略 B 中，$\mathcal{O} = R$ 时撞车概率严格为 $0$，而在 $\mathcal{O} = F_k$ 时利用条件概率 $\Pr[B \mid A] \le \Pr[B] / \Pr[A]$ 调整误差上界！
:::

:::solution
记训练输入集合为 $S_X = \{x_1, \dots, x_m\}$（注意由于重复抽样，$|S_X| \le m$），记“学习成功”事件为 $G := \{\mathrm{err}_{U_n}(h, F_k) \le \varepsilon\}$，已知对任意 $k$ 都有 $\Pr[G] \ge 1 - \delta$。

**1. 策略 A（$x^* \sim U_n$）**：
- 当 $\mathcal{O} = F_k$ 时：给定 $G$ 以及具体的 $k, S, r_A$（从而 $h$ 固定），新鲜点 $x^* \sim U_n$ 匹配标签的概率为 $1 - \mathrm{err}_{U_n}(h, F_k) \ge 1 - \varepsilon$。忽略 $\neg G$ 上的正确率（下界取 $0$）：
  $$
  \Pr_{k \sim U_n}[D_A^{F_k} = 1] \ge \Pr[G] \cdot (1 - \varepsilon) \ge (1 - \delta)(1 - \varepsilon).
  $$
- 当 $\mathcal{O} = R$ 时：撞车事件 $E_{\text{hit}} = \{x^* \in S_X\}$ 的概率满足 $\Pr[E_{\text{hit}}] = \mathbb{E}[|S_X|]/2^n \le m/2^n$。未撞车时 $R(x^*)$ 与 $h$ 独立且均匀，匹配率恰为 $1/2$；撞车时至多为 $1$：
  $$
  \Pr_{R \sim \mathcal{R}_n}[D_A^R = 1] \le \frac{1}{2}(1 - \Pr[E_{\text{hit}}]) + \Pr[E_{\text{hit}}] = \frac{1}{2} + \frac{1}{2}\Pr[E_{\text{hit}}] \le \frac{1}{2} + \frac{m}{2^{n+1}}.
  $$
- 两式相减，策略 A 的区分优势下界为：
  $$
  \mathrm{Adv}(D_A) \ge (1 - \delta)(1 - \varepsilon) - \frac{1}{2} - \frac{m}{2^{n+1}} = \frac{1}{2} - \varepsilon - \delta + \varepsilon\delta - \frac{m}{2^{n+1}}.
  $$

**2. 策略 B（$x^* \sim U_n \setminus S_X$）**：
（只要 $m < 2^n$，可以通过拒绝采样高效实现：反复采样 $x^* \sim U_n$ 直到 $x^* \notin S_X$，每次接受概率 $\ge 1 - m/2^n \ge 1/2$，期望只需至多 $2$ 次尝试！）
- 当 $\mathcal{O} = R$ 时：由于 $x^* \notin S_X$ 严格成立，$R(x^*)$ 从未被查询过，与训练集及 $h$ 完全独立，因此**精确有**：
  $$
  \Pr_{R \sim \mathcal{R}_n}[D_B^R = 1] = \frac{1}{2}.
  $$
- 当 $\mathcal{O} = F_k$ 时：固定任意使 $G$ 发生的 $(k, S, r_A)$，记事件 $E_{\text{err}} := \{h(x) \neq F_k(x)\}$ 与 $A_{\text{fresh}} := \{x \notin S_X\}$（对 $x \sim U_n$）。已知 $\Pr[E_{\text{err}}] \le \varepsilon$ 且 $\Pr[A_{\text{fresh}}] = 1 - |S_X|/2^n \ge 1 - m/2^n$。因此条件错误率为：
  $$
  \Pr_{x^* \sim U_n \setminus S_X}[h(x^*) \neq F_k(x^*)] = \Pr[E_{\text{err}} \mid A_{\text{fresh}}] = \frac{\Pr[E_{\text{err}} \cap A_{\text{fresh}}]}{\Pr[A_{\text{fresh}}]} \le \frac{\Pr[E_{\text{err}}]}{\Pr[A_{\text{fresh}}]} \le \frac{\varepsilon}{1 - m/2^n}.
  $$
  于是匹配率至少为 $(1 - \delta)\!\left(1 - \frac{\varepsilon}{1 - m/2^n}\right)$。
- 两式相减，策略 B 的区分优势下界为：
  $$
  \mathrm{Adv}(D_B) \ge (1 - \delta)\!\left(1 - \frac{\varepsilon}{1 - m/2^n}\right) - \frac{1}{2} = \frac{1}{2} - \varepsilon - \delta + \varepsilon\delta - (1 - \delta)\frac{\varepsilon m}{2^n - m}.
  $$
（有趣的是，当 $\varepsilon \le 1/2$ 时，修正项 $(1 - \delta)\frac{\varepsilon m}{2^n - m}$ 通常还略小于策略 A 的 $\frac{m}{2^{n+1}}$，而且 $\mathcal{O} = R$ 时的概率严格锁定在 $1/2$！）

**3. 极弱 PAC 学习检验**：代入 $\varepsilon = \frac{1}{2} - \frac{1}{n^2}$ 与 $\delta = \frac{1}{4n^2}$：
$$
\frac{1}{2} - \varepsilon - \delta + \varepsilon\delta = \frac{1}{n^2} - \frac{1}{4n^2} + \frac{1}{4n^2}\!\left(\frac{1}{2} - \frac{1}{n^2}\right) = \frac{3}{4n^2} + \frac{1}{8n^2} - \frac{1}{4n^4} = \frac{7}{8n^2} - \frac{1}{4n^4}.
$$
由于 $m = \operatorname{poly}(n)$，撞车修正项 $m/2^{n+1} = \operatorname{negl}(n)$。因此对所有足够大的 $n$，区分优势满足
$$
\mathrm{Adv}(D_A) \ge \frac{1}{2n^2},
$$
这是一个**非可忽略的逆多项式优势**，依然彻底击穿了 PRF 的安全性！这说明 PRF 不仅排除了高精度强 PAC 学习，连比抛硬币只强 $1/\operatorname{poly}(n)$ 的极弱学习也被一并封死。
:::
:::
