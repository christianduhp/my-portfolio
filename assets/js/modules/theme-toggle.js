const STORAGE_KEY = "co-portfolio-theme";

export function getPreferredTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return "light"; // Default to light theme if no preference is saved
}

function updateLogosForTheme(theme) {
  const folder = theme === "light" ? "light-bg" : "dark-bg";
  const suffix = theme === "light" ? "dark" : "light";

  document.querySelectorAll("img[data-logo-variant]").forEach((img) => {
    const variant = img.dataset.logoVariant;
    if (!variant) return;
    // Note: light-bg full file in repo is named logo-full-dark.svg (or logo-full-dark.svg if renamed)
    const fileName =
      theme === "light" && variant === "full" && img.dataset.lightFullFile
        ? img.dataset.lightFullFile
        : `logo-${variant}-${suffix}.svg`;
    img.src = `assets/images/${folder}/${fileName}`;
  });

  const favicon = document.querySelector('link[rel="icon"]');
  if (favicon) {
    favicon.href = `assets/images/${folder}/logo-icon-${suffix}.svg`;
  }
}

export function applyTheme(theme) {
  const normalized = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", normalized);
  updateLogosForTheme(normalized);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    const icon = btn.querySelector("i");
    const isLight = normalized === "light";
    btn.setAttribute(
      "aria-label",
      isLight ? "Ativar modo escuro" : "Ativar modo claro"
    );
    btn.setAttribute(
      "title",
      isLight ? "Ativar modo escuro" : "Ativar modo claro"
    );
    if (icon) {
      icon.className = isLight ? "fas fa-moon" : "fas fa-sun";
    }
  });

  window.dispatchEvent(
    new CustomEvent("themechange", { detail: { theme: normalized } })
  );
}

export function initThemeToggle() {
  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current =
        document.documentElement.getAttribute("data-theme") === "light"
          ? "light"
          : "dark";
      const next = current === "light" ? "dark" : "light";
      localStorage.setItem(STORAGE_KEY, next);
      applyTheme(next);
    });
  });
}
