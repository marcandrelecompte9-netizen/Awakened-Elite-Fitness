/* ═══════════════════════════════════════════════════════════════════
   JEUX D'ENTRAÎNEMENT — moteur commun (10 jeux)
   ───────────────────────────────────────────────────────────────────
   Les dix jeux partagent le même squelette : constituer un pool
   d'exercices, dérouler une partie, enregistrer le résultat. Seule la
   MÉCANIQUE change — d'où le registre MECANIQUES ci-dessous, où chacune
   déclare comment préparer la partie, combien d'étapes elle compte, et
   ce qu'elle affiche à chaque étape.
     tirage     → Jeu de cartes
     des        → Dés
     minute     → Death by…
     emom       → EMOM
     sequence   → 21-15-9, Pyramide
     liste      → Chipper
     alternance → You go I go, Duel      (à deux)
     grille     → Bingo                  (défi hebdomadaire, hors partie)
   Le pool réutilise les filtres de l'app (matériel, douleur, mobilité
   réduite, âge) : tous les jeux en héritent sans code supplémentaire.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // Icônes SVG (AwakIcon) : pas d'emoji dans l'interface (v1250).
  var ICONES = { cartes: 'carte', des: 'de', deathby: 'chrono', emom: 'eclair', v21159: 'stats',
    pyramide: 'pyramide', chipper: 'liste', yougo: 'lien', duel: 'epee', egalisateur: 'balance',
    relais: 'groupe', miroir: 'personne', partage: 'grille', roi: 'couronne', planche: 'bouclier', bingo: 'cible' };
  function ic(nom, taille, couleur) {
    try { return window.AwakIcon ? window.AwakIcon.get(nom, taille || 18, couleur) : ''; } catch (e) { return ''; }
  }
  // v1894 : image illustrée images/jeux/jeu_<id>.webp par-dessus le pictogramme ; si elle manque, le pictogramme reste
  function icJeu(id, taille, couleur) {
    var t = taille || 18;
    return '<span style="position:relative;display:inline-block;width:' + t + 'px;height:' + t + 'px;line-height:0;vertical-align:middle;flex-shrink:0;">'
      + ic(ICONES[id] || 'manette', t, couleur)
      + '<img src="images/jeux/jeu_' + id + '.webp" alt="" aria-hidden="true" loading="lazy" onload="if(this.previousElementSibling)this.previousElementSibling.style.visibility=\'hidden\'" onerror="this.remove()" style="position:absolute;left:-20%;top:-20%;width:140%;height:140%;object-fit:contain;">'
      + '</span>';
  }

  // ── CATALOGUE ──────────────────────────────────────────────────────
  var GAMES = {
    cartes:  { name: 'Jeu de cartes', emoji: '🃏', mecanique: 'tirage', duo: false,
               desc: 'La couleur donne l\'exercice, la valeur les répétitions.',
               reglage: 'Combien de cartes ?', options: [12, 20, 32], defaut: 20 },
    des:     { name: 'Dés', emoji: '🎲', mecanique: 'des', duo: false,
               desc: 'Un dé choisit l\'exercice, l\'autre l\'effort.',
               reglage: 'Combien de lancers ?', options: [10, 15, 25], defaut: 15 },
    deathby: { name: 'Death by…', emoji: '⏱️', mecanique: 'minute', duo: false,
               desc: '1 rep la 1re minute, 2 la 2e… jusqu\'à lâcher.',
               reglage: 'Minutes maximum', options: [10, 15, 20], defaut: 15 },
    emom:    { name: 'EMOM', emoji: '⏲️', mecanique: 'emom', duo: false,
               desc: 'Une tâche au début de chaque minute, le reste est ta récup.',
               reglage: 'Durée (minutes)', options: [10, 16, 24], defaut: 16 },
    v21159:  { name: '21-15-9', emoji: '🔻', mecanique: 'sequence', duo: false,
               desc: 'Trois tours dégressifs : 21 reps, puis 15, puis 9.',
               reglage: 'Nombre d\'exercices', options: [2, 3], defaut: 2,
               rounds: [21, 15, 9] },
    pyramide:{ name: 'Pyramide', emoji: '🔺', mecanique: 'sequence', duo: false,
               desc: 'Les répétitions montent puis redescendent.',
               reglage: 'Sommet de la pyramide', options: [6, 8, 10], defaut: 8 },
    chipper: { name: 'Chipper', emoji: '📋', mecanique: 'liste', duo: false,
               desc: 'Une longue liste, une étape après l\'autre, de plus en plus de répétitions.',
               reglage: 'Nombre d\'exercices', options: [5, 8, 12], defaut: 8 },
    yougo:   { name: 'You go, I go', emoji: '🔄', mecanique: 'alternance', duo: true,
               desc: 'Chacun son tour : l\'un travaille, l\'autre récupère.',
               reglage: 'Nombre de tours', options: [8, 12, 16], defaut: 12 },
    duel:    { name: 'Duel', emoji: '⚔️', mecanique: 'alternance', duo: true, course: true,
               desc: 'Même volume pour les deux — le premier fini gagne.',
               reglage: 'Tours par joueur', options: [5, 8, 12], defaut: 8 },
    egalisateur: { name: 'Égalisateur', emoji: '⚖️', mecanique: 'handicap', duo: true,
               desc: 'Duel équilibré : chacun ses répétitions selon son niveau.',
               reglage: 'Tours par joueur', options: [5, 8, 12], defaut: 8 },
    relais:  { name: 'Relais', emoji: '🤝', mecanique: 'relais', duo: true,
               desc: 'Un volume commun à écouler ensemble, chacun son tour.',
               reglage: 'Répétitions à deux', options: [100, 200, 300], defaut: 200 },
    miroir:  { name: 'Miroir', emoji: '🪞', mecanique: 'miroir', duo: true,
               desc: 'Même exercice, en même temps. On se motive du coin de l\'œil.',
               reglage: 'Nombre de tours', options: [6, 10, 15], defaut: 10 },
    partage: { name: 'Chipper partagé', emoji: '🧩', mecanique: 'partage', duo: true,
               desc: 'Une liste répartie entre vous deux.',
               reglage: 'Nombre d\'exercices', options: [6, 10, 14], defaut: 10 },
    roi:     { name: 'Roi de la colline', emoji: '👑', mecanique: 'roi', duo: true,
               desc: 'Le gagnant du tour choisit l\'exercice suivant.',
               reglage: 'Nombre de tours', options: [5, 8, 12], defaut: 8 },
    planche: { name: 'Duel de gainage', emoji: '🧱', mecanique: 'gainage', duo: true,
               desc: 'L\'un tient la planche pendant que l\'autre enchaîne.',
               reglage: 'Tours par joueur', options: [3, 5, 8], defaut: 5 },
    bingo:   { name: 'Bingo', emoji: '🎯', mecanique: 'grille', duo: false, hebdo: true,
               desc: 'Neuf défis à cocher dans la semaine.', reglage: null }
  };

  // ── POOL D'EXERCICES (hérite de tous les filtres de l'app) ─────────
  // `idsParticipants` : pour un jeu À DEUX, les identifiants des DEUX joueurs.
  // Les protections s'appliquent alors au plus fragile des deux, pas seulement
  // au profil actif.
  // ── v1257 : exercices qui conviennent à un JEU ─────────────────────
  // Un jeu change d'exercice toutes les 30 s : matériel qui se prend et se pose
  // vite seulement (pas de machine, câble, barre ni banc à installer).
  var MAT_JEU = ['Poids du corps', 'Aucun', 'Haltères', 'Kettlebell', 'Élastique', 'Medicine Ball', 'Swiss Ball', 'Corde à sauter', 'Tapis'];
  // Exercices « poids du corps » qui cachent du matériel, demandent de
  // l'espace ou une installation, ou n'ont pas leur place dans un jeu.
  var RX_HORS_JEU = new RegExp([
    'rice bucket', 'seau de riz', 'wrist roller', 'plate pinch', 'escalade', 'grimper', 'glute ham', 'nordic',
    'dead hang', 'suspension', 'serviette', 'isométrique', 'stretch', 'box jump', 'saut sur (banc|box|caisse)',
    'bounding', 'bondissement', 'broad jump', 'saut en longueur', 'marche rapide', 'power walk', 'handstand',
    'sissy', 'pont scapulaire', 'shrugs en appui', 'y-t-w', 'dragon flag', 'rack pull', 'atlas',
    'donkey calf', 'sur table', 'sous table', '\\(porte\\)', 'sac à dos', 'marche au mur', 'wall walk', 'banc incliné', 'curl incliné', 'pupitre', 'wrist curl', 'curl poignet'
  ].join('|'), 'i');
  // Un seul côté à la fois : on affiche « par côté ».
  var RX_UNILAT = /un bras|une jambe|unilat|single|pistol|bulgare|concentré|archer|fentes|lunge|step-?up|windmill|fire hydrant|donkey kick|kickback haltère|planche latérale|side crunch|crunch oblique|alterné/i;
  function estUnilat(ex) { return !!(ex && ex.name && RX_UNILAT.test(ex.name)); }
  function estPoidsCorps(e) {
    return !Array.isArray(e.equipment) || !e.equipment.length
      || e.equipment.every(function (q) { return q === 'Poids du corps' || q === 'Aucun' || q === 'Tapis'; });
  }

  // opts.simultane : jeu à deux EN MÊME TEMPS → poids du corps seulement
  //                  (sinon il faudrait deux jeux d'haltères).
  // opts.rapide    : Death by — mouvements rapides au poids du corps, qu'on
  //                  enchaîne à 15+ reps/min (pas de tenue, de côté, d'Avancé).
  function pool(limit, niveauForce, idsParticipants, opts) {
    opts = opts || {};
    var base = [];
    try { base = (typeof exerciseDatabase !== 'undefined' && exerciseDatabase) ? exerciseDatabase.slice() : []; }
    catch (e) { base = []; }
    if (!base.length) return [];

    // Seulement de VRAIS exercices : la base contient aussi des échauffements
    // (type warmup), des étirements (stretch) et des entrées d'information
    // (info), qui n'ont pas leur place dans un jeu à répétitions.
    base = base.filter(function (e) { return e && e.name && e.type === 'exercise'; });

    // 🧘 DISCIPLINES EXCLUES — le filtre `type === 'exercise'` ne suffit pas :
    // les exercices de discipline (yoga, pilates, boxe…) portent EUX AUSSI ce
    // type. Résultat : « Chat-vache », « Posture du cobra » ou « Respiration »
    // pouvaient sortir dans un jeu à répétitions, alors que ce sont des postures
    // tenues, pas des mouvements comptables. On pioche donc dans la base
    // MUSCULATION SEULE, comme les générateurs de séance (v807).
    base = base.filter(function (e) { return !e.discipline; });

    // 🚫 Entrées structurelles et postures d'assouplissement mal typées :
    // certains mouvements sont classés `exercise` alors qu'ils relèvent de
    // l'échauffement ou de l'étirement. On les écarte par leur nom.
    var _exclus = /^(cat[- ]?cow|chat[- ]?vache|chat[- ]?dos|cobra|respiration|salutation|posture|étirement|etirement|assouplissement|mobilité|mobilite)/i;
    base = base.filter(function (e) { return !_exclus.test(e.name); });

    // v1257 : matériel compatible avec un jeu + exercices qui y ont leur place
    base = base.filter(function (e) {
      var eq = (Array.isArray(e.equipment) && e.equipment.length) ? e.equipment : ['Poids du corps'];
      if (!eq.every(function (q) { return MAT_JEU.indexOf(q) >= 0; })) return false;
      if (RX_HORS_JEU.test(e.name || '')) return false;
      if (/^(Cardio|Étirement)/.test(e.muscle || '')) return false;
      return true;
    });
    if (opts.simultane) base = base.filter(estPoidsCorps);
    if (opts.rapide) base = base.filter(function (e) {
      return estPoidsCorps(e) && !estTenue(e) && !estDuree(e) && !estUnilat(e) && e.difficulty !== 'Avancé';
    });

    // ⏱️ EXERCICES EN TEMPS EXCLUS.
    // ⚠️ Un jeu de dés annonce un NOMBRE de répétitions (« 8 burpees »).
    // Sur un exercice qui se mesure en secondes — « Curl isométrique 30 s »,
    // « Treadmill HIIT 10 min » — la consigne n'a aucun sens, et les séances
    // de tapis feraient dérailler la partie.
    base = base.filter(function (e) {
      return e.mode !== 'temps' && e.mode !== 'timer';
    });

    try {
      if (typeof window.getSelectedEquipmentNames === 'function') {
        var dispo = window.getSelectedEquipmentNames() || [];
        // 🐛 v1249 : même règle que les séances générées (awakEquipmentOk) —
        // TOUT le matériel de l'exercice doit être coché, le poids du corps est
        // toujours permis, et rien de coché = poids du corps seulement.
        // Avant : rien de coché → aucun filtre (machines, piscine…) ; « un seul
        // matériel suffit » → « Barre + Haltères » avec des haltères seulement ;
        // et sans « Poids du corps » coché, plus aucun exercice au corps.
        if (typeof window.awakEquipmentOk === 'function') {
          base = base.filter(function (e) { return window.awakEquipmentOk(e, dispo); });
        } else if (dispo.length) {
          base = base.filter(function (e) {
            if (!Array.isArray(e.equipment) || !e.equipment.length) return true;
            return e.equipment.every(function (q) { return q === 'Poids du corps' || dispo.indexOf(q) !== -1; });
          });
        }
      }
    } catch (e) { _awkE(e); }

    // 🌳 EXTÉRIEUR — même règle que le générateur principal (helper partagé
    // awakExerciseBlockedByLocation, défini dans app.js). Écarte les exercices
    // d'extérieur au poids du corps si le lieu actif n'est pas « Extérieur ».
    try {
      if (typeof window.awakExerciseBlockedByLocation === 'function') {
        base = base.filter(function (e) { return !window.awakExerciseBlockedByLocation(e); });
      }
    } catch (e) { _awkE(e); }

    // 🩹 DOULEURS — les zones sont désormais propres à chaque profil (v663).
    // Pour un jeu à deux, on écarte les exercices touchant une zone sensible de
    // L'UN OU L'AUTRE : chacun exécute les mêmes mouvements, il faut donc
    // protéger les deux.
    try {
      if (window.AwakPain) {
        if (Array.isArray(idsParticipants) && idsParticipants.length
            && typeof window.AwakPain.exerciseHitsPainFor === 'function') {
          base = base.filter(function (e) {
            return !window.AwakPain.exerciseHitsPainFor(e, idsParticipants);
          });
        } else if (typeof window.AwakPain.exerciseHitsPain === 'function') {
          base = base.filter(function (e) { return !window.AwakPain.exerciseHitsPain(e); });
        }
      }
    } catch (e) { _awkE(e); }

    try {
      if (window.AwakAdaptive && typeof window.AwakAdaptive.isReducedMobility === 'function'
          && window.AwakAdaptive.isReducedMobility()
          && typeof window.AwakAdaptive.isUnsuitable === 'function') {
        base = base.filter(function (e) { return !window.AwakAdaptive.isUnsuitable(e); });
      }
    } catch (e) { _awkE(e); }

    // v1567 : mêmes refus que les séances (limitations, exercices bannis, mode
    // silencieux, matériel caché) pour le profil actif, + limitations du PARTENAIRE.
    try {
      if (typeof window.awakRaisonRefus === 'function') {
        var _okR = base.filter(function (e) { try { return !window.awakRaisonRefus(e, { sansNiveau: true }); } catch (x) { return true; } });
        if (_okR.length) base = _okR;
      }
      if (Array.isArray(idsParticipants) && window.AwakLimitations && Array.isArray(window.AwakLimitations.liste)) {
        var _moiL = null; try { _moiL = window.getCurrentProfileId ? window.getCurrentProfileId() : null; } catch (x) { _awkE(x); }
        idsParticipants.forEach(function (pid) {
          if (!pid || pid === _moiL) return;
          var ids = []; try { ids = JSON.parse(localStorage.getItem('awakLimitations_' + pid) || '[]') || []; } catch (x) { _awkE(x); }
          var tests = window.AwakLimitations.liste.filter(function (l) { return ids.indexOf(l.id) >= 0; });
          if (!tests.length) return;
          var _okP = base.filter(function (e) { return !tests.some(function (l) { try { return l.test(e); } catch (x) { return false; } }); });
          if (_okP.length) base = _okP;
        });
      }
    } catch (e) { _awkE(e); }

    // Niveau de l'utilisateur : un débutant ne doit pas tomber sur un exercice
    // avancé. Garde-fou : on n'applique le filtre que s'il reste assez de choix.
    try {
      var lvl = niveauForce || (typeof window.getUserProfile === 'function' && (window.getUserProfile() || {}).level) || 'intermediate';
      // À deux : on retient le niveau le PLUS PRUDENT des participants, afin de
      // ne pas imposer au débutant les mouvements avancés de son partenaire.
      if (!niveauForce && Array.isArray(idsParticipants)) {
        var rang = { beginner: 0, intermediate: 1, advanced: 2 };
        var mini = rang[lvl] === undefined ? 1 : rang[lvl];
        idsParticipants.forEach(function (id) {
          if (!id) return;
          try {
            var raw = (typeof window.getProfileData === 'function') ? window.getProfileData(id, 'userProfile') : null;
            var niv = raw ? (JSON.parse(raw) || {}).level : null;
            if (niv && rang[niv] !== undefined && rang[niv] < mini) mini = rang[niv];
          } catch (e) { _awkE(e); }
        });
        if (opts.invite && rang[opts.invite.niveau] !== undefined && rang[opts.invite.niveau] < mini) mini = rang[opts.invite.niveau];   // v1567
        lvl = Object.keys(rang).filter(function (k) { return rang[k] === mini; })[0] || lvl;
      }
      var permis = lvl === 'beginner' ? ['Débutant']
                 : lvl === 'advanced' ? ['Débutant', 'Intermédiaire', 'Avancé']
                 : ['Débutant', 'Intermédiaire'];
      var parNiveau = base.filter(function (e) { return !e.difficulty || permis.indexOf(e.difficulty) !== -1; });
      if (parNiveau.length >= 8) base = parNiveau;
    } catch (e) { _awkE(e); }

    try {
      // ⚠️ SÉCURITÉ ENFANT — la restriction s'applique dès qu'UN des participants
      // a moins de 13 ans, pas seulement le profil actif. Sans ça, un adulte
      // lançant un jeu à deux avec son enfant obtenait des exercices à charges
      // lourdes que l'enfant allait pourtant exécuter.
      var _enfantPresent = false;
      if (window.AwakYouth) {
        if (typeof window.AwakYouth.isChild === 'function' && window.AwakYouth.isChild()) _enfantPresent = true;
        if (!_enfantPresent && Array.isArray(idsParticipants)
            && typeof window.AwakYouth.isChildProfile === 'function') {
          _enfantPresent = idsParticipants.some(function (id) {
            try { return id && window.AwakYouth.isChildProfile(id); } catch (e) { return false; }
          });
        }
      }
      if (opts.invite && opts.invite.age === 'enfant') _enfantPresent = true;   // v1567 : invité enfant
      if (_enfantPresent) {
        base = base.filter(function (e) {
          return !Array.isArray(e.equipment) ||
                 e.equipment.every(function (q) { return ['Poids du corps', 'Élastique', 'Tapis'].indexOf(q) !== -1; });
        });
      }

      // ⚠️ SÉCURITÉ SÉNIOR — dès qu'UN des participants a 65 ans et plus, on
      // écarte les mouvements à IMPACT (sauts, pliométrie) : chocs articulaires
      // et risque de chute. Même raisonnement que pour l'enfant — on protège le
      // participant le plus fragile, pas seulement le profil actif.
      var _seniorPresent = false;
      if (window.AwakYouth) {
        if (typeof window.AwakYouth.isSenior === 'function' && window.AwakYouth.isSenior()) _seniorPresent = true;
        if (!_seniorPresent && Array.isArray(idsParticipants)
            && typeof window.AwakYouth.isSeniorProfile === 'function') {
          _seniorPresent = idsParticipants.some(function (id) {
            try { return id && window.AwakYouth.isSeniorProfile(id); } catch (e) { return false; }
          });
        }
      }
      if (opts.invite && opts.invite.age === 'senior') _seniorPresent = true;   // v1567 : invité 65+
      if (_seniorPresent) {
        base = base.filter(function (e) { return !RX_IMPACT.test(e.name || ''); });
      }
    } catch (e) { _awkE(e); }

    for (var i = base.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = base[i]; base[i] = base[j]; base[j] = t;
    }
    // Le matériel coché doit SE VOIR dans la partie : les exercices au poids
    // du corps sont deux fois plus nombreux que ceux aux haltères, donc un
    // tirage au hasard en donnait rarement. On alterne matériel / corps.
    var _bw = function (e) { return !Array.isArray(e.equipment) || !e.equipment.length
      || e.equipment.every(function (q) { return q === 'Poids du corps' || q === 'Aucun'; }); };
    var avecMat = base.filter(function (e) { return !_bw(e); });
    var corps = base.filter(_bw);
    if (avecMat.length && corps.length) {
      base = [];
      for (var k = 0; k < Math.max(avecMat.length, corps.length); k++) {
        if (k < avecMat.length) base.push(avecMat[k]);
        if (k < corps.length) base.push(corps[k]);
      }
    }
    return limit ? base.slice(0, limit) : base;
  }

  function nomEx(e) { return e && e.name ? e.name : '—'; }

  // ⏱️ Exercices ISOMÉTRIQUES : ils se tiennent en secondes, pas en répétitions.
  // Le champ `duration` de la base ne convient pas comme indice (les pompes en
  // ont un aussi : il désigne une durée de série suggérée). On s'appuie donc
  // sur le nom, en écartant les variantes DYNAMIQUES qui, elles, se comptent.
  // Mouvements à IMPACT (sauts, pliométrie). Liste alignée sur la table de
  // substitution du « mode silencieux » de l'app, élargie aux variantes.
  var RX_IMPACT = /saut|jump|burpee|jumping jack|high knees|montées de genoux|plyo|pliom|explosif|explosive|skater|box jump|bond/i;

  var RX_TENUE = /planche|plank|hollow|superman|wall ?sit|dead ?hang|l-?sit|gainage|chaise murale|posture/i;
  var RX_DYNAMIQUE = /dynamique|rotation|drag|balancement|swing|jump|saut|taps|rowing|tirage/i;   // v1566 : Shoulder taps, Superman rowing = répétitions
  // Déplacements et portés (marche, ours, fermier…) : ils se comptent en
  // secondes, pas en répétitions — « 17 Marche rapide » n'avait aucun sens.
  var RX_DUREE = /marche|walk|crawl|carry|fermier|farmer|\bours\b|course|jogging|shuffle|corde à sauter|jump rope/i;
  function estTenue(ex) {
    var n = (ex && ex.name) ? ex.name : '';
    return RX_TENUE.test(n) && !RX_DYNAMIQUE.test(n);
  }
  function estDuree(ex) { return !!(ex && ex.name && RX_DUREE.test(ex.name)); }
  // Traduit un nombre de répétitions en effort adapté à l'exercice.
  function effortPour(ex, reps) {
    if (estTenue(ex)) {
      var s = Math.round((reps * 2.5) / 5) * 5;      // ~2,5 s par répétition
      s = Math.max(15, Math.min(90, s));             // borné : ni trop court, ni interminable
      return { valeur: s, unite: 'secondes à tenir' };
    }
    if (estDuree(ex)) {
      var d = Math.round((reps * 3) / 5) * 5;
      d = Math.max(20, Math.min(60, d));
      return { valeur: d, unite: 'secondes' };
    }
    return { valeur: reps, unite: 'reps' };
  }

  // ── REGISTRE DES MÉCANIQUES ────────────────────────────────────────
  var COULEURS = [
    { s: '♠', nom: 'Pique',   c: '#e2e8f0' }, { s: '♥', nom: 'Cœur',    c: '#f87171' },
    { s: '♦', nom: 'Carreau', c: '#fbbf24' }, { s: '♣', nom: 'Trèfle',  c: '#a78bfa' }
  ];
  var VALEURS = [
    { v: 'A', n: 14 }, { v: '2', n: 2 }, { v: '3', n: 3 }, { v: '4', n: 4 }, { v: '5', n: 5 },
    { v: '6', n: 6 }, { v: '7', n: 7 }, { v: '8', n: 8 }, { v: '9', n: 9 }, { v: '10', n: 10 },
    { v: 'V', n: 11 }, { v: 'D', n: 12 }, { v: 'R', n: 13 }
  ];
  var FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  var MECANIQUES = {

    // 🃏 Tirage de cartes : 4 exercices, un par couleur
    tirage: {
      exos: function () { return 4; },
      idx: function (p) { return p.carte ? p.carte.c : -1; },
      prepare: function (p) {
        var paquet = [];
        for (var c = 0; c < 4; c++) for (var v = 0; v < VALEURS.length; v++) paquet.push({ c: c, v: v });
        melange(paquet);
        p.paquet = paquet.slice(0, p.reglage);
        p.carte = null;
      },
      total: function (p) { return p.paquet.length; },
      etape: function (p) {
        if (!p.carte) return null;
        return { nom: nomEx(p.exercices[p.carte.c]), valeur: VALEURS[p.carte.v].n, unite: 'reps' };
      },
      corps: function (p) {
        if (p.carte) {
          var co = COULEURS[p.carte.c], va = VALEURS[p.carte.v];
          var rouge = (p.carte.c === 1 || p.carte.c === 2);
          return '<div class="awak-carte" data-emoji-keep style="border-radius:16px;padding:14px;margin-bottom:14px;">'
            + '<div style="font-size:3.2em;font-weight:900;line-height:1;color:' + (rouge ? '#dc2626' : '#0f172a') + ';">' + va.v + ' ' + co.s + '</div></div>'
            + gros(p.exercices[p.carte.c], va.n, 'reps')
            + bouton('AwakGamesValider()', 'C\'est fait ✓');
        }
        var corr = COULEURS.map(function (c, i) {
          return '<div style="display:flex;align-items:center;gap:9px;font-size:0.76em;color:#cbd5e1;padding:4px 0;">'
            + '<span data-emoji-keep style="font-size:1.15em;color:' + c.c + ';width:18px;flex-shrink:0;">' + c.s + '</span>'
            + pastilleImg(p.exercices[i])
            + '<span style="min-width:0;">' + esc(nomEx(p.exercices[i])) + '</span></div>';
        }).join('');
        return encart('CORRESPONDANCES', corr)
          + bouton('AwakGamesTirer()', 'Tirer une carte', true);
      }
    },

    // 🎲 Dés : un dé pour l'exercice, un pour l'effort
    des: {
      exos: function () { return 6; },
      idx: function (p) { return p.lance ? p.lance.a - 1 : -1; },
      prepare: function (p) { p.lance = null; },
      total: function (p) { return p.reglage; },
      etape: function (p) {
        if (!p.lance) return null;
        return { nom: nomEx(p.exercices[p.lance.a - 1]), valeur: p.lance.b * 3, unite: 'reps' };
      },
      corps: function (p) {
        if (p.lance) {
          return '<div data-emoji-keep style="font-size:3em;letter-spacing:6px;margin-bottom:12px;color:#e2e8f0;">' + FACES[p.lance.a - 1] + FACES[p.lance.b - 1] + '</div>'
            + gros(p.exercices[p.lance.a - 1], p.lance.b * 3, 'reps')
            + bouton('AwakGamesValider()', 'C\'est fait ✓');
        }
        var liste = p.exercices.map(function (e, i) {
          return '<div style="display:flex;align-items:center;gap:9px;font-size:0.74em;color:#cbd5e1;padding:3px 0;">'
            + '<span data-emoji-keep style="font-size:1.3em;width:22px;flex-shrink:0;color:#e2e8f0;">' + FACES[i] + '</span>'
            + pastilleImg(e, 28)
            + '<span style="min-width:0;">' + esc(nomEx(e)) + '</span></div>';
        }).join('');
        return encart('DÉ 1 = EXERCICE · DÉ 2 = EFFORT (×3 REPS)', liste)
          + bouton('AwakGamesTirer()', 'Lancer les dés', true);
      }
    },

    // ⏱️ Death by… : les reps montent d'une unité chaque minute
    minute: {
      exos: function () { return 1; },
      chrono: 60, continu: true, echecFin: true,
      idx: function () { return 0; },
      prepare: function () {},
      total: function (p) { return p.reglage; },
      etape: function (p) { return { nom: nomEx(p.exercices[0]), valeur: p.pas + 1, unite: 'reps' }; },
      corps: function (p) {
        return sousTitre('MINUTE ' + (p.pas + 1))
          + blocChrono()
          + gros(p.exercices[0], p.pas + 1, 'répétition' + (p.pas ? 's' : '') + ' dans la minute')
          + (p.fait ? attente() : bouton('AwakGamesValider()', 'Minute réussie ✓'));
      }
    },

    // ⏲️ EMOM : charge constante, les exercices tournent
    emom: {
      exos: function () { return 4; },
      chrono: 60, continu: true,
      idx: function (p) { return p.pas % p.exercices.length; },
      prepare: function (p) { p.reps = 10; },
      total: function (p) { return p.reglage; },
      etape: function (p) {
        return { nom: nomEx(p.exercices[p.pas % p.exercices.length]), valeur: p.reps, unite: 'reps' };
      },
      corps: function (p) {
        var e = p.exercices[p.pas % p.exercices.length];
        return sousTitre('MINUTE ' + (p.pas + 1) + ' / ' + p.reglage)
          + blocChrono()
          + gros(e, p.reps, 'reps puis récup')
          + (p.fait ? attente() : bouton('AwakGamesValider()', 'Minute réussie ✓'));
      }
    },

    // 🔻🔺 Séquence : suite de tours à volume imposé
    sequence: {
      exos: function (g, reglage) { return g.rounds ? reglage : 2; },
      idx: function (p) { return p.pas % p.exercices.length; },
      prepare: function (p) {
        if (p.jeu.rounds) { p.rounds = p.jeu.rounds.slice(); }
        else {                                   // pyramide : montée puis descente
          var r = [], sommet = p.reglage;
          for (var i = 2; i <= sommet; i += 2) r.push(i);
          for (var j = sommet - 2; j >= 2; j -= 2) r.push(j);
          p.rounds = r;
        }
      },
      total: function (p) { return p.rounds.length * p.exercices.length; },
      etape: function (p) {
        var nbEx = p.exercices.length;
        var tour = Math.floor(p.pas / nbEx), idx = p.pas % nbEx;
        return { nom: nomEx(p.exercices[idx]), valeur: p.rounds[tour], unite: 'reps' };
      },
      corps: function (p) {
        var nbEx = p.exercices.length;
        var tour = Math.floor(p.pas / nbEx), idx = p.pas % nbEx;
        var suite = p.rounds.map(function (r, i) {
          return '<span style="color:' + (i === tour ? '#60a8f0' : '#7c8aa0') + ';font-weight:' + (i === tour ? '900' : '700') + ';">' + r + '</span>';
        }).join('<span style="color:#334155;"> · </span>');
        return sousTitre('TOUR ' + (tour + 1) + ' / ' + p.rounds.length)
          + '<div style="font-size:0.9em;margin-bottom:12px;">' + suite + '</div>'
          + gros(p.exercices[idx], p.rounds[tour], 'reps')
          + bouton('AwakGamesValider()', 'Terminé ✓');
      }
    },

    // 📋 Chipper : liste à écouler
    liste: {
      exos: function (g, reglage) { return reglage; },
      idx: function (p) { return p.pas; },
      prepare: function () {},
      total: function (p) { return p.exercices.length; },
      etape: function (p) {
        return { nom: nomEx(p.exercices[p.pas]), valeur: 10 + p.pas * 2, unite: 'reps' };
      },
      corps: function (p) {
        return sousTitre('ÉTAPE ' + (p.pas + 1) + ' / ' + p.exercices.length)
          + gros(p.exercices[p.pas], 10 + p.pas * 2, 'reps')
          + bouton('AwakGamesValider()', 'Terminé ✓');
      }
    },

    // ÉGALISATEUR — duel équilibré : chacun ses reps selon son niveau
    handicap: {
      // 🐛 v1250 : départ ENSEMBLE, chacun ses répétitions, on désigne qui a fini
      // le premier. Avant, chaque tour terminé donnait un point au joueur dont
      // c'était le tour : le score finissait toujours à égalité.
      exos: function () { return 3; },
      idx: function (p) { return p.pas % p.exercices.length; },
      prepare: function (p) { p.duo = duoJoueurs(); p.scores = [0, 0]; p.base = 12; },
      total: function (p) { return p.reglage; },
      etape: function (p) {
        return { nom: nomEx(p.exercices[p.pas % p.exercices.length]),
                 valeur: Math.max(3, Math.round(p.base * p.duo[0].coef)), unite: 'reps' };
      },
      corps: function (p) {
        var e = p.exercices[p.pas % p.exercices.length];
        var tableau = p.duo.map(function (j, i) {
          var r = effortPour(e, Math.max(3, Math.round(p.base * j.coef)));
          return '<div style="flex:1;padding:9px;border-radius:11px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);">'
            + '<div style="font-size:0.74em;font-weight:800;color:#93c5fd;">' + tete(j.nom) + '</div>'
            + '<div style="font-size:1.2em;font-weight:900;color:#fff;">' + p.scores[i] + '</div>'
            + '<div style="font-size:0.62em;color:#94a3b8;">' + r.valeur + ' ' + esc(r.unite) + '</div></div>';
        }).join('');
        return '<div style="display:flex;gap:8px;margin-bottom:12px;">' + tableau + '</div>'
          + '<div style="font-size:0.66em;color:#93c5fd;background:rgba(96,168,240,0.08);border-radius:8px;padding:6px 9px;margin-bottom:12px;line-height:1.4;">Départ ensemble, chacun ses répétitions (ajustées au niveau). Le premier à finir gagne le tour.</div>'
          + sousTitre('TOUR ' + (p.pas + 1) + ' / ' + p.reglage)
          + gros(e, Math.max(3, Math.round(p.base * p.duo[0].coef)), 'reps pour ' + p.duo[0].nom)
          + boutonsGagnant(p, estTenue(e));
      }
    },

    // 🤝 RELAIS — un volume commun à écouler ensemble
    relais: {
      exos: function () { return 2; },
      idx: function (p) { return Math.floor(p.pas / 2) % p.exercices.length; },
      prepare: function (p) { p.duo = duoJoueurs(); p.parTour = 15; p.cumul = 0; },
      // v1568 : le volume commun avance des répétitions RÉELLES (adaptées au niveau)
      total: function (p) {
        if (p.cumul >= p.reglage) return p.pas;
        return p.pas + Math.max(1, Math.ceil((p.reglage - p.cumul) / Math.max(3, Math.round(p.parTour * (p.cMoy || 1)))));
      },
      etape: function (p) {
        return { nom: nomEx(p.exercices[Math.floor(p.pas / 2) % p.exercices.length]),
                 valeur: Math.min(p.parTour, p.reglage - p.cumul), unite: 'reps' };
      },
      corps: function (p) {
        var q = p.pas % 2, e = p.exercices[Math.floor(p.pas / 2) % p.exercices.length];
        var pct = Math.min(100, Math.round((p.cumul / p.reglage) * 100));
        return '<div style="background:rgba(255,255,255,0.04);border-radius:12px;padding:11px;margin-bottom:12px;">'
          +   '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;">'
          +     '<span style="font-size:1.3em;font-weight:900;color:#60a8f0;">' + p.cumul + '</span>'
          +     '<span style="font-size:0.74em;color:#94a3b8;">/ ' + p.reglage + ' reps ensemble</span></div>'
          +   '<div style="height:8px;background:rgba(255,255,255,0.07);border-radius:5px;overflow:hidden;">'
          +     '<div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#3b82f6,#1d5fa8);transition:width 0.3s;"></div></div>'
          + '</div>'
          + sousTitre('AU TOUR DE ' + esc(p.duo[q].nom).toUpperCase())
          + gros(e, Math.min(p.parTour, p.reglage - p.cumul), 'reps')
          + bouton('AwakGamesValider()', 'Passé au suivant ✓');
      },
      // Le dernier passage complète juste ce qui manque (avant : 210 / 200).
      apres: function (p) {
        var x = p.journal[p.journal.length - 1];
        var inc = (x && x.unite === 'reps') ? x.reps : p.parTour;
        p.cumul = Math.min(p.reglage, p.cumul + inc);
      }
    },

    // 🪞 MIROIR — même exercice, en même temps
    miroir: {
      exos: function () { return 4; },
      idx: function (p) { return p.pas % p.exercices.length; },
      prepare: function (p) { p.duo = duoJoueurs(); },
      total: function (p) { return p.reglage; },
      etape: function (p) { return { nom: nomEx(p.exercices[p.pas % p.exercices.length]), valeur: 12, unite: 'reps' }; },
      corps: function (p) {
        var e = p.exercices[p.pas % p.exercices.length];
        return '<div style="display:flex;gap:8px;margin-bottom:12px;">'
          + p.duo.map(function (j) {
              return '<div style="flex:1;padding:8px;border-radius:11px;background:rgba(96,168,240,0.12);border:1px solid rgba(96,168,240,0.3);">'
                + '<div style="font-size:0.76em;font-weight:800;color:#60a8f0;">' + tete(j.nom) + '</div></div>';
            }).join('')
          + '</div>'
          + sousTitre('TOUR ' + (p.pas + 1) + ' / ' + p.reglage + ' · ENSEMBLE')
          + gros(e, 12, 'reps chacun, en même temps')
          + bouton('AwakGamesValider()', 'Terminé tous les deux ✓');
      }
    },

    // 🧩 CHIPPER PARTAGÉ — la liste répartie entre les deux
    partage: {
      exos: function (g, reglage) { return reglage; },
      idx: function (p) { return p.pas; },
      prepare: function (p) { p.duo = duoJoueurs(); },
      total: function (p) { return p.exercices.length; },
      etape: function (p) { return { nom: nomEx(p.exercices[p.pas]), valeur: 12 + p.pas, unite: 'reps' }; },
      corps: function (p) {
        var q = p.pas % 2, e = p.exercices[p.pas];
        var restants = p.exercices.slice(p.pas + 1, p.pas + 4).map(function (x, i) {
          var pour = p.duo[(p.pas + 1 + i) % 2].nom;
          return '<div style="display:flex;justify-content:space-between;font-size:0.68em;color:#8391a7;padding:2px 0;">'
            + '<span>' + esc(nomEx(x)) + '</span><span>' + esc(pour) + '</span></div>';
        }).join('');
        return sousTitre('ÉTAPE ' + (p.pas + 1) + ' / ' + p.exercices.length + ' · POUR ' + esc(p.duo[q].nom).toUpperCase())
          + gros(e, 12 + p.pas, 'reps')
          + (restants ? encart('ENSUITE', restants) : '')
          + bouton('AwakGamesValider()', 'Terminé ✓');
      }
    },

    // 👑 ROI DE LA COLLINE — le gagnant choisit l'exercice suivant
    roi: {
      exos: function () { return 4; },
      idx: function (p) { return p.choix || 0; },
      prepare: function (p) { p.duo = duoJoueurs(); p.scores = [0, 0]; p.choix = 0; p.roi = null; },
      total: function (p) { return p.reglage; },
      etape: function (p) { return { nom: nomEx(p.exercices[p.choix || 0]), valeur: 12, unite: 'reps' }; },
      corps: function (p) {
        var e = p.exercices[p.choix || 0];
        // 🐛 v1250 : le gagnant CHOISIT vraiment l'exercice suivant (avant : tirage au hasard).
        if (p.aChoisir && p.roi !== null) {
          return sousTitre(esc(p.duo[p.roi].nom).toUpperCase() + ' CHOISIT LE PROCHAIN EXERCICE')
            + '<div style="display:flex;flex-direction:column;gap:8px;">'
            + p.exercices.map(function (x, k) {
                return '<button onclick="AwakGamesRoiChoix(' + k + ')" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;cursor:pointer;background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.3);color:#fde68a;font-weight:800;font-size:0.82em;text-align:left;">'
                  + pastilleImg(x, 32) + '<span style="min-width:0;">' + esc(nomEx(x)) + '</span></button>';
              }).join('')
            + '</div>';
        }
        var tableau = p.duo.map(function (j, i) {
          var estRoi = p.roi === i;
          return '<div style="flex:1;padding:9px;border-radius:11px;background:' + (estRoi ? 'rgba(251,191,36,0.15)' : 'rgba(255,255,255,0.03)')
            + ';border:1px solid ' + (estRoi ? 'rgba(251,191,36,0.45)' : 'rgba(255,255,255,0.08)') + ';">'
            + '<div style="font-size:0.74em;font-weight:800;color:' + (estRoi ? '#fbbf24' : '#94a3b8') + ';">' + (estRoi ? ic('couronne', 13, '#fbbf24') + ' ' : '') + tete(j.nom) + '</div>'
            + '<div style="font-size:1.2em;font-weight:900;color:#fff;">' + p.scores[i] + '</div></div>';
        }).join('');
        // Le critère dépend de la nature de l'exercice : course à la répétition,
        // ou tenue la plus longue s'il s'agit d'un isométrique.
        var tenue = estTenue(e);
        var regle = tenue
          ? 'Départ ensemble — celui qui <b>tient le plus longtemps</b> remporte le tour.'
          : 'Départ ensemble — le <b>premier à boucler ses répétitions</b> remporte le tour.';
        return '<div style="display:flex;gap:8px;margin-bottom:12px;">' + tableau + '</div>'
          + sousTitre('TOUR ' + (p.pas + 1) + ' / ' + p.reglage)
          + '<div style="font-size:0.7em;color:#fbbf24;background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.22);border-radius:9px;padding:7px 10px;margin-bottom:12px;line-height:1.4;">' + regle + '</div>'
          + gros(e, 12, tenue ? 'reps' : 'reps chacun')
          + boutonsGagnant(p, tenue, true);
      }
    },

    // 🧱 DUEL DE GAINAGE — l'un tient, l'autre enchaîne
    gainage: {
      // L'exercice de celui qui bouge change à chaque échange (avant : le même toute la partie).
      exos: function () { return 3; },
      idx: function (p) { return p.pas % p.exercices.length; },
      chrono: 40,
      prepare: function (p) { p.duo = duoJoueurs(); p.scores = [0, 0]; },
      total: function (p) { return p.reglage * 2; },
      etape: function (p) { return { nom: nomEx(p.exercices[p.pas % p.exercices.length]), valeur: 15, unite: 'reps' }; },
      corps: function (p) {
        var q = p.pas % 2;
        var tient = p.duo[q].nom, bouge = p.duo[1 - q].nom;
        return '<div style="display:flex;gap:8px;margin-bottom:12px;">'
          +   '<div style="flex:1;padding:9px;border-radius:11px;background:rgba(168,85,247,0.14);border:1px solid rgba(168,85,247,0.35);">'
          +     '<div style="font-size:0.58em;color:#c4b5fd;font-weight:800;letter-spacing:1px;">TIENT LA PLANCHE</div>'
          +     '<div style="font-size:0.88em;font-weight:900;color:#fff;">' + esc(tient) + '</div></div>'
          +   '<div style="flex:1;padding:9px;border-radius:11px;background:rgba(96,168,240,0.14);border:1px solid rgba(96,168,240,0.35);">'
          +     '<div style="font-size:0.58em;color:#60a8f0;font-weight:800;letter-spacing:1px;">ENCHAÎNE</div>'
          +     '<div style="font-size:0.88em;font-weight:900;color:#fff;">' + esc(bouge) + '</div></div>'
          + '</div>'
          + blocChrono()
          + gros(p.exercices[p.pas % p.exercices.length], 15, 'reps pendant que l\'autre tient')
          // v1566 : un vrai duel — la planche a-t-elle tenu jusqu'au bout ?
          + '<div style="font-size:0.68em;color:#94a3b8;margin-bottom:8px;">' + esc(tient) + ' a tenu la planche ?</div>'
          + '<div style="display:flex;gap:8px;">'
          +   '<button onclick="AwakGamesGainage(true)" style="flex:1;padding:13px 6px;border:none;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,#fbbf24,#d97706);color:#3b2606;font-weight:900;font-size:0.84em;">Tenue jusqu\'au bout</button>'
          +   '<button onclick="AwakGamesGainage(false)" style="flex:1;padding:13px 6px;border:none;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,#1d5fa8 0%,#60a8f0 100%);color:#fff;font-weight:900;font-size:0.84em;">Lâchée avant</button>'
          + '</div>';
      }
    },

    // 🔄⚔️ À deux : You go I go (chacun son tour, sans score) ; Duel (départ
    // ensemble, le premier fini gagne le tour).
    alternance: {
      exos: function () { return 3; },
      idx: function (p) { return p.jeu.course ? p.pas % p.exercices.length : Math.floor(p.pas / 2) % p.exercices.length; },
      prepare: function (p) {
        p.joueurs = nomsJoueurs();
        try { p.duo = duoJoueurs(); } catch (e) { _awkE(e); }   // v1568 : niveaux des deux joueurs
        if (p.jeu.course) p.scores = [0, 0];
      },
      total: function (p) { return p.reglage; },
      etape: function (p) {
        return { nom: nomEx(p.exercices[this.idx(p)]), valeur: 10, unite: 'reps' };
      },
      corps: function (p) {
        var e = p.exercices[this.idx(p)];
        if (p.jeu.course) {
          var tab = p.joueurs.map(function (n, i) {
            return '<div style="flex:1;padding:9px;border-radius:11px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);">'
              + '<div style="font-size:0.74em;font-weight:800;color:#93c5fd;">' + tete(n) + '</div>'
              + '<div style="font-size:1.2em;font-weight:900;color:#fff;">' + p.scores[i] + '</div></div>';
          }).join('');
          return '<div style="display:flex;gap:8px;margin-bottom:14px;">' + tab + '</div>'
            + sousTitre('TOUR ' + (p.pas + 1) + ' / ' + p.reglage)
            + gros(e, 10, 'reps chacun, départ ensemble')
            + boutonsGagnant(p, estTenue(e));
        }
        var qui = p.pas % 2;
        var tableau = p.joueurs.map(function (n, i) {
          var actif = i === qui;
          return '<div style="flex:1;padding:9px;border-radius:11px;background:' + (actif ? 'rgba(96,168,240,0.15)' : 'rgba(255,255,255,0.03)')
            + ';border:1px solid ' + (actif ? 'rgba(96,168,240,0.45)' : 'rgba(255,255,255,0.08)') + ';">'
            + '<div style="font-size:0.74em;font-weight:800;color:' + (actif ? '#93c5fd' : '#94a3b8') + ';">' + tete(n) + '</div>'
            + '<div style="font-size:0.62em;color:#94a3b8;margin-top:2px;">' + (actif ? 'travaille' : 'récupère') + '</div></div>';
        }).join('');
        return '<div style="display:flex;gap:8px;margin-bottom:14px;">' + tableau + '</div>'
          + sousTitre('TOUR ' + (p.pas + 1) + ' / ' + p.reglage + ' · ' + esc(p.joueurs[qui]).toUpperCase())
          + gros(e, 10, 'reps')
          + bouton('AwakGamesValider()', 'Tour terminé ✓');
      }
    }
  };

  // ── PETITS ASSEMBLAGES D'AFFICHAGE ─────────────────────────────────
  function melange(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  }
  // Jeux à la minute : une fois la tâche faite, le reste de la minute est la récup.
  function attente() {
    return '<div style="padding:14px;border-radius:12px;background:rgba(96,168,240,0.10);border:1px solid rgba(96,168,240,0.3);color:#93c5fd;font-weight:800;font-size:0.86em;">'
      + 'Récup — la minute suivante démarre à 0:00</div>';
  }
  // « Qui a gagné ce tour ? » — un bouton par joueur (jeux à deux en duel).
  function boutonsGagnant(p, tenue, or) {
    var noms = p.duo ? p.duo.map(function (j) { return j.nom; }) : (p.joueurs || ['Joueur 1', 'Joueur 2']);
    return '<div style="font-size:0.68em;color:#94a3b8;margin-bottom:8px;">' + (tenue ? 'Qui a tenu le plus longtemps ?' : 'Qui a fini le premier ?') + '</div>'
      + '<div style="display:flex;gap:8px;">'
      + noms.map(function (n, i) {
          return '<button onclick="AwakGamesGagne(' + i + ')" style="flex:1;min-width:0;padding:13px 6px;border:none;border-radius:12px;cursor:pointer;'
            + (or ? 'background:linear-gradient(135deg,#fbbf24,#d97706);color:#3b2606;' : 'background:linear-gradient(135deg,#1d5fa8 0%,#60a8f0 100%);color:#fff;')
            + 'font-weight:900;font-size:0.84em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;justify-content:center;">' + tete(n, 26) + '</button>';
        }).join('')
      + '</div>';
  }
  // v1350 : la PHOTO DE PROFIL à côté du nom dans les jeux à deux. Les joueurs
  // sont connus par leur nom : on retrouve le profil correspondant (invité → rien).
  function avatarDe(nom, taille) {
    try {
      if (typeof window.renderAvatar !== 'function' || typeof window.getAllProfiles !== 'function') return '';
      var ps = window.getAllProfiles() || [], pr = null;
      for (var i = 0; i < ps.length; i++) if (ps[i] && ps[i].name === nom) { pr = ps[i]; break; }
      if (!pr && (nom === 'Moi') && typeof window.getCurrentProfile === 'function') pr = window.getCurrentProfile();
      return pr ? window.renderAvatar(pr.avatar, taille || 30) : '';
    } catch (e) { return ''; }
  }
  function tete(nom, taille) {
    var av = avatarDe(nom, taille);
    return '<span style="display:flex;align-items:center;gap:7px;min-width:0;">'
      + (av ? '<span style="flex-shrink:0;display:inline-flex;">' + av + '</span>' : '')
      + '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(nom) + '</span></span>';
  }
  function sousTitre(t) {
    return '<div style="font-size:0.62em;color:#94a3b8;font-weight:800;letter-spacing:1.5px;margin-bottom:5px;">' + t + '</div>';
  }
  // Source de l'image d'un exercice (mapping partagé avec le reste de l'app).
  function srcImage(ex) {
    if (!ex || !window.EXERCISE_IMAGES) return null;
    var M = window.EXERCISE_IMAGES;
    var base = ex._baseName || ex.name;
    return M[base] || M[ex.name] || null;
  }

  // Vignette d'illustration ; renvoie '' si l'exercice n'a pas d'image.
  function visuel(ex, hauteur) {
    var src = srcImage(ex);
    if (!src) return '';
    var h = hauteur || 140;
    // Les images d'exercices sont carrées ou verticales, alors que le cadre est
    // large : un recadrage « cover » n'en montrerait qu'une bande. On affiche
    // donc l'image ENTIÈRE (contain), centrée sur un fond sombre.
    // buildLazyImg applique déjà width/height:100% + object-fit:contain :
    // on ne lui impose rien de plus, sous peine de casser le dimensionnement.
    var img = (typeof window.buildLazyImg === 'function')
      ? window.buildLazyImg(src, ex.name)
      : '<img src="' + esc(src) + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:contain;display:block;"/>';
    // Hauteur pilotée par CSS (classe .awak-jeu-img) : grande sur un écran
    // normal, réduite sur les petits téléphones pour que le bouton d'action
    // reste visible sans défilement.
    // v1897 : image 2:1 (début | fin) → cadre à sa forme exacte, sans bandes vides
    var large = window.awakImg21 && window.awakImg21(src);
    return '<div class="awak-jeu-img' + (large ? ' awak-jeu-img21' : '') + '" style="width:100%;border-radius:14px;overflow:hidden;margin-bottom:12px;background:#0a0e18;'
      + (hauteur ? 'height:' + hauteur + 'px;' : '') + '">' + img + '</div>';
  }

  // Petite vignette carrée pour les listes de correspondances.
  function pastilleImg(ex, taille) {
    var src = srcImage(ex);
    var t = taille || 30;
    if (!src) return '<div style="width:' + t + 'px;height:' + t + 'px;border-radius:7px;background:rgba(255,255,255,0.06);flex-shrink:0;"></div>';
    return '<div style="width:' + t + 'px;height:' + t + 'px;border-radius:7px;overflow:hidden;flex-shrink:0;background:#0a0e18;">'
      + '<img src="' + esc(src) + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;"/></div>';
  }

  // v1568 : répétitions adaptées au niveau / à l'âge de celui qui fait l'étape
  // (coefNiveau : 1 avancé, 0,75 intermédiaire, 0,55 débutant, moins pour un enfant
  // ou 65 ans et plus). Les durées de tenue ne changent pas. Jamais sous 3 (sauf si
  // la consigne est déjà plus basse, ex. Death by minute 1).
  function ech(n, c) {
    if (!(c > 0) || c >= 1 || !(n > 0)) return n;
    return Math.max(Math.min(n, 3), Math.round(n * c));
  }
  function coefJoueur(i) { return (partie && partie.coefs && partie.coefs[i]) || 1; }
  function tourAlterne(p) {
    var mec = p.jeu.mecanique;
    return mec === 'relais' || mec === 'partage' || mec === 'gainage' || (mec === 'alternance' && !p.jeu.course);
  }
  function quiFait(p) { return (p.jeu.duo && tourAlterne(p) && !moiCourant(p)) ? 1 : 0; }
  function gros(ex, val, unite) {
    var nom = typeof ex === 'string' ? ex : nomEx(ex);
    var img = typeof ex === 'string' ? '' : visuel(ex);
    var autreLigne = '';
    if (partie && !partie.fini && partie.jeu.mecanique !== 'handicap' && typeof ex !== 'string'
        && !(estTenue(ex) || estDuree(ex)) && /rep/i.test(unite || '')) {
      var base = val;
      val = ech(base, coefJoueur(quiFait(partie)));
      // Jeux à deux simultanés : chacun ses répétitions
      if (partie.jeu.duo && !tourAlterne(partie) && partie.duo && partie.duo[1]) {
        var v2 = ech(base, coefJoueur(1));
        if (v2 !== val) unite = (unite || '').replace(/\s*chacun,?/, '');
        if (v2 !== val) autreLigne = '<div style="font-size:0.74em;color:#c4b5fd;margin:-10px 0 14px;">' + esc(partie.duo[0].nom) + ' : ' + val + ' · ' + esc(partie.duo[1].nom) + ' : ' + v2 + '</div>';
      }
    }
    // Un exercice à tenir s'exprime en secondes : on adapte valeur ET libellé.
    if (typeof ex !== 'string' && (estTenue(ex) || estDuree(ex)) && /rep/i.test(unite || '')) {
      var ef = effortPour(ex, val);
      val = ef.valeur;
      unite = (unite || '').replace(/^\s*reps?/i, ef.unite).replace(/reps/i, ef.unite);
      if (!/seconde/i.test(unite)) unite = ef.unite;
    }
    // v1899 : exercice en secondes → bouton qui lance le minuteur de l'exercice
    var enSec = /seconde/i.test(unite || '') && +val > 0;
    return img
      + '<div style="font-size:1.05em;font-weight:900;color:#fff;margin-bottom:3px;">' + esc(nom) + '</div>'
      + '<div id="awakTenirVal" style="font-size:2.2em;font-weight:900;color:#60a8f0;line-height:1;">' + val + '</div>'
      + '<div style="font-size:0.75em;color:#94a3b8;margin-bottom:' + (enSec ? '10' : '16') + 'px;">' + esc(unite)
      + (typeof ex !== 'string' && estUnilat(ex) ? ' <b style="color:#93c5fd;">par côté</b>' : '') + '</div>'
      + (enSec ? '<button id="awakTenirBtn" type="button" onclick="AwakGamesTenir(' + (+val) + ')" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:0;margin:0 auto 16px;padding:10px 20px;border-radius:99px;cursor:pointer;font-family:inherit;font-weight:900;font-size:0.86em;'
          + 'background:rgba(96,168,240,0.14);color:#bfdbfe;border:1.5px solid rgba(96,168,240,0.55);">' + ic('chrono', 17, '#93c5fd') + 'Lancer le minuteur</button>' : '')
      + autreLigne;
  }
  // Minuteur d'un exercice à tenir (indépendant du chrono du jeu)
  var tenir = null;
  window.AwakGamesTenir = function (sec) {
    if (tenir) { clearInterval(tenir.t); tenir = null; }
    var v = document.getElementById('awakTenirVal'), b = document.getElementById('awakTenirBtn');
    if (!v || !b) return;
    var fin = Date.now() + sec * 1000;
    b.disabled = true; b.style.opacity = '0.6'; b.textContent = 'En cours…';
    var bip = function (f) { try { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; var c = new A(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = 0.12; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.15); } catch (e) { _awkE(e); } };
    tenir = { t: setInterval(function () {
      var vv = document.getElementById('awakTenirVal'), bb = document.getElementById('awakTenirBtn');
      if (!vv || vv !== v) { clearInterval(tenir.t); tenir = null; return; }   // l'écran a changé
      var r = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
      if (+vv.textContent !== r && r > 0 && r <= 3) bip(660);
      vv.textContent = r; vv.style.color = r <= 3 ? '#fbbf24' : '#60a8f0';
      if (r <= 0) {
        clearInterval(tenir.t); tenir = null; bip(990);
        try { if (navigator.vibrate) navigator.vibrate([150, 70, 150]); } catch (e) { _awkE(e); }
        vv.textContent = 'Terminé'; vv.style.color = '#fde68a';
        if (bb) { bb.disabled = false; bb.style.opacity = '1'; bb.innerHTML = ic('chrono', 17, '#93c5fd') + 'Relancer (' + sec + ' s)'; }
      }
    }, 200) };
  };
  function bouton(fn, txt, cyan) {
    var fond = cyan ? 'linear-gradient(135deg,#1d5fa8 0%,#60a8f0 100%);color:#032027' : 'linear-gradient(135deg,#1d5fa8 0%,#60a8f0 100%);color:#fff';
    return '<button onclick="' + fn + '" style="width:100%;padding:15px;border:none;border-radius:12px;cursor:pointer;background:' + fond + ';font-weight:900;font-size:0.95em;">' + txt + '</button>';
  }
  function encart(titre, contenu) {
    return '<div style="background:rgba(255,255,255,0.04);border-radius:14px;padding:13px 15px;margin-bottom:16px;text-align:left;">'
      + '<div style="font-size:0.6em;color:#94a3b8;font-weight:800;letter-spacing:1px;margin-bottom:7px;">' + titre + '</div>' + contenu + '</div>';
  }
  // Le joueur 1 est TOUJOURS le profil actif — jamais le premier du registre.
  // Le joueur 2 vient, par ordre de préférence : des participants choisis pour
  // la séance de groupe, puis d'un proche lié dans l'onglet Famille, puis d'un
  // autre profil de l'appareil.
  // v1566 : partenaire CHOISI dans la fenêtre d'ouverture (profil de l'appareil ou invité).
  // Avant : 1er autre profil pris d'office, nom et niveau parfois de deux personnes.
  var partenaireChoisi = null;
  function nomsJoueurs() {
    var moi = 'Moi', partenaire = 'Partenaire';
    var monId = null;

    try {
      if (typeof window.getCurrentProfileId === 'function') monId = window.getCurrentProfileId();
      if (typeof window.getCurrentProfile === 'function') {
        var p = window.getCurrentProfile();
        if (p && p.name) moi = p.name;
      }
    } catch (e) { _awkE(e); }
    if (partenaireChoisi && partenaireChoisi.nom) return [moi, partenaireChoisi.nom];

    // 1) Participants explicitement choisis pour la séance de groupe
    try {
      if (window.AwakGroup && typeof window.AwakGroup.getParticipants === 'function') {
        var parts = window.AwakGroup.getParticipants() || [];
        var autre = null;
        for (var i = 0; i < parts.length; i++) {
          if (parts[i] && parts[i].id !== monId && parts[i].name) { autre = parts[i].name; break; }
        }
        if (autre) return [moi, autre];
      }
    } catch (e) { _awkE(e); }

    // 2) Un proche lié dans l'onglet Famille
    try {
      if (window.AwakFamily && typeof window.AwakFamily.myRelations === 'function') {
        var rels = window.AwakFamily.myRelations() || [];
        for (var j = 0; j < rels.length; j++) {
          var m = rels[j] && rels[j].member;
          if (m && m.id !== monId && m.name) return [moi, m.name];
        }
      }
    } catch (e) { _awkE(e); }

    // 3) Un autre profil de l'appareil
    try {
      if (typeof window.getAllProfiles === 'function') {
        var ps = window.getAllProfiles() || [];
        for (var k = 0; k < ps.length; k++) {
          if (ps[k] && ps[k].id !== monId && ps[k].name) return [moi, ps[k].name];
        }
      }
    } catch (e) { _awkE(e); }

    return [moi, partenaire];
  }

  // ── COMBIEN D'EXERCICES SELON LE NIVEAU ────────────────────────────
  var NIVEAUX = [
    { id: 'beginner',     nom: 'Débutant' },
    { id: 'intermediate', nom: 'Intermédiaire' },
    { id: 'advanced',     nom: 'Avancé' }
  ];
  function compteParNiveau() {
    var actuel = 'intermediate';
    try { actuel = (typeof window.getUserProfile === 'function' && (window.getUserProfile() || {}).level) || 'intermediate'; }
    catch (e) { _awkE(e); }
    var i = 0;
    NIVEAUX.forEach(function (n, k) { if (n.id === actuel) i = k; });
    if (i >= NIVEAUX.length - 1) return null;          // déjà au palier le plus large
    var maintenant = pool(null, NIVEAUX[i].id).length;
    var apres      = pool(null, NIVEAUX[i + 1].id).length;
    if (apres - maintenant < 5) return null;           // gain négligeable : on se tait
    return { nomActuel: NIVEAUX[i].nom, nomSuivant: NIVEAUX[i + 1].nom,
             actuel: maintenant, gain: apres - maintenant };
  }

  // ── RECORDS PERSONNELS ─────────────────────────────────────────────
  function cleRecords() {
    var id = null;
    try { id = (typeof window.getCurrentProfileId === 'function') ? window.getCurrentProfileId() : null; } catch (e) { _awkE(e); }
    return id ? ('awakGameRecords_' + id) : 'awakGameRecords';
  }
  function records() {
    try { return JSON.parse(localStorage.getItem(cleRecords()) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function majRecord(gameId, valeur) {
    var r = records();
    var ancien = r[gameId] || 0;
    if (valeur > ancien) {
      r[gameId] = valeur;
      try { localStorage.setItem(cleRecords(), JSON.stringify(r)); } catch (e) { _awkE(e); }
      return true;
    }
    return false;
  }

  // ── CHRONOMÈTRE (jeux à la minute) ─────────────────────────────────
  // 🐛 v1250 : le décompte se calcule sur l'HEURE de fin (un téléphone en
  // veille ralentit setInterval), et il n'est plus relancé quand l'écran se
  // redessine (« Changer d'exercice », validation) : la minute continue.
  var chrono = null;
  function arreterChrono() {
    if (chrono && chrono.timer) clearInterval(chrono.timer);
    chrono = null;
  }
  function lancerChrono(secondes, cle, surFin) {
    if (chrono && chrono.cle === cle) { majAffichageChrono(); return; }
    arreterChrono();
    chrono = { fin: Date.now() + secondes * 1000, restant: secondes, timer: null, cle: cle };
    majAffichageChrono();
    chrono.timer = setInterval(function () {
      if (!chrono) return;
      chrono.restant = Math.max(0, Math.ceil((chrono.fin - Date.now()) / 1000));
      majAffichageChrono();
      if (chrono.restant <= 0) {
        arreterChrono();
        try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) { _awkE(e); }
        var el = document.getElementById('awakChrono');
        if (el) { el.textContent = 'Temps !'; el.style.color = '#f87171'; }
        if (typeof surFin === 'function') surFin();
      }
    }, 250);
  }
  function majAffichageChrono() {
    var el = document.getElementById('awakChrono');
    if (!el || !chrono) return;
    var m = Math.floor(chrono.restant / 60), s = chrono.restant % 60;
    el.textContent = m + ':' + (s < 10 ? '0' : '') + s;
    el.style.color = chrono.restant <= 10 ? '#fbbf24' : '#60a8f0';
  }
  function blocChrono() {
    return '<div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.10);border-radius:12px;padding:9px;margin-bottom:14px;">'
      + '<div style="font-size:0.56em;color:#8391a7;font-weight:800;letter-spacing:1.5px;">TEMPS RESTANT</div>'
      + '<div id="awakChrono" style="font-size:1.7em;font-weight:900;color:#60a8f0;line-height:1.1;">1:00</div></div>';
  }

  // ── PROFILS DES DEUX JOUEURS (avec coefficient d'effort) ───────────
  // L'Égalisateur adapte les répétitions au niveau de chacun : un débutant de
  // 10 ans et un adulte entraîné peuvent alors réellement se disputer la
  // victoire. Coefficient plus bas = moins de répétitions demandées.
  function coefNiveau(niveau, categorieAge) {
    var c = niveau === 'advanced' ? 1 : niveau === 'intermediate' ? 0.75 : 0.55;
    if (categorieAge === 'enfant' || categorieAge === 'child') c *= 0.6;
    else if (categorieAge === 'senior') c *= 0.7;
    return Math.max(0.35, Math.round(c * 100) / 100);
  }
  function infosJoueur(profileId, nomRepli) {
    var nom = nomRepli || 'Joueur', niveau = 'beginner', age = null;
    try {
      if (profileId && typeof window.getProfileData === 'function') {
        var raw = window.getProfileData(profileId, 'userProfile');
        if (raw) {
          var up = JSON.parse(raw);
          if (up && up.level) niveau = up.level;
          if (up && up.name) nom = up.name;
        }
      }
      if (profileId && window.AwakYouth && typeof window.AwakYouth.ageCategoryOf === 'function') {
        age = window.AwakYouth.ageCategoryOf(profileId);
      }
    } catch (e) { _awkE(e); }
    return { id: profileId, nom: nomRepli || nom, coef: coefNiveau(niveau, age) };
  }
  // Renvoie [{id, nom, coef}, {id, nom, coef}] — le profil ACTIF en premier.
  function duoJoueurs() {
    var monId = null;
    try { if (typeof window.getCurrentProfileId === 'function') monId = window.getCurrentProfileId(); } catch (e) { _awkE(e); }
    var noms = nomsJoueurs();
    if (partenaireChoisi && partenaireChoisi.invite) return [infosJoueur(monId, noms[0]), { id: null, nom: partenaireChoisi.nom, coef: coefNiveau(partenaireChoisi.niveau || 'beginner', partenaireChoisi.age) }];
    if (partenaireChoisi) return [infosJoueur(monId, noms[0]), infosJoueur(partenaireChoisi.id || null, partenaireChoisi.nom)];
    var autreId = null;
    try {
      if (window.AwakGroup && typeof window.AwakGroup.getParticipants === 'function') {
        var parts = window.AwakGroup.getParticipants() || [];
        for (var i = 0; i < parts.length; i++) if (parts[i] && parts[i].id !== monId) { autreId = parts[i].id; break; }
      }
      if (!autreId && typeof window.getAllProfiles === 'function') {
        var ps = window.getAllProfiles() || [];
        for (var k = 0; k < ps.length; k++) if (ps[k] && ps[k].id !== monId) { autreId = ps[k].id; break; }
      }
    } catch (e) { _awkE(e); }
    return [infosJoueur(monId, noms[0]), infosJoueur(autreId, noms[1])];
  }

  // ── DÉROULEMENT D'UNE PARTIE ───────────────────────────────────────
  var partie = null;

  function demarrer(gameId, reglage) {
    var g = GAMES[gameId];
    if (!g) return;
    if (g.mecanique === 'grille') return ouvrirBingo();

    var m = MECANIQUES[g.mecanique];
    if (!m) return;
    reglage = reglage || g.defaut;

    var nb = m.exos(g, reglage);
    // Pour un jeu à deux, on identifie les participants AVANT de constituer le
    // pool, afin que les protections (âge, niveau) couvrent les deux joueurs.
    var _ids = null;
    if (g.duo) {
      try { _ids = duoJoueurs().map(function (j) { return j.id; }); } catch (e) { _ids = null; }
    }
    // Jeux à deux où les deux bougent EN MÊME TEMPS, et Death by (rapide).
    var _opts = {
      simultane: ['handicap', 'miroir', 'roi'].indexOf(g.mecanique) >= 0 || (g.mecanique === 'alternance' && !!g.course),
      rapide: g.mecanique === 'minute',
      invite: (g.duo && partenaireChoisi && partenaireChoisi.invite) ? { niveau: partenaireChoisi.niveau || 'beginner', age: partenaireChoisi.age || null } : null
    };
    var ex = pool(nb, null, _ids, _opts);
    if (!ex.length) {
      if (typeof window.showToast === 'function') window.showToast('Aucun exercice disponible avec tes réglages actuels', 'warning', 3000);
      return;
    }
    // XP : une partie a son propre plafond « par séance » (sinon elle partageait
    // celui de la dernière vraie séance). Le plafond du jour reste actif.
    try { if (typeof window.rpgResetWorkoutXpTracker === 'function') window.rpgResetWorkoutXpTracker(); } catch (e) { _awkE(e); }
    partie = { id: gameId, jeu: g, meca: m, reglage: reglage, exercices: ex, poolOpts: _opts, ids: _ids,
               debut: Date.now(), pas: 0, fini: false, journal: [] };
    m.prepare(partie);
    // v1568 : coefficients des joueurs (répétitions adaptées)
    try {
      partie.coefs = partie.duo ? [partie.duo[0].coef, partie.duo[1].coef] : [infosJoueur(monIdJeu(), '').coef, 1];
      if (partie.duo) partie.cMoy = (partie.duo[0].coef + partie.duo[1].coef) / 2;
    } catch (e) { partie.coefs = [1, 1]; }
    // Normalisation : les mécaniques à deux stockent leurs joueurs soit dans
    // `joueurs` (noms), soit dans `duo` (objets). L'écran de fin n'en connaît
    // qu'une — on dérive l'autre ici plutôt que dans chaque mécanique.
    if (!partie.joueurs && partie.duo) {
      partie.joueurs = partie.duo.map(function (j) { return j.nom; });
    }
    afficher();
  }

  window.AwakGamesTirer = function () {
    if (!partie) return;
    if (partie.jeu.mecanique === 'tirage') {
      if (partie.pas >= partie.paquet.length) return;
      partie.carte = partie.paquet[partie.pas];
    } else if (partie.jeu.mecanique === 'des') {
      partie.lance = { a: 1 + Math.floor(Math.random() * 6), b: 1 + Math.floor(Math.random() * 6) };
    }
    afficher();
  };

  // Fin de la minute (jeux continus) : on passe à la suivante si la tâche est
  // faite ; Death by s'arrête à la première minute ratée (c'est la règle).
  function finMinute() {
    if (!partie || partie.fini) return;
    if (!partie.fait && partie.meca.echecFin) return terminer();
    partie.fait = false;
    partie.pas++;
    if (partie.pas >= partie.meca.total(partie)) return terminer();
    afficher();
  }

  window.AwakGamesValider = function () {
    if (!partie) return;
    if (partie.meca.continu) {
      if (partie.fait) return;
      var e0 = partie.meca.etape(partie);
      var x0 = partie.exercices[partie.meca.idx(partie)];
      var f0 = x0 ? effortPour(x0, e0.valeur) : { valeur: e0.valeur, unite: 'reps' };
      var b0 = f0.valeur;
      if (f0.unite === 'reps' && partie.jeu.mecanique !== 'handicap') f0.valeur = ech(b0, coefJoueur(quiFait(partie)));   // v1568
      partie.journal.push({ nom: e0.nom, reps: f0.valeur, base: b0, unite: f0.unite, moi: moiCourant(partie) });
      crediterXP(partie.journal[partie.journal.length - 1]);
      partie.fait = true;
      // Dernière minute faite : inutile d'attendre la fin du chrono.
      if (partie.pas + 1 >= partie.meca.total(partie)) { partie.pas++; return terminer(); }
      return afficher();
    }
    var et = partie.meca.etape(partie);
    if (et) {
      // Le récapitulatif doit refléter l'effort réel : secondes pour une tenue.
      var exCourant = (partie.meca.idx && partie.exercices) ? partie.exercices[partie.meca.idx(partie)] : null;
      var ef = exCourant ? effortPour(exCourant, et.valeur) : { valeur: et.valeur, unite: 'reps' };
      var bef = ef.valeur;
      if (ef.unite === 'reps' && partie.jeu.mecanique !== 'handicap') ef.valeur = ech(bef, coefJoueur(quiFait(partie)));   // v1568
      partie.journal.push({ nom: et.nom, reps: ef.valeur, base: bef, unite: ef.unite, moi: moiCourant(partie) });
      crediterXP(partie.journal[partie.journal.length - 1]);
    }
    partie.carte = null; partie.lance = null;
    partie.pas++;
    if (partie.meca.apres) partie.meca.apres(partie);
    if (partie.pas >= partie.meca.total(partie)) return terminer();
    afficher();
  };

  // Remplace l'exercice courant par un autre du pool (même filtres).
  window.AwakGamesEchanger = function () {
    if (!partie || !partie.meca.idx) return;
    var i = partie.meca.idx(partie);
    if (i < 0) return;
    var dejaLa = partie.exercices.map(function (e) { return e && e.name; });
    var candidats = pool(null, null, partie.ids, partie.poolOpts).filter(function (e) { return dejaLa.indexOf(e.name) === -1; });
    if (!candidats.length) return;
    partie.exercices[i] = candidats[0];
    afficher();
    if (typeof window.showToast === 'function') window.showToast('Exercice remplacé', 'info', 1600);
  };

  // 👑 Roi de la colline : le vainqueur du tour choisit l'exercice suivant.
  // Un tour gagné (Duel, Égalisateur, Roi de la colline).
  window.AwakGamesGagne = function (i) {
    if (!partie || !partie.scores || partie.fini) return;
    partie.scores[i]++;
    var roi = partie.jeu.mecanique === 'roi';
    if (roi) partie.roi = i;
    window.AwakGamesValider();
    if (roi && partie && !partie.fini) { partie.aChoisir = true; afficher(); }
  };
  window.AwakGamesRoiGagnant = window.AwakGamesGagne;
  // v1566 : Duel de gainage. Point à celui qui tient s'il tient jusqu'au bout, sinon
  // à celui qui enchaîne. Les secondes de planche du profil actif sont créditées.
  window.AwakGamesGainage = function (tenue) {
    if (!partie || partie.fini || partie.jeu.mecanique !== 'gainage') return;
    var q = partie.pas % 2;
    if (partie.scores) partie.scores[tenue ? q : 1 - q]++;
    var duree = partie.meca.chrono || 40;
    var sec = tenue ? duree : Math.max(5, duree - ((chrono && chrono.restant) || 0));
    var x = { nom: 'Planche (tenue)', reps: sec, unite: 'secondes à tenir', moi: q === 0 };
    partie.journal.push(x);
    crediterXP(x);
    window.AwakGamesValider();
  };
  window.AwakGamesRoiChoix = function (k) {
    if (!partie || !partie.aChoisir) return;
    partie.choix = k; partie.aChoisir = false;
    afficher();
  };

  window.AwakGamesAbandonner = function () {
    if (!partie) return;
    if (partie.journal.length) { partie.arrete = true; return terminer(); }
    fermer();
  };

  // ── 🎁 RÉCOMPENSES (v1253) ──────────────────────────────────────────
  // Est-ce le profil actif (joueur 1) qui fait l'étape en cours ? Dans les jeux
  // à tour de rôle, seuls SES tours lui rapportent de l'XP.
  function moiCourant(p) {
    var q = p.pas % 2, mec = p.jeu.mecanique;
    if (mec === 'relais' || mec === 'partage') return q === 0;
    if (mec === 'alternance' && !p.jeu.course) return q === 0;
    if (mec === 'gainage') return q === 1;      // q = celui qui tient ; l'autre enchaîne
    return true;
  }
  // XP comme une série de séance (mêmes plafonds, mêmes muscles crédités).
  function crediterXP(x) {
    if (!x || !x.moi || typeof window.rpgGainXP !== 'function') return;
    try {
      var sec = x.unite && /seconde/i.test(x.unite);
      window.rpgGainXP(x.nom, sec ? 0 : (x.reps || 0), 0, sec ? (x.reps || 0) : 0);
    } catch (e) { _awkE(e); }
  }

  // 📒 CARNET : parties par jeu, et bilan en duo contre chaque partenaire.
  function cleCarnet() {
    var id = null;
    try { id = (typeof window.getCurrentProfileId === 'function') ? window.getCurrentProfileId() : null; } catch (e) { _awkE(e); }
    return id ? ('awakGameCarnet_' + id) : 'awakGameCarnet';
  }
  function carnet() {
    try { return JSON.parse(localStorage.getItem(cleCarnet()) || '{}') || {}; } catch (e) { return {}; }
  }
  function partiesTotal(c) {
    c = c || carnet();
    return Object.keys(c).reduce(function (s, k) { return s + ((c[k] && c[k].parties) || 0); }, 0);
  }
  function noterPartie(p) {
    var c = carnet(), e = c[p.id] = c[p.id] || { parties: 0, duo: {} };
    e.parties++;
    e.derniere = new Date().toISOString();
    if (p.scores && p.joueurs && p.joueurs[1]) {
      var adv = p.joueurs[1], d = e.duo[adv] = e.duo[adv] || { v: 0, d: 0, n: 0 };
      if (p.scores[0] > p.scores[1]) d.v++; else if (p.scores[0] < p.scores[1]) d.d++; else d.n++;
      p.bilanDuo = { adv: adv, v: d.v, d: d.d, n: d.n };
    }
    try { localStorage.setItem(cleCarnet(), JSON.stringify(c)); } catch (e) { _awkE(e); }
    // ⭐ Paliers de parties (tous jeux confondus) : 1 étoile chacun.
    var tot = partiesTotal(c);
    [10, 25, 50, 100].forEach(function (palier) {
      if (tot >= palier && typeof window.awakEtoileGagner === 'function') {
        window.awakEtoileGagner('jeux:' + palier, palier + ' parties de jeux');
      }
    });
  }
  function resumeCarnet(id) {
    var e = carnet()[id];
    if (!e || !e.parties) return '';
    var t = e.parties + ' partie' + (e.parties > 1 ? 's' : '');
    var advs = Object.keys(e.duo || {});
    if (advs.length) {
      var a = advs[0], d = e.duo[a];
      t += ' · ' + d.v + ' V – ' + d.d + ' D';
    }
    return t;
  }

  function terminer() {
    if (!partie || partie.fini) return;
    partie.fini = true;
    arreterChrono();
    // Record : seulement pour Death by (minutes tenues). Pour les autres jeux,
    // le nombre d'étapes dépend du réglage choisi — « Nouveau record : 32
    // étapes » s'affichait à chaque partie plus longue que la précédente.
    partie.score = partie.pas;
    partie.record = (partie.id === 'deathby') ? majRecord(partie.id, partie.pas) : false;
    // v1566 : arrêtée avant la moitié → répétitions gardées, mais ni victoire, ni
    // partie au carnet, ni étoile, ni badge (Death by : lâcher EST la fin normale).
    var _tot = 0; try { _tot = partie.meca.total(partie); } catch (e) { _awkE(e); }
    partie.comptee = !partie.arrete || partie.id === 'deathby' || partie.pas >= Math.ceil(_tot / 2);
    if (partie.journal.length && partie.comptee) { try { noterPartie(partie); } catch (e) { _awkE(e); } }
    try { bingoAuto(); } catch (e) { _awkE(e); }

    // 🏅 Badge « À deux c'est mieux » — seuls les jeux marqués duo comptent.
    // On se fie au drapeau du JEU (partie.jeu.duo), pas au nombre de joueurs
    // saisi : c'est la seule donnée fiable ici.
    try {
      if (partie.comptee && partie.jeu && partie.jeu.duo && typeof window.AwakFamBadgeInc === 'function') {
        window.AwakFamBadgeInc('seancesDuo', 1);
      }
    } catch (e) { _awkE(e); }
    var minutes = Math.max(1, Math.round((Date.now() - partie.debut) / 60000));
    // Les tenues et déplacements sont en secondes : ils ne comptent pas comme répétitions.
    var totalReps = partie.journal.reduce(function (s, x) { return s + ((x.unite && /seconde/i.test(x.unite)) || !x.moi ? 0 : (x.reps || 0)); }, 0);   // v1566 : les tiennes
    partie.totalDeux = partie.journal.reduce(function (s, x) { return s + ((x.unite && /seconde/i.test(x.unite)) ? 0 : (x.reps || 0)); }, 0);
    var _vide = !partie.journal.length;   // v1909 : arrêtée avant le 1er exercice → pas de séance enregistrée
    try {
      if (!_vide && typeof window.saveWorkoutToHistory === 'function') {
        // Répétitions du profil actif par exercice (completedSets) : le Bingo
        // (100 répétitions, 50 squats…) et les stats voient ce qui a été fait.
        var noms = {};
        partie.journal.forEach(function (x) {
          if (!x.moi) return;   // v1567 : seulement ce que TU as fait (avant : exercices du partenaire à 0 série)
          var e = noms[x.nom] = noms[x.nom] || { name: x.nom, completedSets: [] };
          if (x.moi && !(x.unite && /seconde/i.test(x.unite))) e.completedSets.push({ reps: x.reps, weight: 0 });
          else if (x.moi) e.completedSets.push({ reps: 0, weight: 0, duration: x.reps });   // v1566 : tenues (secondes)
        });
        window.saveWorkoutToHistory({
          name: partie.jeu.name,
          _jeu: partie.id,
          exercises: Object.keys(noms).map(function (n) { return noms[n]; }),
          muscles: []
        }, minutes);
      }
    } catch (e) { _awkE(e); }
    // v1567 : la partie aussi chez le PARTENAIRE (profil de l'appareil) : ses
    // répétitions et son résultat. Pas d'XP pour lui (seul le profil actif joue).
    try { if (!_vide) enregistrerPartenaire(minutes); } catch (e) { _awkE(e); }
    // v1693 : étoiles des enfants — le joueur (profil enfant) et le partenaire enfant d'un jeu à deux
    try {
      if (partie.comptee && window.AwakEtoiles) {
        var _et = [], _n = 0;
        _n = AwakEtoiles.gagnerSeance(minutes, partie.debut, partie.jeu.name);
        if (_n) _et.push('+' + _n + ' étoile' + (_n > 1 ? 's' : ''));
        var _pp = partie.jeu.duo ? ((partie.duo && partie.duo[1] && partie.duo[1].id) || (partenaireChoisi && !partenaireChoisi.invite ? partenaireChoisi.id : null)) : null;
        if (_pp && _pp !== monIdJeu()) {
          var _m = AwakEtoiles.gagnerPour(_pp, minutes, String(partie.debut) + ':' + _pp, partie.jeu.name);
          if (_m) { var _nom = ''; try { _nom = ((window.getAllProfiles ? getAllProfiles() : []).filter(function (x) { return x.id === _pp; })[0] || {}).name || ''; } catch (e) { _awkE(e); } _et.push((_nom || 'Partenaire') + ' +' + _m + ' étoile' + (_m > 1 ? 's' : '')); }
        }
        if (_et.length && typeof window.showToast === 'function') setTimeout(function () { window.showToast(_et.join(' · '), 'success', 4000); }, 900);
      }
    } catch (e) { _awkE(e); }
    afficherFin(minutes, totalReps);
  }

  function enregistrerPartenaire(minutes) {
    if (!partie || !partie.jeu.duo || !partie.comptee) return;
    var pid = (partie.duo && partie.duo[1] && partie.duo[1].id) || (partenaireChoisi && !partenaireChoisi.invite ? partenaireChoisi.id : null);
    var monId = monIdJeu();
    if (!pid || pid === monId) return;
    var mec = partie.jeu.mecanique;
    var noms = {};
    partie.journal.forEach(function (x) {
      // Ses étapes : celles qui ne sont pas les miennes dans les jeux à tour de rôle ;
      // dans les jeux simultanés (Duel, Miroir, Égalisateur, Roi), il fait les mêmes.
      var alterne = tourAlterne(partie);
      var lui = alterne ? !x.moi : x.moi;
      if (!lui) return;
      var e = noms[x.nom] = noms[x.nom] || { name: x.nom, completedSets: [] };
      var reps = x.reps;
      if (!alterne && mec !== 'handicap' && x.base && x.unite === 'reps') reps = ech(x.base, coefJoueur(1));   // v1568
      if (mec === 'handicap' && partie.duo && partie.duo[0] && partie.duo[1] && partie.duo[0].coef) reps = Math.max(1, Math.round(x.reps * partie.duo[1].coef / partie.duo[0].coef));
      if (x.unite && /seconde/i.test(x.unite)) e.completedSets.push({ reps: 0, weight: 0, duration: x.reps });
      else e.completedSets.push({ reps: reps, weight: 0 });
    });
    var exos = Object.keys(noms).map(function (n) {
      var o = noms[n];
      try { var d = (window.exerciseDatabase || []).filter(function (z) { return z.name === n; })[0]; if (d && d.muscle) o.muscle = d.muscle; } catch (e) { _awkE(e); }
      return o;
    });
    if (exos.length && typeof window.saveGroupWorkoutForProfile === 'function') {
      window.saveGroupWorkoutForProfile(pid, { name: partie.jeu.name, _jeu: partie.id, _durationSec: minutes * 60, exercises: exos });
    }
    // Son carnet : la partie et le bilan contre moi (résultat inversé)
    try {
      var k = 'awakGameCarnet_' + pid, c = JSON.parse(localStorage.getItem(k) || '{}') || {};
      var e2 = c[partie.id] = c[partie.id] || { parties: 0, duo: {} };
      e2.parties++; e2.derniere = new Date().toISOString();
      if (partie.scores && partie.joueurs && partie.joueurs[0]) {
        var d2 = e2.duo[partie.joueurs[0]] = e2.duo[partie.joueurs[0]] || { v: 0, d: 0, n: 0 };
        if (partie.scores[1] > partie.scores[0]) d2.v++; else if (partie.scores[1] < partie.scores[0]) d2.d++; else d2.n++;
      }
      localStorage.setItem(k, JSON.stringify(c));
    } catch (e) { _awkE(e); }
  }

  function afficherFin(minutes, totalReps) {
    var host = overlay();
    var extra = '';
    if (partie.scores && !partie.comptee) {
      extra = '<div style="background:rgba(148,163,184,0.08);border:1px solid rgba(148,163,184,0.25);border-radius:12px;padding:10px;margin-bottom:14px;font-size:0.78em;color:#cbd5e1;">'
        + 'Partie arrêtée avant la moitié : pas de vainqueur. Tes répétitions sont gardées.</div>';
    } else if (partie.scores) {
      var j = partie.joueurs, s = partie.scores;
      var gagnant = s[0] === s[1] ? 'Égalité !' : (s[0] > s[1] ? j[0] : j[1]) + ' l\'emporte';
      extra = '<div style="background:rgba(251,191,36,0.1);border:1px solid rgba(251,191,36,0.3);border-radius:12px;padding:11px;margin-bottom:14px;">'
        + '<div style="font-size:0.9em;font-weight:900;color:#fbbf24;">' + esc(gagnant) + '</div>'
        + '<div style="display:flex;align-items:center;justify-content:center;gap:10px;font-size:0.8em;color:#cbd5e1;margin-top:6px;">'
        +   '<span style="display:inline-flex;align-items:center;gap:6px;">' + avatarDe(j[0], 34) + esc(j[0]) + '</span>'
        +   '<b style="color:#fff;font-size:1.1em;">' + s[0] + ' — ' + s[1] + '</b>'
        +   '<span style="display:inline-flex;align-items:center;gap:6px;">' + esc(j[1]) + avatarDe(j[1], 34) + '</span></div>'
        + (partie.bilanDuo ? '<div style="font-size:0.66em;color:#94a3b8;margin-top:5px;">Bilan contre ' + esc(partie.bilanDuo.adv) + ' : ' + partie.bilanDuo.v + ' victoire' + (partie.bilanDuo.v > 1 ? 's' : '') + ', ' + partie.bilanDuo.d + ' défaite' + (partie.bilanDuo.d > 1 ? 's' : '') + (partie.bilanDuo.n ? ', ' + partie.bilanDuo.n + ' nul' + (partie.bilanDuo.n > 1 ? 's' : '') : '') + '</div>' : '')
        + '</div>';
    }
    var lignes = partie.journal.slice(-8).map(function (x) {
      var suffixe = (x.unite && /seconde/i.test(x.unite)) ? 's' : '';
      return '<div style="display:flex;justify-content:space-between;font-size:0.8em;color:#cbd5e1;padding:3px 0;">'
        + '<span>' + esc(x.nom) + '</span><b style="color:#60a8f0;">' + x.reps + suffixe + '</b></div>';
    }).join('');
    host.innerHTML = panneau(
      '<div style="margin-bottom:8px;">' + ic('trophee', 40, '#fbbf24') + '</div>'
      + '<div style="font-size:1.2em;font-weight:900;color:#fff;margin-bottom:4px;">Partie terminée</div>'
      + '<div style="font-size:0.82em;color:#94a3b8;margin-bottom:14px;">' + esc(partie.jeu.name) + '</div>'
      + (partie.record
          ? '<div style="background:rgba(251,191,36,0.12);border:1px solid rgba(251,191,36,0.35);border-radius:12px;padding:10px;margin-bottom:14px;font-size:0.86em;font-weight:900;color:#fbbf24;">Nouveau record : ' + partie.score + ' minute' + (partie.score > 1 ? 's' : '') + '</div>'
          : (partie.id === 'deathby' && records()[partie.id] ? '<div style="font-size:0.74em;color:#8391a7;margin-bottom:14px;">Ton record : ' + records()[partie.id] + ' minutes</div>' : ''))
      + extra
      + '<div style="display:flex;gap:10px;margin-bottom:16px;">'
      +   stat(totalReps, partie.jeu.duo ? 'TES RÉPÉTITIONS' : 'RÉPÉTITIONS', '#60a8f0')
      +   ((partie.id === 'relais' || partie.id === 'partage') ? stat(partie.totalDeux, 'À DEUX', '#c4b5fd') : '')
      +   stat(minutes, 'MINUTES', '#fff')
      + '</div>'
      + (lignes ? '<div style="text-align:left;background:rgba(255,255,255,0.03);border-radius:12px;padding:11px 13px;margin-bottom:16px;max-height:160px;overflow-y:auto;">' + lignes + '</div>' : '')
      + bouton('AwakGamesFermer()', 'Terminer'));
  }

  function stat(v, l, c) {
    return '<div style="flex:1;background:rgba(255,255,255,0.04);border-radius:12px;padding:11px;">'
      + '<div style="font-size:1.5em;font-weight:900;color:' + c + ';">' + v + '</div>'
      + '<div style="font-size:0.58em;color:#94a3b8;font-weight:800;letter-spacing:1px;">' + l + '</div></div>';
  }

  window.AwakGamesFermer = function () { fermer(); };
  function fermer() {
    arreterChrono();
    partie = null;
    var el = document.getElementById('awakGameOverlay'); if (el) el.remove();
    try { if (typeof window.updateHomeStats === 'function') window.updateHomeStats(); } catch (e) { _awkE(e); }
  }

  function overlay() {
    // 🧹 Un jeu qui démarre ferme les sélecteurs restés ouverts derrière lui.
    // ⚠️ On NE ferme PAS awakGameOverlay lui-même : c'est l'écran du jeu en
    // cours, réutilisé d'un exercice à l'autre.
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll('awakGameOverlay'); } catch (e) { _awkE(e); }
    var host = document.getElementById('awakGameOverlay');
    if (!host) {
      host = document.createElement('div');
      host.id = 'awakGameOverlay';
      host.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.88);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:100000;display:flex;align-items:stretch;justify-content:center;padding:0;';   // v1897 : plein écran
      document.body.appendChild(host);
    }
    if (jxStyle() !== 'avant') { host.style.background = '#05060a'; host.style.backdropFilter = 'none'; host.style.webkitBackdropFilter = 'none'; }
    return host;
  }
  function panneau(contenu, large) {
    // v1897 : le jeu occupe tout l'écran (le contenu reste centré, largeur max sur ordinateur)
    var _so = jxStyle() !== 'avant';
    return '<div class="awak-jeu-panneau" style="background:' + (_so ? '#0F1014' : 'linear-gradient(160deg,#171922,#0d0d12)') + ';width:100%;max-width:' + Math.max(large || 0, 640) + 'px;min-height:100%;box-sizing:border-box;text-align:center;overflow-y:auto;'
      + 'padding:calc(18px + env(safe-area-inset-top)) 18px calc(22px + env(safe-area-inset-bottom));display:flex;flex-direction:column;justify-content:center;">' + contenu + '</div>';
  }

  function afficher() {
    var g = partie.jeu, m = partie.meca;
    var total = m.total(partie), pct = total ? Math.round((partie.pas / total) * 100) : 0;
    if (jxStyle() !== 'avant') {
      jxCss();
      var _ech = m.idx && m.idx(partie) >= 0 && !partie.aChoisir;
      var _host = overlay();
      _host.innerHTML = panneau(
        '<div class="awk-jx-top">' + illu(partie.id, 34) + '<div class="n">' + esc(g.name) + '</div>'
        +   '<div class="awk-jx-pill">' + Math.min(partie.pas, total) + ' / ' + total + '</div></div>'
        + '<div class="awk-jx-bar"><i style="width:' + pct + '%;"></i></div>'
        + '<div style="margin:auto 0;padding:18px 0 4px;">' + m.corps(partie) + '</div>'
        + '<div class="awk-jx-sec2">'
        +   (_ech ? '<button onclick="AwakGamesEchanger()">Changer d\'exercice</button>' : '')
        +   '<button onclick="AwakGamesAbandonner()">' + (partie.journal.length ? 'Arrêter ici' : 'Annuler') + '</button>'
        + '</div>');
      var _pn = _host.querySelector('.awak-jeu-panneau'); if (_pn) _pn.style.justifyContent = 'flex-start';
      if (m.chrono) lancerChrono(m.chrono, partie.debut + ':' + partie.pas, m.continu ? finMinute : null);
      else arreterChrono();
      return;
    }
    overlay().innerHTML = panneau(
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">'
      +   '<div style="font-size:0.8em;font-weight:900;color:#fff;display:flex;align-items:center;gap:7px;">' + icJeu(partie.id, 17, '#93c5fd') + esc(g.name) + '</div>'
      +   '<div style="font-size:0.72em;color:#94a3b8;">reste ' + Math.max(0, total - partie.pas) + '</div>'
      + '</div>'
      + '<div style="height:6px;background:rgba(255,255,255,0.07);border-radius:4px;overflow:hidden;margin-bottom:18px;">'
      +   '<div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#3b82f6,#1d5fa8);transition:width 0.35s;"></div>'
      + '</div>'
      + m.corps(partie)
      + (m.idx && m.idx(partie) >= 0 && !partie.aChoisir
          ? '<button onclick="AwakGamesEchanger()" style="width:100%;margin-top:8px;padding:10px;border:none;border-radius:11px;cursor:pointer;background:rgba(56,189,248,0.10);border:1px solid rgba(56,189,248,0.28);color:#7dd3fc;font-weight:800;font-size:0.78em;">Changer d\'exercice</button>'
          : '')
      + '<button onclick="AwakGamesAbandonner()" style="width:100%;margin-top:9px;padding:10px;border:none;border-radius:11px;cursor:pointer;background:rgba(255,255,255,0.05);color:#94a3b8;font-weight:700;font-size:0.78em;">'
      + (partie.journal.length ? 'Arrêter ici' : 'Annuler') + '</button>');

    // Un décompte par étape (pas relancé si l'écran se redessine).
    if (m.chrono) lancerChrono(m.chrono, partie.debut + ':' + partie.pas, m.continu ? finMinute : null);
    else arreterChrono();
  }

  // ── 🎯 BINGO : grille hebdomadaire (hors partie) ────────────────────
  // 🐛 v1253 : la grille était COMMUNE à tous les profils de l'appareil.
  var BINGO_KEY_ANCIEN = 'awakBingoGrille';
  function cleBingo() {
    var id = null;
    try { id = (typeof window.getCurrentProfileId === 'function') ? window.getCurrentProfileId() : null; } catch (e) { _awkE(e); }
    return id ? ('awakBingoGrille_' + id) : BINGO_KEY_ANCIEN;
  }

  function semaineCourante() {
    var d = new Date();
    var jeudi = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7) + 3);
    var debut = new Date(jeudi.getFullYear(), 0, 4);
    var sem = 1 + Math.round(((jeudi - debut) / 86400000 - 3 + ((debut.getDay() + 6) % 7)) / 7);
    return jeudi.getFullYear() + '-S' + sem;
  }

  var DEFIS = [
    'Une séance avant 9 h', 'Une séance de plus de 30 min', '100 répétitions au total',
    'Trois jours d\'affilée', 'Un exercice jamais essayé', 'Une séance sans matériel',
    'Un étirement de 5 min', '50 squats dans la journée', 'Une séance à deux',
    'Terminer une séance complète', 'Un jeu d\'entraînement', 'Battre un record personnel'
  ];

  function chargerBingo() {
    var g = null, cle = cleBingo();
    try { g = JSON.parse(localStorage.getItem(cle) || 'null'); } catch (e) { _awkE(e); }
    if (!g && cle !== BINGO_KEY_ANCIEN) {           // reprise de la grille de la semaine
      try { g = JSON.parse(localStorage.getItem(BINGO_KEY_ANCIEN) || 'null'); } catch (e) { _awkE(e); }
    }
    if (!g || g.semaine !== semaineCourante()) {
      var d = DEFIS.slice(); melange(d);
      g = { semaine: semaineCourante(), cases: d.slice(0, 9).map(function (t) { return { t: t, fait: false }; }) };
    }
    sauverBingo(g);
    return g;
  }
  function sauverBingo(g) { try { localStorage.setItem(cleBingo(), JSON.stringify(g)); } catch (e) { _awkE(e); } }

  // ── 🤖 Cases vérifiées automatiquement (historique de la semaine) ─────
  function debutSemaine() {
    var d = new Date(); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getTime();
  }
  function jourCle(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function nomsJeux() { return Object.keys(GAMES).map(function (k) { return GAMES[k].name; }); }
  function exosReels(h) {
    var w = h && h.workoutData; if (!w || !Array.isArray(w.exercises)) return [];
    return w.exercises.filter(function (e) { return e && !e.isRest && !e.isInfo && e.type !== 'warmup' && e.type !== 'stretch' && e.name !== 'Repos'; });
  }
  function repsDe(e) {
    return (e.completedSets || []).reduce(function (s, x) { return s + (x && !x.warmup ? (parseInt(x.reps, 10) || 0) : 0); }, 0);
  }
  var VERIFS = {
    'Une séance avant 9 h': function (S) { return S.some(function (h) { return new Date(h._t).getHours() < 9; }); },
    'Une séance de plus de 30 min': function (S) { return S.some(function (h) { return (parseFloat(h.duration) || 0) > 30; }); },
    '100 répétitions au total': function (S) { return S.reduce(function (s, h) { return s + exosReels(h).reduce(function (a, e) { return a + repsDe(e); }, 0); }, 0) >= 100; },
    'Trois jours d\'affilée': function (S) {
      var j = {}; S.forEach(function (h) { j[jourCle(h._t)] = 1; });
      return S.some(function (h) { return j[jourCle(h._t - 864e5)] && j[jourCle(h._t - 2 * 864e5)]; });
    },
    'Un exercice jamais essayé': function (S, H) {
      var deb = debutSemaine(), vus = {};
      H.forEach(function (h) { if (h._t < deb) exosReels(h).forEach(function (e) { vus[e._baseName || e.name] = 1; }); });
      if (!Object.keys(vus).length) return false;   // pas d'historique : rien n'est « nouveau »
      return S.some(function (h) { return exosReels(h).some(function (e) { return !vus[e._baseName || e.name]; }); });
    },
    'Une séance sans matériel': function (S) {
      var db = window.exerciseDatabase || [];
      return S.some(function (h) {
        var L = exosReels(h); if (!L.length) return false;
        return L.every(function (e) {
          var d = db.filter(function (x) { return x.name === (e._baseName || e.name); })[0];
          var eq = (d && d.equipment) || e.equipment || [];
          return eq.every(function (q) { return q === 'Poids du corps' || q === 'Aucun'; });
        });
      });
    },
    '50 squats dans la journée': function (S) {
      var j = {};
      S.forEach(function (h) { exosReels(h).forEach(function (e) { if (/squat/i.test(e._baseName || e.name)) j[jourCle(h._t)] = (j[jourCle(h._t)] || 0) + repsDe(e); }); });
      return Object.keys(j).some(function (k) { return j[k] >= 50; });
    },
    'Une séance à deux': function (S) {
      var duos = Object.keys(GAMES).filter(function (k) { return GAMES[k].duo; }).map(function (k) { return GAMES[k].name; });
      return S.some(function (h) { return duos.indexOf(h.name) >= 0 || (h.workoutData && (h.workoutData._groupe || h.workoutData.isGroup)); });
    },
    'Terminer une séance complète': function (S) { var J = nomsJeux(); return S.some(function (h) { return J.indexOf(h.name) < 0 && exosReels(h).length >= 3; }); },
    'Un jeu d\'entraînement': function (S) { var J = nomsJeux(); return S.some(function (h) { return J.indexOf(h.name) >= 0; }); },
    // v1568 : deux défis qui étaient à cocher à la main
    'Battre un record personnel': function () {
      var id = monIdJeu(), deb = debutSemaine(), pr = {};
      try { pr = JSON.parse(localStorage.getItem('personalRecords_' + id) || '{}') || {}; } catch (e) { _awkE(e); }
      return Object.keys(pr).some(function (k) {
        var r = pr[k] || {};
        return ['weight', 'reps', 'volume', 'time', 'duration'].some(function (t) { return r[t] && r[t].date && Date.parse(r[t].date) >= deb; });
      });
    },
    'Un étirement de 5 min': function (S) {
      return S.some(function (h) {
        var w = h.workoutData || {};
        if (/^(yoga|mobilite|serenite|pilates)$/.test(w._discipline || '')) return true;
        var sec = 0;
        (Array.isArray(w.exercises) ? w.exercises : []).forEach(function (e) {
          if (e && (e.type === 'stretch' || e.isStretch || /étirement|stretch/i.test(e.name || ''))) sec += (parseInt(e.duration, 10) || 0) * Math.max(1, parseInt(e.sets, 10) || 1);
        });
        return sec >= 300;
      });
    }
  };
  function bingoAuto() {
    var g = chargerBingo(), H = [];
    try { H = (typeof window.getWorkoutHistory === 'function') ? (window.getWorkoutHistory() || []) : []; } catch (e) { _awkE(e); }
    H = H.map(function (h) { var o = Object.assign({}, h); o._t = Date.parse(h.date || h.completedAt || ''); return o; })
         .filter(function (h) { return !isNaN(h._t); });
    var deb = debutSemaine();
    var S = H.filter(function (h) { return h._t >= deb; });
    var change = false;
    g.cases.forEach(function (c) {
      var v = VERIFS[c.t];
      if (v && !c.fait) { var ok = false; try { ok = !!v(S, H); } catch (e) { _awkE(e); } if (ok) { c.fait = true; c.auto = true; change = true; } }
    });
    if (change) sauverBingo(g);
    verifierGrille(g);
    return g;
  }
  // ⭐ Grille complète : une étoile par semaine.
  function verifierGrille(g) {
    if (g.cases.every(function (c) { return c.fait; }) && typeof window.awakEtoileGagner === 'function') {
      window.awakEtoileGagner('bingo:' + g.semaine, 'Grille de Bingo complète');
    }
  }

  window.AwakGamesBingoCocher = function (i) {
    var g = chargerBingo();
    if (!g.cases[i]) return;
    if (g.cases[i].auto) return;                    // validée par l'app : on ne la décoche pas
    if (VERIFS[g.cases[i].t]) {                      // v1568 : se coche d'après tes séances, pas à la main
      if (typeof window.showToast === 'function') window.showToast('Cette case se coche toute seule d\'après tes séances', 'info', 2500);
      return;
    }
    g.cases[i].fait = !g.cases[i].fait;
    sauverBingo(g);
    verifierGrille(g);
    ouvrirBingo();
  };

  function ouvrirBingo() {
    var g = bingoAuto();
    var faits = g.cases.filter(function (c) { return c.fait; }).length;
    var cases = g.cases.map(function (c, i) {
      return '<button onclick="AwakGamesBingoCocher(' + i + ')" style="aspect-ratio:1;padding:8px 6px;border-radius:12px;cursor:pointer;'
        + 'border:1px solid ' + (c.fait ? 'rgba(96,168,240,0.5)' : 'rgba(255,255,255,0.10)') + ';'
        + 'background:' + (c.fait ? 'rgba(96,168,240,0.16)' : 'rgba(255,255,255,0.03)') + ';'
        + 'color:' + (c.fait ? '#60a8f0' : '#cbd5e1') + ';font-size:0.66em;font-weight:700;line-height:1.3;display:flex;align-items:center;justify-content:center;text-align:center;">'
        + (c.fait ? '✓ ' : '') + esc(c.t)

        + '</button>';
    }).join('');
    overlay().innerHTML = panneau(
      '<div style="margin-bottom:6px;">' + ic('cible', 36, '#93c5fd') + '</div>'
      + '<div style="font-size:1.15em;font-weight:900;color:#fff;margin-bottom:3px;">Bingo de la semaine</div>'
      + '<div style="font-size:0.78em;color:#94a3b8;margin-bottom:6px;">' + faits + ' / 9 défis validés · la grille se renouvelle chaque lundi</div>'
      + '<div style="font-size:0.68em;color:#8391a7;margin-bottom:14px;line-height:1.4;">Les cases se cochent toutes seules d\'après tes séances, tes jeux et tes records. Grille complète : une étoile.</div>'
      + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:16px;">' + cases + '</div>'
      + (faits === 9 ? '<div style="background:rgba(251,191,36,0.12);border:1px solid rgba(251,191,36,0.35);border-radius:12px;padding:11px;margin-bottom:14px;font-size:0.86em;font-weight:900;color:#fbbf24;">Grille complète : une étoile gagnée !</div>' : '')
      + bouton('AwakGamesFermer()', 'Fermer'), 430);
  }

  function carnetHTML(id) {
    var e = carnet()[id];
    if (!e || !e.parties) return '';
    var lignes = Object.keys(e.duo || {}).map(function (a) {
      var d = e.duo[a];
      return '<div style="display:flex;justify-content:space-between;font-size:0.72em;color:#cbd5e1;padding:2px 0;"><span>contre ' + esc(a) + '</span>'
        + '<b style="color:#93c5fd;">' + d.v + ' V – ' + d.d + ' D' + (d.n ? ' – ' + d.n + ' N' : '') + '</b></div>';
    }).join('');
    var rec = (id === 'deathby' && records()[id]) ? '<div style="display:flex;justify-content:space-between;font-size:0.72em;color:#cbd5e1;padding:2px 0;"><span>Record</span><b style="color:#fbbf24;">' + records()[id] + ' minutes</b></div>' : '';
    return '<div style="text-align:left;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:10px 12px;margin:10px 0 4px;">'
      + '<div style="font-size:0.58em;color:#8391a7;font-weight:800;letter-spacing:1px;margin-bottom:4px;">TON CARNET</div>'
      + '<div style="display:flex;justify-content:space-between;font-size:0.72em;color:#cbd5e1;padding:2px 0;"><span>Parties jouées</span><b style="color:#fff;">' + e.parties + '</b></div>'
      + rec + lignes + '</div>';
  }

  // ── ÉCRAN DE RÉGLAGE ───────────────────────────────────────────────
  // ── v1566 : « Avec qui ? » (jeux à deux) ─────────────────────────────
  var jeuOuvert = null;
  function monIdJeu() { try { return (typeof window.getCurrentProfileId === 'function') ? window.getCurrentProfileId() : null; } catch (e) { return null; } }
  function clePartenaire() { var id = monIdJeu(); return id ? 'awakGamePartenaire_' + id : 'awakGamePartenaire'; }
  function autresProfils() {
    var moi = monIdJeu(), L = [];
    try { (window.getAllProfiles ? window.getAllProfiles() : []).forEach(function (p) { if (p && p.id && p.id !== moi && p.name) L.push({ id: p.id, nom: p.name }); }); } catch (e) { _awkE(e); }
    return L;
  }
  function partenaireParDefaut() {
    var L = autresProfils(), sauve = null;
    try { sauve = JSON.parse(localStorage.getItem(clePartenaire()) || 'null'); } catch (e) { _awkE(e); }
    if (sauve && sauve.id && L.some(function (x) { return x.id === sauve.id; })) return L.filter(function (x) { return x.id === sauve.id; })[0];
    if (sauve && !sauve.id) return { id: null, nom: sauve.nom || 'Invité', invite: true, niveau: sauve.niveau || 'beginner', age: sauve.age || null };
    return L[0] || { id: null, nom: 'Invité', invite: true };
  }
  function sauverPartenaire() { try { localStorage.setItem(clePartenaire(), JSON.stringify(partenaireChoisi)); } catch (e) { _awkE(e); } }
  window.AwakGamesPartenaire = function (id) {
    if (id) { var x = autresProfils().filter(function (p) { return p.id === id; })[0]; if (x) partenaireChoisi = { id: x.id, nom: x.nom }; }
    else {
      var ancien = null; try { ancien = JSON.parse(localStorage.getItem(clePartenaire() + '_invite') || 'null'); } catch (e) { _awkE(e); }
      if (typeof ancien === 'string') ancien = { nom: ancien };
      ancien = ancien || {};
      partenaireChoisi = { id: null, nom: ancien.nom || 'Invité', invite: true, niveau: ancien.niveau || 'beginner', age: ancien.age || null };
    }
    sauverPartenaire();
    if (jeuOuvert) window.AwakGamesOuvrir(jeuOuvert);
  };
  function sauverInvite() {
    sauverPartenaire();
    try { localStorage.setItem(clePartenaire() + '_invite', JSON.stringify({ nom: partenaireChoisi.nom, niveau: partenaireChoisi.niveau, age: partenaireChoisi.age })); } catch (e) { _awkE(e); }
  }
  window.AwakGamesNomInvite = function (v) {
    var nom = String(v || '').trim().slice(0, 20) || 'Invité';
    var pc = partenaireChoisi || {};
    partenaireChoisi = { id: null, nom: nom, invite: true, niveau: pc.niveau || 'beginner', age: pc.age || null };
    sauverInvite();
  };
  // v1567 : âge / niveau de l'invité (Égalisateur + protections enfant / 65 ans et plus)
  window.AwakGamesProfilInvite = function (k) {
    if (!partenaireChoisi || !partenaireChoisi.invite) return;
    var M = { enfant: ['beginner', 'enfant'], beginner: ['beginner', null], intermediate: ['intermediate', null], advanced: ['advanced', null], senior: ['beginner', 'senior'] };
    var v = M[k] || M.beginner;
    partenaireChoisi.niveau = v[0]; partenaireChoisi.age = v[1];
    sauverInvite();
    if (jeuOuvert) window.AwakGamesOuvrir(jeuOuvert);
  };
  function blocAvecQui() {
    if (!partenaireChoisi) partenaireChoisi = partenaireParDefaut();
    var pc = partenaireChoisi;
    var puce = function (on, onclick, contenu) {
      return '<button onclick="' + onclick + '" style="display:inline-flex;align-items:center;gap:6px;padding:8px 11px;border-radius:11px;cursor:pointer;font-weight:800;font-size:0.78em;'
        + (on ? 'background:rgba(96,168,240,0.14);border:1.5px solid #60a8f0;color:#fff;' : 'background:rgba(255,255,255,0.03);border:1.5px solid rgba(255,255,255,0.1);color:#94a3b8;') + '">' + contenu + '</button>';
    };
    var puces = autresProfils().map(function (x) {
      return puce(!pc.invite && pc.id === x.id, 'AwakGamesPartenaire(\'' + esc(x.id) + '\')', avatarDe(x.nom, 20) + esc(x.nom));
    }).join('') + puce(!!pc.invite, 'AwakGamesPartenaire(null)', ic('personne', 16, pc.invite ? '#fff' : '#94a3b8') + 'Invité');
    return '<div style="font-size:0.62em;color:#8391a7;font-weight:800;letter-spacing:1px;margin:12px 0 8px;">AVEC QUI ?</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;">' + puces + '</div>'
      + (pc.invite ? '<input type="text" maxlength="20" placeholder="Prénom de ton invité" value="' + esc(pc.nom === 'Invité' ? '' : pc.nom) + '" oninput="AwakGamesNomInvite(this.value)" style="width:100%;box-sizing:border-box;margin-top:8px;padding:10px 12px;border-radius:11px;border:1px solid rgba(255,255,255,0.15);background:rgba(255,255,255,0.04);color:#fff;font-size:0.85em;">'
          + (function () {
              var cur = pc.age === 'enfant' ? 'enfant' : pc.age === 'senior' ? 'senior' : (pc.niveau || 'beginner');
              return '<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-top:8px;">'
                + [['enfant', 'Enfant'], ['beginner', 'Débutant'], ['intermediate', 'Intermédiaire'], ['advanced', 'Avancé'], ['senior', '65 ans et plus']].map(function (o) {
                    var on = cur === o[0];
                    return '<button onclick="AwakGamesProfilInvite(\'' + o[0] + '\')" style="padding:6px 9px;border-radius:9px;cursor:pointer;font-weight:800;font-size:0.7em;'
                      + (on ? 'background:rgba(96,168,240,0.14);border:1.5px solid #60a8f0;color:#fff;' : 'background:rgba(255,255,255,0.03);border:1.5px solid rgba(255,255,255,0.1);color:#94a3b8;') + '">' + o[1] + '</button>';
                  }).join('') + '</div>';
            })() : '');
  }

  window.AwakGamesOuvrir = function (gameId) {
    var g = GAMES[gameId];
    if (!g) return;
    if (g.mecanique === 'grille') return ouvrirBingo();
    jeuOuvert = gameId;
    var _st = jxStyle();
    if (_st !== 'avant') { jxCss(); overlay().innerHTML = panneau(ouvrirSobre(gameId, _st)); return; }
    var opts = g.options.map(function (o) {
      return '<button onclick="AwakGamesDemarrer(\'' + gameId + '\',' + o + ')" style="flex:1;padding:14px 6px;border-radius:12px;cursor:pointer;border:1px solid rgba(96,168,240,0.3);background:rgba(96,168,240,0.08);color:#60a8f0;font-weight:900;font-size:0.95em;">' + o + '</button>';
    }).join('');
    overlay().innerHTML = panneau(
      '<div style="margin-bottom:8px;">' + icJeu(gameId, 38, '#93c5fd') + '</div>'
      + '<div style="font-size:1.15em;font-weight:900;color:#fff;margin-bottom:5px;">' + esc(g.name) + '</div>'
      + '<div style="font-size:0.82em;color:#94a3b8;line-height:1.5;margin-bottom:6px;">' + esc(g.desc) + '</div>'
      + (g.duo ? '<div style="display:inline-block;background:rgba(168,85,247,0.14);border:1px solid rgba(168,85,247,0.35);color:#c4b5fd;border-radius:8px;padding:3px 9px;font-size:0.68em;font-weight:800;margin-bottom:14px;">À deux</div>' : '')
      + carnetHTML(gameId)
      + (g.duo ? blocAvecQui() : '')
      + '<div style="font-size:0.62em;color:#8391a7;font-weight:800;letter-spacing:1px;margin:12px 0 8px;">' + esc(g.reglage).toUpperCase() + '</div>'
      + '<div style="display:flex;gap:8px;margin-bottom:16px;">' + opts + '</div>'
      + '<button onclick="AwakGamesFermer()" style="width:100%;padding:11px;border:none;border-radius:11px;cursor:pointer;background:rgba(255,255,255,0.05);color:#94a3b8;font-weight:700;font-size:0.8em;">Annuler</button>');
  };

  window.AwakGamesDemarrer = function (gameId, reglage) { demarrer(gameId, reglage); };

  // ── v1997 : rendu « pro » des jeux d'entraînement ──────────────────
  // Pistes : 'b' (défaut) vignettes illustrées, 'a' liste, 'c' affiche ;
  // window._awkJeuxStyle = 'avant' rend l'ancien affichage.
  function jxStyle() { var s = window._awkJeuxStyle; return (s === 'avant' || s === 'a' || s === 'c') ? s : 'b'; }
  function jxCss() {
    if (document.getElementById('awkJeuxCss')) return;
    var s = document.createElement('style');
    s.id = 'awkJeuxCss';
    s.textContent = [
      '.awk-jx-mc{background:#0F1014 !important;border:1px solid rgba(255,255,255,0.08) !important;}',
      '.awk-jx-h{margin:18px 2px 9px;font-size:0.64em;font-weight:800;letter-spacing:1.4px;color:#8391a7;text-align:left;}',
      '.awk-jx-h b{color:#cbd5e1;font-weight:800;}',
      '.awk-jx-badge{position:absolute;top:9px;right:9px;padding:2px 7px;border-radius:7px;font-size:0.58em;font-weight:800;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#cbd5e1;}',
      '.awk-jx-info{margin-top:6px;font-size:0.62em;font-weight:800;color:#93c5fd;}',
      '.awk-jx-info.or{color:#fbbf24;}',
      /* B : vignettes */
      '.awk-jx-gb{display:grid;grid-template-columns:1fr 1fr;gap:10px;}',
      '.awk-jx-tb{position:relative;display:flex;flex-direction:column;align-items:flex-start;text-align:left;min-width:0;padding:12px 12px 13px !important;min-height:0 !important;border-radius:16px;cursor:pointer;font-family:inherit;background:#171a22 !important;border:1px solid rgba(255,255,255,0.08);}',
      '.awk-jx-tb .w{width:64px;height:64px;border-radius:14px;background:#0F1014;display:flex;align-items:center;justify-content:center;margin-bottom:10px;}',
      '.awk-jx-tb .n{font-size:0.88em;font-weight:800;color:#f1f5f9;margin-bottom:3px;}',
      '.awk-jx-tb .d{font-size:0.68em;color:#94a3b8;line-height:1.38;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
      /* A : liste */
      '.awk-jx-la{background:#171a22;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;}',
      '.awk-jx-ra{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px !important;min-height:0 !important;cursor:pointer;font-family:inherit;background:none !important;border:none;border-radius:0;color:inherit;}',
      '.awk-jx-ra+.awk-jx-ra{border-top:1px solid rgba(255,255,255,0.06);}',
      '.awk-jx-ra .w{width:48px;height:48px;border-radius:12px;background:#0F1014;display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
      '.awk-jx-ra .t{flex:1;min-width:0;}',
      '.awk-jx-ra .n{font-size:0.9em;font-weight:800;color:#f1f5f9;}',
      '.awk-jx-ra .d{font-size:0.7em;color:#94a3b8;line-height:1.35;margin-top:2px;}',
      '.awk-jx-ra .tag{font-size:0.58em;font-weight:800;color:#cbd5e1;background:rgba(255,255,255,0.06);border-radius:6px;padding:1px 6px;margin-left:6px;vertical-align:1px;}',
      /* C : grille compacte */
      '.awk-jx-gc{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}',
      '.awk-jx-tc{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;padding:12px 6px 11px !important;min-height:0 !important;border-radius:14px;cursor:pointer;font-family:inherit;background:#171a22 !important;border:1px solid rgba(255,255,255,0.08);}',
      '.awk-jx-tc .n{font-size:0.74em;font-weight:800;color:#f1f5f9;margin-top:7px;line-height:1.25;text-align:center;}',
      '.awk-jx-tc .awk-jx-badge{top:6px;right:6px;}',
      /* Écran du jeu */
      '.awk-jx-top{display:flex;align-items:center;gap:10px;margin-bottom:10px;text-align:left;}',
      '.awk-jx-top .n{flex:1;min-width:0;font-size:0.95em;font-weight:800;color:#f1f5f9;}',
      '.awk-jx-pill{font-size:0.7em;font-weight:800;color:#cbd5e1;background:#171a22;border:1px solid rgba(255,255,255,0.08);border-radius:99px;padding:5px 10px;white-space:nowrap;}',
      '.awk-jx-bar{height:5px;background:rgba(255,255,255,0.07);border-radius:4px;overflow:hidden;}',
      '.awk-jx-bar i{display:block;height:100%;background:#60a8f0;border-radius:4px;transition:width .35s;}',
      '.awk-jx-sec2{display:flex;gap:8px;margin-top:10px;}',
      '.awk-jx-sec2 button{flex:1;padding:12px 8px !important;min-height:0 !important;border-radius:12px;cursor:pointer;font-family:inherit;font-weight:800;font-size:0.8em;background:#171a22 !important;border:1px solid rgba(255,255,255,0.10);color:#cbd5e1;}',
      /* Écran d'ouverture */
      '.awk-jx-opt{display:flex;gap:8px;margin-bottom:12px;}',
      '.awk-jx-opt button{flex:1;padding:14px 6px !important;min-height:0 !important;border-radius:13px;cursor:pointer;font-family:inherit;font-weight:900;font-size:1.05em;background:#171a22 !important;border:1px solid rgba(255,255,255,0.12);color:#f1f5f9;}',
      '.awk-jx-opt button.on{background:linear-gradient(135deg,#1d5fa8,#60a8f0) !important;border-color:transparent;color:#fff;}',
      '.awk-jx-opt button small{display:block;font-size:0.62em;font-weight:700;opacity:0.8;margin-top:2px;}',
      '.awk-jx-lbl{font-size:0.64em;color:#8391a7;font-weight:800;letter-spacing:1.2px;margin:16px 0 8px;}',
      '.awk-jx-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:99px;font-size:0.7em;font-weight:800;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#cbd5e1;}',
      '.awk-jx-annul{width:100%;padding:11px !important;min-height:0 !important;border:none;border-radius:11px;cursor:pointer;background:none !important;color:#94a3b8;font-weight:700;font-size:0.82em;font-family:inherit;}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function illu(id, t) {
    return '<img src="images/jeux/jeu_' + id + '.webp" alt="" aria-hidden="true" loading="lazy" onerror="this.style.visibility=\'hidden\'" style="width:' + t + 'px;height:' + t + 'px;object-fit:contain;display:block;flex-shrink:0;">';
  }
  function groupesJeux() {
    var ids = Object.keys(GAMES);
    return [
      { titre: 'EN SOLO', ids: ids.filter(function (k) { return !GAMES[k].duo && !GAMES[k].hebdo; }) },
      { titre: 'À DEUX', ids: ids.filter(function (k) { return GAMES[k].duo; }) },
      { titre: 'TOUTE LA SEMAINE', ids: ids.filter(function (k) { return GAMES[k].hebdo; }) }
    ].filter(function (g) { return g.ids.length; });
  }
  function infoJeu(id) {
    var rec = records();
    if (rec[id] && id === 'deathby') return '<div class="awk-jx-info or">Record : ' + rec[id] + ' min</div>';
    var r = resumeCarnet(id);
    return r ? '<div class="awk-jx-info">' + esc(r) + '</div>' : '';
  }
  function badgeJeu(g) {
    return g.duo ? '<span class="awk-jx-badge">À 2</span>' : (g.hebdo ? '<span class="awk-jx-badge">7 j</span>' : '');
  }
  function tuilesJeux(st, onclickFn) {
    return groupesJeux().map(function (gr) {
      var corps = gr.ids.map(function (id) {
        var g = GAMES[id], clic = 'onclick="' + onclickFn + '(\'' + id + '\')"';
        if (st === 'a') {
          return '<button class="awk-jx-ra" ' + clic + '><span class="w">' + illu(id, 40) + '</span>'
            + '<span class="t"><span class="n">' + esc(g.name) + '</span><span class="d" style="display:block;">' + esc(g.desc) + '</span>' + infoJeu(id) + '</span>'
            + '<span style="flex-shrink:0;color:#64748b;display:inline-flex;"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></span></button>';
        }
        if (st === 'c') {
          return '<button class="awk-jx-tc" ' + clic + '>' + badgeJeu(g) + illu(id, 52) + '<span class="n">' + esc(g.name) + '</span></button>';
        }
        return '<button class="awk-jx-tb" ' + clic + '>' + badgeJeu(g) + '<span class="w">' + illu(id, 54) + '</span>'
          + '<span class="n">' + esc(g.name) + '</span><span class="d">' + esc(g.desc) + '</span>' + infoJeu(id) + '</button>';
      }).join('');
      var cont = st === 'a' ? 'awk-jx-la' : (st === 'c' ? 'awk-jx-gc' : 'awk-jx-gb');
      return '<div class="awk-jx-h">' + gr.titre + ' <b>· ' + gr.ids.length + '</b></div><div class="' + cont + '">' + corps + '</div>';
    }).join('');
  }
  // Bandeau parties / étoiles en version neutre
  function bandeauSobre() {
    var tot = partiesTotal(), et = 0;
    try { et = typeof window.awakDefiEtoiles === 'function' ? window.awakDefiEtoiles() : 0; } catch (e) { _awkE(e); }
    var prochain = [10, 25, 50, 100].filter(function (x) { return x > tot; })[0];
    var cell = function (v, l) { return '<div style="flex:1;min-width:0;"><div style="font-size:1.25em;font-weight:900;color:#f1f5f9;line-height:1.1;">' + v + '</div><div style="font-size:0.62em;color:#8391a7;font-weight:800;letter-spacing:1px;margin-top:2px;">' + l + '</div></div>'; };
    return '<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:#171a22;border:1px solid rgba(255,255,255,0.08);text-align:left;">'
      + cell(tot, 'PARTIES') + '<div style="width:1px;align-self:stretch;background:rgba(255,255,255,0.08);"></div>'
      + '<div style="flex:1;min-width:0;"><div style="display:flex;align-items:center;gap:6px;font-size:1.25em;font-weight:900;color:#f1f5f9;line-height:1.1;">' + et + ic('etoile', 16, '#fbbf24') + '</div><div style="font-size:0.62em;color:#8391a7;font-weight:800;letter-spacing:1px;margin-top:2px;">ÉTOILES</div></div>'
      + (prochain ? '<div style="flex:1.4;min-width:0;font-size:0.68em;color:#94a3b8;line-height:1.35;">Prochaine étoile à ' + prochain + ' parties</div>' : '')
      + '</div>';
  }
  function pickerSobre(st) {
    var nb = Object.keys(GAMES).length;
    return '<div class="modal-content awk-jx-mc" style="max-width:560px;">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px;">'
      +   '<h2 style="margin:0;color:#f1f5f9 !important;font-size:1.25em;">Jeux d\'entraînement</h2>'
      +   '<button onclick="var p=document.getElementById(\'awakGamesPicker\');if(p)p.remove();" aria-label="Fermer" style="flex-shrink:0;background:#171a22;border:1px solid rgba(255,255,255,0.08);border-radius:10px;width:40px;height:40px;min-height:0;padding:0;color:#94a3b8;font-size:1.3em;cursor:pointer;line-height:1;">×</button>'
      + '</div>'
      + '<p style="margin:0 0 14px;color:#94a3b8;font-size:0.84em;">' + nb + ' formats pour casser la routine, adaptés à ton matériel et à ta forme.</p>'
      + bandeauSobre()
      + tuilesJeux(st, 'AwakGamesPick')
      + noteNiveau()
      + '</div>';
  }
  // Écran d'ouverture (réglage) d'un jeu
  function uniteReglage(g) {
    var r = (g.reglage || '').toLowerCase();
    if (/cartes/.test(r)) return 'cartes';
    if (/lancers/.test(r)) return 'lancers';
    if (/minute|durée/.test(r)) return 'min';
    if (/exercices/.test(r)) return 'exercices';
    if (/sommet/.test(r)) return 'reps max';
    if (/répétitions/.test(r)) return 'reps';
    return 'tours';
  }
  function ouvrirSobre(gameId, st) {
    var g = GAMES[gameId], u = uniteReglage(g);
    var opts = '<div class="awk-jx-opt">' + g.options.map(function (o) {
      return '<button class="' + (o === g.defaut ? 'on' : '') + '" onclick="AwakGamesDemarrer(\'' + gameId + '\',' + o + ')">' + o + '<small>' + u + '</small></button>';
    }).join('') + '</div>';
    var chip = g.duo ? '<span class="awk-jx-chip">' + ic('personne', 14, '#cbd5e1') + 'À deux</span>' : '';
    var tete;
    if (st === 'a') {
      tete = '<div style="display:flex;align-items:center;gap:14px;text-align:left;margin-bottom:6px;">'
        + '<div style="width:84px;height:84px;border-radius:18px;background:#171a22;border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + illu(gameId, 66) + '</div>'
        + '<div style="flex:1;min-width:0;"><div style="font-size:1.3em;font-weight:900;color:#f1f5f9;margin-bottom:4px;">' + esc(g.name) + '</div>'
        + '<div style="font-size:0.8em;color:#94a3b8;line-height:1.45;">' + esc(g.desc) + '</div>' + (chip ? '<div style="margin-top:8px;">' + chip + '</div>' : '') + '</div></div>';
    } else if (st === 'c') {
      tete = '<div style="border-radius:20px;background:radial-gradient(circle at 50% 42%,rgba(96,168,240,0.16),rgba(96,168,240,0) 62%),#171a22;border:1px solid rgba(255,255,255,0.08);padding:22px 16px 18px;margin-bottom:6px;">'
        + '<div style="display:flex;justify-content:center;margin-bottom:12px;">' + illu(gameId, 170) + '</div>'
        + '<div style="text-align:left;"><div style="font-size:1.45em;font-weight:900;color:#f1f5f9;margin-bottom:4px;">' + esc(g.name) + '</div>'
        + '<div style="font-size:0.82em;color:#94a3b8;line-height:1.45;">' + esc(g.desc) + '</div>' + (chip ? '<div style="margin-top:9px;">' + chip + '</div>' : '') + '</div></div>';
    } else {
      tete = '<div style="width:132px;height:132px;margin:0 auto 14px;border-radius:30px;background:#171a22;border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;">' + illu(gameId, 104) + '</div>'
        + '<div style="font-size:1.4em;font-weight:900;color:#f1f5f9;margin-bottom:6px;">' + esc(g.name) + '</div>'
        + '<div style="font-size:0.84em;color:#94a3b8;line-height:1.5;margin:0 auto 10px;max-width:320px;">' + esc(g.desc) + '</div>'
        + chip;
    }
    var gauche = st !== 'b';
    return '<div style="text-align:' + (gauche ? 'left' : 'center') + ';">'
      + tete
      + carnetHTML(gameId)
      + (g.duo ? (gauche ? blocAvecQui().replace(/justify-content:center/g, 'justify-content:flex-start') : blocAvecQui()) : '')
      + '<div class="awk-jx-lbl">' + esc(g.reglage).toUpperCase() + '</div>'
      + opts
      + '<div style="font-size:0.7em;color:#8391a7;margin:-4px 0 10px;text-align:center;">Touche un choix pour commencer</div>'
      + '<button class="awk-jx-annul" onclick="AwakGamesFermer()">Annuler</button>'
      + '</div>';
  }

  // ── SECTION DE L'ONGLET ENTRAÎNER ──────────────────────────────────
  // Construit les tuiles de jeux (réutilisé par le pop-up).
  function _gameTiles() {
    var rec = records();
    return Object.keys(GAMES).map(function (id) {
      var g = GAMES[id];
      var pastille = g.duo
        ? '<div style="position:absolute;top:7px;right:7px;background:rgba(168,85,247,0.2);border:1px solid rgba(168,85,247,0.4);color:#c4b5fd;border-radius:6px;padding:1px 5px;font-size:0.56em;font-weight:800;">À 2</div>'
        : (g.hebdo ? '<div style="position:absolute;top:7px;right:7px;background:rgba(251,191,36,0.16);border:1px solid rgba(251,191,36,0.35);color:#fbbf24;border-radius:6px;padding:1px 5px;font-size:0.56em;font-weight:800;">7j</div>' : '');
      return '<button onclick="AwakGamesPick(\'' + id + '\')" style="position:relative;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.10);border-radius:14px;padding:15px 11px;cursor:pointer;text-align:center;">'
        + pastille
        + '<div style="margin-bottom:6px;">' + icJeu(id, 26, g.duo ? '#c4b5fd' : '#93c5fd') + '</div>'
        + '<div style="font-size:0.83em;font-weight:900;color:#fff;margin-bottom:3px;">' + esc(g.name) + '</div>'
        + '<div style="font-size:0.66em;color:#94a3b8;line-height:1.35;">' + esc(g.desc) + '</div>'
        + (rec[id] && id === 'deathby' ? '<div style="margin-top:6px;font-size:0.62em;color:#fbbf24;font-weight:800;">Record : ' + rec[id] + ' min</div>' : '')
        + (resumeCarnet(id) ? '<div style="margin-top:4px;font-size:0.6em;color:#93c5fd;font-weight:800;">' + esc(resumeCarnet(id)) + '</div>' : '')
        + '</button>';
    }).join('');
  }

  // Carte compacte sur la page : un seul bouton qui ouvre le pop-up des jeux.
  function renderSection() {
    var host = document.getElementById('workoutGamesSection');
    if (!host) return;
    var nb = Object.keys(GAMES).filter(function (k) { return GAMES[k].mecanique !== 'grille'; }).length;   // v1568 : sans le Bingo
    if (jxStyle() !== 'avant') {
      host.innerHTML =
        '<div class="card" style="background:#0F1014;border:1px solid rgba(255,255,255,0.08);">'
        + '<h3 style="margin:0 0 3px;color:#f1f5f9;font-size:1.02em;font-weight:900;">Jeux d\'entraînement</h3>'
        + '<p style="margin:0 0 12px;color:#94a3b8;font-size:0.8em;">' + nb + ' formats ludiques, seul ou à deux.</p>'
        + '<div style="display:flex;gap:8px;margin-bottom:14px;">'
        + ['cartes', 'des', 'deathby', 'duel', 'roi'].map(function (id) {
            return '<div style="flex:1;aspect-ratio:1;border-radius:12px;background:#171a22;border:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;justify-content:center;">' + illu(id, 40) + '</div>';
          }).join('')
        + '</div>'
        + '<button onclick="AwakGamesOpenPicker()" style="width:100%;padding:14px;background:linear-gradient(135deg,#1d5fa8 0%,#60a8f0 100%);border:none;border-radius:14px;color:#ffffff;font-weight:900;font-size:0.95em;cursor:pointer;">Choisir un jeu</button>'
        + '</div>';
      return;
    }
    host.innerHTML =
      '<div class="card" style="background:linear-gradient(135deg,rgba(96,168,240,0.06) 0%,rgba(96,168,240,0.02) 100%);border:1px solid rgba(96,168,240,0.22);">'
      + '<div style="display:flex;align-items:center;gap:14px;">'
      +   '<div style="flex-shrink:0;line-height:1;">' + ic('manette', 32, '#60a8f0') + '</div>'
      +   '<div style="flex:1;min-width:0;">'
      +     '<h2 style="margin:0 0 3px;color:#93c5fd;">Jeux d\'entraînement</h2>'
      +     '<p style="margin:0;color:#94a3b8;font-size:0.82em;">' + nb + ' formats ludiques, adaptés à ton matériel et ta forme.</p>'
      +   '</div>'
      + '</div>'
      + '<button onclick="AwakGamesOpenPicker()" style="width:100%;margin-top:14px;padding:14px;background:linear-gradient(135deg,#1d5fa8 0%,#60a8f0 100%);border:none;border-radius:14px;color:#ffffff;font-weight:900;font-size:0.95em;cursor:pointer;">Choisir un jeu ›</button>'
      + '</div>';
  }

  // Pop-up listant tous les jeux.
  function AwakGamesOpenPicker() {
    var old = document.getElementById('awakGamesPicker');
    if (old) old.remove();
    var m = document.createElement('div');
    // 🧹 Fermer toute autre modale famille avant d'ouvrir celle-ci.
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    m.id = 'awakGamesPicker';
    m.className = 'modal active';
    // ⚠️ position:fixed + align-items:center EXPLICITES : la classe « modal »
    // ne suffisait pas — la fenêtre s'ouvrait collée en haut de l'écran.
    m.style.cssText = 'position:fixed;inset:0;z-index:11500;display:flex;'
      + 'align-items:center;justify-content:center;padding:16px;overflow-y:auto;'
      + 'background:rgba(0,0,0,0.86);backdrop-filter:blur(8px);';
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    var _st = jxStyle();
    if (_st !== 'avant') {
      jxCss();
      m.style.background = 'rgba(5,6,9,0.9)'; m.style.backdropFilter = 'none';
      m.innerHTML = pickerSobre(_st);
      document.body.appendChild(m);
      return;
    }
    m.innerHTML =
      '<div class="modal-content" style="max-width:560px;background:linear-gradient(160deg,#0a0e18,#0F1014);border:1px solid rgba(96,168,240,0.25);">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;">'
      +   '<h2 style="margin:0;color:#93c5fd !important;display:flex;align-items:center;gap:8px;">' + ic('manette', 22, '#93c5fd') + 'Jeux d\'entraînement</h2>'
      +   '<button onclick="var p=document.getElementById(\'awakGamesPicker\');if(p)p.remove();" aria-label="Fermer" style="flex-shrink:0;background:rgba(255,255,255,0.06);border:none;border-radius:10px;width:40px;height:40px;color:#94a3b8;font-size:1.3em;cursor:pointer;line-height:1;">×</button>'
      + '</div>'
      + '<p style="margin:0 0 12px;color:#94a3b8;font-size:0.84em;">Des formats ludiques pour casser la routine. Ils s\'adaptent à ton matériel et à ta forme.</p>'
      + bandeauRecompenses()
      + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:10px;">' + _gameTiles() + '</div>'
      + noteNiveau()
      + '</div>';
    document.body.appendChild(m);
  }

  // Parties jouées + étoiles : rappelle ce que les jeux rapportent.
  function bandeauRecompenses() {
    var tot = partiesTotal(), et = 0;
    try { et = typeof window.awakDefiEtoiles === 'function' ? window.awakDefiEtoiles() : 0; } catch (e) { _awkE(e); }
    var prochain = [10, 25, 50, 100].filter(function (x) { return x > tot; })[0];
    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;margin-bottom:14px;border-radius:12px;background:rgba(251,191,36,0.07);border:1px solid rgba(251,191,36,0.25);">'
      + ic('etoile', 20, '#fbbf24')
      + '<div style="flex:1;min-width:0;font-size:0.74em;color:#e2e8f0;line-height:1.4;"><b>' + tot + '</b> partie' + (tot > 1 ? 's' : '') + ' jouée' + (tot > 1 ? 's' : '') + ' · <b>' + et + '</b> étoile' + (et > 1 ? 's' : '')
      + '<div style="font-size:0.88em;color:#94a3b8;">' + (prochain ? 'Une étoile à ' + prochain + ' parties. ' : '') + ((typeof window.rpgEnabled === 'function' && window.rpgEnabled()) ? 'Chaque partie donne de l\'XP.' : '') + '</div></div></div>';
  }

  // Sélection depuis le pop-up : fermer le pop-up puis lancer le jeu.
  function AwakGamesPick(id) {
    var p = document.getElementById('awakGamesPicker');
    if (p) p.remove();
    AwakGamesOuvrir(id);
  }
  window.AwakGamesOpenPicker = AwakGamesOpenPicker;
  window.AwakGamesPick = AwakGamesPick;

  // ── CARTE POUR L'ONGLET FAMILLE (jeux à deux) ──────────────────────
  function renderFamilyCard() {
    var duos = Object.keys(GAMES).filter(function (id) { return GAMES[id].duo; });
    if (!duos.length) return '';
    return '<div style="background:linear-gradient(160deg,#16121f,#0d0d12);border:1px solid rgba(168,85,247,0.25);border-radius:18px;padding:20px;margin-bottom:14px;">'
      + '<div style="display:flex;align-items:center;gap:12px;">'
      +   '<div style="flex-shrink:0;line-height:1;">' + ic('manette', 30, '#c4b5fd') + '</div>'
      +   '<div style="flex:1;min-width:0;">'
      +     '<div style="font-size:1.05em;font-weight:900;color:#fff;margin-bottom:2px;">S\'entraîner à deux</div>'
      +     '<div style="font-size:0.78em;color:#94a3b8;">' + duos.length + ' formats pour se pousser mutuellement.</div>'
      +   '</div>'
      + '</div>'
      + '<button onclick="AwakGamesOpenFamilyPicker()" style="width:100%;margin-top:14px;padding:13px;background:linear-gradient(135deg,#1d5fa8 0%,#60a8f0 100%);border:none;border-radius:13px;color:#fff;font-weight:900;font-size:0.92em;cursor:pointer;">Jouer à deux ▸</button>'
      + '</div>';
  }

  // Tuiles des jeux à deux (pour le pop-up).
  function _familyDuoTiles() {
    var duos = Object.keys(GAMES).filter(function (id) { return GAMES[id].duo; });
    var rec = records();
    return duos.map(function (id) {
      var g = GAMES[id];
      return '<button onclick="AwakGamesFamilyPick(\'' + id + '\')" style="background:rgba(255,255,255,0.03);border:1px solid rgba(168,85,247,0.28);border-radius:13px;padding:14px 10px;cursor:pointer;text-align:center;min-width:0;">'
        + '<div style="margin-bottom:5px;">' + icJeu(id, 24, '#c4b5fd') + '</div>'
        + '<div style="font-size:0.82em;font-weight:900;color:#fff;">' + esc(g.name) + '</div>'
        + '<div style="font-size:0.64em;color:#94a3b8;line-height:1.3;margin-top:2px;">' + esc(g.desc) + '</div>'
        + (resumeCarnet(id) ? '<div style="margin-top:4px;font-size:0.6em;color:#c4b5fd;font-weight:800;">' + esc(resumeCarnet(id)) + '</div>' : '')

        + '</button>';
    }).join('');
  }

  // Pop-up des jeux à deux.
  function AwakGamesOpenFamilyPicker() {
    var old = document.getElementById('awakGamesFamilyPicker');
    if (old) old.remove();
    var m = document.createElement('div');
    // 🧹 Fermer toute autre modale famille avant d'ouvrir celle-ci.
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    m.id = 'awakGamesFamilyPicker';
    m.className = 'modal active';
    // ⚠️ position:fixed + align-items:center EXPLICITES : la classe « modal »
    // ne suffisait pas — la fenêtre s'ouvrait collée en haut de l'écran.
    m.style.cssText = 'position:fixed;inset:0;z-index:11500;display:flex;'
      + 'align-items:center;justify-content:center;padding:16px;overflow-y:auto;'
      + 'background:rgba(0,0,0,0.86);backdrop-filter:blur(8px);';
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    m.innerHTML =
      '<div class="modal-content" style="max-width:560px;background:linear-gradient(160deg,#12101a,#0d0d12);border:1px solid rgba(168,85,247,0.28);">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;">'
      +   '<h2 style="margin:0;color:#c4b5fd !important;display:flex;align-items:center;gap:8px;">' + ic('manette', 22, '#c4b5fd') + 'S\'entraîner à deux</h2>'
      +   '<button onclick="var p=document.getElementById(\'awakGamesFamilyPicker\');if(p)p.remove();" aria-label="Fermer" style="flex-shrink:0;background:rgba(255,255,255,0.06);border:none;border-radius:10px;width:40px;height:40px;color:#94a3b8;font-size:1.3em;cursor:pointer;line-height:1;">×</button>'
      + '</div>'
      + '<p style="margin:0 0 16px;color:#94a3b8;font-size:0.84em;">' + Object.keys(GAMES).filter(function (k) { return GAMES[k].duo; }).length + ' formats pensés pour se pousser mutuellement.</p>'
      + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">' + _familyDuoTiles() + '</div>'
      + '</div>';
    document.body.appendChild(m);
  }
  function AwakGamesFamilyPick(id) {
    var p = document.getElementById('awakGamesFamilyPicker');
    if (p) p.remove();
    AwakGamesOuvrir(id);
  }
  window.AwakGamesOpenFamilyPicker = AwakGamesOpenFamilyPicker;
  window.AwakGamesFamilyPick = AwakGamesFamilyPick;

  // Explique pourquoi le choix d'exercices est limité, et ce qu'un palier
  // supérieur apporterait — sans culpabiliser ni pousser à forcer.
  function noteNiveau() {
    var c = compteParNiveau();
    if (!c) return '';
    return '<div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:rgba(56,189,248,0.07);border:1px solid rgba(56,189,248,0.22);">'
      + '<div style="font-size:0.76em;color:#7dd3fc;line-height:1.5;">'
      +   '<b>' + c.actuel + ' exercices</b> correspondent à ton niveau (' + esc(c.nomActuel) + '). '
      +   'Les jeux piochent uniquement dedans, pour te proposer des mouvements que tu maîtrises.'
      + '</div>'
      + '<div style="font-size:0.74em;color:#94a3b8;line-height:1.5;margin-top:6px;">'
      +   'En passant à <b style="color:#cbd5e1;">' + esc(c.nomSuivant) + '</b>, tu en débloquerais <b style="color:#60a8f0;">' + c.gain + ' de plus</b> — à ne faire que si tu te sens à l\'aise avec les mouvements actuels.'
      + '</div>'
      + '<button onclick="AwakGamesOuvrirNiveau()" style="margin-top:10px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.3);color:#7dd3fc;border-radius:10px;padding:8px 13px;font-size:0.74em;font-weight:800;cursor:pointer;">Changer mon niveau ›</button>'
      + '</div>';
  }

  window.AwakGamesOuvrirNiveau = function () {
    try {
      if (typeof window.showProfileSetup === 'function') { window.showProfileSetup(); return; }
      if (typeof window.switchTab === 'function') window.switchTab('settings');
    } catch (e) { _awkE(e); }
  };

  window.AwakGames = {
    compteParNiveau: compteParNiveau,
    renderFamilyCard: renderFamilyCard,
    GAMES: GAMES, MECANIQUES: MECANIQUES,
    pool: pool, renderSection: renderSection, demarrer: demarrer,
    bingo: chargerBingo, bingoAuto: bingoAuto, carnet: carnet
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderSection);
  else renderSection();
})();
