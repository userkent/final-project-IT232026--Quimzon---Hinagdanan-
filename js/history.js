// FILE PURPOSE: History module: filters and displays the practice and quiz results saved in the browser.
// History filters and displays saved practice and quiz attempts.
let historyFilter = "All";

// Returns the status text shown beside a saved attempt.
const getRecordStatusLabel = (record) => {
  if (record.status) return record.status;
  return "Completed";
};

// Builds the History list from saved activity records.
const renderHistory = () => {
  const container = document.getElementById("historyList");
  const records = appData.history.filter(
    (record) => historyFilter === "All" || record.type === historyFilter,
  );

  document.querySelectorAll("[data-history-filter]").forEach((button) => {
    const active = button.dataset.historyFilter === historyFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  if (!records.length) {
    container.innerHTML =
      '<p class="empty-state">No activity yet. Complete a practice or quiz and it will appear here.</p>';
    return;
  }

  container.innerHTML = records
    .map((record) => {
      const details = (record.details || [])
        .map(
          (item, index) => `
          <li>
            <strong>${index + 1}. ${escapeHTML(item.question)}</strong>
            <p class="${item.correct ? "result-correct" : "result-incorrect"}">${item.correct ? "Correct" : "Incorrect"}${item.answered === false ? " · Unanswered" : ""}</p>
            <p>Your answer: ${escapeHTML(item.selected)}</p>
            <p>Correct answer: ${escapeHTML(item.correctAnswer)}</p>
            <p>${escapeHTML(item.explanation)}</p>
          </li>
        `,
        )
        .join("");

      const status = getRecordStatusLabel(record);
      const statusClass =
        status === "Interrupted"
          ? "is-interrupted"
          : status === "Timed Out"
            ? "is-timeout"
            : "is-completed";
      const statusMarkup =
        record.type === "Quiz"
          ? `<span class="exam-status-pill ${statusClass}">${escapeHTML(status)}</span>`
          : "";
      const duration =
        Number(record.durationSeconds) > 0
          ? `<span>${Math.floor(record.durationSeconds / 60)}m ${record.durationSeconds % 60}s</span>`
          : "";
      const reason = record.interruptionReason
        ? `<p class="exam-result-reason">${escapeHTML(record.interruptionReason)}</p>`
        : "";

      return `
        <details class="history-entry">
          <summary>
            <span>${escapeHTML(record.type)} · ${escapeHTML(record.language)}</span>
            <span>${record.total ? `${record.score}/${record.total} · ` : ""}${record.percent}%</span>
          </summary>
          <div class="history-meta">
            ${statusMarkup}
            <span>${escapeHTML(record.level || "Practice")}</span>
            <span>${escapeHTML(record.topic || "All topics")}</span>
            <span>${formatDate(record.date)}</span>
            ${duration}
            ${record.answeredCount !== undefined ? `<span>Answered: ${record.answeredCount}/${record.total}</span>` : ""}
          </div>
          ${reason}
          <div class="history-details"><ol>${details}</ol></div>
        </details>
      `;
    })
    .join("");
};

// Connects the History filter buttons to the list.
const initHistory = () => {
  document.querySelectorAll("[data-history-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      historyFilter = button.dataset.historyFilter;
      renderHistory();
    });
  });
};
