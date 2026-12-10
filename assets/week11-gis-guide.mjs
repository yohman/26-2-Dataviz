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
  for (const link of document.querySelectorAll('[data-gis-link]')) {
    const url = new URL(link.getAttribute('href'), location.href);
    url.searchParams.set('lang', lang);
    if (preview) url.searchParams.set('p', '');
    link.href = url.href;
  }
  document.querySelectorAll('.gis-copy-status').forEach(status => { status.textContent = ''; });
  const allowed=loaded&&(preview||Date.now()>=opening);
  if(allowed)document.querySelectorAll('[data-quake-mode]').forEach(frame=>{
    const href=`data/week11-quake-reference.html?lang=${lang}&mode=${frame.dataset.quakeMode}&v=usgs-20261210-2216`;
    if(frame.getAttribute('src')!==href)frame.setAttribute('src',href);
    frame.title=frame.dataset.quakeMode==='all'?(ja?'地図A：30日間の全体像':'Map A: the whole month'):(ja?'地図B：動く3日間':'Map B: three days in motion');
  });
  $('#gis-content').hidden=!allowed;
  $('#gis-status').hidden=allowed;
  $('#gis-status').textContent=loaded?(ja?'第11週の資料は12月10日 0:00 JST公開です。':'Week 11 materials open December 10 at 00:00 JST.'):
    (ja?'授業資料を読み込んでいます…':'Loading course materials…');
}
$('#gis-lang').onclick=()=>{lang=lang==='ja'?'en':'ja';try{localStorage.setItem('dv-language',lang);}catch{}if(query.has('lang')){query.set('lang',lang);history.replaceState(null,'','?'+query+location.hash);}render();};
for (const button of document.querySelectorAll('[data-copy-prompt]')) {
  button.addEventListener('click', async () => {
    const prompt = document.getElementById(button.dataset.copyPrompt).querySelector(':not([hidden])');
    const status = button.nextElementSibling;
    try {
      await navigator.clipboard.writeText(prompt.textContent);
      status.textContent = lang === 'ja' ? 'コピーしました。' : 'Copied.';
    } catch {
      status.textContent = lang === 'ja' ? 'プロンプトを選択してコピーしてください。' : 'Select the prompt and copy it.';
    }
  });
}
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
