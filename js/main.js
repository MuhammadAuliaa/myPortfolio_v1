(function () {
  var root = document.documentElement;
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.getElementById("theme-toggle").addEventListener("click", function () {
    var dark = root.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
  });

  // On the home page the header avatar only appears once the hero avatar scrolls away
  var homeLink = document.getElementById("home-link");
  if (document.body.dataset.page === "home") {
    var syncHome = function () { homeLink.classList.toggle("is-hidden", window.scrollY < 140); };
    window.addEventListener("scroll", syncHome, { passive: true });
    syncHome();
  }

  function initFades() {
    var fades = document.querySelectorAll(".fade");
    if ("IntersectionObserver" in window && !reduceMotion) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
        });
      }, { threshold: 0.1 });
      fades.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i, 4) * 70 + "ms";
        io.observe(el);
      });
    } else {
      fades.forEach(function (el) { el.classList.add("in"); });
    }
  }

  // Photo strip (home only): drag to scroll, tap to toggle the caption
  function initStrip() {
    var strip = document.getElementById("strip");
    if (!strip) return;
    var photos = strip.querySelectorAll(".photo");
    var down = false, moved = false, startX = 0, startScroll = 0;

    function center() { strip.scrollLeft = (strip.scrollWidth - strip.clientWidth) / 2; }
    center();
    window.addEventListener("load", center);

    strip.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      down = true; moved = false; startX = e.clientX; startScroll = strip.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; strip.classList.add("dragging"); }
      strip.scrollLeft = startScroll - dx;
    });
    window.addEventListener("pointerup", function () { down = false; strip.classList.remove("dragging"); });
    photos.forEach(function (p) {
      p.addEventListener("click", function () {
        if (moved) { moved = false; return; }
        var on = p.getAttribute("aria-pressed") === "true";
        photos.forEach(function (o) {
          o.setAttribute("aria-pressed", "false");
          o.setAttribute("aria-label", "Show photo details: " + o.dataset.fileName +
            (o.dataset.photoCaption ? ". " + o.dataset.photoCaption : ""));
        });
        if (!on) {
          p.setAttribute("aria-pressed", "true");
          p.setAttribute("aria-label", "Hide photo details: " + p.dataset.fileName +
            (p.dataset.photoCaption ? ". " + p.dataset.photoCaption : ""));
        }
      });
    });
  }

  window.Site.ready.then(function () { initFades(); initStrip(); }, function () {});
})();
