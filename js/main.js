/* STANDARD DONUTS FC 採用サイト - interactions
   IntersectionObserverが動かない環境でも確実に発火するよう、
   スクロール位置(getBoundingClientRect)ベースで出現判定を行う。 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* header shadow */
  var header = document.querySelector(".header");
  var onScrollHeader = function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  /* reveal on scroll (rectベース判定)
     ビューポート高が取得できない特殊環境では演出を無効化し、
     コンテンツが非表示のままになる事故を防ぐ */
  var healthyViewport = (window.innerHeight || document.documentElement.clientHeight) > 0;
  var revealEls = [];
  if (!reduceMotion && healthyViewport) {
    document.documentElement.classList.add("js-anim");
    revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  }

  /* 埋め込みブラウザ等でinnerHeightが0を返す環境向けフォールバック */
  var viewportH = function () {
    return window.innerHeight || document.documentElement.clientHeight || 800;
  };

  var checkReveal = function () {
    if (!revealEls.length) return;
    var vh = viewportH();
    revealEls = revealEls.filter(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92 && rect.bottom > 0) {
        el.classList.add("is-visible");
        return false;
      }
      return true;
    });
  };

  /* count-up for stats */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  var fmt = function (n) { return n.toLocaleString("ja-JP"); };
  var runCounter = function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduceMotion || !window.requestAnimationFrame) {
      el.textContent = fmt(target);
      return;
    }
    var start = null;
    var dur = 900;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    /* rAFが動かない環境でも最終値を保証する */
    setTimeout(function () { el.textContent = fmt(target); }, dur + 250);
  };
  var checkCounters = function () {
    if (!counters.length) return;
    var vh = viewportH();
    counters = counters.filter(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.95 && rect.bottom > 0) {
        runCounter(el);
        return false;
      }
      return true;
    });
  };

  /* fixed cta bar: ヒーロー通過後に表示、応募セクション付近では隠す */
  var ctabar = document.getElementById("ctabar");
  var hero = document.querySelector(".hero");
  var entry = document.getElementById("entry");
  var updateBar = function () {
    if (!ctabar || !hero) return;
    var past = window.scrollY > hero.offsetHeight * 0.7;
    var nearEntry = false;
    if (entry) {
      var r = entry.getBoundingClientRect();
      nearEntry = r.top < viewportH() && r.bottom > 0;
    }
    ctabar.classList.toggle("is-shown", past && !nearEntry);
  };

  /* 1本のスクロールハンドラに集約(時間ベースのスロットリング) */
  var run = function () {
    onScrollHeader();
    checkReveal();
    checkCounters();
    updateBar();
  };
  var last = 0;
  var trailing = null;
  var onScroll = function () {
    var now = Date.now();
    if (now - last < 80) {
      clearTimeout(trailing);
      trailing = setTimeout(run, 100);
      return;
    }
    last = now;
    run();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  run();
  /* フォント読込などでレイアウトが動いた後にもう一度 */
  window.addEventListener("load", run);
  /* scrollイベントが取りこぼされる環境への保険 */
  setInterval(run, 600);

  /* ticker: シームレスループ用に複製 */
  var track = document.getElementById("tickerTrack");
  if (track && track.children.length === 1) {
    track.appendChild(track.children[0].cloneNode(true));
  }

  /* jobs tabs */
  var tabs = document.querySelectorAll(".jobs__tab");
  var panels = document.querySelectorAll(".jobs__panel");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      panels.forEach(function (p) { p.hidden = p.id !== tab.getAttribute("aria-controls"); });
    });
  });
})();
