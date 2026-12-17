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
  assert.deepEqual(ids.slice(7,18),['timeline','bot','human','chronicles','month','day','volume','nodes','one-edge','two-edges','triangle']);
  assert.deepEqual(ids.slice(ids.indexOf('mention'),ids.indexOf('studio')),['mention','weight','tables','degree','distance','bridge','nhk','credits','projection','springs','atlas','density','streets','hops','meters','access','bottleneck','osmnx','moriumi','gephi']);
  assert.match(renderWeek12(deck.slides.at(-1)),/homework-submit.html\?week=12/);
});

test('The archived timeline reveals the bot before the human and counts the four elapsed seconds',()=>{
  const slides=Object.fromEntries(deck.slides.map(s=>[s.id,s]));
  assert.match(renderWeek12(slides.two,{ja:true}),/最初に誰にLINEする/);
  assert.match(renderWeek12(slides.timeline),/14:46:18.1/);
  assert.match(renderWeek12(slides.bot),/14:46:52.*bot-post.png/);
  assert.doesNotMatch(renderWeek12(slides.bot),/human-post.png/s);
  assert.match(renderWeek12(slides.human),/14:46:52.*14:46:53.*14:46:54.*14:46:55.*14:46:56.*human-post.png/s);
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

test('The cartoon, personal photo and network lead directly to the timeline',()=>{
  const ids=deck.slides.map(s=>s.id);
  assert.deepEqual(ids.slice(0,8),['bacon','cartoon','two','alan','aviator','yoh','class','timeline']);
  assert.match(renderWeek12(deck.slides[1]),/six-degrees.png/);
  assert.match(renderWeek12(deck.slides[3]),/yoh-alan.png/);
  const [yoh,student]=deck.slides.slice(5,7).map(s=>renderWeek12(s));
  assert.match(yoh,/Yoh → Alan Toy → Leonardo DiCaprio → Tom Hanks → Kevin Bacon/);
  assert.match(student,/You → Yoh → Alan Toy → Leonardo DiCaprio → Tom Hanks → Kevin Bacon/);
  assert.match(student,/Cate Blanchett/);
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
  for(const id of ['yoh','class']){
    const markup=render(id);
    assert.match(markup,/data-name="Cate Blanchett" data-relation="The Aviator"/);
    assert.match(markup,/data-name="Ed Harris" data-relation="Apollo 13"/);
    assert.equal(markup.match(/class="nw-contact"/g).length,id==='yoh'?20:32);
  }
});

import {project,films,aggregate,routes} from '../assets/week12-graph.mjs';
import {walk} from '../assets/week12-streets.mjs';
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
test('The Oakland example agrees with OSMnx routes and the three-minute catchment',()=>{
  for(const [options,n,m] of [[{unit:true},5,425],[{},8,155],[{closed:true},5,425]]){
    const result=walk(options);
    assert.equal(result.path.length,n);
    assert.equal(Math.round(result.length),m);
    if(!options.unit)assert.equal([...result.dist.values()].filter(x=>x<=240).length,options.closed?7:17);
  }
});

import {loadScores,streets} from '../assets/week12-oakland.mjs';
test('Betweenness is aligned with the two-way physical segments',()=>{
  assert.equal(loadScores.length,streets.edges.length);
  const peak=Math.max(...loadScores);
  assert.equal(streets.edges[loadScores.indexOf(peak)][4],'8th Street');
  assert.equal((100*peak).toFixed(1),'27.8');
});
