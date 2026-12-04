import {createServer} from 'node:http';
import {randomInt} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {homedir} from 'node:os';
import {fileURLToPath} from 'node:url';

const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..');
const readJSON=path=>JSON.parse(readFileSync(join(root,path),'utf8'));
const roster=readJSON('data/week09-seating.json');
export const groups=readJSON('content/slides/week09.json').slides.find(s=>s.id==='studio-seating').groups.map(([id,en,ja])=>({id,en,ja}));
const rosterGroups=groups.map(group=>({...group,members:(roster[group.id]||[]).map(({en,ja})=>({en,ja}))}));
const schedule=readJSON('content/slides/week10.json').slides.find(s=>s.id==='agenda').schedule;
const groupIDs=new Set(groups.map(g=>g.id));
const empty=()=>({order:[],position:0,grades:{},materials:[],refreshedAt:null,materialSource:null});
const site='https://yohman.github.io/26-2-Dataviz/';
const feed='https://dataviz-gallery-likes.ykawano.workers.dev/gallery';

export function drawOrder(ids,choose=randomInt){
  const order=[...ids];
  for(let i=order.length-1;i>0;i--){const j=choose(i+1);[order[i],order[j]]=[order[j],order[i]];}
  return order;
}
export function httpsURL(value){
  try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=2000?u.href:'';}catch{return '';}
}
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
const aliases=value=>{
  const words=String(value??'').normalize('NFKC').trim().split(/\s+/u);
  return [normalize(value),normalize([...words].reverse().join(''))].filter(Boolean);
};
export function matchMaterials(items,students=roster){
  const owners=new Map();
  for(const [id,members] of Object.entries(students))for(const m of members)for(const name of [m.ja,m.en])for(const key of aliases(name)){
    if(!owners.has(key))owners.set(key,new Set());
    owners.get(key).add(Number(id));
  }
  return items.filter(x=>[9,10].includes(x.week)&&Number.isSafeInteger(x.imageIndex)&&x.imageIndex>=0).map(x=>{
    const matches=new Set(aliases(x.studentName).flatMap(key=>[...(owners.get(key)||[])]));
    return {id:x.imageIndex,week:x.week,group:matches.size===1?[...matches][0]:null,
      title:String(x.title||'Untitled').slice(0,200),submitter:String(x.studentName||'').slice(0,120),
      slides:httpsURL(x.notebookUrl),graphic:new URL(`gallery-work.html?week=${x.week}&id=${x.week}-${x.imageIndex}`,site).href};
  }).sort((a,b)=>b.week-a.week||b.id-a.id);
}
function presentationGroups(state){
  const assigned=new Map();
  for(const {id} of rosterGroups){
    const selected=state.grades[id]?.material;
    if(Number.isSafeInteger(selected)&&!assigned.has(selected))assigned.set(selected,id);
  }
  return rosterGroups.map(group=>({
    ...group,
    submissions:state.materials.filter(m=>(assigned.get(m.id)??m.group)===group.id)
      .map(({id,week=10,title,submitter,graphic,slides})=>({id,week,title,submitter,graphic,slides})),
  }));
}
export function validGrade(row){
  return row&&groupIDs.has(row.group)&&Array.isArray(row.scores)&&row.scores.length===3
    &&row.scores.every(n=>n===null||(Number.isInteger(n)&&n>=0&&n<=5))
    &&typeof row.comment==='string'&&row.comment.length<=4000
    &&typeof row.url==='string'&&(row.url===''||Boolean(httpsURL(row.url)))
    &&(row.material===null||(Number.isSafeInteger(row.material)&&row.material>=0));
}
function snapshot(){
  return readJSON('data/gallery-public.json').items;
}
export async function fetchMaterials(){
  const items=[],seen=new Set();
  let cursor=null;
  do{
    const url=new URL(feed);if(cursor!==null)url.searchParams.set('cursor',cursor);
    const response=await fetch(url,{signal:AbortSignal.timeout(7000),cache:'no-store'});
    if(!response.ok)throw new Error('Gallery unavailable');
    const page=await response.json();
    if(!Array.isArray(page.items))throw new Error('Invalid gallery response');
    items.push(...page.items);
    cursor=page.nextCursor??null;
    if(cursor!==null&&(!/^\d+$/.test(cursor)||seen.has(cursor)||seen.size>=30))throw new Error('Invalid gallery pagination');
    seen.add(cursor);
  }while(cursor!==null);
  return items;
}
const assets={
  '/':['desk.html','text/html; charset=utf-8'],
  '/order':['order.html','text/html; charset=utf-8'],
  '/desk.css':['desk.css','text/css; charset=utf-8'],
  '/desk.mjs':['desk.mjs','text/javascript; charset=utf-8'],
  '/order.mjs':['order.mjs','text/javascript; charset=utf-8'],
  '/program.css':['program.css','text/css; charset=utf-8'],
};
const headers={
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
};
export function createDesk({filename=':memory:',port=8788,loadMaterials=fetchMaterials}={}){
  const db=new DatabaseSync(filename);
  db.exec('CREATE TABLE IF NOT EXISTS desk (id INTEGER PRIMARY KEY CHECK(id=1), state TEXT NOT NULL)');
  const initial=empty();initial.materials=matchMaterials(snapshot());if(initial.materials.length)initial.materialSource='snapshot';
  db.prepare('INSERT OR IGNORE INTO desk VALUES(1,?)').run(JSON.stringify(initial));
  const read=()=>JSON.parse(db.prepare('SELECT state FROM desk WHERE id=1').get().state);
  const write=state=>db.prepare('UPDATE desk SET state=? WHERE id=1').run(JSON.stringify(state));
  let refreshing;
  const refresh=()=>refreshing??=(async()=>{
    try{
      const materials=matchMaterials(await loadMaterials());
      const state=read();state.materials=materials;state.refreshedAt=new Date().toISOString();state.materialSource='live';write(state);
      return {materials,refreshedAt:state.refreshedAt,materialSource:'live'};
    }catch{
      const {materials,refreshedAt}=read();return {materials,refreshedAt,materialSource:'cached'};
    }finally{refreshing=null;}
  })();
  const server=createServer(async(req,res)=>{
    const host=`127.0.0.1:${server.address()?.port??port}`,origin='http://'+host;
    const send=(status,data,type='application/json; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type});res.end(type.startsWith('application/json')?JSON.stringify(data):data);};
    if(req.headers.host!==host)return send(403,{error:'Use the localhost link.'});
    try{
      const path=new URL(req.url,origin).pathname;
      if(req.method==='GET'&&Object.hasOwn(assets,path)){
        const [file,type]=assets[path];return send(200,readFileSync(join(here,file)),type);
      }
      if(req.method==='GET'&&path==='/paper.jpg')return send(200,readFileSync(join(root,'assets/images/week06/city-rural.jpg')),'image/jpeg');
      if(req.method==='GET'&&path==='/api/state')return send(200,{...read(),groups});
      if(req.method==='GET'&&path==='/api/order'){
        const state=read(),{order,position}=state;
        if(new URL(req.url,origin).searchParams.has('refresh'))void refresh();
        return send(200,{order,position,groups:presentationGroups(state),schedule});
      }
      if(req.method!=='POST')return send(404,{error:'Not found'});
      if(req.headers.origin!==origin||req.headers['content-type']!=='application/json')return send(403,{error:'Only the local desk can make changes.'});
      let raw='';
      for await(const chunk of req){raw+=chunk;if(raw.length>16000)return send(413,{error:'Too much text.'});}
      let body;try{body=JSON.parse(raw);}catch{return send(400,{error:'Invalid request.'});}
      if(path==='/api/materials')return send(200,await refresh());
      const state=read();
      if(path==='/api/draw'){
        if(!state.order.length||body?.redraw===true){
          let next;
          do{next=drawOrder([...groupIDs]);}while(next.every((id,i)=>id===state.order[i]));
          state.order=next;state.position=-1;write(state);
        }
        return send(200,{order:state.order,position:state.position});
      }
      if(path==='/api/position'&&Number.isInteger(body?.position)&&body.position>=-1&&body.position<=state.order.length&&state.order.length){
        state.position=body.position;write(state);return send(200,{position:state.position});
      }
      if(path==='/api/grade'&&validGrade(body)){
        const {group,scores,comment,url,material}=body;
        state.grades[group]={scores,comment,url:httpsURL(url),material,updatedAt:new Date().toISOString()};write(state);
        return send(200,{saved:true});
      }
      return send(400,{error:'Check the scores or link and try again.'});
    }catch{return send(500,{error:'The local desk could not save or load that request.'});}
  });
  server.once('close',()=>db.close());
  return server;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  process.umask(0o077);
  const filename=process.env.MIDTERM_DB||join(homedir(),'Library','Application Support','Seeing Data','midterm-2026.sqlite');
  const port=Number(process.env.MIDTERM_PORT||8788);
  mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const server=createDesk({filename,port});
  server.on('error',error=>{console.error(error.code==='EADDRINUSE'?`Port ${port} is already in use. If the desk is running, use http://127.0.0.1:${port}/.`:error.message);process.exitCode=1;});
  server.listen(port,'127.0.0.1',()=>console.log(`Grading desk: http://127.0.0.1:${port}/\nProjector: http://127.0.0.1:${port}/order\nKeep this running during the midterm. Grades save on this Mac.`));
}
