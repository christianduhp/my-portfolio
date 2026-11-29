export function initTypingEffect() {
  const typingElement = document.querySelector(".typing");
  if (!typingElement) return;

  const strings = [
    "Leitura automática de PDFs, XML de NF-e e extratos bancários",
    "Painéis de controle financeiro, cobranças e fluxo de caixa",
    "Integração entre planilhas, sistemas internos e WhatsApp",
    "Menos digitação manual e mais controle sobre a operação",
  ];

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion) {
    typingElement.textContent = strings[0];
    return;
  }

  const setupTyped = () => {
    if (typeof window.Typed === "undefined") return false;

    new window.Typed(".typing", {
      strings,
      typeSpeed: 40,
      backSpeed: 22,
      backDelay: 2800,
      loop: true,
    });
    return true;
  };

  if (!setupTyped()) {
    window.addEventListener("load", setupTyped, { once: true });
  }
}
