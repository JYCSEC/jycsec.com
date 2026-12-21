(() => {
  const root = document.documentElement;
  const key = "jycsec-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");

  let mode = "system";
  try {
    const saved = localStorage.getItem(key);
    if (saved === "light" || saved === "dark") mode = saved;
  } catch (error) {
    if (!(error instanceof DOMException)) throw error;
    console.warn("Cannot read theme preference", error);
  }
  root.dataset.color = mode;

  function nextMode() {
    const preferred = system.matches ? "dark" : "light";
    if (mode === "system") return system.matches ? "light" : "dark";
    return mode === preferred ? "system" : preferred;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector("[data-theme-toggle]");
    function update() {
      button.textContent = mode;
      button.setAttribute("aria-label", `Color theme: ${mode}. Switch to ${nextMode()}.`);
    }

    update();
    button.hidden = false;
    system.addEventListener("change", update);
    button.addEventListener("click", () => {
      mode = nextMode();
      root.dataset.color = mode;
      update();
      try {
        if (mode === "system") localStorage.removeItem(key);
        else localStorage.setItem(key, mode);
      } catch (error) {
        if (!(error instanceof DOMException)) throw error;
        console.warn("Cannot save theme preference", error);
      }
    });
  });
})();
