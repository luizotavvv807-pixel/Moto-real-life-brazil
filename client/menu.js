// Menu independente do motor 3D: navegação continua respondendo mesmo se o WebGL falhar.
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
    if (button.id === "openGarage") {
      event.preventDefault(); event.stopImmediatePropagation(); show("garage");
    } else if (button.id === "openSettings") {
      event.preventDefault(); event.stopImmediatePropagation(); show("settings");
    } else if (button.id === "offlinePlayBtn") {
      event.preventDefault(); event.stopImmediatePropagation();
      try { localStorage.removeItem("mrlAuthToken"); } catch {}
      const welcome = document.getElementById("signedInAs");
      if (welcome) welcome.textContent = "MODO OFFLINE • PROGRESSO SALVO NESTE CELULAR";
      show("mainMenu");
    } else if (button.hasAttribute("data-back")) {
      event.preventDefault(); event.stopImmediatePropagation(); show("mainMenu");
    }
  }, true);
})();
