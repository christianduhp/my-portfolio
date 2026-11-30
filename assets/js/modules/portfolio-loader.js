const WA_PHONE = "5511975674377";

function getFallbackImage() {
  const isLight =
    document.documentElement.getAttribute("data-theme") === "light";
  return isLight
    ? "assets/images/light-bg/logo-name-dark.svg"
    : "assets/images/dark-bg/logo-name-light.svg";
}

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeAssetPath(path) {
  if (typeof path !== "string") return getFallbackImage();
  const trimmed = path.trim();
  if (/^assets\/[a-zA-Z0-9_./-]+$/.test(trimmed) && !trimmed.includes("..")) {
    return trimmed;
  }
  return getFallbackImage();
}

function sanitizeExternalUrl(url) {
  if (typeof url !== "string") return null;
  try {
    const parsed = new URL(url.trim(), window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeId(id) {
  if (typeof id !== "string") return "";
  return id.replace(/[^a-zA-Z0-9_-]/g, "");
}

const PortfolioApp = {
  elements: {
    homepageGrid: document.getElementById("projects-grid-homepage"),
    allProjectsGrid: document.getElementById("projects-grid-all"),
    caseStudyContent: document.getElementById("case-study-content"),
    filterButtons: document.querySelectorAll(".filter-btn"),
    showcaseTabs: document.querySelectorAll(".showcase-tab"),
    showcaseImg: document.getElementById("hero-showcase-img"),
    showcaseUrl: document.getElementById("hero-showcase-url"),
    showcaseSummary: document.getElementById("hero-showcase-summary"),
    showcaseLink: document.getElementById("hero-showcase-link"),
  },

  state: {
    projects: [],
  },

  utils: {
    async fetchProjects() {
      try {
        const response = await fetch("assets/data/projects.json");
        if (!response.ok) throw new Error("Erro ao carregar casos de uso.");
        const data = await response.json();
        return Array.isArray(data) ? data : [];
      } catch (error) {
        console.error(error);
        return [];
      }
    },

    buildProjectWaLink(projectTitle) {
      const safeTitle = String(projectTitle || "").trim();
      const msg = `Olá, Christian! Encontrei seu site, vi o caso "${safeTitle}" e gostaria de entender como posso aplicar uma solução parecida na minha empresa.`;
      return `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`;
    },

    attachImageFallbacks(root) {
      if (!root) return;
      root.querySelectorAll("img[data-fallback]").forEach((img) => {
        img.addEventListener(
          "error",
          () => {
            if (img.dataset.fallbackApplied) return;
            img.dataset.fallbackApplied = "true";
            img.src = img.dataset.fallback || getFallbackImage();
            img.classList.add("is-fallback-image");
          },
          { once: true }
        );
      });
    },

    detectPortraitScreens(root) {
      if (!root) return;
      root.querySelectorAll(".screen-shot img").forEach((img) => {
        const applyOrientation = () => {
          if (img.naturalHeight > img.naturalWidth * 1.15) {
            const parent = img.closest(".screen-shot");
            if (parent) parent.classList.add("is-portrait");
          }
        };
        if (img.complete && img.naturalWidth > 0) {
          applyOrientation();
        } else {
          img.addEventListener("load", applyOrientation, { once: true });
        }
      });
    },
  },

  templates: {
    createDeviceFrame(imgSrc, altText, urlLabel, loadingMode = "lazy") {
      return `
        <div class="device-frame">
          <div class="device-chrome" aria-hidden="true">
            <div class="device-dots">
              <span></span><span></span><span></span>
            </div>
            <span class="device-url">${escapeHtml(urlLabel)}</span>
          </div>
          <div class="device-screen">
            <img src="${escapeHtml(imgSrc)}" data-fallback="${getFallbackImage()}" alt="${escapeHtml(altText)}" loading="${loadingMode}">
          </div>
        </div>`;
    },

    createFeaturedCaseRow(project, index) {
      const id = sanitizeId(project.id);
      const title = escapeHtml(project.title);
      const subtitle = escapeHtml(project.subtitle);
      const categoryLabel = escapeHtml(
        project.categoryLabel || "Solução Empresarial"
      );
      const thumb = sanitizeAssetPath(project.thumbnailImage);
      const problemText = escapeHtml(project.problem || "");
      const outcomeText = escapeHtml(
        project.practicalResult || project.solution || ""
      );
      const reversedClass = index % 2 === 1 ? " is-reversed" : "";
      const frameHtml = PortfolioApp.templates.createDeviceFrame(
        thumb,
        `Interface do sistema ${project.title}`,
        project.title,
        "lazy"
      );

      return `
        <article class="case-row${reversedClass}" data-aos="fade-up">
          <a href="projeto-template.html?id=${id}" class="case-row-media" aria-label="Explorar estudo de caso: ${title}">
            ${frameHtml}
          </a>
          <div class="case-row-copy">
            <span class="case-row-kicker">${categoryLabel}</span>
            <h3 class="case-row-title">${title}</h3>
            <p class="case-row-subtitle">${subtitle}</p>
            <dl class="case-facts">
              <div class="case-fact">
                <dt>Gargalo resolvido</dt>
                <dd>${problemText}</dd>
              </div>
              <div class="case-fact is-outcome">
                <dt>Impacto na rotina</dt>
                <dd>${outcomeText}</dd>
              </div>
            </dl>
            <a href="projeto-template.html?id=${id}" class="text-link">
              Explorar estudo de caso <i class="fas fa-arrow-right" aria-hidden="true"></i>
            </a>
          </div>
        </article>`;
    },

    createCatalogCard(project) {
      const id = sanitizeId(project.id);
      const title = escapeHtml(project.title);
      const subtitle = escapeHtml(project.subtitle);
      const category = escapeHtml(project.category || "outros");
      const categoryLabel = escapeHtml(project.categoryLabel || "Projeto");
      const thumb = sanitizeAssetPath(project.thumbnailImage);
      const frameHtml = PortfolioApp.templates.createDeviceFrame(
        thumb,
        `Prévia de ${project.title}`,
        project.categoryLabel || project.title,
        "lazy"
      );

      return `
        <a href="projeto-template.html?id=${id}" class="catalog-card" data-id="${id}" data-category="${category}">
          ${frameHtml}
          <div class="catalog-card-body">
            <span class="catalog-card-meta">${categoryLabel}</span>
            <h3>${title}</h3>
            <p>${subtitle}</p>
            <span class="text-link">Ver estudo de caso <i class="fas fa-arrow-right" aria-hidden="true"></i></span>
          </div>
        </a>`;
    },

    createSingleProjectPage(project, prevProject, nextProject) {
      const title = escapeHtml(project.title);
      const subtitle = escapeHtml(project.subtitle);
      const categoryLabel = escapeHtml(
        project.categoryLabel || "Estudo de Caso"
      );
      const heroImage = sanitizeAssetPath(project.heroImage);
      const problemText = escapeHtml(project.problem || "");
      const solutionText = escapeHtml(project.solution || "");
      const resultText = escapeHtml(project.practicalResult || "");
      const clientText = escapeHtml(project.client || "");
      const roleText = escapeHtml(project.myRole || "");
      const prevId = sanitizeId(prevProject.id);
      const prevTitle = escapeHtml(prevProject.title);
      const nextId = sanitizeId(nextProject.id);
      const nextTitle = escapeHtml(nextProject.title);
      const waHref = escapeHtml(
        PortfolioApp.utils.buildProjectWaLink(project.title)
      );
      const safeLiveLink = sanitizeExternalUrl(project.liveLink);

      const heroFrame = PortfolioApp.templates.createDeviceFrame(
        heroImage,
        `Tela principal — ${project.title}`,
        project.title,
        "eager"
      );

      let deliverablesHtml = "";
      if (
        Array.isArray(project.deliverables) &&
        project.deliverables.length > 0
      ) {
        deliverablesHtml = `
          <ul class="deliverables-clean">
            ${project.deliverables
              .map((item) => `<li>${escapeHtml(item)}</li>`)
              .join("")}
          </ul>`;
      }

      let galleryHtml = "";
      if (
        Array.isArray(project.galleryImages) &&
        project.galleryImages.length > 0
      ) {
        galleryHtml = `
          <section class="case-gallery-section">
            <div class="container">
              <div class="case-gallery-header">
                <h2>Telas do Sistema</h2>
                <p>Toque em qualquer captura para ampliar em tela cheia.</p>
              </div>
              <div class="screens-grid">
                ${project.galleryImages
                  .map((img, idx) => {
                    const safeImg = escapeHtml(sanitizeAssetPath(img));
                    return `
                    <a href="${safeImg}" class="screen-shot">
                      <img src="${safeImg}" data-fallback="${getFallbackImage()}" alt="Tela ${idx + 1} — ${title}" loading="lazy">
                    </a>`;
                  })
                  .join("")}
              </div>
            </div>
          </section>`;
      }

      const techTagsHtml = Array.isArray(project.technologies)
        ? project.technologies
            .map((tech) => `<span class="spec-tag">${escapeHtml(tech)}</span>`)
            .join("")
        : "";

      return `
        <section class="case-hero">
          <div class="container">
            <div class="case-topbar">
              <a href="projetos.html" class="case-back">
                <i class="fas fa-arrow-left" aria-hidden="true"></i> Todos os casos
              </a>
              <div class="case-pager">
                <a href="projeto-template.html?id=${prevId}" class="case-pager-btn" title="Caso anterior: ${prevTitle}">
                  <i class="fas fa-chevron-left" aria-hidden="true"></i> Anterior
                </a>
                <a href="projeto-template.html?id=${nextId}" class="case-pager-btn" title="Próximo caso: ${nextTitle}">
                  Próximo <i class="fas fa-chevron-right" aria-hidden="true"></i>
                </a>
              </div>
            </div>

            <div class="case-header-block">
              <span class="eyebrow">${categoryLabel}</span>
              <h1>${title}</h1>
              <p>${subtitle}</p>
              ${
                safeLiveLink
                  ? `<div class="case-header-actions">
                      <a href="${escapeHtml(safeLiveLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
                        <i class="fas fa-external-link-alt" aria-hidden="true"></i> Acessar demonstração
                      </a>
                    </div>`
                  : ""
              }
            </div>

            <div class="case-hero-stage">
              ${heroFrame}
            </div>
          </div>
        </section>

        <section class="case-body-section">
          <div class="container">
            <div class="case-body-grid">
              <div class="case-narrative">
                <div class="narrative-block">
                  <h2>O Desafio Operacional</h2>
                  <p>${problemText}</p>
                </div>

                <div class="narrative-block">
                  <h2>A Solução Estruturada</h2>
                  <p>${solutionText}</p>
                  ${deliverablesHtml}
                </div>

                <div class="narrative-block is-highlight">
                  <h2>Impacto na Rotina</h2>
                  <p>${resultText}</p>
                </div>
              </div>

              <aside class="case-specs" aria-label="Resumo técnico do projeto">
                <dl class="spec-row">
                  <dt>Contexto</dt>
                  <dd>${clientText}</dd>
                </dl>
                <dl class="spec-row">
                  <dt>Atuação</dt>
                  <dd>${roleText}</dd>
                </dl>
                <dl class="spec-row">
                  <dt>Base Tecnológica</dt>
                  <dd class="spec-tags">${techTagsHtml}</dd>
                </dl>
              </aside>
            </div>
          </div>
        </section>

        ${galleryHtml}

        <section class="case-closing-cta">
          <div class="container">
            <h2>Sua operação enfrenta um gargalo parecido?</h2>
            <p>Converse diretamente comigo pelo WhatsApp para avaliarmos como estruturar essa rotina na sua empresa.</p>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
              <i class="fab fa-whatsapp" aria-hidden="true"></i> Conversar sobre uma solução parecida
            </a>
          </div>
        </section>`;
    },
  },

  initHeroShowcase() {
    const tabs = PortfolioApp.elements.showcaseTabs;
    const imgEl = PortfolioApp.elements.showcaseImg;
    if (!tabs || tabs.length === 0 || !imgEl) return;

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const targetId = sanitizeId(tab.dataset.projectId);
        const project = PortfolioApp.state.projects.find(
          (p) => p.id === targetId
        );
        if (!project) return;

        tabs.forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");

        imgEl.src = sanitizeAssetPath(project.thumbnailImage);
        imgEl.alt = `Tela do sistema ${project.title}`;

        if (PortfolioApp.elements.showcaseUrl) {
          PortfolioApp.elements.showcaseUrl.textContent = project.title;
        }
        if (PortfolioApp.elements.showcaseSummary) {
          PortfolioApp.elements.showcaseSummary.textContent =
            project.practicalResult || project.subtitle;
        }
        if (PortfolioApp.elements.showcaseLink) {
          PortfolioApp.elements.showcaseLink.href = `projeto-template.html?id=${sanitizeId(
            project.id
          )}`;
        }
      });
    });
  },

  pageLoaders: {
    homepage() {
      const container = PortfolioApp.elements.homepageGrid;
      if (!container) return;

      const featured = PortfolioApp.state.projects.filter((p) => p.featured);
      const listToRender =
        featured.length > 0
          ? featured
          : PortfolioApp.state.projects.slice(0, 3);

      container.innerHTML = listToRender
        .map((p, idx) => PortfolioApp.templates.createFeaturedCaseRow(p, idx))
        .join("");
      PortfolioApp.utils.attachImageFallbacks(container);
    },

    allProjects() {
      const grid = PortfolioApp.elements.allProjectsGrid;
      if (!grid) return;

      const renderFiltered = (filter) => {
        const items =
          filter === "all"
            ? PortfolioApp.state.projects
            : PortfolioApp.state.projects.filter((p) => p.category === filter);

        if (items.length === 0) {
          grid.innerHTML = `<p class="projects-empty-state">Nenhum projeto encontrado nesta categoria no momento.</p>`;
          return;
        }

        grid.innerHTML = items
          .map((p) => PortfolioApp.templates.createCatalogCard(p))
          .join("");
        PortfolioApp.utils.attachImageFallbacks(grid);
      };

      renderFiltered("all");

      if (PortfolioApp.elements.filterButtons) {
        PortfolioApp.elements.filterButtons.forEach((btn) => {
          btn.addEventListener("click", () => {
            PortfolioApp.elements.filterButtons.forEach((b) =>
              b.classList.remove("active")
            );
            btn.classList.add("active");
            renderFiltered(btn.dataset.filter || "all");
          });
        });
      }
    },

    singleProject() {
      const content = PortfolioApp.elements.caseStudyContent;
      if (!content) return;

      const params = new URLSearchParams(window.location.search);
      const projectId = sanitizeId(params.get("id"));
      const projects = PortfolioApp.state.projects;

      if (projects.length === 0) return;

      let currentIndex = projects.findIndex((p) => p.id === projectId);
      if (currentIndex === -1) currentIndex = 0;

      const project = projects[currentIndex];
      const prevProject =
        projects[(currentIndex - 1 + projects.length) % projects.length];
      const nextProject = projects[(currentIndex + 1) % projects.length];

      document.title = `${project.title} | Christian Oliveira — Sistemas e Automação`;
      content.innerHTML = PortfolioApp.templates.createSingleProjectPage(
        project,
        prevProject,
        nextProject
      );
      PortfolioApp.utils.attachImageFallbacks(content);
      PortfolioApp.utils.detectPortraitScreens(content);

      if (
        typeof window.SimpleLightbox !== "undefined" &&
        document.querySelectorAll(".screens-grid a").length > 0
      ) {
        new window.SimpleLightbox(".screens-grid a", {
          captions: false,
        });
      }
    },
  },

  async init() {
    this.state.projects = await this.utils.fetchProjects();
    this.initHeroShowcase();
    this.pageLoaders.homepage();
    this.pageLoaders.allProjects();
    this.pageLoaders.singleProject();

    if (typeof window.AOS !== "undefined") {
      window.AOS.refreshHard();
    }
  },
};

export function initPortfolio() {
  PortfolioApp.init();
}