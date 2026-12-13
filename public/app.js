/* 主题切换 · 移动端导航 · 本节目录高亮 */
(function () {
  'use strict';

  var root = document.documentElement;
  var KEY = 'guitar-theme';

  /* ---------------------------------------------------------- 主题切换 */
  var toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var current = root.dataset.theme;
      var prefersDark =
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      // auto 时按「当前实际呈现」的反面切换
      var next;
      if (current === 'dark') next = 'light';
      else if (current === 'light') next = 'dark';
      else next = prefersDark ? 'light' : 'dark';

      root.dataset.theme = next;
      try {
        localStorage.setItem(KEY, next);
      } catch (e) {
        /* 隐私模式下忽略 */
      }
    });
  }

  /* ------------------------------------------------------ 移动端导航 */
  var navBtn = document.getElementById('nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (navBtn && mobileNav) {
    navBtn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      navBtn.setAttribute('aria-expanded', String(open));
      mobileNav.hidden = !open;
    });
  }

  /* --------------------------------- 小节目录滚动高亮（顶部 + 侧边栏） */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll('.toc a[href^="#"], .side-sub a[href^="#"]')
  );
  if (tocLinks.length && 'IntersectionObserver' in window) {
    // 同一个小节可能同时出现在顶部目录和侧边栏，所以一个 id 对应多个链接
    var map = {};
    var targets = [];
    tocLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      if (!el) return;
      if (!map[id]) {
        map[id] = [];
        targets.push(el);
      }
      map[id].push(a);
    });

    var activeId = null;
    var setActive = function (id) {
      if (id === activeId) return;
      if (activeId && map[activeId]) {
        map[activeId].forEach(function (a) {
          a.removeAttribute('aria-current');
        });
      }
      activeId = id;
      if (map[id]) {
        map[id].forEach(function (a) {
          a.setAttribute('aria-current', 'true');
        });
      }
    };

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 }
    );
    targets.forEach(function (t) {
      io.observe(t);
    });
  }
})();
