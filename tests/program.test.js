// node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const md = fs.readFileSync(path.join(root, 'data', 'program.md'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const { parseProgram, SCHEDULE, FIELDS, renderMarkdown } = require('../js/program.js');

test('program.md: 53 hareket, her biri 13 alanın tamamıyla', () => {
  const p = parseProgram(md);
  const ids = Object.keys(p.exercises);
  assert.strictEqual(ids.length, 54);
  assert.strictEqual(FIELDS.length, 13);
  for (const id of ids) {
    for (const f of FIELDS) {
      assert.ok(p.exercises[id].fields[f], `${id} alan eksik: ${f}`);
    }
  }
});

test('haftalık plan: 7 gün, referans verilen her hareket var', () => {
  const p = parseProgram(md);
  assert.deepStrictEqual(SCHEDULE.map(d => d.key), ['pzt', 'sal', 'car', 'per', 'cum', 'cmt', 'paz']);
  for (const day of SCHEDULE) {
    for (const block of day.blocks) {
      for (const id of block.ids) assert.ok(p.exercises[id], `${day.key}: ${id} yok`);
    }
  }
});

test('karate günleri: karate yoksa alternatif seans (K1 + bisiklet Zone 2)', () => {
  for (const key of ['sal', 'per']) {
    const day = SCHEDULE.find(d => d.key === key);
    const alt = day.blocks.find(b => /karate yoksa/i.test(b.t));
    assert.ok(alt, `${key}: alternatif blok yok`);
    assert.ok(alt.ids.includes('K1') && alt.ids.includes('D1'), `${key}: K1 ve D1 olmalı`);
  }
});

test('program.md: tanışma haftası ve "public sayfaya eklenmedi" notu yok', () => {
  assert.doesNotMatch(md, /tanışma/i);
  assert.doesNotMatch(md, /public `index\.html` sayfasına eklenmedi/);
});

test('bölümler: kurallar, plan, OPM, kaynaklar parse ediliyor', () => {
  const p = parseProgram(md);
  for (const n of ['0', '8', '9', '10']) assert.ok(p.sections[n], `§${n} yok`);
});

test('mini markdown: tablo, liste, kalın, link', () => {
  const out = renderMarkdown('| a | b |\n|---|---|\n| **x** | [l](https://e.com) |\n\n- bir\n- iki');
  assert.match(out, /<table/);
  assert.match(out, /<strong>x<\/strong>/);
  assert.match(out, /<a href="https:\/\/e\.com"/);
  assert.match(out, /<li>bir<\/li>/);
});

test('index.html: gün seçici, diyet, takviye; eski bölümler kaldırıldı', () => {
  assert.match(html, /id="day-tabs"/);
  assert.match(html, /id="diyet"/);
  assert.match(html, /id="takviye"/);
  assert.match(html, /2000-2200|2000–2200/);
  assert.doesNotMatch(html, /id="ev"/);
  assert.doesNotMatch(html, /Aya'nın/);
  assert.match(html, /js\/program\.js/);
});

test('public sayfa: teşhis ayrıntısı yok (nötr ifade)', () => {
  const re = /ulnar|kubital|cubital|skolyoz|MR:|impingement|düzleşme|nöropati/i;
  assert.doesNotMatch(md, re);
  assert.doesNotMatch(html, re);
});

test('.nojekyll var (program.md ham hâliyle yayınlansın)', () => {
  assert.ok(fs.existsSync(path.join(root, '.nojekyll')));
});
