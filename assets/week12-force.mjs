import {xml} from './week12-graph.mjs?v=force12';

import iterate from './forceatlas2.mjs';

// Feed Graphology a degree-weighted node matrix and an undirected edge matrix.
// D3 supplies the clock and the final collision pass. One layout unit = 14 SVG units.
function atlasForce(nodes,links,options){
  const matrix=new Float32Array(nodes.length*10);
  const edges=Float32Array.from(links.flatMap(l=>[10*l.source.index,10*l.target.index,1]));
  for(const n of nodes){
    const degree=links.filter(l=>l.source===n||l.target===n).length;
    matrix.set([1+degree,1,1,0],10*n.index+6);
  }
  return ()=>{
    for(const n of nodes){
      const offset=n.index*10;
      matrix[offset]=(n.x-400)/14;
      matrix[offset+1]=(n.y-355)/14;
      matrix[offset+9]=Number(n.fx!=null);
    }
    iterate(options,matrix,edges);
    for(const n of nodes){
      n.vx=400+14*matrix[10*n.index]-n.x;
      n.vy=355+14*matrix[10*n.index+1]-n.y;
    }
  };
}

// Each diagram publishes its actual topology. Positions are starting points in
// slide coordinates, so resizing, zooming and dragging use the same units.
export function network({title,box,nodes,edges,layout='guided'}){
  const links=edges.map(({a,b,color='#254f96',width=6,arrow,delay=0,caption='',size=25,dash,faint=false},i)=>
    `<g data-edge="${i}" data-from="${a}" data-to="${b}" class="${faint?'nw-faint':''}" style="color:${color}">
      <path fill="none" stroke="currentColor" stroke-width="${width}" ${dash?'stroke-dasharray="13 10"':faint?'':`class="nw-trace" pathLength="1" style="animation-delay:${delay}s"`}/>
      ${arrow?`<path d="M0 0L-26 -14V14Z" fill="currentColor" style="animation:nw-arrive .15s ${delay+.57}s both"/>`:''}
      ${caption?`<text class="nw-tag" text-anchor="middle" font-size="${size}">${caption.split('\n').map((s,k)=>`<tspan x="0" dy="${k?1.06:0}em">${xml(s)}</tspan>`).join('')}</text>`:''}
    </g>`).join('');
  const points=nodes.map(({id,x,y,r,name,color,relation='',art='',above,minor=false,size=34,inside='',space=16})=>{
    const offset=above?-r-space:r+space+size*.8;
    return `<g data-person="${id}" data-radius="${r}" class="${minor?'nw-contact':'nw-person'}" transform="translate(${x} ${y})"
        role="button" tabindex="0" aria-pressed="false" aria-label="${xml([name,relation].filter(Boolean).join(' · '))}"
        data-name="${xml(name)}" data-relation="${xml(relation)}" style="color:${color}">
        <circle fill="transparent" r="${Math.max(25,r+7)}"/>
        <g class="nw-mark">${art||`<circle r="${r}" fill="currentColor"/>`}
        ${inside!==''?`<text y="11" fill="white" text-anchor="middle" font-size="32">${inside}</text>`:''}</g>
        ${minor?'':`<text y="${offset}" class="nw-tag" text-anchor="middle" font-size="${size}">${xml(name)}</text>`}
      </g>`;
  }).join('');
  return `<svg data-network="${layout}" viewBox="0 0 ${box}" role="group" aria-label="${xml(title)}">${links}${points}</svg>`;
}

export function mountNetwork(svg,d3,onSelect=()=>{}){
  const {width:w,height:h}=svg.viewBox.baseVal;
  const layout=svg.dataset.network,free=layout==='free',cast=layout==='cast';
  const lab=layout==='springs'||layout==='atlas';
  const options={gravity:1,scalingRatio:1,edgeWeightInfluence:1,slowDown:3};
  const nodes=Array.from(svg.querySelectorAll('[data-person]'),el=>{
    const {e:x,f:y}=el.transform.baseVal.getItem(0).matrix;
    const r=+el.dataset.radius;
    return {el,id:+el.dataset.person,name:el.dataset.name,x,y,x0:x,y0:y,r,label:el.querySelector(':scope > text')};
  });
  const ids=new Map(nodes.map(n=>[n.id,n]));
  const links=Array.from(svg.querySelectorAll('[data-edge]'),el=>{
    const source=ids.get(+el.dataset.from),target=ids.get(+el.dataset.to);
    const [line,tip]=el.querySelectorAll('path');
    const span=Math.hypot(source.x-target.x,source.y-target.y);
    const distance=lab?105:free?Math.max(125,270-nodes.length*7):cast&&el.classList.contains('nw-faint')?209:span;
    return {el,source,target,line,tip,label:el.querySelector('text'),distance};
  });
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selected=null,drag=null,active=links;
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  function measure(){
    for(const n of nodes){
      const b=n.label?.getBBox();
      const max=free?(nodes.length>8?144:218):w*.58;
      if(b?.width>max){
        n.label.setAttribute('textLength',max);
        n.label.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
      n.rx=Math.max(n.r+7,Math.min(b?.width||0,max)/2+6);
      n.top=Math.max(n.r+6,-(b?.y||0)+6);
      n.bottom=Math.max(n.r+6,(b?.y||0)+(b?.height||0)+6);
    }
  }
  let guides=[];
  function draw(){
    if(!svg.isConnected){simulation.stop();return;}
    for(const n of nodes){
      n.x=clamp(n.x,n.rx,w-n.rx);
      n.y=clamp(n.y,n.top,h-n.bottom);
      n.el.setAttribute('transform',`translate(${n.x} ${n.y})`);
    }
    for(const {line,a,b} of guides)line.setAttribute('d',`M${a.x} ${a.y}L${b.x} ${b.y}`);
    for(const {source:a,target:b,line,tip,label} of active){
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
      const end=len-b.r-3,start=Math.min(a.r+3,end);
      const head=tip?Math.min(1,Math.max(0,(end-start)/50)):0;
      const shaft=end-23*head;
      line.setAttribute('d',`M${a.x+ux*start} ${a.y+uy*start}L${a.x+ux*shaft} ${a.y+uy*shaft}`);
      if(tip)tip.setAttribute('transform',`translate(${a.x+ux*end} ${a.y+uy*end}) rotate(${Math.atan2(dy,dx)*180/Math.PI}) scale(${head})`);
      if(label){
        const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
        label.setAttribute('transform',`translate(${x} ${y+(tip?-14:label.childElementCount>1?-5:8)})`);
      }
    }
  }
  const spring=d3.forceLink().distance(l=>l.distance).strength(l=>free ? .38:l.el.classList.contains('nw-faint') ? .095:.3);
  const simulation=d3.forceSimulation().stop().velocityDecay(.31).alphaDecay(.045)
    .force('spring',spring)
    .force('charge',d3.forceManyBody().strength(free?-3700:cast?-680:-1100))
    .force('x',d3.forceX(n=>free?w/2:n.x0).strength(free ? .067:.074))
    .force('y',d3.forceY(n=>free?h/2:n.y0).strength(free ? .067:.074))
    .force('collision',d3.forceCollide(n=>lab?n.r+7:free?Math.max(55,n.rx+3):n.r+40).iterations(3))
    .on('tick',draw);
  // Keep the cast dots off the featured links, portraits and names.
  if(cast)simulation.force('clearance',()=>{
    for(const n of nodes.filter(n=>n.r===14)){
      for(const l of links.filter(l=>l.label)){
        const {source:a,target:b}=l,dx=b.x-a.x,dy=b.y-a.y;
        const t=clamp(((n.x-a.x)*dx+(n.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
        const x=n.x-a.x-t*dx,y=n.y-a.y-t*dy,d=Math.hypot(x,y)||1;
        if(d<42){n.vx+=x*(42-d)*.3/d;n.vy+=y*(42-d)*.3/d;}
      }
      for(const a of nodes.filter(a=>a.label)){
        const x=n.x-a.x,y=n.y-a.y-(a.bottom>a.top?a.bottom-22:22-a.top);
        if(Math.abs(x)<a.rx+17&&Math.abs(y)<41)n.vy+=Math.sign(y)*(41-Math.abs(y))*.35;
      }
    }
  });
  function tune(values){
    if(layout==='atlas'){
      Object.assign(options,values);
    }else{
      if('gravity' in values){
        simulation.force('x').strength(values.gravity);
        simulation.force('y').strength(values.gravity);
      }
      if('repulsion' in values)simulation.force('charge').strength(-values.repulsion);
      if('spring' in values)spring.strength(values.spring);
    }
    simulation.alpha(.94);
    if(motion)simulation.restart();
    else {simulation.tick(140);draw();}
  }
  function refresh(){
    if(!svg.isConnected)return;
    measure();
    simulation.force('collision').radius(simulation.force('collision').radius());
    draw();
  }
  function filter(excluded=null){
    const visible=nodes.filter(n=>n.id!==excluded);
    active=links.filter(l=>l.source.id!==excluded&&l.target.id!==excluded);
    for(const n of nodes)n.el.style.display=n.id===excluded?'none':'';
    for(const l of links)l.el.style.display=active.includes(l)?'':'none';
    measure();
    spring.links([]);
    simulation.nodes(visible);
    spring.links(active);
    if(lab){
      if(layout==='atlas'){
        for(const f of ['spring','charge','x','y'])simulation.force(f,null);
        const collision=simulation.force('collision');
        simulation.force('collision',null).force('atlas',atlasForce(nodes,active,options)).force('collision',collision);
      }else{
        simulation.force('x').x(w/2);
        simulation.force('y').y(h/2);
        tune({spring:.22,gravity:.035,repulsion:1250});
      }
    }
    simulation.alpha(.85);
    if(motion)simulation.restart();
    else simulation.tick(100);
    draw();
  }
  function focus(node,edge=null){
    selected=node;
    const near=new Set(node?[node]:[]);
    for(const l of active){
      const hit=edge?l===edge:l.source===node||l.target===node;
      if(hit){near.add(l.source);near.add(l.target);}
      l.el.classList.toggle('nw-lit',hit);
      l.el.classList.toggle('nw-dim',!!(node||edge)&&!hit);
    }
    for(const n of nodes){
      n.el.classList.toggle('nw-dim',!!(node||edge)&&!near.has(n));
      n.el.setAttribute('aria-pressed',String(n===node));
    }
    onSelect(node,edge,near);
  }
  function point(e){
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  let suppress=false;
  for(const n of nodes){
    const el=n.el;
    el.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
    el.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      e.stopPropagation();
      suppress=false;
      const p=point(e);
      drag={n,id:e.pointerId,x:e.clientX,y:e.clientY,dx:n.x-p.x,dy:n.y-p.y};
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove=e=>{
      if(drag?.n!==n||drag.id!==e.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;
      const p=point(e);
      n.x=n.fx=clamp(p.x+drag.dx,n.rx,w-n.rx);
      n.y=n.fy=clamp(p.y+drag.dy,n.top,h-n.bottom);
      if(!drag.moved){
        drag.moved=true;
        el.classList.add('nw-held');
        if(motion)simulation.alpha(.68).alphaTarget(.32).restart();
      }
      if(!motion)simulation.alpha(.55).tick(4);
      draw();
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
      if(drag?.n!==n||drag.id!==e.pointerId)return;
      if(drag.moved){
        suppress=true;
        el.classList.remove('nw-held');
        n.fx=n.fy=null;
        simulation.alphaTarget(0).alpha(.72);
        if(motion)simulation.restart();
        else {simulation.tick(100);draw();}
      }
      drag=null;
    };
    el.onclick=e=>{
      e.stopPropagation();
      if(!suppress||!e.detail)focus(selected===n?null:n);
      suppress=false;
    };
    el.onkeydown=e=>{
      if(['Enter',' '].includes(e.key)){
        e.preventDefault();e.stopPropagation();focus(selected===n?null:n);
      }
    };
  }
  svg.onclick=()=>focus(null);
  svg.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();focus(null);}};
  filter();
  // The portrait and landscape versions can swap during a presentation.
  const observer=new ResizeObserver(refresh);
  observer.observe(svg);
  document.fonts.ready.then(refresh);
  return {
    tune,
    guides(show){
      for(const g of guides)g.line.remove();
      guides=[];
      if(!show)return;
      for(const a of nodes)for(const b of nodes){
        if(a.id>=b.id||links.some(l=>l.source===a&&l.target===b||l.source===b&&l.target===a))continue;
        const line=document.createElementNS(svg.namespaceURI,'path');
        line.setAttribute('class','nw-missing');
        svg.prepend(line);
        guides.push({a,b,line});
      }
      draw();
    },
    edge:i=>focus(null,links[i]),
    clear:()=>focus(null),
    exclude:id=>{focus(null);filter(id);},
    positions:()=>nodes.map(n=>[n.name,n.x,n.y]),
    destroy(){simulation.stop();observer.disconnect();}
  };
}
