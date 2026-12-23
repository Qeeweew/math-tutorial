# Math Tutorials

面向大学本科起点（高等数学 / 线性代数）的交互式数学专著与前沿理论导论大仓库，自动构建并发布至 GitHub Pages：

- **总门户**：https://qeeweew.github.io/math-tutorial/

## 已收录专题

| 编号 | 专题名称 | 路径 | 在线访问 | 内容概览 |
| :--- | :--- | :--- | :--- | :--- |
| 01 | **欧氏与算术张量几何** | `tutorials/arithmetic-tensor-geometry/` | [进入教材](https://qeeweew.github.io/math-tutorial/arithmetic-tensor-geometry/) | 11 章（第 0–10 章）、22 个交互数学实验室、43 道隐藏答案习题、70 条术语索引；从基础线代/SVD/外代数/凸几何/$p$-进数出发，系统导读 `openai/math` 的欧氏与算术张量几何及其在复杂度理论（$\omega=9/4, \mathrm{VP}\ne\mathrm{VNP}$、向日葵）与数论（ERH、$abc$/Vojta、周期与 Schanuel）中的应用 |
| 02 | **现代计算复杂性理论（2026.12 重构版）** | `tutorials/complexity-theory/` | [进入教材](https://qeeweew.github.io/math-tutorial/complexity-theory/) | 9 大模块（M0–M8）、24 个真实数值计算交互实验台、49 道分层隐藏提示与解答习题、3 份参考手册（7 大证明原语与 Lean 4 审校 / 2026 红绿灯全景图谱 / 2020–2026 文献指南）；按 2026 年底最新学术版图全面重构，覆盖 Williams $\sqrt{t\log t}$ 时空模拟、ETH/SETH/3SUM/APSP 证伪与 OV 孤堡、无条件通信墙、$\mathsf{L}=\mathsf{RL}=\mathsf{BPL}$ 前沿、$\mathsf{VP}\neq\mathsf{VNP}$ 与 $\omega=9/4$ 代数分岔、UGC 突破、统计-计算鸿沟与结构化格银河系量子算法 |

## 本地运行单个专题

```bash
cd tutorials/arithmetic-tensor-geometry
npm install
npm run dev
```

## 如何向大仓库添加新专题

1. 在 `tutorials/<new-slug>/` 下新建前端工程（Vite 推荐配置 `base: './'`，确保在任意子路径下静态资源正常加载）。
2. 在根目录 `index.html` 中添加新专题的入口卡片链接 `./<new-slug>/`。
3. 推送至 `main` 分支，`.github/workflows/pages.yml` 会自动遍历构建 `tutorials/*/` 中所有含 `package.json` 的专题并部署到 `https://qeeweew.github.io/math-tutorial/<new-slug>/`。
