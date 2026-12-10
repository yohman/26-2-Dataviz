const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('Week 11 home links the illustrated cholera feature to the Week 11 agenda', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /class="cholera-splash" href="agenda.html#week-11"/);
  assert.match(html, /data-this-week href="agenda.html#week-11"/);
  assert.match(html, /Maps and Spatial Thinking/);
  assert.match(html, /A Court for King Cholera/);
  assert.match(html, /src="assets\/images\/week11\/cholera-1852\.webp"/);
  assert.ok(fs.statSync('assets/images/week11/cholera-1852.webp').size > 0);
  assert.match(fs.readFileSync('assets/i18n.js', 'utf8'), /'Open Week 11 →': '第11週を開く →'/);
});
