// Cria uma função imediatamente invocada (IIFE) para isolar as variáveis e evitar conflitos globais
(() => {
 /* === 1. INTRODUÇÃO E TRANSIÇÃO EM VÍDEO PARA O PORTFÓLIO === */
 // Seleciona o contêiner principal da cena de abertura (introdução + vídeo)
 const scene = document.getElementById("scene");
 // Seleciona o botão circular da tela de boas-vindas
 const continueButton = document.querySelector(".continue");
 // Seleciona a camada da tela inicial
 const introScreen = document.querySelector(".intro");
 // Seleciona a seção onde o vídeo de transição é exibido
 const videoScreen = document.getElementById("videoScreen");
 // Seleciona o elemento <video>
 const introVideo = document.getElementById("introVideo");
 // Seleciona o contêiner principal do portfólio pirata
 const portfolioApp = document.getElementById("portfolioApp");

 // Flag que impede disparar a transição inicial mais de uma vez
 let transitionStarted = false;
 // Flag que impede executar a saída do vídeo duas vezes
 let videoExitStarted = false;

 // Função assíncrona que desliza o vídeo para cima e revela o portfólio por baixo
 async function revealPortfolio() {
  // Se a saída do vídeo já começou, interrompe a execução
  if (videoExitStarted) return;
  // Marca que a saída do vídeo foi iniciada
  videoExitStarted = true;

  // Anima o vídeo subindo para fora do topo da tela em 2,8 segundos
  const videoExit = videoScreen.animate(
   [
    { transform: "translate3d(0, 0, 0)" }, // Posição inicial: centro da tela
    { transform: "translate3d(0, -100%, 0)" } // Posição final: 100% acima da tela
   ],
   {
    duration: 2800, // Duração de 2800ms
    easing: "cubic-bezier(0.65, 0, 0.35, 1)", // Curva suave de aceleração e desaceleração
    fill: "forwards" // Mantém a posição final ao terminar
   }
  );

  // Anima o portfólio subindo logo abaixo do vídeo até ocupar toda a tela
  const portfolioEnter = portfolioApp.animate(
   [
    { transform: "translate3d(0, 100%, 0)" }, // Posição inicial: 100% abaixo da tela
    { transform: "translate3d(0, 0, 0)" } // Posição final: encaixado no topo
   ],
   {
    duration: 2800, // Mesma duração de 2800ms para sincronizar os movimentos
    easing: "cubic-bezier(0.65, 0, 0.35, 1)", // Mesma curva suave
    fill: "forwards" // Mantém o estado final
   }
  );

  // Aguarda ambas as animações terminarem completamente
  await Promise.all([videoExit.finished, portfolioEnter.finished]);

  // Remove a classe que travava a rolagem e mantinha o portfólio fixo
  document.body.classList.remove("is-intro-active");
  // Cancela a animação da Web Animations API para liberar o contexto de empilhamento (fixed)
  portfolioEnter.cancel();
  // Limpa qualquer propriedade transform residual no contêiner do portfólio
  portfolioApp.style.transform = "";
  // Restaura o comportamento padrão de renderização
  portfolioApp.style.willChange = "auto";
  // Oculta a cena de introdução e vídeo da tela
  if (scene) scene.style.display = "none";
  // Garante que a visualização comece no topo da página
  window.scrollTo({ top: 0, behavior: "instant" });
 }

 // Escuta o clique no botão de continuar da tela inicial
 continueButton?.addEventListener("click", async () => {
  // Ignora cliques repetidos caso a transição já tenha começado
  if (transitionStarted) return;
  // Marca a transição como iniciada
  transitionStarted = true;
  // Desabilita o botão
  continueButton.disabled = true;
  // Adiciona classe de estado na cena
  scene?.classList.add("is-transitioning");

  // Etapa 1: desliza toda a tela inicial para fora pela esquerda
  const introExit = introScreen.animate(
   [
    { transform: "translate3d(0, 0, 0)" }, // Posição inicial: visível
    { transform: "translate3d(-100%, 0, 0)" } // Posição final: fora à esquerda
   ],
   {
    duration: 2600, // Duração de 2,6 segundos
    easing: "cubic-bezier(0.65, 0, 0.35, 1)", // Movimento suave
    fill: "forwards" // Permanece fora da tela
   }
  );

  // Aguarda a saída completa da tela inicial
  await introExit.finished;

  // Etapa 2: configura o vídeo sem controles, mudo e reiniciado no segundo 0
  introVideo.controls = false;
  introVideo.muted = true;
  introVideo.currentTime = 0;
  introVideo.removeAttribute("controls");

  // Indica se o navegador permitiu iniciar o vídeo automaticamente
  let played = false;
  try {
   // Tenta iniciar a reprodução do vídeo
   await introVideo.play();
   // Marca como reproduzido com sucesso
   played = true;
  } catch (error) {
   // Registra aviso no console caso o navegador bloqueie o autoplay
   console.warn("Não foi possível iniciar o vídeo automaticamente:", error);
  }

  // Anima o vídeo deslizando da direita para o centro da tela
  const videoEnter = videoScreen.animate(
   [
    { transform: "translate3d(100%, 0, 0)" }, // Posição inicial: fora à direita
    { transform: "translate3d(0, 0, 0)" } // Posição final: centralizado
   ],
   {
    duration: 1300, // Duração de 1,3 segundo
    easing: "cubic-bezier(0.22, 0.75, 0.25, 1)", // Entrada rápida e suave
    fill: "forwards" // Mantém na tela
   }
  );

  // Aguarda o vídeo terminar de entrar
  await videoEnter.finished;

  // Se o vídeo não pôde tocar (ex: economia de dados), revela o portfólio após 0,8s
  if (!played) {
   setTimeout(revealPortfolio, 800);
  }
 });

 // Monitora o progresso do tempo do vídeo para iniciar a transição final 0,9s antes de acabar
 introVideo?.addEventListener("timeupdate", () => {
  if (!transitionStarted || videoExitStarted) return;
  if (introVideo.duration && (introVideo.duration - introVideo.currentTime) <= 0.9) {
   revealPortfolio();
  }
 });
 // Garante que ao finalizar o vídeo o portfólio seja revelado
 introVideo?.addEventListener("ended", () => {
  if (transitionStarted) revealPortfolio();
 });
 // Bloqueia o menu do botão direito do mouse sobre o vídeo
 introVideo?.addEventListener("contextmenu", (event) => event.preventDefault());
 // Bloqueia atalhos de teclado sobre o vídeo
 introVideo?.addEventListener("keydown", (event) => {
  event.preventDefault();
  event.stopPropagation();
 });
 // Retoma o vídeo automaticamente caso pause antes do fim
 introVideo?.addEventListener("pause", () => {
  if (transitionStarted && !videoExitStarted && !introVideo.ended) {
   introVideo.play().catch(() => {});
  }
 });

 /* === 2. NAVEGAÇÃO, TEMA, CÓPIA DE E-MAIL E IMPRESSÃO === */
 // Coleta todos os links de navegação com atributo data-screen-link
 const links = [...document.querySelectorAll("[data-screen-link]")];
 // Coleta todas as abas (.screen) do portfólio
 const screens = [...document.querySelectorAll(".screen")];
 // Função que alterna entre as abas sem recarregar a página (SPA)
 function showScreen(id, historyUpdate = true) {
  // Busca a seção correspondente ao ID solicitado
  const target = document.getElementById(id);
  // Aborta se a seção não existir
  if (!target || !target.classList.contains("screen")) return;
  // Ativa apenas a aba escolhida e oculta as demais
  screens.forEach(screen => {
   const active = screen === target;
   screen.classList.toggle("active", active);
   screen.setAttribute("aria-hidden", String(!active));
  });
  // Destaca o botão correspondente no menu superior
  links.forEach(link => {
   const active = link.dataset.screenLink === id;
   link.classList.toggle("active", active);
   if (link.matches("a")) {
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
   }
  });
  // Atualiza a hash da URL no histórico do navegador
  if (historyUpdate) history.pushState({ screen: id }, "", `#${id}`);
  // Rola instantaneamente para o topo da nova aba
  window.scrollTo({ top: 0, behavior: "instant" });
 }
 // Adiciona evento de clique em cada link do menu
 links.forEach(link => link.addEventListener("click", event => {
  event.preventDefault();
  showScreen(link.dataset.screenLink);
 }));
 // Permite navegar usando os botões Voltar/Avançar do navegador
 window.addEventListener("popstate", () => showScreen(location.hash.slice(1) || "inicio", false));
 // Ao recarregar a página, limpa hashes antigas para abrir sempre na aba "inicio"
 if (location.hash && location.hash !== "#inicio") {
  history.replaceState({ screen: "inicio" }, "", location.pathname + location.search);
 }
 // Inicializa o portfólio na aba "inicio"
 showScreen("inicio", false);

 // Seleciona o botão de alternância de tema (Lua / Sol)
 const themeBtn = document.querySelector(".sun-button");
 // Alterna a classe .dark-mode no <body> e atualiza ícone e texto acessível
 themeBtn?.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  themeBtn.textContent = isDark ? "☾" : "☀";
  themeBtn.setAttribute("aria-label", isDark ? "Alternar para modo claro" : "Alternar para modo escuro");
 });

 // Seleciona o botão de copiar e-mail e o balão de confirmação
 const copyEmailBtn = document.querySelector(".copy-email-btn");
 const copyFeedback = document.querySelector(".copy-feedback");
 let copyTimer = null;
 // Copia o e-mail para a área de transferência ao clicar
 copyEmailBtn?.addEventListener("click", async () => {
  const email = copyEmailBtn.dataset.email || "aliciaelizabethpilarflor@gmail.com";
  try {
   // Usa a API moderna Clipboard para copiar o texto
   await navigator.clipboard.writeText(email);
  } catch {
   // Alternativa (fallback) caso o navegador restrinja a Clipboard API
   const ta = document.createElement("textarea");
   ta.value = email;
   ta.style.position = "fixed";
   ta.style.opacity = "0";
   document.body.appendChild(ta);
   ta.select();
   document.execCommand("copy");
   ta.remove();
  }
  // Exibe a confirmação visual "Email copiado!" por 2,6 segundos
  if (copyFeedback) {
   copyFeedback.textContent = "Email copiado!";
   copyFeedback.classList.add("visible");
   clearTimeout(copyTimer);
   copyTimer = setTimeout(() => copyFeedback.classList.remove("visible"), 2600);
  }
 });

 // Seleciona o botão unificado de download do currículo em PDF e impressão
 const downloadPrintBtn = document.getElementById("downloadPrintBtn");
 // Ao clicar, permite o download do PDF pelo atributo download do HTML e abre a impressão (window.print())
 downloadPrintBtn?.addEventListener("click", () => {
  setTimeout(() => {
   window.print();
  }, 300);
 });
})();
