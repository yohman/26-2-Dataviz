import {network,mountNetwork} from './week12-force.mjs?v=paths12';
import {routes} from './week12-graph.mjs?v=force12';

export function toBacon(start,edges){
  return routes(edges,start,5,false)[0];
}

// Reuse the midterm groups. The public chart mixes family-first and given-first
// spellings. A seat, never a name, identifies a person in this graph.
export function givenNames(seating){
  const exceptions=new Map([
    ['Tim von Scharpen','Tim'],['Edwin Montella','Edwin'],['Welhemina Gansah','Welhemina'],
    ['Nguyen Tran Sao Mai','Sao Mai'],['Soma Izawa','Soma'],['Dilara Tezcan','Dilara']
  ]);
  return Object.values(seating||{}).flat().map(({en})=>exceptions.get(en)||en.split(' ').at(-1));
}

export const reveals=[[1],[2,6,7,8,9,10],[3],[4,11,12,13,14,15],[5]];
export function castData(j,students,vertical=false){
  const red='#b62b44',blue='#254f96',ink='#201d19';
  const names=['','Yoh','Alan Toy','Leonardo DiCaprio','Tom Hanks','Kevin Bacon',
    'Cate Blanchett','Kate Beckinsale','Alec Baldwin','Ian Holm','Willem Dafoe',
    'Ed Harris','Bill Paxton','Gary Sinise','Kathleen Quinlan','Miko Hughes'];
  const positions=vertical?[
    null,[320,236],[153,526],[475,667],[202,926],[495,1143],
    [60,675],[230,743],[540,471],[351,475],[95,795],
    [62,1066],[158,1180],[434,884],[582,963],[304,1090]
  ]:[
    null,[233,250],[558,356],[820,152],[1080,357],[1376,202],
    [512,135],[640,53],[716,440],[840,328],[655,194],
    [1033,89],[1172,53],[1184,186],[1339,458],[1440,352]
  ];
  const steps=['','UCLA',j?'アビエイター':'The Aviator',j?'キャッチ・ミー・\nイフ・ユー・キャン':'Catch Me\nIf You Can',j?'アポロ13':'Apollo 13'];
  // Image, focal point, crop diameter and source dimensions. Both actor
  // portraits are public-domain U.S. Department of State photos from 2014.
  // https://commons.wikimedia.org/wiki/File:Leonardo_DiCaprio_2014_(cropped).jpg
  // https://commons.wikimedia.org/wiki/File:Tom_Hanks_2014.jpg
  const portraits={
    1:['yoh-alan.png',514,868,208,1084,1926],
    2:['yoh-alan.png',621,1076,208,1084,1926],
    3:['dicaprio.jpg',304,304,608,608,980],
    4:['hanks.jpg',326,272,544,660,833],
    5:['bacon.png',.5,.5,1,1,1]
  };
  const nodes=positions.slice(1).map(([x,y],k)=>{
    const id=k+1;
    if(id>=6)return {id,x,y,r:14,minor:true,color:'#7592bd',name:names[id],relation:steps[id<11?2:4]};
    let art='';
    if(portraits[id]){
      const [file,px,py,size,width,height]=portraits[id],scale=124/size;
      const clip='face-'+id;
      art=`<clipPath id="${clip}"><circle r="62"/></clipPath>
        <image href="assets/images/week12/${file}" clip-path="url(#${clip})" x="${-px*scale}" y="${-py*scale}"
          width="${scale*width}" height="${scale*height}" preserveAspectRatio="xMidYMid slice"/>`;
    }
    return {id,x,y,name:names[id],color:id===1?red:ink,art,r:art?62:35,
      above:vertical?id===1:[1,3,5].includes(id),size:vertical?30:34};
  });
  const edges=[];
  for(let a=1;a<5;a++)edges.push({a,b:a+1,color:a===1?red:blue,width:11,
    caption:steps[a],size:j&&a===3?21:25});
  // The featured route already contains the first pair in each cast.
  for(const cast of [[2,3,6,7,8,9,10],[4,5,11,12,13,14,15]]){
    for(const a of cast)for(const b of cast)if(a<b&&b>5)edges.push({a,b,faint:true,width:3,color:blue});
  }
  const [cx,cy]=positions[1];
  students.forEach((name,i)=>{
    const id=16+i,angle=i*2.39996323;
    const radius=Math.sqrt(88**2+(206**2-88**2)*(i+.5)/students.length);
    const x=cx+radius*Math.cos(angle)*(vertical?1.25:1);
    const y=cy+radius*Math.sin(angle);
    nodes.push({id,x,y,name,r:10,minor:true,color:red,relation:j?'Yohの授業':'Yoh’s class'});
    edges.push({a:1,b:id,color:red,faint:true,width:2.2});
  });
  return {nodes,edges,layout:'cast',title:j?'Yohのネットワーク':'Yoh’s network',box:vertical?'655 1270':'1520 535'};
}

export function classroom(id,j){
  return `<section class="nw nw-${id} nw-classroom">
    <header><h1></h1><button type="button" data-total hidden aria-pressed="false" title="${j?'受講生の名前を表示':'Show student names'}"></button></header>
    <div class="nw-field"></div>
    <div class="nw-legend"><span>${j?'授業・職場':'Class or workplace'}</span><span>${j?'同じ映画に出演':'Same film'}</span></div>
    <output class="nw-reveal" aria-live="polite"></output>
  </section>`;
}

// Both slide URLs share one simulation, including when stepping backwards.
export function bindClassroom(root,id,j,seating,forward,initial){
  const students=givenNames(seating),waves=[...reveals,students.map((_,i)=>16+i)];
  const field=root.querySelector('.nw-field'),heading=root.querySelector('h1');
  const caption=root.querySelector('output'),count=root.querySelector('[data-total]');
  let stage=id==='class'?5:initial??0,graph,vertical,frame,d3,closed=false;
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const titles=j?['','Yohから1本','Yohから2本','Yohから3本','Yohから4本','あなたから5本']:
    ['','One link from Yoh','Two links from Yoh','Three links from Yoh','Four links from Yoh','Five links from you'];
  function selection(n,edge,near,path,roll){
    root.classList.toggle('nw-selected',!!n);
    root.classList.toggle('nw-roll',!!roll);
    count.setAttribute('aria-pressed',String(!!roll));
    heading.textContent=titles[stage];
    caption.replaceChildren();
    if(!n)return;
    if(path){
      const degrees=path.length-1;
      heading.textContent=j?`ケヴィン・ベーコンまで${degrees}本`:`${degrees} degree${degrees===1?'':'s'} from Kevin Bacon`;
      caption.textContent=path.map(person=>person.name).join(' → ');
      return;
    }
    const k=near.size-1;
    const label=document.createElement('strong');
    label.textContent=n.name;
    caption.append(label,[n.el.dataset.relation,j?`${k}人と直接つながる`:`${k} direct link${k===1?'':'s'}`].filter(Boolean).join(' · '));
  }
  count.onclick=e=>{
    e.stopPropagation();
    if(root.classList.contains('nw-roll'))graph?.clear();
    else graph?.rollCall();
  };
  function show(next,animate=true){
    cancelAnimationFrame(frame);
    stage=next;
    root.dataset.step=stage;
    root.classList.toggle('nw-yoh',stage!==5);
    root.classList.toggle('nw-class',stage===5);
    heading.textContent=titles[stage];
    count.textContent='';
    count.hidden=stage!==5||!students.length;
    if(!graph)return;
    graph.clear();
    const base=waves.slice(0,stage).flat(),wave=waves[stage];
    const interval=stage===5?35:152;
    const start=performance.now();
    let last=-1;
    function grow(now){
      const n=animate&&motion?Math.min(wave.length,1+Math.floor(Math.max(0,now-start)/interval)):wave.length;
      if(n!==last){
        graph.grow([...base,...wave.slice(0,n)],stage);
        if(stage===5)count.textContent=j?`受講生 ${n}人`:`${n} student${n===1?'':'s'}`;
        last=n;
      }
      if(n<wave.length)frame=requestAnimationFrame(grow);
    }
    grow(start);
  }
  function layout(){
    const portrait=root.clientHeight>root.clientWidth;
    if(!d3||closed||vertical===portrait)return;
    vertical=portrait;
    graph?.destroy();
    field.innerHTML=network(castData(j,students,vertical));
    const svg=field.querySelector('svg');
    graph=mountNetwork(svg,d3,selection,(n,links)=>stage===5?
      toBacon(n.id,links.map(l=>[l.source.id,l.target.id])):null);
    show(stage,stage===5);
  }
  show(stage);
  const observer=new ResizeObserver(layout);
  observer.observe(root);
  import('../voices/vendor/d3.min.js').then(()=>{d3=globalThis.d3;layout();});
  root.onclick=e=>{
    if(e.target.closest('[data-person]'))return;
    if(root.classList.contains('nw-selected'))graph?.clear();
    else if(stage<5)forward();
  };
  return Object.assign(()=>{closed=true;cancelAnimationFrame(frame);observer.disconnect();graph?.destroy();},{
    step(direction){
      if(stage===5||stage+direction<0||stage+direction>4)return false;
      show(stage+direction,direction>0);
      return true;
    },
    switchSlide(next){
      if(!['yoh','class'].includes(next))return false;
      show(next==='class'?5:4);
      return true;
    },
    current:()=>stage
  });
}
