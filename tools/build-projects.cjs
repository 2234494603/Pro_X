'use strict';

// Rebuild the engineering catalogue and offline knowledge modules from imported originals.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const projectsRoot = path.join(root, 'EngineeringProjects');
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urlPath = value => value.split('/').map(encodeURIComponent).join('/');
const projects = [
  {slug:'mcu-rendering', title:'低性能 MCU 高渲染优化', summary:'ARD00084 仪表帧率优化复盘：从 3 FPS 到 30 FPS，梳理绘制、缓存与刷新链路。', tags:['MCU','LVGL','帧率','渲染优化'], accent:'#FFB86B'},
  {slug:'device-reconnect', title:'设备反复重连解析', summary:'JBM640 设备反复重连的交互教程与解析，理解连接状态、时序及恢复过程。', tags:['JBM640','重连','状态机','交互教程'], accent:'#35C6FF'},
  {slug:'camera-artifacts', title:'摄像头花屏与卡顿', summary:'花屏、偏色、画面方向与视频链路优化，包含图解复盘、会议版、PDF 和修复前后截图。', tags:['摄像头','花屏','卡顿','视频链路'], accent:'#FF7EB6'},
  {slug:'screen-camera-reconnect', title:'屏幕与摄像头重连优化', summary:'从配对、Wi-Fi、TCP 到首帧显示的完整复盘，包含时序图、函数源码及板测记录。', tags:['JBM640','重连','首帧','Wi-Fi','TCP'], accent:'#46D5A5'},
  {slug:'psram-4mb', title:'4 MB PSRAM 内存优化', summary:'HX3508C 等小内存芯片的内存配置指引，附链接脚本、配置头文件、用户配置源码与原始修改包。', tags:['PSRAM','4MB','内存优化','HX3508C'], accent:'#9D8CFF'},
  {slug:'video-stutter', title:'JBM640 画面卡顿与断联优化', summary:'对照两块板的天线阻抗匹配照片，跟着源码看 RSSI 误判如何解决，动手模拟 TCP 心跳超时和视频恢复。', tags:['JBM640','阻抗匹配','RSSI','TCP 心跳','画面卡顿'], accent:'#56C9EA'},
  {slug:'boot-animation', title:'ARD00084 开机动画开发教程', summary:'从 AVI 与 MJPEG 硬解追到 480×480 Framebuffer，再看动画末帧如何无黑屏交给 LVGL 仪表。', tags:['ARD00084','MJPEG','Framebuffer','LVGL'], accent:'#B49BFA', baseHref:'about:srcdoc'},
  {slug:'gradient-banding', title:'ARD00084 渐变水波纹复盘', summary:'沿原 PNG、RGB565 BIN 和 UI 帧追踪固定色带，查看实机 A/B 日志、带注释的源码和可交互的抖动对照。', tags:['ARD00084','LVGL','RGB565','色带','蓝噪声'], accent:'#BD9DF1', baseHref:'about:srcdoc'}
];

const page = (title, body, depth = '../', guidePage = false) => `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} · Pro-X</title><link rel="stylesheet" href="${depth}Interface/knowledge-base.css">${guidePage ? '' : `
<link rel="stylesheet" href="${depth}Interface/pro-x.css"><script defer src="${depth}Interface/pro-x-nav.js"></script>`}
<style>.catalogue{max-width:1180px;margin:auto;padding:36px 22px 72px}.catalogue h1{font-size:clamp(30px,5vw,52px);line-height:1.2}.catalogue .lead{max-width:820px}.catalogue .entry-grid{margin:28px 0}.catalogue .entry{cursor:default}.catalogue .entry-actions{display:flex;flex-wrap:wrap;gap:8px}.catalogue a{color:inherit;text-underline-offset:4px}.catalogue .btn{text-decoration:none}.catalogue ul{padding-left:24px}.catalogue li{margin:10px 0;overflow-wrap:anywhere}.catalogue pre{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--card);padding:24px;border:1px solid var(--line);border-radius:14px;font:15px/1.8 Consolas,"Microsoft YaHei",monospace}.catalogue .note{color:var(--muted);font-size:14px}a:focus-visible{outline:3px solid var(--blue);outline-offset:4px}</style></head>
<body><div class="water-bg" aria-hidden="true"></div>${guidePage ? `<header class="topbar"><nav class="top-inner" aria-label="主导航"><a class="btn soft" href="${depth}Pro_X.html">← Pro-X 首页</a><a class="btn soft" href="${depth}KnowledgeBase/index.html">全部知识库 / 搜索</a></nav></header>` : '<header class="topbar" data-px-page="blog"></header>'}<main class="catalogue">${body}</main></body></html>\n`;

// The memory project has a Markdown guide and source files but no original web page.
const memory = projects.find(project => project.slug === 'psram-4mb');
const memoryDir = path.join(projectsRoot, memory.slug);
const markdownName = '4M PSRAM下省内存相关修改.md';
const guide = fs.readFileSync(path.join(memoryDir, markdownName), 'utf8');
const sourceFiles = ['hx350x.ld', 'hx350x_cfg.h', 'user_config_tab.c'];
const memoryWalkthrough = `
<section aria-labelledby="memory-start"><h2 id="memory-start">先看懂：这次到底要省什么内存？</h2>
<p>PSRAM 可以理解成设备运行时使用的工作空间。界面画面、摄像头图像、拍照和录像都会占用它。使用 HX3508C 等小内存芯片，又连接较大的屏幕时，需要减少部分占用，把空间留给拍照和录像。</p>
<p>这份资料涉及三类调整：用配套链接脚本调整代码和数据的放置；开启配套的运行配置；把界面缓冲从 3 个减到 2 个。它们需要配合使用，并在实际设备上检查效果。</p>
<h2>三个文件，各自负责什么？</h2>
<div style="overflow-x:auto"><table><caption>文件作用与本次操作</caption><thead><tr><th scope="col">文件</th><th scope="col">通俗解释</th><th scope="col">你要做的事</th></tr></thead><tbody>
<tr><th scope="row"><code>hx350x.ld</code></th><td>链接脚本，相当于程序的“空间分配表”，决定代码和数据放到哪些地址。</td><td>备份工程原文件，再使用资料包提供的版本；重新编译并检查链接结果。</td></tr>
<tr><th scope="row"><code>hx350x_cfg.h</code></th><td>芯片配置头文件，集中提供编译开关和内存段定义。</td><td>确认工程中有 <code>#define RUN_SPIF</code>。配套文件已经包含这一行。</td></tr>
<tr><th scope="row"><code>user_config_tab.c</code></th><td>设备配置表，包含屏幕、摄像头、时钟等设置。</td><td>找到 <code>hardware_setup</code>，把 <code>lcd_ui_frame_reduce</code> 从 0 改为 1。</td></tr>
</tbody></table></div>
<h2>按这个顺序操作</h2>
<h3>1. 先保留原配置，记录当前内存</h3>
<p>备份这三个文件，记录当前固件版本、屏幕分辨率，以及摄像头的分辨率和帧率。在工程可输出调试日志的初始化完成位置调用 <code>hal_sysMemPrint();</code>，保留修改前的内存日志。该函数的声明和可调用时机以你的 SDK 为准。</p>
<h3>2. 替换 hx350x.ld：调整代码与数据的放置</h3>
<p>原始指引给出的工程路径是 <code>mcu/boot/inc/hx350x.ld</code>。备份后，将资料包中的同名文件放到该位置，并确认构建配置实际使用了这个脚本。原文说明这一步可以节省代码空间；具体节省量需要查看修改前后的链接 map 文件和运行日志。</p>
<p>阅读脚本时，先看 <code>MEMORY</code>，再看 <code>SECTIONS</code>：前者定义地址区域，后者决定哪些代码和数据进入这些区域。脚本末尾的 <code>__psram_remain_size</code> 用于计算静态布局后的剩余空间，运行后还会有动态分配。</p>
<p>文件中的 <code>LENGTH = 32M</code> 是链接地址区域的定义，不能据此认定设备装有 32 MB PSRAM。脚本另外通过 <code>boot_psram_size</code> 计算 <code>__psram_size</code>，并用断言检查静态布局是否超出该容量；需要核对工程实际传入的容量。</p>
<h3>3. 检查 hx350x_cfg.h：确认 RUN_SPIF 已定义</h3>
<p>打开工程中的 <code>mcu/boot/inc/hx350x_cfg.h</code>，搜索下面这一行。如果已经存在有效定义，就不必重复添加。</p>
<pre><code>#define RUN_SPIF</code></pre>
<p>这是一个供条件编译判断是否定义的宏，原始指引要求与配套链接脚本一起使用。当前资料没有提供它的全部引用和启动代码，因此具体哪些代码受它控制，要在完整 SDK 中搜索 <code>RUN_SPIF</code> 确认。</p>
<h3>4. 修改 user_config_tab.c：少用一个界面缓冲</h3>
<p>搜索 <code>HARDWARE_SETUP_T hardware_setup</code>，再找到 <code>lcd_ui_frame_reduce</code>。配套源码中仍然是 <strong>0</strong>，复制文件后也需要检查这一项。</p>
<pre><code>// 修改前：默认使用 3 个 UI 显示缓冲
.lcd_ui_frame_reduce = 0,

// 修改后：使用 2 个 UI 显示缓冲，节省其中 1 个
.lcd_ui_frame_reduce = 1,</code></pre>
<p>上面是修改前后的对照，配置表中只保留修改后的那一行。源码注释明确说明：设置为 1 会省掉一个 <code>FTYPE_UI_DISPLAY framebuf</code>。</p>
<p>例如，假设 UI 缓冲为 800 × 480、每像素 2 字节，一个缓冲约占 800 × 480 × 2 = 768,000 字节，即 750 KiB。这只是估算示例，实际大小还取决于像素格式、行对齐及 SDK 分配方式。</p>
<h3>5. 摄像头缓存仍占空间时，再检查 UVC 配置</h3>
<p>原始指引还要求检查完整工程中的 <code>dev/usb/husb/husb_api.h</code>。该文件没有包含在当前资料包中，需要到你的 SDK 工程内修改。</p>
<ul><li><code>_UVC_JPG_CACHE_SIZE_HIGH</code>：原文给出的尝试值为 <code>(100*1024L)</code>，也就是 100 KiB。它涉及 JPEG 缓存容量，值过小可能装不下复杂场景下的图像帧。</li>
<li><code>UVC_CACHE_NUM</code>：按原始指引改为 <code>3</code>。修改后应检查摄像头预览和录像是否连续稳定。</li>
<li><code>HAL_USENSOR_SAVE_CARD_DIRECT</code>：需要拍照或录像时，原文要求设为 <code>1</code> 或 <code>2</code>。资料未解释两个值的区别，应在完整 SDK 中查看该宏的注释和条件分支，再选择对应模式。</li></ul>
<p>如果日志出现 <code>Frame overflow</code>，说明当前缓存配置无法容纳相应图像帧，应按照原始指引增大容量并重新测试。不要仅以“能编译通过”判断缓存够用。</p>
<h2>改完以后，怎样确认有效？</h2>
<ol><li><strong>重新完整编译：</strong>确认构建使用的是新链接脚本，检查链接错误和内存容量断言，并对比 map 文件中的各段占用。</li>
<li><strong>开机对比内存：</strong>在与修改前相同的阶段输出 <code>hal_sysMemPrint();</code> 日志，比较剩余空间。再检查开启预览、拍照和录像后的内存情况。</li>
<li><strong>检查界面：</strong>反复切换菜单、刷新大面积画面，观察是否出现花屏、撕裂或刷新异常。</li>
<li><strong>检查摄像头：</strong>在相同分辨率和帧率下测试细节丰富、运动较多的画面，关注 <code>Frame overflow</code> 和丢帧日志。</li>
<li><strong>检查保存：</strong>实际拍照、连续录像并播放保存的文件，确认文件完整、画面正常。</li></ol>
<p>判断标准是：相同测试条件下，内存占用有所改善，同时界面、预览、拍照和录像仍然正常。当前资料没有提供板测日志，因此这里不预设节省量或测试结果。</p></section>`;
const memoryHtml = page(memory.title, `<p class="eyebrow">工程实践 / 内存配置</p><h1>${memory.title}</h1><p class="lead">${memory.summary}</p>
${memoryWalkthrough}
<details><summary>对照资料：原始修改指引</summary><pre>${escape(guide)}</pre></details><h2>配套文件与完整源码</h2><p>下面保留原始附件和三个文件的完整内容，方便对照上面的步骤查找。原始文件保持资料包中的配置值。</p><ul>${[markdownName, '4M PSRAM下省内存相关修改.zip', ...sourceFiles].map(name => `<li><a href="${urlPath(name)}" download>${escape(name)}</a></li>`).join('')}</ul>
${sourceFiles.map(name => `<details open><summary>${escape(name)} · 查看源码</summary><pre><code>${escape(fs.readFileSync(path.join(memoryDir, name), 'utf8'))}</code></pre></details>`).join('')}`, '../../', true);
fs.writeFileSync(path.join(memoryDir, 'guide.html'), memoryHtml);

const modules = [];
const walk = directory => fs.readdirSync(directory, {withFileTypes:true}).flatMap(entry => entry.isDirectory() ? walk(path.join(directory, entry.name)) : [path.join(directory, entry.name)]);
for (const project of projects) {
  const directory = path.join(projectsRoot, project.slug);
  const files = walk(directory).filter(file => path.basename(file) !== 'index.html');
  const documents = files.filter(file => file.endsWith('.html'));
  project.modules = documents.map((file, index) => {
    const bytes = fs.readFileSync(file);
    const html = bytes.toString('utf8');
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1].trim() || path.basename(file, '.html');
    const record = {
      id: `project-${project.slug}-${index + 1}`, title,
      shortTitle: documents.length > 1 ? `${project.title} · ${path.basename(file).includes('会议版') ? '会议版' : '图解版'}` : project.title,
      summary: project.summary, group:'工程实践 · 博客', tags: project.tags,
      accent:project.accent, fileName:path.basename(file), size:bytes.length,
      sha256:crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(),
      baseHref:project.baseHref || `./EngineeringProjects/${project.slug}/${path.basename(file)}`,
      sourceHref:`./EngineeringProjects/${project.slug}/${path.basename(file)}`,
      preserveAppearance:true, base64:bytes.toString('base64')
    };
    modules.push(record);
    return record;
  });
  const docLinks = project.modules.map(record => `<li><a href="../../KnowledgeBase/index.html?module=${record.id}">${escape(record.shortTitle)} · 知识库阅读</a> · <a href="${urlPath(record.fileName)}">独立打开</a></li>`).join('');
  const attachments = files.map(file => path.relative(directory, file).split(path.sep).join('/'));
  fs.writeFileSync(path.join(directory, 'index.html'), page(project.title, `<p class="eyebrow">ENGINEERING NOTES</p><h1>${escape(project.title)}</h1><p class="lead">${escape(project.summary)}</p><p><a href="../index.html">← 返回工程实践目录</a></p><h2>阅读文档</h2><ul>${docLinks}</ul><h2>全部资料与附件</h2><ul>${attachments.map(name => `<li><a href="${urlPath(name)}"${/\.(zip|c|h|ld|py|md)$/i.test(name) ? ' download' : ''}>${escape(name)}</a></li>`).join('')}</ul><p class="note">部分原文链接引用了未随资料包提供的硬件工程源码。阅读正文不受影响；跳转到这些外部源码需要对应的完整工程。</p>`, '../../'));
}

const cards = projects.map((project, index) => `<article class="entry" style="--accent:${project.accent}"><div class="entry-kicker"><span>工程实践</span><span>0${index + 1}</span></div><h2>${escape(project.title)}</h2><p>${escape(project.summary)}</p><div class="tags">${project.tags.map(tag => `<span class="tag">${escape(tag)}</span>`).join('')}</div><div class="entry-actions"><a class="btn primary" href="../KnowledgeBase/index.html?module=${project.modules[0].id}">进入阅读 ↗</a><a class="btn soft" href="${project.slug}/index.html">全部文档 / 附件</a></div></article>`).join('');
const archives = fs.readdirSync(path.join(projectsRoot, 'originals'));
fs.writeFileSync(path.join(projectsRoot, 'index.html'), page('工程实践 · 博客', `<p class="eyebrow">PRO-X / ENGINEERING NOTES</p><h1>把工程现场，写成可复用的经验。</h1><p class="lead">${projects.length} 组工程资料 · ${modules.length} 篇可阅读文档。原始图解、交互教程、Markdown、PDF、图片和源码集中归档，全文检索已接入知识库。</p><div class="entry-grid">${cards}</div><h2>原始资料包</h2><ul>${archives.map(name => `<li><a href="originals/${urlPath(name)}" download>${escape(name)}</a></li>`).join('')}</ul><p class="note">4 MB 内存优化的原始修改包与源码位于该项目的附件页。部分文章引用的外部硬件工程源码不在原资料包中。</p>`));
fs.writeFileSync(path.join(root, 'Data/projects-data.js'), `'use strict';\n\n// Generated by tools/build-projects.cjs.\nwindow.KNOWLEDGE_BASE_MODULES.push(...${JSON.stringify(modules)});\n`);
console.log(`Built ${projects.length} projects and ${modules.length} searchable reading modules.`);
