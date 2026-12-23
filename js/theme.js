// Light/dark theme, shared by every page. Light is the default.
// Loaded in the page head so the saved theme applies before anything is drawn.
(function () {
  const STORAGE_KEY = "theme";
  const root = document.documentElement;

  function readSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light"; // The browser is blocking storage.
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // The browser is blocking storage: the theme lasts for this page only.
    }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const button = document.querySelector(".theme-toggle");
    if (button) {
      button.textContent =
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    }
  }

  applyTheme(readSavedTheme());

  document.addEventListener("DOMContentLoaded", function () {
    const button = document.querySelector(".theme-toggle");
    applyTheme(root.dataset.theme);
    button.hidden = false;
    button.addEventListener("click", function () {
      const theme = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(theme);
      saveTheme(theme);
    });
  });

  // The browser's Back button can show a stored copy of a page, so re-check.
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) applyTheme(readSavedTheme());
  });
})();
