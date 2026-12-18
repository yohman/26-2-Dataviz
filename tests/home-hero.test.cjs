const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('Week 12 home links the 3.11 network and assignment to the Week 12 agenda', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /class="network-splash" href="agenda.html#week-12"/);
  assert.match(html, /data-this-week href="agenda.html#week-12"/);
  assert.match(html, /Network Visualization/);
  assert.match(html, /The 3\.11 Twitter Chronicles/);
  const image = 'assets/images/week12/tag-network.png';
  assert.ok(html.includes('src="' + image + '"'));
  assert.ok(fs.statSync(image).size > 0);
  const translations = fs.readFileSync('assets/i18n.js', 'utf8');
  assert.match(translations, /'Open Week 12 →': '第12週を開く →'/);
  assert.match(translations, /'Network Visualization': 'ネットワークの可視化'/);
});
