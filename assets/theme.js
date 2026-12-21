(() => {
  const root = document.documentElement;
  const key = "jycsec-theme";
  const saved = localStorage.getItem(key);

  if (saved === "light" || saved === "dark") root.dataset.color = saved;

  addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector("[data-theme-toggle]");
    if (!button) return;

    const update = () => {
      const value = root.dataset.color || "system";
      button.textContent = `theme: ${value}`;
      button.setAttribute("aria-label", `Color theme: ${value}. Activate to change.`);
    };

    button.addEventListener("click", () => {
      const current = root.dataset.color || "system";
      const next = current === "system" ? "light" : current === "light" ? "dark" : "system";

      if (next === "system") {
        delete root.dataset.color;
        localStorage.removeItem(key);
      } else {
        root.dataset.color = next;
        localStorage.setItem(key, next);
      }

      update();
    });

    update();
  });
})();
