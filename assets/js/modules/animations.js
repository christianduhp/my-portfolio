export function initAnimations() {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const setupAOS = () => {
    if (typeof window.AOS === "undefined") return false;

    window.AOS.init({
      duration: 550,
      easing: "ease-out-cubic",
      once: true,
      offset: 36,
      disable: prefersReducedMotion,
    });

    window.addEventListener("load", () => {
      window.AOS.refresh();
    });
    return true;
  };

  if (!setupAOS()) {
    window.addEventListener("load", setupAOS, { once: true });
  }
}
