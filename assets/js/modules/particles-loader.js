export function initParticlesJS() {
  const container = document.getElementById("particles-js");
  if (!container) return;

  const motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  const renderParticles = () => {
    if (typeof window.particlesJS === "undefined") return false;

    const reduceMotion = motionQuery ? motionQuery.matches : false;
    const isMobile = window.innerWidth < 768;
    const isLight =
      document.documentElement.getAttribute("data-theme") === "light";

    if (window.pJSDom && window.pJSDom.length > 0) {
      window.pJSDom.forEach((instance) => {
        if (
          instance &&
          instance.pJS &&
          instance.pJS.fn &&
          instance.pJS.fn.vendors
        ) {
          instance.pJS.fn.vendors.destroypJS();
        }
      });
      window.pJSDom = [];
    }

    const particleColor = isLight ? "#1d5fd6" : "#6ba1ff";

    window.particlesJS("particles-js", {
      particles: {
        number: {
          value: reduceMotion ? 55 : isMobile ? 30 : 65,
          density: {
            enable: true,
            value_area: 850,
          },
        },

        color: {
          value: particleColor,
        },

        shape: {
          type: "circle",
        },

        opacity: {
          value: isLight ? 0.85 : 0.8,
          random: true,
          anim: {
            enable: true,
            speed: 0.5,
            opacity_min: 0.3,
            sync: false,
          },
        },

        size: {
          value: 2.5,
          random: true,
          anim: {
            enable: true,
            speed: 1,
            size_min: 1,
            sync: false,
          },
        },

        line_linked: {
          enable: true,
          distance: isMobile ? 145 : 180,
          color: particleColor,
          opacity: isLight ? 0.24 : 0.3,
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
          attract: {
            enable: false,
          },
        },
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: {
            enable: false,
          },
          onclick: {
            enable: false,
          },
          resize: true,
        },
      },
      retina_detect: true,
    });

    return true;
  };

  if (!renderParticles()) {
    window.addEventListener("load", renderParticles, { once: true });
  }

  window.addEventListener("themechange", () => {
    renderParticles();
  });

  if (motionQuery && typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", () => {
      renderParticles();
    });
  }
}
