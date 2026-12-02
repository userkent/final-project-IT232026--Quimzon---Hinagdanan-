// FILE PURPOSE: Settings module: applies the theme and text size, and lets the user update their username or quit.
// Save the small set of website preferences.
const applySettings = () => {
  document.documentElement.dataset.theme =
    appData.theme === "system" ? "" : appData.theme;
  if (appData.theme === "system")
    document.documentElement.removeAttribute("data-theme");
  document.documentElement.style.fontSize = `${appData.textSize}px`;
};

// Copies the saved username into the Home and Settings screens.
const updateUsernameText = () => {
  const name = appData.username || "Learner";
  document.getElementById("homeUsername").textContent = name;
  document.getElementById("settingsUsername").value = name;
};

// Connects the theme, text-size, username-save, and Quit controls.
const initSettings = () => {
  const themeSelect = document.getElementById("themeSelect");
  const sizeSelect = document.getElementById("textSizeSelect");
  themeSelect.value = appData.theme;
  sizeSelect.value = String(appData.textSize);
  updateUsernameText();
  applySettings();

  themeSelect.addEventListener("change", () => {
    appData.theme = themeSelect.value;
    saveData();
    applySettings();
  });

  sizeSelect.addEventListener("change", () => {
    appData.textSize = Number(sizeSelect.value);
    saveData();
    applySettings();
  });

  // Quit returns to the username entry screen without deleting saved learning records.
  document.getElementById("quitBtn").addEventListener("click", () => {
    appData.username = "";
    saveData();
    history.replaceState(null, "", "#home");
    document.getElementById("siteShell").hidden = true;
    document.getElementById("welcomeScreen").hidden = false;
    document.getElementById("welcomeName").value = "";
    document.getElementById("welcomeName").focus();
  });

  document
    .getElementById("usernameForm")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("settingsUsername").value.trim();
      const status = document.getElementById("settingsStatus");
      if (!name) {
        status.textContent = "Enter a username first.";
        status.classList.add("error");
        return;
      }

      appData.username = name.slice(0, 24);
      saveData();
      updateUsernameText();
      status.textContent = "Username saved.";
      status.classList.remove("error");
      status.classList.add("success");
    });
};
