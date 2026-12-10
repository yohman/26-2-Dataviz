const esc = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]);

export function renderWeek11(slide, {ja = false, preview = false} = {}) {
  const lang = ja ? 'ja' : 'en';
  const localize = value => value?.[lang] || '';
  const title = esc(localize(slide.title));
  const image = (alt = title) => `<img src="${esc(slide.image)}" alt="${alt}" draggable="false">`;
  const colab = 'https://colab.research.google.com/github/yohman/26-2-Dataviz/blob/main/data/week11-folium.ipynb';
  const guide = section => `week11-gis-guide.html${preview ? '?p' : ''}#${section}`;
  const map = `data/week11-map-starter.html?lang=${lang}${preview ? '&p' : ''}`;
  const list = (items, className = 'w11-lines') =>
    `<ul class="${className}">${(localize(items) || []).map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
  const link = (href, label, attributes = '') =>
    `<a class="w11-link" href="${esc(href)}"${attributes}>${esc(label)}</a>`;
  const external = ' target="_blank" rel="noopener noreferrer"';

  const credit = source => source
    ? `<a class="w11-image-credit" href="${esc(source.href)}"${external}>${esc(localize(source.label))}</a>`
    : '';

  if (slide.kind === 'gis-full-bleed') return `
    <section class="w11-full-bleed" data-art="${esc(slide.id)}">
      ${image(esc(localize(slide.imageAlt)))}
      <div class="w11-full-bleed-copy">
        <h1>${title}</h1>
        ${slide.topic ? `<p>${esc(localize(slide.topic))}</p>` : ''}
        ${slide.items?.length ? `<ul class="w11-hero-items">${slide.items.map(item => `
          <li><a href="${esc(item.href)}"${external}>
            <strong>${esc(localize(item.label))}</strong>
            <span>${esc(localize(item.detail))}</span>
          </a></li>`).join('')}</ul>` : ''}
      </div>
      ${credit(slide.credit)}
    </section>`;

  if (slide.kind === 'gis-layer-gallery') return `
    <section class="w11-layer-wall" aria-label="${title}">
      <h1>${title}</h1>
      ${slide.tiles.map(tile => `
        <a class="w11-layer-tile" href="${esc(tile.href)}"${external}>
          <img src="${esc(tile.image)}" alt="" draggable="false">
          <span>${esc(localize(tile.label))}</span>
        </a>`).join('')}
      ${credit(slide.credit)}
    </section>`;

  if (slide.kind === 'gis-archive') return `
    <figure class="w11-archive">
      ${image(ja ? '1854年のソーホーを記録したジョン・スノーのコレラ地図' : 'John Snow’s map of the 1854 Soho cholera outbreak')}
      <figcaption><span>SOHO</span><strong>${esc(slide.stamp)}</strong></figcaption>
    </figure>`;

  if (slide.kind === 'gis-detail') return `
    <figure class="w11-detail${slide.fit === 'contain' ? ' w11-detail-contain' : ''}"${slide.credit ? ' data-credited' : ''}>
      ${image(slide.imageAlt ? esc(localize(slide.imageAlt)) : title)}
      ${credit(slide.credit)}
      ${slide.pump ? `<div class="w11-pump" aria-hidden="true"></div><figcaption>${title}</figcaption>` : ''}
    </figure>`;

  if (slide.kind === 'gis-street') return `
    <div class="w11-street">
      <div class="w11-street-copy">
        <h1>${title}</h1><p>${esc(slide.address)}</p>
        <div class="w11-actions">
          ${link(slide.panoHref, ja ? 'ストリートビュー' : 'Street View', external)}
          ${link(slide.mapHref, 'Google Maps', external)}
        </div>
      </div>
      <figure>
        ${image(ja ? '復元ポンプの台座にある銘板' : 'The informational plaque on the base of the replica pump')}
        <figcaption>Jamzze / Wikimedia Commons · CC BY-SA 4.0</figcaption>
      </figure>
    </div>`;

  if (slide.kind === 'gis-layers') return `
    <div class="w11-layers">
      ${image(ja ? 'ブロード・ストリート周辺' : 'Streets around Broad Street')}
      <div class="w11-layers-copy"><h1>${title}</h1>${list(slide.lines, 'w11-layer-list')}</div>
    </div>`;

  if (slide.kind === 'gis-snow-overlay') return `
    <div class="w11-map-art">
      <iframe src="data/week11-snow-overlay.html?lang=${lang}" title="${title}"></iframe>
    </div>`;

  if (slide.kind === 'gis-guest') {
    const caption = `<h1>${title}</h1><p>${esc(localize(slide.topic))}</p>`;
    if (slide.image) return `
      <figure class="w11-guest-photo" data-guest="${esc(slide.id)}">
        ${image(esc(localize(slide.imageAlt)))}
        <figcaption>${caption}</figcaption>
      </figure>`;
    return `<div class="w11-brief w11-guest w11-guest-${esc(slide.accent)}">${caption}</div>`;
  }

  if (slide.kind === 'gis-bears') return `
    <figure class="w11-bears">
      ${image(ja ? '東京都で報告されたクマの目撃情報を比較する学生作品' : 'Student maps comparing reported bear sightings around Tokyo')}
      <figcaption>${title}</figcaption>
    </figure>`;

  if (slide.kind === 'gis-map') return `
    <div class="w11-map-art">
      <iframe src="${esc(map)}&amp;embed=1&amp;min=${esc(slide.minimum)}" title="${title}"></iframe>
      <div class="w11-map-label"><h1>${title}</h1><p>${esc(localize(slide.note))}</p></div>
    </div>`;

  if (slide.kind === 'gis-quakes') return `
    <div class="w11-quakes">
      <iframe src="data/week11-quake-reference.html?lang=${lang}&amp;mode=${esc(slide.mode)}&amp;slide=1&amp;v=usgs-20261210-2216" title="${title}"></iframe>
    </div>`;

  if (slide.kind === 'gis-tool') {
    const kepler = slide.section === 'kepler';
    return `
      <div class="w11-brief w11-brief-${esc(slide.section)}">
        <p class="w11-context"><span>${esc(slide.tool)}</span></p>
        <h1>${title}</h1>
        ${list(slide.lines)}
        <div class="w11-actions">
          ${link(guide(slide.section), kepler ? (ja ? '見本の地図' : 'Reference maps') : (ja ? '操作ガイド' : 'Open the guide'))}
          ${kepler
            ? link('data/usgs-earthquakes-30-days.csv', ja ? '過去30日のCSV' : '30-day CSV', ' download') +
              link('data/usgs-earthquakes-1-year.csv', ja ? '過去1年のCSV' : '1-year CSV', ' download')
            : link(map, ja ? '動く地図' : 'Live map')}
        </div>
      </div>`;
  }

  if (slide.kind === 'gis-live') {
    const folium = slide.section === 'folium';
    return `
      <div class="w11-live">
        <div class="w11-live-heading">
          <div><h1>${title}</h1><p>${esc(localize(slide.topic))}</p></div>
          <div class="w11-live-actions">
            ${folium ? link(colab, ja ? 'Colabで開く' : 'Open in Colab', external) : ''}
            ${link(guide(slide.section), ja ? '操作ガイド' : 'Open the guide')}
          </div>
        </div>
        <iframe src="${esc(slide.file)}?lang=${lang}" title="${title}"></iframe>
      </div>`;
  }

  if (slide.kind === 'gis-choices') {
    const resourcesHref = href => preview ? href.replace(/#|$/, match => `?p${match}`) : href;
    return `
      <div class="w11-brief w11-choices">
        <h1>${title}</h1>
        <ul class="w11-choice-list">${slide.options.map(option => `
          <li>${option.href
            ? link(option.href, localize(option.label), ' download')
            : `<strong>${esc(localize(option.label))}</strong>`}
            <span>${esc(localize(option.detail))}</span></li>`).join('')}</ul>
        <div class="w11-actions">${slide.links.map(action =>
          link(action.section ? guide(action.section) : resourcesHref(action.href), localize(action.label))).join('')}</div>
      </div>`;
  }

  if (slide.kind === 'gis-studio') return `
    <div class="w11-brief w11-brief-studio">
      <p class="w11-context">${ja ? '個人制作' : 'Individual map'}</p>
      <h1>${title}</h1>
      ${list(slide.lines)}
      <div class="w11-actions">${link(guide('studio'), ja ? '宿題の案内' : 'Homework guide')}</div>
    </div>`;

  if (slide.kind === 'gis-homework') return `
    <div class="w11-brief w11-brief-homework">
      <p class="w11-context">${ja ? '宿題' : 'Homework'}</p>
      <h1>${title}</h1>
      ${list(slide.lines)}
      <div class="w11-actions">
        ${link('homework-submit.html?week=11', ja ? '宿題を提出' : 'Submit homework')}
        <time class="w11-deadline" datetime="2026-12-17T23:59:00+09:00">${ja ? '12月17日（木）23:59 JST' : 'Thu, Dec 17, 23:59 JST'}</time>
      </div>
    </div>`;
  return '';
}
