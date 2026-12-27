"use strict";
const byId=id=>document.getElementById(id);
const stages=["Общий список","В спринте","В работе","Готово"];
const key="week.board.v1";
const warn=()=>byId("notice").textContent="Память браузера недоступна. Изменения действуют до закрытия страницы.";
let state=Week.start();
try { state=JSON.parse(localStorage.getItem(key)) || state; } catch { warn(); }
function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); } catch { warn(); }
}
function update(next) {state=next;save();render();}
function make(parent,tag,text="",css="") {
  const el=document.createElement(tag);
  el.className=css;el.textContent=text;parent.append(el);return el;
}
function render(){
  byId("week").textContent="Спринт "+state.number;
  byId("goal").value=state.goal;
  const score=Week.score(state);
  byId("score").textContent="Готово "+score.done+" из "+score.planned+" баллов";
  byId("bar").max=score.planned||1;byId("bar").value=score.done;
  byId("close").disabled=!score.planned;
  const board=byId("board");board.replaceChildren();
  stages.forEach((name,i)=>{
    const column=make(board,"section","","column");
    const cards=state.cards.filter(c=>c.stage===i);
    make(column,"h2",name+" ("+cards.length+")");
    if (!cards.length) make(column,"small","Задач пока нет");
    for(const c of cards) {
      const item=make(column,"article");
      const line=make(item,"div","","line");
      make(line,"small","#"+c.id+" / "+c.points+" б.");
      make(line,"button","Удалить").onclick=()=>{
        if(confirm("Удалить задачу «"+c.title+"»?"))
          update({...state,cards:state.cards.filter(x=>x.id!==c.id)});
      };
      make(item,"p",c.title);
      const select=make(item,"select");
      select.setAttribute("aria-label","Статус задачи "+c.title);
      stages.forEach((s,j)=>make(select,"option",s).value=j);
      select.value=i;select.onchange=()=>update(Week.move(state,c.id,Number(select.value)));
    }
  });
  const history=byId("history");history.replaceChildren();
  if(!state.history.length) make(history,"p","Здесь появятся итоги завершённых недель.");
  for(const h of state.history) {
    const row=make(history,"article");
    make(row,"strong","Спринт "+h.number+". "+h.goal);
    make(row,"p","Выполнено "+h.done+" из "+h.planned+" баллов.");
    for(const title of h.finished) make(row,"div",title);
  }
}
byId("new").onsubmit=event=>{
  event.preventDefault();
  try {update(Week.add(state,byId("title").value,Number(byId("points").value)));
    byId("title").value="";byId("title").focus();
  } catch(e){alert(e.message);}
};
byId("goal").oninput=e=>{state.goal=e.target.value;save();};
byId("close").onclick=()=>{
  if(confirm("Записать итог и вернуть незавершённые задачи в общий список?")) update(Week.close(state));
};
render();
