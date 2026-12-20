'use strict';

window.LVGL_ENTRANCE_CONTENT = Object.freeze({
  title: 'Pro-X',
  eyebrow: 'PERSONAL KNOWLEDGE BASE',
  statement: '把零散经验，沉淀为可检索、可复用的工程知识。',
  attribution: '嵌入式 GUI · 学习与实践',
  links: Object.freeze([
    Object.freeze({ label: '进入知识库', href: './LearningPortal.html' }),
    Object.freeze({ label: '工程实践 · 博客', href: './LearningPortal.html?route=mcu-rendering' }),
    Object.freeze({ label: 'LVGL', href: './KnowledgeBase/index.html?module=designer-api' }),
    Object.freeze({ label: 'FreeRTOS', href: './KnowledgeBase/index.html?module=freertos-f103' })
  ]),
  footer: 'LVGL · Embedded GUI'
});
