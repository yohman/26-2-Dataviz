import {streetSlide,bindStreets} from './week12-streets.mjs?v=force12';
import {theory,bindTheory} from './week12-theory.mjs?v=force12';
import {accounts,posts,mentions,xml} from './week12-graph.mjs?v=force12';

import {network,mountNetwork} from './week12-force.mjs?v=force12';
import {playground,playgroundMarkup} from './week12-playground.mjs?v=force12';
const palette=['#b62b44','#26519a','#34715b','#a36b20','#794469'];
const artPath='assets/images/week12/';
const gephi='https://lite.gephi.org/?file='+encodeURIComponent('https://yohman.github.io/26-2-Dataviz/data/week12-mentions.gexf');
const picture=(src,alt='')=>`<img src="${artPath+src}" alt="${xml(alt)}">`;
const plate=(body,title,box='0 0 1400 700')=>`<svg viewBox="${box}" role="group" aria-label="${xml(title)}">${body}</svg>`;
// The featured route is a subset of the graph, never a second copy of an edge.
function classroom(id,j,vertical=false){
  const student=id==='class',red='#b62b44',blue='#254f96',ink='#201d19';
  const names=[j?'あなた':'You','Yoh','Alan Toy','Leonardo DiCaprio','Tom Hanks','Kevin Bacon',
    'Cate Blanchett','Kate Beckinsale','Alec Baldwin','Ian Holm','Willem Dafoe',
    'Ed Harris','Bill Paxton','Gary Sinise','Kathleen Quinlan','Miko Hughes'];
  const positions=vertical?[
    [98,85],[380,210],[160,485],[478,623],[202,914],[499,1110],
    [60,627],[230,720],[532,400],[362,391],[95,768],
    [62,1066],[158,1180],[434,884],[582,963],[304,1090],
    [282,58],[490,67],[589,167],[155,273],[498,301],[65,195]
  ]:[
    [81,414],[285,209],[540,365],[816,149],[1080,357],[1376,202],
    [460,146],[606,62],[716,440],[840,328],[655,194],
    [1033,89],[1172,53],[1184,186],[1339,458],[1440,352],
    [130,145],[86,241],[227,81],[383,62],[244,421],[357,354]
  ];
  const steps=[j?'授業':'Class','UCLA',j?'アビエイター':'The Aviator',j?'キャッチ・ミー・イフ・ユー・キャン':'Catch Me If You Can',j?'アポロ13':'Apollo 13'];
  const path=student?[0,1,2,3,4,5]:[1,2,3,4,5];
  const portraits={1:['yoh-alan.png',514,868,208],2:['yoh-alan.png',621,1076,208],5:['bacon.png',.5,.5,1]};
  const nodes=positions.flatMap(([x,y],i)=>{
    if(!student&&(i===0||i>=16))return [];
    if(i>=6)return [{id:i,x,y,r:14,minor:true,color:i>=16?'#cc7381':'#7592bd',
      name:names[i]||(j?'クラスメート':'Classmate'),
      relation:i>=16?(j?'Yohの授業':'Yoh’s class'):steps[i<11?2:4]}];
    let art='';
    if(portraits[i]){
      const [file,px,py,size]=portraits[i],scale=124/size;
      const clip=`face-${vertical?'v':'h'}-${i}`;
      art=`<clipPath id="${clip}"><circle r="62"/></clipPath>
        <image href="${artPath+file}" clip-path="url(#${clip})" x="${-px*scale}" y="${-py*scale}"
          width="${scale*(i===5?1:1084)}" height="${scale*(i===5?1:1926)}" preserveAspectRatio="xMidYMid slice"/>`;
    }
    return [{id:i,x,y,name:names[i],color:i<2?red:ink,art,r:art?62:35,
      above:vertical?i===3:[1,3,5].includes(i),size:vertical?30:34}];
  });
  const edges=[];
  for(const cast of [[2,3,6,7,8,9,10],[4,5,11,12,13,14,15]]){
    for(const a of cast)for(const b of cast)if(a<b&&b>5)edges.push({a,b,faint:true,width:3,color:blue});
  }
  if(student)for(let b=16;b<positions.length;b++)edges.push({a:1,b,faint:true,width:3,color:red});
  for(const a of path.slice(0,-1))edges.push({a,b:a+1,color:a<2?red:blue,width:11,delay:.2*a,
    caption:a===3?(j?'キャッチ・ミー・\nイフ・ユー・キャン':'Catch Me\nIf You Can'):steps[a],size:j&&a===3?21:25});
  return network({nodes,edges,layout:'cast',title:path.map(i=>names[i]).join(' → '),box:vertical?'655 1270':'1520 535'});
}

function originalTriangle(j){
  const nodes=[['obama-avatar',160,309,'@BarackObama'],['sanders-avatar',753,451,'@BernieSanders4'],['peacecorps',512,106,'@PeaceCorps']]
    .map(([file,x,y,name],id)=>({id,x,y,name,r:82,size:28,color:'#201d19',
      art:`<image href="${artPath+file}.png" x="-82" y="-82" width="164" height="164"/>`}));
  const edges=[[0,2],[1,0],[1,2]].map(([a,b],i)=>({a,b,arrow:true,color:'#e3961a',width:7,delay:.45+i*.8}));
  return network({nodes,edges,box:'915 610',title:j?'2件の投稿から3本の矢印':'Two tweets, three directed mentions'});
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


export function renderWeek12(s,{ja:j=false}={}){
  const t=(en,ja)=>j?ja:en,id=s.id,title=xml(s.title[j?'ja':'en']);
  const head=(h,sub='')=>`<header><h1>${h}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
  const lesson=theory(id,title,j)||streetSlide(id,title,j);
  if(lesson)return lesson;
  const wrap=(body,cls='')=>`<section class="nw nw-${id} ${cls}">${body}</section>`;
  const photo=(src,alt,name,sub)=>wrap(picture(src,alt)+head(name,sub),'nw-photo');
  if(id==='bacon')return photo('bacon.png','Kevin Bacon','Six Degrees of Kevin Bacon',t('How many links from this room to him?','この教室から彼まで、何人でつながる？'));
  if(id==='cartoon')return wrap(picture('six-degrees.png',title));
  if(id==='alan')return photo('yoh-alan.png',t('Yoh with Alan Toy','Yohとアラン・トイ'),title,t('Yoh’s colleague at UCLA','YohのUCLA時代の同僚'));
  if(id==='aviator')return wrap(picture('aviator-poster.png',t('The Aviator · Miramax poster','アビエイター　公式ポスター')));
  if(['yoh','class'].includes(id))return wrap(head(title)+`<div class="nw-horizontal">${classroom(id,j)}</div><div class="nw-vertical">${classroom(id,j,true)}</div>`+
    `<div class="nw-legend"><span>${t('Class or workplace','授業・職場')}</span><span>${t('Same film','同じ映画に出演')}</span></div><output class="nw-reveal" aria-live="polite"></output>`,'nw-classroom');
  if(id==='two')return wrap(head(title,t('Choose someone you know personally.','直接の知り合いを一人、思い浮かべて。'))+
    `<div class="nw-horizontal">${question(j)}</div><div class="nw-vertical">${question(j,true)}</div>`);
  if(id==='timeline')return wrap(`<time>14:46:18.1</time>${head(title,t('Earthquake off the coast of Tohoku · JST','東北地方太平洋沖地震　日本時間'))}`);
  if(id==='bot'||id==='human'){
    const later=id==='human';
    const stamps=later?[52,53,54,55,56]:[52];
    const ticks=stamps.map((sec,i)=>`<time style="--tick:${i}s">14:46:${sec}</time>`).join('');
    const screenshot=later?picture('human-post.png','@tio259 · おおう地震'):picture('bot-post.png',t('@zishin3255 · First estimate M4.3','@zishin3255 緊急地震速報 第1報 M4.3'));
    return wrap(`<div class="nw-time">${ticks}</div><figure>${screenshot}
      <figcaption>${title}　${later?t('4 seconds later · Archive','4秒後　記録より'):t('March 11, 2011 · Archive','2011年3月11日　記録より')}</figcaption></figure>`,'nw-post');
  }
  if(id==='chronicles')return wrap(picture('profile-mosaic.png',title)+
    head('The 311 Twitter Chronicles',t('1 million profiles · March 11 – April 11, 2011','100万件のプロフィール　2011年3月11日〜4月11日')));
  if(id==='month')return wrap(picture('tweet-network.png',title)+head(t('200 million','2億件'),t('tweets · March 11 – April 11, 2011','ツイート　2011年3月11日〜4月11日')));
  if(id==='day'||id==='volume')return wrap((id==='day'?
    head('8,815,519',t('tweets · March 11, 2011','件の投稿　2011年3月11日')):
    head('999,398',t('tweets · March 11, 14:47–15:47 JST','件の投稿　3月11日 14:47–15:47')))+
    picture('tweet-volume.png',t('Tweet volume peaks after the earthquake.','地震直後に投稿数が急増した。')),'nw-counts');
  if(id==='one-edge'||id==='two-edges'){
    const one=id==='one-edge';
    const marks=one?[[388,82,165,32]]:[[21,84,189,31],[216,84,164,31]];
    const box=one?'0 0 596 272':'0 0 602 356';
    const post=one?'obama.png':'sanders.png';
    const overlay=marks.map(([x,y,w,h],i)=>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="#db8c16" stroke-width="2.5" pathLength="1" class="nw-trace" style="animation-delay:${.6+i*.75}s"/>`).join('');
    const author=one?'@BarackObama':'@BernieSanders4';
    return wrap(plate(`<image href="${artPath+post}" width="100%" height="100%"/>${overlay}`,author+' · '+title,box)+
      `<p>${t('Creating edges','線をつくる')}　·　${title}　·　2016</p>`,'nw-original');
  }
  if(id==='triangle')return wrap(originalTriangle(j),'nw-original');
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
      `<figure style="--delay:${i*1.15}s;--tone:${palette[i]}"><figcaption><b>${key}</b>${detail}</figcaption>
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
  if(id==='gephi')return wrap(`<div>${head(title,t('Optional · Try a different layout.','任意のツール　配置を変えてみよう。'))}
    <a target="_blank" rel="noopener" href="${gephi}">${t('Open the example','授業の例を開く')} ↗</a>
    <a download href="data/week12-mentions.gexf">GEXF ↓</a></div>${example(id)}`,'nw-lab');
  if(id==='studio')return wrap(`<div class="nw-rule"></div>${head(title,t('Start with a question your midterm left open.','中間発表の図からは答えが分からない問いを一つ。'))}`);
  if(id==='brief'){
    const steps=j?['班で問いを一つ選び、点と線の意味を決める。','実際の3組を描く。ペアがなければ、時系列など別の図を試す。','元の図と並べて仲間に見せる。何が見えた？ 1か所直す。']:['Agree on a question. Define the dots and the lines.','Sketch three real pairs. No pairs? Try a time series or another comparison.','Show both views to a teammate. What can they see now? Revise one thing.'];
    return wrap(head(t('Your midterm,<br>again','中間発表の図を<br>もう一度'))+`<ol>${steps.map((text,i)=>`<li><b>0${i+1}</b>${text}</li>`).join('')}</ol>`);
  }
  if(id==='sketch')return wrap(playgroundMarkup(title,j));
  if(id==='homework')return wrap(`<div class="nw-folio"><b>1</b><i></i><b>2</b></div><div>${head(j?'図を1枚、<br>説明を2文。':'One graphic.<br>Two sentences.')}<p>${t('Make your own network or a new view of the group data. Include the source.','班のデータから、各自でネットワーク図か別の視点の図を作る。出典を添える。')}</p><p>${t('What did you ask? What did the graphic reveal?','どんな問いを立てた？　図から何が分かった？')}</p><a href="homework-submit.html?week=12" target="_blank" rel="noopener">${t('Submit your graphic','作品を提出する')} ↗</a></div>`);
  throw new Error('Unknown Week 12 slide: '+id);
}

export function bindWeek12(slide,s,j=false){
  const root=slide.querySelector('.nw');
  if(root.querySelector('.nw-map'))return bindStreets(root,s.id,j);
  if(!root.querySelector('[data-network],.nw-draft'))return;
  let dispose;
  import('../voices/vendor/d3.min.js').then(()=>{
    if(!root.isConnected)return;
    const d3=globalThis.d3;
    if(s.id==='sketch'){
      dispose=playground(root,d3,j);
      return;
    }
    const caption=root.querySelector('.nw-reveal');
    const rows=root.querySelectorAll('[data-pair]');
    const graphs=[];
    const credit=root.querySelector('[data-credit]');
    const hint=credit?.textContent;
    function selection(n,edge,near){
      if(credit)credit.textContent=n?n.name+' · '+(near.size-1)+(j?'人と共演':' co-stars')+' · '+n.el.dataset.relation:hint;
      root.querySelectorAll('.nw-unreachable,.nw-hop').forEach(el=>el.classList.remove('nw-unreachable','nw-hop'));
      for(const el of root.querySelectorAll('[data-account]'))el.classList.toggle('found',el.dataset.account===n?.name);

      if(caption){
        caption.replaceChildren();
        root.classList.toggle('nw-selected',!!n);
        if(n){
          const name=document.createElement('strong');
          name.textContent=n.name;
          const k=near.size-1;
          caption.append(name,[n.el.dataset.relation,j?`${k}人と直接つながる`:`${k} direct link${k===1?'':'s'}`].filter(Boolean).join(' · '));
        }
      }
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
    root.onclick=e=>{if(!e.target.closest('svg,button,[data-pair]'))graphs.forEach(g=>g.clear());};
    bindTheory(root,s.id,j,d3,graphs);
    dispose=()=>graphs.forEach(g=>g.destroy());
  });
  return ()=>dispose?.();
}
