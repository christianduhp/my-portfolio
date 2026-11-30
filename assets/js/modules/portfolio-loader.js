const WA_PHONE = "5511975674377";
function getFallbackImage() {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  return isLight ? "assets/images/light-bg/logo-name-dark.svg" : "assets/images/dark-bg/logo-name-light.svg";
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
  },

  state: {
    projects: [],
    activeFilter: "all",
  },

  utils: {
    async fetchProjects() {
      try {
        const response = await fetch(
          `assets/data/projects.json?v=${new Date().getTime()}`,
        );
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
          { once: true },
        );
      });
    },
  },

  templates: {
    createFeaturedCaseCard(project) {
      const id = sanitizeId(project.id);
      const title = escapeHtml(project.title);
      const subtitle = escapeHtml(project.subtitle);
      const categoryLabel = escapeHtml(
        project.categoryLabel || "Solução Empresarial",
      );
      const thumb = escapeHtml(sanitizeAssetPath(project.thumbnailImage));
      const problemText = escapeHtml(
        project.problem || project.challenge || "",
      );
      const solutionText = escapeHtml(project.solution || "");
      const resultText = escapeHtml(
        project.practicalResult ||
          "Mais agilidade operacional, redução de retrabalho manual e centralização das informações.",
      );
      const waHref = escapeHtml(
        PortfolioApp.utils.buildProjectWaLink(project.title),
      );

      return `
        <article class="case-study-card glass-effect" data-aos="fade-up">
          <a href="projeto-template.html?id=${id}" class="case-study-media" aria-label="Ver detalhes do caso ${title}">
            <span class="case-study-badge">${categoryLabel}</span>
            <img src="${thumb}" data-fallback="${getFallbackImage()}" alt="Tela do sistema ${title}" loading="lazy">
          </a>
          <div class="case-study-body">
            <h3>${title}</h3>
            <p class="case-study-subtitle">${subtitle}</p>
            <div class="psr-blocks">
              <div class="psr-item problem">
                <span class="psr-label">Problema</span>
                <p>${problemText}</p>
              </div>
              <div class="psr-item solution">
                <span class="psr-label">Solução</span>
                <p>${solutionText}</p>
              </div>
              <div class="psr-item result">
                <span class="psr-label">Resultado Prático</span>
                <p>${resultText}</p>
              </div>
            </div>
            <div class="case-study-footer">
              <a href="projeto-template.html?id=${id}" class="case-study-link">
                Ver detalhes e telas <i class="fas fa-arrow-right"></i>
              </a>
              <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="cta-button secondary case-study-wa-btn">
                <i class="fab fa-whatsapp"></i> Quero algo similar
              </a>
            </div>
          </div>
        </article>`;
    },

    createProjectCard(project) {
      const id = sanitizeId(project.id);
      const title = escapeHtml(project.title);
      const subtitle = escapeHtml(project.subtitle);
      const category = escapeHtml(project.category || "outros");
      const categoryLabel = escapeHtml(project.categoryLabel || "Projeto");
      const thumb = escapeHtml(sanitizeAssetPath(project.thumbnailImage));

      return `
        <a href="projeto-template.html?id=${id}" class="project-card" data-id="${id}" data-category="${category}">
          <div class="project-card-image">
            <span class="project-card-category">${categoryLabel}</span>
            <img src="${thumb}" data-fallback="${getFallbackImage()}" alt="Prévia de ${title}" loading="lazy">
          </div>
          <div class="project-info">
            <div>
              <h3>${title}</h3>
              <p>${subtitle}</p>
            </div>
            <span class="project-card-cta">Ver estudo de caso <i class="fas fa-arrow-right"></i></span>
          </div>
        </a>`;
    },

    createSingleProjectPage(project, prevProject, nextProject) {
      const title = escapeHtml(project.title);
      const subtitle = escapeHtml(project.subtitle);
      const categoryLabel = escapeHtml(
        project.categoryLabel || "Estudo de Caso",
      );
      const heroImage = escapeHtml(sanitizeAssetPath(project.heroImage));
      const problemText = escapeHtml(
        project.problem || project.challenge || "",
      );
      const solutionText = escapeHtml(project.solution || "");
      const resultText = escapeHtml(
        project.practicalResult ||
          "Mais agilidade operacional, redução de retrabalho manual e centralização das informações.",
      );
      const clientText = escapeHtml(project.client || "");
      const roleText = escapeHtml(project.myRole || "");
      const prevId = sanitizeId(prevProject.id);
      const prevTitle = escapeHtml(prevProject.title);
      const nextId = sanitizeId(nextProject.id);
      const nextTitle = escapeHtml(nextProject.title);
      const waHref = escapeHtml(
        PortfolioApp.utils.buildProjectWaLink(project.title),
      );
      const safeLiveLink = sanitizeExternalUrl(project.liveLink);

      let deliverablesHtml = "";
      if (
        Array.isArray(project.deliverables) &&
        project.deliverables.length > 0
      ) {
        deliverablesHtml = `
          <div class="case-detail-card glass-effect">
            <h2><i class="fas fa-check-circle" style="color: var(--primary-hover);"></i> O que foi implementado</h2>
            <ul class="deliverables-list">
              ${project.deliverables
                .map((item) => `<li>${escapeHtml(item)}</li>`)
                .join("")}
            </ul>
          </div>`;
      }

      let galleryHtml = "";
      if (
        Array.isArray(project.galleryImages) &&
        project.galleryImages.length > 0
      ) {
        galleryHtml = `
          <section class="project-gallery" data-aos="fade-up">
            <h2>Telas e Demonstração Visual</h2>
            <p>Clique em qualquer imagem para ampliar a visualização.</p>
            <div class="masonry-gallery">
              ${project.galleryImages
                .map((img, idx) => {
                  const safeImg = escapeHtml(sanitizeAssetPath(img));
                  return `
                  <a href="${safeImg}" class="gallery-item">
                    <img src="${safeImg}" data-fallback="${getFallbackImage()}" alt="Captura de tela ${idx + 1} - ${title}" loading="lazy">
                  </a>`;
                })
                .join("")}
            </div>
          </section>`;
      }

      const techTagsHtml = Array.isArray(project.technologies)
        ? project.technologies
            .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
            .join("")
        : "";

      return `
        <section class="project-hero">
          <div class="project-header-nav">
            <a href="projeto-template.html?id=${prevId}" class="header-nav-link prev" aria-label="Caso anterior: ${prevTitle}">
              <i class="fas fa-arrow-left"></i><span>${prevTitle}</span>
            </a>
            <div class="project-title-container">
              <span class="section-eyebrow">${categoryLabel}</span>
              <h1>${title}</h1>
              <p>${subtitle}</p>
            </div>
            <a href="projeto-template.html?id=${nextId}" class="header-nav-link next" aria-label="Próximo caso: ${nextTitle}">
              <i class="fas fa-arrow-right"></i><span>${nextTitle}</span>
            </a>
          </div>
          <div class="project-hero-image-wrap">
            <img src="${heroImage}" data-fallback="${getFallbackImage()}" alt="Visão principal - ${title}">
          </div>
        </section>

        <div class="project-details">
          <div class="project-description">
            <div class="case-detail-card glass-effect psr-detail problem">
              <h2><i class="fas fa-exclamation-circle"></i> O Problema</h2>
              <p>${problemText}</p>
            </div>
            <div class="case-detail-card glass-effect psr-detail solution">
              <h2><i class="fas fa-cogs"></i> A Solução Desenvolvida</h2>
              <p>${solutionText}</p>
            </div>
            <div class="case-detail-card glass-effect psr-detail result">
              <h2><i class="fas fa-chart-line"></i> Resultado Prático</h2>
              <p>${resultText}</p>
            </div>
            ${deliverablesHtml}
          </div>

          <aside class="project-meta">
            <h3>Resumo da Solução</h3>
            <div class="meta-item">
              <strong><i class="fas fa-building"></i> Contexto</strong>
              <span>${clientText}</span>
            </div>
            <div class="meta-item">
              <strong><i class="fas fa-user-check"></i> Escopo de Atuação</strong>
              <span>${roleText}</span>
            </div>
            <div class="meta-item">
              <strong><i class="fas fa-layer-group"></i> Base Tecnológica</strong>
              <div class="tech-tags">
                ${techTagsHtml}
              </div>
            </div>
            <div class="meta-item" style="margin-top: 1.75rem; display: flex; flex-direction: column; gap: 0.75rem;">
              <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="cta-button whatsapp-primary" style="width: 100%;">
                <i class="fab fa-whatsapp"></i> Solicitar solução parecida
              </a>
              <a href="projetos.html" class="cta-button secondary" style="width: 100%;">
                <i class="fas fa-th-large"></i> Ver todos os casos
              </a>
              ${
                safeLiveLink
                  ? `<a href="${escapeHtml(safeLiveLink)}" target="_blank" rel="noopener noreferrer" class="cta-button secondary" style="width: 100%;">
                      <i class="fas fa-external-link-alt"></i> Acessar demonstração
                    </a>`
                  : ""
              }
            </div>
          </aside>
        </div>

        ${galleryHtml}

        <section class="project-cta-box glass-effect" style="margin-left: auto; margin-right: auto;">
          <h2>Sua empresa enfrenta um gargalo parecido?</h2>
          <p>Converse diretamente comigo pelo WhatsApp para avaliarmos como automatizar ou estruturar essa rotina na sua operação.</p>
          <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="cta-button whatsapp-primary">
            <i class="fab fa-whatsapp"></i> Conversar no WhatsApp
          </a>
        </section>`;
    },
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
        .map((p) => PortfolioApp.templates.createFeaturedCaseCard(p))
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
          .map((p) => PortfolioApp.templates.createProjectCard(p))
          .join("");
        PortfolioApp.utils.attachImageFallbacks(grid);
      };

      renderFiltered("all");

      if (PortfolioApp.elements.filterButtons) {
        PortfolioApp.elements.filterButtons.forEach((btn) => {
          btn.addEventListener("click", () => {
            PortfolioApp.elements.filterButtons.forEach((b) =>
              b.classList.remove("active"),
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

      document.title = `${project.title} | Christian Oliveira - Soluções para Empresas`;
      content.innerHTML = PortfolioApp.templates.createSingleProjectPage(
        project,
        prevProject,
        nextProject,
      );
      PortfolioApp.utils.attachImageFallbacks(content);

      if (
        typeof window.SimpleLightbox !== "undefined" &&
        document.querySelectorAll(".masonry-gallery a").length > 0
      ) {
        new window.SimpleLightbox(".masonry-gallery a", {
          captions: false,
        });
      }
    },
  },

  async init() {
    this.state.projects = await this.utils.fetchProjects();
    this.pageLoaders.homepage();
    this.pageLoaders.allProjects();
    this.pageLoaders.singleProject();

    if (typeof window.AOS !== "undefined") {
      AOS.refreshHard();
    }
  },
};

export function initPortfolio() {
  PortfolioApp.init();
}
