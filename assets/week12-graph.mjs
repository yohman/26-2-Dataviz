// Each entry is a selected TV opening or ending credit, grouped across seasons.
// An undirected edge joins two artists credited for the same series.
export const artists = [
  ['YOASOBI',195,252],['milet',554,90],['LiSA',1010,90],
  ['女王蜂',281,474],['Aimer',758,313],['ヨルシカ',190,65],
  ['MAN WITH A MISSION',1190,280],['米津玄師',462,314],['Vaundy',442,615],
  ['ano',740,618],['Eve',939,475],['King Gnu',1184,426],
  ['キタニタツヤ',1252,579],['羊文学',1048,634]
];
export const series = [
  {ja:'葬送のフリーレン',en:'Frieren',songs:{0:'勇者',1:'Anytime Anywhere',5:'晴る'},
    sources:['https://frieren-anime.jp/music/1st_1/','https://frieren-anime.jp/music/1st_2/']},
  {ja:'鬼滅の刃',en:'Demon Slayer',songs:{1:'絆ノ奇跡',2:'紅蓮華',4:'残響散歌',6:'絆ノ奇跡'},
    sources:['https://kimetsu.com/anime/risshihen/music/','https://kimetsu.com/anime/yukakuhen/music/','https://kimetsu.com/anime/katanakajinosatohen/music/']},
  {ja:'【推しの子】',en:'Oshi no Ko',songs:{0:'アイドル',3:'メフィスト'},
    sources:['https://ichigoproduction.com/Season1/music/']},
  {ja:'チェンソーマン',en:'Chainsaw Man',songs:{3:'バイオレンス',4:'Deep down',7:'KICK BACK',8:'CHAINSAW BLOOD',9:'ちゅ、多様性。',10:'ファイトソング'},
    sources:['https://www.chainsawman.dog/tvseries/music/']},
  {ja:'呪術廻戦',en:'Jujutsu Kaisen',songs:{10:'廻廻奇譚',11:'SPECIALZ',12:'青のすみか',13:'more than words'},
    sources:['https://jujutsukaisen.jp/news/20260320_01.php']}
];
export const edges=series.flatMap(({songs},f)=>{
  const ids=Object.keys(songs).map(Number);
  return ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b,f]));
});
export const musicCSV=()=> 'Source,Target,Series,SourceSong,TargetSong\n'+edges.map(([a,b,f])=>{
  const {ja,songs}=series[f];
  return [artists[a][0],artists[b][0],ja,songs[a],songs[b]].join(',');
}).join('\n')+'\n';
export const xml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function gexf(nodes,links) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<gexf xmlns="http://www.gexf.net/1.2draft" xmlns:viz="http://www.gexf.net/1.2draft/viz" version="1.2">
<graph mode="static" defaultedgetype="undirected">
${links.some(l=>l.length>2)?'<attributes class="edge"><attribute id="series" title="Series" type="string"/><attribute id="fromSong" title="SourceSong" type="string"/><attribute id="toSong" title="TargetSong" type="string"/></attributes>':''}
<nodes>
${nodes.map(([name,x,y],i)=>`<node id="${i}" label="${xml(name)}"><viz:position x="${x}" y="${-y}" z="0"/><viz:size value="10"/></node>`).join('\n')}
</nodes>
<edges>
${links.map(([a,b,f],i)=>`<edge id="${i}" source="${a}" target="${b}">${f==null?'':`<attvalues><attvalue for="series" value="${xml(series[f].ja)}"/><attvalue for="fromSong" value="${xml(series[f].songs[a])}"/><attvalue for="toSong" value="${xml(series[f].songs[b])}"/></attvalues>`}</edge>`).join('\n')}
</edges>
</graph>
</gexf>\n`;
}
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
