/* Bahia Clean · moteur de calcul du prototype.
 * Il ne contient AUCUN prix : il lit les règles, le catalogue et les paramètres.
 * Il ne « devine » jamais : une règle manquante ou deux règles en conflit
 * bloquent la ligne et le devis direct au lieu de produire un prix faux. */
window.BC_ENGINE = (function () {
  var E = {};
  E.TODAY = '2026-12-24';
  var PATH_RANK = { direct: 0, remote: 1, onsite: 2 };
  E.PATHS = {
    direct: { name: 'Devis direct', short: 'Direct', desc: 'Les informations suffisent pour un prix ferme.' },
    remote: { name: 'Évaluation à distance', short: 'À distance', desc: 'Photos, vidéos ou appel vidéo avant le prix ferme.' },
    onsite: { name: 'Visite technique', short: 'Visite', desc: 'Visite sur place avant le devis définitif.' }
  };

  function inSet(val, set) {
    if (!set || set === '*') return true;
    if (Array.isArray(set)) return set.indexOf('*') >= 0 || set.indexOf(val) >= 0;
    return set === val;
  }
  function inDate(r, d) { return (!r.effectiveFrom || r.effectiveFrom <= d) && (!r.effectiveTo || r.effectiveTo >= d); }
  function spec(r, q) {
    var s = 0;
    if (r.service && r.service !== '*') s += 2;
    if (r.propertyTypes && r.propertyTypes !== '*') s += 1;
    if (q.variant && r.variant === q.variant) s += 4;
    return s;
  }
  E.find = function (S, q) {
    var c = S.rules.filter(function (r) {
      return r.active && r.kind === q.kind && r.ref === q.ref &&
        (!q.unit || !r.unit || r.unit === q.unit) &&
        (!r.variant || r.variant === q.variant) &&
        inSet(q.service, r.service) && inSet(q.ptype, r.propertyTypes) && inDate(r, q.date || E.TODAY);
    });
    c.sort(function (a, b) { return (b.priority - a.priority) || (spec(b, q) - spec(a, q)); });
    var res = { rule: c[0] || null, candidates: c, conflict: null, missing: !c.length };
    if (c.length > 1 && c[0].priority === c[1].priority && spec(c[0], q) === spec(c[1], q)) {
      res.conflict = c.filter(function (r) { return r.priority === c[0].priority && spec(r, q) === spec(c[0], q); });
      res.rule = null;
    }
    return res;
  };

  function tierPrice(rule, qty) {
    if (rule.ranges && rule.ranges.length) {
      for (var i = 0; i < rule.ranges.length; i++) {
        var g = rule.ranges[i];
        if (qty >= (g.min || 0) && (g.max == null || g.max === '' || qty < g.max)) return { price: +g.price, tier: g };
      }
    }
    return { price: +rule.basePrice || 0, tier: null };
  }
  function volumePct(rule, qty) {
    var best = 0;
    (rule.volumeDiscounts || []).forEach(function (v) { if (qty >= v.from && v.pct > best) best = v.pct; });
    return best;
  }
  function pctOf(S, key, q) {
    var f = E.find(S, { kind: 'adjust', ref: key, service: q.service, ptype: q.property && q.property.type, date: q.date });
    return f;
  }
  E.zoneOf = function (S, nb) {
    if (!nb) return null;
    for (var i = 0; i < S.zones.length; i++) if (S.zones[i].neighborhoods.indexOf(nb) >= 0) return S.zones[i];
    return null;
  };
  E.customerOf = function (S, q) {
    if (q.customer) return q.customer;
    return S.customers.filter(function (c) { return c.id === q.customerId; })[0] || {};
  };
  function name(list, id) { var x = list.filter(function (o) { return o.id === id; })[0]; return x ? x.name : id; }
  E.unitName = function (u) { return { m2: 'm²', ml: 'm lin.', u: 'unité', h: 'heure', place: 'place' }[u] || u; };

  /* ------------------------------------------------------------------ */
  E.compute = function (S, q, role) {
    var date = q.date || E.TODAY;
    var ptype = q.property && q.property.type;
    var svc = S.services.filter(function (s) { return s.id === q.service; })[0];
    var out = { lines: [], issues: [], trace: [], internal: {}, groups: {} };
    var laborMin = 0, laborBaseH = 0, products = 0, equip = {}, transportCost = 0;
    var minCharge = 0, ruleMaxDiscount = null, ruleMinMargin = null, coef = 1;
    var assessHints = [];
    function issue(level, text, step) { out.issues.push({ level: level, text: text, step: step }); }
    function addEquip(list, src) { (list || []).forEach(function (e) { if (!equip[e.name]) equip[e.name] = { name: e.name, cost: +e.cost || 0, src: src }; }); }
    function line(o) { out.lines.push(o); return o; }
    function useRule(r, label) {
      out.trace.push({ rule: r.id, name: r.name, version: r.version, priority: r.priority, label: label });
      if (r.assessment && r.assessment.mode && r.assessment.mode !== 'none') assessHints.push({ rule: r, label: label });
    }
    var Q = { service: q.service, ptype: ptype, date: date };

    // 1 · service principal
    if (!svc) issue('block', 'Aucun service choisi.', 3);
    else {
      if (svc.status !== 'active') issue('block', 'Le service « ' + svc.name + ' » n’est pas disponible actuellement.', 3);
      if (ptype && svc.propertyTypes.indexOf(ptype) < 0) issue('block', 'Incompatibilité : « ' + svc.name + ' » ne s’applique pas à « ' + name(S.propertyTypes, ptype) + ' ».', 3);
      var f = E.find(S, { kind: 'service', ref: svc.id, service: svc.id, ptype: ptype, date: date });
      if (f.conflict) { issue('block', 'Règles en conflit pour le service « ' + svc.name + ' » : ' + f.conflict.map(function (r) { return r.id; }).join(', ') + '.', 3); line({ group: 'base', label: svc.name, status: 'conflict', amount: null, rules: f.conflict.map(function (r) { return r.id; }) }); }
      else if (f.missing) { issue('approval', 'Tarif manquant : aucune règle active pour « ' + svc.name + ' ». Le prix doit être fixé par la Direction.', 8); line({ group: 'base', label: svc.name, status: 'missing', amount: null }); }
      else {
        var r = f.rule; useRule(r, 'Service');
        coef = +r.coef || 1; minCharge = +r.minCharge || 0; laborBaseH += +r.laborBaseH || 0;
        ruleMaxDiscount = r.maxDiscountPct; ruleMinMargin = r.minMarginPct; addEquip(r.equipment, r.id);
        line({ group: 'base', label: 'Forfait · ' + svc.name, qty: 1, unit: 'forfait', unitPrice: +r.basePrice, amount: +r.basePrice, rule: r.id, status: 'ok' });
        if (r.assessment && r.assessment.mode !== 'none' && r.assessment.threshold != null) {
          // règle conditionnelle : seuil de surface
        }
      }
      (q.addons || []).forEach(function (aid) {
        var a = S.services.filter(function (s) { return s.id === aid; })[0]; if (!a) return;
        if ((svc.incompatibleWith || []).indexOf(aid) >= 0 || (a.incompatibleWith || []).indexOf(svc.id) >= 0) {
          issue('block', 'Incompatibilité : « ' + a.name + ' » ne peut pas être combiné avec « ' + svc.name + ' ».', 3); return;
        }
        var fa = E.find(S, { kind: 'service', ref: aid, service: aid, ptype: ptype, date: date });
        if (fa.rule) { useRule(fa.rule, 'Option'); laborBaseH += +fa.rule.laborBaseH || 0; addEquip(fa.rule.equipment, fa.rule.id);
          line({ group: 'base', label: 'Option · ' + a.name, qty: 1, unit: 'forfait', unitPrice: +fa.rule.basePrice, amount: +fa.rule.basePrice, rule: fa.rule.id, status: 'ok' }); }
        else issue('approval', 'Tarif manquant pour l’option « ' + a.name + ' ».', 3);
      });
    }

    // état général
    var level = (q.condition && q.condition.level) || 'normal';
    var lv = pctOf(S, 'cond_' + level, q);
    var levelPct = lv.rule ? +lv.rule.pct : 0;
    if (lv.rule) useRule(lv.rule, 'État général'); else if (lv.conflict) issue('block', 'Règles en conflit pour l’état « ' + level + ' ».', 6);

    // 2 · surfaces
    var surfSum = 0, m2Sum = 0;
    (q.surfaces || []).forEach(function (s) {
      var mat = S.materials.filter(function (m) { return m.id === s.material; })[0];
      var label = (mat ? mat.name : 'Surface') + ' · ' + E.unitName(s.unit);
      var qty = +s.qty || 0;
      if (!qty) { line({ group: 'surface', src: s.id, label: label, status: 'empty', amount: null }); issue('info', 'Quantité à préciser : ' + label + '.', 4); return; }
      if (s.unit === 'm2') m2Sum += qty;
      var f = E.find(S, { kind: 'surface', ref: s.material, unit: s.unit, service: q.service, ptype: ptype, date: date });
      if (f.conflict) { issue('block', 'Règles en conflit pour ' + label + ' : ' + f.conflict.map(function (r) { return r.id + ' (' + r.name + ')'; }).join(' et ') + '. Corrigez les règles avant d’émettre un prix.', 4);
        line({ group: 'surface', src: s.id, label: label, qty: qty, unit: s.unit, status: 'conflict', amount: null, rules: f.conflict.map(function (r) { return r.id; }) }); return; }
      if (f.missing) { issue('approval', 'Tarif manquant : ' + label + (/\.$/.test(label) ? '' : '.') + ' Aucune règle active ne couvre ce cas.', 4);
        line({ group: 'surface', src: s.id, label: label, qty: qty, unit: s.unit, status: 'missing', amount: null }); return; }
      var r = f.rule; useRule(r, label);
      var tp = tierPrice(r, qty);
      var cPct = levelPct, cName = null;
      if (s.condition && s.condition !== 'general') {
        var sc = pctOf(S, 'cond_' + s.condition, q); cPct = sc.rule ? +sc.rule.pct : 0; if (sc.rule) useRule(sc.rule, label + ' · état');
        cName = sc.rule ? sc.rule.name : s.condition;
      }
      var unitPrice = tp.price * coef * (1 + cPct / 100);
      var amount = qty * unitPrice;
      var vp = volumePct(r, qty); if (vp) amount = amount * (1 - vp / 100);
      if (r.minCharge && amount < r.minCharge) amount = +r.minCharge;
      laborMin += qty * (+r.laborMinPerUnit || 0) * coef * (1 + cPct / 100);
      products += qty * (+r.productCostPerUnit || 0);
      addEquip(r.equipment, r.id);
      surfSum += amount;
      var notes = [];
      if (coef !== 1) notes.push('coef. service ×' + String(coef).replace('.', ','));
      if (cPct) notes.push((cName || 'état général') + ' ' + (cPct > 0 ? '+' : '') + cPct + ' %');
      if (vp) notes.push('volume −' + vp + ' %');
      if (tp.tier) notes.push('tranche ' + tp.tier.min + (tp.tier.max ? '–' + tp.tier.max : '+'));
      line({ group: 'surface', src: s.id, label: label, qty: qty, unit: s.unit, unitPrice: unitPrice, amount: amount, rule: r.id, status: 'ok', note: notes.join(' · ') });
    });

    // 3 · éléments
    var itemSum = 0;
    (q.items || []).forEach(function (x) {
      var def = S.items.filter(function (i) { return i.id === x.item; })[0];
      var vname = def && x.variant ? ((def.variants.filter(function (v) { return v.id === x.variant; })[0] || {}).name || x.variant) : '';
      var label = (def ? def.name : 'Élément') + (vname ? ' · ' + vname : '');
      var qty = +x.qty || 0;
      if (!qty) { line({ group: 'item', src: x.id, label: label, status: 'empty', amount: null }); return; }
      if (def && def.variants.length && !x.variant) { issue('info', 'Taille à préciser : ' + label + '.', 5); line({ group: 'item', src: x.id, label: label, status: 'empty', amount: null }); return; }
      var f = E.find(S, { kind: 'item', ref: x.item, unit: def && def.unit, variant: x.variant || '', service: q.service, ptype: ptype, date: date });
      if (f.conflict) { issue('block', 'Règles en conflit pour ' + label + ' : ' + f.conflict.map(function (r) { return r.id; }).join(', ') + '.', 5); line({ group: 'item', src: x.id, label: label, qty: qty, status: 'conflict', amount: null }); return; }
      if (f.missing) { issue('approval', 'Tarif manquant : ' + label + '.', 5); line({ group: 'item', src: x.id, label: label, qty: qty, unit: def && def.unit, status: 'missing', amount: null }); return; }
      var r = f.rule; useRule(r, label);
      var unitPrice = (+r.basePrice) * (1 + levelPct / 100);
      var amount = qty * unitPrice;
      var vp = volumePct(r, qty); if (vp) amount = amount * (1 - vp / 100);
      if (r.minCharge && amount < r.minCharge) amount = +r.minCharge;
      laborMin += qty * (+r.laborMinPerUnit || 0) * (1 + levelPct / 100);
      products += qty * (+r.productCostPerUnit || 0);
      addEquip(r.equipment, r.id);
      itemSum += amount;
      var notes = []; if (levelPct) notes.push('état général +' + levelPct + ' %'); if (vp) notes.push('volume −' + vp + ' %');
      if (r.minCharge && qty * unitPrice < r.minCharge) notes.push('minimum ' + r.minCharge + ' DH');
      line({ group: 'item', src: x.id, label: label, qty: qty, unit: def && def.unit, unitPrice: unitPrice, amount: amount, rule: r.id, status: 'ok', note: notes.join(' · ') });
    });

    // 4 · complexité
    var base = surfSum + itemSum;
    var flags = (q.condition && q.condition.flags) || [];
    flags.forEach(function (k) {
      var f = pctOf(S, k, q);
      var adj = S.adjustments.filter(function (a) { return a.key === k; })[0];
      var label = adj ? adj.name : k;
      if (f.conflict) { issue('block', 'Règles en conflit pour « ' + label + ' ».', 6); return; }
      if (f.missing) { issue('approval', 'Ajustement non défini : « ' + label + ' ».', 6); return; }
      useRule(f.rule, label); addEquip(f.rule.equipment, f.rule.id);
      var pct = +f.rule.pct || 0;
      var basis = k === 'urgent' ? base + out.lines.filter(function (l) { return l.group === 'base' && l.amount; }).reduce(function (a, l) { return a + l.amount; }, 0) : base;
      if (pct) { line({ group: 'complexity', label: label + ' ' + (pct > 0 ? '+' : '') + pct + ' %', qty: 1, unit: '', amount: basis * pct / 100, rule: f.rule.id, status: 'ok', note: 'sur ' + fmt(basis) });
        laborMin += laborMin * Math.max(0, pct) / 200; }
      else line({ group: 'complexity', label: label, qty: 1, amount: 0, rule: f.rule.id, status: 'ok', note: f.rule.exceptional || 'pas de majoration, voir évaluation' });
    });
    if (svc && svc.id === 'rec') {
      if (!q.frequency) issue('info', 'Fréquence du contrat à préciser.', 3);
      else {
        var ff = pctOf(S, 'freq_' + q.frequency, q);
        if (ff.rule) { useRule(ff.rule, 'Fréquence'); if (+ff.rule.pct) line({ group: 'complexity', label: ff.rule.name + ' ' + (ff.rule.pct > 0 ? '+' : '') + ff.rule.pct + ' %', amount: out.lines.reduce(function (a, l) { return a + (l.amount || 0); }, 0) * ff.rule.pct / 100, rule: ff.rule.id, status: 'ok', note: 'par passage' }); }
        else issue('approval', 'Ajustement de fréquence non défini.', 3);
      }
    }

    // 5 · transport
    var cust = E.customerOf(S, q);
    var zone = E.zoneOf(S, cust.neighborhood);
    if (!cust.neighborhood) issue('info', 'Quartier non renseigné : déplacement non calculé.', 1);
    else if (!zone) issue('approval', 'Quartier « ' + cust.neighborhood + ' » hors des zones définies : déplacement à fixer.', 1);
    else {
      var ft = E.find(S, { kind: 'transport', ref: zone.id, service: q.service, ptype: ptype, date: date });
      if (ft.rule) { useRule(ft.rule, 'Déplacement'); transportCost = +ft.rule.transportCost || 0;
        line({ group: 'transport', label: 'Déplacement · ' + zone.name, qty: 1, unit: 'forfait', unitPrice: +ft.rule.transportPrice, amount: +ft.rule.transportPrice, rule: ft.rule.id, status: 'ok' }); }
      else if (ft.conflict) issue('block', 'Règles de transport en conflit pour ' + zone.name + '.', 8);
      else issue('approval', 'Tarif de déplacement manquant pour ' + zone.name + '.', 8);
    }

    // 6 · frais supplémentaires
    (q.pricing && q.pricing.extras || []).forEach(function (x) {
      if (!x.label && !x.amount) return;
      line({ group: 'extra', label: x.label || 'Frais supplémentaire', qty: 1, unit: 'forfait', unitPrice: +x.amount || 0, amount: +x.amount || 0, status: 'ok', note: 'saisi manuellement' });
    });

    var subtotal = out.lines.reduce(function (a, l) { return a + (l.amount || 0); }, 0);
    if (svc && minCharge && subtotal > 0 && subtotal < minCharge) {
      line({ group: 'extra', label: 'Complément minimum de facturation', qty: 1, unit: 'forfait', amount: minCharge - subtotal, status: 'ok', note: 'minimum ' + fmt(minCharge) });
      subtotal = minCharge;
    }

    // remise
    var st = S.settings;
    var pct = +(q.pricing && q.pricing.discountPct) || 0;
    var roleMax = st.maxDiscount[role || 'sales'];
    var allowed = ruleMaxDiscount != null ? Math.min(roleMax, ruleMaxDiscount) : roleMax;
    var discount = subtotal * pct / 100;
    if (pct > allowed && !(q.pricing && q.pricing.approved)) issue('approval', 'Remise de ' + pct + ' % au-dessus du plafond autorisé (' + allowed + ' %) : approbation de la Direction requise.', 8);
    var ht = subtotal - discount;
    var tva = ht * st.vatPct / 100;

    // coûts internes
    var hours = laborBaseH + laborMin / 60;
    // équipe proposée : 1 à 4 personnes, puis plusieurs jours
    var workers = hours <= 4 ? 1 : hours <= 12 ? 2 : hours <= 21 ? 3 : 4;
    var ar = q.assessment && q.assessment.result;
    if (ar && ar.hours) { hours = +ar.hours; }
    if (ar && ar.workers) { workers = +ar.workers; }
    var equipCost = Object.keys(equip).reduce(function (a, k) { return a + equip[k].cost; }, 0);
    var laborCost = hours * st.laborHourCost;
    var direct = laborCost + products + equipCost + transportCost;
    var minMargin = (ruleMinMargin != null ? ruleMinMargin : st.minMarginPct) / 100;
    var minPrice = direct / (1 - minMargin);
    var recommended = Math.max(subtotal, direct / (1 - st.targetMarginPct / 100));
    var contribution = ht - direct;
    out.internal = { hours: hours, workers: workers, duration: hours / workers, days: Math.ceil(hours / workers / st.hoursPerWorkerDay), laborCost: laborCost, productCost: products, equipCost: equipCost, equipment: Object.keys(equip).map(function (k) { return equip[k]; }),
      transportCost: transportCost, direct: direct, contribution: contribution, marginPct: ht > 0 ? contribution / ht * 100 : 0,
      minPrice: minPrice, recommended: recommended, minMarginPct: minMargin * 100, fromAssessment: !!(ar && (ar.hours || ar.workers)) };
    if (ht > 0 && ht < minPrice - 0.5 && !(q.pricing && q.pricing.approved)) issue('approval', 'Prix HT sous le minimum autorisé (marge minimale ' + Math.round(minMargin * 100) + ' %) : approbation requise.', 8);

    out.subtotal = subtotal; out.discountPct = pct; out.discount = discount; out.allowedDiscount = allowed;
    out.ht = ht; out.tva = tva; out.ttc = ht + tva; out.m2Sum = m2Sum;
    out.groups = {};
    out.lines.forEach(function (l) { out.groups[l.group] = (out.groups[l.group] || 0) + (l.amount || 0); });
    out.priceable = !out.issues.some(function (i) { return i.level === 'block'; });
    out.assessment = E.assess(S, q, out, assessHints);
    return out;
  };

  /* ------------------------------------------------------------------ */
  E.assess = function (S, q, res, hints) {
    var reasons = [], missing = [];
    var p = q.property || {};
    var cust = E.customerOf(S, q);
    var svc = S.services.filter(function (s) { return s.id === q.service; })[0];
    var hasMedia = (q.media || []).length > 0;
    function add(path, text, step) { reasons.push({ path: path, text: text, step: step }); }

    if (!cust.name) missing.push({ text: 'Nom du client', step: 1 });
    if (!cust.phone) missing.push({ text: 'Téléphone du client', step: 1 });
    if (!cust.neighborhood) missing.push({ text: 'Quartier (pour le déplacement)', step: 1 });
    if (!p.type) missing.push({ text: 'Type de bien', step: 2 });
    if (!svc) missing.push({ text: 'Service', step: 3 });
    var needsSurface = svc && svc.pricingMethod.indexOf('surface') >= 0;
    if (needsSurface && !p.surface) { missing.push({ text: 'Surface totale du bien', step: 2 }); add('remote', 'Surface totale inconnue : à confirmer par photos, plan ou visite.', 2); }
    if (svc && !(q.surfaces || []).length && !(q.items || []).length && svc.id !== 'custom') missing.push({ text: 'Au moins une surface ou un élément à nettoyer', step: 4 });
    if (p.surface && res && res.m2Sum && Math.abs(res.m2Sum - p.surface) / p.surface > 0.4) add('remote', 'Écart de plus de 40 % entre la surface du bien (' + p.surface + ' m²) et les surfaces saisies (' + Math.round(res.m2Sum) + ' m²).', 4);

    if (svc && svc.assessment === 'onsite') add('onsite', '« ' + svc.name + ' » se chiffre toujours après une visite.', 3);
    if (p.type === 'building') add('onsite', 'Immeuble : parties communes et accès à vérifier sur place.', 2);
    if (p.surface && p.surface > S.settings.onsiteSurface) add('onsite', 'Surface supérieure à ' + S.settings.onsiteSurface + ' m².', 2);
    (hints || []).forEach(function (h) {
      var r = h.rule, m = r.assessment.mode;
      if (r.assessment.threshold != null) {
        if ((p.surface || 0) > r.assessment.threshold) add(m, 'Règle ' + r.id + ' : ' + h.label.toLowerCase() + ' au-delà de ' + r.assessment.threshold + ' m².' + (r.exceptional ? ' ' + r.exceptional : ''), 2);
      } else if (m === 'remote') {
        if (!hasMedia) add('remote', h.label + ' : photos ou vidéo nécessaires avant un prix ferme.' + (r.exceptional ? ' ' + r.exceptional : ''), 6);
      } else add(m, h.label + ' : ' + (m === 'onsite' ? 'visite technique obligatoire.' : 'évaluation nécessaire.') + (r.exceptional ? ' ' + r.exceptional : ''), 6);
    });

    var computed = 'direct';
    reasons.forEach(function (r) { if (PATH_RANK[r.path] > PATH_RANK[computed]) computed = r.path; });
    var path = computed;
    var a = q.assessment || {};
    if (a.chosen && PATH_RANK[a.chosen] > PATH_RANK[path]) path = a.chosen;
    var overridden = false;
    if (a.override && a.override.path && a.override.reason) { path = a.override.path; overridden = true; }
    var done = !!(a.result && a.result.feasibility);
    // dédoublonnage
    var seen = {}; reasons = reasons.filter(function (r) { var k = r.path + r.text; if (seen[k]) return false; seen[k] = 1; return true; });
    return { path: path, computed: computed, reasons: reasons, missing: missing, overridden: overridden, done: done, escalated: !!(a.chosen && PATH_RANK[a.chosen] > PATH_RANK[computed]) };
  };

  E.rank = function (p) { return PATH_RANK[p]; };

  /* statut proposé à l'enregistrement */
  E.statusFor = function (S, q, res) {
    var a = res.assessment;
    if (a.missing.some(function (m) { return m.step === 1 && m.text.indexOf('Quartier') < 0; })) return 'waiting';
    if (!a.done && a.path === 'onsite') return 'visit';
    if (!a.done && a.path === 'remote') return 'remote';
    if (res.issues.some(function (i) { return i.level === 'block' || i.level === 'approval'; })) return 'approval';
    if (a.missing.length) return 'waiting';
    return 'ready';
  };

  E.STATUSES = [
    { id: 'draft', name: 'Brouillon', tone: 'muted' },
    { id: 'waiting', name: 'En attente d’infos client', tone: 'warn' },
    { id: 'remote', name: 'Évaluation à distance requise', tone: 'info' },
    { id: 'visit', name: 'Visite technique requise', tone: 'info' },
    { id: 'approval', name: 'En attente d’approbation de prix', tone: 'warn' },
    { id: 'ready', name: 'Prêt à envoyer', tone: 'brand' },
    { id: 'sent', name: 'Envoyé', tone: 'brand' },
    { id: 'accepted', name: 'Accepté', tone: 'ok' },
    { id: 'rejected', name: 'Refusé', tone: 'err' },
    { id: 'expired', name: 'Expiré', tone: 'muted' }
  ];

  /* ------------------------------------------------------------------ */
  /* Contrôle de cohérence des règles */
  function overlapSet(a, b) {
    if (!a || a === '*' || !b || b === '*') return true;
    var A = Array.isArray(a) ? a : [a], B = Array.isArray(b) ? b : [b];
    if (A.indexOf('*') >= 0 || B.indexOf('*') >= 0) return true;
    return A.some(function (x) { return B.indexOf(x) >= 0; });
  }
  function overlapDates(a, b) {
    var aF = a.effectiveFrom || '0000', aT = a.effectiveTo || '9999', bF = b.effectiveFrom || '0000', bT = b.effectiveTo || '9999';
    return aF <= bT && bF <= aT;
  }
  E.diagnose = function (S) {
    var out = [];
    var act = S.rules.filter(function (r) { return r.active; });
    for (var i = 0; i < act.length; i++) for (var j = i + 1; j < act.length; j++) {
      var a = act[i], b = act[j];
      if (a.kind === b.kind && a.ref === b.ref && (a.unit || '') === (b.unit || '') && (a.variant || '') === (b.variant || '') &&
        a.priority === b.priority && overlapSet(a.service, b.service) && overlapSet(a.propertyTypes, b.propertyTypes) && overlapDates(a, b) &&
        JSON.stringify(a.service) === JSON.stringify(b.service) && JSON.stringify(a.propertyTypes) === JSON.stringify(b.propertyTypes)) {
        var from = a.effectiveFrom > b.effectiveFrom ? a.effectiveFrom : b.effectiveFrom;
        out.push({ type: 'overlap', level: 'block', rules: [a.id, b.id],
          title: 'Chevauchement : ' + a.name + ' / ' + b.name,
          text: a.id + ' (' + fmt(a.basePrice) + ') et ' + b.id + ' (' + fmt(b.basePrice) + ') couvrent le même cas avec la même priorité depuis le ' + frDate(from) + '. Les devis concernés sont bloqués.',
          fix: 'Désactivez une des deux règles, changez sa priorité ou ses dates.' });
      }
    }
    S.materials.forEach(function (m) {
      m.units.forEach(function (u) {
        var has = act.some(function (r) { return r.kind === 'surface' && r.ref === m.id && r.unit === u && inDate(r, E.TODAY); });
        if (!has) out.push({ type: 'missing', level: 'approval', title: 'Tarif manquant : ' + m.name + ' · ' + E.unitName(u), text: 'Cette unité est proposée dans le devis mais aucune règle active ne la couvre. Le commercial verra « Tarif manquant ».', fix: 'Créez une règle ou retirez l’unité du catalogue.', ref: { kind: 'surface', ref: m.id, unit: u } });
      });
    });
    S.items.forEach(function (it) {
      var vs = it.variants.length ? it.variants : [{ id: '', name: '' }];
      vs.forEach(function (v) {
        var has = act.some(function (r) { return r.kind === 'item' && r.ref === it.id && (!r.variant || r.variant === v.id) && inDate(r, E.TODAY); });
        if (!has) out.push({ type: 'missing', level: 'approval', title: 'Tarif manquant : ' + it.name + (v.name ? ' · ' + v.name : ''), text: 'Aucune règle active pour cet élément.', fix: 'Créez une règle pour cet élément.', ref: { kind: 'item', ref: it.id, variant: v.id } });
      });
    });
    S.services.filter(function (s) { return s.status === 'active'; }).forEach(function (s) {
      var has = act.some(function (r) { return r.kind === 'service' && r.ref === s.id && inDate(r, E.TODAY); });
      if (!has) out.push({ type: 'missing', level: s.assessment === 'onsite' ? 'info' : 'approval', title: 'Pas de forfait : ' + s.name,
        text: s.assessment === 'onsite' ? 'Normal pour un service chiffré après visite : le prix est validé par la Direction après l’évaluation.' : 'Le service est actif mais n’a pas de règle de base.', fix: s.assessment === 'onsite' ? '' : 'Créez la règle de service.' });
      (s.options || []).forEach(function (o) {
        var os = S.services.filter(function (x) { return x.id === o; })[0];
        if (os && ((s.incompatibleWith || []).indexOf(o) >= 0 || (os.incompatibleWith || []).indexOf(s.id) >= 0))
          out.push({ type: 'incompatible', level: 'block', title: 'Option incompatible : ' + s.name + ' + ' + os.name, text: 'Le catalogue propose cette option alors que les deux services sont déclarés incompatibles.', fix: 'Retirez l’option ou l’incompatibilité.' });
      });
    });
    act.forEach(function (r) {
      if (r.kind === 'surface' || r.kind === 'item' || r.kind === 'service') {
        if (r.service && r.service !== '*') {
          var svcs = Array.isArray(r.service) ? r.service : [r.service];
          svcs.forEach(function (sid) {
            var s = S.services.filter(function (x) { return x.id === sid; })[0];
            if (s && r.propertyTypes && r.propertyTypes !== '*' && !r.propertyTypes.some(function (p) { return s.propertyTypes.indexOf(p) >= 0; }))
              out.push({ type: 'incompatible', level: 'warn', rules: [r.id], title: 'Règle inapplicable : ' + r.name, text: 'Elle vise « ' + s.name + ' » sur des types de biens que ce service ne couvre pas.', fix: 'Corrigez les types de biens.' });
          });
        }
        if ((r.basePrice === '' || r.basePrice == null || isNaN(+r.basePrice)) && !(r.ranges || []).length)
          out.push({ type: 'invalid', level: 'block', rules: [r.id], title: 'Prix absent : ' + r.name, text: 'La règle est active sans prix de base ni tranches.', fix: 'Renseignez un prix ou désactivez la règle.' });
      }
      if (r.effectiveTo && r.effectiveFrom && r.effectiveTo < r.effectiveFrom)
        out.push({ type: 'invalid', level: 'block', rules: [r.id], title: 'Dates incohérentes : ' + r.name, text: 'La date de fin précède la date de début.', fix: 'Corrigez les dates.' });
      (r.ranges || []).forEach(function (g, k) {
        var nx = r.ranges[k + 1];
        if (nx && g.max != null && g.max !== '' && +nx.min !== +g.max) out.push({ type: 'invalid', level: 'warn', rules: [r.id], title: 'Tranches discontinues : ' + r.name, text: 'Trou ou chevauchement entre ' + g.max + ' et ' + nx.min + '.', fix: 'Alignez les bornes des tranches.' });
      });
    });
    return out;
  };

  function fmt(n) { return E.money(n); }
  function frDate(d) { if (!d) return ''; var p = d.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  E.frDate = frDate;
  var NF = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var NF0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  E.money = function (n) { return n == null || isNaN(n) ? '—' : NF.format(n) + ' DH'; };
  E.money0 = function (n) { return n == null || isNaN(n) ? '—' : NF0.format(Math.round(n)) + ' DH'; };
  E.num = function (n, d) { return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d == null ? 1 : d }).format(n); };

  /* téléphone marocain */
  E.normPhone = function (v) {
    var d = String(v || '').replace(/[^\d+]/g, '');
    if (d.indexOf('00212') === 0) d = '+212' + d.slice(5);
    else if (d.indexOf('212') === 0) d = '+' + d;
    else if (d.indexOf('0') === 0 && d.length === 10) d = '+212' + d.slice(1);
    return d;
  };
  E.validPhone = function (v) { return /^\+212[5-8]\d{8}$/.test(E.normPhone(v)); };
  E.fmtPhone = function (v) {
    var d = E.normPhone(v);
    if (!/^\+212\d{9}$/.test(d)) return v || '';
    var r = d.slice(4);
    return '+212 ' + r[0] + ' ' + r.slice(1, 3) + ' ' + r.slice(3, 5) + ' ' + r.slice(5, 7) + ' ' + r.slice(7, 9);
  };
  return E;
})();
