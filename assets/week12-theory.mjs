import {accounts,posts,aggregate,mentions,films,project,routes} from './week12-graph.mjs?v=force12';
import {network,mountNetwork} from './week12-force.mjs?v=force12';

const ink='#201d19',blue='#254f96',red='#b62b44',tones=[red,blue,'#34715b','#a36b20','#794469'];
const rows=posts.map(ids=>ids.map(i=>accounts[i][0]));
const cast=project(films);
const paths=routes(mentions,0,4);
const hop=paths[0].length-1;

function postsGraph(count){
  const edges=aggregate(posts.slice(0,count)).map(([a,b,w])=>({a,b,color:tones[a],arrow:true,width:w*7,caption:w>1?'×'+w:''}));
  const nodes=accounts.map(([name,x,y],id)=>({id,name,x,y,above:id===1,r:37,size:42,color:tones[id]}));
  return network({title:'Aki · Ren · Yui · Mio · Sora',nodes,edges,box:'1040 610'});
}
function filmGraph(projected){
  const {people,links}=project([films[2]]);
  const nodes=people.map((name,id)=>{
    const a=id*Math.PI*2/5-Math.PI/2;
    return {id,name,x:450+292*Math.cos(a),y:345+264*Math.sin(a),r:32,size:33,color:ink,above:id===0};
  });
  if(!projected)nodes.push({id:5,name:'Apollo 13',x:450,y:345,r:43,size:36,color:red});
  const edges=projected?links.map(({a,b},i)=>({a,b,width:6,color:blue,delay:i*.11})):
    people.map((_,a)=>({a,b:5,color:red,delay:a*.12}));
  return network({nodes,edges,title:'Apollo 13',box:'900 710'});
}
function castGraph(layout){
  const nodes=cast.people.map((name,id)=>{
    const angle=id*2.4;
    const credits=films.filter(f=>f.includes(name));
    return {id,name,minor:true,r:credits.length===2?23:15,color:credits.length===2?red:ink,
      x:400+210*Math.cos(angle),y:355+210*Math.sin(angle),relation:credits.map(f=>f[0]).join(' · ')};
  });
  const edges=cast.links.map(({a,b,films})=>({a,b,width:4,color:tones[films[0]]}));
  return network({nodes,edges,title:'20 actors · 50 pairs',box:'800 710',layout});
}

export function theory(id,title,j){
  const t=(a,b)=>j?b:a;
  const head=sub=>`<header><h1>${title}</h1><p>${sub}</p></header>`;
  const spread=(copy,graph)=>`<section class="nw nw-theory nw-${id}"><div>${copy}</div><div class="nw-field">${graph}</div></section>`;
  if(id==='roster'||id==='weight'){
    const first=id==='roster';
    const list=rows.map(([name,...more],i)=>{
      const tags=[name,...more].map((n,k)=>`<span data-account="${n}">${k?'@':''}${n}</span>`).join(' ');
      const row=`<small>0${i+1}</small>${tags}`;
      return first?`<div>${row}</div>`:`<button data-post="${i+1}">${row}</button>`;
    }).join('');
    return spread(head(first?t('One node per account in these five fictional posts.','架空の投稿5件。アカウントごとにノード（点）を一つ。'):t('Edge weight counts mentions. Select a row.','線の重みはメンションの回数。行を選んでみよう。'))+
      `<div class="nw-records">${list}</div><output aria-live="polite">${first?t('Select a dot to find every appearance.','点を選んで登場箇所を探そう。'):''}</output>`,postsGraph(first?0:2));
  }
  if(id==='distance'){
    return spread(head(t('Start at Aki. Follow one arrow per hop.','Akiから、矢印の向きに1歩ずつ。'))+
      `<div class="nw-paths">${paths.map(p=>`<p>${p.map(i=>i===3?'<span>Mio</span>':accounts[i][0]).join(' → ')}</p>`).join('')}</div>
      <output aria-live="polite"></output><button data-reverse>${t('Swap start and end','出発点と終点を入れ替える')} ⇄</button>`,postsGraph(5));
  }
  if(id==='credits'||id==='projection'){
    const together=id==='projection';
    return spread(head(together?t('Join two actors if they share a credit.','同じ映画に出演した俳優同士を結ぶ。'):t('Connect each actor to the film.','俳優と、その出演作を結ぶ。'))+
      `<strong>${together?'5 × 4 ÷ 2':'5 + 1'}</strong>
      <p>${together?t('10 pairs of actors','共演した10組'):t('5 actors, 1 film, 5 credits','俳優5人、映画1本、出演記録5件')}</p>
      <small>${together?t('One-mode projection','一モード射影'):t('Bipartite graph','二部グラフ')}</small>`,filmGraph(together));
  }
  if(id==='density'){
    const possible=cast.people.length*(cast.people.length-1)/2;
    return spread(head(t('How many pairs share a film?','共演したのは何組？'))+
      `<strong>${cast.links.length} / ${possible}</strong>
      <p>${t('26.3% of all possible pairs','可能な組の26.3%')}</p>
      <button data-all aria-pressed="false"></button><output data-credit aria-live="polite">${t('Select an actor to see their co-stars.','点を選んで共演者を確認。')}</output>`,castGraph('atlas'));
  }
  if(id==='springs'||id==='atlas'){
    const atlas=id==='atlas';
    const controls=atlas?[
      ['scalingRatio',t('Repulsion','斥力'),.5,1.65,.05,1,t('Spread the graph out','点同士を遠ざける')],
      ['gravity',t('Gravity','重力'),0,7,.1,1,t('Pull toward the center','中心へ引き寄せる')]
    ]:[
      ['spring',t('Springs','ばね'),0,.65,.01,.22,t('Hold linked pairs together','つながる点の間隔を保つ')],
      ['repulsion',t('Repulsion','斥力'),0,3000,50,1250,t('Push all nodes apart','すべての点が反発する')],
      ['gravity',t('Gravity','重力'),0,.14,.005,.035,t('Draw nodes inward','中心へ引き寄せる')]
    ];
    return spread(head(atlas?t('The more neighbors a node has, the harder it pushes.','つながりの多い点ほど強く反発する。'):t('20 actors. 50 pairs. What moves?','俳優20人、共演50組。何が動く？'))+
      `<div class="nw-ranges">${controls.map(([key,name,min,max,step,val,detail])=>`<label><em>${val}</em><b>${name}</b><span>${detail}</span>
      <input type="range" aria-label="${name}" data-force="${key}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`).join('')}</div>
      <button data-reset>↺ ${t('Reset','初期値に戻す')}</button>
      <output aria-live="polite" data-credit>${t('One color per film. Red dots appear in two films.','線の色は作品ごと。赤い点は2作品に出演。')}</output>`,castGraph(id));
  }
}

export function bindTheory(root,id,j,d3,graphs){
  const t=(a,b)=>j?b:a,$=q=>root.querySelector(q);
  if(id==='weight'){
    function show(k){
      const edges=aggregate(posts.slice(0,k)),total=edges.reduce((n,e)=>n+e[2],0);
      root.querySelectorAll('[data-post]').forEach(el=>{
        el.classList.toggle('later',+el.dataset.post>k);
        el.setAttribute('aria-pressed',String(+el.dataset.post===k));
      });
      const field=$('.nw-field');
      graphs[0].destroy();
      field.innerHTML=postsGraph(k);
      graphs[0]=mountNetwork(field.querySelector('svg'),d3);
      $('output').textContent=t(`${total} mentions · ${edges.length} arrows`,`メンション${total}回・矢印${edges.length}本`);
    }
    root.querySelectorAll('[data-post]').forEach(el=>el.onclick=()=>show(+el.dataset.post));
    show(2);
  }
  if(id==='distance'){
    let forward=true;
    const display=()=>{
      const from=forward?'Aki':'Sora',to=forward?'Sora':'Aki';
      const n=forward?paths.length:routes(mentions,4,0).length;
      graphs[0].clear();
      $('.nw-paths').style.opacity=forward?1:.16;
      root.querySelectorAll('[data-person]').forEach(el=>{
        const dist=routes(mentions,forward?0:4,+el.dataset.person)[0]?.length;
        el.classList.toggle('nw-unreachable',!dist);
        el.style.setProperty('--step',((dist||1)-1)*.44+'s');
        el.classList.toggle('nw-hop',!!dist);
      });
      root.querySelectorAll('[data-edge]').forEach(el=>el.classList.toggle('nw-unreachable',!forward));
      $('output').textContent=from+' → '+to+'　'+(n?t(`${hop} hops · ${n} paths`,`${hop}歩・${n}通り`):t('No route','経路なし'));
    };
    $('[data-reverse]').onclick=()=>{forward=!forward;display();};
    display();
  }
  if(id==='density'){
    const toggle=$('[data-all]');
    const show=all=>{
      toggle.setAttribute('aria-pressed',String(all));
      toggle.textContent=all?t('Hide missing pairs','補助線を隠す'):t('Show missing pairs','共演のない組も表示');
      graphs[0].guides(all);
    };
    toggle.onclick=()=>show(toggle.getAttribute('aria-pressed')!=='true');
    show(false);
  }
  const sliders=[...root.querySelectorAll('[data-force]')];
  if(sliders.length){
    const tune=()=>graphs[0].tune(Object.fromEntries(sliders.map(el=>[el.dataset.force,+el.value])));
    sliders.forEach(el=>{
      el.oninput=()=>{el.parentNode.querySelector('em').textContent=el.value;tune();};
      for(const type of ['touchstart','pointerdown'])el.addEventListener(type,e=>e.stopPropagation());
    });
    $('[data-reset]').onclick=()=>{sliders.forEach(el=>{el.value=el.defaultValue;el.parentNode.querySelector('em').textContent=el.value;});tune();};
  }
}
