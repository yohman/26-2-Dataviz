const DAY=86400000;
export const START=Date.parse('2026-11-10T22:16:00Z'), END=Date.parse('2026-12-10T22:16:00Z');
export const WINDOW=3;

export function quakeRows(csv){
  // The USGS CSV quotes place names that contain commas. Match full fields and unescape doubled quotes.
  const [header,...lines]=csv.trimEnd().split(/\r?\n/);
  const fields=header.replace(/^\uFEFF/,'').split(',');
  const index=Object.fromEntries(fields.map((field,i)=>[field,i]));
  return lines.map(line=>{
    const row=Array.from(line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g),m=>m[1].startsWith('"')?m[1].slice(1,-1).replace(/""/g,'"'):m[1]);
    const number=key=>row[index[key]]?.trim()?Number(row[index[key]]):NaN;
    return {id:row[index.id],type:row[index.type],time:Date.parse(row[index.time]),lon:number('longitude'),lat:number('latitude'),depth:number('depth'),mag:number('mag')};
  });
}
export function inWindow(event,offset){
  const from=START+offset*DAY,until=from+WINDOW*DAY;
  return event.time>=from&&(event.time<until||(until===END&&event.time===END));
}
export function countsPerDay(events){
  const bins=Array(30).fill(0);
  for(const event of events)if(event.time>=START&&event.time<=END)bins[Math.min(29,Math.floor((event.time-START)/DAY))]++;
  return bins;
}

if(typeof document!=='undefined')drawReference();
async function drawReference(){
  const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
  const ja=params.get('lang')==='ja', tr=(en,jp)=>ja?jp:en;
  const mode=['time','demo'].includes(params.get('mode'))?params.get('mode'):'all';
  const inLecture = params.has('slide');
  const colors = inLecture ? {
    depth: ['#b98939','#a63345','#386553'],
    ocean: '#fff', grid: '#eeeae4', land: '#ebe5da', coast: '#c8bfb3',
    range: '#f7eceb', selected: '#a63345', bars: '#baa99f'
  } : {
    depth: ['#f4c46a','#ee846c','#9bbde5'],
    ocean: '#111f1d', grid: '#253730', land: '#394840', coast: '#657268',
    range: '#364330', selected: '#f4c46a', bars: '#89938b'
  };
  const palette=colors.depth,date=new Intl.DateTimeFormat(ja?'ja-JP':'en-GB',{month:'short',day:'numeric',timeZone:'UTC'});
  const display=t=>date.format(t);
  const dateRange=new Intl.DateTimeFormat(ja?'ja-JP':'en-GB',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).formatRange(START,END);
  let active=mode==='time',offset=0,timer=null;
  document.documentElement.lang=ja?'ja':'en';
  document.documentElement.classList.toggle('slide-map',inLecture);
  document.body.classList.toggle('slide-map',inLecture);
  $('heading').textContent=mode==='all'?tr('30 days of earthquakes','30日間の地震'):tr('Earthquakes in motion','地震を時間で見る');
  $('geography').ariaLabel=tr('World map of recorded earthquake epicenters','世界の地震の震央を示した地図');
  $('loading').textContent=tr('Loading earthquake records…','地震データを読み込み中…');
  $('cursor').ariaLabel=tr('Move the three-day time window','3日間の表示範囲を移動');
  $('add').textContent=tr('Filters → Add Filter → time','Filters → Add Filter → time（発生時刻）');
  $('hist-key').textContent=tr('Events per 24 h · UTC','24時間ごとの件数 · UTC');
  $('start').textContent=display(START);
  $('end').textContent=display(END);
  const key=(color,text)=>'<span><i style="--dot:'+color+'"></i>'+text+'</span>';
  $('labels').innerHTML=tr('<strong>Depth</strong>','<strong>深さ</strong>')+key(palette[0],'&lt; 70 km')+key(palette[1],'70–&lt; 300 km')+key(palette[2],'≥ 300 km')+'<span>'+tr('Larger circle = higher magnitude','円が大きいほどマグニチュードが大きい')+'</span>';
  try{
    const request=async(url,method)=>{const r=await fetch(url);if(!r.ok)throw new Error(url);return r[method]();};
    const [csv,land]=await Promise.all([request('usgs-earthquakes-30-days.csv?v=usgs-20261210-2216','text'),request('week11-world-land.geojson','json')]);
    const events=quakeRows(csv).sort((a,b)=>(a.mag||0)-(b.mag||0));
    for(const e of events){e.color=Number.isFinite(e.depth)?palette[e.depth<70?0:e.depth<300?1:2]:'#dfdfd2';e.radius=Number.isFinite(e.mag)?Math.max(1.15,1.1+Math.pow(Math.max(0,e.mag),2)*.16):1.15;}
    const bins=countsPerDay(events),highest=Math.max(...bins,1);
    const base=document.createElement('canvas');
    const map=$('geography'),ctx=map.getContext('2d'),hist=$('hist');
    let w=0,h=0,scale=1,dpr=1;
    const merc=lat=>Math.log(Math.tan(Math.PI/4+Math.max(-67,Math.min(83,lat))*Math.PI/360))*180/Math.PI;
    // Keep the Pacific intact, so earthquakes along opposite shores are easy to compare.
    const wrap=lon=>((lon-(-20)+360)%360)+(-20);
    const x=lon=>w/2+(lon-160)*scale;
    const y=lat=>h/2-(merc(lat)-24)*scale*.72;
    const landPolygons=land.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)
      .filter(polygon=>polygon[0].some(([,lat])=>lat> -60));
    function resize(){
      const b=map.getBoundingClientRect();
      if(!b.width||!b.height)return;
      [w,h]=[b.width,b.height];dpr=Math.min(window.devicePixelRatio||1,2);scale=Math.min(w/361,h/196);
      map.width=base.width=Math.round(w*dpr);map.height=base.height=Math.round(h*dpr);
      const bc=base.getContext('2d');bc.setTransform(dpr,0,0,dpr,0,0);
      bc.fillStyle=colors.ocean;bc.fillRect(0,0,w,h);
      bc.save();bc.beginPath();bc.rect(x(-20),0,360*scale,h);bc.clip();
      bc.strokeStyle=colors.grid;bc.lineWidth=.65;
      for(let i=0;i<360;i+=30){const px=x(i);bc.beginPath();bc.moveTo(px,0);bc.lineTo(px,h);bc.stroke();}
      for(let i=-60;i<=75;i+=15){const py=y(i);bc.beginPath();bc.moveTo(x(-20),py);bc.lineTo(x(340),py);bc.stroke();}
      bc.fillStyle=colors.land;bc.strokeStyle=colors.coast;bc.lineWidth=.55;
      for(const polygon of landPolygons)for(const shift of [-360,0,360]){
        bc.beginPath();
        for(const ring of polygon){
          let prev;
          ring.forEach(([lon,lat],i)=>{
            let px=wrap(lon);
            if(i)px+=360*Math.round((prev-px)/360);
            bc[i?'lineTo':'moveTo'](x(px+shift),y(lat));prev=px;
          });
          bc.closePath();
        }
        bc.fill('evenodd');bc.stroke();
      }
      bc.restore();repaint();
    }
    function repaint(){
      if(!w||!h)return;
      ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(base,0,0);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      let count=0;
      for(const e of events){
        if(active&&!inWindow(e,offset))continue;
        count++;
        if(!Number.isFinite(e.lon)||!Number.isFinite(e.lat))continue;
        ctx.beginPath();ctx.fillStyle=e.color;ctx.globalAlpha=.78;
        ctx.arc(x(wrap(e.lon)),y(e.lat),e.radius*Math.min(1,Math.max(.55,w/900)),0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
      $('tally').textContent=active?tr(count.toLocaleString()+' visible',count.toLocaleString()+'件を表示'):tr(count.toLocaleString()+' events · '+dateRange+' (UTC)',count.toLocaleString()+'件 · '+dateRange+'（UTC）');
      if(!active)return;
      const from=START+offset*DAY,to=from+WINDOW*DAY;
      const dates=display(from)+' – '+display(to)+' (UTC)';
      $('window').textContent=dates;
      $('cursor').setAttribute('aria-valuetext',dates);
      const b=hist.getBoundingClientRect();
      if(!b.width||!b.height)return;
      hist.width=Math.round(b.width*dpr);hist.height=Math.round(b.height*dpr);
      const hc=hist.getContext('2d');hc.scale(dpr,dpr);
      const step=b.width/30,left=offset*step,right=(offset+WINDOW)*step;
      hc.fillStyle=colors.range;hc.fillRect(left,0,right-left,b.height);
      bins.forEach((n,i)=>{const bar=n/highest*(b.height-3);hc.fillStyle=i+.5>=offset&&i+.5<offset+WINDOW?colors.selected:colors.bars;hc.fillRect(i*step+1,b.height-bar,Math.max(1,step-2),bar);});
      hc.strokeStyle=colors.selected;hc.strokeRect(left+.5,.5,Math.max(1,right-left-1),b.height-1);
    }
    function reveal(){active=true;$('add').hidden=true;$('time').hidden=false;resize();}
    function stop(){clearInterval(timer);timer=null;$('play').textContent='▶';$('play').ariaLabel=tr('Play timeline','時間変化を再生');}
    $('loading').hidden=true;
    if(mode==='demo')$('add').hidden=false;
    if(active)reveal();
    stop();
    $('add').onclick=reveal;
    $('cursor').oninput=e=>{stop();offset=Number(e.target.value);repaint();};
    $('play').onclick=()=>{
      if(timer){stop();return;}
      $('play').textContent='❚❚';$('play').ariaLabel=tr('Pause timeline','再生を一時停止');
      timer=setInterval(()=>{offset=offset>=27?0:offset+.25;$('cursor').value=offset;repaint();},170);
    };
    new ResizeObserver(resize).observe($('map'));
    resize();
  }catch{
    $('loading').textContent=tr('The map could not load. Reload or use the USGS source below.','地図を読み込めませんでした。再読み込みするか、下のUSGSの出典を開いてください。');
  }
}
