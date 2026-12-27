"use strict";
const Week = (() => {
  function start() {
    return {number:1, goal:"", next:1, cards:[], history:[]};
  }
  function add(state, title, points) {
    title = title.trim();
    if (!title || title.length > 100 || ![1,2,3,5,8].includes(points))
      throw Error("Введите задачу и выберите оценку");
    const card = {id:state.next, title, points, stage:0};
    return {...state, next:state.next+1, cards:[...state.cards,card]};
  }
  function move(state, id, stage) {
    if (![0,1,2,3].includes(stage)) throw Error("Неизвестный этап");
    return {...state, cards:state.cards.map(c=>c.id===id?{...c,stage}:c)};
  }
  function score(state) {
    const sum = list => list.reduce((s,c)=>s+c.points,0);
    const planned = sum(state.cards.filter(c=>c.stage>0));
    const done = sum(state.cards.filter(c=>c.stage===3));
    return {planned, done};
  }
  function close(state) {
    const result = score(state);
    if (!result.planned) throw Error("В спринте пока нет задач");
    const finished = state.cards.filter(c=>c.stage===3).map(c=>c.title);
    const row = {number:state.number, goal:state.goal, finished, ...result};
    return {...state, number:state.number+1, goal:"",
      cards:state.cards.filter(c=>c.stage!==3).map(c=>({...c,stage:0})),
      history:[row,...state.history]};
  }
  return {start,add,move,score,close};
})();
if (typeof module !== "undefined") module.exports = Week;
