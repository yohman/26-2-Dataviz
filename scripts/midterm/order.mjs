const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const node=(tag,text,className)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(className)el.className=className;return el;};
let data,language='ja',last='',busy=false;
const ja=()=>language==='ja';
const t=(en,jp)=>ja()?jp:en;
const clock=(start,offset)=>{
  const [h,m]=start.split(':').map(Number),total=h*60+m+offset;
  return pad(Math.floor(total/60))+':'+pad(total%60);
};
$('projection-language').onclick=()=>{language=t('ja','en');document.documentElement.lang=language;render();};

function groupRow(group,index,drawn,section){
  const card=node('li',null,'group-entry'),info=node('div',null,'group-heading'),names=node('ul',null,'member-names');
  if(drawn&&index===data.position){card.classList.add('is-current');card.setAttribute('aria-current','step');}
  if(drawn&&index<data.position)card.classList.add('is-past');
  const id=t(`Group ${pad(group.id)}`,`第${group.id}班`);
  const title=node('h3',group[language]);
  const small=node('p',id,'group-id'),number=node('b',drawn?pad(index+1):pad(group.id),'pick');
  info.append(small,title);
  if(drawn){
    const start=section.time.split('–')[0],slot=index%(data.order.length/2),length=section.minutes/(data.order.length/2);
    info.append(node('time',`${clock(start,slot*length)}–${clock(start,(slot+1)*length)}`,'slot'));
  }
  for(const member of group.members)names.append(node('li',member[language]));
  card.append(number,info,names);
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
  $('day-ribbon').replaceChildren(...schedule.map(({label,time})=>{
    const li=node('li');li.append(node('span',time),node('strong',label[language]));return li;
  }));
  if(count){
    const half=count/2;
    $('program-blocks').replaceChildren(block(order.slice(0,half),0,true,0),block(order.slice(half),half,true,1));
  }else $('program-blocks').replaceChildren(block(groups.map(g=>g.id),0,false,0));
  $('grading').href=g?`/?group=${g.id}`:'/';
}
async function refresh(){
  const response=await fetch('/api/order');if(!response.ok)throw new Error();
  const fresh=await response.json(),key=JSON.stringify(fresh);
  if(last!==key){last=key;data=fresh;render();}
}
$('shuffle').onclick=async()=>{
  busy=true;$('shuffle').disabled=true;
  try{
    const response=await fetch('/api/draw',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({redraw:true})});
    if(!response.ok)throw new Error();
    Object.assign(data,await response.json());last=JSON.stringify(data);
    $('projection-status').textContent=t('New order saved.','新しい発表順を保存しました。');
  }catch{$('projection-status').textContent=t('Could not draw. Try again.','抽選できませんでした。もう一度お試しください。');}
  finally{busy=false;render();}
};
async function tick(){
  try{if(!busy)await refresh();}
  catch{$('projection-status').textContent=t('Reconnecting to the grading desk…','接続を再試行しています…');}
  finally{setTimeout(tick,1500);}
}
tick();
