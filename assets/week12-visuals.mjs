import {bindRoom} from './week12-room.mjs?v=systems12';
import {chronicles,bindChronicles,cues} from './week12-chronicles.mjs?v=room12';
import {classroom,bindClassroom} from './week12-class.mjs?v=paths12';
import {streetSlide,bindStreets} from './week12-streets.mjs?v=corners12';
import {theory,bindTheory} from './week12-theory.mjs?v=systems12';
import {accounts,posts,mentions,xml} from './week12-graph.mjs?v=force12';

import {network,mountNetwork} from './week12-force.mjs?v=room12';
import {csvMarkup,bindCSV} from './week12-csv.mjs?v=csv12';
import {playground,playgroundMarkup} from './week12-playground.mjs?v=room12';
const palette=['#b62b44','#26519a','#34715b','#a36b20','#794469'];
const artPath='assets/images/week12/';
const gephi='https://lite.gephi.org/?file='+encodeURIComponent('https://yohman.github.io/26-2-Dataviz/data/tokyo-metro.gexf');
const picture=(src,alt='')=>`<img src="${artPath+src}" alt="${xml(alt)}">`;
// Each @handle in the text and its arrow share the same edge index.
function tweetScene(id,j){
  const t=(en,ja)=>j?ja:en;
  const first=id==='one-edge',last=id==='triangle';
  const tweets=[[first?posts[0].slice(0,2):posts[0],t('Are you OK?','大丈夫？')]];
  if(last) tweets.push([[1,2],t('Where are you?','今どこ？')]);
  const nodes=accounts.slice(0,first?2:3).map(([name],i)=>({
    id:i,name,color:palette[i],r:48,size:43,x:i?577:102,
    y:first||!i?312:i===1?105:519,above:i===1&&!first
  }));
  const edges=[];
  const lines=tweets.map(([[a,...targets],message])=>{
    const handles=targets.map(b=>{
      const index=edges.push({a,b,arrow:true,color:palette[a],width:8})-1;
      return `<button data-handle="${index}" style="color:${palette[b]}" aria-pressed="false"
        aria-label="${nodes[a].name} → ${nodes[b].name}">@${nodes[b].name}</button>`;
    });
    return `<blockquote><strong style="color:${palette[a]}">${nodes[a].name}</strong>
      <div>${handles.join(' ')}</div>${message}</blockquote>`;
  }).join('');
  edges.at(-1).delay=last ? .85 : .42;
  const graph=network({nodes,edges,box:'690 650',title:edges.map(({a,b})=>nodes[a].name+' → '+nodes[b].name).join(', ')});
  const caption=first?t('The arrow goes from the author to the @mention.','投稿者から、@で呼びかけた相手へ。'):
    last?t('Two tweets. Three arrows.','投稿は2件。矢印は3本。'):
    t('Is there a link between Ren and Yui?','RenとYuiの間にも線を引ける？');
  return `<div class="nw-speech"><small>${t('Fictional tweets','架空のツイート')}</small>${lines}</div>
    ${graph}<p>${caption}</p>`;
}

function example(id){
  const single=id==='mention',degree=id==='degree',bridge=id==='bridge';
  const rows=single?posts[0].slice(1).map(b=>[0,b,1]):mentions;
  const nodes=(single?accounts.slice(0,3):accounts).map(([name,x,y],i)=>{
    const incoming=rows.filter(([,b])=>b===i).length;
    const color=bridge?(i===3?palette[0]:'#201d19'):palette[i];
    return {id:i,name,x,y,color,r:degree?Math.sqrt(incoming)*47||22:37,size:42,above:i===1,
      inside:degree?incoming:''};
  });
  const edges=rows.map(([a,b,w])=>({a,b,width:7*w,arrow:true,color:bridge?'#201d19':palette[a],caption:w>1?'×2':''}));
  return network({nodes,edges,box:single?'480 610':'1040 610',
    title:rows.map(([a,b,w])=>nodes[a].name+' → '+nodes[b].name+' × '+w).join(', ')});
}

function pair(names,{color=palette[0],isolated=false,arrow=false,dash=false,small=false}={}){
  const nodes=names.map((name,id)=>({id,name,x:id?735:165,y:82,r:small?23:43,
    color:isolated?palette[1-id]:color,size:small?46:45}));
  const edges=isolated?[]:[{a:0,b:1,arrow,dash,color,width:8}];
  return network({nodes,edges,box:'900 215',title:names.join(isolated?'   ':arrow?' → ':' — ')});
}

function question(j,vertical=false){
  const names=[j?'あなた':'You','?','Kevin Bacon'];
  const nodes=names.map((name,id)=>({id,name,r:36,x:vertical?230:[100,425,1030][id],
    y:vertical?[66,316,670][id]:104,size:vertical?42:36,color:id===1?palette[0]:'#201d19'}));
  return network({nodes,edges:[{a:0,b:1,color:palette[0],width:10},{a:1,b:2,dash:true,color:'#ad9d89'}],
    title:names.join(' — '),box:vertical?'460 820':'1200 260'});
}
const table=(head,rows,interactive=false)=>`<table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((row,i)=>
  `<tr ${interactive?`data-pair="${i}" tabindex="0"`:''}>${row.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table>`;


export function renderWeek12(s,{ja:j=false,seating}={}){
  const t=(en,ja)=>j?ja:en,id=s.id,title=xml(s.title[j?'ja':'en']);
  const head=(h,sub='')=>`<header><h1>${h}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
  const lesson=theory(id,title,j,seating)||streetSlide(id,title,j);
  if(lesson)return lesson;
  const wrap=(body,cls='')=>`<section class="nw nw-${id} ${cls}">${body}</section>`;
  const photo=(src,alt,name,sub)=>wrap(picture(src,alt)+head(name,sub),'nw-photo');
  if(id==='bacon')return photo('bacon.png','Kevin Bacon','Six Degrees of Kevin Bacon',t('How many links from this room to him?','この教室から彼まで、何人でつながる？'));
  if(id==='cartoon')return wrap(picture('six-degrees.png',title));
  if(id==='alan')return photo('yoh-alan.png',t('Yoh with Alan Toy','Yohとアラン・トイ'),title,t('Yoh’s colleague at UCLA','YohのUCLA時代の同僚'));
  if(id==='aviator')return wrap(picture('aviator-poster.png',t('The Aviator · Miramax poster','アビエイター　公式ポスター')));
  if(['yoh','class'].includes(id))return classroom(id,j);
  if(id==='two')return wrap(head(title,t('Choose someone you know personally.','直接の知り合いを一人、思い浮かべて。'))+
    `<div class="nw-horizontal">${question(j)}</div><div class="nw-vertical">${question(j,true)}</div>`);
  if(Object.hasOwn(cues,id))return chronicles(j);
  if(id==='chronicles')return wrap(picture('profile-mosaic.png',title)+
    head('The 311 Twitter Chronicles',t('1 million profiles · March 11 – April 11, 2011','100万件のプロフィール　2011年3月11日〜4月11日')));
  if(id==='month')return wrap(picture('tweet-network.png',title)+head(t('200 million','2億件'),t('tweets · March 11 – April 11, 2011','ツイート　2011年3月11日〜4月11日')));
  if(id==='day'||id==='volume')return wrap((id==='day'?
    head('8,815,519',t('tweets · March 11, 2011','件の投稿　2011年3月11日')):
    head('999,398',t('tweets · March 11, 14:47–15:47 JST','件の投稿　3月11日 14:47–15:47')))+
    picture('tweet-volume.png',t('Tweet volume peaks after the earthquake.','地震直後に投稿数が急増した。')),'nw-counts');
  if(['one-edge','two-edges','triangle'].includes(id))return wrap(tweetScene(id,j),'nw-tweets');
  if(id==='scale')return wrap(`<p>217,726 <span>${t('nodes','ノード')}</span></p><p>456,561 <span>${t('edges','エッジ')}</span></p>`);
  if(id==='tag-pair')return wrap(picture('bot-post.png','@zishin3255 · #earthquake #eqjp')+
    pair(['#earthquake','#eqjp']));
  if(id==='tag-time'||id==='tag-map')return wrap(picture(id==='tag-time'?'tag-traces.png':'tag-network.png',title),'nw-original');
  if(id==='neighborhoods')return wrap([['syuu1228',t('Human','人')],['zishin3255',t('Bot','ボット')]].map(([name,type])=>
    `<figure>${picture(name+'.png','@'+name)}<figcaption>${type} <span>@${name}</span></figcaption></figure>`).join(''));
  if(id==='nodes')return wrap(head(title,t('Node = account　 /　 Edge = @mention','ノード（点）はアカウント、エッジ（線）はメンション。'))+
    `${pair(['@zishin3255','@tio259'],{isolated:true})}<p>${t('Neither tweet names the other account.','どちらの投稿にも、相手の名前はない。')}</p>`);
  if(id==='relations'){
    const examples=[
      ['#eqjp',t('Two posts share a hashtag.','二つの投稿に同じタグ。'),t('Post A','投稿 A'),t('Post B','投稿 B')],
      ['@Ren',t('Aki names Ren in a public post.','Aki が公開投稿で Ren に言及。'),'Aki','Ren'],
      ['DM',t('A private message needs a separate record.','非公開のやりとりには別の記録が必要。'),'Aki','Ren']
    ];
    return wrap(head(title,t('Fictional examples','架空の例'))+examples.map(([key,detail,a,b],i)=>
      `<figure ${i?'hidden':''} style="--tone:${palette[i]}"><figcaption><b>${key}</b>${detail}</figcaption>
        ${pair([a,b],{small:true,arrow:i>0,dash:i===2,color:palette[i]})}</figure>`).join(''));
  }
  if(id==='mention')return wrap(`<div>${head(title,t('A directed edge goes from author to named account.','有向エッジは投稿者から呼びかけた相手へ。'))}
    <blockquote>Aki<br><b>@Ren @Yui</b> ${t('Are you OK?','大丈夫？')}</blockquote>
    ${table(['Source','Target'],posts[0].slice(1).map(i=>[accounts[0][0],accounts[i][0]]))}</div>${example(id)}`);
  if(id==='tables')return wrap(`<div>${head(title)}
    <div class="nw-data">${table(['Id','Label'],accounts.map(([name],i)=>[i,name]))}${table(['Source','Target','Weight'],mentions,true)}</div>
    <p>${t('5 posts · 6 mentions · 5 arrows','投稿5件　メンション6回　矢印5本')}</p></div>
    <div class="nw-result">${example(id)}<output aria-live="polite"></output></div>`);
  if(id==='degree'||id==='bridge')return wrap(head(title,id==='degree'?t('In-degree counts senders. Edge weight counts mentions.','入次数は呼びかけた人数。線の重みはメンションの回数。'):t('Trace both shortest paths from Aki to Sora.','AkiからSoraへの最短経路を2本たどろう。'))+
    example(id)+(id==='bridge'?`<button aria-pressed="false" data-cut>${t('Remove Mio','Mioを外す')}</button>`:
    `<p>${t('Aki · out-degree 2　 /　 Mio · in-degree 2','Aki の出次数 2　 /　 Mio の入次数 2')}</p>`),'nw-metric');
  if(id==='nhk')return wrap(`<div>${head('@NHK_PR',t('March 11, 2011','2011年3月11日'))}
    <strong>13,366</strong><p>${t('in-degree','入次数')}</p></div>${picture('nhk-pr.png',t('Network around NHK_PR','NHK_PRを中心としたネットワーク'))}`);
  if(id==='moriumi')return photo('../week11/moriumi.webp','Moriumi','Moriumi’s Corner',t('Network visualization tools','ネットワークを描くツール'));
  if(id==='gephi')return wrap(`<div>${head('Tokyo Metro',t('144 stations · 164 connections','144駅・164のつながり'))}
    <a target="_blank" rel="noopener" href="${gephi}">${t('Open in Gephi Lite','Gephi Liteで開く')} ↗</a>
    <a download href="data/tokyo-metro.gexf">GEXF ↓</a></div>
    ${picture('tokyo-metro.svg',t('Adjacent stations on nine Tokyo Metro lines','東京メトロ9路線の隣り合う駅を結ぶネットワーク図'))}`,'nw-lab');
  if(id==='your-data')return wrap(csvMarkup(title,j));
  if(id==='studio')return wrap(`<div class="nw-rule"></div>${head(title,t('Any topic. Any tool.<br>Collect your own data or use an existing dataset.','テーマもツールも自由。<br>データは自分で集めても、既存のものを使ってもOK。'))}`);
  if(id==='brief'){
    const steps=j?['Layout → ForceAtlas2 → Start。駅が広がったら Stop。','大手町をクリック。隣の駅はいくつ？','Workspace → Export image で画像を保存する。']:['Layout → ForceAtlas2 → Start. Press Stop when the stations spread out.','Click 大手町. How many stations are one stop away?','Workspace → Export image.'];
    return wrap(head(title,t('One dot per station. One line between adjacent stops.','点は駅。線は隣り合う駅どうしのつながり。'))+`<ol>${steps.map((text,i)=>`<li><b>0${i+1}</b><span>${text}</span></li>`).join('')}</ol>`);
  }
  if(id==='sketch')return wrap(playgroundMarkup(title,j));
  if(id==='homework')return wrap(`<div class="nw-folio"><b>1</b><i></i><b>2</b></div><div>${head(j?'ネットワーク図1枚、<br>説明2文。':'One network.<br>Two sentences.')}<p>${t('Use your own data or an existing dataset. Label the nodes and edges. Say how you collected the data or cite your source.','自分で集めたデータでも、既存のデータでもOK。点と線の意味と、データの集め方や出典を明記する。')}</p><p>${t('What did you ask? What pattern did you find?','どんな問いを立てた？　どんなつながりが見えた？')}</p><a href="homework-submit.html?week=12" target="_blank" rel="noopener">${t('Submit your network','ネットワーク図を提出する')} ↗</a></div>`);
  throw new Error('Unknown Week 12 slide: '+id);
}

export function bindWeek12(slide,s,j=false,{seating,forward,initial,sync}={}){
  const root=slide.querySelector('.nw');
  if(root.matches('.nw-chronicles-clock'))return bindChronicles(root,s.id,j,sync,initial);
  if(root.matches('.nw-room'))return bindRoom(root,s.id,j,seating);
  if(root.matches('.nw-classroom'))return bindClassroom(root,s.id,j,seating,forward,initial);
  if(root.querySelector('.nw-map'))return bindStreets(root,s.id,j);
  if(!root.querySelector('[data-network],.nw-draft'))return;
  let dispose;
  const examples=[...root.querySelectorAll('.nw-relations figure')];
  let example=initial??0;
  function showExample(index){
    example=index;
    examples.forEach((el,i)=>{el.hidden=i!==index;});
  }
  if(examples.length)showExample(example);
  import('../voices/vendor/d3.min.js').then(()=>{
    if(!root.isConnected)return;
    const d3=globalThis.d3;
    if(s.id==='your-data'){
      dispose=bindCSV(root,d3,j);
      return;
    }
    if(s.id==='sketch'){
      dispose=playground(root,d3,j);
      return;
    }
    const rows=root.querySelectorAll('[data-pair]');
    const handles=root.querySelectorAll('[data-handle]');
    const graphs=[];
    function selection(n,edge,near){
      root.querySelectorAll('.nw-unreachable,.nw-hop').forEach(el=>el.classList.remove('nw-unreachable','nw-hop'));
      for(const el of root.querySelectorAll('[data-account]'))el.classList.toggle('found',el.dataset.account===n?.name);

      handles.forEach((handle,i)=>{
        const line=root.querySelector(`[data-edge="${i}"]`);
        handle.setAttribute('aria-pressed',String(edge?.el===line));
        handle.classList.toggle('nw-dim',line.classList.contains('nw-dim'));
      });
      if(rows.length){
        rows.forEach((row,i)=>{
          const [a,b]=mentions[i];
          row.classList.toggle('chosen',edge?+edge.el.dataset.edge===i:!!n&&(a===n.id||b===n.id));
        });
        root.querySelector('output').textContent=edge?
          edge.source.name+' → '+edge.target.name+' × '+mentions[+edge.el.dataset.edge][2]:'';
      }
    }
    for(const svg of root.querySelectorAll('[data-network]')){
      graphs.push(mountNetwork(svg,d3,(n,edge,near)=>{
        if(n)for(const g of graphs)if(g!==graph)g.clear();
        selection(n,edge,near);
      }));
      const graph=graphs.at(-1);
    }
    handles.forEach((handle,i)=>{
      handle.onclick=()=>handle.getAttribute('aria-pressed')==='true'?graphs[0].clear():graphs[0].edge(i);
    });
    rows.forEach((row,i)=>{
      row.onpointerenter=row.onfocus=row.onclick=()=>graphs[0].edge(i);
      row.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.stopPropagation();e.preventDefault();graphs[0].edge(i);}};
    });
    const button=root.querySelector('[data-cut]');
    if(button)button.onclick=()=>{
      const cut=root.classList.toggle('nw-cut');
      graphs[0].exclude(cut?3:null);
      button.setAttribute('aria-pressed',cut);
      button.textContent=cut?(j?'Mioを戻す':'Restore Mio'):(j?'Mioを外す':'Remove Mio');
    };
    root.onclick=e=>{
      if(e.target.closest('[data-person],button,[data-pair]'))return;
      if(examples.length)forward();
      else if(!e.target.closest('svg'))graphs.forEach(g=>g.clear());
    };
    bindTheory(root,s.id,j,d3,graphs);
    dispose=()=>graphs.forEach(g=>g.destroy());
  });
  const cleanup=()=>dispose?.();
  if(examples.length)return Object.assign(cleanup,{
    current:()=>example,
    step(direction){
      const next=example+direction;
      if(!examples[next])return false;
      showExample(next);
      return true;
    }
  });
  return cleanup;
}
