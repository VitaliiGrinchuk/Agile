const test=require("node:test");
const assert=require("node:assert/strict");
const week=require("./model.js");
const {start,add,move,score,close}=week;
const sample=add(add(start(),"Зачёт",5),"Доклад",3);
test("Проверка заголовка и оценки",()=>{
  assert.throws(()=>add(start(),"  ",2));
  assert.throws(()=>add(start(),"Доклад",6));
});
test("Идентификаторы и общий список",()=>{
  assert.deepEqual(sample.cards.map(x=>x.id),[1,2]);
  assert.deepEqual(score(sample),{planned:0,done:0});
  assert.throws(()=>close(sample));
});
test("Возврат в работу",()=>{
  const done=move(sample,1,3);
  assert.equal(score(done).done,5);
  assert.equal(score(move(done,1,2)).done,0);
  assert.throws(()=>move(sample,1,7));
});
test("Перенос остатка и история",()=>{
  const s=move(move(sample,1,1),2,3);
  assert.deepEqual(score(s),{planned:8,done:3});
  const t=close(s);
  assert.equal(t.number,2);
  assert.deepEqual(t.history[0].finished,["Доклад"]);
  assert.equal(t.cards[0].stage,0);
  assert.equal(t.cards.length,1);
  assert.equal(sample.cards[1].stage,0);
});
test("Сохранение и восстановление",()=>{
  const t=close(move(sample,1,3));
  assert.deepEqual(JSON.parse(JSON.stringify(t)),t);
});
