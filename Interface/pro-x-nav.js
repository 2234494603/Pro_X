'use strict';

// Use the script's location so file:// pages and the knowledge base's <base> agree.
(() => {
  const bar = document.querySelector('[data-px-page]');
  if (!bar) return;
  const root = new URL('../', document.currentScript.src);
  const pages = [
    ['home', '首页', 'Pro_X.html'],
    ['library', '知识库', 'KnowledgeBase/index.html'],
    ['learn', '学习航线', 'LearningPortal.html'],
    ['blog', '工程实践', 'LearningPortal.html?route=mcu-rendering'],
    ['assets', 'UI 资源库', 'UIResources/index.html']
  ];
  const href = path => new URL(path, root).href;
  bar.classList.add('px-bar');
  bar.insertAdjacentHTML('afterbegin', `
    <a class="px-logo" href="${href('Pro_X.html')}" aria-label="返回 Pro-X 首页">
      <span class="px-mark" aria-hidden="true"></span>Pro-X
    </a>
    <nav class="project-nav" aria-label="Pro-X 导航">
      ${pages.map(([id, label, path]) =>
        `<a data-page="${id}" href="${href(path)}"${id === 'assets' ? ' id="uiResourcesLink"' : ''}>${label}</a>`
      ).join('')}
    </nav>`);
  function highlight() {
    for (const link of bar.querySelectorAll('[data-page]')) {
      if (link.dataset.page === bar.dataset.pxPage) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }
  highlight();
  if (bar.dataset.pxPage === 'learn') {
    new MutationObserver(highlight).observe(bar, { attributeFilter: ['data-px-page'] });
  }
})();
