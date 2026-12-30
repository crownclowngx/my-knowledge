(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'my-knowledge-theme';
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
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  var links = Array.from(document.querySelectorAll('.contents a'));
  if (!links.length) return;
  var sections = links.map(function (link) {
    return document.getElementById(link.hash.slice(1));
  });
  var active;
  function highlightSection() {
    var position = 0;
    var atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    sections.forEach(function (section, index) {
      if (section.getBoundingClientRect().top <= 110 || atEnd) position = index;
    });
    if (active === links[position]) return;
    if (active) active.removeAttribute('aria-current');
    active = links[position];
    active.setAttribute('aria-current', 'location');
  }
  window.addEventListener('scroll', highlightSection, { passive: true });
  window.addEventListener('resize', highlightSection);
  highlightSection();
})();
