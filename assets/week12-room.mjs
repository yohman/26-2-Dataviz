import {givenNames} from './week12-class.mjs?v=room12';
import {network,mountNetwork} from './week12-force.mjs?v=room12';
// Load the instructor's untracked file only on the local Week 12 preview.
// The public lab creates a fictional population independently of any seating chart.
let localClass=null;
export async function prepareRoom(){
  if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
    localClass=await import('./week12-affiliations.mjs').catch(()=>null);
  }
}
export function sampleLabel(j){
  return localClass?'':j?'架空のクラス':'Simulated class';
}

const majors={
  systems:['Information Systems','情報システム工学',0],robot:['Robotics','ロボティクス',0],
  design:['Business Design','ビジネスデザイン',1],ai:['AI Business','AIビジネス',1],
  econ:['Economics','経済',2],intl:['International Exchange','国際交流・国際協力',3]
};
const departments=[['Engineering','工学'],['Business','経営'],['Economics','経済'],['International Studies','国際']];
const rules={
  group:['Group','班','Same midterm group','中間発表で同じ班'],
  department:['Department','学科','Same department','同じ学科'],
  major:['Major','専攻','Same major','同じ専攻'],
  interest:['Interests','関心','Shared keyword in earlier work','過去の作品で共通するキーワード'],
  topic:['Topics','テーマ','Related midterm themes','中間発表のテーマが近い班'],
  critique:['Critique','講評','Simulation · reviewer → recipient','仮想の講評　講評者 → 受け手']
};
const palette=['#254f96','#b62b44','#327257','#a26c13','#704879','#296d79','#b45227','#4b5670'];
function sample(j){
  const subjects=[['Art','美術'],['Design','デザイン'],['Cities','都市'],['Climate','気候'],['Travel','旅行'],
    ['Music','音楽'],['Sport','スポーツ'],['Games','ゲーム'],['Robotics','ロボット'],['Markets','市場'],['Health','健康']];
  const students=[];
  let seed=421;
  const pick=n=>{seed=seed*16807%2147483647;return seed%n;};
  for(let i=0;i<16;i++){
    const g=String(i===15?17:i+1);
    for(let seat=0;seat<(i===14?3:4);seat++){
      const major=Object.values(majors)[pick(6)];
      const tags=new Set([pick(subjects.length),pick(subjects.length)]);
      const missing=students.length%16===0;
      students.push({name:'S'+String(students.length+1).padStart(2,'0'),group:[g],seat,
        department:missing?[]:[departments[major[2]][+j]],major:missing?[]:[major[+j]],
        interest:Array.from(tags,k=>subjects[k][+j]),topic:[subjects[(i*3)%7][+j]]});
    }
  }
  return [...students,{name:'Instructor',staff:true},{name:'SA',staff:true}];
}

export function room(seating,j=false){
  if(!localClass||!seating)return sample(j);
  const {affiliations,topics,dictionary}=localClass;
  const people=[];
  for(const [group,members] of Object.entries(seating||{})){
    givenNames({group:members}).forEach((name,seat)=>{
      const [key,interest]=affiliations[group+'.'+seat]||[null,[]];
      const major=majors[key],dept=departments[major?.[2]];
      const theme=topics.find(t=>t[2].includes(+group));
      people.push({name,seat,group:[group],department:dept?[dept[+j]]:[],major:major?[major[+j]]:[],
        interest:interest.map(v=>j?v:dictionary[v]||v),topic:theme?[theme[+j]]:[]});
    });
  }
  return [...people,{name:'Yoh',staff:true},{name:'Moriyumi',staff:true}];
}

// The same pair can share several keywords. Count it once for density.
export function ties(people,rule){
  const directed=rule==='critique',edges=[];
  const metrics=people.map(()=>({in:0,out:0,degree:0}));
  function connect(a,b,shared=[]){
    edges.push({a,b,shared});
    metrics[a].degree++;metrics[b].degree++;
    if(directed){metrics[a].out++;metrics[b].in++;}
  }
  if(directed){
    // Hypothetical peer review, not a record of classroom behavior.
    const groups=[...new Set(people.filter(p=>!p.staff).map(p=>p.group[0]))];
    groups.forEach((group,i)=>{
      const first=people.findIndex(p=>p.group?.[0]===group);
      const next=people.findIndex(p=>p.group?.[0]===groups[(i+1)%groups.length]&&p.seat===1);
      people.forEach((p,k)=>{
        if(p.group?.[0]===group&&p.seat){connect(first,k);connect(k,next);}
      });
    });
  }else{
    people.forEach((p,a)=>{
      if(p.staff)return;
      for(let b=0;b<a;b++){
        const shared=p[rule].filter(key=>people[b][rule].includes(key));
        if(shared.length)connect(b,a,shared);
      }
    });
  }
  return {directed,edges,metrics,possible:people.length*(people.length-1)/(directed?1:2)};
}

export function roomSlide(id,title,j){
  const t=(a,b)=>j?b:a;
  const ranges=id==='atlas'?[
    ['scalingRatio',t('Repulsion','斥力'),.15,1.6,.05,.55],['gravity',t('Gravity','重力'),0,1,.01,.22]
  ]:id==='springs'?[
    ['spring',t('Springs','ばね'),0,.65,.01,.28],['repulsion',t('Repulsion','斥力'),0,700,10,120],['gravity',t('Gravity','重力'),0,.22,.005,.075]
  ]:[];
  const controls=ranges.length?`<div class="room-force">${ranges.map(([key,label,min,max,step,val])=>
    `<label>${label} <input type="range" data-force="${key}" min="${min}" max="${max}" step="${step}" value="${val}"><em>${val}</em></label>`).join('')}
    <button data-reset aria-label="${t('Reset forces','力を初期値に戻す')}">↺</button></div>`:
    `<strong data-density></strong><button data-all aria-pressed="false"></button>`;
  return `<section class="nw nw-room nw-${id}">
    <div class="room-copy">${localClass?'':'<small>'+sampleLabel(j)+'</small>'}<h1>${title}</h1>
    <nav aria-label="${t('Link people by','線の意味')}">${Object.entries(rules).map(([key,words])=>`<button data-rule="${key}">${words[+j]}</button>`).join('')}</nav>
    <p data-definition></p>
    <div class="room-size"><span>${t('Size','大きさ')}</span><button data-size="equal">${t('Equal','均一')}</button><button data-size="degree">${t('Degree','次数')}</button><button data-size="in">${t('In','入次数')}</button><button data-size="out">${t('Out','出次数')}</button></div>
    ${controls}</div>
    <div class="nw-field"></div>
    <output data-credit aria-live="polite"></output>
  </section>`;
}

let rule='group',size='equal',selected=null,positions;
export function bindRoom(root,id,j,seating){
  const t=(a,b)=>j?b:a,people=room(seating,j);
  const find=q=>root.querySelector(q),field=find('.nw-field'),info=find('[data-credit]');
  const inputs=[...root.querySelectorAll('[data-force]')];
  let graph,all=false,d3,closed=false;
  const tune=()=>graph?.tune(Object.fromEntries(inputs.map(el=>[el.dataset.force,+el.value])));
  function draw(){
    if(!d3||closed)return;
    if(graph){positions=graph.positions();graph.destroy();}
    const {edges,metrics,directed,possible}=ties(people,rule);
    const missing=people.filter(p=>!p.staff&&!directed&&!p[rule].length).length;
    const largest=Math.max(1,...metrics.map(m=>m[size]||0));
    const nodes=people.map((p,k)=>{
      const cluster=Math.floor(k/4),angle=2.4*cluster,d=74*Math.sqrt(cluster);
      const local=(p.seat||0)*Math.PI/2+angle;
      const x=positions?.[k]?.[1]??400+d*Math.cos(angle)+47*Math.cos(local);
      const y=positions?.[k]?.[2]??355+d*Math.sin(angle)+47*Math.sin(local);
      const r=size==='equal'?13:Math.sqrt(45+310*metrics[k][size]/largest);
      return {id:k,name:p.name,x,y,r,color:p.staff?'#201d19':palette[(+p.group[0]-1)%palette.length],
        minor:!p.staff,size:21,space:6};
    });
    const links=edges.map(({a,b,shared})=>({a,b,arrow:directed,color:directed?'#254f96':nodes[a].color,
      width:directed?2.4:Math.min(6,1.8*shared.length)}));
    const definition=rules[rule][2+Number(j)];
    find('[data-definition]').textContent=definition+' · '+edges.length+t(directed?' arrows':' pairs',directed?'本':'組');
    for(const b of root.querySelectorAll('[data-rule]'))b.setAttribute('aria-pressed',b.dataset.rule===rule);
    for(const b of root.querySelectorAll('[data-size]'))b.setAttribute('aria-pressed',b.dataset.size===size);
    if(id==='density'){
      find('[data-density]').textContent=(100*edges.length/possible).toFixed(1)+'%';
      find('[data-all]').textContent=all?t('Hide guides','補助線を消す'):t('Show missing pairs','線のない組を見る');
      find('[data-all]').hidden=directed;
      find('[data-all]').setAttribute('aria-pressed',all);
    }
    function describe(n){
      selected=n?.id??null;
      if(!n){
        const stats=id==='density'?edges.length+' / '+possible:t(people.length+' people · Color by group',people.length+'人・色は班別');
        const hint=directed?t('Simulated feedback. Select a dot to compare in and out.','講評の仮想例。点を選んで入次数と出次数を比較。'):
          t('Select a dot. In or Out switches to simulated critique.','点を選択。入次数・出次数を押すと仮想の講評に切り替わる。');
        info.textContent=stats+(missing?t(' · '+missing+' without a match','・該当データなし '+missing+'人'):'')+'　'+hint;
        return;
      }
      const p=people[n.id],m=metrics[n.id];
      const role=p.staff?t('Teaching team','授業担当'):t('Group ','班 ')+p.group[0];
      const tags=p.staff||directed||rule==='group'?'':p[rule].join(' · ')||t('No record','記録なし');
      info.textContent=[p.name,role,tags,directed?t('In '+m.in+' · Out '+m.out,'入次数 '+m.in+'・出次数 '+m.out):t('Degree '+m.degree,'次数 '+m.degree)].filter(Boolean).join('　');
    }
    field.innerHTML=network({nodes,edges:links,box:'800 710',layout:id==='springs'?'springs':'atlas',title:definition});
    const svg=field.firstElementChild;
    const lineEls=svg.querySelectorAll('[data-edge]');
    nodes.forEach(n=>{
      const dot=svg.querySelector('[data-person="'+n.id+'"]');
      if(!n.minor)return;
      const label=document.createElementNS(svg.namespaceURI,'text');
      label.textContent=n.name;
      label.setAttribute('class','nw-tag room-name');
      label.setAttribute('text-anchor','middle');
      label.setAttribute('y',-n.r-10);
      dot.append(label);
    });
    const inspect=n=>{
      describe(n);
      if(directed)lineEls.forEach((el,i)=>el.style.color=n&&edges[i].a===n.id?'#b62b44':'#254f96');
    };
    graph=mountNetwork(svg,d3,inspect);
    if(inputs.length)tune();
    else graph.tune({gravity:.22,scalingRatio:.55});
    if(all&&!directed)graph.guides(true);
    if(selected!==null)graph.select(selected);
    else inspect(null);
  }
  for(const b of root.querySelectorAll('[data-rule]'))b.onclick=()=>{
    rule=b.dataset.rule;
    if(rule!=='critique'&&['in','out'].includes(size))size='degree';
    all=false;draw();
  };
  for(const b of root.querySelectorAll('[data-size]'))b.onclick=()=>{
    size=b.dataset.size;
    if(size==='in'||size==='out')rule='critique';
    all=false;draw();
  };
  for(const input of inputs){
    input.oninput=()=>{input.nextElementSibling.textContent=input.value;tune();};
    input.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
  }
  if(inputs.length)find('[data-reset]').onclick=()=>inputs.forEach(el=>{el.value=el.defaultValue;el.oninput();});
  if(id==='density')find('[data-all]').onclick=()=>{
    all=!all;graph?.guides(all);
    find('[data-all]').setAttribute('aria-pressed',all);
    find('[data-all]').textContent=all?t('Hide guides','補助線を消す'):t('Show missing pairs','線のない組を見る');
  };
  import('../voices/vendor/d3.min.js').then(()=>{d3=globalThis.d3;draw();});
  return ()=>{closed=true;if(graph){positions=graph.positions();graph.destroy();}};
}
