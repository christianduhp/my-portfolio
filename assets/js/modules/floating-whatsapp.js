export function initFloatingWhatsApp() {
  const floatBtn = document.querySelector(".whatsapp-float");
  if (!floatBtn) return;

  const heroActions = document.querySelector(".hero-actions");
  const contactSection = document.getElementById("contact");
  let contactInView = false;

  const updateVisibility = () => {
    if (contactInView) {
      floatBtn.classList.remove("is-visible");
      return;
    }

    if (heroActions) {
      const rect = heroActions.getBoundingClientRect();
      const passedHero = rect.bottom < 70;
      floatBtn.classList.toggle("is-visible", passedHero);
    } else {
      floatBtn.classList.toggle("is-visible", window.scrollY > 220);
    }
  };

  if (contactSection && "IntersectionObserver" in window) {
    const contactObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          contactInView = entry.isIntersecting;
          updateVisibility();
        });
      },
      { threshold: 0.15 }
    );
    contactObserver.observe(contactSection);
  }

  window.addEventListener("scroll", updateVisibility, { passive: true });
  window.addEventListener("resize", updateVisibility, { passive: true });
  updateVisibility();
}