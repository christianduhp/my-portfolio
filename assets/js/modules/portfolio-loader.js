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
          { once: true },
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

    // Adicione dentro de PortfolioApp.utils:
    initShowcaseInteractions() {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const canHover = window.matchMedia(
        "(hover: hover) and (pointer: fine)",
      ).matches;

      // 1. Spotlight sutil seguindo o cursor no card do Portal RH
      if (!reducedMotion && canHover) {
        document.querySelectorAll(".flagship-stage").forEach((stage) => {
          let rafId = null;
          stage.addEventListener("pointermove", (e) => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
              const rect = stage.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              stage.style.setProperty("--mouse-x", `${x.toFixed(1)}%`);
              stage.style.setProperty("--mouse-y", `${y.toFixed(1)}%`);
              rafId = null;
            });
          });
        });
      }

      // 2. Progresso interativo nas 3 etapas do fluxo da Central de Automação
      const flowSteps = Array.from(document.querySelectorAll(".ca-flow-step"));
      flowSteps.forEach((step, idx) => {
        step.addEventListener("mouseenter", () => {
          flowSteps.forEach((s, i) => {
            s.classList.toggle("is-active", i === idx);
            s.classList.toggle("is-passed", i < idx);
          });
        });
        step.addEventListener("mouseleave", () => {
          flowSteps.forEach((s) =>
            s.classList.remove("is-active", "is-passed"),
          );
        });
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

    createPortalRhShowcase(project) {
      const id = sanitizeId(project.id);
      const title = escapeHtml(project.title);
      const desktopThumb = sanitizeAssetPath(project.thumbnailImage);
      const mobilePrimary = sanitizeAssetPath(
        "assets/images/projects/portal-rh-2.webp",
      );
      const mobileSecondary = sanitizeAssetPath(
        "assets/images/projects/portal-rh-1.webp",
      );
      const desktopFrame = PortfolioApp.templates.createDeviceFrame(
        desktopThumb,
        `Painel administrativo do ${project.title}`,
        "Portal RH · Visão Administrativa & Colaborador",
        "lazy",
      );

      return `
        <article class="flagship-stage" data-aos="fade-up">
        <div class="rh-ambient-aura" aria-hidden="true"></div>
          <div class="flagship-head">
            <div class="flagship-head-copy">
              <span class="product-kicker">Plataforma Interna · Leitura de PDF &amp; E-mail</span>
              <h3 class="product-title">${title}</h3>
              <p class="product-benefit">
                Centralize holerites, folhas de ponto, férias e comunicados em um único portal web e mobile, eliminando entregas manuais e dúvidas recorrentes da equipe.
              </p>
            </div>
            <div class="flagship-cta">
              <a href="projeto-template.html?id=${id}" class="btn btn-ghost flagship-btn">
                Conhecer o projeto <i class="fas fa-arrow-right" aria-hidden="true"></i>
              </a>
            </div>
          </div>

          <a href="projeto-template.html?id=${id}" class="hr-stage-media" aria-label="Explorar detalhes do ${title}">
            <div class="hr-desktop-layer">
              ${desktopFrame}
            </div>
            <div class="hr-phones-cluster" aria-hidden="true">
              <div class="hr-phone-unit is-primary">
                <img src="${escapeHtml(mobilePrimary)}" data-fallback="${getFallbackImage()}" alt="Consulta de recibos mobile — ${title}" loading="lazy">
              </div>
              <div class="hr-phone-unit is-secondary">
                <img src="${escapeHtml(mobileSecondary)}" data-fallback="${getFallbackImage()}" alt="Acesso mobile — ${title}" loading="lazy">
              </div>
            </div>
          </a>

          <div class="hr-architecture-dock" aria-label="Automações e módulos do Portal RH">
            <div class="hr-dock-header">
              <span class="flow-pulse" aria-hidden="true"></span>
              <span>Automação documental &amp; módulos integrados</span>
            </div>

            <!-- Camada 1: Motores Principais de Automação -->
            <div class="hr-automation-highlights">
              <div class="hr-auto-card">
                <div class="hr-auto-icon is-pdf" aria-hidden="true">
                  <i class="fas fa-file-pdf"></i>
                </div>
                <div class="hr-auto-copy">
                  <strong>Leitura Automática de PDF</strong>
                  <span>Separa e vincula holerites e espelhos de ponto por colaborador sem triagem manual</span>
                </div>
              </div>

              <div class="hr-auto-card">
                <div class="hr-auto-icon is-email" aria-hidden="true">
                  <i class="fas fa-envelope-open-text"></i>
                </div>
                <div class="hr-auto-copy">
                  <strong>Integração com E-mail</strong>
                  <span>Notifica colaboradores e dispara comprovantes automaticamente a cada fechamento</span>
                </div>
              </div>
            </div>

            <!-- Camada 2: Módulos do Portal (faixa limpa sem borda de card) -->
            <div class="hr-core-modules">
              <div class="hr-core-item">
                <div class="hr-core-head">
                  <i class="fas fa-user-shield" aria-hidden="true"></i>
                  <strong>Acesso Individual</strong>
                </div>
                <span>Login autenticado por colaborador</span>
              </div>

              <div class="hr-core-item">
                <div class="hr-core-head">
                  <i class="fas fa-file-invoice" aria-hidden="true"></i>
                  <strong>Holerites &amp; Ponto</strong>
                </div>
                <span>Consulta e download por competência</span>
              </div>

              <div class="hr-core-item">
                <div class="hr-core-head">
                  <i class="fas fa-calendar-check" aria-hidden="true"></i>
                  <strong>Gestão de Férias</strong>
                </div>
                <span>Saldo, histórico e solicitações</span>
              </div>

              <div class="hr-core-item">
                <div class="hr-core-head">
                  <i class="fas fa-bullhorn" aria-hidden="true"></i>
                  <strong>Comunicação</strong>
                </div>
                <span>Mural de avisos e chamados internos</span>
              </div>
            </div>
          </div>
        </article>`;
    },

    createCentralAutomacaoShowcase(project) {
      const id = sanitizeId(project.id);
      const title = escapeHtml(project.title);
      const thumb = sanitizeAssetPath(project.thumbnailImage);
      const secondaryThumb = sanitizeAssetPath(
        "assets/images/projects/central-automacoes-4.webp",
      );
      const fallback = getFallbackImage();

      return `
        <article class="ca-showcase" aria-labelledby="ca-showcase-title">
          <div class="ca-ambient-glow" aria-hidden="true"></div>

          <!-- ÁREA A + ÁREA B: COMPOSIÇÃO ASSIMÉTRICA -->
          <div class="ca-top-grid">
            <!-- ÁREA A — HERO EDITORIAL -->
            <div class="ca-hero" data-aos="fade-up">
              <div class="ca-eyebrow">
                <span class="ca-eyebrow-dot" aria-hidden="true"></span>
                <span>Automação Operacional &amp; Documental</span>
              </div>

              <h3 id="ca-showcase-title" class="ca-title">
                Sua operação acontece.<br>
                <span class="ca-title-accent">A automação cuida do resto.</span>
              </h3>

              <p class="ca-description">
                Uma central integrada para processar documentos, organizar rotinas e conectar ferramentas. Menos tarefas manuais, mais consistência e rastreabilidade operacional.
              </p>

              <div class="ca-cta-row">
                <a href="projeto-template.html?id=${id}" class="ca-cta">
                  <span>Explorar funcionalidades</span>
                  <i class="fas fa-arrow-right" aria-hidden="true"></i>
                </a>
              </div>

              <ul class="ca-capabilities" aria-label="Capacidades reais da plataforma">
                <li class="ca-capability-item">
                  <i class="fas fa-check" aria-hidden="true"></i>
                  <span>Processamento documental</span>
                </li>
                <li class="ca-capability-item">
                  <i class="fas fa-check" aria-hidden="true"></i>
                  <span>Integrações operacionais</span>
                </li>
                <li class="ca-capability-item">
                  <i class="fas fa-check" aria-hidden="true"></i>
                  <span>Rotinas automatizadas</span>
                </li>
              </ul>
            </div>

            <!-- ÁREA B — FLOATING PRODUCT SHOWCASE -->
            <div class="ca-stage" aria-label="Interfaces reais da ${title}">
              <div class="ca-stage-glow" aria-hidden="true"></div>

              <!-- Indicador flutuante superior -->
              <div class="ca-float-badge is-top" data-aos="fade-up" data-aos-delay="220" aria-hidden="true">
                <span class="ca-status-dot"></span>
                <span>WhatsApp conectado</span>
              </div>

              <!-- Interface Principal: Visão Geral -->
              <a href="projeto-template.html?id=${id}" class="ca-device ca-device-primary" data-aos="fade-up" data-aos-delay="60" aria-label="Explorar funcionalidades da ${title}">
                <div class="ca-device-bar" aria-hidden="true">
                  <div class="ca-device-dots">
                    <span></span><span></span><span></span>
                  </div>
                  <span class="ca-device-label">Central de Automação · Visão Geral</span>
                </div>
                <div class="ca-device-screen">
                  <img
                    src="${escapeHtml(thumb)}"
                    data-fallback="${escapeHtml(fallback)}"
                    alt="Visão geral da ${title} com os módulos operacionais e documentais"
                    loading="lazy"
                  >
                </div>
              </a>

              <!-- Interface Secundária Sobreposta: Registro e Controle de Rotinas -->
              <a href="projeto-template.html?id=${id}" class="ca-device ca-device-secondary" data-aos="fade-up" data-aos-delay="180" tabindex="-1" aria-hidden="true">
                <div class="ca-device-bar">
                  <div class="ca-device-dots">
                    <span></span><span></span><span></span>
                  </div>
                  <span class="ca-device-label">Registro e controle de rotinas</span>
                </div>
                <div class="ca-device-screen">
                  <img
                    src="${escapeHtml(secondaryThumb)}"
                    data-fallback="${escapeHtml(fallback)}"
                    alt=""
                    loading="lazy"
                  >
                </div>
              </a>

              <!-- Indicador flutuante inferior -->
              <div class="ca-float-badge is-bottom" data-aos="fade-up" data-aos-delay="280" aria-hidden="true">
                <i class="fas fa-clock"></i>
                <span>Rotina agendada</span>
              </div>
            </div>
          </div>

          <!-- ÁREA C — FLUXO OPERACIONAL (3 ETAPAS CONTÍNUAS) -->
          <div class="ca-flow" data-aos="fade-up" aria-labelledby="ca-flow-title">
            <div class="ca-flow-header">
              <h4 id="ca-flow-title" class="ca-flow-title">Do trabalho manual ao fluxo integrado.</h4>
              <p class="ca-flow-subtitle">
                Uma operação conectada, da entrada dos documentos à execução das rotinas.
              </p>
            </div>

            <ol class="ca-flow-track">
              <li class="ca-flow-step" data-aos="fade-up" data-aos-delay="60">
                <div class="ca-step-head">
                  <div class="ca-step-icon" aria-hidden="true">
                    <i class="fas fa-file-invoice"></i>
                  </div>
                  <span class="ca-step-connector" aria-hidden="true"></span>
                </div>
                <span class="ca-step-num">01 · Entrada</span>
                <h5 class="ca-step-title">Entrada de dados</h5>
                <p class="ca-step-desc">
                  Documentos, planilhas e informações chegam de diferentes canais.
                </p>
                <span class="ca-step-meta">PDF · XML · DANFE · E-mail · Planilhas</span>
              </li>

              <li class="ca-flow-step" data-aos="fade-up" data-aos-delay="160">
                <div class="ca-step-head">
                  <div class="ca-step-icon" aria-hidden="true">
                    <i class="fas fa-cogs"></i>
                  </div>
                  <span class="ca-step-connector" aria-hidden="true"></span>
                </div>
                <span class="ca-step-num">02 · Processamento</span>
                <h5 class="ca-step-title">Processamento inteligente</h5>
                <p class="ca-step-desc">
                  Informações são organizadas, processadas e preparadas para as próximas etapas.
                </p>
              </li>

              <li class="ca-flow-step" data-aos="fade-up" data-aos-delay="260">
                <div class="ca-step-head">
                  <div class="ca-step-icon" aria-hidden="true">
                    <i class="fas fa-check-circle"></i>
                  </div>
                </div>
                <span class="ca-step-num">03 · Execução</span>
                <h5 class="ca-step-title">Execução integrada</h5>
                <p class="ca-step-desc">
                  Rotinas são executadas, informações são encaminhadas e operações ficam registradas.
                </p>
              </li>
            </ol>
          </div>

          <!-- ÁREA D — ECOSSISTEMA DE INTEGRAÇÕES -->
          <div class="ca-ecosystem" data-aos="fade-up">
            <span class="ca-ecosystem-title">Um ecossistema conectado.</span>

            <ul class="ca-ecosystem-strip" aria-label="Ferramentas e formatos integrados">
              <li class="ca-eco-item">
                <i class="fab fa-whatsapp" aria-hidden="true"></i>
                <span>WhatsApp</span>
              </li>
              <li class="ca-eco-sep" aria-hidden="true">·</li>
              <li class="ca-eco-item">
                <i class="fas fa-envelope" aria-hidden="true"></i>
                <span>E-mail &amp; Outlook</span>
              </li>
              <li class="ca-eco-sep" aria-hidden="true">·</li>
              <li class="ca-eco-item">
                <i class="fas fa-file-code" aria-hidden="true"></i>
                <span>PDF, XML &amp; DANFE</span>
              </li>
              <li class="ca-eco-sep" aria-hidden="true">·</li>
              <li class="ca-eco-item">
                <i class="fas fa-cloud" aria-hidden="true"></i>
                <span>OneDrive</span>
              </li>
              <li class="ca-eco-sep" aria-hidden="true">·</li>
              <li class="ca-eco-item">
                <i class="fas fa-table" aria-hidden="true"></i>
                <span>Planilhas</span>
              </li>
            </ul>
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
        "lazy",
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
        project.categoryLabel || "Estudo de Caso",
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
        PortfolioApp.utils.buildProjectWaLink(project.title),
      );
      const safeLiveLink = sanitizeExternalUrl(project.liveLink);

      const heroFrame = PortfolioApp.templates.createDeviceFrame(
        heroImage,
        `Tela principal — ${project.title}`,
        project.title,
        "eager",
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

      const integrationsHtml =
        Array.isArray(project.integrations) && project.integrations.length > 0
          ? `<dl class="spec-row">
              <dt>Integrações Conectadas</dt>
              <dd class="spec-tags">${project.integrations
                .map(
                  (item) => `<span class="spec-tag">${escapeHtml(item)}</span>`,
                )
                .join("")}</dd>
            </dl>`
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
                ${integrationsHtml}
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

  pageLoaders: {
    homepage() {
      const container = PortfolioApp.elements.homepageGrid;
      if (!container) return;

      const portalRh = PortfolioApp.state.projects.find(
        (p) => p.id === "portal-rh",
      );
      const centralAutomacoes = PortfolioApp.state.projects.find(
        (p) => p.id === "central-automacoes",
      );

      const blocks = [];
      if (portalRh) {
        blocks.push(PortfolioApp.templates.createPortalRhShowcase(portalRh));
      }
      if (centralAutomacoes) {
        blocks.push(
          PortfolioApp.templates.createCentralAutomacaoShowcase(
            centralAutomacoes,
          ),
        );
      }

      container.innerHTML = blocks.join("");
      PortfolioApp.utils.attachImageFallbacks(container);
      PortfolioApp.utils.initShowcaseInteractions();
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

      document.title = `${project.title} | Christian Oliveira — Sistemas e Automação`;
      content.innerHTML = PortfolioApp.templates.createSingleProjectPage(
        project,
        prevProject,
        nextProject,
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
