/* Bahia Clean · Outil de devis · coque, tableau de bord, devis, clients */
window.BC_APP = (function () {
  var E = window.BC_ENGINE;
  var KEY = 'bahiaClean.devisProto.v1';
  var A = { views: {} };
  var S;
  var UI = { role: 'admin', filters: { q: '', status: 'all' } };
  A.UI = UI;

  /* ---------- données ---------- */
  function load() {
    try { var j = localStorage.getItem(KEY); if (j) { var d = JSON.parse(j); if (d && d.version === 1) return d; } } catch (e) {}
    var d = window.BC_SEED(); seedVersions(d); return d;
  }
  function seedVersions(d) {
    d.quotes.forEach(function (q) {
      var r = E.compute(d, q, 'admin');
      q.versions.forEach(function (v, i) {
        if (v.ttc != null) return;
        if (i === q.versions.length - 1) { v.ttc = r.ttc; v.ht = r.ht; }
        else if (q.assessment && q.assessment.result) { var c = JSON.parse(JSON.stringify(q)); c.assessment.result = null; var r0 = E.compute(d, c, 'admin'); v.ttc = r0.ttc; v.ht = r0.ht; }
      });
    });
  }
  A.save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  A.S = function () { return S; };
  A.reset = function () { try { localStorage.removeItem(KEY); } catch (e) {} S = window.BC_SEED(); seedVersions(S); A.save(); };

  /* ---------- utilitaires DOM ---------- */
  var PROPS = { value: 1, checked: 1, disabled: 1, selected: 1, hidden: 1, indeterminate: 1 };
  function h(tag, a) {
    var e = document.createElement(tag);
    if (a) for (var k in a) {
      var v = a[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (PROPS[k]) e[k] = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
    e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  A.h = h;
  A.money = E.money; A.money0 = E.money0; A.frDate = E.frDate;
  A.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  A.byId = function (list, id) { return (list || []).filter(function (x) { return x.id === id; })[0]; };
  A.today = E.TODAY;
  A.addDays = function (d, n) { var t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };
  A.dayLabel = function (d) {
    if (!d) return '';
    if (d === E.TODAY) return 'Aujourd’hui';
    if (d === A.addDays(E.TODAY, -1)) return 'Hier';
    if (d === A.addDays(E.TODAY, 1)) return 'Demain';
    return E.frDate(d).slice(0, 5);
  };

  A.ROLES = {
    admin: { name: 'Directeur Marketing & Ventes', sub: 'Accès complet · coûts et marges', user: 'u-admin' },
    sales: { name: 'Commercial(e)', sub: 'Yasmine · devis et relances', user: 'u-yasmine' },
    assessor: { name: 'Évaluateur technique', sub: 'Karim · évaluations', user: 'u-karim' }
  };
  A.me = function () { return A.byId(S.users, A.ROLES[UI.role].user); };
  A.userName = function (id) { var u = A.byId(S.users, id); return u ? u.short : (id || '—'); };
  A.isAdmin = function () { return UI.role === 'admin'; };

  A.status = function (id) { return A.byId(E.STATUSES, id) || { name: id, tone: 'muted' }; };
  A.statusPill = function (id) { var s = A.status(id); return h('span', { class: 'pill t-' + s.tone }, s.name); };
  A.pathPill = function (p) { var t = { direct: 'ok', remote: 'info', onsite: 'warn' }[p]; return h('span', { class: 'pill t-' + t }, E.PATHS[p].name); };
  A.svcName = function (id) { var s = A.byId(S.services, id); return s ? s.name : '—'; };
  A.ptypeName = function (id) { var s = A.byId(S.propertyTypes, id); return s ? s.name : '—'; };
  A.custOf = function (q) { return E.customerOf(S, q); };
  A.compute = function (q) { return E.compute(S, q, UI.role === 'assessor' ? 'sales' : UI.role); };
  A.CTYPES = { individual: 'Particulier', business: 'Entreprise', manager: 'Gestionnaire de biens' };
  A.SOURCES = ['Instagram', 'Facebook', 'WhatsApp', 'Bouche-à-oreille', 'Google / site web', 'Appel entrant', 'Prospection', 'Autre'];

  A.toast = function (msg) {
    var t = document.getElementById('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(A._tt); A._tt = setTimeout(function () { t.hidden = true; }, 3200);
  };
  A.modal = function (title, body, actions, opts) {
    var root = document.getElementById('modal-root');
    var prev = document.activeElement;
    function close() { root.innerHTML = ''; document.removeEventListener('keydown', esc); if (prev && prev.focus) prev.focus(); }
    function esc(e) { if (e.key === 'Escape') close(); }
    var foot = h('footer', null, (actions || [{ label: 'Fermer', cls: 'sec' }]).map(function (a) {
      return h('button', { class: 'btn ' + (a.cls || ''), type: 'button', onclick: function () { if (!a.onclick || a.onclick(close) !== false) close(); } }, a.label, a.tag ? h('span', { class: a.tag }, a.tag === 'sim' ? 'Simulé' : 'OK') : null);
    }));
    var m = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'mt' },
      h('header', null, h('h2', { id: 'mt' }, title), h('button', { class: 'iconbtn', 'aria-label': 'Fermer', onclick: close }, '✕')),
      h('div', { class: 'mb' }, body), foot);
    var bg = h('div', { class: 'modal-bg', onclick: function (e) { if (e.target === bg) close(); } }, m);
    root.innerHTML = ''; root.appendChild(bg);
    document.addEventListener('keydown', esc);
    var f = m.querySelector('input,select,textarea') || m.querySelector('footer .btn'); if (f) f.focus();
    return close;
  };
  A.field = function (label, input, o) {
    o = o || {};
    if (!input.id) input.id = 'f' + Math.random().toString(36).slice(2, 8);
    return h('div', { class: 'field' + (o.full ? ' full' : '') }, h('label', { for: input.id }, label, o.req ? h('span', { class: 'req', 'aria-hidden': 'true' }, ' *') : null), input,
      o.hint ? h('span', { class: 'hint' }, o.hint) : null, o.err ? h('span', { class: 'err', id: input.id + '-err' }, o.err) : null);
  };
  A.input = function (val, onchange, o) {
    o = o || {};
    var i = h(o.tag || 'input', { class: 'input' + (o.num ? ' num' : '') + (o.cls ? ' ' + o.cls : ''), type: o.tag ? null : (o.type || 'text'), value: val == null ? '' : String(val),
      placeholder: o.ph || null, inputmode: o.inputmode || (o.num ? 'decimal' : null), min: o.min, step: o.step, autocomplete: o.ac || 'off', id: o.id, 'aria-label': o.aria });
    i.addEventListener(o.event || 'input', function () { onchange(o.num ? (i.value === '' ? '' : +String(i.value).replace(',', '.')) : i.value, i); });
    return i;
  };
  A.select = function (val, options, onchange, o) {
    o = o || {};
    var s = h('select', { class: 'input', id: o.id, 'aria-label': o.aria });
    options.forEach(function (op) {
      if (op.group) { var g = h('optgroup', { label: op.group }); op.options.forEach(function (x) { g.appendChild(h('option', { value: x.v, selected: String(x.v) === String(val) }, x.l)); }); s.appendChild(g); }
      else s.appendChild(h('option', { value: op.v, selected: String(op.v) === String(val) }, op.l));
    });
    s.addEventListener('change', function () { onchange(s.value); });
    return s;
  };
  A.chip = function (label, on, onclick, o) { return h('button', { type: 'button', class: 'chip' + (o && o.sm ? ' sm' : ''), 'aria-pressed': on ? 'true' : 'false', disabled: o && o.disabled, title: o && o.title, onclick: onclick }, label); };
  A.stepper = function (val, onchange, o) {
    o = o || {};
    var inp = h('input', { type: 'text', inputmode: 'numeric', value: val == null || val === '' ? '' : String(val), 'aria-label': o.aria || 'Quantité', placeholder: '–' });
    function set(v) { if (v !== '' && v < (o.min || 0)) v = o.min || 0; inp.value = v === '' ? '' : String(v); onchange(v); }
    inp.addEventListener('input', function () { var v = inp.value.trim() === '' ? '' : (+inp.value.replace(',', '.') || 0); onchange(v); });
    return h('div', { class: 'stepper-num' },
      h('button', { type: 'button', 'aria-label': 'Moins', onclick: function () { set(Math.max(o.min || 0, (+inp.value || 0) - (o.step || 1))); } }, '−'),
      inp,
      h('button', { type: 'button', 'aria-label': 'Plus', onclick: function () { set((+inp.value || 0) + (o.step || 1)); } }, '+'));
  };
  A.tri = function (val, onchange, aria) {
    var opts = [{ v: true, l: 'Oui' }, { v: false, l: 'Non' }, { v: null, l: '?' }];
    var w = h('div', { class: 'tri', role: 'group', 'aria-label': aria });
    opts.forEach(function (o) {
      w.appendChild(h('button', { type: 'button', 'aria-pressed': (val === o.v || (o.v === null && val == null)) ? 'true' : 'false', onclick: function () { onchange(o.v); [].forEach.call(w.children, function (b, i) { b.setAttribute('aria-pressed', opts[i].v === o.v ? 'true' : 'false'); }); } }, o.l));
    });
    return w;
  };
  A.empty = function (text) { return h('div', { class: 'empty' }, text); };
  A.locked = function (text) {
    return h('div', { class: 'locked card pad' }, h('div', { class: 'ic' }, '🔒'), h('h2', null, 'Accès réservé'), h('p', { class: 'muted' }, text),
      h('p', { class: 'small muted', style: 'margin-top:10px' }, 'Changez de rôle en bas du menu pour voir cet écran comme la Direction.'));
  };
  A.demo = function () { return h('span', { class: 'tag demo', title: 'Valeur de démonstration' }, 'démo'); };

  /* ---------- navigation ---------- */
  var NAV = [
    { id: 'dash', href: '#/tableau', label: 'Tableau de bord', ic: '◧', roles: ['admin', 'sales'] },
    { id: 'new', href: '#/devis/nouveau', label: 'Nouveau devis', ic: '+', roles: ['admin', 'sales'], cls: 'new' },
    { id: 'quotes', href: '#/devis', label: 'Devis', ic: '☰', roles: ['admin', 'sales', 'assessor'] },
    { id: 'assess', href: '#/evaluations', label: 'Évaluations', ic: '◎', roles: ['admin', 'sales', 'assessor'] },
    { id: 'clients', href: '#/clients', label: 'Clients', ic: '◉', roles: ['admin', 'sales'] },
    { id: 'catalogue', href: '#/catalogue', label: 'Catalogue', ic: '▤', roles: ['admin', 'sales', 'assessor'] },
    { id: 'rules', href: '#/regles', label: 'Règles tarifaires', ic: '⚙', roles: ['admin'] }
  ];
  function home() { return UI.role === 'assessor' ? '#/evaluations' : '#/tableau'; }
  function navCounts() {
    var c = {};
    if (UI.role === 'admin') c.quotes = S.quotes.filter(function (q) { return q.status === 'approval'; }).length;
    if (UI.role === 'sales') c.quotes = S.quotes.filter(function (q) { return q.nextAction && q.nextAction.date <= E.TODAY && ['accepted', 'rejected', 'expired'].indexOf(q.status) < 0; }).length;
    var mine = S.assessments.filter(function (a) { return a.status !== 'done' && (UI.role !== 'assessor' || a.assessor === A.ROLES.assessor.user); });
    c.assess = mine.length;
    if (UI.role === 'admin') { var d = E.diagnose(S).filter(function (x) { return x.level === 'block'; }).length; if (d) c.rules = d; }
    return c;
  }
  function renderNav(active) {
    var nav = document.getElementById('nav'); nav.innerHTML = '';
    var cnt = navCounts();
    NAV.forEach(function (n) {
      if (n.roles.indexOf(UI.role) < 0) return;
      nav.appendChild(h('a', { href: n.href, class: n.cls, 'aria-current': active === n.id ? 'page' : null },
        h('span', { class: 'ic', 'aria-hidden': 'true' }, n.ic), n.label, cnt[n.id] ? h('span', { class: 'count', title: 'À traiter' }, cnt[n.id]) : null));
    });
    var roles = document.getElementById('roles'); roles.innerHTML = '';
    var sel = document.getElementById('rolesel'); sel.innerHTML = '';
    Object.keys(A.ROLES).forEach(function (k) {
      var r = A.ROLES[k];
      roles.appendChild(h('button', { type: 'button', 'aria-pressed': UI.role === k ? 'true' : 'false', onclick: function () { setRole(k); } }, h('b', null, r.name), h('span', null, r.sub)));
      sel.appendChild(h('option', { value: k, selected: UI.role === k }, { admin: 'Direction', sales: 'Commercial', assessor: 'Évaluateur' }[k]));
    });
    var tabs = document.getElementById('tabs'); tabs.innerHTML = '';
    var T = UI.role === 'assessor' ? ['assess', 'quotes', 'catalogue'] : UI.role === 'admin' ? ['dash', 'quotes', 'new', 'assess', 'more'] : ['dash', 'quotes', 'new', 'clients', 'more'];
    T.forEach(function (id) {
      if (id === 'more') { tabs.appendChild(h('button', { type: 'button', onclick: moreMenu }, h('span', { class: 'ic' }, '≡'), 'Menu')); return; }
      var n = NAV.filter(function (x) { return x.id === id; })[0];
      tabs.appendChild(h('a', { href: n.href, class: id === 'new' ? 'plus' : null, 'aria-current': active === id ? 'page' : null, 'aria-label': n.label },
        h('span', { class: 'ic', 'aria-hidden': 'true' }, n.ic), id === 'new' ? '' : n.label.replace('Tableau de bord', 'Accueil').replace('Règles tarifaires', 'Règles')));
    });
  }
  function moreMenu() {
    var list = h('div', { class: 'stack' });
    NAV.filter(function (n) { return n.roles.indexOf(UI.role) >= 0; }).forEach(function (n) {
      list.appendChild(h('a', { class: 'btn sec lg', href: n.href, style: 'justify-content:flex-start', onclick: function () { document.getElementById('modal-root').innerHTML = ''; } }, h('span', { 'aria-hidden': 'true' }, n.ic), n.label));
    });
    list.appendChild(h('div', { class: 'demo-note' }, 'Prototype : toutes les données sont fictives. ', h('button', { class: 'linkbtn', onclick: resetDemo }, 'Réinitialiser la démo')));
    A.modal('Menu', list);
  }
  function setRole(k) {
    UI.role = k;
    var r = currentRoute();
    if (!r || !allowed(r.nav)) location.hash = home(); else render();
    A.toast('Vue : ' + A.ROLES[k].name);
  }
  function allowed(navId) { var n = NAV.filter(function (x) { return x.id === navId; })[0]; return !n || n.roles.indexOf(UI.role) >= 0; }
  function resetDemo() {
    A.modal('Réinitialiser la démo ?', h('p', null, 'Les devis, règles et clients modifiés dans ce navigateur seront remplacés par les données de démonstration de départ.'),
      [{ label: 'Annuler', cls: 'sec' }, { label: 'Réinitialiser', cls: 'danger', onclick: function () { A.reset(); location.hash = home(); render(); A.toast('Démo réinitialisée'); } }]);
  }

  var ROUTES = [
    [/^#\/tableau$/, 'dash', function () { return viewDash(); }],
    [/^#\/devis\/nouveau$/, 'new', function () { return A.views.wizard(null); }],
    [/^#\/devis\/(D-\d+)\/modifier$/, 'quotes', function (m) { return A.views.wizard(m[1]); }],
    [/^#\/devis\/(D-\d+)$/, 'quotes', function (m) { return viewQuote(m[1]); }],
    [/^#\/devis$/, 'quotes', function () { return viewQuotes(); }],
    [/^#\/evaluations\/(E-\d+)$/, 'assess', function (m) { return A.views.assessment(m[1]); }],
    [/^#\/evaluations$/, 'assess', function () { return A.views.assessments(); }],
    [/^#\/clients\/(C-\d+)$/, 'clients', function (m) { return viewClient(m[1]); }],
    [/^#\/clients$/, 'clients', function () { return viewClients(); }],
    [/^#\/catalogue$/, 'catalogue', function () { return A.views.catalogue(); }],
    [/^#\/regles\/(R-\d+|nouvelle)$/, 'rules', function (m) { return A.views.rule(m[1]); }],
    [/^#\/regles$/, 'rules', function () { return A.views.rules(); }]
  ];
  function currentRoute() {
    var hs = location.hash || home();
    for (var i = 0; i < ROUTES.length; i++) { var m = hs.match(ROUTES[i][0]); if (m) return { nav: ROUTES[i][1], fn: ROUTES[i][2], m: m }; }
    return null;
  }
  A.setTitle = function (t, crumb) {
    document.getElementById('title').textContent = t;
    var c = document.getElementById('crumb'); c.innerHTML = '';
    if (crumb) c.appendChild(h('a', { href: crumb[1] }, crumb[0]));
    document.title = t + ' · Bahia Clean (prototype)';
  };
  function render() {
    var r = currentRoute();
    if (!r) { location.hash = home(); return; }
    document.body.classList.remove('in-wizard');
    renderNav(r.nav);
    var v = document.getElementById('view');
    v.innerHTML = '';
    if (!allowed(r.nav)) { A.setTitle('Accès réservé'); v.appendChild(A.locked('Cet écran n’est pas disponible pour le rôle « ' + A.ROLES[UI.role].name + ' ».')); return; }
    var node = r.fn(r.m);
    if (node) v.appendChild(node);
  }
  A.render = render;
  A.go = function (hash) { if (location.hash === hash) render(); else location.hash = hash; };

  /* ---------- tableau de bord ---------- */
  var OPEN = ['waiting', 'remote', 'visit', 'approval', 'ready', 'sent'];
  function viewDash() {
    A.setTitle('Tableau de bord');
    var Q = S.quotes.map(function (q) { return { q: q, r: A.compute(q) }; });
    function sum(list) { return list.reduce(function (a, x) { return a + x.r.ttc; }, 0); }
    var today = Q.filter(function (x) { return x.q.date === E.TODAY; });
    var open = Q.filter(function (x) { return OPEN.indexOf(x.q.status) >= 0; });
    var acc = Q.filter(function (x) { return x.q.status === 'accepted'; });
    var rej = Q.filter(function (x) { return x.q.status === 'rejected'; });
    var ass = Q.filter(function (x) { return x.q.status === 'remote' || x.q.status === 'visit'; });
    var valued = Q.filter(function (x) { return x.q.status !== 'draft'; });
    var marg = open.concat(acc).filter(function (x) { return x.r.ht > 0; });
    var mHT = marg.reduce(function (a, x) { return a + x.r.ht; }, 0), mC = marg.reduce(function (a, x) { return a + x.r.internal.contribution; }, 0);
    var prep = S.quotes.filter(function (q) { return q.prepMinutes; });
    var avgPrep = prep.reduce(function (a, q) { return a + q.prepMinutes; }, 0) / (prep.length || 1);
    var closed = acc.length + rej.length;

    function kpi(k, v, s, href, cls) { return h(href ? 'a' : 'div', { class: 'kpi' + (cls ? ' ' + cls : ''), href: href }, h('span', { class: 'k' }, k), h('span', { class: 'v' }, v), s ? h('span', { class: 's' }, s) : null); }
    var kp = h('div', { class: 'kpis' },
      kpi('Créés aujourd’hui', today.length, today.length ? today.map(function (x) { return x.q.ref.slice(-4); }).join(', ') : 'aucun', '#/devis'),
      kpi('En cours', open.length, E.money0(sum(open)) + ' TTC', '#/devis?f=open'),
      kpi('Acceptés', acc.length, closed ? Math.round(acc.length / closed * 100) + ' % des devis conclus' : '', '#/devis?f=accepted'),
      kpi('Refusés', rej.length, rej.length ? (rej[0].q.lostReason || '') : '', '#/devis?f=lost'),
      kpi('Évaluation requise', ass.length, ass.filter(function (x) { return x.q.status === 'visit'; }).length + ' visite(s) · ' + ass.filter(function (x) { return x.q.status === 'remote'; }).length + ' à distance', '#/evaluations'),
      kpi('Valeur totale des devis', E.money0(sum(valued)), 'TTC, hors brouillons'),
      kpi('Chiffre d’affaires potentiel', E.money0(sum(open)), 'devis en cours, TTC', null, 'accent'),
      UI.role === 'admin' ? kpi('Marge estimée', (mHT ? Math.round(mC / mHT * 100) : 0) + ' %', 'avant frais généraux · devis en cours et acceptés') : null,
      kpi('Temps moyen de préparation', Math.round(avgPrep) + ' min', 'de l’ouverture à l’enregistrement')
    );

    // à traiter
    var todo = [];
    if (UI.role === 'admin') S.quotes.filter(function (q) { return q.status === 'approval'; }).forEach(function (q) { todo.push({ tone: 'var(--warn)', t: 'Approuver le prix · ' + q.ref, s: A.custOf(q).name + ' · ' + (q.nextAction ? q.nextAction.text : ''), href: '#/devis/' + q.id }); });
    S.quotes.filter(function (q) { return q.nextAction && q.nextAction.date <= E.TODAY && ['accepted', 'rejected', 'expired', 'approval'].indexOf(q.status) < 0; }).forEach(function (q) {
      todo.push({ tone: 'var(--brand)', t: q.nextAction.text, s: q.ref + ' · ' + A.custOf(q).name + ' · ' + A.status(q.status).name, href: '#/devis/' + q.id });
    });
    S.quotes.filter(function (q) { return q.status === 'ready'; }).forEach(function (q) { todo.push({ tone: 'var(--ok)', t: 'Envoyer le devis ' + q.ref, s: A.custOf(q).name + ' · ' + E.money0(A.compute(q).ttc), href: '#/devis/' + q.id }); });
    S.assessments.filter(function (a) { return a.status === 'scheduled' && a.date <= A.addDays(E.TODAY, 7); }).forEach(function (a) {
      var q = A.byId(S.quotes, a.quoteId); todo.push({ tone: 'var(--info)', t: 'Visite ' + A.dayLabel(a.date).toLowerCase() + ' ' + a.time + ' · ' + A.custOf(q).name, s: A.userName(a.assessor) + ' · ' + q.ref, href: '#/evaluations/' + a.id });
    });

    // pipeline
    var counts = {}; S.quotes.forEach(function (q) { counts[q.status] = (counts[q.status] || 0) + 1; });
    var colors = { draft: '#c9d2d3', waiting: '#e8b44c', remote: '#7aa7d1', visit: '#3f78ad', approval: '#c98a14', ready: '#52B6BC', sent: '#17676c', accepted: '#1f7a45', rejected: '#b3261e', expired: '#8d9899' };
    var pipe = h('div', { class: 'pipe', role: 'img', 'aria-label': 'Répartition des devis par statut' });
    var leg = h('div', { class: 'legend' });
    E.STATUSES.forEach(function (s) { if (!counts[s.id]) return; pipe.appendChild(h('span', { style: 'width:' + (counts[s.id] / S.quotes.length * 100) + '%;background:' + colors[s.id], title: s.name + ' : ' + counts[s.id] })); leg.appendChild(h('a', { href: '#/devis?f=' + s.id, style: 'color:inherit;text-decoration:none' }, h('i', { style: 'background:' + colors[s.id] }), s.name + ' ' + counts[s.id])); });

    // activité
    var act = [];
    S.quotes.forEach(function (q) { q.activity.forEach(function (a) { act.push({ d: a.date, by: a.by, text: a.text, q: q }); }); });
    S.customers.forEach(function (c) { (c.comms || []).forEach(function (m) { act.push({ d: m.date, by: m.by, text: m.channel + ' · ' + m.text, c: c }); }); });
    act.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    var feed = h('div', { class: 'feed' }, act.slice(0, 9).map(function (a) {
      return h('div', { class: 'it' }, h('div', { class: 'd' }, A.dayLabel(a.d)), h('div', { class: 'x' }, h('b', null, a.by), ' · ', a.text, ' ',
        a.q ? h('a', { href: '#/devis/' + a.q.id, class: 'small' }, a.q.ref.slice(-4)) : h('a', { href: '#/clients/' + a.c.id, class: 'small' }, a.c.name)));
    }));

    return h('div', { class: 'stack' },
      h('div', { class: 'page-h' }, h('div', null, h('h1', { class: 'mobile-title' }, 'Tableau de bord'), h('p', { class: 'sub' }, 'Jeudi 24 décembre 2026 · ', h('span', { class: 'tag demo' }, 'données de démonstration'))),
        h('a', { class: 'btn brand lg', href: '#/devis/nouveau' }, '+ Nouveau devis')),
      kp,
      h('div', { class: 'grid2' },
        h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'À traiter'), h('span', { class: 'pill t-muted flat' }, todo.length)),
          todo.length ? h('div', null, todo.slice(0, 8).map(function (t) { return h('a', { class: 'todo', href: t.href }, h('span', { class: 'dot', style: 'background:' + t.tone }), h('span', { class: 'x' }, h('b', null, t.t), h('span', null, t.s)), h('span', { class: 'muted' }, '›')); })) : A.empty('Rien d’urgent.')),
        h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Activité récente')), feed)),
      h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Devis par statut'), h('p', null, S.quotes.length + ' devis')), pipe, leg)
    );
  }

  /* ---------- liste des devis ---------- */
  var FILTERS = [
    { id: 'all', l: 'Tous', f: function () { return true; } },
    { id: 'open', l: 'En cours', f: function (q) { return OPEN.indexOf(q.status) >= 0; } },
    { id: 'todo', l: 'À traiter', f: function (q) { return ['waiting', 'approval', 'ready'].indexOf(q.status) >= 0; } },
    { id: 'assess', l: 'Évaluation', f: function (q) { return q.status === 'remote' || q.status === 'visit'; } },
    { id: 'sent', l: 'Envoyés', f: function (q) { return q.status === 'sent'; } },
    { id: 'accepted', l: 'Acceptés', f: function (q) { return q.status === 'accepted'; } },
    { id: 'lost', l: 'Refusés / expirés', f: function (q) { return q.status === 'rejected' || q.status === 'expired'; } },
    { id: 'draft', l: 'Brouillons', f: function (q) { return q.status === 'draft'; } }
  ];
  function viewQuotes() {
    A.setTitle('Devis');
    var m = location.hash.match(/\?f=([\w-]+)/);
    if (m) { UI.filters.status = m[1]; history.replaceState(null, '', '#/devis'); }
    var wrap = h('div');
    var list = h('div', { class: 'card' });
    function draw() {
      list.innerHTML = '';
      var st = UI.filters.status, f = FILTERS.filter(function (x) { return x.id === st; })[0];
      var term = UI.filters.q.trim().toLowerCase();
      var rows = S.quotes.filter(function (q) {
        if (f) { if (!f.f(q)) return false; } else if (q.status !== st) return false;
        if (!term) return true;
        var c = A.custOf(q);
        return [q.ref, c.name, c.phone, A.svcName(q.service), c.neighborhood].join(' ').toLowerCase().indexOf(term) >= 0;
      }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      if (!rows.length) { list.appendChild(A.empty('Aucun devis ne correspond.')); return; }
      var admin = UI.role === 'admin';
      var tb = h('tbody');
      rows.forEach(function (q) {
        var c = A.custOf(q), r = A.compute(q);
        tb.appendChild(h('tr', { class: 'click', tabindex: '0', onclick: function () { A.go('#/devis/' + q.id); }, onkeydown: function (e) { if (e.key === 'Enter') A.go('#/devis/' + q.id); } },
          h('td', { class: 'first', 'data-l': 'Réf.' }, h('div', { class: 'strong' }, c.name || 'Client à compléter'), h('div', { class: 'small muted' }, q.ref)),
          h('td', { 'data-l': 'Service' }, A.svcName(q.service), h('div', { class: 'small muted' }, A.ptypeName(q.property && q.property.type) + (q.property && q.property.surface ? ' · ' + q.property.surface + ' m²' : ''))),
          h('td', { 'data-l': 'Statut' }, A.statusPill(q.status)),
          h('td', { class: 'r', 'data-l': 'Total TTC' }, h('span', { class: 'strong' }, E.money0(r.ttc)), r.assessment.path !== 'direct' && !r.assessment.done && OPEN.indexOf(q.status) >= 0 ? h('div', { class: 'small muted' }, 'estimation') : null),
          admin ? h('td', { class: 'r hide-m', 'data-l': 'Marge' }, r.ht ? h('span', { style: r.internal.marginPct < r.internal.minMarginPct ? 'color:var(--err);font-weight:700' : '' }, Math.round(r.internal.marginPct) + ' %') : '—') : null,
          h('td', { 'data-l': 'Date' }, A.dayLabel(q.date)),
          h('td', { class: 'hide-m', 'data-l': 'Prochaine action' }, q.nextAction ? h('span', { class: 'small' }, h('b', { style: q.nextAction.date <= E.TODAY ? 'color:var(--warn)' : '' }, A.dayLabel(q.nextAction.date)), ' · ', q.nextAction.text) : h('span', { class: 'muted small' }, '—'))));
      });
      list.appendChild(h('div', { class: 'tablewrap' }, h('table', { class: 't resp' },
        h('thead', null, h('tr', null, h('th', null, 'Client · réf.'), h('th', null, 'Service · bien'), h('th', null, 'Statut'), h('th', { class: 'r' }, 'Total TTC'), admin ? h('th', { class: 'r' }, 'Marge') : null, h('th', null, 'Date'), h('th', null, 'Prochaine action'))), tb)));
    }
    var segs = h('div', { class: 'seg', role: 'group', 'aria-label': 'Filtrer par statut' });
    function drawSegs() {
      segs.innerHTML = '';
      FILTERS.forEach(function (f) {
        var n = S.quotes.filter(f.f).length;
        segs.appendChild(h('button', { type: 'button', 'aria-pressed': UI.filters.status === f.id ? 'true' : 'false', onclick: function () { UI.filters.status = f.id; drawSegs(); draw(); } }, f.l, h('span', { class: 'n' }, n)));
      });
      var cur = A.byId(E.STATUSES, UI.filters.status);
      if (cur) segs.appendChild(h('button', { type: 'button', 'aria-pressed': 'true' }, cur.name));
    }
    drawSegs();
    var search = h('div', { class: 'search' }, A.input(UI.filters.q, function (v) { UI.filters.q = v; draw(); }, { ph: 'Rechercher : client, téléphone, réf., quartier', aria: 'Rechercher un devis', type: 'search' }));
    wrap.appendChild(h('div', { class: 'page-h' }, h('div', null, h('h1', { class: 'mobile-title' }, 'Devis'), h('p', { class: 'sub' }, S.quotes.length + ' devis · cliquez une ligne pour ouvrir la fiche')),
      UI.role !== 'assessor' ? h('a', { class: 'btn brand', href: '#/devis/nouveau' }, '+ Nouveau devis') : null));
    wrap.appendChild(h('div', { class: 'filters' }, search));
    wrap.appendChild(h('div', { style: 'margin-bottom:14px' }, segs));
    wrap.appendChild(list);
    draw();
    return wrap;
  }

  /* ---------- fiche devis ---------- */
  A.log = function (q, text) { q.activity.push({ date: E.TODAY, by: A.me().short, text: text }); };
  A.addVersion = function (q, note) {
    var r = E.compute(S, q, 'admin');
    q.versions.push({ v: (q.versions.length ? q.versions[q.versions.length - 1].v : 0) + 1, date: E.TODAY, by: A.me().short, note: note, ttc: r.ttc, ht: r.ht });
  };
  A.duplicate = function (q) {
    var c = A.clone(q);
    S.seq++; c.id = 'D-' + S.seq; c.ref = 'BC-DV-2026-' + String(S.seq).padStart(4, '0');
    c.date = E.TODAY; c.status = 'draft'; c.versions = []; c.activity = [{ date: E.TODAY, by: A.me().short, text: 'Copie de ' + q.ref }];
    c.assessment = { chosen: null, override: null, result: null }; c.pricing.approved = false; c.nextAction = null; c.createdBy = A.me().id; delete c.lostReason;
    S.quotes.push(c); A.save(); return c;
  };
  function viewQuote(id) {
    var q = A.byId(S.quotes, id);
    if (!q) return A.empty('Devis introuvable.');
    var c = A.custOf(q), r = A.compute(q), a = r.assessment;
    A.setTitle(q.ref, ['Devis', '#/devis']);
    var admin = UI.role === 'admin', assessor = UI.role === 'assessor';
    var acts = h('div', { class: 'row' });
    if (!assessor) {
      acts.appendChild(h('a', { class: 'btn sec', href: '#/devis/' + q.id + '/modifier' }, 'Modifier'));
      acts.appendChild(h('button', { class: 'btn sec', onclick: function () { var d = A.duplicate(q); A.toast('Copie créée : ' + d.ref); A.go('#/devis/' + d.id + '/modifier'); } }, 'Dupliquer'));
    }
    acts.appendChild(h('button', { class: 'btn', onclick: function () { A.previewModal(q); } }, 'Voir le document'));
    if (admin && q.status === 'approval') acts.appendChild(h('button', { class: 'btn brand', onclick: function () {
      q.pricing.approved = true; q.status = 'ready'; A.log(q, 'Prix approuvé par la Direction'); A.addVersion(q, 'Prix approuvé'); A.save(); A.toast('Prix approuvé · devis prêt à envoyer'); render(); } }, 'Approuver le prix'));
    if (!assessor && q.status === 'ready') acts.appendChild(h('button', { class: 'btn brand', onclick: function () { A.sendModal(q); } }, 'Envoyer', h('span', { class: 'sim' }, 'Simulé')));

    // statut
    var stSel = A.select(q.status, E.STATUSES.map(function (s) { return { v: s.id, l: s.name }; }), function (v) {
      if (v === 'rejected') {
        var reason = A.input('', function () {}, { ph: 'Ex. prix, délai, a trouvé un autre prestataire' });
        A.modal('Raison du refus', A.field('Pourquoi le client refuse-t-il ?', reason, { hint: 'Utile pour améliorer les prix et les offres.' }), [{ label: 'Annuler', cls: 'sec', onclick: function () { render(); } }, { label: 'Enregistrer', onclick: function () { q.status = 'rejected'; q.lostReason = reason.value || 'Non précisé'; A.log(q, 'Refusé · ' + q.lostReason); A.save(); render(); } }]);
        return;
      }
      q.status = v; A.log(q, 'Statut changé : ' + A.status(v).name); A.save(); A.toast('Statut mis à jour'); render();
    }, { aria: 'Statut du devis', id: 'stsel' });
    if (assessor) stSel.disabled = true;

    // prochaine action
    var na = q.nextAction || { date: '', text: '' };
    var naD = A.input(na.date, function (v) { na.date = v; }, { type: 'date', aria: 'Date' });
    var naT = A.input(na.text, function (v) { na.text = v; }, { ph: 'Ex. rappeler pour confirmer la date', aria: 'Action' });
    var naBox = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Prochaine action')),
      assessor ? h('p', null, na.text ? (A.dayLabel(na.date) + ' · ' + na.text) : '—') :
      h('div', { class: 'stack' }, h('div', { class: 'fgrid' }, A.field('Date', naD), A.field('Action', naT)),
        h('div', null, h('button', { class: 'btn sec sm', onclick: function () { q.nextAction = na.text ? { date: na.date || E.TODAY, text: na.text } : null; A.log(q, 'Prochaine action : ' + (na.text || 'aucune')); A.save(); A.toast('Prochaine action enregistrée'); render(); } }, 'Enregistrer'))));

    var p = q.property || {};
    var scope = h('div', { class: 'stack' },
      h('div', { class: 'kv' }, h('dt', null, 'Service'), h('dd', null, A.svcName(q.service) + (q.frequency ? ' · ' + freqName(q.frequency) : '')),
        q.addons && q.addons.length ? [h('dt', null, 'Options'), h('dd', null, q.addons.map(A.svcName).join(', '))] : null,
        h('dt', null, 'Bien'), h('dd', null, A.ptypeName(p.type) + (p.surface ? ' · ' + p.surface + ' m²' : '')),
        h('dt', null, 'Surfaces'), h('dd', null, (q.surfaces || []).length ? q.surfaces.map(function (s) { return s.qty + ' ' + E.unitName(s.unit) + ' ' + (A.byId(S.materials, s.material) || {}).name; }).join(', ') : '—'),
        h('dt', null, 'Éléments'), h('dd', null, (q.items || []).length ? q.items.map(function (x) { return x.qty + ' × ' + (A.byId(S.items, x.item) || {}).name; }).join(', ') : '—'),
        h('dt', null, 'État'), h('dd', null, condName(q.condition.level) + (q.condition.flags.length ? ' · ' + q.condition.flags.map(flagName).join(', ') : ''))),
      q.condition.instructions ? h('p', { class: 'small muted' }, '« ' + q.condition.instructions + ' »') : null);

    var assessBox = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Évaluation'), A.pathPill(a.path)),
      a.done ? h('div', { class: 'pathbox p-direct' }, h('span', { class: 'ic' }, '✓'), h('div', null, h('b', null, 'Évaluation terminée'), q.assessment.result.by + ' · ' + q.assessment.result.notes)) : null,
      a.reasons.length ? h('div', { class: 'reasons' }, a.reasons.map(function (x) { return h('div', { class: 'reason' }, A.pathPill(x.path), h('span', null, x.text)); })) : h('p', { class: 'muted' }, 'Aucune évaluation nécessaire : devis direct possible.'),
      S.assessments.filter(function (e) { return e.quoteId === q.id; }).map(function (e) { return h('p', { style: 'margin-top:10px' }, h('a', { href: '#/evaluations/' + e.id }, 'Ouvrir l’évaluation ' + e.id), ' · ', e.status === 'done' ? 'terminée' : (e.date ? A.dayLabel(e.date) + ' ' + (e.time || '') : 'à planifier'), ' · ', A.userName(e.assessor)); }));

    var priceBox = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Prix'), h('span', { class: 'small muted' }, 'calculé avec les règles actives')),
      h('div', { class: 'kv' }, h('dt', null, 'Total HT'), h('dd', null, E.money(r.ht)), h('dt', null, 'TVA ' + S.settings.vatPct + ' %'), h('dd', null, E.money(r.tva)), h('div', { class: 'sep' }), h('dt', null, h('b', null, 'Total TTC')), h('dd', null, h('b', null, E.money(r.ttc))),
        r.discountPct ? [h('dt', null, 'Remise'), h('dd', null, r.discountPct + ' %' + (q.pricing.approved ? ' (approuvée)' : ''))] : null),
      r.issues.filter(function (i) { return i.level !== 'info'; }).length ? h('div', { class: 'issues', style: 'margin-top:12px' }, r.issues.filter(function (i) { return i.level !== 'info'; }).map(function (i) { return h('div', { class: 'issue ' + i.level }, h('span', { class: 'ic' }, '!'), i.text); })) : null,
      admin ? A.internalPanel(r, true) : null);

    var hist = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Historique des prix et révisions')),
      q.versions.length ? h('div', { class: 'tablewrap' }, h('table', { class: 't' }, h('thead', null, h('tr', null, h('th', null, 'Version'), h('th', null, 'Date'), h('th', null, 'Par'), h('th', null, 'Motif'), h('th', { class: 'r' }, 'Total TTC'))),
        h('tbody', null, q.versions.slice().reverse().map(function (v, i, arr) {
          var prev = arr[i + 1];
          var delta = prev && prev.ttc != null && v.ttc != null ? v.ttc - prev.ttc : null;
          return h('tr', null, h('td', null, 'v' + v.v), h('td', null, E.frDate(v.date)), h('td', null, v.by), h('td', null, v.note), h('td', { class: 'r' }, v.ttc != null ? E.money0(v.ttc) : '—', delta ? h('div', { class: 'small', style: 'color:' + (delta > 0 ? 'var(--ok)' : 'var(--err)') }, (delta > 0 ? '+' : '') + E.money0(delta)) : null));
        })))) : A.empty('Pas encore de version enregistrée.'));

    var log = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Activité')),
      h('div', { class: 'feed' }, q.activity.slice().reverse().map(function (x) { return h('div', { class: 'it' }, h('div', { class: 'd' }, A.dayLabel(x.date)), h('div', { class: 'x' }, h('b', null, x.by), ' · ', x.text)); })));

    var custBox = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Client'), c.id && !assessor ? h('a', { href: '#/clients/' + c.id, class: 'small' }, 'Fiche client') : null),
      h('div', { class: 'kv' }, h('dt', null, 'Nom'), h('dd', null, c.name || '—'), h('dt', null, 'Type'), h('dd', null, A.CTYPES[c.type] || '—'),
        h('dt', null, 'Téléphone'), h('dd', null, c.phone ? E.fmtPhone(c.phone) : h('span', { style: 'color:var(--err)' }, 'manquant')),
        h('dt', null, 'Quartier'), h('dd', null, c.neighborhood || '—'), h('dt', null, 'Source'), h('dd', null, c.source || '—')));

    return h('div', { class: 'stack' },
      h('div', { class: 'page-h' }, h('div', null, h('div', { class: 'row' }, h('h1', null, c.name || 'Client à compléter'), A.statusPill(q.status)),
        h('p', { class: 'sub' }, q.ref + ' · créé le ' + E.frDate(q.date) + ' par ' + A.userName(q.createdBy) + ' · ' + A.svcName(q.service))), acts),
      h('div', { class: 'row' }, h('label', { for: 'stsel', class: 'flabel' }, 'Statut'), h('div', { style: 'min-width:260px' }, stSel), q.lostReason ? h('span', { class: 'small muted' }, 'Raison : ' + q.lostReason) : null),
      h('div', { class: 'grid2' }, h('div', { class: 'stack' }, priceBox, naBox, custBox), h('div', { class: 'stack' }, h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Périmètre')), scope), assessBox, hist, log)));
  }
  function freqName(f) { var a = A.byId(S.adjustments.map(function (x) { return { id: x.key, name: x.name }; }), 'freq_' + f); return a ? a.name : f; }
  function condName(l) { var a = A.byId(S.adjustments.map(function (x) { return { id: x.key, name: x.name }; }), 'cond_' + l); return a ? a.name : l; }
  function flagName(f) { var a = A.byId(S.adjustments.map(function (x) { return { id: x.key, name: x.name }; }), f); return a ? a.name : f; }
  A.freqName = freqName; A.condName = condName; A.flagName = flagName;

  /* panneau interne de rentabilité (jamais sur le document client) */
  A.internalPanel = function (r, compact) {
    var I = r.internal, st = S.settings;
    var tone = I.marginPct >= st.targetMarginPct ? 'var(--ok)' : I.marginPct >= I.minMarginPct ? 'var(--brand)' : 'var(--err)';
    var w = Math.max(0, Math.min(100, I.marginPct));
    return h('div', { class: 'internal pad', style: compact ? 'margin-top:14px' : '' },
      h('div', { class: 'sec-h' }, h('h3', null, 'Coûts et rentabilité'), h('span', { class: 'lock' }, 'Interne · jamais sur le devis')),
      h('dl', { class: 'kv' },
        h('dt', null, 'Équipe estimée'), h('dd', null, I.workers + ' pers.' + (I.fromAssessment ? ' (évaluation)' : '')),
        h('dt', null, 'Heures de travail'), h('dd', null, E.num(I.hours) + ' h · ' + (I.days > 1 ? I.days + ' jours' : E.num(I.duration) + ' h sur place')),
        h('dt', null, 'Main-d’œuvre (' + st.laborHourCost + ' DH/h)'), h('dd', null, E.money0(I.laborCost)),
        h('dt', null, 'Produits'), h('dd', null, E.money0(I.productCost)),
        h('dt', null, 'Matériel'), h('dd', { title: I.equipment.map(function (e) { return e.name; }).join(', ') }, E.money0(I.equipCost)),
        h('dt', null, 'Transport (coût)'), h('dd', null, E.money0(I.transportCost)),
        h('div', { class: 'sep' }),
        h('dt', null, h('b', null, 'Coûts directs')), h('dd', null, E.money0(I.direct)),
        h('dt', null, h('b', null, 'Contribution avant frais généraux')), h('dd', { style: 'color:' + tone }, E.money0(I.contribution)),
        h('dt', null, h('b', null, 'Marge estimée')), h('dd', { style: 'color:' + tone }, Math.round(I.marginPct) + ' %'),
        h('div', { class: 'sep' }),
        h('dt', null, 'Prix minimum autorisé (HT)'), h('dd', null, E.money0(I.minPrice)),
        h('dt', null, 'Prix recommandé (HT)'), h('dd', null, E.money0(I.recommended))),
      h('div', { class: 'gauge', role: 'img', 'aria-label': 'Marge ' + Math.round(I.marginPct) + ' %, minimum ' + Math.round(I.minMarginPct) + ' %, cible ' + st.targetMarginPct + ' %' },
        h('div', { class: 'fill', style: 'width:' + w + '%;background:' + tone }),
        h('div', { class: 'mk', style: 'left:' + I.minMarginPct + '%' }, h('span', null, 'min ' + Math.round(I.minMarginPct) + ' %')),
        h('div', { class: 'mk', style: 'left:' + st.targetMarginPct + '%' }, h('span', null, 'cible ' + st.targetMarginPct + ' %'))),
      h('p', { class: 'small muted' }, 'Valeurs de démonstration. Les vrais coûts seront recueillis auprès de la fondatrice.'));
  };

  /* envoi simulé */
  A.sendModal = function (q, after) {
    var c = A.custOf(q), r = A.compute(q);
    var msg = 'Bonjour ' + (c.name || '') + ',\n\nVoici votre devis Bahia Clean ' + q.ref + ' pour « ' + A.svcName(q.service) + ' » : ' + E.money(r.ttc) + ' TTC, valable ' + S.settings.validityDays + ' jours.\n\nLe document est joint. N’hésitez pas à nous répondre ici pour toute question.\n\nBahia Clean';
    var body = h('div', { class: 'stack' },
      h('div', { class: 'demo-note' }, h('b', null, 'Action simulée. '), 'Le prototype n’envoie rien : aucun message WhatsApp ou e-mail ne part. En production, il faudra une intégration validée (WhatsApp Business ou e-mail) et un PDF généré côté serveur.'),
      A.field('Destinataire', h('input', { class: 'input', value: (c.phone ? E.fmtPhone(c.phone) : 'téléphone manquant') + (c.email ? ' · ' + c.email : ''), disabled: true })),
      A.field('Message proposé', h('textarea', { class: 'input', rows: 7, value: msg })));
    A.modal('Envoyer le devis ' + q.ref, body, [
      { label: 'Annuler', cls: 'sec' },
      { label: 'Marquer comme envoyé', tag: 'ok', onclick: function () { q.status = 'sent'; A.log(q, 'Marqué comme envoyé (envoi simulé dans le prototype)'); if (!q.nextAction) q.nextAction = { date: A.addDays(E.TODAY, 3), text: 'Relancer le client' }; A.save(); A.toast('Statut : envoyé · relance proposée dans 3 jours'); if (after) after(); else render(); } }
    ]);
  };

  /* ---------- clients ---------- */
  function clientStats(c) {
    var qs = S.quotes.filter(function (q) { return q.customerId === c.id; });
    var acc = qs.filter(function (q) { return q.status === 'accepted'; });
    var val = acc.reduce(function (a, q) { return a + A.compute(q).ttc; }, 0);
    var pot = 'Faible', why = 'Demande ponctuelle.';
    var recSvc = qs.some(function (q) { return q.service === 'rec' || q.service === 'rental'; });
    if (c.type === 'manager' || (recSvc && acc.length)) { pot = 'Élevé'; why = c.type === 'manager' ? 'Gestionnaire de plusieurs biens : rotations régulières possibles.' : 'A déjà accepté un service régulier.'; }
    else if (c.type === 'business' || recSvc || acc.length > 1) { pot = 'Moyen'; why = c.type === 'business' ? 'Professionnel : entretien régulier à proposer.' : 'Plusieurs demandes.'; }
    return { qs: qs, acc: acc, val: val, pot: pot, why: why };
  }
  function viewClients() {
    A.setTitle('Clients');
    var term = '';
    var box = h('div', { class: 'card' });
    function draw() {
      box.innerHTML = '';
      var rows = S.customers.filter(function (c) { return !term || [c.name, c.phone, c.neighborhood, c.contact].join(' ').toLowerCase().indexOf(term) >= 0; });
      box.appendChild(h('div', { class: 'tablewrap' }, h('table', { class: 't resp' },
        h('thead', null, h('tr', null, h('th', null, 'Client'), h('th', null, 'Type'), h('th', null, 'Téléphone'), h('th', null, 'Quartier'), h('th', { class: 'r' }, 'Devis'), h('th', { class: 'r' }, 'Accepté'), h('th', null, 'Potentiel récurrent'))),
        h('tbody', null, rows.map(function (c) {
          var s = clientStats(c);
          return h('tr', { class: 'click', tabindex: '0', onclick: function () { A.go('#/clients/' + c.id); }, onkeydown: function (e) { if (e.key === 'Enter') A.go('#/clients/' + c.id); } },
            h('td', { class: 'first', 'data-l': 'Client' }, h('div', { class: 'strong' }, c.name), c.contact ? h('div', { class: 'small muted' }, c.contact) : null),
            h('td', { 'data-l': 'Type' }, A.CTYPES[c.type]), h('td', { 'data-l': 'Téléphone', class: 'nowrap' }, c.phone ? E.fmtPhone(c.phone) : h('span', { class: 'muted' }, 'manquant')),
            h('td', { 'data-l': 'Quartier' }, c.neighborhood || '—'), h('td', { class: 'r', 'data-l': 'Devis' }, s.qs.length), h('td', { class: 'r', 'data-l': 'Accepté' }, s.val ? E.money0(s.val) : '—'),
            h('td', { 'data-l': 'Potentiel' }, h('span', { class: 'pill t-' + (s.pot === 'Élevé' ? 'ok' : s.pot === 'Moyen' ? 'brand' : 'muted') }, s.pot)));
        })))));
    }
    draw();
    return h('div', null,
      h('div', { class: 'page-h' }, h('div', null, h('h1', { class: 'mobile-title' }, 'Clients'), h('p', { class: 'sub' }, S.customers.length + ' clients fictifs · prêts à être reliés à un futur CRM')),
        h('a', { class: 'btn brand', href: '#/devis/nouveau' }, '+ Nouveau devis')),
      h('div', { class: 'filters' }, h('div', { class: 'search' }, A.input('', function (v) { term = v.toLowerCase(); draw(); }, { ph: 'Rechercher un client', aria: 'Rechercher un client', type: 'search' }))),
      box);
  }
  function viewClient(id) {
    var c = A.byId(S.customers, id);
    if (!c) return A.empty('Client introuvable.');
    A.setTitle(c.name, ['Clients', '#/clients']);
    var s = clientStats(c);
    var props = {};
    s.qs.forEach(function (q) { var p = q.property || {}; if (!p.type) return; var k = p.type + '|' + (p.surface || ''); props[k] = props[k] || { p: p, n: 0, last: q }; props[k].n++; });
    var note = { channel: 'Appel', text: '' };
    var noteIn = A.input('', function (v) { note.text = v; }, { tag: 'textarea', ph: 'Résumé de l’échange' });
    return h('div', { class: 'stack' },
      h('div', { class: 'page-h' }, h('div', null, h('h1', null, c.name), h('p', { class: 'sub' }, A.CTYPES[c.type] + (c.contact ? ' · ' + c.contact : '') + ' · client depuis ' + (s.qs.length ? E.frDate(s.qs.map(function (q) { return q.date; }).sort()[0]) : '—'))),
        h('button', { class: 'btn brand', onclick: function () { UI.newFor = c.id; A.go('#/devis/nouveau'); } }, '+ Nouveau devis pour ce client')),
      h('div', { class: 'grid3' },
        h('div', { class: 'kpi' }, h('span', { class: 'k' }, 'Devis'), h('span', { class: 'v' }, s.qs.length), h('span', { class: 's' }, s.acc.length + ' accepté(s)')),
        h('div', { class: 'kpi' }, h('span', { class: 'k' }, 'Prestations acceptées'), h('span', { class: 'v' }, E.money0(s.val)), h('span', { class: 's' }, 'TTC, démo')),
        h('div', { class: 'kpi' }, h('span', { class: 'k' }, 'Potentiel récurrent'), h('span', { class: 'v' }, s.pot), h('span', { class: 's' }, s.why))),
      h('div', { class: 'grid2' },
        h('div', { class: 'stack' },
          h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:12px' }, 'Coordonnées'),
            h('dl', { class: 'kv' }, h('dt', null, 'Téléphone'), h('dd', null, c.phone ? E.fmtPhone(c.phone) : '—'), h('dt', null, 'E-mail'), h('dd', null, c.email || '—'),
              h('dt', null, 'Adresse'), h('dd', null, c.address || '—'), h('dt', null, 'Quartier'), h('dd', null, c.neighborhood || '—'), h('dt', null, 'Source'), h('dd', null, c.source || '—'))),
          h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:12px' }, 'Biens'),
            Object.keys(props).length ? h('div', { class: 'feed' }, Object.keys(props).map(function (k) { var x = props[k]; return h('div', { class: 'it' }, h('div', { class: 'x' }, h('b', null, A.ptypeName(x.p.type) + (x.p.surface ? ' · ' + x.p.surface + ' m²' : '')), ' · ', c.neighborhood || '', h('div', { class: 'small muted' }, x.n + ' devis · dernier : ' + x.last.ref))); })) : A.empty('Aucun bien enregistré.')),
          h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:12px' }, 'Devis'),
            s.qs.length ? h('div', null, s.qs.map(function (q) { var r = A.compute(q); return h('a', { class: 'todo', href: '#/devis/' + q.id }, h('span', { class: 'x' }, h('b', null, A.svcName(q.service) + ' · ' + E.money0(r.ttc)), h('span', null, q.ref + ' · ' + E.frDate(q.date))), A.statusPill(q.status)); })) : A.empty('Aucun devis.'))),
        h('div', { class: 'stack' },
          h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:12px' }, 'Historique des échanges'),
            h('div', { class: 'stack' }, h('div', { class: 'chips' }, ['Appel', 'WhatsApp', 'E-mail', 'Visite', 'Instagram'].map(function (ch) { return A.chip(ch, note.channel === ch, function (e) { note.channel = ch; [].forEach.call(e.target.parentNode.children, function (b) { b.setAttribute('aria-pressed', b.textContent === ch ? 'true' : 'false'); }); }, { sm: true }); })),
              noteIn, h('div', null, h('button', { class: 'btn sec sm', onclick: function () { if (!note.text.trim()) { A.toast('Écrivez un résumé de l’échange'); return; } c.comms.unshift({ date: E.TODAY, channel: note.channel, by: A.me().short, text: note.text.trim() }); A.save(); render(); A.toast('Échange ajouté'); } }, 'Ajouter l’échange'))),
            h('div', { class: 'feed', style: 'margin-top:12px' }, (c.comms || []).map(function (m) { return h('div', { class: 'it' }, h('div', { class: 'd' }, A.dayLabel(m.date)), h('div', { class: 'x' }, h('b', null, m.channel), ' · ', m.by, h('div', null, m.text))); }))),
          h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:8px' }, 'Préparation CRM'),
            h('p', { class: 'small muted' }, 'Chaque client a un identifiant stable (' + c.id + '), une source d’acquisition, ses biens, ses devis et ses échanges : la même structure pourra être reprise par le futur CRM commercial Bahia Clean.')))));
  }

  /* ---------- démarrage ---------- */
  A.start = function () {
    S = load();
    window.addEventListener('hashchange', render);
    document.getElementById('reset').addEventListener('click', resetDemo);
    document.getElementById('rolesel').addEventListener('change', function (e) { setRole(e.target.value); });
    if (!location.hash) location.hash = home();
    render();
  };
  return A;
})();
