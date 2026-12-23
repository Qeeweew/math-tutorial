阅读计算复杂性教材和前沿论文的最大误区，是从第一页按顺序死磕每一个技术引理。真正高效的读法是**三遍扫读法**：第一遍只抓“主定理陈述 + 关键模型假设”；第二遍只看“证明概览（Proof Overview）与承重墙构造”；只有当你打算复现证明或做研究扩展时，才在第三遍钻进参数调优与附录。本指南整理了本课程 M0–M8 对应的 **9 本经典教材/读本**、**19 篇严格核验的 2020–2024（及奠基经典）核心论文**、**10 组 2025–2026 复杂性理论大地震重磅文献与 ECCC 导读**，以及一套三阶段精读路线。

:::insight 读理论论文前先问两个“去魅问题”
1. **结论是无条件的，还是挂在某条猜想上？**（例如 $\mathsf{TC}^0 \neq \mathsf{NC}^1$、$\mathrm{SETH}$、$\mathrm{OWF}$ 存在。）
2. **形式模型与工程现实差在哪一行？**（例如对数精度、无限上下文假设、单层注意力、无串通隔离证明者、理想化总体统计查询。）
先标清这两个边界，你就不会被论文标题吓住，也不会把启发式外推误当作已证定理。
:::

## 1. 主线教材与思想读本（9 本核心著作）

下表涵盖从入门直觉到专题工具书的全部经典书目，按“建议介入方式”与对应模块编排（无需全买、无需从头啃到尾，按需查用即可）：

| 书名与作者 | 出版 / 开源信息 | 定位与推荐阅读方式 | 对应模块 |
| --- | --- | --- | --- |
| *Introduction to Theoretical Computer Science* — Boaz Barak | 免费开源在线教材（`introtcs.org`），源于哈佛 CS 121（2020–2023 持续更新） | **首选入门主教材**：以“布尔电路 + Python 式伪代码”前置代替繁琐自动机体操，与本课程思路高度一致；适合逐章精读并做课后概念题 | M0, M1, M2, M4, M6, M7 |
| *Mathematics and Computation: A Theory Revolutionizing Technology and Science* — Avi Wigderson | Princeton University Press, 2019（作者主页提供开源 PDF） | **全局思想圣经**：少推导、重鸟瞰，把计算复杂性、密码学、伪随机、交互证明与数学各分支串成一张宏大网络；适合通读选章建立学术品位 | 全局 M0–M8 |
| *Computational Complexity: A Modern Approach* — Sanjeev Arora & Boaz Barak | Cambridge University Press, 2009 | **研究生标准工具书**：几乎所有经典承重墙定理（Cook–Levin、Savitch、Toda、$\mathsf{IP}=\mathsf{PSPACE}$、PCP、三大障碍）的权威证明出处；建议**查字典式精读**对应章节，勿从头硬啃 | M0–M8 主干证明 |
| *The Nature of Computation* — Cristopher Moore & Stephan Mertens | Oxford University Press, 2011 | **交叉物理视角神作**：文笔极佳，把 NP 归约、随机 `k-SAT` 相变、信息论与量子计算讲得生动通透；M1 的随机 SAT 相变与 M4 采样部分极推荐精读 | M0, M1, M4, M8 |
| *Communication Complexity: and Applications* — Anup Rao & Amir Yehudayoff | Cambridge University Press, 2020 | **通信复杂性现代权威教材**：行文清爽、证明极优雅；重点读前几章关于通信矩阵、矩形划分、愚弄集、秩、`Index`/`Disjointness` 与信息复杂度的内容 | M3 |
| *Analysis of Boolean Functions* — Ryan O'Donnell | Cambridge University Press, 2014 | **布尔傅里叶分析手册**：连接电路下界、低次多项式逼近、噪声稳定性与学习理论；按需精读傅里叶展开、影响度与低次逼近相关基础章 | M2, M4, M6 |
| *Introduction to Modern Cryptography* — Jonathan Katz & Yehuda Lindell | CRC Press, 3rd ed., 2021 | **密码学严密入门**：彻底搞懂不可区分性、OWF、PRG、PRF、数字签名与**混合论证（Hybrid Argument）**的规范写法；学 M6 后门与水印前必看基础章 | M6 |
| *Quantum Computation and Quantum Information* — Michael A. Nielsen & Isaac L. Chuang | Cambridge University Press, 10th Anniversary ed., 2010（初版 2000） | **量子计算经典教材**：仅需挑选量子线路、Grover 搜索、Shor 算法与量子复杂性概览相关章节阅读，其余量子纠错与物理实现可按兴趣跳过 | M8 |
| *An Introduction to Computational Learning Theory* — Michael J. Kearns & Umesh V. Vazirani | MIT Press, 1994 | **计算学习理论奠基小书**：篇幅精悍，清晰建立 PAC 学习、VC 维、弱强提升与密码学不可学性桥接，是理解“统计 vs 计算鸿沟”的极佳读本 | M5, M6 |

---

## 2. AI 时代核心基石论文精读清单（19 篇，按 M0–M8 编排）

以下 **19 篇**均为经核验的真实经典论文与 2018–2024 AI 复杂性理论代表作。每篇标明**核心定理、前置知识、推荐读法**；读法聚焦“该抓哪些概念模块、该跳过哪些重型附录”，不虚构未逐页核对的细碎小节号。

### M1：搜索、优化与梯度下降完全性

#### 1. Fearnley, Goldberg, Hollender, Savani — *The Complexity of Gradient Descent: CLS = PPAD $\cap$ PLS*
- **出处**：STOC 2021（`arXiv:2011.01929`）
- **核心定理**：寻找有界域 $[0,1]^2$ 上连续可微函数的 Karush–Kuhn–Tucker（KKT）驻点（约束梯度下降的终止点）是 $\mathsf{PPAD} \cap \mathsf{PLS}$-complete 问题，同时彻底解决长期悬念，证明 $\mathsf{CLS} = \mathsf{PPAD} \cap \mathsf{PLS}$。
- **前置知识**：$\mathsf{TFNP}$、$\mathsf{PLS}$、$\mathsf{PPAD}$ 定义与基本归约（M1）；基础多变量微积分中的 KKT 条件。
- **推荐读法**：精读引言的问题定义（为何梯度下降属 $\mathsf{PPAD}\cap\mathsf{PLS}$）以及“通过 `End-of-Potential-Line` 串联两类问题”的构造概览与几何直观图；**跳过**将二维连续函数平滑化、保证 Lipschitz 连续与梯度可计算性的冗长分段多项式插值附录。

---

### M2：电路复杂性与 Transformer / SSM / CoT

#### 2. Merrill & Sabharwal — *The Parallelism Tradeoff: Limitations of Log-Precision Transformers*
- **出处**：TACL 2023, Vol. 11, pp. 531–545（`arXiv:2207.00729`）
- **核心定理**：具备对数精度（$O(\log n)$ 比特）的标准并行 Transformer 可被 $\mathsf{L}$-uniform $\mathsf{TC}^0$ 阈值电路族模拟；因此在标准猜想（如 $\mathsf{TC}^0 \neq \mathsf{NC}^1$ 或 $\mathsf{L} \neq \mathsf{P}$）下，它无法直接求解固有串行任务或部分正则/上下文无关语言。
- **前置知识**：布尔电路族 $\mathsf{TC}^0, \mathsf{NC}^1$ 与一致性（uniformity）概念（M2）；Self-Attention 与 LayerNorm 运算定义。
- **推荐读法**：精读“浮点数对数精度算术（加乘除、softmax 近似）如何用常数深度 $\mathsf{TC}^0$ 门模拟”的核心归约链与结论讨论；**可略读**琐碎的二进制舍入误差常数推导细节。

#### 3. Merrill & Sabharwal — *The Expressive Power of Transformers with Chain of Thought*
- **出处**：ICLR 2024（`arXiv:2310.07923`）
- **核心定理**：系统刻画 Decoder-only Transformer（在略微推广的 projected pre-norm 假设下）随 CoT 步数增长的表达力跃迁：$O(\log n)$ 步仅略微突破标准上界；$O(n)$ 步可识别全部正则语言并落入上下文有关语言；$\mathrm{poly}(n)$ 步**精确刻画** $\mathsf{P}$ 类问题。
- **前置知识**：图灵机模拟、$\mathsf{TC}^0$ 上界（M0, M2）以及上述论文 #2。
- **推荐读法**：重点对比不同 CoT 步数（对数/线性/多项式）对应的复杂性刻画定理表格，精读“用注意力寻址上一条带头写入记录”来模拟图灵机单步转移的核心构造；**跳过**与标准预归一化细节微调相关的纯技术引理。

#### 4. Merrill, Petty, Sabharwal — *The Illusion of State in State-Space Models*
- **出处**：ICML 2024（`arXiv:2404.08819`）
- **核心定理**：尽管 S4、Mamba 等线性状态空间模型（SSM）表面上呈循环（recurrent）形式，其本质上仍可由并行前缀和/结合律归约实现，因此在标准对数精度设定下同样受限于 $\mathsf{TC}^0$——与 Transformer 撞上同一堵“状态追踪天花板”（无法在 $\mathsf{TC}^0 \neq \mathsf{NC}^1$ 下追踪非交换群 $S_5$ 状态）。
- **前置知识**：$\mathsf{TC}^0$ 与 $\mathsf{NC}^1$、Barrington 定理直觉（非可解群 $S_5$ 的字问题是 $\mathsf{NC}^1$-complete）。
- **推荐读法**：精读引言破除“RNN 形式必能追踪状态”的直觉分析、并行矩阵乘模拟进 $\mathsf{TC}^0$ 的主证明思路，以及文末“引入少量非线性更新即可恢复状态追踪”的改进方向和实证曲线；**可略读**长篇浮点数值精度误差引理。

#### 5. Li, Liu, Zhou, Ma — *Chain of Thought Empowers Transformers to Solve Inherently Serial Problems*
- **出处**：ICLR 2024（`arXiv:2402.12875`）
- **核心定理**：常数精度、常数深度的标准 Transformer 受限于 $\mathsf{AC}^0$；而赋予 $T$ 步 CoT 后，具备常数精度与 $O(\log n)$ 嵌入维度的常数深度 Transformer 可以模拟任意规模为 $T$ 的布尔电路，严格展示 CoT 将串行步数转化为计算深度的机制。
- **前置知识**：$\mathsf{AC}^0$ 下界（M2）、布尔电路拓扑求值（`CVP`）。
- **推荐读法**：精读“如何让第 $t$ 个 CoT token 读取并计算电路第 $t$ 个门”的简洁构造，并对照他们在置换群复合 $S_p$、迭代平方与 `CVP` 上的实验验证曲线；**可跳读**与常数精度位宽边界条件有关的繁琐证明片段。

#### 6. Sanford, Hsu, Telgarsky — *Transformers, parallel computation, and logarithmic depth*
- **出处**：ICML 2024（`arXiv:2402.09268`）
- **核心定理**：建立自注意力层与分布式计算中**大规模并行计算（MPC）**模型通信轮次的双向等价，证明 $O(\log n)$ 深度的 Transformer 足以高效求解图连通性等典型并行任务，并与纯串行/次二次近似架构形成明确分离。
- **前置知识**：图连通性倍增法、分布式 MPC 模型基本概念（每台机器亚线性内存 $n^\delta$）。
- **推荐读法**：重点读“为什么 $O(1)$ 层 Self-Attention 模拟 $O(1)$ 轮 MPC 通信、反之亦然”的抽象框架与图连通性 $O(\log n)$ 深度示例；**跳过**繁杂的硬件显存分配参数与某些架构分离下界的完整通信展开。

---

### M3：细粒度复杂性与通信复杂性

#### 7. Alman & Song — *Fast Attention Requires Bounded Entries*
- **出处**：NeurIPS 2023（`arXiv:2302.13214`）
- **核心定理**：研究输入矩阵 $Q, K \in [-B, B]^{n \times d}$（$d = O(\log n)$）时精确近似 Softmax Attention 的时间复杂度，揭示在 **$B = \Theta(\sqrt{\log n})$** 处发生锐利相变：当 $B = o(\sqrt{\log n})$ 时存在 $n^{1+o(1)}$ 近似线性算法；当 $B = \Theta(\sqrt{\log n})$ 时，若 $\mathrm{SETH}$ 成立，则不存在真正次二次时间 $n^{2-\Omega(1)}$ 算法。
- **2026 年 12 月状态提示**：虽然 $\mathrm{SETH}$ 已在 2026.10 被证伪（🔵，见第三部分 #4–#5），但该论文真正的直接归约起点 **OV（正交向量）假设**截至 2026.12 依然严格开放（🟡，因为 $\mathrm{SETH} \Rightarrow \mathrm{OV}$ 是单向蕴含），故其条件性次二次下界并未被推翻！
- **前置知识**：细粒度复杂性中的 `SETH` 与 `OV`（正交向量）假设（M3）；泰勒/多项式低秩矩阵分解直觉。
- **推荐读法**：精读引言与主定理相变陈述、以及“用低次多项式近似 $\exp(QK^\top/d)$ 得到低秩分解”的上界算法骨架和“将 `OV` 归约到 Attention”的下界思路；**跳过**多项式截断系数与舍入精度的长篇代数放缩。

#### 8. Peng, Narayanan, Papadimitriou — *On Limitations of the Transformer Architecture*
- **出处**：COLM 2024（`arXiv:2402.08164`）
- **核心定理**：借助**通信复杂性**论证，证明单个 Transformer 层在定义域足够大时从根本上无法完成函数复合（如多跳亲属关系/谱系查询），并论证多步组合任务失败与部分幻觉现象同该结构瓶颈密切相关。
- **前置知识**：双方通信协议、矩形划分与集合不交/指针追踪下界（M3）。
- **推荐读法**：精读问题建模（把“单层多头注意力 + 前馈层”抽象为有限通信协议）、核心下界论证思路，以及他们给出的小规模实证对比；**可略读**拓展到多层或特定变体时的冗长参数约束。

---

### M5：交互证明、可扩展监督与验证学习

#### 9. Goldwasser, Rothblum, Shafer, Yehudayoff — *Interactive Proofs for Verifying Machine Learning*
- **出处**：ITCS 2021（LIPIcs, 12th Innovations in Theoretical Computer Science Conference；亦见 ECCC 预印本）
- **核心定理**：正式提出 **PAC Verification**（机器学习结果的交互式验证）框架：对于特定假设类，单轮（类似 $\mathsf{NP}$）交互验证的样本复杂度可显著低于从头学习与性质测试；对于傅里叶稀疏布尔函数，多轮（类似 $\mathsf{IP}$）协议可让仅握随机样本的验证者验证拥有成员查询权限的证明者；同时给出反例证明存在“验证并不比学习更省样本”的困难类。
- **前置知识**：PAC 学习基础（Kearns & Vazirani）、交互式证明完备性/健全性（M5）及基本布尔傅里叶概念。
- **推荐读法**：精读 PAC 验证的形式化定义（特别是与标准 PAC 学习的对比）、正向高效协议的核心思想与负向样本下界的构造思路；**跳过**傅里叶稀疏协议中复杂的子集哈希与置信度放大参数核算。

#### 10. Irving, Christiano, Amodei — *AI safety via debate*
- **出处**：arXiv:1805.00899（2018）
- **核心定理 / 贡献**：开创性地提出用双人零和辩论博弈作为可扩展监督（Scalable Oversight）框架；结合复杂性直觉指出，在理想最优博弈下，受限人类法官评估辩论可覆盖远超单轮检验 $\mathsf{NP}$ 的问题范围（概念上类比 $\mathsf{PSPACE}$）。
- **前置知识**：$\mathsf{NP}$ vs $\mathsf{PSPACE}$ 与博弈树直觉（M0, M5）。
- **推荐读法**：**全篇篇幅轻巧、强烈推荐通读全文**！重点留意作者诚实列出的开放风险（如“强修辞压倒真相”、博弈均衡难以在训练中收敛、人类法官容易被诱导等）。

#### 11. Brown-Cohen, Irving, Piliouras — *Scalable AI Safety via Doubly-Efficient Debate*
- **出处**：ICML 2024（`arXiv:2311.14125`）
- **核心定理**：修补了原版辩论假设“诚实辩手需要指数级算力模拟对手”的致命缺陷，设计出**双高效辩论（Doubly-Efficient Debate）**协议：诚实策略只需多项式模拟步数即可稳赢指数级算力的作弊对手，且适用于随机化计算验证，裁判只需极少次抽检。
- **前置知识**：$\mathsf{IP}$ 完备性/健全性、随机算法误差放大（M4, M5）以及论文 #10。
- **推荐读法**：精读“为什么原版辩论不够高效”的问题设定、如何借助历史轨迹二分定位分歧点与交叉盘问实现“双高效”的核心协议设计；**跳过**针对随机化转移与概率偏置的细枝末节归纳附录。

#### 12. Kirchner, Chen, Edwards, Leike, McAleese, Burda — *Prover-Verifier Games improve legibility of LLM outputs*
- **出处**：2024（`arXiv:2407.13692`；后录用于 ICLR 2025）
- **核心定理 / 实证发现**：把理论中的 Prover–Verifier 博弈转化为迭代训练算法（小验证器 + 诚实证明者 + 欺骗性证明者）。实验表明：纯粹优化答案正确率反而会损害推理链可读性，而“可检验性训练”显著提升了小模型和**时间受限人类**审查 LLM 输出的准确率。
- **前置知识**：$\mathsf{NP}$/交互验证直觉（M5）、RL 微调与 LLM 评测常识。
- **推荐读法**：**面向工程极友好，建议通读正文**：重点对比 Helpful vs Sneaky Prover 的训练目标设计、随着迭代轮次变化的可读性-准确率曲线，以及人类评审实验协议；附录的提示词样例与超参表格可按需速览。

---

### M6：平均情况、密码学、后门与水印

#### 13. Impagliazzo — *A Personal View of Average-Case Complexity*
- **出处**：Proceedings of the 10th Annual IEEE Conference on Structure in Complexity Theory, 1995
- **核心定理 / 框架**：系统整理 Levin 平均情况复杂性理论，并提出著名的 **Impagliazzo 五个世界**（Algorithmica、Heuristica、Pessiland、Minicrypt、Cryptomania），划清了“最坏情况困难”“平均情况困难”“单向函数存在”与“公钥密码存在”四道分水岭。
- **前置知识**：$\mathsf{P}, \mathsf{NP}$、单向函数（OWF）基础概念（M1, M6）。
- **推荐读法**：**必读经典散文式论文**！重点精读“五个世界”各自的严格条件、彼此间的逻辑蕴含链以及每个世界对算法与密码学的命运预言；文中较早的平均情况归约技术定义可配合 Barak 或 Arora–Barak 相应章节对照理解。

#### 14. Goldwasser, Kim, Vaikuntanathan, Zamir — *Planting Undetectable Backdoors in Machine Learning Models*
- **出处**：FOCS 2022（`arXiv:2204.06974`）
- **核心定理**：在标准密码学假设（如数字签名、格/LWE 困难性）下，给出两类不可检测后门：（1）**黑盒不可检测**：靠数字签名在任意模型中植入后门，只持黑盒查询的审查者无法找到哪怕一个差异输入；（2）**白盒不可检测**：在随机傅里叶特征（RFF）/ 随机 ReLU 网络等范式中，即使向审查者**完全公开权重、架构与训练数据**，他也无法高效区分干净模型与后门模型。
- **前置知识**：数字签名、LWE/CLWE 困难性假设、混合论证与计算不可区分性（M6）。
- **推荐读法**：精读两种不可检测性的安全定义（黑盒 vs 白盒）、如何用数字签名打造黑盒后门（异常精巧易懂！），以及白盒后门借用“带周期噪声的随机投影”的核心构造思想；**跳过**具体格参数选取与连续 LWE 归约证明细节。

#### 15. Christ, Gunn, Zamir — *Undetectable Watermarks for Language Models*
- **出处**：COLT 2024（`arXiv:2306.09194`）
- **核心定理**：仅假设**单向函数（OWF）**存在，即可为大语言模型构造**无损且密码学不可检测的水印**：在未知密钥的情况下，哪怕允许自适应输入任意提示词并查询大量输出，任何多项式时间对手都无法区分带水印模型与原始模型的输出分布；但持密钥者可高效检测长文本水印。
- **前置知识**：伪随机函数（PRF）、计算不可区分性与混合论证（M6）。
- **推荐读法**：精读“无损/不可检测性”的严格博弈定义、如何用高熵块作为种子触发 PRF 控制采样比特（零分布偏移！）的核心方案，以及关于水印抗删改与低熵文本边界的讨论；**跳过**涉及适应性查询与信息熵积累的冗长概率界附录。

---

### M7：元复杂性、压缩与三大证明障碍

#### 16. Liu & Pass — *On One-Way Functions and Kolmogorov Complexity*
- **出处**：FOCS 2020（IACR Cryptology ePrint Archive 2020/423）
- **核心定理**：对于任意多项式时间界 $t(n) \ge (1+\varepsilon)n$（常数 $\varepsilon > 0$），**单向函数（OWF）存在当且仅当时间受限 Kolmogorov 复杂性 $K^t$（原论文亦记作 $K_t$）是平均情况微难的**（即不存在 PPT 算法在超过 $1 - 1/\mathrm{poly}(n)$ 比例的随机 $n$ 比特串上正确计算 $K^t$）。首次用自然且经典的“有界时间压缩”问题精确刻画了整个对称密码学地基。
- **前置知识**：Kolmogorov 复杂性、OWF 与 PRG 定义、平均情况困难性（M6, M7）。
- **推荐读法**：精读主定理陈述、两个方向（`OWF` $\Rightarrow$ $K^t$ 微难，以及最震撼的反向 $K^t$ 微难 $\Rightarrow$ `OWF`）的 Proof Overview（重点理解“把反演失败转化为对随机输出的短压缩描述”以及利用熵/难度放大构造弱单向函数）；**跳过**具体通用图灵机编码常数与安全放大的技术细节。

#### 17. Razborov & Rudich — *Natural Proofs*
- **出处**：JCSS 1997（初版 ACM STOC 1994）
- **核心定理**：形式化定义“自然证明”（同时满足**构造性**与**广延性**的布尔函数性质），并证明：如果足够强的伪随机函数族（PRF）存在，则**不存在任何自然证明能够给出一般布尔电路的超多项式下界**——因为那种下界性质本身就变成了一个能击破 PRF 的高效区分器！
- **前置知识**：电路下界（$\mathsf{AC}^0$ / $\mathsf{AC}^0[p]$）、PRF 与密码学不可区分性（M2, M6, M7）。
- **推荐读法**：重点读“构造性（Constructivity）”“广延性（Largeness）”“有用性（Usefulness）”三大公理的定义、为什么“击穿 PRF”只需一行反证，以及作者如何把历史上的经典下界技巧逐一归类进自然证明框架；**可略读**将早期具体下界逐条改写为自然性质的细节。

#### 18. Aaronson & Wigderson — *Algebrization: A New Barrier in Complexity Theory*
- **出处**：ACM TOCT 2009（初版 ACM STOC 2008）
- **核心定理**：在经典相对化障碍（Baker–Gill–Solovay 1975）与自然证明障碍之上提出**代数化（Algebrization）**障碍：证明即使赋予图灵机预言机的低次代数扩展访问权，包括 $\mathsf{IP}=\mathsf{PSPACE}$ 与几乎全部基于算术化的现有技术依然会“代数化”，而仅靠代数化技术**无法**解决 $\mathsf{P}$ vs $\mathsf{NP}$、$\mathsf{P}$ vs $\mathsf{RP}$ 等核心难题。
- **前置知识**：相对化预言机、算术化与 $\mathsf{IP}=\mathsf{PSPACE}$（M5, M7）。
- **推荐读法**：先读引言建立“为什么 $\mathsf{IP}=\mathsf{PSPACE}$ 绕开了相对化，却没能解决 $\mathsf{P}$ vs $\mathsf{NP}$”的困惑，再读代数扩展预言机 $(A, \tilde{A})$ 的定义以及总结哪些分离/相等结论被代数化封死的对照表；**跳过**个别边缘复杂性类的代数预言机构造。

#### 19. Williams — *Nonuniform ACC Circuit Lower Bounds*
- **出处**：CCC 2011（后刊于 Journal of the ACM, 2014）
- **核心定理**：证明 **$\mathsf{NEXP} \not\subseteq \mathsf{ACC}^0$**（非一致多项式规模常数深度带 `MOD_m` 门的电路族），打破了电路下界停滞二十余年的僵局；开创了影响深远的**算法方法（Algorithmic Method）**——“比暴力搜索快哪怕一点点的电路 SAT 算法，都能反推出针对该电路类的下界”。
- **前置知识**：$\mathsf{ACC}^0$、$\mathsf{NEXP}$、非确定性时间层级定理与 `PCP`/简洁见证直觉（M0, M2, M7）。
- **推荐读法**：强烈推荐先精读“算法 $\Rightarrow$ 下界”的极简反证骨架（假设 $\mathsf{NEXP} \subseteq \mathsf{ACC}^0$，则可用加速版 `ACC-SAT` 算法更快模拟非确定性指数时间，违背层级定理！），再理解如何将 $\mathsf{ACC}^0$ 转化为稀疏低次对称多项式并用快速矩阵乘法加速求值；**跳过**低次多项式表示中的常数指数精细优化。

---

## 第三部分：2025–2026 复杂性理论大地震核心文献与 ECCC 导读清单

2024 年至 2026 年底，计算复杂性理论迎来了半个世纪以来最密集的范式重写。本部分严格标注四级确定性标尺（🟢 经典/顶会期刊定论 · 🔵 2026 多方独立验证或已有初等人类证明 · 🟣 2026 附 Lean 4 形式化、全面人工同行评审进行中），只列出经核验的真实标题、机构、日期与编号，**绝不捏造任何未核验编号**。

:::warning 阅读 2026 前沿手稿的三条纪律
1. **先读人类导读 / 简化版，再碰 AI 原始长稿**：例如 ETH 先读 Mazor–Pass（ECCC TR26-347），UGC 先读 Moshkovitz（ECCC TR26-353），3SUM/APSP 配合 Karingula–Lovett（`arXiv:2610.15663`）。
2. **区分“机器核验通过”与“语义完全对齐”**：遇到 🟣 条目时，务必配合《[证明工具箱](#/guide/proof-toolkit)》第 10 节的 5 大语义对齐陷阱清单逐项核查定义与前提。
3. **盯紧现实物理边界**：看到“证伪 ETH”或“准多项式量子格算法”时，第一时间核查常数门槛（如银河系常数、热力学极限）与是否真正改变经典密码学或工程算法。
:::

### 1. Cook & Mertz — *Tree Evaluation is in Space $O(\log n \cdot \log\log n)$*（🟢）
- **出处与日期**：STOC 2024（🟢 顶会同行评议定论）
- **对应模块**：M0（空间复杂性与催化计算）
- **核心机制**：长期被视为有望分离 $\mathsf{L}$ 与 $\mathsf{P}$ 的树求值问题（`TreeEval`），被作者借助**催化计算（Catalytic Computing）思想与根单位多项式插值 / 内存复用**，从经典深度优先搜索的 $O(\log^2 n)$ 一举压至 $O(\log n \cdot \log\log n)$ 空间——同时证明 KRW 猜想蕴含 $\mathsf{L} \not\subseteq \mathsf{NC}^1$，并直接点燃了次年的时空大革命。
- **推荐读法**：精读如何把“临时覆盖却可精确恢复的脏工作区”用作隐式寄存器的核心代数恒等式与归纳压缩框架；可先看作者或 Simons 的短讲座建立直觉，再核对二叉树度与域大小参数。

### 2. Ryan Williams — *Simulating Time With Square-Root Space*（🟢）
- **出处与日期**：STOC 2025 Best Paper / Journal of the ACM (JACM) 2026（🟢 顶会最佳论文与期刊定论）
- **对应模块**：M0（时空权衡与 $\mathsf{P}$ vs $\mathsf{PSPACE}$ 前哨）
- **核心机制**：击穿维持 50 年的 Hopcroft–Paul–Valiant（1975/1977）$O(t/\log t)$ 空间壁垒！核心思路是将时间 $t(n) \ge n$ 的多带图灵机模拟**归约为一系列隐式定义的 `TreeEval` 实例**，并扩展 Cook–Mertz 催化树求值，得出 $\mathsf{DTIME}(t) \subseteq \mathsf{DSPACE}(O(\sqrt{t\log t}))$；直接推论为有界扇入规模 $s$ 电路可在 $\sqrt{s}\cdot \mathrm{poly}(\log s)$ 空间求值，且多带机下 $\mathsf{DSPACE}(n) \not\subseteq \mathsf{DTIME}(n^{2-\varepsilon})$（$\forall \varepsilon > 0$）。
- **推荐读法**：强烈推荐先精读引言与“把图灵机配置分块（block）历史图压成隐式低高树求值”的主归约骨架；重点弄懂为什么多带机的局部性（块内只影响少数相邻带）是降维成平方根空间的关键，跳过细碎分块边界常数优化。

### 3. Josh Alman & Virginia Vassilevska Williams — *Truly Subquadratic 3SUM and Truly Subcubic APSP via Triangles in Sparse Lopsided Graphs*（🔵）
- **出处与日期**：`arXiv:2610.06783`，2026.10.05（🔵 多方复核 + Lean 4 + 简化人类证明）
- **对应模块**：M3（细粒度复杂性）
- **核心机制**：确定性在 **$O(n^{1.9992})$** 时间解整数 `3SUM`、在 **$O(n^{2.9995})$** 时间解多项式权值有向图 `APSP`，一举证伪维持数十年的 **3SUM 猜想**与 **APSP 猜想**（并连带击穿 Exact Triangle、Zero-Weight $k$-Clique 等假设）。其核心引擎是一套最初由 Anthropic 内部 **Claude** 发现、经人类作者严密化与形式化的**选定元素/薄矩阵乘积算法**（改造自 Schönhage 的 10 次乘法矩形矩阵乘恒等式）。
- **推荐读法**：**强烈建议配合简化伴随论文一起读**——Sankeerth Rao Karingula & Shachar Lovett, *A simplified proof of polynomial improvements for 3SUM and APSP*（`arXiv:2610.15663`, 2026.10 🔵）。先通过 Karingula–Lovett 掌握“薄矩阵乘积 $\to$ 离线集合不交 $\to$ 3SUM/APSP”的最简骨架，再回到原论文查紧致指数 $1.9992 / 2.9995$。

### 4. OpenAI & Anthropic 双独立 ETH 证伪手稿与形式化仓库（🔵）
- **出处与日期**：OpenAI `openai/math`（2026.10.26）*The Exponential Time Hypothesis is False*；Anthropic `anthropics/formal-math/eth`（2026.10）*A $2^{o(n)}$ Time Algorithm for 3-SAT*（🔵 双独立 Lean 4 形式化 + `nanoda` / `lean4lean` 独立内核复核）
- **对应模块**：M3（细粒度复杂性与亚指数时间算法）
- **核心机制**：两大实验室在几乎同一时间各自独立给出了确定性 $2^{o(n)}$ 时间求解/计数 `3-SAT`（进而证伪 **ETH 与 SETH**）的算法与完整 Lean 4 证明，并经由 Rust 独立内核 **`nanoda`** 等第三方检验器复核至公理底层。**切记**：这**不**推出 $\mathsf{P}=\mathsf{NP}$，现有常数属银河系规模（仅在天文级 $n$ 下胜过暴力搜索），且不推翻 `OV` 假设（🟡）。
- **推荐读法**：**不要**一头扎进上千个 AI 生成的 Lean 文件里！只需看主定理签名、核查 `nanoda` 与公理审计报告，把真正精读时间留给下方 #5 的人类初等证明。

### 5. Noam Mazor & Rafael Pass — *Counting from Geographic Information Retrieval: An Elementary Refutation of ETH*（🔵）
- **出处与日期**：`ECCC TR26-347`，2026.11（🔵 **首选人类可读初等证明！**）
- **对应模块**：M3（细粒度复杂性）
- **核心机制**：引入极富直觉的新原语 **Geographic Information Retrieval (GIR)**——在固定请求模式下，为数据库条目与读取方分配坐标地址，并用短公共提示预处理数据库，使读取方只需读取**局部邻近条目**即可恢复远端目标！据此在关于子句数 $m$ 的亚指数时间内完成 **`#3-SAT` 计数**，再接上 Impagliazzo–Paturi–Zane (2001) 经典稀疏化引理，完成自包含的 ETH 证伪。
- **推荐读法**：**ETH 证伪系列的第一顺位必读！** 精读 GIR 定义与几何分布直观、短提示构造以及从 GIR 归约到 `#3-SAT` 计数的核心链路，最后用 5 分钟复习 IPZ 稀疏化引理如何把“子句数亚指数”转为“变量数亚指数”。

### 6. OpenAI（UGC 证明）& Dana Moshkovitz（技术导读）（🟣）
- **出处与日期**：OpenAI `openai/math` Family 102（2026.10.06，附 Lean 4 形式化）；**Dana Moshkovitz, `ECCC TR26-353`（2026.11）** *On The Proof of The Unique Games Conjecture*（🟣 全面人工同行评审进行中）
- **对应模块**：M5（PCP、近似硬度与交互检验）
- **核心机制**：尝试证明 Subhash Khot 提出 24 年的**唯一博弈猜想（UGC）**。整个架构严格落入经典的“外层 PCP + 内层编码（Outer PCP – Inner Code）”近似硬度框架，其中最核心的新构造是一种**带噪声检验的 Hadamard 码舍入（“rounding of the Hadamard code” / “Hadamard with a noise test”）**，在大有限域上实现了独特的噪声检验机制。
- **推荐读法**：**务必先读 Moshkovitz 的 `ECCC TR26-353`（源于 Simons 与 UT Austin 研讨讲座）**，把外层 PCP 接口要求与内层带噪声 Hadamard 舍入的几何/代数直觉吃透，再去对照 `openai/math` 仓库核对具体健全性参数与 Lean 声明。

### 7. OpenAI — *Exact Derandomization of Logarithmic Space: L = RL = BPL*（🟣）
- **出处与日期**：OpenAI `openai/math` Item 103，2026.09/10（🟣 附 Lean 4 形式化，全面人工审校进行中）
- **对应模块**：M4（去随机化与空间有界计算）
- **核心机制**：宣称彻底消除对数空间中的随机性，证明 $\mathsf{L} = \mathsf{RL} = \mathsf{BPL}$——跨越了 Saks–Zhou (1999) 的 $O(\log^{3/2} n)$ 与 Hoza (2021) 的 $O(\log^{3/2} n / \sqrt{\log\log n})$ 经典上界。
- **推荐读法**：带着“如何压掉迭代矩阵幂 / 伪随机游走中那多出来的半个对数因子”的问题去读 Proof Overview；重点审视其状态空间压缩与误差重估是否隐含任何未对齐的计费假设（目前仍属 🟣，引用时务必明确标注审校中状态！）。

### 8. Anthropic & OpenAI — 代数复杂性 $\mathsf{VP} \neq \mathsf{VNP}$、Valiant 层级与 $\omega = 9/4$（🟣）
- **出处与日期**：Anthropic `anthropics/formal-math/vp-vnp`（2026.11.23）*$\mathsf{VP} \neq \mathsf{VNP}$ over every field*；OpenAI `openai/math` Family #379（2026.11）*Paths, trees and grids separate Valiant's hierarchy* 与 *The matrix multiplication exponent is nine fourths*（🟣 附 Lean 4 形式化，全面人工审校进行中）
- **对应模块**：M4 / M7（代数复杂性、计数与张量几何）
- **核心机制**：Anthropic 手稿宣称证明在任意域上，哈密顿圈多项式 $\mathrm{HC}_n$ 与（特征 $\neq 2$ 时的）积和式 $\operatorname{perm}_n$ 需要超过 $m^{c(\log m)^{1/3}}$ 个算术门，从而在闭包意义下分离 $\overline{\mathsf{VP}}$ 与 $\mathsf{VNP}$；OpenAI Family #379 一方面以路径、树与网格族分离 Valiant 层级，另一方面给出任意域上矩阵乘法指数下界与上界合一的 **$\omega = 9/4$** 宣称。
- **推荐读法**：**强烈推荐配合同站姊妹课 Course 01《[欧氏与算术张量几何](../arithmetic-tensor-geometry/)》精读！** 读前牢记两条红线：（a）特征 $2$ 时 $\operatorname{perm}_n = \det_n \in \mathsf{VBP}$，因此任意域分离靠 $\mathrm{HC}_n$；（b）代数 $\mathsf{VP}\neq\mathsf{VNP}$ **绝不**自动推出布尔 $\mathsf{P}\neq\mathsf{NP}$。

### 9. Anthropic — *Galactic Quasi-Polynomial Quantum Algorithms for Integral and Module Lattices* 及 CIRG 评估（🟣）
- **出处与日期**：Anthropic `anthropics/formal-math/lattices`（2026.11，283 页主稿及 companion papers + Lean 4）；独立评估 **CIRG**（Cryptography Incident Review Group, 2026.11.30）*Initial Assessment of Anthropic's Findings on Lattice Cryptography*（🟣 审校中）
- **对应模块**：M6 / M8（格密码、后量子安全与量子计算边界）
- **核心机制**：面向带代数结构的整数格与模格（如 Ring-LWE / Module-LWE 相关问题）给出**渐近准多项式时间量子算法**；与此同时，其伴随工作反而**加固了无结构格**的理论基础。然而经 CIRG 评估与后续热力学代价分析，该算法需要天文级维度与超出可观测宇宙物理行动量的“银河系”资源门槛，**完全不威胁**现实部署的 NIST 后量子标准 `ML-KEM`（FIPS 203）与 `ML-DSA`（FIPS 204），也没有改善任何经典攻击。
- **推荐读法**：**务必先读 CIRG 独立评估报告（2026.11.30）与热力学资源分析**，理清“有界秩结构化格渐近量子算法”与“现实密码破译 / 一般无结构 LWE”之间的天壤之别，再视研究兴趣抽读主稿的代数结构分解框架。

### 10. Boyang Chen, Tomoyuki Morimae & Takashi Yamakawa — *Quantum Pessiland*（🔵）
- **出处与日期**：arXiv 预印本，2026.08（🔵 相对化构造明确、多方讨论复核）
- **对应模块**：M6（平均情况复杂性与量子密码地基；直接呼应第二部分 #13 Impagliazzo 五世界）
- **核心机制**：回应“量子密码（如 EFI 对）是否即使在经典单向函数不存在时也免于落入 Pessiland”的核心追问——作者构造了一个**量子预言机**，使 $\mathsf{UP}\cap\mathsf{coUP}$ 对带量子建议的量子多项式算法平均情况困难，却**不存在**辅助输入 EFI 对；同时构造一个**经典预言机**，在相同平均难条件下**不存在**经典安全辅助输入单向谜题（`OWPuzzs`），且满足 $\mathsf{SampBQP}=\mathsf{SampBPP}$（无采样量子优势）。由此揭示：判定量子优势与量子密码地基必须依赖**非相对化技术**。
- **推荐读法**：建议在读完 Impagliazzo (1995) 后立刻接读本文引言与主定理对比表，理清 EFI 对、`OWPuzzs` 与采样量子优势 $\mathsf{SampBQP}$ 的蕴含链；跳过预言机构造中繁复的杂交测量误差核算附录。

---

## 4. 三阶段精读路线建议

无论你是想在工作之余补齐理论内功，还是准备切入 AI 理论研究，都可以按以下三阶段循序推进，避免贪多嚼不烂：

| 阶段 | 核心目标 | 建议组合与节奏 | 验收标志 |
| --- | --- | --- | --- |
| **第一阶段：建立直觉与 2026 地图**（约 2–4 周） | 分清四级确定性标尺（🟢/🔵/🟣/🟡）、已证定理、猜想与模型假设 | 配合本课程 M0–M2 与《[复杂性类全景图谱](#/guide/complexity-atlas)》，辅读 Barak *Intro to TCS* 对应章、Wigderson 导论、论文 #13（Impagliazzo 五世界）、#10（Debate）、#12（PVG），以及第三部分 #5 导论与 #9 CIRG 评估 | 能向同行脱稿讲清：为何 RLVR 依赖验证不对称、为何 ETH 证伪不等于 $\mathsf{P}=\mathsf{NP}$、为何 SETH 倒了不推翻 OV、为何 $\mathsf{VP}\neq\mathsf{VNP}$ 不等于布尔 $\mathsf{P}\neq\mathsf{NP}$ |
| **第二阶段：独立复现承重墙证明**（约 4–8 周） | 真正掌握本手册的 7 大证明原语，不再靠感觉点头 | 精读 Arora–Barak 选章（Cook–Levin、Razborov–Smolensky、Sum-Check）、Rao–Yehudayoff 前几章；独立纸笔复现并配合 Python 校验：#2（$\mathsf{TC}^0$ 模拟）、#5（CoT 模拟电路）、#7（OV $\to$ Attention）、#14（黑盒后门）、#15（无损水印）及第三部分 #3 简化版 `arXiv:2610.15663` | 关掉原论文后，能无跳步写出关键构造与 Soundness/Hybrid 论证，并经得起《[证明工具箱](#/guide/proof-toolkit)》中 AI 对抗审校协议的逐行盘问 |
| **第三阶段：追踪前沿专题与审计 Lean 4**（持续） | 将真实 AI 工程痛点抽象成可证明命题，并具备审计 AI + Lean 4 前沿手稿的能力 | 围绕一个子方向精读 #1、#4、#6、#9、#11、#16、#19，并选读第三部分 #2（Williams 平方根空间）、#5（Mazor–Pass GIR）、#6（Moshkovitz UGC 导读）、#8（配合姊妹课《[欧氏与算术张量几何](../arithmetic-tensor-geometry/)》）与 #10（Quantum Pessiland）；持续追踪 **STOC / FOCS / CCC / ITCS / ECCC** 与 **COLT / NeurIPS / ICML / ICLR** | 读到一篇新的 AI 理论或附 Lean 4 前沿手稿时，能在 20 分钟内拆出“确定性标尺 + 计算模型假设 + 语义对齐风险点 + 所用证明原语 + 条件依赖的开放猜想” |

:::ai-bridge 警惕“只读论文摘要 + 让 AI 做总结”的伪精读
AI 总结适合用来在第一阶段**筛选哪篇论文值得细读**，但绝不能替代第二阶段的亲手推演。检验自己是否真正读懂了一篇理论论文，只有一个黄金标准：**能不能把主定理里某个条件改弱一格（比如把对数精度改成常数精度、把单向函数换成无假设、把两轮辩论改成一轮），并准确说出原有证明究竟会在哪一行崩塌？**
:::
