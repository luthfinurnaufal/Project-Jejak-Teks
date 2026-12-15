// Pengaturan tema terang/gelap dan kontrol animasi latar.

const THEME_STORAGE_KEY = "jejakteks-theme";
const MOTION_STORAGE_KEY = "jejakteks-motion-paused";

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
  }

  const lightMeta = document.querySelector("#theme-color-light");
  const darkMeta = document.querySelector("#theme-color-dark");
  const themeColor = isDark ? "#0B1326" : "#FAF8FF";
  if (lightMeta) lightMeta.setAttribute("content", themeColor);
  if (darkMeta) darkMeta.setAttribute("content", themeColor);
}

function applyMotionState(paused, motionButton) {
  document.documentElement.classList.toggle("is-motion-paused", paused);

  if (!motionButton) return;
  motionButton.setAttribute("aria-pressed", String(paused));
}

export function initThemeController() {
  const toggleButton = document.querySelector("#theme-toggle");
  const motionButton = document.querySelector("#motion-toggle");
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

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const savedPaused = readStorage(MOTION_STORAGE_KEY) === "true";
  if (motionButton) motionButton.hidden = prefersReduced;
  applyMotionState(prefersReduced || savedPaused, motionButton);

  if (motionButton && !prefersReduced) {
    motionButton.addEventListener("click", () => {
      const nextPaused = !document.documentElement.classList.contains("is-motion-paused");
      applyMotionState(nextPaused, motionButton);
      writeStorage(MOTION_STORAGE_KEY, String(nextPaused));
    });
  }
}
