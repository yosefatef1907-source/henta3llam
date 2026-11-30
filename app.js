(function () {
  "use strict";

  var data = window.HN;
  var sections = data.sections;
  var items = [];
  sections.forEach(function (section) {
    section.items.forEach(function (item) {
      items.push(Object.assign({}, item, { section: section.id, sectionTitle: section.title }));
    });
  });

  var STORE = "hn.v1";
  var state = load();
  var app = document.getElementById("app");
  var lastScreen = { name: "home" };

  function load() {
    var base = { learned: [], saved: [], stats: {}, best: null, installDismissed: false };
    try {
      var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
      return {
        learned: Array.isArray(raw.learned) ? raw.learned : [],
        saved: Array.isArray(raw.saved) ? raw.saved : [],
        stats: raw.stats && typeof raw.stats === "object" ? raw.stats : {},
        best: raw.best || null,
        installDismissed: !!raw.installDismissed
      };
    } catch (error) {
      return base;
    }
  }

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (error) {}
  }

  function ar(value) {
    return String(value).replace(/[0-9]/g, function (digit) { return "٠١٢٣٤٥٦٧٨٩"[Number(digit)]; });
  }


  var ICONS = {
    bell: '<path d="M12 4a5 5 0 0 0-5 5v3l-1.6 2.6h13.2L17 12V9a5 5 0 0 0-5-5Z"/><path d="M9.8 17.4a2.2 2.2 0 0 0 4.4 0"/>',
    receipt: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2Z"/><path d="M9.5 8h5M9.5 11.5h5"/>',
    calendar: '<rect x="3.5" y="5.5" width="17" height="14.5" rx="2.5"/><path d="M8 3.2v4.2M16 3.2v4.2M3.5 10.2h17"/>',
    restaurant: '<path d="M8 3.2v7.6a2.1 2.1 0 0 0 4.2 0V3.2"/><path d="M10.1 10.8V20.8"/><path d="M16.2 3.2c1.9 1 2 3.6 2 5.4s-.8 2.7-2 2.9v9.3"/>',
    bar: '<path d="M4 4.5h16L12 14Z"/><path d="M12 14v6.5M8.5 20.8h7"/>',
    bed: '<path d="M3 19.5V9"/><path d="M3 14.2h18V19.5"/><path d="M7.5 14.2V9.6h6a3.2 3.2 0 0 1 3.2 3.2v1.4"/>',
    spa: '<path d="M12 3.2c4 3 6 6 6 8.9a6 6 0 0 1-12 0c0-2.9 2-5.9 6-8.9Z"/><path d="M12 21v-6"/>',
    beach: '<path d="M3.2 12.2a8.8 8.8 0 0 1 17.6 0Z"/><path d="M12 12.2v6.4a2.1 2.1 0 0 0 4.2 0"/>',
    shield: '<path d="M12 3.2 19 6v6.2c0 4.1-3 7.2-7 9-4-1.8-7-4.9-7-9V6Z"/><path d="M9.3 12.2l2 2 3.4-3.6"/>',
    concierge: '<circle cx="12" cy="8.2" r="3.2"/><path d="M4.8 21a7.2 7.2 0 0 1 14.4 0"/>'
  };

  function icon(name, size) {
    var body = ICONS[name] || ICONS.bell;
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }

  function isLearned(id) { return state.learned.indexOf(id) !== -1; }

  function isSaved(id) { return state.saved.indexOf(id) !== -1; }

  function toggleSaved(id) {
    var at = state.saved.indexOf(id);
    if (at === -1) state.saved.push(id);
    else state.saved.splice(at, 1);
    save();
    return at === -1;
  }

  function itemIndex(id) {
    for (var i = 0; i < items.length; i += 1) if (items[i].id === id) return i;
    return 0;
  }

  function saveButton(id, extraClass) {
    var on = isSaved(id);
    return '<button type="button" class="save-btn' + (on ? " save-on" : "") + (extraClass ? " " + extraClass : "") +
      '" data-action="save" data-id="' + id + '" aria-label="' + (on ? "شيلها من Saved" : "حطها في Saved") + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="' + (on ? "currentColor" : "none") +
      '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M6 3.6h12a1 1 0 0 1 1 1v15.8l-7-4.2-7 4.2V4.6a1 1 0 0 1 1-1Z"/></svg>' +
      '<span class="save-label">' + (on ? "في Saved" : "حفظ") + "</span></button>";
  }

  function learnedCount() { return state.learned.length; }

  function pct(part, whole) { return whole ? Math.round((part / whole) * 100) : 0; }

  function esc(text) {
    return String(text).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }

  /* ---------- audio (device voice, not a recording) ---------- */

  var voiceCache = null;
  function voices() {
    if (voiceCache && voiceCache.length) return voiceCache;
    if (!("speechSynthesis" in window)) return [];
    voiceCache = window.speechSynthesis.getVoices() || [];
    return voiceCache;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = function () { voiceCache = window.speechSynthesis.getVoices() || []; };
  }

  function speak(text, lang, rate) {
    if (!("speechSynthesis" in window)) return { ok: false, reason: "المتصفح ده مش بيدعم النطق." };
    var list = voices();
    var voice = list.filter(function (v) { return (v.lang || "").toLowerCase().indexOf(lang.slice(0, 2)) === 0; })[0];
    if (!voice) return { ok: false, reason: "مفيش صوت " + langName(lang) + " متسطب على الجهاز." };
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(text);
      utter.voice = voice;
      utter.lang = voice.lang;
      utter.rate = rate || 0.95;
      window.speechSynthesis.speak(utter);
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: "النطق مش متاح دلوقتي." };
    }
  }

  function langName(lang) {
    return lang.indexOf("ru") === 0 ? "روسي" : lang.indexOf("it") === 0 ? "إيطالي" : "إنجليزي";
  }

  /* ---------- shared bits ---------- */

  function header(title, backTo) {
    return (
      '<header class="bar">' +
        (backTo ? '<a class="bar-back" href="#/' + backTo + '" aria-label="رجوع">‹</a>' : '<span class="bar-mark">ه</span>') +
        '<span class="bar-title">' + esc(title) + "</span>" +
        '<span class="bar-dot"></span>' +
      "</header>"
    );
  }

  function toast(message) {
    var node = document.getElementById("toast");
    if (!node) {
      node = document.createElement("div");
      node.id = "toast";
      node.className = "toast";
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add("toast-on");
    clearTimeout(node.timer);
    node.timer = setTimeout(function () { node.classList.remove("toast-on"); }, 2400);
  }

  /* ---------- screens ---------- */

  function homeScreen() {
    var tiles = data.departments.map(function (dept) {
      if (dept.ready) {
        return (
          '<a class="tile" href="#/dept/' + dept.id + '">' +
            '<span class="tile-badge">' + icon(dept.icon) + "</span>" +
            '<span class="tile-name">' + esc(dept.name) + "</span>" +
            '<span class="tile-count">' + ar(items.length) + " كلمة وجملة</span>" +
          "</a>"
        );
      }
      return (
        '<div class="tile tile-off">' +
          '<span class="tile-badge tile-badge-off">' + icon(dept.icon) + "</span>" +
          '<span class="tile-name">' + esc(dept.name) + "</span>" +
          '<span class="tile-count">قريبًا</span>' +
        "</div>"
      );
    }).join("");

    var installHint = "";
    if (!state.installDismissed && !isStandalone() && isIos()) {
      installHint =
        '<div class="hint">' +
          "<p>عشان يبقى تطبيق على الشاشة الرئيسية: زرار المشاركة في سفاري ← «إضافة إلى الشاشة الرئيسية».</p>" +
          '<button type="button" class="hint-x" data-action="dismiss-install">تمام</button>' +
        "</div>";
    }

    return (
      header("هنتعلم") +
      '<main class="body">' +
        installHint +
        '<div class="progress-card">' +
          '<div class="progress-head"><span>حفظت</span><b>' + ar(learnedCount()) + " من " + ar(items.length) + "</b></div>" +
          '<div class="progress"><span style="width:' + pct(learnedCount(), items.length) + '%"></span></div>' +
        "</div>" +
        '<p class="h">اختار قسمك</p>' +
        '<p class="p">كلمات وجمل من شغلك اليومي، بالعربي والروسي والإيطالي والإنجليزي.</p>' +
        '<div class="grid">' + tiles + "</div>" +
        '<p class="note">قسم الاستقبال جاهز دلوقتي، وباقي الأقسام بتتضاف دفعة دفعة.</p>' +
      "</main>" +
      nav("home")
    );
  }

  function deptScreen(id) {
    var dept = data.departments.filter(function (d) { return d.id === id; })[0];
    if (!dept || !dept.ready) {
      return header("قريبًا", "") + '<main class="body"><p class="h">القسم ده لسه بيتجهز</p><p class="p">هنضيفه في الدفعة اللي جاية.</p></main>' + nav("home");
    }
    var rows = sections.map(function (section) {
      var startIndex = items.findIndex(function (item) { return item.section === section.id; });
      var done = section.items.filter(function (item) { return isLearned(item.id); }).length;
      return (
        '<a class="row" href="#/cards/' + startIndex + '">' +
          '<span class="row-n">' + ar(done) + " من " + ar(section.items.length) + "</span>" +
          '<span class="row-text"><span class="row-ar">' + esc(section.title) + "</span>" +
          '<span class="row-sub">' + ar(section.items.length) + " مدخل</span></span>" +
          '<span class="row-go">›</span>' +
        "</a>"
      );
    }).join("");

    return (
      header(dept.name, "") +
      '<main class="body">' +
        '<p class="h">' + esc(dept.name) + "</p>" +
        '<p class="p">' + ar(items.length) + " مدخل بالعربي والروسي والإيطالي والإنجليزي.</p>" +
        '<div class="actions">' +
          '<a class="btn" href="#/cards/0">ابدأ الكلمات</a>' +
          '<a class="btn btn-ghost" href="#/quiz">اختبرني</a>' +
        "</div>" +
        '<div class="list">' + rows + "</div>" +
        '<p class="note">النطق بالحروف العربية تقريبي، والروسي والإيطالي محتاجين مراجعة من حد ابن اللغة.</p>' +
      "</main>" +
      nav("learn")
    );
  }

  function cardsScreen(start) {
    var index = Math.min(Math.max(Number(start) || 0, 0), items.length - 1);
    var item = items[index];
    var langs = [
      { tag: "RU", code: "ru-RU", text: item.ru, pron: item.ruP },
      { tag: "IT", code: "it-IT", text: item.it, pron: item.itP },
      { tag: "EN", code: "en-US", text: item.en, pron: "" }
    ];
    var langRows = langs.map(function (line) {
      return (
        '<div class="lrow">' +
          '<span class="lrow-tag lrow-tag-' + line.tag.toLowerCase() + '">' + line.tag + "</span>" +
          '<div class="lrow-main">' +
            (line.pron
              ? '<p class="lrow-pron">' + esc(line.pron) + '</p><p class="lrow-text" dir="ltr">' + esc(line.text) + "</p>"
              : '<p class="lrow-text lrow-text-solo" dir="ltr">' + esc(line.text) + "</p>") +
          "</div>" +
          '<div class="lrow-btns">' +
            '<button type="button" class="spk" data-speak="' + esc(line.text) + '" data-lang="' + line.code + '" data-rate="0.95" aria-label="اسمع">' +
              '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>' +
            "</button>" +
            '<button type="button" class="spk spk-slow" data-speak="' + esc(line.text) + '" data-lang="' + line.code + '" data-rate="0.55" aria-label="نطق بطيء">×0.5</button>' +
          "</div>" +
        "</div>"
      );
    }).join("");

    return (
      header("بطاقة الكلمة", "dept/reception") +
      '<main class="body body-card">' +
        '<div class="progress"><span style="width:' + pct(index + 1, items.length) + '%"></span></div>' +
        '<div class="count-row"><span>بطاقة ' + ar(index + 1) + " من " + ar(items.length) + '</span><span class="count-pill">' + esc(item.sectionTitle) + "</span></div>" +
        '<div class="wcard" id="card-word">' +
          '<div class="wcard-head">' +
            '<p class="wcard-ar">' + esc(item.ar) + "</p>" +
            saveButton(item.id, "save-card") +
          "</div>" +
          langRows +
        "</div>" +
        '<div class="actions actions-2">' +
          '<button type="button" class="btn" data-action="next" data-index="' + index + '">التالي</button>' +
          '<button type="button" class="btn btn-ghost" data-action="prev" data-index="' + index + '">السابق</button>' +
        "</div>" +
        '<p class="note note-tight">الصوت نطق آلي من صوت الجهاز. زر ×0.5 بيبطّأ النطق. مش تسجيل بشري.</p>' +
      "</main>" +
      nav("learn")
    );
  }

  var quiz = null;

  function buildQuiz() {
    var pool = items.slice();
    var questions = [];
    var count = Math.min(10, pool.length);
    var used = [];
    while (questions.length < count) {
      var pick = pool[Math.floor(Math.random() * pool.length)];
      if (used.indexOf(pick.id) !== -1) continue;
      used.push(pick.id);
      var useItalian = Math.random() < 0.4;
      var key = useItalian ? "it" : "ru";
      var keyP = useItalian ? "itP" : "ruP";
      var others = pool.filter(function (other) { return other.id !== pick.id; });
      var options = [{ text: pick[key], pron: pick[keyP] }];
      while (options.length < 3) {
        var other = others[Math.floor(Math.random() * others.length)];
        var seen = options.some(function (option) { return option.text === other[key]; });
        if (!seen) options.push({ text: other[key], pron: other[keyP] });
      }
      options.sort(function () { return Math.random() - 0.5; });
      questions.push({ id: pick.id, ar: pick.ar, lang: useItalian ? "it-IT" : "ru-RU", label: useItalian ? "بالإيطالي" : "بالروسي", answer: pick[key], answerPron: pick[keyP], options: options });
    }
    return { questions: questions, step: 0, picked: null, score: 0, done: false };
  }

  function quizScreen() {
    if (!quiz) quiz = buildQuiz();
    var current = quiz.questions[quiz.step];

    if (quiz.done) {
      var bestText = state.best ? ar(state.best) + " من " + ar(quiz.questions.length) : "—";
      return (
        header("النتيجة", "dept/reception") +
        '<main class="body">' +
          '<div class="score"><p class="score-n">' + ar(quiz.score) + " / " + ar(quiz.questions.length) + "</p>" +
            '<p class="p">أفضل نتيجة: ' + bestText + "</p></div>" +
          '<div class="actions">' +
            '<button type="button" class="btn" data-action="quiz-again">جولة تانية</button>' +
            '<a class="btn btn-ghost" href="#/cards/0">راجع الكلمات</a>' +
          "</div>" +
        "</main>" +
        nav("quiz")
      );
    }

    var options = current.options.map(function (option) {
      var cls = "opt";
      if (quiz.picked) {
        if (option.text === current.answer) cls += " opt-ok";
        else if (option.text === quiz.picked) cls += " opt-bad";
      }
      return '<button type="button" class="' + cls + '" data-answer="' + esc(option.text) + '">' +
        '<span class="opt-pron">' + esc(option.pron) + "</span>" +
        '<span class="opt-text" dir="ltr">' + esc(option.text) + "</span>" +
      "</button>";
    }).join("");

    var feedback = "";
    if (quiz.picked) {
      var correct = quiz.picked === current.answer;
      feedback = '<div class="' + (correct ? "ok" : "bad") + '">' + (correct ? "<p>صح</p>" : "<p>الصح:</p>") +
        '<p class="fb-pron">' + esc(current.answerPron) + "</p>" +
        '<p class="fb-text" dir="ltr">' + esc(current.answer) + "</p>" +
      "</div>";
    }

    return (
      header("اختبر نفسك", "dept/reception") +
      '<main class="body">' +
        '<div class="progress"><span style="width:' + pct(quiz.step + 1, quiz.questions.length) + '%"></span></div>' +
        '<div class="count-row"><span>سؤال ' + ar(quiz.step + 1) + " من " + ar(quiz.questions.length) + '</span><span class="count-pill">صح ' + ar(quiz.score) + "</span></div>" +
        '<div class="q-wrap"><p class="q">إزاي تقول «' + esc(current.ar) + "» " + current.label + "؟</p>" + saveButton(current.id, "save-quiz") + "</div>" +
        '<div class="opts">' + options + "</div>" +
        feedback +
        (quiz.picked
          ? '<div class="actions"><button type="button" class="btn" data-action="quiz-next">اللي بعده</button></div>'
          : '<p class="note">اختار إجابة.</p>') +
      "</main>" +
      nav("quiz")
    );
  }

  function savedScreen() {
    var saved = state.saved.map(function (id) {
      return items.filter(function (item) { return item.id === id; })[0];
    }).filter(Boolean);

    if (!saved.length) {
      return (
        header("Saved") +
        '<main class="body">' +
          '<p class="h">لسه مفيش حاجة محفوظة</p>' +
          '<p class="p">في أي كلمة أو جملة، دوس علامة الحفظ فوق البطاقة، وهتلاقيها هنا ترجع لها في أي وقت.</p>' +
          '<div class="actions"><a class="btn" href="#/dept/reception">افتح قسم الاستقبال</a></div>' +
        "</main>" +
        nav("saved")
      );
    }

    var rows = saved.map(function (item) {
      return (
        '<div class="saved-row">' +
          '<a class="saved-open" href="#/cards/' + itemIndex(item.id) + '">' +
            '<span class="saved-ar">' + esc(item.ar) + "</span>" +
            '<span class="saved-pron">' + esc(item.ruP) + "</span>" +
            '<span class="saved-ru" dir="ltr">' + esc(item.ru) + "</span>" +
          "</a>" +
          '<button type="button" class="saved-x" data-action="unsave" data-id="' + item.id + '" aria-label="شيلها من Saved">✕</button>' +
        "</div>"
      );
    }).join("");

    return (
      header("Saved") +
      '<main class="body">' +
        '<p class="h">المحفوظات</p>' +
        '<p class="p">' + ar(saved.length) + " كلمة وجملة جمعتها بنفسك. دوس على أي واحدة تفتحها وتسمعها.</p>" +
        '<div class="saved-list">' + rows + "</div>" +
        '<p class="note">ده سجلك الشخصي، منفصل عن نتيجة الاختبارات. بيتحفظ على جهازك.</p>' +
      "</main>" +
      nav("saved")
    );
  }

  function nav(active) {
    return (
      '<nav class="nav">' +
        '<a class="nav-item' + (active === "home" ? " on" : "") + '" href="#/">الرئيسية</a>' +
        '<a class="nav-item' + (active === "learn" ? " on" : "") + '" href="#/dept/reception">الكلمات</a>' +
        '<a class="nav-item' + (active === "saved" ? " on" : "") + '" href="#/saved">Saved</a>' +
        '<a class="nav-item' + (active === "quiz" ? " on" : "") + '" href="#/quiz">اختبرني</a>' +
      "</nav>"
    );
  }

  /* ---------- routing ---------- */

  function render() {
    var hash = location.hash.replace(/^#\/?/, "");
    var parts = hash.split("/").filter(Boolean);
    var html;
    var scrollTop = true;
    if (!parts.length) { html = homeScreen(); lastScreen = { name: "home" }; }
    else if (parts[0] === "dept") { html = deptScreen(parts[1]); lastScreen = { name: "dept" }; }
    else if (parts[0] === "cards") { html = cardsScreen(parts[1] || 0); lastScreen = { name: "cards" }; scrollTop = false; }
    else if (parts[0] === "saved") { html = savedScreen(); lastScreen = { name: "saved" }; }
    else if (parts[0] === "quiz") { html = quizScreen(); lastScreen = { name: "quiz" }; scrollTop = false; }
    else { html = homeScreen(); lastScreen = { name: "home" }; }
    app.innerHTML = html;
    if (scrollTop) window.scrollTo(0, 0);
    bindSwipe();
  }

  function go(path) {
    if (location.hash === "#" + path) render();
    else location.hash = path;
  }

  function bindSwipe() {
    var node = document.getElementById("card-word");
    if (!node) return;
    var startX = null;
    node.addEventListener("touchstart", function (event) { startX = event.touches[0].clientX; }, { passive: true });
    node.addEventListener("touchend", function (event) {
      if (startX === null) return;
      var delta = event.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(delta) < 60) return;
      var current = Number((location.hash.match(/cards\/(\d+)/) || [])[1] || 0);
      var next = delta < 0 ? current + 1 : current - 1;
      if (next < 0) next = 0;
      if (next > items.length - 1) next = items.length - 1;
      go("/cards/" + next);
    }, { passive: true });
  }

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action], [data-answer], [data-speak]");
    if (!target) return;

    if (target.hasAttribute("data-speak")) {
      var result = speak(target.getAttribute("data-speak"), target.getAttribute("data-lang"), Number(target.getAttribute("data-rate")) || 0.95);
      if (!result.ok) toast(result.reason);
      return;
    }

    if (target.hasAttribute("data-answer")) {
      if (quiz && quiz.picked) return;
      quiz.picked = target.getAttribute("data-answer");
      var current = quiz.questions[quiz.step];
      var correct = quiz.picked === current.answer;
      if (correct) quiz.score += 1;
      var stat = state.stats[current.id] || { right: 0, wrong: 0 };
      if (correct) stat.right += 1; else stat.wrong += 1;
      state.stats[current.id] = stat;
      if (correct && !isLearned(current.id)) state.learned.push(current.id);
      save();
      render();
      return;
    }

    var action = target.getAttribute("data-action");
    if (action === "save" || action === "unsave") {
      var savedId = target.getAttribute("data-id");
      var nowSaved = toggleSaved(savedId);
      render();
      toast(nowSaved ? "اتحفظت في Saved" : "اتشالت من Saved");
    } else if (action === "next") {
      var nextAt = Number(target.getAttribute("data-index"));
      go("/cards/" + Math.min(nextAt + 1, items.length - 1));
    } else if (action === "prev") {
      var at = Number(target.getAttribute("data-index"));
      go("/cards/" + Math.max(at - 1, 0));
    } else if (action === "quiz-next") {
      quiz.picked = null;
      if (quiz.step + 1 >= quiz.questions.length) {
        quiz.done = true;
        if (!state.best || quiz.score > state.best) { state.best = quiz.score; save(); }
      } else {
        quiz.step += 1;
      }
      render();
    } else if (action === "quiz-again") {
      quiz = buildQuiz();
      render();
    } else if (action === "dismiss-install") {
      state.installDismissed = true;
      save();
      render();
    }
  });

  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }

  function isIos() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
  }

  window.addEventListener("hashchange", render);
  render();

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
