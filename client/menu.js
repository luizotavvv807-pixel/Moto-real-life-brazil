// Navegação resiliente: o menu continua utilizável mesmo se o motor 3D demorar a iniciar.
(() => {
  const ids = ["authScreen", "loadingScreen", "mainMenu", "garage", "settings", "pauseMenu", "onlineMenu", "career", "properties"];
  let launchInProgress = false;

  const show = id => {
    // O menu principal foi desativado: login/cadastro é a única tela anterior ao jogo.
    if (id === "mainMenu") id = "authScreen";
    for (const name of ids) {
      const screen = document.getElementById(name);
      if (!screen) continue;
      const active = name === id;
      screen.classList.toggle("hidden", !active);
      if (active) {
        screen.style.removeProperty("display");
        screen.style.removeProperty("pointer-events");
        screen.removeAttribute("aria-hidden");
      } else {
        screen.style.setProperty("display", "none");
        screen.style.setProperty("pointer-events", "none");
        screen.setAttribute("aria-hidden", "true");
      }
    }
    if (id !== null) document.body.classList.remove("gameplay-active");
  };

  const feedback = (button, message) => {
    let output = document.getElementById("menuStartFeedback");
    if (!output) {
      output = document.createElement("p");
      output.id = "menuStartFeedback";
      output.setAttribute("role", "status");
      output.style.cssText = "margin:10px auto 0;max-width:34rem;color:#ffd38a;font-size:13px;line-height:1.45;text-align:center";
      button.insertAdjacentElement("afterend", output);
    }
    output.textContent = message;
  };

  const launch = async button => {
    if (launchInProgress) return;
    launchInProgress = true;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    feedback(button, "Iniciando o motor 3D...");
    const deadline = Date.now() + 12000;
    try {
      while (typeof window.__mvrStartGame !== "function" && Date.now() < deadline) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      if (typeof window.__mvrStartGame !== "function") {
        throw new Error("O motor 3D não foi carregado. Atualize o jogo e tente novamente.");
      }
      await window.__mvrStartGame();
      feedback(button, "Carregamento iniciado. Aguarde o mundo abrir.");
    } catch (error) {
      show("mainMenu");
      feedback(button, error?.message || "Não foi possível iniciar. Tente novamente.");
    } finally {
      launchInProgress = false;
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  };

  window.addEventListener("error", event => {
    if (String(event.filename || "").includes("game.js") || /three|webgl|module/i.test(String(event.message || ""))) {
      const button = document.getElementById("start");
      if (button) feedback(button, "Falha ao carregar o motor 3D. Verifique a atualização do jogo e tente novamente.");
    }
  });

  window.addEventListener("unhandledrejection", event => {
    const button = document.getElementById("start");
    if (button) feedback(button, event.reason?.message || "O jogo encontrou um erro ao iniciar.");
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.id === "start") {
      event.preventDefault();
      event.stopImmediatePropagation();
      launch(button);
    } else if (button.id === "openGarage") {
      event.preventDefault(); event.stopImmediatePropagation(); show("garage");
    } else if (button.id === "openSettings") {
      event.preventDefault(); event.stopImmediatePropagation(); show("settings");
    } else if (button.id === "offlinePlayBtn") {
      event.preventDefault(); event.stopImmediatePropagation();
      window.dispatchEvent(new Event("mvr-offline-mode"));
      const welcome = document.getElementById("signedInAs");
      if (welcome) welcome.textContent = "MODO OFFLINE • PROGRESSO SALVO NESTE CELULAR";
      (async()=>{const deadline=Date.now()+12000;while(typeof window.__mvrStartGame!=="function"&&Date.now()<deadline)await new Promise(r=>setTimeout(r,100));if(typeof window.__mvrStartGame==="function")await window.__mvrStartGame();else{const out=document.getElementById("authStatus");if(out)out.textContent="O motor 3D ainda está carregando. Tente novamente.";}})();
    } else if (button.hasAttribute("data-back")) {
      event.preventDefault(); event.stopImmediatePropagation(); show("mainMenu");
    }
  }, true);
})();
