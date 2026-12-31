// 链接本身可直接打开 SVG。支持对话框的浏览器还可以在原阅读位置缩放。
(function () {
  'use strict';
  const viewer = document.createElement('dialog');
  if (!viewer.showModal) return;
  viewer.className = 'figure-view';
  viewer.setAttribute('aria-labelledby', 'figure-name');
  viewer.innerHTML = '<div class="figure-bar"><b id="figure-name"></b>' +
    '<button type="button" aria-label="缩小">−</button>' +
    '<button type="button" aria-label="放大">＋</button>' +
    '<button type="button">适应宽度</button><button type="button">原尺寸</button>' +
    '<button type="button" autofocus>关闭</button></div>' +
    '<div class="figure-body" tabindex="0"><img alt=""></div>';
  document.body.appendChild(viewer);
  const pane = viewer.querySelector('.figure-body');
  const img = pane.querySelector('img');
  const [less, more, fit, actual, close] = viewer.querySelectorAll('button');

  function resize(width) {
    img.style.width = Math.round(width) + 'px';
    less.disabled = width <= 150;
    more.disabled = width >= 5000;
  }
  less.onclick = () => resize(Math.max(150, img.width / 1.25));
  more.onclick = () => resize(Math.min(5000, img.width * 1.25));
  fit.onclick = () => resize(pane.clientWidth);
  actual.onclick = () => resize(img.naturalWidth);
  close.onclick = () => viewer.close();
  viewer.onclick = event => { if (event.target === viewer) viewer.close(); };

  document.querySelectorAll('.scheme a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const figure = link.closest('.scheme');
      const original = figure.querySelector('img');
      viewer.querySelector('b').textContent = figure.querySelector('b').textContent;
      img.alt = original.alt;
      img.src = original.src;
      viewer.showModal();
      resize(Math.max(original.naturalWidth, Math.min(1.5 * original.naturalWidth, pane.clientWidth)));
      pane.scrollTo(0, 0);
    });
  });
})();
