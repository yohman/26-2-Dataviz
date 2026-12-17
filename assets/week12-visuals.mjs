import {accounts,posts,mentions,xml,gexf,sketch} from './week12-graph.mjs?v=twitter-311';

const palette=['#b62b44','#26519a','#34715b','#a36b20','#794469'];
const art='assets/images/week12/';
const gephi='https://lite.gephi.org/?file='+encodeURIComponent('https://yohman.github.io/26-2-Dataviz/data/week12-mentions.gexf');
const picture=(src,alt='')=>`<img src="${art+src}" alt="${xml(alt)}">`;
const plate=(body,title,box='0 0 1400 700')=>`<svg viewBox="${box}" role="group" aria-label="${xml(title)}">${body}</svg>`;
const label=(x,y,t,size=32,color='currentColor',anchor='middle',extra='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" style="color:${color}" ${extra}>${xml(t)}</text>`;
const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const line=(d,color,width,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
// Each film contributes a clique of selected cast members. Keep the same positions
// in the two reveals so only the class ties and starting point change.
function classroom(id,j,vertical=false){
  const student=id==='class',red='#b62b44',blue='#254f96',ink='#201d19';
  const names=[j?'あなた':'You','Yoh','Alan Toy','Leonardo DiCaprio','Tom Hanks','Kevin Bacon',
    'Cate Blanchett','Kate Beckinsale','Alec Baldwin','Ian Holm','Willem Dafoe',
    'Ed Harris','Bill Paxton','Gary Sinise','Kathleen Quinlan','Miko Hughes'];
  const positions=vertical?[
    [115,75],[370,175],[190,420],[467,536],[250,819],[492,1060],
    [80,536],[234,642],[486,380],[360,334],[100,665],
    [75,937],[165,1082],[443,813],[577,903],[277,1009]
  ]:[
    [81,404],[285,209],[540,365],[816,149],[1080,357],[1376,202],
    [460,146],[606,62],[716,440],[840,328],[651,255],
    [1033,89],[1172,53],[1216,266],[1339,458],[1440,352]
  ];
  const satellite=(a,b,color,weight=3)=>{
    const [x,y]=positions[a],[u,v]=positions[b];
    return line(`M${x} ${y}L${u} ${v}`,color,weight,'opacity=".29"');
  };
  const cast=ids=>ids.map((a,i)=>ids.slice(i+1).map(b=>satellite(a,b,blue)).join('')).join('');
  const field=cast([2,3,6,7,8,9,10])+cast([4,5,11,12,13,14,15])+
    positions.slice(6).map(([x,y],k)=>`<g><title>${names[k+6]}</title>${dot(x,y,14,'#7592bd')}</g>`).join('');
  const [cx,cy]=positions[1];
  const room=student?(vertical?[[315,46],[480,59],[549,180],[205,228],[478,260]]:[[130,145],[86,241],[227,81],[383,62],[244,421],[357,354]]).map(([x,y])=>
    line(`M${cx} ${cy}L${x} ${y}`,red,3,'opacity=".45"')+dot(x,y,13,'#cc7381')).join(''):'';
  const portraits={1:['yoh-alan.png',514,868,208],2:['yoh-alan.png',621,1076,208],5:['bacon.png',.5,.5,1]};
  const person=i=>{
    const [x,y]=positions[i],r=portraits[i]?62:35;
    let photo='';
    if(portraits[i]){
      const [file,px,py,size]=portraits[i],scale=2*r/size;
      const clip=`face-${vertical?'v':'h'}-${i}`;
      photo=`<clipPath id="${clip}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>
        <image href="${art+file}" clip-path="url(#${clip})" x="${x-px*scale}" y="${y-py*scale}"
          width="${scale*(i===5?1:1084)}" height="${scale*(i===5?1:1926)}" preserveAspectRatio="xMidYMid slice"/>`;
    }
    const below=vertical?i!==3:i!==3&&i!==1&&i!==5;
    return dot(x,y,r+12,'#fbf6e9')+dot(x,y,r+(photo?5:0),i<2?red:ink)+photo+
      label(x,y+(below?r+48:-r-26),names[i],vertical?30:34,ink,'middle','class="nw-tag"');
  };
  const steps=[j?'授業':'Class','UCLA',j?'アビエイター':'The Aviator',j?'キャッチ・ミー・イフ・ユー・キャン':'Catch Me If You Can',j?'アポロ13':'Apollo 13'];
  const edges=steps.map((name,i)=>{
    if(!student&&!i)return '';
    const [x,y]=positions[i],[u,v]=positions[i+1],color=i<2?red:blue;
    const words=vertical&&i===3?(j?['キャッチ・ミー・','イフ・ユー・キャン']:['Catch Me','If You Can']):[name];
    return line(`M${x} ${y}L${u} ${v}`,color,12,`class="nw-trace" pathLength="1" style="animation-delay:${.2*i}s"`)+
      words.map((word,k)=>label((x+u)/2+(vertical&&i===2?34:0),(y+v)/2+8+k*29+(vertical&&i===2?-45:0),word,j&&i===3&&!vertical?20:25,color,'middle','class="nw-tag"')).join('');
  }).join('');
  const path=[1,2,3,4,5];
  if(student)path.unshift(0);
  return plate(field+room+edges+path.map(person).join(''),path.map(i=>names[i]).join(' → '),vertical?'0 -30 655 1240':'0 0 1520 520');
}

function clock(id,j){
  const step=['timeline','bot','human'].indexOf(id);
  const tick=(sec,caption,color,dy)=>`<g class="nw-second-${sec}">${line(`M${sec*20} 82v${dy}`,color,3)}${dot(sec*20,82,10,color)}${label(sec*20,dy<0?31:153,caption,30,color)}</g>`;
  const rail=line('M0 82H1200','currentColor',2)+
    Array.from({length:61},(_,i)=>line(`M${20*i} 82v${i%5?8:18}`,'currentColor',2)).join('')+
    label(0,142,'14:46:00',24,'currentColor','start')+label(1200,142,'14:47:00',24,'currentColor','end')+
    tick(18.1,j?'地震発生':'Earthquake',step?'#af293e':'#ffca57',-39)+
    (step?tick(52,':52','#254f96',41):'')+
    (step===2?line('M1040 82h80','#b62b44',7,'class="nw-trace" pathLength="1"')+tick(56,':56','#b62b44',-39):'');
  return plate(rail,j?'14時46分の60秒間':'The minute beginning at 14:46 JST','-15 0 1230 170');
}

function example(id,j){
  const single=id==='mention',degree=id==='degree',bridge=id==='bridge';
  const nodes=single?accounts.slice(0,3):accounts;
  const edges=single?posts[0].slice(1).map(b=>[0,b,1]):mentions;
  const incoming=nodes.map((_,i)=>edges.filter(([,b])=>b===i).length);
  const radius=i=>degree?Math.sqrt(incoming[i])*47:37;
  const arrows=edges.map(([a,b,w],i)=>{
    const [,x,y]=nodes[a],[,u,v]=nodes[b],angle=Math.atan2(v-y,u-x);
    const length=Math.hypot(v-y,u-x)-radius(b)-9;
    const color=bridge?'#201d19':palette[a];
    return `<g data-edge="${i}"><g transform="translate(${x} ${y}) rotate(${angle*180/Math.PI})">
      ${line(`M${(radius(a)||22)+8} 0H${length-27}`,color,7*w,'class="nw-trace" pathLength="1"')}
      <path d="M${length} 0l-33 -18v36Z" fill="${color}"/></g>
      ${w>1?label((x+u)/2-22,(y+v)/2-20,'×2',31,color):''}</g>`;
  }).join('');
  const points=nodes.map(([name,x,y],i)=>{
    const color=bridge?(i===3?palette[0]:'#201d19'):palette[i];
    return `<g data-person="${i}">${degree&&!incoming[i]?`<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${color}" stroke-width="3"/>`:dot(x,y,radius(i),color)}
      ${degree?label(x,y+11,incoming[i],32,i?'white':color):''}
      ${label(x,y+(i===1?-66:104),name,43,color,'middle','font-weight="700"')}</g>`;
  }).join('');
  return plate(arrows+points,edges.map(([a,b,w])=>nodes[a][0]+' → '+nodes[b][0]+' × '+w).join(', '),single?'0 0 480 610':'0 0 1040 610');
}
const table=(head,rows,interactive=false)=>`<table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((row,i)=>
  `<tr ${interactive?`data-pair="${i}" tabindex="0"`:''}>${row.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

let draft;
export function renderWeek12(s,{ja:j=false}={}){
  const t=(en,ja)=>j?ja:en,id=s.id,title=xml(s.title[j?'ja':'en']);
  const head=(h,sub='')=>`<header><h1>${h}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
  const wrap=(body,cls='')=>`<section class="nw nw-${id} ${cls}">${body}</section>`;
  if(id==='bacon')return wrap(picture('bacon.png','Kevin Bacon')+head('Six Degrees of Kevin Bacon',t('How many links from this room to him?','この教室から彼まで、何人でつながる？')));
  if(id==='cartoon')return wrap(picture('six-degrees.png',title));
  if(id==='alan')return wrap(picture('yoh-alan.png',t('Yoh with Alan Toy','Yohとアラン・トイ'))+
    `<div>${head(title,t('Yoh’s colleague at UCLA','UCLA時代のYohの同僚'))}
    <a href="${s.sources[0].href}" target="_blank" rel="noopener">UCLA Center for Neighborhood Knowledge ↗</a></div>`);
  if(id==='aviator')return wrap(picture('aviator.jpg','Leonardo DiCaprio · Miramax')+
    head(`<a href="${s.sources[0].href}" target="_blank" rel="noopener">${title}</a>`,t('Martin Scorsese · 2004','マーティン・スコセッシ監督　2004年'))+
    '<div class="nw-cast">Alan Toy <i></i> Leonardo DiCaprio</div>');
  if(['yoh','class'].includes(id))return wrap(head(title)+`<div class="nw-horizontal">${classroom(id,j)}</div><div class="nw-vertical">${classroom(id,j,true)}</div>`+
    `<div class="nw-legend"><span>${t('Class or workplace','授業・職場')}</span><span>${t('Same film','同じ映画に出演')}</span></div>`,'nw-classroom');
  if(id==='two')return wrap(head(title,t('Choose someone you know personally.','直接の知り合いを一人、思い浮かべて。'))+
    `<div class="nw-intro"><b>${t('You','あなた')}</b><i></i><b>?</b><i></i><b>Kevin Bacon</b></div>`);
  if(id==='timeline')return wrap(head(title,t('Off the coast of Tohoku · JST','三陸沖　日本時間'))+
    '<strong>14:46:18.1</strong>'+clock(id,j),'nw-minute');
  if(id==='bot'||id==='human'){
    const both=id==='human';
    const post=(time,who,file,alt)=>`<figure><figcaption><b>14:46:${time}</b> ${who}</figcaption>${picture(file,alt)}</figure>`;
    return wrap(`<div>${post(52,t('First bot tweet','ボットの最初の投稿'),'bot-post.png',t('@zishin3255 · Early earthquake alert, initial estimate M4.3','@zishin3255 緊急地震速報 第1報 M4.3'))}
      ${both?post(56,t('First human tweet','人の最初の投稿'),'human-post.png','@tio259 · おおう地震'):'<span>?</span>'}</div>
      <p>${both?t('4 seconds later','4秒後'):t('March 11, 2011 · Twitter archive','2011年3月11日　Twitterの記録')}</p>${clock(id,j)}`,'nw-minute');
  }
  if(id==='volume')return wrap(head('999,398',t('tweets · March 11, 14:47–15:47 JST','件の投稿　3月11日 14:47–15:47'))+
    picture('tweet-volume.png',t('Tweet volume peaks after the earthquake.','地震直後に投稿数が急増した。')));
  if(id==='neighborhoods')return wrap([['syuu1228',t('Human','人')],['zishin3255',t('Bot','ボット')]].map(([name,type])=>
    `<figure>${picture(name+'.png','@'+name)}<figcaption>${type} <span>@${name}</span></figcaption></figure>`).join(''));
  if(id==='nodes')return wrap(head(title,t('Node = account　 /　 Edge = @mention','ノード（点）はアカウント、エッジ（線）はメンション。'))+
    `<div class="nw-isolates"><b>@zishin3255</b><b>@tio259</b></div><p>${t('Neither tweet names the other account.','どちらの投稿にも、相手の名前はない。')}</p>`);
  if(id==='mention')return wrap(`<div>${head(title,t('Fictional example','架空の投稿'))}
    <blockquote>Aki<br><b>@Ren @Yui</b> ${t('Are you OK?','大丈夫？')}</blockquote>
    ${table(['Source','Target'],posts[0].slice(1).map(i=>[accounts[0][0],accounts[i][0]]))}</div>${example(id,j)}`);
  if(id==='tables')return wrap(`<div>${head(title)}
    <div class="nw-data">${table(['Id','Label'],accounts.map(([name],i)=>[i,name]))}${table(['Source','Target','Weight'],mentions,true)}</div>
    <p>${t('5 posts · 6 mentions · 5 arrows','投稿5件　メンション6回　矢印5本')}</p></div>
    <div class="nw-result">${example(id,j)}<output aria-live="polite"></output></div>`);
  if(id==='degree'||id==='bridge')return wrap(head(title,id==='degree'?t('Circle area counts distinct senders. Line width counts mentions.','円の面積は呼びかけた人数、線の太さはメンションの回数。'):t('Trace both shortest paths from Aki to Sora.','AkiからSoraへの最短経路を2本たどろう。'))+
    example(id,j)+(id==='bridge'?`<button aria-pressed="false" data-cut>${t('Remove Mio','Mioを外す')}</button>`:
    `<p>${t('Aki · out-degree 2　 /　 Mio · in-degree 2','Aki の出次数 2　 /　 Mio の入次数 2')}</p>`),'nw-metric');
  if(id==='nhk')return wrap(`<div>${head('@NHK_PR',t('March 11, 2011','2011年3月11日'))}
    <strong>13,366</strong><p>${t('in-degree','入次数')}</p></div>${picture('nhk-pr.png',t('Network around NHK_PR','NHK_PRを中心としたネットワーク'))}`);
  if(id==='moriumi')return wrap('<img src="assets/images/week11/moriumi.webp" alt="">'+head('Moriumi’s Corner',t('Network visualization tools','ネットワークを描くツール')));
  if(id==='gephi')return wrap(`<div>${head(title,t('Optional · Try a different layout.','任意のツール　配置を変えてみよう。'))}
    <a target="_blank" rel="noopener" href="${gephi}">${t('Open the example','授業の例を開く')} ↗</a>
    <a download href="data/week12-mentions.gexf">GEXF ↓</a></div>${example(id,j)}`,'nw-lab');
  if(id==='studio')return wrap(`<div class="nw-rule"></div>${head(title,t('Start with a question your midterm left open.','中間発表の図からは答えが分からない問いを一つ。'))}`);
  if(id==='brief'){
    const steps=j?['班で問いを一つ選び、点と線の意味を決める。','実際の3組を描く。ペアがなければ、時系列など別の図を試す。','元の図と並べて仲間に見せる。何が見えた？ 1か所直す。']:['Agree on a question. Define the dots and the lines.','Sketch three real pairs. No pairs? Try a time series or another comparison.','Show both views to a teammate. What can they see now? Revise one thing.'];
    return wrap(head(t('Your midterm,<br>again','中間発表の図を<br>もう一度'))+`<ol>${steps.map((text,i)=>`<li><b>0${i+1}</b>${text}</li>`).join('')}</ol>`);
  }
  if(id==='sketch')return wrap(`<div class="nw-copy">${head(title,t('Undirected pairs, one per line. Up to 12 names.','向きのない線を1行に1組。名前は12個まで。'))}
    <textarea aria-label="${title}" spellcheck="false" rows="4" maxlength="1200">${xml(draft??'AK, Ryunosuke\nRyunosuke, Moriumi\nMoriumi, AK')}</textarea>
    <button data-save>GEXF ↓</button><a target="_blank" rel="noopener" href="https://lite.gephi.org/">Gephi Lite (${t('optional','任意')}) ↗</a></div><div class="nw-draft" aria-live="polite"></div>`,'nw-lab');
  if(id==='homework')return wrap(`<div class="nw-folio"><b>1</b><i></i><b>2</b></div><div>${head(j?'図を1枚、<br>説明を2文。':'One graphic.<br>Two sentences.')}<p>${t('Make your own network or a new view of the group data. Include the source.','班のデータから、各自でネットワーク図か別の視点の図を作る。出典を添える。')}</p><p>${t('What did you ask? What did the graphic reveal?','どんな問いを立てた？　図から何が分かった？')}</p><a href="homework-submit.html?week=12" target="_blank" rel="noopener">${t('Submit your graphic','作品を提出する')} ↗</a></div>`);
  throw new Error('Unknown Week 12 slide: '+id);
}

export function bindWeek12(slide,s,j=false){
  const root=slide.querySelector('.nw');
  if(s.id==='tables'){
    const select=i=>{
      root.querySelectorAll('[data-edge]').forEach(g=>g.classList.toggle('nw-dim',+g.dataset.edge!==i));
      root.querySelectorAll('[data-pair]').forEach(row=>row.classList.toggle('chosen',+row.dataset.pair===i));
      const [a,b,w]=mentions[i];
      root.querySelector('output').textContent=accounts[a][0]+' → '+accounts[b][0]+' × '+w;
    };
    root.querySelectorAll('[data-pair]').forEach((row,i)=>{
      row.onpointerenter=row.onfocus=row.onclick=()=>select(i);
    });
  }
  if(s.id==='bridge'){
    const button=root.querySelector('[data-cut]');
    button.onclick=()=>{
      const cut=root.classList.toggle('nw-cut');
      button.setAttribute('aria-pressed',cut);
      button.textContent=cut?(j?'Mioを戻す':'Restore Mio'):(j?'Mioを外す':'Remove Mio');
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
