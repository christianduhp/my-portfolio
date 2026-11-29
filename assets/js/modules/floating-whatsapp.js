export function initFloatingWhatsApp() {
  const floatBtn = document.querySelector(".whatsapp-float");
  if (!floatBtn) return;

  const heroActions = document.querySelector(".hero-actions");
  const mobileQuery = window.matchMedia("(max-width: 768px)");

  const updateVisibility = () => {
    if (!mobileQuery.matches) {
      floatBtn.classList.add("is-visible");
      return;
    }

    if (heroActions) {
      const rect = heroActions.getBoundingClientRect();
      // Exibe somente após os botões principais do Hero saírem da área visível superior
      const passedHeroActions = rect.bottom < 80;
      floatBtn.classList.toggle("is-visible", passedHeroActions);
    } else {
      floatBtn.classList.toggle("is-visible", window.scrollY > 240);
    }
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  window.addEventListener("resize", updateVisibility, { passive: true });
  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", updateVisibility);
  }

  updateVisibility();
}
