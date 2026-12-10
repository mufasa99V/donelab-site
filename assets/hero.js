/* Done Lab hero engine.
   The generated mesh is a plate; each plate has one feature point (ribbon tip, crest, summit)
   given as a fraction of its width and height. DL.mount() scales and places the plate so that
   point lands exactly on a target the page computes from its own grid. The signed line is
   always drawn in code, never baked into the image.
   Motion: the line draws once on load; on scroll the plate scales about its anchor (so the
   anchor never moves) and the copy fades. Nothing moves for prefers-reduced-motion. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DL = (window.DL = {});

  DL.content = function (hero) {
    var wrap = hero.querySelector(".hero-inner .wrap");
    var r = wrap.getBoundingClientRect(), hr = hero.getBoundingClientRect(), cs = getComputedStyle(wrap);
    var left = r.left - hr.left + parseFloat(cs.paddingLeft);
    var right = r.right - hr.left - parseFloat(cs.paddingRight);
    return { left: left, right: right, width: right - left, top: r.top - hr.top };
  };
  DL.rel = function (hero, el) {
    var r = el.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    return { left: r.left - hr.left, right: r.right - hr.left, top: r.top - hr.top, bottom: r.bottom - hr.top, width: r.width, height: r.height };
  };

  /* Smallest scale that covers the hero with the feature point on (tx, ty). */
  DL.fit = function (plate, p, hero, tx, ty, zoom) {
    var vw = hero.clientWidth, vh = hero.clientHeight, ar = p.w / p.h;
    var cover = p.cover || "tblr"; /* sides the plate must reach; empty sides fade into --bg */
    var need = [p.minH ? p.minH * vh : 0];
    if (cover.indexOf("t") > -1) need.push(ty / p.fy);
    if (cover.indexOf("b") > -1) need.push((vh - ty) / (1 - p.fy));
    if (cover.indexOf("l") > -1) need.push(tx / (p.fx * ar));
    if (cover.indexOf("r") > -1) need.push((vw - tx) / ((1 - p.fx) * ar));
    var H = Math.max.apply(null, need);
    H *= zoom || 1;
    var W = H * ar;
    plate.style.width = W + "px";
    plate.style.height = H + "px";
    plate.style.left = tx - p.fx * W + "px";
    plate.style.top = ty - p.fy * H + "px";
    plate.style.transformOrigin = p.fx * W + "px " + p.fy * H + "px";
    plate.dataset.scale = (H / p.h).toFixed(3);
  };

  DL.mount = function (opts) {
    var hero = document.querySelector(".hero");
    var plate = hero.querySelector(".plate");
    var inner = hero.querySelector(".hero-inner");

    function layout() {
      var t = opts.layout(hero);
      var p = {}, k;
      for (k in opts.plate) p[k] = opts.plate[k];
      if (t.cover) p.cover = t.cover;
      if (t.minH != null) p.minH = t.minH;
      DL.fit(plate, p, hero, t.tx, t.ty, t.zoom);
    }
    function ready() { plate.classList.add("is-ready"); layout(); }
    if (plate.complete && plate.naturalWidth) ready(); else plate.addEventListener("load", ready);

    window.addEventListener("resize", layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    layout();

    requestAnimationFrame(function () {
      requestAnimationFrame(function () { document.body.classList.add("is-signed"); });
    });

    if (!reduce) {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var p = Math.min(1, Math.max(0, window.scrollY / hero.clientHeight));
          plate.style.transform = "scale(" + (1 + p * 0.08).toFixed(4) + ")";
          inner.style.opacity = (1 - p * 0.7).toFixed(3);
          ticking = false;
        });
      }, { passive: true });
    }
  };

  /* Grid overlay on G, mobile menu. */
  document.addEventListener("DOMContentLoaded", function () {
    var g = document.createElement("div");
    g.className = "grid-overlay";
    g.innerHTML = '<div class="wrap">' + new Array(13).join("<div></div>") + "</div>";
    document.body.appendChild(g);
    document.addEventListener("keydown", function (e) {
      if ((e.key === "g" || e.key === "G") && !e.metaKey && !e.ctrlKey) document.body.classList.toggle("show-grid");
    });
    var nav = document.querySelector(".nav"), btn = document.querySelector(".menu");
    if (btn) btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
})();
