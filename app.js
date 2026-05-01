const STORAGE_KEY = "ido_logs";
const DAYS_TO_RENDER = 90;
const EMOTION_META = {
  good: { label: "😄 좋음", priority: 3 },
  neutral: { label: "😐 보통", priority: 2 },
  bad: { label: "😩 힘듦", priority: 1 },
};

const state = {
  logs: [],
  selectedDate: getLocalDateString(new Date()),
  selectedEmotion: null,
  editingId: null,
  statsRange: 7,
};

const el = {
  todayLabel: document.querySelector("#todayLabel"),
  insightText: document.querySelector("#insightText"),
  tileGrid: document.querySelector("#tileGrid"),
  timelineTitle: document.querySelector("#timelineTitle"),
  timelineDateHint: document.querySelector("#timelineDateHint"),
  timelineList: document.querySelector("#timelineList"),
  statGood: document.querySelector("#statGood"),
  statNeutral: document.querySelector("#statNeutral"),
  statBad: document.querySelector("#statBad"),
  statTotal: document.querySelector("#statTotal"),
  rangeBtns: document.querySelectorAll(".segment-btn"),
  weeklyChart: document.querySelector("#weeklyChart"),
  overlay: document.querySelector("#overlay"),
  openComposerBtn: document.querySelector("#openComposerBtn"),
  cancelBtn: document.querySelector("#cancelBtn"),
  entryForm: document.querySelector("#entryForm"),
  contentInput: document.querySelector("#contentInput"),
  formError: document.querySelector("#formError"),
  emotionBtns: document.querySelectorAll(".emotion-btn"),
  composerTitle: document.querySelector("#composerTitle"),
};

initialize();

function initialize() {
  state.logs = loadLogs();
  el.todayLabel.textContent = formatDateKo(new Date());
  bindEvents();
  paintRangeSelection();
  renderAll();
}

function bindEvents() {
  el.openComposerBtn.addEventListener("click", () => openComposer());
  el.cancelBtn.addEventListener("click", closeComposer);
  el.overlay.addEventListener("click", (event) => {
    if (event.target === el.overlay) {
      closeComposer();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !el.overlay.classList.contains("hidden")) {
      closeComposer();
    }
  });

  el.entryForm.addEventListener("submit", handleSubmit);

  el.emotionBtns.forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedEmotion = button.dataset.emotion;
      paintEmotionSelection();
      el.formError.textContent = "";
    });
  });

  el.rangeBtns.forEach((button) => {
    button.addEventListener("click", () => {
      state.statsRange = Number(button.dataset.range);
      paintRangeSelection();
      renderStats();
    });
  });
}

function renderAll() {
  renderTileGrid();
  renderTimeline();
  renderInsight();
  renderStats();
  renderWeeklyChart();
}

function loadLogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidLog);
  } catch (error) {
    return [];
  }
}

function saveLogs() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.logs));
}

function handleSubmit(event) {
  event.preventDefault();
  const content = el.contentInput.value.trim();

  if (!content) {
    el.formError.textContent = "행동 내용을 입력해주세요.";
    return;
  }

  if (!state.selectedEmotion || !EMOTION_META[state.selectedEmotion]) {
    el.formError.textContent = "감정을 선택해주세요.";
    return;
  }

  if (state.editingId) {
    const index = state.logs.findIndex((log) => log.id === state.editingId);
    if (index >= 0) {
      state.logs[index].content = content;
      state.logs[index].emotion = state.selectedEmotion;
      state.logs[index].date = state.selectedDate;
    }
  } else {
    const now = new Date();
    state.logs.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      date: state.selectedDate,
      content,
      emotion: state.selectedEmotion,
      createdAt: now.toISOString(),
    });
  }

  saveLogs();
  closeComposer();
  renderAll();
}

function renderTileGrid() {
  const fragments = [];
  const today = new Date();

  for (let i = DAYS_TO_RENDER - 1; i >= 0; i -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateKey = getLocalDateString(date);
    const records = getLogsByDate(dateKey);
    const stateByDay = getDayState(records);
    const ariaLabel = `${formatDateKo(date)} ${stateByDay === "empty" ? "기록 없음" : EMOTION_META[stateByDay].label}`;

    fragments.push(`
      <button
        class="tile ${state.selectedDate === dateKey ? "is-selected" : ""}"
        data-state="${stateByDay}"
        data-date="${dateKey}"
        aria-selected="${String(state.selectedDate === dateKey)}"
        role="listitem"
        aria-label="${ariaLabel}"
        title="${ariaLabel}"
      ></button>
    `);
  }

  el.tileGrid.innerHTML = fragments.join("");
  el.tileGrid.querySelectorAll(".tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      state.selectedDate = tile.dataset.date;
      renderAll();
    });
  });
}

function renderTimeline() {
  const targetDate = state.selectedDate;
  const isToday = targetDate === getLocalDateString(new Date());
  const logs = getLogsByDate(targetDate).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  el.timelineTitle.textContent = isToday ? "오늘 기록" : "선택 날짜 기록";
  el.timelineDateHint.textContent = targetDate;

  if (logs.length === 0) {
    el.timelineList.innerHTML = `<li class="empty-row">아직 기록이 없습니다. + 버튼으로 빠르게 기록해보세요.</li>`;
    return;
  }

  el.timelineList.innerHTML = logs
    .map((log) => {
      const emotionText = EMOTION_META[log.emotion]?.label ?? "😐 보통";
      return `
      <li class="timeline-item" data-id="${log.id}">
        <div class="timeline-main">
          <p class="timeline-content">${escapeHtml(log.content)}</p>
          <span class="timeline-time">${formatTime(log.createdAt)}</span>
        </div>
        <div>
          <span class="emotion-chip" data-emotion="${log.emotion}">${emotionText}</span>
          <div class="item-actions">
            <button class="icon-btn" data-action="edit" aria-label="기록 수정">✏️</button>
            <button class="icon-btn" data-action="delete" aria-label="기록 삭제">🗑️</button>
          </div>
        </div>
      </li>`;
    })
    .join("");

  el.timelineList.querySelectorAll(".timeline-item").forEach((item) => {
    const id = item.dataset.id;
    const editBtn = item.querySelector('[data-action="edit"]');
    const deleteBtn = item.querySelector('[data-action="delete"]');

    editBtn.addEventListener("click", () => startEdit(id));
    deleteBtn.addEventListener("click", () => removeLog(id));
  });
}

function renderInsight() {
  const recentDays = 7;
  const today = new Date();
  const summary = { good: 0, neutral: 0, bad: 0 };

  for (let i = 0; i < recentDays; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateKey = getLocalDateString(d);
    const dayState = getDayState(getLogsByDate(dateKey));
    if (summary[dayState] !== undefined) {
      summary[dayState] += 1;
    }
  }

  const goodRate = Math.round((summary.good / recentDays) * 100);
  const badTrend = summary.bad >= 3 ? "힘듦이 늘고 있어요. 오늘은 작은 회복 행동을 넣어보세요." : "흐름이 안정적이에요. 지금 리듬을 유지해보세요.";
  el.insightText.textContent = `최근 ${recentDays}일 중 좋음 ${summary.good}일(${goodRate}%), 보통 ${summary.neutral}일, 힘듦 ${summary.bad}일. ${badTrend}`;
}

function renderStats() {
  const summary = getEmotionSummaryByDays(state.statsRange);
  el.statGood.textContent = String(summary.good);
  el.statNeutral.textContent = String(summary.neutral);
  el.statBad.textContent = String(summary.bad);
  el.statTotal.textContent = String(summary.total);
}

function renderWeeklyChart() {
  const weeks = getWeeklyCompletionSeries(8);
  const max = Math.max(...weeks.map((w) => w.count), 1);
  el.weeklyChart.innerHTML = weeks
    .map((week) => {
      const height = Math.max(Math.round((week.count / max) * 100), 8);
      return `
        <article class="week-bar-wrap" aria-label="${week.label} ${week.count}일 기록">
          <div class="week-bar" style="height:${height}px" title="${week.label}: ${week.count}일"></div>
          <span class="week-label">${week.shortLabel}</span>
        </article>
      `;
    })
    .join("");
}

function openComposer(targetLog) {
  if (targetLog) {
    state.editingId = targetLog.id;
    state.selectedEmotion = targetLog.emotion;
    el.contentInput.value = targetLog.content;
    el.composerTitle.textContent = "기록 수정";
  } else {
    state.editingId = null;
    state.selectedEmotion = null;
    el.contentInput.value = "";
    el.composerTitle.textContent = "기록 추가";
  }

  el.formError.textContent = "";
  paintEmotionSelection();
  el.overlay.classList.remove("hidden");
  el.overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => el.contentInput.focus(), 0);
}

function closeComposer() {
  el.overlay.classList.add("hidden");
  el.overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  state.editingId = null;
  state.selectedEmotion = null;
  el.formError.textContent = "";
  paintEmotionSelection();
}

function paintEmotionSelection() {
  el.emotionBtns.forEach((button) => {
    const active = button.dataset.emotion === state.selectedEmotion;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function paintRangeSelection() {
  el.rangeBtns.forEach((button) => {
    const isActive = Number(button.dataset.range) === state.statsRange;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function removeLog(id) {
  const target = state.logs.find((log) => log.id === id);
  if (!target) return;
  const confirmed = window.confirm("이 기록을 삭제할까요?");
  if (!confirmed) return;

  state.logs = state.logs.filter((log) => log.id !== id);
  saveLogs();
  renderAll();
}

function startEdit(id) {
  const target = state.logs.find((log) => log.id === id);
  if (!target) return;
  state.selectedDate = target.date;
  openComposer(target);
}

function getLogsByDate(dateKey) {
  return state.logs.filter((log) => log.date === dateKey);
}

function getDayState(records) {
  if (!records.length) return "empty";
  const best = records.reduce((prev, curr) => {
    if (!EMOTION_META[curr.emotion]) return prev;
    if (!prev) return curr;
    return EMOTION_META[curr.emotion].priority >= EMOTION_META[prev.emotion].priority
      ? curr
      : prev;
  }, null);
  return best?.emotion ?? "empty";
}

function getEmotionSummaryByDays(days) {
  const today = new Date();
  const summary = { good: 0, neutral: 0, bad: 0, total: 0 };

  for (let i = 0; i < days; i += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateKey = getLocalDateString(date);
    const dayLogs = getLogsByDate(dateKey);
    for (const log of dayLogs) {
      if (summary[log.emotion] !== undefined) {
        summary[log.emotion] += 1;
        summary.total += 1;
      }
    }
  }

  return summary;
}

function getWeeklyCompletionSeries(weekCount) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - (weekCount * 7 - 1));
  start.setHours(0, 0, 0, 0);

  const weekMap = [];
  for (let i = 0; i < weekCount; i += 1) {
    weekMap.push(new Set());
  }

  for (const log of state.logs) {
    const logDate = new Date(`${log.date}T00:00:00`);
    if (logDate < start || logDate > today) continue;
    const diff = Math.floor((logDate.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    const weekIndex = Math.floor(diff / 7);
    if (weekIndex >= 0 && weekIndex < weekCount) {
      weekMap[weekIndex].add(log.date);
    }
  }

  return weekMap.map((set, index) => {
    const begin = new Date(start);
    begin.setDate(start.getDate() + index * 7);
    return {
      label: `${begin.getMonth() + 1}/${begin.getDate()} 주`,
      shortLabel: `${begin.getMonth() + 1}/${begin.getDate()}`,
      count: set.size,
    };
  });
}

function isValidLog(log) {
  if (!log || typeof log !== "object") return false;
  if (typeof log.id !== "string") return false;
  if (typeof log.date !== "string") return false;
  if (typeof log.content !== "string") return false;
  if (!["good", "neutral", "bad"].includes(log.emotion)) return false;
  if (typeof log.createdAt !== "string") return false;
  return true;
}

function formatDateKo(date) {
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

function getLocalDateString(date) {
  const offset = date.getTimezoneOffset() * 60 * 1000;
  const localDate = new Date(date.getTime() - offset);
  return localDate.toISOString().slice(0, 10);
}

function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
