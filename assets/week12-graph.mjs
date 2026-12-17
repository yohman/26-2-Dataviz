// Fictional class data. The index is the stable ID shared by both tables and the GEXF.
export const accounts=[['Aki',90,300],['Ren',360,115],['Yui',360,485],['Mio',630,300],['Sora',935,300]];
export const posts=[[0,1,2],[0,1],[1,3],[2,3],[3,4]];
export function aggregate(rows){
  const mentions=[];
  for(const [author,...targets] of rows){
    for(const target of targets){
      const edge=mentions.find(([a,b])=>a===author&&b===target);
      if(edge)edge[2]++;
      else mentions.push([author,target,1]);
    }
  }
  return mentions;
}
export const mentions=aggregate(posts);
export const nodesCSV='Id,Label\n'+accounts.map(([name],id)=>[id,name].join(',')).join('\n')+'\n';
export const edgesCSV='Source,Target,Weight\n'+mentions.map(row=>row.join(',')).join('\n')+'\n';
export const xml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function gexf(nodes,links,directed=false) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<gexf xmlns="http://www.gexf.net/1.2draft" xmlns:viz="http://www.gexf.net/1.2draft/viz" version="1.2">
<graph mode="static" defaultedgetype="${directed?'directed':'undirected'}">
<nodes>
${nodes.map(([name,x,y],i)=>`<node id="${i}" label="${xml(name)}"><viz:position x="${x}" y="${-y}" z="0"/><viz:size value="10"/></node>`).join('\n')}
</nodes>
<edges>
${links.map(([a,b,weight=1],i)=>`<edge id="${i}" source="${a}" target="${b}" weight="${weight}"/>`).join('\n')}
</edges>
</graph>
</gexf>\n`;
}
// Small undirected sketches only. Reject ambiguous rows and keep the input in the browser.
export function sketch(text,allowSingles=false){
  const labels=[], links=[],bad=[];
  text.split(/\r?\n/).forEach((line,i)=>{
    if(!line.trim())return;
    const pair=line.split(/[,、，\t]/).map(n=>n.trim());
    if(allowSingles&&pair.length===1&&pair[0]&&pair[0].length<=32){
      if(!labels.includes(pair[0]))labels.push(pair[0]);
      return;
    }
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

// Five selected credits per film, matching the course CSV.
export const films=[
  ['The Last Samurai','Ken Watanabe','Tom Cruise','Koyuki','Hiroyuki Sanada','Timothy Spall'],
  ['A Few Good Men','Tom Cruise','Kevin Bacon','Demi Moore','Jack Nicholson','Kiefer Sutherland'],
  ['Apollo 13','Kevin Bacon','Tom Hanks','Bill Paxton','Gary Sinise','Ed Harris'],
  ['Catch Me If You Can','Leonardo DiCaprio','Tom Hanks','Amy Adams','Christopher Walken','Martin Sheen'],
  ['Inception','Ken Watanabe','Leonardo DiCaprio','Tom Hardy','Elliot Page','Joseph Gordon-Levitt']
];
export function project(credits){
  const people=[],links=[];
  credits.forEach(([, ...cast],film)=>{
    const ids=cast.map(name=>people.includes(name)?people.indexOf(name):people.push(name)-1);
    for(const [i,a] of ids.entries())for(const b of ids.slice(i+1)){
      let link=links.find(l=>l.a===a&&l.b===b||l.a===b&&l.b===a);
      if(!link)links.push(link={a,b,films:[]});
      link.films.push(film);
    }
  });
  return {people,links};
}

// Breadth-first search keeps all equally short routes. Edge weight here is
// frequency, so a repeated mention still counts as one hop.
export function routes(links,start,end,directed=true){
  const queue=[[start]],best=new Map([[start,0]]),answers=[];
  for(const path of queue){
    const last=path.at(-1);
    if(last===end){answers.push(path);continue;}
    for(const [a,b] of links){
      const next=a===last?b:!directed&&b===last?a:null;
      if(next===null||best.get(next)<path.length)continue;
      best.set(next,path.length);
      queue.push([...path,next]);
    }
  }
  return answers;
}
