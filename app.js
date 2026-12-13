/* مذاكرة التمهيدي — منطق التطبيق */
(function () {
  var D = window.APP_DATA || { courses: [] };
  var root = document.getElementById('app');
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var ICO_BACK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  var ICO_CLOCK = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 7.6v4.8l3.2 2"/></svg>';
  var ICO_PENCIL = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4.2-1L18 9.2 14.8 6 5 15.8 4 20z"/><path d="M13.6 7.2l3.2 3.2"/></svg>';
  var ICO_FWD = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';

  function toAr(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function store(k, v) {
    try { if (v === undefined) { var r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } localStorage.setItem(k, JSON.stringify(v)); } catch (e) { }
    return null;
  }
  function course(id) { for (var i = 0; i < D.courses.length; i++) if (D.courses[i].id === id) return D.courses[i]; return null; }
  function section(c, id) { for (var i = 0; i < c.sections.length; i++) if (c.sections[i].id === id) return c.sections[i]; return null; }

  function left(iso) {
    var ms = new Date(iso).getTime() - Date.now();
    if (isNaN(ms)) return null;
    return ms;
  }
  function cdText(iso) {
    var ms = left(iso);
    if (ms === null) return { n: '—', u: '' };
    if (ms <= 0) return { n: 'خلص', u: '' };
    var days = Math.floor(ms / 86400000);
    var hours = Math.floor((ms % 86400000) / 3600000);
    if (days >= 2) return { n: toAr(days), u: 'يوم باقي' };
    if (days === 1) return { n: toAr(days), u: 'يوم باقي' };
    if (hours >= 1) return { n: toAr(hours), u: 'ساعة باقي' };
    return { n: toAr(Math.max(1, Math.floor(ms / 60000))), u: 'دقيقة باقي' };
  }

  /* ---------- الرئيسية ---------- */
  function viewHome() {
    var cards = D.courses.map(function (c) {
      var cd = cdText(c.exam.iso);
      if (c.soon) {
        return '<a class="card soon" href="#/c/' + c.id + '" style="--accent:' + c.accent + ';--accent-soft:' + c.accentSoft + '">' +
          '<div class="row1"><span class="code">' + esc(c.code) + '</span><span class="examchip">' + esc(c.exam.date) + '</span></div>' +
          '<h2>' + esc(c.title) + '</h2>' +
          '<p class="en">' + esc(c.en) + '</p>' +
          '<div class="cd"><span class="n">لسه</span><span class="u">مفيش محتوى</span>' +
          '<span class="d">\u2066' + esc(c.exam.time || '') + '\u2069</span></div>' +
          '<div class="foot"><span class="chip">ملاحظاتك بس</span></div></a>';
      }
      return '<a class="card" href="#/c/' + c.id + '" style="--accent:' + c.accent + ';--accent-soft:' + c.accentSoft + '">' +
        '<div class="row1"><span class="code">' + esc(c.code) + '</span><span class="examchip">امتحان ' + esc(c.exam.date) + '</span></div>' +
        '<h2>' + esc(c.title) + '</h2>' +
        '<p class="en">' + esc(c.en) + '</p>' +
        '<div class="cd"><span class="n">' + cd.n + '</span><span class="u">' + cd.u + '</span>' +
        '<span class="d">\u2066' + esc(c.exam.time || '') + '\u2069</span></div>' +
        '<div class="foot">' + c.sections.filter(function (s) { return s.kind !== 'notes'; }).map(function (s) {
          return '<span class="chip">' + esc(s.title) + '</span>';
        }).join('') + '</div></a>';
    }).join('');

    return '<div class="wrap"><div class="hero">' +
      '<div class="kicker">تمهيدي ماجستير · هندسة القوى الكهربية</div>' +
      '<h1>مذاكرة التمهيدي</h1>' +
      '<p>تلات مواد، مواعيد الامتحانات، وكل اللي عندنا من أسئلة وحلول — شغال من غير نت.</p>' +
      '</div><div class="cards">' + cards + '</div>' +
      '<div class="notehome">كل حاجة جوه التطبيق مأخوذة من ملفات الدكتور اللي وصلتنا، والحلول والشرح من إعداد المساعد. أي إضافة مش من الدكتور مكتوب عليها <b>«مرجع عام»</b> صريح.</div>' +
      '</div>';
  }

  /* ---------- صفحة المادة ---------- */
  function viewCourse(c) {
    var cd = cdText(c.exam.iso);
    var facts = (c.facts || []).map(function (f) {
      return '<div class="fact"><b>' + esc(f[1]) + '</b>' + esc(f[0]) + '</div>';
    }).join('');
    var rows = c.sections.map(function (s) {
      return '<a class="sectrow" href="#/c/' + c.id + '/' + s.id + '">' +
        '<span class="ic">' + s.icon + '</span>' +
        '<span class="tx"><b>' + esc(s.title) + '</b><span>' + esc(s.sub) + '</span></span>' +
        '<span class="ch">' + ICO_FWD + '</span></a>';
    }).join('');
    var head = '<div class="top"><a class="back" href="#/">' + ICO_BACK + '</a>' +
      '<div class="tt"><h1>' + esc(c.title) + '</h1><div class="s">' + esc(c.exam.date) + ' · \u2066' + esc(c.exam.time) + '\u2069</div></div>' +
      (c.soon ? '<span class="pill">لسه</span>' : '<span class="pill">' + cd.n + ' ' + cd.u + '</span>') + '</div>';

    if (c.soon) {
      return head + '<div class="wrap"><div class="cfacts">' + facts + '</div>' +
        '<div class="sectlist"><div class="sectrow"><span class="ic">🕓</span><span class="tx"><b>المحتوى لسه مش واصل</b><span>مفيش سيلابس ولا شكل امتحان للمادة دي لحد دلوقتي. أول ما يوصل، القسم ده يتملي.</span></span></div>' +
        '<a class="sectrow" href="#/c/' + c.id + '/notes"><span class="ic">✍️</span><span class="tx"><b>ملاحظاتي</b><span>أي حاجة عايز تكتبها بنفسك</span></span><span class="ch">' + ICO_FWD + '</span></a></div>' +
        '<div class="notehome">الموعد المكتوب فوق هو موعد المادة في جدول القسم، مش تفاصيل عن شكل التقييم — دي لسه محتاجة تتأكد من الدكتور.</div></div>';
    }
    return head + '<div class="wrap"><div class="cfacts">' + facts + '</div><div class="sectlist">' + rows + '</div>' +
      '<div class="notehome">' + esc(c.note || '') + '</div></div>';
  }

  /* ---------- قسم نصي ---------- */
  function viewDoc(c, s) {
    return '<div class="top"><a class="back" href="#/c/' + c.id + '">' + ICO_BACK + '</a>' +
      '<div class="tt"><h1>' + esc(s.title) + '</h1><div class="s">' + esc(c.title) + '</div></div></div>' +
      '<div class="wrap doc">' + (s.source ? '<div class="srcline">' + s.source + '</div>' : '') + s.html + '</div>';
  }

  /* ---------- الاختبار ---------- */
  function quizKey(c, s) { return 'q:' + c.id + ':' + s.id; }
  function quizState(c, s) { return store(quizKey(c, s)) || { g: 0, i: 0, a: {} }; }
  function saveQuiz(c, s, st) { store(quizKey(c, s), st); }

  function itemKey(gi, ii) { return gi + ':' + ii; }

  function viewQuiz(c, s) {
    var st = quizState(c, s);
    if (st.g >= s.groups.length) st.g = 0;
    var g = s.groups[st.g];
    var total = 0, answered = 0, correct = 0;
    s.groups.forEach(function (gr, gi) {
      gr.items.forEach(function (it, ii) {
        total++;
        var a = st.a[gi + ':' + ii];
        if (a) { answered++; if (a.ok) correct++; }
      });
    });
    if (st.i >= g.items.length) st.i = g.items.length - 1;
    if (st.i < 0) st.i = 0;
    var it = g.items[st.i];
    var key = itemKey(st.g, st.i);
    var rec = st.a[key];

    var groups = s.groups.map(function (gr, gi) {
      return '<button data-g="' + gi + '" class="' + (gi === st.g ? 'on' : '') + '">' + esc(gr.name) + ' <span style="opacity:.7">' + toAr(gr.items.length) + '</span></button>';
    }).join('');

    var ctx = it.ctx ? '<div class="ctx">' + it.ctx + '</div>' : '';
    var opts = '';
    if (it.opts && it.opts.length) {
      opts = '<div class="opts">' + it.opts.map(function (o) {
        var cls = 'opt';
        if (rec) {
          if (o.k === it.ans) cls += ' good';
          else if (o.k === rec.p) cls += ' bad';
        }
        return '<button class="' + cls + '" data-k="' + o.k + '"' + (rec ? ' disabled' : '') + '>' +
          '<span class="k">' + esc(o.k.toUpperCase()) + '</span><span class="t"' + (o.d ? ' dir="ltr"' : '') + '>' + o.t + '</span></button>';
      }).join('') + '</div>';
    } else {
      opts = '<div class="qnav"><button class="btn primary" data-reveal="1">' + (rec ? 'الحل تحت' : 'شوف الحل') + '</button></div>';
    }

    var fb = '';
    if (rec) {
      var ok = rec.ok;
      const wrap = (h) => /^\s*</.test(h) ? h : '<p>' + h + '</p>';
      var why = it.why ? '<div class="fh">ليه؟</div>' + wrap(it.why) : '';
      var rule = it.rule ? '<div class="fh">القاعدة</div>' + wrap(it.rule) : '';
      var trap = (!ok && it.trap) ? '<div class="fh">الفخ</div>' + wrap(it.trap) : '';
      fb = '<div class="fb on ' + (ok ? 'good' : 'bad') + '">' +
        '<div class="h">' + (ok ? '✓ صح' : '✗ غلط — الإجابة الصحيحة: ' + esc(it.ans.toUpperCase())) + '</div>' +
        why + rule + trap + '</div>';
    } else if (it.opts && it.opts.length) {
      fb = '<div class="fb"><div class="h">اختار إجابة</div></div>';
    }

    var pct = total ? Math.round(answered / total * 100) : 0;
    var head = '<div class="top"><a class="back" href="#/c/' + c.id + '">' + ICO_BACK + '</a>' +
      '<div class="tt"><h1>' + esc(s.title) + '</h1><div class="s">' + esc(g.name) + ' · سؤال ' + toAr(st.i + 1) + ' من ' + toAr(g.items.length) + '</div></div></div>';

    return head + '<div class="wrap">' +
      (s.source ? '<div class="srcline">' + s.source + '</div>' : '') +
      '<div class="quizbar"><div class="in"><span>' + toAr(answered) + ' / ' + toAr(total) + '</span>' +
      '<span class="prog"><i style="width:' + pct + '%"></i></span>' +
      '<span class="sc">✓ ' + toAr(correct) + '</span></div>' +
      '<div class="gsel">' + groups + '</div></div>' +
      '<div class="qcard">' +
      '<div class="qmeta"><span class="badge">سؤال ' + toAr(it.n || (st.i + 1)) + '</span>' + (it.tag ? '<span class="tag">' + esc(it.tag) + '</span>' : '') + '</div>' +
      '<div class="qtext">' + (it.q || '') + ctx + '</div>' + opts + fb +
      '</div>' +
      '<div class="qnav">' +
      '<button class="btn" data-nav="-1"' + (st.i === 0 ? ' disabled' : '') + '>السابق</button>' +
      '<button class="btn primary" data-nav="1"' + (st.i >= g.items.length - 1 ? ' disabled' : '') + '>التالي</button>' +
      '</div>' +
      '<div class="qnav"><button class="btn ghost" data-reset="1">تصفير إجابات الاختبار</button></div>' +
      '</div>';
  }

  /* ---------- الملاحظات ---------- */
  function viewNotes(c, s) {
    var list = store('notes:' + c.id) || [];
    var items = list.length ? list.map(function (n) {
      return '<div class="noteitem"><div class="t">' + esc(n.text) + '</div>' +
        '<div class="d"><span>' + esc(n.when) + '</span><button class="del" data-del="' + n.id + '">مسح</button></div></div>';
    }).join('') : '<div class="empty">مفيش ملاحظات لسه. اكتب أول واحدة فوق.</div>';

    return '<div class="top"><a class="back" href="#/c/' + c.id + '">' + ICO_BACK + '</a>' +
      '<div class="tt"><h1>ملاحظاتي</h1><div class="s">' + esc(c.title) + '</div></div></div>' +
      '<div class="wrap noteswrap">' +
      '<textarea id="ntext" placeholder="اكتب ملاحظة… (بتتحفظ على جهازك)"></textarea>' +
      '<div class="notebar"><button class="btn primary" data-add="1">حفظ الملاحظة</button></div>' +
      '<div id="nlist">' + items + '</div>' +
      '<div class="notehome">الملاحظات بتتخزن على المتصفح ده بس — مفيش نت ولا حساب.</div></div>';
  }

  /* ---------- الراوتر ---------- */
  function render() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    var html;
    if (!parts.length) html = viewHome();
    else if (parts[0] === 'c') {
      var c = course(parts[1]);
      if (!c) { html = viewHome(); }
      else if (!parts[2]) html = viewCourse(c);
      else {
        var s = section(c, parts[2]);
        if (!s) html = viewCourse(c);
        else if (s.kind === 'notes') html = viewNotes(c, s);
        else if (s.kind === 'quiz') html = viewQuiz(c, s);
        else html = viewDoc(c, s);
      }
    } else html = viewHome();
    root.innerHTML = html;
    window.scrollTo(0, 0);
    bind();
  }

  function bind() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    var c = parts[0] === 'c' ? course(parts[1]) : null;
    var s = (c && parts[2]) ? section(c, parts[2]) : null;

    root.querySelectorAll('[data-k]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!c || !s) return;
        var st = quizState(c, s);
        var g = s.groups[st.g];
        var it = g.items[st.i];
        var k = b.getAttribute('data-k');
        st.a[itemKey(st.g, st.i)] = { p: k, ok: k === it.ans };
        saveQuiz(c, s, st);
        render();
      });
    });
    root.querySelectorAll('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!c || !s) return;
        var st = quizState(c, s);
        st.i += (+b.getAttribute('data-nav'));
        saveQuiz(c, s, st); render();
      });
    });
    root.querySelectorAll('[data-g]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!c || !s) return;
        var st = quizState(c, s);
        st.g = +b.getAttribute('data-g'); st.i = 0;
        saveQuiz(c, s, st); render();
      });
    });
    root.querySelectorAll('[data-reveal]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!c || !s) return;
        var st = quizState(c, s);
        st.a[itemKey(st.g, st.i)] = { p: '', ok: true };
        saveQuiz(c, s, st); render();
      });
    });
    root.querySelectorAll('[data-reset]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!c || !s) return;
        store(quizKey(c, s), { g: 0, i: 0, a: {} });
        render();
      });
    });
    var addBtn = root.querySelector('[data-add]');
    if (addBtn) addBtn.addEventListener('click', function () {
      var ta = document.getElementById('ntext');
      var v = (ta.value || '').trim();
      if (!v) { ta.focus(); return; }
      var list = store('notes:' + c.id) || [];
      var d = new Date();
      list.unshift({ id: String(d.getTime()), text: v, when: d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) + ' · ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) });
      store('notes:' + c.id, list);
      render();
    });
    root.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-del');
        var list = (store('notes:' + c.id) || []).filter(function (n) { return n.id !== id; });
        store('notes:' + c.id, list);
        render();
      });
    });
  }

  window.addEventListener('hashchange', render);
  render();
})();
