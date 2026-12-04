const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const node=(tag,text,className)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(className)el.className=className;return el;};
let data,language=new URLSearchParams(location.search).get('lang')==='en'?'en':'ja',busy=false,layout='',materialRefreshAt=0;
const projected=new URLSearchParams(location.search).has('project');
document.documentElement.lang=language;
$('grading').hidden=projected;
const ja=()=>language==='ja';
const t=(en,jp)=>ja()?jp:en;
const clock=(start,offset)=>{
  const [h,m]=start.split(':').map(Number),total=h*60+m+offset;
  return pad(Math.floor(total/60))+':'+pad(total%60);
};
$('projection-language').onclick=()=>{language=t('ja','en');document.documentElement.lang=language;render();};

function link(label,url,className){
  const a=node('a',label,className);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function works(group,brief=false){
  const area=node('div',null,brief?'active-works':'group-works');
  if(!group?.submissions.length){
    if(!brief)area.append(node('p',t('No matched submissions in Weeks 9 or 10.','第9・10週にこの班の提出は見つかりませんでした。')));
    return area;
  }
  for(const item of group.submissions){
    const row=node('div',null,'work-line');
    row.append(node('span',t(`Week ${item.week}`,`第${item.week}週`),`work-week week-${item.week}`));
    row.append(link(brief&&group.submissions.length===1?t('Open submission','提出作品を開く'):item.title,item.graphic,'work-link'));
    if(item.slides)row.append(link(t('Slides','スライド'),item.slides,'slides-link'));
    area.append(row);
  }
  return area;
}
function groupRow(group,index,drawn,section){
  const card=node('li',null,'group-entry'),detail=node('details',null,'group-detail');
  const summary=node('summary',null,'group-summary');
  const info=node('div',null,'group-heading'),names=node('ul',null,'member-names');
  card.dataset.group=group.id;
  if(drawn)card.dataset.index=index;
  const id=t(`Group ${pad(group.id)}`,`第${group.id}班`);
  const title=node('h3',group[language]);
  const small=node('p',id,'group-id'),number=node('b',drawn?pad(index+1):pad(group.id),'pick');
  info.append(small,title);
  if(drawn){
    const start=section.time.split('–')[0],slot=index%(data.order.length/2),length=section.minutes/(data.order.length/2);
    info.append(node('time',`${clock(start,slot*length)}–${clock(start,(slot+1)*length)}`,'slot'));
  }
  for(const member of group.members)names.append(node('li',member[language]));
  const mark=node('span',group.submissions.length?String(group.submissions.length):'·','work-count');
  mark.setAttribute('aria-label',t(`${group.submissions.length} submissions`,`提出 ${group.submissions.length} 件`));
  summary.append(number,info,names,mark);detail.append(summary,works(group));card.append(detail);
  return card;
}
function block(ids,offset,drawn,index){
  const el=node('section',null,`round-block round-${index+1}`);
  const heading=node('header',null,'round-head'),list=node('ol',null,'group-list');
  const section=drawn?data.schedule[index===0?1:3]:null;
  heading.append(node('h2',section?section.label[language]:t('Class roster','班のメンバー')));
  heading.append(node('p',section?section.time:t(`${ids.length} groups`,`全${ids.length}班`)));
  list.append(...ids.map((id,i)=>groupRow(data.groups.find(g=>g.id===id),offset+i,drawn,section)));
  el.append(heading,list);
  return el;
}
function render(){
  $('program-title').textContent=t('Midterm presentations','中間発表');
  $('projection-language').textContent=t('JP','EN');
  $('grading').textContent=t('Grading desk','教員用 評価ページ');
  $('project-view').textContent=projected?t('Setup','進行設定'):t('Projector view','投影用');
  $('project-view').href=`/order?${new URLSearchParams({...(projected?{}:{project:'1'}),lang:language})}`;
  $('day-ribbon').setAttribute('aria-label',t('Class schedule','授業の時間配分'));
  if(!data)return;
  const {groups,order,position,schedule}=data,count=order.length,g=groups.find(x=>x.id===order[position]);
  $('shuffle').textContent=count?t('Shuffle again','もう一度抽選'):t('Randomize groups','発表順を抽選');
  $('shuffle').disabled=busy;
  $('round').textContent=g?`${pad(position+1)} / ${pad(count)}`:t(`${groups.length} groups`,`全${groups.length}班`);
  $('now').textContent=!count?t('Presentation draw','発表順の抽選'):g?t(`Group ${pad(g.id)}: ${g.en}`,`第${g.id}班　${g.ja}`):position<0?t('Group prep','グループ準備'):t('Presentations complete','発表終了');
  const next=order[position+1];
  $('on-deck').textContent=!count?t('Draw during prep. First presentation at 11:00.','準備中に抽選。発表は11:00から。'):
    position<0?t(`First up at 11:00: Group ${pad(order[0])}`,`11:00から発表 · 最初は第${order[0]}班`):
    g&&position===count/2-1?t('Intermission after this group','この班の後に休憩'):next?t(`Up next: Group ${pad(next)}`,`次：第${next}班`):'';
  const key=JSON.stringify([language,groups,order,schedule]);
  if(key!==layout){
    layout=key;
    const expanded=new Set([...document.querySelectorAll('.group-entry:has(details[open])')].map(el=>el.dataset.group));
    $('day-ribbon').replaceChildren(...schedule.map(({label,time})=>{
      const li=node('li');li.append(node('span',time),node('strong',label[language]));return li;
    }));
    if(count){
      const half=count/2;
      $('program-blocks').replaceChildren(block(order.slice(0,half),0,true,0),block(order.slice(half),half,true,1));
    }else $('program-blocks').replaceChildren(block(groups.map(g=>g.id),0,false,0));
    document.querySelectorAll('.group-entry').forEach(el=>{el.querySelector('details').open=expanded.has(el.dataset.group);});
  }
  for(const el of document.querySelectorAll('.group-entry')){
    const i=Number(el.dataset.index),current=i===position;
    el.classList.toggle('is-current',current);el.classList.toggle('is-past',i<position);
    if(current)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
  }
  $('show-controls').hidden=!count;
  $('advance').textContent=position<0?t('Start','発表開始'):position===count-1?t('Finish','発表を終了'):t('Next group','次の班');
  $('previous').textContent=t('Back','戻る');
  $('advance').disabled=busy||position>=count;
  $('previous').disabled=busy||position<0;
  const workKey=JSON.stringify([language,g?.id,g?.submissions]);
  if($('current-work').dataset.key!==workKey){
    $('current-work').dataset.key=workKey;$('current-work').replaceChildren(works(g,true));
  }
  $('grading').href=g?`/?group=${g.id}`:'/';
}
async function post(route,body){
  const response=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!response.ok)throw new Error();
  return response.json();
}
async function refresh(){
  const background=Date.now()>=materialRefreshAt;
  const response=await fetch('/api/order'+(background?'?refresh':''));if(!response.ok)throw new Error();
  if(background)materialRefreshAt=Date.now()+45000;
  const fresh=await response.json();
  if(!busy&&JSON.stringify(fresh)!==JSON.stringify(data)){data=fresh;render();}
}
async function advance(offset){
  if(busy||!data?.order.length)return;
  busy=true;render();
  try{Object.assign(data,await post('position',{position:data.position+offset}));}
  catch{$('projection-status').textContent=t('Could not move to the next slot.','発表順を進められませんでした。');}
  finally{busy=false;render();}
}
$('previous').onclick=()=>advance(-1);
$('advance').onclick=()=>advance(1);

const cards=()=>[...document.querySelectorAll('.group-entry')];
const box=el=>el.getBoundingClientRect();
async function mix(){
  const list=cards();
  if(!list.length||matchMedia('(prefers-reduced-motion: reduce)').matches||!list[0].animate)return null;
  list.forEach(el=>{el.querySelector('details').open=false;});
  $('program-blocks').classList.add('is-drawing');
  const original=list.map(box);
  let slots=list.map((_,i)=>i), motions=[];
  for(let pass=0;pass<4;pass++){
    const old=slots;
    const against=pass%2?3:Math.floor(list.length/2)-1;
    slots=old.map((_,i)=>old[(i+against)%old.length]);
    const move=(i,k)=>`translate(${original[k].left-original[i].left}px,${original[k].top-original[i].top}px)`;
    motions.forEach(m=>m.cancel());
    motions=list.map((el,i)=>el.animate([{transform:move(i,old[i])},{transform:move(i,slots[i])}],{
      duration:[410,510,570,620][pass],easing:'cubic-bezier(.44,.03,.24,1)',fill:'both'
    }));
    await Promise.allSettled(motions.map(m=>m.finished));
  }
  const positions=new Map(list.map(el=>[el.dataset.group,box(el)]));
  motions.forEach(m=>m.cancel());
  return positions;
}
async function settle(from){
  if(!from)return;
  await Promise.allSettled(cards().map(el=>{
    const old=from.get(el.dataset.group),dst=box(el);
    return old?el.animate([{transform:`translate(${old.left-dst.left}px,${old.top-dst.top}px)`},{transform:'none'}],{
      duration:590,easing:'cubic-bezier(.16,1,.3,1)'
    }).finished:Promise.resolve();
  }));
}
$('shuffle').onclick=async()=>{
  if(busy||!data)return;
  busy=true;$('program-blocks').inert=true;render();
  try{
    const result=post('draw',{redraw:true}).then(value=>({value}),()=>({error:true}));
    const [draw,from]=await Promise.all([result,mix()]);
    if(draw.error)throw new Error();
    Object.assign(data,draw.value);render();
    await settle(from);
    $('projection-status').textContent=t('New order saved.','新しい発表順を保存しました。');
  }catch{$('projection-status').textContent=t('Could not draw. Try again.','抽選できませんでした。もう一度お試しください。');}
  finally{$('program-blocks').classList.remove('is-drawing');$('program-blocks').inert=false;busy=false;render();}
};
async function tick(){
  try{if(!busy)await refresh();}
  catch{$('projection-status').textContent=t('Reconnecting to the grading desk…','接続を再試行しています…');}
  finally{setTimeout(tick,1500);}
}
tick();
