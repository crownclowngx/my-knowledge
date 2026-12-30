(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'my-knowledge-theme';

  /* ---------- 主题切换 ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      var label = theme === 'dark' ? '切换到浅色模式' : '切换到深色模式';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    }
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* file:// 下可能不可用 */ }
    });
  }

  /* ---------- 阅读进度条 / 回到顶部 ---------- */
  var bar = document.getElementById('progress');
  var toTop = document.getElementById('to-top');
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 由正文标题生成"本章目录" ---------- */
  var tocList = document.getElementById('side-toc');
  var article = document.querySelector('.article');
  var tocItems = [];
  if (tocList && article) {
    var heads = article.querySelectorAll('h2, h3');
    Array.prototype.forEach.call(heads, function (h, i) {
      if (h.hasAttribute('data-no-toc')) return;
      if (!h.id) h.id = 'sec-' + (i + 1);
      var numEl = h.querySelector('.h-num');
      var txtEl = h.querySelector('.h-text');
      var label = '';
      if (numEl) label += numEl.textContent.trim() + ' ';
      label += (txtEl ? txtEl.textContent : h.textContent).replace(/\s+/g, ' ').trim();
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = label;
      if (h.tagName === 'H3') a.className = 'lvl3';
      li.appendChild(a);
      tocList.appendChild(li);
      tocItems.push({ heading: h, link: a });
    });
  }

  function getScrollTop() {
    return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }

  var ticking = false;
  function onScroll() {
    var y = getScrollTop();
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;

    if (bar) bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    if (toTop) toTop.classList.toggle('show', y > 640);

    if (tocItems.length) {
      var offset = 132;
      var current = tocItems[0];
      for (var i = 0; i < tocItems.length; i++) {
        var top = tocItems[i].heading.getBoundingClientRect().top + y;
        if (top - offset <= y) { current = tocItems[i]; } else { break; }
      }
      if (max - y < 4) current = tocItems[tocItems.length - 1];
      tocItems.forEach(function (it) {
        var on = it === current;
        it.link.classList.toggle('current', on);
        if (on) { it.link.setAttribute('aria-current', 'true'); }
        else { it.link.removeAttribute('aria-current'); }
      });
    }
    ticking = false;
  }
  function requestScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  onScroll();

  /* ---------- 移动端目录：克隆侧栏并去掉重复 id ---------- */
  var mobileBody = document.getElementById('mobile-toc-body');
  var mobileToc = document.getElementById('mobile-toc');
  var sidebar = document.querySelector('.sidebar');
  if (mobileBody && sidebar) {
    mobileBody.innerHTML = sidebar.innerHTML;
    Array.prototype.forEach.call(mobileBody.querySelectorAll('[id]'), function (el) {
      el.removeAttribute('id');
    });
    if (mobileToc) {
      mobileBody.addEventListener('click', function (e) {
        var t = e.target;
        while (t && t !== mobileBody) {
          if (t.tagName === 'A') { mobileToc.open = false; break; }
          t = t.parentNode;
        }
      });
    }
  }

  /* ---------- 点击图片放大 ---------- */
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lbInner = lightbox.querySelector('.lightbox-inner');
    var lastFocus = null;

    var openLightbox = function (fig) {
      var svg = fig.querySelector('svg');
      if (!svg || !lbInner) return;
      lbInner.innerHTML = '';
      var clone = svg.cloneNode(true);
      clone.removeAttribute('style');
      clone.setAttribute('class', 'fig-svg');
      lbInner.appendChild(clone);
      var cap = fig.querySelector('figcaption');
      if (cap) {
        var text = cap.textContent.replace(/点击放大/g, '').replace(/\s+/g, ' ').trim();
        var c = document.createElement('div');
        c.className = 'lb-cap';
        c.textContent = text;
        lbInner.appendChild(c);
      }
      lastFocus = document.activeElement;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    var closeLightbox = function () {
      if (!lightbox.classList.contains('open')) return;
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      lbInner.innerHTML = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };

    Array.prototype.forEach.call(document.querySelectorAll('.figure'), function (fig) {
      var body = fig.querySelector('.fig-body');
      if (!body) return;
      body.setAttribute('tabindex', '0');
      body.setAttribute('role', 'button');
      body.setAttribute('aria-label', '点击放大查看图片');
      body.addEventListener('click', function () { openLightbox(fig); });
      body.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          openLightbox(fig);
        }
      });
    });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLightbox();
    });
  }
})();
