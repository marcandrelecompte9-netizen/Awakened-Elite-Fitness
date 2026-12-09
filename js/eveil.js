/* ============================================================================
 *  AWAKENED — 🌅 PARCOURS DE L'ÉVEIL
 *  Accompagnement A→Z d'un débutant complet sur 4 semaines :
 *  entraînement + sommeil + repas + rythme de vie, personnalisé par un
 *  questionnaire à l'inscription, fondé sur des principes documentés :
 *    • Habitudes : commencer PETIT et une à la place à la fois
 *      (formation d'habitude ≈ 66 jours en moyenne, Lally et al. 2010 ;
 *      approche « tiny habits », BJ Fogg).
 *    • Sommeil : 7-9 h recommandées (National Sleep Foundation) ; la
 *      RÉGULARITÉ des horaires compte autant que la durée ; décaler le
 *      coucher progressivement (~30 min) plutôt que brutalement.
 *    • Activité : la marche quotidienne (NEAT) est le levier n°1 des
 *      débutants ; 2-3 séances courtes full-body suffisent pour progresser
 *      (surcharge progressive douce).
 *    • Repas : viser une source de protéines à chaque repas (~1,6 g/kg/j
 *      pour la recomposition, Morton et al. 2018) et des légumes à 2 repas,
 *      plutôt que compter les calories (adhérence > précision).
 *
 *  🧒 PROFILS ENFANTS (< 13 ans) : les leçons hebdomadaires sont remplacées
 *  par LESSONS_CHILD. Le parcours adulte enseigne la surcharge progressive et
 *  un objectif protéique chiffré — deux notions à ne PAS transmettre à un
 *  enfant. La version enfant garde les mêmes 4 semaines et les mêmes séances
 *  (déjà au poids du corps), mais parle de variété, de sommeil et d'écoute de
 *  la faim plutôt que de charge et de grammes.
 *
 *  AUCUNE imposition : le parcours est proposé à l'inscription, activable
 *  et abandonnable à tout moment. Stockage : localStorage 'awakEveilJourney'.
 * ========================================================================== */
(function (global) {
  'use strict';

  var LS_KEY = 'awakEveilJourney';
  // v1402 : version jeune (questionnaire, quêtes, leçons) pour tout profil de
  // moins de 18 ans, pas seulement < 13 : un ado de 14 ans ne doit pas se faire
  // demander s'il a des enfants à la maison ni ses horaires de travail.
  function _mineur() {
    try {
      var Y = window.AwakYouth; if (!Y) return false;
      if (Y.isChild && Y.isChild()) return true;
      var a = Y._age ? Y._age() : null;
      return a !== null && a !== undefined && a < 18;
    } catch (e) { return false; }
  }
  var DAY = 24 * 60 * 60 * 1000;

  function _get() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { return null; }
  }
  function _save(j) { try { localStorage.setItem(LS_KEY, JSON.stringify(j)); } catch (e) { _awkE(e); } }
  function _todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function _toast(m, t, d) { if (typeof global.showToast === 'function') global.showToast(m, t || 'info', d || 3000); }

  // ── QUESTIONNAIRE ──────────────────────────────────────────────────────
  // 🧒 QUESTIONNAIRE ENFANT — le questionnaire adulte demande les horaires de
  // TRAVAIL, s'il y a des ENFANTS à charge, l'heure de coucher choisie et les
  // habitudes de repas. Un enfant ne décide de rien de tout ça : ces questions
  // n'ont pas de réponse pour lui, et ses réponses au hasard fausseraient le
  // parcours. On lui demande ce qu'il sait : ce qu'il aime, quand il bouge.
  var QUESTIONS_CHILD = [
    { id: 'exp',    q: 'Est-ce que tu fais déjà du sport ?',
      opts: [['jamais', '🌱 Pas vraiment'], ['parfois', '🙂 De temps en temps'], ['souvent', '💪 Souvent']] },
    { id: 'days',   q: 'Combien de jours par semaine tu veux bouger ?',
      opts: [['2', '2 jours'], ['3', '3 jours'], ['4', '4 jours']] },
    { id: 'moment', q: 'Quand est-ce que tu as le plus d\'énergie ?',
      opts: [['matin', '🌅 Le matin'], ['midi', '☀️ Le midi'], ['soir', '🌆 En fin de journée']] },
    { id: 'aime',   q: 'Qu\'est-ce que tu préfères ?',
      opts: [['jeux', '🎮 Les jeux et les défis'], ['sport', '⚽ Le sport'], ['dehors', '🌳 Être dehors']] },
    { id: 'avec',   q: 'Tu préfères bouger comment ?',
      opts: [['seul', '🧍 Tout seul'], ['famille', '👨‍👩‍👧 Avec ma famille'], ['amis', '👦 Avec des amis']] }
  ];

  var QUESTIONS = [
    { id: 'exp',    q: 'As-tu déjà fait du sport régulièrement ?', opts: [['jamais', '🌱 Jamais vraiment'], ['longtemps', '⏳ Il y a longtemps'], ['recent', '💪 Un peu récemment']] },
    { id: 'days',   q: 'Combien de jours par semaine peux-tu bouger ?', opts: [['2', '2 jours'], ['3', '3 jours'], ['4', '4 jours']] },
    // v1303 : pour tout le monde (articulations, voisins, poids, âge…) — jamais déduit en silence
    { id: 'sauts',  q: 'Les sauts (jumping jacks, course sur place), ça te va ?', opts: [['oui', 'Oui, ça me va'], ['non', 'Plutôt sans sauts, plus doux pour les articulations']] },
    { id: 'moment', q: 'Quel moment de la journée te convient le mieux ?', opts: [['matin', '🌅 Le matin'], ['midi', '☀️ Le midi'], ['soir', '🌆 Le soir']] },
    { id: 'work',   q: 'Tes horaires de travail / d\'occupation ?', opts: [['jour', '🏢 De jour'], ['soir', '🌃 De soir'], ['nuit', '🌙 De nuit'], ['variable', '🔀 Variables']] },
    { id: 'kids',   q: 'Des enfants à la maison ?', opts: [['non', 'Non'], ['bebe', '👶 Oui, en bas âge (0-3 ans)'], ['enfants', '🧒 Oui, jeunes (4-12 ans)'], ['ados', '🧑 Oui, des ados']] },
    { id: 'dodo',   q: 'Tu te couches habituellement vers…', opts: [['avant22', 'Avant 22 h'], ['22-23', '22 h – 23 h'], ['23-24', '23 h – minuit'], ['apres24', 'Après minuit']] },
    { id: 'reveil', q: 'Au réveil, tu te sens généralement…', opts: [['repose', '😊 Reposé(e)'], ['moyen', '😐 Moyen'], ['fatigue', '🥱 Fatigué(e)']] },
    { id: 'gout',   q: 'Qu\'est-ce qui t\'attire le plus ?', opts: [['cardio', '🏃 Bouger, cardio'], ['renfo', '💪 Me renforcer'], ['deux', '⚡ Les deux'], ['sais-pas', '🤷 Je ne sais pas encore']] },
    { id: 'repas',  q: 'Côté repas, ton plus gros défi ?', opts: [['saute', '⏭️ Je saute des repas'], ['grignote', '🍪 Je grignote beaucoup'], ['peu', '🥦 Peu de légumes / protéines'], ['ok', '👍 Ça va plutôt bien']] },
    // Intention d'implémentation (Gollwitzer 1999) : lier l'action à un déclencheur
    // concret du quotidien double environ le taux de passage à l'acte.
    { id: 'anchor', q: 'Dernière chose. Ta séance viendra juste après…', opts: [['reveil', '⏰ Mon réveil'], ['cafe', '☕ Mon café du matin'], ['lunch', '🍽️ Le dîner'], ['travail', '🏢 La fin du travail'], ['souper', '🌆 Le souper']] }
  ];
  var ANCHOR_LABELS = { reveil: 'ton réveil', cafe: 'ton café du matin', lunch: 'le dîner', travail: 'la fin du travail', souper: 'le souper', 'dodo-enfants': 'le coucher des enfants' };

  // ── SÉANCES (noms EXACTEMENT canoniques — vérifiés contre exercises.js) ─
  // Progression douce : durées et exigence qui montent semaine par semaine.
  var SESSIONS = {
    1: { title: 'Fondations', items: [
      ['Marche sur place', 90], ['Squats poids corps légers', 35], ['Pompes genoux lentes', 30],
      ['Glute bridge léger', 35], ['Planche courte', 20], ['Dead bug lent', 35]] },
    2: { title: 'Prise de rythme', items: [
      ['Marche sur place', 90], ['Squat classique', 40], ['Pompes genoux lentes', 35],
      ['Glute Bridge', 40], ['Planche', 25], ['Superman', 35]] },
    3: { title: 'Montée en puissance', items: [
      ['Jumping jacks', 45], ['Squat classique', 45], ['Pompes classiques', 35],
      ['Fentes arrière', 45], ['Planche', 30], ['Dead bug', 40], ['Superman', 40]] },
    4: { title: 'Nouveau départ', items: [
      ['High knees', 45], ['Squat classique', 50], ['Pompes classiques', 40],
      ['Fentes arrière', 50], ['Mountain climbers', 35], ['Planche', 35], ['Glute Bridge', 45], ['Superman', 40]] }
  };
  // Variante selon le goût : cardio → un item dynamique de plus en ouverture.
  var CARDIO_OPENERS = { 1: ['Montées de genoux sur place', 30], 2: ['Jumping jacks', 35], 3: ['High knees', 40], 4: ['Jumping jacks', 45] };

  // ── QUÊTES D'HABITUDES (introduites progressivement : 2 en S1 → 4 en S4,
  //    car changer UNE chose à la fois tient mieux que tout changer d'un coup) ─
  // 🧒 QUÊTES ENFANT (< 13 ans)
  // Les quêtes adultes parlent d'enfants à charge, de travail de nuit, de
  // protéines et de « 1,5 à 2 L d'eau » — des repères calibrés pour un adulte
  // autonome. Un enfant ne décide ni de son heure de coucher ni de ses repas :
  // lui donner ces objectifs le met en échec sur des choses qu'il ne contrôle
  // pas. On vise donc ce qui dépend VRAIMENT de lui : bouger, dormir assez,
  // boire, et faire les choses avec sa famille.
  function _buildQuestsChild() {
    return [
      { id: 'sleep', emoji: '😴', label: 'Aller au lit à l\'heure, sans écran avant', week: 1 },
      { id: 'move',  emoji: '🤸', label: 'Bouger 30 minutes aujourd\'hui (jeu, sport, vélo)', week: 1 },
      { id: 'water', emoji: '💧', label: 'Boire de l\'eau quand j\'ai soif', week: 2 },
      { id: 'play',  emoji: '👨‍👩‍👧', label: 'Faire une activité avec quelqu\'un de ma famille', week: 2 },
      { id: 'veg',   emoji: '🥕', label: 'Goûter à tout ce qu\'il y a dans mon assiette', week: 3 },
      { id: 'sun',   emoji: '☀️', label: 'Passer un moment dehors', week: 3 }
    ];
  }

  function _buildQuests(a) {
    // 🧒 Aiguillage : un profil enfant reçoit ses propres quêtes.
    try {
      if (_mineur()) {
        return _buildQuestsChild();
      }
    } catch (e) { _awkE(e); }
    var q = [];
    // 1. Sommeil — toujours en premier : c'est le multiplicateur de tout le reste.
    var lateOrTired = (a.dodo === 'apres24' || a.dodo === '23-24' || a.reveil === 'fatigue');
    if (a.kids === 'bebe') {
      // 👶 Sommeil fragmenté : « couche-toi plus tôt » est inapplicable.
      // La science du sommeil parental : maximiser la FENÊTRE totale, siestes incluses.
      q.push({ id: 'sleep', emoji: '👶', label: 'Récupérer dès que possible (sieste comptée !)', week: 1 });
    } else if (a.work === 'nuit') {
      q.push({ id: 'sleep', emoji: '🌙', label: 'Dormir dans le noir complet (rideaux/masque)', week: 1 });
    } else if (lateOrTired) {
      q.push({ id: 'sleep', emoji: '🛏️', label: 'Me coucher 30 min plus tôt que d\'habitude', week: 1 });
    } else {
      q.push({ id: 'sleep', emoji: '🛏️', label: 'Garder la même heure de coucher (±30 min)', week: 1 });
    }
    // 2. Repas — ciblé sur LE défi déclaré.
    var mealMap = {
      saute:   { emoji: '🍽️', label: 'Prendre 3 vrais repas aujourd\'hui' },
      grignote:{ emoji: '🍎', label: 'Prévoir 1 collation saine (fruit, yogourt, noix)' },
      peu:     { emoji: '🥦', label: 'Protéines + légumes à 2 repas' },
      ok:      { emoji: '💧', label: 'Boire 1,5 à 2 L d\'eau' }
    };
    var m = mealMap[a.repas] || mealMap.ok;
    q.push({ id: 'meal', emoji: m.emoji, label: m.label, week: 1 });
    // 3. Marche (semaine 2+) — avec les enfants si présents : l'activité
    // parent-enfant est un des meilleurs prédicteurs d'adhérence des deux.
    if (a.kids === 'bebe') {
      q.push({ id: 'walk', emoji: '👶', label: 'Marcher 20 min (la poussette compte !)', week: 2 });
    } else if (a.kids === 'enfants') {
      q.push({ id: 'walk', emoji: '🚶', label: 'Sortir 20 min avec les enfants (marche, parc, jeu)', week: 2 });
    } else {
      q.push({ id: 'walk', emoji: '🚶', label: 'Marcher 20 min (dehors si possible)', week: 2 });
    }
    // 4. Semaine 3+ — la 4e habitude selon le profil.
    if (a.dodo === 'apres24' || a.reveil === 'fatigue') {
      q.push({ id: 'screen', emoji: '📵', label: 'Écrans éteints 30 min avant le coucher', week: 3 });
    } else if (a.kids === 'enfants' || a.kids === 'ados') {
      q.push({ id: 'family', emoji: '🤸', label: '10 min de jeu actif en famille', week: 3 });
    } else if (a.repas !== 'ok') {
      q.push({ id: 'water', emoji: '💧', label: 'Boire 1,5 à 2 L d\'eau', week: 3 });
    } else {
      q.push({ id: 'veg', emoji: '🥗', label: 'Des légumes à 2 repas', week: 3 });
    }
    return q;
  }

  // ── MINI-LEÇONS HEBDO (le « pourquoi » scientifique, en 4 phrases) ──────
  // ══════════════════════════════════════════════════════════════════
  // 🧒 LEÇONS ENFANT (< 13 ans)
  // ------------------------------------------------------------------
  // Le parcours adulte enseigne la SURCHARGE PROGRESSIVE et un objectif
  // protéique chiffré (1,6 g/kg). Deux notions calibrées pour un adulte
  // qui cherche l'hypertrophie — et deux mauvaises idées à transmettre à
  // un enfant : on ne l'oriente pas vers l'augmentation de charge, et on
  // ne lui donne pas d'objectif alimentaire quantifié.
  // Mêmes 4 semaines, même mécanique : seul le CONTENU change.
  // ══════════════════════════════════════════════════════════════════
  var LESSONS_CHILD = {
    1: { t: '🌱 Un peu, tous les jours',
         b: 'Le secret, ce n\'est pas de faire beaucoup d\'un coup : c\'est de revenir souvent. Même 10 minutes comptent. Ton corps aime les habitudes régulières bien plus que les grosses journées suivies de rien.' },
    2: { t: '😴 Tu grandis pendant que tu dors',
         b: 'C\'est la nuit que ton corps répare et construit. Le sommeil est ton meilleur allié — encore plus à ton âge qu\'à celui des adultes. Vise des nuits complètes et régulières.' },
    3: { t: '🍎 Mange de tout, à ta faim',
         b: 'Pas de calcul, pas de régime : ton corps grandit et il a besoin d\'un peu de tout. Des fruits, des légumes, des féculents, des protéines. Écoute ta faim — elle sait ce qu\'elle fait.' },
    4: { t: '🤸 Varier vaut mieux que forcer',
         b: 'Tu progresses en essayant des mouvements NOUVEAUX, pas en soulevant plus lourd. Cours, saute, grimpe, joue. Plus tu varies, plus tu deviens agile, rapide et solide.' }
  };

  var LESSONS = {
    1: { t: '🌱 Petit mais tous les jours', b: 'Une habitude met en moyenne environ 66 jours à devenir automatique (étude de Lally, 2010). C\'est pour ça qu\'on commence volontairement petit : des séances courtes et 2 habitudes seulement. Rater un jour ne casse rien — c\'est la répétition sur la durée qui compte. Ton seul objectif cette semaine : te présenter.' },
    2: { t: '😴 Le muscle se construit la nuit', b: 'Pendant le sommeil profond, ton corps sécrète l\'hormone de croissance qui répare muscles et tissus. Vise 7 à 9 heures, mais surtout des horaires RÉGULIERS : se coucher à heure fixe compte autant que la durée. Un coucher décalé de 30 min à la fois est bien plus tenable qu\'un changement brutal. Bien dormir, c\'est déjà s\'entraîner.' },
    3: { t: '🥩 Les protéines, tes briques', b: 'Pour construire ou garder du muscle, la recherche converge vers ~1,6 g de protéines par kilo de poids par jour (méta-analyse de Morton, 2018). Le plus simple : une source de protéines à CHAQUE repas — œufs, poulet, poisson, tofu, légumineuses, yogourt grec. Les protéines rassasient aussi plus longtemps, ce qui calme les fringales. Pas besoin de compter les calories : compose des assiettes équilibrées.' },
    4: { t: '📈 La surcharge progressive', b: 'Ton corps s\'adapte à ce qu\'on lui demande : pour continuer à progresser, il faut augmenter PETIT à petit — une répétition, quelques secondes, un peu plus de contrôle. C\'est le principe de surcharge progressive, la base de tout entraînement efficace. Ces 4 semaines t\'ont lancé — mais souviens-toi : une habitude s\'ancre vers ~66 jours. Tu as posé les fondations, et la suite se construit dans le plan hebdomadaire qui prend le relais avec ce principe intégré. Tu n\'es plus un débutant : tu es en chemin.' }
  };

  // ── ÉTAT & CYCLE DE VIE ────────────────────────────────────────────────
  // 🧒 Renvoie le jeu de leçons adapté à l'âge du profil actif.
  function _lessons() {
    try {
      if (_mineur()) {
        return LESSONS_CHILD;
      }
    } catch (e) { _awkE(e); }
    return LESSONS;
  }

  function eveilActive() { var j = _get(); return !!(j && j.active); }
  // v1301 : jours du CALENDRIER (minuit local), pas des tranches de 24 h depuis
  // l'heure de départ. Avant, commencé un soir à 20 h, le « jour 1 » durait
  // jusqu'au lendemain 20 h : la séance du jour 1 (toujours un jour de séance)
  // revenait le lendemain matin, et le jour affiché ne suivait pas la date.
  function _minuit(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function eveilDayNum(j) { return Math.round((_minuit(Date.now()) - _minuit(j.start)) / DAY) + 1; }   // 1-28+
  function eveilWeek(j) { return Math.min(4, Math.floor((eveilDayNum(j) - 1) / 7) + 1); } // 1-4
  function eveilDone(j) { return eveilDayNum(j) > 28; }

  function eveilStart(answers) {
    var days = { '2': [1, 4], '3': [1, 3, 5], '4': [1, 3, 5, 6] }[answers.days] || [1, 3, 5]; // jours ISO (lun=1)
    _save({
      active: true, start: Date.now(), answers: answers,
      workDays: days, quests: _buildQuests(answers), checks: {}, sessionsDone: {}
    });
    _toast('🌅 Parcours de l\'Éveil commencé — 4 semaines, on avance ensemble', 'success', 4500);
    _majReglages();
    if (typeof global.updateHomeStats === 'function') global.updateHomeStats();
  }
  function eveilAffinerFin(answers) {
    var j = _get(); if (!j) return;
    j.answers = answers; j.profilComplet = true;
    j.quests = _buildQuests(answers);
    _save(j);
    _toast('Parcours ajusté à ton quotidien', 'success', 3000);
    var el = document.getElementById('eveilJourneyCard');
    if (el) el.innerHTML = eveilRenderHomeCard();
  }
  function eveilStop() {
    var j = _get(); var fini = !!(j && eveilDone(j));
    if (j) { j.active = false; _save(j); }
    _toast(fini ? 'Bravo ! Le plan hebdomadaire prend le relais.'
                : 'Parcours de l\'Éveil arrêté. Tu peux le relancer dans Réglages.', fini ? 'success' : 'info', 3500);
    _majReglages();
    if (typeof global.updateHomeStats === 'function') global.updateHomeStats();
  }

  // Prolonger en douceur : la personne ne se sent pas encore prête à passer
  // au plan hebdomadaire. On recule le départ de 2 semaines → elle repasse
  // en semaine 3 (séances qui progressent, mais toujours accompagnées).
  function eveilExtend() {
    var j = _get(); if (!j) return;
    j.start = (j.start || Date.now()) + 14 * DAY;   // recule → retour en semaine 3
    j.extended = (j.extended || 0) + 1;
    _save(j);
    _toast('🌱 2 semaines de plus, à ton rythme. Rien ne presse — on continue ensemble.', 'success', 4000);
    if (typeof global.updateHomeStats === 'function') global.updateHomeStats();
  }

  // ── OFFRE À L'INSCRIPTION ──────────────────────────────────────────────
  var _offreEssais = 0;
  function eveilMaybeOffer() {
    if (eveilActive()) return;
    // (clé déjà propre à chaque profil : switchProfile l'échange via GAME_KEYS)
    if (localStorage.getItem('awakEveilOffered') === '1') return;
    // v1413 : attend que le guide du jeu / l'intro soient fermés (avant : les deux fenêtres en même temps)
    try {
      var occupe = ['awakGameGuideOverlay', 'awakEpicIntroOverlay', '_premOnbOverlay', 'storyOverlay', 'awakLimitModal'].some(function (i) { return !!document.getElementById(i); })
        || (global.AwakCine && global.AwakCine.anyOpen && global.AwakCine.anyOpen());
      if (occupe && _offreEssais++ < 240) { setTimeout(eveilMaybeOffer, 700); return; }
    } catch (e) { _awkE(e); }
    localStorage.setItem('awakEveilOffered', '1');
    // v1399/v1400 : proposé aux Débutants seulement (« Nouveau dans l'entraînement ? »).
    // Il reste accessible dans les Réglages.
    try { var up = typeof global.getUserProfile === 'function' ? (global.getUserProfile() || {}) : {}; if (up.level && up.level !== 'beginner') return; if ((up.aime || []).indexOf('boxe') >= 0) return; } catch (e) { _awkE(e); }   // v1400 : Débutants seulement · v1403 : pas si Boxe cochée (sa semaine de boxe a son propre plan)
    var ov = document.createElement('div');
    ov.id = 'eveilOfferModal';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(4,6,12,0.88);backdrop-filter:blur(6px);z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;';
    ov.innerHTML = '<div style="max-width:400px;width:100%;background:linear-gradient(165deg,#0F1014,#141826);border:1px solid rgba(168,85,247,0.35);border-radius:20px;padding:26px 22px;text-align:center;">'
      + '<div style="font-size:2.6em;">🌅</div>'
      + '<h3 style="margin:10px 0 8px;color:#fff;font-size:1.15em;">Le Parcours de l\'Éveil</h3>'
      + '<p style="margin:0 0 6px;color:#cbd5e1;font-size:0.85em;line-height:1.5;">Nouveau dans l\'entraînement ? Pendant <strong>4 semaines</strong>, je t\'accompagne de A à Z : séances toutes simples qui progressent, sommeil, repas, rythme de vie.</p>'
      + '<p style="margin:0 0 18px;color:#94a3b8;font-size:0.75em;line-height:1.45;">Quelques questions sur ton quotidien, et tout est construit pour TOI. Fondé sur des principes documentés, jamais imposé.</p>'
      + '<button onclick="awakEveilStartQuestionnaire()" style="width:100%;background:linear-gradient(135deg,#1d5fa8,#60a8f0);border:none;color:#ffffff;border-radius:12px;padding:13px;font-size:0.92em;font-weight:800;cursor:pointer;margin-bottom:9px;">✨ Je commence l\'Éveil</button>'
      + '<button onclick="document.getElementById(\'eveilOfferModal\').remove()" style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.13);color:#94a3b8;border-radius:12px;padding:11px;font-size:0.82em;font-weight:700;cursor:pointer;">Je connais déjà, non merci</button>'
      + '</div>';
    document.body.appendChild(ov);
  }

  // ── QUESTIONNAIRE (assistant plein écran, une question à la fois) ──────
  // 🧒 Renvoie le questionnaire adapté à l'âge du profil actif.
  // v1404 : 4 questions essentielles pour démarrer ; les autres (horaires, enfants,
  // sommeil, goûts, repas, déclencheur) plus tard, depuis la carte (« Affiner mon parcours »).
  var ESSENTIELLES = ['exp', 'days', 'sauts', 'moment'];
  function _questions(mode) {
    try {
      if (_mineur()) {
        return QUESTIONS_CHILD;
      }
    } catch (e) { _awkE(e); }
    if (mode === 'suite') return QUESTIONS.filter(function (q) { return ESSENTIELLES.indexOf(q.id) < 0; });
    return QUESTIONS.filter(function (q) { return ESSENTIELLES.indexOf(q.id) >= 0; });
  }
  function _aAffiner(j) {
    try { return !!(j && j.active && !_mineur() && !j.profilComplet && !j.answers.kids); } catch (e) { return false; }
  }

  function eveilStartQuestionnaire(mode) {
    var old = document.getElementById('eveilOfferModal'); if (old) old.remove();
    var oldQ = document.getElementById('eveilQuizModal'); if (oldQ) oldQ.remove();
    mode = mode === 'suite' ? 'suite' : '';
    var j0 = mode ? _get() : null;
    var answers = mode && j0 ? Object.assign({}, j0.answers || {}) : {}; var idx = 0;
    var _qs = _questions(mode);
    // v1627 : réponses déjà connues par l'inscription → pas redemandées (4 questions → 1).
    // Niveau Débutant = peu ou pas de sport ; jours = rythme choisi (2 à 4) ;
    // sauts = selon « Pas d'impact / de saut » dans Mes limitations.
    if (!mode && !_mineur()) {
      try {
        var up = (typeof global.getUserProfile === 'function' && global.getUserProfile()) || {};
        if (up.level === 'beginner') answers.exp = 'jamais';
        var f = parseInt(up.weeklyGoal, 10);
        if (f) answers.days = String(Math.max(2, Math.min(4, f)));
        var lim = (global.AwakLimitations && typeof global.AwakLimitations.get === 'function') ? (global.AwakLimitations.get() || []) : null;
        if (lim) answers.sauts = lim.indexOf('impact') >= 0 ? 'non' : 'oui';
      } catch (e) { _awkE(e); }
      _qs = _qs.filter(function (q) { return answers[q.id] == null; });
      if (!_qs.length) { ov0Fin(); return; }
    }
    function ov0Fin() { eveilStart(answers); }
    var ov = document.createElement('div');
    ov.id = 'eveilQuizModal';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(4,6,12,0.92);backdrop-filter:blur(6px);z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;';
    document.body.appendChild(ov);

    function render() {
      var Q = _qs[idx];
      var opts = Q.opts.slice();
      // 👨‍👧 Parents de jeunes enfants : le coucher des enfants est souvent
      // LE créneau réaliste — on l'ajoute comme ancre possible.
      if (Q.id === 'anchor' && (answers.kids === 'bebe' || answers.kids === 'enfants')) {
        opts.push(['dodo-enfants', '🌙 Le coucher des enfants']);
      }
      var pct = Math.round(idx / _qs.length * 100);
      ov.innerHTML = '<div style="max-width:400px;width:100%;background:linear-gradient(165deg,#0F1014,#141826);border:1px solid rgba(168,85,247,0.3);border-radius:20px;padding:24px 22px;">'
        + '<div style="height:5px;background:rgba(255,255,255,0.07);border-radius:4px;overflow:hidden;margin-bottom:18px;"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#a855f7,#7c3aed);border-radius:4px;transition:width 0.3s;"></div></div>'
        + '<div style="font-size:0.68em;color:#a855f7;font-weight:800;letter-spacing:1px;margin-bottom:6px;">QUESTION ' + (idx + 1) + ' / ' + _qs.length + '</div>'
        + '<h3 style="margin:0 0 16px;color:#fff;font-size:1.02em;line-height:1.35;">' + Q.q + '</h3>'
        + '<div style="display:grid;gap:9px;">'
        + opts.map(function (o) {
            return '<button data-val="' + o[0] + '" style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.13);color:#e2e8f0;border-radius:12px;padding:13px 14px;font-size:0.88em;font-weight:700;cursor:pointer;text-align:left;transition:border-color 0.2s;">' + o[1] + '</button>';
          }).join('')
        + '</div>'
        + (idx > 0 ? '<button id="eveilQuizBack" style="margin-top:14px;background:none;border:none;color:#8391a7;font-size:0.78em;cursor:pointer;">← Retour</button>' : '')
        + '</div>';
      ov.querySelectorAll('button[data-val]').forEach(function (b) {
        b.onclick = function () {
          answers[Q.id] = b.getAttribute('data-val');
          idx++;
          if (idx >= _qs.length) {
            ov.remove();
            if (mode === 'suite') eveilAffinerFin(answers); else eveilStart(answers);
          }
          else render();
        };
      });
      var back = document.getElementById('eveilQuizBack');
      if (back) back.onclick = function () { idx--; render(); };
    }
    render();
  }

  // ── SÉANCE DU JOUR ─────────────────────────────────────────────────────
  function _isWorkDay(j) {
    // v1236 : le JOUR 1 est toujours un jour de séance. Commencer le parcours
    // un jour « de repos » affichait « Jour de récupération » dès le départ.
    if (eveilDayNum(j) === 1) return true;
    var iso = new Date().getDay(); iso = iso === 0 ? 7 : iso; // dim=7
    return j.workDays.indexOf(iso) >= 0;
  }
  // ── CHECK-IN QUOTIDIEN (1 tap) — intervention adaptative « au bon moment » :
  //    le ressenti du jour module gentiment la séance au lieu de l'imposer.
  function eveilSetMood(m) {
    var j = _get(); if (!j) return;
    j.mood = j.mood || {};
    j.mood[_todayKey()] = m;
    _save(j);
    var msgs = { good: '💪 Belle énergie — profites-en !', mid: '👍 Noté. On fait simple et bien.', tired: '🌿 Noté — la séance du jour sera adoucie. Même 10 minutes comptent.' };
    _toast(msgs[m] || 'Noté !', 'info', 2800);
    var el = document.getElementById('eveilJourneyCard');
    if (el) el.innerHTML = eveilRenderHomeCard();
  }
  function _todayMood(j) { return (j.mood || {})[_todayKey()] || null; }

  // ── MODE SILENCIEUX 🤫 ─────────────────────────────────────────────────
  // Quand la séance se fait après le coucher des enfants (ancre
  // « dodo-enfants ») ou qu'un bébé dort à toute heure dans le logement,
  // les exercices à IMPACTS (sauts, course sur place) sont remplacés par
  // des équivalents au sol, sans bruit — même stimulus, zéro réveil.
  var QUIET_SWAPS = {
    'Jumping jacks': 'Marche sur place',
    'High knees': 'Mountain climbers',
    'Montées de genoux sur place': 'Pas chassés latéraux'   // v1399 : cardio doux (avant : Dead bug, en double avec « Dead bug lent »)
  };
  // Détection automatique (contexte enfants)…
  function _quietAuto(j) {
    return j.answers.anchor === 'dodo-enfants' || j.answers.kids === 'bebe';
  }
  // …mais l'utilisateur garde le dernier mot (pièce insonorisée, sous-sol,
  // maison de plain-pied…) : quietOff=true désactive les remplacements.
  function _quietMode(j) {
    return _quietAuto(j) && j.quietOff !== true;
  }
  function eveilToggleQuiet() {
    var j = _get(); if (!j) return;
    j.quietOff = !j.quietOff;
    _save(j);
    _toast(j.quietOff ? '🔊 Sauts autorisés — séances complètes rétablies' : '🤫 Mode silencieux réactivé', 'info', 2800);
    var el = document.getElementById('eveilJourneyCard');
    if (el) el.innerHTML = eveilRenderHomeCard();
  }
  function _applyQuiet(items, j) {
    if (!_quietMode(j)) return items;
    var seen = {};
    var out = [];
    items.forEach(function (it) {
      var name = QUIET_SWAPS[it[0]] || it[0];
      if (seen[name]) return; // dédupliquer si le remplacement crée un doublon
      seen[name] = 1;
      out.push(it[2] ? [name, it[1], it[2]] : [name, it[1]]);
    });
    return out;
  }

  // Passages par exercice : 2 les 2 premières semaines, 3 ensuite.
  // Fatigué aujourd'hui → un passage de moins (jamais moins de 1).
  function _seriesSemaine(wk, j) {
    var n = wk <= 2 ? 2 : 3;
    if (_todayMood(j) === 'tired') n = Math.max(1, n - 1);
    return n;
  }
  // Durée réelle estimée (min), même logique que l'écran de préparation.
  function _dureeSeance(j) {
    var w = _buildTodayWorkout(j), sec = 0;
    w.exercises.forEach(function (ex) {
      var n = ex.sets || 1;
      sec += n * (ex.duration || 30) + (n - 1) * w.restBetweenSets + 10;
    });
    return Math.max(1, Math.round(sec / 60));
  }
  // ── LIMITATIONS ET DOULEURS (v1302) ───────────────────────────────────
  // Les séances de l'Éveil sont des listes fixes : elles ne passaient pas par
  // « Mes limitations » ni par « Où as-tu mal ? ». Chaque exercice est
  // maintenant vérifié ; s'il est écarté, il est remplacé par un exercice
  // compatible (même muscle d'abord, poids du corps, débutant), sinon retiré.
  // Les échauffements de la base n'ont pas de « position » : on la déduit du
  // nom, sinon « Ne peut pas descendre au sol » laissait passer la planche.
  function _positionDe(ex) {
    if (ex.position) return ex.position;
    var n = String(ex.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/(planche|plank|pompe|push|mountain|grimpeur)/.test(n)) return 'planche';
    if (/(bird|chien|quadruped|chat|cat)/.test(n)) return 'quadrupédie';
    if (/(dead bug|bridge|pont|crunch|allonge|superman|couche|sol|enfant|cobra)/.test(n)) return 'allongé';
    return 'debout';
  }
  function _impact(ex) {
    try {
      var L = global.AwakLimitations && global.AwakLimitations.liste;
      for (var i = 0; L && i < L.length; i++) if (L[i].id === 'impact') return !!L[i].test(ex);
    } catch (e) { _awkE(e); }
    return /(saut|jump|jumping|high knees|burpee|mountain)/i.test(ex.name || '');
  }
  var _optsAdapt = { sansSauts: false };
  function _ecarte(ex) {
    var t = Object.assign({}, ex, { position: _positionDe(ex) });
    if (_optsAdapt.sansSauts && _impact(t)) return true;
    try { if (global.AwakLimitations && global.AwakLimitations.bloque(t)) return true; } catch (e) { _awkE(e); }
    try { if (global.AwakPain && global.AwakPain.exerciseHitsPain && global.AwakPain.exerciseHitsPain(t)) return true; } catch (e) { _awkE(e); }
    return false;
  }
  // Exercices de remplacement : poids du corps, sans matériel caché dans le nom.
  var _SANS_MATERIEL = /(hang|suspension|banc|bench|bucket|table|serviette|randonn|hiking|step|mur|wall|chaise|marche rapide|course|run\b|stair|escalier|sprint|velo|natation)/i;
  var _GROUPES = { Quadriceps: 'jambes', Fessiers: 'jambes', 'Ischio-jambiers': 'jambes', Mollets: 'jambes', Adducteurs: 'jambes',
    Pectoraux: 'haut', Dos: 'haut', 'Épaules': 'haut', Triceps: 'haut', Biceps: 'haut', 'Trapèzes': 'haut',
    Abdominaux: 'centre', Obliques: 'centre', Lombaires: 'centre', Cardio: 'cardio' };
  // 0 même muscle · 1 même région · 2 autre région · 3 cardio (dernier recours)
  function _proximite(e, ex) {
    if (e.muscle === ex.muscle) return 0;
    var g = _GROUPES[e.muscle], g0 = _GROUPES[ex.muscle];
    if (g && g === g0) return 1;
    return g === 'cardio' ? 3 : 2;
  }
  function _remplacant(ex, dejaPris, ecarte) {
    ecarte = ecarte || _ecarte;
    var db = global.exerciseDatabase || [];
    var NIV = { 'Débutant': 0, 'Intermédiaire': 1 };
    var c = db.filter(function (e) {
      return e && !e.discipline && (e.type === 'exercise' || e.type === 'warmup')
        && (e.equipment || ['Poids du corps']).every(function (q) { return q === 'Poids du corps'; })
        && NIV[e.difficulty] != null && !_SANS_MATERIEL.test(e.name)
        && !dejaPris[e.name] && !ecarte(Object.assign({}, e, { position: _positionDe(e) }));
    });
    c.sort(function (a, b) {
      var ma = _proximite(a, ex), mb = _proximite(b, ex);
      if (ma !== mb) return ma - mb;
      var ta = a.type === 'exercise' ? 0 : 1, tb = b.type === 'exercise' ? 0 : 1;
      if (ta !== tb) return ta - tb;
      return NIV[a.difficulty] - NIV[b.difficulty];
    });
    return c[0] || null;
  }
  // Retourne { exercises, adaptes, retires }
  function _adapter(exercises, ecarte) {
    ecarte = ecarte || _ecarte;
    var pris = {}, out = [], adaptes = 0, retires = 0;
    exercises.forEach(function (ex) { pris[ex.name] = 1; });
    exercises.forEach(function (ex) {
      if (!ecarte(Object.assign({}, ex, { position: _positionDe(ex) }))) { out.push(ex); return; }
      var r = _remplacant(ex, pris, ecarte);
      if (!r) { retires++; return; }
      pris[r.name] = 1; adaptes++;
      var n = JSON.parse(JSON.stringify(r));
      ['duration', 'sets', 'mode', '_seriesMinutees'].forEach(function (k) { if (ex[k] != null) n[k] = ex[k]; });
      n.type = ex.type === 'warmup' ? 'warmup' : 'exercise';
      if (n.type === 'exercise') delete n.isWarmup;
      n._adapteDe = ex.name;
      out.push(n);
    });
    return { exercises: out, adaptes: adaptes, retires: retires };
  }
  // v1305 : partagé avec « Bouger ensemble » (family-week.js), qui fournit son
  // propre test (limitations et douleurs de TOUS les participants).
  global.AwakAdapterExercices = function (exercises, ecarte) { return _adapter(exercises, ecarte); };
  global.AwakPositionExercice = _positionDe;
  function _noteAdaptation(w) {
    var a = w._eveilAdaptes || 0, r = w._eveilRetires || 0;
    if (!a && !r) return '';
    var t = [];
    if (a) t.push(a + ' exercice' + (a > 1 ? 's' : '') + ' remplacé' + (a > 1 ? 's' : ''));
    if (r) t.push(r + ' retiré' + (r > 1 ? 's' : ''));
    return t.join(', ') + ' selon tes limitations et tes douleurs';
  }

  // ── OBJECTIF ET ÂGE (v1303) ──────────────────────────────────────────
  // Les exercices de base restent ceux des 4 semaines de fondations ; c'est la
  // FAÇON de les faire qui suit l'objectif du profil. 65 ans et plus (même seuil
  // que le reste de l'appli) : un exercice d'équilibre et une mise en route
  // plus longue. Profil enfant : inchangé (il a sa propre version).
  var OBJ_LABELS = { weight_loss: 'perte de poids', endurance: 'endurance', muscle_gain: 'prise de muscle', strength: 'force', flexibility: 'souplesse' };
  function _objectif() {
    try {
      if (global.AwakYouth && global.AwakYouth.isChild && global.AwakYouth.isChild()) return 'fitness';
      var p = typeof global.getUserProfile === 'function' ? global.getUserProfile() : null;
      return (p && p.goal) || 'fitness';
    } catch (e) { return 'fitness'; }
  }
  function _senior() { try { return !!(global.AwakYouth && global.AwakYouth.isSenior && global.AwakYouth.isSenior()); } catch (e) { return false; } }
  var EQUILIBRE = {
    1: { name: 'Tenir sur une jambe (appui léger)', d: 30, muscle: 'Mollets', instructions: ['Debout près d\'un mur ou d\'une chaise, une main en appui léger', 'Lève un pied de quelques centimètres', 'Tiens en respirant calmement, puis change de jambe à mi-temps', 'Regarde un point fixe devant toi'] },
    3: { name: 'Marche talon-pointe', d: 40, muscle: 'Mollets', instructions: ['Marche en ligne droite, le talon touche la pointe de l\'autre pied', 'Longe un mur pour pouvoir t\'y appuyer', 'Avance lentement, le regard devant', 'Fais demi-tour et reviens'] }
  };

  function _buildTodayWorkout(j) {
    var wk = eveilWeek(j);
    var spec = SESSIONS[wk];
    var db = global.exerciseDatabase || [];
    var items = spec.items.slice();
    var obj = _objectif(), senior = _senior();
    var cardioObj = (obj === 'weight_loss' || obj === 'endurance');
    if (j.answers.gout === 'cardio' || cardioObj) items.splice(1, 0, CARDIO_OPENERS[wk]);
    if (senior) {
      var eq = EQUILIBRE[wk <= 2 ? 1 : 3];
      items.splice(1, 0, [eq.name, eq.d, eq]);
      items[0] = [items[0][0], Math.round(items[0][1] * 1.4)];   // mise en route plus longue
    }
    if (obj === 'flexibility') items.push(['Étirement quadriceps debout', 30], ['Étirement ischio debout', 30]);
    items = _applyQuiet(items, j);
    // 🎚️ Expérience : module l'intensité de départ (±15 % sur les durées).
    // « jamais » = plus doux, « un peu récemment » = un cran au-dessus.
    var expMult = { jamais: 0.85, longtemps: 1.0, recent: 1.15 }[j.answers.exp] || 1.0;
    // 🥱 Fatigué aujourd'hui → séance adoucie de 15 % (adhérence > perfection)
    if (_todayMood(j) === 'tired') expMult *= 0.85;
    // v1399 : ressenti de la dernière séance (« Comment c'était ? », ressenti.js)
    try { var rs = global.AwakRessenti && global.AwakRessenti.recent(); if (rs === 'facile') expMult *= 1.1; else if (rs === 'dur') expMult *= 0.85; } catch (e) { _awkE(e); }
    var exercises = [];
    var nSeries = _seriesSemaine(wk, j);
    // Prise de muscle / force : 3 passages dès la semaine 2 (au lieu de la 3)
    if ((obj === 'muscle_gain' || obj === 'strength') && wk === 2) nSeries = Math.max(nSeries, _todayMood(j) === 'tired' ? 2 : 3);
    items.forEach(function (it, i) {
      var base = db.find(function (e) { return e.name === it[0]; });
      var ex = base ? JSON.parse(JSON.stringify(base))
        : (it[2] ? { name: it[0], muscle: it[2].muscle, type: 'exercise', position: 'debout', difficulty: 'Débutant', instructions: it[2].instructions.slice(), equipment: ['Poids du corps'] }
                 : { name: it[0], muscle: 'Corps entier', type: 'exercise', instructions: [], equipment: ['Poids du corps'] });
      ex.duration = Math.round(it[1] * expMult / 5) * 5;
      // v1236 : plusieurs passages par exercice. Avant, chaque exercice ne
      // tournait qu'UNE fois (~4 min au total) alors que la carte annonçait
      // ~15 min. Le 1er exercice (mise en route) reste à un seul passage.
      ex.sets = i === 0 ? 1 : nSeries;
      ex._seriesMinutees = true;
      ex.mode = 'timer';   // v1301 : sinon « 2×? » sur l'écran Prépare-toi
      // Les variantes « légères » de la semaine 1 sont rangées en échauffement
      // dans la base : ici ce SONT les exercices de la séance.
      if (i > 0 && ex.type !== 'stretch') { ex.type = 'exercise'; delete ex.isWarmup; }
      if (ex.type === 'stretch') ex.sets = 1;
      exercises.push(ex);
    });
    _optsAdapt.sansSauts = j.answers.sauts === 'non';
    var _ad = _adapter(exercises);
    _optsAdapt.sansSauts = false;
    exercises = _ad.exercises;
    var repos = wk <= 2 ? 40 : 30;
    if (cardioObj) repos -= 10;
    else if (obj === 'muscle_gain' || obj === 'strength') repos += 10;
    if (senior) repos += 10;
    // v1525 : un vrai repos ENTRE deux exercices (avant : seulement entre les séries
    // d'un même exercice — on enchaînait directement sur le suivant)
    var avecRepos = [];
    exercises.forEach(function (ex, i) {
      avecRepos.push(ex);
      if (i < exercises.length - 1 && !ex.isRest && !(exercises[i + 1] && exercises[i + 1].isRest))
        avecRepos.push({ name: 'Repos', duration: repos, isRest: true, mode: 'timer', type: 'rest',
          instructions: ['Respire profondément', 'Bois une gorgée d\'eau', 'Prépare le prochain exercice'] });
    });
    exercises = avecRepos;
    var adapteA = [];
    if (OBJ_LABELS[obj]) adapteA.push('ton objectif (' + OBJ_LABELS[obj] + ')');
    if (senior) adapteA.push('ton âge (équilibre, mise en route plus longue)');
    if (j.answers.sauts === 'non') adapteA.push('sans sauts');
    return {
      _eveilAdaptes: _ad.adaptes, _eveilRetires: _ad.retires, _eveilAdapteA: adapteA,
      name: 'Éveil S' + wk + ' · ' + spec.title + (_quietMode(j) ? ' · silencieuse' : ''),   // v1399 : sans emojis (ils s'affichaient dans l'historique)
      exercises: exercises,
      mode: 'timer', restBetweenSets: repos,
      type: 'eveil', _eveil: true,
      badgeHTML: '🌅 Éveil — Semaine ' + wk, badgeColor: '#a855f7',
      badgeStyle: 'linear-gradient(135deg,#1d5fa8,#60a8f0)'
    };
  }
  // ── SÉANCE EN FAMILLE (bonus jour de repos — ne valide PAS le jour) ────
  // Format « qui tient le plus longtemps ? » : les mêmes mouvements simples,
  // mais présentés comme un jeu. L'activité parent-enfant partagée est un
  // des meilleurs prédicteurs d'activité durable pour les deux.
  var FAMILY_ITEMS = [['Jumping jacks', 30], ['Squat classique', 30], ['High knees', 30], ['Mountain climbers', 25], ['Planche', 20], ['Superman', 25]];
  function eveilLaunchFamily() {
    var j = _get(); if (!j || !j.active) return;
    var db = global.exerciseDatabase || [];
    var exercises = FAMILY_ITEMS.map(function (it) {
      var base = db.find(function (e) { return e.name === it[0]; });
      var ex = base ? JSON.parse(JSON.stringify(base)) : { name: it[0], muscle: 'Corps entier', type: 'exercise', instructions: [], equipment: ['Poids du corps'] };
      ex.duration = it[1];
      // v1237 : 3 tours (annoncé « 10 min » ; un seul passage durait ~3 min)
      ex.sets = 3; ex._seriesMinutees = true; ex.mode = 'timer';
      if (ex.type === 'warmup') { ex.type = 'exercise'; delete ex.isWarmup; }
      return ex;
    });
    _optsAdapt.sansSauts = j.answers.sauts === 'non';
    exercises = _adapter(exercises).exercises;
    _optsAdapt.sansSauts = false;
    if (!exercises.length) { _toast('Aucun exercice de cette séance ne convient à tes limitations.', 'warning', 3500); return; }
    var w = {
      name: '🤸 Séance en famille · Qui tient le plus longtemps ?',
      exercises: exercises, mode: 'timer', restBetweenSets: 20,
      type: 'eveil-family',
      badgeHTML: '👨‍👧 En famille', badgeColor: '#f59e0b',
      badgeStyle: 'linear-gradient(135deg,#f59e0b,#d97706)'
    };
    if (typeof global.switchTab === 'function') global.switchTab('workouts');
    setTimeout(function () {
      if (typeof global.showWorkoutPreparation === 'function') global.showWorkoutPreparation(w);
    }, 120);
  }

  function eveilLaunchToday() {
    var j = _get(); if (!j || !j.active) return;
    var w = _buildTodayWorkout(j);
    if (!w.exercises.length) { _toast('Aucun exercice de cette séance ne convient à tes limitations.', 'warning', 3500); return; }
    global._awakEveilPending = _todayKey();
    if (typeof global.switchTab === 'function') global.switchTab('workouts');
    setTimeout(function () {
      if (typeof global.showWorkoutPreparation === 'function') global.showWorkoutPreparation(w);
      else if (typeof global.startCustomWorkoutObject === 'function') global.startCustomWorkoutObject(w);
    }, 120);
  }
  // Appelé par app.js à la fin d'une séance _eveil (validation du jour).
  function eveilOnWorkoutComplete() {
    var j = _get(); if (!j || !j.active) return;
    var k = global._awakEveilPending || _todayKey();
    global._awakEveilPending = null;
    j.sessionsDone[k] = true; _save(j);
    setTimeout(function () { _toast('🌅 Séance de l\'Éveil validée — jour ' + eveilDayNum(j) + ' / 28', 'success', 4000); }, 1800);
  }

  // ── QUÊTES DU JOUR ─────────────────────────────────────────────────────
  function eveilToggleQuest(qid) {
    var j = _get(); if (!j) return;
    var k = _todayKey();
    j.checks[k] = j.checks[k] || {};
    j.checks[k][qid] = !j.checks[k][qid];
    _save(j);
    var el = document.getElementById('eveilJourneyCard');
    if (el) el.innerHTML = eveilRenderHomeCard();
  }
  function _isoWeekKey(d) {
    // Clé année-semaine ISO simple (suffisante pour distinguer des semaines voisines)
    var t = new Date(d); t.setHours(0, 0, 0, 0);
    t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7)); // jeudi de la semaine
    var y = t.getFullYear();
    var w = Math.ceil(((t - new Date(y, 0, 1)) / DAY + 1) / 7);
    return y + '-' + w;
  }
  // 🧊 GEL DE SÉRIE : rater UN jour par semaine ne casse pas la flamme
  // (aversion à la perte sans le piège du « tout perdu » — leçon Duolingo).
  // Calcul rétroactif et sans état : déterministe à chaque rendu.
  function _questStreak(j, qid) {
    var s = 0; var frozen = false;
    var freezeUsedWeeks = {};
    for (var i = 0; i < 60; i++) {
      var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i);
      var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (j.checks[k] && j.checks[k][qid]) { s++; continue; }
      if (i === 0) continue;               // aujourd'hui pas encore coché ne casse rien
      var wk = _isoWeekKey(d);
      if (!freezeUsedWeeks[wk]) {          // 1 joker par semaine calendaire
        freezeUsedWeeks[wk] = true;
        frozen = true;
        continue;                          // jour gelé : ne compte pas, ne casse pas
      }
      break;                               // 2e jour raté la même semaine → fin de série
    }
    return { n: s, frozen: frozen };
  }

  // ── CARTE HOME ─────────────────────────────────────────────────────────
  function eveilRenderHomeCard() {
    var j = _get();
    if (!j || !j.active) return '';
    var day = eveilDayNum(j), wk = eveilWeek(j);
    // Parcours terminé → carte de fin + passage de relais
    if (eveilDone(j)) {
      return '<div style="background:linear-gradient(135deg,rgba(168,85,247,0.16),rgba(124,58,237,0.05));border:1px solid rgba(168,85,247,0.45);border-radius:16px;padding:18px;margin-bottom:15px;text-align:center;">'
        + '<div style="font-size:2.2em;">🎓</div>'
        + '<div style="font-weight:900;color:#fff;margin:6px 0 4px;">Le lancement est réussi</div>'
        + '<div style="font-size:0.78em;color:#cbd5e1;line-height:1.5;margin-bottom:14px;">4 semaines de constance — le plus dur est derrière toi. Une habitude s\'ancre vraiment vers ~66 jours : tu es à mi-chemin, et l\'app continue de t\'accompagner. Le plan hebdomadaire prend le relais avec la surcharge progressive.</div>'
        + '<div style="font-size:0.72em;color:#a855f7;font-weight:700;margin-bottom:10px;">Tu te sens prêt·e à voler de tes propres ailes ?</div>'
        + '<button onclick="awakEveilStop()" style="background:linear-gradient(135deg,#1d5fa8,#60a8f0);border:none;color:#ffffff;border-radius:11px;padding:11px 18px;font-size:0.85em;font-weight:800;cursor:pointer;width:100%;margin-bottom:8px;">✨ Je suis prêt·e — passer au plan hebdo</button>'
        + '<button onclick="awakEveilExtend()" style="background:rgba(255,255,255,0.04);border:1px solid rgba(168,85,247,0.4);color:#e2e8f0;border-radius:11px;padding:10px 18px;font-size:0.8em;font-weight:700;cursor:pointer;width:100%;">🌱 Pas encore — 2 semaines de plus, à mon rythme</button>'
        + '<div style="font-size:0.66em;color:#8391a7;line-height:1.45;margin-top:9px;">Aucune pression : prolonger est tout aussi valable. Certains ont besoin de plus de temps, et c\'est parfaitement normal.</div>'
        + '</div>';
    }
    var isWork = _isWorkDay(j);
    var doneToday = !!j.sessionsDone[_todayKey()];
    var quests = j.quests.filter(function (q) { return q.week <= wk; });
    var checks = j.checks[_todayKey()] || {};
    var lesson = _lessons()[wk];   // 🧒 jeu de leçons adapté à l'âge
    var lessonSeen = j['lessonSeen' + wk];

    var questHTML = quests.map(function (q) {
      var on = !!checks[q.id];
      var st = _questStreak(j, q.id);
      var flame = st.n >= 2 ? '<span style="font-size:0.68em;color:#f59e0b;font-weight:800;flex-shrink:0;">🔥' + st.n + (st.frozen ? '🧊' : '') + '</span>' : '';
      return '<div onclick="awakEveilToggleQuest(\'' + q.id + '\')" style="display:flex;align-items:center;gap:10px;padding:9px 11px;background:rgba(255,255,255,' + (on ? '0.02' : '0.045') + ');border:1px solid ' + (on ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.09)') + ';border-radius:11px;cursor:pointer;margin-bottom:7px;">'
        + '<div style="width:22px;height:22px;border-radius:7px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:0.75em;font-weight:900;' + (on ? 'background:#a855f7;color:#fff;' : 'background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.18);color:transparent;') + '">✓</div>'
        + '<div style="flex:1;min-width:0;font-size:0.78em;color:' + (on ? '#94a3b8' : '#e2e8f0') + ';' + (on ? 'text-decoration:line-through;' : '') + 'font-weight:600;">' + q.emoji + ' ' + q.label + '</div>'
        + flame
        + '</div>';
    }).join('');

    var sessionHTML;
    // 🕐 Moment préféré : rappel contextuel (le matin, la carte pousse le matin, etc.)
    var momentTxt = { matin: 'idéale ce matin', midi: 'idéale ce midi', soir: 'idéale ce soir' }[j.answers.moment] || '';
    var mood = _todayMood(j);
    // 📌 Intention d'implémentation : rappel du plan « après X, je fais ma séance »
    var anchorTxt = ANCHOR_LABELS[j.answers.anchor] || '';
    if (doneToday) {
      sessionHTML = '<div style="padding:11px;background:rgba(96,168,240,0.08);border:1px solid rgba(96,168,240,0.3);border-radius:11px;text-align:center;font-size:0.8em;color:#93c5fd;font-weight:700;">✓ Séance du jour accomplie — bravo !</div>';
    } else if (isWork && !_buildTodayWorkout(j).exercises.length) {
      sessionHTML = '<div style="padding:11px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);border-radius:11px;font-size:0.78em;color:#cbd5e1;line-height:1.5;">Aucun exercice de la séance du jour ne convient à tes limitations. Fais une marche douce, ou <span onclick="if(window.AwakLimitations)AwakLimitations.ouvrir()" style="color:#93c5fd;font-weight:800;cursor:pointer;text-decoration:underline;">revois tes limitations</span>.</div>';
    } else if (isWork) {
      var _wJour = _buildTodayWorkout(j), _note = _noteAdaptation(_wJour);
      if (_wJour._eveilAdapteA && _wJour._eveilAdapteA.length) _note = 'Adaptée à ' + _wJour._eveilAdapteA.join(', ') + (_note ? ' · ' + _note : '');
      var btnLabel = mood === 'tired'
        ? '▶ Séance douce du jour · ' + SESSIONS[wk].title + ' (version allégée)'
        : '▶ Séance du jour · ' + SESSIONS[wk].title + ' (~' + _dureeSeance(j) + ' min)';
      sessionHTML = (_note ? '<div style="font-size:0.7em;color:#93c5fd;font-weight:700;margin-bottom:7px;">' + _note + '</div>' : '')
        + '<button onclick="awakEveilLaunchToday()" style="width:100%;background:linear-gradient(135deg,#1d5fa8,#60a8f0);border:none;color:#ffffff;border-radius:12px;padding:12px;font-size:0.88em;font-weight:800;cursor:pointer;">' + btnLabel + '</button>'
        + (_quietAuto(j)
            ? (_quietMode(j)
                ? '<div style="text-align:center;font-size:0.66em;color:#94a3b8;margin-top:5px;">🤫 Séance silencieuse — sans sauts ni impacts · <span onclick="awakEveilToggleQuiet()" style="color:#a855f7;font-weight:800;cursor:pointer;text-decoration:underline;">pas besoin ?</span></div>'
                : '<div style="text-align:center;font-size:0.66em;color:#94a3b8;margin-top:5px;">🔊 Sauts autorisés (pièce isolée) · <span onclick="awakEveilToggleQuiet()" style="color:#a855f7;font-weight:800;cursor:pointer;text-decoration:underline;">réactiver 🤫</span></div>')
            : '')
        + (anchorTxt ? '<div style="text-align:center;font-size:0.68em;color:#c4b5fd;margin-top:6px;font-weight:700;">📌 Ton plan : juste après ' + anchorTxt + '</div>' : '')
        + (momentTxt && !anchorTxt ? '<div style="text-align:center;font-size:0.66em;color:#94a3b8;margin-top:5px;">💡 ' + momentTxt.charAt(0).toUpperCase() + momentTxt.slice(1) + ', comme tu le préfères</div>' : '');
    } else {
      var kidsRest = '';
      if (j.answers.kids === 'enfants' || j.answers.kids === 'ados') {
        kidsRest = '<button onclick="awakEveilLaunchFamily()" style="width:100%;margin-top:8px;background:linear-gradient(135deg,#f59e0b,#d97706);border:none;color:#fff;border-radius:11px;padding:10px;font-size:0.8em;font-weight:800;cursor:pointer;">🤸 Mini-séance en famille (~12 min, tout le monde joue)</button>';
      } else if (j.answers.kids === 'bebe') {
        kidsRest = '<div style="margin-top:8px;font-size:0.7em;color:#94a3b8;text-align:center;">👶 Une marche en poussette, c\'est de l\'activité qui compte.</div>';
      }
      sessionHTML = '<div style="padding:11px;background:rgba(59,130,214,0.07);border:1px solid rgba(59,130,214,0.25);border-radius:11px;text-align:center;font-size:0.78em;color:#93c5fd;font-weight:600;">🌿 Jour de récupération — la marche et tes habitudes suffisent aujourd\'hui.</div>' + kidsRest;
    }

    return '<div id="eveilCardInner" style="background:linear-gradient(160deg,rgba(168,85,247,0.1),rgba(15,16,20,0.4));border:1px solid rgba(168,85,247,0.35);border-radius:16px;padding:16px;margin-bottom:15px;">'
      + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">'
      + '<span style="font-size:1.7em;">🌅</span>'
      + '<div style="flex:1;min-width:0;"><div style="font-weight:900;color:#fff;font-size:0.95em;">Parcours de l\'Éveil</div>'
      + '<div style="font-size:0.7em;color:#c4b5fd;">Semaine ' + wk + ' / 4 · Jour ' + Math.min(day, 28) + ' / 28</div></div>'
      + '<button onclick="awakEveilConfirmStop()" style="background:none;border:none;color:#7c8aa0;font-size:0.9em;cursor:pointer;padding:4px;">✕</button></div>'
      + '<div style="height:6px;background:rgba(255,255,255,0.07);border-radius:5px;overflow:hidden;margin-bottom:13px;"><div style="height:100%;width:' + Math.round(Math.min(day, 28) / 28 * 100) + '%;background:linear-gradient(90deg,#a855f7,#7c3aed);border-radius:5px;"></div></div>'
      + (!mood
          ? '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;padding:9px 11px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.09);border-radius:11px;">'
            + '<span style="flex:1;font-size:0.76em;color:#cbd5e1;font-weight:700;">Comment tu te sens aujourd\'hui ?</span>'
            + '<button onclick="awakEveilSetMood(\'good\')" aria-label="Bien" title="Bien" style="background:none;border:1px solid rgba(255,255,255,0.14);border-radius:9px;padding:5px 7px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:44px;color:#cbd5e1;font-size:0.62em;font-weight:700;">' + _ico('soleil', 18) + 'Bien</button>'
            + '<button onclick="awakEveilSetMood(\'mid\')" aria-label="Moyen" title="Moyen" style="background:none;border:1px solid rgba(255,255,255,0.14);border-radius:9px;padding:5px 7px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:44px;color:#cbd5e1;font-size:0.62em;font-weight:700;">' + _ico('valide', 18) + 'Moyen</button>'
            + '<button onclick="awakEveilSetMood(\'tired\')" aria-label="Fatigué" title="Fatigué" style="background:none;border:1px solid rgba(255,255,255,0.14);border-radius:9px;padding:5px 7px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:44px;color:#cbd5e1;font-size:0.62em;font-weight:700;">' + _ico('repos', 18) + 'Fatigué</button>'
            + '</div>'
          : '')
      + sessionHTML
      + (_aAffiner(j) ? '<button onclick="awakEveilStartQuestionnaire(\'suite\')" style="display:flex;align-items:center;gap:9px;width:100%;margin-top:10px;padding:10px 12px;border-radius:11px;cursor:pointer;background:rgba(168,85,247,0.07);border:1px solid rgba(168,85,247,0.3);color:#e9d5ff;font-size:0.78em;font-weight:800;text-align:left;font-family:inherit;min-height:auto;">' + _ico('crayon', 16) + '<span style="flex:1;">Affiner mon parcours<span style="display:block;font-weight:600;color:#c4b5fd;font-size:0.9em;margin-top:2px;">7 questions sur ton quotidien : horaires, sommeil, repas</span></span><span>›</span></button>' : '')
      + '<div style="font-size:0.66em;color:#94a3b8;font-weight:800;letter-spacing:1px;margin:13px 0 8px;">📋 MES HABITUDES DU JOUR</div>'
      + questHTML
      + '<div onclick="awakEveilToggleLesson()" style="margin-top:11px;padding:10px 12px;background:rgba(251,191,36,0.05);border:1px solid rgba(251,191,36,0.22);border-radius:11px;cursor:pointer;">'
      + '<div style="display:flex;align-items:center;gap:8px;"><span style="font-size:0.85em;font-weight:800;color:#fbbf24;flex:1;">' + lesson.t + '</span><span style="color:#fbbf24;font-size:0.75em;">' + (lessonSeen ? '▾' : '• nouveau ▾') + '</span></div>'
      + '<div id="eveilLessonBody" style="display:none;font-size:0.75em;color:#cbd5e1;line-height:1.55;margin-top:8px;">' + lesson.b + '</div>'
      + '</div>'
      + (j.answers.kids && j.answers.kids !== 'non'
          ? (function () {
              var adv = _timingAdvice(j.answers);
              return '<div onclick="awakEveilToggleTiming()" style="margin-top:9px;padding:10px 12px;background:rgba(59,130,214,0.05);border:1px solid rgba(59,130,214,0.22);border-radius:11px;cursor:pointer;">'
                + '<div style="display:flex;align-items:center;gap:8px;"><span style="font-size:0.85em;font-weight:800;color:#93c5fd;flex:1;">🕐 Matin ou soir avec des enfants ?</span><span style="color:#93c5fd;font-size:0.75em;">▾</span></div>'
                + '<div id="eveilTimingBody" style="display:none;font-size:0.75em;color:#cbd5e1;line-height:1.55;margin-top:8px;">'
                + '<div style="font-weight:700;color:#e2e8f0;margin-bottom:7px;">' + adv.verdict + '</div>'
                + adv.points.map(function (p) { return '<div style="margin-bottom:6px;">' + p + '</div>'; }).join('')
                + '</div></div>';
            })()
          : '')
      + '</div>';
  }
  // ── 🕐 MATIN OU SOIR ? Conseil personnalisé pour parents ───────────────
  // Synthèse de la littérature (recherchée et sourcée) :
  //  • La CONSTANCE de l'horaire prédit mieux l'assiduité que l'heure
  //    elle-même (National Weight Control Registry ; études de « temporal
  //    consistency », 2019-2023).
  //  • Les routines du MATIN favorisent la formation d'habitude
  //    (méta-analyse habitudes santé, 2024) et la séance est faite avant
  //    les imprévus — précieux avec des enfants.
  //  • Fin d'après-midi/soir : pic de température corporelle (16-18 h)
  //    ≈ +5 % de force (chronobiologie, Inserm) — meilleures performances.
  //  • Le soir tard : l'exercice MODÉRÉ ~1 h avant le coucher n'altère que
  //    légèrement le sommeil (étude Univ. de Caen/Inserm) ; c'est
  //    l'INTENSIF tardif qui retarde l'endormissement.
  function _timingAdvice(a) {
    var verdict, points = [];
    if (a.kids === 'bebe') {
      verdict = 'Avec un bébé, oublie l\'heure « idéale » : vise le créneau le plus PROTÉGÉ de ta journée — souvent la sieste du matin ou juste après son coucher.';
      points.push('🛡️ Un créneau protégé et répétable bat un horaire « optimal » impossible à tenir : la constance de l\'horaire prédit mieux l\'assiduité que l\'heure elle-même.');
      points.push('😴 Si la nuit a été hachée : ne sacrifie JAMAIS du sommeil pour une séance — dormir répare plus que s\'entraîner épuisé.');
      points.push('🤫 Le soir après son coucher : reste en intensité modérée si c\'est à moins d\'une heure de TON coucher — l\'exercice doux ne nuit presque pas au sommeil, l\'intensif si.');
    } else if (a.anchor === 'dodo-enfants') {
      verdict = 'Ton créneau après le coucher des enfants est un excellent choix — c\'est un moment protégé et prévisible, exactement ce qui fait tenir une routine.';
      points.push('💪 Bonus : en soirée, la température corporelle est encore élevée — tu es souvent un peu plus fort qu\'au saut du lit.');
      points.push('🌙 Garde l\'intensité modérée si la séance finit à moins d\'une heure de ton propre coucher : l\'exercice doux tardif n\'altère que légèrement le sommeil, l\'intensif le retarde.');
      points.push('📅 Le vrai secret : la MÊME heure chaque fois. La régularité de l\'horaire prédit mieux l\'assiduité que le choix matin/soir.');
    } else if (a.moment === 'matin') {
      verdict = 'Le matin avant le réveil des enfants est souvent le créneau le plus fiable d\'un parent : la séance est faite avant que la journée décide pour toi.';
      points.push('🧠 Les routines du matin facilitent la formation d\'habitude — et le cortisol matinal booste vigilance et énergie pour la suite.');
      points.push('🔥 Corps plus froid au réveil : garde 3-5 min d\'échauffement en plus, tes muscles te diront merci.');
      points.push('😴 Règle d\'or : ne coupe pas dans ton sommeil pour t\'entraîner. Si la nuit a été courte, décale plutôt la séance.');
    } else {
      verdict = 'Matin ou soir ? Les deux marchent — ce qui compte le PLUS, c\'est de garder le même horaire d\'une fois à l\'autre.';
      points.push('🌅 Le matin : séance faite avant les imprévus des enfants, et les routines matinales aident l\'habitude à s\'installer.');
      points.push('💪 Fin de journée : pic de température corporelle ≈ un peu plus de force et de souplesse — bonnes performances.');
      points.push('🌙 Si tu t\'entraînes tard : intensité modérée à moins d\'une heure du coucher — le doux ne nuit presque pas au sommeil, l\'intensif le retarde.');
    }
    return { verdict: verdict, points: points };
  }
  function eveilToggleTiming() {
    var b = document.getElementById('eveilTimingBody');
    if (!b) return;
    b.style.display = b.style.display === 'none' ? 'block' : 'none';
  }

  function eveilToggleLesson() {
    var b = document.getElementById('eveilLessonBody');
    if (!b) return;
    var open = b.style.display !== 'none';
    b.style.display = open ? 'none' : 'block';
    if (!open) { var j = _get(); if (j) { j['lessonSeen' + eveilWeek(j)] = true; _save(j); } }
  }

  // ── RÉGLAGES (v1237) : lancer, relancer ou arrêter le parcours ─────────
  function _ico(n, t, c) { return global.AwakIcon ? global.AwakIcon.get(n, t || 18, c || '#c4b5fd') : ''; }
  function eveilRendreReglages() {
    var hote = document.getElementById('awakEveilReglages');
    if (!hote) return;
    var j = _get();
    var kid = false;
    try { kid = !!(global.AwakYouth && global.AwakYouth.isChild && global.AwakYouth.isChild()); } catch (e) { _awkE(e); }
    var btn = function (action, txt, principal) {
      return '<button onclick="' + action + '" style="width:100%;min-height:auto;padding:12px;border-radius:12px;cursor:pointer;font-size:0.86em;font-weight:800;margin-top:8px;'
        + (principal ? 'background:linear-gradient(135deg,#1d5fa8,#60a8f0);border:none;color:#ffffff;'
                     : 'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.13);color:#cbd5e1;') + '">' + txt + '</button>';
    };
    var html;
    if (j && j.active) {
      var fini = eveilDone(j);
      html = '<div style="display:flex;align-items:center;gap:11px;padding:12px;border-radius:12px;background:rgba(168,85,247,0.08);border:1px solid rgba(168,85,247,0.3);">'
        + _ico('soleil', 20) + '<div style="flex:1;min-width:0;"><div style="font-size:0.88em;font-weight:800;color:#fff;">'
        + (fini ? 'Parcours terminé' : 'En cours · semaine ' + eveilWeek(j) + ' / 4') + '</div>'
        + '<div style="font-size:0.72em;color:#c4b5fd;margin-top:2px;">' + (fini ? '28 jours accomplis' : 'Jour ' + eveilDayNum(j) + ' / 28') + ' · ta carte est sur l\'Accueil</div></div></div>'
        + btn('awakEveilConfirmRestart()', 'Recommencer depuis le début', false)
        + btn('awakEveilConfirmStop()', 'Arrêter le parcours', false);
    } else {
      html = '<div style="font-size:0.8em;color:#cbd5e1;line-height:1.55;">'
        + (kid
            ? '4 semaines pour prendre de bonnes habitudes : de petites séances qui progressent, bien dormir, bouger chaque jour. À faire avec un adulte.'
            : '4 semaines pour bien démarrer : séances courtes qui progressent, sommeil, repas et rythme de vie. Quelques questions sur ton quotidien, et tout est construit pour toi.')
        + '</div>'
        + (j && j.start ? '<div style="font-size:0.72em;color:#94a3b8;margin-top:6px;">Tu l\'as déjà commencé une fois : il repartira du jour 1.</div>' : '')
        + btn('awakEveilStartQuestionnaire()', 'Commencer le Parcours de l\'Éveil', true);
    }
    hote.innerHTML = html;
  }
  function _majReglages() { try { eveilRendreReglages(); } catch (e) { _awkE(e); } }
  global.awakEveilConfirmRestart = function () {
    var go = function () { var j = _get(); if (j) { j.active = false; _save(j); } eveilStartQuestionnaire(); };
    if (typeof global.showConfirm === 'function') {
      global.showConfirm('Tes réponses seront redemandées et le parcours repartira du jour 1.', go, null,
        { title: 'Recommencer le Parcours ?', confirmLabel: 'Recommencer', cancelLabel: 'Annuler' });
    } else go();
  };
  global.awakEveilRendreReglages = eveilRendreReglages;

  // ── EXPORTS ────────────────────────────────────────────────────────────
  global.awakEveilActive = eveilActive;
  // v1399 : l'accueil prend la séance de l'Éveil comme objectif du jour,
  // et son rythme (jours choisis) comme objectif de la semaine.
  global.awakEveilAujourdhui = function () {
    var j = _get(); if (!j || !j.active || eveilDone(j)) return null;
    var wk = eveilWeek(j), spec = SESSIONS[wk] || {};
    var d = 0; try { d = _dureeSeance(j); } catch (e) { _awkE(e); }
    return { seance: _isWorkDay(j), faite: !!(j.sessionsDone || {})[_todayKey()], jour: eveilDayNum(j), semaine: wk,
      titre: 'Éveil · ' + (spec.title || 'Séance du jour'), duree: d, parSemaine: (j.workDays || []).length || 3 };
  };
  global.awakEveilMaybeOffer = eveilMaybeOffer;
  global.awakEveilStartQuestionnaire = eveilStartQuestionnaire;
  global.awakEveilLaunchToday = eveilLaunchToday;
  global.awakEveilLaunchFamily = eveilLaunchFamily;
  global.awakEveilOnWorkoutComplete = eveilOnWorkoutComplete;
  global.awakEveilToggleQuest = eveilToggleQuest;
  global.awakEveilSetMood = eveilSetMood;
  global.awakEveilToggleQuiet = eveilToggleQuiet;
  global.awakEveilToggleTiming = eveilToggleTiming;
  global.awakEveilToggleLesson = eveilToggleLesson;
  global.awakEveilRenderHomeCard = eveilRenderHomeCard;
  // ⚠️ confirm() NATIF remplacé (v941) : il affichait une boîte système sur
  // fond blanc, en rupture avec le reste de l'app. showConfirm() est la
  // modale maison utilisée partout ailleurs.
  global.awakEveilConfirmStop = function () {
    var msg = 'Tu perdras ta progression dans le Parcours. '
            + 'Tu pourras le recommencer depuis le début dans Réglages › Parcours de l\'Éveil.';
    if (typeof global.showConfirm === 'function') {
      global.showConfirm(msg, function () { eveilStop(); }, null, {
        title: "Arrêter le Parcours de l'Éveil ?",
        icon: '🌅',
        confirmLabel: 'Arrêter',
        cancelLabel: 'Continuer'
      });
      return;
    }
    if (confirm("Arrêter le Parcours de l'Éveil ?")) eveilStop();
  };

  global.awakEveilStop = eveilStop;
  global.awakEveilExtend = eveilExtend;
})(typeof window !== 'undefined' ? window : this);
