// FILE PURPOSE: Library module: loads language topics, searches them, and opens a full topic explanation.
// Load, search, filter, and open the programming reference topic cards.
const LANGUAGES = [
  "C",
  "C++",
  "Java",
  "JavaScript",
  "Python",
  "HTML",
  "CSS",
  "SQL",
  "PHP",
];
// Maps each displayed language to its matching HTML topic file.
const languageFiles = {
  C: "c",
  "C++": "cpp",
  Java: "java",
  JavaScript: "javascript",
  Python: "python",
  HTML: "html",
  CSS: "css",
  SQL: "sql",
  PHP: "php",
};

// Remembers whether the Library topic files have already been loaded.
let libraryLoaded = false;

// Loads all language topic files and puts their cards on the Library page.
const loadLibrary = async () => {
  const container = document.getElementById("libraryContent");
  const status = document.getElementById("libraryStatus");
  status.textContent = "Loading coding references...";
  status.classList.remove("error");

  try {
    const files = await Promise.all(
      LANGUAGES.map(async (language) => {
        const response = await fetch(
          `library/topics/${languageFiles[language]}.html`,
        );
        if (!response.ok)
          throw new Error(`Could not load ${language} references.`);
        return response.text();
      }),
    );

    container.innerHTML = files.join("\n");
    container.querySelectorAll(".topic-card").forEach((card) => {
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-haspopup", "dialog");
      card.setAttribute(
        "aria-label",
        `${card.dataset.language}: ${card.querySelector("h3")?.textContent || card.dataset.topic}`,
      );
    });
    container
      .querySelectorAll(".code-block code")
      .forEach((code) => makeCodeTokensClickable(code));
    libraryLoaded = true;
    filterLibrary();
  } catch (error) {
    status.textContent =
      "Some coding references could not be loaded. Open CDKNOW with a local web server and try again.";
    status.classList.add("error");
    console.error(error);
  }
};

// Shows only cards that match the selected language and search text.
const filterLibrary = () => {
  const language = document.getElementById("libraryLanguage").value;
  const keyword = document
    .getElementById("librarySearch")
    .value.trim()
    .toLowerCase();
  const cards = [...document.querySelectorAll("#libraryContent .topic-card")];
  let visible = 0;

  cards.forEach((card) => {
    const matchesLanguage =
      language === "All" || card.dataset.language === language;
    const matchesText = card.textContent.toLowerCase().includes(keyword);
    card.hidden = !(matchesLanguage && matchesText);
    if (!card.hidden) visible++;
  });

  const status = document.getElementById("libraryStatus");
  status.textContent = visible
    ? `${visible} reference topic${visible === 1 ? "" : "s"} found.`
    : "No results found. Try another search or language.";
  status.classList.toggle("error", visible === 0);
};

// Gets the searchable text from one topic card.
const getTopicText = (card) => {
  const paragraph = [...card.querySelectorAll(":scope > p")].find(
    (item) =>
      !item.classList.contains("topic-label") &&
      !item.classList.contains("example-note"),
  );
  return (
    paragraph?.textContent.trim() ||
    "This topic is part of the selected programming language."
  );
};

// Gets the code example displayed inside a topic card.
const getTopicExample = (card) =>
  card.querySelector(".code-block code")?.textContent || "";

// Opens one topic in the larger Library explanation dialog.
const openLibraryTopic = (card) => {
  const dialog = document.getElementById("libraryDialog");
  const content = document.getElementById("libraryDialogContent");
  const language = card.dataset.language || "Programming";
  const topic =
    card.querySelector("h3")?.textContent.trim() ||
    card.dataset.topic ||
    "Topic reference";
  const category =
    card.querySelector(".topic-label")?.textContent.trim() || "Reference";
  const definition = getTopicText(card);
  const example = getTopicExample(card);
  const tryText =
    card
      .querySelector(".example-note")
      ?.textContent.replace(/^Try this:\s*/i, "")
      .trim() || "Review the example and identify how this concept is used.";
  const mainSyntax = card.querySelector(".syntax-help .syntax-token");
  const explanation = mainSyntax?.dataset.explain || definition;

  document.getElementById("libraryDialogTitle").textContent =
    `${language} · ${topic}`;
  content.innerHTML = `
    <article class="topic-expanded topic-card" data-language="${escapeHTML(language)}" data-topic="${escapeHTML(topic)}">
      <p class="topic-label">${escapeHTML(category)}</p>
      <h3>${escapeHTML(topic)}</h3>
      <section class="topic-explanation-block">
        <h4>What does it mean?</h4>
        <p>${escapeHTML(definition)}</p>
      </section>
      <section class="topic-explanation-block">
        <h4>Why is it useful?</h4>
        <p>${escapeHTML(tryText)}</p>
      </section>
      <section class="topic-explanation-block">
        <div class="topic-example-heading"><h4>Example in ${escapeHTML(language)}</h4><span>Interactive code</span></div>
        <pre class="code-block"><code data-language="${escapeHTML(language)}" data-topic="${escapeHTML(topic)}">${escapeHTML(example)}</code></pre>
        <p class="syntax-hint">Select any highlighted part of the code to learn what that exact tag, keyword, variable, operator, value, or symbol does.</p>
      </section>
      <button type="button" class="syntax-token topic-main-explanation"
        data-explain-title="${escapeHTML(topic)} · Concept explanation"
        data-explain-kind="${escapeHTML(category)}"
        data-explain="${escapeHTML(explanation)}"
        data-explain-purpose="${escapeHTML(tryText)}"
        data-language="${escapeHTML(language)}"
        data-topic="${escapeHTML(topic)}">Open the detailed explanation for ${escapeHTML(topic)}</button>
    </article>
  `;
  content
    .querySelectorAll(".code-block code")
    .forEach((code) => makeCodeTokensClickable(code, language));
  if (!dialog.open) dialog.showModal();
};

// Connects the Library search, language filter, and topic-card clicks.
const initLibrary = () => {
  const content = document.getElementById("libraryContent");
  content.addEventListener("click", (event) => {
    if (event.target.closest(".syntax-token")) return;
    const card = event.target.closest(".topic-card");
    if (card) openLibraryTopic(card);
  });
  content.addEventListener("keydown", (event) => {
    // A syntax token inside a topic card is its own button. Do not treat
    // Enter/Space on that nested control as a request to open the whole topic.
    if (
      event.target.closest(".syntax-token, button, a, input, select, textarea")
    )
      return;
    const card = event.target.closest(".topic-card");
    if (card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openLibraryTopic(card);
    }
  });

  const dialog = document.getElementById("libraryDialog");
  document
    .getElementById("closeLibraryDialog")
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document
    .getElementById("libraryLanguage")
    .addEventListener("change", filterLibrary);
  document
    .getElementById("librarySearch")
    .addEventListener("input", filterLibrary);
  initSyntaxPopup();
};
