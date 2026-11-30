export function initMobileNav() {
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.querySelectorAll(".nav-menu a");

  if (!navToggle) return;

  const syncMenuState = () => {
    document.body.classList.toggle("menu-open", navToggle.checked);
  };

  navToggle.addEventListener("change", syncMenuState);

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (navToggle.checked) {
        navToggle.checked = false;
        syncMenuState();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navToggle.checked) {
      navToggle.checked = false;
      syncMenuState();
    }
  });
}