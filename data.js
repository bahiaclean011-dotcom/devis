/* Bahia Clean · Outil de devis · PROTOTYPE
 * Toutes les valeurs ci-dessous sont des DONNÉES DE DÉMONSTRATION.
 * Clients, devis, tarifs et coûts sont fictifs. La vraie méthode de prix sera
 * recueillie auprès de la fondatrice et validée séparément.
 * Rien ici n'est codé « en dur » dans l'interface : tout se modifie dans l'app
 * (Règles tarifaires, Catalogue, Paramètres). */
window.BC_SEED = function () {
  var ALL_RES = ['apartment', 'villa', 'house', 'room'];
  var ALL_PRO = ['office', 'shop', 'restaurant', 'building'];

  var propertyTypes = [
    { id: 'apartment', name: 'Appartement', icon: '▦', fields: ['surface', 'rooms', 'bathrooms', 'kitchens', 'floorLevel', 'elevator', 'furnished', 'parking'] },
    { id: 'villa', name: 'Villa', icon: '⌂', fields: ['surface', 'floors', 'rooms', 'bathrooms', 'kitchens', 'furnished', 'parking', 'access'] },
    { id: 'house', name: 'Maison', icon: '⌂', fields: ['surface', 'floors', 'rooms', 'bathrooms', 'kitchens', 'furnished', 'parking', 'access'] },
    { id: 'room', name: 'Pièce individuelle', icon: '□', fields: ['surface', 'furnished', 'floorLevel', 'elevator'] },
    { id: 'garage', name: 'Garage', icon: '▭', fields: ['surface', 'access'] },
    { id: 'office', name: 'Bureau', icon: '▤', fields: ['surface', 'floors', 'rooms', 'bathrooms', 'kitchens', 'floorLevel', 'elevator', 'parking', 'access'] },
    { id: 'shop', name: 'Local commercial', icon: '▥', fields: ['surface', 'floors', 'bathrooms', 'parking', 'access'] },
    { id: 'restaurant', name: 'Restaurant', icon: '◫', fields: ['surface', 'kitchens', 'bathrooms', 'floors', 'access'] },
    { id: 'building', name: 'Immeuble', icon: '▣', fields: ['floors', 'surface', 'elevator', 'access'] },
    { id: 'other', name: 'Autre type de bien', icon: '◇', fields: ['surface', 'description', 'access'] }
  ];

  var services = [
    { id: 'std', name: 'Nettoyage standard', category: 'Résidentiel', status: 'active',
      description: 'Nettoyage courant d’un logement en état normal.',
      included: ['Dépoussiérage des surfaces accessibles', 'Sols aspirés et lavés', 'Cuisine : plans de travail, évier, façades', 'Salles de bain : sanitaires, lavabo, miroirs', 'Vidage des poubelles'],
      excluded: ['Intérieur des placards et de l’électroménager', 'Vitres extérieures', 'Murs et plafonds'],
      propertyTypes: ALL_RES.concat(['garage']), pricingMethod: 'Forfait + surfaces', requiredInfo: ['Surface', 'Nombre de pièces', 'Salles de bain'],
      equipment: ['Kit standard'], assessment: 'none', options: ['windows', 'furniture'], incompatibleWith: ['postc'] },
    { id: 'deep', name: 'Nettoyage en profondeur', category: 'Résidentiel', status: 'active',
      description: 'Remise à niveau complète, y compris recoins et détartrage.',
      included: ['Tout le nettoyage standard', 'Détartrage des sanitaires et robinetterie', 'Plinthes, portes, interrupteurs', 'Intérieur des placards vides'],
      excluded: ['Détachage de textiles (option mobilier)', 'Travail en hauteur au-delà de 3 m'],
      propertyTypes: ALL_RES.concat(['office', 'shop', 'restaurant', 'garage']), pricingMethod: 'Forfait + surfaces', requiredInfo: ['Surface', 'État général', 'Photos si très sale'],
      equipment: ['Kit standard', 'Monobrosse'], assessment: 'conditional', options: ['windows', 'furniture'], incompatibleWith: [] },
    { id: 'rec', name: 'Entretien récurrent', category: 'Professionnel', status: 'active',
      description: 'Passages réguliers selon une fréquence convenue.',
      included: ['Programme de tâches fixe par passage', 'Même équipe autant que possible', 'Point qualité mensuel'],
      excluded: ['Nettoyage après travaux', 'Remise en état ponctuelle (devis séparé)'],
      propertyTypes: ['apartment', 'villa', 'house', 'office', 'shop', 'restaurant', 'building'], pricingMethod: 'Forfait par passage', requiredInfo: ['Fréquence', 'Surface', 'Horaires possibles'],
      equipment: ['Kit standard'], assessment: 'none', options: ['windows'], incompatibleWith: ['postc'] },
    { id: 'eot', name: 'Nettoyage de fin de bail', category: 'Résidentiel', status: 'active',
      description: 'Logement vide remis propre pour l’état des lieux de sortie.',
      included: ['Nettoyage en profondeur d’un logement vide', 'Intérieur des placards et de l’électroménager', 'Vitres intérieures'],
      excluded: ['Réparations', 'Évacuation d’encombrants'],
      propertyTypes: ['apartment', 'villa', 'house', 'room'], pricingMethod: 'Forfait + surfaces', requiredInfo: ['Surface', 'Logement vide ou non'],
      equipment: ['Kit standard', 'Monobrosse'], assessment: 'none', options: ['windows'], incompatibleWith: ['movein'] },
    { id: 'movein', name: 'Nettoyage avant emménagement', category: 'Résidentiel', status: 'active',
      description: 'Préparation d’un logement avant l’arrivée des occupants.',
      included: ['Nettoyage complet d’un logement vide', 'Placards, cuisine, salles de bain'],
      excluded: ['Montage de meubles', 'Évacuation d’encombrants'],
      propertyTypes: ['apartment', 'villa', 'house', 'room', 'office'], pricingMethod: 'Forfait + surfaces', requiredInfo: ['Surface'],
      equipment: ['Kit standard'], assessment: 'none', options: ['windows'], incompatibleWith: ['eot'] },
    { id: 'postc', name: 'Nettoyage après travaux', category: 'Spécialisé', status: 'active',
      description: 'Élimination de la poussière de chantier, traces de peinture et ciment.',
      included: ['Aspiration poussière fine', 'Décollage traces de peinture et ciment', 'Lavage complet des sols', 'Vitres intérieures et encadrements'],
      excluded: ['Évacuation de gravats', 'Travail sur échafaudage'],
      propertyTypes: ['apartment', 'villa', 'house', 'office', 'shop', 'restaurant', 'building'], pricingMethod: 'Forfait + surfaces · visite au-delà de 150 m²', requiredInfo: ['Surface', 'Nature des travaux', 'Photos'],
      equipment: ['Aspirateur eau et poussière', 'Monobrosse', 'Grattoirs'], assessment: 'conditional', options: ['windows'], incompatibleWith: ['rec', 'std'] },
    { id: 'office', name: 'Nettoyage de bureaux', category: 'Professionnel', status: 'active',
      description: 'Nettoyage ponctuel d’espaces de travail.',
      included: ['Postes de travail', 'Sols', 'Sanitaires', 'Kitchenette', 'Vidage des corbeilles'],
      excluded: ['Matériel informatique interne', 'Archives et documents'],
      propertyTypes: ['office', 'shop', 'building'], pricingMethod: 'Forfait + surfaces', requiredInfo: ['Surface', 'Nombre de postes', 'Horaires d’accès'],
      equipment: ['Kit standard'], assessment: 'none', options: ['windows', 'furniture'], incompatibleWith: [] },
    { id: 'rental', name: 'Nettoyage entre deux locations', category: 'Résidentiel', status: 'active',
      description: 'Rotation rapide d’un logement de location courte durée.',
      included: ['Nettoyage standard', 'Contrôle visuel et signalement des dégâts', 'Mise en place selon la check-list du gestionnaire'],
      excluded: ['Linge (service séparé)', 'Réassort des consommables'],
      propertyTypes: ['apartment', 'villa', 'house', 'room'], pricingMethod: 'Forfait par rotation', requiredInfo: ['Surface', 'Délai entre départ et arrivée'],
      equipment: ['Kit standard'], assessment: 'none', options: ['furniture'], incompatibleWith: [] },
    { id: 'windows', name: 'Nettoyage de vitres', category: 'Spécialisé', status: 'active',
      description: 'Vitres et miroirs accessibles sans travail en hauteur.',
      included: ['Vitres intérieures et extérieures accessibles', 'Encadrements et rails'],
      excluded: ['Façades et vitres en hauteur (nacelle, cordiste)'],
      propertyTypes: ALL_RES.concat(ALL_PRO, ['garage', 'other']), pricingMethod: 'Au m² ou à l’unité', requiredInfo: ['Nombre de fenêtres ou surface vitrée', 'Hauteur'],
      equipment: ['Raclettes', 'Perche (si hauteur)'], assessment: 'conditional', options: [], incompatibleWith: [] },
    { id: 'furniture', name: 'Nettoyage de mobilier et textiles', category: 'Spécialisé', status: 'active',
      description: 'Canapés, matelas, tapis, rideaux, par injection-extraction.',
      included: ['Aspiration', 'Injection-extraction', 'Détachage courant'],
      excluded: ['Taches anciennes garanties', 'Cuir et tissus fragiles sans test'],
      propertyTypes: ALL_RES.concat(ALL_PRO, ['other']), pricingMethod: 'À l’unité', requiredInfo: ['Type et nombre d’éléments', 'Matière', 'Photos des taches'],
      equipment: ['Injecteur-extracteur'], assessment: 'conditional', options: [], incompatibleWith: [] },
    { id: 'custom', name: 'Prestation sur mesure', category: 'Spécialisé', status: 'active',
      description: 'Besoin qui ne correspond à aucun service du catalogue.',
      included: ['Périmètre défini après évaluation'], excluded: ['Tout ce qui n’est pas écrit dans le devis'],
      propertyTypes: ALL_RES.concat(ALL_PRO, ['garage', 'other']), pricingMethod: 'Sur devis après évaluation', requiredInfo: ['Description détaillée', 'Photos ou visite'],
      equipment: ['Selon évaluation'], assessment: 'onsite', options: [], incompatibleWith: [] }
  ];

  var materials = [
    { id: 'tiles', name: 'Carrelage', units: ['m2'] },
    { id: 'marble', name: 'Marbre', units: ['m2'] },
    { id: 'wood', name: 'Bois', units: ['m2'] },
    { id: 'parquet', name: 'Parquet', units: ['m2'] },
    { id: 'carpet', name: 'Moquette', units: ['m2'] },
    { id: 'glass', name: 'Vitres', units: ['m2', 'u'] },
    { id: 'mirror', name: 'Miroirs', units: ['u'] },
    { id: 'concrete', name: 'Béton', units: ['m2', 'ml'] },
    { id: 'labor', name: 'Main-d’œuvre (au temps passé)', units: ['h'] },
    { id: 'othermat', name: 'Autre matériau', units: ['m2', 'ml', 'u', 'h'] }
  ];

  var items = [
    { id: 'sofa', name: 'Canapé', unit: 'place', variantLabel: 'Places', variants: [] },
    { id: 'chair', name: 'Chaise', unit: 'u', variants: [] },
    { id: 'armchair', name: 'Fauteuil', unit: 'u', variants: [] },
    { id: 'mattress', name: 'Matelas', unit: 'u', variantLabel: 'Taille', variants: [{ id: 'single', name: '1 place' }, { id: 'double', name: '2 places' }, { id: 'king', name: 'King size' }] },
    { id: 'rug', name: 'Tapis', unit: 'm2', variants: [] },
    { id: 'curtains', name: 'Rideaux (paire)', unit: 'u', variants: [] },
    { id: 'table', name: 'Table', unit: 'u', variants: [] },
    { id: 'wooddoor', name: 'Porte en bois', unit: 'u', variants: [] },
    { id: 'cabinet', name: 'Placard / armoire', unit: 'u', variants: [] },
    { id: 'window', name: 'Fenêtre (2 faces)', unit: 'u', variants: [] },
    { id: 'glassdoor', name: 'Porte vitrée', unit: 'u', variants: [] },
    { id: 'appliance', name: 'Petit électroménager', unit: 'u', variants: [] },
    { id: 'oven', name: 'Four (intérieur)', unit: 'u', variants: [] },
    { id: 'fridge', name: 'Réfrigérateur (intérieur)', unit: 'u', variants: [] },
    { id: 'hood', name: 'Hotte de cuisine pro', unit: 'u', variants: [] }
  ];

  var adjustments = [
    { key: 'cond_normal', name: 'État normal', group: 'condition' },
    { key: 'cond_moderate', name: 'Moyennement sale', group: 'condition' },
    { key: 'cond_heavy', name: 'Très sale', group: 'condition' },
    { key: 'cond_postc', name: 'Poussière de chantier', group: 'condition' },
    { key: 'stains', name: 'Taches', group: 'flag' },
    { key: 'grease', name: 'Graisse', group: 'flag' },
    { key: 'access', name: 'Accès difficile', group: 'flag' },
    { key: 'high', name: 'Surfaces en hauteur', group: 'flag' },
    { key: 'special', name: 'Équipement spécial', group: 'flag' },
    { key: 'urgent', name: 'Intervention urgente (< 48 h)', group: 'flag' },
    { key: 'freq_weekly', name: 'Contrat hebdomadaire', group: 'frequency' },
    { key: 'freq_twice', name: 'Contrat 2 fois par semaine', group: 'frequency' },
    { key: 'freq_biweekly', name: 'Contrat toutes les 2 semaines', group: 'frequency' },
    { key: 'freq_monthly', name: 'Contrat mensuel', group: 'frequency' }
  ];

  var zones = [
    { id: 'z1', name: 'Zone 1 · centre', neighborhoods: ['Centre-ville', 'Iberia', 'Marshan', 'California', 'Val Fleuri', 'Médina'] },
    { id: 'z2', name: 'Zone 2 · périphérie proche', neighborhoods: ['Malabata', 'Boubana', 'Mesnana', 'Branes', 'Moujahidine'] },
    { id: 'z3', name: 'Zone 3 · périphérie éloignée', neighborhoods: ['Ziaten', 'Gzenaya', 'Boukhalef', 'Achakar', 'Cap Spartel'] }
  ];

  /* ---------- Règles tarifaires (démonstration) ---------- */
  var n = 0;
  function R(o) {
    n++;
    var base = { id: 'R-' + String(n).padStart(3, '0'), active: true, version: 1, priority: 10, effectiveFrom: '2026-11-01', effectiveTo: '',
      service: '*', propertyTypes: '*', ref: '', unit: '', variant: '', basePrice: 0, minCharge: 0, ranges: [], volumeDiscounts: [],
      coef: 1, pct: 0, laborBaseH: 0, laborMinPerUnit: 0, productCostPerUnit: 0, equipment: [], transportPrice: 0, transportCost: 0,
      minMarginPct: null, maxDiscountPct: null, assessment: { mode: 'none', threshold: null }, exceptional: '', updatedBy: 'Direction', updatedAt: '2026-11-01', history: [] };
    for (var k in o) base[k] = o[k];
    return base;
  }
  var rules = [
    // Services : prix de base, minimum de facturation, coefficient appliqué aux surfaces
    R({ name: 'Standard · forfait de base', kind: 'service', ref: 'std', basePrice: 150, minCharge: 300, coef: 1, laborBaseH: 0.5, maxDiscountPct: 10 }),
    R({ name: 'Profondeur · forfait de base', kind: 'service', ref: 'deep', basePrice: 250, minCharge: 600, coef: 1.6, laborBaseH: 1, equipment: [{ name: 'Monobrosse', cost: 40 }] }),
    R({ name: 'Récurrent · forfait par passage', kind: 'service', ref: 'rec', basePrice: 120, minCharge: 250, coef: 0.85, laborBaseH: 0.25, maxDiscountPct: 8 }),
    R({ name: 'Fin de bail · forfait', kind: 'service', ref: 'eot', basePrice: 300, minCharge: 700, coef: 1.5, laborBaseH: 1 }),
    R({ name: 'Avant emménagement · forfait', kind: 'service', ref: 'movein', basePrice: 250, minCharge: 600, coef: 1.3, laborBaseH: 1 }),
    R({ name: 'Après travaux · forfait', kind: 'service', ref: 'postc', basePrice: 400, minCharge: 1200, coef: 2.2, laborBaseH: 1.5, minMarginPct: 35,
      equipment: [{ name: 'Aspirateur eau et poussière', cost: 60 }], assessment: { mode: 'onsite', threshold: 150 }, exceptional: 'Visite obligatoire au-delà de 150 m² ou si gravats.' }),
    R({ name: 'Bureaux · forfait', kind: 'service', ref: 'office', basePrice: 200, minCharge: 400, coef: 0.9, laborBaseH: 0.5 }),
    R({ name: 'Location courte durée · rotation', kind: 'service', ref: 'rental', basePrice: 150, minCharge: 350, coef: 1, laborBaseH: 0.5 }),
    R({ name: 'Vitres · déplacement de base', kind: 'service', ref: 'windows', basePrice: 100, minCharge: 250, coef: 1, laborBaseH: 0.25 }),
    R({ name: 'Mobilier · déplacement de base', kind: 'service', ref: 'furniture', basePrice: 80, minCharge: 250, coef: 1, laborBaseH: 0.25, equipment: [{ name: 'Injecteur-extracteur', cost: 50 }] }),
    // (volontairement aucun tarif pour « Prestation sur mesure » : il est fixé après évaluation)

    // Surfaces
    R({ name: 'Carrelage · au m²', kind: 'surface', ref: 'tiles', unit: 'm2', basePrice: 6, ranges: [{ min: 0, max: 80, price: 6 }, { min: 80, max: 200, price: 5 }, { min: 200, max: null, price: 4 }], laborMinPerUnit: 4, productCostPerUnit: 0.4 }),
    R({ name: 'Marbre · au m²', kind: 'surface', ref: 'marble', unit: 'm2', basePrice: 9, laborMinPerUnit: 5, productCostPerUnit: 0.9, exceptional: 'Produit pH neutre uniquement.' }),
    R({ name: 'Marbre · tarif importé (à vérifier)', kind: 'surface', ref: 'marble', unit: 'm2', basePrice: 7, laborMinPerUnit: 5, productCostPerUnit: 0.9, effectiveFrom: '2026-12-15', updatedBy: 'Import tableur', updatedAt: '2026-12-15' }),
    R({ name: 'Bois · au m²', kind: 'surface', ref: 'wood', unit: 'm2', basePrice: 8, laborMinPerUnit: 5, productCostPerUnit: 0.7 }),
    R({ name: 'Parquet · au m²', kind: 'surface', ref: 'parquet', unit: 'm2', basePrice: 9, laborMinPerUnit: 6, productCostPerUnit: 1 }),
    R({ name: 'Moquette · au m²', kind: 'surface', ref: 'carpet', unit: 'm2', basePrice: 12, laborMinPerUnit: 6, productCostPerUnit: 1.5, equipment: [{ name: 'Injecteur-extracteur', cost: 50 }] }),
    R({ name: 'Vitres · au m²', kind: 'surface', ref: 'glass', unit: 'm2', basePrice: 15, laborMinPerUnit: 8, productCostPerUnit: 0.5 }),
    R({ name: 'Vitres · au panneau', kind: 'surface', ref: 'glass', unit: 'u', basePrice: 25, laborMinPerUnit: 12, productCostPerUnit: 0.8, volumeDiscounts: [{ from: 20, pct: 10 }] }),
    R({ name: 'Vitres après travaux · au m²', kind: 'surface', ref: 'glass', unit: 'm2', service: ['postc'], priority: 20, basePrice: 22, laborMinPerUnit: 12, productCostPerUnit: 1, exceptional: 'Traces de ciment et de peinture : grattoir.' }),
    R({ name: 'Miroirs · à l’unité', kind: 'surface', ref: 'mirror', unit: 'u', basePrice: 15, laborMinPerUnit: 4, productCostPerUnit: 0.3 }),
    R({ name: 'Béton · au m²', kind: 'surface', ref: 'concrete', unit: 'm2', basePrice: 7, laborMinPerUnit: 5, productCostPerUnit: 0.6, propertyTypes: ['garage', 'shop', 'restaurant', 'building', 'office', 'villa', 'house', 'other'] }),
    R({ name: 'Main-d’œuvre · à l’heure', kind: 'surface', ref: 'labor', unit: 'h', basePrice: 70, laborMinPerUnit: 60, productCostPerUnit: 3 }),
    // (volontairement aucun tarif « Béton au mètre linéaire » ni « Autre matériau » : l'app doit le signaler)

    // Éléments et mobilier
    R({ name: 'Canapé · par place', kind: 'item', ref: 'sofa', unit: 'place', basePrice: 60, minCharge: 150, laborMinPerUnit: 25, productCostPerUnit: 5, equipment: [{ name: 'Injecteur-extracteur', cost: 50 }] }),
    R({ name: 'Chaise', kind: 'item', ref: 'chair', unit: 'u', basePrice: 20, laborMinPerUnit: 8, productCostPerUnit: 1.5, volumeDiscounts: [{ from: 10, pct: 10 }, { from: 30, pct: 20 }] }),
    R({ name: 'Fauteuil', kind: 'item', ref: 'armchair', unit: 'u', basePrice: 70, laborMinPerUnit: 25, productCostPerUnit: 5, equipment: [{ name: 'Injecteur-extracteur', cost: 50 }] }),
    R({ name: 'Matelas 1 place', kind: 'item', ref: 'mattress', variant: 'single', unit: 'u', basePrice: 120, laborMinPerUnit: 40, productCostPerUnit: 8, equipment: [{ name: 'Injecteur-extracteur', cost: 50 }] }),
    R({ name: 'Matelas 2 places', kind: 'item', ref: 'mattress', variant: 'double', unit: 'u', basePrice: 180, laborMinPerUnit: 55, productCostPerUnit: 10, equipment: [{ name: 'Injecteur-extracteur', cost: 50 }] }),
    // (volontairement aucun tarif pour le matelas King size)
    R({ name: 'Tapis · au m²', kind: 'item', ref: 'rug', unit: 'm2', basePrice: 35, minCharge: 100, laborMinPerUnit: 15, productCostPerUnit: 3, equipment: [{ name: 'Injecteur-extracteur', cost: 50 }] }),
    R({ name: 'Rideaux · la paire', kind: 'item', ref: 'curtains', unit: 'u', basePrice: 60, laborMinPerUnit: 25, productCostPerUnit: 3 }),
    R({ name: 'Table', kind: 'item', ref: 'table', unit: 'u', basePrice: 30, laborMinPerUnit: 10, productCostPerUnit: 1 }),
    R({ name: 'Porte en bois', kind: 'item', ref: 'wooddoor', unit: 'u', basePrice: 25, laborMinPerUnit: 10, productCostPerUnit: 1 }),
    R({ name: 'Placard / armoire', kind: 'item', ref: 'cabinet', unit: 'u', basePrice: 40, laborMinPerUnit: 15, productCostPerUnit: 1.5 }),
    R({ name: 'Fenêtre 2 faces', kind: 'item', ref: 'window', unit: 'u', basePrice: 25, laborMinPerUnit: 12, productCostPerUnit: 0.8, volumeDiscounts: [{ from: 15, pct: 10 }] }),
    R({ name: 'Porte vitrée', kind: 'item', ref: 'glassdoor', unit: 'u', basePrice: 40, laborMinPerUnit: 15, productCostPerUnit: 1 }),
    R({ name: 'Petit électroménager', kind: 'item', ref: 'appliance', unit: 'u', basePrice: 40, laborMinPerUnit: 15, productCostPerUnit: 2 }),
    R({ name: 'Four · intérieur', kind: 'item', ref: 'oven', unit: 'u', basePrice: 80, laborMinPerUnit: 60, productCostPerUnit: 6 }),
    R({ name: 'Réfrigérateur · intérieur', kind: 'item', ref: 'fridge', unit: 'u', basePrice: 60, laborMinPerUnit: 40, productCostPerUnit: 3 }),
    R({ name: 'Hotte pro · dégraissage', kind: 'item', ref: 'hood', unit: 'u', basePrice: 350, laborMinPerUnit: 180, productCostPerUnit: 40, propertyTypes: ['restaurant'], assessment: { mode: 'remote', threshold: null }, exceptional: 'Photos du filtre et du conduit avant devis ferme.' }),

    // Ajustements d'état et de complexité (pourcentages sur surfaces + éléments)
    R({ name: 'État normal', kind: 'adjust', ref: 'cond_normal', pct: 0 }),
    R({ name: 'Moyennement sale', kind: 'adjust', ref: 'cond_moderate', pct: 15 }),
    R({ name: 'Très sale', kind: 'adjust', ref: 'cond_heavy', pct: 35, assessment: { mode: 'remote', threshold: null } }),
    R({ name: 'Poussière de chantier', kind: 'adjust', ref: 'cond_postc', pct: 50, assessment: { mode: 'remote', threshold: null } }),
    R({ name: 'Taches', kind: 'adjust', ref: 'stains', pct: 10, assessment: { mode: 'remote', threshold: null } }),
    R({ name: 'Graisse', kind: 'adjust', ref: 'grease', pct: 12, assessment: { mode: 'remote', threshold: null } }),
    R({ name: 'Accès difficile', kind: 'adjust', ref: 'access', pct: 8, assessment: { mode: 'remote', threshold: null } }),
    R({ name: 'Surfaces en hauteur', kind: 'adjust', ref: 'high', pct: 15, equipment: [{ name: 'Perche et escabeau', cost: 30 }], assessment: { mode: 'onsite', threshold: null } }),
    R({ name: 'Équipement spécial', kind: 'adjust', ref: 'special', pct: 0, assessment: { mode: 'onsite', threshold: null }, exceptional: 'Le matériel est chiffré après la visite.' }),
    R({ name: 'Urgence < 48 h', kind: 'adjust', ref: 'urgent', pct: 25 }),
    R({ name: 'Contrat hebdomadaire', kind: 'adjust', ref: 'freq_weekly', pct: -10 }),
    R({ name: 'Contrat 2 fois par semaine', kind: 'adjust', ref: 'freq_twice', pct: -15 }),
    R({ name: 'Contrat toutes les 2 semaines', kind: 'adjust', ref: 'freq_biweekly', pct: -5 }),
    R({ name: 'Contrat mensuel', kind: 'adjust', ref: 'freq_monthly', pct: 0 }),

    // Transport par zone
    R({ name: 'Déplacement zone 1', kind: 'transport', ref: 'z1', transportPrice: 50, transportCost: 35 }),
    R({ name: 'Déplacement zone 2', kind: 'transport', ref: 'z2', transportPrice: 80, transportCost: 55 }),
    R({ name: 'Déplacement zone 3', kind: 'transport', ref: 'z3', transportPrice: 120, transportCost: 85 })
  ];
  // une règle inactive et une version antérieure, pour montrer l'historique
  rules.push(R({ name: 'Carrelage · ancien tarif', kind: 'surface', ref: 'tiles', unit: 'm2', basePrice: 5, active: false, effectiveFrom: '2026-09-01', effectiveTo: '2026-10-31', laborMinPerUnit: 2, productCostPerUnit: 0.4 }));
  rules[0].version = 2;
  rules[0].history = [{ version: 1, date: '2026-11-20', by: 'Direction', note: 'Forfait de base 130 DH, minimum 250 DH' }];

  var settings = {
    vatPct: 20, vatNote: 'Taux à confirmer selon le statut fiscal de l’entreprise.',
    laborHourCost: 45, hoursPerWorkerDay: 7,
    targetMarginPct: 45, minMarginPct: 30,
    maxDiscount: { admin: 25, sales: 10, assessor: 0 },
    validityDays: 30, onsiteSurface: 400,
    paymentTerms: 'Acompte de 30 % à la confirmation, solde à la fin de l’intervention. Virement, espèces ou chèque.',
    generalExclusions: ['Travail en hauteur au-delà de 3 m sans évaluation', 'Évacuation de gravats et d’encombrants', 'Réparations et retouches de peinture'],
    statuses: null
  };

  var users = [
    { id: 'u-admin', role: 'admin', name: 'Direction Marketing & Ventes', short: 'Direction' },
    { id: 'u-yasmine', role: 'sales', name: 'Yasmine (fictive)', short: 'Yasmine' },
    { id: 'u-karim', role: 'assessor', name: 'Karim (fictif)', short: 'Karim' },
    { id: 'u-leila', role: 'assessor', name: 'Leila (fictive)', short: 'Leila' }
  ];

  var customers = [
    { id: 'C-01', name: 'Cabinet dentaire Nour', type: 'business', contact: 'Dr Salma B.', phone: '+212600110001', email: 'nour@example.com', address: 'Bd Mohammed V, imm. 12', neighborhood: 'Centre-ville', source: 'Google / site web',
      comms: [{ date: '2026-12-22', channel: 'Appel', by: 'Yasmine', text: 'Demande d’entretien 2 fois par semaine, souhaite -15 %.' }] },
    { id: 'C-02', name: 'Imane R.', type: 'individual', contact: '', phone: '+212600110002', email: 'imane.r@example.com', address: 'Rue 14, rés. Les Jardins', neighborhood: 'Malabata', source: 'Instagram',
      comms: [{ date: '2026-12-07', channel: 'WhatsApp', by: 'Yasmine', text: 'Photos reçues, devis envoyé.' }, { date: '2026-12-08', channel: 'WhatsApp', by: 'Yasmine', text: 'Devis accepté, intervention le 12/12.' }] },
    { id: 'C-03', name: 'Atlas Location Gestion', type: 'manager', contact: 'Mehdi T.', phone: '+212600110003', email: 'gestion@example.com', address: 'Av. d’Espagne', neighborhood: 'Iberia', source: 'Bouche-à-oreille',
      comms: [{ date: '2026-12-10', channel: 'Appel', by: 'Direction', text: 'Gère 9 appartements en location courte durée. Intéressé par un forfait rotation.' }, { date: '2026-12-18', channel: 'E-mail', by: 'Yasmine', text: 'Devis fin de bail envoyé pour l’appartement Iberia 3.' }] },
    { id: 'C-04', name: 'Horizon Conseil', type: 'business', contact: 'Rania E.', phone: '+212600110004', email: 'contact@example.com', address: 'Rue de Fès, 3e étage', neighborhood: 'California', source: 'Prospection',
      comms: [{ date: '2026-12-15', channel: 'Visite', by: 'Direction', text: 'Rencontre sur place. Actuel prestataire jugé irrégulier.' }] },
    { id: 'C-05', name: 'Youssef A.', type: 'individual', contact: '', phone: '+212600110005', email: '', address: 'Lotissement Al Bassatine, villa 7', neighborhood: 'Boubana', source: 'Facebook',
      comms: [{ date: '2026-12-20', channel: 'Appel', by: 'Yasmine', text: 'Fin de travaux prévue le 26/12. Visite demandée.' }] },
    { id: 'C-06', name: 'Restaurant Le Détroit', type: 'business', contact: 'Hamza L.', phone: '+212600110006', email: 'detroit@example.com', address: 'Rue Ibn Battouta', neighborhood: 'Marshan', source: 'Appel entrant',
      comms: [{ date: '2026-12-21', channel: 'Appel', by: 'Yasmine', text: 'Cuisine très grasse, attend nos instructions pour les photos.' }] },
    { id: 'C-07', name: 'Nadia K.', type: 'individual', contact: '', phone: '+212600110007', email: '', address: 'Rés. Val Fleuri, B4', neighborhood: 'Val Fleuri', source: 'WhatsApp',
      comms: [{ date: '2026-12-11', channel: 'WhatsApp', by: 'Yasmine', text: 'Trouve le prix trop élevé, ne donne pas suite.' }] },
    { id: 'C-08', name: 'Groupe scolaire Les Oliviers', type: 'business', contact: 'M. Driss O.', phone: '+212600110008', email: 'direction@example.com', address: 'Route de Rabat', neighborhood: 'Mesnana', source: 'Prospection',
      comms: [{ date: '2026-12-23', channel: 'Appel', by: 'Direction', text: 'Veut un entretien quotidien pour 2 bâtiments. Visite fixée au 30/12.' }] },
    { id: 'C-09', name: 'Samir B.', type: 'individual', contact: '', phone: '', email: '', address: '', neighborhood: '', source: 'Instagram',
      comms: [{ date: '2026-12-23', channel: 'Instagram', by: 'Yasmine', text: 'Message reçu, numéro de téléphone non communiqué.' }] }
  ];

  function Q(o) {
    var base = { status: 'draft', createdBy: 'u-yasmine', addons: [], frequency: '', surfaces: [], items: [], media: [],
      condition: { level: 'normal', flags: [], instructions: '' }, assessment: { chosen: null, override: null, result: null },
      pricing: { discountPct: 0, extras: [], approved: false }, nextAction: null, versions: [], activity: [], prepMinutes: 9 };
    for (var k in o) base[k] = o[k];
    return base;
  }
  var sid = 0; function s(material, qty, unit, condition) { sid++; return { id: 's' + sid, material: material, qty: qty, unit: unit || 'm2', condition: condition || 'general' }; }
  var iid = 0; function it(item, qty, variant) { iid++; return { id: 'i' + iid, item: item, qty: qty, variant: variant || '' }; }

  var quotes = [
    Q({ id: 'D-31', ref: 'BC-DV-2026-0031', date: '2026-12-07', customerId: 'C-02', status: 'accepted', prepMinutes: 7,
      property: { type: 'apartment', surface: 85, rooms: 3, bathrooms: 2, kitchens: 1, floorLevel: 4, elevator: true, furnished: true, parking: false },
      service: 'deep', surfaces: [s('tiles', 85)], items: [it('oven', 1), it('fridge', 1)], condition: { level: 'moderate', flags: [], instructions: 'Chat à la maison.' }, media: [{ name: 'salon.jpg', demo: true }],
      versions: [{ v: 1, date: '2026-12-07', by: 'Yasmine', note: 'Devis initial' }],
      activity: [{ date: '2026-12-07', by: 'Yasmine', text: 'Devis créé et envoyé par WhatsApp' }, { date: '2026-12-08', by: 'Yasmine', text: 'Accepté par la cliente' }] }),
    Q({ id: 'D-32', ref: 'BC-DV-2026-0032', date: '2026-12-15', customerId: 'C-04', status: 'sent', createdBy: 'u-admin', prepMinutes: 14,
      property: { type: 'office', surface: 140, floors: 1, rooms: 6, bathrooms: 2, kitchens: 1, floorLevel: 3, elevator: true, parking: true, access: 'normal' },
      service: 'rec', frequency: 'weekly', surfaces: [s('tiles', 110), s('carpet', 30)], items: [], addons: [],
      nextAction: { date: '2026-12-26', text: 'Relancer Rania E. par téléphone' },
      versions: [{ v: 1, date: '2026-12-15', by: 'Direction', note: 'Devis initial' }],
      activity: [{ date: '2026-12-15', by: 'Direction', text: 'Devis créé' }, { date: '2026-12-15', by: 'Direction', text: 'Envoyé par e-mail' }] }),
    Q({ id: 'D-33', ref: 'BC-DV-2026-0033', date: '2026-12-20', customerId: 'C-05', status: 'visit', prepMinutes: 11,
      property: { type: 'villa', surface: 320, floors: 2, rooms: 6, bathrooms: 4, kitchens: 1, furnished: false, parking: true, access: 'normal' },
      service: 'postc', addons: ['windows'], surfaces: [s('marble', 180), s('tiles', 120), s('glass', 40)], condition: { level: 'postc', flags: ['high'], instructions: 'Double hauteur dans le salon.' },
      nextAction: { date: '2026-12-27', text: 'Visite technique 10:00 avec Karim' },
      versions: [{ v: 1, date: '2026-12-20', by: 'Yasmine', note: 'Estimation avant visite' }],
      activity: [{ date: '2026-12-20', by: 'Yasmine', text: 'Estimation créée · visite requise (surface > 150 m², hauteur)' }, { date: '2026-12-20', by: 'Yasmine', text: 'Visite planifiée le 27/12 à 10:00' }] }),
    Q({ id: 'D-34', ref: 'BC-DV-2026-0034', date: '2026-12-21', customerId: 'C-06', status: 'remote', prepMinutes: 8,
      property: { type: 'restaurant', surface: 95, kitchens: 1, bathrooms: 2, floors: 1, access: 'normal' },
      service: 'deep', surfaces: [s('tiles', 95, 'm2', 'heavy')], items: [it('hood', 1), it('oven', 2), it('fridge', 2)], condition: { level: 'heavy', flags: ['grease'], instructions: 'Intervention possible le lundi uniquement (jour de fermeture).' },
      nextAction: { date: '2026-12-24', text: 'Récupérer les photos de la hotte et du sol' },
      versions: [{ v: 1, date: '2026-12-21', by: 'Yasmine', note: 'Estimation avant photos' }],
      activity: [{ date: '2026-12-21', by: 'Yasmine', text: 'Estimation créée · évaluation à distance requise' }] }),
    Q({ id: 'D-35', ref: 'BC-DV-2026-0035', date: '2026-12-10', customerId: 'C-03', status: 'accepted', prepMinutes: 5,
      property: { type: 'apartment', surface: 60, rooms: 2, bathrooms: 1, kitchens: 1, floorLevel: 2, elevator: false, furnished: true, parking: false },
      service: 'rental', surfaces: [s('tiles', 60)], items: [it('sofa', 3)],
      versions: [{ v: 1, date: '2026-12-10', by: 'Yasmine', note: 'Devis initial' }],
      activity: [{ date: '2026-12-10', by: 'Yasmine', text: 'Devis créé et envoyé' }, { date: '2026-12-11', by: 'Yasmine', text: 'Accepté · 4 rotations prévues en janvier' }] }),
    Q({ id: 'D-36', ref: 'BC-DV-2026-0036', date: '2026-12-11', customerId: 'C-07', status: 'rejected', prepMinutes: 6, lostReason: 'Prix jugé trop élevé',
      property: { type: 'apartment', surface: 70, rooms: 3, bathrooms: 1, kitchens: 1, furnished: true },
      service: 'furniture', items: [it('sofa', 5), it('mattress', 2, 'double'), it('rug', 6)], condition: { level: 'normal', flags: ['stains'], instructions: '' }, media: [{ name: 'canape.jpg', demo: true }],
      versions: [{ v: 1, date: '2026-12-11', by: 'Yasmine', note: 'Devis initial' }],
      activity: [{ date: '2026-12-11', by: 'Yasmine', text: 'Devis envoyé' }, { date: '2026-12-11', by: 'Yasmine', text: 'Refusé · prix jugé trop élevé' }] }),
    Q({ id: 'D-37', ref: 'BC-DV-2026-0037', date: '2026-12-22', customerId: 'C-01', status: 'approval', prepMinutes: 10,
      property: { type: 'office', surface: 90, floors: 1, rooms: 4, bathrooms: 2, kitchens: 1, floorLevel: 1, elevator: true, parking: false, access: 'normal' },
      service: 'rec', frequency: 'twice', surfaces: [s('tiles', 90)], pricing: { discountPct: 15, extras: [], approved: false },
      nextAction: { date: '2026-12-24', text: 'Décision de la Direction sur la remise de 15 %' },
      versions: [{ v: 1, date: '2026-12-22', by: 'Yasmine', note: 'Remise demandée par la cliente' }],
      activity: [{ date: '2026-12-22', by: 'Yasmine', text: 'Remise de 15 % au-dessus du plafond commercial (10 %) · approbation demandée' }] }),
    Q({ id: 'D-38', ref: 'BC-DV-2026-0038', date: '2026-12-23', customerId: 'C-08', status: 'visit', createdBy: 'u-admin', prepMinutes: 12,
      property: { type: 'building', surface: 1200, floors: 3, elevator: false, access: 'normal' },
      service: 'rec', frequency: 'weekly', surfaces: [s('tiles', 900), s('concrete', 300)], items: [it('window', 60)],
      nextAction: { date: '2026-12-30', text: 'Visite technique 09:00 avec Leila' },
      versions: [{ v: 1, date: '2026-12-23', by: 'Direction', note: 'Estimation avant visite' }],
      activity: [{ date: '2026-12-23', by: 'Direction', text: 'Estimation créée · visite requise (immeuble, > 400 m²)' }] }),
    Q({ id: 'D-39', ref: 'BC-DV-2026-0039', date: '2026-11-10', customerId: 'C-02', status: 'expired', prepMinutes: 4,
      property: { type: 'apartment', surface: 85 }, service: 'windows', surfaces: [s('glass', 12, 'u')],
      versions: [{ v: 1, date: '2026-11-10', by: 'Yasmine', note: 'Devis initial' }],
      activity: [{ date: '2026-11-10', by: 'Yasmine', text: 'Devis envoyé' }, { date: '2026-12-10', by: 'Système', text: 'Expiré (validité 30 jours)' }] }),
    Q({ id: 'D-40', ref: 'BC-DV-2026-0040', date: '2026-12-24', customerId: 'C-03', status: 'draft', prepMinutes: 3,
      property: { type: 'apartment', surface: 55, rooms: 2, bathrooms: 1, kitchens: 1 }, service: 'rental', surfaces: [], items: [],
      versions: [], activity: [{ date: '2026-12-24', by: 'Yasmine', text: 'Brouillon enregistré pendant l’appel' }] }),
    Q({ id: 'D-41', ref: 'BC-DV-2026-0041', date: '2026-12-24', customerId: 'C-05', status: 'ready', prepMinutes: 6,
      property: { type: 'villa', surface: 320, floors: 2, furnished: true }, service: 'furniture', items: [it('sofa', 7), it('armchair', 2), it('curtains', 4)],
      versions: [{ v: 1, date: '2026-12-24', by: 'Yasmine', note: 'Devis initial' }],
      activity: [{ date: '2026-12-24', by: 'Yasmine', text: 'Devis prêt à envoyer' }] }),
    Q({ id: 'D-42', ref: 'BC-DV-2026-0042', date: '2026-12-18', customerId: 'C-03', status: 'sent', prepMinutes: 9,
      property: { type: 'apartment', surface: 75, rooms: 3, bathrooms: 2, kitchens: 1, floorLevel: 5, elevator: true, furnished: false },
      service: 'eot', surfaces: [s('tiles', 75)], items: [it('oven', 1), it('fridge', 1), it('cabinet', 4)], condition: { level: 'moderate', flags: [], instructions: '' }, media: [{ name: 'cuisine.jpg', demo: true }, { name: 'sdb.jpg', demo: true }],
      assessment: { chosen: null, override: null, result: { by: 'Karim', date: '2026-12-17', hours: 6, workers: 2, notes: 'Photos suffisantes. Calcaire important en salle de bain.', feasibility: 'ok' } },
      nextAction: { date: '2026-12-27', text: 'Relance e-mail si pas de réponse' },
      versions: [{ v: 1, date: '2026-12-16', by: 'Yasmine', note: 'Estimation avant photos' }, { v: 2, date: '2026-12-18', by: 'Yasmine', note: 'Ajusté après évaluation à distance (6 h, 2 personnes)' }],
      activity: [{ date: '2026-12-16', by: 'Yasmine', text: 'Estimation créée' }, { date: '2026-12-17', by: 'Karim', text: 'Évaluation à distance terminée' }, { date: '2026-12-18', by: 'Yasmine', text: 'Envoyé par e-mail' }] }),
    Q({ id: 'D-43', ref: 'BC-DV-2026-0043', date: '2026-12-23', customerId: 'C-09', status: 'waiting', prepMinutes: 2,
      property: { type: 'apartment', surface: 0 }, service: 'std', surfaces: [], items: [],
      nextAction: { date: '2026-12-24', text: 'Demander le numéro et la surface par Instagram' },
      versions: [], activity: [{ date: '2026-12-23', by: 'Yasmine', text: 'Demande reçue sur Instagram, informations manquantes' }] })
  ];

  var assessments = [
    { id: 'E-01', quoteId: 'D-33', mode: 'onsite', status: 'scheduled', date: '2026-12-27', time: '10:00', assessor: 'u-karim',
      notes: '', equipment: ['Aspirateur eau et poussière', 'Monobrosse'], hours: null, workers: null, recommendations: '', scope: '', feasibility: '', priceApproval: true,
      photos: [{ name: 'Salon double hauteur', demo: true }, { name: 'Escalier marbre', demo: true }] },
    { id: 'E-02', quoteId: 'D-34', mode: 'remote', status: 'pending', date: '2026-12-24', time: '', assessor: 'u-karim',
      notes: 'Photos demandées : hotte, filtre, sol de cuisine.', equipment: [], hours: null, workers: null, recommendations: '', scope: '', feasibility: '', priceApproval: true, photos: [] },
    { id: 'E-03', quoteId: 'D-38', mode: 'onsite', status: 'scheduled', date: '2026-12-30', time: '09:00', assessor: 'u-leila',
      notes: '', equipment: [], hours: null, workers: null, recommendations: '', scope: '', feasibility: '', priceApproval: true, photos: [] },
    { id: 'E-04', quoteId: 'D-42', mode: 'remote', status: 'done', date: '2026-12-17', time: '', assessor: 'u-karim',
      notes: 'Photos suffisantes. Calcaire important en salle de bain.', equipment: ['Kit standard', 'Anticalcaire pro'], hours: 6, workers: 2,
      recommendations: 'Prévoir 2 personnes sur une journée.', scope: 'Fin de bail complète, électroménager et 4 placards inclus.', feasibility: 'ok', priceApproval: false,
      photos: [{ name: 'Cuisine', demo: true }, { name: 'Salle de bain', demo: true }] }
  ];

  return { version: 1, propertyTypes: propertyTypes, services: services, materials: materials, items: items, adjustments: adjustments, zones: zones,
    rules: rules, settings: settings, users: users, customers: customers, quotes: quotes, assessments: assessments, seq: 43 };
};
