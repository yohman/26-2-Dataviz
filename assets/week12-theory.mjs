import {roomSlide,room,sampleLabel} from './week12-room.mjs?v=room12';
import {accounts,posts,aggregate,mentions,routes} from './week12-graph.mjs?v=force12';
import {network,mountNetwork} from './week12-force.mjs?v=room12';

const ink='#201d19',blue='#254f96',red='#b62b44',tones=[red,blue,'#34715b','#a36b20','#794469'];
const rows=posts.map(ids=>ids.map(i=>accounts[i][0]));

const paths=routes(mentions,0,4);
const hop=paths[0].length-1;

function postsGraph(count){
  const edges=aggregate(posts.slice(0,count)).map(([a,b,w])=>({a,b,color:tones[a],arrow:true,width:w*7,caption:w>1?'×'+w:''}));
  const nodes=accounts.map(([name,x,y],id)=>({id,name,x,y,above:id===1,r:37,size:42,color:tones[id]}));
  return network({title:'Aki · Ren · Yui · Mio · Sora',nodes,edges,box:'1040 610'});
}
function teamGraph(names,projected,j){
  const nodes=names.map((name,id)=>{
    const a=id*Math.PI*2/names.length-Math.PI/2;
    return {id,name,x:450+302*Math.cos(a),y:345+240*Math.sin(a),r:34,size:36,color:ink,above:id===0};
  });
  const edges=[];
  for(const n of nodes){
    if(projected){
      for(let b=0;b<n.id;b++)edges.push({a:b,b:n.id,color:blue,width:6,delay:edges.length*.11});
    }else edges.push({a:n.id,b:names.length,color:red,delay:n.id*.12});
  }
  const title=j?'17班':'Group 17';
  if(!projected)nodes.push({id:names.length,name:title,x:450,y:345,r:42,size:33,color:red});
  return network({nodes,edges,title,box:'900 710'});
}

export function theory(id,title,j,seating){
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
    const names=room(seating,j).filter(p=>p.group?.[0]==='17').map(p=>p.name);
    return spread(head(together?t('Link classmates who belong to the same group.','同じ班の学生同士を結ぶ。'):t('Connect each student to their project group.','一人ずつ、所属する班に結ぶ。'))+
      `<strong>${together?'4 × 3 ÷ 2':'4 + 1'}</strong>
      <p>${together?t('6 pairs in Group 17','17班の6組のペア'):t('4 students, 1 group, 4 links','学生4人、班1つ、線4本')}</p>
      <small>${sampleLabel(j)?sampleLabel(j)+' · ':''}${together?t('One-mode projection','一モード射影'):t('Bipartite graph','二部グラフ')}</small>`,teamGraph(names,together,j));
  }
  if(['springs','atlas','density'].includes(id))return roomSlide(id,title,j);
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
}
