"""从可编辑 Markdown 生成本地可离线阅读的图解 HTML。"""

from __future__ import annotations

import html
import re
from pathlib import Path

import markdown


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "JBM640_摄像头花屏与卡顿复盘.md"
OUTPUT = ROOT / "JBM640_摄像头花屏与卡顿复盘_图解版.html"


DIAGRAMS = [
    '''<figure class="diagram" id="fig-pipeline"><figcaption><span>图 1</span> 当前实际运行的视频链路</figcaption>
    <div class="flow six"><div><b>1 · SC233AP</b><small>1920×1080 RAW10</small></div><div><b>2 · ISP / VPP1</b><small>全视角缩为 960×540</small></div><div><b>3 · H.264</b><small>单路硬件编码</small></div><div><b>4 · BBM / Wi-Fi</b><small>分包、发送、反馈</small></div><div><b>5 · 屏幕端</b><small>组帧、三槽解码</small></div><div><b>6 · LCD</b><small>最终显示</small></div></div>
    <p class="note">图示是软件数据流。当前 Sensor 保留 1080p 输出，缩小画面的环节是 VPP1。</p></figure>''',
    '''<figure class="diagram" id="fig-crop"><figcaption><span>图 2</span> 中心裁剪与全视角缩放是两种不同操作</figcaption>
    <div class="compare"><div class="panel"><h4>历史试验：Sensor 中心裁剪</h4><div class="sensor-canvas"><div class="crop-window">1280×720<br>保留中心</div></div><p>原始 1920×1080 的边缘视野不再进入后级。<code>33ff083</code> 加入，<code>6fc7900</code> 撤销。</p></div><div class="panel"><h4>现行方案：VPP1 缩放</h4><div class="scale-canvas"><div>完整 1920×1080 视野</div><span>↓ 缩为 1/2</span><div class="scaled">960×540 编码输入</div></div><p>保留原有视野并减少编码输入像素，当前为单路 H.264。</p></div></div></figure>''',
    '''<figure class="diagram" id="fig-queues"><figcaption><span>图 3</span> 用有限缓冲和丢旧帧控制积压</figcaption>
    <div class="queue"><div class="lane"><strong>摄像头</strong><div>编码帧</div><em>→</em><div>待发 ≤ 2</div><em>→</em><div>发送中 1</div><em>→</em><div>Wi-Fi</div></div><div class="lane"><strong>屏幕</strong><div>组帧</div><em>→</em><div>三槽缓冲</div><em>→</em><div>解码中</div><em>→</em><div>显示</div></div></div><p class="note">摄像头丢弃过期 / 非最新待发帧；屏幕只回收尚未解码的 READY 帧。丢 P 帧后等待 I 帧恢复。</p></figure>''',
]


CSS = r'''
:root { color-scheme: light; --paper:#f3f5f9; --surface:#fff; --ink:#14213a; --muted:#475773; --line:#dce3ed; --purple:#5133ac; --violet:#6945ce; --lilac:#efeaff; --teal:#086654; --mint:#e0f6ef; --navy:#101832; --amber:#815600; }
* { box-sizing:border-box; }
html { scroll-padding-top:1.6rem; }
body { margin:0; background:var(--paper); color:var(--ink); font:16px/1.78 "Microsoft YaHei UI","PingFang SC","Noto Sans CJK SC",system-ui,sans-serif; }
a { color:var(--purple); text-underline-offset:.25em; overflow-wrap:anywhere; }
a:focus-visible { outline:2px solid var(--violet); outline-offset:3px; }
code,pre { font-family:Consolas,"SFMono-Regular",monospace; }
code { font-size:.91em; background:#eef0f7; border-radius:.3em; padding:.08em .28em; overflow-wrap:anywhere; }
pre { padding:1rem; background:#eff2f9; overflow:auto; border-radius:.5rem; font-size:.87rem; line-height:1.55; }
pre code { background:none; padding:0; }
.frame { width:min(100% - 3rem,1120px); margin-inline:auto; }
.hero { color:#f2f5ff; background:radial-gradient(ellipse at 84% 20%,#35245b 0%,transparent 52%),linear-gradient(118deg,#0b1428,#172045); padding:clamp(2.4rem,6vw,5rem) 0 2.6rem; border-bottom:3px solid #9b83fa; }
.kicker { color:#c6bef6; letter-spacing:.12em; font-size:.76rem; }
.hero h1 { font-size:clamp(1.85rem,4.8vw,3.75rem); line-height:1.23; margin:.5rem 0 1rem; letter-spacing:-.025em; }
.hero p { color:#d0d9ee; max-width:70ch; }
.hero-stats { display:flex; align-items:center; flex-wrap:wrap; gap:clamp(.6rem,3vw,2rem); margin:1.7rem 0 1.1rem; }
.hero-stats div { display:grid; gap:.12rem; }
.hero-stats strong { font-size:clamp(1.8rem,5vw,3.7rem); line-height:1; }
.hero-stats div:last-child strong { color:#aef7dc; }
.hero-stats small { font-size:.8rem; color:#d0d9ee; }
.hero-arrow { color:#b6a5f8; font-size:2rem; }
.layout { display:grid; grid-template-columns:minmax(0,13rem) minmax(0,1fr); gap:2.1rem; align-items:start; padding-block:2rem 4rem; }
nav { position:sticky; top:1rem; border-left:1px solid var(--line); padding:.35rem 0 .35rem .9rem; font-size:.9rem; }
nav strong { display:block; margin-bottom:.6rem; font-size:.8rem; color:var(--muted); }
nav a { display:block; margin-block:.2rem; padding:.3rem .55rem; text-decoration:none; color:var(--ink); border-radius:.35rem; }
nav a:hover { background:var(--lilac); color:var(--purple); }
nav .small { font-size:.84rem; margin-left:.65rem; border-left:1px solid var(--line); }
article { min-width:0; background:var(--surface); padding:clamp(1rem,3vw,2.8rem); border:1px solid var(--line); border-radius:1rem; }
article h1 { margin:2.2rem 0 1.25rem; padding-block:.6rem; border-bottom:2px solid var(--line); font-size:clamp(1.3rem,2.6vw,1.85rem); line-height:1.45; }
article h1:first-child { margin-top:0; padding-top:0; }
article h2 { font-size:1.2rem; margin:2rem 0 .75rem; line-height:1.48; }
article h3 { font-size:1.03rem; margin:1.35rem 0 .5rem; }
article p { margin:.65rem 0; }
blockquote { margin:1rem 0 1.5rem; padding:.65rem 1rem; border-left:4px solid var(--violet); background:#f5f1ff; border-radius:0 .4rem .4rem 0; }
blockquote p { margin:.3rem 0; }
article img { max-width:100%; }
.image-compare { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.9rem; margin:1rem 0 1.2rem; }
.image-compare figure { margin:0; background:#f8f9fe; border:1px solid var(--line); border-radius:.6rem; overflow:hidden; }
.image-compare img { display:block; width:100%; aspect-ratio:16/9; object-fit:contain; background:#11182b; }
.image-compare figcaption { padding:.55rem .7rem; font-size:.84rem; color:var(--muted); }
.table-wrap { overflow:auto; margin:.8rem 0 1.35rem; }
table { width:100%; border-collapse:collapse; font-size:.9rem; line-height:1.55; }
th,td { padding:.6rem .65rem; border-bottom:1px solid var(--line); text-align:left; vertical-align:top; }
th { background:#f0f3f9; }
td:first-child { min-width:7rem; }
figure.diagram { margin:1.25rem 0 1.6rem; padding:clamp(.85rem,2.5vw,1.5rem); border:1px solid #d8ddeb; border-radius:.75rem; background:#f8f9fe; }
figure.diagram figcaption { font-size:1.06rem; font-weight:700; margin-bottom:1rem; }
figure.diagram figcaption span { font-size:.73rem; color:var(--purple); border-bottom:1px solid #b7a9ea; letter-spacing:.055em; margin-right:.55rem; }
.diagram .note { font-size:.85rem; color:var(--muted); margin:.85rem 0 0; }
.flow { display:grid; gap:.65rem; }
.flow.six { grid-template-columns:repeat(6,minmax(0,1fr)); }
.flow div { position:relative; padding:.6rem .55rem; border-top:3px solid var(--violet); background:var(--lilac); border-radius:.35rem; line-height:1.4; min-width:0; }
.flow div+div::before { content:'→'; color:var(--purple); position:absolute; left:-.7rem; top:42%; font-weight:700; }
.flow b { display:block; font-size:.9rem; }
.flow small { display:block; color:var(--muted); font-size:.76rem; margin-top:.3rem; }
.compare { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.9rem; }
.panel { border:1px solid var(--line); border-radius:.55rem; padding:.9rem; background:#fff; min-width:0; }
.panel h4 { margin:0 0 .5rem; }
.panel p { font-size:.86rem; margin:.55rem 0 0; }
.sensor-canvas { height:135px; border:3px solid #9d8bd7; background:repeating-linear-gradient(45deg,#d9d1f2 0 8px,#e9e5f8 8px 16px); display:grid; place-items:center; border-radius:.35rem; }
.crop-window { width:69%; height:67%; border:3px solid #0a8872; background:#d6f3ea; display:grid; place-items:center; text-align:center; font-size:.86rem; font-weight:700; color:#075c4f; }
.scale-canvas { height:135px; display:grid; grid-template-rows:1fr auto 1fr; justify-items:center; align-items:center; }
.scale-canvas div { width:100%; height:42px; display:grid; place-items:center; background:#d9d1f2; border:2px solid #9d8bd7; border-radius:.35rem; font-size:.85rem; }
.scale-canvas span { color:var(--purple); font-size:.8rem; }
.scale-canvas div.scaled { width:50%; background:#d6f3ea; border-color:#0a8872; color:#075c4f; font-weight:700; }
.queue { display:grid; gap:.65rem; }
.lane { display:flex; align-items:center; gap:.42rem; flex-wrap:wrap; }
.lane strong { width:3.8rem; color:var(--purple); }
.lane div { padding:.4rem .55rem; background:var(--lilac); border:1px solid #d7cef0; border-radius:.35rem; font-size:.85rem; }
.lane:last-child div { background:var(--mint); border-color:#bde7d8; }
.lane em { color:var(--purple); font-style:normal; font-weight:700; }
.source-index { margin-top:2.4rem; padding-top:1rem; border-top:2px solid var(--line); }
.source-index h2 { margin-top:.2rem; }
.source-index details { border:1px solid var(--line); border-radius:.45rem; padding:.45rem .7rem; margin:.55rem 0; }
.source-index summary { cursor:pointer; font-weight:650; }
.source-index pre { margin:.5rem 0 .1rem; }
.small-text { color:var(--muted); font-size:.86rem; }
@media (max-width:850px) { .layout { grid-template-columns:1fr; gap:.85rem; padding-top:.85rem; } nav { position:static; border:0; padding:.3rem 0; } nav a { display:inline-block; } nav strong { display:inline; } nav .small { display:inline; margin:0; border:0; } .flow.six { grid-template-columns:repeat(3,minmax(0,1fr)); } }
@media (max-width:575px) { .frame { width:calc(100% - 1.2rem); } .hero { padding-inline:.45rem; } .image-compare,.compare { grid-template-columns:1fr; } .flow.six { grid-template-columns:1fr; } .flow div+div::before { content:'↓'; left:.5rem; top:-1.1rem; } }
@media print { body { background:white; font-size:10pt; } .frame { width:100%; } .hero { background:white; color:var(--ink); padding:.2rem 0 .7rem; border-bottom:1px solid var(--line); } .hero p,.kicker,.hero-stats small,.hero-stats div:last-child strong { color:var(--ink); } .hero h1 { font-size:22pt; } .hero-stats strong { font-size:20pt; } .layout { display:block; padding:0; } nav { display:none; } article { padding:0; border:0; } figure.diagram,.image-compare,.source-index details,pre { break-inside:avoid; print-color-adjust:exact; -webkit-print-color-adjust:exact; } thead { display:table-header-group; } tr { break-inside:avoid; } h1,h2,h3 { break-after:avoid; } .source-index { display:none; } }
'''


def source_index() -> str:
    entries = [
        ("SC233AP 当前采集和 AE", "../../JBM640_Monitor_BBM_Cam/sdk/lib/bus/iic/sensor/sensor_sc233ap_mipi.c", "VTS=0x05DC；row_time_us=26.67；pixel_w/h=1920×1080", "0x32, 0x0e, 0x05,\n0x32, 0x0f, 0xdc,\n...\n.row_time_us = 26.67,\n...\n.pixel_h = 1080,\n.pixel_w = 1920,"),
        ("摄像头当前流配置", "../../JBM640_Monitor_BBM_Cam/project/project_config.h", "单路 VPP1，目标宽 960", "#define SUB_STREAM_EN 0\n#define BBM_720P_FROM_VPP1 1\n#define SUB_STREAM_WIDTH 960\n#define PSRAM_FRAME_SAVE 0"),
        ("H.264 输入选择", "../../JBM640_Monitor_BBM_Cam/project/app/app_bbm_cam.c", "fpv_app_init() 选择 VPP_DATA1", "auto_h264_msi_init(AUTO_H264, VPP_DATA1, 0, 0, ~0, 0, 0);"),
        ("编码启动与整理", "../../JBM640_Monitor_BBM_Cam/sdk/app/video_app/video_app_h264_msi.c", "h264_msi_init_with_mode() / h264_output_msi()", "get_vpp1_w_h(&drv1_w, &drv1_h);\nret = h264_enc(drv1_from, drv1_w, drv1_h, drv2_from, drv2_w, drv2_h);"),
        ("摄像头队列上限", "../../JBM640_Monitor_BBM_Cam/sdk/app/babyprotocol/babyprotocol_client_h264.c", "最多 2 个待发送槽，旧帧阈值 150 ms", "#define BBM_TX_READY_SLOTS 2U\n#define BBM_TX_MAX_FRAME_AGE_MS 150U"),
        ("屏幕三槽解码", "../../JBM640_Monitor_Screen_Cold/sdk/app/babyprotocol/babyprotocol_server_h264.c", "DEC_TABLE_NUM=3；接收 / 解码缓冲所有权", "#define DEC_TABLE_NUM 3\ndecode_msg decmsg[DEC_TABLE_NUM];"),
    ]
    blocks = ['<section class="source-index" id="function-index"><h2>关键函数与配置索引</h2><p class="small-text">以下是定位用的当前代码片段。历史行为请以对应 commit 的 diff 为准。</p>']
    for title, link, description, snippet in entries:
        blocks.append('<details><summary><a href="{}">{}</a> · {}</summary><pre><code>{}</code></pre></details>'.format(
            html.escape(link, quote=True), html.escape(title), html.escape(description), html.escape(snippet)
        ))
    blocks.append('</section>')
    return ''.join(blocks)


def main() -> None:
    body = markdown.markdown(
        SOURCE.read_text(encoding="utf-8"),
        extensions=["tables", "fenced_code", "attr_list", "toc"],
        output_format="html5",
    )
    mermaid_pattern = re.compile(r'<pre><code class="language-mermaid">.*?</code></pre>', re.S)
    found = mermaid_pattern.findall(body)
    if len(found) != len(DIAGRAMS):
        raise RuntimeError(f"Expected {len(DIAGRAMS)} diagrams, found {len(found)}")
    diagram_iter = iter(DIAGRAMS)
    body = mermaid_pattern.sub(lambda _: next(diagram_iter), body)

    before_after = re.compile(
        r'<p><img alt="修复前：[^"]+" src="assets/修复前.png"></p>\s*'
        r'<p><img alt="修复后：[^"]+" src="assets/修复后.png"></p>'
    )
    body, replaced = before_after.subn(
        '<div class="image-compare" id="fig-compare"><figure><img src="assets/修复前.png" alt="修复前画面"><figcaption>修复前：彩噪、竖纹与大片暗区</figcaption></figure><figure><img src="assets/修复后.png" alt="修复后画面"><figcaption>修复后：人物与背景恢复可辨</figcaption></figure></div>',
        body,
    )
    if replaced != 1:
        raise RuntimeError("Could not replace the before/after image pair")
    body = re.sub(r'(<table>.*?</table>)', r'<div class="table-wrap">\1</div>', body, flags=re.S)
    body += source_index()

    page = '''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>JBM640 摄像头花屏与卡顿复盘 · 图解版</title><style>{css}</style></head><body>
    <header class="hero" id="top"><div class="frame"><div class="kicker">JBM640 / SC233AP × H.264 × BBM · 图解复盘</div><h1>摄像头花屏与卡顿复盘</h1><div class="hero-stats"><div><strong>异常画面</strong><small>用户提供的修复前截图</small></div><span class="hero-arrow">→</span><div><strong>恢复可辨</strong><small>用户确认的修复后截图</small></div></div><p>当前路径：1080p Sensor 采集，VPP1 缩为 960×540，单路 H.264 发送，屏幕端三槽解码。历史 Sensor 中心裁剪已撤销。</p></div></header>
    <main class="frame layout"><nav aria-label="复盘目录"><strong>目录与图解</strong><a href="#overview">一、总体结论</a><a href="#fig-compare" class="small">修复前后画面</a><a href="#fig-pipeline" class="small">当前视频链路</a><a href="#breakdown">二、分项复盘</a><a href="#sensor-window" class="small">Sensor 裁剪</a><a href="#ae" class="small">AE 时序</a><a href="#encode" class="small">H.264 编码</a><a href="#camera-send" class="small">摄像头发送</a><a href="#screen" class="small">屏端接收解码</a><a href="#timeline" class="small">提交时间线</a><a href="#evidence" class="small">证据边界</a><a href="#summary">三、复测方法</a><a href="#function-index">函数源码索引</a><a href="#top">回到顶部 ↑</a></nav><article>{body}</article></main></body></html>'''.format(css=CSS, body=body)
    OUTPUT.write_text(page, encoding="utf-8")
    print(OUTPUT)


if __name__ == "__main__":
    main()
