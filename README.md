# Pro_X
给高中生写的知识库

## 本地使用

打开 `Pro_X.html`，使用顶部导航切换首页、学习航线和 UI 资源库。学习航线里的卡片可打开知识库正文，页脚可打开工程博客目录。
公共导航和样式分别由 `Interface/pro-x-nav.js` 和 `Interface/pro-x.css` 维护，素材浏览器的专用样式位于 `Interface/ui-resources.css`。
`LearningPortal.html` 包含 12 张循环切换卡片，对应知识库的 3 条学习路线和 9 篇工程博客，支持滚轮、左右箭头、拖动和方向键。
卡片的阅读按钮打开正文，“文档与附件”打开对应项目的全部资料。顶部标签栏可横向滚动，键盘 Home / End 可跳到首尾卡片。
`KnowledgeBase/index.html` 支持全部模块的全文检索与阅读；`EngineeringProjects/index.html` 提供分类目录与附件下载。

## UI 资源库

[分类总览](UIResources/index.html) 按素材用途整理了 57 个分类、981 组素材。支持名称与尺寸搜索、倍率切换、动画预览、收藏与分类下载。知识库搜索结果中的“在 UI 资源库中搜索”会沿用当前关键词。

素材文件、离线下载数据和[分类对照表](UIResources/分类对照表.csv)均在 `UIResources/` 下。请随项目一同复制该目录。两个大型 AI、PDF 设计源文件使用 Git LFS，克隆后可运行 `git lfs pull` 获取原文件。

## 工程实践资料

- 低性能 MCU 高渲染优化：仪表帧率图解与 Markdown 复盘。
- 设备反复重连解析：交互教程、解析与原始资料包。
- 摄像头花屏与卡顿：图解、会议版、PDF 与修复前后截图。
- 屏幕与摄像头重连优化：图解与 Markdown 复盘。
- 4 MB PSRAM 内存优化：修改指引、配置源码、链接脚本与修改包。
- [JBM640 画面卡顿与断联优化](KnowledgeBase/index.html?module=project-video-stutter-1) 涵盖天线阻抗匹配、双向心跳源码、超时演示和双板配置步骤。
- [ARD00084 开机动画开发教程](KnowledgeBase/index.html?module=project-boot-animation-1) 涵盖 MJPEG 解码、480×480 直出、显存共享和仪表无黑屏接管。
- [ARD00084 渐变水波纹复盘](KnowledgeBase/index.html?module=project-gradient-banding-1) 涵盖 RGB565 色带定位、实机 A/B 日志、带注释的源码和交互复现。

资料保存在 `EngineeringProjects/`，原始 ZIP 位于 `EngineeringProjects/originals/`；各项目内的附件保持原文件内容。
部分原文引用的 `AVora`、`car_recorder` 等硬件工程源码未包含在原资料包中，需要另外提供对应工程才能跳转查阅。

修改导入资料后运行 `node tools/build-projects.cjs`，重新生成分类页和 `Data/projects-data.js`。
新增的离线阅读模块保留原文样式，并以各自资料目录解析图片和附件路径。
