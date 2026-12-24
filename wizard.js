/* Bahia Clean · assistant « Nouveau devis » (9 étapes) et document client */
(function (A) {
  var E = window.BC_ENGINE, h = A.h;
  var UI = A.UI;
  var STEPS = [
    { t: 'Client', s: 'Qui appelle ? Seuls le nom et le téléphone sont nécessaires pour commencer.' },
    { t: 'Bien', s: 'Le type de bien détermine les questions suivantes.' },
    { t: 'Service', s: 'Les services non applicables à ce bien sont grisés.' },
    { t: 'Surfaces', s: 'Ajoutez chaque surface avec sa quantité et son état.' },
    { t: 'Éléments', s: 'Mobilier et éléments à l’unité. Ajoutez, dupliquez, supprimez.' },
    { t: 'État', s: 'État général, difficultés et instructions du client.' },
    { t: 'Évaluation', s: 'L’application propose le bon chemin et dit ce qui manque.' },
    { t: 'Prix', s: 'Détail du calcul. Les coûts internes ne sortent jamais sur le devis.' },
    { t: 'Aperçu', s: 'Le document tel que le client le recevra.' }
  ];
  var D, R, W;

  function newDraft() {
    return { id: null, ref: null, date: E.TODAY, customerId: null,
      customer: { id: null, name: '', contact: '', phone: '', email: '', type: '', address: '', neighborhood: '', source: '', comms: [] },
      property: { type: '' }, service: '', frequency: '', addons: [], surfaces: [], items: [], media: [],
      condition: { level: 'normal', flags: [], instructions: '' }, assessment: { chosen: null, override: null, result: null, plan: {} },
      pricing: { discountPct: 0, extras: [], approved: false }, status: 'draft', nextAction: null, versions: [], activity: [], prepMinutes: 0 };
  }
  function uid(p) { return p + Math.random().toString(36).slice(2, 7); }
  function role() { return UI.role === 'assessor' ? 'sales' : UI.role; }
  function compute() { R = E.compute(A.S(), D, role()); return R; }
  var S = function () { return A.S(); };

  A.views.wizard = function (id) {
    var key = id || 'new';
    if (!UI.wiz || UI.wiz.key !== key) {
      if (id) {
        var q = A.byId(S().quotes, id); if (!q) return A.empty('Devis introuvable.');
        var d = A.clone(q); d.customer = A.clone(A.custOf(q)); d.customer.comms = []; d.assessment.plan = d.assessment.plan || {};
        UI.wiz = { key: key, d: d, step: 1, started: Date.now() };
      } else {
        var nd = newDraft();
        if (UI.newFor) { var c = A.byId(S().customers, UI.newFor); if (c) { nd.customer = A.clone(c); nd.customer.comms = []; nd.customerId = c.id; } UI.newFor = null; }
        UI.wiz = { key: key, d: nd, step: 1, started: Date.now() };
      }
    }
    W = UI.wiz; D = W.d;
    document.body.classList.add('in-wizard');
    A.setTitle(id ? 'Modifier ' + D.ref : 'Nouveau devis', id ? [D.ref, '#/devis/' + id] : ['Devis', '#/devis']);
    var root = h('div', { class: 'wiz' });
    var main = h('div', { class: 'wiz-main' });
    var side = h('aside', { class: 'wiz-sum', id: 'wsum', 'aria-label': 'Résumé du prix' });
    root.appendChild(main); root.appendChild(side);
    main.appendChild(h('div', { class: 'steps', id: 'wsteps', role: 'list' }));
    main.appendChild(h('button', { class: 'sumbar', id: 'sumbar', type: 'button', onclick: sumSheet }));
    main.appendChild(h('section', { class: 'card wstep', id: 'wstep', 'aria-live': 'off' }));
    main.appendChild(h('div', { class: 'wiz-nav', id: 'wnav' }));
    setTimeout(function () { drawStep(); }, 0);
    return root;
  };

  function go(n) { W.step = Math.max(1, Math.min(9, n)); drawStep(); window.scrollTo(0, 0); var t = document.querySelector('#wstep h2'); if (t) t.focus(); }
  function drawStep() {
    compute();
    var box = document.getElementById('wstep'); if (!box) return;
    var keep = document.activeElement && document.activeElement.id;
    box.innerHTML = '';
    var st = STEPS[W.step - 1];
    box.appendChild(h('header', null, h('div', { class: 'small muted' }, 'Étape ' + W.step + ' sur 9'), h('h2', { tabindex: '-1' }, st.t), h('p', null, st.s)));
    box.appendChild([step1, step2, step3, step4, step5, step6, step7, step8, step9][W.step - 1]());
    drawNav(); live();
    if (keep) { var k = document.getElementById(keep); if (k) k.focus(); }
  }
  function redraw() { drawStep(); }

  function drawNav() {
    var nav = document.getElementById('wnav'); nav.innerHTML = '';
    nav.appendChild(h('button', { class: 'btn sec', type: 'button', disabled: W.step === 1, onclick: function () { go(W.step - 1); } }, '‹ Précédent'));
    nav.appendChild(h('span', { class: 'grow' }));
    nav.appendChild(h('button', { class: 'btn ghost hide-m', type: 'button', onclick: function () { saveQuote('draft'); } }, 'Enregistrer le brouillon'));
    if (W.step < 9) nav.appendChild(h('button', { class: 'btn', type: 'button', onclick: function () { go(W.step + 1); } }, W.step === 8 ? 'Voir le devis ›' : 'Continuer ›'));
    else nav.appendChild(h('button', { class: 'btn brand', type: 'button', onclick: function () { saveQuote(); } }, 'Enregistrer le devis'));
  }

  /* ---------- résumé en direct ---------- */
  function stepFlags() {
    var f = {};
    R.assessment.missing.forEach(function (m) { f[m.step] = 'att'; });
    R.issues.forEach(function (i) { if (i.level !== 'info' && i.step) f[i.step] = 'att'; });
    return f;
  }
  function live() {
    compute();
    var steps = document.getElementById('wsteps');
    if (steps) {
      steps.innerHTML = '';
      var fl = stepFlags();
      STEPS.forEach(function (s, i) {
        var n = i + 1;
        var cls = n === W.step ? '' : fl[n] ? 'att' : (n < W.step ? 'done' : '');
        steps.appendChild(h('button', { type: 'button', role: 'listitem', class: cls, 'aria-current': n === W.step ? 'step' : null, onclick: function () { go(n); }, title: fl[n] ? 'Informations à compléter' : null },
          h('span', { class: 'n' }, fl[n] && n !== W.step ? '!' : n), s.t));
      });
    }
    var side = document.getElementById('wsum');
    if (side) { side.innerHTML = ''; side.appendChild(summary()); }
    var bar = document.getElementById('sumbar');
    if (bar) {
      bar.innerHTML = '';
      var blocking = R.issues.filter(function (i) { return i.level !== 'info'; }).length;
      bar.appendChild(h('div', null, h('div', { class: 'lbl' }, 'Estimation TTC'), h('div', { class: 'tt' }, E.money0(R.ttc))));
      bar.appendChild(A.pathPill(R.assessment.path));
      if (blocking) bar.appendChild(h('span', { class: 'pill t-warn' }, blocking + ' point' + (blocking > 1 ? 's' : '')));
      bar.appendChild(h('span', { class: 'chev', 'aria-hidden': 'true' }, 'Détail ▴'));
      bar.setAttribute('aria-label', 'Estimation ' + E.money0(R.ttc) + ', voir le détail');
    }
    [].forEach.call(document.querySelectorAll('[data-lp]'), function (el) {
      var l = R.lines.filter(function (x) { return x.src === el.getAttribute('data-lp'); })[0];
      el.className = 'lp';
      if (!l) { el.textContent = ''; return; }
      if (l.status === 'ok') el.textContent = E.money0(l.amount);
      else { el.className = 'lp miss'; el.textContent = { missing: 'Tarif manquant', conflict: 'Règles en conflit', empty: 'Quantité ?' }[l.status] || ''; }
    });
  }
  function summary() {
    var g = R.groups, a = R.assessment;
    var issues = R.issues.filter(function (i) { return i.level !== 'info'; });
    var wrap = h('div', { class: 'stack' });
    var card = h('section', { class: 'card sum' },
      h('div', { class: 'small muted' }, !(D.service && D.property.type) ? 'Estimation en cours' : a.path === 'direct' || a.done ? 'Prix calculé' : 'Estimation indicative'),
      h('div', { class: 'tot' }, E.money0(R.ttc), ' ', h('small', null, 'TTC')),
      h('div', { class: 'small muted' }, E.money(R.ht) + ' HT'),
      h('dl', null,
        row('Forfait et options', g.base), row('Surfaces', g.surface), row('Éléments', g.item), row('Complexité', g.complexity), row('Déplacement', g.transport), row('Frais', g.extra),
        R.discount ? [h('dt', null, 'Remise ' + R.discountPct + ' %'), h('dd', null, '− ' + E.money0(R.discount))] : null,
        h('div', { class: 'sep' }), h('dt', null, 'TVA ' + S().settings.vatPct + ' %'), h('dd', null, E.money0(R.tva))));
    var missLines = R.lines.filter(function (l) { return l.status === 'missing' || l.status === 'conflict'; }).length;
    if (missLines) card.appendChild(h('p', { class: 'small', style: 'color:var(--err);margin-top:8px;font-weight:600' }, missLines + ' ligne(s) sans prix : total incomplet.'));
    wrap.appendChild(card);
    var basics = D.service && D.property.type;
    if (!basics) wrap.appendChild(h('div', { class: 'pathbox', style: 'background:var(--bg)' }, h('span', { class: 'ic' }, '…'), h('div', null, h('b', null, 'Évaluation à déterminer'), 'Choisissez le type de bien et le service.')));
    else wrap.appendChild(h('div', { class: 'pathbox p-' + a.path }, h('span', { class: 'ic' }, { direct: '✓', remote: '◐', onsite: '⌖' }[a.path]),
      h('div', null, h('b', null, E.PATHS[a.path].name), a.reasons.length ? a.reasons[0].text + (a.reasons.length > 1 ? ' (+' + (a.reasons.length - 1) + ')' : '') : E.PATHS[a.path].desc)));
    if (issues.length) wrap.appendChild(h('div', { class: 'issues' }, issues.map(function (i) {
      return h('button', { type: 'button', class: 'issue ' + i.level, onclick: function () { if (i.step) go(i.step); } }, h('span', { class: 'ic' }, '!'), h('span', null, i.text));
    })));
    if (a.missing.length) wrap.appendChild(h('div', { class: 'card pad', style: 'padding:12px 14px' }, h('div', { class: 'small', style: 'font-weight:700;margin-bottom:6px' }, 'À demander au client'),
      h('div', { class: 'chips' }, a.missing.map(function (m) { return h('button', { type: 'button', class: 'chip sm', onclick: function () { go(m.step); } }, m.text); }))));
    if (UI.role === 'admin' && R.ht > 0 && D.service) {
      var I = R.internal;
      wrap.appendChild(h('div', { class: 'internal pad', style: 'padding:12px 14px' }, h('div', { class: 'row between' }, h('span', { class: 'small', style: 'font-weight:700' }, 'Marge estimée'), h('span', { class: 'lock' }, 'Interne')),
        h('div', { class: 'row between', style: 'margin-top:4px' }, h('span', { style: 'font-family:var(--head);font-weight:700;font-size:20px;color:' + (I.marginPct < I.minMarginPct ? 'var(--err)' : 'var(--ok)') }, Math.round(I.marginPct) + ' %'),
          h('span', { class: 'small muted' }, 'min. ' + E.money0(I.minPrice) + ' HT'))));
    } else if (UI.role === 'sales' && R.ht > 0 && D.service) {
      var ok = R.internal.marginPct >= R.internal.minMarginPct;
      wrap.appendChild(h('div', { class: 'pathbox ' + (ok ? 'p-direct' : 'p-onsite') }, h('span', { class: 'ic' }, ok ? '✓' : '!'), h('div', null, h('b', null, ok ? 'Prix dans les règles' : 'Prix sous le minimum'), ok ? 'Vous pouvez émettre ce prix.' : 'La Direction devra l’approuver.')));
    }
    wrap.appendChild(h('p', { class: 'small muted' }, 'Tarifs de démonstration, à remplacer par la méthode validée avec la fondatrice.'));
    return wrap;
    function row(l, v) { return v ? [h('dt', null, l), h('dd', null, E.money0(v))] : null; }
  }
  function sumSheet() { A.modal('Résumé du devis', summary(), [{ label: 'Fermer', cls: 'sec' }]); }

  /* ---------- étape 1 · client ---------- */
  function step1() {
    var c = D.customer;
    var wrap = h('div', { class: 'stack' });
    if (c.id) {
      wrap.appendChild(h('div', { class: 'pathbox p-direct' }, h('span', { class: 'ic' }, '◉'), h('div', { style: 'flex:1' }, h('b', null, 'Client existant : ' + c.name), 'Les modifications mettront à jour sa fiche.'),
        h('button', { class: 'btn sec sm', type: 'button', onclick: function () { D.customer = newDraft().customer; D.customerId = null; redraw(); } }, 'Nouveau client')));
    } else {
      var results = h('div', { class: 'stack', style: 'gap:6px' });
      var srch = A.input('', function (v) {
        results.innerHTML = ''; var t = v.trim().toLowerCase(); if (t.length < 2) return;
        S().customers.filter(function (x) { return [x.name, x.phone, x.contact].join(' ').toLowerCase().indexOf(t) >= 0 || (x.phone && E.normPhone(v).length > 5 && x.phone.indexOf(E.normPhone(v).replace('+', '')) >= 0); }).slice(0, 5).forEach(function (x) {
          results.appendChild(h('button', { type: 'button', class: 'pick', style: 'min-height:auto', onclick: function () { D.customer = A.clone(x); D.customer.comms = []; D.customerId = x.id; redraw(); } },
            h('b', null, x.name), h('span', null, [A.CTYPES[x.type], x.phone ? E.fmtPhone(x.phone) : null, x.neighborhood].filter(Boolean).join(' · '))));
        });
        if (!results.children.length) results.appendChild(h('p', { class: 'small muted' }, 'Aucun client trouvé : remplissez les champs ci-dessous.'));
      }, { ph: 'Nom ou téléphone', type: 'search', aria: 'Chercher un client existant' });
      wrap.appendChild(h('div', { class: 'field' }, h('label', { for: srch.id = 'csearch' }, 'Client déjà connu ?'), srch, results));
    }
    var phoneErr = h('span', { class: 'err', id: 'phone-err' });
    var phone = A.input(c.phone ? E.fmtPhone(c.phone) : '', function (v) { c.phone = v; phoneErr.textContent = ''; live(); }, { type: 'tel', inputmode: 'tel', ph: '06 12 34 56 78', id: 'f-phone', ac: 'tel' });
    phone.setAttribute('aria-describedby', 'phone-err');
    phone.addEventListener('blur', function () {
      if (!phone.value.trim()) return;
      if (E.validPhone(phone.value)) { c.phone = E.normPhone(phone.value); phone.value = E.fmtPhone(c.phone); phone.classList.remove('bad'); }
      else { phone.classList.add('bad'); phoneErr.textContent = 'Numéro marocain attendu : 06…, 07…, 05… ou +212…'; }
      live();
    });
    var nbOpts = S().zones.map(function (z) { return { group: z.name, options: z.neighborhoods.map(function (n) { return { v: n, l: n }; }) }; });
    var known = !c.neighborhood || S().zones.some(function (z) { return z.neighborhoods.indexOf(c.neighborhood) >= 0; });
    var nb = A.select(known ? c.neighborhood : '__other', [{ v: '', l: 'Choisir…' }].concat(nbOpts, [{ v: '__other', l: 'Autre quartier…' }]), function (v) {
      if (v === '__other') { c.neighborhood = ''; other.hidden = false; other.querySelector('input').focus(); } else { c.neighborhood = v; other.hidden = true; }
      live();
    }, { id: 'f-nb' });
    var other = h('div', { hidden: known }, A.input(known ? '' : c.neighborhood, function (v) { c.neighborhood = v; live(); }, { ph: 'Nom du quartier', aria: 'Autre quartier' }));
    var g = h('div', { class: 'fgrid' },
      A.field('Nom complet', A.input(c.name, function (v) { c.name = v; live(); }, { ph: 'Ex. Salma Bennani', id: 'f-name', ac: 'name' }), { req: true }),
      h('div', { class: 'field' }, h('label', { for: 'f-phone' }, 'Téléphone', h('span', { class: 'req' }, ' *')), phone, phoneErr),
      A.field('E-mail', A.input(c.email, function (v) { c.email = v; }, { type: 'email', ph: 'facultatif', id: 'f-mail', ac: 'email' })),
      A.field('Contact (entreprise)', A.input(c.contact, function (v) { c.contact = v; }, { ph: 'Ex. Dr Salma B., responsable', id: 'f-contact' })),
      h('div', { class: 'field full' }, h('span', { class: 'flabel' }, 'Type de client'),
        h('div', { class: 'cards', style: 'grid-template-columns:repeat(auto-fill,minmax(170px,1fr))' }, Object.keys(A.CTYPES).map(function (k) {
          return h('button', { type: 'button', class: 'pick', 'aria-pressed': c.type === k ? 'true' : 'false', style: 'min-height:58px', onclick: function () { c.type = k; redraw(); } },
            h('b', null, A.CTYPES[k]), h('span', null, { individual: 'Maison, appartement', business: 'Bureau, commerce, école', manager: 'Plusieurs biens, locations' }[k]));
        }))),
      A.field('Adresse', A.input(c.address, function (v) { c.address = v; }, { ph: 'Rue, résidence, immeuble', id: 'f-addr', ac: 'street-address' })),
      h('div', { class: 'field' }, h('label', { for: 'f-nb' }, 'Quartier'), nb, other, h('span', { class: 'hint' }, 'Sert à calculer le déplacement.')),
      h('div', { class: 'field full' }, h('span', { class: 'flabel' }, 'Comment nous a-t-il connus ?'),
        h('div', { class: 'chips' }, A.SOURCES.map(function (s) { return A.chip(s, c.source === s, function () { c.source = s; redraw(); }); }))));
    wrap.appendChild(g);
    return wrap;
  }

  /* ---------- étape 2 · bien ---------- */
  var FIELDS = {
    surface: { l: 'Surface totale', k: 'num' }, floors: { l: 'Niveaux', k: 'step' }, rooms: { l: 'Pièces', k: 'step' }, bathrooms: { l: 'Salles de bain / sanitaires', k: 'step' },
    kitchens: { l: 'Cuisines', k: 'step' }, floorLevel: { l: 'Étage', k: 'step' }, elevator: { l: 'Ascenseur', k: 'tri' }, furnished: { l: 'Meublé', k: 'tri' },
    parking: { l: 'Stationnement possible', k: 'tri' }, access: { l: 'Accès', k: 'access' }, description: { l: 'Description du bien', k: 'text' }
  };
  function step2() {
    var p = D.property;
    var types = h('div', { class: 'cards' }, S().propertyTypes.map(function (t) {
      return h('button', { type: 'button', class: 'pick', 'aria-pressed': p.type === t.id ? 'true' : 'false', onclick: function () { p.type = t.id; redraw(); } }, h('span', { class: 'ic', 'aria-hidden': 'true' }, t.icon), h('b', null, t.name));
    }));
    var wrap = h('div', { class: 'stack' }, h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Type de bien'), types));
    var t = A.byId(S().propertyTypes, p.type);
    if (!t) return wrap;
    var g = h('div', { class: 'fgrid' });
    t.fields.forEach(function (f) {
      var F = FIELDS[f]; var label = F.l;
      if (f === 'rooms' && (p.type === 'office')) label = 'Bureaux / pièces';
      if (f === 'kitchens' && p.type === 'restaurant') label = 'Cuisines professionnelles';
      if (f === 'surface' && p.type === 'building') label = 'Surface à nettoyer (parties communes)';
      if (F.k === 'num') {
        var inp = A.input(p.surface || '', function (v) { p.surface = v === '' ? 0 : v; live(); }, { num: true, id: 'f-surface', ph: 'inconnue', inputmode: 'numeric' });
        g.appendChild(h('div', { class: 'field full' }, h('label', { for: 'f-surface' }, label), h('div', { class: 'row' }, h('div', { class: 'suffix', style: 'width:160px' }, inp, h('span', null, 'm²')),
          h('div', { class: 'chips' }, [40, 60, 90, 120, 200, 350].map(function (n) { return A.chip(n + ' m²', +p.surface === n, function () { p.surface = n; redraw(); }, { sm: true }); }))),
          h('span', { class: 'hint' }, 'Laissez vide si le client ne sait pas : l’application demandera une vérification.')));
      } else if (F.k === 'step') {
        g.appendChild(h('div', { class: 'field' }, h('span', { class: 'flabel' }, label), A.stepper(p[f], function (v) { p[f] = v; live(); }, { aria: label })));
      } else if (F.k === 'tri') {
        g.appendChild(h('div', { class: 'field' }, h('span', { class: 'flabel' }, label), A.tri(p[f], function (v) { p[f] = v; live(); }, label)));
      } else if (F.k === 'access') {
        g.appendChild(h('div', { class: 'field' }, h('span', { class: 'flabel' }, label), h('div', { class: 'chips' },
          A.chip('Normal', p.access !== 'difficult', function () { p.access = 'normal'; if (D.condition.autoAccess) { D.condition.flags = D.condition.flags.filter(function (x) { return x !== 'access'; }); D.condition.autoAccess = false; } redraw(); }),
          A.chip('Difficile', p.access === 'difficult', function () { p.access = 'difficult'; if (D.condition.flags.indexOf('access') < 0) { D.condition.flags.push('access'); D.condition.autoAccess = true; A.toast('« Accès difficile » ajouté à l’étape État'); } redraw(); })),
          h('span', { class: 'hint' }, 'Escaliers étroits, pas de stationnement, horaires imposés…')));
      } else if (F.k === 'text') {
        g.appendChild(A.field(label, A.input(p.description, function (v) { p.description = v; }, { tag: 'textarea', ph: 'Ex. entrepôt, salle de sport, riad…' }), { full: true }));
      }
    });
    wrap.appendChild(h('div', { class: 'wsec' }, h('h3', null, t.name + ' · informations utiles'), g));
    return wrap;
  }

  /* ---------- étape 3 · service ---------- */
  function step3() {
    var p = D.property, wrap = h('div', { class: 'stack' });
    var cards = h('div', { class: 'cards wide' });
    S().services.forEach(function (s) {
      var why = s.status !== 'active' ? 'Service indisponible actuellement' : (p.type && s.propertyTypes.indexOf(p.type) < 0 ? 'Non applicable à « ' + A.ptypeName(p.type) + ' »' : '');
      var badge = s.assessment === 'onsite' ? 'Visite obligatoire' : s.assessment === 'conditional' ? 'Évaluation selon le cas' : '';
      cards.appendChild(h('button', { type: 'button', class: 'pick', disabled: !!why, 'aria-pressed': D.service === s.id ? 'true' : 'false', onclick: function () {
        D.service = s.id; D.addons = D.addons.filter(function (a) { return (s.options || []).indexOf(a) >= 0; }); if (s.id !== 'rec') D.frequency = ''; redraw(); } },
        h('b', null, s.name), h('span', null, s.description), why ? h('span', { class: 'why' }, why) : h('span', { class: 'small', style: 'color:var(--brand-ink)' }, s.pricingMethod + (badge ? ' · ' + badge : ''))));
    });
    wrap.appendChild(cards);
    var svc = A.byId(S().services, D.service);
    if (svc) {
      var det = h('div', { class: 'card pad', style: 'background:var(--bg)' });
      if (svc.id === 'rec') det.appendChild(h('div', { class: 'field', style: 'margin-bottom:16px' }, h('span', { class: 'flabel' }, 'Fréquence du contrat'),
        h('div', { class: 'chips' }, [['weekly', 'Hebdomadaire'], ['twice', '2 fois par semaine'], ['biweekly', 'Toutes les 2 semaines'], ['monthly', 'Mensuelle']].map(function (f) { return A.chip(f[1], D.frequency === f[0], function () { D.frequency = f[0]; redraw(); }); })),
        h('span', { class: 'hint' }, 'Le prix affiché est par passage.')));
      if ((svc.options || []).length) det.appendChild(h('div', { class: 'field', style: 'margin-bottom:16px' }, h('span', { class: 'flabel' }, 'Options à ajouter'),
        h('div', { class: 'chips' }, svc.options.map(function (o) {
          var os = A.byId(S().services, o); var on = D.addons.indexOf(o) >= 0;
          return A.chip('+ ' + os.name, on, function () { if (on) D.addons = D.addons.filter(function (x) { return x !== o; }); else D.addons.push(o); redraw(); });
        }))));
      det.appendChild(h('div', { class: 'grid2' },
        h('div', { class: 'svc-card' }, h('span', { class: 'lbl' }, 'Inclus'), h('ul', null, svc.included.map(function (x) { return h('li', null, x); }))),
        h('div', { class: 'svc-card' }, h('span', { class: 'lbl' }, 'Exclu'), h('ul', null, svc.excluded.map(function (x) { return h('li', null, x); })))));
      det.appendChild(h('p', { class: 'small muted', style: 'margin-top:12px' }, 'À demander : ' + svc.requiredInfo.join(', ') + '.'));
      wrap.appendChild(det);
    }
    return wrap;
  }

  /* ---------- étape 4 · surfaces ---------- */
  var CONDS = [['general', 'Comme l’état général'], ['normal', 'Normal'], ['moderate', 'Moyennement sale'], ['heavy', 'Très sale']];
  function step4() {
    var wrap = h('div', { class: 'stack' });
    var svc = A.byId(S().services, D.service);
    if (svc && svc.id === 'furniture') wrap.appendChild(h('div', { class: 'pathbox p-remote' }, h('span', { class: 'ic' }, 'i'), h('div', null, h('b', null, 'Étape facultative pour ce service'), 'Le mobilier se chiffre à l’étape suivante.')));
    wrap.appendChild(h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Ajouter une surface'), h('div', { class: 'chips' }, S().materials.map(function (m) {
      return h('button', { type: 'button', class: 'chip', onclick: function () { addSurface(m); } }, '+ ' + m.name);
    }))));
    var p = D.property;
    var m2 = D.surfaces.filter(function (s) { return s.unit === 'm2'; }).reduce(function (a, s) { return a + (+s.qty || 0); }, 0);
    if (p.surface && !D.surfaces.length) wrap.appendChild(h('button', { type: 'button', class: 'btn sec', onclick: function () { D.surfaces.push({ id: uid('s'), material: 'tiles', qty: p.surface, unit: 'm2', condition: 'general' }); redraw(); } }, 'Raccourci : tout le sol en carrelage (' + p.surface + ' m²)'));
    var list = h('div', { class: 'card', style: 'padding:4px 14px' });
    if (!D.surfaces.length) list.appendChild(A.empty('Aucune surface pour l’instant.'));
    D.surfaces.forEach(function (s, i) {
      var mat = A.byId(S().materials, s.material) || { units: ['m2'], name: '?' };
      if (mat.units.indexOf(s.unit) < 0) s.unit = mat.units[0];
      var qty = A.input(s.qty, function (v) { s.qty = v; live(); }, { num: true, inputmode: 'decimal', aria: 'Quantité ' + mat.name, id: 'sq-' + s.id });
      list.appendChild(h('div', { class: 'srow' },
        h('div', { class: 'name' }, A.select(s.material, S().materials.map(function (m) { return { v: m.id, l: m.name }; }), function (v) { s.material = v; redraw(); }, { aria: 'Matériau' })),
        h('div', { class: 'suffix' }, qty, h('span', null, E.unitName(s.unit))),
        A.select(s.unit, mat.units.map(function (u) { return { v: u, l: E.unitName(u) }; }), function (v) { s.unit = v; redraw(); }, { aria: 'Unité' }),
        A.select(s.condition, CONDS.map(function (c) { return { v: c[0], l: c[1] }; }), function (v) { s.condition = v; live(); }, { aria: 'État de la surface' }),
        h('span', { 'data-lp': s.id, class: 'lp' }),
        h('div', { class: 'acts' },
          h('button', { type: 'button', class: 'iconbtn', title: 'Dupliquer', 'aria-label': 'Dupliquer ' + mat.name, onclick: function () { var c = A.clone(s); c.id = uid('s'); D.surfaces.splice(i + 1, 0, c); redraw(); } }, '⧉'),
          h('button', { type: 'button', class: 'iconbtn', title: 'Supprimer', 'aria-label': 'Supprimer ' + mat.name, onclick: function () { D.surfaces.splice(i, 1); redraw(); } }, '✕'))));
    });
    wrap.appendChild(list);
    if (D.surfaces.length) wrap.appendChild(h('p', { class: 'small ' + (p.surface && Math.abs(m2 - p.surface) / p.surface > 0.4 ? '' : 'muted'), style: p.surface && Math.abs(m2 - p.surface) / p.surface > 0.4 ? 'color:var(--warn);font-weight:600' : '' },
      'Total saisi : ' + E.num(m2) + ' m²' + (p.surface ? ' pour ' + p.surface + ' m² déclarés.' : '.')));
    function addSurface(m) {
      var first = !D.surfaces.length;
      D.surfaces.push({ id: uid('s'), material: m.id, qty: first && m.units[0] === 'm2' && p.surface ? p.surface : '', unit: m.units[0], condition: 'general' });
      redraw();
      var last = D.surfaces[D.surfaces.length - 1]; var el = document.getElementById('sq-' + last.id); if (el) el.focus();
    }
    return wrap;
  }

  /* ---------- étape 5 · éléments ---------- */
  function step5() {
    var wrap = h('div', { class: 'stack' });
    var grid = h('div', { class: 'itemgrid' });
    var term = '';
    function drawGrid() {
      grid.innerHTML = '';
      S().items.filter(function (it) { return !term || it.name.toLowerCase().indexOf(term) >= 0; }).forEach(function (it) {
        var n = D.items.filter(function (x) { return x.item === it.id; }).reduce(function (a, x) { return a + (+x.qty || 0); }, 0);
        grid.appendChild(h('button', { type: 'button', onclick: function () { addItem(it); } }, h('span', null, it.name), n ? h('span', { class: 'cnt' }, n) : h('span', { class: 'plus', 'aria-hidden': 'true' }, '+')));
      });
    }
    drawGrid();
    wrap.appendChild(h('div', { class: 'field' }, h('label', { for: 'isearch' }, 'Ajouter un élément'),
      h('div', { class: 'search', style: 'max-width:none' }, A.input('', function (v) { term = v.toLowerCase(); drawGrid(); }, { id: 'isearch', type: 'search', ph: 'Rechercher : canapé, matelas, four…' })), grid));
    var list = h('div', { class: 'card', style: 'padding:4px 14px' });
    if (!D.items.length) list.appendChild(A.empty('Aucun élément pour l’instant.'));
    D.items.forEach(function (x, i) {
      var def = A.byId(S().items, x.item) || { name: '?', variants: [], unit: 'u' };
      list.appendChild(h('div', { class: 'srow irow' },
        h('div', { class: 'name' }, h('b', null, def.name), h('div', { class: 'small muted' }, def.unit === 'place' ? 'quantité = nombre de places' : def.unit === 'm2' ? 'quantité en m²' : 'à l’unité')),
        def.variants.length ? A.select(x.variant, [{ v: '', l: (def.variantLabel || 'Variante') + '…' }].concat(def.variants.map(function (v) { return { v: v.id, l: v.name }; })), function (v) { x.variant = v; live(); }, { aria: 'Taille' }) : h('span'),
        A.stepper(x.qty, function (v) { x.qty = v; live(); }, { aria: 'Quantité ' + def.name, min: 0 }),
        h('span', { 'data-lp': x.id, class: 'lp' }),
        h('div', { class: 'acts' },
          h('button', { type: 'button', class: 'iconbtn', title: 'Dupliquer', 'aria-label': 'Dupliquer ' + def.name, onclick: function () { var c = A.clone(x); c.id = uid('i'); D.items.splice(i + 1, 0, c); redraw(); } }, '⧉'),
          h('button', { type: 'button', class: 'iconbtn', title: 'Supprimer', 'aria-label': 'Supprimer ' + def.name, onclick: function () { D.items.splice(i, 1); redraw(); } }, '✕'))));
    });
    wrap.appendChild(list);
    function addItem(it) {
      var ex = D.items.filter(function (x) { return x.item === it.id && !it.variants.length; })[0];
      if (ex) ex.qty = (+ex.qty || 0) + 1; else D.items.push({ id: uid('i'), item: it.id, qty: it.unit === 'place' ? 3 : 1, variant: '' });
      redraw();
    }
    return wrap;
  }

  /* ---------- étape 6 · état ---------- */
  function pctLabel(key) {
    var f = E.find(S(), { kind: 'adjust', ref: key, service: D.service, ptype: D.property.type, date: D.date });
    if (!f.rule) return '';
    return f.rule.pct ? ' ' + (f.rule.pct > 0 ? '+' : '') + f.rule.pct + ' %' : '';
  }
  function step6() {
    var c = D.condition, wrap = h('div', { class: 'stack' });
    var lv = S().adjustments.filter(function (a) { return a.group === 'condition'; });
    wrap.appendChild(h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'État général'),
      h('div', { class: 'cards' }, lv.map(function (a) {
        var k = a.key.replace('cond_', '');
        return h('button', { type: 'button', class: 'pick', 'aria-pressed': c.level === k ? 'true' : 'false', onclick: function () { c.level = k; redraw(); } }, h('b', null, a.name), h('span', null, pctLabel(a.key).trim() || 'sans majoration'));
      }))));
    var flags = S().adjustments.filter(function (a) { return a.group === 'flag'; });
    wrap.appendChild(h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Difficultés (plusieurs choix possibles)'),
      h('div', { class: 'chips' }, flags.map(function (a) {
        var on = c.flags.indexOf(a.key) >= 0;
        return A.chip(a.name + pctLabel(a.key), on, function () { if (on) c.flags = c.flags.filter(function (x) { return x !== a.key; }); else c.flags.push(a.key); if (a.key === 'access') c.autoAccess = false; redraw(); });
      }))));
    wrap.appendChild(A.field('Instructions du client', A.input(c.instructions, function (v) { c.instructions = v; }, { tag: 'textarea', ph: 'Ex. clés chez le gardien, animal, produits à éviter, horaires…' }), { hint: 'Elles seront transmises à l’équipe et à l’évaluateur.' }));
    var media = h('div', { class: 'media' });
    (D.media || []).forEach(function (m, i) {
      var fig = h('figure', null, m.url ? (m.type && m.type.indexOf('video') === 0 ? h('video', { src: m.url, muted: true }) : h('img', { src: m.url, alt: m.name })) : h('span', null, '▧ ' + m.name + (m.demo ? ' (démo)' : '')),
        h('button', { type: 'button', 'aria-label': 'Retirer ' + m.name, onclick: function () { D.media.splice(i, 1); redraw(); } }, '✕'));
      media.appendChild(fig);
    });
    var fi = h('input', { type: 'file', accept: 'image/*,video/*', multiple: true, class: 'sr', id: 'mfile' });
    fi.addEventListener('change', function () { [].forEach.call(fi.files, function (f) { D.media.push({ name: f.name, type: f.type, url: URL.createObjectURL(f), local: true }); }); redraw(); });
    media.appendChild(h('label', { for: 'mfile', class: 'drop', style: 'width:108px;height:84px;display:flex;align-items:center;justify-content:center;border-radius:8px', tabindex: '0', onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } } }, h('span', { style: 'font-size:20px' }, '+'), 'Photo / vidéo'));
    wrap.appendChild(h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Photos et vidéos du bien'), fi, media,
      h('span', { class: 'hint' }, 'Prototype : les fichiers restent dans ce navigateur, rien n’est envoyé. Avec des photos, certains cas passent d’« évaluation à distance » à « devis direct ».')));
    return wrap;
  }

  /* ---------- étape 7 · évaluation ---------- */
  function step7() {
    var a = R.assessment, wrap = h('div', { class: 'stack' });
    wrap.appendChild(h('div', { class: 'paths' }, ['direct', 'remote', 'onsite'].map(function (p) {
      return h('div', { class: 'path p-' + p + (a.path === p ? ' on' : '') }, h('b', null, (a.path === p ? '● ' : '○ ') + E.PATHS[p].name), h('p', null, E.PATHS[p].desc));
    })));
    if (a.done) wrap.appendChild(h('div', { class: 'pathbox p-direct' }, h('span', { class: 'ic' }, '✓'), h('div', null, h('b', null, 'Évaluation déjà réalisée'), D.assessment.result.by + ' · ' + (D.assessment.result.notes || ''))));
    wrap.appendChild(h('div', null, h('h3', null, 'Pourquoi ?'),
      a.reasons.length ? h('div', { class: 'reasons' }, a.reasons.map(function (r) { return h('div', { class: 'reason' }, A.pathPill(r.path), h('span', { style: 'flex:1' }, r.text), r.step ? h('button', { class: 'btn ghost sm', type: 'button', onclick: function () { go(r.step); } }, 'Étape ' + r.step) : null); }))
        : h('p', { class: 'muted' }, 'Les informations suffisent : aucune règle ne demande d’évaluation.')));
    if (a.missing.length) wrap.appendChild(h('div', null, h('h3', { style: 'margin-bottom:8px' }, 'Informations manquantes'),
      h('div', { class: 'chips' }, a.missing.map(function (m) { return h('button', { type: 'button', class: 'chip', onclick: function () { go(m.step); } }, m.text + ' · étape ' + m.step); }))));
    // choisir plus prudent
    var esc = h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Vous avez un doute ? Choisissez un chemin plus prudent'),
      h('div', { class: 'chips' }, ['remote', 'onsite'].map(function (p) {
        var dis = E.rank(p) <= E.rank(a.computed);
        return A.chip(E.PATHS[p].name, D.assessment.chosen === p, function () { D.assessment.chosen = D.assessment.chosen === p ? null : p; redraw(); }, { disabled: dis, title: dis ? 'Déjà requis' : null });
      })), h('span', { class: 'hint' }, 'Le commercial peut toujours demander plus de vérification, jamais moins.'));
    wrap.appendChild(esc);
    if (UI.role === 'admin' && a.computed !== 'direct') {
      var ov = D.assessment.override;
      var status = h('p', { class: 'small', style: 'margin-top:6px;font-weight:600' });
      function ovStatus() { status.textContent = a.overridden ? 'Dérogation active : le devis sera émis comme devis direct.' : 'Écrivez la justification pour activer la dérogation.'; status.style.color = a.overridden ? 'var(--ok)' : 'var(--warn)'; }
      var reason = ov ? A.input(ov.reason || '', function (v) { ov.reason = v.trim(); live(); a = R.assessment; ovStatus(); }, { tag: 'textarea', ph: 'Justification obligatoire, conservée dans l’historique' }) : null;
      wrap.appendChild(h('div', { class: 'internal pad' }, h('div', { class: 'sec-h' }, h('h3', null, 'Dérogation de la Direction'), h('span', { class: 'lock' }, 'Direction uniquement')),
        h('p', { class: 'small', style: 'margin-bottom:10px' }, 'Émettre un devis direct malgré la règle (ex. client connu, bien déjà visité). La justification est obligatoire.'),
        h('div', { class: 'chips', style: 'margin-bottom:10px' }, A.chip('Autoriser un devis direct', !!ov, function () { D.assessment.override = ov ? null : { path: 'direct', reason: '' }; redraw(); })),
        reason, ov ? status : null));
      if (ov) ovStatus();
    }
    var plan = D.assessment.plan || (D.assessment.plan = {});
    if (a.path === 'remote' && !a.done) {
      wrap.appendChild(h('div', { class: 'card pad', style: 'background:var(--info-soft);border-color:#c9dcef' }, h('h3', { style: 'margin-bottom:10px' }, 'Organiser l’évaluation à distance'),
        h('div', { class: 'chips', style: 'margin-bottom:10px' }, [['photos', 'Photos par WhatsApp'], ['video', 'Vidéo du bien'], ['call', 'Appel vidéo']].map(function (m) { return A.chip(m[1], plan.method === m[0], function () { plan.method = m[0]; redraw(); }); })),
        plan.method === 'call' ? h('div', { class: 'fgrid' }, A.field('Date', A.input(plan.date || A.addDays(E.TODAY, 1), function (v) { plan.date = v; }, { type: 'date' })), A.field('Heure', A.input(plan.time || '11:00', function (v) { plan.time = v; }, { type: 'time' }))) : null,
        h('p', { class: 'small', style: 'margin-top:10px' }, h('span', { class: 'tag sim' }, 'Simulé'), ' La demande de photos n’est pas envoyée : à l’enregistrement, une évaluation « à distance » est créée pour l’évaluateur.')));
    }
    if (a.path === 'onsite' && !a.done) {
      var assessors = S().users.filter(function (u) { return u.role === 'assessor'; });
      wrap.appendChild(h('div', { class: 'card pad', style: 'background:var(--warn-soft);border-color:#f0dcaa' }, h('h3', { style: 'margin-bottom:10px' }, 'Planifier la visite technique'),
        h('div', { class: 'fgrid' },
          A.field('Date', A.input(plan.date || '', function (v) { plan.date = v; live(); }, { type: 'date', min: E.TODAY })),
          A.field('Heure', A.select(plan.time || '', [{ v: '', l: 'Choisir…' }].concat(['08:30', '09:00', '10:00', '11:00', '14:00', '15:00', '16:30'].map(function (t) { return { v: t, l: t }; })), function (v) { plan.time = v; })),
          A.field('Évaluateur', A.select(plan.assessor || '', [{ v: '', l: 'Choisir…' }].concat(assessors.map(function (u) { return { v: u.id, l: u.name }; })), function (v) { plan.assessor = v; })),
          A.field('Note pour l’évaluateur', A.input(plan.note || '', function (v) { plan.note = v; }, { ph: 'Ex. client présent seulement le matin' }))),
        h('p', { class: 'small', style: 'margin-top:10px' }, 'Le prix reste une estimation tant que la visite n’est pas validée.')));
    }
    return wrap;
  }

  /* ---------- étape 8 · prix ---------- */
  var GROUPS = [['base', 'Forfait et options'], ['surface', 'Surfaces'], ['item', 'Éléments et mobilier'], ['complexity', 'Ajustements de complexité'], ['transport', 'Déplacement'], ['extra', 'Frais supplémentaires']];
  A.priceTable = function (r, admin) {
    var tb = h('tbody');
    GROUPS.forEach(function (g) {
      var ls = r.lines.filter(function (l) { return l.group === g[0]; });
      if (!ls.length) return;
      tb.appendChild(h('tr', { class: 'grp' }, h('td', { colspan: 4 }, g[1])));
      ls.forEach(function (l) {
        var bad = l.status !== 'ok';
        tb.appendChild(h('tr', { class: bad ? 'miss' : '' },
          h('td', { class: 'l' }, l.label, l.note ? h('span', { class: 'note' }, l.note) : null, admin && l.rule ? h('a', { class: 'rid', href: '#/regles/' + l.rule }, ' ' + l.rule) : null,
            bad ? h('span', { class: 'note', style: 'color:var(--err)' }, { missing: 'Tarif manquant · à fixer par la Direction', conflict: 'Règles en conflit · ' + (l.rules || []).join(', '), empty: 'Quantité à préciser' }[l.status]) : null),
          h('td', { class: 'r nowrap' }, l.qty != null && l.unit !== '' ? E.num(l.qty) + ' ' + (l.unit ? E.unitName(l.unit) : '') : ''),
          h('td', { class: 'r nowrap' }, l.unitPrice != null ? E.money(l.unitPrice) : ''),
          h('td', { class: 'r nowrap strong' }, bad ? 'à déterminer' : E.money(l.amount))));
      });
    });
    return h('div', { class: 'tablewrap' }, h('table', { class: 't ptable' }, h('thead', null, h('tr', null, h('th', null, 'Désignation'), h('th', { class: 'r' }, 'Qté'), h('th', { class: 'r' }, 'P.U. HT'), h('th', { class: 'r' }, 'Montant HT'))), tb));
  };
  function step8() {
    var wrap = h('div', { class: 'stack' }), admin = UI.role === 'admin';
    if (!R.lines.length) return A.empty('Choisissez un service et ajoutez des surfaces ou des éléments pour voir le calcul.');
    wrap.appendChild(A.priceTable(R, admin));
    var pr = D.pricing;
    var disc = A.input(pr.discountPct || '', function (v) { pr.discountPct = v === '' ? 0 : Math.max(0, Math.min(100, v)); live(); drawTotals(); }, { num: true, id: 'f-disc', ph: '0' });
    var extras = h('div', { class: 'subrows' });
    pr.extras.forEach(function (x, i) {
      extras.appendChild(h('div', { class: 'subrow', style: 'grid-template-columns:2fr 1fr auto' },
        A.field('Libellé', A.input(x.label, function (v) { x.label = v; live(); drawTotals(); }, { ph: 'Ex. accès parking payant' })),
        A.field('Montant HT', h('div', { class: 'suffix' }, A.input(x.amount, function (v) { x.amount = v; live(); drawTotals(); }, { num: true }), h('span', null, 'DH'))),
        h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Supprimer le frais', onclick: function () { pr.extras.splice(i, 1); redraw(); } }, '✕')));
    });
    var totals = h('dl', { class: 'totals' });
    function drawTotals() {
      totals.innerHTML = '';
      [['Sous-total HT', E.money(R.subtotal)], R.discount ? ['Remise ' + R.discountPct + ' %', '− ' + E.money(R.discount)] : null, ['Total HT', E.money(R.ht)], ['TVA ' + S().settings.vatPct + ' %', E.money(R.tva)]].forEach(function (x) { if (x) { totals.appendChild(h('dt', null, x[0])); totals.appendChild(h('dd', null, x[1])); } });
      totals.appendChild(h('dt', { class: 'g' }, 'Total TTC')); totals.appendChild(h('dd', { class: 'g' }, E.money(R.ttc)));
      dHint.textContent = 'Plafond pour votre rôle : ' + R.allowedDiscount + ' %' + ((+pr.discountPct || 0) > R.allowedDiscount && !pr.approved ? ' · au-delà, la Direction doit approuver.' : '');
    }
    var dHint = h('span', { class: 'hint' });
    wrap.appendChild(h('div', { class: 'grid2' },
      h('div', { class: 'stack' },
        h('div', { class: 'field' }, h('label', { for: 'f-disc' }, 'Remise commerciale'), h('div', { class: 'suffix', style: 'max-width:160px' }, disc, h('span', null, '%')), dHint,
          admin ? h('label', { class: 'toggle', style: 'margin-top:6px' }, h('input', { type: 'checkbox', checked: pr.approved, onchange: function (e) { pr.approved = e.target.checked; live(); drawTotals(); } }), 'Prix approuvé par la Direction') : null),
        h('div', { class: 'field' }, h('span', { class: 'flabel' }, 'Frais supplémentaires'), extras, h('div', null, h('button', { type: 'button', class: 'btn sec sm', onclick: function () { pr.extras.push({ label: '', amount: '' }); redraw(); } }, '+ Ajouter un frais')))),
      totals));
    drawTotals();
    var tax = h('p', { class: 'small muted' }, 'TVA : ' + S().settings.vatNote);
    wrap.appendChild(tax);
    if (admin) wrap.appendChild(A.internalPanel(R));
    else wrap.appendChild(h('div', { class: 'card pad', style: 'background:var(--bg)' }, h('h3', null, 'Rentabilité'), h('p', { class: 'small muted', style: 'margin-top:4px' }, 'Le détail des coûts est réservé à la Direction. Vous voyez seulement si le prix respecte la marge minimale (résumé à droite).')));
    return wrap;
  }

  /* ---------- étape 9 · aperçu ---------- */
  function step9() {
    var wrap = h('div', { class: 'stack' });
    var blocked = R.issues.some(function (i) { return i.level === 'block'; });
    var needsApproval = R.issues.some(function (i) { return i.level === 'approval'; });
    var bar = h('div', { class: 'actionbar' },
      h('button', { class: 'btn brand', type: 'button', onclick: function () { saveQuote(); } }, 'Enregistrer', h('span', { class: 'ok' }, 'OK')),
      h('button', { class: 'btn sec', type: 'button', onclick: function () { go(1); } }, 'Modifier', h('span', { class: 'ok' }, 'OK')),
      h('button', { class: 'btn sec', type: 'button', onclick: function () { var q = saveQuote(null, true); var d = A.duplicate(q); A.toast('Enregistré et dupliqué : ' + d.ref); UI.wiz = null; A.go('#/devis/' + d.id + '/modifier'); } }, 'Dupliquer', h('span', { class: 'ok' }, 'OK')),
      h('button', { class: 'btn sec', type: 'button', onclick: function () { window.print(); } }, 'PDF', h('span', { class: 'ok', title: 'Via l’impression du navigateur' }, 'Navigateur')),
      h('button', { class: 'btn sec', type: 'button', disabled: blocked || needsApproval, title: blocked || needsApproval ? 'Approbation ou correction nécessaire avant envoi' : null, onclick: function () { var q = saveQuote(null, true); A.sendModal(q, function () { UI.wiz = null; A.go('#/devis/' + q.id); }); } }, 'WhatsApp', h('span', { class: 'sim' }, 'Simulé')),
      h('button', { class: 'btn sec', type: 'button', disabled: blocked || needsApproval, onclick: function () { var q = saveQuote(null, true); A.sendModal(q, function () { UI.wiz = null; A.go('#/devis/' + q.id); }); } }, 'E-mail', h('span', { class: 'sim' }, 'Simulé')),
      h('span', { class: 'legend-sim' }, h('span', { class: 'tag ok' }, 'OK'), ' fonctionne dans le prototype · ', h('span', { class: 'tag sim' }, 'Simulé'), ' rien n’est envoyé'));
    wrap.appendChild(bar);
    if (blocked || needsApproval) wrap.appendChild(h('div', { class: 'issues' }, R.issues.filter(function (i) { return i.level !== 'info'; }).map(function (i) { return h('button', { type: 'button', class: 'issue ' + i.level, onclick: function () { if (i.step) go(i.step); } }, h('span', { class: 'ic' }, '!'), i.text); })));
    wrap.appendChild(A.docQuote(D, R));
    return wrap;
  }

  /* ---------- enregistrement ---------- */
  function saveQuote(forceStatus, stay) {
    var st = S();
    var c = D.customer;
    if (c.phone && E.validPhone(c.phone)) c.phone = E.normPhone(c.phone);
    var cust;
    if (c.id) { cust = A.byId(st.customers, c.id); ['name', 'contact', 'phone', 'email', 'type', 'address', 'neighborhood', 'source'].forEach(function (k) { cust[k] = c[k]; }); }
    else if (c.name || c.phone) {
      var n = st.customers.length + 1; var id; do { id = 'C-' + String(n).padStart(2, '0'); n++; } while (A.byId(st.customers, id));
      cust = A.clone(c); cust.id = id; cust.comms = [{ date: E.TODAY, channel: 'Appel', by: A.me().short, text: 'Premier contact · devis ' + (D.ref || 'en cours') }];
      st.customers.push(cust); c.id = id;
    }
    var q = D.id ? A.byId(st.quotes, D.id) : null;
    var data = A.clone(D); delete data.customer;
    data.customerId = cust ? cust.id : null;
    data.media = (D.media || []).map(function (m) { return { name: m.name, type: m.type, demo: m.demo, local: m.local }; });
    var res = E.compute(st, Object.assign({}, data, { customer: cust || c }), role());
    var status = forceStatus || E.statusFor(st, data, res);
    var isNew = !q;
    if (isNew) {
      st.seq++; data.id = 'D-' + st.seq; data.ref = 'BC-DV-2026-' + String(st.seq).padStart(4, '0'); data.date = E.TODAY; data.createdBy = A.me().id;
      data.prepMinutes = Math.max(1, Math.round((Date.now() - W.started) / 60000));
      data.activity = []; data.versions = [];
      st.quotes.push(data); q = data;
    } else {
      var keep = { versions: q.versions, activity: q.activity, createdBy: q.createdBy, date: q.date, ref: q.ref, id: q.id, prepMinutes: q.prepMinutes };
      Object.keys(q).forEach(function (k) { delete q[k]; }); Object.assign(q, data, keep);
    }
    if (q.assessment.override && !q.assessment.override.reason) q.assessment.override = null;
    q.status = status;
    A.log(q, isNew ? (status === 'draft' ? 'Brouillon créé' : 'Devis créé · ' + A.status(status).name) : 'Devis modifié · ' + A.status(status).name);
    if (q.assessment.override) A.log(q, 'Dérogation : devis direct autorisé · ' + q.assessment.override.reason);
    if (status !== 'draft') A.addVersion(q, isNew ? (res.assessment.path === 'direct' ? 'Devis initial' : 'Estimation avant évaluation') : 'Modification');
    // évaluation à créer
    if ((status === 'visit' || status === 'remote') && !st.assessments.some(function (e) { return e.quoteId === q.id && e.status !== 'done'; })) {
      var p = q.assessment.plan || {};
      var eid = 'E-' + String(st.assessments.length + 1).padStart(2, '0');
      st.assessments.push({ id: eid, quoteId: q.id, mode: status === 'visit' ? 'onsite' : 'remote', status: status === 'visit' ? (p.date ? 'scheduled' : 'pending') : 'pending',
        date: p.date || '', time: p.time || '', assessor: p.assessor || 'u-karim', notes: p.note || (p.method ? 'Méthode : ' + { photos: 'photos par WhatsApp', video: 'vidéo', call: 'appel vidéo' }[p.method] : ''),
        equipment: [], hours: null, workers: null, recommendations: '', scope: '', feasibility: '', priceApproval: true, photos: q.media.map(function (m) { return { name: m.name, demo: true }; }) });
      A.log(q, (status === 'visit' ? 'Visite technique ' + (p.date ? 'planifiée le ' + E.frDate(p.date) + ' ' + (p.time || '') : 'à planifier') : 'Évaluation à distance demandée') + ' · ' + eid);
      q.nextAction = { date: p.date || E.TODAY, text: status === 'visit' ? 'Visite technique' : 'Obtenir les photos / la vidéo du client' };
    }
    if (status === 'waiting' && !q.nextAction) q.nextAction = { date: E.TODAY, text: 'Compléter : ' + res.assessment.missing.map(function (m) { return m.text.toLowerCase(); }).join(', ') };
    if (status === 'ready' && !q.nextAction) q.nextAction = { date: E.TODAY, text: 'Envoyer le devis au client' };
    A.save();
    if (stay) { D.id = q.id; D.ref = q.ref; return q; }
    UI.wiz = null;
    A.toast((status === 'draft' ? 'Brouillon enregistré · ' : 'Devis enregistré · ') + q.ref + ' · ' + A.status(status).name);
    A.go('#/devis/' + q.id);
    return q;
  }

  /* ---------- document client ---------- */
  A.docQuote = function (q, r) {
    var st = S(), c = E.customerOf(st, q), svc = A.byId(st.services, q.service);
    var a = r.assessment, indicative = a.path !== 'direct' && !a.done;
    var p = q.property || {};
    var lines = r.lines.filter(function (l) { return l.status !== 'empty'; });
    var ref = q.ref || 'BC-DV-2026-XXXX (attribuée à l’enregistrement)';
    return h('article', { class: 'doc', 'aria-label': 'Aperçu du devis' },
      h('div', { class: 'dh' }, h('img', { src: 'logo.svg', alt: 'Bahia Clean' }),
        h('div', { class: 'ttl' }, h('h2', null, indicative ? 'Estimation indicative' : 'Devis'),
          h('dl', { class: 'meta' }, h('dt', null, 'Référence'), h('dd', null, ref), h('dt', null, 'Date'), h('dd', null, E.frDate(q.date || E.TODAY)),
            h('dt', null, 'Valable jusqu’au'), h('dd', null, E.frDate(A.addDays(q.date || E.TODAY, st.settings.validityDays)))))),
      h('div', { class: 'parties' },
        h('div', null, h('h4', null, 'Prestataire'), h('b', null, 'Bahia Clean'), h('div', null, 'Nettoyage professionnel · Tanger'), h('div', { class: 'ph' }, 'Adresse, téléphone, ICE / RC : à compléter')),
        h('div', null, h('h4', null, 'Client'), h('b', null, c.name || 'Nom du client'), c.contact ? h('div', null, c.contact) : null,
          h('div', null, [c.address, c.neighborhood, 'Tanger'].filter(Boolean).join(', ')), h('div', null, [c.phone ? E.fmtPhone(c.phone) : null, c.email].filter(Boolean).join(' · ')))),
      h('div', { class: 'obj' }, h('b', null, 'Objet : '), (svc ? svc.name : 'Prestation') + (q.frequency ? ' (' + A.freqName(q.frequency).toLowerCase() + ', prix par passage)' : '') + ' · ' + A.ptypeName(p.type) + (p.surface ? ' de ' + p.surface + ' m²' : '')),
      indicative ? h('div', { class: 'warnbox' }, h('b', null, 'Prix à confirmer. '), 'Ce montant est une estimation. Le prix définitif sera confirmé après ' + (a.path === 'onsite' ? 'une visite technique' : 'l’examen des photos ou de la vidéo du bien') + '.') : null,
      h('table', null, h('thead', null, h('tr', null, h('th', null, 'Désignation'), h('th', { class: 'r' }, 'Qté'), h('th', { class: 'r' }, 'P.U. HT'), h('th', { class: 'r' }, 'Montant HT'))),
        h('tbody', null, lines.map(function (l) {
          var bad = l.status !== 'ok';
          return h('tr', null, h('td', null, l.label), h('td', { class: 'r' }, l.qty != null && l.group !== 'complexity' ? E.num(l.qty) + ' ' + (l.unit ? E.unitName(l.unit) : '') : ''),
            h('td', { class: 'r' }, l.unitPrice != null && l.group !== 'complexity' ? E.money(l.unitPrice) : ''), h('td', { class: 'r' }, bad ? 'À déterminer' : E.money(l.amount)));
        }))),
      h('dl', { class: 'dtot' }, h('dt', null, 'Sous-total HT'), h('dd', null, E.money(r.subtotal)),
        r.discount ? [h('dt', null, 'Remise ' + r.discountPct + ' %'), h('dd', null, '− ' + E.money(r.discount))] : null,
        h('dt', null, 'Total HT'), h('dd', null, E.money(r.ht)), h('dt', null, 'TVA ' + st.settings.vatPct + ' %'), h('dd', null, E.money(r.tva)),
        h('dt', { class: 'g' }, 'Total TTC'), h('dd', { class: 'g' }, E.money(r.ttc))),
      svc ? [h('h3', null, 'Prestation comprise'), h('ul', null, svc.included.map(function (x) { return h('li', null, x); }))] : null,
      q.assessment && q.assessment.result && q.assessment.result.scope ? [h('h3', null, 'Périmètre validé après évaluation'), h('p', null, q.assessment.result.scope)] : null,
      h('h3', null, 'Non compris'), h('ul', null, (svc ? svc.excluded : []).concat(st.settings.generalExclusions).map(function (x) { return h('li', null, x); })),
      q.condition && q.condition.instructions ? [h('h3', null, 'Vos instructions'), h('p', null, q.condition.instructions)] : null,
      h('h3', null, 'Conditions de paiement'), h('p', null, st.settings.paymentTerms),
      h('h3', null, 'Validité'), h('p', null, 'Devis valable ' + st.settings.validityDays + ' jours à compter de sa date d’émission.'),
      h('div', { class: 'accept' }, h('div', null, 'Bon pour accord', h('br'), 'Nom, date et signature du client'), h('div', null, 'Pour Bahia Clean')),
      h('div', { class: 'foot' }, h('span', null, 'Bahia Clean · Tanger'), h('span', null, 'Prototype · tarifs de démonstration')));
  };
  A.previewModal = function (q) {
    var r = A.compute(q);
    var close = A.modal('Document · ' + q.ref, h('div', { style: 'background:var(--bg);margin:-20px;padding:20px' }, A.docQuote(q, r)), [
      { label: 'Fermer', cls: 'sec' },
      { label: 'Imprimer / PDF', tag: 'ok', onclick: function () {
        var w = document.getElementById('view'); var keep = w.innerHTML; w.innerHTML = ''; w.appendChild(A.docQuote(q, r));
        setTimeout(function () { window.print(); A.render(); }, 50);
      } }
    ]);
    var m = document.querySelector('.modal'); if (m) m.style.width = 'min(920px,100%)';
    return close;
  };
})(window.BC_APP);
