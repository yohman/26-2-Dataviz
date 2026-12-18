import {gexf,xml} from './week12-graph.mjs?v=force12';
import {network,mountNetwork} from './week12-force.mjs?v=room12';

// Keep the sample visible in previews and offline. A test checks the download matches.
export const playlist=`Source,Target
Aki,Ado
Aki,Vaundy
Ren,YOASOBI
Ren,Vaundy
Yui,藤井風
Yui,Vaundy
`;
let draft=playlist;

export function parsePairs(text,d3){
  const rows=d3.csvParseRows(text.replace(/^\uFEFF/,''));
  const header=rows.shift()?.map(s=>s.trim().toLowerCase());
  if(header?.length!==2||header[0]!=='source'||header[1]!=='target')return {error:'header'};
  const ids=new Map(),links=[],seen=new Map(),rowsToEdges=[];
  function index(name){
    if(!ids.has(name))ids.set(name,ids.size);
    return ids.get(name);
  }
  for(const [i,row] of rows.entries()){
    if(row.length===1&&!row[0].trim())continue;
    const [a,b]=row.map(s=>s.trim());
    if(row.length!==2||!a||!b||a===b)return {error:'pair',row:i+2};
    const pair=[index(a),index(b)],key=pair.slice().sort((x,y)=>x-y).join(',');
    if(!seen.has(key))seen.set(key,links.push(pair)-1);
    rowsToEdges[i+1]=seen.get(key);
  }
  if(!links.length)return {error:'empty'};
  return {names:[...ids.keys()],links,rowsToEdges};
}

export function csvMarkup(title,j){
  const t=(en,ja)=>j?ja:en;
  return `<aside>
    <h1>${title}</h1>
    <p>${t('Ask friends for two artists they play on repeat. Use nicknames.','友だちによく聴くアーティストを2組ずつ聞こう。名前はニックネームで。')}</p>
    <label for="pairs-csv"><span>${t('Listener','聴く人')}</span> × <span>${t('Artist','アーティスト')}</span>　${t('One row = one edge','1行が1本の線')}</label>
    <textarea rows="7" id="pairs-csv" spellcheck="false" autocapitalize="off" aria-label="${t('Edit connections in CSV','CSVのつながりを編集')}">${xml(draft)}</textarea>
    <div><button data-open-csv>${t('Open CSV','CSVを開く')} ↑</button>
    <input type="file" accept=".csv,text/csv" hidden>
    <a href="data/week12-playlists.csv" download>${t('Sample CSV','CSVの例')} ↓</a>
    <button data-reset-csv>${t('Reset','元に戻す')}</button></div>
    <small>${t('Edit a row here or save two columns as CSV in Sheets or Excel.','ここで行を編集するか、スプレッドシートやExcelの2列をCSVで保存して開こう。')}</small>
  </aside>
  <section>
    <output aria-live="polite"></output>
    <div class="nw-draft"></div>
    <footer><button data-gexf disabled>GEXF ↓</button> → <a href="https://lite.gephi.org/" target="_blank" rel="noopener">Gephi Lite ↗</a></footer>
  </section>`;
}

export function bindCSV(root,d3,j){
  const t=(en,ja)=>j?ja:en,$=q=>root.querySelector(q);
  const input=$('textarea'),file=$('input'),field=$('.nw-draft'),status=$('output'),save=$('[data-gexf]');
  let graph,model,timer,version=0;
  function update(text,failed=false){
    version++;
    clearTimeout(timer);
    const old=new Map(graph?.positions().map(([name,x,y])=>[name,[x,y]]));
    graph?.destroy();
    graph=null;
    save.disabled=true;
    field.replaceChildren();
    draft=text;
    if(input.value!==text)input.value=text;
    model=parsePairs(text,d3);
    const {names,links,error,row}=model;
    if(failed){status.textContent=t('Could not read the file. Try a UTF-8 CSV.','ファイルを読み込めません。UTF-8のCSVを試してください。');return;}
    if(error){
      status.textContent={
        header:t('First row must be Source,Target','1行目は Source,Target にしてください。'),
        pair:t('Row '+row+' needs two different names.',row+'行目に異なる名前を2つ入力してください。'),
        empty:t('Add a pair below the header.','見出しの下にペアを入力してください。')
      }[error];
      return;
    }
    const stats=t(names.length+' nodes　/　'+links.length+' edges','点 '+names.length+'　/　線 '+links.length);
    save.disabled=false;
    if(names.length>120||links.length>500){
      status.textContent=stats+t(' · Open the GEXF in Gephi Lite for larger graphs.','　大きい図はGEXFを保存し、Gephi Liteで開いてください。');
      return;
    }
    const degree=names.map(()=>0),targets=new Set();
    for(const [a,b] of links){degree[a]++;degree[b]++;targets.add(b);}
    const size=Math.max(12,Math.min(34,95/Math.sqrt(names.length)));
    const nodes=names.map((name,id)=>{
      const angle=id*Math.PI*2/names.length;
      const [x,y]=old.get(name)||[460+260*Math.cos(angle),350+235*Math.sin(angle)];
      return {id,name,x,y,size,r:size*.73*Math.sqrt(degree[id]),color:targets.has(id)?'#b62b44':'#254f96'};
    });
    const edges=links.map(([a,b],i)=>({a,b,width:size*.14,color:'#b78830',delay:old.size?0:Math.min(1.2,i*.18)}));
    status.textContent=stats;
    field.innerHTML=network({title:stats,box:'920 700',nodes,edges,layout:'free'});
    graph=mountNetwork(field.querySelector('svg'),d3,(node,edge)=>{
      status.textContent=node?node.name+'　·　'+t('Degree ','次数 ')+degree[node.id]:
        edge?edge.source.name+' — '+edge.target.name:stats;
    });
  }
  input.oninput=()=>{
    draft=input.value;
    version++;
    save.disabled=true;
    clearTimeout(timer);
    timer=setTimeout(()=>update(draft),300);
  };
  input.onclick=()=>{
    const line=input.value.slice(0,input.selectionStart).split('\n').length-1;
    const edge=model.rowsToEdges?.[line];
    if(edge!=null)graph?.edge(edge);
    else graph?.clear();
  };
  input.onblur=()=>graph?.clear();
  for(const type of ['touchstart','wheel','pointerdown'])$('aside').addEventListener(type,e=>e.stopPropagation());
  $('[data-reset-csv]').onclick=()=>update(playlist);
  $('[data-open-csv]').onclick=()=>file.click();
  file.onchange=async()=>{
    const f=file.files[0];
    if(!f)return;
    file.value='';
    clearTimeout(timer);
    const token=++version;
    try{
      const text=await f.text();
      if(version===token)update(text);
    }catch{if(version===token)update('',true);}
  };
  save.onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([gexf(graph?.positions()??model.names.map((name,i)=>[name,i%40*50,Math.floor(i/40)*50]),model.links)],{type:'application/xml'}));
    a.download='network.gexf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  };
  update(draft);
  return ()=>{version++;clearTimeout(timer);graph?.destroy();};
}
