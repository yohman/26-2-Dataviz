const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
test('Week 11 agenda renders three guest talks and three hands-on activity tabs', () => {
  const context = { URLSearchParams, document: { addEventListener() {} }, window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('assets/site.js', 'utf8'), context);
  context.source = fs.readFileSync('content/weeks/11-maps-spatial-thinking.md', 'utf8');
  vm.runInContext("var week = parseWeek(source, '11-maps-spatial-thinking.md')", context);
  assert.equal(vm.runInContext("week.guestTalks.map(talk => talk.name).join(', ')", context), 'AK, Ryunosuke, Moriumi');
  assert.equal(vm.runInContext("week.activities.map(activity => activity.tab).join(', ')", context), 'Kepler.gl, MapLibre, Folium');
  const program = vm.runInContext("guestProgram(week, 'lecture.html?week=11')", context);
  assert.match(program, /John Snow[\s\S]*Ryunosuke[\s\S]*Closing remarks[\s\S]*Kepler\.gl[\s\S]*MapLibre[\s\S]*Folium/);
  assert.doesNotMatch(program, /<time|\d{1,2}:\d{2}/);
  context.window.courseLanguage = 'ja';
  assert.match(vm.runInContext("guestProgram(week, 'lecture.html?week=11')", context), /ジョン・スノー[\s\S]*リュウノスケ[\s\S]*モリウミ[\s\S]*地図づくり/);
});
test('Week 5 opens exactly at 9 AM JST October 23, with preview bypass', () => {
  const context = { document: { addEventListener() {} }, window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('assets/site.js', 'utf8'), context);
  context.source = fs.readFileSync('content/weeks/05-python-history-evidence.md', 'utf8');
  vm.runInContext("var week = parseWeek(source, '05-python-history-evidence.md')", context);
  assert.equal(vm.runInContext("weekIsLocked(week, false, Date.parse('2026-10-23T08:59:59+09:00'))", context), true);
  assert.equal(vm.runInContext("weekIsLocked(week, false, Date.parse('2026-10-23T09:00:00+09:00'))", context), false);
  assert.equal(vm.runInContext("weekIsLocked(week, true, Date.parse('2026-10-22T09:00:00+09:00'))", context), false);
  assert.equal(vm.runInContext("weekIsLocked({course_date:'2026-10-30'}, false, Date.parse('2026-10-23T09:00:00+09:00'))", context), true);
});
test('agenda scrolls to an asynchronously rendered hash target and expands it', () => {
  let frame, scrolled;
  const panel = { open: false, isConnected: true, matches: () => true, scrollIntoView: options => { scrolled = options; } };
  const context = { document: { addEventListener() {} }, window: {}, location: { hash: '#week-4' }, requestAnimationFrame: fn => { frame = fn; }, panel };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('assets/site.js', 'utf8'), context);
  vm.runInContext('scrollToAgendaWeek({ querySelector: selector => selector === "#week-4" ? panel : null })', context);
  assert.equal(panel.open, true);
  assert.equal(scrolled, undefined);
  frame();
  assert.equal(scrolled.block, 'start');
  scrolled = undefined;
  context.location.hash = '#week-3';
  frame();
  assert.equal(scrolled, undefined);
});
test('homework guide links open the week and guide and scroll directly to it',()=>{
 let frame,scrolled=false;
 const guide={open:false,isConnected:true,scrollIntoView(){scrolled=true;}};
 const panel={open:false,matches:()=>true,querySelector:()=>guide};
 const context={document:{addEventListener(){}},window:{},location:{hash:'#week-4-homework-guide'},requestAnimationFrame:fn=>{frame=fn;},panel};
 vm.createContext(context);vm.runInContext(fs.readFileSync('assets/site.js','utf8'),context);
 vm.runInContext('scrollToAgendaWeek({querySelector:()=>panel})',context);
 assert.equal(panel.open,true);assert.equal(guide.open,true);
 frame();assert.equal(scrolled,true);
});

test('Week 8 stays closed until November 20 at 9 AM JST, with instructor preview access', () => {
 const context={document:{addEventListener(){}},window:{}};
 vm.createContext(context);
 vm.runInContext(fs.readFileSync('assets/site.js','utf8'),context);
 context.source=fs.readFileSync('content/weeks/08-share-discuss-build.md','utf8');
 vm.runInContext("var week=parseWeek(source,'08-share-discuss-build.md')",context);
 assert.equal(vm.runInContext("weekIsLocked(week,false,Date.parse('2026-11-20T08:59:59+09:00'))",context),true);
 assert.equal(vm.runInContext("weekIsLocked(week,false,Date.parse('2026-11-20T09:00:00+09:00'))",context),false);
 assert.equal(vm.runInContext("weekIsLocked(week,true,Date.parse('2026-11-19T12:00:00+09:00'))",context),false);
});

test('Week 9 stays closed until November 27 at 10 AM JST, with instructor preview access', () => {
  const context = { document: { addEventListener() {} }, window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('assets/site.js', 'utf8'), context);
  const file = '09-studio-test-improve.md';
  context.source = fs.readFileSync(`content/weeks/${file}`, 'utf8');
  vm.runInContext(`var week = parseWeek(source, '${file}')`, context);
  assert.equal(vm.runInContext("weekIsLocked(week, false, Date.parse('2026-11-27T09:59:59+09:00'))", context), true);
  assert.equal(vm.runInContext("weekIsLocked(week, false, Date.parse('2026-11-27T10:00:00+09:00'))", context), false);
  assert.equal(vm.runInContext("weekIsLocked(week, true, Date.parse('2026-11-26T12:00:00+09:00'))", context), false);
});
