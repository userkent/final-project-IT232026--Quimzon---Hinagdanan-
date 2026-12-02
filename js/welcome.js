// FILE PURPOSE: Handles username entry on index.html only.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("welcomeForm");
  const input = document.getElementById("welcomeName");
  const status = document.getElementById("welcomeStatus");
  if (!form || !input) return;

  input.focus();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = input.value.trim().slice(0, 24);
    if (!username) {
      status.textContent = "Enter a username to continue.";
      input.focus();
      return;
    }

    appData.username = username;
    saveData();

    const button = form.querySelector('button[type="submit"]');
    if (button) {
      button.disabled = true;
      button.textContent = "Opening...";
    }
    window.location.href = "app.html#home";
  });
});
