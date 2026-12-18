import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderWeek12} from '../assets/week12-visuals.mjs';
import {accounts,posts,mentions,nodesCSV,edgesCSV,sketch,gexf} from '../assets/week12-graph.mjs';
import {safeDeckReturn,studioDeckOpening} from '../assets/html-lecture-model.mjs';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const deck=JSON.parse(read('content/slides/week12.json'));
const agenda=read('content/weeks/12-networks-multiview.md');

test('Week 12 deck, activities, notes and return links agree',()=>{
  assert.equal(safeDeckReturn('agenda.html?p#week-12',12),'agenda.html?p#week-12');
  assert.equal(studioDeckOpening(agenda),Date.parse('2026-12-17T00:00:00+09:00'));
  assert.match(agenda,/lecture.html\?week=12/);
  const ids=deck.slides.map(s=>s.id);
  assert.equal(ids.length,new Set(ids).size);
  for(const c of deck.chapters)assert.ok(ids.includes(c.id));
  for(const s of deck.slides){
    for(const lang of ['ja','en']){
      assert.ok(s.notes[lang]&&s.title[lang]);
      const markup=renderWeek12(s,{ja:lang==='ja'});
      assert.doesNotMatch(markup,/undefined|NaN/);
      if(s.id==='gephi')assert.ok(agenda.includes(markup.match(/href="(https:[^"]+)"/)[1]));
    }
  }
  assert.deepEqual(ids.slice(7,18),['chronicles','month','day','volume','timeline','bot','human','nodes','one-edge','two-edges','triangle']);
  assert.deepEqual(ids.slice(ids.indexOf('mention'),ids.indexOf('studio')),['mention','weight','tables','degree','distance','bridge','nhk','credits','projection','springs','atlas','density','streets','hops','meters','access','bottleneck','osmnx','sketch','moriumi','gephi','brief']);
  assert.match(renderWeek12(deck.slides.at(-1)),/homework-submit.html\?week=12/);
});

import {cues,scene} from '../assets/week12-chronicles.mjs';
test('The continuous clock marks both archive times on the same scale',()=>{
  const slides=Object.fromEntries(deck.slides.map(s=>[s.id,s]));
  assert.match(renderWeek12(slides.two,{ja:true}),/最初に誰にLINEする/);
  assert.deepEqual([18.1,51.99,52,55.99,56].map(scene),['timeline','timeline','bot','bot','human']);
  assert.equal(cues.human-cues.bot,4);
  for(const id of Object.keys(cues)){
    const html=renderWeek12(slides[id]);
    assert.match(html,/14:46:18.1/);
    assert.match(html,/data-at="52" hidden.*14:46:52.*bot-post.png.*data-at="56" hidden.*14:46:56.*human-post.png/s);
  }
});
test('The three meanings of an edge start with just the hashtag example',()=>{
  const html=renderWeek12(deck.slides[23]);
  assert.equal(html.match(/<figure hidden/g).length,2);
  assert.match(html,/#eqjp.*<figure hidden.*@Ren.*<figure hidden.*DM/s);
});

test('The example preserves direction and sums repeated mentions',()=>{
  assert.equal(posts.length,5);
  assert.deepEqual(mentions,[[0,1,2],[0,2,1],[1,3,1],[2,3,1],[3,4,1]]);
  assert.equal(read('data/week12-nodes.csv'),nodesCSV);
  assert.equal(read('data/week12-edges.csv'),edgesCSV);
  assert.equal(read('data/week12-mentions.gexf'),gexf(accounts,mentions,true));
  assert.match(gexf(accounts,mentions,true),/defaultedgetype="directed"/);
});

test('Pair sketch deduplicates, validates and escapes student input',()=>{
  const {nodes,links}=sketch('A, B\nB\tA\n A、<C&> ');
  assert.deepEqual(links,[[0,1],[0,2]]);
  assert.match(gexf(nodes,links),/&lt;C&amp;&gt;/);
  assert.deepEqual(sketch('A,A\nB\nC,D,E').bad,[1,2,3]);
  assert.equal(sketch(Array.from({length:13},(_,i)=>'A,'+i).join('\n')).limit,true);
});

test('The cartoon, personal photo and network lead into the Twitter archive',()=>{
  const ids=deck.slides.map(s=>s.id);
  assert.deepEqual(ids.slice(0,8),['bacon','cartoon','two','alan','aviator','yoh','class','chronicles']);
  assert.match(renderWeek12(deck.slides[1]),/six-degrees.png/);
  assert.match(renderWeek12(deck.slides[3]),/yoh-alan.png/);
  const [yoh,student]=deck.slides.slice(5,7).map(s=>renderWeek12(s));
  assert.match(yoh,/nw-yoh nw-classroom/);
  assert.match(student,/nw-class nw-classroom/);
});

test('Photo introductions share a full-bleed layout with no inline links',()=>{
  for(const id of ['bacon','alan','moriumi']){
    const slide=deck.slides.find(s=>s.id===id);
    for(const ja of [false,true]){
      const markup=renderWeek12(slide,{ja});
      assert.match(markup,/nw-photo"><img [^>]+><header><h1>.+<\/h1><p>.+<\/p><\/header>/);
      assert.doesNotMatch(markup,/<a /);
    }
  }
  assert.doesNotMatch(JSON.stringify(deck),/CPJ_V12/);
});

test('The film poster stands alone and every secondary dot has a name and relationship',()=>{
  const render=id=>renderWeek12(deck.slides.find(s=>s.id===id));
  assert.match(render('aviator'),/aviator-poster.png/);
  assert.doesNotMatch(render('aviator'),/<header|<a /);
  const {nodes}=castData(false,[]);
  assert.deepEqual(nodes.filter(n=>n.minor).map(n=>n.relation),[...Array(5).fill('The Aviator'),...Array(5).fill('Apollo 13')]);
  assert.ok(nodes.every(n=>n.name));
});

import {castData,givenNames,reveals} from '../assets/week12-class.mjs';
test('Every reveal grows one connected graph and the last wave adds the whole class',()=>{
  const roster=givenNames(JSON.parse(read('data/week09-seating.json')));
  assert.equal(roster.length,63);
  for(const name of ['Tim','Edwin','Soma','Sao Mai','Welhemina','Dilara','Shota'])assert.ok(roster.includes(name));
  assert.ok(roster.every(n=>/^[a-z ]+$/i.test(n)));
  for(const vertical of [true,false]){
    const {nodes,edges}=castData(vertical,roster,vertical);
    const ordered=reveals.flat();
    assert.deepEqual(reveals[0],[1]);
    assert.deepEqual(ordered.filter(id=>id<=5).map(id=>nodes[id-1].name),['Yoh','Alan Toy','Leonardo DiCaprio','Tom Hanks','Kevin Bacon']);
    const pairs=edges.map(({a,b})=>[a,b]);
    const seen=new Set();
    for(const id of ordered){
      if(seen.size)assert.ok(pairs.some(([a,b])=>a===id&&seen.has(b)||b===id&&seen.has(a)));
      seen.add(id);
    }
    assert.equal(seen.size,15);
    assert.equal(new Set(pairs.map(p=>p.join(','))).size,44+roster.length);
    assert.deepEqual(nodes.slice(15).map(n=>n.name),roster);
    for(const n of nodes.slice(15)){
      assert.deepEqual(pairs.filter(pair=>pair.includes(n.id)),[[1,n.id]]);
      assert.deepEqual(routes(pairs,n.id,5,false),[[n.id,1,2,3,4,5]]);
    }
  }
});

import {project,films,aggregate,routes} from '../assets/week12-graph.mjs';
import {walk,within,closure,bottleneck} from '../assets/week12-streets.mjs';
test('The same data support the reveals, shortest paths and the cast projection',()=>{
  assert.deepEqual(aggregate(posts.slice(0,2)),[[0,1,2],[0,2,1]]);
  assert.deepEqual(routes(mentions,0,4),[[0,1,3,4],[0,2,3,4]]);
  assert.deepEqual(routes(mentions,4,0),[]);
  assert.equal(project([films[2]]).links.length,10);
  const {people,links}=project(films);
  assert.equal(people.length,20);
  assert.equal(links.length,50);
  assert.deepEqual(links.map(({a,b,films:[i]})=>[people[a],people[b],films[i][0]].join(',')),
    read('data/week12-cast.csv').trim().split(/\r?\n/).slice(1).map(r=>r.slice(0,-5)));
  const isolated=sketch('A, B\nC',true);
  assert.equal(isolated.nodes.length,3);
  assert.equal(isolated.links.length,1);
});
test('The Minami-Kashiwa example agrees with OSMnx routes and the 15-minute catchment',()=>{
  for(const [options,n,m] of [[{unit:true},29,2297],[{},38,1568],[{blocked:new Set([closure])},40,1707]]){
    const result=walk(options);
    assert.equal(result.path.length,n);
    assert.equal(Math.round(result.length),m);
    if(!options.unit){
      assert.equal(within(result,15).size,options.blocked?671:687);
      assert.deepEqual(within(result,15,60),within(result,9,100));
      assert.ok(within(result,15,60).size<within(result,15).size);
      assert.equal(within(result,15,110).has(1436490530),!options.blocked);
    }
  }
});

import {loadScores,streets} from '../assets/week12-minami.mjs';
test('Betweenness is aligned with the two-way physical segments',()=>{
  assert.equal(loadScores.length,streets.edges.length);
  const peak=Math.max(...loadScores);
  assert.equal(streets.nodes.length,926);
  assert.equal(streets.edges.length,1183);
  assert.equal((100*peak).toFixed(1),'17.7');
  const {index,length,alternate,share}=bottleneck();
  assert.equal(share,peak);
  assert.equal(Math.round(length),25);
  assert.equal(Math.round(alternate.length),251);
  assert.ok(!alternate.path.includes(index));
  assert.equal(alternate.dist.get(streets.edges[index][1]),alternate.length);
});

import {room,ties,memberships} from '../assets/week12-room.mjs';
test('Class rules keep identities, count each shared pair once and distinguish in from out',()=>{
  const seating=JSON.parse(read('data/week09-seating.json'));
  for(const j of [false,true]){
    const people=room(seating,j);
    assert.equal(people.length,65);
    assert.deepEqual(people.slice(0,63).map(p=>p.name),givenNames(seating));
    assert.equal(people.filter(p=>p.group?.[0]==='17').length,4);
    for(const [rule,total] of Object.entries({group:93,department:471,major:267,topic:265,interest:613,critique:94})){
      const population=room(seating,j,rule);
      assert.deepEqual(population.map(p=>p.name),[...givenNames(seating),'Yoh','Moriumi']);
      assert.deepEqual(population.map(p=>p.group),people.map(p=>p.group));
      assert.deepEqual(population.slice(-2).map(p=>p.department),Array(2).fill([j?'工学':'Engineering']));
      const {edges,metrics,possible,directed}=ties(population,rule);
      assert.equal(possible,directed?4160:2080);
      assert.equal(edges.length,total);
      assert.equal(new Set(edges.map(e=>e.a+'-'+e.b)).size,total);
      assert.ok(edges.every(e=>e.a!==e.b));
      for(const m of metrics.slice(-2))assert.equal(m.degree,rule==='department'?18:0);
      if(rule==='department')assert.ok(edges.some(e=>e.a===63&&e.b===64));
      assert.equal(metrics.reduce((sum,n)=>sum+n.degree,0),2*total);
      if(directed){
        assert.ok(metrics.some(m=>m.in!==m.out));
        for(const k of ['in','out'])assert.equal(metrics.reduce((sum,m)=>sum+m[k],0),total);
      }
    }
  }
});

test('Category nodes count distinct members in either direction',()=>{
  for(const j of [false,true]){
    for(const rule of ['group','department','major','interest','topic']){
      const people=room(null,j,rule);
      const forward=memberships(people,rule),back=memberships(people,rule,true);
      assert.equal(forward.possible,people.length*forward.categories.length);
      assert.deepEqual(forward.edges.map(({a,b})=>({a:b,b:a})),back.edges);
      forward.categories.forEach((value,i)=>{
        const n=people.filter(p=>p[rule]?.includes(value)).length;
        assert.deepEqual(forward.metrics[people.length+i],{degree:n,in:n,out:0});
        assert.deepEqual(back.metrics[people.length+i],{degree:n,in:0,out:n});
      });
      for(const k of [63,64]){
        assert.equal(forward.metrics[k].out,rule==='department'?1:0);
        assert.equal(back.metrics[k].in,rule==='department'?1:0);
      }
    }
  }
  const example=memberships([{interest:['Maps','Maps']},{interest:['Maps','Music']}],'interest');
  assert.equal(example.edges.length,3);
  assert.equal(example.metrics[2].in,2);
});

test('Closing all station connections leaves only the origin in range',()=>{
  const blocked=new Set();
  streets.edges.forEach(([a,b],i)=>{if(a===9923851194||b===9923851194)blocked.add(i)});
  const result=walk({blocked});
  assert.equal(result.length,Infinity);
  assert.deepEqual(result.path,[]);
  assert.equal(within(result,30).size,1);
  assert.ok(walk().path.includes(closure));
  assert.ok(!walk({blocked:new Set([closure])}).path.includes(closure));
});

import {toBacon} from '../assets/week12-class.mjs';
test('Each classroom selection follows live undirected edges to Bacon',()=>{
  const students=givenNames(JSON.parse(read('data/week09-seating.json')));
  const {nodes,edges}=castData(false,students);
  const pairs=edges.map(({a,b})=>[a,b]);
  for(const {id} of nodes){
    const path=toBacon(id,pairs);
    assert.equal(path[0],id);
    assert.equal(path.at(-1),5);
    assert.equal(path.length-1,id<=5?5-id:id<=10?3:id<16?1:5);
    for(let k=1;k<path.length;k++)assert.ok(pairs.some(p=>p.includes(path[k])&&p.includes(path[k-1])));
  }
  assert.equal(toBacon(1,[[1,2]]),undefined);
  assert.deepEqual(toBacon(1,[[1,2],[2,5],[5,1]]),[1,5]);
});

test('One open-topic studio, one downloadable Metro network and individual network homework',()=>{
  const sample=read('data/tokyo-metro.gexf');
  const ids=new Set([...sample.matchAll(/<node id="(\d+)"/g)].map(m=>m[1]));
  const pairs=[...sample.matchAll(/<edge id="\d+" source="(\d+)" target="(\d+)"/g)].map(m=>m.slice(1));
  assert.equal(ids.size,144);
  assert.equal(pairs.length,164);
  assert.equal(new Set(pairs.map(pair=>pair.sort().join('-'))).size,164);
  assert.ok(pairs.every(([a,b])=>ids.has(a)&&ids.has(b)&&a!==b));
  const station=sample.match(/<node id="(\d+)" label="大手町"/)[1];
  assert.equal(pairs.filter(pair=>pair.includes(station)).length,8);
  assert.equal(agenda.match(/^### Activity /gm).length,1);
  assert.match(agenda,/results_link: data\/tokyo-metro.gexf/);
  const file='data/week12-streets.ipynb';
  assert.ok(agenda.includes('https://colab.research.google.com/github/yohman/26-2-Dataviz/blob/main/'+file+') {reference}'));
  assert.ok(agenda.includes(']('+file+') {data}'));
  assert.ok(JSON.parse(read(file)).cells.some(cell=>cell.source.join('').includes('minami-kashiwa.osm.bz2')));
  assert.match(agenda,/Submit your own network graph/);
  assert.doesNotMatch(agenda,/Sora|midterm|alternative view|OSMnx/);
});

import {playlist,parsePairs} from '../assets/week12-csv.mjs';
import d3 from '../voices/vendor/d3.min.js';
test('A single edge CSV creates the playlist network and a Gephi export',()=>{
  assert.equal(read('data/week12-playlists.csv'),playlist);
  assert.ok(agenda.includes('(data/week12-playlists.csv) {data}'));
  assert.equal(deck.slides.at(-2).id,'your-data');
  const {names,links}=parsePairs(playlist,d3);
  assert.equal(names.length,7);
  assert.equal(links.length,6);
  assert.equal(links.filter(p=>p.includes(names.indexOf('Vaundy'))).length,3);
  const demo=parsePairs('\uFEFFSource,Target\r\n"Fox, A",藤井風\r\n藤井風,"Fox, A"\r\n',d3);
  assert.deepEqual(demo.names,['Fox, A','藤井風']);
  assert.deepEqual(demo.links,[[0,1]]);
  assert.equal(parsePairs('A,B',d3).error,'header');
  assert.equal(parsePairs('Source,Target\nA,',d3).row,2);
  assert.equal(parsePairs('Source,Target\nA,A',d3).error,'pair');
});

test('Each fictional @mention adds one directed edge, with no link from co-mention alone',()=>{
  const scenes=deck.slides.slice(15,18);
  const triples=[[0,1],[0,2],[1,2]];
  for(const [step,s] of scenes.entries()){
    for(const ja of [false,true]){
      const markup=renderWeek12(s,{ja});
      assert.equal((markup.match(/<blockquote>/g)||[]).length,step===2?2:1);
      assert.deepEqual([...markup.matchAll(/data-from="(\d+)" data-to="(\d+)"/g)].map(m=>m.slice(1).map(Number)),triples.slice(0,step+1));
      assert.deepEqual([...markup.matchAll(/data-handle="(\d+)"[^>]*>@(\w+)/g)].map(m=>m[2]),['Ren','Yui','Yui'].slice(0,step+1));
      assert.doesNotMatch(markup,/Obama|Sanders|PeaceCorps/i);
    }
  }
});

test('Our class exposes edge length independently of spring strength in both languages',()=>{
  const slide=deck.slides.find(s=>s.id==='springs');
  for(const ja of [false,true]){
    const html=renderWeek12(slide,{ja});
    const length=html.match(/<input [^>]*data-force="length"[^>]*>/)[0];
    assert.ok(length.includes(ja?'線の長さ':'Edge length'));
    assert.match(length,/value="100" aria-valuetext="100%"/);
    assert.match(html,/data-force="spring"/);
    assert.match(html,/data-node-scale/);
  }
});

import {densityNotes} from '../assets/week12-room.mjs';
test('Local guest students join academic categories without joining a project team or critique',()=>{
  const notes=deck.slides.find(s=>s.id==='density').notes;
  for(const ja of [true,false]){
    const regular=room(null,ja);
    const people=room(null,ja,[{name:'Guest',major:'econ'}]);
    const guest=people.at(-1);
    assert.deepEqual(people.slice(0,-1),regular);
    assert.equal(guest.guest,true);
    assert.equal(guest.staff,undefined);
    assert.equal(guest.group,undefined);
    for(const rule of ['major','department']){
      assert.equal(memberships(people,rule).metrics[regular.length].out,1);
      assert.ok(ties(people,rule).metrics.at(-1).degree>0);
    }
    for(const rule of ['group','critique','topic','interest']){
      assert.deepEqual(ties(people,rule).edges,ties(regular,rule).edges);
    }
    for(const [list,expected] of [[regular,['6.1%','4.5%','2.3%']],[people,['6.0%','4.3%','2.2%']]]){
      const result=densityNotes(notes,list)[ja?'ja':'en'];
      assert.doesNotMatch(result,/undefined|[{}]/);
      for(const pct of expected)assert.ok(result.includes(pct));
    }
  }
});
