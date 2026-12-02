// FILE PURPOSE: Main application controller.
// This file runs only on app.html, which contains the main CDKNOW interface.

const pageTitles = {
  home: "Home",
  library: "Coding Library",
  questions: "Practice & Quiz",
  history: "History",
  settings: "Settings",
};

// Shows one application page and updates the active navigation link.
const showPage = (pageName) => {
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

// Start all main application modules. No username-entry UI exists in this file.
const initApp = () => {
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

  const requestedPage = location.hash.slice(1) || "home";
  showPage(requestedPage);
};

document.addEventListener("DOMContentLoaded", initApp, { once: true });
