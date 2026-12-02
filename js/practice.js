// FILE PURPOSE: Practice module: loads practice questions, checks answers, gives feedback, and saves results.
// PRACTICE MODULE
// Shows one question at a time, shuffles the answer choices for every question,
// gives immediate feedback, and records the completed session in local storage.
let practiceSession = null;
// Maximum number of questions in one practice session.
const PRACTICE_SIZE = 10;

// Loads the chosen language and fills the Topic dropdown.
const updatePracticeTopics = async () => {
  const language = document.getElementById("practiceLanguage").value;
  const topicSelect = document.getElementById("practiceTopic");
  topicSelect.innerHTML = '<option value="All">All topics</option>';

  try {
    const questions = await loadQuestionFile(
      `questions/practice/${languageFiles[language]}.html`,
    );
    const topics = [
      ...new Set(questions.map((question) => question.topic)),
    ].sort();
    topics.forEach((topic) => {
      const option = document.createElement("option");
      option.value = topic;
      option.textContent = topic;
      topicSelect.append(option);
    });
  } catch (error) {
    document.getElementById("practiceStatus").textContent =
      "Practice questions could not be loaded.";
    document.getElementById("practiceStatus").classList.add("error");
  }
};

// Loads questions and creates a new practice session.
const startPractice = async () => {
  const language = document.getElementById("practiceLanguage").value;
  const topic = document.getElementById("practiceTopic").value;
  const status = document.getElementById("practiceStatus");
  status.textContent = "Preparing questions...";
  status.classList.remove("error");
  const startButton = document.getElementById("startPracticeBtn");
  startButton.disabled = true;

  try {
    const bank = await loadQuestionFile(
      `questions/practice/${languageFiles[language]}.html`,
    );
    const filtered =
      topic === "All"
        ? bank
        : bank.filter((question) => question.topic === topic);
    const poolKey = `practice:${language}:${topic}`;
    const questions = getUnusedQuestions(filtered, poolKey, PRACTICE_SIZE);

    if (!questions.length) {
      status.textContent =
        "There are no questions available for this topic yet.";
      return;
    }

    practiceSession = {
      language,
      topic,
      poolKey,
      questions,
      index: 0,
      correct: 0,
      details: [],
    };
    document.getElementById("practiceSetup").hidden = true;
    document.getElementById("practiceArea").hidden = false;
    status.textContent =
      questions.length < PRACTICE_SIZE
        ? `Only ${questions.length} unused questions remain in this set. No question will be repeated.`
        : "Questions are randomized for this session.";
    showPracticeQuestion();
  } catch (error) {
    status.textContent =
      "Practice questions could not be loaded. Use Live Server and try again.";
    status.classList.add("error");
    console.error(error);
  } finally {
    startButton.disabled = false;
  }
};

// Displays the current question and its answer choices.
const showPracticeQuestion = () => {
  const session = practiceSession;
  const question = session.questions[session.index];
  markQuestionsUsed([question], session.poolKey);
  const choices = shuffleArray(question.answers);
  const progress = ((session.index + 1) / session.questions.length) * 100;

  document.getElementById("practiceProgress").textContent =
    `Question ${session.index + 1} of ${session.questions.length}`;
  document.getElementById("practiceLanguageLabel").textContent =
    `${session.language} · ${question.topic}`;
  document.getElementById("practiceProgressBar").style.width = `${progress}%`;

  const code = question.code
    ? `<pre class="question-code"><code>${escapeHTML(question.code)}</code></pre>`
    : "";
  const options = choices
    .map(
      (choice) => `
    <button class="answer-option" type="button" data-practice-answer="${escapeHTML(choice.id)}">${escapeHTML(choice.text)}</button>
  `,
    )
    .join("");

  document.getElementById("practiceQuestion").innerHTML = `
    <h3>${escapeHTML(question.question)}</h3>
    ${code}
    <div class="answer-options">${options}</div>
    <div id="practiceFeedback" aria-live="polite"></div>
  `;
};

// Checks the selected answer and shows the explanation.
const answerPracticeQuestion = (answerId) => {
  const session = practiceSession;
  const question = session.questions[session.index];
  const selected = question.answers.find((answer) => answer.id === answerId);
  if (!selected) return;

  const correctAnswer = question.answers.find((answer) => answer.correct);
  const isCorrect = selected.correct;
  if (isCorrect) session.correct++;

  session.details.push({
    question: question.question,
    selected: selected.text,
    correctAnswer: correctAnswer.text,
    explanation: question.explanation,
    correct: isCorrect,
  });

  document.querySelectorAll("[data-practice-answer]").forEach((button) => {
    button.disabled = true;
    const answer = question.answers.find(
      (item) => item.id === button.dataset.practiceAnswer,
    );
    if (answer?.correct) button.classList.add("correct");
    else if (button.dataset.practiceAnswer === answerId)
      button.classList.add("incorrect");
  });

  const feedback = document.getElementById("practiceFeedback");
  feedback.className = `answer-feedback ${isCorrect ? "good" : "bad"}`;
  feedback.innerHTML = `<strong>${isCorrect ? "Correct!" : "Not quite."}</strong><p>${escapeHTML(question.explanation)}</p>`;

  const nextButton = document.createElement("button");
  nextButton.className = "btn primary";
  nextButton.type = "button";
  nextButton.textContent =
    session.index + 1 === session.questions.length
      ? "Finish practice"
      : "Next question";
  nextButton.addEventListener("click", nextPracticeQuestion);
  const actions = document.createElement("div");
  actions.className = "question-actions";
  actions.append(nextButton);
  feedback.append(actions);
};

// Moves to the next question or saves the finished practice result.
const nextPracticeQuestion = () => {
  practiceSession.index++;
  if (practiceSession.index < practiceSession.questions.length) {
    showPracticeQuestion();
    return;
  }

  const session = practiceSession;
  const total = session.questions.length;
  const percent = Math.round((session.correct / total) * 100);
  addHistoryRecord({
    type: "Practice",
    language: session.language,
    topic: session.topic,
    level: "Practice",
    score: session.correct,
    total,
    percent,
    details: session.details,
  });

  document.getElementById("practiceQuestion").innerHTML = `
    <p class="eyebrow">PRACTICE COMPLETED</p>
    <h2>${session.correct} of ${total} correct</h2>
    <p class="score-number">${percent}%</p>
    <p>Your practice result has been saved in History.</p>
    <div class="question-actions"><button class="btn primary" id="practiceAgainBtn" type="button">Start another practice</button></div>
  `;
  document
    .getElementById("practiceAgainBtn")
    .addEventListener("click", resetPractice);
  document.getElementById("practiceProgress").textContent = "Completed";
  document.getElementById("practiceProgressBar").style.width = "100%";
};

// Returns the Practice page to its starting setup.
const resetPractice = () => {
  practiceSession = null;
  document.getElementById("practiceArea").hidden = true;
  document.getElementById("practiceSetup").hidden = false;
  document.getElementById("practiceStatus").textContent =
    "Choose a language and start a new practice session.";
  updatePracticeTopics();
};

// Connects the Practice buttons and loads the topic choices.
const initPractice = () => {
  document
    .getElementById("practiceLanguage")
    .addEventListener("change", updatePracticeTopics);
  document
    .getElementById("startPracticeBtn")
    .addEventListener("click", startPractice);
  document
    .getElementById("practiceQuestion")
    .addEventListener("click", (event) => {
      const button = event.target.closest("[data-practice-answer]");
      if (button && !button.disabled)
        answerPracticeQuestion(button.dataset.practiceAnswer);
    });
  updatePracticeTopics();
};
