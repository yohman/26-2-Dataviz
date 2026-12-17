// Seconds within 14:46 JST. JMA gives tenths for the quake. Post times
// are whole seconds on the original 311 Twitter Chronicles timeline.
export const cues={timeline:14,bot:52,human:56};
const origin=18.1;
export const scene=t=>t>=cues.human?'human':t>=cues.bot?'bot':'timeline';
const percent=t=>(t-10)*2;
export function chronicles(j){
  const t=(en,ja)=>j?ja:en;
  const ticks=Array.from({length:51},(_,i)=>{
    const second=10+i;
    return `<i style="left:${2*i}%">${second%5?'':`<span>${second===60?'47:00':':'+second}</span>`}</i>`;
  }).join('');
  const post=(key,handle,text,caption)=>`<button type="button" class="ch-post ch-${key}" data-post="${key}" data-at="${cues[key]}" hidden>
    <span><time>14:46:${cues[key]}</time>　${key==='bot'?t('Bot','ボット'):t('Human','人')}　@${handle}</span>
    <strong lang="ja">${text}</strong><small>${caption}</small>
    <img src="assets/images/week12/${key}-post.png" alt="${t('Original tweet','当時のツイート')} @${handle}" hidden>
  </button>`;
  return `<section class="nw nw-chronicles-clock">
    <div class="ch-date">${t('March 11, 2011','2011年3月11日')}　<span>JST</span></div>
    <time class="ch-clock" aria-live="off">14:46:<b>14</b><em>.0</em></time>
    <div class="ch-rail">
      <div class="ch-ticks">${ticks}</div>
      <div class="ch-progress"></div><i class="ch-needle"></i>
      <i class="ch-impact" data-at="18.1" hidden><i></i><i></i><i></i></i>
      <i class="ch-stem ch-machine" data-at="52" hidden></i>
      <i class="ch-stem ch-person" data-at="56" hidden></i>
      <strong class="ch-gap" data-at="56" hidden>${t('4 s','4秒')}</strong>
      <input aria-label="${t('Time in Japan','日本時間')}" type="range" min="10" max="56" step="0.1" value="14">
    </div>
    <div class="ch-origin" data-at="18.1" hidden>
      <time>14:46:18.1</time><strong>${t('Tohoku earthquake','東北地方太平洋沖地震')}</strong>
      <span>${t('Off Sanriku','三陸沖')}　M9.0</span>
    </div>
    <div class="ch-detect" data-at="40.2" hidden><time>14:46:40.2</time>　${t('JMA detects seismic waves','気象庁が地震波を検知')}
      <div data-at="45.6" hidden><time>14:46:45.6</time>　${t('JMA issues its first estimate','気象庁が第1報を発表')}</div>
    </div>
    ${post('bot','zishin3255','緊急地震速報　宮城県沖で地震<br>M4.3　深さ10km　第1報',t('First estimate · excerpt','第1報より抜粋'))}
    ${post('human','tio259','おおう地震',t('“Whoa, an earthquake.”',''))}
    <nav>
      <button type="button" data-play></button>
      <button type="button" data-speed aria-label="${t('Playback speed','再生速度')}">1×</button>
      <button type="button" data-replay aria-label="${t('Replay','最初から')}">↺</button>
    </nav>
  </section>`;
}

export function bindChronicles(root,id,j,sync,initial){
  const find=s=>root.querySelector(s);
  const range=find('input'),seconds=find('.ch-clock b'),decimal=find('.ch-clock em');
  const play=find('[data-play]'),speed=find('[data-speed]');
  const events=[...root.querySelectorAll('[data-at]')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time=initial?.time??cues[id],page=id,frame,previous,fast=false;
  let running=initial?.running??(!reduce&&id!=='human');
  let last,wasRunning,wasFast;
  function paint(value){
    time=Math.min(56,Math.max(10,value));
    const tenth=Math.floor(time*10);
    root.style.setProperty('--hand',percent(time)+'%');
    if(last===tenth&&wasRunning===running&&wasFast===fast)return;
    last=tenth;
    seconds.textContent=Math.floor(tenth/10);
    decimal.textContent='.'+tenth%10;
    range.value=tenth/10;
    range.setAttribute('aria-valuetext','14:46:'+tenth/10+' JST');
    for(const el of events)el.hidden=time<Number(el.dataset.at);
    root.classList.toggle('hit',time>=origin&&time<origin+2);
    root.classList.toggle('posted',time>=52);
    if(time>=50)fast=false;
    speed.disabled=time>=50;
    if(wasFast!==fast)speed.textContent=fast?'4×':'1×';
    if(time>=56)running=false;
    wasRunning=running;wasFast=fast;
    const action=running?(j?'一時停止':'Pause'):(j?'再生':'Play');
    play.setAttribute('aria-label',action);
    const icon=running?'Ⅱ':'▶';
    if(play.textContent!==icon)play.textContent=icon;
    const next=scene(time);
    if(next!==page){page=next;sync(next);}
  }
  function tick(now){
    if(!running)return;
    // End accelerated playback before the posts. Their four-second gap
    // always unfolds in real time, even when skipping the long wait.
    const dt=Math.max(0,(now-previous)/1000);
    previous=now;
    paint(fast?Math.min(50,time+dt*4):time+dt);
    if(running)frame=requestAnimationFrame(tick);
  }
  function seek(value,resume=false){
    cancelAnimationFrame(frame);
    running=resume;
    previous=performance.now();
    paint(value);
    if(running)frame=requestAnimationFrame(tick);
  }
  play.onclick=()=>seek(time>=56?cues.timeline:time,!running);
  speed.onclick=()=>{fast=!fast;paint(time);};
  find('[data-replay]').onclick=()=>{
    fast=false;
    for(const post of root.querySelectorAll('.original')){
      post.classList.remove('original');
      post.querySelector('img').hidden=true;
    }
    seek(cues.timeline,true);
  };
  range.oninput=()=>seek(Number(range.value));
  range.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
  for(const button of root.querySelectorAll('[data-post]')){
    button.onclick=()=>{
      seek(time);
      const img=button.querySelector('img');
      img.hidden=!img.hidden;
      button.classList.toggle('original',!img.hidden);
    };
  }
  function pauseHidden(){if(document.hidden)seek(time);}
  document.addEventListener('visibilitychange',pauseHidden);
  seek(time,running);
  return Object.assign(()=>{
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',pauseHidden);
  },{
    current:()=>({time,running}),
    switchSlide(next){
      if(!Object.hasOwn(cues,next))return false;
      if(next!==page){
        const ahead=cues[next]>time;
        page=next;
        seek(next==='timeline'&&!ahead?origin:cues[next],ahead&&!reduce);
      }
      return true;
    },
    step(direction){
      if(direction===1&&time<origin){seek(origin,running);return true;}
      return false;
    }
  });
}
