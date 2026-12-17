import {artists,edges,series,xml,gexf,sketch} from './week12-graph.mjs?v=music';

const palette=['#b62b44','#26519a','#34715b','#a36b20','#794469'];
const art='assets/images/week12/';
const gephi='https://lite.gephi.org/?file='+encodeURIComponent('https://yohman.github.io/26-2-Dataviz/data/week12-anime.gexf');
const picture=(src,alt='')=>`<img src="${art+src}" alt="${xml(alt)}">`;
const plate=(body,title,box='0 0 1400 700')=>`<svg viewBox="${box}" role="group" aria-label="${xml(title)}">${body}</svg>`;
const label=(x,y,t,size=32,color='currentColor',anchor='middle',extra='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" style="color:${color}" ${extra}>${xml(t)}</text>`;
const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const line=(d,color,width,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
const showName=(f,j)=>series[f][j?'ja':'en'];
const artistName=(i,j)=>j?artists[i][0]:({3:'Queen Bee',5:'Yorushika',7:'Kenshi Yonezu',12:'Tatsuya Kitani',13:'Hitsujibungaku'}[i]||artists[i][0]);
const video=(i,url)=>`<a class="nw-single" href="${url}" target="_blank" rel="noopener"><span class="nw-disc" aria-hidden="true"></span><strong>${artists[i][0]}</strong><span>▶　${i===0?'アイドル':'紅蓮華'}　↗</span></a>`;
function tracks(j){
  const side=(f,ids)=>`<section><h2>${showName(f,j)}</h2>${ids.map(i=>`<p><b>${series[f].songs[i]}</b><span>${i===1&&f===1?'MAN WITH A MISSION × ':''}${artistName(i,j)}</span></p>`).join('')}</section>`;
  return side(0,[0,1])+side(1,[1,2]);
}

function musicPath(j){
  const node=i=>`<figure><i></i><figcaption>${artistName(i,j)}</figcaption></figure>`;
  const link=f=>`<div class="nw-series"><span>${showName(f,j)}</span><b></b></div>`;
  return `<div class="nw-path plain"><div class="nw-key"><em>●</em> ${j?'ノード　アーティスト':'Node · Artist'} <em>━</em> ${j?'エッジ　同じアニメの主題歌':'Edge · Themes for the same series'}</div>
    ${node(0)}${link(0)}${node(1)}${link(1)}${node(2)}
    <div class="nw-count"><strong>2</strong> ${j?'本の線':'steps'}</div></div>`;
}
const pair=(a,b)=>edges.find(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
function network(id,j,circle=false){
  const cut=id==='detour'||id==='answer',answer=id==='answer',small=id==='layout'||id==='gephi';
  const coords=artists.map(([,x,y],i)=>{
    const t=i*2*Math.PI/artists.length-Math.PI/2;
    return circle?[700+532*Math.cos(t),346+284*Math.sin(t)]:[x,y];
  });
  const active=edges.filter(([a,b])=>!cut||(a!==1&&b!==1));
  const path=answer?[0,3,4,2]:cut||small?[]:[0,1,2];
  const strokes=active.map(([a,b,f])=>{
    const [x,y]=coords[a],[u,v]=coords[b];
    const selected=path.some((p,i)=>p===a&&path[i+1]===b||p===b&&path[i+1]===a);
    const control=id==='anime'||answer?`tabindex="0" role="button" aria-label="${artistName(a,j)} · ${showName(f,j)} · ${artistName(b,j)}"`:'';
    return line(`M${x} ${y}L${u} ${v}`,palette[f],selected?11:5,`class="nw-edge ${selected?'route':''}" data-a="${a}" data-b="${b}" data-f="${f}" ${control}`);
  });
  const points=artists.map((_,i)=>{
    if(cut&&i===1)return '';
    const [x,y]=coords[i],key=path.includes(i)||i===0||i===2;
    const where=circle?(y<350?-43:61):[-43,-43,-43,62,-43,-39,-38,-39,57,57,-42,-36,56,51][i];
    const r=key?26:i<5?21:15;
    const name=artistName(i,j);
    const title=id!=='gephi'&&(!small||i<3)?label(x,y+where,name,small?42:i===6?22:key?35:28,'#211e1a','middle','class="nw-tag"'):'';
    const contents=dot(x,y,r+6,'#fbf6e9')+dot(x,y,r,key?'#191815':palette[series.findIndex(f=>i in f.songs)])+title;
    return small?`<g>${contents}</g>`:`<g data-artist="${i}" tabindex="0" role="button" aria-label="${name}">${contents}</g>`;
  });
  return plate(strokes.join('')+points.join(''),j?'アニメ主題歌のネットワーク':'Anime theme-song network','0 -20 1400 740');
}
const guests=['AK','Ryunosuke','Moriumi'];
const guestName=(i,j)=>j?['AK','リュウノスケ','モリウミ'][i]:guests[i];
function seminar(j){
  const nodes=[[188,500],[470,138],[752,500]];
  const view=(x,triangle)=>`<g transform="translate(${x},0) scale(.72)">
  ${triangle?line('M188 500L470 138L752 500Z','#b62b44',8,'class="nw-trace" pathLength="1"'):line('M188 500L470 380L752 500M470 380V138','#25519a',8)+dot(470,380,80,'#25519a')+label(470,391,'W11',34,'white')}
  ${nodes.map(([u,v],i)=>dot(u,v,30,'#1f1b19')+label(u,v+(i===1?-58:82),guestName(i,j),40)).join('')}</g>`;
  return plate(view(5,false)+view(718,true)+label(350,528,j?'第11週に登壇':'Spoke in Week 11',34,'#25519a')+label(1050,528,j?'同じ授業で登壇':'Spoke in the same class',34,'#b62b44'),j?'授業と登壇者':'Guests and event','0 0 1400 590');
}

// The final reveal uses the same coordinates, so the shortcut can be compared in place.
function classroom(id,j,vertical=false){
  const student=id!=='yoh',short=id==='shortcut';
  const red='#b62b44',blue='#254f96',ink='#201d19';
  const names=[j?'あなた':'You','Yoh','Alan Toy','Leonardo DiCaprio','Tom Hanks','Kevin Bacon','John C. Reilly'];
  const positions=vertical?[[66,60],[66,249],[66,438],[66,627],[66,816],[66,1005],[529,720]]:[[90,280],[310,280],[530,280],[815,280],[1110,280],[1400,280],[965,565]];
  const person=i=>{
    const [x,y]=positions[i];
    if(vertical&&short&&(i===3||i===4))return dot(x,y,25,ink);
    if(vertical)return dot(x,y,32,'#fbf6e9')+dot(x,y,25,i===0?red:ink)+label(i===6?x-48:x+50,y+11,names[i],34,ink,i===6?'end':'start','class="nw-tag"');
    const shift=i===6?76:-65;
    return dot(x,y,37,'#fbf6e9')+dot(x,y,30,i===0?red:ink)+label(x,y+shift,names[i],i===3?29:34,ink,'middle','font-weight="700"');
  };
  const edge=(a,b,words,color,delay=0,dy=68)=>{
    const [x,y]=positions[a],[u,v]=positions[b];
    const branch=a===6||b===6;
    const tx=vertical?(branch?450:116):(x+u)/2+(branch?(a===6?60:-60):0);
    const ty=vertical?(y+v)/2+(branch?(a===6?62:-42):4):(y+v)/2+dy;
    if(short&&!branch&&color===blue)words=[];
    return line(`M${x} ${y}L${u} ${v}`,color,14,`class="nw-trace" pathLength="1" style="animation-delay:${delay}s"`)+
      words.map((word,k)=>label(tx,ty+34*k,word,vertical?28:26,color,vertical&&!branch?'start':'middle','class="nw-tag"')).join('');
  };
  const shared=(a,b,words,delay=0)=>edge(a,b,words,blue,delay);
  const aviator=j?'アビエイター':'The Aviator';
  const first=(student?edge(0,1,[j?'この授業':'This class'],red):'')+edge(1,2,[j?'UCLAの同僚':'UCLA colleagues'],red);
  const long=shared(2,3,[aviator],.15)+shared(3,4,j?['キャッチ・ミー・','イフ・ユー・キャン']:['Catch Me If You Can'],.55)+shared(4,5,[j?'アポロ13':'Apollo 13'],.95)+person(3)+person(4);
  const shortcut=short?shared(2,6,[aviator])+shared(6,5,[j?'激流':'The River Wild'],.4)+person(6):'';
  return plate(first+`<g opacity="${short ? .24 : 1}">${long}</g>`+shortcut+[0,1,2,5].filter(i=>i||student).map(person).join(''),names.slice(student?0:1,3).concat(short?[names[6]]:names.slice(3,5),names[5]).join(' → '),vertical?'0 0 670 1070':'0 135 1520 550');
}

function football(id,j){
  const teams=j?['日本','スペイン','ドイツ','コスタリカ']:['Japan','Spain','Germany','Costa Rica'];
  const won=id==='won',rank=id==='standings',red='#be2b40',gold='#e7b940',ink='#211e1a';
  if(rank)return plate(teams.map((name,i)=>{
    const y=110+i*140,score=[6,4,4,3][i],color=[red,gold,ink,'#2853a0'][i];
    return label(95,y+18,i+1,40,'#837965')+label(190,y+18,name,54,ink,'start')+line(`M580 ${y}h${score*105}`,color,64,'class="nw-trace" pathLength="1"')+label(620+score*105,y+18,score,54,color,'start');
  }).join('')+label(580,616,j?'勝ち点':'Points',27,ink,'start'),j?'E組の順位と勝ち点':'Group E standings and points','0 0 1400 660');
  const pts=[[360,145],[1040,145],[1040,540],[360,540]];
  const matches=[[3,0,'1–0'],[0,1,'2–1'],[1,3,'7–0'],[0,2,'2–1'],[2,3,'4–2'],[1,2,'1–1']];
  let drawing=matches.map(([a,b,score],i)=>{
    const [x,y]=pts[a],[u,v]=pts[b],angle=Math.atan2(v-y,u-x),c=Math.cos(angle),s=Math.sin(angle);
    const color=won?(i===0?red:i<3?'#21509c':'#817866'):'#433c32';
    const endX=u-50*c,endY=v-50*s;
    const t=i===2?.32:i===3?.32:.5;
    const lx=x+t*(u-x),ly=y+t*(v-y);
    return line(`M${x+46*c} ${y+46*s}L${endX} ${endY}`,color,won&&i===0?15:7,won&&i===5?'stroke-dasharray="13 12"':'')+
     (won&&i!==5?`<path d="M0 0L-38 -19V19Z" fill="${color}" transform="translate(${endX} ${endY}) rotate(${angle*180/Math.PI})"/>`:'')+
     (won?label(lx,ly+13,score,i===0?56:38,color,'middle','class="nw-tag"'):'');
  }).join('');
  drawing+=pts.map(([x,y],i)=>dot(x,y,39,[red,gold,ink,'#2853a0'][i])+label(x+(x<700?-70:70),y+14,teams[i],44,ink,x<700?'end':'start')).join('');
  return plate(drawing,j?'E組の6試合':'Six Group E matches');
}

const links=(j)=>`<div class="nw-links"><a target="_blank" rel="noopener" href="${gephi}">${j?'主題歌の図を開く':'Open in Gephi Lite'} ↗</a><a download href="data/week12-anime.gexf">GEXF ↓</a><a download href="data/week12-anime.csv">CSV ↓</a></div>`;
let draft;
export function renderWeek12(s,{ja:j=false}={}){
  const t=(en,ja)=>j?ja:en,id=s.id,title=xml(s.title[j?'ja':'en']);
  const head=(h,sub='')=>`<header><h1>${h}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
  const wrap=(body,cls='')=>`<section class="nw nw-${id} ${cls}">${body}</section>`;
  if(id==='bacon')return wrap(picture('bacon.png','Kevin Bacon')+head('Six Degrees of Kevin Bacon',t('How many links from this room to him?','この教室から彼まで、何人でつながる？')));
  if(id==='alan')return wrap(picture('alan-toy.jpg',t('Alan Toy outside the Louvre','ルーヴル美術館前のアラン・トイ'))+
    `<div>${head(title,t('Yoh’s colleague at UCLA','UCLA時代のYohの同僚'))}
    <a href="${s.sources[0].href}" target="_blank" rel="noopener">UCLA Center for Neighborhood Knowledge ↗</a></div>`);
  if(id==='aviator')return wrap(picture('aviator.jpg','Leonardo DiCaprio · Miramax')+
    head(`<a href="${s.sources[0].href}" target="_blank" rel="noopener">${title}</a>`,t('Martin Scorsese · 2004','マーティン・スコセッシ監督　2004年'))+
    '<div class="nw-cast">Alan Toy <i></i> Leonardo DiCaprio</div>');
  if(['yoh','class','shortcut'].includes(id))return wrap(head(title)+`<div class="nw-horizontal">${classroom(id,j)}</div><div class="nw-vertical">${classroom(id,j,true)}</div>`+
    `<div class="nw-legend"><span>${t('Class or workplace','授業・職場')}</span><span>${t('Same film','同じ映画に出演')}</span></div>`,'nw-classroom');
  if(id==='world')return wrap(picture('friendships.png',title));
  if(id==='two')return wrap(head(title,t('Choose someone you know personally.','直接の知り合いを一人、思い浮かべて。'))+
    `<div class="nw-intro"><b>${t('You','あなた')}</b><i></i><b>?</b><i></i><b>Kevin Bacon</b></div>`);
  if(id==='songs')return wrap(head(title,t('Follow the opening and ending themes.','アニメのOPとEDをたどってみよう。'))+video(0,s.sources[0].href)+video(2,s.sources[1].href));
  if(id==='credits')return wrap(head(title)+`<div class="nw-tracks">${tracks(j)}</div>`);
  if(id==='notation')return wrap(musicPath(j));
  if(['anime','detour','answer'].includes(id)){
    const details=id==='anime'?t('14 artists · 31 links　/　Select an artist or a line','14組・31本　／　点や線を選んでみよう'):id==='detour'?t('Start at YOASOBI. Tap a neighbor to reach LiSA.','YOASOBIからLiSAへ。線でつながる次の点を選ぼう。'):[2,3,1].map(f=>showName(f,j)).join('　·　');
    return wrap(`<div class="nw-graph">${network(id,j)}</div><footer aria-live="polite"><strong>${title}</strong><span>${details}</span></footer>`,'nw-net');
  }
  if(id==='degrees'){
    const curves=['M855 80C710 6 510 21 397 112','M397 112C262 214 168 391 170 551','M170 551C172 746 293 863 484 860','M484 860C667 857 765 767 768 613','M768 613C769 463 646 371 505 386','M505 386C413 396 331 447 305 556'];
    const colors=['#285198','#b52c42','#dfa832','#377354','#b52c42','#285198'];
    const ribbon=curves.map((d,i)=>line(d,colors[i],79,`class="nw-trace" pathLength="1" style="animation-delay:${i*.23}s"`)).join('');
    const nodes=[[855,80],[397,112],[170,551],[484,860],[768,613],[505,386],[305,556]].map(([x,y],i)=>`<g style="animation-delay:${i*.23}s">${dot(x,y,48,'#201d19')+dot(x,y,14,'#fbf6e9')}</g>`).join('');
    return wrap(plate(ribbon+nodes,title,'70 -35 890 990')+head(title,t('Could six introductions connect any two people on Earth?', '世界中のどんな2人も、知り合いを6回たどればつながる？')));
  }
  if(id==='letters'){
    const marks=Array.from({length:296},(_,i)=>dot(44+48*(i%16),40+48*Math.floor(i/16),18,i<64?'#b62b44':'#d7ccba')).join('');
    return wrap(plate(marks,title,'0 0 800 960')+head(`<b>64</b> / 296`,t('The 64 completed chains averaged 6.2 links.','届いた64通は平均6.2回で到着。')));
  }
  if(id==='guests')return wrap(guests.map((name,i)=>`<figure><img src="assets/images/week11/${name.toLowerCase()}.webp" alt=""><figcaption>${guestName(i,j)}</figcaption></figure>`).join('')+head(title,t('What connects these three people?','この3人をつなぐものは？')));
  if(id==='seminar')return wrap(head(title)+seminar(j),'nw-plate');
  if(id==='gephi'||id==='layout')return wrap(`<div class="nw-copy">${head(title,id==='gephi'?t('Five series, fourteen artists.','アニメ5作品、アーティスト14組。'):'YOASOBI → LiSA')}
    ${id==='gephi'?links(j):`<ol><li>${t('Skip milet. Match each link to an anime in the CSV.','miletを通らず、線ごとに作品名をCSVで確かめる。')}</li><li>${t('Run Layout → ForceAtlas2, then stop.','Layout → ForceAtlas2 を実行し、停止する。')}</li><li>${t('Trace it again. How many steps?','もう一度たどる。線は何本？')}</li></ol><button data-layout>${t('Rearrange the dots','点を並べ替える')} ↻</button>`}</div><div class="nw-model">${network(id,j)}</div>`,'nw-lab');
  if(['standings','played','won'].includes(id))return wrap(head(id==='won'?t('Costa Rica beat Japan.','日本に勝ったのは、コスタリカ。'):title,id==='standings'?t('2022 World Cup · Group E','2022年ワールドカップ · E組'):id==='played'?t('One line per match','線1本が1試合'):t('Winner → loser　·　Dashed line = draw','勝者 → 敗者　·　破線は引き分け'))+football(id,j),'nw-plate');
  if(id==='studio')return wrap(`<div class="nw-rule"></div>${head(title,t('Start with a question your midterm left open.','中間発表の図からは答えが分からない問いを一つ。'))}`);
  if(id==='brief'){
    const steps=j?['班で問いを一つ選び、点と線の意味を決める。','実際の3組を描く。ペアがなければ、時系列など別の図を試す。','元の図と並べて仲間に見せる。何が見えた？ 1か所直す。']:['Agree on a question. Define the dots and the lines.','Sketch three real pairs. No pairs? Try a time series or another comparison.','Show both views to a teammate. What can they see now? Revise one thing.'];
    return wrap(head(t('Your midterm,<br>again','中間発表の図を<br>もう一度'))+`<ol>${steps.map((text,i)=>`<li><b>0${i+1}</b>${text}</li>`).join('')}</ol>`);
  }
  if(id==='sketch')return wrap(`<div class="nw-copy">${head(title,t('One pair per line. Up to 12 names.','1行に1組。名前は12個まで。'))}
    <textarea aria-label="${title}" spellcheck="false" rows="4" maxlength="1200">${xml(draft??'AK, Ryunosuke\nRyunosuke, Moriumi\nMoriumi, AK')}</textarea>
    <button data-save>GEXF ↓</button><a target="_blank" rel="noopener" href="https://lite.gephi.org/">Gephi Lite ↗</a></div><div class="nw-draft" aria-live="polite"></div>`,'nw-lab');
  if(id==='homework')return wrap(`<div class="nw-folio"><b>1</b><i></i><b>2</b></div><div>${head(j?'図を1枚、<br>説明を2文。':'One graphic.<br>Two sentences.')}<p>${t('Make your own network or a new view of the group data. Include the source.','班のデータから、各自でネットワーク図か別の視点の図を作る。出典を添える。')}</p><p>${t('What did you ask? What did the graphic reveal?','どんな問いを立てた？　図から何が分かった？')}</p><a href="homework-submit.html?week=12" target="_blank" rel="noopener">${t('Submit your graphic','作品を提出する')} ↗</a></div>`);
  throw new Error('Unknown Week 12 slide: '+id);
}

export function bindWeek12(slide,s,j=false){
  const root=slide.querySelector('.nw');
  if(root.classList.contains('nw-net')){
    const footer=root.querySelector('footer'),defaultText=footer.innerHTML;
    const people=[...root.querySelectorAll('[data-artist]')],lines=[...root.querySelectorAll('.nw-edge')];
    const onSelect=(el,fn)=>{
      el.onclick=fn;
      el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();fn();}};
    };
    const describe=(name,detail)=>{footer.innerHTML=`<strong>${xml(name)}</strong><span>${xml(detail)}</span>`;};
    if(s.id==='detour'){
      let path=[0];
      function trace(i){
        const last=path.at(-1);
        if(path.includes(i))path=path.slice(0,path.indexOf(i)+1);
        else if(last===2)return;
        else if(pair(last,i))path.push(i);
        else {
          describe(artistName(last,j),j?'その点への線はありません。つながっている点を選ぼう。':'No direct link. Choose a connected artist.');
          return;
        }
        const end=path.at(-1),done=end===2;
        people.forEach(el=>{
          const n=+el.dataset.artist;
          el.classList.toggle('picked',path.includes(n));
          el.classList.toggle('muted',n!==2&&!path.includes(n)&&(done||!pair(end,n)));
          el.setAttribute('aria-pressed',String(path.includes(n)));
        });
        lines.forEach(el=>{
          const a=+el.dataset.a,b=+el.dataset.b;
          const used=path.some((n,k)=>n===a&&path[k+1]===b||n===b&&path[k+1]===a);
          el.classList.toggle('route',used);
          el.classList.toggle('muted',!used&&(done||a!==end&&b!==end));
        });
        if(path.length===1){footer.innerHTML=defaultText;return;}
        const f=pair(path.at(-2),end)[2];
        describe(done?(j?`到着！ 線は${path.length-1}本`:`Made it! ${path.length-1} links`):showName(f,j),
          path.map(n=>artistName(n,j)).join(' → ')+(j?'　／　前の点で戻る':'　/　Tap an earlier stop to go back'));
      }
      people.forEach(el=>onSelect(el,()=>trace(+el.dataset.artist)));
      trace(0);
      root.onclick=e=>{if(!e.target.closest('[data-artist]'))trace(0);};
      return;
    }
    let pinned=null;
    function focus(target){
      const node=target?.dataset.artist,seen=new Set();
      lines.forEach(el=>{
        const a=+el.dataset.a,b=+el.dataset.b,match=target===el||a===Number(node)||b===Number(node);
        if(match){seen.add(a);seen.add(b);}
        el.classList.toggle('muted',!!target&&!match);
        el.classList.toggle('picked',target===el);
      });
      people.forEach(el=>{
        el.classList.toggle('muted',!!target&&!seen.has(+el.dataset.artist));
        el.classList.toggle('picked',el===target);
      });
      if(!target){footer.innerHTML=defaultText;return;}
      if(node!=null){
        const songs=series.filter(f=>node in f.songs).map(f=>`${f[j?'ja':'en']} · ${f.songs[node]}`);
        describe(artistName(+node,j),songs.join('　/　'));
      }else{
        const {a,b,f}=target.dataset;
        describe(showName(f,j),[a,b].map(n=>`${artistName(+n,j)} · ${series[f].songs[n]}`).join('　/　'));
      }
    }
    for(const el of [...people,...lines]){
      el.onpointermove=el.onfocus=()=>focus(el);
      el.onpointerleave=el.onblur=()=>focus(pinned);
      onSelect(el,()=>{pinned=pinned===el?null:el;focus(pinned);});
    }
    root.onclick=e=>{if(!e.target.closest('[data-artist],.nw-edge'))focus(pinned=null);};
  }
  if(s.id==='layout'){
    let circle=false;
    root.querySelector('[data-layout]').onclick=()=>{
      circle=!circle;
      const model=root.querySelector('.nw-model');
      const next=document.createElement('div');
      next.innerHTML=network(s.id,j,circle);
      const targets=next.querySelectorAll('circle,text,path');
      const moves=[...model.querySelectorAll('circle,text,path')].map((el,i)=>{
        const prop=el.tagName==='path'?'d':el.tagName==='circle'?'cx,cy':'x,y';
        return prop.split(',').map(attr=>[el,attr,el.getAttribute(attr),targets[i].getAttribute(attr)]);
      }).flat();
      const start=performance.now();
      cancelAnimationFrame(model.frame);
      const draw=now=>{
        const p=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/900);
        const k=(1-Math.cos(Math.PI*p))/2;
        for(const [el,key,from,to] of moves){
          const numbers=/-?[\d.]+/g,values=to.match(numbers);let n=0;
          el.setAttribute(key,p===1?to:from.replace(numbers,a=>(1-k)*a+k*values[n++]));
        }
        if(p<1&&model.isConnected)model.frame=requestAnimationFrame(draw);
      };
      model.frame=requestAnimationFrame(draw);
    };
  }
  if(s.id==='sketch'){
    const input=root.querySelector('textarea'),out=root.querySelector('.nw-draft'),save=root.querySelector('[data-save]');
    const show=()=>{
      const {nodes,links,bad,limit}=sketch(input.value);
      save.disabled=!links?.length;
      if(save.disabled){
        out.textContent=limit?(j?'名前は12個まで。':'Use up to 12 names.'):bad?.length?(j?'異なる2人をカンマで区切る。行 ':'Separate two distinct names with a comma on row ')+bad.join(', '):(j?'例　A, B':'Try A, B');
        return;
      }
      const strokes=links.map(([a,b],i)=>line(`M${nodes[a][1]} ${nodes[a][2]}L${nodes[b][1]} ${nodes[b][2]}`,palette[i%5],6,'pathLength="1" class="nw-trace"')).join('');
      const points=nodes.map(([name,x,y])=>{
        const width=[...name].reduce((w,c)=>w+(c.charCodeAt(0)>255?31:19),0);
        const max=nodes.length>6?128:240;
        const attrs=width>max?`textLength="${max}" lengthAdjust="spacingAndGlyphs"`:'';
        return dot(x,y,23,'#201d18')+label(x,y+(y<350?-39:63),name,31,'#201d18','middle',`class="nw-tag" ${attrs}`);
      }).join('');
      out.innerHTML=plate(strokes+points,j?'入力した関係':'Your pairs','0 0 800 710');
    };
    input.oninput=()=>{draft=input.value;show();};
    for(const type of ['touchstart','wheel'])input.addEventListener(type,e=>e.stopPropagation());
    save.onclick=()=>{
      const {nodes,links}=sketch(input.value);
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([gexf(nodes,links)],{type:'application/xml'}));
      a.download='network.gexf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    };
    show();
  }
}
