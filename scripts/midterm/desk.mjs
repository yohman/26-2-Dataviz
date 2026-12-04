const $=id=>document.getElementById(id);
const rubric=[
  ['Question & evidence','Does the graphic answer a clear question with appropriate, accurately represented data?'],
  ['Visual design','Do the chart type, visual encodings, labels, and hierarchy make the answer easy to see?'],
  ['Design iteration & communication','Did the group show how individual ideas led to the final graphic and explain what it reveals?'],
];
const blank=()=>({scores:[null,null,null],comment:'',url:'',material:null});
const pad=n=>String(n).padStart(2,'0');
let state,selected,saveTimer,queue=Promise.resolve();
const dirty=new Set();

async function api(route,body){
  const response=await fetch('/api/'+route,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'The desk did not respond.');
  return data;
}
function status(id,text,error=false){$(id).textContent=text;$(id).classList.toggle('error',error);}
function html(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;}
function https(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}}
function row(id=selected){return state.grades[id]??=blank();}
const complete=r=>r?.scores.every(n=>n!==null);
function renderList(){
  const order=state.order.length?state.order:state.groups.map(g=>g.id);
  const active=state.order[state.position];
  $('group-list').replaceChildren(...order.map((id,index)=>{
    const g=state.groups.find(x=>x.id===id),li=html('li'),b=html('button');
    b.className='group-option';b.type='button';b.setAttribute('aria-current',String(id===selected));
    const indexTag=html('span',state.order.length?pad(index+1):'—');indexTag.className='number';
    const check=html('span',id===active?'Now':complete(state.grades[id])?'✓':'');check.className='done';
    b.append(indexTag,html('span',`G${pad(id)} · ${g.en}`),check);b.onclick=()=>selectGroup(id);li.append(b);return li;
  }));
  const finished=state.order.length&&state.position===state.order.length;
  $('graded').textContent=`${Object.values(state.grades).filter(complete).length}/${state.groups.length} scored`;
  $('slot-status').textContent=finished?'All presentations complete.':active?`On now: Group ${pad(active)} · ${state.position+1} of ${state.order.length}`:state.order.length?'Group prep · presentations begin at 11:00':`${state.groups.length} groups · draw during 10:50–11:00 prep`;
  $('draw').disabled=Boolean(state.order.length);
  $('draw').textContent=state.order.length?'Order drawn':'Draw the order';
  $('lineup-controls').hidden=!state.order.length;
  $('show-prep').disabled=state.position<0;
  $('back').disabled=!state.order.length||state.position<=0;
  $('next').disabled=!state.order.length||Boolean(finished);
  $('next').textContent=state.position<0?'Start presentations':state.position===state.order.length-1?'Finish lineup':'Next group';
}
function materialFor(id){
  const chosen=state.grades[id]?.material;
  if(chosen!==null&&chosen!==undefined)return state.materials.find(x=>x.id===chosen);
  const matches=state.materials.filter(x=>x.group===id&&(x.week??10)===10);
  return matches.length===1?matches[0]:undefined;
}
function renderMaterials(){
  const r=row(),m=materialFor(selected),matches=state.materials.filter(x=>x.group===selected),area=$('links');
  area.replaceChildren();
  const link=(label,url)=>{const a=html('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';area.append(a);};
  const url=https(r.url)||m?.slides;
  if(url)link('Open presentation',url);
  if(m?.graphic)link(`Open Week ${m.week??10} submission`,m.graphic);
  $('submission').replaceChildren(new Option('Automatic Week 10 match by name',''),...state.materials.map(x=>new Option(`Week ${x.week??10} · ${x.group?`G${pad(x.group)} · `:''}${x.submitter} — ${x.title}`,x.id)));
  if(r.material!==null&&!state.materials.some(x=>x.id===r.material))$('submission').add(new Option('Saved selection unavailable',r.material));
  $('submission').value=r.material??'';
  const hint=m?`Week ${m.week??10} · ${m.title}`:matches.length?'Check Weeks 9 and 10 below and choose the work being presented.':'No match yet. Choose a submission or paste a presentation link.';
  const source=state.materialSource==='cached'?' · Live gallery unavailable; using saved links':'';
  status('materials-status',hint+source);
}
function updateScore(){
  const {scores}=row();
  $('total').textContent=complete(row())?`${scores.reduce((a,b)=>a+b,0)} / 15`:`${scores.filter(s=>s!==null).length} / 3 scored`;
  $('rubric').querySelectorAll('button').forEach(b=>{
    const value=b.dataset.mark===''?null:Number(b.dataset.mark);
    b.setAttribute('aria-pressed',String(scores[Number(b.dataset.criterion)]===value));
  });
}
function selectGroup(id){
  selected=id;
  const g=state.groups.find(x=>x.id===id),r=row();
  document.querySelector('.score').hidden=false;
  $('group-kicker').textContent=`GROUP ${pad(id)} · ${g.ja}`;
  $('group-title').textContent=g.en;
  $('comment').value=r.comment;
  $('manual-link').value=r.url;
  renderList();renderMaterials();updateScore();
  status('save-status',dirty.has(id)?'Unsaved changes':r.updatedAt?'Saved':'Not scored yet');
}
function dirtyRow(soon=true){
  dirty.add(selected);status('save-status','Saving…');
  clearTimeout(saveTimer);
  if(soon)saveTimer=setTimeout(flush,350);else flush();
}
function flush(){
  clearTimeout(saveTimer);
  queue=queue.catch(()=>{}).then(async()=>{
    let allSaved=true;
    for(const group of [...dirty]){
      const r=row(group),snapshot=JSON.stringify({group,scores:r.scores,comment:r.comment,url:r.url,material:r.material});
      try{
        await api('grade',JSON.parse(snapshot));
        r.updatedAt=new Date().toISOString();
        if(snapshot===JSON.stringify({group,scores:r.scores,comment:r.comment,url:r.url,material:r.material}))dirty.delete(group);
        if(selected===group&&!dirty.has(group))status('save-status','Saved');
      }catch(error){
        allSaved=false;
        if(selected===group)status('save-status',error.message+' Not saved.',true);
        status('message',`Group ${pad(group)} has unsaved changes.`,true);
      }
    }
    renderList();return allSaved;
  });
  return queue;
}
async function changePosition(position){
  try{
    if(!await flush())return;
    Object.assign(state,await api('position',{position}));
    if(state.order[position])selectGroup(state.order[position]);else renderList();
  }catch(error){status('message',error.message,true);}
}
async function refreshMaterials(){
  $('refresh').disabled=true;
  status('materials-status','Looking for Week 9 and 10 submissions…');
  try{
    Object.assign(state,await api('materials',{}));renderMaterials();
    status('message',state.materialSource==='live'?`${state.materials.length} submissions found across Weeks 9 and 10.`:'Could not reach the gallery. Saved and manually entered links are still available.',state.materialSource!=='live');
  }catch(error){status('message',error.message,true);}
  finally{$('refresh').disabled=false;}
}
function exportGrades(){
  const cell=value=>{let x=String(value??'');if(/^[\s]*[=+@\-]|^[\t\r\n]/.test(x))x="'"+x;return '"'+x.replaceAll('"','""')+'"';};
  const rows=[['Group','Theme','Draw position',...rubric.map(([name])=>name),'Total / 15','Comments','Presentation URL']];
  for(const g of state.groups){
    const r=state.grades[g.id]??blank(),position=state.order.indexOf(g.id)+1;
    rows.push([g.id,g.en,position||'',...r.scores,complete(r)?r.scores.reduce((a,b)=>a+b,0):'',r.comment,https(r.url)||materialFor(g.id)?.slides||'']);
  }
  const a=html('a'),blob=new Blob(['\ufeff'+rows.map(line=>line.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);a.href=url;a.download='seeing-data-midterm-grades.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
for(const [criterion,[name,description]] of rubric.entries()){
  const fields=html('fieldset'),marks=html('div');marks.className='marks';
  for(const mark of [0,1,2,3,4,5,null]){
    const b=html('button',mark??'Clear');b.type='button';b.classList.toggle('unscored',mark===null);
    b.dataset.criterion=criterion;b.dataset.mark=mark??'';
    b.setAttribute('aria-label',`${name}: ${mark??'clear score'}`);
    b.onclick=()=>{row().scores[criterion]=mark;updateScore();dirtyRow(false);};marks.append(b);
  }
  fields.append(html('legend',name),html('p',description),marks);$('rubric').append(fields);
}
$('comment').oninput=()=>{row().comment=$('comment').value;dirtyRow();};
$('manual-link').oninput=()=>{
  const value=$('manual-link').value.trim();
  if(value&&!https(value)){status('save-status','Link not saved. Use a full HTTPS URL.',true);return;}
  row().url=value;renderMaterials();dirtyRow();
};
$('submission').onchange=()=>{row().material=$('submission').value===''?null:Number($('submission').value);renderMaterials();dirtyRow(false);};
$('save').onclick=async()=>{if(await flush()&&!dirty.has(selected))status('save-status','Saved');};
$('refresh').onclick=refreshMaterials;
$('export').onclick=async()=>{if(await flush())exportGrades();};
$('next').onclick=()=>changePosition(state.position+1);
$('back').onclick=()=>changePosition(state.position-1);
async function draw(redraw){
  const prompt=redraw?'Replace the current order with a fresh draw? Scores and comments stay with their groups.':`Draw the order for all ${state.groups.length} groups? This order is saved for the session.`;
  if(!confirm(prompt))return;
  $('draw').disabled=true;
  try{Object.assign(state,await api('draw',{redraw}));selectGroup(state.order[Math.max(0,state.position)]);status('message','Order saved. Leave the projector in prep mode until groups are ready.');}
  catch(error){status('message',error.message,true);renderList();}
}
$('draw').onclick=()=>draw(false);
$('redraw').onclick=()=>draw(true);
$('show-prep').onclick=()=>changePosition(-1);
window.addEventListener('pagehide',()=>{
  for(const group of dirty){
    const {scores,comment,url,material}=row(group);
    fetch('/api/grade',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({group,scores,comment,url,material})}).catch(()=>{});
  }
});
try{
  state=await api('state');
  const linked=Number(new URLSearchParams(location.search).get('group'));
  selectGroup(state.groups.some(g=>g.id===linked)?linked:state.order[Math.max(0,state.position)]??state.groups[0].id);
  $('export').disabled=false;refreshMaterials();
  setInterval(async()=>{
    try{
      const {order,position}=await api('order');
      const newDraw=JSON.stringify(order)!==JSON.stringify(state.order);
      if(newDraw||position!==state.position){
        const wasFollowing=selected===state.order[Math.max(0,state.position)];
        Object.assign(state,{order,position});
        const active=order[Math.max(0,position)];
        if(wasFollowing&&active&&!dirty.has(selected))selectGroup(active);else renderList();
        if(newDraw)status('message','The roster page drew a new order. Scorecards were kept.');
      }
    }catch{/* A later successful poll restores the live lineup. */}
  },1500);
}catch(error){status('message',error.message,true);}
