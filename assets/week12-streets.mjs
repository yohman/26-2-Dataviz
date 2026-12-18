import {streets,loadScores} from './week12-minami.mjs?v=names12';
import {xml} from './week12-graph.mjs?v=force12';

const {nodes,edges}=streets;
const A=9923851194,B=1436490530;
export const closure=edges.findIndex(([u,v])=>u===1436491382&&v===7051637728);
const ids=['streets','hops','meters','access','bottleneck','osmnx'];
const adjacency=new Map(nodes.map(n=>[n.id,[]]));
edges.forEach(([a,b],i)=>{
  adjacency.get(a).push([b,i]);
  adjacency.get(b).push([a,i]);
});
// A step costs more than every street combined, so metres only break hop ties.
const step=edges.reduce((total,e)=>total+e[2],1);
export function walk({unit=false,blocked=new Set(),origin=A,target=B}={}){
  const dist=new Map([[origin,0]]),prev=new Map(),queue=[[origin,0]];
  while(queue.length){
    const [u,min]=queue.pop();
    if(min!==dist.get(u))continue;
    for(const [v,i] of adjacency.get(u)){
      if(blocked.has(i))continue;
      const cost=min+edges[i][2]+(unit?step:0);
      if(cost>=(dist.get(v)??Infinity))continue;
      dist.set(v,cost);
      prev.set(v,[u,i]);
      queue.push([v,cost]);
    }
    queue.sort((a,b)=>b[1]-a[1]);
  }
  const path=[];
  for(let v=target;prev.has(v);){
    const [u,i]=prev.get(v);
    path.unshift(i);v=u;
  }
  return {dist,path,length:dist.has(target)?path.reduce((sum,i)=>sum+edges[i][2],0):Infinity};
}

const defaultSpeed=80;
let walkingSpeed=defaultSpeed;
export function within(result,minutes,speed=defaultSpeed){
  return new Set(nodes.filter(n=>result.dist.get(n.id)<=minutes*speed).map(n=>n.id));
}
const pathD=points=>'M'+points.join('L');
function trace(result){
  if(!result.path.length)return '';
  return pathD(result.path.flatMap((i,k)=>{
    const [a,b,,line]=edges[i];
    const points=result.dist.get(a)>result.dist.get(b)?[...line].reverse():line;
    return k?points.slice(1):points;
  }));
}
// Locate the nearest point along a polyline for mouse and touch. Short segments
// remain selectable even when the whole neighborhood fits on a phone.
function nearest(x,y,limit){
  let best=null,min=limit*limit;
  edges.forEach((edge,i)=>{
    const line=edge[3];
    for(let k=1;k<line.length;k++){
      const [a,b]=line[k-1],dx=line[k][0]-a,dy=line[k][1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
      const px=a+t*dx,py=b+t*dy,d=(x-px)**2+(y-py)**2;
      if(d<min){min=d;best={i,px,py};}
    }
  });
  return best;
}
function map(id,j){
  const central=id==='bottleneck',peak=Math.max(...loadScores);
  const [cx,cy]=nodes.find(n=>n.id===A).xy;
  const paths=edges.map(([u,v,m,line,name],i)=>{
    const score=loadScores[i];
    const style=central?'style="stroke-width:'+(3+score*195)+';stroke:'+(score===peak?'#ffd05a':'#91b8c9')+'"':'';
    return `<path data-segment="${i}" d="${pathD(line)}" ${style}><title>${xml(name||(j?'名称なし':'Unnamed path'))} · ${Math.round(m)} m${central?' · '+(score*100).toFixed(1)+'%':''}</title></path>`;
  }).join('');
  const dots=nodes.map(({id:n,xy:[x,y]})=>`<circle data-junction="${n}" cx="${x}" cy="${y}" r="5.8" ${id==='streets'?'role="button" tabindex="0" aria-pressed="false"':''} aria-label="${j?'交差点・端点 ':'Junction or endpoint '}${n}"/>`).join('');
  const rails=streets.rails.map(line=>`<path class="tracks" d="${pathD(line)}"/>`).join('');
  const station=j?'南柏駅':'Minami-Kashiwa Station',campus=j?'麗澤大学':'Reitaku University';
  const marker=(n,name,offset)=>{
    const [x,y]=nodes.find(node=>node.id===n).xy;
    return `<g data-place="${n}" transform="translate(${x} ${y})"><circle r="23"/><text y="${offset}">${name}</text></g>`;
  };
  return `<svg viewBox="-760 -270 1520 2050" class="campus" aria-label="${station} → ${campus}" role="group">
    ${rails}
    ${id==='access'?`<circle class="radius" cx="${cx}" cy="${cy}"/>`:''}
    <g>${paths}</g><g>${dots}</g>
    <path class="baseline"/><path class="journey" pathLength="1"/>
    <g class="places">${marker(A,station,-52)}${marker(B,campus,87)}</g>
    <path class="scale" d="M-670 1620v20h250v-20"/><text class="units" x="-670" y="1600">250 m</text>
    <path class="preview"/><g class="blocks"></g>
  </svg>`;
}
export function streetSlide(id,title,j){
  if(!ids.includes(id))return;
  const t=(a,b)=>j?b:a;
  const descriptions={
    streets:t('A dot marks a junction or endpoint. A line follows a street or path.','交差点や行き止まりが点。道路や歩道が線。'),
    hops:t('Count each segment as one step.','どの区間も1歩として数える。'),
    meters:t('Add the lengths of the segments.','区間ごとの長さを足す。'),
    access:t('Walking from the station.','南柏駅から歩いて行ける範囲。'),
    bottleneck:t('Thicker lines show where more shortest paths overlap.','最短経路が多く重なる道ほど、線が太くなる。'),
    osmnx:t('From OpenStreetMap to a Python graph','OpenStreetMapからPythonのグラフへ')
  };
  const demo=id==='osmnx';
  const links=`<a href="https://colab.research.google.com/github/yohman/26-2-Dataviz/blob/main/data/week12-streets.ipynb" target="_blank" rel="noopener">${t('Open in Colab','Colabで開く')} ↗</a>
    <a href="data/week12-streets.ipynb" download>.ipynb ↓</a><a href="data/minami-kashiwa.osm.bz2" download>.osm.bz2 ↓</a>`;
  return `<section class="nw nw-street nw-${id}">
    <div><small>${t('Minami-Kashiwa　/　Chiba','千葉県　/　南柏駅周辺')}</small>
    <header><h1>${title}</h1><p>${descriptions[id]}</p></header>
    <div data-result aria-live="polite"></div>
    ${['hops','meters','access'].includes(id)?`<div class="walk-settings">
      <label><span>${t('Walking speed','歩く速さ')}</span><input data-speed type="range" min="30" max="120" step="5" value="${walkingSpeed}" aria-label="${t('Walking speed','歩く速さ')}"><span data-pace></span></label>
      ${id==='access'?`<label><span data-time></span><input data-minutes type="range" min="1" max="30" value="15" aria-label="${t('Walking minutes','徒歩の分数')}"><span data-range></span></label>`:''}
    </div>
    <div class="road-tools">
      <p>${t('Click a street to close it. Click × to reopen.','道をクリックして閉鎖。× で解除。')}</p>
      <button data-close>${t('Add a barrier','通行止めを追加')}</button>
      <button data-undo>${t('Undo','戻す')}</button>
      <button data-clear>${t('Reset','リセット')}</button>
    </div>`:''}
    ${id==='bottleneck'?'<button data-detour></button>':''}
    ${demo?links:''}
    <output data-inspect aria-live="polite"></output></div>
    ${demo?`<pre><code><b>import</b> osmnx <b>as</b> ox

G = ox.graph_from_xml(
    <em>"minami-kashiwa.osm.bz2"</em>,
    bidirectional=<b>True</b>
)

path = ox.routing.shortest_path(
    G, A, B, weight=<em>"length"</em>
)</code></pre>`:'<div class="nw-map"></div>'}
    <a class="nw-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL / OSMnx</a></section>`;
}
// Compare the two ends of the most central segment, independently of the campus trip.
export function bottleneck(){
  const index=loadScores.indexOf(Math.max(...loadScores));
  const [origin,target,length,line]=edges[index];
  const alternate=walk({origin,target,blocked:new Set([index])});
  return {index,line,length,alternate,share:loadScores[index]};
}

function bindBottleneck(root,svg,j,clear){
  const t=(a,b)=>j?b:a,find=q=>root.querySelector(q);
  const {index,line,length,alternate,share}=bottleneck();
  const heading=find('h1'),subtitle=find('header p'),button=find('[data-detour]');
  const title=heading.textContent,caption=subtitle.textContent;
  const result=find('[data-result]'),info=find('[data-inspect]');
  const [a,b]=[line[0],line.at(-1)],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
  const metres=Math.round(length),detour=Math.round(alternate.length);
  const overview=svg.getAttribute('viewBox').split(' ').map(Number);
  const points=alternate.path.flatMap(i=>edges[i][3]);
  const bounds=[0,1].map(k=>points.map(pt=>pt[k]));
  const detail=bounds.map(values=>Math.min(...values)-29)
    .concat(bounds.map(values=>Math.max(...values)-Math.min(...values)+58));
  const ends=[a,b].map(([cx,cy],i)=>`<circle cx="${cx}" cy="${cy}" r="2.5"/>
    <text x="${cx+5}" y="${cy+2}">${i?'B':'A'}</text>`).join('');
  svg.insertAdjacentHTML('beforeend',`
    <g class="street-focus">

      <g transform="translate(${x} ${y})">
        <circle r="69"/><path d="M50 -48l110 -110h120"/>
        <text x="165" y="-183">${metres} m</text>
      </g>
      <path class="focus-line" d="${pathD(line)}"/>
    </g>
    <g class="street-detail">
      <path class="closed" d="${pathD(line)}"/>
      <path class="reroute" d="${trace(alternate)}" pathLength="1"/>
      <path class="cross" transform="translate(${x} ${y})" d="M-3 -3L3 3M-3 3L3 -3"/>
      ${ends}
    </g>`);
  let closed=false,frame;
  function zoom(target){
    cancelAnimationFrame(frame);
    const from=svg.getAttribute('viewBox').split(' ').map(Number);
    const start=performance.now(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function move(now){
      const f=reduce?1:Math.min(1,Math.max(0,now-start)/650);
      const k=f*f*(3-2*f);
      svg.setAttribute('viewBox',from.map((v,i)=>v+(target[i]-v)*k).join(' '));
      if(f<1)frame=requestAnimationFrame(move);
    }
    move(start);
  }
  function show(){
    root.classList.toggle('is-detour',closed);
    heading.textContent=closed?t('What if it closes?','この道が通れなくなったら？'):title;
    subtitle.textContent=closed?t('The same two junctions, A and B.','同じ交差点AとBの間を歩く。'):caption;
    result.innerHTML=closed?
      `<span class="direct-distance">${t('Direct','通常')}　${metres} m</span><strong>${detour} m</strong>${t('Shortest detour','最短の迂回路')}`:
      `<strong>${(share*100).toFixed(1)}%</strong>${t('of all shortest paths use this '+metres+' m stretch.','の最短経路が、この'+metres+' mの区間を通る。')}`;
    button.textContent=closed?t('← Reopen street','← 通行止めを解除'):t('Close this street →','この道を通行止めにする →');
    info.textContent=closed?'':t('Edge betweenness','エッジ媒介中心性');
    svg.setAttribute('aria-label',closed?t('A to B, '+detour+' m detour','AからBまでの迂回路、'+detour+' m'):title);
  }
  function toggle(){
    clear(svg);
    closed=!closed;
    show();
    zoom(closed?detail:overview);
  }
  button.onclick=toggle;
  svg.addEventListener('click',e=>{
    if(closed||e.target.closest('.street-focus')||e.target.closest('[data-segment]')?.dataset.segment===String(index)){
      e.stopImmediatePropagation();
      toggle();
    }
  },true);
  show();
  return ()=>cancelAnimationFrame(frame);
}

export function bindStreets(root,id,j){
  const t=(a,b)=>j?b:a,find=q=>root.querySelector(q);
  const field=find('.nw-map'),result=find('[data-result]'),output=find('[data-inspect]');
  const access=id==='access',central=id==='bottleneck',unit=id==='hops';
  field.innerHTML=map(id,j);
  const svg=find('svg.campus'),segments=[...svg.querySelectorAll('[data-segment]')],dots=[...svg.querySelectorAll('[data-junction]')];
  if(!find('.road-tools')){
    if(central)output.textContent=t('Edge betweenness','エッジ媒介中心性');
    else result.textContent=t('Select a junction.','交差点を選んでみよう。');
    const initial=output.textContent;
    let chosen;
    function pick(target){
      const dot=target.closest('[data-junction]'),line=target.closest('[data-segment]');
      chosen=dot&&dot!==chosen?dot:null;
      const n=chosen?+chosen.dataset.junction:null;
      const links=adjacency.get(n)||[],neighbors=new Set(links.map(([v])=>v));
      segments.forEach((el,i)=>{
        const hit=links.some(([,k])=>k===i);
        el.classList.toggle('adjacent',hit||el===line);
        el.classList.toggle('nw-dim',!!chosen&&!hit);
      });
      dots.forEach(el=>{
        el.classList.toggle('nw-dim',!!chosen&&el!==chosen&&!neighbors.has(+el.dataset.junction));
        el.setAttribute('aria-pressed',String(el===chosen));
      });
      output.textContent=chosen?t(`${links.length} incident ends · ${neighbors.size} neighbors`,`接続端 ${links.length}本・隣の点 ${neighbors.size}個`):line?.textContent||initial;
    }
    const dispose=central?bindBottleneck(root,svg,j,pick):undefined;
    svg.onclick=e=>pick(e.target);
    svg.onkeydown=e=>{
      if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();e.stopPropagation();pick(e.key==='Escape'?svg:e.target);}
    };
    return dispose;
  }

  const barriers=new Map(),history=[],baseline=walk({unit});
  const speed=find('[data-speed]'),minutes=find('[data-minutes]'),journey=find('.journey'),preview=find('.preview');
  let current=baseline;
  svg.classList.add('editable');
  const format=m=>Math.round(m).toLocaleString('en-US')+' m';
  function draw(recompute=true){
    const blocked=new Set(barriers.keys());
    // A uniform change of pace changes time and reach, not the route.
    if(recompute)current=blocked.size?walk({unit,blocked}):baseline;
    const pace=t(walkingSpeed+' m/min','分速'+walkingSpeed+' m');
    find('[data-pace]').textContent=pace;
    speed.setAttribute('aria-valuetext',pace);
    const {length,path,dist}=current;
    const reachable=Number.isFinite(length);
    if(access){
      const min=+minutes.value,range=min*walkingSpeed;
      const before=within(baseline,min,walkingSpeed),after=within(current,min,walkingSpeed);
      const duration=t(min+' min',min+'分');
      find('[data-time]').textContent=duration;
      find('[data-range]').textContent=format(range);
      minutes.setAttribute('aria-valuetext',duration);
      find('.radius').setAttribute('r',range);
      result.innerHTML=`<strong>${after.size}</strong>${t('of '+nodes.length+' nodes', '/ '+nodes.length+'点')}`;
      dots.forEach((el,i)=>{
        const n=nodes[i].id;
        el.classList.toggle('in-range',after.has(n));
        el.classList.toggle('lost',before.has(n)&&!after.has(n));
      });
      segments.forEach((el,i)=>{
        const [a,b,m]=edges[i];
        const covered=Math.max(0,range-(dist.get(a)??Infinity))+Math.max(0,range-(dist.get(b)??Infinity));
        el.classList.toggle('reached',!blocked.has(i)&&covered>=m);
      });
      const destination=find(`[data-place="${B}"]`);
      destination.classList.toggle('beyond',!after.has(B)&&!before.has(B));
      destination.classList.toggle('cut-off',!after.has(B)&&before.has(B));
      const loss=before.size-after.size;
      output.textContent=t(`${loss} node${loss===1?'':'s'} lost · ${blocked.size} closure${blocked.size===1?'':'s'}`,`到達できなくなった点 ${loss}個・通行止め ${blocked.size}か所`);
    }else{
      const time=Math.ceil(length/walkingSpeed);
      result.innerHTML=reachable?`<strong>${format(length)}</strong>${t(path.length+' edges · '+time+' min',path.length+'区間・'+time+'分')}`:
        `<strong class="cut">${t('No route','経路なし')}</strong>${t('Reopen a street to reconnect.','通行止めを解除してみよう。')}`;
      const delta=Math.round(length)-Math.round(baseline.length);
      const diff=reachable?(delta>0?'+':'')+delta+' m':'';
      output.textContent=blocked.size?[t(blocked.size+' closed',blocked.size+'か所閉鎖'),diff].filter(Boolean).join('  ·  '):'';
      find('.baseline').setAttribute('d',blocked.size?trace(baseline):'');
      journey.setAttribute('d',trace(current));
      journey.classList.toggle('initial',!history.length);
    }
    find('.blocks').innerHTML=[...barriers].map(([i,[x,y]])=>
      `<g data-block="${i}" transform="translate(${x} ${y})"><path class="closed-street" d="${pathD(edges[i][3])}" transform="translate(${-x} ${-y})"/><circle r="29"/><path d="M-12 -12L12 12M12 -12L-12 12"/></g>`).join('');
    find('[data-undo]').disabled=!history.length;
    find('[data-clear]').disabled=!barriers.size;
    find('[data-close]').disabled=!reachable;
    preview.setAttribute('d','');
  }
  function toggle(i,x,y){
    history.push(new Map(barriers));
    if(!barriers.delete(i))barriers.set(i,[x,y]);
    draw();
  }
  function locate(e){
    const matrix=svg.getScreenCTM(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    return nearest(p.x,p.y,(e.pointerType==='touch'?15:8)/matrix.a);
  }
  svg.onpointermove=e=>{
    const hit=e.target.closest('[data-block]')?null:locate(e);
    preview.setAttribute('d',hit?pathD(edges[hit.i][3]):'');
  };
  svg.onpointerleave=()=>preview.setAttribute('d','');
  svg.onclick=e=>{
    e.stopPropagation();
    const block=e.target.closest('[data-block]');
    if(block)return toggle(+block.dataset.block);
    const hit=locate(e);
    if(hit)toggle(hit.i,hit.px,hit.py);
  };
  find('[data-close]').onclick=()=>{
    const path=current.path;
    const i=path.includes(closure)?closure:path[Math.floor(path.length/2)];
    if(i==null)return;
    const points=edges[i][3],k=Math.floor(points.length/2);
    const [x,y]=points[k-1],[u,v]=points[k];
    toggle(i,(x+u)/2,(y+v)/2);
  };
  find('[data-clear]').onclick=()=>{history.push(new Map(barriers));barriers.clear();draw();};
  find('[data-undo]').onclick=()=>{
    const previous=history.pop();
    if(!previous)return;
    barriers.clear();
    previous.forEach((point,i)=>barriers.set(i,point));
    draw();
  };
  for(const slider of root.querySelectorAll('.walk-settings input')){
    slider.oninput=()=>{
      walkingSpeed=+speed.value;
      draw(false);
    };
    slider.onpointerup=()=>slider.blur();
    for(const type of ['touchstart','pointerdown'])slider.addEventListener(type,e=>e.stopPropagation());
  }
  draw();
}
