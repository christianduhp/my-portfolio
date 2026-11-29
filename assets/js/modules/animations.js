export function initAnimations() {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const setupAOS = () => {
    if (typeof window.AOS === "undefined") return false;

    AOS.init({
      duration: 600,
      once: true,
      offset: 40,
      disable: prefersReducedMotion,
    });

    window.addEventListener("load", () => {
      AOS.refresh();
    });
    return true;
  };

  if (!setupAOS()) {
    window.addEventListener("load", setupAOS, { once: true });
  }
}

export function initMagneticEffect() {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (isTouch || prefersReducedMotion) return;

  const magneticElements = document.querySelectorAll(".magnetic");

  magneticElements.forEach((elem) => {
    elem.addEventListener("mousemove", function (e) {
      const position = elem.getBoundingClientRect();
      const x = e.clientX - position.left - position.width / 2;
      const y = e.clientY - position.top - position.height / 2;

      elem.style.transform = `translate(${x * 0.14}px, ${y * 0.2}px)`;
      elem.style.transition = `transform 0.14s ease`;
    });

    elem.addEventListener("mouseout", function () {
      elem.style.transform = `translate(0px, 0px)`;
      elem.style.transition = `transform 0.3s ease`;
    });
  });
}
