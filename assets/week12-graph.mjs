// Five selected casts. Central actors recur, so each film shares two nodes with its neighbors.
export const actors = [
  ['Ken Watanabe', 298, 344], ['Tom Cruise', 700, 168], ['Kevin Bacon',1102,344],
  ['Leonardo DiCaprio', 492, 518], ['Tom Hanks',908,518],
  ['Koyuki',250,115], ['Hiroyuki Sanada',456,44], ['Timothy Spall',481,231],
  ['Demi Moore',920,231], ['Jack Nicholson',944,44], ['Kiefer Sutherland',1150,115],
  ['Bill Paxton',1262,482], ['Gary Sinise',1135,634], ['Ed Harris',1010,460],
  ['Amy Adams',700,379], ['Christopher Walken',612,641], ['Martin Sheen',788,641],
  ['Tom Hardy',390,460], ['Elliot Page',265,634], ['Joseph Gordon-Levitt',138,482]
];
export const films = [
  ['The Last Samurai','ラスト サムライ',2003,[0,1,5,6,7],'last_samurai'],
  ['A Few Good Men','ア・フュー・グッドメン',1992,[1,2,8,9,10],'few_good_men'],
  ['Apollo 13','アポロ13',1995,[2,4,11,12,13],'apollo_13'],
  ['Catch Me If You Can','キャッチ・ミー・イフ・ユー・キャン',2002,[3,4,14,15,16],'catch_me_if_you_can'],
  ['Inception','インセプション',2010,[0,3,17,18,19],'inception']
];
export const edges=films.flatMap(([, , ,cast],f)=>cast.flatMap((a,i)=>cast.slice(i+1).map(b=>[a,b,f])));
export const xml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function gexf(nodes,links) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<gexf xmlns="http://www.gexf.net/1.2draft" xmlns:viz="http://www.gexf.net/1.2draft/viz" version="1.2">
<graph mode="static" defaultedgetype="undirected">
${links.some(l=>l.length>2)?'<attributes class="edge"><attribute id="film" title="film" type="string"/></attributes>':''}
<nodes>
${nodes.map(([name,x,y],i)=>`<node id="${i}" label="${xml(name)}"><viz:position x="${x}" y="${-y}" z="0"/><viz:size value="10"/></node>`).join('\n')}
</nodes>
<edges>
${links.map(([a,b,f],i)=>`<edge id="${i}" source="${a}" target="${b}">${f==null?'':`<attvalues><attvalue for="film" value="${xml(films[f][0])}"/></attvalues>`}</edge>`).join('\n')}
</edges>
</graph>
</gexf>\n`;
}
export const castCSV=()=> 'Source,Target,Film,Year\n'+edges.map(([a,b,f])=>[actors[a][0],actors[b][0],films[f][0],films[f][2]].join(',')).join('\n')+'\n';

// Small undirected sketches only. Reject ambiguous rows and keep the input in the browser.
export function sketch(text){
  const labels=[], links=[],bad=[];
  text.split(/\r?\n/).forEach((line,i)=>{
    if(!line.trim())return;
    const pair=line.split(/[,、，\t]/).map(n=>n.trim());
    if(pair.length!==2||pair.some(n=>!n||n.length>32)||pair[0]===pair[1]){bad.push(i+1);return;}
    const [a,b]=pair.map(n=>labels.includes(n)?labels.indexOf(n):labels.push(n)-1).sort((x,y)=>x-y);
    if(!links.some(([u,v])=>u===a&&v===b))links.push([a,b]);
  });
  if(labels.length>12||bad.length)return {bad,limit:labels.length>12};
  const nodes=labels.map((n,i)=>{
    const angle=-Math.PI/2+i*Math.PI*2/labels.length;
    return [n,400+265*Math.cos(angle),350+250*Math.sin(angle)];
  });
  return {nodes,links};
}
