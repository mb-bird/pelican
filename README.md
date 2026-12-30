# Zasmia Pelican Gallery

独立的鹈鹕骑车 SVG 模型画廊。展示与对比逻辑由本仓库维护。

- 入口：public/index.html，浏览器原生 JavaScript，无构建依赖。
- 数据：public/models.js，作品位于 public/svgs/。
- 共享主题、标识和统计采用 zasmia-shared v1.0.0 快照。
- 从仓库根目录运行 python -m http.server 8080 --directory public 预览。
- Pages 使用 GitHub Actions；PR/main 执行验证，审核提交通过手动发布。
- 来源：mb-bird/zasmia c923cf37115035f484111bc9465966f2bc26e434:pelican/。默认站点 https://mb-bird.github.io/pelican/，门户使用 /。

预览站点 v1.0.1：增加 noindex，更新贡献提示以匹配独立仓库目录。
