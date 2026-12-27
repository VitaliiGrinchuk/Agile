"use strict";

const storageKey = "week.board.v1";
const goal = document.getElementById("goal");
const taskName = document.getElementById("title");
const points = document.getElementById("points");
const finishButton = document.getElementById("close");
const exampleButton = document.getElementById("example");
const notice = document.getElementById("notice");

function loadBoard() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved);
  } catch {
    notice.textContent = "Не удалось открыть сохранённый план.";
  }
  return Week.start();
}

let state = loadBoard();

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    notice.textContent = "";
  } catch {
    notice.textContent = "Браузер не сохранил план. После закрытия вкладки изменения пропадут.";
  }
}

function update(nextState) {
  state = nextState;
  save();
  render();
}

function makeCard(task) {
  const template = document.getElementById("card");
  const card = template.content.firstElementChild.cloneNode(true);
  card.querySelector("small").textContent = "№ " + task.id + ", " + task.points + " б.";
  card.querySelector("p").textContent = task.title;

  const status = card.querySelector("select");
  status.setAttribute("aria-label", "Статус задачи «" + task.title + "»");
  Week.stages.forEach((name, index) => status.add(new Option(name, index)));
  status.value = task.stage;
  status.onchange = () => update(Week.move(state, task.id, Number(status.value)));

  card.querySelector("button").onclick = () => {
    if (confirm("Удалить задачу «" + task.title + "»?")) {
      const cards = state.cards.filter(item => item.id !== task.id);
      update({ ...state, cards });
    }
  };
  return card;
}

function showTasks() {
  const board = document.getElementById("board");
  board.replaceChildren();

  Week.stages.forEach((name, index) => {
    const column = document.createElement("section");
    column.className = "column";
    const tasks = state.cards.filter(task => task.stage === index);
    const title = document.createElement("h2");
    title.textContent = name + " (" + tasks.length + ")";
    column.append(title);

    if (!tasks.length) {
      const empty = document.createElement("small");
      empty.textContent = "Задач пока нет";
      column.append(empty);
    }
    for (const task of tasks) column.append(makeCard(task));
    board.append(column);
  });
}

function showHistory() {
  const history = document.getElementById("history");
  history.replaceChildren();
  if (!state.history.length) {
    history.textContent = "Здесь появятся итоги завершённых недель.";
  }

  for (const sprint of state.history) {
    const entry = document.createElement("article");
    const title = document.createElement("strong");
    title.textContent = "Спринт " + sprint.number + ". " + sprint.goal;
    const result = document.createElement("p");
    result.textContent = "Готово " + sprint.done + " из " + sprint.planned + " баллов.";
    entry.append(title, result);
    for (const name of sprint.finished) {
      const task = document.createElement("div");
      task.textContent = name;
      entry.append(task);
    }
    history.append(entry);
  }
}

function isEmpty() {
  return !state.goal && !state.cards.length && !state.history.length;
}

function render() {
  document.getElementById("week").textContent = "Спринт " + state.number;
  goal.value = state.goal;
  const { planned, done } = Week.score(state);
  const bar = document.getElementById("bar");
  bar.max = planned || 1;
  bar.value = done;
  document.getElementById("score").textContent = "Готово " + done + " из " + planned + " б.";
  finishButton.disabled = planned === 0;
  exampleButton.hidden = !isEmpty();
  showTasks();
  showHistory();
}

document.getElementById("new").onsubmit = event => {
  event.preventDefault();
  try {
    update(Week.add(state, taskName.value, Number(points.value)));
    taskName.value = "";
    taskName.focus();
  } catch (error) {
    notice.textContent = error.message;
  }
};

goal.oninput = () => {
  state.goal = goal.value;
  exampleButton.hidden = !isEmpty();
  save();
};

finishButton.onclick = () => {
  if (confirm("Записать итог и вернуть незавершённые задачи в общий список?")) {
    update(Week.close(state));
  }
};

exampleButton.onclick = () => {
  if (!isEmpty()) return;
  const example = Week.start();
  example.goal = "Подготовиться к семинару в пятницу";
  example.cards = [
    { id: 1, title: "Выбрать тему курсовой", points: 2, stage: 0 },
    { id: 2, title: "Проверить список источников", points: 2, stage: 1 },
    { id: 3, title: "Собрать слайды", points: 3, stage: 2 },
    { id: 4, title: "Написать доклад", points: 3, stage: 3 }
  ];
  example.next = example.cards.length + 1;
  update(example);
};

render();
