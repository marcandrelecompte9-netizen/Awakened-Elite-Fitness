/* ═══════════════════════════════════════════════════════════════════
   PROGRAMMES ENFANTS — entraînements ludiques au poids du corps
   ───────────────────────────────────────────────────────────────────
   Affichés à la place des programmes adultes quand le profil actif est un
   enfant (< 13 ans, via AwakYouth). Uniquement du poids du corps, orienté
   jeu / motricité / plaisir, sans charge ni recherche de performance.
   Ce sont des suggestions d'activité, pas un programme médical ; une
   supervision adulte est recommandée.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // Chaque programme : jours avec des « missions » simples et amusantes.
  var KIDS_PROGRAMS = [
    {
      id: 'kids_superheros',
      name: 'École des super-héros',
      emoji: '🦸',
      color: '#ef4444',
      desc: 'Deviens un vrai super-héros en t\'entraînant comme eux !',
      focus: 'Force & agilité',
      days: 3,
      sessions: [
        { name: 'Entraînement du héros', exercises: ['Saut en étoile', 'Pompes au mur', 'Squats (chaise invisible)', 'Superman'] },
        { name: 'Parcours agile', exercises: ['Navette (Shuttle Run)', 'Sauts latéraux par-dessus une ligne', 'Marche de l\'ours', 'Avion sur une jambe'] },
        { name: 'Mission force', exercises: ['Wall sit', 'Pompes sur les genoux', 'Planche (tenir 10 sec)', 'Broad Jump (saut en longueur)'] }
      ]
    },
    {
      id: 'kids_animals',
      name: 'Le zoo en mouvement',
      emoji: '🦁',
      color: '#f59e0b',
      desc: 'Imite les animaux et bouge comme eux !',
      focus: 'Motricité & fun',
      days: 3,
      sessions: [
        { name: 'Safari matinal', exercises: ['Marche de l\'ours', 'Saut de la grenouille', 'Course du guépard (sur place)', 'Démarche du crabe'] },
        { name: 'Jungle en folie', exercises: ['Saut du kangourou', 'Équilibre du flamant rose', 'Ramper comme un serpent', 'Inchworm'] },
        { name: 'Grand défi animal', exercises: ['Sauts de grenouille', 'Marche de l\'ours', 'Fire hydrant', 'Superman'] }
      ]
    },
    {
      id: 'kids_ninja',
      name: 'Académie ninja',
      emoji: '🥷',
      color: '#8b5cf6',
      desc: 'Entraîne-toi à être rapide, agile et silencieux comme un ninja.',
      focus: 'Agilité & équilibre',
      days: 4,
      sessions: [
        { name: 'Échauffement ninja', exercises: ['Talons-fesses légers', 'Rotation des bras', 'Pas chassés latéraux', 'Montées de genoux'] },
        { name: 'Sauts furtifs', exercises: ['Sauts à cloche-pied', 'Sauts latéraux par-dessus une ligne', 'Marche talon-pointe', 'Broad Jump (saut en longueur)'] },
        { name: 'Force du ninja', exercises: ['Squat sumo', 'Shoulder taps en planche', 'Fentes arrière', 'Dead bug'] },
        { name: 'Épreuve finale', exercises: ['Shadow Boxing', 'Inchworm', 'Avion sur une jambe', 'Mountain climbers lents'] }
      ]
    }
    ,
    {
      id: 'kids_espace',
      name: 'Mission spatiale',
      emoji: '🚀',
      color: '#3b82f6',
      desc: 'Entraîne-toi comme un astronaute pour partir dans l\'espace !',
      focus: 'Coordination & énergie',
      days: 3,
      sessions: [
        { name: 'Décollage', exercises: ['Saut en étoile (jumping jacks)', 'Montées de genoux', 'Montées sur pointes', 'Squats (chaise invisible)'] },
        { name: 'En apesanteur', exercises: ['Marche talon-pointe', 'Nageur au sol', 'Dead bug', 'Bird dog'] },
        { name: 'Retour sur Terre', exercises: ['Marche de l\'ours', 'Sauts de grenouille', 'Planche latérale (genoux)', 'Pont fessier'] }
      ]
    },
    {
      id: 'kids_pirates',
      name: 'L\'équipage des pirates',
      emoji: '🏴‍☠️',
      color: '#0d9488',
      desc: 'Deviens un pirate agile qui grimpe et saute à l\'abordage !',
      focus: 'Agilité & force',
      days: 3,
      sessions: [
        { name: 'À l\'abordage', exercises: ['Marche du crabe', 'Shadow Boxing', 'Navette (Shuttle Run)', 'Skipping (pas sautés)'] },
        { name: 'La vigie', exercises: ['Équilibre sur une jambe', 'Montées sur pointes', 'Snow angels inversés', 'Saut à cloche-pied'] },
        { name: 'La chasse au trésor', exercises: ['Fentes arrière', 'Saut du kangourou', 'Shoulder taps en planche', 'Course sur place'] }
      ]
    },
    {
      id: 'kids_dinosaures',
      name: 'L\'ère des dinosaures',
      emoji: '🦖',
      color: '#65a30d',
      desc: 'Bouge comme les dinosaures, du petit rapide au grand costaud !',
      focus: 'Motricité & fun',
      days: 3,
      sessions: [
        { name: 'Le petit vélociraptor', exercises: ['Course sur place', 'Pas chassés latéraux', 'Talons-fesses légers', 'Sauts à cloche-pied'] },
        { name: 'Le grand T-Rex', exercises: ['Squat sumo', 'Wall sit', 'Planche (tenir 10 sec)', 'Pont fessier'] },
        { name: 'Le troupeau', exercises: ['Marche de l\'ours', 'Démarche du crabe', 'Saut du kangourou', 'Avion sur une jambe'] }
      ]
    },
    {
      id: 'kids_danse',
      name: 'Studio de danse',
      emoji: '💃',
      color: '#db2777',
      desc: 'Bouge en rythme et amuse-toi comme dans un vrai spectacle !',
      focus: 'Rythme & souplesse',
      days: 3,
      sessions: [
        { name: 'Échauffement en musique', exercises: ['Rotation des bras', 'Rotations tronc', 'Montées de genoux', 'Talons-fesses légers'] },
        { name: 'Chorégraphie', exercises: ['Pas chassés latéraux', 'Marelle sur place', 'Skipping (pas sautés)', 'Équilibre sur une jambe'] },
        { name: 'Grand spectacle', exercises: ['Saut en étoile', 'Fentes arrière', 'Avion sur une jambe', 'Montées sur pointes'] }
      ]
    },
    {
      id: 'kids_explorateur',
      name: 'Le petit explorateur',
      emoji: '🧭',
      color: '#ea580c',
      desc: 'Pars à l\'aventure et franchis tous les obstacles de la jungle !',
      focus: 'Endurance & agilité',
      days: 4,
      sessions: [
        { name: 'Départ de l\'expédition', exercises: ['Course sur place', 'Rotation des bras', 'Rotations tronc', 'Skipping (pas sautés)'] },
        { name: 'Traverser la rivière', exercises: ['Sauts latéraux par-dessus une ligne', 'Marelle sur place', 'Marche talon-pointe', 'Broad Jump (saut en longueur)'] },
        { name: 'Grimper la montagne', exercises: ['Mountain climbers lents', 'Fentes arrière', 'Montées sur pointes', 'Marche de l\'ours'] },
        { name: 'Le sommet', exercises: ['Saut en étoile', 'Squats (chaise invisible)', 'Superman', 'Bird dog'] }
      ]
    },
    {
      id: 'kids_champions',
      name: 'Le mini-champion',
      emoji: '🏅',
      color: '#ca8a04',
      desc: 'Entraîne-toi comme un sportif olympique et gagne ta médaille !',
      focus: 'Force & endurance',
      days: 4,
      sessions: [
        { name: 'Athlétisme', exercises: ['Navette (Shuttle Run)', 'Talons-fesses légers', 'Broad Jump (saut en longueur)', 'Montées de genoux'] },
        { name: 'Gymnastique', exercises: ['Équilibre sur une jambe', 'Planche latérale (genoux)', 'Pont fessier', 'Inchworm'] },
        { name: 'Sauts', exercises: ['Saut du kangourou', 'Sauts de grenouille', 'Marelle sur place', 'Saut en étoile'] },
        { name: 'Grande finale', exercises: ['Squats (chaise invisible)', 'Pompes sur les genoux', 'Shadow Boxing', 'Planche (tenir 10 sec)'] }
      ]
    },
    // v1760 : 10e programme — moment calme (musique Morning Yoga, sans décompte entre les postures)
    {
      id: 'kids_yoga',
      name: 'Yoga des animaux',
      emoji: '',
      color: '#38bdf8',
      calme: true,
      desc: 'Deviens un chat, un cobra ou un flamant rose… tout en douceur.',
      focus: 'Calme & souplesse',
      days: 3,
      sessions: [
        { name: 'Le réveil des animaux', exercises: ['Le chat', 'Le chien tête en bas', 'Le cobra', 'La souris endormie'] },
        { name: 'La forêt tranquille', exercises: ['Le flamant rose', 'La montagne', 'La grenouille', 'Le papillon'] },
        { name: 'Le grand voyage', exercises: ['Le chat', 'Le flamant rose', 'Le cobra', 'Le papillon'] }
      ]
    }
  ];

  // ── v1219 : icône, fiche de chaque mission, lancement réel, progression ──
  // Avant : l'écran ne montrait que du texte — aucun bouton pour commencer.
  var ICO = { kids_superheros: 'eclair', kids_animals: 'soleil', kids_ninja: 'epee', kids_espace: 'etoile',
              kids_pirates: 'boussole', kids_dinosaures: 'flamme', kids_danse: 'coeur', kids_explorateur: 'arbre', kids_champions: 'trophee', kids_yoga: 'constel' };
  var ACCENT = '#60a8f0';
  function ic(n, t, c) { return (window.AwakIcon && window.AwakIcon.get(n, t || 18, c || 'currentColor')) || ''; }

  // Fiche simple de chaque exercice (durée en secondes, consignes pour enfant)
  var EX = {
    'Sauts de grenouille':        { d: 30, m: 'Quadriceps', t: 'Accroupis, mains au sol, saute en avant comme une grenouille.' },
    'Saut de la grenouille':      { d: 30, m: 'Quadriceps', t: 'Accroupis, mains au sol, saute en avant comme une grenouille !' },
    'Course sur place':           { d: 30, m: 'Cardio',     t: 'Cours sans avancer, en levant bien les pieds.' },
    'Pompes sur les genoux':      { d: 20, m: 'Pectoraux',  t: 'Genoux au sol, descends doucement la poitrine puis pousse.' },
    'Saut en étoile (jumping jacks)': { d: 30, m: 'Cardio', t: 'Saute en écartant bras et jambes, puis referme.' },
    'Saut en étoile':             { d: 30, m: 'Cardio',     t: 'Saute en écartant bras et jambes, puis referme.' },
    'Sauts à cloche-pied':        { d: 20, m: 'Mollets',    t: 'Saute sur un pied, puis change de pied à la moitié.' },
    'Saut à cloche-pied':         { d: 20, m: 'Mollets',    t: 'Saute sur un pied, puis change de pied à la moitié.' },
    'Marche de l\'ours (à 4 pattes)': { d: 30, m: 'Corps entier', t: 'Mains et pieds au sol, fesses en l\'air, avance comme un ours.' },
    'Marche de l\'ours':          { d: 30, m: 'Corps entier', t: 'Mains et pieds au sol, fesses en l\'air, avance comme un ours.' },
    'Équilibre sur une jambe':    { d: 30, m: 'Mollets',    t: 'Tiens sur un pied, bras écartés. Change de pied à la moitié.' },
    'Squats (chaise invisible)':  { d: 30, m: 'Quadriceps', t: 'Plie les genoux comme pour t\'asseoir sur une chaise, puis remonte.' },
    'Planche (tenir 10 sec)':     { d: 10, m: 'Abdominaux', t: 'Sur les avant-bras et les pieds, le corps bien droit. Tiens 10 secondes.' },
    'Montées de genoux':          { d: 30, m: 'Cardio',     t: 'Monte un genou puis l\'autre, le plus haut possible.' },
    'Rotation des bras':          { d: 20, m: 'Épaules',    t: 'Fais de grands cercles avec les bras, devant puis derrière.' },
    'Démarche du crabe':          { d: 20, m: 'Triceps',    t: 'Assis, mains derrière toi, lève les fesses et avance comme un crabe.' },
    'Marche du crabe':            { d: 20, m: 'Triceps',    t: 'Assis, mains derrière toi, lève les fesses et avance comme un crabe.' },
    'Course du guépard (sur place)': { d: 20, m: 'Cardio',  t: 'Cours sur place le plus vite possible !' },
    'Saut du kangourou':          { d: 20, m: 'Quadriceps', t: 'Pieds joints, fais de petits bonds comme un kangourou.' },
    'Équilibre du flamant rose':  { d: 30, m: 'Mollets',    t: 'Sur un pied, l\'autre replié, comme un flamant rose.' },
    'Ramper comme un serpent':    { d: 20, m: 'Corps entier', t: 'Allongé sur le ventre, avance en rampant.' },
    // v1927 : missions variées (exercices de la liste validée moins de 13 ans)
    'Pompes au mur': { d: 25, m: 'Pectoraux', t: 'Mains sur le mur, approche ta poitrine du mur puis repousse fort.' },
    'Pont fessier': { d: 30, m: 'Fessiers', t: 'Couché sur le dos, genoux pliés, monte les fesses vers le plafond puis redescends.' },
    'Superman': { d: 20, m: 'Dos', t: 'Couché sur le ventre, lève les bras et les jambes comme si tu volais.' },
    'Dead bug': { d: 25, m: 'Abdominaux', t: 'Sur le dos, bras et jambes en l\'air. Allonge un bras et la jambe de l\'autre côté, puis change.' },
    'Fentes arrière': { d: 30, m: 'Quadriceps', t: 'Fais un grand pas en arrière, plie les genoux, puis reviens. Change de jambe.' },
    'Wall sit': { d: 20, m: 'Quadriceps', t: 'Dos contre le mur, assieds-toi sur une chaise invisible et tiens bon !' },
    'Montées sur pointes': { d: 25, m: 'Mollets', t: 'Monte sur la pointe des pieds le plus haut possible, puis redescends doucement.' },
    'Talons-fesses légers': { d: 30, m: 'Cardio', t: 'Cours sur place en touchant tes fesses avec tes talons.' },
    'Pas chassés latéraux': { d: 30, m: 'Cardio', t: 'Glisse sur le côté en rapprochant tes pieds, puis repars de l\'autre côté.' },
    'Marelle sur place': { d: 30, m: 'Cardio', t: 'Saute pieds écartés, puis sur un pied, comme à la marelle.' },
    'Shadow Boxing': { d: 30, m: 'Cardio', t: 'Donne des coups de poing dans le vide, rapides et légers. On ne touche personne !' },
    'Navette (Shuttle Run)': { d: 30, m: 'Cardio', t: 'Cours jusqu\'à un repère, touche le sol, et reviens vite.' },
    'Inchworm': { d: 25, m: 'Corps entier', t: 'La chenille : penche-toi, marche avec les mains jusqu\'à la planche, puis ramène les pieds vers les mains.' },
    'Mountain climbers lents': { d: 25, m: 'Abdominaux', t: 'En planche sur les mains, ramène un genou vers ta poitrine, puis l\'autre.' },
    'Bird dog': { d: 30, m: 'Dos', t: 'À quatre pattes, allonge un bras et la jambe de l\'autre côté. Tiens, puis change.' },
    'Avion sur une jambe': { d: 25, m: 'Équilibre', t: 'Sur un pied, penche-toi en avant, bras écartés comme les ailes d\'un avion.' },
    'Marche talon-pointe': { d: 30, m: 'Équilibre', t: 'Marche sur une ligne, le talon collé contre les orteils de l\'autre pied.' },
    'Squat sumo': { d: 30, m: 'Quadriceps', t: 'Pieds très écartés, pointes vers l\'extérieur, descends comme un lutteur sumo.' },
    'Planche latérale (genoux)': { d: 15, m: 'Abdominaux', t: 'Sur le côté, appuyé sur l\'avant-bras et les genoux, lève les hanches. Change de côté.' },
    'Snow angels inversés': { d: 25, m: 'Dos', t: 'Couché sur le ventre, fais l\'ange dans la neige avec tes bras.' },
    'Nageur au sol': { d: 25, m: 'Dos', t: 'Couché sur le ventre, bats des bras et des jambes comme si tu nageais.' },
    'Broad Jump (saut en longueur)': { d: 20, m: 'Quadriceps', t: 'Pieds joints, balance les bras et saute le plus loin possible. Atterris tout doux.' },
    'Sauts latéraux par-dessus une ligne': { d: 25, m: 'Mollets', t: 'Saute d\'un côté à l\'autre d\'une ligne, pieds joints.' },
    'Shoulder taps en planche': { d: 20, m: 'Abdominaux', t: 'En planche sur les mains, touche une épaule avec la main, puis l\'autre.' },
    'Skipping (pas sautés)': { d: 30, m: 'Cardio', t: 'Sautille en levant un genou à chaque pas.' },
    'Fire hydrant': { d: 25, m: 'Fessiers', t: 'Le petit chien : à quatre pattes, lève un genou sur le côté. Change de côté.' },
    'Rotations tronc': { d: 20, m: 'Dos', t: 'Debout, mains sur les hanches, tourne le haut du corps d\'un côté puis de l\'autre.' },
    // Yoga des animaux : postures douces, tenues courtes, sans inversion ni apnée
    'Le chat':              { d: 32, m: 'Dos',         t: 'À quatre pattes, arrondis ton dos comme un chat qui s\'étire, puis creuse-le doucement.' },
    'Le chien tête en bas': { d: 32, m: 'Corps entier', t: 'Mains et pieds au sol, monte les fesses vers le ciel comme un chien qui s\'étire.' },
    'Le cobra':             { d: 32, m: 'Dos',         t: 'Couché sur le ventre, pousse sur tes mains et lève doucement la poitrine.' },
    'La souris endormie':   { d: 32, m: 'Dos',         t: 'À genoux, pose ton front au sol, les bras le long du corps. Respire tout doucement.' },
    'Le flamant rose':      { d: 32, m: 'Équilibre',   t: 'Debout sur un pied, l\'autre pied contre ta jambe, les bras en l\'air comme des branches.' },
    'La montagne':          { d: 32, m: 'Posture',     t: 'Debout bien droit, pieds ensemble, étire tes bras vers le ciel.' },
    'La grenouille':        { d: 32, m: 'Hanches',     t: 'Accroupi, genoux écartés, les mains au sol entre tes pieds.' },
    'Le papillon':          { d: 32, m: 'Hanches',     t: 'Assis, colle tes pieds ensemble et bouge doucement tes genoux comme des ailes.' }
  };

  // Missions faites : lues dans l'historique (la séance porte _kidsProg)
  function missionsFaites() {
    var out = {};
    try {
      // v1585 : historique du profil (la copie de travail n'existe plus)
      var _h = (typeof window.getWorkoutHistory === 'function') ? (window.getWorkoutHistory() || []) : JSON.parse(localStorage.getItem('workoutHistory') || '[]');
      (_h || []).forEach(function (h) {
        var k = h && h.workoutData && h.workoutData._kidsProg;
        if (!k) return;
        out[k.id] = out[k.id] || { total: 0, jours: {} };
        out[k.id].total++;
        out[k.id].jours[k.idx] = true;
      });
    } catch (e) { _awkE(e); }
    return out;
  }

  // v1927 : noms « enfant » des missions sans image → image de l'exercice équivalent
  var ALIAS_IMG = { 'Saut en étoile': 'Étoile sautée', 'Saut en étoile (jumping jacks)': 'Jumping jacks',
    'Squats (chaise invisible)': 'Squats au poids du corps', 'Pompes sur les genoux': 'Pompes genoux',
    'Planche (tenir 10 sec)': 'Planche courte', 'Démarche du crabe': 'Marche du crabe', 'Rotation des bras': 'Cercles de bras',
    'Montées de genoux': 'Montées de genoux sur place', 'Sauts à cloche-pied': 'Sautillements sur une jambe', 'Saut à cloche-pied': 'Sautillements sur une jambe' };
  function aliasImages() {
    var E = window.EXERCISE_IMAGES; if (!E) return;
    Object.keys(ALIAS_IMG).forEach(function (n) { if (!E[n] && E[ALIAS_IMG[n]]) E[n] = E[ALIAS_IMG[n]]; });
  }
  function lancer(id, idx) {
    var p = byId(id); if (!p) return;
    var se = p.sessions[idx]; if (!se) return;
    try { aliasImages(); } catch (e) { _awkE(e); }
    var exos = [], tours = 3;   // v1936 : 3 tours (≈ 9-10 min ; avant 6-7 min)
    for (var t = 0; t < tours; t++) {
      se.exercises.forEach(function (nom, i) {
        var f = EX[nom] || { d: 30, m: 'Corps entier', t: 'Fais de ton mieux !' };
        exos.push({ name: nom, muscle: f.m, mode: 'timer', duration: f.d, sets: 1, type: p.calme ? 'yoga' : 'exercise',
          equipment: ['Poids du corps'], difficulty: 'Débutant', description: f.t, instructions: [f.t], _kids: true });
        var dernier = (t === tours - 1) && (i === se.exercises.length - 1);
        if (!dernier) exos.push({ name: 'Repos', duration: p.calme ? ((i === se.exercises.length - 1) ? 15 : 8) : ((i === se.exercises.length - 1) ? 40 : 20), isRest: true, mode: 'timer' });
      });
    }
    var w = { type: 'kids', name: p.name + ' — ' + se.name, exercises: exos, _kidsProg: { id: id, idx: idx }, _discipline: p.calme ? 'yoga' : undefined, _cardioAsked: true, // la mission contient déjà son échauffement
      badgeHTML: 'Mission : ' + esc(se.name), badgeStyle: 'linear-gradient(135deg,#1d5fa8,#60a8f0)' };
    // L'écran de préparation vit dans l'onglet Séance : y aller d'abord.
    try { if (typeof window.switchTab === 'function') window.switchTab('workouts'); } catch (e) { _awkE(e); }
    setTimeout(function () {
      if (typeof window.showWorkoutPreparation === 'function') window.showWorkoutPreparation(w);
    }, 60);
  }

  function all() { return KIDS_PROGRAMS; }
  function byId(id) {
    for (var i = 0; i < KIDS_PROGRAMS.length; i++) if (KIDS_PROGRAMS[i].id === id) return KIDS_PROGRAMS[i];
    return null;
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var _ouvert = null;   // programme déplié
  window.AwakKidsToggle = function (id) {
    _ouvert = (_ouvert === id) ? null : id;
    var c = document.getElementById('programTabContent');
    if (c) c.innerHTML = renderTab();
  };

  // Rendu de l'onglet Programme version enfant.
  function renderTab() {
    var faits = missionsFaites();
    var cards = KIDS_PROGRAMS.map(function (p) {
      var f = faits[p.id] || { total: 0, jours: {} };
      var nbFaits = Object.keys(f.jours).length, tot = p.sessions.length;
      var ouvert = _ouvert === p.id;
      var etoiles = '';
      for (var i = 0; i < tot; i++) etoiles += ic('etoile', 13, i < nbFaits ? '#fbbf24' : '#334155');
      var missions = !ouvert ? '' : p.sessions.map(function (s, i) {
        var fait = !!f.jours[i];
        return '<div style="display:flex;align-items:center;gap:10px;margin-top:8px;padding:10px 11px;border-radius:12px;'
          + 'background:' + (fait ? 'rgba(251,191,36,0.07)' : 'rgba(255,255,255,0.03)') + ';border:1px solid ' + (fait ? 'rgba(251,191,36,0.35)' : 'rgba(255,255,255,0.07)') + ';">'
          + '<span style="flex-shrink:0;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;'
          +   'background:' + (fait ? 'rgba(251,191,36,0.2)' : 'rgba(96,168,240,0.14)') + ';font-size:0.75em;font-weight:900;color:' + (fait ? '#fbbf24' : '#93c5fd') + ';">'
          +   (fait ? ic('valide', 15, '#fbbf24') : (i + 1)) + '</span>'
          + '<span style="flex:1;min-width:0;">'
          +   '<span style="display:block;font-size:0.8em;font-weight:800;color:#fff;">' + esc(s.name) + '</span>'
          +   '<span style="display:block;font-size:0.66em;color:#94a3b8;line-height:1.4;margin-top:2px;">' + s.exercises.map(esc).join(' · ') + '</span>'
          + '</span>'
          + '<button onclick="AwakKidsPrograms.lancer(\'' + p.id + '\',' + i + ')" style="flex-shrink:0;padding:9px 12px;border:none;border-radius:10px;cursor:pointer;'
          +   'background:linear-gradient(135deg,#1d5fa8,#60a8f0);color:#ffffff;font-weight:900;font-size:0.72em;">' + (fait ? 'Refaire' : 'Go !') + '</button>'
          + '</div>';
      }).join('');
      return '<div style="background:linear-gradient(160deg,#121826,#0d0d12);border:1px solid ' + (ouvert ? 'rgba(96,168,240,0.55)' : 'rgba(96,168,240,0.22)') + ';border-radius:18px;padding:14px;margin-bottom:12px;">'
        + '<div onclick="AwakKidsToggle(\'' + p.id + '\')" style="cursor:pointer;display:flex;align-items:center;gap:12px;">'
        +   '<div style="flex-shrink:0;width:50px;height:50px;border-radius:15px;display:flex;align-items:center;justify-content:center;background:rgba(96,168,240,0.14);border:1px solid rgba(96,168,240,0.35);">' + ic(ICO[p.id] || 'etoile', 25, '#93c5fd') + '</div>'
        +   '<div style="flex:1;min-width:0;"><div style="font-size:1em;font-weight:900;color:#fff;">' + esc(p.name) + '</div>'
        +   '<div style="font-size:0.68em;color:#94a3b8;margin-top:2px;">' + esc(p.desc) + '</div>'
        +   '<div style="display:flex;align-items:center;gap:6px;margin-top:5px;"><span style="display:inline-flex;gap:2px;">' + etoiles + '</span>'
        +   '<span style="font-size:0.62em;color:' + (nbFaits === tot ? '#fbbf24' : '#8391a7') + ';font-weight:800;">' + (nbFaits === tot ? 'Programme réussi !' : nbFaits + ' / ' + tot + ' missions') + '</span></div></div>'
        +   '<span style="flex-shrink:0;color:#93c5fd;transition:transform .2s;transform:rotate(' + (ouvert ? '90' : '0') + 'deg);">›</span>'
        + '</div>'
        + missions
        + '</div>';
    }).join('');

    return '<div style="margin-bottom:14px;">'
      + '<div style="font-size:0.56em;letter-spacing:2.5px;color:#60a8f0;font-weight:900;">PROGRAMMES POUR TOI</div>'
      + '<h2 style="font-size:1.2em;font-weight:900;color:#fff;margin:2px 0 4px;">Choisis ton aventure</h2>'
      + '<p style="font-size:0.78em;color:#94a3b8;margin:0;line-height:1.45;">Chaque aventure a des missions de 5 minutes environ. Touche une aventure, puis « Go ! » sur une mission. Chaque mission réussie te donne une étoile. Demande à un adulte de rester près de toi.</p>'
      + '</div>'
      + cards;
  }

  // v1695 : « Modèles » de l'onglet Routines pour un ENFANT → ses aventures (avant : modèles d'adulte)
  function exoRoutine(nom) {
    var f = EX[nom] || { d: 30, m: 'Corps entier', t: 'Fais de ton mieux !' };
    return { name: nom, muscle: f.m, mode: 'timer', duration: f.d, sets: 2, recoRest: 20, repos: 20, _seriesMinutees: true, type: 'exercise',
      equipment: ['Poids du corps'], difficulty: 'Débutant', description: f.t, instructions: [f.t], _kids: true };
  }
  var _ouvert = null;
  function modeles(id) {
    if (id !== undefined) _ouvert = (_ouvert === id ? null : id);
    var o = document.getElementById('templatesModal'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'templatesModal';
    o.style.cssText = 'position:fixed;inset:0;z-index:10100;background:rgba(0,0,0,0.88);display:flex;align-items:flex-end;justify-content:center;';
    var cartes = KIDS_PROGRAMS.map(function (p) {
      var ouvert = _ouvert === p.id;
      return '<div style="background:#12161c;border:1px solid ' + (ouvert ? ACCENT : 'rgba(255,255,255,0.08)') + ';border-radius:14px;margin-bottom:9px;overflow:hidden;">'
        + '<button onclick="AwakKidsPrograms.modeles(\'' + p.id + '\')" style="display:flex;align-items:center;gap:12px;width:100%;min-height:auto;text-align:left;font-family:inherit;color:inherit;background:transparent;border:none;padding:13px;cursor:pointer;">'
        +   '<span style="flex-shrink:0;width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(96,168,240,0.12);">' + ic(ICO[p.id] || 'etoile', 22, ACCENT) + '</span>'
        +   '<span style="flex:1;min-width:0;"><span style="display:block;font-size:0.95em;font-weight:900;color:#f8fafc;">' + esc(p.name) + '</span>'
        +   '<span style="display:block;font-size:0.76em;color:#a3b1c2;margin-top:3px;line-height:1.4;">' + esc(p.desc) + '</span></span>'
        +   '<span style="color:#7c8aa0;font-size:1.2em;flex-shrink:0;">' + (ouvert ? '⌄' : '›') + '</span></button>'
        + (ouvert ? '<div style="padding:0 13px 13px;">'
            + p.sessions.map(function (se) { return '<div style="padding:8px 0;border-top:1px solid rgba(255,255,255,0.06);"><div style="font-size:0.84em;font-weight:800;color:#e2e8f0;">' + esc(se.name) + '</div><div style="font-size:0.72em;color:#94a3b8;margin-top:2px;">' + se.exercises.map(esc).join(' · ') + '</div></div>'; }).join('')
            + '<button onclick="AwakKidsPrograms.importer(\'' + p.id + '\')" style="width:100%;min-height:auto;margin-top:8px;padding:12px;border-radius:12px;border:none;cursor:pointer;font-family:inherit;font-weight:900;font-size:0.88em;background:#60a8f0;color:#ffffff;">Ajouter à mes routines</button>'
            + '</div>' : '')
        + '</div>';
    }).join('');
    o.innerHTML = '<div style="width:100%;max-width:520px;background:#0F1014;border-radius:20px 20px 0 0;max-height:92vh;display:flex;flex-direction:column;border-top:1px solid rgba(255,255,255,0.1);">'
      + '<div style="width:40px;height:4px;background:rgba(255,255,255,0.14);border-radius:99px;margin:10px auto 0;"></div>'
      + '<div style="padding:12px 16px 10px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;justify-content:space-between;gap:10px;">'
      +   '<div><div style="font-size:0.7em;color:#94a3b8;font-weight:800;letter-spacing:0.6px;">MODÈLES</div><div style="font-size:1.05em;font-weight:900;color:#f8fafc;margin-top:2px;">Choisis une aventure</div></div>'
      +   '<button onclick="document.getElementById(\'templatesModal\').remove()" aria-label="Fermer" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:#94a3b8;width:34px;height:34px;min-height:auto;border-radius:50%;cursor:pointer;">×</button>'
      + '</div>'
      + '<div style="flex:1;overflow-y:auto;padding:12px 14px 18px;">'
      +   '<div style="font-size:0.78em;color:#a3b1c2;line-height:1.45;margin-bottom:10px;">Des jeux de mouvement pour ton âge, sans matériel. Touche une aventure pour voir ses missions.</div>'
      +   cartes + '</div></div>';
    o.addEventListener('click', function (e) { if (e.target === o) o.remove(); });
    document.body.appendChild(o);
  }
  function importer(id) {
    var p = byId(id); if (!p) return;
    try {
      var rs = (typeof window.getRoutines === 'function') ? window.getRoutines() : [];
      p.sessions.forEach(function (se, i) {
        if (rs.some(function (r) { return r.fromKids === p.id && r.fromTemplateSessionIdx === i; })) return;
        rs.push({ id: 'r_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 1000), name: se.name, color: ACCENT,
          description: p.name, exercises: se.exercises.map(exoRoutine), level: 'Débutant', fromKids: p.id, fromTemplateSessionIdx: i, created: new Date().toISOString() });
      });
      if (typeof window.saveRoutines === 'function') window.saveRoutines(rs);
    } catch (e) { _awkE(e); }
    var o = document.getElementById('templatesModal'); if (o) o.remove();
    try { if (typeof window.renderRoutinesList === 'function') window.renderRoutinesList(); } catch (e) { _awkE(e); }
    try { if (window.showToast) window.showToast('« ' + p.name + ' » : ' + p.sessions.length + ' routines ajoutées', 'success', 2600); } catch (e) { _awkE(e); }
  }

  // v1968 : prochaine mission du plan enfant (écran de fin de séance). Après la
  // mission « dernier » : la suivante non faite du même programme, sinon la
  // première non faite des programmes suivants. Avant : l'écran de fin
  // reprenait le plan de la semaine (adulte), « Cardio + Abdos ».
  function prochaineMission(dernier) {
    var faits = missionsFaites(), n = KIDS_PROGRAMS.length;
    var p0 = 0, i0 = 0;
    if (dernier && dernier.id) {
      for (var k = 0; k < n; k++) if (KIDS_PROGRAMS[k].id === dernier.id) { p0 = k; i0 = (+dernier.idx || 0) + 1; break; }
    }
    for (var t = 0; t <= n; t++) {
      var p = KIDS_PROGRAMS[(p0 + t) % n], f = faits[p.id] || { jours: {} };
      for (var i = (t === 0 ? i0 : 0); i < p.sessions.length; i++) {
        if (!f.jours[i]) return { programme: p.name, mission: p.sessions[i].name, id: p.id, idx: i };
      }
    }
    if (dernier && dernier.id) {   // tout est fait : la mission suivante, à refaire
      var pp = byId(dernier.id), j = (+dernier.idx || 0) + 1;
      if (pp && j < pp.sessions.length) return { programme: pp.name, mission: pp.sessions[j].name, id: pp.id, idx: j };
    }
    return null;
  }

  window.AwakKidsPrograms = {
    prochaineMission: prochaineMission,
    modeles: modeles, importer: importer,
    all: all,
    byId: byId,
    renderTab: renderTab,
    lancer: lancer,
    icone: function (id) { return ICO[id] || 'etoile'; },
    missionsFaites: missionsFaites
  };
})();
