计算复杂性理论常被戏称为“复杂性动物园（Complexity Zoo）”，但截至 **2026 年 12 月**，真正支撑现代算法、密码学、代数几何与 AI 理论核心骨架的类只有约 **35 个**。阅读本图谱时，只需抓住三个正交坐标：**消耗什么资源**（时间 / 空间 / 电路深度 / 随机性 / 查询数 / 算术门数）、**允许什么模型**（确定性 / 非确定性 / 并行 / 交互 / 量子 / 代数电路）、以及**接受语义是什么**（判定 / 搜索 / 计数 / 近似 / 局部抽检 / 多项式计算）。

:::insight 读表前必读：2026 四级确定性标尺
2025–2026 年间，计算复杂性理论经历了前所未有的结构性剧变——既有经典顶会同行评议定论，也有 AI 参与发现并附带 Lean 4 形式化的重磅手稿。本图谱严格采用以下四级标尺，**绝不混淆状态**：

| 标记 | 确定性等级 | 学术含义与代表条目 |
| --- | --- | --- |
| 🟢 | **经典定论 / 顶会同行评议确认** | 经长期检验或顶级会议/期刊全面评议确认（如 Cook–Levin、Savitch、Razborov–Smolensky、Sum-Check / $\mathsf{IP}=\mathsf{PSPACE}$、Cook–Mertz STOC 2024、Ryan Williams STOC 2025 / JACM 2026） |
| 🔵 | **2026 突破 · 多方独立验证或已有初等人类证明** | 2026 年重大突破，已有双独立形式化核验、独立人类简化证明或经学界广泛复核（如 3SUM $O(n^{1.9992})$ 与 APSP $O(n^{2.9995})$ 及其简化、ETH/SETH 双独立 Lean 4 证伪与 ECCC 初等 GIR 人类证明、Quantum Pessiland 相对化构造） |
| 🟣 | **2026 前沿 · 附 Lean 4 机器形式化，全面人工同行评审进行中** | 附带机器校验 Lean 4 代码，但全面的人工语义对齐、可读化整理与顶会/期刊评审仍在进行中（如 $\mathsf{VP}\neq\mathsf{VNP}$ over every field、$\omega=9/4$、Valiant 层级分离、UGC、$\mathsf{L}=\mathsf{RL}=\mathsf{BPL}$、有界秩结构化格银河系准多项式量子算法） |
| 🟡 | **截至 2026.12 依然严格开放** | 未解决的核心难题或条件性假设（如 $\mathsf{P}$ vs $\mathsf{NP}$、$\mathsf{NP}$ vs $\mathsf{coNP}$、$\mathsf{P}$ vs $\mathsf{BPP}$、$\mathsf{TC}^0$ vs $\mathsf{NC}^1$、$\mathsf{ACC}^0$ vs $\mathsf{TC}^0$、$\mathsf{NL}$ vs $\mathsf{L}$、OV 假设、MCSP、经典 Pessiland、一般无结构 LWE、$\mathsf{BQP}$ vs $\mathsf{NP}$） |
:::

:::warning 读表前再分清“一致（Uniform）”与“非一致（Non-uniform）”
布尔电路类（$\mathsf{AC}^0, \mathsf{TC}^0, \mathsf{NC}^1, \mathsf{NC}$）有两个版本：**非一致版**允许每个输入长度 $n$ 自由换一张毫不相关的电路（因此它们全部自动落在 $\mathsf{P/poly}$ 里，甚至可能包含不可计算语言！）；**一致版**（如 $\mathsf{L}$-uniform 或 $\mathsf{DLOGTIME}$-uniform）要求存在对数空间/对数时间算法把第 $n$ 张电路生成出来，这样才能与 $\mathsf{L}, \mathsf{NL}, \mathsf{P}$ 做严格包含比较。例如 Merrill & Sabharwal (2023) 证明对数精度 Transformer 落在 **$\mathsf{L}$-uniform $\mathsf{TC}^0$** 内。同理，代数电路族 $\mathsf{VP}, \mathsf{VNP}$ 默认研究非一致多项式规模族。
:::

## 0. 核心包含关系总览图（2026 年 12 月版）

下面这张骨架图展示了课程 M0–M8 最常用的主链（箭头或 $\subseteq$ 表示“左/下包含于右/上”；标 `≠` 并附 🟢 为经典已证真包含，标 🟣 为 Lean 4 形式化审校中，其余未标分离均仍为 🟡 严格开放）：

```text
【不可判定之外】  RE  (停机问题、MIP* = RE 🟢)
                  │
【指数层级】      NEXP  (≠ NP 🟢, ⊈ ACC⁰ 🟢)
                  │
                  EXPTIME  (≠ P 🟢)
                  │
【多项式空间】    PSPACE  =  NPSPACE  =  IP  (🟢)
                  │  (注: Williams 2025/2026 🟢: DTIME(t) ⊆ DSPACE(√(t log t)))
                  │
【计数与量子】    P^#P = P^PP  ⊇  PH  (Toda 定理 🟢)
                  │
                  PP  ⊇  BQP  ⊇  BPP  (BQP vs NP 🟡; P vs BPP 🟡)
                  │
【验证与交互】    AM ⊇ NP  (NP = PCP(O(log n), O(1)) 🟢; UGC 🟣 审校中)
                  │
【搜索族 TFNP】   FP ⊆ CLS = PPAD ∩ PLS ⊆ {PPAD, PLS} ⊆ TFNP ⊆ FNP
                  │
【经典多项式】    P  ⊇  NC  ⊇  NC²  ⊇  NL (= coNL 🟢)  ⊇  BPL  ⊇  RL  ⊇  L  ⊇  NC¹
                  │    (L ⊆ RL ⊆ BPL ⊆ DSPACE(log^{3/2} n / √log log n) 🟢;
                  │     L = RL = BPL [OpenAI 2026 🟣 审校中])
                  │
【浅层并行电路】  TC⁰  ⊇  ACC⁰  ⊇  AC⁰[p]  ≠  AC⁰  (🟢)
                  │    (ACC⁰ vs TC⁰ 🟡; TC⁰ vs NC¹ 🟡; NC¹ vs L 🟡; L vs NL 🟡)

【代数并行分支】  VF  ⊆  VBP  ⊆  VP  ≠  VNP  (VP ≠ VNP over every field 🟣;
 (Valiant 1979)       (det_n)        (perm_n [char≠2], HC_n)
                      (注: 代数 ≠ 布尔，绝不自动推出 P ≠ NP！)
```

---

## 1. 并行与布尔电路族

所有布尔电路类默认由多项式规模 $n^{O(1)}$ 的布尔电路族组成；无界扇入（unbounded fan-in）门允许任意多个输入连入同一门，有界扇入（bounded fan-in）门输入数至多为 $2$。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离（含标尺） | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{AC}^0$ | 常数深度、多项式规模、含无界扇入 `AND/OR/NOT` 门的电路族 | `OR`、`AND`、任意常数项 CNF/DNF；**不含** `PARITY`、`MAJ` | $\mathsf{AC}^0 \subsetneq \mathsf{AC}^0[p] \subsetneq \mathsf{TC}^0$（🟢 Furst–Saxe–Sipser、Ajtai、Håstad） | 常数精度、常数层、无阈值能力的极简 Transformer 上界（Li et al. 2024）— **M2** |
| $\mathsf{AC}^0[p]$ | 在 $\mathsf{AC}^0$ 基础上允许无界扇入 `MOD_p` 门（$p$ 为固定素数） | `MOD_p`；**不含** `MOD_q`（素数 $q \neq p$）及 `MAJ` | $\mathsf{AC}^0 \subsetneq \mathsf{AC}^0[p]$；对不同素数 $p \neq q$，$\mathsf{AC}^0[p]$ 与 $\mathsf{AC}^0[q]$ 均不含对方（🟢 Razborov–Smolensky） | 说明低次 $\mathbb{F}_p$ 多项式逼近能力边界，区分奇偶与一般模数计数 — **M2** |
| $\mathsf{ACC}^0$ | 常数深度、多项式规模、允许 `AND/OR/NOT` 及固定常数 $m \ge 2$ 的 `MOD_m` 门（即 $\bigcup_{m \ge 2} \mathsf{AC}^0[m]$） | 所有固定常数模计数 `MOD_m` | $\mathsf{AC}^0[p] \subseteq \mathsf{ACC}^0 \subseteq \mathsf{TC}^0$；$\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（非一致，🟢 Williams 2011/2014）；$\mathsf{ACC}^0$ vs $\mathsf{TC}^0$（🟡 开放） | 常数深度代数/模门表达天花板；算法方法反推电路下界的标杆 — **M2, M7** |
| $\mathsf{TC}^0$ | 常数深度、多项式规模、含无界扇入阈值门 `THR`（等价于 `MAJ`）的电路族 | 迭代整数乘法、排序、`MAJ`、`PARITY` | $\mathsf{ACC}^0 \subseteq \mathsf{TC}^0 \subseteq \mathsf{NC}^1$；$\mathsf{TC}^0$ vs $\mathsf{NC}^1$（🟡 开放） | **核心**：对数精度 Transformer 与线性 SSM（S4/Mamba）的共同上界（$\mathsf{L}$-uniform $\mathsf{TC}^0$）— **M2** |
| $\mathsf{NC}^1$ | $O(\log n)$ 深度、多项式规模、有界扇入（扇入 $2$）`AND/OR/NOT` 电路族 | 布尔公式求值（`BFV`）、正则语言（`NC¹` 包含全部正则语言，如 $S_5$ 字问题 `NC¹`-complete） | $\mathsf{TC}^0 \subseteq \mathsf{NC}^1 \subseteq \mathsf{L}$；与 $\mathsf{TC}^0$、$\mathsf{L}$ 分离均（🟡 开放）；等价于宽 $5$ 分支程序（🟢 Barrington 1989） | 衡量“能否追踪非交换有限状态（如 $S_5$、棋局/代码变量状态）”的标尺 — **M2** |
| $\mathsf{NC}$ | 对某个常数 $k \ge 1$，$O(\log^k n)$ 深度、多项式规模、有界扇入电路族（$\bigcup_k \mathsf{NC}^k$） | 行列式计算、图连通性、矩阵求逆（均在 $\mathsf{NC}^2$ 中） | $\mathsf{NC}^1 \subseteq \mathsf{L} \subseteq \mathsf{NL} \subseteq \mathsf{NC}^2 \subseteq \mathsf{NC} \subseteq \mathsf{P}$；$\mathsf{NC}$ vs $\mathsf{P}$（🟡 开放） | $O(\log n)$ 层 Transformer / MPC 多轮并行计算能高效求解的问题族（Sanford–Hsu–Telgarsky 2024）— **M2** |
| $\mathsf{P/poly}$ | 非一致多项式规模布尔电路族（等价于带多项式长度建议串 `advice` 的 $\mathsf{P}$） | 包含一切 $\mathsf{P}$、$\mathsf{BPP}$ 及部分不可判定一元语言 | $\mathsf{P} \subseteq \mathsf{BPP} \subseteq \mathsf{P/poly}$（🟢 Adleman 1978）；若 $\mathsf{NP} \subseteq \mathsf{P/poly}$ 则 $\mathsf{PH}$ 坍塌至第二层（🟢 Karp–Lipton 1980） | 固定参数规模、允许随长度 $n$ 自由更换权重的前馈神经网络表达边界 — **M2, M4, M7** |

---

## 2. 空间与随机空间族

空间复杂性只计算**读写工作带**所占用的单元数（输入带只读、不计入空间），因此允许亚线性空间如 $O(\log n)$。2024–2026 年，这一族因 **Cook–Mertz**、**Ryan Williams** 以及对数空间去随机化手稿而成为全学科焦点。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离（含标尺） | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{L}$ | 确定性图灵机在 $O(\log n)$ 工作空间内可判定的语言类 | 无向图可达性 `UST-CONN`（🟢 Reingold 2008，算法在 $\mathsf{L}$ 中） | $\mathsf{NC}^1 \subseteq \mathsf{L} \subseteq \mathsf{RL} \subseteq \mathsf{BPL} \subseteq \mathsf{NL}$；$\mathsf{L} \subsetneq \mathsf{PSPACE}$（🟢 空间层级定理）；`TreeEval` $\in \mathsf{DSPACE}(O(\log n \cdot \log\log n))$（🟢 Cook–Mertz STOC 2024）；$\mathsf{L}$ vs $\mathsf{NL}$（🟡 开放） | 极小固定状态（$O(\log n)$ 比特记忆）的流式推理与单遍扫描算法上限 — **M0, M2, M3** |
| $\mathsf{RL}$ | 单边有错对数空间随机图灵机（工作空间 $O(\log n)$、运行时间 $\mathrm{poly}(n)$、只读随机带）：$x \in L \implies \Pr \ge 1/2$，$x \notin L \implies \Pr = 0$ | 无向图随机游走可达性原型（后被 Reingold 确定性化至 $\mathsf{L}$） | 经典去随机化：$\mathsf{RL} \subseteq \mathsf{BPL} \subseteq \mathsf{DSPACE}(O(\log^{3/2} n))$（🟢 Saks–Zhou 1999），改进至 $O(\log^{3/2} n / \sqrt{\log\log n})$（🟢 Hoza 2021）；**$\mathsf{L}=\mathsf{RL}=\mathsf{BPL}$**（🟣 OpenAI `openai/math` Item 103, 2026.09/10，审校中） | 评估受限显存流式验证与低内存随机草图算法能否完全去随机化 — **M0, M4** |
| $\mathsf{BPL}$ | 双边有错对数空间随机图灵机（工作空间 $O(\log n)$、运行时间 $\mathrm{poly}(n)$、只读随机带）：双边误差 $\le 1/3$ | 有界宽度只读分支程序（ROBP）的期望近似估计 | $\mathsf{L} \subseteq \mathsf{RL} \subseteq \mathsf{BPL} \subseteq \mathsf{DSPACE}(O(\log^{3/2} n))$（🟢 Saks–Zhou 1999）；**$\mathsf{L}=\mathsf{RL}=\mathsf{BPL}$**（🟣 OpenAI 2026.09/10，附 Lean 4 审校中） | 空间受限伪随机生成器（PRG）与低内存流式概率估计的终极标尺 — **M0, M4** |
| $\mathsf{NL}$ | 非确定性图灵机在 $O(\log n)$ 工作空间内可判定的语言类 | 有向图可达性 `ST-CONN`、`2-SAT`（均为 $\mathsf{NL}$-complete） | $\mathsf{L} \subseteq \mathsf{BPL} \subseteq \mathsf{NL} = \mathsf{coNL} \subseteq \mathsf{NC}^2$（🟢 Immerman–Szelepcsényi 1988）；$\mathsf{L}$ vs $\mathsf{NL}$（🟡 开放） | 对数内存下的图搜索与逻辑蕴含链校验；常作为线性 CoT 的对照界 — **M0, M2** |
| $\mathsf{PSPACE}$ | 确定性图灵机在 $\mathrm{poly}(n)$ 工作空间内可判定的语言类 | 真量化布尔公式 `TQBF`、广义地理游戏（`PSPACE`-complete） | $\mathsf{PH} \subseteq \mathsf{PSPACE} = \mathsf{NPSPACE} = \mathsf{IP}$（🟢）；与 $\mathsf{P}$、$\mathsf{NP}$、$\mathsf{EXPTIME}$ 分离均（🟡 开放） | 双人完美信息零和博弈（如 AI 辩论理想均衡）的计算能力上限 — **M0, M5** |
| $\mathsf{NPSPACE}$ | 非确定性图灵机在 $\mathrm{poly}(n)$ 工作空间内可判定的语言类 | 同 $\mathsf{PSPACE}$ | $\mathsf{NPSPACE} = \mathsf{PSPACE}$（🟢 Savitch 1970，空间仅平方膨胀） | 表明在多项式工作空间预算下，“猜路径”不比“确定性搜索”更强 — **M0** |

:::theorem 2025–2026 时空革命核心定论：Ryan Williams 平方根空间模拟（🟢）
基于 **Cook & Mertz (STOC 2024 🟢)** 将树求值（`TreeEval`）压入 $O(\log n \cdot \log\log n)$ 空间的催化计算突破，**Ryan Williams (STOC 2025 Best Paper / JACM 2026 🟢)** 击穿了维持 50 年的 Hopcroft–Paul–Valiant（$O(t/\log t)$）空间壁垒，证明对所有 $t(n) \ge n$ 的多带图灵机：
$$
\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}\bigl(O(\sqrt{t \log t})\bigr).
$$
直接推论是：有界扇入规模 $s$ 的电路可在 $\sqrt{s}\cdot \mathrm{poly}(\log s)$ 空间求值，且存在明确的多项式空间分离（多带图灵机模型下）：对任意 $\varepsilon > 0$，
$$
\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}(n^{2-\varepsilon}).
$$
这是半个世纪以来向 $\mathsf{P}$ vs $\mathsf{PSPACE}$ 迈出的最震撼一步（尽管仍远未达到 $\mathsf{DSPACE}(n) \not\subseteq \mathsf{P}$）。
:::

---

## 3. 时间与验证族

这一族刻画“串行计算步数”与“可验证性不对称”，是整个复杂性理论与现代测试时计算（Test-Time Compute）的基石。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离（含标尺） | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{P}$ | 确定性图灵机在 $\mathrm{poly}(n)$ 时间内可判定的语言类 | 电路求值 `CVP`、线性规划、最大流（`CVP` 为 $\mathsf{P}$-complete） | $\mathsf{P} \subseteq \mathsf{NP} \cap \mathsf{coNP}$；$\mathsf{P} \subsetneq \mathsf{EXPTIME}$（🟢 时间层级定理）；$\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(O(\sqrt{t\log t}))$（🟢 Williams 2025/2026） | 多项式步数 CoT 赋能对数精度 Transformer 精确刻画的上限（Merrill–Sabharwal 2024）— **M0, M1, M2** |
| $\mathsf{NP}$ | 存在多项式长度证据 $y$ 及 $\mathsf{P}$ 内验证器 $V$，使 $x \in L \iff \exists y\, V(x,y)=1$ | `SAT`、`3-SAT`、`IND-SET`、`Circuit-SAT`（🟢 Cook–Levin 1971） | $\mathsf{P} \subseteq \mathsf{NP} \subseteq \mathsf{PH} \subseteq \mathsf{PSPACE}$；$\mathsf{P}$ vs $\mathsf{NP}$ 与 $\mathsf{NP}$ vs $\mathsf{coNP}$ 均（🟡 开放）；**注意**：`3-SAT` 存在 $2^{o(n)}$ 亚指数算法（ETH 证伪 🔵），**不**意味着 $\mathsf{P}=\mathsf{NP}$！ | **RLVR 第一性原理**：生成答案难、验证奖励容易；$\mathsf{NP}$ 覆盖单轮可验证任务 — **M1, M3, M5** |
| $\mathsf{coNP}$ | 补语言在 $\mathsf{NP}$ 中的语言类，即 $x \in L \iff \forall y\, V(x,y)=1$ | 重言式 `TAUT`、`UNSAT`（均为 $\mathsf{coNP}$-complete） | $\mathsf{P} \subseteq \mathsf{NP} \cap \mathsf{coNP}$；$\mathsf{NP}$ vs $\mathsf{coNP}$（🟡 开放，主流猜想不相等） | 验证“不存在反例 / 模型绝无漏洞”比给出一个反例难得多的形式根源 — **M1** |
| $\mathsf{PH}$ | 多项式层级：$\bigcup_{k \ge 0} \Sigma_k^{\mathsf{P}}$，其中 $\Sigma_k^{\mathsf{P}}$ 允许常数 $k$ 轮 $\exists/\forall$ 交替量词验证（等价于反复挂 $\mathsf{NP}$ 预言机） | 第 $k$ 层有 $\Sigma_k\text{-SAT}$ 完备；整个 $\mathsf{PH}$ 若有完全问题则会在有限层坍塌 | $\mathsf{NP} \cup \mathsf{coNP} \subseteq \mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}} \subseteq \mathsf{PSPACE}$；是否无限真分层（🟡 开放） | 多轮有限次“提方案—找漏洞—再修补”博弈及 AI 安全鲁棒验证层级 — **M1, M4, M5** |
| $\mathsf{EXPTIME}$ | 确定性图灵机在 $2^{\mathrm{poly}(n)}$ 时间内可判定的语言类 | 广义 $n \times n$ 国际象棋（无五十步和棋限制）及带指数步数时钟的模拟问题 | $\mathsf{P} \subsetneq \mathsf{EXPTIME}$（🟢 时间层级定理）；$\mathsf{PSPACE} \subseteq \mathsf{EXPTIME}$ | 穷举超大规模策略树与暴力搜索参数空间的现实算力高墙 — **M0, M1** |
| $\mathsf{NEXP}$ | 非确定性图灵机在 $2^{\mathrm{poly}(n)}$ 时间内可判定的语言类 | 简洁编码电路的 `Succinct-3SAT`（输入长度仅 $\log$ 级，展开后为指数级 3-SAT） | $\mathsf{NP} \subsetneq \mathsf{NEXP}$（🟢 非确定性时间层级定理）；$\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（🟢 Williams 2011/2014） | 元复杂性与电路下界突破口；对应多证明者交互 $\mathsf{MIP}=\mathsf{NEXP}$ — **M0, M7** |

---

## 4. 搜索与优化族

深度学习训练和博弈均衡不是问“解存不存在”（解**保证存在**！），而是问“**怎么把它找出来**”——这正是总搜索问题 $\mathsf{TFNP}$ 的舞台。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离（含标尺） | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{FNP}$ | 搜索问题类：给定多项式可检验关系 $R(x,y)$（$\lvert y \rvert \le \mathrm{poly}(\lvert x \rvert)$），求一个满足 $R(x,y)$ 的 $y$（不存在则答“无”） | `FSAT`（找出 `SAT` 的具体满足赋值） | $\mathsf{FP} \subseteq \mathsf{TFNP} \subseteq \mathsf{FNP}$；$\mathsf{FP}=\mathsf{FNP} \iff \mathsf{P}=\mathsf{NP}$ | 一般约束求解与无保证可解的程序综合搜索问题 — **M1** |
| $\mathsf{TFNP}$ | 全函数搜索类：$\mathsf{FNP}$ 中**保证每个输入都存在解**（$\forall x\,\exists y\, R(x,y)$）的问题子类 | 无已知完全问题（语义类）；包含 $\mathsf{PLS}, \mathsf{PPAD}, \mathsf{CLS}$ | 若某个 $\mathsf{TFNP}$ 问题在多一搜索归约下是 $\mathsf{FNP}$-hard，则 $\mathsf{NP}=\mathsf{coNP}$ | 涵盖梯度下降驻点、不动点与均衡计算的总搜索宇宙 — **M1, M8** |
| $\mathsf{PLS}$ | 多项式局部搜索：由多项式可计算的势函数、初始解与邻域组成，求任一**局部极值** | 加权图 `LOCAL-MAX-CUT`（翻转单点邻域） | $\mathsf{FP} \subseteq \mathsf{CLS} \subseteq \mathsf{PLS} \subseteq \mathsf{TFNP}$；$\mathsf{FP}$ vs $\mathsf{PLS}$（🟡 开放） | 离散组合优化、贪心局部下降算法终止态的复杂度 — **M1** |
| $\mathsf{PPAD}$ | 指数大有向图中已知一个入度 $0$ 出度 $1$ 起点，按有向奇偶论证求另一个端点 | `End-of-the-Line`、`2D-Sperner`、双人纳什均衡 `Nash` | $\mathsf{FP} \subseteq \mathsf{CLS} \subseteq \mathsf{PPAD} \subseteq \mathsf{TFNP}$；$\mathsf{FP}$ vs $\mathsf{PPAD}$（🟡 开放） | 多智能体博弈、GAN/RL 对抗均衡与不动点计算（Daskalakis–Goldberg–Papadimitriou）— **M1, M8** |
| $\mathsf{CLS}$ | 连续局部搜索：既有连续势函数下降、又有 Brouwer 不动点保证的连续驻点搜索 | 约束梯度下降 **KKT 驻点**（🟢 Fearnley et al. STOC 2021） | **$\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$**（🟢 已证）；$\mathsf{FP}$ vs $\mathsf{CLS}$（🟡 开放） | **非凸优化与梯度下降最坏情况复杂性的精确归宿** — **M1** |

---

## 5. 随机、计数与量子族

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离（含标尺） | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{RP}$ | 单边有错随机多项式时间：$x \in L \implies \Pr[M(x)=1] \ge 1/2$；$x \notin L \implies \Pr[M(x)=1] = 0$ | 组合语言中的单边随机检测（如“多项式**非**恒等”`non-PIT`） | $\mathsf{P} \subseteq \mathsf{ZPP} \subseteq \mathsf{RP} \subseteq \mathsf{NP} \cap \mathsf{BPP}$；$\mathsf{P}$ vs $\mathsf{RP}$（🟡 开放） | “抓到反例就百分百确诊”的随机测试与漏洞挖掘 — **M4** |
| $\mathsf{coRP}$ | $\mathsf{RP}$ 的补类：$x \in L \implies \Pr[M(x)=1] = 1$；$x \notin L \implies \Pr[M(x)=1] \le 1/2$ | 多项式恒等测试 `PIT`（Schwartz–Zippel 引理） | $\mathsf{P} \subseteq \mathsf{ZPP} \subseteq \mathsf{coRP} \subseteq \mathsf{BPP} \cap \mathsf{coNP}$；$\mathsf{P}$ vs $\mathsf{coRP}$（🟡 开放） | 神经网络代数算子与计算图等价性的随机指纹校验 — **M4** |
| $\mathsf{ZPP}$ | 零误差期望多项式时间（Las Vegas 算法），等价于 $\mathsf{RP} \cap \mathsf{coRP}$ | 零误差素性测试原型、多项式根查找 | $\mathsf{P} \subseteq \mathsf{ZPP} = \mathsf{RP} \cap \mathsf{coRP} \subseteq \mathsf{BPP}$ | 输出结果百分百可靠、仅运行时间带随机波动的算法 — **M4** |
| $\mathsf{BPP}$ | 双边有错随机多项式时间：$x \in L \implies \Pr[M(x)=1] \ge 2/3$；$x \notin L \implies \Pr[M(x)=1] \le 1/3$ | 多数随机采样检验、多项式近似算法（放大后误差可指数小） | $\mathsf{P} \subseteq \mathsf{BPP} \subseteq \mathsf{P/poly}$ 且 $\subseteq \Sigma_2^{\mathsf{P}} \cap \Pi_2^{\mathsf{P}}$（🟢）；$\mathsf{P}$ vs $\mathsf{BPP}$（🟡 开放，主流猜想相等） | 随机梯度/随机校验算法的标准模型；“硬度换随机性”的主角 — **M4, M6** |
| $\mathsf{PP}$ | 无界误差概率多项式时间：$x \in L \iff \Pr[M(x)=1] > 1/2$（允许优势指数小） | `MAJ-SAT`（超过一半赋值满足给定公式） | $\mathsf{NP} \cup \mathsf{coNP} \cup \mathsf{BQP} \subseteq \mathsf{PP} \subseteq \mathsf{PSPACE}$；$\mathsf{P}^{\mathsf{PP}} = \mathsf{P}^{\mathsf{\#P}}$（🟢） | 精细概率归一化与全局多数表决；因优势可指数小，现实中无法直接采样模拟 — **M4, M8** |
| $\mathsf{\#P}$ | 函数计数类：统计某个 $\mathsf{NP}$ 验证器对给定输入 $x$ 的合法证据总数 $\lvert\{y : V(x,y)=1\}\rvert$ | `#SAT`、`0-1` 矩阵积和式 `Permanent`（🟢 Valiant 1979，均为 $\mathsf{\#P}$-complete） | $\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}}$（🟢 Toda 1991）；`Det` $\in \mathsf{P}$ 但 `Perm` 为 $\mathsf{\#P}$-complete | **概率生成模型配分函数 $Z$**、精确贝叶斯边际概率的计算高墙（需 MCMC 破局）— **M4** |
| $\mathsf{BQP}$ | 量子多项式时间：多项式规模一致量子电路族以双边误差 $\le 1/3$ 判定的（承诺）问题类 | 整数分解（Shor 🟢）；无结构搜索仅二次加速（Grover / BBBV 🟢）；**格问题必须精准二分**：一般无结构 LWE（🟡 开放，伴随工作甚至加固其基础）vs 有界秩结构化格（整数格/模格）的银河系准多项式量子算法（🟣 Anthropic 2026.11，**不**威胁现实 `ML-KEM`/`ML-DSA`） | $\mathsf{BPP} \subseteq \mathsf{BQP} \subseteq \mathsf{PP} \subseteq \mathsf{PSPACE}$；$\mathsf{BQP}$ vs $\mathsf{NP}$ 与 $\mathsf{BPP}$ vs $\mathsf{BQP}$ 均（🟡 开放）；相对化语境存在 `Quantum Pessiland`（🔵 Chen–Morimae–Yamakawa 2026.08） | 量子机器学习与后量子密码边界：破 RSA/ECC，但**不**能靠暴力加速击穿一般 $\mathsf{NP}$ 搜索，现实 NIST PQC 标准依然安全 — **M6, M8** |

---

## 6. 交互与局部检验族

这一族彻底改写了“什么是证明”：证明不再是一张静态死板的纸，而是一场**靠随机挑战与博弈逼真**的动态协议，或一份**只需抽查常数个比特**的编码卷子。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型问题 | 核心包含与分离（含标尺） | AI 时代直接对应物与模块 |
| --- | --- | --- | --- | --- |
| $\mathsf{IP}$ | 交互式证明：$\mathsf{BPP}$ 验证者 $V$ 与无界证明者 $P$ 交互 $\mathrm{poly}(n)$ 轮（允许私币或公币），完备性 $\ge 2/3$、健全性 $\le 1/3$ | `TQBF`、Sum-Check、`#SAT`（$\mathsf{IP}$-complete） | **$\mathsf{IP} = \mathsf{PSPACE}$**（🟢 LFKN 1990、Shamir 1992）；公币与私币在能力上等价 | **可扩展监督（Scalable Oversight）**：弱验证者监督强模型的理论上限、双高效辩论 — **M5** |
| $\mathsf{AM}$ | Arthur–Merlin 协议：2 轮**公币**交互（$V$ 发随机币 $\to$ $P$ 回复证据 $\to$ $V$ 确定性多项式检验）；等价于任意常数轮公币交互 | 图不同构 `GNI` $\in \mathsf{AM}$（故图同构 `GI` $\in \mathsf{NP} \cap \mathsf{coAM}$） | $\mathsf{NP} \subseteq \mathsf{AM} \subseteq \Pi_2^{\mathsf{P}} \cap \mathsf{IP}$；$\mathsf{AM}$ vs $\mathsf{NP}$（🟡 开放，主流猜想相等） | “随机抽题考强模型”的单轮监督框架；若 `coNP` $\subseteq \mathsf{AM}$ 则 $\mathsf{PH}$ 坍塌 — **M5** |
| $\mathsf{PCP}$ | 概率可检验证明：$\mathsf{PCP}(r(n), q(n))$ 表示 $V$ 消耗 $O(r(n))$ 随机比特、**仅非自适应读取 $O(q(n))$ 个证明比特**即可检验，完备性 $1$、健全性 $1/2$ | **$\mathsf{NP} = \mathsf{PCP}(O(\log n), O(1))$**；衍生出 `MAX-3SAT` 与唯一博弈近似硬度 | $\mathsf{PCP}$ 定理（🟢 Arora–Safra、ALMSS、Dinur 2007）；**唯一博弈猜想 UGC**（🟣 OpenAI Family 102, 2026.10；Moshkovitz ECCC TR26-353 导读） | 超短抽检（如抽查推理链常数个位置）与 **AI 不可近似优化障碍** — **M5** |

:::details 补充边界：多证明者交互 $\mathsf{MIP}$ 与量子纠缠 $\mathsf{MIP}^*$
如果把证明者增加为**两个相互隔离、不能串通**的无界证明者，能力立刻从 $\mathsf{PSPACE}$ 暴涨至 **$\mathsf{MIP} = \mathsf{NEXP}$**（🟢 Babai–Fortnow–Lund 1991）；如果再允许两个隔离证明者预先共享量子纠缠比特，更是惊人地达到停机问题层级 **$\mathsf{MIP}^* = \mathsf{RE}$**（🟢 Ji–Natarajan–Vidick–Wright–Yuen 2020）。这解释了为什么 AI 对齐研究中“隔离双智能体交叉盘问”在模型假设上远比单证明者更强——但也最怕发生暗中串通（collusion）。
:::

---

## 7. 代数复杂性族（Valiant 层级：$\mathsf{VF}, \mathsf{VBP}, \mathsf{VP}, \mathsf{VNP}$）

Valiant (1979) 提出了布尔复杂性在任意域 $\mathbb{F}$ 上的代数对应物：研究由多项式族 $\{f_n\}_{n \ge 1}$（变量数与总次数均为 $\mathrm{poly}(n)$ 的 $p$-族）构成的层级，用**算术门（$+,\times$ 及域常数）**计算多项式本身（形式符号意义，而非布尔真值表），并以 **$p$-投影归约**刻画完备性。

| 复杂性类 | 严格一行定义 | 代表完备 / 典型多项式 | 核心包含与 2026 分离（含标尺） | 交叉学科与姊妹课链接 |
| --- | --- | --- | --- | --- |
| $\mathsf{VF}$ | 多项式规模、多项式形式次数的**算术公式**（每个门扇出至多 $1$，计算图为树）族 | 低深度树形收缩多项式；路径/树类显式分离多项式 | $\mathsf{VF} \subseteq \mathsf{VBP} \subseteq \mathsf{VP} \subseteq \mathsf{VNP}$；2026.11 OpenAI 宣称通过路径、树与网格族严格分离 Valiant 层级（🟣 审校中） | 对应张量网络中的树形张量收缩与表达式树展开 — **M4, M7** |
| $\mathsf{VBP}$ | 多项式规模、允许有向无环分层的**代数分支程序（ABP）**族（等价于多项式维度的迭代矩阵乘法元素） | **行列式 $\det_n$**（任意域上均在 $\mathsf{VBP}$ 中，为 $\mathsf{VBP}$-完全代表多项式；🟢 Toda / Malod–Portier 框架） | $\mathsf{VF} \subseteq \mathsf{VBP} \subseteq \mathsf{VP}$；2026.11 OpenAI 宣称严格分离 $\mathsf{VBP}$ 与 $\mathsf{VF}$、$\mathsf{VP}$（🟣 审校中） | 高斯消元、线性代数精确求解与行列式特征多项式的代数上限 — **M4, M7** |
| $\mathsf{VP}$ | 多项式规模、多项式形式次数（formal degree）的**算术电路**族（允许门输出复用） | 可高效算术求值的多变量多项式族；相关几何分支覆盖矩阵乘法指数 $\omega$ | $\mathsf{VBP} \subseteq \mathsf{VP} \subseteq \mathsf{VNP}$；**$\mathsf{VP} \neq \mathsf{VNP}$ over every field**（🟣 Anthropic `vp-vnp` 2026.11.23 & OpenAI Family #379，审校中）；**$\omega = 9/4$**（🟣 OpenAI 2026.11 Family #379，审校中） | 与同站姊妹课 Course 01《[欧氏与算术张量几何](../arithmetic-tensor-geometry/)》直接衔接，详述张量几何与矩阵乘法指数下界 — **M4, M7** |
| $\mathsf{VNP}$ | 可表示为多项式规模 $\mathsf{VP}$ 多项式在超立方体 $\{0,1\}^{\mathrm{poly}(n)}$ 上指数求和的多项式族（代数版 $\mathsf{NP}$ / 计数求和） | **积和式 $\operatorname{perm}_n$**（**仅当 $\mathrm{char}(\mathbb{F}) \neq 2$** 时为 $\mathsf{VNP}$-完全）；**哈密顿圈多项式 $\mathrm{HC}_n$**（**任意域**上均为 $\mathsf{VNP}$-完全，🟢 Valiant 1979） | 2026.11 手稿宣称 $\mathrm{HC}_n$ 与 $\operatorname{perm}_n$（$\mathrm{char} \neq 2$）需要超多项式乃至 $m^{c(\log m)^{1/3}}$ 算术门，进而分离闭包 $\overline{\mathsf{VP}}$ 与 $\mathsf{VNP}$（🟣 审校中） | 生成模型配分函数（多项式版）、永久式采样与代数下界标杆；配合《[欧氏与算术张量几何](../arithmetic-tensor-geometry/)》精读 — **M4, M7** |

:::warning 严防特征 $2$ 混淆与“代数 $\neq$ 布尔”外推
1. **为什么不能只写“$\operatorname{perm}_n$ 在任意域上是 $\mathsf{VNP}$-完全”？** 因为在特征 $2$ 的域（如 $\mathbb{F}_2$）中 $-1 = +1$，此时积和式精确退化为行列式（$\operatorname{perm}_n = \det_n \in \mathsf{VBP}$）！因此在**任意域**上分离 $\mathsf{VP}$ 与 $\mathsf{VNP}$ 必须依赖哈密顿圈多项式 $\mathrm{HC}_n$ 等不依赖特征的完全对象。
2. **$\mathsf{VP} \neq \mathsf{VNP}$ 不等于布尔 $\mathsf{P} \neq \mathsf{NP}$！** 算术电路不能直接做布尔比较、位运算或任意分支，代数下界与布尔电路下界之间至今没有无条件的“一键桥梁”。
:::

---

## 8. “已证 vs 2026 突破 vs 审校中 vs 依然开放 vs 常见误传辟谣”速查红绿灯表

写论文、做技术报告或使用 AI 总结复杂性结论时，最危险的错误就是**混淆确定性等级**——把审校中手稿说成已定论，或把被推翻的前提连带误判其他开放猜想。下表按 2026 年 12 月最新状态核对：

| 状态 | 命题 / 关系 | 依据或当前状态说明 |
| --- | --- | --- |
| 🟢 经典定论 | $\mathsf{AC}^0 \subsetneq \mathsf{AC}^0[p] \subsetneq \mathsf{TC}^0$；$\mathsf{AC}^0[p] \not\subseteq \mathsf{AC}^0[q]$（素数 $p \neq q$） | 开关引理（Håstad）与低次多项式方法（Razborov–Smolensky） |
| 🟢 经典定论 | $\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（非一致） | Williams (2011/2014) 算法方法（亦分离若干更强指数类） |
| 🟢 经典定论 | $\mathsf{P} \subsetneq \mathsf{EXPTIME}$、$\mathsf{NP} \subsetneq \mathsf{NEXP}$、$\mathsf{L} \subsetneq \mathsf{PSPACE}$ | 确定性/非确定性时间层级与空间层级定理（对角化 + 时钟） |
| 🟢 经典定论 | $\mathsf{NL} = \mathsf{coNL}$、$\mathsf{NPSPACE} = \mathsf{PSPACE}$、$\mathsf{RL} \subseteq \mathsf{BPL} \subseteq \mathsf{DSPACE}(O(\log^{3/2} n / \sqrt{\log\log n}))$ | Immerman–Szelepcsényi (1988)、Savitch (1970)、Saks–Zhou (1999) 及 Hoza (2021) |
| 🟢 经典定论 | $\mathsf{IP} = \mathsf{PSPACE}$、$\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}}$、$\mathsf{NP} = \mathsf{PCP}(O(\log n), O(1))$ | LFKN + Shamir (1992)、Toda (1991)、Arora–Safra / ALMSS / Dinur (2007) |
| 🟢 经典定论 | $\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$；$\mathsf{BPP} \subseteq \mathsf{P/poly}$ 且 $\subseteq \Sigma_2^{\mathsf{P}} \cap \Pi_2^{\mathsf{P}}$ | Fearnley et al. (STOC 2021)；Adleman (1978)；Sipser–Gács–Lautemann (1983) |
| 🟢 顶会/期刊定论 | `TreeEval` $\in \mathsf{DSPACE}(O(\log n \cdot \log\log n))$；**$\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(O(\sqrt{t\log t}))$** 与 $\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}(n^{2-\varepsilon})$ | Cook & Mertz (STOC 2024)；**Ryan Williams (STOC 2025 Best Paper / JACM 2026)** 多带图灵机模拟 |
| 🔵 2026 突破 | **ETH / SETH 被证伪**（存在 $2^{o(n)}$ 时间 `3-SAT` / `#3-SAT` 算法） | OpenAI (`openai/math`, 2026.10.26) 与 Anthropic (`anthropics/formal-math/eth`, 2026.10) 双独立 Lean 4 + `nanoda` 内核核验；**Noam Mazor & Rafael Pass (ECCC TR26-347, 2026.11)** 初等 GIR 人类证明 |
| 🔵 2026 突破 | **3SUM $O(n^{1.9992})$ 与 APSP $O(n^{2.9995})$**（证伪经典 3SUM 与 APSP 猜想） | Alman & Vassilevska Williams (`arXiv:2610.06783`, 2026.10.05，Claude 发现薄矩阵乘积核心算法 + Lean 4)；Karingula & Lovett (`arXiv:2610.15663`, 2026.10) 简化证明 |
| 🔵 2026 突破 | 相对化语境存在 **Quantum Pessiland**（平均难且无辅助输入 EFI 对 / 无经典安全 `OWPuzzs`） | Boyang Chen, Tomoyuki Morimae & Takashi Yamakawa (2026.08)，拓展 Impagliazzo 五世界至量子语境 |
| 🟣 Lean 4 审校中 | **$\mathsf{VP} \neq \mathsf{VNP}$ over every field** 与 **Valiant 层级分离（路径/树/网格）** | Anthropic (`anthropics/formal-math/vp-vnp`, 2026.11.23) 与 OpenAI (`openai/math` Family #379, 2026.11)，全面人工同行评议进行中 |
| 🟣 Lean 4 审校中 | **矩阵乘法指数 $\omega = 9/4$**（over every field） | OpenAI (`openai/math` Family #379, 2026.11)，参见姊妹课《[欧氏与算术张量几何](../arithmetic-tensor-geometry/)》 |
| 🟣 Lean 4 审校中 | **唯一博弈猜想（UGC）** | OpenAI (`openai/math` Family 102, 2026.10.06)；**Dana Moshkovitz (ECCC TR26-353, 2026.11)** 技术导读（外层 PCP + 带噪声 Hadamard 舍入内层编码） |
| 🟣 Lean 4 审校中 | **$\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$**（对数空间完全去随机化） | OpenAI (`openai/math` Item 103, 2026.09/10)，全面人工审校进行中 |
| 🟣 Lean 4 审校中 | **有界秩结构化格（整数/模格）银河系准多项式量子算法** | Anthropic (`anthropics/formal-math/lattices`, 2026.11)；CIRG (2026.11.30) 评估称纯属渐近天文常数，不威胁现实 `ML-KEM`/`ML-DSA` |
| 🟡 依然严格开放 | **$\mathsf{P} \neq \mathsf{NP}$** 与 **$\mathsf{NP} \neq \mathsf{coNP}$** | 千禧年难题；仍受相对化、自然证明、代数化三大障碍阻挡 |
| 🟡 依然严格开放 | **$\mathsf{TC}^0 \neq \mathsf{NC}^1$** 与 **$\mathsf{ACC}^0 \neq \mathsf{TC}^0$** | **AI 界高频易错！** 说“Transformer 不能解 $S_5$ 字问题”仍条件于 $\mathsf{TC}^0 \neq \mathsf{NC}^1$ |
| 🟡 依然严格开放 | $\mathsf{NC}^1 \neq \mathsf{L}$、**$\mathsf{L} \neq \mathsf{NL}$**、$\mathsf{NC} \neq \mathsf{P}$、$\mathsf{L} \neq \mathsf{P}$ | 即使 Cook–Mertz 与 Williams 大幅推进时空理解，上述分离均仍未决 |
| 🟡 依然严格开放 | **$\mathsf{P} = \mathsf{BPP}$** 与 **$\mathsf{AM} = \mathsf{NP}$** | 主流猜想相等；与 $\mathsf{L}=\mathsf{RL}=\mathsf{BPL}$ 不同，多项式时间去随机化仍未解决 |
| 🟡 依然严格开放 | **OV 假设（正交向量）** 与 Attention 真正次二次下界 | 注意！**SETH 倒了不等于 OV 倒了**；Softmax Attention 在 $B=\Theta(\sqrt{\log n})$ 处的条件性下界仍依赖 OV |
| 🟡 依然严格开放 | **MCSP**（最小电路规模问题）、**经典 Pessiland**、**单向函数 $\mathrm{OWF}$ 存在** | 决定元复杂性与 Impagliazzo 经典五世界归宿的核心猜想 |
| 🟡 依然严格开放 | **一般无结构 LWE**、**$\mathsf{BQP}$ vs $\mathsf{NP}$**、$\mathsf{BPP} \neq \mathsf{BQP}$ | Anthropic 2026.11 伴随工作反而加固了无结构格理论基础；量子超越一般 $\mathsf{NP}$ 仍无定论 |
| 🟡 依然严格开放 | $\mathsf{PH}$ 无限真分层、$\mathsf{FP} \neq \mathsf{CLS}$ / $\mathsf{PPAD}$ / $\mathsf{PLS}$ | 多项式层级不坍塌及梯度下降/均衡最坏不可解性仍未无条件证明 |
| 🔴 常见误传辟谣 | “$\mathsf{BPP} \subseteq \mathsf{NP}$ 已证明” | **错！** 目前只证出 $\mathsf{BPP} \subseteq \Sigma_2^{\mathsf{P}} \cap \Pi_2^{\mathsf{P}}$，是否落入 $\mathsf{NP}$ 依然开放 |
| 🔴 常见误传辟谣 | “非一致 $\mathsf{TC}^0 \subseteq \mathsf{P}$” | **错！** 非一致电路可编码停机问题的一元版本，只有**一致版** $\mathsf{TC}^0$ 才在 $\mathsf{P}$ 内 |
| 🔴 常见误传辟谣 | “$\mathsf{P} \not\subseteq \mathsf{ACC}^0$ 已证明” | **错！** Williams (2011/2014) 只证明了 $\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$（非一致），$\mathsf{P}$ 能否进非一致 $\mathsf{ACC}^0$ 仍开放 |
| 🔴 常见误传辟谣 | “$\mathsf{TFNP}$ 已被证明存在完全问题” | **错！** 它属于语义类，目前只有语法子类（$\mathsf{PLS}, \mathsf{PPAD}, \mathsf{CLS}$ 等）有完全问题 |
| 🔴 2026 必辟谣 | **“ETH 被证伪 = $\mathsf{P}=\mathsf{NP}$ 或密码学/工业 SAT 求解器崩盘”** | **错！** 亚指数 $2^{o(n)}$ 远非多项式 $n^{O(1)}$，既推不出 $\mathsf{P}=\mathsf{NP}$，也不威胁对称/公钥密码；且现有算法属银河系常数（如要到 $n > 10^{108}$ 天文级规模才开始击败暴力搜索），短期对工程 SAT 求解器零影响 |
| 🔴 2026 必辟谣 | **“SETH 倒了 = OV 与 Attention 二次下界自动被证伪”** | **错！** 经典归约方向是 $\mathrm{SETH} \Rightarrow \mathrm{OV} \Rightarrow \text{Attention 下界}$；逻辑上 $\neg A$ 推不出 $\neg B$。截至 2026.12，OV 假设仍为严格开放 🟡，Attention 的 OV 条件性二次下界未倒 |
| 🔴 2026 必辟谣 | **“$\mathsf{VP}\neq\mathsf{VNP}$ 或 Lean 4 编译通过 = 布尔 $\mathsf{P}\neq\mathsf{NP}$ 已解 / 无需人工核查定义”** | **错！** 一来代数复杂性 $\neq$ 布尔复杂性，$\mathsf{VP}\neq\mathsf{VNP}$ 不自动推出 $\mathsf{P}\neq\mathsf{NP}$；二来 Lean 4 内核仅保障“给定形式定义下的逻辑推导零跳步”，**绝不**自动防止定义漂移、空虚前提、银河系常数或 PDF 与 Lean 声明错位（详阅《[证明工具箱](#/guide/proof-toolkit)》第 10 节） |

---

## 9. 已知的跨界坍塌与等价奇迹清单

复杂性理论最令人震撼的时刻，是两个**看起来风马牛不相及的数学宇宙**突然被证明完全相等，或一堵维持半个世纪的高墙被跨领域工具一夜击穿：

1. **Savitch 定理（1970，🟢）—— $\mathsf{NPSPACE} = \mathsf{PSPACE}$**：在多项式空间世界里，非确定性“猜出正确路径”居然没有任何额外威力（递归枚举中点 $m$，空间代价从 $s$ 变成 $s^2$，不像时间会指数爆炸）。
2. **Barrington 定理（1989，🟢）—— $\mathsf{NC}^1 =$ 宽度 $5$ 群分支程序**：只有 $5$ 个状态的指令流，只要允许反复读输入且长度多项式，竟然精确计算整个对数深度电路类 $\mathsf{NC}^1$——核心秘密在于非可解群 $S_5$ 中两个 $5$-轮换的换位子仍是非平凡 $5$-轮换。
3. **Shamir 定理（1992，基于 LFKN 1990，🟢）—— $\mathsf{IP} = \mathsf{PSPACE}$**：原本以为只是“$\mathsf{NP}$ 加点随机交互”的协议类，通过**算术化 + Sum-Check + 降次算子**直接冲破整个多项式层级 $\mathsf{PH}$，撞上 $\mathsf{PSPACE}$ 天花板。这是第一批绕开**相对化障碍**的里程碑定理。
4. **PCP 定理（Arora–Safra / ALMSS 1992–1998；Dinur 2007，🟢）—— $\mathsf{NP} = \mathsf{PCP}(O(\log n), O(1))$**：任意冗长的数学证明都可改写为多项式长度编码，使审稿人**只需随机翻看常数个比特**就能以常数概率逮住错误，奠定整个不可近似性理论。
5. **Toda 定理（1991，🟢）—— $\mathsf{PH} \subseteq \mathsf{P}^{\mathsf{\#P}}$**：仅仅赋予多项式时间图灵机一次“数解个数”的能力，就足以碾压任意有限层交替量词构建的整个 $\mathsf{PH}$。
6. **梯度下降完全性定理（Fearnley–Goldberg–Hollender–Savani, STOC 2021，🟢）—— $\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$**：将最朴素的约束梯度下降 KKT 驻点与算法博弈论、连续优化及总搜索复杂性彻底焊在一起。
7. **Liu–Pass 定理（FOCS 2020，🟢）—— $\mathrm{OWF}$ 存在 $\iff K^t$ 平均情况微难**：对任意多项式时间界 $t(n) \ge (1+\varepsilon)n$（$\varepsilon > 0$），整个对称密码学（Minicrypt）精确等价于时间受限 Kolmogorov 复杂性 $K^t$ 的平均情况微难性。
8. **Cook–Mertz (STOC 2024，🟢) + Ryan Williams (STOC 2025 / JACM 2026，🟢)—— $\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(O(\sqrt{t\log t}))$**：把“催化复用脏内存 + 根单位多项式插值”的树求值技巧接上多带图灵机模拟，一举将 50 年不动的空间指数从 $t/\log t$ 压到 $\sqrt{t\log t}$！

:::ai-bridge 另外两个经典“隐形奇迹”与 2026 候选奇迹
- **Immerman–Szelepcsényi 定理（1988，🟢）**：$\mathsf{NL} = \mathsf{coNL}$，说明对数空间下“证明有向图 $s$ 走不到 $t$”与“猜出一条路”同样容易（归纳计数逐层统计可达点数）。
- **Reingold 定理（2008，🟢）**：无向图连通性 `UST-CONN` $\in \mathsf{L}$，用之字形扩展图积将游走空间压到纯确定性 $O(\log n)$ 比特。
- **2026 候选奇迹（🟣 审校中）**：OpenAI (`openai/math` Item 103, 2026.09/10) 的 **$\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$** 与 Anthropic / OpenAI (2026.11) 的 **$\mathsf{VP} \neq \mathsf{VNP}$ over every field** 若完成全面人工评审确认，将直接改写空间去随机化与代数复杂性两条半世纪主干！
:::
