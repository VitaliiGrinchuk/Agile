const test = require("node:test");
const assert = require("node:assert/strict");
const week = require("./model.js");

function sampleBoard() {
  const board = week.add(week.start(), "Доклад", 3);
  return week.add(board, "Зачёт", 5);
}

test("Нужны непустое название и оценка из списка", () => {
  assert.throws(() => week.add(week.start(), "   ", 2));
  assert.throws(() => week.add(week.start(), "Доклад", 6));
  const board = week.add(week.start(), "  Доклад  ", 2);
  assert.equal(board.cards[0].title, "Доклад");
});

test("Задачи общего списка не входят в план", () => {
  const board = sampleBoard();
  assert.deepEqual(week.score(board), { planned: 0, done: 0 });
  assert.throws(() => week.close(board));
});

test("Если вернуть задачу в работу, её баллы вычитаются из выполненных", () => {
  const finished = week.move(sampleBoard(), 1, 3);
  const reopened = week.move(finished, 1, 2);
  assert.deepEqual(week.score(finished), { planned: 3, done: 3 });
  assert.deepEqual(week.score(reopened), { planned: 3, done: 0 });
  assert.throws(() => week.move(finished, 1, 7));
});

test("Доклад попадает в историю, зачёт возвращается в общий список", () => {
  const board = week.move(sampleBoard(), 1, 3);
  const sprint = week.move(board, 2, 1);
  const nextWeek = week.close(sprint);

  assert.deepEqual(week.score(sprint), { planned: 8, done: 3 });
  assert.equal(nextWeek.number, 2);
  assert.deepEqual(nextWeek.history[0].finished, ["Доклад"]);
  assert.equal(nextWeek.cards.length, 1);
  assert.equal(nextWeek.cards[0].title, "Зачёт");
  assert.equal(nextWeek.cards[0].stage, 0);
});

test("После записи в JSON и чтения сохраняются и план, и история", () => {
  const board = week.close(week.move(sampleBoard(), 1, 3));
  const saved = JSON.stringify(board);
  assert.deepEqual(JSON.parse(saved), board);
});

test("У одноимённых задач разные номера даже после смены недели", () => {
  const board = week.add(week.start(), "Доклад", 3);
  const nextWeek = week.close(week.move(board, 1, 3));
  const newBoard = week.add(nextWeek, "Доклад", 5);
  assert.equal(newBoard.cards[0].id, 2);
  assert.equal(newBoard.history[0].done, 3);
  assert.equal(newBoard.cards[0].points, 5);
});
