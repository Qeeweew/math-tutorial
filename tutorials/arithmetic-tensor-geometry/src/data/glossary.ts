import type { GlossaryEntry } from '../types/course';

export const GLOSSARY_CATEGORIES: Record<
  GlossaryEntry['category'],
  { label: string; shortLabel: string; badgeClass: string }
> = {
  multilinear: {
    label: '多重线性代数与渐近谱',
    shortLabel: '多重线性与谱',
    badgeClass: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  },
  'convex-metric': {
    label: '凸几何与度量空间',
    shortLabel: '凸几何与 CAT(0)',
    badgeClass: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
  },
  'tensor-geometry': {
    label: '欧氏与算术张量几何',
    shortLabel: '张量几何核心',
    badgeClass: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
  },
  complexity: {
    label: '代数复杂度与极值组合',
    shortLabel: '复杂度与组合',
    badgeClass: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
  'number-theory': {
    label: '代数数论、解析与超越数论',
    shortLabel: '数论与应用',
    badgeClass: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  },
};

export const GLOSSARY: GlossaryEntry[] = [
  // ==================== 0. LINEAR ALGEBRA FOUNDATIONS (Ch 0) ====================
  {
    term: '域',
    english: 'Field',
    symbol: String.raw`(k, +, \cdot)`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '允许自由进行加、减、乘及非零除法运算且无零因子的数系，是线性代数高斯消元与 Strassen 渐近谱成立的基本标量舞台。',
    formalDefinition:
      '非空集合 k 配以加法与乘法运算，满足 (k,+) 为交换群、(k\\{0},·) 为交换群且乘法对加法满足分配律；实数 ℝ、复数 ℂ、有理数 ℚ 与素域 𝔽_p 均为域。',
    formula: String.raw`\forall a \in k \setminus \{0\},\; \exists\, a^{-1} \in k \text{ such that } a \cdot a^{-1} = 1`,
  },
  {
    term: '有限域',
    english: 'Finite Field (Prime Field)',
    symbol: String.raw`\mathbb{F}_p = \mathbb{Z}/p\mathbb{Z}`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '仅有 p 个元素的模素数算术域；因素数 p 不存在非平凡因子，每个非零余数都有唯一逆元，是欧氏平坦存在性与剩余域逼近的核心舞台。',
    formalDefinition:
      '对素数 p，模 p 剩余类环 ℤ/pℤ 中任意非零元 a 满足 gcd(a,p)=1，由 Bézout 恒等式存在逆元，故 𝔽_p 为特征 p 的有限域；若 m 为合数则 ℤ/mℤ 含零因子而不成域。',
    formula: String.raw`\gcd(a, p) = 1 \;\implies\; \exists\, u,v \in \mathbb{Z},\; au + pv = 1 \;\implies\; a^{-1} \equiv u \pmod p`,
  },
  {
    term: '向量空间与基',
    english: 'Vector Space & Basis',
    symbol: String.raw`V \cong k^n,\quad \dim_k V = n`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '由标量域 k 驱动、封闭于加法与数乘的抽象线性舞台；选取一组极大线性无关生成元（基）后，任意抽象向量都唯一对应为坐标数组。',
    formalDefinition:
      '域 k 上的向量空间 V 配备向量加法与标量乘法满足八条公理。若子集 {v_1,...,v_n} 线性无关且张成 V，则称其为 V 的一组基，基的基数 n = dim_k V 为维数。',
    formula: String.raw`\forall v \in V,\; \exists!\,(c_1,\dots,c_n) \in k^n,\quad v = \sum_{i=1}^n c_i v_i`,
  },
  {
    term: '商空间',
    english: 'Quotient Space',
    symbol: String.raw`V / W`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '把子空间 W 中的所有向量都视作“零”来折叠原空间 V，只保留垂直或独立于 W 的结构信息；它是构造张量积与 Hodge 分次片的基本代数工具。',
    formalDefinition:
      '设 W ≤ V 为子空间，商空间 V/W 定义为全部陪集 v + W 的集合，配备运算 (u+W)+(v+W)=(u+v)+W 与 c(v+W)=(cv)+W，满足维数公式 dim(V/W) = dim V − dim W。',
    formula: String.raw`V / W = \{v + W : v \in V\}, \qquad \dim_k(V/W) = \dim_k V - \dim_k W`,
  },
  {
    term: '核与像',
    english: 'Kernel & Image',
    symbol: String.raw`\ker T,\quad \operatorname{im} T`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '核 ker T 收集所有被线性映射压扁成零向量的输入方向，衡量信息损失；像 im T 则是全部可达输出组成的子空间，衡量映射的真实覆盖维数。',
    formalDefinition:
      '对线性映射 T: V → W，核定义为子空间 ker T = {v ∈ V : T(v) = 0} ≤ V，像定义为子空间 im T = {T(v) : v ∈ V} ≤ W。T 单射当且仅当 ker T = {0}。',
    formula: String.raw`\ker T = \{v \in V : T(v) = 0\}, \qquad \operatorname{im} T = \{T(v) : v \in V\}`,
  },
  {
    term: '秩-零度定理',
    english: 'Rank–Nullity Theorem',
    symbol: String.raw`\dim V = \dim\ker T + \dim\operatorname{im} T`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '线性映射的“维数守恒律”：定义域的总自由度精确拆分给被压缩为零的自由度（零度）与传递到像空间的自由度（秩）。',
    formalDefinition:
      '对有限维向量空间间的任意线性映射 T: V → W，由第一同构定理 V / ker T ≅ im T，立即得维数恒等式 dim V = dim ker T + rank(T)。',
    formula: String.raw`V / \ker T \;\cong\; \operatorname{im} T \;\implies\; \dim V = \dim\ker T + \operatorname{rank}(T)`,
  },
  {
    term: '相似变换与相似不变量',
    english: 'Similarity & Basis-Independent Invariants',
    symbol: String.raw`A' = P^{-1}AP`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '同一个线性算子在不同基下会写成不同的矩阵，但它们的迹、行列式与特征多项式完全不变——这正是第 6 章定义数域域迹与域范数的基石。',
    formalDefinition:
      '若存在可逆矩阵 P 使 B = P^{-1}AP，则称 A 与 B 相似。由 tr(XY)=tr(YX) 与 det(XY)=det(X)det(Y)，相似矩阵拥有完全相同的迹、行列式与特征多项式。',
    formula: String.raw`\det(\lambda I - P^{-1}AP) = \det(\lambda I - A), \qquad \operatorname{tr}(P^{-1}AP) = \operatorname{tr}(A)`,
  },
  {
    term: '矩阵秩（秩-1 外积等价定义）',
    english: 'Matrix Rank & Rank-1 Outer Product Decomposition',
    symbol: String.raw`A = \sum_{r=1}^R u_r v_r^\top`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '矩阵的列秩、行秩、最高阶非零子式阶数完全一致，且恰好等于把它拆成最少个列向量与行向量外积之和的项数——这直接通向第 1 章的张量秩。',
    formalDefinition:
      '对矩阵 A ∈ M_{m×n}(k)，rank(A) = dim(im A) 等价于满足 A = ∑_{r=1}^R u_r v_r^⊤ 的最小非负整数 R，且满足次可加性 rank(A+B) ≤ rank A + rank B 与乘法单调性 rank(AB) ≤ min(rank A, rank B)。',
    formula: String.raw`\operatorname{rank}(A) = \min\Bigl\{\,R \in \mathbb{N} : A = \sum_{r=1}^R u_r v_r^\top\,\Bigr\}, \qquad \operatorname{rank}(AB) \le \min\bigl(\operatorname{rank} A,\operatorname{rank} B\bigr)`,
  },
  {
    term: '内积空间与实 Hilbert 空间',
    english: 'Inner Product Space & Real Hilbert Space',
    symbol: String.raw`\langle u, v \rangle,\quad \|v\| = \sqrt{\langle v, v\rangle}`,
    chapterId: 'ch0',
    category: 'convex-metric',
    intuition: '内积赋予向量以长度与夹角，使正交投影与 Cauchy–Schwarz 不等式成立；当所有柯西列都收敛时即成完备的实 Hilbert 空间，为无穷维欧氏几何提供舞台。',
    formalDefinition:
      '实向量空间 H 配以对称、双线性、正定的内积 ⟨·,·⟩ 构成内积空间，诱导范数 ||v|| = √⟨v,v⟩ 满足 |⟨u,v⟩| ≤ ||u||·||v||。若按此度量完备，则称 H 为实 Hilbert 空间。',
    formula: String.raw`\bigl|\langle u, v\rangle\bigr| \le \|u\|\,\|v\|, \qquad \|u+v\|^2 + \|u-v\|^2 = 2\|u\|^2 + 2\|v\|^2`,
  },
  {
    term: 'Gram–Schmidt 正交化',
    english: 'Gram–Schmidt Orthogonalization',
    symbol: String.raw`u_k = v_k - \sum_{j=1}^{k-1}\frac{\langle v_k, e_j\rangle}{\langle e_j, e_j\rangle} e_j`,
    chapterId: 'ch0',
    category: 'convex-metric',
    intuition: '从任意线性无关向量组出发，逐个减去它在前面已正交向量上的投影并单位化，就能构造出保持相同张成子空间的标准正交基。',
    formalDefinition:
      '给定内积空间中线性无关组 v_1,...,v_n，依次定义 u_k = v_k − ∑_{j<k} ⟨v_k, e_j⟩ e_j 与 e_k = u_k / ||u_k||，则 {e_1,...,e_n} 为标准正交基且 span(e_1,...,e_k) = span(v_1,...,v_k)。',
    formula: String.raw`u_k = v_k - \sum_{j=1}^{k-1} \langle v_k, e_j\rangle\,e_j, \qquad e_k = \frac{u_k}{\|u_k\|}`,
  },
  {
    term: 'Frobenius 范数',
    english: 'Frobenius Norm',
    symbol: String.raw`\|A\|_F = \sqrt{\operatorname{tr}(A^\top A)}`,
    chapterId: 'ch0',
    category: 'convex-metric',
    intuition: '将矩阵或张量的所有元素平方求和再开方，即视其为长向量后的欧氏长度；它在正交变换下不变，也是第 7 章衡量阿基米德逼近误差的标尺。',
    formalDefinition:
      '对实矩阵 A ∈ ℝ^{m×n}，Frobenius 内积为 ⟨A, B⟩_F = tr(A^⊤ B) = ∑_{i,j} A_{ij} B_{ij}，诱导的 Frobenius 范数满足 ||A||_F = (∑_{i,j} A_{ij}^2)^{1/2} = (∑_i σ_i(A)^2)^{1/2}。',
    formula: String.raw`\|A\|_F = \sqrt{\sum_{i=1}^m \sum_{j=1}^n |A_{ij}|^2} = \sqrt{\operatorname{tr}(A^\top A)} = \sqrt{\sum_{i=1}^r \sigma_i^2}`,
  },
  {
    term: '实对称矩阵谱定理',
    english: 'Spectral Theorem for Real Symmetric Matrices',
    symbol: String.raw`S = Q \Lambda Q^\top`,
    chapterId: 'ch0',
    category: 'convex-metric',
    intuition: '任何实对称矩阵的特征值全为实数，且存在一组两两垂直的标准正交特征基，使其在几何上纯表现为沿正交主轴的独立伸缩。',
    formalDefinition:
      '若 S ∈ ℝ^{n×n} 满足 S^⊤ = S，则存在正交矩阵 Q（Q^⊤ Q = I）与实对角矩阵 Λ = diag(λ_1,...,λ_n) 使得 S = Q Λ Q^⊤；这是奇异值分解的核心推导引擎。',
    formula: String.raw`S^\top = S \;\implies\; \exists\, Q \in O(n),\quad S = Q \operatorname{diag}(\lambda_1,\dots,\lambda_n) Q^\top`,
  },
  {
    term: '奇异值分解 (SVD)',
    english: 'Singular Value Decomposition',
    symbol: String.raw`A = U \Sigma V^\top = \sum_{i=1}^r \sigma_i u_i v_i^\top`,
    chapterId: 'ch0',
    category: 'convex-metric',
    intuition: '任何矩形矩阵的几何本质都是“先旋转/反射、再沿正交轴拉伸（奇异值 σ_i）、最后再旋转/反射”，将单位圆精确映射为椭球。',
    formalDefinition:
      '对任意矩阵 A ∈ ℝ^{m×n}（rank A = r），存在正交矩阵 U ∈ O(m), V ∈ O(n) 与非负奇异值 σ_1 ≥ ... ≥ σ_r > 0 使 A = U Σ V^⊤，其中 σ_i = √λ_i(A^⊤ A)。',
    formula: String.raw`A = U \Sigma V^\top = \sum_{i=1}^r \sigma_i u_i v_i^\top, \qquad \sigma_1 \ge \sigma_2 \ge \cdots \ge \sigma_r > 0`,
  },
  {
    term: 'Eckart–Young 最佳低秩逼近',
    english: 'Eckart–Young Best Low-Rank Approximation',
    symbol: String.raw`\min_{\operatorname{rank}(B)\le k}\|A - B\|_F = \sqrt{\sum_{i>k}\sigma_i^2}`,
    chapterId: 'ch0',
    category: 'convex-metric',
    intuition: '仅保留 SVD 中最大的前 k 个奇异值分项，就得到所有秩不超过 k 的矩阵中在 Frobenius 范数下最接近原矩阵 A 的最优逼近；但也揭示了极小奇异值会让精确秩对微小扰动极度敏感。',
    formalDefinition:
      '设 A = ∑_{i=1}^r σ_i u_i v_i^⊤ 为 SVD，截断和 A_k = ∑_{i=1}^k σ_i u_i v_i^⊤ 满足对一切 rank(B) ≤ k 的矩阵均有 ||A − B||_F ≥ ||A − A_k||_F = (∑_{i=k+1}^r σ_i^2)^{1/2}。',
    formula: String.raw`A_k = \sum_{i=1}^k \sigma_i u_i v_i^\top, \qquad \min_{\operatorname{rank}(B)\le k} \|A - B\|_F = \sqrt{\sum_{i=k+1}^r \sigma_i^2}`,
  },
  {
    term: '外代数与楔积',
    english: 'Exterior Algebra & Wedge Product',
    symbol: String.raw`\bigwedge\nolimits^p V,\quad u \wedge v = -v \wedge u`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '将二维有向面积与三维有向体积推广至任意维的交错代数：交换两个向量反号、任意两向量共线或重复即刻归零，正是第 9 章秩一欧拉向量杀掉高阶极点的代数机制。',
    formalDefinition:
      '向量空间 V 的 p 次外幂 ⋀^p V 由交错楔积 v_1 ∧ ... ∧ v_p 张成（满足 v ∧ v = 0 与 u ∧ v = −v ∧ u），维数为 C(n, p)；在最高阶 ⋀^n V 上，线性算子 T 的诱导作用恰好是乘以 det T。',
    formula: String.raw`u \wedge v = -v \wedge u, \qquad v \wedge v = 0, \qquad \dim_k \bigwedge\nolimits^p V = \binom{n}{p}`,
  },

  // ==================== 1. MULTILINEAR & SPECTRUM (Ch 1-2) ====================
  {
    term: '张量积',
    english: 'Tensor Product',
    symbol: String.raw`V_1 \otimes \cdots \otimes V_r`,
    chapterId: 'ch1',
    category: 'multilinear',
    intuition: '将多个向量空间之间的多重线性映射统一转化为单个线性空间的线性映射，是矩阵空间在高阶的规范推广。',
    formalDefinition:
      '对域 k 上的有限维向量空间 V_1,...,V_r，张量积 V_1 ⊗ ... ⊗ V_r 是满足泛性质的向量空间：任意多重线性映射 φ: V_1 × ... × V_r → W 均唯一分解为线性映射 V_1 ⊗ ... ⊗ V_r → W。',
    formula: String.raw`\operatorname{Mult}(V_1,\dots,V_r;\, W) \;\cong\; \operatorname{Hom}_k(V_1 \otimes \cdots \otimes V_r,\, W)`,
  },
  {
    term: '外积与秩一张量',
    english: 'Outer Product & Rank-1 Tensor',
    symbol: String.raw`v_1 \otimes \cdots \otimes v_r`,
    chapterId: 'ch1',
    category: 'multilinear',
    intuition: '不可再拆分的纯可分多维数组，在各位置间不携带任何纠缠或关联信息，是衡量张量复杂度的基本原子。',
    formalDefinition:
      '形如 v_1 ⊗ ... ⊗ v_r（其中每个 v_j ∈ V_j 非零）的非零元素称为简单张量或秩一张量；所有张量都可表示为有限个秩一张量之和。',
    formula: String.raw`(v_1 \otimes \cdots \otimes v_r)_{i_1,\dots,i_r} = (v_1)_{i_1}\cdots (v_r)_{i_r}`,
  },
  {
    term: '张量秩',
    english: 'Tensor Rank',
    symbol: String.raw`\mathrm{R}(T)`,
    chapterId: 'ch1',
    category: 'multilinear',
    intuition: '将给定张量拆成最少数目秩一张量之和所需的项数，直接对应双线性算法所需的最少非标量乘法次数。',
    formalDefinition:
      '张量 T ∈ V_1 ⊗ ... ⊗ V_r 的秩 R(T) 定义为满足 T = ∑_{i=1}^R u_i^{(1)} ⊗ ... ⊗ u_i^{(r)} 的最小非负整数 R。',
    formula: String.raw`\mathrm{R}(T) = \min\Bigl\{\,R \in \mathbb{N} : T = \sum_{s=1}^R v_{s,1}\otimes \cdots \otimes v_{s,r}\,\Bigr\}`,
  },
  {
    term: '扁平化 / 矩阵化',
    english: 'Flattening / Matricization',
    symbol: String.raw`\operatorname{Flat}_{A|B}(T)`,
    chapterId: 'ch1',
    category: 'multilinear',
    intuition: '把多位置张量的指标集合一分为二，强行摊平为普通矩阵，从而用线性代数的矩阵秩给出张量复杂度的局部下界。',
    formalDefinition:
      '给定位置集合 J 的二划分 J = A ⊔ B，将 T ∈ ⨂_{j∈J} V_j 视作二体空间 (⨂_{a∈A} V_a) ⊗ (⨂_{b∈B} V_b) 中的矩阵，其矩阵秩称为切分 A|B 上的扁平化切秩。',
    formula: String.raw`\operatorname{rank}_{A|B}(T) \le \mathrm{R}(T), \qquad X \le Y \implies \operatorname{rank}_{A|B}(X) \le \operatorname{rank}_{A|B}(Y)`,
  },
  {
    term: '局部线性约化预序',
    english: 'Restriction Preorder',
    symbol: String.raw`X \le Y`,
    chapterId: 'ch1',
    category: 'multilinear',
    intuition: '在不允许不同位置之间通信的前提下，仅靠各位置各自做线性变换就能把张量 Y 变成张量 X，说明 Y 蕴含的信息不弱于 X。',
    formalDefinition:
      '对位置集 J 上的两个张量 X ∈ ⨂_{j∈J} U_j 与 Y ∈ ⨂_{j∈J} V_j，若存在局部线性映射 A_j: V_j → U_j 使得 (⨂_{j∈J} A_j)(Y) = X，则称 X 约化于 Y，记作 X ≤ Y。',
    formula: String.raw`X \le Y \;\iff\; \exists\, A_j \in \operatorname{Hom}_k(V_j, U_j),\quad \Bigl(\bigotimes_{j\in J} A_j\Bigr)(Y) = X`,
  },
  {
    term: '导线张量',
    english: 'Wire Tensor',
    symbol: String.raw`E_{ab}(q)`,
    chapterId: 'ch1',
    category: 'multilinear',
    intuition: '仅在两个位置 a 与 b 之间共享一个取值于 q 个状态的完全相关标签，是衡量两点间通信距离的基本单位。',
    formalDefinition:
      '对位置 a ≠ b 与正整数 q，导线张量 E_{ab}(q) 是在位置 a, b 上放置单位矩阵 ∑_{s=1}^q e_s^{(a)} ⊗ e_s^{(b)}、其余位置放置标量 1 的张量。',
    formula: String.raw`E_{ab}(q) = \sum_{s=1}^q e_s^{(a)} \otimes e_s^{(b)}`,
  },
  {
    term: '对角张量 / 单位张量',
    english: 'Diagonal / Unit Tensor',
    symbol: String.raw`\Delta_S(q)`,
    chapterId: 'ch1',
    category: 'multilinear',
    intuition: '在点集 S 的所有位置上同时共享同一个 q 值标签的多体 GHZ 型张量，其谱价格直接揭示多体几何平均宽度。',
    formalDefinition:
      '对非空有限位置子集 S ⊆ J 与整数 q ≥ 1，对角张量 Δ_S(q) 定义为 ∑_{s=1}^q ⨂_{j∈S} e_s^{(j)}；当 |S|=2 时退化为导线张量 E_{ab}(q)。',
    formula: String.raw`\Delta_S(q) = \sum_{s=1}^q \bigotimes_{j \in S} e_s^{(j)}`,
  },
  {
    term: '矩阵乘法张量',
    english: 'Matrix Multiplication Tensor',
    symbol: String.raw`\langle n, m, p \rangle`,
    chapterId: 'ch1',
    category: 'multilinear',
    intuition: '将 n×m 与 m×p 矩阵相乘这一双线性运算编码为三体张量，其恰好等于三角形三条边上导线张量的张量积。',
    formalDefinition:
      '矩阵乘法张量 ⟨n, m, p⟩ ∈ (k^{n×m}) ⊗ (k^{m×p}) ⊗ (k^{p×n}) 由三边导线张量积 E_{12}(m) ⊗ E_{23}(p) ⊗ E_{31}(n) 给出，对应迹形式 tr(ABC)。',
    formula: String.raw`\langle n, m, p \rangle = \sum_{i=1}^n \sum_{j=1}^m \sum_{\ell=1}^p e_{ij}^{(1)} \otimes e_{j\ell}^{(2)} \otimes e_{\ell i}^{(3)} = E_{12}(m)\otimes E_{23}(p)\otimes E_{31}(n)`,
  },
  {
    term: 'Fekete 次可加引理',
    english: "Fekete's Subadditive Lemma",
    symbol: String.raw`\lim_{n\to\infty}\frac{a_n}{n} = \inf_{n\ge 1}\frac{a_n}{n}`,
    chapterId: 'ch2',
    category: 'multilinear',
    intuition: '如果合并两段任务的代价总不超过各自代价之和，那么长期的“平均单份代价”必定收敛到其全局下确界。',
    formalDefinition:
      '若实数列 {a_n}_{n≥1} 满足次可加性 a_{m+n} ≤ a_m + a_n（对所有 m, n ≥ 1），则极限 lim_{n→∞} a_n / n 存在（可能为 −∞）且等于 inf_{n≥1} a_n / n。',
    formula: String.raw`a_{m+n} \le a_m + a_n \;\implies\; \lim_{n\to\infty} \frac{a_n}{n} = \inf_{n \ge 1} \frac{a_n}{n}`,
  },
  {
    term: '渐近秩',
    english: 'Asymptotic Rank',
    symbol: String.raw`\underline{\mathrm{R}}(T)`,
    chapterId: 'ch2',
    category: 'multilinear',
    intuition: '批量同时计算张量 T 的 n 次张量幂时，每份张量在 n → ∞ 意义下摊销所需的有效张量秩。',
    formalDefinition:
      '对非零张量 T，因 a_n = log_2 R(T^{⊗n}) 次可加，由 Fekete 引理定义渐近秩 R̲(T) = lim_{n→∞} R(T^{⊗n})^{1/n} = inf_{n≥1} R(T^{⊗n})^{1/n}。',
    formula: String.raw`\underline{\mathrm{R}}(T) = \lim_{n\to\infty} \mathrm{R}(T^{\otimes n})^{1/n} = \inf_{n\ge 1} \mathrm{R}(T^{\otimes n})^{1/n}`,
  },
  {
    term: 'Strassen 谱点',
    english: 'Strassen Spectral Point',
    symbol: String.raw`F \in \Delta(S_J)`,
    chapterId: 'ch2',
    category: 'multilinear',
    intuition: '给每个张量赋予非负实数“规模”的严格半环同态；正是直和可加性将它与朴素的切分秩几何平均彻底区分开来。',
    formalDefinition:
      '定义在张量预序交换半环 (S_J, ⊕, ⊗, ≤) 上的实值函数 F: S_J → ℝ_{≥0}，满足规范化 F(0)=0, F(1)=1、约化单调性 X ≤ Y ⇒ F(X) ≤ F(Y)、直和可加性 F(X⊕Y)=F(X)+F(Y) 与张量可乘性 F(X⊗Y)=F(X)F(Y)。',
    formula: String.raw`F(X\oplus Y) = F(X) + F(Y), \quad F(X\otimes Y) = F(X)F(Y), \quad X\le Y \implies F(X)\le F(Y)`,
  },
  {
    term: 'Strassen 渐近谱定理',
    english: "Strassen's Asymptotic Spectrum Theorem",
    symbol: String.raw`\Delta(S_J)`,
    chapterId: 'ch2',
    category: 'multilinear',
    intuition: '张量在无限拷贝下的渐近约化能力，完全由它在全部谱点上的数值比较所刻画。',
    formalDefinition:
      '设 X, Y ∈ S_J 为带可比基元的张量。若对一切谱点 F ∈ Δ(S_J) 均有 F(X) < F(Y)（或依精确版本 F(X) ≤ F(Y)），则存在仅依赖于 X, Y 的子指数因子或常数使得渐近约化 X^{⊗m} ≤ K · Y^{⊗m} 成立。',
    formula: String.raw`\bigl(\forall F \in \Delta(S_J),\; F(X) < F(Y)\bigr) \;\implies\; \exists K,\; \forall m \ge 1,\; X^{\otimes m} \le K \cdot Y^{\otimes m}`,
  },
  {
    term: '谱价格与普通和次可加性',
    english: 'Spectral Price & Ordinary-Sum Subadditivity',
    symbol: String.raw`H(T) = \log_2 F(T)`,
    chapterId: 'ch2',
    category: 'multilinear',
    intuition: '对谱点取对数将乘法化为加法，直和可加性随即导出普通张量和的总价不会超过最大单一项加上对数级项数惩罚。',
    formalDefinition:
      '设 H(T) = δ(S) log_2 F_S(T)（规范化后 H(Δ_S(2)) = δ(S)）。因 T_1 + ... + T_N ≤ T_1 ⊕ ... ⊕ T_N，由单调性与直和可加性自动推得普通和次可加不等式。',
    formula: String.raw`H\!\left(\sum_{i=1}^N T_i\right) \le \delta(S)\log_2 \sum_{i=1}^N 2^{H(T_i)/\delta(S)} \le \max_{1\le i\le N} H(T_i) + \delta(S)\log_2 N`,
  },

  // ==================== 2. CONVEX & METRIC GEOMETRY (Ch 3-4) ====================
  {
    term: '凸包',
    english: 'Convex Hull',
    symbol: String.raw`\operatorname{conv}(S)`,
    chapterId: 'ch3',
    category: 'convex-metric',
    intuition: '包含有限点集 S 的最小凸多胞体；在二维平面上就是用绷紧的边界首尾相连包裹全部点形成的凸多边形。',
    formalDefinition:
      '欧氏空间 ℝ^d 中集合 S 的凸包 conv(S) 是所有包含 S 的凸集之交，等价于 S 中有限个点的全体凸组合 ∑ λ_i x_i（λ_i ≥ 0, ∑ λ_i = 1）。',
    formula: String.raw`\operatorname{conv}(S) = \Bigl\{\,\sum_{i=1}^m \lambda_i x_i : x_i \in S,\; \lambda_i \ge 0,\; \sum_{i=1}^m \lambda_i = 1\,\Bigr\}`,
  },
  {
    term: '支撑函数',
    english: 'Support Function',
    symbol: String.raw`h_K(u)`,
    chapterId: 'ch3',
    category: 'convex-metric',
    intuition: '沿着任意方向 u 投影凸体 K 时所能达到的最远有向坐标，它用一组线性泛函完整重构了凸体的几何边界。',
    formalDefinition:
      '对非空紧凸集 K ⊂ ℝ^d 与向量 u ∈ ℝ^d，支撑函数定义为 h_K(u) = max_{x ∈ K} ⟨u, x⟩；它是正齐次凸函数，且满足 K = ⋂_u {x : ⟨u, x⟩ ≤ h_K(u)}。',
    formula: String.raw`h_K(u) = \max_{x \in K} \langle u, x \rangle`,
  },
  {
    term: '闵可夫斯基和',
    english: 'Minkowski Sum',
    symbol: String.raw`K + L`,
    chapterId: 'ch3',
    category: 'convex-metric',
    intuition: '将两个凸体中的点两两矢量相加得到的新凸体；支撑函数把这种几何叠加神奇地变成了普通函数加法。',
    formalDefinition:
      '对非空集合 K, L ⊂ ℝ^d，闵可夫斯基和定义为 K + L = {x + y : x ∈ K, y ∈ L}。对紧凸集，其支撑函数严格满足线性可加性 h_{K+L} = h_K + h_L。',
    formula: String.raw`K + L = \{x + y : x \in K,\; y \in L\}, \qquad h_{K+L}(u) = h_K(u) + h_L(u)`,
  },
  {
    term: '高斯平均宽度',
    english: 'Gaussian Mean Width',
    symbol: String.raw`W(S)`,
    chapterId: 'ch3',
    category: 'convex-metric',
    intuition: '用标准高斯随机方向测试点集 S 的最大投影期望，并乘以 √(2π) 归一化，使单位线段的值恰好等于 1。',
    formalDefinition:
      '对实 Hilbert 空间中的非空有限集 S（或紧凸集 K = conv(S)），归一化高斯平均宽度定义为 W(S) = √(2π) · E_{g ~ N(0, I)}[max_{s ∈ S} ⟨g, s⟩]，平移与等距不变且对闵可夫斯基和可加。',
    formula: String.raw`W(S) = \sqrt{2\pi}\,\mathbb{E}_{g\sim\mathcal{N}(0,I)}\!\left[\max_{s\in S}\langle g, s\rangle\right]`,
  },
  {
    term: 'Cauchy 平面周长公式',
    english: "Cauchy's Perimeter Formula",
    symbol: String.raw`W(K) = \frac{1}{2}\operatorname{Per}(K)`,
    chapterId: 'ch3',
    category: 'convex-metric',
    intuition: '将二维凸体在所有角度上的投影宽度求平均，精确等于凸包边界的周长（除以 π）；经高斯径向积分归一化后恰为半周长。',
    formalDefinition:
      '对平面紧凸集 K ⊂ ℝ^2，记方向宽度 w_K(θ) = h_K(u_θ) + h_K(-u_θ)，则归一化高斯平均宽度满足 W(K) = (1/2) ∫_0^π w_K(θ) dθ = (1/2) Per(K)。',
    formula: String.raw`W(K) = \frac{1}{2}\int_0^\pi \bigl(h_K(u_\theta) + h_K(-u_\theta)\bigr)\,d\theta = \frac{1}{2}\operatorname{Per}(K)`,
  },
  {
    term: '测地度量空间',
    english: 'Geodesic Metric Space',
    symbol: String.raw`(X, d)`,
    chapterId: 'ch3',
    category: 'convex-metric',
    intuition: '任意两点之间都存在一条长度恰好等于两点距离的最短路径（测地线）的度量空间。',
    formalDefinition:
      '度量空间 (X, d) 称为测地空间，若对任意 x, y ∈ X 存在等距嵌入 γ: [0, d(x,y)] → X 使得 γ(0)=x, γ(d(x,y))=y 且 d(γ(s), γ(t)) = |s - t|。',
    formula: String.raw`d\bigl(\gamma(s), \gamma(t)\bigr) = |s - t| \quad \forall s, t \in [0, d(x,y)]`,
  },
  {
    term: 'CAT(0) 非正曲率空间',
    english: 'CAT(0) Metric Space',
    symbol: String.raw`\mathrm{CAT}(0)`,
    chapterId: 'ch3',
    category: 'convex-metric',
    intuition: '测地三角形比欧氏平面中的同边长比较三角形“更瘦”的度量空间，涵盖欧氏空间、双曲空间与度量树，具有极强的测地唯一性与刚性。',
    formalDefinition:
      '测地空间 (X, d) 称为 CAT(0) 空间，若对任意点 z, x, y ∈ X 及测地中点 m = [x, y]_{1/2}，均满足 Bruhat–Tits 中点平方不等式（等价于比较三角形弦长不大于欧氏比较弦长）。',
    formula: String.raw`d(z,x)^2 + d(z,y)^2 \;\ge\; 2\,d(z,m)^2 + \frac{1}{2}\,d(x,y)^2`,
  },
  {
    term: '平行四边形法则与 Busemann 凸性',
    english: 'Parallelogram Law & Busemann Convexity',
    symbol: String.raw`\|u+v\|^2 + \|u-v\|^2 = 2\|u\|^2 + 2\|v\|^2`,
    chapterId: 'ch3',
    category: 'convex-metric',
    intuition: '判断赋范空间是否来自欧氏内积的试金石；Busemann 凸性则刻画两条测地线之间的距离沿参数呈凸函数变化。',
    formalDefinition:
      'Jordan–von Neumann 定理指出赋范空间为内积空间当且仅当满足平行四边形法则；测地空间具 Busemann 凸性是指 d([a,b]_t, [c,e]_t) ≤ (1-t)d(a,c) + t d(b,e)。',
    formula: String.raw`d\bigl([a,b]_t,\,[c,e]_t\bigr) \le (1-t)\,d(a,c) + t\,d(b,e)`,
  },
  {
    term: '中心对称多面体 / 环带多面体',
    english: 'Zonotope',
    symbol: String.raw`T + (-T) = [0,e_1]+[0,e_2]+[0,e_3]`,
    chapterId: 'ch4',
    category: 'convex-metric',
    intuition: '由有限条线段作闵可夫斯基和生成的中心对称凸多面体；三角形 T 与其反像 −T 相加恰好生成三边构成的六边形环带多面体。',
    formalDefinition:
      '形如 Z = ∑_{i=1}^m [0, v_i] 的紧凸多胞体称为环带多面体。对平面三角形 T（边向量 e_1, e_2, e_3），几何恒等式 T + (−T) = [0,e_1] + [0,e_2] + [0,e_3] 配合线段加性直接锁定半周长等号。',
    formula: String.raw`2\delta(T) = \delta\bigl(T + (-T)\bigr) = |e_1| + |e_2| + |e_3| = \operatorname{Per}(T)`,
  },

  // ==================== 3. EUCLIDEAN & ARITHMETIC TENSOR GEOMETRY (Ch 4, 7, 8, 10) ====================
  {
    term: '线度量与对角容量',
    english: 'Wire Metric & Diagonal Capacity',
    symbol: String.raw`d(a,b) = H(E_{ab}(2))`,
    chapterId: 'ch4',
    category: 'tensor-geometry',
    intuition: '用共享 1 比特导线的谱价格定义两点间距离，用多点共享 1 比特对角张量的谱价格定义点集的集合容量。',
    formalDefinition:
      '给定谱价格泛函 H，在位置空间上定义两点线度量 d(a,b) = H(E_{ab}(2)) 及非空有限集对角容量 δ(S) = H(Δ_S(2))。',
    formula: String.raw`d(a,b) = H\bigl(E_{ab}(2)\bigr), \qquad \delta(S) = H\bigl(\Delta_S(2)\bigr)`,
  },
  {
    term: '欧氏平均宽度 / 半周长律',
    english: 'Euclidean Mean-Width / Semi-Perimeter Law',
    symbol: String.raw`H(\Delta_S(q)) = W(S)\log_2 q`,
    chapterId: 'ch4',
    category: 'tensor-geometry',
    intuition: '欧氏张量几何的主定理：无论底层域为何，欧氏平坦上任意点集共享 q 值标签的谱价格精确等于凸包高斯平均宽度乘以 log_2 q。',
    formalDefinition:
      'Euclidean Theorem 1.1 & 5.3：对任意域 k 与任意实 Hilbert 空间 K，存在等距兼容的谱价格系统 H(T; x)，使得两点导线价等于欧氏距离 ||u−v||，且对任意非空有限集 S ⊂ K 有 H(Δ_S(q)) = W(S) log_2 q（二维即为半周长）。',
    formula: String.raw`H\bigl(E_{uv}(2)\bigr) = \|u - v\|, \qquad H\bigl(\Delta_S(q)\bigr) = W(S)\log_2 q`,
  },
  {
    term: '外代数反对易子',
    english: 'Exterior Algebra Anticommutator',
    symbol: String.raw`D_j L_i + L_i D_j = \delta_{ij} I`,
    chapterId: 'ch0',
    category: 'multilinear',
    intuition: '外代数上创生算子 L_i（左楔积）与湮灭算子 D_j（内缩）满足的纯整数恒等式，不依赖底层域的特征；在第 4 章用来把穿过测地中点的导线拆分成两条低秩路径，推出谱价格的联合凸性。',
    formalDefinition:
      '作用于外幂 ⋀^b k^Q 上的左楔积算子 L_i(ω) = e_i ∧ ω 与内缩算子 D_j 满足典范反对易关系 D_j L_i + L_i D_j = δ_{ij} I；第 0 章建立其代数性质，第 4 章（Euclidean Prop 3.3）借此证明测地线与 Busemann 凸性。',
    formula: String.raw`D_j L_i + L_i D_j = \delta_{ij} I \quad \text{on } \bigwedge\nolimits^b k^Q`,
  },
  {
    term: '整系数自由费米子交叉分解',
    english: 'Integral Free-Fermion Crossing Decomposition',
    symbol: String.raw`E_{X_+X_-} E_{Y_+Y_-} = T_+ + T_-`,
    chapterId: 'ch4',
    category: 'tensor-geometry',
    intuition: '两条正交交叉的导线张量在整系数费米子场作用下拆成两项对角低秩张量之和，强迫一切可实现的赋范平面均为欧氏空间并导出 CAT(0)。',
    formalDefinition:
      '利用 ℤ 上正规序自由费米子场 Y_I(z) 的幺模 Pascal 子式对易关系（对任意域成立），证明交叉导线可分解为对角切分秩受控于 √(t^2+u^2±δ) 的两项之和（Euclidean Thm 4.1 & 4.3）。',
    formula: String.raw`E_{X_+X_-}(2^{nt+o(n)})\,E_{Y_+Y_-}(2^{nu+o(n)}) = T_+ + T_-`,
  },
  {
    term: 'Behrend 无三项等差数列集',
    english: 'Behrend 3-AP-Free Set',
    symbol: String.raw`B \subset \{1,\dots,n\},\; x+z=2y \Rightarrow x=y=z`,
    chapterId: 'ch4',
    category: 'tensor-geometry',
    intuition: '在 {1,...,n} 中选出几乎与 n 同量级（仅差次指数因子）且不含非平凡三项等差数列的子集，用于从三角形三边导线中精确滤出对角张量。',
    formalDefinition:
      '1946 年 Behrend 构造出大小 |B| ≥ n · exp(−c√(log n)) 的子集 B ⊂ {1,...,n} 不含满足 x+z=2y (x≠z) 的三元组；限制 j−i∈B, k−j∈B, k−i∈2B 自动迫使 j−i=k−j，给出半周长上界。',
    formula: String.raw`|B| \ge n \cdot 2^{-O(\sqrt{\log n})}, \qquad (j-i \in B,\; k-j \in B,\; k-i \in 2B) \implies j-i = k-j`,
  },
  {
    term: '超立方体排除与端口图压缩',
    english: 'Hypercube Exclusion & Port Graph Compression',
    symbol: String.raw`Q_{k+1} \not\hookrightarrow \mathcal{M}`,
    chapterId: 'ch4',
    category: 'tensor-geometry',
    intuition: '反证存在性定理的核心引擎：若素域上的欧氏平坦维数有上限 k，则 (k+1) 维立方体被一致排除，进而诱发端口图与催化剂双路径压缩，导出通用 RAM 自指矛盾。',
    formalDefinition:
      '当有限域 𝔽_p 上 CAT(0) 谱空间的最大平坦维数为有限值 k 时，单位立方体 Q_{k+1} 与一切谱空间保持正距离，借由 Grassmannian 非线性 Poincaré 间隙、六点 31/16 能量节省与 Bregman 路由压缩通用计算步至 V/w^A 而矛盾。',
    formula: String.raw`\inf_{\varphi: Q_{k+1}\to \mathcal{M}} \max_{u,v} \bigl|d(\varphi(u),\varphi(v)) - \|u-v\|_2\bigr| \ge \varepsilon_0 > 0`,
  },
  {
    term: '边界秩',
    english: 'Border Rank',
    symbol: String.raw`\underline{\mathrm{R}}_{\mathrm{border}}(T)`,
    chapterId: 'ch7',
    category: 'tensor-geometry',
    intuition: '张量被一列低秩张量在拓扑（欧氏或 Zariski）意义下任意逼近时所需的最小秩；它可以严格小于精确张量秩，导致单纯阿基米德逼近无法保秩。',
    formalDefinition:
      '在 ℂ 或完备赋范域上，张量 T 的边界秩是满足存在张量列 T_ε → T 且 R(T_ε) ≤ r 的最小整数 r。例如秩 2 矩阵或三体 W 态均可被秩更小的张量任意逼近。',
    formula: String.raw`\underline{\mathrm{R}}_{\mathrm{border}}(T) = \min\Bigl\{\,r : T \in \overline{\{X : \mathrm{R}(X) \le r\}}\,\Bigr\}`,
  },
  {
    term: '双误差模预序与双误差半周长定理',
    english: 'Modular Preorder & Planar Dual-Error Lower Bound',
    symbol: String.raw`Y^{\otimes n} = Z_n + G_n + L_n`,
    chapterId: 'ch7',
    category: 'tensor-geometry',
    intuition: '算术张量几何的基石：同时允许任意巨大的 2 进同余误差 G_n 和极小的阿基米德误差 L_n，只要有理分母位数远小于 2 进精度，主项 Z_n 的谱价仍被平均宽度死死托住。',
    formalDefinition:
      'Arithmetic Tensor Geometry Theorem 1.1：对平面放置对角张量积 Y（总权 w(Y)），若 Y^{⊗n} = Z_n + G_n + L_n 满足 Z_n ∈ 2^{-b_n}ℤ、G_n ∈ 2^{q_n}ℤ（阿基米德范数无界）、b_n/q_n → 0 且 ||L_n||_F / ||Y||_F^n → 0，则 liminf P(Z_n)/n ≥ w(Y)。',
    formula: String.raw`Y^{\otimes n} = Z_n + G_n + L_n \;\bigl(b_n/q_n \to 0,\; \|L_n\|_F/\|Y\|_F^n \to 0\bigr) \;\implies\; \liminf_{n\to\infty}\frac{\mathcal{P}(Z_n)}{n} \ge w(Y)`,
  },
  {
    term: '域迹转移定理',
    english: 'Field-Trace Transfer Theorem',
    symbol: String.raw`G = \operatorname{Tr}_{K/\mathbb{Q}}(\xi T) \in 2^q \mathbb{Z}`,
    chapterId: 'ch7',
    category: 'tensor-geometry',
    intuition: '把数域上某一个嵌入处的高成本张量与其他全部 Galois 共轭的廉价逼近加进域迹里，化为整数 2^q ℤ 同余误差，从而直接撞穿双误差半周长下界。',
    formalDefinition:
      'Arithmetic Tensor Geometry Theorems 16.4 & 16.7：通过元素级域迹 ∑_σ σ(ξ)σ(T) 落入 2^q ℤ，将目标嵌入与其余共轭嵌入拆分进 Y = Z + G + L，利用普通和次可加性控制共轭项谱价，是 Leopoldt 猜想的直接引擎。',
    formula: String.raw`\iota(\xi T) = \underbrace{\operatorname{Tr}_{K/\mathbb{Q}}(\xi T)}_{\in 2^q\mathbb{Z}} - \sum_{\sigma \ne \iota} \sigma(\xi)\sigma(T)`,
  },
  {
    term: '阿代尔张量乘积不等式',
    english: 'Adelic Tensor Product Inequality',
    symbol: String.raw`\sum_v n_v\bigl(\mathbb{E}P_v(T) - H(T)\bigr) \ge 0`,
    chapterId: 'ch7',
    category: 'tensor-geometry',
    intuition: '将经典代数数论中的标量乘积公式 ∑_v n_v log|x|_v = 0 推广至平面放置张量，成为后续 ERH、abc/Vojta 与 Hodge/超越数论三大独立分支的共同总枢纽。',
    formalDefinition:
      'Adelic Theorem A.1：对全虚数域 K，存在全局几何张量泛函 H 及各赋值处的局部随机泛函 P_{v,λ}，对一切非零张量 T 同时满足局部上界 P_v(T) ≤ H(T) + λ log F_v(T) 与全局加权平衡 ∑_v n_v (E P_v(T) − H(T)) ≥ 0。',
    formula: String.raw`P_v(T) \le H(T) + \lambda\log F_v(T)\;(\forall v), \qquad \sum_v n_v\,\mathbb{E}\bigl[H(T)+\lambda\log F_v(T)-P_v(T)\bigr] \le \lambda\sum_v n_v \log F_v(T)`,
  },
  {
    term: '云度量与二维 Hodge 网格',
    english: 'Cloud Metric & 2D Hodge Grid',
    symbol: String.raw`\{W_{ij}\}_{-N\le i,j\le N}`,
    chapterId: 'ch10',
    category: 'tensor-geometry',
    intuition: '用阿代尔局部张量泛函在表示格点上构造完备 CAT(0) 云度量，并将偏振整 Hodge 结构的每个 (i,j) 分量装入酉不变的二维格点张量模板中。',
    formalDefinition:
      'Adelic §§B–G：由局部泛函 P_v 减去导线价得归一化对数体积与 CAT(0) 云度量 d(A,C)；通过椭圆激活态与热扫描构造二维网格 {W_{ij}}，把穿孔曲线上偏振 VHS 的滤过位移转化为算术张量实验。',
    formula: String.raw`\lim_{\mathcal{U}} d(y, gy)^2\Big|_{\mathrm{Ref}} = \lim_{\mathcal{U}} d(y, gy)^2\Big|_{\mathrm{Comp}} \ge 2\lim_{\mathcal{U}}\frac{H(gE\mid E)}{r}`,
  },
  {
    term: 'CAT(0) 双页等距反射',
    english: 'CAT(0) Two-Sheet Isometric Reflection',
    symbol: String.raw`V = (-1,1) \longmapsto V' = (-1,-1)`,
    chapterId: 'ch8',
    category: 'tensor-geometry',
    intuition: '将两张上半平面沿实轴区间粘合，随机置换锁死两页中点间距为 2，由 CAT(0) 非正曲率刚性强迫两页展平为 180° 整平面，在虚拟镜像位置白赚半周长熵增。',
    formalDefinition:
      'ERH Theorem 16.1：在两页粘合的 CAT(0) 谱空间中，由 Strassen 分离与 Hall 婚姻定理推出两页上 (0,1) 间距恰为 2，根据 CAT(0) 测地刚性迫使两张上半平面沿实轴等距展开为带状欧氏平面，从而导出无条件每输出超额下界。',
    formula: String.raw`d\bigl(P_1, P_2\bigr) = 2\sin(\phi/2) = 2 \;\implies\; \phi = \pi,\quad \Delta W = \frac{\sqrt{5}-1}{2}`,
  },

  // ==================== 4. COMPLEXITY & COMBINATORICS (Ch 5) ====================
  {
    term: '矩阵乘法指数与对偶指数',
    english: 'Matrix Multiplication Exponent & Dual Exponent',
    symbol: String.raw`\omega = 9/4,\quad \alpha = 1/2`,
    chapterId: 'ch5',
    category: 'complexity',
    intuition: '度量 n×n 矩阵相乘所需算术运算次数的渐近指数 ω，以及矩形乘法 n×n 乘 n×n^t 仍维持近二次复杂度 n^{2+o(1)} 的最大阈值 α。',
    formalDefinition:
      '对域 F，定义 ω(F; a,b,c) = inf{τ : ⟨n^a, n^b, n^c⟩ 可在 O(n^τ) 算术门内完成}；Family 379 预印本及 Lean Comparator 给出全特征下 ω(F;1,1,1) = 9/4、α(F) = 1/2 及精确矩形分段公式。',
    formula: String.raw`\omega(F; a, b, c) = x + y + \frac{\bigl[\max\bigl(0,\,(x+y)z - xy\bigr)\bigr]^2}{4xyz} \quad (x \ge y \ge z > 0)`,
  },
  {
    term: '非欧 CAT(0) 三脚架空间',
    english: 'Non-Euclidean CAT(0) Tripod',
    symbol: String.raw`\omega = \frac{6}{8/3} = \frac{9}{4}`,
    chapterId: 'ch5',
    category: 'complexity',
    intuition: '由中心伸出三条长度均为 1 的臂构成的度量树；欧氏三角形半周长只能给出 ω ≥ 2，离开平坦空间改用三脚架方能突破 2 直达 9/4。',
    formalDefinition:
      '三脚架 T_3 是三个叶节点两两间距为 2（周长 6）的 CAT(0) 度量树，其三叶共享对角张量容量为 8/3，故 ⟨N,N,N⟩ 的三边导线总价 6 log_2 N 与单标签容量 (8/3) log_2 N 之比精确给出 9/4。',
    formula: String.raw`\frac{d(1,2)+d(2,3)+d(3,1)}{\delta(\{1,2,3\})} = \frac{2+2+2}{8/3} = \frac{9}{4}`,
  },
  {
    term: 'Valiant 代数复杂度层次',
    english: "Valiant's Algebraic Complexity Hierarchy",
    symbol: String.raw`\mathrm{VF} \subsetneq \mathrm{VBP} \subsetneq \mathrm{VP} \subsetneq \mathrm{VNP}`,
    chapterId: 'ch5',
    category: 'complexity',
    intuition: '将多项式家族按算术公式（树状）、代数分支程序（层状）、一般算术电路（DAG）与指数求和（如积和式）划分的四大核心复杂度类。',
    formalDefinition:
      '对任意域 F，VF、VBP、VP 分别表示变量数与总次数多项式有界、可由多项式规模算术公式、仿射边权分支程序与精确电路计算的多项式族，VNP 为布尔见证上的 VP 求和；Family 379 借助路径、满二叉树与方格图状态和证明了全特征下的三层严格分离。',
    formula: String.raw`\mathrm{VF}(F) \;\subsetneq\; \mathrm{VBP}(F) \;\subsetneq\; \mathrm{VP}(F) \;\subsetneq\; \mathrm{VNP}(F)`,
  },
  {
    term: '积和式与哈密顿圈多项式',
    english: 'Permanent & Hamiltonian Cycle Polynomial',
    symbol: String.raw`\operatorname{perm}_n(X) = \sum_{\sigma \in S_n} \prod_{i=1}^n x_{i,\sigma(i)}`,
    chapterId: 'ch5',
    category: 'complexity',
    intuition: '去掉行列式正负号的“无符号行列式”，是 VNP 类的代表性难题；在特征 ≠ 2 域上，其精确电路规模超越任意固定多项式。',
    formalDefinition:
      'n×n 变元矩阵的积和式为所有置换乘积之和，有向哈密顿圈多项式为所有 n-轮换乘积之和；Family 379 在任意特征 q（积和式要求 q≠2）下证明其精确算术门数超过 N^C（对任意固定 C）。',
    formula: String.raw`\operatorname{perm}_n(X) = \sum_{\sigma \in S_n} \prod_{i=1}^n x_{i,\sigma(i)}, \qquad \mathrm{HC}_n(X) = \sum_{\sigma \text{ is } n\text{-cycle}} \prod_{i=1}^n x_{i,\sigma(i)}`,
  },
  {
    term: '有限阿贝尔群傅里叶变换下界',
    english: 'Finite Abelian FFT Complexity',
    symbol: String.raw`\Omega(n\sqrt{\log n}) \;\text{vs}\; O_\varepsilon(n(\log n)^{1/2+\varepsilon})`,
    chapterId: 'ch5',
    category: 'complexity',
    intuition: '证明离散傅里叶变换与多带图灵机整数乘法的最优对数开销指数精确为 1/2，刷新了经典的 n log n 上下界认知框架。',
    formalDefinition:
      'Family 379（lean/docs/379.md）：对阶为 n ≥ 2 的有限阿贝尔群，在含相应原根且 n 可逆的域上，线性二元门电路计算正逆傅里叶变换的下界为 Ω(n√(log n))、上界为 O_ε(n(log n)^{1/2+ε})；多带图灵机整数乘法在弱 ETH 下同具对数指数 1/2。',
    formula: String.raw`\Omega\!\left(n\sqrt{\log n}\right) \;\le\; \operatorname{Size}_{\mathrm{lin}}(\mathrm{DFT}_n) \;\le\; O_\varepsilon\!\left(n(\log n)^{1/2+\varepsilon}\right)`,
  },
  {
    term: 'Erdős–Rado 向日葵定理',
    english: 'Erdős–Rado Sunflower',
    symbol: String.raw`S_i \cap S_j = K \quad (\forall i \ne j)`,
    chapterId: 'ch5',
    category: 'complexity',
    intuition: '若干个有限集合如果两两之间的交集完全相同（形成公共花心 K），其余部分互不相交（构成花瓣），便组成一朵 r 瓣向日葵。',
    formalDefinition:
      'r 个集合 S_1,...,S_r 若满足存在核心 K 使一切 i ≠ j 均有 S_i ∩ S_j = K，称为 r-瓣向日葵。Family 379 证明对固定 r ≥ 3 存在常数 C_r 使任意超过 C_r^k 个 k-元集的族必含 r-瓣向日葵（突破 k! 阶乘壁垒至纯指数界）。',
    formula: String.raw`|\mathcal{F}| > C_r^k \;\implies\; \exists\, S_1,\dots,S_r \in \mathcal{F},\; \forall i \ne j,\; S_i \cap S_j = K`,
  },

  // ==================== 5. NUMBER THEORY & APPLICATIONS (Ch 6-10) ====================
  {
    term: '赋值与 Ostrowski 定理',
    english: 'Absolute Value & Ostrowski Theorem',
    symbol: String.raw`|x|_p = p^{-v_p(x)}`,
    chapterId: 'ch6',
    category: 'number-theory',
    intuition: '衡量有理数“大小”的尺度只有两类：熟悉的大小绝对值（阿基米德），以及按被素数 p 整除次数衡量的 p 进绝对值（非阿基米德）。',
    formalDefinition:
      'Ostrowski 定理（1916）：有理数域 ℚ 上的每一个非平凡绝对值，要么等价于通常的实绝对值 |·|_∞，要么等价于某个素数 p 对应的 p 进绝对值 |x|_p = p^{-v_p(x)}（其中 v_p(x) 是 x 中 p 的指数）。',
    formula: String.raw`|x|_p = p^{-v_p(x)} \quad (x \ne 0), \qquad |0|_p = 0`,
  },
  {
    term: 'p 进数域与超度量几何',
    english: 'p-adic Field & Ultrametric Geometry',
    symbol: String.raw`\mathbb{Q}_p,\quad |x+y|_p \le \max(|x|_p, |y|_p)`,
    chapterId: 'ch6',
    category: 'number-theory',
    intuition: '如同实数 ℝ 是 ℚ 关于通常距离的完备化，p 进数域 ℚ_p 是 ℚ 关于 p 进距离的完备化；其中每个三角形都是等腰三角形，球体要么嵌套要么完全分离。',
    formalDefinition:
      'ℚ_p 是度量空间 (ℚ, d_p)（d_p(x,y) = |x−y|_p）的柯西完备化，其单位闭球 ℤ_p = {x ∈ ℚ_p : |x|_p ≤ 1} 为 p 进整数环，满足强三角不等式 |x+y|_p ≤ max(|x|_p, |y|_p)。',
    formula: String.raw`|x + y|_p \le \max\bigl(|x|_p,\; |y|_p\bigr), \qquad |x|_p \ne |y|_p \implies |x+y|_p = \max\bigl(|x|_p,|y|_p\bigr)`,
  },
  {
    term: '数域、域迹与域范数',
    english: 'Number Field, Field Trace & Norm',
    symbol: String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) = \operatorname{tr}(m_\alpha)`,
    chapterId: 'ch6',
    category: 'number-theory',
    intuition: '把数域 K 当作 ℚ 上的有限维向量空间后，乘以元素 α 就是一个线性算子；线性代数里的矩阵迹与行列式正是代数数论中的域迹与域范数。',
    formalDefinition:
      '设 K/ℚ 为 n 次有限扩张，对 α ∈ K 定义 ℚ-线性乘法算子 m_α(x) = αx。域迹 Tr_{K/ℚ}(α) = tr(m_α) = ∑_σ σ(α) 等于全部复嵌入共轭之和，域范数 N_{K/ℚ}(α) = det(m_α) = ∏_σ σ(α)。',
    formula: String.raw`\operatorname{Tr}_{K/\mathbb{Q}}(\alpha) = \operatorname{tr}(m_\alpha) = \sum_{\sigma: K\hookrightarrow\mathbb{C}} \sigma(\alpha), \qquad N_{K/\mathbb{Q}}(\alpha) = \det(m_\alpha) = \prod_{\sigma: K\hookrightarrow\mathbb{C}} \sigma(\alpha)`,
  },
  {
    term: '标量乘积公式与阿代尔环',
    english: 'Product Formula & Ring of Adeles',
    symbol: String.raw`\sum_v n_v \log |x|_v = 0,\quad \mathbb{A}_K`,
    chapterId: 'ch6',
    category: 'number-theory',
    intuition: '一个非零代数数在所有无穷处与有限素数处的对数大小加权求和必定精确抵消为零；阿代尔环正是同时收纳全部局部完备化信息的统一代数舞台。',
    formalDefinition:
      '对数域 K 的所有位 v（局部权 n_v = [K_v : ℚ_{v_0}] / [K : ℚ]），任意 x ∈ K^× 满足乘积公式 ∑_v n_v log|x|_v = 0。阿代尔环 𝔸_K 是限制直积 ∏′_v K_v，要求除有限多个有限位外分量均落在局部整数环 𝒪_v 中。',
    formula: String.raw`\prod_v |x|_v^{n_v} = 1 \;\iff\; \sum_v n_v \log |x|_v = 0 \quad (\forall x \in K^\times)`,
  },
  {
    term: 'Dedekind Zeta 函数与推广黎曼猜想',
    english: 'Dedekind Zeta Function & Extended Riemann Hypothesis',
    symbol: String.raw`\zeta_K(s) = \sum_{\mathfrak{a}} (N\mathfrak{a})^{-s}`,
    chapterId: 'ch8',
    category: 'number-theory',
    intuition: '将经典黎曼 ζ(s) 从整数环推广到任意数域整数环 𝒪_K 的非零理想求和；ERH 断言其临界带 0 < Re s < 1 内的所有零点全部精准落在中轴线 Re s = 1/2 上。',
    formalDefinition:
      '对数域 K，ζ_K(s) = ∑_{𝔞 ⊆ 𝒪_K} (N𝔞)^{-s} = ∏_{𝔭} (1 − (N𝔭)^{-s})^{-1}（Re s > 1），可亚纯延拓至全复平面且仅在 s=1 有单极点。Family 384（lean/docs/384.md）形式化了全部数域 ERH、经典 RH 及 Hecke/Artin L 函数带内零点结论（不排除 Artin L 函数在 Re s=1/2 的极点）。',
    formula: String.raw`\zeta_K(s) = \prod_{\mathfrak{p}} \frac{1}{1 - (N\mathfrak{p})^{-s}}, \qquad \zeta_K(\rho)=0,\; 0<\Re\rho<1 \implies \Re\rho = \frac{1}{2}`,
  },
  {
    term: '显式公式与 Stepanov–Bombieri 方法',
    english: 'Explicit Formula & Stepanov–Bombieri Method',
    symbol: String.raw`\psi(x) - x = -\sum_\rho \frac{x^\rho}{\rho} - \cdots`,
    chapterId: 'ch8',
    category: 'number-theory',
    intuition: '显式公式把素数分布的涨落直接写成 ζ 零点对应的波动叠加；若存在离临界线零点 β_* > 1/2，将在整段缩放区间上制造可持续观测的素数超额。',
    formalDefinition:
      '经典显式公式联系切比雪夫函数 ψ(x) 与非平凡零点 ρ = β + iγ；ERH 证明模仿 Bombieri 用 r = √Q 阶 Frobenius 幂证有限域曲线 RH 的思路，以中心标记张量与激活不等式 U/X ≈ m^2/X 锁定临界阈值 Re s = 1/2。',
    formula: String.raw`\psi(x) - x = -\sum_\rho \frac{x^\rho}{\rho} - \log(2\pi) - \frac{1}{2}\log(1 - x^{-2})`,
  },
  {
    term: 'Dwork 分裂函数与 Bose 压',
    english: 'Dwork Splitting Function & Bose Pressure',
    symbol: String.raw`d_p = \frac{p-1}{p^2}`,
    chapterId: 'ch8',
    category: 'number-theory',
    intuition: '在变化素数 p 处把有限域 Frobenius 同余编码进 p 进解析幂级数的精确工具，配合对称代数上的 Bose 压让乘积信号的标签重数呈严格可加性。',
    formalDefinition:
      'ERH §§7–10：取 π^{p−1} = −p，构造 Dwork 分裂函数 e(Z − Z^p) = E_p(πZ) ∏_{j≥2} exp(−(πZ)^{p^j}/p^j)，其 p 进赋值斜率在 j=2 处精确取到 d_p = (p−1)/p^2；配合二次解耦相位导出标签压不等式。',
    formula: String.raw`e(Z - Z^p) = E_p(\pi Z)\prod_{j\ge 2}\exp\!\left(-\frac{(\pi Z)^{p^j}}{p^j}\right), \qquad d_p = \frac{p-1}{p^2}`,
  },
  {
    term: '根基、质量与 abc 猜想',
    english: 'Radical, Quality & abc Conjecture',
    symbol: String.raw`q(a,b,c) = \frac{\log c}{\log \operatorname{rad}(abc)}`,
    chapterId: 'ch9',
    category: 'number-theory',
    intuition: '若两个由高次素数幂组成的互素整数相加，其和通常不能也由极少素因子高次幂构成；质量 q 衡量乘积结构被加法方程“过度压缩”的程度。',
    formalDefinition:
      '对互素正整数 a+b=c，根基 rad(abc) 是 abc 全部不同素因子的乘积。abc 猜想断言对任意 ε > 0 存在常数 K_ε 使 c ≤ K_ε rad(abc)^{1+ε}；Family 383 预印本给出显式 tow_6(10^{15}N) 界及原始递归计算最优 K_ε 的算法。',
    formula: String.raw`c \le \max\Bigl\{\operatorname{tow}_6(10^{15}N),\;\operatorname{rad}(abc)^{1+\varepsilon}\Bigr\}, \qquad N = 1 + \lceil 1/\varepsilon \rceil`,
  },
  {
    term: '截断 Vojta 猜想与强 Bombieri–Lang',
    english: 'Truncated Vojta Conjecture & Strong Bombieri–Lang',
    symbol: String.raw`h_{K_X+D}(x) \le d(F) + N_S^{(1)}(D,x) + \varepsilon h_A(x) + C`,
    chapterId: 'ch9',
    category: 'number-theory',
    intuition: 'abc 猜想向高维代数簇的终极几何推广：用典范除子高度、判别式与 1-截断接触计数统摄曲线与高维一般型簇的有理点稀缺性。',
    formalDefinition:
      '对数域 K 上带正规交叉边界 D 的光滑真整簇 X，有效截断 Vojta 不等式在真闭例外集 Z 外以精确系数 1 界定高度；配合扭曲对数 Witt 射流导出 Lang 几何猜想及一般型开集上有理点有限的强 Bombieri–Lang 猜想（Family 383）。',
    formula: String.raw`h_{K_X+D}(x) \le d(F) + N_S^{(1)}(D,x) + \varepsilon h_A(x) + C \qquad \bigl(x \in (X\setminus Z)(\overline{K}),\; [K(x):K]\le r\bigr)`,
  },
  {
    term: '双权 Witt 射流与秩一欧拉向量',
    english: 'Dual-Weight Witt Jets & Rank-1 Euler Vector',
    symbol: String.raw`\theta_w = \frac{\pi}{e_w}\frac{d}{d\pi} \bmod p,\quad \theta_w \wedge \theta_w = 0`,
    chapterId: 'ch9',
    category: 'number-theory',
    intuition: '在 abc 中用截断 Witt 环把素因子高次幂挤入多项式证书；在 Vojta 中所有对数切基在素数处的分母坍缩到同一秩 1 欧拉方向，外积自动消去重复极点，给出精确系数 1。',
    formalDefinition:
      'abc §3 在截断 Witt 向量环 W_s(𝔽_p) 上赋予次数权 p^j 与能量权 j p^j 造出射流证书；Vojta §§10–11 在驯分歧处定义欧拉向量 θ_w，因交错 l-形式中含两个 θ_w 的项恒为零，迫使分歧项 d(F) 与截断计数 N_S^{(1)} 同时取到系数 1。',
    formula: String.raw`\theta_w = \frac{\pi}{e_w}\frac{d}{d\pi} \bmod p, \qquad \theta_w \wedge \theta_w = 0 \;\text{ in }\; \bigwedge\nolimits^l T_Z(-\log B)`,
  },
  {
    term: '周期与超越次数',
    english: 'Periods & Transcendence Degree',
    symbol: String.raw`\operatorname{trdeg}_{\overline{\mathbb{Q}}} \overline{\mathbb{Q}}(c_U)`,
    chapterId: 'ch10',
    category: 'number-theory',
    intuition: '周期是由代数函数沿代数边界区域积分得到的复数（如 π、log 2、ζ(3) 与椭圆积分）；超越次数衡量一组数之间“真正独立、不受任何多项式方程束缚”的自由度。',
    formalDefinition:
      '周期（Kontsevich–Zagier 意义下）是代数微分形式在代数簇相对同调链上的积分，组成 Betti 与 de Rham 上同调之间的比较矩阵 c_U；域扩张 L/K 的超越次数 trdeg_K L 为极大代数无关子集的基数。',
    formula: String.raw`\int_\gamma \omega \;\in\; \text{Entries}(c_U), \qquad c_U : H^*_{\mathrm{dR}}(X) \otimes \mathbb{C} \xrightarrow{\;\sim\;} H^*_{\mathrm{B}}(X) \otimes \mathbb{C}`,
  },
  {
    term: 'Hodge 滤过与 Griffiths 横截性',
    english: 'Hodge Filtration & Griffiths Transversality',
    symbol: String.raw`\nabla(F^p) \subset F^{p-1} \otimes \Omega^1_C`,
    chapterId: 'ch10',
    category: 'number-theory',
    intuition: '当几何族沿参数曲线变动时，Gauss–Manin 联络每次求导至多让 Hodge 滤过下降一阶；在二维 Hodge 网格里这意味着 Higgs 场只耦合相邻格点，使整体输运能量趋近于零。',
    formalDefinition:
      '穿孔双曲曲线 C 上偏振整 Hodge 结构变分 (VHS) 的平坦联络分解为 ∇ = D_H + θ + θ^*，其中 Higgs 场 θ: H^{i,j} → H^{i−1,j+1} 满足 Griffiths 横截性，从而推出 Adelic Theorem G.12 的零输运能量界 J(y) ≤ o(r/k) area(C)。',
    formula: String.raw`\nabla = D_H + \theta + \theta^*, \qquad \theta : H^{i,j} \longrightarrow H^{i-1,j+1} \otimes \Omega^1_C`,
  },
  {
    term: '2 进代数单值群轨道界',
    english: '2-adic Algebraic Monodromy Orbit Bound',
    symbol: String.raw`\operatorname{trdeg}_{\overline{\mathbb{Q}}}\overline{\mathbb{Q}}(c_U) \ge \dim G`,
    chapterId: 'ch10',
    category: 'number-theory',
    intuition: '周期矩阵满足的任何代数方程，都必须在其 2 进单值群作用形成的整条几何轨道上恒成立，因此周期的自由度至少不小于该对称群的维数。',
    formalDefinition:
      'Monodromy Theorem 7.3：连通 2 进代数单值群在 Betti 坐标下下降为 ℚ-代数群 G，且对周期矩阵之逆 c_U^{-1}，任何 Q̄-多项式关系 P(c_U^{-1})=0 必蕴含对一切 g ∈ G(ℂ) 有 P(g c_U^{-1})=0，立得 trdeg_{Q̄} Q̄(c_U) ≥ dim G。',
    formula: String.raw`P(c_U^{-1}) = 0 \;\implies\; P(g c_U^{-1}) = 0\;(\forall g \in G(\mathbb{C})), \qquad \operatorname{trdeg}_{\overline{\mathbb{Q}}}\overline{\mathbb{Q}}(c_U) \ge \dim G`,
  },
  {
    term: 'Schanuel 猜想与 Leopoldt 猜想',
    english: "Schanuel's & Leopoldt's Conjectures",
    symbol: String.raw`\operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(z_1,\dots,z_n,e^{z_1},\dots,e^{z_n}) \ge n`,
    chapterId: 'ch10',
    category: 'number-theory',
    intuition: '超越数论的纲领性猜想：只要 n 个复数在有理数上线性无关，它们与各自的指数总共 2n 个数里至少有 n 个代数无关（立刻推得 e 与 π 代数独立）。',
    formalDefinition:
      '复（及 p 进）Schanuel 猜想断言对 ℚ-线性无关的 z_1,...,z_n 有 trdeg_ℚ ℚ(z_1,...,z_n, e^{z_1},...,e^{z_n}) ≥ n；Leopoldt 猜想断言数域基本单位的 p 进对数满秩，二者均在 Family 382 Comparator 中形式化。',
    formula: String.raw`\dim_{\mathbb{Q}}\operatorname{span}_{\mathbb{Q}}(z_1,\dots,z_n) = n \;\implies\; \operatorname{trdeg}_{\mathbb{Q}}\mathbb{Q}(z_1,\dots,z_n, e^{z_1},\dots,e^{z_n}) \ge n`,
  },
  {
    term: '多重 Zeta 值与 Zagier 维数公式',
    english: 'Multiple Zeta Values & Zagier Dimension Formula',
    symbol: String.raw`\sum_{w\ge 0} d_w t^w = \frac{1}{1 - t^2 - t^3}`,
    chapterId: 'ch10',
    category: 'number-theory',
    intuition: '将经典黎曼 ζ(s) 推广到有序正整数多重求和；所有权 w 多重 Zeta 值张成空间的维数恰好服从类斐波那契递推 d_w = d_{w−2} + d_{w−3}，且由仅含 2 和 3 的 Hoffman 字构成基。',
    formalDefinition:
      '对正整数列 (k_1,...,k_r)（k_r ≥ 2），定义多重 Zeta 值 ζ(k_1,...,k_r) = ∑_{0<n_1<...<n_r} n_1^{-k_1}···n_r^{-k_r}（权 w = ∑ k_i）。Family 382 借由 Deligne–Goncharov 幂零路径挠子与单值群轨道界证明 π, ζ(3), ζ(5),... 代数独立、Hoffman {2,3}-基及 Zagier 维数公式。',
    formula: String.raw`\zeta(k_1,\dots,k_r) = \sum_{0 < n_1 < \cdots < n_r} \frac{1}{n_1^{k_1}\cdots n_r^{k_r}}, \qquad d_w = d_{w-2} + d_{w-3}`,
  },
];
