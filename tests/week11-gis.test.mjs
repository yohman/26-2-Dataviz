import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {renderWeek11} from '../assets/week11-visuals.mjs';
import {quakeRows, countsPerDay, inWindow, START, END} from '../assets/week11-quakes.mjs';
import {safeDeckReturn,studioDeckOpening} from '../assets/html-lecture-model.mjs';
const text=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const json=path=>JSON.parse(text(path));
const agenda=text('content/weeks/11-maps-spatial-thinking.md');
const deck=json('content/slides/week11.json');
const data=json('data/japan-earthquakes-week11.geojson');

test('the fixed earthquake snapshot has a reproducible count, valid point fields and distinct events',()=>{
  const rows=data.features;
  assert.equal(data.type,'FeatureCollection');
  assert.equal(data.metadata.count,118);
  assert.equal(rows.length,118);
  assert.equal(rows.filter(f=>f.properties.magnitude>=5).length,24);
  assert.equal(rows.filter(f=>f.properties.magnitude>=5.5).length,3);
  assert.equal(new Set(rows.map(f=>f.id)).size,118);
  for(const f of rows){
    const [x,y]=f.geometry.coordinates;
    assert.equal(f.geometry.type,'Point');
    assert.equal(f.geometry.coordinates.length,2);
    assert.ok(x>=126&&x<=146&&y>=26&&y<=45);
    assert.ok(f.properties.magnitude>=4.5&&Number.isFinite(f.properties.depth_km));
    assert.ok(f.properties.time_utc>=data.metadata.from_utc&&f.properties.time_utc<data.metadata.until_utc);
  }
});

test('Week 11 retains its release, sequence and bilingual live guide links',()=>{
  assert.equal(studioDeckOpening(agenda),Date.parse('2026-12-10T00:00:00+09:00'));
  assert.equal(safeDeckReturn('agenda.html?p#week-11',11),'agenda.html?p#week-11');
  assert.match(agenda, /\[Lecture slides\]\(lecture\.html\?week=11\)/);
  assert.match(agenda, /### Activity 1\ntitle: Build a map in Kepler.gl[\s\S]*### Activity 2\ntitle: A quick MapLibre tutorial/);
  assert.match(agenda, /### Activity 3\ntitle: Make a map with Python/);
  assert.match(agenda, /^schedule: \|Kepler\.gl\|.*;\|MapLibre\|.*;\|Folium\|/m);
  assert.doesNotMatch(agenda, /\d{1,2}:\d{2}[–〜]\d{1,2}:\d{2}/);
  assert.equal(deck.slides.at(-1).id, 'map-data');
  assert.deepEqual(deck.chapters.map(c=>c.id),['minard','cholera-london','soho','guest-ak','gis-big-players','kepler-intro','kepler-layer-gallery','kepler-cases','kepler','maplibre','folium','studio','homework','bear-project','kepler-extra','map-tools','map-data']);
  const [minard, cholera, question, soho, detail, pump] = deck.slides;
  assert.deepEqual([minard.id, cholera.id, question.id, soho.id], ['minard', 'cholera-london', 'cholera-where', 'soho']);
  assert.match(agenda, /guest_open: Minard’s campaign map → John Snow’s cholera map/);
  assert.match(renderWeek11(minard), /class="w11-detail w11-detail-contain"/);
  assert.equal(detail.image, pump.image);
  assert.equal(pump.pump, true);
  assert.equal(deck.slides.find(s=>s.id==='bear-project').sources[0].href,'gallery-work.html?week=9&id=9-489');
  for(const s of deck.slides){
    if(s.image)assert.ok(existsSync(new URL('../'+s.image,import.meta.url)));
    for(const ja of [false,true])assert.ok(renderWeek11(s,{ja,preview:true}),s.id);
    assert.ok(s.notes.en&&s.notes.ja,s.id);
    assert.equal(s.time, undefined, s.id);
  }
  assert.match(renderWeek11(deck.slides.find(s=>s.id==='maplibre'),{ja:true,preview:true}),/week11-gis-guide\.html\?p#maplibre/);
  assert.deepEqual(deck.slides.slice(5,8).map(s=>s.id),['pump','broadwick-today','layers']);
  assert.deepEqual(deck.slides.slice(8,14).map(s=>s.id),['snow-overlay','jhu-covid','guest-ak','guest-ryunosuke','guest-moriumi','closing-remarks']);
  assert.match(renderWeek11(deck.slides[8],{ja:true}),/week11-snow-overlay\.html\?lang=ja/);
  const overlay=text('data/week11-snow-overlay.html');
  assert.match(overlay,/World_Imagery\/MapServer/);
  assert.match(overlay,/Snow_cholera_map_detailed\/MapServer/);
  assert.match(overlay,/map\.setPaintProperty\(mapLayer, 'raster-opacity', opacity \/ 100\)/);
  const demoIndex=deck.slides.findIndex(slide=>slide.id==='earthquakes');
  assert.deepEqual(deck.slides.slice(demoIndex-5,demoIndex).map(slide=>slide.id),
    ['gis-big-players','gis-open-players','kepler-intro','kepler-layer-gallery','kepler-cases']);
  const gallery=deck.slides.find(slide=>slide.id==='kepler-layer-gallery');
  assert.equal(gallery.tiles.length,8);
  for(const tile of gallery.tiles){
    assert.ok(tile.label.en&&tile.label.ja);
    assert.ok(existsSync(new URL('../'+tile.image,import.meta.url)));
    assert.match(tile.href,/^https:\/\/docs\.kepler\.gl\//);
  }
  assert.equal(new Set(deck.slides.map((s,i)=>s.annotationPage??i+1)).size,deck.slides.length);
  assert.deepEqual(deck.slides.filter(s=>s.kind==='gis-quakes').map(s=>s.mode),['all','demo','time']);
  const street=deck.slides.find(s=>s.id==='broadwick-today');
  assert.equal(new URL(street.mapHref).searchParams.get('query_place_id'),'ChIJs0filNQEdkgRtsp267WyAFo');
  const pano=new URL(street.panoHref);
  assert.equal(pano.searchParams.get('map_action'),'pano');
  assert.equal(pano.searchParams.get('pano'),'vRz1d0vV7IRr4b92ZRGkEQ');
  assert.match(renderWeek11(street,{ja:true}),/ストリートビュー/);
});

test('the worldwide class snapshot contains each earthquake once, and the timeline preserves the time bounds',()=>{
  const rows=quakeRows(text('data/usgs-earthquakes-30-days.csv'));
  assert.equal(rows.length,10408);
  assert.equal(END-START,30*24*60*60*1000);
  const source=new URL(deck.slides.find(slide=>slide.id==='earthquakes').sources[0].href);
  assert.equal(Date.parse(source.searchParams.get('starttime')),START);
  assert.equal(Date.parse(source.searchParams.get('endtime')),END);
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
  assert.ok(rows.every(r=>r.id&&r.type==='earthquake'&&r.time>=START&&r.time<=END&&Math.abs(r.lat)<=90&&Math.abs(r.lon)<=180));
  assert.ok(rows.some(r=>r.mag<0));
  const bins=countsPerDay(rows);
  assert.equal(bins.reduce((a,b)=>a+b,0),rows.length);
  assert.equal(rows.filter(r=>inWindow(r,0)).length,bins[0]+bins[1]+bins[2]);
  assert.equal(rows.filter(r=>inWindow(r,27)).length,bins[27]+bins[28]+bins[29]);
  for (const page of ['week11-gis-guide.html', 'week11-map-resources.html']) {
    assert.match(text(page), /usgs-earthquakes-30-days\.csv" download/);
    assert.match(text(page), /usgs-earthquakes-1-year\.csv" download/);
  }
  assert.match(renderWeek11(deck.slides.find(slide => slide.id === 'kepler')), /usgs-earthquakes-1-year\.csv" download/);
  assert.match(renderWeek11(deck.slides.at(-1)), /usgs-earthquakes-1-year\.csv" download/);
  assert.match(agenda, /usgs-earthquakes-1-year\.csv/);
  assert.ok(existsSync(new URL('../data/usgs-earthquakes-1-year.csv', import.meta.url)));
});

test('the separate MapLibre sample distinguishes code edits from a live preview',()=>{
  const html=text('data/week11-map-starter.html'),guide=text('week11-gis-guide.html');
  assert.match(agenda,/japan-earthquakes-week11\.geojson/);
  assert.match(guide,/week11-map-starter\.html" download/);
  assert.match(guide,/Copy prompt/);
  assert.match(html,/const DATA = 'japan-earthquakes-week11\.geojson'/);
  assert.match(html,/map\.addSource/);assert.match(html,/map\.addLayer/);assert.match(html,/map\.setFilter/);
  assert.match(html,/popup\.setLngLat.*\.setText/);
  assert.match(text('assets/homework-submissions.js'),/isSpatial=week===11/);
});

test('Week 11 assigns one map per student and keeps group data optional',()=>{
  assert.match(agenda,/Each student makes and submits their own map/);
  assert.match(agenda,/You can map one aspect of your group project/);
  assert.match(text('week11-gis-guide.html'),/Each student submits one image of their own map/);
  const homework=deck.slides.find(s=>s.id==='homework');
  assert.match(renderWeek11(homework,{ja:false}),/One map per student/);
  assert.match(renderWeek11(homework,{ja:true}),/一人一枚、自分の地図/);
  const form=text('assets/homework-submissions.js');
  assert.match(form,/isSpatial\) \{[\s\S]*?under your own name and student ID/);
  assert.match(form,/\|\|isSpatial\?\['image1'\]/);
  assert.match(form,/if\(isMidterm\)body.teammates/);
});

test('the Folium notebook, extensions, and resources are linked from Week 11', () => {
  const guide = text('week11-gis-guide.html');
  const notebook = json('data/week11-folium.ipynb');
  const code = notebook.cells.filter(cell => cell.cell_type === 'code')
    .map(cell => cell.source.join('')).join('\n');
  assert.match(code, /folium\.CircleMarker/);
  assert.match(code, /MIN_MAGNITUDE = 4\.5/);
  assert.match(code, /m\.save\("my-earthquake-map.html"\)/);
  assert.match(guide, /colab\.research\.google\.com\/github\/yohman\/26-2-Dataviz\/blob\/main\/data\/week11-folium\.ipynb/);
  assert.match(guide, /id="kepler-challenges"[\s\S]+id="maplibre-challenges"/);
  assert.match(renderWeek11(deck.slides.find(slide => slide.id === 'maplibre-extra')), /week11-map-3d\.html/);
  assert.match(renderWeek11(deck.slides.at(-1), { preview: true }), /week11-map-resources\.html\?p#data/);
  const prompts = text('week11-map-prompts.html');
  assert.equal([...prompts.matchAll(/data-copy-prompt=/g)].length, 5);
  assert.match(prompts, /What to avoid/);
});
