/* Hotel Pro - app shell, router and screens. */
(function () {
  const api = window.HPApi;
  const S = { content: 'hp_content_v1', saved: 'hp_saved', progress: 'hp_progress', activity: 'hp_activity', queue: 'hp_queue', last: 'hp_last', profile: 'hp_profile' };
  const state = { profile: null, content: null, idx: {}, saved: new Set(), progress: {}, activity: {}, online: navigator.onLine !== false, ready: false };

  const $ = function (s) { return document.querySelector(s); };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function ls(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function setls(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  let toastT;
  function toast(msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 1800);
  }

  /* ---------- icons ---------- */
  const ICONS = {
    chat: '<path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2z"/>',
    next: '<path d="M9 5l7 7-7 7v-4H3v-6h6z"/>',
    bulb: '<path d="M9 21h6v-2H9v2zm3-19a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
    book: '<path d="M6 3h12a2 2 0 0 1 2 2v16l-8-4-8 4V5a2 2 0 0 1 2-2z"/>',
    quiz: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/>',
    back: '<path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    bell: '<path d="M12 2a6 6 0 0 0-6 6v4l-2 4h16l-2-4V8a6 6 0 0 0-6-6zm0 20a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3z"/>',
    restaurant: '<path d="M6 2v9a3 3 0 0 0 6 0V2M9 11v11M17 2c-1.5 2-2 4-2 6s.5 3 2 3 2-1 2-3-.5-4-2-6zm0 9v11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    bar: '<path d="M4 4h16l-8 8zM12 12v7M8 21h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    concierge: '<path d="M3 18h18M12 4a6 6 0 0 0-6 6v8h12V10a6 6 0 0 0-6-6z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    bed: '<path d="M3 18v-8h13a4 4 0 0 1 4 4v4M3 18h18M3 10V7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    beach: '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    tray: '<path d="M3 15h18M5 15a7 7 0 0 1 14 0M12 5v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 7h6M9 11h6" stroke="currentColor" stroke-width="1.6"/>',
    phone: '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    spa: '<path d="M12 21c-5-3-8-6-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4-3 7-8 10z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    car: '<path d="M4 16v-4l2-5h12l2 5v4M4 16h16M7 16v3M17 16v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    sparkle: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    cake: '<path d="M4 21h16v-7H4zM4 14c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2M12 6v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    chef: '<path d="M6 21h12v-6H6zM6 15a4 4 0 1 1 1-7.8A4.5 4.5 0 0 1 12 4a4.5 4.5 0 0 1 5 3.2A4 4 0 1 1 18 15z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    washer: '<rect x="4" y="3" width="16" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="14" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8" cy="7" r="1" fill="currentColor"/>',
    wrench: '<path d="M14 3a5 5 0 0 1 6 6l-3-1-2 2 1 3a5 5 0 0 1-6-6L4 13l-1 5 4 1 8-8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
    gear: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    pencil: '<path d="M4 20h4l10-10-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 5l4 4" stroke="currentColor" stroke-width="1.8"/>',
    user: '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6" fill="none" stroke="currentColor" stroke-width="1.8"/>'
  };
  function icon(name, size) { return '<svg viewBox="0 0 24 24" fill="currentColor" width="' + (size || 20) + '" height="' + (size || 20) + '">' + (ICONS[name] || ICONS.grid) + '</svg>'; }

  /* ---------- small utils ---------- */
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function ar(n) { return String(n); }

  /* ---------- local store ---------- */
  function loadLocal() {
    state.saved = new Set(ls(S.saved, []));
    state.progress = ls(S.progress, {});
    state.activity = ls(S.activity, {});
  }
  function persistLocal() {
    setls(S.saved, Array.from(state.saved));
    setls(S.progress, state.progress);
    setls(S.activity, state.activity);
  }
  let queueT;
  function enqueue(op) {
    const q = ls(S.queue, []);
    q.push(op); setls(S.queue, q);
    clearTimeout(queueT); queueT = setTimeout(flush, 900);
  }
  async function flush() {
    const q = ls(S.queue, []);
    if (!q.length || !state.online || !api.session()) return;
    try { await api.push(q); setls(S.queue, []); }
    catch (e) { console.warn('sync failed', e.message); }
  }

  /* ---------- progress helpers ---------- */
  function key(kind, id) { return kind + ':' + id; }
  function prog(kind, id) { return state.progress[key(kind, id)] || { seen: 0, correct: 0, wrong: 0 }; }
  function bumpSeen(kind, id) {
    const k = key(kind, id); const p = state.progress[k] || { seen: 0, correct: 0, wrong: 0 };
    p.seen += 1; state.progress[k] = p;
    const t = today(); const a = state.activity[t] || { studied: 0, correct: 0, wrong: 0 };
    a.studied += 1; state.activity[t] = a;
    persistLocal();
    enqueue({ table: 'hp_progress', row: { item_kind: kind, item_id: id, seen: p.seen, correct: p.correct, wrong: p.wrong } });
    enqueue({ table: 'hp_daily_activity', row: { day: t, studied: a.studied, correct: a.correct, wrong: a.wrong } });
  }
  function bumpAnswer(kind, id, ok) {
    const k = key(kind, id); const p = state.progress[k] || { seen: 0, correct: 0, wrong: 0 };
    ok ? p.correct += 1 : p.wrong += 1; state.progress[k] = p;
    const t = today(); const a = state.activity[t] || { studied: 0, correct: 0, wrong: 0 };
    ok ? a.correct += 1 : a.wrong += 1; state.activity[t] = a;
    persistLocal();
    enqueue({ table: 'hp_progress', row: { item_kind: kind, item_id: id, seen: p.seen, correct: p.correct, wrong: p.wrong } });
    enqueue({ table: 'hp_daily_activity', row: { day: t, studied: a.studied, correct: a.correct, wrong: a.wrong } });
  }
  function toggleSaved(kind, id) {
    const k = key(kind, id);
    if (state.saved.has(k)) {
      state.saved.delete(k);
      enqueue({ table: 'hp_saved_items', method: 'DELETE', match: { item_kind: kind, item_id: id } });
    } else {
      state.saved.add(k);
      enqueue({ table: 'hp_saved_items', row: { item_kind: kind, item_id: id } });
    }
    persistLocal();
  }

  /* ---------- content index ---------- */
  function mergeSeed(c) {
    const s = window.HP_SEED;
    if (!s || s === c) return c;
    ['sections', 'items', 'questions', 'dialogues', 'lines'].forEach(function (k) {
      const have = {};
      (c[k] || []).forEach(function (r) { have[r.id] = 1; });
      c[k] = c[k] || [];
      (s[k] || []).forEach(function (r) { if (!have[r.id]) c[k].push(r); });
    });
    return c;
  }
  function indexContent(c) {
    c = mergeSeed(c);
    const idx = { dept: {}, sections: {}, items: {}, questions: {}, dialogues: {}, line: {},
      sectionsByDept: {}, itemsBySection: {}, questionsByDept: {}, dialoguesByDept: {}, linesByDialogue: {} };
    (c.departments || []).forEach(function (d) { idx.dept[d.id] = d; });
    (c.sections || []).forEach(function (s) { idx.sections[s.id] = s; (idx.sectionsByDept[s.department_id] = idx.sectionsByDept[s.department_id] || []).push(s); });
    (c.items || []).forEach(function (i) { idx.items[i.id] = i; (idx.itemsBySection[i.section_id] = idx.itemsBySection[i.section_id] || []).push(i); });
    (c.questions || []).forEach(function (q) { idx.questions[q.id] = q; (idx.questionsByDept[q.department_id] = idx.questionsByDept[q.department_id] || []).push(q); });
    (c.dialogues || []).forEach(function (d) { idx.dialogues[d.id] = d; (idx.dialoguesByDept[d.department_id] = idx.dialoguesByDept[d.department_id] || []).push(d); });
    (c.lines || []).forEach(function (l) { idx.line[l.id] = l; (idx.linesByDialogue[l.dialogue_id] = idx.linesByDialogue[l.dialogue_id] || []).push(l); });
    Object.keys(idx.itemsBySection).forEach(function (k) { idx.itemsBySection[k].sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); }); });
    state.idx = idx;
    state.content = c;
  }
  function deptItems(deptId) {
    const secs = state.idx.sectionsByDept[deptId] || [];
    let out = [];
    secs.forEach(function (s) { out = out.concat(state.idx.itemsBySection[s.id] || []); });
    return out;
  }
  function deptTotal(deptId) { return deptItems(deptId).length + (state.idx.questionsByDept[deptId] || []).length; }
  function deptSeen(deptId) {
    let n = 0;
    deptItems(deptId).forEach(function (i) { if (prog('item', i.id).seen > 0) n++; });
    (state.idx.questionsByDept[deptId] || []).forEach(function (q) { if (prog('question', q.id).seen > 0) n++; });
    return n;
  }

  /* ---------- speech ---------- */
  function setPlaying(btn, on) {
    if (!btn || !btn.classList) return;
    if (on) {
      if (btn.classList.contains('playing')) return;
      btn.setAttribute('data-orig', btn.innerHTML);
      btn.classList.add('playing');
      if (!btn.classList.contains('slow')) btn.innerHTML = '<span class="eq"><i></i><i></i><i></i></span>';
    } else {
      const o = btn.getAttribute('data-orig');
      if (o !== null) { btn.innerHTML = o; btn.removeAttribute('data-orig'); }
      btn.classList.remove('playing');
    }
  }

  function speakDevice(text, lang, slow, btn) {
    if (!('speechSynthesis' in window)) { toast('الصوت مش متاح على الجهاز ده'); return; }
    // show the playing state straight away, so a tap always gives a visible answer
    setPlaying(btn, true);
    let done = false;
    const stop = function () { if (done) return; done = true; setPlaying(btn, false); };
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = slow ? 0.4 : 0.85;
      u.pitch = 1;
      const base = String(lang || '').split('-')[0].toLowerCase();
      const v = (synth.getVoices() || []).filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(base) === 0; })[0];
      if (v) u.voice = v;
      u.onstart = function () { setPlaying(btn, true); };
      u.onend = stop;
      u.onerror = function (e) {
        stop();
        const err = (e && e.error) || '';
        if (err && err !== 'interrupted' && err !== 'canceled') toast('الصوت مش شغال على الجهاز ده');
      };
      synth.speak(u);   // stays synchronous: iOS only allows speak() inside the tap gesture
      setTimeout(stop, Math.max(2500, String(text || '').length * 130));
    } catch (e) { stop(); toast('الصوت مش متاح'); }
  }


  /* ---------- recorded voice (packs) ---------- */
  function sha1hex(str) {
    const b = new TextEncoder().encode(str);
    const l = b.length, n = (((l + 8) >> 6) + 1) << 4, w = new Uint32Array(n);
    for (let i = 0; i < l; i++) w[i >> 2] |= b[i] << (24 - 8 * (i & 3));
    w[l >> 2] |= 0x80 << (24 - 8 * (l & 3)); w[n - 1] = l * 8;
    let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
    const x = new Uint32Array(80);
    const rol = function (v, s) { return (v << s) | (v >>> (32 - s)); };
    for (let i = 0; i < n; i += 16) {
      for (let j = 0; j < 80; j++) x[j] = j < 16 ? w[i + j] : rol(x[j - 3] ^ x[j - 8] ^ x[j - 14] ^ x[j - 16], 1);
      let a = h0, bb = h1, c = h2, d = h3, e = h4;
      for (let j = 0; j < 80; j++) {
        const f = j < 20 ? (bb & c) | (~bb & d) : j < 40 ? bb ^ c ^ d : j < 60 ? (bb & c) | (bb & d) | (c & d) : bb ^ c ^ d;
        const k = j < 20 ? 0x5A827999 : j < 40 ? 0x6ED9EBA1 : j < 60 ? 0x8F1BBCDC : 0xCA62C1D6;
        const tmp = (rol(a, 5) + f + e + k + x[j]) | 0;
        e = d; d = c; c = rol(bb, 30); bb = a; a = tmp;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + bb) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4].map(function (v) { return ('00000000' + (v >>> 0).toString(16)).slice(-8); }).join('');
  }

  const AUD = { index: null, blobs: {}, loading: {}, el: null, cur: '', raf: 0, btn: null };
  (function loadIndex() {
    try {
      fetch('audio/audio-index.json?v=42').then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && j.clips) AUD.index = j; }).catch(function () {});
    } catch (e) {}
  })();

  function loadPack(name) {
    if (AUD.blobs[name] || AUD.loading[name]) return;
    AUD.loading[name] = true;
    fetch('audio/' + name + '.b64.txt?v=42').then(function (r) { if (!r.ok) throw new Error('pack'); return r.text(); }).then(function (t) { var bin = atob(t), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: 'audio/mpeg' }); })
      .then(function (b) { AUD.blobs[name] = URL.createObjectURL(b); delete AUD.loading[name]; })
      .catch(function () { delete AUD.loading[name]; });
  }

  /* ---------- coach card: expected guest reply, related phrases, tip (lazy per department) ---------- */
  const COACH = {}, COACHD = {}, cUI = { key: '', tab: 'r', n: 0 };
  function loadCoach(dept) {
    if (!dept || COACHD[dept]) return;
    COACHD[dept] = 'loading';
    fetch('coach/' + dept + '.json?v=42').then(function (r) { if (!r.ok) throw new Error('coach'); return r.json(); })
      .then(function (j) {
        Object.keys(j).forEach(function (k) { COACH[k] = j[k]; });
        COACHD[dept] = 'ok';
        const rt = route();
        if (rt.indexOf('/c/items/') === 0) { render(); }
      }).catch(function () { COACHD[dept] = 'none'; });
  }
  function coachRow(lang, x) {
    const tag = { ru: 'RU', it: 'IT', en: 'EN' }[lang];
    const sl = { ru: 'ru-RU', it: 'it-IT', en: 'en-US' }[lang];
    const t = x[lang], p = x[lang + '_pron'];
    return '<div class="cr"><span class="tag ' + lang + '">' + tag + '</span><div class="cm">' +
      (p ? '<span class="cp">' + esc(p) + '</span>' : '') +
      '<span class="cf' + (p ? '' : ' only') + '">' + esc(t) + '</span></div>' +
      '<button class="icobtn sm" data-a="say" data-t="' + esc(t) + '" data-l="' + sl + '" aria-label="تشغيل">' + icon('play', 13) + '</button>' +
      '<button class="icobtn slow sm" data-a="say" data-t="' + esc(t) + '" data-l="' + sl + '" data-slow="1">بطيء</button></div>';
  }
  function coachBlock(x) {
    return '<p class="cax">' + esc(x.ar) + '</p>' + coachRow('ru', x) + coachRow('it', x) + coachRow('en', x);
  }
  function coachHTML(row, kind, deptId) {
    if (kind !== 'items') return '';
    if (!COACHD[deptId]) loadCoach(deptId);
    const c = COACH[row.id];
    if (!c) return '';
    if (cUI.key !== row.id) { cUI.key = row.id; cUI.tab = 'r'; cUI.n = 0; }
    const tabs = [['r', 'رد الضيف', 'chat'], ['n', 'جمل مرتبطة', 'next'], ['t', 'نصيحة', 'bulb']].map(function (t) {
      return '<button class="ct' + (cUI.tab === t[0] ? ' on' : '') + '" data-a="ctab" data-t="' + t[0] + '">' + icon(t[2], 12) + ' ' + t[1] + '</button>';
    }).join('');
    let body = '';
    if (cUI.tab === 'r') body = coachBlock(c.r);
    else if (cUI.tab === 'n') {
      body = '<div class="cn">' + c.n.map(function (_, i) { return '<button class="cnb' + (cUI.n === i ? ' on' : '') + '" data-a="cn" data-n="' + i + '">' + (i + 1) + '</button>'; }).join('') + '</div>' + coachBlock(c.n[cUI.n] || c.n[0]);
    } else body = '<div class="ctip">' + icon('bulb', 15) + '<p>' + esc(c.t) + '</p></div>';
    return '<div class="coach"><div class="ctabs">' + tabs + '</div>' + body + '</div>';
  }

  function rowTexts(row, out) {
    ['ru', 'it', 'en'].forEach(function (l) { if (row[l]) out.push([l, row[l]]); });
    (row.replies || []).forEach(function (r) { rowTexts(r, out); });
    const c = COACH[row.id];
    if (c) { [c.r].concat(c.n).forEach(function (x) { ['ru', 'it', 'en'].forEach(function (l) { if (x[l]) out.push([l, x[l]]); }); }); }
  }
  function prefetchPacks(r) {
    if (!AUD.index) { setTimeout(function () { if (AUD.index) prefetchPacks(r); }, 1200); return; }
    const p = r.split('/'), I = state.idx || {};
    let list = null, from = parseInt(p[4], 10) || 0, span = 6;
    if (p[1] === 'c' && p[2] === 'items') list = I.itemsBySection[p[3]];
    else if (p[1] === 'c' && p[2] === 'questions') list = I.questionsByDept[p[3]];
    else if (p[1] === 'c' && p[2] === 'lines') { list = I.linesByDialogue[p[3]]; span = 8; }
    if (!list) return;
    const texts = [];
    list.slice(from, from + span).forEach(function (row) { rowTexts(row, texts); });
    texts.forEach(function (x) {
      const ents = AUD.index.clips[x[0] + sha1hex(x[0] + '\u0001' + String(x[1]).trim()).slice(0, 12)];
      if (ents) loadPack(ents[0][0]);
    });
  }

  function stopClip() {
    if (AUD.raf) { cancelAnimationFrame(AUD.raf); AUD.raf = 0; }
    if (AUD.el) { try { AUD.el.pause(); } catch (e) {} }
    if (AUD.btn) { setPlaying(AUD.btn, false); AUD.btn = null; }
  }

  function playClip(text, lang, slow, btn) {
    if (!AUD.index) return false;
    const base = String(lang || '').split('-')[0].toLowerCase();
    if (base !== 'ru' && base !== 'it' && base !== 'en') return false;
    const ents = AUD.index.clips[base + sha1hex(base + '\u0001' + String(text || '').trim()).slice(0, 12)];
    if (!ents) return false;
    let ent = null;
    for (let i = 0; i < ents.length; i++) { if (AUD.blobs[ents[i][0]]) { ent = ents[i]; break; } }
    if (!ent) { loadPack(ents[0][0]); return false; }
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    stopClip();
    if (!AUD.el) AUD.el = new Audio();
    const a = AUD.el, url = AUD.blobs[ent[0]], start = ent[1], end = ent[1] + ent[2];
    const go = function () {
      a.currentTime = start;
      a.muted = false;
      a.playbackRate = slow ? 0.7 : 1;
    };
    AUD.btn = btn; setPlaying(btn, true);
    const fail = function () { stopClip(); toast('تعذر تشغيل الصوت، جرب تاني'); };
    if (AUD.cur !== url) {
      AUD.cur = url; a.muted = true; a.src = url;
      a.addEventListener('loadedmetadata', function once() { a.removeEventListener('loadedmetadata', once); go(); }, false);
      try { a.currentTime = start; } catch (e) {}
    } else { go(); }
    a.onerror = fail;
    a.playbackRate = slow ? 0.7 : 1;
    const pr = a.play();
    if (pr && pr.catch) pr.catch(fail);
    if (AUD.cur === url && a.readyState >= 1) go();
    const tick = function () {
      if (a.paused && a.currentTime < start) { AUD.raf = requestAnimationFrame(tick); return; }
      if (a.currentTime >= end - 0.02 || a.ended) { stopClip(); return; }
      AUD.raf = requestAnimationFrame(tick);
    };
    AUD.raf = requestAnimationFrame(tick);
    return true;
  }

  function speak(text, lang, slow, btn) {
    // recorded voice only: never the robotic device voice
    if (playClip(text, lang, slow, btn)) return;
    const base = String(lang || '').split('-')[0].toLowerCase();
    const ents = AUD.index && AUD.index.clips[base + sha1hex(base + '\u0001' + String(text || '').trim()).slice(0, 12)];
    if (!ents) { toast('التسجيل الصوتي للجملة دي لسه مش جاهز'); return; }
    setPlaying(btn, true);
    let tries = 0;
    (function wait() {
      if (AUD.blobs[ents[0][0]] || ents.some(function (e) { return AUD.blobs[e[0]]; })) { setPlaying(btn, false); if (!playClip(text, lang, slow, btn)) toast('تعذر تشغيل الصوت، جرب تاني'); return; }
      if (++tries > 100) { setPlaying(btn, false); toast('النت بطيء، جرب تاني'); return; }
      loadPack(ents[0][0]); setTimeout(wait, 100);
    })();
  }

  // iOS fills the voice list asynchronously; warm it so the first tap already has a voice
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = function () { try { window.speechSynthesis.getVoices(); } catch (e) {} };
    } catch (e) {}
  }

  /* ---------- components ---------- */
  function langRow(lang, text, pron, kind, id, extra) {
    if (!text) return '';
    const tag = { ru: 'RU', it: 'IT', en: 'EN' }[lang];
    const sayLang = { ru: 'ru-RU', it: 'it-IT', en: 'en-US' }[lang];
    return '<div class="row">' +
      '<span class="tag ' + lang + '">' + tag + '</span>' +
      '<div class="main">' +
      (pron ? '<span class="pron ' + (extra || '') + '">' + esc(pron) + '</span>' : '') +
      '<span class="foreign">' + esc(text) + '</span>' +
      '</div>' +
      '<button class="icobtn" data-a="say" data-t="' + esc(text) + '" data-l="' + sayLang + '">' + icon('play', 15) + '</button>' +
      '<button class="icobtn slow" data-a="say" data-t="' + esc(text) + '" data-l="' + sayLang + '" data-slow="1">بطيء</button>' +
      '</div>';
  }

  function repliesHTML(row) {
    if (!row.replies || !row.replies.length) return '';
    let h = '<div class="reps"><div class="reps-h">الرد المناسب</div>';
    row.replies.forEach(function (r) {
      h += '<div class="rep">' +
        '<div class="rep-top"><span class="who">' + esc(r.role_ar || '') + '</span>' +
        '</div>' +
        langRow('ru', r.ru, r.ru_pron, 'question', row.id) +
        langRow('it', r.it, r.it_pron, 'question', row.id) +
        langRow('en', r.en, '', 'question', row.id) +
        '</div>';
    });
    return h + '</div>';
  }

  function cardHTML(row, kind, opts) {
    opts = opts || {};
    const savedOn = state.saved.has(key(kind, row.id));
    const title = row.ar || row.prompt_ar || '';
    return '<div class="card">' +
      '<div class="cardhead"><div class="ttl">' + esc(title) + '</div>' +
      '<button class="savepill ' + (savedOn ? 'on' : '') + '" data-a="save" data-k="' + kind + '" data-id="' + row.id + '">' +
      icon('bookmark', 13) + (savedOn ? ' في Saved' : ' حفظ') + '</button></div>' +
      (row.note_ar ? '<div class="meta">' + esc(row.note_ar) + '</div>' : '') +
      langRow('ru', row.ru, row.ru_pron, kind, row.id, opts.pronClass) +
      langRow('it', row.it, row.it_pron, kind, row.id, opts.pronClass) +
      langRow('en', row.en, '', kind, row.id, opts.pronClass) +
      repliesHTML(row) +
      '</div>';
  }

  function navHTML(active) {
    const item = function (href, ic, label, cls) {
      return '<a href="' + href + '" class="' + (active === href ? 'on' : '') + ' ' + (cls || '') + '">' + icon(ic, 21) + '<span>' + label + '</span></a>';
    };
    return '<nav class="nav"><div class="in">' +
      item('#/', 'home', 'الرئيسية') +
      item('#/depts', 'grid', 'الأقسام') +
      item('#/saved', 'book', 'Saved') +
      item('#/quiz', 'quiz', 'اختبرني', 'raised') +
      item('#/me', 'user', 'حسابي') +
      '</div></nav>';
  }

  /* ---------- screens ---------- */
  function screenForgot(err, ok) {
    return '<div class="auth">' +
      '<div class="brand"><div class="mark">HP</div><div class="bt"><b>Hotel Pro</b><span>استرجاع كلمة السر</span></div></div>' +
      (err ? '<div class="err">' + esc(err) + '</div>' : '') +
      (ok ? '<div class="note" style="color:#1F6F5C;font-weight:600">' + esc(ok) + '</div>' : '') +
      '<div class="card">' +
      '<p class="lead">استرجاع الإيميل متاح لحسابات الإدارة بس. اكتب الإيميل وهنبعتلك رابط تختار منه كلمة سر جديدة.</p>' +
      '<div class="note" style="margin:0 0 10px">لو بتدخل برقم موبايل (الموظفين): اسأل مديرك يديك باسورد جديد من لوحة التحكم.</div>' +
      '<div class="field"><label>الإيميل</label><input id="auth-email" type="email" inputmode="email" autocomplete="email" placeholder="name@hotel.com" value="' + esc(state.forgotEmail || '') + '"></div>' +
      '<button class="btn primary wide" data-a="sendreset">ابعتلي الرابط</button>' +
      '<button class="btn ghost wide" data-a="mode" data-m="in" style="margin-top:10px">رجوع للدخول</button>' +
      '</div></div>';
  }
  function screenReset(err) {
    return '<div class="auth">' +
      '<div class="brand"><div class="mark">HP</div><div class="bt"><b>Hotel Pro</b><span>كلمة سر جديدة</span></div></div>' +
      (err ? '<div class="err">' + esc(err) + '</div>' : '') +
      '<div class="card">' +
      '<div class="field"><label>كلمة السر الجديدة</label><input id="new-pass" type="password" autocomplete="new-password" placeholder="٦ حروف على الأقل"></div>' +
      '<button class="btn primary wide" data-a="setnewpass">حفظ وادخل</button>' +
      '</div></div>';
  }

  function screenAuth(err, mode) {
    mode = mode || 'in';
    if (mode === 'forgot') return screenForgot(err || state.recoveryNote);
    return '<div class="auth">' +
      '<div class="brand"><div class="mark">HP</div><div class="bt"><b>Hotel Pro</b><span>لغات الضيوف: روسي · إيطالي · إنجليزي</span></div></div>' +
      (err ? '<div class="err">' + esc(err) + '</div>' : '') +
      '<div class="tabs"><button data-a="mode" data-m="in" class="' + (mode === 'in' ? 'on' : '') + '">دخول</button>' +
      '<button data-a="mode" data-m="up" class="' + (mode === 'up' ? 'on' : '') + '">حساب جديد</button></div>' +
      '<div class="card">' +
      '<div class="field"><label>رقم الموبايل أو الإيميل</label><input id="auth-id" inputmode="tel" autocomplete="username" placeholder="01xxxxxxxxx للموظفين"></div>' +
      '<div class="field"><label>كلمة السر</label><input id="auth-pass" type="password" autocomplete="current-password" placeholder="٦ حروف على الأقل"></div>' +
      '<button class="btn primary wide" data-a="auth" data-m="' + mode + '">' + (mode === 'in' ? 'دخول' : 'إنشاء الحساب') + '</button>' +
      (mode === 'in' ? '<button class="btn ghost wide" data-a="mode" data-m="forgot" style="margin-top:10px">نسيت كلمة السر؟</button>' : '') +
      '</div>' +
      (mode === 'up'
        ? '<div class="note">التسجيل برقم الموبايل لسه بيتجهز. سجّل بإيميلك دلوقتي، أو اطلب من إدارة الفندق تعملك حساب. كود الفندق هتدخله بعد الحساب.</div>'
        : '<div class="note">الموظفين يدخلوا برقم الموبايل، والإدارة بالإيميل. لو معاك كود الفندق هتدخله بعد الحساب.</div>') +
      '</div>';
  }

  function screenJoin(err) {
    const dlist = (state.content && state.content.departments && state.content.departments.length) ? state.content.departments : (window.HP_SEED ? window.HP_SEED.departments : []);
    const depts = dlist.map(function (d) {
      return '<option value="' + d.id + '">' + esc(d.name_ar) + '</option>';
    }).join('');
    return '<div class="auth">' +
      '<h1>كود الفندق</h1>' +
      '<p class="lead">اكتب كود الفندق واسمك وقسمك عشان نفتح المحتوى.</p>' +
      (err ? '<div class="err">' + esc(err) + '</div>' : '') +
      '<div class="card">' +
      '<div class="field"><label>كود الفندق</label><input id="join-code" placeholder="HOTEL2026" style="direction:ltr;text-align:left" autocapitalize="characters" autocorrect="off" autocomplete="off" spellcheck="false"></div>' +
      '<div class="field"><label>اسمك</label><input id="join-name" placeholder="الاسم" value="' + esc(state.joinName || '') + '"></div>' +
      '<div class="field"><label>القسم</label><select id="join-dept">' + depts + '</select></div>' +
      '<button class="btn primary wide" data-a="join">فتح المحتوى</button>' +
      '</div>' +
      '<button class="btn ghost wide" data-a="logout" style="margin-top:10px">خروج</button>' +
      '</div>';
  }

  function screenHome() {
    const name = (state.profile && state.profile.full_name) || 'فندقنا';
    const deptName = state.profile && state.profile.department ? (state.idx.dept[state.profile.department] || {}).name_ar || '' : '';
    const last = ls(S.last, null);
    const depts = state.content.departments.slice().sort(function (a, b) { return a.sort_order - b.sort_order; });

    // week strip
    const now = new Date();
    const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - ((now.getDay() + 1) % 7)); // Saturday start
    let week = '';
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek); d.setDate(startOfWeek.getDate() + i);
      const k = dayKey(d); const a = state.activity[k];
      const isToday = k === today();
      week += '<div class="d ' + (isToday ? 'on' : '') + ' ' + (a && a.studied ? 'did' : '') + '"><span>' + ['سبت', 'حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة'][i] + '</span><b>' + d.getDate() + '</b></div>';
    }

    // rings
    const totalItems = depts.reduce(function (n, d) { return n + deptTotal(d.id); }, 0);
    const seen = depts.reduce(function (n, d) { return n + deptSeen(d.id); }, 0);
    let correct = 0, wrong = 0;
    Object.keys(state.progress).forEach(function (k) { correct += state.progress[k].correct || 0; wrong += state.progress[k].wrong || 0; });
    const pContent = totalItems ? Math.min(1, seen / totalItems) : 0;
    const pAcc = (correct + wrong) ? correct / (correct + wrong) : 0;
    const lastQuiz = ls('hp_lastquiz', null);
    const pQuiz = lastQuiz && lastQuiz.total ? lastQuiz.score / lastQuiz.total : 0;
    const ring = function (r, v, color, w) {
      const c = 2 * Math.PI * r;
      return '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#EFE9DD" stroke-width="' + w + '"/>' +
        '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + (c * v) + ' ' + c + '" transform="rotate(-90 60 60)"/>';
    };

    const lastDept = last ? state.idx.dept[last.dept] : null;
    const heroHTML = lastDept ? (
      '<div class="hero" style="background:linear-gradient(135deg,' + lastDept.accent + ' 0%,' + lastDept.accent + 'CC 100%)">' +
      '<div class="petal"></div>' +
      '<div class="lbl">كمّل من حيث وقفت</div><h3>' + esc(lastDept.name_ar) + '</h3>' +
      '<div class="sub">' + deptSeen(lastDept.id) + ' من ' + deptTotal(lastDept.id) + '</div>' +
      '<div class="bar"><i style="width:' + (deptTotal(lastDept.id) ? Math.round(100 * deptSeen(lastDept.id) / deptTotal(lastDept.id)) : 0) + '%"></i></div>' +
      '<a class="go" href="#/d/' + lastDept.id + '">كمّل ←</a></div>'
    ) : (
      '<div class="hero" style="background:linear-gradient(135deg,#43284F,#5C3A6B)"><div class="petal"></div>' +
      '<div class="lbl">ابدأ من هنا</div><h3>الاستقبال</h3><div class="sub">أول قسم وأكتر واحد بيتكلم مع الضيوف</div>' +
      '<div class="bar"><i style="width:0%"></i></div><a class="go" href="#/d/reception">ابدأ ←</a></div>'
    );

    const tiles = depts.map(function (d) {
      const t = deptTotal(d.id), s = deptSeen(d.id);
      return '<a class="tile" href="#/d/' + d.id + '">' +
        '<div class="ico" style="background:' + d.accent + '1A;color:' + d.accent + '">' + icon(d.icon || 'grid', 20) + '</div>' +
        '<b>' + esc(d.name_ar) + '</b>' +
        '<span class="cnt">' + (t ? t + ' مدخل' : 'قريبًا') + '</span>' +
        '<span class="pbar"><i style="width:' + (t ? Math.round(100 * s / t) : 0) + '%;background:' + d.accent + '"></i></span></a>';
    }).join('');

    return '<div class="topbar"><div class="avatar">' + esc((name || '؟').trim().charAt(0)) + '</div>' +
      '<div class="greet"><b>أهلاً، ' + esc(name) + '</b><span>' + esc(deptName || 'Hotel Pro') + '</span></div>' +
      '<div class="chip"><span class="dot"></span>' + state.saved.size + ' محفوظ</div></div>' +
      (state.online ? '' : '<div class="offline">أنت أوفلاين - التقدم محفوظ وهيتزامن لما النت يرجع</div>') +
      '<div class="week">' + week + '</div>' +
      heroHTML +
      '<div class="sec-title"><h2>نسبتك</h2><a class="lnk" href="#/quiz">اختبرني</a></div>' +
      '<div class="card"><div class="rings">' +
      '<svg width="120" height="120" viewBox="0 0 120 120">' + ring(48, pContent, '#E0699A', 7) + ring(36, pAcc, '#7A8FE0', 7) + ring(24, pQuiz, '#E0B44A', 7) + '</svg>' +
      '<div class="legend">' +
      '<span><i style="background:#E0699A"></i>المحتوى ' + Math.round(pContent * 100) + '%</span>' +
      '<span><i style="background:#7A8FE0"></i>الدقة ' + Math.round(pAcc * 100) + '%</span>' +
      '<span><i style="background:#E0B44A"></i>آخر اختبار ' + Math.round(pQuiz * 100) + '%</span>' +
      '</div></div></div>' +
      '<div class="sec-title"><h2>الأقسام</h2><span class="lnk">' + depts.length + ' قسم</span></div>' +
      '<div class="tiles">' + tiles + '</div>';
  }

  function screenDepts() {
    const depts = state.content.departments.slice().sort(function (a, b) { return a.sort_order - b.sort_order; });
    return '<div class="topbar"><div class="greet"><b>الأقسام</b><span>١٨ قسم فندقي</span></div></div>' +
      '<div class="tiles">' + depts.map(function (d) {
        const t = deptTotal(d.id), s = deptSeen(d.id);
        return '<a class="tile" href="#/d/' + d.id + '">' +
          '<div class="ico" style="background:' + d.accent + '1A;color:' + d.accent + '">' + icon(d.icon || 'grid', 20) + '</div>' +
          '<b>' + esc(d.name_ar) + '</b><span class="cnt">' + (t ? t + ' مدخل' : 'قريبًا') + '</span>' +
          '<span class="pbar"><i style="width:' + (t ? Math.round(100 * s / t) : 0) + '%;background:' + d.accent + '"></i></span></a>';
      }).join('') + '</div>';
  }

  function screenDept(id) {
    const d = state.idx.dept[id];
    if (!d) return '<div class="empty">القسم مش موجود</div>';
    const secs = (state.idx.sectionsByDept[id] || []).sort(function (a, b) { return a.sort_order - b.sort_order; });
    const qs = state.idx.questionsByDept[id] || [];
    const dlgs = state.idx.dialoguesByDept[id] || [];
    let rows = '';
    secs.forEach(function (s) {
      const items = state.idx.itemsBySection[s.id] || [];
      if (!items.length) return;
      const seen = items.filter(function (i) { return prog('item', i.id).seen > 0; }).length;
      rows += '<a class="lrow" href="#/c/items/' + s.id + '/0"><div class="g"><b>' + esc(s.title_ar) + '</b>' +
        '<small>' + items.length + ' مدخل · ' + seen + ' كلمات تمت قراءتها</small></div>' +
        '<div class="icobtn">' + icon('book', 16) + '</div></a>';
    });
    if (qs.length) rows += '<a class="lrow" href="#/c/questions/' + id + '/0"><div class="g"><b>سؤال وجواب</b><small>' + qs.length + ' سؤال</small></div><div class="icobtn">' + icon('quiz', 16) + '</div></a>';
    dlgs.forEach(function (dl) {
      const lines = state.idx.linesByDialogue[dl.id] || [];
      rows += '<a class="lrow" href="#/c/lines/' + dl.id + '/0"><div class="g"><b>محادثة: ' + esc(dl.title_ar) + '</b><small>' + lines.length + ' جملة</small></div><div class="icobtn">' + icon('user', 16) + '</div></a>';
    });
    if (!rows) rows = '<div class="empty"><b>لسه مفيش محتوى في القسم ده</b>المحتوى بيضاف من لوحة التحكم</div>';
    return '<a class="back" href="#/">' + icon('back', 16) + ' الرئيسية</a>' +
      '<div class="hero" style="background:linear-gradient(135deg,' + d.accent + ',' + d.accent + 'CC)"><div class="petal"></div>' +
      '<div class="lbl">قسم</div><h3>' + esc(d.name_ar) + '</h3><div class="sub">' + deptSeen(id) + ' من ' + deptTotal(id) + '</div>' +
      '<div class="bar"><i style="width:' + (deptTotal(id) ? Math.round(100 * deptSeen(id) / deptTotal(id)) : 0) + '%"></i></div>' +
      '<a class="go" href="#/q/' + id + '">اختبرني في القسم ده ←</a></div>' +
      '<div class="list">' + rows + '</div>';
  }

  function listFor(kind, scope) {
    if (kind === 'items') return state.idx.itemsBySection[scope] || [];
    if (kind === 'questions') return state.idx.questionsByDept[scope] || [];
    if (kind === 'lines') return state.idx.linesByDialogue[scope] || [];
    return [];
  }

  function screenCards(kind, scope, i) {
    const list = listFor(kind, scope);
    if (!list.length) return '<div class="empty">مفيش محتوى</div>';
    i = Math.max(0, Math.min(list.length - 1, parseInt(i || 0, 10) || 0));
    const row = list[i];
    const deptId = kind === 'items' ? (state.idx.sections[scope] || {}).department_id : (kind === 'questions' ? scope : (state.idx.dialogues[scope] || {}).department_id);
    const d = state.idx.dept[deptId] || { name_ar: '', accent: '#43284F' };
    const last = { dept: deptId, kind: kind, scope: scope, i: i }; setls(S.last, last);
    const seenKey = kind + '|' + scope + '|' + i;
    if (lastSeen !== seenKey) { lastSeen = seenKey; bumpSeen(kind, row.id); }
    const body = cardHTML(row, kind);
    return '<a class="back" href="#/d/' + deptId + '">' + icon('back', 16) + ' ' + esc(d.name_ar) + '</a>' +
      body +
      '<div class="actions">' +
      '<button class="btn ghost" data-a="nav" data-i="' + (i - 1) + '" data-k="' + kind + '" data-s="' + scope + '" ' + (i === 0 ? 'disabled' : '') + '>السابق</button>' +
      '<button class="btn primary" data-a="nav" data-i="' + (i + 1) + '" data-k="' + kind + '" data-s="' + scope + '" ' + (i >= list.length - 1 ? 'disabled' : '') + '>التالي</button>' +
      '</div>' +
      '<div class="progress-line"><span>' + (i + 1) + ' من ' + list.length + '</span><span>اضغط «بطيء» لنطق أبطأ</span></div>' +
      '<div class="note">الروسي والإيطالي والإنجليزي بصوت مسجّل واضح وبطيء.</div>' +
      '<a class="hint" href="#/q/' + deptId + '"><span>اختبر نفسك في ' + esc(d.name_ar) + '</span><b>اختبرني ←</b></a>' +
      coachHTML(row, kind, deptId);
  }

  function screenDialogue(scope) {
    const dlg = state.idx.dialogues[scope];
    const lines = listFor('lines', scope);
    if (!dlg) return '<div class="empty">المحادثة مش موجودة</div>';
    const deptId = dlg.department_id;
    const body = lines.map(function (l) {
      const isGuest = l.speaker === 'guest';
      const savedOn = state.saved.has(key('line', l.id));
      return '<div class="bubble ' + (isGuest ? 'guest' : 'staff') + '">' +
        '<div class="who">' + (isGuest ? 'الضيف' : 'الموظف') +
        '<button class="savepill ' + (savedOn ? 'on' : '') + '" data-a="save" data-k="line" data-id="' + l.id + '" style="margin-inline-start:8px">' + icon('bookmark', 12) + '</button></div>' +
        '<div class="ar">' + esc(l.ar) + '</div>' +
        langRow('ru', l.ru, l.ru_pron) + langRow('it', l.it, l.it_pron) + langRow('en', l.en, '') +
        '</div>';
    }).join('');
    return '<a class="back" href="#/d/' + deptId + '">' + icon('back', 16) + ' ' + esc((state.idx.dept[deptId] || {}).name_ar || '') + '</a>' +
      '<div class="card"><div class="cardhead"><div class="ttl">' + esc(dlg.title_ar) + '</div></div>' +
      '<div class="meta">محادثة كاملة · ' + lines.length + ' جملة</div>' +
      '<button class="btn ghost wide" data-a="playall" data-s="' + scope + '" style="margin-top:10px">شغّل المحادثة كلها</button></div>' +
      body;
  }

  function screenSaved() {
    const rows = [];
    state.saved.forEach(function (k) {
      const parts = k.split(':'); const kind = parts[0]; const id = k.slice(kind.length + 1);
      const row = state.idx.items[id] || state.idx.questions[id] || state.idx.line[id];
      if (row) rows.push({ kind: kind, row: row });
    });
    if (!rows.length) return '<div class="topbar"><div class="greet"><b>Saved</b><span>سجلك الشخصي</span></div></div>' +
      '<div class="empty"><b>لسه محفظتش حاجة</b>دوس على «حفظ» في أي كلمة أو سؤال</div>';
    const list = rows.map(function (r) {
      const sub = r.row.ru || r.row.it || '';
      const pron = r.row.ru_pron || r.row.it_pron || '';
      return '<div class="lrow"><div class="g"><b>' + esc(r.row.ar || r.row.prompt_ar) + '</b>' +
        (pron ? '<span class="pron" style="font-size:13px;padding:2px 8px">' + esc(pron) + '</span>' : '') +
        '<small style="direction:ltr;text-align:right">' + esc(sub) + '</small></div>' +
        '<button class="del" data-a="unsave" data-k="' + r.kind + '" data-id="' + r.row.id + '">×</button></div>';
    }).join('');
    return '<div class="topbar"><div class="greet"><b>Saved</b><span>' + rows.length + ' محفوظ · منفصل عن نتيجة الاختبارات</span></div></div><div class="list">' + list + '</div>';
  }

  /* ---------- quiz ---------- */
  let quiz = null;
  let lastSeen = '';
  function buildQuiz(deptId) {
    const pool = [];
    if (deptId && deptId !== 'all') {
      deptItems(deptId).forEach(function (i) { pool.push({ kind: 'item', row: i, dept: deptId }); });
      (state.idx.questionsByDept[deptId] || []).forEach(function (q) { pool.push({ kind: 'question', row: q, dept: deptId }); });
    } else {
      state.content.departments.forEach(function (d) {
        deptItems(d.id).forEach(function (i) { pool.push({ kind: 'item', row: i, dept: d.id }); });
      });
    }
    if (pool.length < 3) return null;
    // shuffle
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    const picked = pool.slice(0, Math.min(10, pool.length));
    const qs = picked.map(function (p) {
      const deptPool = p.kind === 'item' ? deptItems(p.dept) : (state.idx.questionsByDept[p.dept] || []);
      const others = deptPool.filter(function (x) { return x.id !== p.row.id && x.ru; });
      const opts = [{ text: p.row.ru, pron: p.row.ru_pron, ok: true }];
      for (let i = 0; i < others.length && opts.length < 3; i++) {
        const o = others[Math.floor(Math.random() * others.length)];
        if (o && o.ru && !opts.some(function (x) { return x.text === o.ru; })) opts.push({ text: o.ru, pron: o.ru_pron, ok: false });
      }
      while (opts.length < 3) opts.push({ text: p.row.it || p.row.en || '—', pron: p.row.it_pron || '', ok: false });
      for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
      return { kind: p.kind, id: p.row.id, prompt: p.row.ar || p.row.prompt_ar, opts: opts, dept: p.dept };
    });
    return { qs: qs, i: 0, score: 0, answered: false, chosen: -1 };
  }

  function screenQuiz(arg) {
    const depts = state.content.departments;
    if (!quiz) {
      const opts = depts.map(function (d) {
        const n = deptTotal(d.id);
        return '<option value="' + d.id + '" ' + (n ? '' : 'disabled') + '>' + esc(d.name_ar) + ' (' + n + ')</option>';
      }).join('');
      return '<div class="topbar"><div class="greet"><b>اختبرني</b><span>١٠ أسئلة عشوائية</span></div></div>' +
        '<div class="card"><div class="field"><label>القسم</label><select id="quiz-dept"><option value="all">كل الأقسام</option>' + opts + '</select></div>' +
        '<button class="btn primary wide" data-a="startquiz">ابدأ الاختبار</button></div>';
    }
    const q = quiz.qs[quiz.i];
    if (!q) {
      const pct = Math.round(100 * quiz.score / quiz.qs.length);
      setls('hp_lastquiz', { score: quiz.score, total: quiz.qs.length });
      return '<div class="card" style="text-align:center;padding:26px"><div style="font-size:34px;font-weight:700;color:var(--navy)">' + pct + '%</div>' +
        '<div class="meta">' + quiz.score + ' من ' + quiz.qs.length + '</div>' +
        '<div class="actions"><button class="btn primary" data-a="startquiz" data-s="' + (quiz.dept || 'all') + '">اختبار تاني</button>' +
        '<button class="btn ghost" data-a="endquiz">خلاص</button></div></div>';
    }
    const opts = q.opts.map(function (o, i) {
      let cls = '';
      if (quiz.answered) cls = o.ok ? 'right' : (i === quiz.chosen ? 'wrong' : '');
      return '<button class="opt ' + cls + '" data-a="answer" data-i="' + i + '">' +
        '<span class="p">' + esc(o.pron || '—') + '</span><span class="f">' + esc(o.text) + '</span></button>';
    }).join('');
    return '<div class="qhead"><span class="n">سؤال ' + (quiz.i + 1) + ' من ' + quiz.qs.length + '</span><span class="sc">' + quiz.score + ' صح</span></div>' +
      '<div class="card"><div class="cardhead"><div class="ttl">' + esc(q.prompt) + '</div>' +
      '<button class="savepill ' + (state.saved.has(key(q.kind, q.id)) ? 'on' : '') + '" data-a="save" data-k="' + q.kind + '" data-id="' + q.id + '">' + icon('bookmark', 13) + '</button></div>' +
      '<div class="meta">إزاي تقولها بالروسي؟</div></div>' + opts +
      (quiz.answered ? '<button class="btn primary wide" data-a="nextq">السؤال اللي بعده</button>' : '');
  }

  /* ---------- profile ---------- */
  function screenMe() {
    const p = state.profile || {};
    const dept = (state.idx.dept[p.department] || {}).name_ar || '—';
    let correct = 0, wrong = 0, seen = 0;
    Object.keys(state.progress).forEach(function (k) { correct += state.progress[k].correct || 0; wrong += state.progress[k].wrong || 0; seen += state.progress[k].seen || 0; });
    const isAdmin = p.role === 'admin';
    return '<div class="topbar"><div class="avatar">' + esc((p.full_name || '؟').charAt(0)) + '</div>' +
      '<div class="greet"><b>' + esc(p.full_name || 'بدون اسم') + '</b><span>' + esc(dept) + ' · ' + (isAdmin ? 'مدير' : p.role === 'supervisor' ? 'مشرف' : 'موظف') + '</span></div></div>' +
      '<div class="card"><div class="rings"><div class="legend" style="font-size:13.5px">' +
      '<span>كلمات تمت قراءتها: <b>' + seen + '</b></span><span>إجابات صح: <b>' + correct + '</b></span><span>إجابات غلط: <b>' + wrong + '</b></span>' +
      '<span>محفوظ: <b>' + state.saved.size + '</b></span></div></div></div>' +
      (isAdmin ? '<a class="lrow" href="#/admin"><div class="g"><b>لوحة التحكم</b><small>المحتوى والموظفين</small></div><div class="icobtn">' + icon('gear', 16) + '</div></a>' : '') +
      '<button class="btn ghost wide" data-a="logout" style="margin-top:12px">خروج</button>' +
      '<div class="note">Hotel Pro · المحتوى للفندق فقط · الأصوات الأجنبية مسجّلة<br>' + (window.HP_APK ? 'نسخة التطبيق: ' + window.HP_APK.v + ' (أندرويد ' + window.HP_APK.sdk + ')' : 'نسخة الويب') + ' · web v42</div>';
  }

  /* ---------- render ---------- */
  function route() { return (location.hash || '#/').replace(/^#/, '') || '/'; }

  function render() {
    const view = $('#view');
    if (!view) return;
    if (state.recovery) { view.innerHTML = screenReset(state.recoveryErr); return; }
    if (!api.session()) { view.innerHTML = screenAuth(null, state.authMode || 'in'); return; }
    if (!state.ready) { view.innerHTML = '<div class="card"><div class="skel" style="height:22px;width:60%"></div><div class="skel"></div><div class="skel" style="width:80%"></div></div>'; return; }
    if (!state.profile || !state.profile.approved) { view.innerHTML = screenJoin(state.joinErr); return; }

    const r = route();
    prefetchPacks(r);
    let html = '';
    if (r === '/' || r === '') html = screenHome();
    else if (r === '/depts') html = screenDepts();
    else if (r.indexOf('/d/') === 0) html = screenDept(r.split('/')[2]);
    else if (r.indexOf('/c/') === 0) {
      const p = r.split('/');
      html = p[2] === 'lines' ? screenDialogue(p[3]) : screenCards(p[2], p[3], p[4]);
    }
    else if (r.indexOf('/q') === 0) html = screenQuiz(r.split('/')[2]);
    else if (r === '/saved') html = screenSaved();
    else if (r === '/me') html = screenMe();
    else if (r.indexOf('/admin') === 0) html = window.HPAdmin ? window.HPAdmin.screen(r) : '<div class="empty">لوحة التحكم</div>';
    else html = screenHome();
    const active = (r === '/' || r === '') ? '#/' : r.indexOf('/q') === 0 ? '#/quiz' : r === '/saved' ? '#/saved' : r === '/me' ? '#/me' : r === '/depts' ? '#/depts' : r.indexOf('/d/') === 0 ? '#/depts' : '';
    view.innerHTML = html + navHTML(active);
    if (window.HPAdmin) window.HPAdmin.afterRender(r);
    window.scrollTo(0, 0);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', async function (e) {
    const el = e.target.closest('[data-a]');
    if (!el) return;
    const a = el.dataset.a;

    if (a === 'mode') { state.authMode = el.dataset.m; render(); return; }

    if (a === 'sendreset') {
      const em = (($('#auth-email') || {}).value || '').trim();
      state.forgotEmail = em;
      if (!em) { $('#view').innerHTML = screenForgot('اكتب الإيميل الأول'); return; }
      try {
        el.disabled = true;
        await api.recover(em);
        $('#view').innerHTML = screenForgot(null, 'لو الإيميل مسجل، هيوصلك رابط خلال دقيقة. افتحه من نفس الموبايل (شوف الـ Spam كمان).');
      } catch (err) {
        const m = String((err && err.message) || '');
        $('#view').innerHTML = screenForgot(/rate limit|too many|seconds/i.test(m) ? 'استنى شوية وجرب تاني (فيه حد لعدد الإيميلات).' : (m || 'مشكلة، جرب تاني'));
      }
      return;
    }
    if (a === 'setnewpass') {
      const np = ($('#new-pass') || {}).value || '';
      if (np.length < 6) { state.recoveryErr = 'كلمة السر ٦ حروف على الأقل'; render(); return; }
      try {
        el.disabled = true;
        await api.finishRecovery(state.recovery.access, state.recovery.refresh, np);
        state.recovery = null; state.recoveryErr = null; state.authMode = 'in';
        await boot();
      } catch (err) {
        state.recoveryErr = /expired|invalid|jwt/i.test(String(err.message)) ? 'الرابط انتهى. اطلب رابط جديد من «نسيت كلمة السر؟»' : (err.message || 'مشكلة، جرب تاني');
        render();
      }
      return;
    }

    if (a === 'auth') {
      const idRaw = ($('#auth-id') || {}).value || '';
      const pass = ($('#auth-pass') || {}).value || '';
      const nid = api.normId(idRaw);
      if (!nid || pass.length < 6) { $('#view').innerHTML = screenAuth('اكتب رقم موبايل صحيح (01xxxxxxxxx) أو إيميل، وكلمة سر ٦ حروف على الأقل', el.dataset.m); return; }
      try {
        el.disabled = true;
        if (el.dataset.m === 'up' && nid.kind === 'phone') {
          $('#view').innerHTML = screenAuth('التسجيل برقم الموبايل لسه بيتجهز ومش متاح دلوقتي. سجّل بإيميلك من نفس الشاشة، أو اسأل إدارة الفندق يعملولك حساب.', 'up');
          return;
        }
        if (el.dataset.m === 'up') {
          const r = await api.signUp(idRaw, pass);
          if (!r || !r.access_token) {
            $('#view').innerHTML = nid.kind === 'email'
              ? screenAuth('بعتنا إيميل تأكيد على ' + nid.id + '. افتحه واضغط الرابط، وبعدها ارجع هنا وادخل من تاب «دخول».', 'in')
              : screenAuth('الحساب اتعمل. ادخل بيه من تاب «دخول».', 'in');
            return;
          }
        } else {
          await api.signIn(idRaw, pass);
        }
        await boot();
      } catch (err) {
        const m = String((err && err.message) || '');
        const msg = /rate limit|too many/i.test(m) ? 'استنى شوية وجرب تاني (فيه حد لعدد المحاولات).'
          : /already registered|already exists/i.test(m) ? 'ده مسجل قبل كدا. جرب تدخل من تاب «دخول».'
          : /invalid login/i.test(m) ? 'الرقم أو الإيميل أو كلمة السر غلط.'
          : /not confirmed/i.test(m) ? 'الحساب لسه محتاج تفعيل من الإدارة.'
          : /bad identifier/i.test(m) ? 'اكتب رقم موبايل صحيح (01xxxxxxxxx) أو إيميل.'
          : (m || 'مشكلة في الدخول');
        $('#view').innerHTML = screenAuth(msg, el.dataset.m);
      }
      return;
    }

    if (a === 'join') {
      const code = String((($('#join-code') || {}).value) || '').trim().toUpperCase();
      const name = ($('#join-name') || {}).value || '';
      const dept = ($('#join-dept') || {}).value || '';
      state.joinName = name.trim();
      if (!code) { state.joinErr = 'اكتب كود الفندق اللي اتدالك من الإدارة.'; render(); return; }
      try {
        const ok = await api.join(code, name.trim(), dept);
        if (!ok) { state.joinErr = 'الكود غلط، جرب تاني'; render(); return; }
        state.joinErr = null; state.joinName = '';
        await boot();
      } catch (err) { state.joinErr = err.message; render(); }
      return;
    }

    if (a === 'logout') { api.logout(); state.profile = null; state.ready = false; location.hash = '#/'; render(); return; }

    if (a === 'ctab') { cUI.tab = el.dataset.t; render(); return; }
    if (a === 'cn') { cUI.n = parseInt(el.dataset.n, 10) || 0; render(); return; }
    if (a === 'say') { speak(el.dataset.t, el.dataset.l, el.dataset.slow === '1', el); return; }

    if (a === 'save') { toggleSaved(el.dataset.k, el.dataset.id); render(); return; }
    if (a === 'unsave') { toggleSaved(el.dataset.k, el.dataset.id); render(); return; }

    if (a === 'nav') {
      const i = parseInt(el.dataset.i, 10);
      if (i >= 0) location.hash = '#/c/' + el.dataset.k + '/' + el.dataset.s + '/' + i;
      return;
    }

    if (a === 'playall') {
      const lines = listFor('lines', el.dataset.s);
      lines.forEach(function (l, i) { setTimeout(function () { speak(l.ru, 'ru-RU', false); }, i * 2600); });
      toast('بيتشغل بالروسي');
      return;
    }

    if (a === 'startquiz') {
      const sel = $('#quiz-dept');
      const dept = el.dataset.s || (sel ? sel.value : 'all');
      quiz = buildQuiz(dept);
      quiz.dept = dept;
      if (!quiz) { toast('محتاج ٣ مدخلات على الأقل'); return; }
      render(); return;
    }
    if (a === 'endquiz') { quiz = null; location.hash = '#/'; render(); return; }
    if (a === 'answer') {
      if (quiz.answered) return;
      const i = parseInt(el.dataset.i, 10);
      const q = quiz.qs[quiz.i];
      quiz.answered = true; quiz.chosen = i;
      if (q.opts[i].ok) { quiz.score++; bumpAnswer(q.kind, q.id, true); } else bumpAnswer(q.kind, q.id, false);
      render(); return;
    }
    if (a === 'nextq') { quiz.i++; quiz.answered = false; quiz.chosen = -1; render(); return; }

    if (window.HPAdmin) window.HPAdmin.click(a, el, e);
  });

  window.addEventListener('hashchange', function () { if (route().indexOf('/q') !== 0) quiz = null; render(); });
  window.addEventListener('online', function () { state.online = true; render(); flush(); });
  window.addEventListener('offline', function () { state.online = false; render(); });

  /* ---------- boot ---------- */
  function readRecovery() {
    const h = location.hash || '';
    if (h.indexOf('access_token=') < 0 && h.indexOf('error_code=') < 0) return;
    const p = new URLSearchParams(h.replace(/^#\/?/, ''));
    if (p.get('type') === 'recovery' && p.get('access_token')) {
      state.recovery = { access: p.get('access_token'), refresh: p.get('refresh_token') || '' };
    } else if (p.get('error_code') || p.get('error')) {
      state.authMode = 'forgot'; state.recoveryNote = 'الرابط انتهى أو اتفتح قبل كدا. اطلب رابط جديد.';
    } else return;
    history.replaceState(null, '', location.pathname + '#/');
  }
  async function boot() {
    readRecovery();
    if (!window.__hpTracked) { window.__hpTracked = true; try { api.track('open', window.HP_APK ? 'apk' : ((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone ? 'pwa' : 'web')); } catch (e) {} }
    loadLocal();
    if (state.recovery) { state.ready = true; render(); return; }
    const sess = api.session();
    if (sess && sess.access_token === 'mock' && !api.mock) { api.logout(); }
    if (!api.session()) { state.ready = true; render(); return; }
    // cached content first so the app opens instantly / offline
    const cached = ls(S.content, null);
    if (cached && cached.departments && cached.departments.length) indexContent(cached);
    else if (window.HP_SEED) indexContent(window.HP_SEED);
    try {
      const me = await api.me();
      state.profile = me; setls(S.profile, me);
    } catch (e) { state.profile = ls(S.profile, null); }
    state.ready = true; render();

    if (!state.profile || !state.profile.approved) return;

    // pull user data then content
    try {
      const u = await api.pullUser();
      state.saved = new Set((u.saved || []).map(function (s) { return s.item_kind + ':' + s.item_id; }));
      (u.progress || []).forEach(function (p) { state.progress[p.item_kind + ':' + p.item_id] = { seen: p.seen, correct: p.correct, wrong: p.wrong }; });
      (u.activity || []).forEach(function (a) { state.activity[a.day] = { studied: a.studied, correct: a.correct, wrong: a.wrong }; });
      persistLocal(); render();
    } catch (e) { console.warn('user pull failed', e.message); }

    try {
      const c = await api.content();
      if (c && c.departments && c.departments.length) { indexContent(c); setls(S.content, c); render(); }
    } catch (e) { console.warn('content load failed', e.message); }
    flush();
    if (api.mock && new URLSearchParams(location.search).has('qstart')) { quiz = buildQuiz('reception'); if (quiz) { quiz.dept = 'reception'; render(); } }
  }

  window.HPApp = { speak: speak, _aud: AUD, state: state, render: render, boot: boot, toast: toast, esc: esc, icon: icon, prog: prog, key: key, toggleSaved: toggleSaved, deptTotal: deptTotal, deptSeen: deptSeen, deptItems: deptItems, api: api };
  document.addEventListener('DOMContentLoaded', boot);
  if (document.readyState !== 'loading') boot();
})();
