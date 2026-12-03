const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// 1900-plate colors sampled from the course's Library of Congress scans.
const ink={red:'#c53147',gold:'#e5b10f',blue:'#6276ab',green:'#5c7464',black:'#393629'};
const wash=`<defs><filter id="w10-ink-wash" x="-6%" y="-8%" width="112%" height="116%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency=".095 .13" numOctaves="3" seed="14" result="grain"/>
  <feDisplacementMap in="SourceGraphic" in2="grain" scale="4" xChannelSelector="R" yChannelSelector="G" result="edge"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 .27  0 0 0 0 .19  0 0 0 0 .12  .55 0 0 0 -.18" result="stipple"/>
  <feComposite in="stipple" in2="edge" operator="in" result="paperGrain"/>
  <feBlend in="edge" in2="paperGrain" mode="multiply"/>
</filter></defs>`;
const point=([x,y])=>`${x.toFixed(2)} ${y.toFixed(2)}`;
const polygon=(pairs)=>pairs.map(point).join(' ');
const svg=(className,w,h,body)=>`<svg class="${className}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${wash}${body}</svg>`;
const tinted=(color,shade)=>shade?color:({[ink.red]:'#d04557',[ink.gold]:'#edbe2e'})[color];

function groupFans(total){
  const half=total/2,cx=335,cy=365,radius=330;
  // Each wedge has equal angle and area: exactly one group.
  const ringPoint=a=>[cx+radius*Math.cos(a),cy+radius*Math.sin(a)];
  const wedge=(a,b)=>{
    const edge=Array.from({length:8},(_,i)=>ringPoint(a+(b-a)*i/7));
    return `M${cx} ${cy}L${edge.map(point).join('L')}Z`;
  };
  const marks=[[-2.72,ink.red],[.42,ink.gold]].map(([start,color],block)=>Array.from({length:half},(_,i)=>{
    const step=2.30/half;
    return `<path data-midterm-block="${block+1}" d="${wedge(start+step*i,start+step*(i+1))}" fill="${tinted(color,i%2)}"/>`;
  }).join('')).join('');
  return svg('w10-fans',670,730,`<g filter="url(#w10-ink-wash)" stroke="${ink.black}" stroke-width="1.55" stroke-opacity=".62">${marks}</g>`);
}

export function agendaTrace(schedule){
  const directions=[[1,0],[1,0],[0,1],[-1,0],[0,1]];
  const colors=[ink.gold,ink.red,ink.blue,ink.green,ink.black];
  let a=[154,314];
  return schedule.map(({minutes},i)=>{
    const [dx,dy]=directions[i],b=[a[0]+dx*24*minutes,a[1]+dy*24*minutes];
    const segment={a,b,minutes,color:colors[i],dx,dy};
    a=b;return segment;
  });
}
function foldedAgenda(schedule){
  const segments=agendaTrace(schedule);
  const bands=segments.map(({a,b,minutes,color,dx,dy},i)=>{
    const normal=[-dy,dx],offset=(p,r)=>[p[0]+normal[0]*r,p[1]+normal[1]*r];
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const corners=[offset(a,14),offset(mid,13.6+(i%2)*1.1),offset(b,14),offset(b,-14),offset(mid,-13.1-(i%2)*1.5),offset(a,-14)];
    return `<polygon data-agenda-minutes="${minutes}" points="${polygon(corners)}" fill="${color}"/>`;
  }).join('');
  const cues=segments.slice(0,4).map(({a,b,dx,dy},i)=>{
    const t=i===2?.55:.65,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
    return `<path d="M${x-7*dx-7*dy} ${y-7*dy+7*dx}L${x} ${y}L${x-7*dx+7*dy} ${y-7*dy-7*dx}"/>`;
  }).join('');
  return svg('w10-folded-chart',1600,900,`<g filter="url(#w10-ink-wash)" stroke="${ink.black}" stroke-width="1.6" stroke-opacity=".78">${bands}</g>
    <g stroke="#f9efdc" stroke-width="2.8" fill="none" opacity=".88">${cues}</g>`);
}

function preparationCoil(minutes){
  const points=Array.from({length:321},(_,i)=>{
    const t=i/320,angle=3.76+t*Math.PI*3.82,r=286-166*t;
    return [310+(r+2.4*Math.sin(i*.17))*Math.cos(angle),320+(r+1.7*Math.cos(i*.2))*Math.sin(angle)];
  });
  // Place elapsed-minute ticks by arc length rather than by angle.
  const lengths=[0];
  points.slice(1).forEach((p,i)=>lengths.push(lengths[i]+Math.hypot(p[0]-points[i][0],p[1]-points[i][1])));
  const ticks=Array.from({length:minutes},(_,i)=>{
    const index=Math.max(1,lengths.findIndex(x=>x>=lengths.at(-1)*((i+1)/minutes))),p=points[index],q=points[index-1];
    const n=Math.hypot(p[0]-q[0],p[1]-q[1]),dx=(p[1]-q[1])/n,dy=(q[0]-p[0])/n;
    return `<path data-prep-minute="${i+1}" d="M${point([p[0]-dx*9,p[1]-dy*9])}L${point([p[0]+dx*17,p[1]+dy*17])}"/>`;
  }).join('');
  const line=`M${points.map(point).join('L')}`;
  return svg('w10-coil',640,640,`<g filter="url(#w10-ink-wash)" fill="none"><path d="${line}" stroke="${ink.black}" stroke-width="16.4"/><path d="${line}" stroke="${ink.red}" stroke-width="14"/><g stroke="${ink.black}" stroke-width="3">${ticks}</g></g>`);
}

const journeyColors=[ink.blue,ink.gold,ink.green,ink.red];
function journeyMarks(){
  const tape=[
    [[15,91],[328,91],[328,114],[15,121]],
    [[325,92],[653,52],[655,75],[328,114]],
    [[652,53],[979,67],[979,95],[654,76]],
    [[977,67],[1306,10],[1312,43],[978,95]],
  ];
  return svg('w10-journey-stroke',1320,138,`<g filter="url(#w10-ink-wash)" stroke="${ink.black}" stroke-width="1.6">${tape.map((p,i)=>`<polygon points="${polygon(p)}" fill="${journeyColors[i]}"/>`).join('')}</g>`);
}

export function renderWeek10(s,{ja=false}={}){
  const tr=(value)=>value?.[ja?'ja':'en'];
  const title=esc(tr(s.title));
  const coverTitle=ja&&tr(s.title)==='中間グループ発表'?'<span>中間</span><span>グループ発表</span>':title;
  if(s.kind==='midterm-cover')return `<section class="w10-cover">
    <div class="w10-cover-copy"><time datetime="2026-12-04">${esc(tr(s.date))}</time><h1 aria-label="${title}">${coverTitle}</h1><p class="w10-cover-count"><strong>${esc(s.count)}</strong> ${esc(tr(s.unit))}</p></div>
    ${groupFans(s.count)}
  </section>`;
  if(s.kind==='midterm-agenda')return `<section class="w10-agenda">
    <h1>${title}</h1>
    ${foldedAgenda(s.schedule)}
    <ol>${s.schedule.map(row=>`<li><span class="w10-clock">${esc(row.time)}</span><strong>${esc(tr(row.label))}</strong></li>`).join('')}</ol>
  </section>`;
  if(s.kind==='midterm-prep')return `<section class="w10-prep">
    <div class="w10-clock-plate">${preparationCoil(s.count)}<p><strong>${esc(s.count)}</strong><span>${esc(tr(s.unit))}</span></p></div>
    <div class="w10-prep-copy"><span class="w10-clock">${esc(s.time)}</span><h1>${title}</h1><ol>${tr(s.steps).map(item=>`<li>${esc(item)}</li>`).join('')}</ol></div>
  </section>`;
  return `<section class="w10-journey">
    <h1>${title}</h1>
    <ol>${tr(s.steps).map((item,i)=>`<li><b aria-hidden="true">0${i+1}</b><span>${esc(item)}</span></li>`).join('')}</ol>
    ${journeyMarks()}
    <p class="w10-talk-time"><strong>${esc(s.count)}</strong> ${esc(tr(s.unit))}<small>${ja?'質疑と交代を含め1班4分':'4 minutes per group, including question and handoff'}</small></p>
  </section>`;
}
