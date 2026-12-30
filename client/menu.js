// Navegação do menu independente do motor 3D: os botões de tela continuam acessíveis
// mesmo enquanto o Three.js termina de iniciar.
(() => {
  const ids = ["authScreen", "loadingScreen", "mainMenu", "garage", "settings", "pauseMenu", "onlineMenu", "career", "properties"];
  const show = id => {
    for (const name of ids) {
      const screen = document.getElementById(name);
      if (screen) screen.classList.toggle("hidden", name !== id);
    }
  };
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.id === "start") {
      event.preventDefault(); event.stopImmediatePropagation();
      if (typeof window.__mvrStartGame === "function") window.__mvrStartGame();
      else {
        const status = document.getElementById("authStatus");
        if (status) status.textContent = "O motor 3D ainda não iniciou. Feche e abra o jogo novamente.";
      }
    } else if (button.id === "openGarage") {
      event.preventDefault(); event.stopImmediatePropagation(); show("garage");
    } else if (button.id === "openSettings") {
      event.preventDefault(); event.stopImmediatePropagation(); show("settings");
    } else if (button.id === "offlinePlayBtn") {
      event.preventDefault(); event.stopImmediatePropagation();
      window.dispatchEvent(new Event("mvr-offline-mode"));
      const welcome = document.getElementById("signedInAs");
      if (welcome) welcome.textContent = "MODO OFFLINE • CONTA PRESERVADA • PROGRESSO NESTE CELULAR";
      show("mainMenu");
    } else if (button.hasAttribute("data-back")) {
      event.preventDefault(); event.stopImmediatePropagation(); show("mainMenu");
    }
  }, true);
})();