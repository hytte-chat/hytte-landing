(function () {
  "use strict";

  // Nav border on scroll
  var nav = document.getElementById("nav");
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Theme toggle (dark / light)
  var toggle = document.getElementById("theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var isLight = document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("hytte-theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("hytte-theme", "light");
      }
    });
  }

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      if (!navigator.clipboard || !text) return;
      navigator.clipboard.writeText(text).then(function () {
        var orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(function () { btn.textContent = orig; }, 1600);
      });
    });
  });

  // Screenshot tour tabs
  var shotTabs = document.querySelectorAll("[data-shot]");
  var shotPanels = document.querySelectorAll("[data-panel]");
  shotTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-shot");
      shotTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      shotPanels.forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-panel") === target);
      });
    });
  });

  // Install tabs
  var installTabs = document.querySelectorAll("[data-install]");
  var installPanels = document.querySelectorAll("[data-install-panel]");
  installTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-install");
      installTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      installPanels.forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-install-panel") === target);
      });
    });
  });

  // Live GitHub star count & latest release tag (cached 10 min in sessionStorage)
  var CACHE_KEY = "hytte-gh-meta";
  function applyMeta(meta) {
    if (typeof meta.stars === "number") {
      var label = meta.stars.toLocaleString();
      document.querySelectorAll(".star-count").forEach(function (el) {
        el.textContent = label;
        el.hidden = false;
      });
    }
    if (meta.tag) {
      document.querySelectorAll(".release-tag").forEach(function (el) {
        el.textContent = meta.tag + " ·";
        el.hidden = false;
      });
    }
  }
  try {
    var cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    if (cached && Date.now() - cached.ts < 600000) {
      applyMeta(cached);
    } else {
      Promise.all([
        fetch("https://api.github.com/repos/hytte-chat/hytte").then(function (r) { return r.ok ? r.json() : null; }),
        fetch("https://api.github.com/repos/hytte-chat/hytte/releases/latest").then(function (r) {
          if (r.ok) return r.json();
          return fetch("https://api.github.com/repos/hytte-chat/hytte/releases?per_page=1")
            .then(function (r2) { return r2.ok ? r2.json() : null; })
            .then(function (list) { return Array.isArray(list) && list[0] ? list[0] : null; });
        }),
      ]).then(function (res) {
        var meta = {
          ts: Date.now(),
          stars: res[0] && typeof res[0].stargazers_count === "number" ? res[0].stargazers_count : null,
          tag: res[1] && res[1].tag_name ? res[1].tag_name : "",
        };
        if (meta.stars !== null || meta.tag) {
          try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(meta)); } catch (_) {}
          applyMeta(meta);
        }
      }).catch(function () {});
    }
  } catch (_) {}
})();
