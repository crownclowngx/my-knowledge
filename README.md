# my-knowledge · 知识梳理

个人知识梳理的聚合站点：**总站 → 分类 → 小册**。纯静态 HTML，没有构建步骤，推送 `main` 后由 GitHub Actions 自动发布到 GitHub Pages。

访问地址：<https://crownclowngx.github.io/my-knowledge/>

## 目录结构

```
.
├─ index.html                     总站（分类、小册与随想入口）
├─ assets/                        总站与分类页共用的 portal.css / portal.js
├─ ai/                            分类：AI
│  ├─ index.html                  分类页
│  └─ reflections/                随想目录、各篇 HTML 和共用的 assets/
├─ java-gc/                       分类：Java 垃圾回收
│  ├─ index.html                  分类页（该分类下的小册列表）
│  ├─ zgc/                        小册：ZGC 知识梳理（自包含，自带 assets/）
│  └─ g1/                         小册：G1 知识梳理（自包含，自带 assets/）
├─ .github/workflows/pages.yml    推送 main 自动部署 GitHub Pages
└─ .nojekyll
```

约定：

- **一本小册 = 一个自包含子文件夹**（如 `java-gc/zgc/`），自带 `assets/`，页内链接一律用相对路径、不写 `/` 开头的绝对路径，这样放进任何子目录都能直接打开。
- **一篇随想对应一个独立的 HTML 文件**，如 `ai/reflections/从生产工具到历史主体.html`。`ai/reflections/index.html` 只放随想目录。新增文章时更新目录、AI 分类页和总站的入口与篇数。
- 全站共用同一个深浅色主题存储键 `my-knowledge-theme`（总站、分类页、小册一致）。

## 新增一本小册

1. 把生成的文档文件夹复制到 `<分类>/<小册slug>/`（例如 `java-gc/g1/`），入口文件命名为 `index.html`。
2. 在 `<分类>/index.html` 的「本分类下的小册」里加一张 `book-card` 卡片，链接到 `<小册slug>/index.html`；总站 `index.html` 的「全部小册」同步加一张卡片。
3. 小册顶栏加返回分类的链接（样式在各小册 `assets/style.css` 的 `.nav-up`）：
   `<a class="nav-up" href="../index.html">← 分类名</a>`
4. 提交并推送 `main`，Actions 自动部署。

## 部署

- 首次需在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**（只设置一次）。
- 之后每次 push 到 `main` 自动触发 `.github/workflows/pages.yml`；也可以在 Actions 页手动 Run workflow。
- 站点是项目页（`/<仓库名>/` 子路径），所有链接均为相对路径，无需改配置。
