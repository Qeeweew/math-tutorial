阅读计算复杂性教材和前沿论文的最大误区，是从第一页按顺序死磕每一个技术引理。真正高效的读法是**三遍扫读法**：第一遍只抓“主定理陈述 + 关键模型假设”；第二遍只看“证明概览（Proof Overview）与承重墙构造”；只有当你打算复现证明或做研究扩展时，才在第三遍钻进参数调优与附录。本指南整理了本课程 M0–M8 对应的 **9 本经典教材/读本**、**19 篇严格核验的核心论文**，以及一套三阶段精读路线。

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

## 2. AI 时代核心论文精读清单（按 M0–M8 编排）

以下 **19 篇**均为经核验的真实经典论文与 2020–2024 AI 复杂性理论代表作。每篇标明**核心定理、前置知识、推荐读法**；读法聚焦“该抓哪些概念模块、该跳过哪些重型附录”，不虚构未逐页核对的细碎小节号。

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

## 3. 三阶段精读路线建议

无论你是想在工作之余补齐理论内功，还是准备切入 AI 理论研究，都可以按以下三阶段循序推进，避免贪多嚼不烂：

| 阶段 | 核心目标 | 建议组合与节奏 | 验收标志 |
| --- | --- | --- | --- |
| **第一阶段：建立直觉与地图**（约 2–4 周） | 看懂“复杂性动物园”在讲什么，分清已证定理、猜想与模型假设 | 配合本课程 M0–M2 与《复杂性类全景图谱》，辅读 Barak *Intro to TCS* 对应章、Wigderson 导论性章节、论文 #13（Impagliazzo 五世界）、#10（Debate）、#12（PVG） | 能向同行脱稿讲清：为什么 RLVR 依赖验证不对称、为何说“Transformer $\subseteq \mathsf{TC}^0$”需注明对数精度、为何猜想不可当定理 |
| **第二阶段：独立复现承重墙证明**（约 4–8 周） | 真正掌握本手册的 7 大证明原语，不再靠感觉点头 | 精读 Arora–Barak 选章（Cook–Levin、Razborov–Smolensky、Sum-Check）、Rao–Yehudayoff 前几章；独立纸笔复现并配合 Python 校验：#2（$\mathsf{TC}^0$ 模拟）、#5（CoT 模拟电路）、#7（OV $\to$ Attention）、#14（黑盒后门）、#15（无损水印） | 关掉原论文后，能无跳步写出关键构造与 Soundness/Hybrid 论证，并经得起《证明工具箱》中 AI 对抗审校协议的逐行盘问 |
| **第三阶段：追踪前沿专题与原创建模**（持续） | 将真实 AI 工程痛点抽象成可证明、可发表的复杂性命题 | 围绕一个子方向（如架构表达力、可扩展监督、密码学安全或元复杂性）精读 #1、#4、#6、#9、#11、#16、#19，并定期浏览 **STOC / FOCS / CCC / ITCS**（纯理论）与 **COLT / NeurIPS / ICML / ICLR**（AI 理论）的最新录用列表与作者讲座 | 读到一篇新的 AI 理论论文时，能在 20 分钟内拆解出它的“计算模型假设 + 所用证明原语 + 条件依赖的猜想 + 潜在改进或漏洞” |

:::ai-bridge 警惕“只读论文摘要 + 让 AI 做总结”的伪精读
AI 总结适合用来在第一阶段**筛选哪篇论文值得细读**，但绝不能替代第二阶段的亲手推演。检验自己是否真正读懂了一篇理论论文，只有一个黄金标准：**能不能把主定理里某个条件改弱一格（比如把对数精度改成常数精度、把单向函数换成无假设、把两轮辩论改成一轮），并准确说出原有证明究竟会在哪一行崩塌？**
:::
