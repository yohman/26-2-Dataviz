import test from 'node:test';
import assert from 'node:assert/strict';
import {createDesk,drawOrder,groups,matchMaterials,validGrade} from '../scripts/midterm/server.mjs';

test('the draw covers exactly the 16 seating groups with no duplicate',()=>{
  const ids=[1,2,3,4,5,6,7,8,9,10,11,12,13,15,16,17];
  assert.deepEqual(groups.map(g=>g.id),ids);
  assert.deepEqual(drawOrder(ids,n=>n-1),ids);
  const shuffled=drawOrder(ids,()=>0);
  assert.notDeepEqual(shuffled,ids);
  assert.deepEqual(shuffled.sort((a,b)=>a-b),ids);
});

test('Week 9 and 10 materials use their original week and match names without guessing ambiguities',()=>{
  const roster={2:[{ja:'山田 太郎',en:'Yamada Taro'}],5:[{ja:'例 二',en:'Other Person'}],6:[{ja:'例 三',en:'Other Person'}]};
  const items=matchMaterials([
    {week:10,imageIndex:42,studentName:'Taro YAMADA',notebookUrl:'https://docs.google.com/presentation/d/example/edit'},
    {week:10,imageIndex:43,studentName:'山田　太郎',notebookUrl:'javascript:alert(0)'},
    {week:10,imageIndex:44,studentName:'Other Person'},
    {week:9,imageIndex:40,studentName:'Taro Yamada'},
    {week:8,imageIndex:39,studentName:'Taro Yamada'},
  ],roster);
  assert.deepEqual(items.map(x=>[x.week,x.id,x.group]),[[10,44,null],[10,43,2],[10,42,2],[9,40,2]]);
  assert.match(items.find(x=>x.id===42).slides,/^https:\/\/docs\.google\.com/);
  assert.equal(items.find(x=>x.id===43).slides,'');
  assert.match(items.at(-1).graphic,/gallery-work\.html\?week=9&id=9-40$/);
});

test('grades allow unscored and zero, but reject out-of-range values',()=>{
  const row={group:17,scores:[0,null,5],comment:'Test comment',url:'',material:null};
  assert.ok(validGrade(row));
  assert.ok(!validGrade({...row,scores:[0,1,6]}));
  assert.ok(!validGrade({...row,group:14}));
  assert.ok(!validGrade({...row,url:'javascript:alert(1)'}));
});

test('the desk shares the draw and group submissions while keeping grades off the projector',async()=>{
  let polls=0;
  const server=createDesk({port:0,loadMaterials:async()=>{
    polls++;
    return [
      {week:10,imageIndex:245,studentName:'Example',title:'Gallery work',notebookUrl:'https://docs.google.com/presentation/d/example/edit'},
      {week:9,imageIndex:244,studentName:'Kurokawa Outa',title:'Group 1 earlier entry'},
    ];
  }});
  await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).once('error',reject));
  const base=`http://127.0.0.1:${server.address().port}`;
  const post=(path,body,origin=base)=>fetch(base+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const get=path=>fetch(base+'/api/'+path).then(r=>r.json());
  try{
    assert.deepEqual((await get('order')).order,[]);
    assert.equal((await post('draw',{},'https://example.org')).status,403);
    const first=await post('draw',{}).then(r=>r.json()),again=await post('draw',{}).then(r=>r.json());
    assert.equal(first.order.length,16);
    assert.equal(first.position,-1);
    assert.deepEqual(again,first);
    assert.equal((await post('position',{position:0}).then(r=>r.json())).position,0);
    const score={group:first.order[0],scores:[0,4,5],comment:'A private note',url:'https://example.org/private-deck',material:245};
    assert.equal((await post('grade',score)).status,200);
    assert.equal((await post('position',{position:8})).status,200);
    assert.deepEqual((await get('state')).grades[score.group].scores,[0,4,5]);
    const order=await get('order');assert.equal(order.position,8);
    assert.deepEqual(Object.keys(order).sort(),['groups','order','position','schedule']);
    assert.equal(order.groups.flatMap(g=>g.members).length,63);
    assert.ok(order.groups.every(g=>g.members.every(m=>Object.keys(m).sort().join(',')==='en,ja')));
    assert.deepEqual(order.schedule.map(s=>s.time),['10:50–11:00','11:00–11:32','11:32–11:42','11:42–12:14','12:14–12:20']);
    await get('order?refresh');
    assert.equal(polls,1);
    const projection=await get('order');
    const linked=projection.groups.find(g=>g.id===score.group);
    const midterm=linked.submissions.find(m=>m.week===10);
    assert.match(midterm.graphic,/gallery-work\.html\?week=10&id=10-245$/);
    assert.match(midterm.slides,/^https:\/\/docs\.google\.com/);
    assert.match(projection.groups.find(g=>g.id===1).submissions.find(m=>m.week===9).graphic,/gallery-work\.html\?week=9&id=9-244$/);
    assert.doesNotMatch(JSON.stringify(projection),/private-deck|A private note|scores|updatedAt/);
    assert.equal((await get('state')).grades[score.group].comment,'A private note');
    assert.deepEqual(await post('position',{position:-1}).then(r=>r.json()),{position:-1});
    const redraw=await post('draw',{redraw:true}).then(r=>r.json());
    assert.equal(redraw.position,-1);
    assert.equal(new Set(redraw.order).size,16);
    assert.notDeepEqual(redraw.order,first.order);
    assert.equal((await get('state')).grades[score.group].comment,'A private note');
  }finally{await new Promise(resolve=>server.close(resolve));}
});
