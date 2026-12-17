import {streets,loadScores} from './week12-minami.mjs?v=room12';
import {xml} from './week12-graph.mjs?v=force12';

const {nodes,edges}=streets;
const A=9958889321,B=4151364601;
const closure=edges.findIndex(([u,v])=>u===7268625474&&v===9923851194);
const xy=id=>nodes.find(n=>n.id===id).xy;
const ids=['streets','hops','meters','access','bottleneck','osmnx'];

// Dijkstra on a small bidirectional street extract. Preserve parallel segments
// by recording the edge index as well as the predecessor at each relaxation.
export function walk({unit=false,closed=false,origin=A,target=B}={}){
  const dist=new Map([[origin,0]]),prev=new Map(),open=new Set(nodes.map(n=>n.id));
  while(open.size){
    let u,min=Infinity;
    for(const id of open)if(dist.get(id)<min){u=id;min=dist.get(id);}
    if(u==null)break;
    open.delete(u);
    edges.forEach(([a,b,m],i)=>{
      if(closed&&i===closure)return;
      const v=a===u?b:b===u?a:null;
      if(!open.has(v))return;
      const cost=min+(unit?1:m);
      if(cost<(dist.get(v)??Infinity)){dist.set(v,cost);prev.set(v,[u,i]);}
    });
  }
  const path=[];
  for(let v=target;prev.has(v);){
    const [u,i]=prev.get(v);
    path.unshift(i);v=u;
  }
  return {dist,path,length:path.reduce((sum,i)=>sum+edges[i][2],0)};
}
const nearby=(result,min)=>[...result.dist.values()].filter(m=>m<=min*80).length;
const route=(points)=>'M'+points.join('L');
const label=(id,text)=>{const [x,y]=xy(id);return `<text x="${id===A?x+23:x}" y="${id===A?y+6:y-17}" text-anchor="middle">${text}</text>`;};
function map(id,j,closed=false,min=3){
  const central=id==='bottleneck',access=id==='access',base=id==='streets'||central,hops=id==='hops';
  const result=walk({unit:hops,closed});
  const reached=n=>result.dist.get(n)<=min*80;
  const drawn=new Set(result.path);
  const paths=edges.map(([u,v,m,points],i)=>{
    if(central){
      const score=loadScores[i],pct=(score*100).toFixed(1);
      const highest=score===Math.max(...loadScores);
      const name=edges[i][4]||(j?'名称なし':'Unnamed path');
      return `<path data-segment="${i}" d="${route(points)}" style="stroke-width:${1.35+score*23};stroke:${highest?'#ffd05a':'#91b8c9'}" >
        <title>${xml(name)} · ${pct}%</title></path>`;
    }
    const used=!base&&!access&&drawn.has(i);
    const reach=access&&reached(u)&&reached(v)&&!(closed&&i===closure)&&
      Math.min(result.dist.get(u),result.dist.get(v))+m<=min*80;
    // OSM ways can face either direction. Draw from low cost toward high cost.
    const geometry=used&&result.dist.get(u)>result.dist.get(v)?points.slice().reverse():points;
    return `<path data-segment="${i}" d="${route(geometry)}" class="${used?'route':reach?'reached':''}" style="--lag:${result.path.indexOf(i)*.18}s" pathLength="1"/>`;
  }).join('');
  const dots=[...nodes].sort((a,b)=>Number(a.id===A||a.id===B)-Number(b.id===A||b.id===B)).map(({id:n,xy:[x,y]})=>{
    const role=!base&&(n===A||!access&&n===B);
    const visible=x>=115&&x<=785&&y>=55&&y<=660;
    return `<circle data-junction="${n}" cx="${x}" cy="${y}" r="${role?6:3.1}" class="${!base&&(n===A||!access&&n===B)?'end':access&&reached(n)?'in-range':''}"
      ${visible?'role="button" tabindex="0" aria-pressed="false"':''} aria-label="${xml((j?'交差点・端点 ':'Junction or endpoint ')+n)}"/>`;
  }).join('');
  const guide=access?`<circle class="radius" cx="${xy(A)[0]}" cy="${xy(A)[1]}" r="${min*80}"/>`:'';
  const rails=streets.rails.map(line=>`<path class="tracks" d="${route(line)}"/>`).join('');
  const station=j?'南柏駅':'Minami-Kashiwa';
  return `<svg viewBox="115 55 670 605" aria-label="${station}" role="group">${rails}${guide}${paths}${dots}
    <g class="street-names"><text transform="translate(240 169) rotate(-34)">${j?'水戸街道':'Mito Kaido'}</text>
    <text transform="translate(589 462) rotate(-48)">${j?'松戸柏線':'Matsudo–Kashiwa'}</text>
    <text transform="translate(467 323) rotate(-33)">${station}</text></g>
    ${base?'':label(A,'A')+(access?'':label(B,'B'))}
    ${closed?'<path class="closure" d="M455 386l16 16m0 -16l-16 16"/>':''}
    <path class="scale" d="M140 634v7h100v-7"/><text x="140" y="626">100 m</text></svg>`;
}
export function streetSlide(id,title,j){
  if(!ids.includes(id))return;
  const t=(a,b)=>j?b:a;
  const descriptions={
    streets:t('A dot marks a junction or endpoint. A line follows a street or path.','交差点や行き止まりが点。道路や歩道が線。'),
    hops:t('Count each segment as one step.','どの区間も1歩として数える。'),
    meters:t('Add the lengths of the segments.','区間ごとの長さを足す。'),
    access:t('Walk from A at 80 m/min. Which nodes can you reach?','Aから分速80 m。どの点まで歩ける？'),
    bottleneck:t('Thicker streets carry a larger share of shortest paths.','最短経路が集中する区間ほど太く描く。'),
    osmnx:t('From OpenStreetMap to a Python graph','OpenStreetMapからPythonのグラフへ')
  };
  const demo=id==='osmnx';
  const links=`<a href="https://colab.research.google.com/github/yohman/26-2-Dataviz/blob/main/data/week12-streets.ipynb" target="_blank" rel="noopener">${t('Open in Colab','Colabで開く')} ↗</a>
    <a href="data/week12-streets.ipynb" download>.ipynb ↓</a><a href="data/minami-kashiwa.osm.bz2" download>.osm.bz2 ↓</a>`;
  return `<section class="nw nw-street nw-${id}">
    <div><small>${t('Minami-Kashiwa　/　Chiba','千葉県　/　南柏駅周辺')}</small>
    <header><h1>${title}</h1><p>${descriptions[id]}</p></header>
    <div data-result aria-live="polite"></div>
    ${id==='access'?`<label><span data-time></span><input type="range" min="1" max="5" value="3" aria-label="${t('Walking minutes','徒歩の分数')}"></label>`:''}
    ${['access','meters'].includes(id)?`<button data-close aria-pressed="false"></button>`:''}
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
export function bindStreets(root,id,j){
  const t=(a,b)=>j?b:a;
  const field=root.querySelector('.nw-map'),button=root.querySelector('[data-close]'),slider=root.querySelector('input');
  const output=root.querySelector('[data-inspect]');
  let closed=false,minute=3;
  function draw(){
    const {length,path}=walk({unit:id==='hops',closed});
    const before=nearby(walk(),minute),after=nearby(walk({closed:true}),minute);
    const count=closed?after:before;
    const result=root.querySelector('[data-result]');
    if(id==='streets')result.textContent=t('Select a junction.','交差点を選んでみよう。');
    else if(id==='bottleneck'){
      result.innerHTML=`<strong>${(Math.max(...loadScores)*100).toFixed(1)}%</strong>${t('of shortest paths','の最短経路が通過')}`;
      output.textContent=t('Edge betweenness · both directions','エッジ媒介中心性・両方向の合計');
    }
    else if(id==='access'){
      result.innerHTML=`<strong>${count}</strong> ${t('of 161 nodes','/ 161点')}`;
      root.querySelector('[data-time]').textContent=t(`${minute} min · ${minute*80} m`,`${minute}分・${minute*80} m`);
    }else result.innerHTML=`<strong>${Math.round(length)} m</strong> ${t(`${path.length} edges`,`${path.length}区間`)}`;
    if(button){
      button.setAttribute('aria-pressed',String(closed));
      button.textContent=closed?t('Reopen the footpath','歩道を再開する'):t('Close the footpath','歩道を閉鎖する');
    }
    if(id!=='bottleneck')output.textContent=closed&&id==='access'?t(`${before-count} fewer nodes within reach`,`到達できる点が${before-count}個減少`):'';
    field.innerHTML=map(id,j,closed,minute);
    const svg=field.querySelector('svg');
    const initial=output.textContent;
    let chosen=null;
    function pick(el){
      const n=el&&el!==chosen?+el.dataset.junction:null;
      chosen=n?el:null;
      const near=new Set([n]);
      let degree=0;
      for(const line of svg.querySelectorAll('[data-segment]')){
        const i=+line.dataset.segment,[u,v]=edges[i];
        const hit=!(closed&&i===closure)&&(u===n||v===n);
        if(hit){near.add(u);near.add(v);degree++;}
        line.classList.toggle('adjacent',hit);
        line.classList.toggle('nw-dim',!!n&&!hit);
      }
      for(const dot of svg.querySelectorAll('[data-junction]')){
        dot.classList.toggle('nw-dim',!!n&&!near.has(+dot.dataset.junction));
        dot.setAttribute('aria-pressed',String(dot===chosen));
      }
      output.textContent=n?t(`${degree} segments · ${near.size-1} neighbors`,`接続区間 ${degree}本・隣の点 ${near.size-1}個`):initial;
    }
    svg.onclick=e=>{
      const line=e.target.closest('[data-segment]');
      pick(e.target.closest('[data-junction]'));
      if(line){
        const i=+line.dataset.segment;
        const [,,m,,name]=edges[i];
        output.textContent=(name||t('Unnamed path','名称なし'))+' · '+Math.round(m)+' m'+
          (id==='bottleneck'?' · '+(100*loadScores[i]).toFixed(1)+'%':'');
        line.classList.add('adjacent');
      }
    };
    svg.onkeydown=e=>{
      if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();pick(e.target);}
      if(e.key==='Escape'){e.stopPropagation();pick(null);}
    };
  }
  if(button)button.onclick=()=>{closed=!closed;draw();};
  if(slider){
    slider.oninput=()=>{minute=+slider.value;draw();};
    for(const type of ['touchstart','pointerdown'])slider.addEventListener(type,e=>e.stopPropagation());
  }
  draw();
}
