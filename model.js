"use strict";

const stages = ["Общий список", "В спринте", "В работе", "Готово"];
const backlog = 0;
const done = 3;

function start() {
  return { number: 1, goal: "", next: 1, cards: [], history: [] };
}

function add(state, title, points) {
  title = title.trim();
  if (!title || title.length > 100) {
    throw new Error("Укажите название задачи длиной от 1 до 100 символов.");
  }
  if (![1, 2, 3, 5, 8].includes(points)) {
    throw new Error("Выберите оценку из списка.");
  }

  const card = { id: state.next, title, points, stage: backlog };
  return { ...state, next: state.next + 1, cards: [...state.cards, card] };
}

function move(state, id, stage) {
  if (!Number.isInteger(stage) || stage < 0 || stage >= stages.length) {
    throw new Error("Неизвестный этап");
  }

  const cards = state.cards.map(card => {
    if (card.id === id) return { ...card, stage };
    return card;
  });
  return { ...state, cards };
}

function score(state) {
  let planned = 0;
  let completed = 0;

  for (const card of state.cards) {
    if (card.stage === backlog) continue;
    planned += card.points;
    if (card.stage === done) completed += card.points;
  }
  return { planned, done: completed };
}

function finishSprint(state) {
  const result = score(state);
  if (result.planned === 0) {
    throw new Error("В спринте пока нет задач.");
  }

  const finished = [];
  const remaining = [];
  for (const card of state.cards) {
    if (card.stage === done) {
      finished.push(card.title);
    } else {
      remaining.push({ ...card, stage: backlog });
    }
  }

  const record = { number: state.number, goal: state.goal, finished, ...result };
  return {
    number: state.number + 1,
    goal: "",
    next: state.next,
    cards: remaining,
    history: [record, ...state.history]
  };
}

// В браузере модель подключается перед app.js, в тестах через require.
const Week = { start, add, move, score, close: finishSprint, stages };
if (typeof module !== "undefined") {
  module.exports = Week;
}
