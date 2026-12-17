import {gexf,sketch,xml} from './week12-graph.mjs?v=force12';
import {network,mountNetwork} from './week12-force.mjs?v=force12';

const seed='AK, Ryunosuke\nRyunosuke, Moriumi\nMoriumi, AK';
let draft=seed;
const history=[];
export function playgroundMarkup(title,j){
  const t=(a,b)=>j?b:a;
  return `<aside><h1>${title}</h1>
    <p data-stats></p>
    <form><input aria-label="${t('Node name','点の名前')}" maxlength="32" autocomplete="off" placeholder="${t('Node name','点の名前')}"><button data-add>＋ ${t('Add','追加')}</button></form>
    <div class="nw-tools"><button data-link aria-pressed="false">${t('Connect','線を引く')}</button>
    <button data-delete disabled>${t('Delete node','点を削除')}</button>
    <button data-undo>↶ ${t('Undo','元に戻す')}</button>
    <button data-empty>${t('Clear','全消去')}</button></div>
    <output aria-live="polite"></output>
    <details><summary>${t('Edit as pairs','一覧で編集')}</summary>
      <textarea rows="3" aria-label="${t('Pairs','ペア')}" spellcheck="false" maxlength="3000">${xml(draft)}</textarea>
      <small>${t('A, B per line. One name for an isolated node.','1行に「A, B」。孤立点は名前だけ。')}</small>
    </details>
    <footer><button data-save>GEXF ↓</button><a target="_blank" rel="noopener" href="https://lite.gephi.org/">Gephi Lite ↗</a></footer>
    </aside><div class="nw-draft"></div>`;
}

export function playground(root,d3,j){
  const t=(a,b)=>j?b:a,$=q=>root.querySelector(q);
  const entry=$('input'),pairs=$('textarea'),output=$('output'),area=$('.nw-draft');
  const connect=$('[data-link]'),del=$('[data-delete]'),undo=$('[data-undo]'),save=$('[data-save]');
  let graph,data,first=null,joining=false;
  const say=text=>output.textContent=text;
  const remember=()=>{history.push(draft);if(history.length>60)history.shift();};
  function update(text,record=true){
    if(record&&draft!==text)remember();
    draft=text;
    if(pairs.value!==text)pairs.value=text;
    undo.disabled=!history.length;
    const {nodes,links,bad,limit}=sketch(text,true);
    const invalid=!nodes;
    for(const b of [connect,del,save,$('[data-add]')])b.disabled=invalid;
    if(invalid){
      say(limit?t('Up to 12 nodes.','点は12個まで。'):t('Check row ','次の行を確認　')+bad.join(', '));
      area.inert=true;
      return;
    }
    area.inert=false;
    data={nodes,links};
    const previous=new Map(graph?.positions().map(([n,x,y])=>[n,[x,y]]));
    graph?.destroy();
    graph=null;
    connect.disabled=nodes.length<2;
    save.disabled=!nodes.length;
    if(connect.disabled)joining=false;
    connect.setAttribute('aria-pressed',String(joining));
    $('[data-stats]').textContent=t(`${nodes.length} nodes   /   ${links.length} edges`,`点 ${nodes.length}　 /　 線 ${links.length}`);
    if(!nodes.length){area.replaceChildren();select(null);return;}
    const counts=nodes.map((_,i)=>links.filter(l=>l.includes(i)).length);
    const marks=nodes.map(([name,x,y],id)=>{
      if(previous.has(name))[x,y]=previous.get(name);
      return {id,name,x,y,r:24,size:nodes.length>7?25:32,color:counts[id]?'#254f96':'#b62b44'};
    });
    area.innerHTML=network({title:t('Your network','作成した図'),box:'800 710',layout:'free',nodes:marks,
      edges:links.map(([a,b])=>({a,b,color:'#ae7627',width:5}))});
    graph=mountNetwork(area.querySelector('svg'),d3,select);
    select(null);
  }
  function write(nodes,links){
    const names=nodes.map(([name])=>name);
    const rows=links.map(([a,b])=>names[a]+', '+names[b]);
    update([...names.filter((_,i)=>!links.some(l=>l.includes(i))),...rows].join('\n'));
  }
  function select(n,_,near){
    del.disabled=!n||joining;
    if(joining&&first&&n&&first!==n){
      const {nodes,links}=data;
      const other=links.filter(l=>!(l.includes(first.id)&&l.includes(n.id)));
      if(other.length===links.length)other.push([first.id,n.id]);
      joining=false;
      write(nodes,other);
      return;
    }
    first=n;
    if(joining)say(n?t(`${n.name} → Pick a second node. An existing line will be removed.`,`${n.name} → もう一つ点を選ぶ。すでに線があれば外れます。`):t('Pick two nodes to add or remove an edge.','点を二つ選んで、線を追加・削除。'));
    else if(n)say(n.name+'　·　'+t('Degree ','次数 ')+(near.size-1));
    else say(t('Drag a node. Select it to see its neighbors.','点をドラッグ。選ぶと隣の点が浮かび上がります。'));
  }
  $('form').onsubmit=e=>{
    e.preventDefault();
    const name=entry.value.trim();
    if(!name||/[,、，\t]/.test(name)||data.nodes.some(([v])=>name===v)){
      say(t('Enter one new name without commas.','カンマを含まない新しい名前を入力。'));return;
    }
    if(data.nodes.length>=12){say(t('Up to 12 nodes.','点は12個まで。'));return;}
    update(draft.trim()?draft.trim()+'\n'+name:name);
    entry.value='';entry.focus();
  };
  connect.onclick=()=>{
    joining=!joining;
    connect.setAttribute('aria-pressed',String(joining));
    graph.clear();
  };
  del.onclick=()=>{
    const i=first.id;
    write(data.nodes.filter((_,k)=>k!==i),data.links.filter(l=>!l.includes(i)).map(l=>l.map(k=>k>i?k-1:k)));
  };
  undo.onclick=()=>{if(history.length)update(history.pop(),false);};
  $('[data-empty]').onclick=()=>update('');
  pairs.oninput=()=>update(pairs.value);
  for(const type of ['touchstart','wheel','pointerdown'])$('aside').addEventListener(type,e=>e.stopPropagation());
  save.onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([gexf(graph.positions(),data.links)],{type:'application/xml'}));
    a.download='network.gexf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  };
  update(draft,false);
  return ()=>graph?.destroy();
}
