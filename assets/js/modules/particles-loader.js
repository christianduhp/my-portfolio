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

    // Limpa instância anterior caso haja atualização de preferência de movimento
    if (window.pJSDom && window.pJSDom.length > 0) {
      window.pJSDom.forEach((instance) => {
        if (instance && instance.pJS && instance.pJS.fn && instance.pJS.fn.vendors) {
          instance.pJS.fn.vendors.destroypJS();
        }
      });
      window.pJSDom = [];
    }

    window.particlesJS("particles-js", {
      particles: {
        number: {
          value: reduceMotion ? 50 : isMobile ? 20 : 34,
          density: {
            enable: true,
            value_area: 1100,
          },
        },
        color: {
          value: "#6ba1ff",
        },
        shape: {
          type: "circle",
        },
        opacity: {
          value: reduceMotion ? 0.5 : 0.8,
          random: true,
          anim: {
            enable: false,
          },
        },
        size: {
          value: reduceMotion ? 1.5 : 2.2,
          random: true,
          anim: {
            enable: false,
          },
        },
        line_linked: {
          enable: true,
          distance: isMobile ? 130 : 155,
          color: "#6ba1ff",
          opacity: reduceMotion ? 0.12 : 0.17,
          width: 1,
        },
        move: {
          enable: !reduceMotion,
          speed: 0.75,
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

  if (motionQuery && typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", () => {
      renderParticles();
    });
  }
}
