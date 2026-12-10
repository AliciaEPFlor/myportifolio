(() => {
 /* === 1. INTRODUÇÃO E TRANSIÇÃO EM VÍDEO PARA O PORTFÓLIO === */
 const scene = document.getElementById("scene");
 const continueButton = document.querySelector(".continue");
 const introScreen = document.querySelector(".intro");
 const videoScreen = document.getElementById("videoScreen");
 const introVideo = document.getElementById("introVideo");
 const portfolioApp = document.getElementById("portfolioApp");

 let transitionStarted = false;
 let videoExitStarted = false;

 async function revealPortfolio() {
  if (videoExitStarted) return;
  videoExitStarted = true;

  // Empurra o vídeo suavemente para cima enquanto o portfólio sobe por baixo
  const videoExit = videoScreen.animate(
   [
    { transform: "translate3d(0, 0, 0)" },
    { transform: "translate3d(0, -100%, 0)" }
   ],
   {
    duration: 2800,
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    fill: "forwards"
   }
  );

  const portfolioEnter = portfolioApp.animate(
   [
    { transform: "translate3d(0, 100%, 0)" },
    { transform: "translate3d(0, 0, 0)" }
   ],
   {
    duration: 2800,
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    fill: "forwards"
   }
  );

  await Promise.all([videoExit.finished, portfolioEnter.finished]);

  // Libera o layout normal para elementos fixos (oceano, lua e navio) e rolagem
  document.body.classList.remove("is-intro-active");
  portfolioEnter.cancel();
  portfolioApp.style.transform = "";
  portfolioApp.style.willChange = "auto";
  if (scene) scene.style.display = "none";
  window.scrollTo({ top: 0, behavior: "instant" });
 }

 continueButton?.addEventListener("click", async () => {
  if (transitionStarted) return;
  transitionStarted = true;
  continueButton.disabled = true;
  scene?.classList.add("is-transitioning");

  // Etapa 1: toda a tela inicial desliza para a esquerda
  const introExit = introScreen.animate(
   [
    { transform: "translate3d(0, 0, 0)" },
    { transform: "translate3d(-100%, 0, 0)" }
   ],
   {
    duration: 2600,
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    fill: "forwards"
   }
  );

  await introExit.finished;

  // Etapa 2: o vídeo entra pela direita e inicia a reprodução
  introVideo.controls = false;
  introVideo.muted = true;
  introVideo.currentTime = 0;
  introVideo.removeAttribute("controls");

  let played = false;
  try {
   await introVideo.play();
   played = true;
  } catch (error) {
   console.warn("Não foi possível iniciar o vídeo automaticamente:", error);
  }

  const videoEnter = videoScreen.animate(
   [
    { transform: "translate3d(100%, 0, 0)" },
    { transform: "translate3d(0, 0, 0)" }
   ],
   {
    duration: 1300,
    easing: "cubic-bezier(0.22, 0.75, 0.25, 1)",
    fill: "forwards"
   }
  );

  await videoEnter.finished;

  if (!played) {
   setTimeout(revealPortfolio, 800);
  }
 });

 // Inicia a subida suave do vídeo para o portfólio quando o vídeo estiver terminando
 introVideo?.addEventListener("timeupdate", () => {
  if (!transitionStarted || videoExitStarted) return;
  if (introVideo.duration && (introVideo.duration - introVideo.currentTime) <= 0.9) {
   revealPortfolio();
  }
 });
 introVideo?.addEventListener("ended", () => {
  if (transitionStarted) revealPortfolio();
 });
 introVideo?.addEventListener("contextmenu", (event) => event.preventDefault());
 introVideo?.addEventListener("keydown", (event) => {
  event.preventDefault();
  event.stopPropagation();
 });
 introVideo?.addEventListener("pause", () => {
  if (transitionStarted && !videoExitStarted && !introVideo.ended) {
   introVideo.play().catch(() => {});
  }
 });

 /* === 2. NAVEGAÇÃO, TEMA E CÓPIA DE E-MAIL DO PORTFÓLIO === */
 const links = [...document.querySelectorAll("[data-screen-link]")];
 const screens = [...document.querySelectorAll(".screen")];
 function showScreen(id, historyUpdate = true) {
  const target = document.getElementById(id);
  if (!target || !target.classList.contains("screen")) return;
  screens.forEach(screen => {
   const active = screen === target;
   screen.classList.toggle("active", active);
   screen.setAttribute("aria-hidden", String(!active));
  });
  links.forEach(link => {
   const active = link.dataset.screenLink === id;
   link.classList.toggle("active", active);
   if (link.matches("a")) {
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
   }
  });
  if (historyUpdate) history.pushState({ screen: id }, "", `#${id}`);
  window.scrollTo({ top: 0, behavior: "instant" });
 }
 links.forEach(link => link.addEventListener("click", event => {
  event.preventDefault();
  showScreen(link.dataset.screenLink);
 }));
 window.addEventListener("popstate", () => showScreen(location.hash.slice(1) || "inicio", false));
 if (location.hash && location.hash !== "#inicio") {
  history.replaceState({ screen: "inicio" }, "", location.pathname + location.search);
 }
 showScreen("inicio", false);

 const themeBtn = document.querySelector(".sun-button");
 themeBtn?.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  themeBtn.textContent = isDark ? "☾" : "☀";
  themeBtn.setAttribute("aria-label", isDark ? "Alternar para modo claro" : "Alternar para modo escuro");
 });

 const copyEmailBtn = document.querySelector(".copy-email-btn");
 const copyFeedback = document.querySelector(".copy-feedback");
 let copyTimer = null;
 copyEmailBtn?.addEventListener("click", async () => {
  const email = copyEmailBtn.dataset.email || "aliciaelizabethpilarflor@gmail.com";
  try {
   await navigator.clipboard.writeText(email);
  } catch {
   const ta = document.createElement("textarea");
   ta.value = email;
   ta.style.position = "fixed";
   ta.style.opacity = "0";
   document.body.appendChild(ta);
   ta.select();
   document.execCommand("copy");
   ta.remove();
  }
  if (copyFeedback) {
   copyFeedback.textContent = "Email copiado!";
   copyFeedback.classList.add("visible");
   clearTimeout(copyTimer);
   copyTimer = setTimeout(() => copyFeedback.classList.remove("visible"), 2600);
  }
 });
})();
