const WA_PHONE = "5511975674377";

export function buildWhatsAppUrl(segment, challenge) {
  const cleanSegment = (segment || "").trim();
  const cleanChallenge = (challenge || "").trim();

  let message =
    "Olá, Christian! Encontrei seu site e gostaria de entender como posso organizar e automatizar processos na minha empresa.";

  if (cleanSegment && cleanChallenge) {
    message = `Olá, Christian! Encontrei seu site e gostaria de entender como posso automatizar processos na minha empresa. Meu segmento é ${cleanSegment} e hoje tenho dificuldades com ${cleanChallenge}.`;
  } else if (cleanSegment) {
    message = `Olá, Christian! Encontrei seu site e gostaria de entender como posso automatizar processos na minha empresa (segmento: ${cleanSegment}).`;
  } else if (cleanChallenge) {
    message = `Olá, Christian! Encontrei seu site e gostaria de entender como posso automatizar processos na minha empresa. Hoje tenho dificuldades com ${cleanChallenge}.`;
  }

  return `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(message)}`;
}

export function initWhatsAppBuilder() {
  const form = document.getElementById("wa-context-form");
  if (!form) return;

  const segmentInput = document.getElementById("wa-segment");
  const challengeInput = document.getElementById("wa-challenge");
  const submitLink = document.getElementById("wa-dynamic-link");

  const updateLink = () => {
    if (!submitLink) return;
    submitLink.href = buildWhatsAppUrl(
      segmentInput ? segmentInput.value : "",
      challengeInput ? challengeInput.value : ""
    );
  };

  if (segmentInput) segmentInput.addEventListener("input", updateLink);
  if (challengeInput) challengeInput.addEventListener("input", updateLink);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const url = buildWhatsAppUrl(
      segmentInput ? segmentInput.value : "",
      challengeInput ? challengeInput.value : ""
    );
    window.open(url, "_blank", "noopener,noreferrer");
  });

  updateLink();
}
