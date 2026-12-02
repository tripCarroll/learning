type Store = {
  completed: Record<string, string>;
  quiz: Record<string, number>;
};

type Step = { id: string; title: string; href: string };

const STORE_KEY = "practice.v1";
const THEME_KEY = "practice.theme";

function emptyStore(): Store {
  return { completed: {}, quiz: {} };
}

function load(): Store {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<Store>;
    return {
      completed: parsed.completed ?? {},
      quiz: parsed.quiz ?? {},
    };
  } catch {
    return emptyStore();
  }
}

function save(store: Store): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function idsOf(el: Element): string[] {
  return (el.getAttribute("data-progress-lessons") ?? "").split(/\s+/).filter(Boolean);
}

function renderComplete(store: Store): void {
  document.querySelectorAll<HTMLButtonElement>("[data-complete]").forEach((button) => {
    const id = button.dataset.complete ?? "";
    const done = Boolean(store.completed[id]);
    button.classList.toggle("is-done", done);
    button.setAttribute("aria-pressed", done ? "true" : "false");
    const label = button.querySelector("[data-complete-label]");
    if (label) label.textContent = done ? "Completed" : "Mark complete";
  });
}

function renderBars(store: Store): void {
  document.querySelectorAll<HTMLElement>("[data-progress-bar]").forEach((bar) => {
    const ids = idsOf(bar);
    const done = ids.filter((id) => store.completed[id]).length;
    const fill = bar.querySelector<HTMLElement>("[data-progress-fill]");
    if (fill) fill.style.width = `${ids.length ? (done / ids.length) * 100 : 0}%`;
    bar.setAttribute("aria-valuenow", String(done));
    bar.setAttribute("aria-valuemax", String(ids.length));
    bar.setAttribute("aria-valuemin", "0");
  });
}

function renderCounts(store: Store): void {
  document.querySelectorAll<HTMLElement>("[data-progress-count]").forEach((el) => {
    const ids = idsOf(el);
    const done = ids.filter((id) => store.completed[id]).length;
    const slot = el.querySelector("[data-progress-done]");
    if (slot) slot.textContent = String(done);
    const total = el.querySelector("[data-progress-total]");
    if (total) total.textContent = String(ids.length);
  });
}

function renderRows(store: Store): void {
  document.querySelectorAll<HTMLElement>("[data-lesson-row]").forEach((row) => {
    const id = row.dataset.lessonRow ?? "";
    const done = Boolean(store.completed[id]);
    row.classList.toggle("is-done", done);
    const status = row.querySelector("[data-status]");
    if (status) status.textContent = done ? "Done" : "Not completed";
  });
}

function renderContinue(store: Store): void {
  document.querySelectorAll<HTMLAnchorElement>("[data-continue]").forEach((link) => {
    const raw = link.dataset.sequence;
    if (!raw) return;
    let steps: Step[] = [];
    try {
      steps = JSON.parse(raw) as Step[];
    } catch {
      return;
    }
    if (!steps.length) return;
    const next = steps.find((step) => !store.completed[step.id]) ?? steps[0];
    if (!next) return;
    link.href = next.href;
    const label = link.querySelector("[data-continue-label]");
    const allDone = steps.every((step) => store.completed[step.id]);
    const noneDone = steps.every((step) => !store.completed[step.id]);
    const text = allDone
      ? `Review ${next.title}`
      : noneDone
        ? `Start with ${next.title}`
        : `Continue · ${next.title}`;
    if (label) label.textContent = text;
  });
}

let hydrated = false;

function renderQuiz(store: Store): void {
  const byLesson = new Map<string, { correct: number; answered: number; total: number }>();
  document.querySelectorAll<HTMLElement>("[data-quiz]").forEach((quiz) => {
    const lesson = quiz.dataset.lesson ?? "";
    const index = quiz.dataset.q ?? "0";
    const answer = Number(quiz.dataset.answer);
    const picked = store.quiz[`${lesson}:${index}`];
    quiz.querySelectorAll<HTMLButtonElement>("[data-choice]").forEach((button) => {
      const choice = Number(button.dataset.choice);
      const selected = picked === choice;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", selected ? "true" : "false");
      button.classList.remove("is-correct", "is-wrong", "is-key");
      if (picked !== undefined && choice === answer) button.classList.add("is-key");
      if (selected && choice === answer) button.classList.add("is-correct");
      if (selected && choice !== answer) button.classList.add("is-wrong");
    });
    const result = quiz.querySelector("[data-result]");
    const details = quiz.querySelector("details");
    if (picked === undefined) {
      if (result) result.textContent = "";
    } else {
      const ok = picked === answer;
      if (result) {
        result.textContent = ok
          ? "That's the one."
          : "Not this one. The reason is below.";
      }
      if (!hydrated && details) details.open = true;
    }
    const stat = byLesson.get(lesson) ?? { correct: 0, answered: 0, total: 0 };
    stat.total += 1;
    if (picked !== undefined) {
      stat.answered += 1;
      if (picked === answer) stat.correct += 1;
    }
    byLesson.set(lesson, stat);
  });

  document.querySelectorAll<HTMLElement>("[data-quiz-score]").forEach((el) => {
    const stat = byLesson.get(el.dataset.lesson ?? "");
    if (!stat || stat.answered < stat.total) {
      el.textContent = "";
      return;
    }
    el.textContent =
      stat.correct === stat.total
        ? `${stat.correct} of ${stat.total}. These match the lesson.`
        : `${stat.correct} of ${stat.total} match the lesson. Reread the ones that didn't.`;
  });
}

function render(store: Store): void {
  renderComplete(store);
  renderBars(store);
  renderCounts(store);
  renderRows(store);
  renderContinue(store);
  renderQuiz(store);
}

function currentTheme(): "light" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function applyTheme(theme: "light" | "dark"): void {
  document.documentElement.setAttribute("data-theme", theme);
  const button = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  if (!button) return;
  const dark = theme === "dark";
  button.setAttribute("aria-pressed", dark ? "true" : "false");
  button.setAttribute("aria-label", dark ? "Use light theme" : "Use dark theme");
}

function initNav(): void {
  const toggle = document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
  const nav = document.querySelector<HTMLElement>("#site-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("a")) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  });
}

function initRail(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".lesson-rail a")];
  if (!links.length) return;
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href") ?? ""))
    .filter((section): section is Element => section instanceof Element);
  if (!sections.length || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = `#${visible.target.id}`;
      for (const link of links) link.classList.toggle("is-current", link.getAttribute("href") === id);
    },
    { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.4, 1] },
  );
  for (const section of sections) observer.observe(section);
}

function init(): void {
  const store = load();
  applyTheme(currentTheme());
  render(store);
  hydrated = true;
  initNav();
  initRail();

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const theme = target.closest("[data-theme-toggle]");
    if (theme) {
      const next = currentTheme() === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
      return;
    }

    const reset = target.closest("[data-reset-progress]");
    if (reset) {
      const ok = window.confirm(
        "Reset progress on this browser? Checkmarks and quiz answers on this device will be cleared.",
      );
      if (!ok) return;
      store.completed = {};
      store.quiz = {};
      save(store);
      render(store);
      return;
    }

    const complete = target.closest<HTMLButtonElement>("[data-complete]");
    if (complete?.dataset.complete) {
      const id = complete.dataset.complete;
      if (store.completed[id]) delete store.completed[id];
      else store.completed[id] = new Date().toISOString();
      save(store);
      render(store);
      return;
    }

    const choice = target.closest<HTMLButtonElement>("[data-choice]");
    const quiz = choice?.closest<HTMLElement>("[data-quiz]");
    if (choice && quiz) {
      const lesson = quiz.dataset.lesson ?? "";
      const index = quiz.dataset.q ?? "0";
      const picked = Number(choice.dataset.choice);
      if (Number.isNaN(picked)) return;
      store.quiz[`${lesson}:${index}`] = picked;
      save(store);
      render(store);
      const details = quiz.querySelector("details");
      if (details) details.open = true;
    }
  });
}

init();
