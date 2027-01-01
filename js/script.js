const STORAGE_KEY = "habitflow-habits-v1";
const THEME_KEY = "habitflow-theme-v1";

const defaultHabits = [
  { id: 1, name: "Practice Python", done: true },
  { id: 2, name: "Drink 3 Litres of Water", done: true },
  { id: 3, name: "Exercise for 20 Minutes", done: false },
  { id: 4, name: "Read a Book", done: false },
  { id: 5, name: "Learn Something New", done: false }
];

const elements = {
  list: document.getElementById("habit-list"),
  empty: document.getElementById("empty-state"),
  form: document.getElementById("add-form"),
  input: document.getElementById("habit-input"),
  addButton: document.getElementById("add-habit-button"),
  cancelButton: document.getElementById("cancel-add"),
  themeButton: document.getElementById("theme-toggle"),
  themeIcon: document.getElementById("theme-icon"),
  themeLabel: document.getElementById("theme-label")
};

let habits = loadHabits();

function loadHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultHabits;
  } catch (error) {
    console.warn("Could not load saved habits:", error);
    return defaultHabits;
  }
}

function saveHabits() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function renderHabits() {
  elements.list.innerHTML = "";
  elements.empty.hidden = habits.length !== 0;

  habits.forEach((habit) => {
    const row = document.createElement("div");
    row.className = `habit-row${habit.done ? " done" : ""}`;

    const check = document.createElement("button");
    check.className = "habit-check";
    check.type = "button";
    check.textContent = habit.done ? "✓" : "";
    check.setAttribute("aria-pressed", String(habit.done));
    check.setAttribute("aria-label", `${habit.done ? "Mark incomplete" : "Mark complete"}: ${habit.name}`);
    check.addEventListener("click", () => {
      habit.done = !habit.done;
      saveHabits();
      renderHabits();
    });

    const name = document.createElement("span");
    name.className = "habit-name";
    name.textContent = habit.name;

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.type = "button";
    remove.textContent = "♧";
    remove.setAttribute("aria-label", `Delete ${habit.name}`);
    remove.title = "Delete habit";
    remove.addEventListener("click", () => {
      habits = habits.filter((item) => item.id !== habit.id);
      saveHabits();
      renderHabits();
    });

    row.append(check, name, remove);
    elements.list.appendChild(row);
  });

  updateSummary();
}

function updateSummary() {
  const total = habits.length;
  const completed = habits.filter((habit) => habit.done).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("completed-stat").textContent = `${completed} / ${total}`;
  document.getElementById("progress-stat").textContent = `${percent}%`;
  document.getElementById("total-stat").textContent = total;
  document.getElementById("ring-percent").textContent = `${percent}%`;

  const ring = document.getElementById("progress-ring");
  ring.style.setProperty("--progress", `${percent}%`);
  ring.setAttribute("aria-label", `${percent} percent complete`);

  const message = percent === 100 && total > 0
    ? "Amazing! You did it today! 🎉"
    : percent >= 50
      ? "Great progress! Keep going ✨"
      : percent > 0
        ? "Nice start. Keep it up! 🌱"
        : "Every small step matters.";
  document.getElementById("progress-message").textContent = message;
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  elements.themeIcon.textContent = isDark ? "☀" : "☾";
  elements.themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
  elements.themeButton.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  localStorage.setItem(THEME_KEY, theme);
}

function openAddForm() {
  elements.form.hidden = false;
  elements.addButton.hidden = true;
  elements.input.focus();
}

function closeAddForm() {
  elements.form.hidden = true;
  elements.addButton.hidden = false;
  elements.input.value = "";
}

elements.addButton.addEventListener("click", openAddForm);
elements.cancelButton.addEventListener("click", closeAddForm);
elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = elements.input.value.trim();
  if (!name) return;

  habits.push({ id: Date.now(), name, done: false });
  saveHabits();
  renderHabits();
  closeAddForm();
});

elements.themeButton.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

const savedTheme = localStorage.getItem(THEME_KEY);
setTheme(savedTheme === "dark" ? "dark" : "light");

const date = new Date();
document.getElementById("today-date").textContent = date.toLocaleDateString(undefined, {
  weekday: "long", month: "long", day: "numeric", year: "numeric"
}).toUpperCase();

renderHabits();
