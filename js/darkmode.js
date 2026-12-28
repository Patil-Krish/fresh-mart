const THEME_KEY = "freshmartTheme";

function setThemeButton(isDark) {
  const button = document.getElementById("themeToggle");

  if (!button) {
    return;
  }

  button.innerHTML = isDark
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-mode", isDark);
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  setThemeButton(isDark);
}

function toggleDarkMode() {
  const nextTheme = document.body.classList.contains("dark-mode") ? "light" : "dark";
  applyTheme(nextTheme);
}

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
});
