import {studioDeckOpening} from './html-lecture-model.mjs';
const query=new URLSearchParams(location.search),$=s=>document.querySelector(s);
const preview=query.has('p')||['127.0.0.1','localhost','[::1]'].includes(location.hostname);
let lang=query.get('lang');
if(!['ja','en'].includes(lang)){try{lang=localStorage.getItem('dv-language')==='en'?'en':'ja';}catch{lang='ja';}}
let loaded=false,opening=NaN;
function render(){
  const ja=lang==='ja';
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-course-lang]').forEach(el=>{el.hidden=el.dataset.courseLang!==lang;});
  $('#gis-lang').textContent=ja?'EN':'JP';
  $('#gis-lang').ariaLabel=ja?'Switch to English':'日本語に切り替える';
  $('[data-agenda-link]').href=`agenda.html${preview?'?p':''}#week-11`;
  $('[data-map-example]').href=`data/week11-map-starter.html?lang=${lang}${preview?'&p':''}`;
  $('#gis-copy-status').textContent='';
  const allowed=loaded&&(preview||Date.now()>=opening);
  if(allowed)document.querySelectorAll('[data-quake-mode]').forEach(frame=>{
    const href=`data/week11-quake-reference.html?lang=${lang}&mode=${frame.dataset.quakeMode}`;
    if(frame.getAttribute('src')!==href)frame.setAttribute('src',href);
    frame.title=frame.dataset.quakeMode==='all'?(ja?'地図A：30日間の全体像':'Map A: the whole month'):(ja?'地図B：動く3日間':'Map B: three days in motion');
  });
  $('#gis-content').hidden=!allowed;
  $('#gis-status').hidden=allowed;
  $('#gis-status').textContent=loaded?(ja?'第11週の資料は12月10日 0:00 JST公開です。':'Week 11 materials open December 10 at 00:00 JST.'):
    (ja?'授業資料を読み込んでいます…':'Loading course materials…');
}
$('#gis-lang').onclick=()=>{lang=lang==='ja'?'en':'ja';try{localStorage.setItem('dv-language',lang);}catch{}if(query.has('lang')){query.set('lang',lang);history.replaceState(null,'','?'+query+location.hash);}render();};
$('#gis-copy').onclick=async()=>{
  const prompt=$('#map-prompt > :not([hidden])').textContent;
  try{await navigator.clipboard.writeText(prompt);$('#gis-copy-status').textContent=lang==='ja'?'コピーしました。':'Copied.';}
  catch{$('#gis-copy-status').textContent=lang==='ja'?'上のテキストを選んでコピーしてください。':'Select and copy the text above.';}
};
render();
try {
  if(!preview){
    const response=await fetch('content/weeks/11-maps-spatial-thinking.md',{cache:'no-store'});
    if(!response.ok)throw new Error('Schedule unavailable');
    opening=studioDeckOpening(await response.text());
    if(!Number.isFinite(opening))throw new Error('Release time unavailable');
  }
  loaded=true;render();
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}catch{
  $('#gis-status').textContent=lang==='ja'?'公開日時を確認できませんでした。再読み込みしてください。':'Could not check the release schedule. Please reload.';
}
