import { initThemeToggle } from "./modules/theme-toggle.js";
import {
  initAnimations,
  initMagneticEffect,
} from "./modules/animations.js";
import { initMobileNav } from "./modules/mobile-nav.js";
import { initTypingEffect } from "./modules/typing-effect.js";
import { initPortfolio } from "./modules/portfolio-loader.js";
import { initParticlesJS } from "./modules/particles-loader.js";
import { initGtagAnalytics } from "./modules/analytics.js";
import { initScrollSpy } from "./modules/scroll-spy.js";
import { initWhatsAppBuilder } from "./modules/whatsapp-builder.js";
import { initFloatingWhatsApp } from "./modules/floating-whatsapp.js";

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initAnimations();
  initMagneticEffect();
  initMobileNav();
  initTypingEffect();
  initPortfolio();
  initParticlesJS();
  initGtagAnalytics();
  initScrollSpy();
  initWhatsAppBuilder();
  initFloatingWhatsApp();
});
