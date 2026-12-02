/* Hotel Pro - admin: content editor + staff progress. */
(function () {
  const A = {};
  const st = { tab: 'content', dept: 'reception', editing: null, bulk: false, msg: null };
  const esc = function (v) { return window.HPApp.esc(v); };
  const icon = function (n, s) { return window.HPApp.icon(n, s); };
  const api = window.HPApi;
  const app = function () { return window.HPApp.state; };

  function itemsOf(dept) {
    const S = app();
    const secs = S.idx.sectionsByDept[dept] || [];
    let out = [];
    secs.forEach(function (s) { out = out.concat((S.idx.itemsBySection[s.id] || []).map(function (i) { return Object.assign({ _section: s.id }, i); })); });
    return out;
  }

  function sheetHTML() {
    if (!st.editing) return '';
    const r = st.editing.row || {};
    const isNew = !st.editing.row;
    return '<div class="sheet-wrap" data-a="aclosewrap"><div class="sheet">' +
      '<h3>' + (isNew ? 'مدخل جديد' : 'تعديل مدخل') + '</h3>' +
      '<div class="field"><label>العربي</label><input id="f-ar" value="' + esc(r.ar || '') + '"></div>' +
      '<div class="field"><label>روسي</label><textarea id="f-ru">' + esc(r.ru || '') + '</textarea></div>' +
      '<div class="field"><label>نطق الروسي بالحروف العربية</label><input id="f-rupron" value="' + esc(r.ru_pron || '') + '"></div>' +
      '<div class="field"><label>إيطالي</label><textarea id="f-it">' + esc(r.it || '') + '</textarea></div>' +
      '<div class="field"><label>نطق الإيطالي بالحروف العربية</label><input id="f-itpron" value="' + esc(r.it_pron || '') + '"></div>' +
      '<div class="field"><label>إنجليزي</label><textarea id="f-en">' + esc(r.en || '') + '</textarea></div>' +
      '<div class="actions"><button class="btn ghost" data-a="aclose">إلغاء</button><button class="btn primary" data-a="asave">حفظ</button></div>' +
      '</div></div>';
  }

  function bulkHTML() {
    if (!st.bulk) return '';
    return '<div class="sheet-wrap" data-a="aclosewrap"><div class="sheet">' +
      '<h3>لصق دفعة</h3>' +
      '<div class="note" style="text-align:right;margin:0 0 8px">كل سطر: العربي | الروسي | نطق الروسي | الإيطالي | نطق الإيطالي | الإنجليزي</div>' +
      '<div class="field"><textarea id="f-bulk" style="min-height:180px" placeholder="مفتاح الأوضة | ключ от номера | كليوتش أت نوميرا | la chiave della camera | لا كيافي ديلا كاميرا | the room key"></textarea></div>' +
      '<div class="actions"><button class="btn ghost" data-a="aclose">إلغاء</button><button class="btn primary" data-a="abulksave">إضافة الكل</button></div>' +
      '</div></div>';
  }

  function staffHTML() {
    return '<div class="card"><div class="note" style="margin:0 0 8px;text-align:right">الموظفين المسجلين وتقدمهم</div>' +
      '<div id="staff-box"><div class="skel"></div><div class="skel" style="width:70%"></div></div>' +
      '<button class="btn ghost wide" data-a="acsv" style="margin-top:10px">تنزيل CSV</button></div>';
  }

  function screen() {
    const S = app();
    if (!S.profile || S.profile.role !== 'admin') return '<div class="empty"><b>لوحة التحكم للمدير بس</b>اطلب من المدير يفتح لك الصلاحية</div>';
    const depts = (S.content ? S.content.departments : []).slice().sort(function (a, b) { return a.sort_order - b.sort_order; });
    const tabs = '<div class="tabs"><button data-a="atab" data-t="content" class="' + (st.tab === 'content' ? 'on' : '') + '">المحتوى</button>' +
      '<button data-a="atab" data-t="staff" class="' + (st.tab === 'staff' ? 'on' : '') + '">الموظفين</button>' +
      '<button data-a="atab" data-t="stats" class="' + (st.tab === 'stats' ? 'on' : '') + '">الإحصائيات</button></div>';
    const head = '<a class="back" href="#/me">' + icon('back', 16) + ' حسابي</a>' +
      '<div class="topbar"><div class="greet"><b>لوحة التحكم</b><span>إضافة وتعديل المحتوى ومتابعة الموظفين</span></div></div>' +
      (st.msg ? '<div class="okmsg">' + esc(st.msg) + '</div>' : '');
    if (st.tab === 'staff') return head + tabs + staffHTML();
    if (st.tab === 'stats') return head + tabs + '<div id="stats-box"><div class="skel"></div><div class="skel" style="width:70%"></div></div>';
    const opts = depts.map(function (d) {
      const n = itemsOf(d.id).length;
      return '<option value="' + d.id + '" ' + (st.dept === d.id ? 'selected' : '') + '>' + esc(d.name_ar) + ' (' + n + ')</option>';
    }).join('');
    const items = itemsOf(st.dept);
    const rows = items.map(function (it) {
      return '<div class="lrow"><div class="g"><b>' + esc(it.ar) + '</b><small>' + esc(it.ru || '') + '</small></div>' +
        '<button class="icobtn" data-a="aedit" data-id="' + it.id + '">' + icon('pencil', 15) + '</button>' +
        '<button class="del" data-a="adel" data-id="' + it.id + '">×</button></div>';
    }).join('') || '<div class="empty">مفيش مدخلات في القسم ده</div>';
    return head + tabs +
      '<div class="card"><div class="field"><label>القسم</label><select id="admin-dept" data-a="adept">' + opts + '</select></div>' +
      '<div class="actions"><button class="btn primary" data-a="aadd">إضافة مدخل</button><button class="btn ghost" data-a="abulk">لصق دفعة</button></div>' +
      '<button class="btn ghost wide" data-a="aseed" style="margin-top:10px">تحميل المحتوى الأساسي للتطبيق</button>' +
      '<div class="note">بيبعت المحتوى الموجود جوه التطبيق لقاعدة البيانات (الاستقبال كامل + بدايات باقي الأقسام). مأمون يتكرر.</div></div>' +
      '<div class="list">' + rows + '</div>' + sheetHTML() + bulkHTML();
  }

  let staffCache = null;
  async function loadStats() {
    const box = document.getElementById('stats-box');
    if (!box) return;
    try {
      const d = await api.usage();
      const n = function (v) { return Number(v || 0).toLocaleString('en-US'); };
      const card = function (label, v, raw) { return '<div class="stat"><b>' + (raw ? esc(String(v)) : n(v)) + '</b><span>' + label + '</span></div>'; };
      const days = d.days || [];
      const max = Math.max.apply(null, days.map(function (x) { return x.users; }).concat([1]));
      const bars = days.map(function (x) { return '<div class="sbar" title="' + esc(String(x.day)) + ': ' + x.users + '"><i style="height:' + Math.max(4, Math.round(60 * x.users / max)) + 'px"></i><small>' + esc(String(x.day).slice(8, 10)) + '</small></div>'; }).join('');
      const bp = d.by_platform || {};
      box.innerHTML = '<div class="card"><div class="note" style="margin:0 0 8px;text-align:right">مستخدمين جدد (أجهزة)</div><div class="statgrid">' + card('النهاردة', d.new_today) + card('آخر ٧ أيام', d.new_7d) + card('آخر ٣٠ يوم', d.new_30d) + '</div></div>' +
        '<div class="card"><div class="note" style="margin:0 0 8px;text-align:right">مستخدمين نشطين</div><div class="statgrid">' + card('النهاردة', d.dau_today) + card('آخر ٧ أيام', d.active_7d) + card('آخر ٣٠ يوم', d.active_30d) + '</div></div>' +
        '<div class="card"><div class="statgrid">' + card('مرات فتح التطبيق', d.total_opens) + card('أجهزة كلها', d.total_devices) + card('أندرويد / آيفون ويب', (bp.apk || 0) + ' / ' + ((bp.pwa || 0) + (bp.web || 0)), true) + '</div></div>' +
        '<div class="card"><div class="note" style="margin:0 0 8px;text-align:right">النشطين كل يوم (آخر ١٤ يوم)</div><div class="sbars">' + bars + '</div>' +
        '<div class="note" style="margin-top:8px">العد بالجهاز مش بالشخص. من غير أي بيانات شخصية. نسخة الأندرويد ونسخة الويب بتتعد منفصلين.</div></div>';
    } catch (e) {
      const m = String((e && e.message) || '');
      box.innerHTML = '<div class="empty"><b>' + (/hp_usage_stats|not allowed|404|PGRST|schema cache|does not exist/i.test(m) ? 'عداد الاستخدام لسه متفعلش' : 'مشكلة في التحميل') + '</b>الجدول محتاج خطوة واحدة في Supabase. بعد ما تتعمل، الأرقام هتظهر هنا.</div>';
    }
  }

  async function loadStaff() {
    const box = document.getElementById('staff-box');
    if (!box) return;
    try {
      const d = await api.staff();
      const byUser = {};
      (d.progress || []).forEach(function (p) {
        const b = byUser[p.user_id] = byUser[p.user_id] || { seen: 0, correct: 0, wrong: 0 };
        b.seen += p.seen || 0; b.correct += p.correct || 0; b.wrong += p.wrong || 0;
      });
      staffCache = (d.profiles || []).map(function (p) { return Object.assign({}, p, byUser[p.id] || { seen: 0, correct: 0, wrong: 0 }); });
      const rows = staffCache.map(function (p) {
        const acc = (p.correct + p.wrong) ? Math.round(100 * p.correct / (p.correct + p.wrong)) + '%' : '—';
        return '<tr><td>' + esc(p.full_name || '—') + '</td><td>' + esc(p.department || '—') + '</td>' +
          '<td>' + (p.approved ? 'مفعّل' : 'موقوف') + '</td><td>' + p.seen + '</td><td>' + acc + '</td>' +
          '<td><button class="icobtn" style="width:auto;padding:0 8px;font-size:11px" data-a="aapprove" data-id="' + p.id + '" data-v="' + (p.approved ? '0' : '1') + '">' + (p.approved ? 'إيقاف' : 'تفعيل') + '</button>' + (p.role === 'admin' ? '' : ' <button class="icobtn" style="width:auto;padding:0 8px;font-size:11px" data-a="areset" data-id="' + p.id + '" data-n="' + esc(p.full_name || '') + '">باسورد جديد</button>') + '</td></tr>';
      }).join('');
      box.innerHTML = '<table class="tbl"><thead><tr><th>الاسم</th><th>القسم</th><th>الحالة</th><th>مدخلات</th><th>الدقة</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
    } catch (e) {
      box.innerHTML = '<div class="err">' + esc(e.message) + '</div>';
    }
  }

  function csv() {
    if (!staffCache) return window.HPApp.toast('لسه مفيش بيانات');
    const head = 'name,department,approved,seen,correct,wrong\n';
    const body = staffCache.map(function (p) {
      return [p.full_name || '', p.department || '', p.approved ? 'yes' : 'no', p.seen, p.correct, p.wrong].join(',');
    }).join('\n');
    const blob = new Blob(['\ufeff' + head + body], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'hotelpro-staff.csv'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  async function seed() {
    const S = window.HP_SEED;
    if (!S) return;
    window.HPApp.toast('بيتحمّل...');
    try {
      await api.upsert('hp_departments', S.departments);
      await api.upsert('hp_sections', S.sections);
      await api.upsert('hp_dialogues', S.dialogues);
      await api.upsert('hp_items', S.items);
      await api.upsert('hp_questions', S.questions);
      await api.upsert('hp_dialogue_lines', S.lines);
      st.msg = 'اتحمّل ' + S.items.length + ' مدخل و' + S.questions.length + ' سؤال ومحادثة';
      const c = await api.content();
      window.HPApp.state.content = c;
      window.HPApp.boot();
    } catch (e) { st.msg = 'فشل التحميل: ' + e.message; window.HPApp.render(); }
  }

  A.screen = screen;
  A.afterRender = function (r) { if (r.indexOf('/admin') === 0 && st.tab === 'staff') loadStaff(); if (r.indexOf('/admin') === 0 && st.tab === 'stats') loadStats(); };

  A.click = function (a, el, e) {
    if (!a || a.charAt(0) !== 'a') return false;
    const S = window.HPApp.state;
    if (a === 'atab') { st.tab = el.dataset.t; st.msg = null; window.HPApp.render(); return true; }
    if (a === 'adept') { st.dept = el.value; window.HPApp.render(); return true; }
    if (a === 'aadd') { st.editing = { row: null, section: ((S.idx.sectionsByDept[st.dept] || [])[0] || {}).id }; window.HPApp.render(); return true; }
    if (a === 'aedit') {
      const it = itemsOf(st.dept).filter(function (x) { return x.id === el.dataset.id; })[0];
      st.editing = { row: it, section: it ? it._section.id : null }; window.HPApp.render(); return true;
    }
    if (a === 'aclose') { st.editing = null; st.bulk = false; window.HPApp.render(); return true; }
    if (a === 'aclosewrap') { if (e.target === el) { st.editing = null; st.bulk = false; window.HPApp.render(); } return true; }
    if (a === 'abulk') { st.bulk = true; window.HPApp.render(); return true; }
    if (a === 'asave') {
      const g = function (id) { const n = document.getElementById(id); return n ? n.value : ''; };
      const row = {
        ar: g('f-ar'), ru: g('f-ru'), ru_pron: g('f-rupron'), it: g('f-it'), it_pron: g('f-itpron'), en: g('f-en'),
        section_id: st.editing.section, published: true
      };
      if (!row.ar || !row.ru) { window.HPApp.toast('العربي والروسي مطلوبين'); return true; }
      row.id = st.editing.row ? st.editing.row.id : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const ensure = row.section_id ? Promise.resolve() : Promise.resolve().then(function () {
        row.section_id = st.dept + '-words';
        return api.upsert('hp_sections', [{ id: row.section_id, department_id: st.dept, kind: 'words', title_ar: 'كلمات وجمل أساسية', sort_order: 1 }]);
      });
      ensure.then(function () { return api.upsert('hp_items', [row]); })
        .then(function () { st.editing = null; st.msg = 'اتحفظ'; window.HPApp.boot(); })
        .catch(function (err) { window.HPApp.toast(err.message); });
      return true;
    }
    if (a === 'adel') {
      api.remove('hp_items', el.dataset.id).then(function () { st.msg = 'اتحذف'; window.HPApp.boot(); })
        .catch(function (err) { window.HPApp.toast(err.message); });
      return true;
    }
    if (a === 'abulksave') {
      const txt = (document.getElementById('f-bulk') || {}).value || '';
      const secId = ((S.idx.sectionsByDept[st.dept] || [])[0] || {}).id || (st.dept + '-words');
      const rows = txt.split('\n').map(function (line, i) {
        const p = line.split('|').map(function (x) { return x.trim(); });
        if (!p[0]) return null;
        return { id: 'x' + Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5), section_id: secId, ar: p[0], ru: p[1] || '', ru_pron: p[2] || '', it: p[3] || '', it_pron: p[4] || '', en: p[5] || '', sort_order: 100 + i, published: true };
      }).filter(Boolean);
      if (!rows.length) { window.HPApp.toast('مفيش سطور'); return true; }
      api.upsert('hp_sections', [{ id: secId, department_id: st.dept, kind: 'words', title_ar: 'كلمات وجمل أساسية', sort_order: 1 }])
        .then(function () { return api.upsert('hp_items', rows); })
        .then(function () { st.bulk = false; st.msg = 'اتضاف ' + rows.length + ' مدخل'; window.HPApp.boot(); })
        .catch(function (err) { window.HPApp.toast(err.message); });
      return true;
    }
    if (a === 'aseed') { seed(); return true; }
    if (a === 'aapprove') {
      api.setApproved(el.dataset.id, el.dataset.v === '1').then(function () { loadStaff(); })
        .catch(function (err) { window.HPApp.toast(err.message); });
      return true;
    }
    if (a === 'areset') {
      const uid = el.dataset.id, nm = el.dataset.n || 'الموظف';
      if (!confirm('تعمل باسورد جديد لـ ' + nm + '؟ الباسورد القديم هيبطل وهيحتاج يدخل بالجديد.')) return true;
      const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
      const rnd = new Uint32Array(8); crypto.getRandomValues(rnd);
      let pw = ''; for (let i = 0; i < 8; i++) pw += chars[rnd[i] % chars.length];
      el.disabled = true;
      api.adminResetPassword(uid, pw).then(function () {
        const box = document.getElementById('staff-box');
        if (box) box.insertAdjacentHTML('afterbegin', '<div class="card" style="text-align:center;border:2px solid #43284F"><div class="note">الباسورد الجديد لـ ' + esc(nm) + ' - بيظهر مرة واحدة بس:</div><div style="font-size:28px;font-weight:700;letter-spacing:2px;direction:ltr;margin:6px 0">' + pw + '</div><div class="note">ابعته للموظف. هيدخل بيه على طول.</div></div>');
      }).catch(function (err) {
        const m = String((err && err.message) || '');
        window.HPApp.toast(/hp_admin_reset_password|schema cache|does not exist|not allowed/i.test(m) ? 'صلاحية تغيير الباسورد لسه متفعلش - خطوة SQL في Supabase' : (m || 'مشكلة'));
        el.disabled = false;
      });
      return true;
    }
    if (a === 'acsv') { csv(); return true; }
    return false;
  };

  window.HPAdmin = A;
})();
