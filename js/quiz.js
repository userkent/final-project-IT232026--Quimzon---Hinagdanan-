// FILE PURPOSE: Quiz module: runs the timed examination, checks answers, detects interruptions, and saves results.
// QUIZ EXAMINATION MODULE
// Runs timed, fullscreen quiz attempts and records completed, timed-out, and
// interrupted attempts. The browser can detect many focus/visibility changes,
// but it cannot disable operating-system shortcuts such as Windows Alt+Tab.
const QUIZ_COUNTS = { Beginner: 10, Intermediate: 20, Advanced: 30 };
// Sets the time limit in minutes for each quiz difficulty.
const QUIZ_TIME_LIMITS = { Beginner: 10, Intermediate: 20, Advanced: 30 };
// Storage key used to remember an unfinished examination attempt.
const ACTIVE_QUIZ_KEY = "cdknow_active_quiz_attempt";

// Holds the questions and answers for the active attempt.
let currentQuiz = null;
// Stores the timer interval so it can be stopped later.
let quizTimerId = null;
// Stores the exact end time so the countdown does not depend on timer ticks.
let quizDeadline = null;
// Stores the browser event handlers used to detect leaving the exam.
let quizViolationHandlers = null;
// Prevents the same attempt from being submitted more than once.
let quizFinishing = false;
// Marks the short period while fullscreen and quiz setup are being prepared.
let quizStarting = false;
// Records whether the user cancelled the fullscreen start process.
let quizStartCancelled = false;
// Stores the focus handler used while the examination is active.
let examFocusHandler = null;

// Converts the remaining milliseconds into a minutes-and-seconds display.
const formatCountdown = (milliseconds) => {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = seconds % 60;
  return `${String(minutesPart).padStart(2, "0")}:${String(secondsPart).padStart(2, "0")}`;
};

// Reads the answer selected for each question in the quiz form.
const getQuizAnswers = () => {
  const form = document.getElementById("quizForm");
  if (!form || !currentQuiz) return currentQuiz?.answers || {};
  const formData = new FormData(form);
  const answers = {};
  currentQuiz.questions.forEach((question) => {
    const answer = formData.get(question.id);
    if (answer) answers[question.id] = answer;
  });
  return answers;
};

// Saves the active attempt details so an unfinished exam is not silently restored.
const saveActiveQuizAttempt = () => {
  if (!currentQuiz || quizFinishing) return;
  const payload = {
    language: currentQuiz.language,
    level: currentQuiz.level,
    questions: currentQuiz.questions,
    answers: getQuizAnswers(),
    startedAt: currentQuiz.startedAt,
    deadline: quizDeadline,
  };
  try {
    sessionStorage.setItem(ACTIVE_QUIZ_KEY, JSON.stringify(payload));
  } catch (error) {
    // The current page can still run the attempt if session storage is blocked.
    console.warn("CDKNOW could not save the temporary quiz state.", error);
  }
};

// Builds the answer review, including the chosen answer and correct answer.
const buildQuizDetails = (quiz, answers = {}) =>
  quiz.questions.map((question) => {
    const selectedId = answers[question.id] || "";
    const selected = question.answers.find(
      (answer) => answer.id === selectedId,
    );
    const correctAnswer = question.answers.find((answer) => answer.correct);
    return {
      question: question.question,
      selected: selected?.text || "Not answered",
      correctAnswer: correctAnswer?.text || "Unavailable",
      explanation:
        question.explanation ||
        "No explanation was provided for this question.",
      correct: Boolean(selected?.correct),
      answered: Boolean(selected),
    };
  });

// Creates the result record that will appear in History.
const recordQuizAttempt = (quiz, answers, status, reason = "") => {
  const details = buildQuizDetails(quiz, answers);
  const score = details.filter((item) => item.correct).length;
  const total = details.length;
  const percent = total ? Math.round((score / total) * 100) : 0;
  const answeredCount = details.filter((item) => item.answered).length;
  const endedAt = Date.now();

  addHistoryRecord({
    type: "Quiz",
    language: quiz.language,
    topic: "All topics",
    level: quiz.level,
    score,
    total,
    percent,
    details,
    status,
    interruptionReason: reason,
    answeredCount,
    unansweredCount: total - answeredCount,
    durationSeconds: Math.max(0, Math.round((endedAt - quiz.startedAt) / 1000)),
  });

  return { details, score, total, percent, answeredCount };
};

// Marks a saved unfinished attempt as interrupted instead of reopening it.
const recoverInterruptedQuiz = () => {
  let saved = null;
  try {
    const raw = sessionStorage.getItem(ACTIVE_QUIZ_KEY);
    if (raw) saved = JSON.parse(raw);
    sessionStorage.removeItem(ACTIVE_QUIZ_KEY);
  } catch (error) {
    console.warn("CDKNOW could not check a previous quiz attempt.", error);
  }

  if (!saved || !Array.isArray(saved.questions) || !saved.questions.length)
    return;
  const recoveredQuiz = {
    language: saved.language || "Unknown",
    level: saved.level || "Unknown",
    questions: saved.questions,
    startedAt: Number(saved.startedAt) || Date.now(),
  };
  recordQuizAttempt(
    recoveredQuiz,
    saved.answers || {},
    "Interrupted",
    "The page was reloaded or closed while the examination was active.",
  );
};

// Locks or unlocks the rest of the website while an exam is active.
const setExamLock = (locked) => {
  document.body.classList.toggle("quiz-exam-active", locked);
  const modeSelect = document.getElementById("questionMode");
  if (modeSelect) modeSelect.disabled = locked;

  // Inert removes non-exam controls from pointer and keyboard interaction.
  // The quiz area itself remains active so answer choices and Submit still work.
  const inertSelectors = [
    ".site-header",
    ".site-footer",
    "#homePage",
    "#libraryPage",
    "#historyPage",
    "#settingsPage",
    "#practiceMode",
    "#questionsPage > .section-heading",
    "#questionsPage > .mode-select",
    "#quizSetup",
    "#quizStatus",
    "#libraryDialog",
    "#syntaxDialog",
  ];
  document.querySelectorAll(inertSelectors.join(",")).forEach((element) => {
    if (locked) {
      if (!element.hasAttribute("data-exam-inert")) {
        element.setAttribute("data-exam-inert", "true");
        element.setAttribute("inert", "");
      }
    } else if (element.hasAttribute("data-exam-inert")) {
      element.removeAttribute("data-exam-inert");
      element.removeAttribute("inert");
    }
  });

  document.querySelectorAll("[data-page-link]").forEach((link) => {
    link.setAttribute("aria-disabled", String(locked));
    link.classList.toggle("exam-locked-control", locked);
    if (locked) link.setAttribute("tabindex", "-1");
    else link.removeAttribute("tabindex");
  });
};

// Returns true while a quiz is starting or an attempt is still active.
const isQuizExamActive = () =>
  Boolean((quizStarting || currentQuiz) && !quizFinishing);

// Global navigation and action guard. Scrolling and controls inside quizArea
// remain available; every other in-app click is ignored during an exam.
const guardExamInteractions = (event) => {
  if (!isQuizExamActive()) return;
  if (event.target.closest("#quizArea")) return;
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
};

// Blocks selected browser-page shortcuts where the browser allows it.
const preventExamShortcuts = (event) => {
  if (!isQuizExamActive()) return;
  const key = event.key.toLowerCase();
  const blocked =
    key === "f5" ||
    (event.ctrlKey && ["r", "l", "w"].includes(key)) ||
    (event.metaKey && ["r", "w"].includes(key)) ||
    (event.altKey && key === "arrowleft") ||
    (event.altKey && key === "arrowright");
  if (!blocked) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  finishQuiz(
    "Interrupted",
    "A browser navigation or reload shortcut was attempted.",
  );
};

// Starts listening for tab hiding, focus loss, and fullscreen exit.
const attachQuizViolationDetection = () => {
  detachQuizViolationDetection();

  const onVisibilityChange = () => {
    if (isQuizExamActive() && document.hidden) {
      finishQuiz(
        "Interrupted",
        "The examination page became hidden or the user switched tabs/apps.",
      );
    }
  };
  const onFullscreenChange = () => {
    if (isQuizExamActive() && !document.fullscreenElement) {
      finishQuiz("Interrupted", "Fullscreen examination mode was exited.");
    }
  };
  const onWindowBlur = () => {
    if (isQuizExamActive() && document.fullscreenElement) {
      finishQuiz(
        "Interrupted",
        "The examination window lost focus. This can occur when switching to another application.",
      );
    }
  };
  const onBeforeUnload = (event) => {
    if (!isQuizExamActive()) return;
    event.preventDefault();
    event.returnValue = "";
  };
  const onPageHide = () => {
    if (isQuizExamActive()) {
      finishQuiz(
        "Interrupted",
        "The examination page was closed or navigated away from.",
        { render: false, exitFullscreen: false },
      );
    }
  };
  const onPopState = () => {
    if (!isQuizExamActive()) return;
    history.pushState({ cdknowExam: true }, "", location.href);
    finishQuiz(
      "Interrupted",
      "Browser Back navigation was attempted during the examination.",
    );
  };
  examFocusHandler = (event) => {
    if (!isQuizExamActive() || event.target.closest?.("#quizArea")) return;
    document.getElementById("quizArea")?.focus({ preventScroll: true });
  };

  quizViolationHandlers = {
    onVisibilityChange,
    onFullscreenChange,
    onWindowBlur,
    onBeforeUnload,
    onPageHide,
    onPopState,
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  document.addEventListener("fullscreenchange", onFullscreenChange);
  window.addEventListener("blur", onWindowBlur);
  window.addEventListener("beforeunload", onBeforeUnload);
  window.addEventListener("pagehide", onPageHide);
  window.addEventListener("popstate", onPopState);
  document.addEventListener("keydown", preventExamShortcuts, true);
  document.addEventListener("click", guardExamInteractions, true);
  document.addEventListener("focusin", examFocusHandler, true);
  history.pushState({ cdknowExam: true }, "", location.href);
};

// Removes the exam event listeners after the attempt ends.
const detachQuizViolationDetection = () => {
  if (!quizViolationHandlers) return;
  const h = quizViolationHandlers;
  document.removeEventListener("visibilitychange", h.onVisibilityChange);
  document.removeEventListener("fullscreenchange", h.onFullscreenChange);
  window.removeEventListener("blur", h.onWindowBlur);
  window.removeEventListener("beforeunload", h.onBeforeUnload);
  window.removeEventListener("pagehide", h.onPageHide);
  window.removeEventListener("popstate", h.onPopState);
  document.removeEventListener("keydown", preventExamShortcuts, true);
  document.removeEventListener("click", guardExamInteractions, true);
  if (examFocusHandler)
    document.removeEventListener("focusin", examFocusHandler, true);
  examFocusHandler = null;
  quizViolationHandlers = null;
};

// Updates how many questions have been answered and the progress bar.
const updateQuizProgress = () => {
  if (!currentQuiz) return;
  const answers = getQuizAnswers();
  currentQuiz.answers = answers;
  const answered = Object.keys(answers).length;
  const total = currentQuiz.questions.length;
  const count = document.getElementById("quizAnsweredCount");
  const bar = document.getElementById("quizAnsweredBar");
  const submitButton = document.getElementById("submitQuizBtn");
  if (count) count.textContent = `${answered}/${total} answered`;
  if (bar) bar.style.width = `${total ? (answered / total) * 100 : 0}%`;
  if (submitButton) {
    submitButton.disabled = answered !== total;
    submitButton.setAttribute("aria-disabled", String(answered !== total));
  }
  const validation = document.getElementById("quizValidation");
  if (validation && answered === total) {
    validation.textContent =
      "All questions answered. You may submit your examination.";
    validation.classList.remove("error");
  } else if (validation) {
    validation.textContent = `${total - answered} question(s) still need an answer.`;
  }
  saveActiveQuizAttempt();
};

// Refreshes the timer using the saved deadline and handles time expiry.
const updateQuizTimer = () => {
  if (!currentQuiz || quizFinishing || !quizDeadline) return;
  const remaining = quizDeadline - Date.now();
  const timer = document.getElementById("quizTimer");
  if (timer) {
    timer.textContent = formatCountdown(remaining);
    timer.classList.toggle(
      "timer-warning",
      remaining <= 60_000 && remaining > 0,
    );
    timer.classList.toggle("timer-expired", remaining <= 0);
  }
  if (remaining <= 0) {
    finishQuiz("Timed Out", "The examination time limit reached zero.");
  }
};

// Starts the countdown for the active examination.
const startQuizTimer = () => {
  const minutes = QUIZ_TIME_LIMITS[currentQuiz.level];
  quizDeadline = Date.now() + minutes * 60_000;
  updateQuizTimer();
  quizTimerId = window.setInterval(updateQuizTimer, 250);
};

// Requests fullscreen, loads questions, and begins a timed quiz attempt.
const startQuiz = async () => {
  const language = document.getElementById("quizLanguage").value;
  const level = document.getElementById("quizDifficulty").value;
  const status = document.getElementById("quizStatus");
  const startButton = document.getElementById("startQuizBtn");
  status.textContent = "Entering fullscreen examination mode...";
  status.classList.remove("error", "success");
  startButton.disabled = true;
  quizStartCancelled = false;

  let enteredFullscreenHere = false;
  try {
    if (!document.fullscreenElement) {
      if (!document.documentElement.requestFullscreen) {
        throw new Error("Fullscreen is not supported by this browser.");
      }
      await document.documentElement.requestFullscreen();
      enteredFullscreenHere = true;
    }
    if (!document.fullscreenElement) {
      throw new Error("Fullscreen permission was not granted.");
    }

    // Some Chromium browsers can also capture Escape while fullscreen is active.
    // This is optional and does not disable Windows/macOS application shortcuts.
    try {
      if (navigator.keyboard?.lock) await navigator.keyboard.lock(["Escape"]);
    } catch (keyboardError) {
      console.info(
        "Optional keyboard lock is unavailable in this browser.",
        keyboardError,
      );
    }

    // Activate the exam guard during question loading too, so the user cannot
    // switch modes or navigate while the selected question bank is being read.
    quizStarting = true;
    setExamLock(true);
    attachQuizViolationDetection();
    status.textContent = "Preparing examination questions...";

    const bank = await loadQuestionFile(
      `questions/quiz/${languageFiles[language]}/${level.toLowerCase()}.html`,
    );
    if (quizStartCancelled || !quizStarting) return;

    const filtered = bank.filter((question) => question.level === level);
    const requestedCount = QUIZ_COUNTS[level];
    const poolKey = `quiz:${language}:${level}`;
    let questions = getUnusedQuestions(filtered, poolKey, requestedCount);

    // If only the tail of a previous cycle remains, begin a fresh cycle so
    // every exam still contains the full required 10/20/30 questions.
    if (
      questions.length < requestedCount &&
      filtered.length >= requestedCount
    ) {
      appData.usedQuestions[poolKey] = [];
      saveData();
      questions = getUnusedQuestions(filtered, poolKey, requestedCount);
    }
    if (questions.length !== requestedCount) {
      throw new Error(
        `The question bank needs at least ${requestedCount} questions for ${level}.`,
      );
    }

    markQuestionsUsed(questions, poolKey);
    currentQuiz = {
      language,
      level,
      questions,
      answers: {},
      startedAt: Date.now(),
    };
    quizStarting = false;
    quizFinishing = false;
    renderQuiz();
    const quizArea = document.getElementById("quizArea");
    if (quizArea) quizArea.focus({ preventScroll: true });
    startQuizTimer();
    saveActiveQuizAttempt();
  } catch (error) {
    quizStarting = false;
    quizStartCancelled = false;
    detachQuizViolationDetection();
    setExamLock(false);
    try {
      navigator.keyboard?.unlock?.();
    } catch (keyboardError) {
      /* optional browser feature */
    }
    status.textContent =
      error.message || "The examination could not start. Try again.";
    status.classList.add("error");
    console.error(error);
    if (
      (enteredFullscreenHere || document.fullscreenElement) &&
      document.fullscreenElement &&
      document.exitFullscreen
    ) {
      try {
        await document.exitFullscreen();
      } catch (exitError) {
        console.warn(exitError);
      }
    }
  } finally {
    startButton.disabled = false;
  }
};

// Builds the question form and answer options for the current attempt.
const renderQuiz = () => {
  const quiz = currentQuiz;
  const questionsHTML = quiz.questions
    .map((question, index) => {
      const choices = shuffleArray(question.answers);
      const code = question.code
        ? `<pre class="question-code"><code>${escapeHTML(question.code)}</code></pre>`
        : "";
      const options = choices
        .map(
          (choice) => `
          <label class="quiz-option">
            <input type="radio" name="${escapeHTML(question.id)}" value="${escapeHTML(choice.id)}">
            <span>${escapeHTML(choice.text)}</span>
          </label>
        `,
        )
        .join("");

      return `
        <fieldset class="quiz-question" data-question-id="${escapeHTML(question.id)}">
          <legend>${index + 1}. ${escapeHTML(question.question)}</legend>
          ${code}
          ${options}
        </fieldset>
      `;
    })
    .join("");

  document.getElementById("quizSetup").hidden = true;
  document.getElementById("quizStatus").textContent = "";
  const area = document.getElementById("quizArea");
  area.hidden = false;
  area.tabIndex = -1;
  area.setAttribute(
    "aria-label",
    "Active examination. Use Tab to move between answer choices and Submit.",
  );
  area.innerHTML = `
    <section class="exam-shell" aria-label="Active examination">
      <header class="exam-header">
        <div>
          <p class="eyebrow">EXAMINATION IN PROGRESS</p>
          <h2>${escapeHTML(quiz.language)} · ${escapeHTML(quiz.level)}</h2>
          <p class="exam-subtitle">Answer every question before submitting.</p>
        </div>
        <div class="exam-timer-card" aria-live="off">
          <span>TIME REMAINING</span>
          <strong id="quizTimer" role="timer">${QUIZ_TIME_LIMITS[quiz.level]}:00</strong>
        </div>
      </header>
      <div class="exam-progress" aria-live="polite">
        <div class="exam-progress-label"><strong>Answer progress</strong><span id="quizAnsweredCount">0/${quiz.questions.length} answered</span></div>
        <div class="progress-track"><div id="quizAnsweredBar" style="width:0%"></div></div>
      </div>
      <form id="quizForm" class="quiz-form">
        ${questionsHTML}
        <p id="quizValidation" class="status-message" role="status">${quiz.questions.length} question(s) still need an answer.</p>
        <div class="question-actions exam-submit-row">
          <button class="btn primary" id="submitQuizBtn" type="submit" disabled aria-disabled="true">Submit examination</button>
        </div>
      </form>
      <p class="exam-lock-note"><span aria-hidden="true">●</span> Examination mode is active. Leaving fullscreen or switching away may terminate this attempt.</p>
    </section>
  `;

  const form = document.getElementById("quizForm");
  form.addEventListener("change", (event) => {
    if (event.target.matches('input[type="radio"]')) updateQuizProgress();
  });
  form.addEventListener("submit", submitQuiz);
};

// Handles the user's normal Submit action after all questions are answered.
const submitQuiz = (event) => {
  event.preventDefault();
  if (!currentQuiz || quizFinishing) return;
  const answers = getQuizAnswers();
  const unanswered = currentQuiz.questions.length - Object.keys(answers).length;
  if (unanswered > 0) {
    const validation = document.getElementById("quizValidation");
    if (validation) {
      validation.textContent = `Please answer all questions. ${unanswered} question(s) still need an answer.`;
      validation.classList.add("error");
    }
    const firstMissing = currentQuiz.questions.find(
      (question) => !answers[question.id],
    );
    document
      .querySelector(`[data-question-id="${CSS.escape(firstMissing.id)}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  finishQuiz("Completed", "");
};

// Ends an attempt, clears the timer and lock, and saves its final status.
const finishQuiz = (status, reason = "", options = {}) => {
  // The user can leave fullscreen while the question file is still loading.
  // Cancel that pending start cleanly; no timed attempt has begun yet.
  if (quizStarting && !currentQuiz) {
    quizStarting = false;
    quizStartCancelled = true;
    detachQuizViolationDetection();
    setExamLock(false);
    try {
      navigator.keyboard?.unlock?.();
    } catch (keyboardError) {
      /* optional browser feature */
    }
    const statusElement = document.getElementById("quizStatus");
    if (statusElement) {
      statusElement.textContent = `Examination start cancelled: ${reason}`;
      statusElement.classList.add("error");
    }
    if (
      document.fullscreenElement &&
      document.exitFullscreen &&
      options.exitFullscreen !== false
    ) {
      document
        .exitFullscreen()
        .catch((error) =>
          console.warn("Could not exit fullscreen after cancellation.", error),
        );
    }
    return;
  }
  if (!currentQuiz || quizFinishing) return;
  quizFinishing = true;
  const quiz = currentQuiz;
  const answers = getQuizAnswers();
  if (quizTimerId) window.clearInterval(quizTimerId);
  quizTimerId = null;
  detachQuizViolationDetection();
  try {
    navigator.keyboard?.unlock?.();
  } catch (keyboardError) {
    /* optional browser feature */
  }
  setExamLock(false);
  try {
    sessionStorage.removeItem(ACTIVE_QUIZ_KEY);
  } catch (error) {
    /* ignore blocked storage */
  }

  const result = recordQuizAttempt(quiz, answers, status, reason);
  currentQuiz = null;
  quizDeadline = null;
  quizStarting = false;
  quizStartCancelled = false;

  if (options.render !== false) renderQuizResult(result, status, reason);
  if (
    options.exitFullscreen !== false &&
    document.fullscreenElement &&
    document.exitFullscreen
  ) {
    document
      .exitFullscreen()
      .catch((error) =>
        console.warn("Could not exit fullscreen after the quiz.", error),
      );
  }
};

// Displays the score, result status, and answer review.
const renderQuizResult = (result, status, reason) => {
  const rows = result.details
    .map(
      (item, index) => `
      <li class="result-row">
        <strong>${index + 1}. ${escapeHTML(item.question)}</strong>
        <p class="${item.correct ? "result-correct" : "result-incorrect"}">${item.correct ? "Correct" : "Incorrect"}</p>
        <p>Your answer: ${escapeHTML(item.selected)}</p>
        <p>Correct answer: ${escapeHTML(item.correctAnswer)}</p>
        <p>${escapeHTML(item.explanation)}</p>
      </li>
    `,
    )
    .join("");

  const title =
    status === "Completed"
      ? "QUIZ COMPLETED"
      : status === "Timed Out"
        ? "TIME EXPIRED · AUTOMATIC SUBMISSION"
        : "EXAMINATION INTERRUPTED";
  const statusText =
    status === "Completed"
      ? "Your completed quiz has been saved in History."
      : status === "Timed Out"
        ? "Time ran out. Your selected answers were submitted automatically."
        : "This attempt was terminated and recorded as interrupted.";
  const reasonMarkup = reason
    ? `<p class="exam-result-reason">${escapeHTML(reason)}</p>`
    : "";

  document.getElementById("quizArea").innerHTML = `
    <section class="quiz-results card">
      <p class="eyebrow">${title}</p>
      <span class="exam-status-pill ${status === "Completed" ? "is-completed" : status === "Timed Out" ? "is-timeout" : "is-interrupted"}">${escapeHTML(status)}</span>
      <h2>${result.score} of ${result.total} correct</h2>
      <p class="score-number">${result.percent}%</p>
      <p>${escapeHTML(statusText)}</p>
      ${reasonMarkup}
      <p class="result-meta">Answered: ${result.answeredCount}/${result.total} · Unanswered: ${result.total - result.answeredCount}</p>
      <div class="question-actions"><button class="btn primary" id="newQuizBtn" type="button">Choose another quiz</button></div>
      <h3 class="review-heading">Answer review</h3>
      <ol>${rows}</ol>
    </section>
  `;
  document.getElementById("newQuizBtn").addEventListener("click", resetQuiz);
};

// Returns the Quiz page to its setup screen for another attempt.
const resetQuiz = () => {
  if (isQuizExamActive()) return;
  currentQuiz = null;
  quizFinishing = false;
  quizStarting = false;
  quizStartCancelled = false;
  quizDeadline = null;
  document.getElementById("quizArea").hidden = true;
  document.getElementById("quizSetup").hidden = false;
  document.getElementById("quizStatus").textContent =
    "Choose a language and difficulty to begin.";
};

// Connects the Quiz buttons and checks for an unfinished saved attempt.
const initQuiz = () => {
  recoverInterruptedQuiz();
  document.getElementById("startQuizBtn").addEventListener("click", startQuiz);
};
