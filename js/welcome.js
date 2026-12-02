// ==========================================
// CDKNOW WELCOME SCREEN
// Handles username entry and opening the app.
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // Get the welcome screen elements.
    const welcomeForm = document.getElementById("welcomeForm");
    const usernameInput = document.getElementById("welcomeName");
    const statusMessage = document.getElementById("welcomeStatus");
    const enterButton = welcomeForm?.querySelector('button[type="submit"]');

    // Stop if this page does not contain the welcome form.
    if (!welcomeForm || !usernameInput) return;

    // Automatically place the cursor inside the username field.
    usernameInput.focus();

    // Clear the error message when the user starts typing.
    usernameInput.addEventListener("input", () => {
        if (statusMessage) {
            statusMessage.textContent = "";
        }

        usernameInput.removeAttribute("aria-invalid");
    });

    // Handle username submission.
    welcomeForm.addEventListener("submit", (event) => {
        event.preventDefault();

        // Remove unnecessary spaces from the username.
        const username = usernameInput.value.trim().slice(0, 24);

        // Check whether the user entered a username.
        if (!username) {
            if (statusMessage) {
                statusMessage.textContent = "Enter a username to continue.";
            }

            usernameInput.setAttribute("aria-invalid", "true");
            usernameInput.focus();
            return;
        }

        // Check that the shared storage functions are available.
        if (typeof appData === "undefined" ||
            typeof saveData !== "function") {
            if (statusMessage) {
                statusMessage.textContent = "Unable to save your username.";
            }
            return;
        }

        // Save the username in the existing application data.
        appData.username = username;
        saveData();

        // Prevent multiple submissions.
        if (enterButton) {
            enterButton.disabled = true;
            enterButton.textContent = "Opening...";
        }

        // Open the main CDKNOW application.
        window.location.href = "index.html#home";
    });

});