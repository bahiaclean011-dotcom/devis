/* Bahia Clean · évaluations techniques, catalogue, règles tarifaires */
(function (A) {
  var E = window.BC_ENGINE, h = A.h, UI = A.UI;
  function S() { return A.S(); }
  function uid(p) { return p + Math.random().toString(36).slice(2, 7); }
  var KINDS = { service: 'Service', surface: 'Surface', item: 'Élément', adjust: 'Ajustement', transport: 'Déplacement' };
  var ASSESS = { none: 'Aucune', conditional: 'Selon le cas', remote: 'À distance', onsite: 'Visite sur place' };

  /* =================== ÉVALUATIONS =================== */
  var MODE = { onsite: 'Visite sur place', remote: 'À distance' };
  var AST = { pending: 'À planifier / en attente', scheduled: 'Planifiée', done: 'Terminée' };
  function monday(d) { var t = new Date(d + 'T12:00:00'); var wd = (t.getDay() + 6) % 7; t.setDate(t.getDate() - wd); return t.toISOString().slice(0, 10); }
  A.views.assessments = function () {
    A.setTitle('Évaluations techniques');
    if (UI.assessMine == null) UI.assessMine = UI.role === 'assessor';
    if (UI.calWeek == null) UI.calWeek = 0;
    var me = A.ROLES.assessor.user;
    var list = S().assessments.filter(function (a) { return !(UI.assessMine && UI.role === 'assessor') || a.assessor === me; });
    function group(f) { return list.filter(f).sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; }); }
    var remote = group(function (a) { return a.mode === 'remote' && a.status !== 'done'; });
    var visits = group(function (a) { return a.mode === 'onsite' && a.status !== 'done'; });
    var done = group(function (a) { return a.status === 'done'; });

    var start = A.addDays(monday(E.TODAY), UI.calWeek * 7);
    var cal = h('div', { class: 'cal' });
    var days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    for (var i = 0; i < 7; i++) {
      var d = A.addDays(start, i);
      var evs = list.filter(function (a) { return a.date === d && (a.mode === 'onsite' || a.time || a.status === 'done'); });
      cal.appendChild(h('div', { class: 'day' + (d === E.TODAY ? ' today' : '') + (i > 4 ? ' we' : '') }, h('div', { class: 'dn' }, days[i] + ' ' + E.frDate(d).slice(0, 5)),
        evs.map(function (a) { var q = A.byId(S().quotes, a.quoteId); return h('a', { class: 'ev ' + (a.status === 'done' ? 'done' : a.mode), href: '#/evaluations/' + a.id }, h('b', null, (a.time || '') + ' ' + A.custOf(q).name), h('div', null, MODE[a.mode] + ' · ' + A.userName(a.assessor))); })));
    }
    function card(a) {
      var q = A.byId(S().quotes, a.quoteId), c = A.custOf(q), p = q.property || {};
      return h('a', { class: 'todo', href: '#/evaluations/' + a.id }, h('span', { class: 'dot', style: 'background:' + (a.status === 'done' ? 'var(--ok)' : a.mode === 'onsite' ? 'var(--warn)' : 'var(--info)') }),
        h('span', { class: 'x' }, h('b', null, c.name + ' · ' + A.svcName(q.service)), h('span', null, A.ptypeName(p.type) + (p.surface ? ' ' + p.surface + ' m²' : '') + ' · ' + (c.neighborhood || '—') + ' · ' + q.ref)),
        h('span', { class: 'small', style: 'text-align:right' }, a.date ? h('b', null, A.dayLabel(a.date) + ' ' + (a.time || '')) : h('span', { class: 'muted' }, 'à planifier'), h('div', { class: 'muted' }, A.userName(a.assessor))));
    }
    function sec(title, arr, empty) { return h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, title), h('span', { class: 'pill t-muted flat' }, arr.length)), arr.length ? h('div', null, arr.map(card)) : A.empty(empty)); }
    return h('div', { class: 'stack' },
      h('div', { class: 'page-h' }, h('div', null, h('h1', { class: 'mobile-title' }, 'Évaluations'), h('p', { class: 'sub' }, UI.role === 'sales' ? 'Lecture seule pour le commercial : suivez l’avancement des évaluations de vos devis.' : 'Les évaluations terminées mettent à jour le devis lié (heures, équipe, périmètre).')),
        UI.role === 'assessor' ? h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: UI.assessMine, onchange: function (e) { UI.assessMine = e.target.checked; A.render(); } }), 'Mes évaluations seulement') : null),
      h('div', { class: 'kpis' },
        h('div', { class: 'kpi' }, h('span', { class: 'k' }, 'À distance en attente'), h('span', { class: 'v' }, remote.length)),
        h('div', { class: 'kpi' }, h('span', { class: 'k' }, 'Visites planifiées'), h('span', { class: 'v' }, visits.filter(function (a) { return a.status === 'scheduled'; }).length)),
        h('div', { class: 'kpi' }, h('span', { class: 'k' }, 'À planifier'), h('span', { class: 'v' }, list.filter(function (a) { return a.status === 'pending' && a.mode === 'onsite'; }).length)),
        h('div', { class: 'kpi' }, h('span', { class: 'k' }, 'Terminées'), h('span', { class: 'v' }, done.length))),
      h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Calendrier'), h('div', { class: 'row' },
        h('button', { class: 'iconbtn', 'aria-label': 'Semaine précédente', onclick: function () { UI.calWeek--; A.render(); } }, '‹'),
        h('span', { class: 'small', style: 'min-width:150px;text-align:center' }, 'Semaine du ' + E.frDate(start)),
        h('button', { class: 'iconbtn', 'aria-label': 'Semaine suivante', onclick: function () { UI.calWeek++; A.render(); } }, '›'))), cal),
      h('div', { class: 'grid2' }, sec('Visites techniques', visits, 'Aucune visite en cours.'), sec('Évaluations à distance', remote, 'Aucune évaluation à distance en attente.')),
      sec('Terminées', done, 'Aucune évaluation terminée.'));
  };

  A.views.assessment = function (id) {
    var a = A.byId(S().assessments, id);
    if (!a) return A.empty('Évaluation introuvable.');
    var q = A.byId(S().quotes, a.quoteId), c = A.custOf(q), p = q.property || {};
    var r = A.compute(q);
    A.setTitle('Évaluation ' + a.id, ['Évaluations', '#/evaluations']);
    var canEdit = UI.role === 'assessor' || UI.role === 'admin';
    var W = A.clone(a);
    var allEquip = {};
    S().services.forEach(function (s) { (s.equipment || []).forEach(function (e) { allEquip[e] = 1; }); });
    r.internal.equipment.forEach(function (e) { allEquip[e.name] = 1; });
    (W.equipment || []).forEach(function (e) { allEquip[e] = 1; });

    var demand = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Demande'), h('a', { href: '#/devis/' + q.id, class: 'small' }, q.ref)),
      h('dl', { class: 'kv' },
        h('dt', null, 'Client'), h('dd', null, c.name), h('dt', null, 'Téléphone'), h('dd', null, c.phone ? E.fmtPhone(c.phone) : '—'),
        h('dt', null, 'Adresse'), h('dd', null, [c.address, c.neighborhood].filter(Boolean).join(', ') || '—'),
        h('dt', null, 'Service'), h('dd', null, A.svcName(q.service) + ((q.addons || []).length ? ' + ' + q.addons.map(A.svcName).join(', ') : '')),
        h('dt', null, 'Bien'), h('dd', null, A.ptypeName(p.type) + (p.surface ? ' · ' + p.surface + ' m²' : '') + (p.floors ? ' · ' + p.floors + ' niveau(x)' : '')),
        h('dt', null, 'Surfaces'), h('dd', null, (q.surfaces || []).map(function (s) { return s.qty + ' ' + E.unitName(s.unit) + ' ' + (A.byId(S().materials, s.material) || {}).name; }).join(', ') || '—'),
        h('dt', null, 'Éléments'), h('dd', null, (q.items || []).map(function (x) { return x.qty + ' × ' + (A.byId(S().items, x.item) || {}).name; }).join(', ') || '—'),
        h('dt', null, 'État'), h('dd', null, A.condName(q.condition.level) + (q.condition.flags.length ? ' · ' + q.condition.flags.map(A.flagName).join(', ') : ''))),
      q.condition.instructions ? h('p', { class: 'small', style: 'margin-top:10px' }, h('b', null, 'Instructions : '), q.condition.instructions) : null,
      r.assessment.reasons.length ? h('div', { class: 'reasons' }, r.assessment.reasons.map(function (x) { return h('div', { class: 'reason' }, A.pathPill(x.path), h('span', null, x.text)); })) : null);

    var photos = h('div', { class: 'media' });
    function drawPhotos() {
      photos.innerHTML = '';
      W.photos.forEach(function (m, i) {
        photos.appendChild(h('figure', null, m.url ? h('img', { src: m.url, alt: m.name }) : h('span', null, '▧ ' + m.name + (m.demo ? ' (démo)' : '')),
          canEdit ? h('button', { type: 'button', 'aria-label': 'Retirer', onclick: function () { W.photos.splice(i, 1); drawPhotos(); } }, '✕') : null));
      });
      if (canEdit) {
        var fi = h('input', { type: 'file', accept: 'image/*,video/*', multiple: true, class: 'sr', id: 'afile' });
        fi.addEventListener('change', function () { [].forEach.call(fi.files, function (f) { W.photos.push({ name: f.name, url: URL.createObjectURL(f) }); }); drawPhotos(); });
        photos.appendChild(fi);
        photos.appendChild(h('label', { for: 'afile', class: 'drop', style: 'width:108px;height:84px;display:flex;align-items:center;justify-content:center;border-radius:8px;flex-direction:column' }, h('span', { style: 'font-size:20px' }, '+'), 'Ajouter'));
      }
    }
    drawPhotos();

    var impact = h('div');
    function drawImpact() {
      impact.innerHTML = '';
      if (UI.role !== 'admin') return;
      var t = A.clone(q); t.assessment = t.assessment || {}; t.assessment.result = { hours: W.hours, workers: W.workers, feasibility: 'tmp' };
      var rr = E.compute(S(), t, 'admin');
      impact.appendChild(h('div', { class: 'internal pad', style: 'padding:12px 14px' }, h('div', { class: 'row between' }, h('b', { class: 'small' }, 'Effet sur la rentabilité'), h('span', { class: 'lock' }, 'Direction')),
        h('p', { class: 'small', style: 'margin-top:6px' }, 'Avec ' + (W.hours || r.internal.hours.toFixed(1)) + ' h et ' + (W.workers || r.internal.workers) + ' pers. : coûts directs ' + E.money0(rr.internal.direct) + ', marge ' + Math.round(rr.internal.marginPct) + ' % (minimum ' + Math.round(rr.internal.minMarginPct) + ' %). Prix recommandé ' + E.money0(rr.internal.recommended) + ' HT.')));
    }
    drawImpact();

    var form;
    if (canEdit) {
      var assessors = S().users.filter(function (u) { return u.role === 'assessor'; });
      form = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Constat technique'), h('span', { class: 'pill t-' + (W.status === 'done' ? 'ok' : 'info') }, AST[W.status])),
        h('div', { class: 'stack' },
          h('div', { class: 'fgrid' },
            A.field('Type', A.select(W.mode, [{ v: 'remote', l: MODE.remote }, { v: 'onsite', l: MODE.onsite }], function (v) { W.mode = v; })),
            A.field('Évaluateur', A.select(W.assessor, assessors.map(function (u) { return { v: u.id, l: u.name }; }), function (v) { W.assessor = v; }, {})),
            A.field('Date', A.input(W.date, function (v) { W.date = v; }, { type: 'date' })),
            A.field('Heure', A.input(W.time, function (v) { W.time = v; }, { type: 'time' }))),
          A.field('Notes d’évaluation', A.input(W.notes, function (v) { W.notes = v; }, { tag: 'textarea', ph: 'Constat, difficultés, risques…' })),
          h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Photos du bien'), photos),
          h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Matériel nécessaire'), h('div', { class: 'chips' }, Object.keys(allEquip).map(function (e) {
            var on = W.equipment.indexOf(e) >= 0;
            return A.chip(e, on, function (ev) { if (W.equipment.indexOf(e) >= 0) W.equipment = W.equipment.filter(function (x) { return x !== e; }); else W.equipment.push(e); ev.target.setAttribute('aria-pressed', W.equipment.indexOf(e) >= 0 ? 'true' : 'false'); }, { sm: true });
          }))),
          h('div', { class: 'fgrid' },
            A.field('Heures de travail estimées', h('div', { class: 'suffix' }, A.input(W.hours, function (v) { W.hours = v === '' ? null : v; drawImpact(); }, { num: true, ph: String(Math.round(r.internal.hours * 10) / 10) }), h('span', null, 'h')), { hint: 'Calcul automatique : ' + E.num(r.internal.hours) + ' h' }),
            A.field('Personnes', A.stepper(W.workers, function (v) { W.workers = v === '' ? null : v; drawImpact(); }, { min: 1 }), { hint: 'Proposé : ' + r.internal.workers })),
          A.field('Recommandations techniques', A.input(W.recommendations, function (v) { W.recommendations = v; }, { tag: 'textarea', ph: 'Ex. prévoir 2 jours, commencer par l’étage, produit pH neutre sur marbre' })),
          A.field('Périmètre validé', A.input(W.scope, function (v) { W.scope = v; }, { tag: 'textarea', ph: 'Ce qui sera fait, et ce qui ne le sera pas' }), { hint: 'Repris sur le devis du client.' }),
          h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Faisabilité'), h('div', { class: 'chips' }, [['ok', 'Faisable'], ['cond', 'Faisable sous conditions'], ['no', 'Non faisable']].map(function (f) {
            return A.chip(f[1], W.feasibility === f[0], function (ev) { W.feasibility = f[0]; [].forEach.call(ev.target.parentNode.children, function (b) { b.setAttribute('aria-pressed', b === ev.target ? 'true' : 'false'); }); });
          }))),
          h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: W.priceApproval, onchange: function (e) { W.priceApproval = e.target.checked; } }), 'Validation du prix par la Direction requise'),
          impact,
          h('div', { class: 'row' },
            h('button', { class: 'btn sec', onclick: function () { if (W.date && W.status === 'pending' && W.mode === 'onsite') W.status = 'scheduled'; Object.assign(a, W); A.save(); A.toast('Évaluation enregistrée'); A.render(); } }, 'Enregistrer'),
            h('button', { class: 'btn brand', onclick: finish }, 'Terminer et transmettre au devis'))));
    } else {
      form = h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Constat technique'), h('span', { class: 'pill t-' + (a.status === 'done' ? 'ok' : 'info') }, AST[a.status])),
        h('dl', { class: 'kv' }, h('dt', null, 'Évaluateur'), h('dd', null, A.userName(a.assessor)), h('dt', null, 'Date'), h('dd', null, a.date ? E.frDate(a.date) + ' ' + (a.time || '') : 'à planifier'),
          h('dt', null, 'Heures'), h('dd', null, a.hours ? a.hours + ' h' : '—'), h('dt', null, 'Personnes'), h('dd', null, a.workers || '—'), h('dt', null, 'Faisabilité'), h('dd', null, { ok: 'Faisable', cond: 'Sous conditions', no: 'Non faisable' }[a.feasibility] || '—')),
        a.notes ? h('p', { class: 'small', style: 'margin-top:10px' }, a.notes) : null, h('div', { style: 'margin-top:10px' }, photos));
    }
    function finish() {
      if (!W.feasibility) { A.toast('Indiquez la faisabilité avant de terminer'); return; }
      if (W.feasibility !== 'no' && !W.hours) { A.toast('Indiquez les heures estimées'); return; }
      W.status = 'done'; if (!W.date) W.date = E.TODAY;
      Object.assign(a, W);
      q.assessment = q.assessment || {};
      q.assessment.result = { by: A.userName(a.assessor), date: E.TODAY, hours: a.hours, workers: a.workers, notes: a.notes, feasibility: a.feasibility, scope: a.scope, recommendations: a.recommendations, equipment: a.equipment };
      var res = E.compute(S(), q, 'admin');
      q.status = a.feasibility === 'no' || a.priceApproval ? 'approval' : E.statusFor(S(), q, res);
      q.nextAction = { date: E.TODAY, text: q.status === 'approval' ? 'Valider le prix après évaluation' : 'Envoyer le devis au client' };
      A.log(q, 'Évaluation ' + a.id + ' terminée par ' + A.userName(a.assessor) + ' · ' + { ok: 'faisable', cond: 'faisable sous conditions', no: 'non faisable' }[a.feasibility]);
      A.addVersion(q, 'Mis à jour après évaluation (' + (a.hours || '—') + ' h, ' + (a.workers || '—') + ' pers.)');
      A.save(); A.toast('Évaluation transmise · devis ' + q.ref + ' : ' + A.status(q.status).name); A.go('#/devis/' + q.id);
    }
    return h('div', { class: 'stack' },
      h('div', { class: 'page-h' }, h('div', null, h('div', { class: 'row' }, h('h1', null, MODE[a.mode] + ' · ' + c.name), h('span', { class: 'pill t-' + (a.mode === 'onsite' ? 'warn' : 'info') }, a.date ? A.dayLabel(a.date) + ' ' + (a.time || '') : 'à planifier')),
        h('p', { class: 'sub' }, 'Liée au devis ' + q.ref + ' · ' + A.status(q.status).name))),
      h('div', { class: 'grid2' }, demand, form));
  };

  /* =================== CATALOGUE =================== */
  A.views.catalogue = function () {
    A.setTitle('Catalogue');
    UI.catTab = UI.catTab || 'services';
    var admin = UI.role === 'admin';
    var tabs = [['services', 'Services'], ['materials', 'Surfaces et matériaux'], ['items', 'Éléments et mobilier'], ['zones', 'Zones de déplacement']];
    var body;
    if (UI.catTab === 'services') {
      var term = '';
      body = h('div', { class: 'stack' });
      var grid = h('div', { class: 'cards wide', style: 'grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px' });
      var drawS = function () {
        grid.innerHTML = '';
        S().services.filter(function (s) { return !term || (s.name + s.description + s.category).toLowerCase().indexOf(term) >= 0; }).forEach(function (s) {
          grid.appendChild(h('article', { class: 'card pad svc-card' },
            h('div', { class: 'row between' }, h('h3', null, s.name), h('span', { class: 'pill t-' + (s.status === 'active' ? 'ok' : 'muted') }, { active: 'Disponible', inactive: 'Indisponible', draft: 'Brouillon' }[s.status])),
            h('div', { class: 'small muted' }, s.category + ' · ' + s.pricingMethod + ' · évaluation : ' + ASSESS[s.assessment].toLowerCase()),
            h('p', { class: 'small' }, s.description),
            h('details', null, h('summary', { class: 'small', style: 'cursor:pointer;color:var(--brand-ink);font-weight:600' }, 'Détails'),
              h('div', { class: 'stack', style: 'gap:10px;margin-top:10px' },
                block('Inclus', s.included), block('Exclu', s.excluded), block('Types de biens', s.propertyTypes.map(A.ptypeName)),
                block('Informations à demander', s.requiredInfo), block('Matériel', s.equipment), block('Options proposées', (s.options || []).map(A.svcName)), block('Incompatible avec', (s.incompatibleWith || []).map(A.svcName)))),
            admin ? h('div', { class: 'row' }, h('button', { class: 'btn sec sm', onclick: function () { serviceModal(s); } }, 'Modifier'),
              h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: s.status === 'active', onchange: function (e) { s.status = e.target.checked ? 'active' : 'inactive'; A.save(); A.toast(s.name + ' : ' + (e.target.checked ? 'disponible' : 'indisponible')); A.render(); } }), 'Disponible')) : null));
        });
      };
      body.appendChild(h('div', { class: 'filters' }, h('div', { class: 'search' }, A.input('', function (v) { term = v.toLowerCase(); drawS(); }, { type: 'search', ph: 'Rechercher un service', aria: 'Rechercher un service' })),
        admin ? h('button', { class: 'btn', onclick: function () { serviceModal(null); } }, '+ Ajouter un service') : null));
      body.appendChild(grid); drawS();
    } else if (UI.catTab === 'materials') {
      body = h('div', { class: 'stack' }, admin ? h('div', null, h('button', { class: 'btn', onclick: materialModal }, '+ Ajouter un matériau')) : null,
        h('div', { class: 'card' }, h('table', { class: 't resp' }, h('thead', null, h('tr', null, h('th', null, 'Matériau'), h('th', null, 'Unités proposées'), h('th', null, 'Règles actives'))),
          h('tbody', null, S().materials.map(function (m) {
            var rs = S().rules.filter(function (r) { return r.kind === 'surface' && r.ref === m.id && r.active; });
            var missing = m.units.filter(function (u) { return !rs.some(function (r) { return r.unit === u; }); });
            return h('tr', null, h('td', { class: 'first', 'data-l': 'Matériau' }, h('b', null, m.name)), h('td', { 'data-l': 'Unités' }, m.units.map(E.unitName).join(', ')),
              h('td', { 'data-l': 'Règles' }, rs.length ? rs.map(function (r) { return h('a', { href: '#/regles/' + r.id, style: 'margin-right:8px' }, r.id); }) : null, missing.length ? h('span', { class: 'pill t-err' }, 'Tarif manquant : ' + missing.map(E.unitName).join(', ')) : null));
          })))));
    } else if (UI.catTab === 'items') {
      body = h('div', { class: 'stack' }, admin ? h('div', null, h('button', { class: 'btn', onclick: itemModal }, '+ Ajouter un élément')) : null,
        h('div', { class: 'card' }, h('table', { class: 't resp' }, h('thead', null, h('tr', null, h('th', null, 'Élément'), h('th', null, 'Unité'), h('th', null, 'Variantes'), h('th', null, 'Règles actives'))),
          h('tbody', null, S().items.map(function (it) {
            var rs = S().rules.filter(function (r) { return r.kind === 'item' && r.ref === it.id && r.active; });
            var vm = it.variants.filter(function (v) { return !rs.some(function (r) { return !r.variant || r.variant === v.id; }); });
            return h('tr', null, h('td', { class: 'first', 'data-l': 'Élément' }, h('b', null, it.name)), h('td', { 'data-l': 'Unité' }, E.unitName(it.unit)), h('td', { 'data-l': 'Variantes' }, it.variants.map(function (v) { return v.name; }).join(', ') || '—'),
              h('td', { 'data-l': 'Règles' }, rs.map(function (r) { return h('a', { href: '#/regles/' + r.id, style: 'margin-right:8px' }, r.id); }), !rs.length || vm.length ? h('span', { class: 'pill t-err' }, 'Tarif manquant' + (vm.length ? ' : ' + vm.map(function (v) { return v.name; }).join(', ') : '')) : null));
          })))));
    } else {
      body = h('div', { class: 'grid3' }, S().zones.map(function (z) {
        var r = S().rules.filter(function (x) { return x.kind === 'transport' && x.ref === z.id && x.active; })[0];
        return h('section', { class: 'card pad' }, h('h3', null, z.name), h('p', { class: 'small muted', style: 'margin:4px 0 10px' }, r ? 'Déplacement facturé ' + E.money0(r.transportPrice) + ' · coût ' + E.money0(r.transportCost) : 'Pas de tarif'), h('div', { class: 'chips' }, z.neighborhoods.map(function (n) { return h('span', { class: 'pill t-muted flat' }, n); })));
      }));
    }
    return h('div', null,
      h('div', { class: 'page-h' }, h('div', null, h('h1', { class: 'mobile-title' }, 'Catalogue'), h('p', { class: 'sub' }, admin ? 'Services, matériaux et éléments : tout se modifie ici, sans toucher au code.' : 'Lecture seule. Seule la Direction peut modifier le catalogue.'))),
      h('div', { class: 'tabsbar', role: 'tablist' }, tabs.map(function (t) { return h('button', { role: 'tab', 'aria-selected': UI.catTab === t[0] ? 'true' : 'false', onclick: function () { UI.catTab = t[0]; A.render(); } }, t[1]); })),
      body);
    function block(l, arr) { return h('div', null, h('div', { class: 'lbl' }, l), arr && arr.length ? h('ul', null, arr.map(function (x) { return h('li', null, x); })) : h('span', { class: 'small muted' }, '—')); }
  };
  function lines(arr) { return (arr || []).join('\n'); }
  function unlines(s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function multiChips(all, sel, onchange) {
    var w = h('div', { class: 'chips' });
    all.forEach(function (o) {
      w.appendChild(A.chip(o.l, sel.indexOf(o.v) >= 0, function (e) { var i = sel.indexOf(o.v); if (i >= 0) sel.splice(i, 1); else sel.push(o.v); e.target.setAttribute('aria-pressed', sel.indexOf(o.v) >= 0 ? 'true' : 'false'); if (onchange) onchange(); }, { sm: true }));
    });
    return w;
  }
  function serviceModal(s) {
    var isNew = !s;
    var W = s ? A.clone(s) : { id: '', name: '', category: 'Professionnel', status: 'draft', description: '', included: [], excluded: [], propertyTypes: [], pricingMethod: 'Forfait + surfaces', requiredInfo: [], equipment: [], assessment: 'none', options: [], incompatibleWith: [] };
    var T = { inc: lines(W.included), exc: lines(W.excluded), req: lines(W.requiredInfo), eq: lines(W.equipment) };
    var others = S().services.filter(function (x) { return x.id !== W.id; }).map(function (x) { return { v: x.id, l: x.name }; });
    var body = h('div', { class: 'stack' },
      h('div', { class: 'fgrid' },
        A.field('Nom du service', A.input(W.name, function (v) { W.name = v; }), { req: true }),
        A.field('Catégorie', A.select(W.category, ['Résidentiel', 'Professionnel', 'Spécialisé'].map(function (x) { return { v: x, l: x }; }), function (v) { W.category = v; })),
        A.field('Description', A.input(W.description, function (v) { W.description = v; }, { tag: 'textarea' }), { full: true }),
        A.field('Tâches incluses (une par ligne)', A.input(T.inc, function (v) { T.inc = v; }, { tag: 'textarea' })),
        A.field('Tâches exclues (une par ligne)', A.input(T.exc, function (v) { T.exc = v; }, { tag: 'textarea' })),
        A.field('Méthode de prix', A.input(W.pricingMethod, function (v) { W.pricingMethod = v; }), { hint: 'Ex. Forfait + surfaces, À l’unité, Sur devis après évaluation' }),
        A.field('Évaluation requise', A.select(W.assessment, Object.keys(ASSESS).map(function (k) { return { v: k, l: ASSESS[k] }; }), function (v) { W.assessment = v; })),
        A.field('Informations à demander (une par ligne)', A.input(T.req, function (v) { T.req = v; }, { tag: 'textarea' })),
        A.field('Matériel nécessaire (un par ligne)', A.input(T.eq, function (v) { T.eq = v; }, { tag: 'textarea' })),
        A.field('Disponibilité', A.select(W.status, [{ v: 'active', l: 'Disponible' }, { v: 'inactive', l: 'Indisponible' }, { v: 'draft', l: 'Brouillon' }], function (v) { W.status = v; }))),
      h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Types de biens concernés'), multiChips(S().propertyTypes.map(function (p) { return { v: p.id, l: p.name }; }), W.propertyTypes)),
      h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Options proposées'), multiChips(others, W.options)),
      h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Incompatible avec'), multiChips(others, W.incompatibleWith)));
    A.modal(isNew ? 'Ajouter un service' : 'Modifier · ' + s.name, body, [{ label: 'Annuler', cls: 'sec' }, { label: 'Enregistrer', onclick: function () {
      if (!W.name.trim()) { A.toast('Le nom est obligatoire'); return false; }
      W.included = unlines(T.inc); W.excluded = unlines(T.exc); W.requiredInfo = unlines(T.req); W.equipment = unlines(T.eq);
      if (isNew) { W.id = W.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 20) + '-' + uid(''); S().services.push(W); }
      else Object.assign(s, W);
      A.save(); A.toast(isNew ? 'Service ajouté · créez sa règle de prix dans Règles tarifaires' : 'Service mis à jour'); A.render();
    } }]);
  }
  function materialModal() {
    var W = { name: '', units: ['m2'] };
    A.modal('Ajouter un matériau', h('div', { class: 'stack' }, A.field('Nom', A.input('', function (v) { W.name = v; }, { ph: 'Ex. Pierre naturelle' }), { req: true }),
      h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Unités'), multiChips(['m2', 'ml', 'u', 'h'].map(function (u) { return { v: u, l: E.unitName(u) }; }), W.units))),
      [{ label: 'Annuler', cls: 'sec' }, { label: 'Ajouter', onclick: function () { if (!W.name.trim() || !W.units.length) { A.toast('Nom et unité obligatoires'); return false; } S().materials.push({ id: 'm-' + uid(''), name: W.name.trim(), units: W.units }); A.save(); A.toast('Matériau ajouté · le contrôle de cohérence signale le tarif manquant'); A.render(); } }]);
  }
  function itemModal() {
    var W = { name: '', unit: 'u', variants: '' };
    A.modal('Ajouter un élément', h('div', { class: 'stack' }, A.field('Nom', A.input('', function (v) { W.name = v; }, { ph: 'Ex. Store vénitien' }), { req: true }),
      A.field('Unité', A.select('u', [{ v: 'u', l: 'unité' }, { v: 'm2', l: 'm²' }, { v: 'place', l: 'place' }], function (v) { W.unit = v; })),
      A.field('Variantes (séparées par des virgules)', A.input('', function (v) { W.variants = v; }, { ph: 'Ex. petit, moyen, grand' }), { hint: 'Facultatif' })),
      [{ label: 'Annuler', cls: 'sec' }, { label: 'Ajouter', onclick: function () { if (!W.name.trim()) { A.toast('Nom obligatoire'); return false; }
        S().items.push({ id: 'i-' + uid(''), name: W.name.trim(), unit: W.unit, variants: W.variants.split(',').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { return { id: x.toLowerCase().replace(/\s+/g, '-'), name: x }; }) });
        A.save(); A.toast('Élément ajouté · le contrôle de cohérence signale le tarif manquant'); A.render(); } }]);
  }

  /* =================== RÈGLES =================== */
  function targetName(r) {
    if (r.kind === 'service') return A.svcName(r.ref);
    if (r.kind === 'surface') return ((A.byId(S().materials, r.ref) || {}).name || r.ref) + ' · ' + E.unitName(r.unit);
    if (r.kind === 'item') { var it = A.byId(S().items, r.ref) || { variants: [] }; var v = A.byId(it.variants, r.variant); return (it.name || r.ref) + (v ? ' · ' + v.name : ''); }
    if (r.kind === 'adjust') { var a = S().adjustments.filter(function (x) { return x.key === r.ref; })[0]; return a ? a.name : r.ref; }
    if (r.kind === 'transport') return (A.byId(S().zones, r.ref) || {}).name || r.ref;
    return r.ref;
  }
  function priceText(r) {
    if (r.kind === 'adjust') return (r.pct > 0 ? '+' : '') + r.pct + ' %';
    if (r.kind === 'transport') return E.money0(r.transportPrice);
    var t = E.money(r.basePrice) + (r.unit ? ' / ' + E.unitName(r.unit) : '');
    if (r.ranges && r.ranges.length) t = r.ranges.map(function (g) { return E.money0(g.price); }).join(' → ') + ' / ' + E.unitName(r.unit);
    return t;
  }
  function scopeText(v, fn) { return !v || v === '*' ? 'Tous' : (Array.isArray(v) ? v : [v]).map(fn).join(', '); }
  A.views.rules = function () {
    A.setTitle('Règles tarifaires');
    UI.rTab = UI.rTab || 'list';
    var diag = E.diagnose(S());
    var nb = diag.filter(function (d) { return d.level === 'block' || d.level === 'approval'; }).length;
    var tabs = [['list', 'Règles'], ['diag', 'Contrôle de cohérence'], ['test', 'Tester un devis'], ['settings', 'Paramètres généraux']];
    var body = { list: rulesList, diag: function () { return diagView(diag); }, test: tester, settings: settingsView }[UI.rTab]();
    return h('div', null,
      h('div', { class: 'page-h' }, h('div', null, h('h1', { class: 'mobile-title' }, 'Règles tarifaires'), h('p', { class: 'sub' }, 'Chaque prix vient d’une règle versionnée. Aucun tarif n’est écrit dans le code. ', h('span', { class: 'tag demo' }, 'tarifs de démonstration'))),
        h('a', { class: 'btn', href: '#/regles/nouvelle' }, '+ Nouvelle règle')),
      h('div', { class: 'tabsbar', role: 'tablist' }, tabs.map(function (t) { return h('button', { role: 'tab', 'aria-selected': UI.rTab === t[0] ? 'true' : 'false', onclick: function () { UI.rTab = t[0]; A.render(); } }, t[1], t[0] === 'diag' && nb ? h('span', { class: 'n' }, nb) : null); })),
      body);
  };
  function rulesList() {
    UI.rKind = UI.rKind || 'all'; if (UI.rActive == null) UI.rActive = false;
    var term = '';
    var box = h('div', { class: 'card' });
    var conflictIds = {}; E.diagnose(S()).forEach(function (d) { (d.rules || []).forEach(function (id) { conflictIds[id] = d.level; }); });
    function draw() {
      box.innerHTML = '';
      var rows = S().rules.filter(function (r) { return (UI.rKind === 'all' || r.kind === UI.rKind) && (!UI.rActive || r.active) && (!term || (r.id + r.name + targetName(r)).toLowerCase().indexOf(term) >= 0); });
      box.appendChild(h('div', { class: 'tablewrap' }, h('table', { class: 't resp' },
        h('thead', null, h('tr', null, h('th', null, 'Règle'), h('th', null, 'Type'), h('th', null, 'Cible'), h('th', null, 'Service · biens'), h('th', { class: 'r' }, 'Prix'), h('th', { class: 'r' }, 'Min.'), h('th', { class: 'r' }, 'Prio.'), h('th', null, 'En vigueur'), h('th', null, 'Active'))),
        h('tbody', null, rows.map(function (r) {
          return h('tr', { class: 'click' + (r.active ? '' : ' off'), tabindex: '0', onclick: function (e) { if (e.target.closest('label')) return; A.go('#/regles/' + r.id); }, onkeydown: function (e) { if (e.key === 'Enter') A.go('#/regles/' + r.id); } },
            h('td', { class: 'first', 'data-l': 'Règle' }, h('div', { class: 'strong' }, r.name), h('div', { class: 'small muted' }, r.id + ' · v' + r.version, conflictIds[r.id] ? h('span', { class: 'pill t-err', style: 'margin-left:6px' }, 'conflit') : null)),
            h('td', { 'data-l': 'Type' }, KINDS[r.kind]), h('td', { 'data-l': 'Cible' }, targetName(r)),
            h('td', { 'data-l': 'Portée', class: 'small' }, scopeText(r.service, A.svcName) + ' · ' + scopeText(r.propertyTypes, A.ptypeName)),
            h('td', { class: 'r nowrap', 'data-l': 'Prix' }, priceText(r)), h('td', { class: 'r', 'data-l': 'Min.' }, r.minCharge ? E.money0(r.minCharge) : '—'),
            h('td', { class: 'r', 'data-l': 'Priorité' }, r.priority), h('td', { class: 'small nowrap', 'data-l': 'En vigueur' }, E.frDate(r.effectiveFrom) + (r.effectiveTo ? ' → ' + E.frDate(r.effectiveTo) : ' →')),
            h('td', { 'data-l': 'Active' }, h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: r.active, 'aria-label': 'Activer ' + r.name, onchange: function (e) { r.active = e.target.checked; r.history.push({ version: r.version, date: E.TODAY, by: A.me().short, note: r.active ? 'Activée' : 'Désactivée' }); A.save(); A.toast(r.id + (r.active ? ' activée' : ' désactivée')); A.render(); } }))));
        })))));
    }
    var segs = h('div', { class: 'seg' }, [['all', 'Toutes']].concat(Object.keys(KINDS).map(function (k) { return [k, KINDS[k]]; })).map(function (k) {
      return h('button', { type: 'button', 'aria-pressed': UI.rKind === k[0] ? 'true' : 'false', onclick: function () { UI.rKind = k[0]; A.render(); } }, k[1], h('span', { class: 'n' }, S().rules.filter(function (r) { return k[0] === 'all' || r.kind === k[0]; }).length));
    }));
    draw();
    return h('div', null, h('div', { class: 'filters' }, h('div', { class: 'search' }, A.input('', function (v) { term = v.toLowerCase(); draw(); }, { type: 'search', ph: 'Rechercher une règle', aria: 'Rechercher une règle' })),
      h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: UI.rActive, onchange: function (e) { UI.rActive = e.target.checked; draw(); } }), 'Actives seulement')),
      h('div', { style: 'margin-bottom:14px' }, segs), box);
  }
  function diagView(diag) {
    var groups = [['overlap', 'Chevauchements', 'Deux règles couvrent le même cas : le devis est bloqué au lieu de choisir au hasard.'], ['missing', 'Tarifs manquants', 'Le catalogue propose ces cas sans prix : le commercial verra « Tarif manquant » et la Direction devra fixer le prix.'], ['incompatible', 'Incompatibilités', 'Combinaisons interdites ou règles qui ne peuvent jamais s’appliquer.'], ['invalid', 'Règles incomplètes', 'Prix absent, dates ou tranches incohérentes.']];
    var badge = { block: ['err', 'Bloquant'], approval: ['warn', 'Approbation'], warn: ['warn', 'À vérifier'], info: ['muted', 'Info'] };
    return h('div', { class: 'stack' }, h('p', { class: 'muted' }, 'Contrôle automatique à chaque modification. ' + (diag.length ? diag.length + ' point(s) détecté(s).' : 'Aucun problème.')),
      groups.map(function (g) {
        var ds = diag.filter(function (d) { return d.type === g[0]; });
        return h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('div', null, h('h2', null, g[1]), h('p', null, g[2])), h('span', { class: 'pill t-' + (ds.length ? 'err' : 'ok') + ' flat' }, ds.length || 'OK')),
          ds.length ? ds.map(function (d) {
            return h('div', { class: 'diag' }, h('span', { class: 'pill t-' + badge[d.level][0] }, badge[d.level][1]), h('div', { class: 'x' }, h('b', null, d.title), h('p', null, d.text), d.fix ? h('div', { class: 'fix' }, '→ ' + d.fix) : null),
              h('div', { class: 'row' }, (d.rules || []).map(function (id) { return h('a', { class: 'btn sec sm', href: '#/regles/' + id }, id); }),
                d.type === 'missing' && d.ref ? h('a', { class: 'btn sm', href: '#/regles/nouvelle', onclick: function () { UI.newRule = d.ref; } }, 'Créer la règle') : null));
          }) : h('p', { class: 'small muted' }, 'Rien à signaler.'));
      }));
  }

  /* ---------- éditeur de règle ---------- */
  function blankRule(pre) {
    pre = pre || {};
    var next = S().rules.reduce(function (m, r) { return Math.max(m, +r.id.slice(2)); }, 0) + 1;
    return { id: 'R-' + String(next).padStart(3, '0'), name: '', kind: pre.kind || 'surface', active: true, version: 0, priority: 10, effectiveFrom: E.TODAY, effectiveTo: '',
      service: '*', propertyTypes: '*', ref: pre.ref || '', unit: pre.unit || '', variant: pre.variant || '', basePrice: '', minCharge: 0, ranges: [], volumeDiscounts: [], coef: 1, pct: 0,
      laborBaseH: 0, laborMinPerUnit: 0, productCostPerUnit: 0, equipment: [], transportPrice: 0, transportCost: 0, minMarginPct: null, maxDiscountPct: null,
      assessment: { mode: 'none', threshold: null }, exceptional: '', updatedBy: '', updatedAt: '', history: [] };
  }
  A.views.rule = function (id) {
    var isNew = id === 'nouvelle';
    var orig = isNew ? null : A.byId(S().rules, id);
    if (!isNew && !orig) return A.empty('Règle introuvable.');
    var W = isNew ? blankRule(UI.newRule) : A.clone(orig);
    UI.newRule = null;
    A.setTitle(isNew ? 'Nouvelle règle' : orig.id + ' · ' + orig.name, ['Règles tarifaires', '#/regles']);
    var note = { v: '' };
    var form = h('div', { class: 'stack' });
    var side = h('div', { class: 'stack' });
    function targets() {
      if (W.kind === 'service') return S().services.map(function (s) { return { v: s.id, l: s.name }; });
      if (W.kind === 'surface') return S().materials.map(function (m) { return { v: m.id, l: m.name }; });
      if (W.kind === 'item') return S().items.map(function (m) { return { v: m.id, l: m.name }; });
      if (W.kind === 'adjust') return S().adjustments.map(function (a) { return { v: a.key, l: a.name }; });
      return S().zones.map(function (z) { return { v: z.id, l: z.name }; });
    }
    function scopeEditor(val, all, set) {
      var any = !val || val === '*';
      var sel = any ? [] : (Array.isArray(val) ? val.slice() : [val]);
      var chips = multiChips(all, sel, function () { set(sel.length ? sel : '*'); live(); });
      chips.hidden = any;
      return h('div', { class: 'stack', style: 'gap:8px' }, h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: any, onchange: function (e) { chips.hidden = e.target.checked; set(e.target.checked ? '*' : (sel.length ? sel : '*')); live(); } }), 'Tous'), chips);
    }
    function sub(title, rows, cols, blank) {
      var box = h('div', { class: 'subrows' });
      function draw() {
        box.innerHTML = '';
        rows.forEach(function (r, i) {
          box.appendChild(h('div', { class: 'subrow', style: 'grid-template-columns:' + cols.map(function () { return '1fr'; }).join(' ') + ' auto' },
            cols.map(function (c) { return A.field(c[1], A.input(r[c[0]] == null ? '' : r[c[0]], function (v) { r[c[0]] = v === '' ? null : v; live(); }, { num: c[2] !== 'text', ph: c[3] })); }),
            h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Supprimer la ligne', onclick: function () { rows.splice(i, 1); draw(); live(); } }, '✕')));
        });
        box.appendChild(h('div', null, h('button', { type: 'button', class: 'btn sec sm', onclick: function () { rows.push(A.clone(blank)); draw(); } }, '+ ' + title)));
      }
      draw(); return box;
    }
    function num(k, label, o) { o = o || {}; return A.field(label, o.suffix ? h('div', { class: 'suffix' }, A.input(W[k] == null ? '' : W[k], function (v) { W[k] = v === '' ? (o.nullable ? null : 0) : v; live(); }, { num: true, ph: o.ph }), h('span', null, o.suffix)) : A.input(W[k] == null ? '' : W[k], function (v) { W[k] = v === '' ? (o.nullable ? null : 0) : v; live(); }, { num: true, ph: o.ph }), { hint: o.hint }); }
    function drawForm() {
      form.innerHTML = '';
      var mat = W.kind === 'surface' ? A.byId(S().materials, W.ref) : null;
      var itm = W.kind === 'item' ? A.byId(S().items, W.ref) : null;
      form.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:14px' }, 'Identification'),
        h('div', { class: 'fgrid' },
          A.field('Nom de la règle', A.input(W.name, function (v) { W.name = v; }, { ph: 'Ex. Marbre · au m²' }), { req: true, full: true }),
          A.field('Type de règle', A.select(W.kind, Object.keys(KINDS).map(function (k) { return { v: k, l: KINDS[k] }; }), function (v) { W.kind = v; W.ref = ''; W.unit = ''; W.variant = ''; drawForm(); live(); })),
          A.field('Cible', A.select(W.ref, [{ v: '', l: 'Choisir…' }].concat(targets()), function (v) { W.ref = v; drawForm(); live(); })),
          W.kind === 'surface' ? A.field('Unité', A.select(W.unit, [{ v: '', l: 'Choisir…' }].concat((mat ? mat.units : ['m2', 'ml', 'u', 'h']).map(function (u) { return { v: u, l: E.unitName(u) }; })), function (v) { W.unit = v; live(); })) : null,
          W.kind === 'item' && itm && itm.variants.length ? A.field('Variante', A.select(W.variant, [{ v: '', l: 'Toutes' }].concat(itm.variants.map(function (v) { return { v: v.id, l: v.name }; })), function (v) { W.variant = v; live(); })) : null,
          num('priority', 'Priorité', { hint: 'La plus haute l’emporte. À égalité : conflit signalé.' }),
          A.field('En vigueur du', A.input(W.effectiveFrom, function (v) { W.effectiveFrom = v; live(); }, { type: 'date' })),
          A.field('Jusqu’au', A.input(W.effectiveTo, function (v) { W.effectiveTo = v; live(); }, { type: 'date' }), { hint: 'Vide = sans fin' }),
          h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Statut'), h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: W.active, onchange: function (e) { W.active = e.target.checked; live(); } }), 'Règle active')))));
      if (W.kind !== 'transport' && W.kind !== 'adjust' || true) form.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:14px' }, 'Champ d’application'),
        h('div', { class: 'stack' }, h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Services concernés'), scopeEditor(W.service, S().services.map(function (s) { return { v: s.id, l: s.name }; }), function (v) { W.service = v; })),
          h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Types de biens concernés'), scopeEditor(W.propertyTypes, S().propertyTypes.map(function (p) { return { v: p.id, l: p.name }; }), function (v) { W.propertyTypes = v; })))));
      var price = h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:14px' }, 'Prix'));
      if (W.kind === 'adjust') price.appendChild(h('div', { class: 'fgrid' }, num('pct', 'Ajustement', { suffix: '%', hint: 'Appliqué aux surfaces et éléments. Négatif = réduction (ex. contrat).' })));
      else if (W.kind === 'transport') price.appendChild(h('div', { class: 'fgrid' }, num('transportPrice', 'Prix facturé au client', { suffix: 'DH' }), num('transportCost', 'Coût réel (interne)', { suffix: 'DH' })));
      else {
        price.appendChild(h('div', { class: 'fgrid' },
          num('basePrice', W.kind === 'service' ? 'Forfait de base' : 'Prix de base par ' + (W.unit ? E.unitName(W.unit) : 'unité'), { suffix: 'DH', ph: 'obligatoire' }),
          num('minCharge', W.kind === 'service' ? 'Minimum de facturation du devis' : 'Minimum pour cette ligne', { suffix: 'DH' }),
          W.kind === 'service' ? num('coef', 'Coefficient de complexité', { hint: 'Multiplie le prix des surfaces pour ce service (ex. 1,6 en profondeur).' }) : null));
        if (W.kind !== 'service') {
          price.appendChild(h('div', { class: 'wsec' }, h('h3', null, 'Tranches de quantité ou de surface'), h('p', { class: 'small muted', style: 'margin-bottom:8px' }, 'Facultatif. Le prix de la tranche remplace le prix de base.'),
            sub('Ajouter une tranche', W.ranges, [['min', 'De'], ['max', 'À (vide = plus)'], ['price', 'Prix DH']], { min: 0, max: null, price: 0 })));
          price.appendChild(h('div', { class: 'wsec' }, h('h3', null, 'Remises de volume'),
            sub('Ajouter une remise', W.volumeDiscounts, [['from', 'À partir de'], ['pct', 'Remise %']], { from: 10, pct: 5 })));
        }
      }
      form.appendChild(price);
      if (W.kind !== 'transport') form.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:14px' }, 'Ressources (coûts internes)'),
        h('div', { class: 'fgrid' },
          W.kind === 'service' ? num('laborBaseH', 'Main-d’œuvre de base', { suffix: 'h' }) : null,
          W.kind === 'surface' || W.kind === 'item' ? num('laborMinPerUnit', 'Main-d’œuvre par unité', { suffix: 'min' }) : null,
          W.kind === 'surface' || W.kind === 'item' ? num('productCostPerUnit', 'Produits par unité', { suffix: 'DH' }) : null),
        h('div', { class: 'wsec' }, h('h3', null, 'Matériel nécessaire'), sub('Ajouter du matériel', W.equipment, [['name', 'Matériel', 'text', 'Ex. monobrosse'], ['cost', 'Coût par intervention DH']], { name: '', cost: 0 }))));
      form.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:14px' }, 'Garde-fous'),
        h('div', { class: 'fgrid' },
          num('minMarginPct', 'Marge minimale', { suffix: '%', nullable: true, ph: S().settings.minMarginPct + ' (général)' }),
          num('maxDiscountPct', 'Remise maximale autorisée', { suffix: '%', nullable: true, ph: 'selon le rôle' }),
          A.field('Évaluation requise', A.select(W.assessment.mode, [{ v: 'none', l: 'Aucune' }, { v: 'remote', l: 'À distance (sans photos)' }, { v: 'onsite', l: 'Visite sur place' }], function (v) { W.assessment.mode = v; live(); })),
          A.field('Seuil de surface pour l’évaluation', h('div', { class: 'suffix' }, A.input(W.assessment.threshold == null ? '' : W.assessment.threshold, function (v) { W.assessment.threshold = v === '' ? null : v; live(); }, { num: true, ph: 'toujours' }), h('span', null, 'm²')), { hint: 'Vide = dès que la règle s’applique' }),
          A.field('Conditions exceptionnelles', A.input(W.exceptional, function (v) { W.exceptional = v; }, { tag: 'textarea', ph: 'Ex. visite obligatoire si gravats' }), { full: true }))));
    }
    function live() {
      side.innerHTML = '';
      var tmp = A.clone(S()); var idx = tmp.rules.findIndex(function (r) { return r.id === W.id; });
      if (idx >= 0) tmp.rules[idx] = A.clone(W); else tmp.rules.push(A.clone(W));
      var mine = E.diagnose(tmp).filter(function (d) { return (d.rules || []).indexOf(W.id) >= 0 || (d.ref && d.ref.ref === W.ref && d.ref.kind === W.kind); });
      side.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:10px' }, 'Contrôle en direct'),
        mine.length ? h('div', { class: 'issues' }, mine.map(function (d) { return h('div', { class: 'issue ' + (d.level === 'block' ? 'block' : d.level === 'info' ? 'info' : 'approval') }, h('span', { class: 'ic' }, '!'), h('span', null, h('b', null, d.title), h('br'), d.text)); }))
          : h('div', { class: 'pathbox p-direct' }, h('span', { class: 'ic' }, '✓'), h('div', null, h('b', null, 'Aucun conflit'), 'Cette règle ne chevauche aucune autre règle active.'))));
      var used = S().quotes.filter(function (q) { return E.compute(tmp, q, 'admin').trace.some(function (t) { return t.rule === W.id; }); });
      side.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:10px' }, 'Devis concernés'),
        used.length ? h('div', null, used.map(function (q) { var before = E.compute(S(), q, 'admin').ttc, after = E.compute(tmp, q, 'admin').ttc; return h('a', { class: 'todo', href: '#/devis/' + q.id }, h('span', { class: 'x' }, h('b', null, q.ref + ' · ' + A.custOf(q).name), h('span', null, A.status(q.status).name)), h('span', { class: 'small r' }, E.money0(after), Math.abs(after - before) > 0.5 ? h('div', { style: 'color:' + (after > before ? 'var(--ok)' : 'var(--err)') }, (after > before ? '+' : '') + E.money0(after - before)) : null)); }))
          : h('p', { class: 'small muted' }, 'Aucun devis existant n’utilise cette règle.'),
        h('p', { class: 'small muted', style: 'margin-top:8px' }, 'Les devis déjà envoyés gardent leur version de prix dans l’historique.')));
      if (!isNew) side.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:10px' }, 'Versions'),
        h('div', { class: 'feed' }, h('div', { class: 'it' }, h('div', { class: 'd' }, 'v' + orig.version), h('div', { class: 'x' }, h('b', null, 'Version actuelle'), ' · ' + (orig.updatedBy || '') + ' · ' + E.frDate(orig.updatedAt))),
          orig.history.slice().reverse().map(function (x) { return h('div', { class: 'it' }, h('div', { class: 'd' }, 'v' + x.version), h('div', { class: 'x' }, h('b', null, x.by), ' · ' + E.frDate(x.date) + ' · ' + x.note)); }))));
    }
    drawForm(); live();
    var noteIn = A.input('', function (v) { note.v = v; }, { ph: isNew ? 'Ex. tarif validé avec la fondatrice le …' : 'Motif de la modification (obligatoire)' });
    function save() {
      if (!W.name.trim() || !W.ref) { A.toast('Nom et cible obligatoires'); return; }
      if (W.kind === 'surface' && !W.unit) { A.toast('Choisissez l’unité'); return; }
      if ((W.kind === 'surface' || W.kind === 'item' || W.kind === 'service') && (W.basePrice === '' || W.basePrice == null) && !W.ranges.length) { A.toast('Prix de base obligatoire'); return; }
      if (!isNew && !note.v.trim()) { A.toast('Indiquez le motif de la modification'); noteIn.focus(); return; }
      W.ranges = W.ranges.filter(function (g) { return g.price != null; });
      W.equipment = W.equipment.filter(function (e) { return e.name; });
      if (isNew) { W.version = 1; W.history = []; W.updatedBy = A.me().short; W.updatedAt = E.TODAY; S().rules.push(W); }
      else { W.history = orig.history.concat([{ version: orig.version, date: E.TODAY, by: A.me().short, note: note.v.trim() + ' (ancien prix : ' + priceText(orig) + ')' }]); W.version = orig.version + 1; W.updatedBy = A.me().short; W.updatedAt = E.TODAY;
        Object.keys(orig).forEach(function (k) { delete orig[k]; }); Object.assign(orig, W); }
      A.save(); A.toast(W.id + ' enregistrée · version ' + W.version); A.go('#/regles/' + W.id);
    }
    return h('div', { class: 'stack' },
      h('div', { class: 'page-h' }, h('div', null, h('h1', null, isNew ? 'Nouvelle règle' : W.name), h('p', { class: 'sub' }, isNew ? W.id + ' · sera créée en version 1' : W.id + ' · version ' + W.version + ' · modifiée par ' + (W.updatedBy || '—') + ' le ' + E.frDate(W.updatedAt))),
        h('div', { class: 'row' }, !isNew ? h('button', { class: 'btn sec', onclick: function () { var c = A.clone(orig); c.id = blankRule().id; c.name = orig.name + ' (copie)'; c.version = 1; c.history = []; c.active = false; S().rules.push(c); A.save(); A.toast('Copie inactive créée : ' + c.id); A.go('#/regles/' + c.id); } }, 'Dupliquer') : null)),
      h('div', { class: 'wiz rw' }, h('div', { class: 'stack' }, form,
        h('section', { class: 'card pad' }, h('div', { class: 'stack' }, A.field(isNew ? 'Note (facultatif)' : 'Motif de la modification', noteIn, { req: !isNew, hint: 'Conservé dans l’historique des versions.' }),
          h('div', { class: 'row' }, h('button', { class: 'btn brand', onclick: save }, isNew ? 'Créer la règle' : 'Enregistrer la version ' + (W.version + 1)), h('a', { class: 'btn ghost', href: '#/regles' }, 'Annuler'))))),
        h('aside', { class: 'stack', style: 'position:sticky;top:76px' }, side)));
  };

  /* ---------- testeur ---------- */
  function testDefault() {
    return { date: E.TODAY, customer: { name: 'Test', phone: '+212600000000', neighborhood: 'Centre-ville' }, property: { type: 'apartment', surface: 80 }, service: 'deep', addons: [], frequency: '',
      surfaces: [{ id: 't1', material: 'tiles', qty: 80, unit: 'm2', condition: 'general' }], items: [], media: [], condition: { level: 'normal', flags: [], instructions: '' },
      assessment: { chosen: null, override: null, result: null }, pricing: { discountPct: 0, extras: [], approved: false }, _role: 'sales' };
  }
  var PRESETS = [
    { l: 'Conflit de règles', d: 'Marbre : deux règles actives, même priorité.', f: function (t) { t.service = 'deep'; t.surfaces = [{ id: 'p1', material: 'marble', qty: 120, unit: 'm2', condition: 'general' }]; t.date = E.TODAY; } },
    { l: 'Date d’effet', d: 'Même cas le 10/12 : la règle importée n’est pas encore en vigueur.', f: function (t) { t.service = 'deep'; t.surfaces = [{ id: 'p1', material: 'marble', qty: 120, unit: 'm2', condition: 'general' }]; t.date = '2026-12-10'; } },
    { l: 'Tarifs manquants', d: 'Béton au mètre linéaire et matelas King size.', f: function (t) { t.property = { type: 'villa', surface: 200 }; t.service = 'deep'; t.surfaces = [{ id: 'p1', material: 'concrete', qty: 30, unit: 'ml', condition: 'general' }]; t.items = [{ id: 'p2', item: 'mattress', qty: 1, variant: 'king' }]; } },
    { l: 'Incompatibilité', d: 'Entretien récurrent + nettoyage après travaux,.', f: function (t) { t.property = { type: 'apartment', surface: 80 }; t.service = 'rec'; t.frequency = 'weekly'; t.addons = ['postc']; } },
    { l: 'Priorité', d: 'Vitres après travaux : la règle spécifique (priorité 20) l’emporte.', f: function (t) { t.service = 'postc'; t.property = { type: 'apartment', surface: 100 }; t.surfaces = [{ id: 'p1', material: 'glass', qty: 20, unit: 'm2', condition: 'general' }]; t.date = E.TODAY; } },
    { l: 'Remise hors plafond', d: '15 % pour un commercial (plafond 10 %).', f: function (t) { t.pricing.discountPct = 15; t._role = 'sales'; } }
  ];
  function tester() {
    UI.test = UI.test || testDefault();
    var T = UI.test;
    var out = h('div', { class: 'stack' });
    var formBox = h('div', { class: 'stack' });
    function run() {
      out.innerHTML = '';
      var r = E.compute(S(), T, T._role);
      out.appendChild(h('section', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Résultat'), A.pathPill(r.assessment.path)),
        h('div', { class: 'row between', style: 'margin-bottom:10px' }, h('div', null, h('div', { class: 'small muted' }, 'Total TTC'), h('div', { style: 'font-family:var(--head);font-weight:700;font-size:26px' }, E.money(r.ttc))), h('div', { class: 'small muted r' }, E.money(r.ht) + ' HT', h('br'), r.priceable ? 'calculable' : h('b', { style: 'color:var(--err)' }, 'bloqué'))),
        r.issues.length ? h('div', { class: 'issues', style: 'margin-bottom:12px' }, r.issues.map(function (i) { return h('div', { class: 'issue ' + i.level }, h('span', { class: 'ic' }, i.level === 'info' ? 'i' : '!'), i.text); })) : h('div', { class: 'pathbox p-direct', style: 'margin-bottom:12px' }, h('span', { class: 'ic' }, '✓'), h('div', null, h('b', null, 'Aucun problème'), 'Toutes les lignes ont une règle unique.')),
        A.priceTable(r, true)));
      out.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:10px' }, 'Règles appliquées'),
        h('div', { class: 'tablewrap' }, h('table', { class: 't' }, h('thead', null, h('tr', null, h('th', null, 'Pour'), h('th', null, 'Règle'), h('th', { class: 'r' }, 'Version'), h('th', { class: 'r' }, 'Priorité'))),
          h('tbody', null, r.trace.map(function (t) { return h('tr', null, h('td', null, t.label), h('td', null, h('a', { href: '#/regles/' + t.rule }, t.rule), ' ', t.name), h('td', { class: 'r' }, 'v' + t.version), h('td', { class: 'r' }, t.priority)); }))))));
      if (r.assessment.reasons.length) out.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:10px' }, 'Décision d’évaluation'), h('div', { class: 'reasons' }, r.assessment.reasons.map(function (x) { return h('div', { class: 'reason' }, A.pathPill(x.path), h('span', null, x.text)); }))));
      if (r.ht > 0) out.appendChild(A.internalPanel(r));
    }
    function drawForm() {
      formBox.innerHTML = '';
      var svc = A.byId(S().services, T.service);
      formBox.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:6px' }, 'Scénarios prêts à tester'), h('p', { class: 'small muted', style: 'margin-bottom:10px' }, 'Ils montrent comment l’application refuse de produire un prix faux.'),
        h('div', { class: 'stack', style: 'gap:6px' }, PRESETS.map(function (p) { return h('button', { type: 'button', class: 'pick', style: 'min-height:auto', onclick: function () { UI.test = testDefault(); p.f(UI.test); T = UI.test; drawForm(); run(); } }, h('b', null, p.l), h('span', null, p.d)); }))));
      formBox.appendChild(h('section', { class: 'card pad' }, h('h2', { style: 'margin-bottom:12px' }, 'Besoin hypothétique'),
        h('div', { class: 'fgrid' },
          A.field('Date du devis', A.input(T.date, function (v) { T.date = v; run(); }, { type: 'date' }), { hint: 'Pour tester les dates d’effet.' }),
          A.field('Rôle (plafond de remise)', A.select(T._role, [{ v: 'sales', l: 'Commercial' }, { v: 'admin', l: 'Direction' }], function (v) { T._role = v; run(); })),
          A.field('Service', A.select(T.service, S().services.map(function (s) { return { v: s.id, l: s.name }; }), function (v) { T.service = v; drawForm(); run(); })),
          A.field('Type de bien', A.select(T.property.type, S().propertyTypes.map(function (p) { return { v: p.id, l: p.name }; }), function (v) { T.property.type = v; run(); })),
          A.field('Surface du bien', h('div', { class: 'suffix' }, A.input(T.property.surface, function (v) { T.property.surface = v || 0; run(); }, { num: true }), h('span', null, 'm²'))),
          A.field('Quartier', A.select(T.customer.neighborhood, S().zones.map(function (z) { return { group: z.name, options: z.neighborhoods.map(function (n) { return { v: n, l: n }; }) }; }).concat([{ v: 'Hors zone', l: 'Hors zone' }]), function (v) { T.customer.neighborhood = v; run(); })),
          A.field('État général', A.select(T.condition.level, S().adjustments.filter(function (a) { return a.group === 'condition'; }).map(function (a) { return { v: a.key.replace('cond_', ''), l: a.name }; }), function (v) { T.condition.level = v; run(); })),
          A.field('Remise', h('div', { class: 'suffix' }, A.input(T.pricing.discountPct, function (v) { T.pricing.discountPct = v || 0; run(); }, { num: true }), h('span', null, '%'))),
          T.service === 'rec' ? A.field('Fréquence', A.select(T.frequency, [{ v: '', l: '—' }, { v: 'weekly', l: 'Hebdomadaire' }, { v: 'twice', l: '2 fois / semaine' }, { v: 'biweekly', l: 'Toutes les 2 semaines' }, { v: 'monthly', l: 'Mensuelle' }], function (v) { T.frequency = v; run(); })) : null),
        h('div', { class: 'field', style: 'margin-top:14px' }, h('span', { class: 'flabel' }, 'Difficultés'), multiChips(S().adjustments.filter(function (a) { return a.group === 'flag'; }).map(function (a) { return { v: a.key, l: a.name }; }), T.condition.flags, run)),
        h('div', { class: 'field', style: 'margin-top:14px' }, h('span', { class: 'flabel' }, 'Services ajoutés (tous, pour tester les incompatibilités)'), multiChips(S().services.filter(function (s) { return s.id !== T.service; }).map(function (s) { return { v: s.id, l: s.name }; }), T.addons, run)),
        h('div', { class: 'wsec' }, h('h3', null, 'Surfaces'), h('div', { class: 'subrows' }, T.surfaces.map(function (s, i) {
          var mat = A.byId(S().materials, s.material) || { units: ['m2'] };
          return h('div', { class: 'subrow' }, A.field('Matériau', A.select(s.material, S().materials.map(function (m) { return { v: m.id, l: m.name }; }), function (v) { s.material = v; var m = A.byId(S().materials, v); if (m.units.indexOf(s.unit) < 0) s.unit = m.units[0]; drawForm(); run(); })),
            A.field('Quantité', A.input(s.qty, function (v) { s.qty = v; run(); }, { num: true })), A.field('Unité', A.select(s.unit, mat.units.map(function (u) { return { v: u, l: E.unitName(u) }; }), function (v) { s.unit = v; run(); })),
            h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Supprimer', onclick: function () { T.surfaces.splice(i, 1); drawForm(); run(); } }, '✕'));
        }), h('div', null, h('button', { type: 'button', class: 'btn sec sm', onclick: function () { T.surfaces.push({ id: uid('t'), material: 'tiles', qty: 10, unit: 'm2', condition: 'general' }); drawForm(); run(); } }, '+ Surface')))),
        h('div', { class: 'wsec' }, h('h3', null, 'Éléments'), h('div', { class: 'subrows' }, T.items.map(function (x, i) {
          var it = A.byId(S().items, x.item) || { variants: [] };
          return h('div', { class: 'subrow' }, A.field('Élément', A.select(x.item, S().items.map(function (m) { return { v: m.id, l: m.name }; }), function (v) { x.item = v; x.variant = ''; drawForm(); run(); })),
            A.field('Quantité', A.input(x.qty, function (v) { x.qty = v; run(); }, { num: true })),
            it.variants.length ? A.field('Variante', A.select(x.variant, [{ v: '', l: '—' }].concat(it.variants.map(function (v) { return { v: v.id, l: v.name }; })), function (v) { x.variant = v; run(); })) : h('span'),
            h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Supprimer', onclick: function () { T.items.splice(i, 1); drawForm(); run(); } }, '✕'));
        }), h('div', null, h('button', { type: 'button', class: 'btn sec sm', onclick: function () { T.items.push({ id: uid('t'), item: 'sofa', qty: 3, variant: '' }); drawForm(); run(); } }, '+ Élément'))))));
    }
    drawForm(); run();
    return h('div', { class: 'grid2', style: 'align-items:start' }, formBox, out);
  }

  /* ---------- paramètres ---------- */
  function settingsView() {
    var st = A.clone(S().settings);
    var T = { excl: lines(st.generalExclusions) };
    function n(k, l, suf, hint) { return A.field(l, h('div', { class: 'suffix' }, A.input(st[k], function (v) { st[k] = v; }, { num: true }), h('span', null, suf)), { hint: hint }); }
    return h('section', { class: 'card pad', style: 'max-width:860px' }, h('div', { class: 'stack' },
      h('p', { class: 'small muted' }, 'Valeurs générales utilisées quand une règle ne précise rien. Toutes sont des valeurs de démonstration.'),
      h('div', { class: 'fgrid' },
        n('vatPct', 'TVA', '%', S().settings.vatNote), n('laborHourCost', 'Coût horaire de la main-d’œuvre', 'DH/h', 'Salaire chargé estimé, interne'),
        n('targetMarginPct', 'Marge cible', '%', 'Sert au prix recommandé'), n('minMarginPct', 'Marge minimale', '%', 'En dessous : approbation de la Direction'),
        A.field('Remise max. commercial', h('div', { class: 'suffix' }, A.input(st.maxDiscount.sales, function (v) { st.maxDiscount.sales = v; }, { num: true }), h('span', null, '%'))),
        A.field('Remise max. Direction', h('div', { class: 'suffix' }, A.input(st.maxDiscount.admin, function (v) { st.maxDiscount.admin = v; }, { num: true }), h('span', null, '%'))),
        n('validityDays', 'Validité des devis', 'jours'), n('onsiteSurface', 'Visite obligatoire au-delà de', 'm²'),
        n('hoursPerWorkerDay', 'Heures par personne et par jour', 'h'),
        A.field('Conditions de paiement (sur le devis)', A.input(st.paymentTerms, function (v) { st.paymentTerms = v; }, { tag: 'textarea' }), { full: true }),
        A.field('Exclusions générales (une par ligne)', A.input(T.excl, function (v) { T.excl = v; }, { tag: 'textarea' }), { full: true })),
      h('div', null, h('button', { class: 'btn brand', onclick: function () { st.generalExclusions = unlines(T.excl); S().settings = st; A.save(); A.toast('Paramètres enregistrés'); A.render(); } }, 'Enregistrer les paramètres'))));
  }
})(window.BC_APP);
