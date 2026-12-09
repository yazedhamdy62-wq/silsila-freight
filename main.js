/* ============================================================
   Silsila — Freight Group
   Vanilla JS. No dependencies.
   Scroll-driven hero parallax, route drawing, reveals, counters.
   ============================================================ */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------------------------------------------------------
     Boot: reveal the hero headline
     --------------------------------------------------------- */
  window.addEventListener('load', function () {
    document.body.classList.add('is-ready');
  });
  // Fallback in case load already fired
  if (document.readyState === 'complete') document.body.classList.add('is-ready');

  /* ---------------------------------------------------------
     Ticker: duplicate the track so the loop is seamless
     --------------------------------------------------------- */
  var ticker = document.getElementById('tickerTrack');
  if (ticker) ticker.innerHTML += ticker.innerHTML;

  /* ---------------------------------------------------------
     Mobile menu
     --------------------------------------------------------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var menuClose = document.getElementById('menuClose');

  function openMenu() {
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
  }
  function closeMenu() {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
  }
  if (burger) burger.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  document.querySelectorAll('[data-menu-link]').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu();
  });

  /* ---------------------------------------------------------
     Reveal on enter
     --------------------------------------------------------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  var rowEls = document.querySelectorAll('.row');
  var cardEls = document.querySelectorAll('.card');

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i, 4) * 70) + 'ms';
      io.observe(el);
    });
    rowEls.forEach(function (el, i) {
      el.style.transitionDelay = (i * 80) + 'ms';
      io.observe(el);
    });
    cardEls.forEach(function (el, i) {
      el.style.transitionDelay = (i * 90) + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
    rowEls.forEach(function (el) { el.classList.add('in'); });
    cardEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------------------------------------------------
     Counters
     --------------------------------------------------------- */
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    var decimals = parseInt(el.dataset.decimals || '0', 10);
    var suffix = el.dataset.suffix || '';
    var dur = 1500;
    var start = null;

    if (reduceMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }

    function step(ts) {
      if (start === null) start = ts;
      var p = clamp((ts - start) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------------------------------------------------------
     Route drawing
     --------------------------------------------------------- */
  var trackSection = document.querySelector('.track');
  var map = document.querySelector('.track__map');
  var path = document.getElementById('routePath');
  var dot = document.getElementById('routeDot');
  var stopEls = document.querySelectorAll('#stops li');
  var pathLength = 0;

  if (path) {
    pathLength = path.getTotalLength();
    path.style.strokeDasharray = pathLength;
    path.style.strokeDashoffset = pathLength;
  }

  function placeStops() {
    if (!path || !map) return;
    if (window.matchMedia('(max-width: 860px)').matches) {
      stopEls.forEach(function (li) { li.style.left = ""; li.style.top = ""; });
      return;
    }
    var total = pathLength;
    var n = stopEls.length;
    var box = path.ownerSVGElement.viewBox.baseVal;
    stopEls.forEach(function (li, i) {
      var pt = path.getPointAtLength(total * (i / (n - 1)));
      li.style.left = (pt.x / box.width * 100) + '%';
      li.style.top = (pt.y / box.height * 100) + '%';
      li.classList.toggle('is-first', i === 0);
      li.classList.toggle('is-last', i === n - 1);
    });
  }

  function trackProgress() {
    if (!trackSection) return 1;
    var rect = trackSection.getBoundingClientRect();
    var total = trackSection.offsetHeight - window.innerHeight;
    if (total > 120) {
      return clamp(-rect.top / total, 0, 1);
    }
    // Short (mobile) layout: drive it from the map's own position instead
    var m = map.getBoundingClientRect();
    return clamp((window.innerHeight * 0.92 - m.top) / (window.innerHeight * 0.7), 0, 1);
  }

  function drawRoute(p) {
    if (map) map.style.setProperty('--route-progress', String(p));
    if (!path || !pathLength) return;
    path.style.strokeDashoffset = pathLength * (1 - p);
    var pt = path.getPointAtLength(pathLength * p);
    dot.setAttribute('cx', pt.x);
    dot.setAttribute('cy', pt.y);
    var n = stopEls.length;
    stopEls.forEach(function (li, i) {
      li.classList.toggle('on', p >= (i / (n - 1)) - 0.02);
    });
  }

  /* ---------------------------------------------------------
     Parallax helpers
     --------------------------------------------------------- */
  var heroImg = document.getElementById('heroImg');
  var heroBody = document.querySelector('.hero__body');
  var bandImg = document.getElementById('bandImg');
  var bandSection = document.querySelector('.band');
  var featImg = document.getElementById('featImg');
  var featSection = document.querySelector('.features');
  var progressBar = document.getElementById('progressBar');
  var nav = document.getElementById('nav');

  function parallax(el, section, strength, extra) {
    if (!el || !section) return;
    var rect = section.getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
    var offset = (rect.top) * strength;
    el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)' + (extra || '');
  }

  /* ---------------------------------------------------------
     One scroll handler, rAF throttled
     --------------------------------------------------------- */
  var ticking = false;

  function onFrame() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop;

    // progress bar
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.width = (docH > 0 ? (y / docH) * 100 : 0) + '%';

    // nav
    if (nav) nav.classList.toggle('is-stuck', y > 40);

    if (reduceMotion) return;

    // hero
    if (heroImg) {
      var hp = clamp(y / window.innerHeight, 0, 1);
      heroImg.style.transform = 'translate3d(0,' + (y * 0.16).toFixed(2) + 'px,0) scale(' + (1.04 + hp * 0.07).toFixed(3) + ')';
    }
    if (heroBody) {
      var bp = clamp(y / window.innerHeight, 0, 1);
      heroBody.style.transform = 'translate3d(0,' + (-y * 0.05).toFixed(2) + 'px,0)';
      heroBody.style.opacity = String(clamp(1 - bp * 0.85, 0, 1));
    }

    // route
    drawRoute(trackProgress());

    // bands
    parallax(bandImg, bandSection, -0.12, ' scale(1.06)');
    parallax(featImg, featSection, -0.08, ' scale(1.05)');
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onFrame);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    placeStops();
    onScroll();
  });

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */
  placeStops();
  drawRoute(0);
  onFrame();

  // Kick the hero copy in just after load for a staggered entrance
  setTimeout(function () {
    document.querySelectorAll('.hero [data-reveal]').forEach(function (el, i) {
      setTimeout(function () { el.classList.add('in'); }, i * 120);
    });
  }, 250);

})();
