// FILE PURPOSE: Main application controller: handles the username screen, page navigation, and startup.
// Start CDKNOW, manage the first-visit username screen, and switch page sections.
const pageTitles = {
  home: "Home",
  library: "Coding Library",
  questions: "Practice & Quiz",
  history: "History",
  settings: "Settings",
};

// Shows one application page and updates the active navigation link.
const showPage = (pageName) => {
  // An active examination owns the screen until it is submitted or interrupted.
  if (typeof isQuizExamActive === "function" && isQuizExamActive())
    return false;

  const page = pageTitles[pageName] ? pageName : "home";
  document.querySelectorAll("[data-page]").forEach((section) => {
    section.hidden = section.dataset.page !== page;
  });
  document.querySelectorAll("[data-page-link]").forEach((link) => {
    const active = link.dataset.pageLink === page;
    link.classList.toggle("active", active);
    if (link.closest("nav")) {
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  });
  document.title = `CDKNOW – ${pageTitles[page]}`;
  history.replaceState(null, "", `#${page}`);

  if (page === "history") renderHistory();
  if (page === "home") renderHomeStats();
  if (page === "library" && !libraryLoaded) loadLibrary();
  window.scrollTo(0, 0);
  return true;
};

// Calculate simple Home statistics from saved activity history.
const renderHomeStats = () => {
  const records = appData.history || [];
  const practices = records.filter((item) => item.type === "Practice");
  const quizzes = records.filter((item) => item.type === "Quiz");
  const scoredRecords = records.filter((item) => item.status !== "Interrupted");
  const average = scoredRecords.length
    ? Math.round(
        scoredRecords.reduce(
          (sum, item) => sum + (Number(item.percent) || 0),
          0,
        ) / scoredRecords.length,
      )
    : 0;
  document.getElementById("statActivities").textContent = records.length;
  document.getElementById("statPractices").textContent = practices.length;
  document.getElementById("statQuizzes").textContent = quizzes.length;
  document.getElementById("statAverage").textContent = `${average}%`;
};

// Hides the username screen and opens the main CDKNOW application.
const openWebsite = () => {
  document.getElementById("welcomeScreen").hidden = true;
  document.getElementById("siteShell").hidden = false;
  updateUsernameText();
  const requestedPage = location.hash.replace("#", "") || "home";
  showPage(requestedPage);
};

// Connects the page buttons and forms, then starts the application modules.
const initApp = () => {
  const welcomeScreen = document.getElementById("welcomeScreen");
  const siteShell = document.getElementById("siteShell");
  const welcomeForm = document.getElementById("welcomeForm");

  if (welcomeForm) {
    welcomeForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const username = document.getElementById("welcomeName").value.trim();
      const status = document.getElementById("welcomeStatus");
      if (!username) {
        if (status) status.textContent = "Enter a username to continue.";
        document.getElementById("welcomeName").focus();
        return;
      }

      appData.username = username.slice(0, 24);
      saveData();

      // app.html is the standalone welcome entry; the main app lives in index.html.
      if (!document.getElementById("homePage")) {
        window.location.href = "index.html#home";
        return;
      }
      openWebsite();
    });
  }

  // app.html contains only the username screen, so it needs no app modules.
  if (!document.getElementById("homePage")) {
    if (welcomeScreen) welcomeScreen.hidden = false;
    if (siteShell) siteShell.hidden = true;
    document.getElementById("welcomeName")?.focus();
    return;
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-page-link]");
    if (!link) return;
    event.preventDefault();
    if (typeof isQuizExamActive === "function" && isQuizExamActive()) return;
    showPage(link.dataset.pageLink);
  });

  initLibrary();
  initPractice();
  initQuiz();

  const modeSelect = document.getElementById("questionMode");
  modeSelect.addEventListener("change", () => {
    if (typeof isQuizExamActive === "function" && isQuizExamActive()) {
      modeSelect.value = "quiz";
      return;
    }
    document.getElementById("practiceMode").hidden =
      modeSelect.value !== "practice";
    document.getElementById("quizMode").hidden = modeSelect.value !== "quiz";
  });

  initHistory();
  initSettings();

  if (appData.username) {
    openWebsite();
  } else {
    welcomeScreen.hidden = false;
    siteShell.hidden = true;
    document.getElementById("welcomeName").focus();
  }
};

document.addEventListener("DOMContentLoaded", initApp, { once: true });
