// Pengaturan tema terang/gelap.

const THEME_STORAGE_KEY = "jejakteks-theme";

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Abaikan jika penyimpanan lokal tidak tersedia.
  }
}

function getSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme, toggleButton) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;

  if (toggleButton) {
    toggleButton.setAttribute("aria-pressed", String(isDark));
    toggleButton.textContent = isDark ? "Tema terang" : "Tema gelap";
  }

  const lightMeta = document.querySelector("#theme-color-light");
  const darkMeta = document.querySelector("#theme-color-dark");
  const themeColor = isDark ? "#070c19" : "#e8ebf4";
  if (lightMeta) lightMeta.setAttribute("content", themeColor);
  if (darkMeta) darkMeta.setAttribute("content", themeColor);
}

export function initThemeController() {
  const toggleButton = document.querySelector("#theme-toggle");
  const savedTheme = readStorage(THEME_STORAGE_KEY);
  const initialTheme = savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : getSystemTheme();

  applyTheme(initialTheme, toggleButton);

  if (toggleButton) {
    toggleButton.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next, toggleButton);
      writeStorage(THEME_STORAGE_KEY, next);
    });
  }
}
