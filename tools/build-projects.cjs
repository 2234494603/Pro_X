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
  {slug:'psram-4mb', title:'4 MB PSRAM 内存优化', summary:'HX3508C 等小内存芯片的内存配置指引，附链接脚本、配置头文件、用户配置源码与原始修改包。', tags:['PSRAM','4MB','内存优化','HX3508C'], accent:'#9D8CFF'}
];

const page = (title, body, depth = '../') => `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} · Pro-X</title><link rel="stylesheet" href="${depth}Interface/knowledge-base.css">
<style>.catalogue{max-width:1180px;margin:auto;padding:36px 22px 72px}.catalogue h1{font-size:clamp(30px,5vw,52px);line-height:1.2}.catalogue .lead{max-width:820px}.catalogue .entry-grid{margin:28px 0}.catalogue .entry{cursor:default}.catalogue .entry-actions{display:flex;flex-wrap:wrap;gap:8px}.catalogue a{color:inherit;text-underline-offset:4px}.catalogue .btn{text-decoration:none}.catalogue ul{padding-left:24px}.catalogue li{margin:10px 0;overflow-wrap:anywhere}.catalogue pre{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--card);padding:24px;border:1px solid var(--line);border-radius:14px;font:15px/1.8 Consolas,"Microsoft YaHei",monospace}.catalogue .note{color:var(--muted);font-size:14px}a:focus-visible{outline:3px solid var(--blue);outline-offset:4px}</style></head>
<body><div class="water-bg" aria-hidden="true"></div><header class="topbar"><nav class="top-inner" aria-label="主导航"><a class="btn soft" href="${depth}Pro_X.html">← Pro-X 首页</a><a class="btn soft" href="${depth}KnowledgeBase/index.html">全部知识库 / 搜索</a></nav></header><main class="catalogue">${body}</main></body></html>\n`;

// The memory project has a Markdown guide and source files but no original web page.
const memory = projects[4];
const memoryDir = path.join(projectsRoot, memory.slug);
const markdownName = '4M PSRAM下省内存相关修改.md';
const guide = fs.readFileSync(path.join(memoryDir, markdownName), 'utf8');
const sourceFiles = ['hx350x.ld', 'hx350x_cfg.h', 'user_config_tab.c'];
const memoryHtml = page(memory.title, `<p class="eyebrow">工程实践 / 内存配置</p><h1>${memory.title}</h1><p class="lead">${memory.summary}</p>
<h2>原始修改指引</h2><pre>${escape(guide)}</pre><h2>配套文件</h2><ul>${[markdownName, '4M PSRAM下省内存相关修改.zip', ...sourceFiles].map(name => `<li><a href="${urlPath(name)}" download>${escape(name)}</a></li>`).join('')}</ul>
${sourceFiles.map(name => `<details><summary>${escape(name)} · 查看源码</summary><pre><code>${escape(fs.readFileSync(path.join(memoryDir, name), 'utf8'))}</code></pre></details>`).join('')}`, '../../');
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
      baseHref:`./EngineeringProjects/${project.slug}/${path.basename(file)}`,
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
fs.writeFileSync(path.join(projectsRoot, 'index.html'), page('工程实践 · 博客', `<p class="eyebrow">PRO-X / ENGINEERING NOTES</p><h1>把工程现场，写成可复用的经验。</h1><p class="lead">5 组工程资料 · ${modules.length} 篇可阅读文档。原始图解、交互教程、Markdown、PDF、图片和源码集中归档，全文检索已接入知识库。</p><div class="entry-grid">${cards}</div><h2>原始资料包</h2><ul>${archives.map(name => `<li><a href="originals/${urlPath(name)}" download>${escape(name)}</a></li>`).join('')}</ul><p class="note">4 MB 内存优化的原始修改包与源码位于该项目的附件页。部分文章引用的外部硬件工程源码不在原资料包中。</p>`));
fs.writeFileSync(path.join(root, 'Data/projects-data.js'), `'use strict';\n\n// Generated by tools/build-projects.cjs.\nwindow.KNOWLEDGE_BASE_MODULES.push(...${JSON.stringify(modules)});\n`);
console.log(`Built ${projects.length} projects and ${modules.length} searchable reading modules.`);
