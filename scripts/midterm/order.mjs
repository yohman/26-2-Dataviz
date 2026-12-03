const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
let data,language='ja',last='';
const ja=()=>language==='ja';
$('projection-language').onclick=()=>{language=ja()?'en':'ja';document.documentElement.lang=language;$('projection-language').textContent=ja()?'EN':'JP';render();};
function render(){
  if(!data)return;
  const {groups,order,position}=data,count=order.length,g=groups.find(x=>x.id===order[position]);
  if(!count){
    $('round').textContent=ja()?`中間発表 · ${groups.length}班`:`MIDTERM · ${groups.length} GROUPS`;
    $('now').textContent=ja()?'発表順の抽選':'Presentation draw';
    $('on-deck').textContent=ja()?'10:50〜11:00に準備と抽選。発表は11:00から。':'Prep and draw · 10:50–11:00. Talks start at 11:00.';
  }else if(position<0){
    $('round').textContent=ja()?'10:50〜11:00':'10:50–11:00';
    $('now').textContent=ja()?'グループ準備':'Group prep';
    $('on-deck').textContent=ja()?`11:00から発表 · 最初は第${order[0]}班`:`Talks start at 11:00 · First up: Group ${pad(order[0])}`;
  }else{
    $('round').textContent=g?`${pad(position+1)} / ${pad(count)}`:(ja()?'中間発表':'MIDTERM');
    $('now').textContent=g?(ja()?`第${g.id}班　${g.ja}`:`Group ${pad(g.id)}: ${g.en}`):(ja()?'発表終了':'Presentations complete');
    const next=order[position+1];
    const pause=position===count/2-1;
    $('on-deck').textContent=!g?'':pause?(ja()?'この班の後に休憩':'Intermission after this group'):next?(ja()?`次：第${next}班`:`Up next: Group ${pad(next)}`):'';
  }
  $('projection-list').replaceChildren(...order.map((id,index)=>{
    const group=groups.find(x=>x.id===id),li=document.createElement('li'),number=document.createElement('span');
    number.className='pick';number.textContent=pad(index+1);
    li.className=index===position?'current':index<position?'past':'';
    if(index===position)li.setAttribute('aria-current','step');
    li.append(number,ja()?`第${id}班　${group.ja}`:`G${pad(id)} ${group.en}`);return li;
  }));
}
async function tick(){
  try{
    const response=await fetch('/api/order');if(!response.ok)throw new Error();
    data=await response.json();const key=JSON.stringify(data);
    if(last!==key){last=key;render();}
    $('projection-status').textContent='';
  }catch{$('projection-status').textContent=ja()?'接続を再試行しています…':'Reconnecting to the instructor desk…';}
  finally{setTimeout(tick,1500);}
}
tick();
