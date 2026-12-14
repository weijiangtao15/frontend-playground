const STORAGE_KEY = "tempo-focus-state-v1";
const SESSION_SECONDS = 25 * 60;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MODE_COPY = {
  design: {
    note: "Shape the first idea before polishing it.",
    rhythm: "Expressive",
    caption: "25 minute design sprint",
  },
  build: {
    note: "Turn the clearest idea into something real.",
    rhythm: "Steady",
    caption: "25 minute build sprint",
  },
  review: {
    note: "Look closely, simplify, and make it stronger.",
    rhythm: "Precise",
    caption: "25 minute review sprint",
  },
};

const elements = {
  body: document.body,
  themeToggle: document.querySelector("#theme-toggle"),
  liveClock: document.querySelector("#live-clock"),
  timerValue: document.querySelector("#timer-value"),
  timerCaption: document.querySelector("#timer-caption"),
  timerToggle: document.querySelector("#timer-toggle"),
  timerReset: document.querySelector("#timer-reset"),
  timerStatus: document.querySelector("#timer-status"),
  ring: document.querySelector("#ring-progress"),
  modeButtons: [...document.querySelectorAll(".mode-button")],
  modeNote: document.querySelector("#mode-note"),
  rhythm: document.querySelector("#rhythm-label"),
  sessionCount: document.querySelector("#session-count"),
  focusMinutes: document.querySelector("#focus-minutes"),
  weekChart: document.querySelector("#week-chart"),
  toast: document.querySelector("#toast"),
};

const saved = readState();
const state = {
  theme: saved.theme ?? "light",
  mode: saved.mode ?? "design",
  secondsLeft: SESSION_SECONDS,
  isRunning: false,
  timerId: null,
  sessions: saved.sessions ?? 0,
  focusMinutes: saved.focusMinutes ?? 0,
  week: Array.isArray(saved.week) && saved.week.length === 7
    ? saved.week
    : [2, 4, 3, 5, 4, 1, 0],
};

function readState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      theme: state.theme,
      mode: state.mode,
      sessions: state.sessions,
      focusMinutes: state.focusMinutes,
      week: state.week,
    }),
  );
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateClock() {
  elements.liveClock.textContent = new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

function renderTimer() {
  elements.timerValue.textContent = formatTime(state.secondsLeft);
  elements.timerValue.dateTime = `PT${state.secondsLeft}S`;
  elements.timerCaption.textContent = MODE_COPY[state.mode].caption;
  elements.timerToggle.textContent = state.isRunning ? "暂停" : "开始专注";
  elements.timerStatus.textContent = state.isRunning ? "In focus" : "Ready";
  elements.timerStatus.classList.toggle("is-running", state.isRunning);

  const circumference = 2 * Math.PI * 104;
  const progress = 1 - state.secondsLeft / SESSION_SECONDS;
  elements.ring.style.strokeDashoffset = String(circumference * progress);
}

function renderModes() {
  elements.body.dataset.mode = state.mode;
  elements.modeNote.textContent = MODE_COPY[state.mode].note;
  elements.rhythm.textContent = MODE_COPY[state.mode].rhythm;

  elements.modeButtons.forEach((button) => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function renderMetrics() {
  elements.sessionCount.textContent = String(state.sessions);
  elements.focusMinutes.textContent = String(state.focusMinutes);

  const today = (new Date().getDay() + 6) % 7;
  elements.weekChart.replaceChildren(
    ...DAYS.map((day, index) => {
      const column = document.createElement("div");
      column.className = "day-column";

      const barWrap = document.createElement("div");
      barWrap.className = "day-bar-wrap";

      const bar = document.createElement("div");
      bar.className = "day-bar";
      const value = Math.max(5, state.week[index] * 18);
      bar.style.height = `${value}%`;
      bar.title = `${day}: ${state.week[index]} sessions`;

      const label = document.createElement("span");
      label.textContent = day;

      barWrap.append(bar);
      column.append(barWrap, label);
      column.style.opacity = index === today ? "1" : "0.72";
      return column;
    }),
  );
}

function renderTheme() {
  elements.body.dataset.theme = state.theme;
  const isDark = state.theme === "dark";
  elements.themeToggle.setAttribute(
    "aria-label",
    isDark ? "切换浅色模式" : "切换深色模式",
  );
  elements.themeToggle.firstElementChild.textContent = isDark ? "☀" : "◐";
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    elements.toast.classList.remove("is-visible");
  }, 2600);
}

function completeSession() {
  window.clearInterval(state.timerId);
  state.timerId = null;
  state.isRunning = false;
  state.secondsLeft = SESSION_SECONDS;
  state.sessions += 1;
  state.focusMinutes += 25;

  const today = (new Date().getDay() + 6) % 7;
  state.week[today] += 1;

  saveState();
  renderTimer();
  renderMetrics();
  showToast("一轮专注完成。今天又向前了一点。");
}

function tick() {
  state.secondsLeft = Math.max(0, state.secondsLeft - 1);
  renderTimer();

  if (state.secondsLeft === 0) {
    completeSession();
  }
}

elements.themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  renderTheme();
  saveState();
});

elements.modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;
    renderModes();
    saveState();
  });
});

elements.timerToggle.addEventListener("click", () => {
  state.isRunning = !state.isRunning;

  if (state.isRunning) {
    state.timerId = window.setInterval(tick, 1000);
  } else {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }

  renderTimer();
});

elements.timerReset.addEventListener("click", () => {
  window.clearInterval(state.timerId);
  state.timerId = null;
  state.isRunning = false;
  state.secondsLeft = SESSION_SECONDS;
  renderTimer();
  showToast("计时器已重置。");
});

renderTheme();
renderModes();
renderMetrics();
renderTimer();
updateClock();
window.setInterval(updateClock, 1000);
