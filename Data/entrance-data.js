'use strict';

window.LVGL_ENTRANCE_CONTENT = Object.freeze({
  title: 'Pro-X',
  eyebrow: 'EMBEDDED EXPLORATION LOG · 01—12',
  statement: '从系统与界面出发，走进真实工程现场。',
  attribution: '3 条学习路线 · 9 篇工程博客，滚动切换每一段实践',
  footer: 'FreeRTOS · LVGL · ENGINEERING NOTES',
  routes: Object.freeze([
    Object.freeze({
      id: 'freertos',
      order: '01',
      kicker: 'SYSTEM ORBIT · FIRST STOP',
      title: 'FreeRTOS',
      subtitle: '先让系统会协作',
      summary: '从裸机循环切入任务、调度与通信，理解实时系统如何把并发工作拆成职责清晰、可观测、可扩展的工程。',
      href: './KnowledgeBase/index.html?module=freertos-f103',
      accent: '#b9ff4a',
      stats: Object.freeze([
        Object.freeze({ value: '19', label: '章工程脉络' }),
        Object.freeze({ value: 'F103', label: '上板目标' })
      ]),
      milestones: Object.freeze(['Task / Tick / 调度', 'Queue / Mutex / 通知', 'FromISR / 资源 / 调试']),
      insight: '终点不是“会创建任务”，而是能用消息流隔离业务与界面。',
      cta: '进入实时系统航道'
    }),
    Object.freeze({
      id: 'lvgl',
      order: '02',
      kicker: 'VISUAL ORBIT · NEXT STOP',
      title: 'LVGL',
      subtitle: '再让交互有生命力',
      summary: '沿对象树、样式、状态与事件建立界面心智模型，再深入布局、输入设备、文件资源、动画与性能调试。',
      href: './KnowledgeBase/index.html?module=designer-api',
      accent: '#62e7ff',
      stats: Object.freeze([
        Object.freeze({ value: '163', label: '个专题' }),
        Object.freeze({ value: '274', label: '页知识图谱' })
      ]),
      milestones: Object.freeze(['对象 / Style / Event', 'Flex / Grid / 输入设备', 'FATFS / 动画 / 性能']),
      insight: '终点不是“堆出页面”，而是让 UI Task 成为唯一的 LVGL 状态入口。',
      cta: '进入图形界面航道'
    }),
    Object.freeze({
      id: 'mcu-rendering', order: '03', kind: 'project', tabTitle: '渲染优化',
      kicker: 'ENGINEERING LOG · RENDERING', title: '低性能 MCU 高渲染',
      subtitle: '让每一帧，都花在真正变化的地方',
      summary: '从 ARD00084 仪表的 3 FPS 到 30 FPS，沿绘制、缓存与刷新链路复盘低性能 MCU 的界面优化。',
      href: './KnowledgeBase/index.html?module=project-mcu-rendering-1',
      accent: '#ffbd7a',
      stats: Object.freeze([
        Object.freeze({ value: '3→30', label: 'FPS 优化复盘' }),
        Object.freeze({ value: 'MCU', label: '嵌入式渲染' })
      ]),
      milestones: Object.freeze(['仪表 / 绘制开销', '缓存 / 脏区刷新', '对照源码 / 复盘']),
      insight: '从现场现象走到绘制链路，把帧率优化沉淀为工程经验。',
      cta: '阅读渲染优化博客',
      resourcesHref: './EngineeringProjects/mcu-rendering/index.html'
    }),
    Object.freeze({
      id: 'device-reconnect', order: '04', kind: 'project', tabTitle: '反复重连',
      kicker: 'ENGINEERING LOG · CONNECTION', title: '设备反复重连解析',
      subtitle: '沿着连接时序，找到反复重来的原因',
      summary: '通过 JBM640 交互教程，拆解设备反复重连的状态变化、连接时序与恢复过程，结合原始解析理解故障。',
      href: './KnowledgeBase/index.html?module=project-device-reconnect-1',
      accent: '#78cfff',
      stats: Object.freeze([
        Object.freeze({ value: 'JBM640', label: '设备现场' }),
        Object.freeze({ value: '交互', label: '时序教程' })
      ]),
      milestones: Object.freeze(['连接 / 状态变化', '时序 / 故障解析', '交互教程 / 复盘']),
      insight: '让每次重连都有可追踪的前因后果。',
      cta: '进入重连交互教程',
      resourcesHref: './EngineeringProjects/device-reconnect/index.html'
    }),
    Object.freeze({
      id: 'camera-artifacts', order: '05', kind: 'project', tabTitle: '花屏与卡顿',
      kicker: 'ENGINEERING LOG · VIDEO PIPELINE', title: '摄像头花屏与卡顿',
      subtitle: '从异常画面，回到视频链路',
      summary: '围绕花屏、偏色、画面方向和卡顿复盘视频链路，结合修复前后截图阅读图解版与会议版。',
      href: './KnowledgeBase/index.html?module=project-camera-artifacts-1',
      accent: '#ffa4cb',
      stats: Object.freeze([
        Object.freeze({ value: '2', label: '图解 / 会议版' }),
        Object.freeze({ value: 'PDF', label: '配套文档' })
      ]),
      milestones: Object.freeze(['花屏 / 偏色现象', '摄像头 / 视频链路', '修复前后 / 对照']),
      insight: '把画面现象与链路改动放在一起，形成可以复查的证据。',
      cta: '阅读花屏优化复盘',
      resourcesHref: './EngineeringProjects/camera-artifacts/index.html'
    }),
    Object.freeze({
      id: 'screen-camera-reconnect', order: '06', kind: 'project', tabTitle: '重连优化',
      kicker: 'ENGINEERING LOG · FIRST FRAME', title: '屏幕与摄像头重连',
      subtitle: '从配对开始，一直追到首帧显示',
      summary: '串起配对、Wi-Fi、TCP 与首帧显示，阅读完整时序图、关键函数源码和板测记录，复盘重连体验。',
      href: './KnowledgeBase/index.html?module=project-screen-camera-reconnect-1',
      accent: '#7ce6b7',
      stats: Object.freeze([
        Object.freeze({ value: '1 秒', label: '进配对复盘' }),
        Object.freeze({ value: '首帧', label: '端到端时序' })
      ]),
      milestones: Object.freeze(['配对 / Wi-Fi', 'TCP / 首帧显示', '函数源码 / 板测']),
      insight: '拆开连接的每一段等待，理解恢复链路如何协作。',
      cta: '阅读屏幕重连复盘',
      resourcesHref: './EngineeringProjects/screen-camera-reconnect/index.html'
    }),
    Object.freeze({
      id: 'psram-4mb', order: '07', kind: 'project', tabTitle: '4 MB 内存',
      kicker: 'ENGINEERING LOG · MEMORY', title: '4 MB PSRAM 内存优化',
      subtitle: '把有限内存，留给真正需要的业务',
      summary: '面向 HX3508C 等小内存芯片，整理链接脚本、配置宏、视频缓存和拍照录像的内存调整指引。',
      href: './KnowledgeBase/index.html?module=project-psram-4mb-1',
      accent: '#c4acff',
      stats: Object.freeze([
        Object.freeze({ value: '4 MB', label: 'PSRAM 预算' }),
        Object.freeze({ value: '3', label: '配套源码文件' })
      ]),
      milestones: Object.freeze(['链接脚本 / 配置宏', '视频缓存 / 内存', '源码文件 / 修改包']),
      insight: '对照原始指引与配置源码，按具体业务分配内存。',
      cta: '阅读内存优化指引',
      resourcesHref: './EngineeringProjects/psram-4mb/index.html'
    }),
    Object.freeze({
      id: 'video-stutter', order: '08', kind: 'project', tabTitle: '卡顿与断联',
      kicker: 'ENGINEERING LOG · JBM640', title: '画面卡顿与断联优化',
      subtitle: '信号变弱时，该不该断开连接？',
      summary: '从两端天线阻抗匹配讲起，沿源码追踪 TCP 双向心跳、视频恢复和重连时机。',
      href: './KnowledgeBase/index.html?module=project-video-stutter-1',
      accent: '#70ddff',
      stats: Object.freeze([
        Object.freeze({ value: '1 秒', label: '心跳周期' }),
        Object.freeze({ value: '5 秒', label: '心跳超时' })
      ]),
      milestones: Object.freeze(['天线 / 阻抗匹配', '心跳 / 超时演示', '源码 / 配置实测']),
      insight: '对照心跳和解码时间，分清断联和画面冻结。',
      cta: '阅读卡顿与断联复盘',
      resourcesHref: './EngineeringProjects/video-stutter/index.html'
    }),
    Object.freeze({
      id: 'boot-animation', order: '09', kind: 'project', tabTitle: '开机动画',
      kicker: 'ENGINEERING LOG · ARD00084', title: '开机动画开发教程',
      subtitle: '从 MJPEG 解码到 LVGL 仪表接管',
      summary: '沿源码追踪 480×480 直出、Framebuffer 共享和动画末帧交接，查看画质与时序图解。',
      href: './KnowledgeBase/index.html?module=project-boot-animation-1',
      accent: '#B49BFA',
      stats: Object.freeze([
        Object.freeze({ value: '480×480', label: '开机直出尺寸' }),
        Object.freeze({ value: '16 张', label: '流程与交互图解' })
      ]),
      milestones: Object.freeze(['AVI / MJPEG 解码', '显存 / 双缓冲', '末帧 / 仪表接管']),
      insight: '保留动画末帧，让仪表首帧准备好再接管屏幕。',
      cta: '阅读开机动画教程',
      resourcesHref: './EngineeringProjects/boot-animation/index.html'
    }),
    Object.freeze({
      id: 'beginner-path', order: '10', tabTitle: '从零到项目',
      kicker: 'LEARNING PATH · LVGL + FREERTOS', title: 'LVGL + FreeRTOS 从零到项目',
      subtitle: '把界面、任务和消息串成一个项目',
      summary: '先做 LVGL 页面，再加入 FreeRTOS 任务和消息通信，最后用单一 UI Task 组织消息驱动项目。',
      href: './KnowledgeBase/index.html?module=beginner-path',
      accent: '#6FE8B3',
      stats: Object.freeze([
        Object.freeze({ value: '4', label: '学习阶段' }),
        Object.freeze({ value: '1', label: '综合项目' })
      ]),
      milestones: Object.freeze(['对象 / 事件 / 布局', '任务 / 队列 / 线程安全', 'UI Task / 消息驱动']),
      insight: '用队列把业务状态送进 UI Task，让界面更新集中到同一处。',
      cta: '查看从零到项目路线'
    }),
    Object.freeze({
      id: 'camera-artifacts-meeting', order: '11', kind: 'project', tabTitle: '花屏会议版',
      kicker: 'ENGINEERING LOG · VIDEO REVIEW', title: '摄像头花屏与卡顿 · 会议版',
      subtitle: '从修复前后画面对照追到视频链路',
      summary: '用修复前后截图和提交记录梳理 Sensor、VPP、H.264、传输及屏端解码，快速复盘排查路径。',
      href: './KnowledgeBase/index.html?module=project-camera-artifacts-2',
      accent: '#FF9FC8',
      stats: Object.freeze([
        Object.freeze({ value: '960×540', label: '屏端目标码流' }),
        Object.freeze({ value: 'H.264', label: '视频编码' })
      ]),
      milestones: Object.freeze(['画面对照 / 异常描述', 'Sensor / VPP / 编码', '传输 / 解码 / 复测']),
      insight: '把每次方案调整和现场证据对应起来，再判断问题出在哪一段。',
      cta: '阅读花屏会议版',
      resourcesHref: './EngineeringProjects/camera-artifacts/index.html'
    }),
    Object.freeze({
      id: 'gradient-banding', order: '12', kind: 'project', tabTitle: '渐变水波纹',
      kicker: 'ENGINEERING LOG · ARD00084', title: '渐变水波纹复盘',
      subtitle: '从 RGB565 色带追到屏幕上的圈纹',
      summary: '对照原 PNG、资源 BIN 和已提交的 UI 帧，跟着带注释的源码判读日志，再用交互控件比较直接截位与蓝噪声抖动。',
      href: './KnowledgeBase/index.html?module=project-gradient-banding-1',
      accent: '#BD9DF1',
      stats: Object.freeze([
        Object.freeze({ value: '61→14', label: 'UI 同色段 / 像素' }),
        Object.freeze({ value: '4 种', label: '复现场景' })
      ]),
      milestones: Object.freeze(['RGB565 / 色带定位', '采样日志 / 源码', '蓝噪声 / 实机 A/B']),
      insight: '用同一个屏幕坐标比对资源和提交帧，可以知道色带在哪一步形成。',
      cta: '阅读渐变水波纹复盘',
      resourcesHref: './EngineeringProjects/gradient-banding/index.html'
    })
  ])
});
