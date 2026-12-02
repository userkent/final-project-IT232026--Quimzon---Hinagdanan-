// FILE PURPOSE: Shared helper module: loads and saves browser data, reads question files, and provides reusable functions.
// SHARED HELPERS AND SAVED DATA
// These small functions are used by the other modules to keep their code shorter.
const STORAGE_KEY = "cdknow_data";

// Creates the starting settings and empty history for a new user.
const defaultData = () => ({
  username: "",
  theme: "system",
  textSize: 16,
  history: [],
  usedQuestions: {},
});

// Reads saved information and safely fills in any missing settings.
const loadData = () => {
  try {
    const savedText = localStorage.getItem(STORAGE_KEY);
    if (savedText) {
      const saved = { ...defaultData(), ...JSON.parse(savedText) };
      if (!Array.isArray(saved.history)) saved.history = [];
      if (
        !saved.usedQuestions ||
        typeof saved.usedQuestions !== "object" ||
        Array.isArray(saved.usedQuestions)
      )
        saved.usedQuestions = {};
      return saved;
    }

    // Keep the older project's username, theme, and activity list when available.
    const oldData = JSON.parse(localStorage.getItem("cdknow") || "null");
    if (!oldData) return defaultData();

    const oldHistory = Array.isArray(oldData.history)
      ? oldData.history.map((item) => ({
          id: `previous-${item.time || Date.now()}`,
          date: item.time || Date.now(),
          type: item.type === "Quiz" ? "Quiz" : "Practice",
          language: "Previous version",
          topic: item.text || "Saved activity",
          level: "Previous version",
          score: 0,
          total: 0,
          percent: Number(item.pct) || 0,
          details: [],
        }))
      : [];

    return {
      ...defaultData(),
      username: oldData.name || "",
      theme: oldData.theme || "system",
      textSize: Number(oldData.size) || 16,
      history: oldHistory,
    };
  } catch (error) {
    return defaultData();
  }
};

// The shared data object used by the application modules.
const appData = loadData();

// Writes the current application data into the browser storage.
const saveData = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  } catch (error) {
    console.error("CDKNOW could not save browser data.", error);
  }
};

// Escape text before placing saved or loaded text into HTML.
const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

// Shuffle a copy so the original question bank stays unchanged.
const shuffleArray = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

// Select unused questions without marking unseen questions as used.
const getUnusedQuestions = (questions, poolKey, amount) => {
  let usedIds = Array.isArray(appData.usedQuestions[poolKey])
    ? appData.usedQuestions[poolKey]
    : [];
  let unused = questions.filter((question) => !usedIds.includes(question.id));

  // Start a new cycle only after every question in this pool was used.
  if (unused.length === 0) {
    usedIds = [];
    appData.usedQuestions[poolKey] = [];
    saveData();
    unused = [...questions];
  }

  return shuffleArray(unused).slice(0, amount);
};

// Save question IDs only when their questions are actually shown to the user.
const markQuestionsUsed = (questions, poolKey) => {
  const usedIds = Array.isArray(appData.usedQuestions[poolKey])
    ? appData.usedQuestions[poolKey]
    : [];
  const newIds = questions
    .map((question) => question.id)
    .filter((id) => !usedIds.includes(id));
  if (!newIds.length) return;

  appData.usedQuestions[poolKey] = [...usedIds, ...newIds];
  saveData();
};

// Turns a saved date value into a readable date and time.
const formatDate = (value) =>
  new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });

// Read the content-only HTML question files.
const loadQuestionFile = async (path) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  const html = await response.text();
  const documentFile = new DOMParser().parseFromString(html, "text/html");

  return [...documentFile.querySelectorAll(".question-item")].map((item) => ({
    id: item.dataset.id,
    level: item.dataset.level,
    topic: item.dataset.topic,
    question: item.querySelector(".question-text")?.textContent.trim() || "",
    code: item.querySelector(".question-code")?.textContent || "",
    explanation:
      item.querySelector(".question-explanation")?.textContent.trim() || "",
    answers: [...item.querySelectorAll(".answer-item")].map((answer) => ({
      id: answer.dataset.answerId,
      text: answer.textContent.trim(),
      correct: answer.dataset.correct === "true",
    })),
  }));
};

// Adds a completed or interrupted activity to saved History.
const addHistoryRecord = (record) => {
  appData.history.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    date: Date.now(),
    ...record,
  });
  appData.history = appData.history.slice(0, 100);
  saveData();
};
