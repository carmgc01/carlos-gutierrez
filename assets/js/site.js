/* ============================================================
   Carlos Mario Gutiérrez Castro — interacciones del sitio
   Sin dependencias. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;

  /* ---------- Año actual ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Encabezado al hacer scroll ---------- */
  var header = doc.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Menú móvil ---------- */
  var toggle = doc.querySelector(".menu-toggle");
  var nav = doc.getElementById("main-nav");
  if (toggle && nav) {
    var closeMenu = function () {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      var label = toggle.querySelector(".sr-only");
      if (label) label.textContent = "Abrir menú";
    };
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
      var label = toggle.querySelector(".sr-only");
      if (label) label.textContent = open ? "Abrir menú" : "Cerrar menú";
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
    doc.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeMenu();
    });
  }

  /* ---------- Aparición al hacer scroll ---------- */
  var reveals = doc.querySelectorAll(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      reveals.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      reveals.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }
  }

  /* ---------- Blog: progreso de lectura y tabla de contenido ---------- */
  var progress = doc.querySelector(".reading-progress");
  var posts = Array.prototype.slice.call(doc.querySelectorAll(".post[id]"));
  var tocLinks = Array.prototype.slice.call(
    doc.querySelectorAll(".blog-toc a[href^='#']")
  );

  var updateProgress = function () {
    if (!progress) return;
    var height = doc.documentElement.scrollHeight - window.innerHeight;
    var value = height > 0 ? (window.scrollY / height) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, value)) + "%";
  };

  if (progress) {
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  if (posts.length && tocLinks.length && "IntersectionObserver" in window) {
    var setActive = function (id) {
      tocLinks.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };
    var postObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-12% 0px -70% 0px", threshold: 0 }
    );
    posts.forEach(function (post) {
      postObserver.observe(post);
    });
  }

  /* ---------- Enlaces internos suaves (si el navegador no lo hace) ---------- */
  doc.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = doc.querySelector(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start"
      });
      if (history.replaceState) history.replaceState(null, "", id);
    });
  });
})();
