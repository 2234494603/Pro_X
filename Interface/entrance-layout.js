'use strict';

document.getElementById('entranceRoot').innerHTML = String.raw`
  <header data-px-page="learn"></header>
  <div class="entrance-backdrop" aria-hidden="true">
    <video class="entrance-video" autoplay muted loop playsinline preload="metadata" tabindex="-1">
      <source src="./MP4/14512643_1920_1080_24fps.mp4" type="video/mp4">
    </video>
    <span class="entrance-stars"></span>
    <span class="entrance-scrim"></span>
    <span class="space-orbit space-orbit-a"></span>
    <span class="space-orbit space-orbit-b"></span>
  </div>

  <main class="entrance-shell" aria-labelledby="routeHeading">
    <section class="entrance-content">
      <div class="entrance-copy entrance-reveal">
        <p class="entrance-overline" id="entranceEyebrow"></p>
        <h1 class="entrance-statement" id="routeHeading"><span id="entranceStatement"></span></h1>
        <p class="entrance-attribution" id="entranceAttribution"></p>
      </div>

      <div class="route-selector entrance-reveal" id="routeSelector">
        <div class="route-topline">
          <div class="route-tabs" id="routeTabs" role="tablist" aria-label="选择学习航线"></div>
          <p class="route-instruction"><span class="instruction-wide">滚轮 / 拖动 / 方向键</span><span class="instruction-compact">滑动切换</span></p>
        </div>

        <div class="route-viewport" id="routeViewport" aria-live="polite">
          <span class="route-axis" aria-hidden="true"></span>
          <div class="route-stack" id="routeStack"></div>
          <button class="route-arrow route-arrow-prev" id="routePrevious" type="button" aria-label="上一条航线"><span aria-hidden="true">←</span></button>
          <button class="route-arrow route-arrow-next" id="routeNext" type="button" aria-label="下一条航线"><span aria-hidden="true">→</span></button>
        </div>

        <div class="route-progress" aria-hidden="true"><span id="routeProgress"></span></div>
        <p class="entrance-status" id="entranceStatus" role="status" aria-live="polite"></p>
      </div>
    </section>

    <footer class="entrance-footer entrance-reveal">
      <span class="entrance-orbit" aria-hidden="true"><i></i></span>
      <span id="entranceFooter"></span>
      <span class="footer-separator" aria-hidden="true"></span>
      <a href="./EngineeringProjects/index.html" style="color:inherit;text-underline-offset:4px">博客文档与附件 ↗</a>
      <span class="footer-separator" aria-hidden="true"></span>
      <a href="./UIResources/index.html" style="color:inherit;text-underline-offset:4px">UI 资源库 ↗</a>
    </footer>
  </main>
`;
