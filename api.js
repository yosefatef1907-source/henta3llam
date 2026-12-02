/* Hotel Pro - data layer. Talks to Supabase over plain fetch (no library), or a local mock for testing. */
(function () {
  const CFG = { url: 'https://bgdhxqcdsgphqszfffhs.supabase.co', key: 'sb_publishable_UADoduuIy7mEjCGD806oMg_7BcuNFiY' };
  const MOCK = new URLSearchParams(location.search).has('mock');
  const api = {};
  api.mock = MOCK;
  api.url = CFG.url;

  const SES_KEY = 'hp_session';
  const MDB_KEY = 'hp_mock_db';

  function getSession() { try { return JSON.parse(localStorage.getItem(SES_KEY) || 'null'); } catch (e) { return null; } }
  function setSession(s) { s ? localStorage.setItem(SES_KEY, JSON.stringify(s)) : localStorage.removeItem(SES_KEY); }
  api.session = getSession;
  api.logout = function () {
    const s = getSession();
    if (!MOCK && s && s.access_token) {
      fetch(CFG.url + '/auth/v1/logout', { method: 'POST', headers: { apikey: CFG.key, Authorization: 'Bearer ' + s.access_token } }).catch(function () {});
    }
    setSession(null);
    localStorage.removeItem('hp_profile');
  };

  async function refresh() {
    const s = getSession();
    if (!s || !s.refresh_token) return false;
    try {
      const r = await fetch(CFG.url + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST', headers: { apikey: CFG.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: s.refresh_token })
      });
      if (!r.ok) return false;
      const d = await r.json();
      setSession({ access_token: d.access_token, refresh_token: d.refresh_token || s.refresh_token, user: d.user || s.user, at: Date.now() });
      return true;
    } catch (e) { return false; }
  }

  async function req(path, opts) {
    opts = opts || {};
    const s = getSession();
    const headers = Object.assign({ apikey: CFG.key, 'Content-Type': 'application/json' }, opts.headers || {});
    if (s && s.access_token) headers.Authorization = 'Bearer ' + s.access_token;
    const res = await fetch(CFG.url + path, {
      method: opts.method || 'GET', headers: headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      if (res.status === 401 && !opts._retry && (await refresh())) return req(path, Object.assign({}, opts, { _retry: true }));
      const msg = (data && (data.message || data.error_description || data.msg || data.hint)) || ('HTTP ' + res.status);
      const err = new Error(msg); err.status = res.status; err.data = data; throw err;
    }
    return data;
  }

  /* ---------------- mock backend ---------------- */
  function mdb() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(MDB_KEY) || 'null'); } catch (e) {}
    if (!d) { d = { profiles: [], saved: [], progress: [], quiz: [], activity: [], items: null }; localStorage.setItem(MDB_KEY, JSON.stringify(d)); }
    return d;
  }
  function msave(d) { localStorage.setItem(MDB_KEY, JSON.stringify(d)); }
  function mockContent() {
    const S = window.HP_SEED;
    return {
      departments: S.departments, sections: S.sections, items: S.items,
      questions: S.questions, dialogues: S.dialogues, lines: S.lines
    };
  }

  /* ---------------- auth ---------------- */
  /* identifier: Egyptian mobile (01xxxxxxxxx) / international (+...) or email */
  api.normId = function (raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    if (s.indexOf('@') > 0) return { kind: 'email', id: s.toLowerCase() };
    let d = s.replace(/[\s\-()]/g, '');
    if (d.indexOf('00') === 0) d = '+' + d.slice(2);
    if (d.charAt(0) !== '+') {
      if (d.indexOf('01') === 0 && d.length === 11) d = '+2' + d;
      else if (d.indexOf('20') === 0 && d.length === 12) d = '+' + d;
      else if (/^\d{8,15}$/.test(d)) d = '+' + d;
    }
    if (!/^\+\d{8,15}$/.test(d)) return null;
    return { kind: 'phone', id: d };
  };

  /* phone login rides on email+password auth: the phone maps to an internal synthetic email. */
  api.phoneEmail = function (phone) { return 'hotelpro.staff.' + String(phone).replace('+', '') + '@gmail.com'; };

  api.signUp = async function (rawId, password) {
    const nid = api.normId(rawId);
    if (MOCK) {
      const k = nid ? nid.id : rawId;
      setSession({ access_token: 'mock', refresh_token: 'mock', user: { id: 'u-' + k, phone: nid && nid.kind === 'phone' ? nid.id : undefined }, at: Date.now() });
      return { access_token: 'mock', user: { id: 'u-' + k } };
    }
    if (!nid) throw new Error('bad identifier');
    const em = nid.kind === 'email' ? nid.id : api.phoneEmail(nid.id);
    const d = await req('/auth/v1/signup', { method: 'POST', body: { email: em, password: password } });
    if (d && d.access_token) setSession({ access_token: d.access_token, refresh_token: d.refresh_token, user: d.user, at: Date.now() });
    return d;
  };

  api.signIn = async function (rawId, password) {
    const nid = api.normId(rawId);
    if (MOCK) {
      const k = nid ? nid.id : rawId;
      setSession({ access_token: 'mock', refresh_token: 'mock', user: { id: 'u-' + k }, at: Date.now() });
      return { user: { id: 'u-' + k } };
    }
    if (!nid) throw new Error('bad identifier');
    const em = nid.kind === 'email' ? nid.id : api.phoneEmail(nid.id);
    const d = await req('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: em, password: password } });
    setSession({ access_token: d.access_token, refresh_token: d.refresh_token, user: d.user, at: Date.now() });
    return d;
  };

  api.adminResetPassword = async function (userId, newPassword) {
    if (MOCK) return {};
    await req('/rest/v1/rpc/hp_admin_reset_password', { method: 'POST', body: { p_user: userId, p_password: newPassword } });
  };

  /* password reset by email (Supabase recover) */
  api.recover = async function (email) {
    if (MOCK) return {};
    const back = location.origin + location.pathname;
    return req('/auth/v1/recover?redirect_to=' + encodeURIComponent(back), { method: 'POST', body: { email: email } });
  };
  api.finishRecovery = async function (access, refresh, password) {
    if (MOCK) { setSession({ access_token: 'mock', refresh_token: 'mock', user: { id: 'u-reset', email: 'reset' }, at: Date.now() }); return {}; }
    const r = await fetch(CFG.url + '/auth/v1/user', { method: 'PUT', headers: { apikey: CFG.key, 'Content-Type': 'application/json', Authorization: 'Bearer ' + access }, body: JSON.stringify({ password: password }) });
    const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) { const e = new Error((d && (d.message || d.msg || d.error_description)) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    setSession({ access_token: access, refresh_token: refresh || '', user: d, at: Date.now() });
    return d;
  };

  /* anonymous usage counter: random per-device id, no personal data. Fails silently. */
  api.track = function (kind, platform) {
    try {
      if (MOCK) return;
      if (localStorage.getItem('hp_ev_off') && Date.now() - +localStorage.getItem('hp_ev_off') < 3600 * 1000) return;
      let id = localStorage.getItem('hp_aid');
      if (!id) { id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ('d' + Math.random().toString(36).slice(2) + Date.now().toString(36)); localStorage.setItem('hp_aid', id); }
      const send = function (k) {
        fetch(CFG.url + '/rest/v1/hp_events', { method: 'POST', headers: { apikey: CFG.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({ anon_id: id, kind: k, platform: platform || 'web' }), keepalive: true })
          .then(function (r) { if ((r.ok || r.status === 409) && k === 'first_open') localStorage.setItem('hp_first_sent', '1'); if (!r.ok && (r.status === 404 || r.status === 401 || r.status === 403 || r.status === 400)) localStorage.setItem('hp_ev_off', String(Date.now())); })
          .catch(function () {});
      };
      if (!localStorage.getItem('hp_first_sent')) send('first_open');
      send(kind || 'open');
    } catch (e) {}
  };
  api.usage = async function () {
    if (MOCK) { const t = new Date(); const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(t - i * 864e5); days.push({ day: d.toISOString().slice(0, 10), opens: 20 + ((i * 7) % 13), users: 6 + ((i * 5) % 7) }); }
      return { total_opens: 412, total_devices: 57, new_today: 3, new_7d: 14, new_30d: 57, dau_today: 9, active_7d: 31, active_30d: 52, by_platform: { apk: 21, pwa: 11, web: 25 }, days: days }; }
    return req('/rest/v1/rpc/hp_usage_stats', { method: 'POST', body: {} });
  };

  api.userId = function () { const s = getSession(); return s && s.user ? s.user.id : null; };
  api.email = function () { const s = getSession(); return s && s.user ? s.user.email : ''; };

  /* ---------------- profile / join ---------------- */
  api.me = async function () {
    if (MOCK) {
      const d = mdb(); const id = api.userId();
      return d.profiles.find(function (p) { return p.id === id; }) || null;
    }
    const rows = await req('/rest/v1/rpc/hp_me', { method: 'POST', body: {} });
    return (rows && rows[0]) || null;
  };

  api.join = async function (code, name, dept) {
    if (MOCK) {
      const d = mdb(); const id = api.userId();
      const ok = String(code || '').trim().toUpperCase() === 'HOTEL2026';
      let p = d.profiles.find(function (x) { return x.id === id; });
      if (!p) { p = { id: id, full_name: name || '', department: dept || null, role: 'staff', approved: false }; d.profiles.push(p); }
      if (name) p.full_name = name;
      if (dept) p.department = dept;
      if (ok) p.approved = true;
      msave(d);
      return ok;
    }
    return req('/rest/v1/rpc/hp_join_hotel', { method: 'POST', body: { p_code: code, p_name: name || null, p_department: dept || null } });
  };

  /* ---------------- content ---------------- */
  api.content = async function () {
    if (MOCK) return mockContent();
    const q = '?select=*';
    const [departments, sections, items, questions, dialogues, lines] = await Promise.all([
      req('/rest/v1/hp_departments' + q + '&order=sort_order'),
      req('/rest/v1/hp_sections' + q + '&order=sort_order'),
      req('/rest/v1/hp_items' + q + '&order=sort_order'),
      req('/rest/v1/hp_questions' + q + '&order=sort_order'),
      req('/rest/v1/hp_dialogues' + q + '&order=sort_order'),
      req('/rest/v1/hp_dialogue_lines' + q + '&order=line_no')
    ]);
    return { departments, sections, items, questions, dialogues, lines };
  };

  /* ---------------- user data ---------------- */
  api.pullUser = async function () {
    if (MOCK) {
      const d = mdb(); const id = api.userId();
      return {
        saved: d.saved.filter(function (x) { return x.user_id === id; }),
        progress: d.progress.filter(function (x) { return x.user_id === id; }),
        activity: d.activity.filter(function (x) { return x.user_id === id; })
      };
    }
    const id = api.userId();
    const [saved, progress, activity] = await Promise.all([
      req('/rest/v1/hp_saved_items?select=item_kind,item_id&user_id=eq.' + id),
      req('/rest/v1/hp_progress?select=item_kind,item_id,seen,correct,wrong&user_id=eq.' + id),
      req('/rest/v1/hp_daily_activity?select=day,studied,correct,wrong&user_id=eq.' + id)
    ]);
    return { saved: saved, progress: progress, activity: activity };
  };

  api.push = async function (ops) {
    if (!ops.length) return;
    if (MOCK) {
      const d = mdb();
      ops.forEach(function (op) {
        const id = api.userId();
        if (op.table === 'hp_saved_items') {
          if (op.method === 'DELETE') {
            d.saved = d.saved.filter(function (x) { return !(x.user_id === id && x.item_kind === op.match.item_kind && x.item_id === op.match.item_id); });
          } else {
            const row = Object.assign({ user_id: id }, op.row);
            const i = d.saved.findIndex(function (x) { return x.user_id === id && x.item_kind === row.item_kind && x.item_id === row.item_id; });
            i >= 0 ? d.saved[i] = row : d.saved.push(row);
          }
        } else if (op.table === 'hp_progress') {
          const row = Object.assign({ user_id: id }, op.row);
          const i = d.progress.findIndex(function (x) { return x.user_id === id && x.item_kind === row.item_kind && x.item_id === row.item_id; });
          i >= 0 ? d.progress[i] = row : d.progress.push(row);
        } else if (op.table === 'hp_daily_activity') {
          const row = Object.assign({ user_id: id }, op.row);
          const i = d.activity.findIndex(function (x) { return x.user_id === id && x.day === row.day; });
          i >= 0 ? d.activity[i] = row : d.activity.push(row);
        } else if (op.table === 'hp_quiz_attempts') {
          d.quiz.push(Object.assign({ user_id: id }, op.row));
        }
      });
      msave(d);
      return;
    }
    // group by table+method
    const groups = {};
    ops.forEach(function (op) {
      const k = op.table + '|' + (op.method || 'UPSERT');
      (groups[k] = groups[k] || { table: op.table, method: op.method || 'UPSERT', rows: [], matches: [] });
      if (op.row) groups[k].rows.push(Object.assign({ user_id: api.userId() }, op.row));
      if (op.match) groups[k].matches.push(op.match);
    });
    for (const k in groups) {
      const g = groups[k];
      if (g.method === 'DELETE') {
        for (const m of g.matches) {
          const qs = Object.keys(m).map(function (key) { return key + '=eq.' + encodeURIComponent(m[key]); }).join('&');
          await req('/rest/v1/' + g.table + '?' + qs, { method: 'DELETE' });
        }
      } else {
        await req('/rest/v1/' + g.table, {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: g.rows
        });
      }
    }
  };

  /* ---------------- admin ---------------- */
  api.staff = async function () {
    if (MOCK) { const d = mdb(); return { profiles: d.profiles, progress: d.progress }; }
    const [profiles, progress] = await Promise.all([
      req('/rest/v1/hp_profiles?select=id,full_name,department,role,approved,created_at&order=created_at'),
      req('/rest/v1/hp_progress?select=user_id,seen,correct,wrong')
    ]);
    return { profiles: profiles, progress: progress };
  };

  api.upsert = async function (table, rows) {
    if (MOCK) { const d = mdb(); d.lastUpsert = rows; msave(d); return; }
    await req('/rest/v1/' + table, { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: rows });
  };

  api.remove = async function (table, id) {
    if (MOCK) return;
    await req('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
  };

  api.setRole = async function (userId, role) {
    if (MOCK) { const d = mdb(); const p = d.profiles.find(function (x) { return x.id === userId; }); if (p) { p.role = role; msave(d); } return; }
    await req('/rest/v1/rpc/hp_set_role', { method: 'POST', body: { p_user: userId, p_role: role } });
  };

  api.setApproved = async function (userId, ok) {
    if (MOCK) { const d = mdb(); const p = d.profiles.find(function (x) { return x.id === userId; }); if (p) { p.approved = ok; msave(d); } return; }
    await req('/rest/v1/rpc/hp_set_approved', { method: 'POST', body: { p_user: userId, p_ok: ok } });
  };

  api.online = function () { return navigator.onLine !== false; };

  if (MOCK && new URLSearchParams(location.search).has('demo')) {
    setSession({ access_token: 'mock', refresh_token: 'mock', user: { id: 'u-demo', email: 'demo@hotel.com' }, at: Date.now() });
    const d = mdb();
    const unapproved = new URLSearchParams(location.search).get('demo') === '2';
    d.profiles = [{ id: 'u-demo', full_name: 'يوسف عاطف', department: 'reception', role: 'admin', approved: !unapproved }];
    d.saved = [
      { user_id: 'u-demo', item_kind: 'item', item_id: 'rec-w01' },
      { user_id: 'u-demo', item_kind: 'item', item_id: 'rec-w02' },
      { user_id: 'u-demo', item_kind: 'question', item_id: 'rec-q1' }
    ];
    const prog = [['rec-w01', 4, 3, 1], ['rec-w02', 3, 2, 1], ['rec-w03', 2, 2, 0], ['rec-w04', 1, 0, 1], ['rec-w05', 5, 4, 1]];
    d.progress = prog.map(function (x) { return { user_id: 'u-demo', item_kind: 'item', item_id: x[0], seen: x[1], correct: x[2], wrong: x[3] }; });
    const t = new Date();
    d.activity = [0, 1, 3].map(function (back) {
      const dd = new Date(t); dd.setDate(t.getDate() - back);
      return { user_id: 'u-demo', day: dd.getFullYear() + '-' + String(dd.getMonth() + 1).padStart(2, '0') + '-' + String(dd.getDate()).padStart(2, '0'), studied: 6, correct: 4, wrong: 2 };
    });
    msave(d);
  }

  window.HPApi = api;
})();
