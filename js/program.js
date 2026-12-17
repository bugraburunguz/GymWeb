/* BURUNGUZ GYM — program verisi data/program.md'den okunur ve gün seçiciye çizilir.
   Tarayıcıda global `GymProgram`, Node'da module.exports (testler için). */
(function (root) {
  'use strict';

  const FIELDS = [
    'Hareket adı', 'Hedef', 'Set sayısı', 'Tekrar sayısı / süre', 'Dinlenme', 'Yoğunluk',
    'Ekipman', 'Kurulum', 'Yapılışı', 'Dikkat edilmesi gerekenler', 'Progression', 'Regression', 'Alternatif'
  ];

  const SCHEDULE = [
    { key: 'pzt', short: 'Pzt', name: 'Pazartesi', code: 'A', title: 'Alt vücut kuvvet + power', status: 'Garanti', dur: '~75 dk',
      notes: ['Önce 5 dk bisiklet, sonra prehab.'],
      blocks: [
        { t: 'Isınma + prehab', ids: ['P1', 'P2', 'P5'] },
        { t: 'Power', ids: ['A1', 'A2'] },
        { t: 'Kuvvet', ids: ['A3', 'A4', 'A5', 'A6'] },
        { t: 'Alt bacak', ids: ['A7', 'A8'] },
        { t: 'Core', ids: ['A9', 'A10'] }
      ] },
    { key: 'sal', short: 'Sal', name: 'Salı', code: 'K', title: 'Karate', status: 'Karate ya da alternatif', dur: '+10 dk ev',
      notes: ['Karate varsa: öncesinde ya da akşam evde 10 dk mobilite.', 'Karate yoksa: aşağıdaki alternatif seans (~50 dk). Ağır bacak, plyo, interval ekleme; dün A, yarın B var.'],
      blocks: [
        { t: 'Evde mobilite (10 dk)', ids: ['M1', 'M7'] },
        { t: 'Karate yoksa', ids: ['K1', 'D1'], note: 'K1 15 dk + D1 bisiklet Zone 2 25-30 dk.' }
      ] },
    { key: 'car', short: 'Çar', name: 'Çarşamba', code: 'B', title: 'Üst vücut — çekiş öncelikli', status: 'Garanti', dur: '~80 dk',
      notes: ['Önce 5 dk bisiklet, sonra prehab.', 'Çekiş setleri itiş setlerinin ~1,5-2 katı.'],
      blocks: [
        { t: 'Isınma + prehab', ids: ['P1', 'P3', 'P4', 'P6'] },
        { t: 'Çekiş', ids: ['B1', 'B2', 'B3'] },
        { t: 'İtiş', ids: ['B4', 'B5'] },
        { t: 'Kol (hafif)', ids: ['B9'], note: 'Hafif hammer curl; dirsek kuralları geçerli, failure yok.' },
        { t: 'Core', ids: ['B6'] },
        { t: 'Grip', ids: ['B7', 'B8'] },
        { t: 'Koşu', ids: ['D3'], note: 'Bulunduğun yürü-koş aşamasının tamamı (koşu bandı ya da park).' }
      ] },
    { key: 'per', short: 'Per', name: 'Perşembe', code: 'K', title: 'Karate', status: 'Karate ya da alternatif', dur: '+10 dk ev',
      notes: ['Karate varsa: öncesinde ya da akşam evde 10 dk mobilite.', 'Karate yoksa: aşağıdaki alternatif seans (~50 dk). Ağır bacak, plyo, interval ekleme; yarın C var.'],
      blocks: [
        { t: 'Evde mobilite (10 dk)', ids: ['M2', 'M5'] },
        { t: 'Karate yoksa', ids: ['K1', 'D1'], note: 'K1 15 dk + D1 bisiklet Zone 2 25-30 dk.' }
      ] },
    { key: 'cum', short: 'Cum', name: 'Cuma', code: 'C', title: 'Tüm vücut + rotasyon + OPM', status: 'Garanti', dur: '~75 dk',
      notes: ['Perşembe karate olduğu için alt vücut A gününden hafif (RIR 2-3).', 'Bu hafta sadece 3 gün gidebildiysen sonuna 20 dk bisiklet Zone 2 (D1) ekle.'],
      blocks: [
        { t: 'Isınma + prehab', ids: ['P2', 'P4', 'P5', 'OPM1'] },
        { t: 'Rotasyonel güç', ids: ['C1'] },
        { t: 'Alt vücut', ids: ['C2', 'C3'] },
        { t: 'Üst vücut', ids: ['C4', 'C5'] },
        { t: 'Grip', ids: ['C6'] },
        { t: 'Core', ids: ['C7', 'C8'] }
      ] },
    { key: 'cmt', short: 'Cmt', name: 'Cumartesi', code: 'D', title: 'Kondisyon + alt vücut mobilite', status: 'Opsiyonel', dur: '~70 dk',
      notes: ['Ayda bir Cumartesi (Blok 2-3) One Punch Man denemesi bu günün yerine geçer.'],
      blocks: [
        { t: 'Koşu ısınması', ids: ['D4', 'D5'] },
        { t: 'Koşu', ids: ['D3'], note: 'Blok 1-2: yürü-koş aşaman. Blok 3: 4×4 koşuda (D2).' },
        { t: 'Kondisyon', ids: ['D1', 'D2'], note: 'Blok 1: D1 ile toplam 40 dk\'ya tamamla. Blok 2: D2 4×4 bisiklette.' },
        { t: 'Park (opsiyonel)', ids: ['D6'] },
        { t: 'Mobilite seansı (25-30 dk)', ids: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'] }
      ] },
    { key: 'paz', short: 'Paz', name: 'Pazar', code: 'E', title: 'Üst vücut hipertrofi', status: 'Opsiyonel', dur: '~45 dk',
      notes: ['Hafta yorucu geçtiyse atla: dinlenme ya da Maçka\'da hafif yürüyüş.'],
      blocks: [
        { t: 'Isınma + prehab', ids: ['P3', 'P6'] },
        { t: 'Hipertrofi', ids: ['E1', 'E2', 'E3', 'E4', 'E5'] },
        { t: 'Blok 3', ids: ['D7'], note: 'Blok 3\'te E yerine: D7 raunt simülasyonu + Zone 2 uzun koşu.' }
      ] }
  ];

  // ---------- Markdown (küçük alt küme) ----------
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  const LIST_RE = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
  const indentOf = l => l.match(/^\s*/)[0].length;
  const isBlank = l => /^\s*$/.test(l);
  function dedent(lines, n) {
    return lines.map(l => (isBlank(l) ? '' : l.slice(Math.min(n, indentOf(l)))));
  }

  function renderTable(rows) {
    const cells = r => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    const head = cells(rows[0]);
    const body = rows.slice(2).map(cells);
    let h = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + head.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>';
    body.forEach(r => {
      h += '<tr>' + r.map((c, i) => '<td data-label="' + esc(head[i] || '') + '">' + inline(c) + '</td>').join('') + '</tr>';
    });
    return h + '</tbody></table></div>';
  }

  function renderList(lines) {
    const base = indentOf(lines[0]);
    const ordered = /\d+\./.test(lines[0].match(LIST_RE)[2]);
    const items = [];
    lines.forEach(l => {
      const m = l.match(LIST_RE);
      if (m && m[1].length === base) items.push({ text: m[3], sub: [] });
      else if (items.length) items[items.length - 1].sub.push(l);
    });
    const tag = ordered ? 'ol' : 'ul';
    return '<' + tag + '>' + items.map(it => {
      const sub = it.sub.some(l => !isBlank(l)) ? renderMarkdown(dedent(it.sub, base + 2).join('\n')) : '';
      return '<li>' + inline(it.text) + sub + '</li>';
    }).join('') + '</' + tag + '>';
  }

  function renderMarkdown(md) {
    const lines = md.replace(/\r/g, '').split('\n');
    let out = '';
    let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (isBlank(l)) { i++; continue; }
      let m;
      if ((m = l.match(/^(#{2,6})\s+(.*)$/))) {
        const lvl = Math.min(6, m[1].length + 1);
        out += '<h' + lvl + '>' + inline(m[2]) + '</h' + lvl + '>';
        i++; continue;
      }
      if (/^\s*\|/.test(l)) {
        const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
        out += renderTable(rows);
        continue;
      }
      if (LIST_RE.test(l)) {
        const base = indentOf(l);
        const block = [];
        while (i < lines.length) {
          const cur = lines[i];
          if (isBlank(cur)) {
            const next = lines[i + 1];
            if (next !== undefined && !isBlank(next) && indentOf(next) > base) { block.push(cur); i++; continue; }
            if (next !== undefined && LIST_RE.test(next) && indentOf(next) === base) { i++; continue; }
            break;
          }
          if (indentOf(cur) > base || (LIST_RE.test(cur) && indentOf(cur) === base)) { block.push(cur); i++; continue; }
          break;
        }
        out += renderList(block);
        continue;
      }
      if (/^>/.test(l)) {
        const q = [];
        while (i < lines.length && /^>/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
        out += '<div class="callout">' + renderMarkdown(q.join('\n')) + '</div>';
        continue;
      }
      if (/^-{3,}\s*$/.test(l)) { out += '<hr>'; i++; continue; }
      const p = [];
      while (i < lines.length && !isBlank(lines[i]) && !/^(#{2,6}\s|\s*\||>|-{3,}\s*$)/.test(lines[i]) && !LIST_RE.test(lines[i])) p.push(lines[i++].trim());
      out += '<p>' + inline(p.join(' ')) + '</p>';
    }
    return out;
  }

  // ---------- Program ayrıştırma ----------
  const EX_HEAD = /^###\s+([A-Z]+\d+)\.\s+(.*)$/;

  function parseExercise(id, title, body) {
    const fields = {};
    let cur = null;
    body.forEach(l => {
      const m = l.match(/^- \*\*(.+?):\*\*\s?(.*)$/);
      if (m && FIELDS.indexOf(m[1]) !== -1) { cur = m[1]; fields[cur] = [m[2]]; }
      else if (cur) fields[cur].push(l);
    });
    Object.keys(fields).forEach(k => {
      const [first, ...rest] = fields[k];
      fields[k] = (first + '\n' + dedent(rest, 2).join('\n')).trim();
    });
    return { id, title, fields };
  }

  function parseProgram(md) {
    const lines = md.replace(/\r/g, '').split('\n');
    const exercises = {};
    const sections = {};
    let sec = null;
    let ex = null;
    const closeEx = () => { if (ex) { exercises[ex.id] = parseExercise(ex.id, ex.title, ex.body); ex = null; } };
    lines.forEach(l => {
      let m;
      if ((m = l.match(/^##\s+(\d+)\.\s+(.*)$/))) {
        closeEx();
        sec = { num: m[1], title: m[2], lines: [] };
        sections[m[1]] = sec;
        return;
      }
      if ((m = l.match(EX_HEAD))) {
        closeEx();
        ex = { id: m[1], title: m[2], body: [] };
      } else if (ex && (/^#{2,3}\s/.test(l) || /^---\s*$/.test(l))) {
        closeEx();
      } else if (ex) {
        ex.body.push(l);
      }
      if (sec) sec.lines.push(l);
    });
    closeEx();
    return { exercises, sections };
  }

  // ---------- Çizim (tarayıcı) ----------
  function plain(s) {
    return s.split('\n')[0].replace(/\*\*|`|\*/g, '').trim();
  }

  function doneKey(id) {
    const d = new Date();
    const day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return 'gym:done:' + day + ':' + id;
  }
  function getDone(id) { try { return localStorage.getItem(doneKey(id)) === '1'; } catch (e) { return false; } }
  function setDone(id, v) { try { v ? localStorage.setItem(doneKey(id), '1') : localStorage.removeItem(doneKey(id)); } catch (e) { /* depolama yoksa sorun değil */ } }

  function exerciseCard(ex, withDone) {
    const f = ex.fields;
    const meta = [plain(f['Set sayısı']) + ' set', plain(f['Tekrar sayısı / süre']), plain(f['Dinlenme'])]
      .filter(x => x && x !== '—' && x !== '— set');
    const done = withDone && getDone(ex.id);
    let body = '<dl class="fields">';
    FIELDS.slice(1).forEach(k => {
      body += '<div class="field' + (/(Kurulum|Yapılışı|Dikkat)/.test(k) ? ' wide' : '') + '"><dt>' + esc(k) + '</dt><dd>' + renderMarkdown(f[k] || '') + '</dd></div>';
    });
    body += '</dl>';
    return '<article class="ex-card' + (done ? ' is-done' : '') + '" data-id="' + ex.id + '">' +
      (withDone ? '<button type="button" class="done-btn" aria-pressed="' + done + '" aria-label="' + esc(ex.title) + ' yapıldı olarak işaretle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>' : '') +
      '<details><summary><span class="ex-id">' + ex.id + '</span><span class="ex-main"><span class="ex-title">' + inline(ex.title) + '</span>' +
      '<span class="ex-en">' + esc(plain(f['Hareket adı'] || '')) + '</span>' +
      '<span class="ex-meta">' + meta.map(m => '<span>' + esc(m) + '</span>').join('') + '</span>' +
      '<span class="ex-rir">' + esc(plain(f['Yoğunluk'] || '')) + '</span></span>' +
      '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>' +
      '<div class="ex-body">' + body + '</div></details></article>';
  }

  function sectionHtml(prog, num, opts) {
    const s = prog.sections[num];
    if (!s) return '';
    const lines = s.lines.slice(1);
    // egzersiz bloklarını kartla değiştir, ### alt başlıkları isteğe bağlı açılır kapanır yap
    const parts = [];
    let buf = [];
    let sub = null;
    const flush = () => {
      if (!buf.length) return;
      const html = renderMarkdown(buf.join('\n'));
      parts.push(sub && opts && opts.collapse ? '<details class="sub"><summary>' + inline(sub) + '</summary><div class="sub-body">' + html + '</div></details>' : (sub ? '<h3>' + inline(sub) + '</h3>' : '') + html);
      buf = []; sub = null;
    };
    let skipEx = false;
    lines.forEach(l => {
      let m;
      if ((m = l.match(EX_HEAD))) { flush(); parts.push(exerciseCard(prog.exercises[m[1]], false)); skipEx = true; return; }
      if (skipEx && !/^#{2,3}\s/.test(l) && !/^---\s*$/.test(l)) return;
      skipEx = false;
      if ((m = l.match(/^###\s+(.*)$/))) { flush(); sub = m[1]; return; }
      if (/^---\s*$/.test(l)) return;
      buf.push(l);
    });
    flush();
    return parts.join('');
  }

  function renderDay(prog, day) {
    let h = '<div class="day-head"><div><p class="eyebrow"><i class="sq"></i>' + esc(day.name) + ' · ' + esc(day.status) + '</p>' +
      '<h2 class="h2">' + (day.code !== 'K' ? '<span class="neon">' + day.code + '</span> — ' : '') + esc(day.title) + '</h2></div>' +
      '<span class="chip chip-volt">' + esc(day.dur) + '</span></div>';
    if (day.notes.length) h += '<ul class="day-notes">' + day.notes.map(n => '<li>' + inline(n) + '</li>').join('') + '</ul>';
    day.blocks.forEach(b => {
      h += '<section class="blk"><h3 class="blk-t">' + esc(b.t) + '</h3>';
      if (b.note) h += '<p class="blk-note">' + inline(b.note) + '</p>';
      h += b.ids.map(id => exerciseCard(prog.exercises[id], true)).join('') + '</section>';
    });
    h += '<div class="callout daily"><strong>Her gün:</strong> 55 dk yürüyüş · boyun/duruş bloğu (5 dk, Kurallar) · ağrı/uyku notu (Plan → 8.7).</div>';
    return h;
  }

  function mount() {
    const tabs = document.getElementById('day-tabs');
    const panel = document.getElementById('day-panel');
    if (!tabs || !panel) return;
    const todayKey = SCHEDULE[(new Date().getDay() + 6) % 7].key;

    tabs.innerHTML = SCHEDULE.map(d =>
      '<button type="button" role="tab" class="day-tab" id="tab-' + d.key + '" data-key="' + d.key + '" aria-controls="day-panel" aria-selected="false">' +
      '<span class="dt-s">' + d.short + '</span><span class="dt-c">' + (d.code === 'K' ? 'KRT' : d.code) + '</span>' +
      (d.key === todayKey ? '<span class="dt-today">bugün</span>' : '') + '</button>').join('');

    fetch('data/program.md').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(md => {
      const prog = parseProgram(md);
      const select = key => {
        const day = SCHEDULE.find(d => d.key === key) || SCHEDULE[0];
        tabs.querySelectorAll('.day-tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.key === day.key)));
        panel.setAttribute('aria-labelledby', 'tab-' + day.key);
        panel.innerHTML = renderDay(prog, day);
        try { history.replaceState(null, '', '#' + day.key); } catch (e) { /* yok say */ }
      };
      tabs.addEventListener('click', e => { const b = e.target.closest('.day-tab'); if (b) select(b.dataset.key); });
      tabs.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const all = [...tabs.querySelectorAll('.day-tab')];
        const idx = all.findIndex(b => b.getAttribute('aria-selected') === 'true');
        const next = all[(idx + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
        select(next.dataset.key); next.focus();
      });
      panel.addEventListener('click', e => {
        const b = e.target.closest('.done-btn');
        if (!b) return;
        const card = b.closest('.ex-card');
        const v = !card.classList.contains('is-done');
        card.classList.toggle('is-done', v);
        b.setAttribute('aria-pressed', String(v));
        setDone(card.dataset.id, v);
      });
      const fromHash = () => location.hash.slice(1);
      window.addEventListener('hashchange', () => { if (SCHEDULE.some(d => d.key === fromHash())) select(fromHash()); });
      select(SCHEDULE.some(d => d.key === fromHash()) ? fromHash() : todayKey);

      const fill = (id, num, opts) => { const el = document.getElementById(id); if (el) el.innerHTML = sectionHtml(prog, num, opts); };
      fill('kurallar-body', '0');
      fill('plan-body', '8', { collapse: true });
      fill('opm-body', '9');
      fill('kaynak-body', '10');
    }).catch(() => {
      panel.innerHTML = '<div class="callout"><p>Program yüklenemedi. Sayfayı bir sunucu üzerinden aç (ör. GitHub Pages); dosyayı doğrudan açınca <code>data/program.md</code> okunamaz.</p></div>';
    });
  }

  const api = { FIELDS, SCHEDULE, parseProgram, renderMarkdown, sectionHtml, mount };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.GymProgram = api; document.addEventListener('DOMContentLoaded', mount); }
})(typeof window !== 'undefined' ? window : globalThis);
