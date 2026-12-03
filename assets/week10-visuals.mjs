const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function renderWeek10(s,{ja=false}={}){
  const tr=(value)=>value?.[ja?'ja':'en'];
  const title=esc(tr(s.title));
  if(s.kind==='midterm-cover')return `<section class="w10-cover">
    <div><p><time datetime="2026-12-04">${esc(tr(s.date))}</time></p><h1>${title}</h1></div>
    <p class="w10-count"><strong>${esc(s.count)}</strong><span>${esc(tr(s.unit))}</span></p>
  </section>`;
  if(s.kind==='midterm-agenda')return `<section class="w10-agenda">
    <h1>${title}</h1>
    <div class="w10-timeline" aria-hidden="true">${s.schedule.map(row=>`<span style="--minutes:${Number(row.minutes)}"></span>`).join('')}</div>
    <ol>${s.schedule.map(row=>`<li><time>${esc(row.time)}</time><span>${esc(tr(row.label))}</span></li>`).join('')}</ol>
  </section>`;
  return `<section class="w10-brief">
    <div class="w10-brief-time"><p class="w10-count"><strong>${esc(s.count)}</strong><span>${esc(tr(s.unit))}</span></p>${s.time?`<time>${esc(s.time)}</time>`:''}</div>
    <div><h1>${title}</h1><ol>${tr(s.steps).map(item=>`<li>${esc(item)}</li>`).join('')}</ol></div>
  </section>`;
}
