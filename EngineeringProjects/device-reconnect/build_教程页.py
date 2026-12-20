"""由 Markdown 生成可离线打开的重连教程网页。"""

from __future__ import annotations

import re
from pathlib import Path

import markdown


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "JBM640_设备反复重连_教程解析.md"
OUTPUT = ROOT / "JBM640_设备反复重连_交互教程.html"

DIAGRAMS = [
    '''<figure class="diagram" aria-label="四层连接关系"><figcaption><span>图 1</span> 从配对到持续出图的四层状态</figcaption>
    <div class="flow"><div><b>1 · 配对记录</b><small>记住允许连接的对端</small></div><div><b>2 · Wi-Fi</b><small>设备完成无线关联</small></div><div><b>3 · TCP</b><small>协议会话正常读写</small></div><div><b>4 · 视频帧</b><small>最近 2 秒有完整帧</small></div></div>
    <p class="note">屏幕端只在四层都满足时报告 <code>video_ok</code>。Wi-Fi 或 TCP 曾经成功并不代表当前仍在出图。</p></figure>''',
    '''<figure class="diagram" aria-label="旧摄像头模拟按键触发链"><figcaption><span>图 2</span> 旧版摄像头的可疑清配对触发链</figcaption>
    <div class="flow"><div><b>ADC 输入</b><small>未使用输入可能悬空</small></div><div><b>AD_DOWN</b><small>旧版 bbm_cam_key 收到事件</small></div><div><b>AT+BBMCLR</b><small>清除保存的对端</small></div><div><b>重新配对</b><small>若再次触发可形成循环</small></div></div>
    <p class="note">代码与提交注释能证明该入口及修复动机；是否就是现场每次重连的首因，需要双端串口日志确认。</p></figure>''',
    '''<figure class="diagram" aria-label="双端恢复时序"><figcaption><span>图 3</span> 掉线后双端恢复时序</figcaption>
    <div class="timeline"><div><em>0</em><b>Wi-Fi / TCP / 视频异常</b><small>先识别首个事件来自哪一层</small></div><div><em>500 ms</em><b>条件恢复工作</b><small>掉线或弱 RSSI 时尝试清旧对端并重配</small></div><div><em>15 s</em><b>一次性重试</b><small>摄像头查 Wi-Fi；屏幕查完整视频链路</small></div><div><em>恢复</em><b>视频帧再次到达</b><small>屏幕状态成为 video_ok</small></div></div>
    <p class="note">图中是源码定时器的标称延时；任务调度与现场恢复耗时需实测。</p></figure>''',
]

CSS = r'''
:root{color-scheme:light;--paper:#f3f5f9;--surface:#fff;--ink:#16223a;--muted:#52617a;--line:#dce3ed;--purple:#5634ae;--violet:#704acb;--lilac:#efeaff;--teal:#086654;--mint:#e1f6ee;--navy:#101832;--amber:#8a5c00;--red:#a72e42}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:1.5rem}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.78 "Microsoft YaHei UI","PingFang SC",system-ui,sans-serif}
a{color:var(--purple);text-underline-offset:.22em;overflow-wrap:anywhere}a:focus-visible,button:focus-visible,textarea:focus-visible{outline:3px solid #ab91eb;outline-offset:3px}
.frame{width:min(100% - 2.4rem,1180px);margin-inline:auto}.hero{background:radial-gradient(ellipse at 88% 12%,#4c2d7d,transparent 50%),linear-gradient(115deg,#0b1428,#1d2347);color:#f6f7ff;border-bottom:4px solid #9b84f4;padding:clamp(2.5rem,6vw,5rem) 0 2.5rem}.kicker{font-size:.78rem;letter-spacing:.13em;color:#c8bcf9;font-weight:700}.hero h1{font-size:clamp(2rem,5vw,3.9rem);line-height:1.2;margin:.65rem 0 1rem;letter-spacing:-.025em}.hero p{max-width:76ch;color:#d5ddf0}.hero-metrics{display:flex;gap:.8rem;flex-wrap:wrap;margin:1.5rem 0 0}.hero-metrics div{border:1px solid #69729b;padding:.65rem 1rem;border-radius:.55rem;background:#ffffff0d;min-width:9rem}.hero-metrics b{font-size:1.4rem;display:block;line-height:1.25}.hero-metrics small{color:#cdd6e9}
.layout{display:grid;grid-template-columns:13.5rem minmax(0,1fr);gap:2rem;align-items:start;padding-block:2rem 4rem}.toc{position:sticky;top:1rem;border-left:1px solid var(--line);padding:.2rem 0 .2rem .85rem;font-size:.9rem}.toc strong{display:block;font-size:.8rem;color:var(--muted);margin-bottom:.55rem}.toc a{display:block;color:var(--ink);text-decoration:none;border-radius:.4rem;padding:.33rem .5rem;margin:.15rem 0}.toc a:hover,.toc a.active{background:var(--lilac);color:var(--purple)}.toc .minor{margin-left:.55rem;font-size:.85rem}
main{min-width:0}.card,article{background:var(--surface);border:1px solid var(--line);border-radius:.9rem;padding:clamp(1rem,3vw,2.4rem);margin-bottom:1.2rem}.card h2{font-size:1.35rem;margin:.15rem 0 .5rem}.eyebrow{font-size:.76rem;letter-spacing:.08em;color:var(--purple);font-weight:750;text-transform:uppercase}.card p{margin:.55rem 0;color:var(--muted)}
.scenario-buttons{display:flex;flex-wrap:wrap;gap:.5rem;margin:1rem 0}.scenario-buttons button,.run{border:1px solid #c9b9ec;border-radius:.45rem;background:#f5f0ff;color:#39277a;font:inherit;font-size:.88rem;font-weight:650;cursor:pointer;padding:.45rem .75rem}.scenario-buttons button:hover,.run:hover{background:#e9defc}.scenario-buttons button[aria-pressed=true]{background:var(--purple);color:white;border-color:var(--purple)}.sim-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem;margin:1rem 0}.sim-node{border:1px solid var(--line);border-top:4px solid #b8c2d5;background:#f7f9fc;border-radius:.45rem;padding:.7rem;min-height:5.8rem}.sim-node b{display:block;font-size:.84rem}.sim-node strong{display:block;font-size:.99rem;margin-top:.25rem}.sim-node.good{border-top-color:#14836c;background:#ebf9f3}.sim-node.bad{border-top-color:#cb4c65;background:#fff1f2}.sim-node.wait{border-top-color:#d79a31;background:#fff7e8}.event-list{margin:.8rem 0 0;padding:0;list-style:none;counter-reset:event}.event-list li{counter-increment:event;border-left:2px solid #d7c8f3;padding:.28rem 0 .55rem 1rem;margin-left:.5rem;position:relative}.event-list li:before{content:counter(event);position:absolute;left:-.72rem;top:.3rem;background:var(--purple);color:#fff;width:1.25rem;height:1.25rem;display:grid;place-items:center;border-radius:100%;font:.68rem/1 sans-serif}.sim-note{border-left:4px solid #c1943f;background:#fff8e9;padding:.65rem .85rem;color:#594b32!important;border-radius:0 .35rem .35rem 0}
textarea{display:block;width:100%;min-height:8.5rem;border:1px solid #bbc5d4;border-radius:.5rem;padding:.7rem;font:13px/1.55 Consolas,monospace;resize:vertical;background:#fbfcff;color:var(--ink)}.tools-row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.7rem 0}.tools-row .run{background:var(--purple);color:#fff}.tools-row small{color:var(--muted)}.diagnosis{border:1px solid var(--line);border-radius:.5rem;background:#f8f9fd;padding:.8rem 1rem;margin-top:.7rem}.diagnosis h3{font-size:1rem;margin:0 0 .35rem}.diagnosis ul{margin:.3rem 0 .4rem;padding-left:1.2rem}
article h1{font-size:clamp(1.35rem,2.5vw,1.9rem);line-height:1.4;margin:2.1rem 0 1rem;padding-bottom:.6rem;border-bottom:2px solid var(--line)}article h1:first-child{margin-top:0}article h2{font-size:1.25rem;margin:2rem 0 .7rem}article h3{font-size:1.05rem;margin:1.3rem 0 .45rem}article p{margin:.65rem 0}article blockquote{margin:1rem 0 1.5rem;padding:.65rem 1rem;border-left:4px solid var(--violet);background:#f5f1ff;border-radius:0 .4rem .4rem 0}article blockquote p{margin:.3rem 0}article table{width:100%;border-collapse:collapse;font-size:.9rem;line-height:1.55;display:block;overflow-x:auto;white-space:normal}article th,article td{padding:.6rem .65rem;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;min-width:8rem}article th{background:#f0f3f9}article li{margin:.35rem 0}code,pre{font-family:Consolas,"SFMono-Regular",monospace}code{font-size:.89em;background:#eef0f7;border-radius:.28em;padding:.08em .28em;overflow-wrap:anywhere}pre{background:#eff2f9;overflow:auto;padding:1rem;border-radius:.5rem;font-size:.87rem;line-height:1.55}pre code{background:none;padding:0}
.diagram{margin:1.35rem 0 1.6rem;padding:clamp(.9rem,2vw,1.4rem);border:1px solid #d7ddec;border-radius:.7rem;background:#f9fafe}.diagram figcaption{font-size:1.04rem;font-weight:750;margin-bottom:.9rem}.diagram figcaption span{font-size:.7rem;color:var(--purple);border-bottom:1px solid #b7a9ea;margin-right:.5rem}.flow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.55rem}.flow>div{position:relative;min-width:0;background:var(--lilac);border-top:3px solid var(--violet);border-radius:.35rem;padding:.65rem .55rem;line-height:1.4}.flow>div+div:before{content:'→';position:absolute;left:-.62rem;top:35%;color:var(--purple);font-weight:900}.flow b,.flow small{display:block}.flow b{font-size:.88rem}.flow small{font-size:.75rem;color:var(--muted);margin-top:.25rem}.timeline{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.55rem}.timeline>div{border-left:3px solid var(--teal);padding:.35rem .65rem;background:var(--mint);border-radius:.25rem}.timeline em,.timeline b,.timeline small{display:block}.timeline em{font-style:normal;color:var(--teal);font-weight:800}.timeline b{font-size:.86rem}.timeline small{font-size:.74rem;color:var(--muted)}.note{font-size:.84rem;color:var(--muted);margin:.8rem 0 0}
.source-details details{border:1px solid var(--line);border-radius:.5rem;padding:.5rem .7rem;margin:.55rem 0}.source-details summary{cursor:pointer;font-weight:650}.source-details pre{margin:.55rem 0 0}.footer{font-size:.83rem;color:var(--muted);padding:0 0 2rem}
@media(max-width:850px){.layout{grid-template-columns:1fr;gap:.8rem}.toc{position:static;border:0;padding:0}.toc a{display:inline-block}.toc strong{display:inline}.sim-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.flow,.timeline{grid-template-columns:repeat(2,minmax(0,1fr))}.flow>div+div:before{display:none}}
@media(max-width:560px){.frame{width:calc(100% - 1.1rem)}.hero{padding-inline:.25rem}.sim-grid,.flow,.timeline{grid-template-columns:1fr}article th,article td{min-width:9rem}}
@media print{body{background:#fff;font-size:10pt}.hero{background:#fff;color:var(--ink);border-bottom:1px solid var(--line);padding:.25rem 0 1rem}.hero p,.hero-metrics small,.kicker{color:var(--ink)}.hero-metrics div{border-color:var(--line)}.layout{display:block;padding:0}.toc,.interactive,.footer{display:none}.card,article{border:0;padding:0;margin:0}.diagram,table,pre,blockquote{break-inside:avoid;print-color-adjust:exact;-webkit-print-color-adjust:exact}h1,h2,h3{break-after:avoid}thead{display:table-header-group}tr{break-inside:avoid}}
'''

INTERACTIVE = r'''
<section class="card interactive" id="interactive">
  <div class="eyebrow">互动图解 · 源码规则示意</div>
  <h2>选择事件，看四层连接怎样变化</h2>
  <p>这是依据当前源码绘制的情景路径，不是设备实时监控。点击不同事件，对照下方的触发顺序和恢复动作。</p>
  <div class="scenario-buttons" role="group" aria-label="选择重连情景">
    <button type="button" data-case="normal" aria-pressed="true">正常出图</button>
    <button type="button" data-case="key" aria-pressed="false">旧版误清配对</button>
    <button type="button" data-case="wifi" aria-pressed="false">Wi-Fi 掉线</button>
    <button type="button" data-case="weak" aria-pressed="false">弱 RSSI</button>
    <button type="button" data-case="tcp" aria-pressed="false">TCP / 视频中断</button>
  </div>
  <div class="sim-grid" id="sim-grid" aria-live="polite"></div>
  <h3 id="sim-title"></h3><ol class="event-list" id="sim-events"></ol><p class="sim-note" id="sim-note"></p>
</section>
<section class="card interactive" id="log-guide">
  <div class="eyebrow">互动判读 · 本地浏览器内处理</div>
  <h2>粘贴日志，先找触发层</h2>
  <p>可粘贴摄像头或屏幕的摘录。页面只按关键词提示可能的调查顺序，不会联网或保存日志；最终以两端原始时间戳核对。</p>
  <label for="log-input"><strong>串口日志片段</strong></label>
  <textarea id="log-input" placeholder="例如：[BBM LINK] disconnected if=0 reason=...&#10;[BBM PAIR] AT+BBMCLR begin ..."></textarea>
  <div class="tools-row"><button type="button" class="run" id="analyze">分析摘录</button><button type="button" class="run" id="sample">填入示例</button><small>关键词判读，不推断真实物理根因</small></div>
  <div class="diagnosis" id="diagnosis" aria-live="polite"><h3>等待日志</h3><p>建议同时记录两端串口、固件版本和首次异常发生时间。</p></div>
</section>
'''

JS = r'''
const scenarios = {
 normal:{title:"正常出图",states:[["配对","已保存","good"],["Wi-Fi","已关联","good"],["TCP","会话在线","good"],["视频帧","2 秒内有完整帧","good"]],events:["双方完成配对并保存允许的对端。","Wi-Fi 关联与 TCP 会话建立。","屏幕持续收到完整视频帧，状态为 video_ok。"],note:"验收时以连续视频为准；Wi-Fi connected 只覆盖第二层。"},
 key:{title:"旧版模拟按键误清配对",states:[["配对","被清除","bad"],["Wi-Fi","可能断开","bad"],["TCP","会话被打断","bad"],["视频帧","中断","bad"]],events:["旧版摄像头把 AD_DOWN 映射到 AT+BBMCLR。","清配对会影响已保存对端，随后自动恢复逻辑启动。","若输入持续误触发，可能反复进入清除与重配。最新提交移除了摄像头回调。"],note:"这是源码可核对的风险路径。需要现场 AT+BBMCLR 与按键事件日志，才能确认它是否先于每次掉线。"},
 wifi:{title:"Wi-Fi 掉线或连接失败",states:[["配对","可能保留 / 重建","wait"],["Wi-Fi","已掉线","bad"],["TCP","随之失效","bad"],["视频帧","中断","bad"]],events:["[BBM LINK] disconnected 或 connect failed 出现。","两端标记掉线并安排 500 ms 条件恢复工作。","15 s 一次性重试检查摄像头是否有 Wi-Fi 对端，屏幕检查视频链路是否恢复。"],note:"先比对双方 reason/code、RSSI、供电和重启日志，再判断谁先断。"},
 weak:{title:"弱 RSSI 触发恢复",states:[["配对","可能重配","wait"],["Wi-Fi","仍可能关联","wait"],["TCP","仍可能存在","wait"],["视频帧","可能受影响","wait"]],events:["连续两次 RSSI 事件 ≤ −85 dBm，弱信号标记成立。","500 ms 恢复工作可能主动清旧对端并重配。","RSSI ≥ −75 dBm 时清弱信号标记；中间区间保留迟滞。"],note:"两次指 RSSI 事件次数，源码没有规定固定秒数。弱信号触发的主动重配应与被动掉线分开记录。"},
 tcp:{title:"TCP 或视频中断",states:[["配对","仍可能存在","good"],["Wi-Fi","仍可能关联","good"],["TCP","关闭 / 读失败","bad"],["视频帧","超时或从未收到","bad"]],events:["屏端记录 screen protocol close / read closed，或 frame_age 超过 2 秒。","TCP 关闭安排 15 s 配对重试。","重试检查完整视频链路，Wi-Fi 仍 connected 也不会被当作恢复完成。"],note:"这一路径要查摄像头编码与发送、TCP 会话以及屏幕组帧；仅看 Wi-Fi 日志会漏掉故障。"}
};
function showScenario(id){const s=scenarios[id];document.querySelectorAll('[data-case]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===id)));document.getElementById('sim-grid').innerHTML=s.states.map(x=>`<div class="sim-node ${x[2]}"><b>${x[0]}</b><strong>${x[1]}</strong></div>`).join('');document.getElementById('sim-title').textContent=s.title;const list=document.getElementById('sim-events');list.replaceChildren();s.events.forEach(e=>{const li=document.createElement('li');li.textContent=e;list.append(li)});document.getElementById('sim-note').textContent=s.note}
document.querySelectorAll('[data-case]').forEach(b=>b.addEventListener('click',()=>showScenario(b.dataset.case)));showScenario('normal');
const rules=[
 {re:/AT\+BBMCLR|clear and pair|cleared saved pairing/i,name:'清配对 / 重配',advice:'先分辨开机主动清除与运行中清除，再核对哪一端触发；旧摄像头固件需查模拟按键回调。'},
 {re:/weak RSSI|rssi\s*[=:]\s*-(?:8[5-9]|9\d|\d{3})/i,name:'弱信号',advice:'核对连续 RSSI 事件、−85 / −75 dBm 阈值以及是否在 Wi-Fi 真正断开前主动重配。'},
 {re:/\[BBM LINK\].*(disconnected|connect failed)|wifi disconnected/i,name:'Wi-Fi 层',advice:'比对两端 reason/code、供电与重启时间，确定首次断开从哪一端开始。'},
 {re:/\[BBM TCP\]|tcp_session_missing|screen read closed|protocol close/i,name:'TCP 会话',advice:'核对 socket 关闭前的双端日志，确认 Wi-Fi 是否仍关联。'},
 {re:/frame_timeout|frame_never_received|frame_age_ms|camera link absent/i,name:'视频活性',advice:'检查完整帧间隔、摄像头编码发送与屏端接收；Wi-Fi 在线不代表视频恢复。'},
 {re:/PAIR_FAIL|PRE_AUTH reject/i,name:'配对状态',advice:'按 PAIR_START → PRE_AUTH → PAIR_DONE / PAIR_FAIL 核对双方角色和保存对端。'}
];
document.getElementById('analyze').addEventListener('click',()=>{const raw=document.getElementById('log-input').value.trim();const box=document.getElementById('diagnosis');box.replaceChildren();const h=document.createElement('h3');h.textContent=raw?'命中线索':'尚无日志';box.append(h);if(!raw){const p=document.createElement('p');p.textContent='粘贴至少一段含时间戳的双端日志后再分析。';box.append(p);return}const hits=rules.filter(r=>r.re.test(raw));const p=document.createElement('p');p.textContent=hits.length?`识别到 ${hits.length} 类线索。以下是检查顺序提示，不能自动判定首因。`:'没有命中已知关键词。请保留原始时间戳，人工核对第一条异常事件。';box.append(p);if(hits.length){const ul=document.createElement('ul');hits.forEach(r=>{const li=document.createElement('li');li.textContent=`${r.name}：${r.advice}`;ul.append(li)});box.append(ul)}});
document.getElementById('sample').addEventListener('click',()=>{document.getElementById('log-input').value='[00:12.000] [BBM LINK] screen state=video_ok wifi=1 session=1 frame_age_ms=40\n[00:18.120] [BBM LINK] weak RSSI=-87, schedule re-pair\n[00:18.650] [BBM PAIR] link weak/lost: clear and pair, rssi=-87\n[00:19.200] [BBM LINK] disconnected if=0 reason=3 last_rssi=-87';document.getElementById('analyze').click()});
const nav=[...document.querySelectorAll('.toc a[href^="#"]')];const observed=nav.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){nav.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-10% 0px -75% 0px'});observed.forEach(el=>io.observe(el))}
'''


def build() -> None:
    body = SOURCE.read_text(encoding="utf-8")
    for diagram in DIAGRAMS:
        body, count = re.subn(r"```mermaid\n.*?\n```", lambda _: diagram, body, count=1, flags=re.S)
        if count != 1:
            raise ValueError("Markdown 中缺少预期的 Mermaid 图")
    ids = ["overview", "states", "trigger", "versions", "diagnose", "sources"]
    heading_no = 0

    def add_id(match: re.Match[str]) -> str:
        nonlocal heading_no
        heading = match.group(1)
        if heading.startswith("## "):
            heading_no += 1
            if heading_no <= len(ids):
                return heading + " {#" + ids[heading_no - 1] + "}"
        return heading

    body = re.sub(r"^(#+ .+)$", add_id, body, flags=re.M)
    article = markdown.markdown(body, extensions=["tables", "fenced_code", "attr_list"])
    nav = '''<nav class="toc" aria-label="教程目录"><strong>目录与图解</strong>
    <a href="#overview">一、总体结论</a><a href="#states">二、四层连接状态</a>
    <a href="#interactive" class="minor">互动：状态路径</a><a href="#trigger">三、触发链分析</a>
    <a href="#versions">四、版本演进</a><a href="#diagnose">五、现场日志定位</a>
    <a href="#log-guide" class="minor">互动：日志判读</a><a href="#sources">六、源码入口</a>
    <a href="#source-details" class="minor">关键代码速查</a><a href="#top">回到顶部 ↑</a></nav>'''
    source_details = '''<section class="card source-details" id="source-details"><div class="eyebrow">源码速查</div><h2>关键条件与阈值</h2>
    <details><summary>旧摄像头误清配对入口（已在 c86749e 删除）</summary><pre><code>add_keycallback(bbm_cam_key, NULL);
case AD_DOWN:
    atcmd_recv((uint8 *)"AT+BBMCLR", 0);</code></pre></details>
    <details><summary>摄像头 Wi-Fi / RSSI 恢复阈值</summary><pre><code>#define BBM_CAM_REPAIR_DELAY_MS 500U
#define BBM_PAIR_RETRY_MS 15000U
#define BBM_RSSI_REPAIR_DBM (-85)
#define BBM_RSSI_RECOVER_DBM (-75)
#define BBM_RSSI_WEAK_EVENTS 2U</code></pre></details>
    <details><summary>屏幕完整视频帧活性条件</summary><pre><code>#define BBM_VIDEO_FRAME_TIMEOUT_MS 2000U
/* wifi_peer + TCP session + a recent complete frame */
return state == 4; /* video_ok */</code></pre></details></section>'''
    page = f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>JBM640 设备反复重连 · 交互教程</title><style>{CSS}</style></head><body>
<header class="hero" id="top"><div class="frame"><div class="kicker">JBM640 / BBM × Wi-Fi × TCP × 视频帧 · 源码图解</div><h1>设备反复重连<br>从触发源到自动重配</h1><p>按真实工程逐层拆解：先找首个异常事件，再区分配对、无线关联、协议会话和视频活性。配有可点击的重连情景和本地日志判读。</p><div class="hero-metrics"><div><b>4 层</b><small>连接状态</small></div><div><b>500 ms</b><small>条件恢复定时</small></div><div><b>15 s</b><small>一次性重试</small></div><div><b>2 s</b><small>视频活性阈值</small></div></div></div></header>
<div class="frame layout">{nav}<main>{INTERACTIVE}<article>{article}</article>{source_details}</main></div>
<footer class="frame footer">依据摄像头 c86749e 与屏幕 2cd0bcc 源码整理 · 页面可离线阅读与打印 · 互动内容仅为规则示意</footer><script>{JS}</script></body></html>'''
    OUTPUT.write_text(page, encoding="utf-8")
    print(OUTPUT)


if __name__ == "__main__":
    build()
