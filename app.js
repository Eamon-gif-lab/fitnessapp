const storageKey = "pulseboard-fitness-v1";

const exerciseLibrary = [
  {
    name: "Goblet Squat",
    group: "legs",
    equipment: ["dumbbell"],
    goal: ["strength", "fatLoss"],
    icon: "SQ",
    cue: "Keep ribs stacked and drive knees over toes.",
  },
  {
    name: "Push-up",
    group: "push",
    equipment: ["bodyweight"],
    goal: ["strength", "fatLoss"],
    icon: "PU",
    cue: "Brace hard, lower as one line, press the floor away.",
  },
  {
    name: "Dumbbell Row",
    group: "pull",
    equipment: ["dumbbell"],
    goal: ["strength"],
    icon: "RW",
    cue: "Pull elbow toward hip and pause at the top.",
  },
  {
    name: "Romanian Deadlift",
    group: "legs",
    equipment: ["dumbbell", "barbell"],
    goal: ["strength"],
    icon: "DL",
    cue: "Hinge back until hamstrings load, then stand tall.",
  },
  {
    name: "Band Pull-apart",
    group: "pull",
    equipment: ["bands"],
    goal: ["mobility", "strength"],
    icon: "BP",
    cue: "Keep shoulders low and finish with palms wide.",
  },
  {
    name: "Walking Lunge",
    group: "legs",
    equipment: ["bodyweight", "dumbbell"],
    goal: ["fatLoss", "strength"],
    icon: "LN",
    cue: "Take smooth steps and keep front heel heavy.",
  },
  {
    name: "Plank Shoulder Tap",
    group: "core",
    equipment: ["bodyweight"],
    goal: ["fatLoss", "strength"],
    icon: "PL",
    cue: "Move slowly and keep hips quiet.",
  },
  {
    name: "Bike Intervals",
    group: "cardio",
    equipment: ["machine"],
    goal: ["endurance", "fatLoss"],
    icon: "BI",
    cue: "Alternate hard efforts with easy nasal breathing.",
  },
  {
    name: "Tempo Run",
    group: "cardio",
    equipment: ["bodyweight"],
    goal: ["endurance", "fatLoss"],
    icon: "TR",
    cue: "Hold a controlled pace you can sustain without sprinting.",
  },
  {
    name: "Dead Bug",
    group: "core",
    equipment: ["bodyweight"],
    goal: ["mobility", "strength"],
    icon: "DB",
    cue: "Exhale, flatten ribs, and reach long.",
  },
  {
    name: "Hip Airplane",
    group: "mobility",
    equipment: ["bodyweight"],
    goal: ["mobility"],
    icon: "HA",
    cue: "Rotate from the hip while keeping the standing foot rooted.",
  },
  {
    name: "Lat Pulldown",
    group: "pull",
    equipment: ["machine"],
    goal: ["strength"],
    icon: "LP",
    cue: "Start with shoulder blades, then pull elbows down.",
  },
  {
    name: "Dumbbell Floor Press",
    group: "push",
    equipment: ["dumbbell"],
    goal: ["strength"],
    icon: "FP",
    cue: "Touch triceps lightly and press with wrists stacked.",
  },
  {
    name: "World's Greatest Stretch",
    group: "mobility",
    equipment: ["bodyweight"],
    goal: ["mobility", "endurance"],
    icon: "WS",
    cue: "Move through each position with full breaths.",
  },
  {
    name: "Kettlebell Swing",
    group: "legs",
    equipment: ["dumbbell"],
    goal: ["fatLoss", "strength"],
    icon: "SW",
    cue: "Snap the hips and let the arms float.",
  },
];

const defaultState = {
  logs: [],
  completed: {},
  savedPlan: [],
  planPrefs: {
    goal: "strength",
    minutes: 45,
    level: "intermediate",
    equipment: ["bodyweight", "dumbbell"],
  },
};

let state = loadState();
let currentPlan = state.savedPlan.length ? state.savedPlan : buildPlan(state.planPrefs);
let activeFilter = "all";
let timerDuration = 60;
let timerRemaining = 60;
let timerId = null;
let deferredInstallPrompt = null;

const els = {
  navItems: document.querySelectorAll(".nav-item"),
  viewButtons: document.querySelectorAll("[data-target]"),
  views: document.querySelectorAll(".view"),
  sidebarDate: document.getElementById("sidebarDate"),
  sidebarSummary: document.getElementById("sidebarSummary"),
  weeklyMinutes: document.getElementById("weeklyMinutes"),
  weeklyDelta: document.getElementById("weeklyDelta"),
  weeklyCalories: document.getElementById("weeklyCalories"),
  streakCount: document.getElementById("streakCount"),
  setCount: document.getElementById("setCount"),
  routineList: document.getElementById("routineList"),
  generatedList: document.getElementById("generatedList"),
  planSummary: document.getElementById("planSummary"),
  weeklyChart: document.getElementById("weeklyChart"),
  chartMetric: document.getElementById("chartMetric"),
  logForm: document.getElementById("logForm"),
  activityType: document.getElementById("activityType"),
  duration: document.getElementById("duration"),
  intensity: document.getElementById("intensity"),
  intensityLabel: document.getElementById("intensityLabel"),
  notes: document.getElementById("notes"),
  caloriePreview: document.getElementById("caloriePreview"),
  goal: document.getElementById("goal"),
  trainingTime: document.getElementById("trainingTime"),
  trainingTimeLabel: document.getElementById("trainingTimeLabel"),
  level: document.getElementById("level"),
  equipmentGroup: document.getElementById("equipmentGroup"),
  generatePlan: document.getElementById("generatePlan"),
  savePlan: document.getElementById("savePlan"),
  shufflePlan: document.getElementById("shufflePlan"),
  exerciseSearch: document.getElementById("exerciseSearch"),
  libraryFilters: document.getElementById("libraryFilters"),
  exerciseGrid: document.getElementById("exerciseGrid"),
  historyList: document.getElementById("historyList"),
  timerPreset: document.getElementById("timerPreset"),
  timerStart: document.getElementById("timerStart"),
  timerPause: document.getElementById("timerPause"),
  timerReset: document.getElementById("timerReset"),
  timerReadout: document.getElementById("timerReadout"),
  timerProgress: document.getElementById("timerProgress"),
  exportData: document.getElementById("exportData"),
  clearData: document.getElementById("clearData"),
  installApp: document.getElementById("installApp"),
  toast: document.getElementById("toast"),
};

init();

function init() {
  hydratePlannerControls();
  renderAll();
  bindEvents();
  registerServiceWorker();
}

function bindEvents() {
  els.viewButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.target;
      if (target) showView(target);
    });
  });

  els.logForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addLog();
  });

  ["input", "change"].forEach((eventName) => {
    els.duration.addEventListener(eventName, updateCaloriePreview);
    els.intensity.addEventListener(eventName, () => {
      els.intensityLabel.textContent = `${els.intensity.value} / 10`;
      updateCaloriePreview();
    });
    els.activityType.addEventListener(eventName, updateCaloriePreview);
  });

  els.trainingTime.addEventListener("input", () => {
    els.trainingTimeLabel.textContent = `${els.trainingTime.value} min`;
    updatePlanPrefsFromControls();
  });
  els.goal.addEventListener("change", updatePlanPrefsFromControls);
  els.level.addEventListener("change", updatePlanPrefsFromControls);
  els.equipmentGroup.addEventListener("change", updatePlanPrefsFromControls);

  els.generatePlan.addEventListener("click", () => {
    updatePlanPrefsFromControls();
    currentPlan = buildPlan(state.planPrefs);
    renderGeneratedPlan();
    showToast("Workout generated");
  });

  els.savePlan.addEventListener("click", () => {
    state.savedPlan = currentPlan;
    state.completed = {};
    persist();
    renderAll();
    showToast("Plan saved for today");
  });

  els.shufflePlan.addEventListener("click", () => {
    currentPlan = buildPlan(state.planPrefs, true);
    state.savedPlan = currentPlan;
    state.completed = {};
    persist();
    renderAll();
    showToast("Plan shuffled");
  });

  els.chartMetric.addEventListener("change", drawChart);
  window.addEventListener("resize", drawChart);

  els.exerciseSearch.addEventListener("input", renderLibrary);
  els.libraryFilters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    activeFilter = button.dataset.filter;
    els.libraryFilters.querySelectorAll("button").forEach((item) => item.classList.toggle("is-active", item === button));
    renderLibrary();
  });

  els.timerPreset.addEventListener("change", () => {
    timerDuration = Number(els.timerPreset.value);
    timerRemaining = timerDuration;
    stopTimer();
    updateTimer();
  });
  els.timerStart.addEventListener("click", startTimer);
  els.timerPause.addEventListener("click", stopTimer);
  els.timerReset.addEventListener("click", resetTimer);

  els.exportData.addEventListener("click", exportData);
  els.clearData.addEventListener("click", clearData);
  els.installApp.addEventListener("click", installApp);

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    els.installApp.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    els.installApp.hidden = true;
    showToast("PulseBoard installed");
  });
}

function showView(target) {
  els.views.forEach((view) => view.classList.toggle("is-visible", view.id === target));
  els.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.target === target));
}

function hydratePlannerControls() {
  els.goal.value = state.planPrefs.goal;
  els.trainingTime.value = state.planPrefs.minutes;
  els.trainingTimeLabel.textContent = `${state.planPrefs.minutes} min`;
  els.level.value = state.planPrefs.level;
  els.equipmentGroup.querySelectorAll("input").forEach((input) => {
    input.checked = state.planPrefs.equipment.includes(input.value);
  });
  updateCaloriePreview();
}

function updatePlanPrefsFromControls() {
  const equipment = [...els.equipmentGroup.querySelectorAll("input:checked")].map((input) => input.value);
  state.planPrefs = {
    goal: els.goal.value,
    minutes: Number(els.trainingTime.value),
    level: els.level.value,
    equipment: equipment.length ? equipment : ["bodyweight"],
  };
  persist();
  els.planSummary.textContent = `${state.planPrefs.minutes} min - ${state.planPrefs.level}`;
}

function buildPlan(prefs, randomize = false) {
  const goals = {
    strength: ["push", "pull", "legs", "core"],
    fatLoss: ["legs", "push", "cardio", "core"],
    mobility: ["mobility", "core", "legs", "pull"],
    endurance: ["cardio", "legs", "mobility", "core"],
  };
  const targetGroups = goals[prefs.goal] || goals.strength;
  const available = exerciseLibrary.filter((exercise) => {
    const hasEquipment = exercise.equipment.some((item) => prefs.equipment.includes(item));
    const fitsGoal = exercise.goal.includes(prefs.goal);
    return hasEquipment && fitsGoal;
  });

  const ordered = targetGroups.flatMap((group) => available.filter((exercise) => exercise.group === group));
  const fallback = exerciseLibrary.filter((exercise) => exercise.equipment.some((item) => prefs.equipment.includes(item)));
  const pool = ordered.length >= 4 ? ordered : [...ordered, ...fallback];
  const unique = dedupeByName(randomize ? shuffle(pool) : pool);
  const count = prefs.minutes <= 30 ? 4 : prefs.minutes <= 55 ? 5 : 6;
  const levelMap = {
    beginner: { sets: 2, reps: "8-10", rest: 60 },
    intermediate: { sets: 3, reps: "8-12", rest: 75 },
    advanced: { sets: 4, reps: "6-12", rest: 90 },
  };
  const level = levelMap[prefs.level] || levelMap.intermediate;

  return unique.slice(0, count).map((exercise, index) => {
    const isCardio = exercise.group === "cardio";
    const isMobility = exercise.group === "mobility";
    return {
      id: `${exercise.name}-${index}`.replace(/\W+/g, "-").toLowerCase(),
      name: exercise.name,
      group: exercise.group,
      cue: exercise.cue,
      prescription: isCardio
        ? `${Math.max(8, Math.round(prefs.minutes / 4))} min - RPE ${prefs.goal === "endurance" ? "6-7" : "8"}`
        : isMobility
          ? `${level.sets} rounds - 45 sec each side`
          : `${level.sets} sets - ${level.reps} reps`,
      rest: isCardio || isMobility ? "30 sec" : `${level.rest} sec`,
    };
  });
}

function renderAll() {
  renderDate();
  renderMetrics();
  renderRoutine();
  renderGeneratedPlan();
  renderLibrary();
  renderHistory();
  drawChart();
  updateTimer();
}

function renderDate() {
  const now = new Date();
  els.sidebarDate.textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

function renderMetrics() {
  const weekLogs = getLogsForLastDays(7);
  const todayLogs = getLogsForDate(new Date());
  const weeklyMinutes = sum(weekLogs, "duration");
  const todayMinutes = sum(todayLogs, "duration");
  const calories = sum(weekLogs, "calories");
  const checkedCount = Object.values(state.completed).filter(Boolean).length;

  els.weeklyMinutes.textContent = weeklyMinutes;
  els.weeklyDelta.textContent = `${todayMinutes} min today`;
  els.sidebarSummary.textContent = `${todayMinutes} min logged`;
  els.weeklyCalories.textContent = calories;
  els.streakCount.textContent = getStreak();
  els.setCount.textContent = checkedCount;
}

function renderRoutine() {
  els.routineList.innerHTML = "";
  const plan = state.savedPlan.length ? state.savedPlan : currentPlan;
  if (!plan.length) {
    els.routineList.innerHTML = `<div class="empty-state">No workout saved.</div>`;
    return;
  }

  plan.forEach((item) => {
    const row = document.createElement("label");
    row.className = "routine-item";
    row.innerHTML = `
      <input type="checkbox" ${state.completed[item.id] ? "checked" : ""} />
      <span>
        <span class="routine-title">${escapeHtml(item.name)}</span>
        <span class="routine-meta">${escapeHtml(item.prescription)} - rest ${escapeHtml(item.rest)}</span>
      </span>
      <span class="routine-tag">${escapeHtml(item.group)}</span>
    `;
    row.querySelector("input").addEventListener("change", (event) => {
      state.completed[item.id] = event.target.checked;
      persist();
      renderMetrics();
    });
    els.routineList.appendChild(row);
  });
}

function renderGeneratedPlan() {
  els.generatedList.innerHTML = "";
  els.planSummary.textContent = `${state.planPrefs.minutes} min - ${state.planPrefs.level}`;
  currentPlan.forEach((item) => {
    const row = document.createElement("article");
    row.className = "routine-item";
    row.innerHTML = `
      <span class="routine-tag">${escapeHtml(item.group)}</span>
      <span>
        <span class="routine-title">${escapeHtml(item.name)}</span>
        <span class="routine-meta">${escapeHtml(item.prescription)} - ${escapeHtml(item.cue)}</span>
      </span>
      <span class="routine-tag">${escapeHtml(item.rest)}</span>
    `;
    els.generatedList.appendChild(row);
  });
}

function renderLibrary() {
  const query = els.exerciseSearch.value.trim().toLowerCase();
  const filtered = exerciseLibrary.filter((exercise) => {
    const matchesFilter = activeFilter === "all" || exercise.group === activeFilter;
    const matchesQuery = !query || `${exercise.name} ${exercise.group} ${exercise.cue}`.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });

  els.exerciseGrid.innerHTML = "";
  if (!filtered.length) {
    els.exerciseGrid.innerHTML = `<div class="empty-state">No matching movements.</div>`;
    return;
  }

  filtered.forEach((exercise) => {
    const card = document.createElement("article");
    card.className = "exercise-card";
    card.innerHTML = `
      <div class="exercise-visual" aria-hidden="true">${exercise.icon}</div>
      <div>
        <h3>${escapeHtml(exercise.name)}</h3>
        <small>${escapeHtml(exercise.group)}</small>
      </div>
      <p>${escapeHtml(exercise.cue)}</p>
      <div class="exercise-tags">${exercise.equipment.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>
    `;
    els.exerciseGrid.appendChild(card);
  });
}

function renderHistory() {
  els.historyList.innerHTML = "";
  if (!state.logs.length) {
    els.historyList.innerHTML = `<div class="empty-state">No sessions logged yet.</div>`;
    return;
  }

  [...state.logs].reverse().forEach((log) => {
    const item = document.createElement("article");
    item.className = "history-item";
    item.innerHTML = `
      <div>
        <h3>${capitalize(log.type)} - ${log.duration} min</h3>
        <p>${escapeHtml(log.notes || "No notes")}</p>
      </div>
      <div class="history-meta">
        <strong>${log.calories} kcal</strong><br />
        <span>${formatDateTime(log.createdAt)} - RPE ${log.intensity}</span>
      </div>
    `;
    els.historyList.appendChild(item);
  });
}

function drawChart() {
  const canvas = els.weeklyChart;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  const pad = 34;
  const metric = els.chartMetric.value;
  const days = getLastDays(7);
  const values = days.map((day) => {
    const logs = getLogsForDate(day);
    if (metric === "calories") return sum(logs, "calories");
    if (metric === "intensity") return Math.round(avg(logs, "intensity"));
    return sum(logs, "duration");
  });
  const max = Math.max(10, ...values);
  const barGap = 12;
  const barWidth = Math.max(24, (width - pad * 2 - barGap * 6) / 7);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#dce2ea";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, height - pad);
  ctx.lineTo(width - pad / 2, height - pad);
  ctx.stroke();

  days.forEach((day, index) => {
    const value = values[index];
    const barHeight = Math.round(((height - pad * 2) * value) / max);
    const x = pad + index * (barWidth + barGap);
    const y = height - pad - barHeight;
    const color = index % 3 === 0 ? "#0f8f8d" : index % 3 === 1 ? "#df614f" : "#b98513";

    roundedRect(ctx, x, y, barWidth, barHeight || 3, 6, color);

    ctx.fillStyle = "#16191f";
    ctx.font = "700 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(value ? String(value) : "0", x + barWidth / 2, Math.max(16, y - 8));

    ctx.fillStyle = "#66707f";
    ctx.font = "700 11px Inter, system-ui, sans-serif";
    ctx.fillText(day.toLocaleDateString(undefined, { weekday: "short" }), x + barWidth / 2, height - 10);
  });
}

function addLog() {
  const duration = clamp(Number(els.duration.value), 1, 300);
  const intensity = clamp(Number(els.intensity.value), 1, 10);
  const type = els.activityType.value;
  const log = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    type,
    duration,
    intensity,
    calories: estimateCalories(type, duration, intensity),
    notes: els.notes.value.trim(),
    createdAt: new Date().toISOString(),
  };

  state.logs.push(log);
  els.notes.value = "";
  persist();
  renderAll();
  showToast("Session saved");
}

function updateCaloriePreview() {
  const calories = estimateCalories(els.activityType.value, Number(els.duration.value), Number(els.intensity.value));
  els.caloriePreview.textContent = `${calories} kcal`;
}

function estimateCalories(type, duration, intensity) {
  const base = {
    strength: 5.8,
    cardio: 7.4,
    mobility: 3.4,
    conditioning: 8.2,
  }[type] || 5;
  return Math.round(Math.max(0, duration) * base * (0.72 + intensity / 18));
}

function startTimer() {
  if (timerId) return;
  if (timerRemaining <= 0) timerRemaining = timerDuration;
  timerId = window.setInterval(() => {
    timerRemaining -= 1;
    updateTimer();
    if (timerRemaining <= 0) {
      stopTimer();
      showToast("Timer complete");
    }
  }, 1000);
}

function stopTimer() {
  window.clearInterval(timerId);
  timerId = null;
}

function resetTimer() {
  stopTimer();
  timerRemaining = timerDuration;
  updateTimer();
}

function updateTimer() {
  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;
  const progress = timerDuration ? timerRemaining / timerDuration : 0;
  const circumference = 326.73;
  els.timerReadout.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  els.timerProgress.style.strokeDashoffset = String(circumference * (1 - progress));
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `pulseboard-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast("Data exported");
}

function clearData() {
  const confirmed = window.confirm("Clear all PulseBoard data?");
  if (!confirmed) return;
  state = structuredClone(defaultState);
  currentPlan = buildPlan(state.planPrefs);
  persist();
  hydratePlannerControls();
  renderAll();
  showToast("Data cleared");
}

async function installApp() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  els.installApp.hidden = true;
  if (choice.outcome === "accepted") {
    showToast("Installing PulseBoard");
  }
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {
      showToast("Offline mode could not start");
    });
  });
}

function getLogsForLastDays(count) {
  const start = startOfDay(new Date());
  start.setDate(start.getDate() - count + 1);
  return state.logs.filter((log) => new Date(log.createdAt) >= start);
}

function getLastDays(count) {
  return [...Array(count)].map((_, index) => {
    const date = startOfDay(new Date());
    date.setDate(date.getDate() - (count - 1 - index));
    return date;
  });
}

function getLogsForDate(date) {
  const target = startOfDay(date).getTime();
  return state.logs.filter((log) => startOfDay(new Date(log.createdAt)).getTime() === target);
}

function getStreak() {
  let streak = 0;
  const cursor = startOfDay(new Date());
  while (true) {
    if (!getLogsForDate(cursor).length) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function loadState() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      planPrefs: { ...defaultState.planPrefs, ...(parsed.planPrefs || {}) },
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function persist() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function sum(items, key) {
  return items.reduce((total, item) => total + Number(item[key] || 0), 0);
}

function avg(items, key) {
  if (!items.length) return 0;
  return sum(items, key) / items.length;
}

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function formatDateTime(value) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function capitalize(value) {
  return value.slice(0, 1).toUpperCase() + value.slice(1);
}

function clamp(value, min, max) {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function dedupeByName(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (seen.has(item.name)) return false;
    seen.add(item.name);
    return true;
  });
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function roundedRect(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x, y + height);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => els.toast.classList.remove("is-visible"), 2200);
}
