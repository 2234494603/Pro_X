# Pro_X
给高中生写的知识库

## 本地使用

打开 `Pro_X.html`，点击“工程实践 · 博客”可进入博客滚动卡片。
`LearningPortal.html` 包含 8 张循环切换卡片，涵盖 FreeRTOS、LVGL 和 6 组工程博客，支持滚轮、左右箭头、拖动和方向键。
卡片的阅读按钮打开正文，“文档与附件”打开对应项目的全部资料。顶部标签栏可横向滚动，键盘 Home / End 可跳到首尾卡片。
`KnowledgeBase/index.html` 支持全部模块的全文检索与阅读；`EngineeringProjects/index.html` 提供分类目录与附件下载。

## 工程实践资料

- 低性能 MCU 高渲染优化：仪表帧率图解与 Markdown 复盘。
- 设备反复重连解析：交互教程、解析与原始资料包。
- 摄像头花屏与卡顿：图解、会议版、PDF 与修复前后截图。
- 屏幕与摄像头重连优化：图解与 Markdown 复盘。
- 4 MB PSRAM 内存优化：修改指引、配置源码、链接脚本与修改包。
- [JBM640 画面卡顿与断联优化](KnowledgeBase/index.html?module=project-video-stutter-1) 涵盖天线阻抗匹配、双向心跳源码、超时演示和双板配置步骤。

资料保存在 `EngineeringProjects/`，原始 ZIP 位于 `EngineeringProjects/originals/`；各项目内的附件保持原文件内容。
部分原文引用的 `AVora`、`car_recorder` 等硬件工程源码未包含在原资料包中，需要另外提供对应工程才能跳转查阅。

修改导入资料后运行 `node tools/build-projects.cjs`，重新生成分类页和 `Data/projects-data.js`。
新增的离线阅读模块保留原文样式，并以各自资料目录解析图片和附件路径。
