import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {safeDeckReturn,studioDeckOpening} from '../assets/html-lecture-model.mjs';
import {agendaTrace,renderWeek10} from '../assets/week10-visuals.mjs';

const agenda=fs.readFileSync('content/weeks/10-midterm-presentations.md','utf8');
const deck=JSON.parse(fs.readFileSync('content/slides/week10.json','utf8'));
test('the replacement HTML deck is linked and follows the agenda release',()=>{
  assert.match(agenda,/\[Lecture slides\]\(lecture\.html\?week=10\)/);
  assert.ok(!fs.existsSync('lectures/w10.pdf'));
  assert.equal(studioDeckOpening(agenda),Date.parse('2026-12-03T00:00:00+09:00'));
  assert.equal(safeDeckReturn('agenda.html?p#week-10',10),'agenda.html?p#week-10');
  assert.equal(safeDeckReturn('agenda.html#week-9',10),'agenda.html#week-10');
  for(const lang of ['ja','en'])for(const slide of deck.slides){
    const html=renderWeek10(slide,{ja:lang==='ja'});
    assert.ok(html.includes(slide.title[lang]));
    assert.ok(slide.notes[lang]);
  }
});
test('agenda and deck match: ten full prep minutes and eight four-minute talks per block',()=>{
  const schedule=deck.slides.find(s=>s.id==='agenda').schedule;
  for(const language of ['','_ja']){
    const text=agenda.match(new RegExp('^schedule'+language+': (.*)$','m'))[1];
    assert.deepEqual(text.split(';').map(s=>s.split('|')[0]),schedule.map(s=>s.time));
  }
  assert.deepEqual(schedule.map(s=>s.minutes),[10,8*4,10,8*4,6]);
  const toMin=time=>time.split(':').map(Number).reduce((h,m)=>60*h+m);
  let last=10*60+50;
  for(const {time,minutes} of schedule){
    const [start,end]=time.split('–').map(toMin);
    assert.equal(start,last);
    assert.equal(end-start,minutes);
    last=end;
  }
  assert.equal(last,12*60+20);
});

test('the inked marks still encode the group and minute counts',()=>{
  const [cover,agenda,prep]=deck.slides;
  const faces=renderWeek10(cover);
  for(const half of [1,2])assert.equal([...faces.matchAll(new RegExp(`data-midterm-block="${half}"`,'g'))].length,8);
  assert.equal([...renderWeek10(prep).matchAll(/data-prep-minute=/g)].length,10);
  const segments=agendaTrace(agenda.schedule);
  assert.deepEqual(segments.map(({a,b})=>Math.hypot(a[0]-b[0],a[1]-b[1])/24),[10,32,10,32,6]);
  assert.deepEqual(segments.slice(1).map(({a})=>a),segments.slice(0,-1).map(({b})=>b));
});
