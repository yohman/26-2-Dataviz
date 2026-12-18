import {givenNames} from './week12-class.mjs?v=room12';
import {network,mountNetwork} from './week12-force.mjs?v=guests12';
// Load the instructor's untracked file only on the local Week 12 preview.
// Public group links use the existing seating chart. Keep those names and seats when illustrating simulated relationships.
let localClass=null;
export async function prepareRoom(){
  if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
    localClass=await import('./week12-affiliations.mjs').catch(()=>null);
  }
}
function simulated(seating,rule){
  return !seating||rule==='critique'||(!localClass&&rule!=='group');
}

const majors={
  systems:['Information Systems','情報システム工学',0],robot:['Robotics','ロボティクス',0],
  design:['Business Design','ビジネスデザイン',1],ai:['AI Business','AIビジネス',1],
  econ:['Economics','経済',2],intl:['IEC','IEC専攻',3]
};
const departments=[['Engineering','工学'],['Business','経営'],['Economics','経済'],['International Studies','国際学部']];
const rules={
  group:['Group','班','Same midterm group','中間発表で同じ班'],
  department:['Department','学科','Same department','同じ学科'],
  major:['Major','専攻','Same major','同じ専攻'],
  interest:['Interests','関心','Shared keyword in earlier work','過去の作品で共通するキーワード'],
  topic:['Topics','テーマ','Related midterm themes','中間発表のテーマが近い班'],
  critique:['Mock critique','模擬講評','Reviewer → recipient','講評する人 → 受ける人']
};
const palette=['#254f96','#b62b44','#327257','#a26c13','#704879','#296d79','#b45227','#4b5670'];
function sampleAttributes(j){
  const subjects=[['Art','美術'],['Design','デザイン'],['Cities','都市'],['Climate','気候'],['Travel','旅行'],
    ['Music','音楽'],['Sport','スポーツ'],['Games','ゲーム'],['Robotics','ロボット'],['Markets','市場'],['Health','健康']];
  let seed=421;
  const pick=n=>{seed=seed*16807%2147483647;return seed%n;};
  return (i,groupIndex)=>{
    const major=Object.values(majors)[pick(6)];
    const tags=new Set([pick(subjects.length),pick(subjects.length)]);
    const missing=i%16===0;
    return {department:missing?[]:[departments[major[2]][+j]],major:missing?[]:[major[+j]],
      interest:Array.from(tags,k=>subjects[k][+j]),topic:[subjects[(groupIndex*3)%7][+j]]};
  };
}

// Only use numbered stand-ins if the seating chart itself is unavailable.
function fallbackSeats(){
  let index=0;
  return Object.fromEntries([1,2,3,4,5,6,7,8,9,10,11,12,13,15,16,17].map(group=>
    [group,Array.from({length:group===5?3:4},()=>({en:'S'+String(++index).padStart(2,'0')}))]));
}

export function room(seating,j=false,guests=localClass?.guests||[]){
  const {affiliations={},topics=[],dictionary={}}=localClass||{};
  const sample=sampleAttributes(j),people=[];
  Object.entries(seating||fallbackSeats()).forEach(([group,members],index)=>{
    const theme=topics.find(t=>t[2].includes(+group));
    givenNames({group:members}).forEach((name,seat)=>{
      const [key,interest]=affiliations[group+'.'+seat]||[null,[]];
      const major=majors[key],dept=departments[major?.[2]];
      const attributes=seating&&localClass?{
        department:dept?[dept[+j]]:[],major:major?[major[+j]]:[],
        interest:interest.map(v=>j?v:dictionary[v]||v),topic:theme?[theme[+j]]:[]
      }:sample(people.length,index);
      people.push({name,seat,group:[group],...attributes});
    });
  });
  for(const name of ['Yoh','Moriumi']){
    const major=majors[localClass?.staffMajors?.[name]];
    people.push({name,staff:true,department:[departments[0][+j]],major:major?[major[+j]]:[]});
  }
  for(const {name,major:key} of guests){
    const major=majors[key];
    if(!name||!major)continue;
    people.push({name,guest:true,department:[departments[major[2]][+j]],major:[major[+j]]});
  }
  return people;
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
    const groups=[...new Set(people.filter(p=>p.group).map(p=>p.group[0]))];
    groups.forEach((group,i)=>{
      const first=people.findIndex(p=>p.group?.[0]===group);
      const next=people.findIndex(p=>p.group?.[0]===groups[(i+1)%groups.length]&&p.seat===1);
      people.forEach((p,k)=>{
        if(p.group?.[0]===group&&p.seat){connect(first,k);connect(k,next);}
      });
    });
  }else{
    people.forEach((p,a)=>{
      if(!p[rule]?.length)return;
      for(let b=0;b<a;b++){
        const shared=p[rule].filter(key=>people[b][rule]?.includes(key));
        if(shared.length)connect(b,a,shared);
      }
    });
  }
  return {directed,edges,metrics,possible:people.length*(people.length-1)/(directed?1:2)};
}

// A second kind of node represents the value itself. Only cross-set edges
// are possible. Repeated tags in one student's work still count just once.
export function memberships(people,rule,reverse=false){
  const categories=[],edges=[],index=new Map();
  const metric=()=>({degree:0,in:0,out:0});
  const metrics=people.map(metric);
  people.forEach((person,i)=>{
    for(const value of new Set(person[rule])){
      if(!value)continue;
      if(!index.has(value)){
        index.set(value,metrics.length);
        categories.push(value);
        metrics.push(metric());
      }
      const hub=index.get(value);
      const [a,b]=reverse?[hub,i]:[i,hub];
      edges.push({a,b});
      metrics[a].degree++;metrics[a].out++;
      metrics[b].degree++;metrics[b].in++;
    }
  });
  return {categories,edges,metrics,directed:true,possible:people.length*categories.length};
}

// Count all displayed people, including isolated visitors, just as the density panel does.
export function densityNotes(notes,people){
  const group=memberships(people,'group'),pairs=ties(people,'group'),reviews=ties(people,'critique');
  const n=people.length;
  const values={people:n,others:n-1,blank:people.filter(p=>!p.group).length,groups:group.categories.length};
  for(const [key,model] of Object.entries({group,pairs,reviews})){
    values[key+'Count']=model.edges.length;
    values[key+'Max']=model.possible.toLocaleString('en-US');
    values[key+'Pct']=(100*model.edges.length/model.possible).toFixed(1)+'%';
  }
  const fill=text=>text.replace(/\{(\w+)\}/g,(_,key)=>values[key]);
  return {en:fill(notes.en),ja:fill(notes.ja)};
}

export function roomSlide(id,title,j){
  const t=(a,b)=>j?b:a;
  const ranges=id==='atlas'?[
    ['scalingRatio',t('Repulsion','斥力'),.15,1.6,.05,.55],['gravity',t('Gravity','重力'),0,1,.01,.22]
  ]:id==='springs'?[
    ['length',t('Edge length','線の長さ'),15,260,5,100,'%'],
    ['spring',t('Spring strength','ばねの強さ'),0,.65,.01,.28],['repulsion',t('Repulsion','斥力'),0,700,10,120],['gravity',t('Gravity','重力'),0,.22,.005,.075]
  ]:[];
  const controls=`<div class="room-force">
    <label><span>${t('Node size','点の大きさ')}</span> <input type="range" data-node-scale min="30" max="160" step="5" value="${nodePercent}" aria-label="${t('Node size','点の大きさ')}" aria-valuetext="${nodePercent}%"><em>${nodePercent}%</em></label>
    ${ranges.map(([key,label,min,max,step,val,unit=''])=>
    `<label><span>${label}</span> <input type="range" aria-label="${label}" data-force="${key}" min="${min}" max="${max}" step="${step}" value="${val}"${unit?` aria-valuetext="${val}${unit}"`:''}><em>${val}${unit}</em></label>`).join('')}
    <button data-reset aria-label="${t('Reset node size and forces','点の大きさと力を初期値に戻す')}">↺</button></div>
    ${ranges.length?'':'<strong data-density></strong><button data-all aria-pressed="false"></button>'}`;
  return `<section class="nw nw-room nw-${id}">
    <button type="button" class="room-expand" data-expand-graph aria-pressed="false" aria-label="${t('Full screen graph','グラフを全画面表示')}" title="${t('Full screen graph','グラフを全画面表示')}">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5"/>
        <path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/>
      </svg></button>
    <div class="room-copy"><div class="room-settings"><h1>${title}</h1>
    <nav aria-label="${t('Link people by','線の意味')}">${Object.entries(rules).map(([key,words])=>`<button data-rule="${key}">${words[+j]}</button>`).join('')}</nav>
    <div class="room-modes"><button data-mode="in"></button><button data-mode="out"></button><button data-mode="pairs">${t('Pairs','学生同士')}</button></div>
    <p data-definition></p>
    <div class="room-size"><span>${t('Size by','基準')}</span><button data-size="equal">${t('Equal','均一')}</button><button data-size="degree">${t('Degree','次数')}</button><button data-size="in">${t('In','入次数')}</button><button data-size="out">${t('Out','出次数')}</button></div>
    </div>${controls}</div>
    <div class="nw-field"></div>
    <div class="room-caption"><span data-rule-name></span><small data-sample hidden></small></div>
    <output data-credit aria-live="polite"></output>
  </section>`;
}

let nodePercent=100,bounds;
let rule='group',mode='in',size='in',selected=null,positions;
export function bindRoom(root,id,j,seating){
  const t=(a,b)=>j?b:a;
  const find=q=>root.querySelector(q),field=find('.nw-field'),info=find('[data-credit]');
  const inputs=[...root.querySelectorAll('[data-force]')];
  let graph,all=false,d3,closed=false;
  const tune=()=>graph?.tune(Object.fromEntries(inputs.map(el=>[el.dataset.force,+el.value])));
  function draw(){
    if(!d3||closed||!field.clientWidth||!field.clientHeight)return;
    if(graph){positions=graph.positions();graph.destroy();}
    const demo=simulated(seating,rule);
    const badge=find('[data-sample]');
    badge.hidden=!demo;
    badge.textContent=!seating?t('Simulated class','架空のクラス'):rule==='critique'?
      t('Simulated reviews','講評は仮想例'):t('Simulated student data','学生の属性は仮想データ');
    find('[data-rule-name]').textContent=rules[rule][+j];
    const people=room(seating,j);
    const hubs=rule!=='critique'&&mode!=='pairs';
    const {edges,metrics,directed,possible,categories=[]}=hubs?memberships(people,rule,mode==='out'):ties(people,rule);
    const missing=people.filter(p=>p.group&&rule!=='critique'&&!p[rule].length).length;
    const largest=Math.max(1,...metrics.map(m=>m[size]||0));
    const wide=categories.length>24;
    // Match the simulation bounds to the usable space, including the full-screen controls.
    const aspect=field.clientWidth/Math.max(1,field.clientHeight);
    const side=(wide?1.36:1)*710;
    const w=side*Math.sqrt(aspect),h=side/Math.sqrt(aspect);
    if(positions&&bounds){
      for(const p of positions){p[1]*=w/bounds.w;p[2]*=h/bounds.h;}
    }
    bounds={w,h};

    const radius=k=>size==='equal'?12:Math.sqrt(68+(hubs?Math.min(1560,largest*98):310)*metrics[k][size]/largest);
    const groups=[...new Set(people.filter(p=>p.group).map(p=>p.group[0]))];
    const nodes=people.map((p,k)=>{
      const cluster=p.group?groups.indexOf(p.group[0]):0,angle=2.4*cluster,d=78*Math.sqrt(cluster);
      const local=(p.seat||0)*Math.PI/2+angle;
      const x=positions?.[k]?.[1]??w/2+d*Math.cos(angle)+47*Math.cos(local);
      const y=positions?.[k]?.[2]??h/2+d*Math.sin(angle)+47*Math.sin(local);
      return {id:k,name:p.name,x,y,r:radius(k),color:p.group?palette[(+p.group[0]-1)%palette.length]:p.guest?'#a26c13':'#201d19',
        size:19,space:5};
    });
    categories.forEach((value,i)=>{
      const k=people.length+i,r=radius(k),count=metrics[k].degree;
      const name=rule==='group'?t('G'+value,value+'班'):value;
      const angle=2.4*i,d=78*Math.sqrt(i);
      const prior=positions?.[k]?.[0]===name?positions[k]:null;
      const x=prior?.[1]??w/2+d*Math.cos(angle),y=prior?.[2]??h/2+d*Math.sin(angle);
      const textSize=Math.min(26,r*(count>9 ? .98 : 1.28));
      nodes.push({id:k,name,x,y,r,color:'#201d19',size:20,space:5,
        art:`<circle r="${r}" fill="currentColor"/><text fill="#fff" text-anchor="middle" font-size="${textSize}" y="${textSize*.34}">${count}</text>`});
    });
    const links=edges.map(({a,b,shared})=>({a,b,arrow:directed,color:directed?'#254f96':nodes[a].color,
      width:directed?2.4:Math.min(6,1.8*shared.length)}));
    const category=rules[rule][+j],student=people.some(p=>!p.group&&p[rule]?.length)?t('Person','人'):t('Student','学生');
    find('[data-mode="pairs"]').textContent=t('Pairs',rule==='department'?'同じ学科の人':rule==='major'?'同じ専攻の人':'学生同士');
    find('.room-modes').hidden=rule==='critique';
    find('[data-mode="in"]').textContent=student+' → '+category;
    find('[data-mode="out"]').textContent=category+' → '+student;
    for(const b of root.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
    const plural={group:'groups',department:'departments',major:'majors',interest:'interests',topic:'topics'};
    const definition=hubs?t(categories.length+' '+plural[rule],category+'のノード '+categories.length+'個'):rules[rule][2+Number(j)];
    find('[data-definition]').textContent=definition+' · '+t(edges.length+(directed?' arrows':' pairs'),(directed?'矢印 ':'ペア ')+edges.length+(directed?'本':'組'));
    for(const b of root.querySelectorAll('[data-rule]'))b.setAttribute('aria-pressed',b.dataset.rule===rule);
    for(const b of root.querySelectorAll('[data-size]')){
      b.hidden=!directed&&['in','out'].includes(b.dataset.size);
      b.setAttribute('aria-pressed',b.dataset.size===size);
    }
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
        const hint=hubs?t('Black nodes count members. Select one to see who belongs.','黒い点の数字は人数。選ぶとメンバーが分かる。'):directed?t('Simulated feedback. Select a dot to compare in and out.','講評の仮想例。点を選んで入次数と出次数を比較。'):
          t('Select a person to see their connections.','人を選ぶとつながりが分かる。');
        info.textContent=stats+(missing?t(' · '+missing+' without a match','・該当データなし '+missing+'人'):'')+'　'+hint;
        return;
      }
      const p=people[n.id],m=metrics[n.id];
      if(!p){
        info.textContent=nodes[n.id].name+'　'+t(m.degree+' members · In '+m.in+' · Out '+m.out,m.degree+'人・入次数 '+m.in+'・出次数 '+m.out);
        return;
      }
      const role=p.guest?t('Special guest student','特別ゲスト学生'):p.staff?t('Teaching team','授業担当'):t('Group ','班 ')+p.group[0];
      const tags=!p.group?[...p.department,...p.major]:rule==='critique'||rule==='group'?[]:p[rule];
      const details=tags.map(tag=>tag===majors.intl[+j]?t('International Cooperation and Exchange (IEC)','国際協力・国際交流専攻（IEC専攻）'):tag).join(' · ');
      info.textContent=[p.name,role,details||(!tags.length&&p.group&&rule!=='group'&&rule!=='critique'?t('No record','記録なし'):''),directed?t('In '+m.in+' · Out '+m.out,'入次数 '+m.in+'・出次数 '+m.out):t('Degree '+m.degree,'次数 '+m.degree)].filter(Boolean).join('　');
    }
    field.innerHTML=network({nodes,edges:links,box:w+' '+h,layout:id==='springs'?'springs':'atlas',title:definition});
    const svg=field.firstElementChild;
    for(const el of svg.querySelectorAll('[data-person]')){
      const k=+el.dataset.person;
      if(k>=people.length){
        el.dataset.category=categories[k-people.length];
        el.setAttribute('aria-label',nodes[k].name+' · '+metrics[k].degree+t(' members','人'));
      }else if(people[k].guest){
        el.dataset.guest='';
        el.setAttribute('aria-label',nodes[k].name+' · '+t('Special guest student','特別ゲスト学生'));
      }else if(people[k].staff)el.dataset.staff='';
    }
    const lineEls=svg.querySelectorAll('[data-edge]');
    const inspect=n=>{
      describe(n);
      if(directed)lineEls.forEach((el,i)=>el.style.color=n&&edges[i].a===n.id?'#b62b44':'#254f96');
    };
    graph=mountNetwork(svg,d3,inspect);
    if(nodePercent!==100)graph.scaleNodes(nodePercent/100);
    if(inputs.length)tune();
    else graph.tune({gravity:.22,scalingRatio:.55});
    if(all&&!directed)graph.guides(true);
    if(selected!==null&&nodes[selected])graph.select(selected);
    else inspect(null);
  }
  const clearCategory=()=>{
    if(field.querySelector('[data-category][aria-pressed="true"]'))selected=null;
  };
  for(const b of root.querySelectorAll('[data-rule]'))b.onclick=()=>{
    clearCategory();
    rule=b.dataset.rule;
    if(rule!=='critique'&&mode==='pairs'&&['in','out'].includes(size))size='degree';
    all=false;draw();
  };
  for(const b of root.querySelectorAll('[data-mode]'))b.onclick=()=>{
    mode=b.dataset.mode;
    size=mode==='pairs'?'degree':mode;
    if(mode==='pairs')clearCategory();
    all=false;draw();
  };
  for(const b of root.querySelectorAll('[data-size]'))b.onclick=()=>{
    size=b.dataset.size;
    all=false;draw();
  };
  const scaleInput=find('[data-node-scale]');
  const scaleNodes=()=>{
    nodePercent=+scaleInput.value;
    scaleInput.nextElementSibling.textContent=nodePercent+'%';
    scaleInput.setAttribute('aria-valuetext',nodePercent+'%');
    graph?.scaleNodes(nodePercent/100);
  };
  scaleInput.oninput=scaleNodes;
  function showForce(input){
    const percent=input.dataset.force==='length';
    const text=input.value+(percent?'%':'');
    input.nextElementSibling.textContent=text;
    if(percent)input.setAttribute('aria-valuetext',text);
  }
  for(const input of inputs){
    input.oninput=()=>{showForce(input);tune();};
  }
  for(const input of [scaleInput,...inputs]){
    input.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
    input.onpointerup=()=>input.blur();
  }
  find('[data-reset]').onclick=()=>{
    scaleInput.value=100;
    scaleNodes();
    for(const input of inputs){
      input.value=input.defaultValue;
      showForce(input);
    }
    if(inputs.length)tune();
  };
  if(id==='density')find('[data-all]').onclick=()=>{
    all=!all;graph?.guides(all);
    find('[data-all]').setAttribute('aria-pressed',all);
    find('[data-all]').textContent=all?t('Hide guides','補助線を消す'):t('Show missing pairs','線のない組を見る');
  };
  import('../voices/vendor/d3.min.js').then(()=>{d3=globalThis.d3;draw();});
  let resizeFrame;
  const observer=new ResizeObserver(()=>{
    cancelAnimationFrame(resizeFrame);
    resizeFrame=requestAnimationFrame(()=>{
      if(!bounds||Math.abs(field.clientWidth/field.clientHeight-bounds.w/bounds.h)>.015)draw();
    });
  });
  observer.observe(field);
  const dispose=()=>{
    closed=true;
    observer.disconnect();
    cancelAnimationFrame(resizeFrame);
    if(graph){positions=graph.positions();graph.destroy();}
  };
  dispose.expand=active=>{
    root.classList.toggle('graph-only',active);
    const button=find('[data-expand-graph]');
    button.setAttribute('aria-pressed',String(active));
    button.title=active?t('Restore side panel','サイドパネルを表示'):t('Full screen graph','グラフを全画面表示');
    button.setAttribute('aria-label',button.title);
  };
  return dispose;
}
