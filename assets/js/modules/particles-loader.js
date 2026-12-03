export function initParticlesJS() {
  const container = document.getElementById("particles-js");
  if (!container) return;

  const motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  let lastRenderedTheme = null;

  const renderParticles = (force = false) => {
    if (typeof window.particlesJS === "undefined") return false;

    const currentTheme =
      document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark";

    if (!force && lastRenderedTheme === currentTheme) {
      return true;
    }
    lastRenderedTheme = currentTheme;

    const reduceMotion = motionQuery ? motionQuery.matches : false;
    const isMobile = window.innerWidth < 768;
    const isLight = currentTheme === "light";

    if (window.pJSDom && window.pJSDom.length > 0) {
      window.pJSDom.forEach((instance) => {
        if (instance?.pJS?.fn?.vendors) {
          instance.pJS.fn.vendors.destroypJS();
        }
      });
      window.pJSDom = [];
    }

    const particleColor = isLight ? "#1d5fd6" : "#6ba1ff";

    window.particlesJS("particles-js", {
      particles: {
        number: {
          value: reduceMotion ? 40 : isMobile ? 24 : 52,
          density: { enable: true, value_area: 900 },
        },
        color: { value: particleColor },
        shape: { type: "circle" },
        opacity: {
          value: isLight ? 0.8 : 0.75,
          random: true,
          anim: { enable: true, speed: 0.45, opacity_min: 0.3, sync: false },
        },
        size: {
          value: 2.5,
          random: true,
          anim: { enable: false },
        },
        line_linked: {
          enable: true,
          distance: isMobile ? 140 : 175,
          color: particleColor,
          opacity: isLight ? 0.22 : 0.28,
          width: 1,
        },
        move: {
          enable: !reduceMotion,
          speed: 0.35,
          direction: "none",
          random: true,
          straight: false,
          out_mode: "out",
          bounce: false,
          attract: { enable: false },
        },
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: { enable: false },
          onclick: { enable: false },
          resize: true,
        },
      },
      retina_detect: false,
    });

    return true;
  };

  const scheduleStart = () => {
    const start = () => renderParticles(true);
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(start, { timeout: 600 });
    } else {
      setTimeout(start, 120);
    }
  };

  if (document.readyState === "complete") {
    scheduleStart();
  } else {
    window.addEventListener("load", scheduleStart, { once: true });
  }

  window.addEventListener("themechange", () => renderParticles(false));

  if (motionQuery && typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", () => renderParticles(true));
  }
}
