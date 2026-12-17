import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderWeek12} from '../assets/week12-visuals.mjs';
import {artists,edges,series,musicCSV,sketch,gexf} from '../assets/week12-graph.mjs';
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
  assert.ok(ids.indexOf('detour')<ids.indexOf('gephi')&&ids.indexOf('gephi')<ids.indexOf('answer'));
  assert.match(renderWeek12(deck.slides.at(-1)),/homework-submit.html\?week=12/);
});

test('The opening starts with a personal contact and separates it from a shared credit',()=>{
  const slides=Object.fromEntries(deck.slides.map(s=>[s.id,s]));
  assert.match(renderWeek12(slides.two,{ja:true}),/最初に誰にLINEする/);
  assert.match(renderWeek12(slides.degrees),/any two people/);
  assert.match(renderWeek12(slides.seminar),/know each other/);
  assert.match(renderWeek12(slides.notation),/same series/);
});

test('The two paths are shortest in their respective samples. Downloads match the projection.',()=>{
  assert.equal(artists.length,14);
  assert.equal(series.length,5);
  for(const [a,b,f] of edges){
    assert.ok(series[f].sources.length && series[f].songs[a] && series[f].songs[b]);
  }
  assert.match(musicCSV(),/YOASOBI,milet,葬送のフリーレン,勇者,Anytime Anywhere/);
  assert.match(musicCSV(),/milet,LiSA,鬼滅の刃,絆ノ奇跡,紅蓮華/);
  assert.ok(agenda.includes('data/week12-anime.csv'));
  assert.equal(edges.length,31);
  assert.equal(new Set(edges.map(([a,b])=>[a,b].sort().join('-'))).size,31);
  assert.equal(read('data/week12-anime.csv'),musicCSV());
  assert.equal(read('data/week12-anime.gexf'),gexf(artists,edges));
  for(const [omit,expected] of [[null,[0,1,2]],[1,[0,3,4,2]]]){
    const links=edges.filter(([a,b])=>a!==omit&&b!==omit);
    assert.equal(links.length,omit?26:31);
    const paths=new Map([[0,[0]]]);
    for(const [n,path] of paths){
      for(const [a,b] of links){
        const next=a===n?b:b===n?a:null;
        if(next!==null&&!paths.has(next))paths.set(next,[...path,next]);
      }
    }
    assert.deepEqual(paths.get(2),expected);
  }
});

test('Pair sketch deduplicates, validates and escapes student input',()=>{
  const {nodes,links}=sketch('A, B\nB\tA\n A、<C&> ');
  assert.deepEqual(links,[[0,1],[0,2]]);
  assert.match(gexf(nodes,links),/&lt;C&amp;&gt;/);
  assert.deepEqual(sketch('A,A\nB\nC,D,E').bad,[1,2,3]);
  assert.equal(sketch(Array.from({length:13},(_,i)=>'A,'+i).join('\n')).limit,true);
});

test('The UCLA story adds the student and then reveals the shorter route',()=>{
  const ids=deck.slides.map(s=>s.id);
  assert.deepEqual(ids.slice(0,8),['bacon','two','alan','aviator','yoh','class','shortcut','degrees']);
  const [yoh,student,shortcut]=deck.slides.slice(4,7).map(s=>renderWeek12(s));
  assert.match(yoh,/Yoh → Alan Toy → Leonardo DiCaprio → Tom Hanks → Kevin Bacon/);
  assert.match(student,/You → Yoh → Alan Toy → Leonardo DiCaprio → Tom Hanks → Kevin Bacon/);
  assert.match(shortcut,/You → Yoh → Alan Toy → John C. Reilly → Kevin Bacon/);
  assert.match(shortcut,/The River Wild/);
  assert.doesNotMatch(student,/John C. Reilly/);
});
