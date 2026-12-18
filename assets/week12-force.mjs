import {xml} from './week12-graph.mjs?v=force12';

import iterate from './forceatlas2.mjs';

// Feed Graphology a degree-weighted node matrix and an undirected edge matrix.
// D3 supplies the clock and the final collision pass. Fit larger node masses into the same field.
function atlasForce(nodes,links,options,w,h){
  const unit=14*Math.min(1,Math.sqrt(5/(1+2*links.length/nodes.length)));
  const matrix=new Float32Array(nodes.length*10);
  const edges=Float32Array.from(links.flatMap(l=>[10*l.source.index,10*l.target.index,1]));
  for(const n of nodes){
    const degree=links.filter(l=>l.source===n||l.target===n).length;
    matrix.set([1+degree,1,1,0],10*n.index+6);
  }
  return ()=>{
    for(const n of nodes){
      const offset=n.index*10;
      matrix[offset]=(n.x-w/2)/unit;
      matrix[offset+1]=(n.y-h/2)/unit;
      matrix[offset+9]=Number(n.fx!=null);
    }
    iterate(options,matrix,edges);
    for(const n of nodes){
      n.vx=w/2+unit*matrix[10*n.index]-n.x;
      n.vy=h/2+unit*matrix[10*n.index+1]-n.y;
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
        <circle fill="transparent" r="${layout==='cast'&&id>=16?18:Math.max(25,r+7)}"/>
        <g class="nw-mark">${art||`<circle r="${r}" fill="currentColor"/>`}
        ${inside!==''?`<text y="11" fill="white" text-anchor="middle" font-size="32">${inside}</text>`:''}</g>
        ${layout==='cast'&&id>=16?`<text class="nw-tag nw-first" text-anchor="middle" y="-21" font-size="28">${xml(name)}</text>`:minor?'':`<text y="${offset}" class="nw-tag" text-anchor="middle" font-size="${size}">${xml(name)}</text>`}
      </g>`;
  }).join('');
  return `<svg data-network="${layout}" viewBox="0 0 ${box}" role="group" aria-label="${xml(title)}">${links}${points}</svg>`;
}

export function mountNetwork(svg,d3,onSelect=()=>{},pathFor=null){
  const {width:w,height:h}=svg.viewBox.baseVal;
  const layout=svg.dataset.network,free=layout==='free',cast=layout==='cast';
  const lab=layout==='springs'||layout==='atlas';
  const room=lab&&svg.closest('.nw-room');
  const options={strongGravityMode:true,gravity:1,scalingRatio:1,edgeWeightInfluence:1,slowDown:3};
  const nodes=Array.from(svg.querySelectorAll('[data-person]'),el=>{
    const {e:x,f:y}=el.transform.baseVal.getItem(0).matrix;
    const r=+el.dataset.radius;
    return {el,id:+el.dataset.person,name:el.dataset.name,x,y,x0:x,y0:y,r,label:el.querySelector(':scope > text:not(.nw-first)')};
  });
  // Keep the degree-based radii independent of the presentation scale.
  const roomMarks=room?nodes.map(n=>({
    node:n,base:n.r,offset:+n.label.getAttribute('y')-n.r,
    circle:n.el.querySelector('.nw-mark circle'),count:n.el.querySelector('.nw-mark text')
  })):null;
  const ids=new Map(nodes.map(n=>[n.id,n]));
  const labLength=room&&room.querySelector('[data-rule="group"][aria-pressed="true"]')?83:120;
  const links=Array.from(svg.querySelectorAll('[data-edge]'),el=>{
    const source=ids.get(+el.dataset.from),target=ids.get(+el.dataset.to);
    const [line,tip]=el.querySelectorAll('path');
    const span=Math.hypot(source.x-target.x,source.y-target.y);
    const distance=lab?labLength:free?Math.max(125,270-nodes.length*7):cast&&target.id<16&&el.classList.contains('nw-faint')?209:span;
    return {el,source,target,line,tip,label:el.querySelector('text'),distance};
  });
  // Stabilize dense cliques by dividing the spring load across incident links.
  const degrees=new Map(nodes.map(n=>[n,0]));
  if(room)for(const {source,target} of links){
    degrees.set(source,degrees.get(source)+1);
    degrees.set(target,degrees.get(target)+1);
  }
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selected=null,drag=null,active=links,shown=nodes;
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  function measure(){
    for(const n of nodes){
      const b=n.label?.getBBox();
      const max=room?148:free?(nodes.length>8?144:218):w*.58;
      if(b?.width>max){
        n.label.setAttribute('textLength',max);
        n.label.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
      n.rx=Math.max(n.r+7,Math.min(b?.width||0,max)/2+6);
      n.top=Math.max(n.r+6,-(b?.y||0)+6);
      n.bottom=Math.max(n.r+6,(b?.y||0)+(b?.height||0)+6);
    }
  }
  // The room labels move with the dots. Separate their measured bounds along
  // the shorter overlap axis, respecting the fixed anchors and any drag.
  function spaceNames(){
    for(let pass=0;pass<10;pass++){
      let settled=true;
      for(let i=0;i<shown.length;i++){
        const a=shown[i];
        a.x=clamp(a.x,a.rx,w-a.rx);
        a.y=clamp(a.y,a.top,h-a.bottom);
        for(let k=0;k<i;k++){
          const b=shown[k],dx=a.x-b.x;
          const ox=a.rx+b.rx-Math.abs(dx);
          if(ox<=0)continue;
          const dy=a.y-b.y;
          const oy=dy>0?b.bottom+a.top-dy:a.bottom+b.top+dy;
          if(oy<=0||a.fx!=null&&b.fx!=null)continue;
          const axis=ox<oy?'x':'y';
          const shift=axis==='x'?(dx>0?ox:-ox):(dy>0?oy:-oy);
          const share=a.fx!=null?0:b.fx!=null?1:.5;
          a[axis]+=shift*share;
          b[axis]-=shift*(1-share);
          if(Math.abs(shift)>.25)settled=false;
        }
      }
      if(settled)break;
    }
  }
  let guides=[];
  function draw(){
    if(!svg.isConnected){simulation.stop();return;}
    if(room)spaceNames();
    for(const n of shown){
      n.x=clamp(n.x,n.rx,w-n.rx);
      n.y=clamp(n.y,n.top,h-n.bottom);
      n.el.setAttribute('transform',`translate(${n.x} ${n.y})`);
    }
    for(const {line,a,b} of guides)line.setAttribute('d',`M${a.x} ${a.y}L${b.x} ${b.y}`);
    for(const {source:a,target:b,line,tip,label} of active){
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
      const end=len-b.r-3,start=Math.min(a.r+3,end);
      const head=tip?Math.min(lab ? .41:1,Math.max(0,(end-start)/50)):0;
      const shaft=end-23*head;
      line.setAttribute('d',`M${a.x+ux*start} ${a.y+uy*start}L${a.x+ux*shaft} ${a.y+uy*shaft}`);
      if(tip)tip.setAttribute('transform',`translate(${a.x+ux*end} ${a.y+uy*end}) rotate(${Math.atan2(dy,dx)*180/Math.PI}) scale(${head})`);
      if(label){
        const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
        label.setAttribute('transform',`translate(${x} ${y+(tip?-14:label.childElementCount>1?-5:8)})`);
      }
    }
  }
  const pupil=n=>cast&&n.id>=16;
  const spring=d3.forceLink().distance(l=>l.distance).strength(l=>pupil(l.target) ? .034:free ? .38:l.el.classList.contains('nw-faint') ? .095:.3);
  const simulation=d3.forceSimulation().stop().velocityDecay(cast ? .52:.31).alphaDecay(.045)
    .force('spring',spring)
    .force('charge',d3.forceManyBody().strength(free?-3700:cast?(n=>pupil(n)?-7:-510):-1100))
    .force('x',d3.forceX(n=>free?w/2:n.x0).strength(free ? .067:cast ? .125:.074))
    .force('y',d3.forceY(n=>free?h/2:n.y0).strength(free ? .067:cast ? .125:.074))
    .force('collision',d3.forceCollide(n=>pupil(n)?18:lab?n.r+7:free?Math.max(55,n.rx+3):n.r+40).iterations(3))
    .on('tick',draw);
  // Keep the cast dots off the featured links, portraits and names.
  if(cast)simulation.force('clearance',()=>{
    const route=active.filter(l=>l.label),named=shown.filter(n=>n.label);
    for(const n of shown){
      if(n.label)continue;
      for(const l of route){
        const {source:a,target:b}=l,dx=b.x-a.x,dy=b.y-a.y;
        const t=clamp(((n.x-a.x)*dx+(n.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
        const x=n.x-a.x-t*dx,y=n.y-a.y-t*dy,d=Math.hypot(x,y)||1;
        if(d<42){n.vx+=x*(42-d)*.3/d;n.vy+=y*(42-d)*.3/d;}
      }
      for(const a of named){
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
      // Scale the original rest length without changing spring stiffness or node radii.
      if('length' in values)spring.distance(l=>l.distance*values.length/100);
      if('spring' in values)spring.strength(l=>values.spring/Math.max(1,Math.min(degrees.get(l.source),degrees.get(l.target))/3));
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
  function scaleNodes(factor){
    if(!roomMarks)return;
    // Update the live simulation in place so dragging this slider never resets
    // a selection, restarts the link reveal or changes the underlying degrees.
    const labelScale=Math.max(.8,Math.min(factor,1));
    for(const {node:n,base,offset,circle,count} of roomMarks){
      n.r=base*factor;
      n.el.dataset.radius=n.r;
      circle.setAttribute('r',n.r);
      count?.setAttribute('transform','scale('+factor+')');
      n.label.setAttribute('y',n.r+offset*labelScale);
      n.label.style.fontSize=labelScale===1?'':(n.el.hasAttribute('data-category')?20:14)*labelScale+'px';
      n.label.removeAttribute('textLength');
    }
    refresh();
    if(motion)simulation.alpha(Math.max(simulation.alpha(),.4)).restart();
    else {simulation.tick(24);draw();}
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
        simulation.force('collision',null).force('atlas',atlasForce(nodes,active,options,w,h)).force('collision',collision);
      }else{
        simulation.force('x').x(w/2);
        simulation.force('y').y(h/2);
        tune({spring:.28,gravity:.075,repulsion:120});
      }
    }
    if(room){
      // Keep unlinked guests apart from the two teaching staff. Release each
      // anchor as soon as the active rule supplies an actual connection.
      const anchors=nodes.filter(n=>n.el.matches('[data-staff],[data-guest]'));
      for(const [i,n] of anchors.entries()){
        if(degrees.get(n))continue;
        n.fx=i%2?w-85:85;
        n.fy=h-70-110*Math.floor(i/2);
      }
    }
    simulation.alpha(.85);
    if(motion)simulation.restart();
    else simulation.tick(100);
    draw();
  }
  // In the roll call, open the fan of classmates into staggered rows. The
  // links still follow the same nodes, including while a student is dragged.
  let roll=false;
  function fan(){
    for(const n of shown){
      if(n.id>2&&!pupil(n))continue;
      const portrait=h>w,slot=n.id-16;
      let x,y;
      if(n.id<=2){
        x=portrait?(n.id===1?158:497):w/2;
        y=portrait?h/2:n.id===1?150:385;
      }else if(portrait){
        const row=Math.floor(slot/4);
        x=83+slot%4*162+9*Math.cos(row);
        y=46+row*61+(row>=8?266:0)+6*Math.sin(slot);
      }else{
        const row=slot%11,col=Math.floor(slot/11);
        x=100+col*196+(col>=3?336:0)+24*Math.cos((row-5)*.45)*(col<3?1:-1);
        y=41+row*46+5*Math.sin(slot);
      }
      n.vx=n.vx*.025+(x-n.x)*.56;
      n.vy=n.vy*.025+(y-n.y)*.56;
    }
  }
  function focus(node,edge=null,open=false){
    const replay=node!==selected||roll!==open;
    selected=node;
    const path=node&&!open&&pathFor?pathFor(node,active)?.map(id=>ids.get(id)):null;
    if(open!==roll){
      roll=open;
      simulation.force('roll',roll?fan:null).alpha(.75);
      if(motion)simulation.restart();
      else {simulation.tick(110);draw();}
    }
    const near=new Set(node?[node]:[]);
    for(const l of active){
      const index=path?path.indexOf(l.source):-1;
      const other=path?path.indexOf(l.target):-1;
      const hit=path?index>=0&&other>=0&&Math.abs(index-other)===1:
        edge?l===edge:l.source===node||l.target===node;
      if(pathFor){
        if(!hit||replay)l.trace?.cancel();
        if(path&&hit&&replay&&motion){
          l.line.setAttribute('pathLength','1');
          l.trace=l.line.animate([
            {strokeDasharray:'1',strokeDashoffset:index<other?'1':'-1'},
            {strokeDasharray:'1',strokeDashoffset:'0'}
          ],{delay:Math.min(index,other)*220,duration:280,easing:'ease-out',fill:'backwards'});
        }
      }
      if(hit){near.add(l.source);near.add(l.target);}
      l.el.classList.toggle('nw-lit',hit);
      l.el.classList.toggle('nw-dim',!!(node||edge)&&!hit);
    }
    for(const n of shown){
      n.el.classList.toggle('nw-dim',!!(node||edge)&&!near.has(n));
      n.el.setAttribute('aria-pressed',String(n===node));
    }
    onSelect(node,edge,near,path,roll);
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
      drag={n,pin:[n.fx,n.fy],id:e.pointerId,x:e.clientX,y:e.clientY,dx:n.x-p.x,dy:n.y-p.y};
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
        [n.fx,n.fy]=drag.pin;
        simulation.alphaTarget(0).alpha(.72);
        if(motion)simulation.restart();
        else {simulation.tick(100);draw();}
      }
      drag=null;
    };
    el.onclick=e=>{
      e.stopPropagation();
      if(!suppress||!e.detail)focus(selected===n&&!roll?null:n);
      suppress=false;
    };
    el.onkeydown=e=>{
      if(['Enter',' '].includes(e.key)){
        e.preventDefault();e.stopPropagation();focus(selected===n&&!roll?null:n);
      }
    };
  }
  if(!cast)svg.onclick=()=>focus(null);
  svg.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();focus(null);}};
  // Insert a person only when their turn arrives. Retain the live objects,
  // pointer handlers and momentum for everyone already on screen.
  if(cast){
    for(const item of [...nodes,...links])item.el.remove();
    shown=[];active=[];
  }else filter();
  let phase=-1;
  function grow(order,stage){
    const next=order.map(id=>ids.get(id));
    const keep=new Set(next);
    const entering=next.filter(n=>!n.el.isConnected);
    const portrait=h>w;
    const offset=(portrait?[h/2-236,247,158,48,0,0]:[w/2-233,246,195,76,0,0])[stage];
    if(drag&&!keep.has(drag.n)){
      drag.n.fx=drag.n.fy=null;
      drag.n.el.classList.remove('nw-held');
      drag=null;
      simulation.alphaTarget(0);
    }
    for(const n of shown)if(!keep.has(n))n.el.remove();
    shown=next;
    for(const n of entering){
      const parent=ids.get(pupil(n)?1:n.id>10?4:n.id>=6?2:n.id-1);
      const tx=n.x0+(portrait?0:offset),ty=n.y0+(portrait?offset:0);
      const from=motion&&parent&&parent.el.isConnected&&phase>=0;
      n.x=from?parent.x+(tx-parent.x)*.32:tx;
      n.y=from?parent.y+(ty-parent.y)*.32:ty;
      n.vx=n.vy=0;
      svg.append(n.el);
    }
    active=links.filter(l=>keep.has(l.source)&&keep.has(l.target));
    for(const l of links){
      if(!keep.has(l.source)||!keep.has(l.target))l.el.remove();
      else if(!l.el.isConnected)svg.insertBefore(l.el,svg.querySelector('[data-person]'));
    }
    if(phase!==stage)measure();
    spring.links([]);
    simulation.nodes(shown);
    spring.links(active);
    simulation.force('x').x(n=>n.x0+(portrait?0:offset));
    simulation.force('y').y(n=>n.y0+(portrait?offset:0));
    simulation.alpha(phase===stage?Math.max(.35,simulation.alpha()):.64);
    phase=stage;
    if(selected)focus(selected,null,roll);
    if(motion)simulation.restart();
    else simulation.tick(110);
    draw();
  }
  // The portrait and landscape versions can swap during a presentation.
  const observer=new ResizeObserver(refresh);
  observer.observe(svg);
  document.fonts.ready.then(refresh);
  return {
    tune,grow,scaleNodes,
    rollCall:()=>focus(ids.get(1),null,true),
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
    select:i=>focus(ids.get(i)),
    edge:i=>focus(null,links[i]),
    clear:()=>focus(null),
    exclude:id=>{focus(null);filter(id);},
    positions:()=>nodes.map(n=>[n.name,n.x,n.y]),
    destroy(){simulation.stop();observer.disconnect();}
  };
}
