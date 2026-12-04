const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function renderWeek11(slide,{ja=false,preview=false}={}){
  const lang=ja?'ja':'en',t=o=>o?.[lang]||'';
  const title=esc(t(slide.title));
  const img=(alt=title)=>`<img src="${esc(slide.image)}" alt="${alt}" draggable="false">`;
  const guide=section=>`week11-gis-guide.html${preview?'?p':''}#${section}`;
  const mapHref=`data/week11-map-starter.html?lang=${lang}${preview?'&p':''}`;
  const lines=(o,tag='ol')=>`<${tag} class="w11-lines">${(o?.[lang]||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</${tag}>`;
  const act=(href,label,extra='',external=false)=>`<a class="w11-link ${extra}" href="${esc(href)}"${external?' target="_blank" rel="noopener noreferrer"':''}>${esc(label)}</a>`;
  if(slide.kind==='gis-archive')return `<figure class="w11-archive">${img()}<figcaption><span>SOHO</span><strong>${esc(slide.stamp)}</strong></figcaption></figure>`;
  if(slide.kind==='gis-detail')return `<figure class="w11-detail">${img()}${slide.pump?`<div class="w11-pump" aria-hidden="true"></div><figcaption>${title}</figcaption>`:''}</figure>`;
  if(slide.kind==='gis-street')return `<div class="w11-street"><div><h1>${title}</h1><p>${esc(slide.address)}</p><div class="w11-actions">${act(slide.mapHref,'Google Maps','w11-outline',true)}${act(slide.panoHref,ja?'ストリートビュー':'Street View','',true)}</div></div><figure>${img(ja?'復元ポンプの台座にある銘板':'The informational plaque on the base of the replica pump')}<figcaption>Jamzze / Wikimedia Commons · CC BY-SA 4.0</figcaption></figure></div>`;
  if(slide.kind==='gis-layers')return `<div class="w11-layers">${img(ja?'ブロード・ストリート周辺':'Streets around Broad Street')}<div><h1>${title}</h1>${lines(slide.lines,'ul')}</div></div>`;
  if(slide.kind==='gis-bears')return `<figure class="w11-bears"><figcaption>${title}</figcaption>${img()}</figure>`;
  if(slide.kind==='gis-map')return `<div class="w11-map-art"><iframe src="${esc(mapHref)}&amp;embed=1&amp;min=${esc(slide.minimum)}" title="${title}" tabindex="-1" loading="eager"></iframe><div class="w11-map-label"><h1>${title}</h1><p>${esc(t(slide.note))}</p></div></div>`;
  if(slide.kind==='gis-quakes')return `<div class="w11-quakes"><iframe src="data/week11-quake-reference.html?lang=${lang}&amp;mode=${esc(slide.mode)}&amp;slide=1" title="${title}"></iframe></div>`;
  const when=slide.section==='kepler'?'11:00–11:20':slide.section==='maplibre'?'11:20–11:45':'11:45–12:20';
  if(slide.kind==='gis-tool')return `<div class="w11-tool w11-tool-${esc(slide.section)}"><div class="w11-tool-name"><span>${esc(slide.mark)}</span><strong>${esc(slide.tool)}</strong><time>${when}</time></div><div class="w11-tool-task"><h1>${title}</h1>${lines(slide.lines,'ul')}<div class="w11-actions">${act(guide(slide.section),slide.section==='kepler'?(ja?'見本の地図':'Reference maps'):(ja?'操作ガイド':'Open the guide'))}${slide.section==='maplibre'?act(mapHref,ja?'動く地図':'Live map','w11-outline'):act('data/usgs-earthquakes-30-days.csv',ja?'地震データ CSV':'Earthquake CSV','w11-outline').replace('<a ','<a download ')}</div></div></div>`;
  if(slide.kind==='gis-studio')return `<div class="w11-studio"><div class="w11-clock"><strong>35</strong><span>${ja?'分':'minutes'}</span></div><div class="w11-studio-copy"><time>${when}</time><h1>${title}</h1>${lines(slide.lines)}${act(guide('studio'),ja?'グループ制作の手順':'Studio instructions')}</div></div>`;
  if(slide.kind==='gis-homework')return `<div class="w11-homework"><div class="w11-homework-num" aria-hidden="true">1</div><div><p class="w11-act-label">${ja?'宿題・班で1回提出':'HOMEWORK · ONE PER GROUP'}</p><h1>${title}</h1>${lines(slide.lines,'ul')}<time datetime="2026-12-17T23:59:00+09:00">${ja?'12月17日（木）23:59 JST':'Thu, Dec 17 · 23:59 JST'}</time>${act('homework-submit.html?week=11',ja?'宿題を提出':'Submit homework')}</div></div>`;
  return '';
}
