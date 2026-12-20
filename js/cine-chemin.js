// ═══ v2049 : CINÉMATIQUE « TON CHEMIN » ════════════════════════════════
// Jouée après les 7 scènes de fin (après l'Effaceur), avant l'écran des
// chiffres. Montage d'images calé sur la chanson « De l'ombre jusqu'au matin »
// (audio/fin_chemin.mp3, 2 min 43) avec les VRAIES données du joueur :
// date du premier jour, première séance, Failles fermées (leurs décors),
// rangs, compagnons, séances, heures, tonnes, niveau.
// Rejouable depuis l'écran de victoire (« Revoir mon chemin »).
//
// L'horloge suit la chanson (audio.currentTime) ; sans son (coupé, réglage
// musique désactivé, fichier absent), un chronomètre prend le relais.
// Sections repérées dans le fichier (analyse du son, tempo 103) :
//   intro 0-6.6 · couplet 1 6.6-25.2 · couplet 2 25.2-46.6 · pré-refrain 46.6-55.9
//   refrain 55.9-74.5 · pont musical 74.5-92.4 · pont chanté 92.4-102.5
//   refrain final 102.5-128.5 · fin du refrain 128.5-139.8 · outro 139.8-163
(function () {
  'use strict';
  var ID = 'awakCheminOverlay';
  var DUREE = 163;
  var AUDIO = 'audio/fin_chemin.mp3';
  function _e(x) { try { if (typeof _awkE === 'function') _awkE(x); } catch (z) { } }
  function esc(t) { return String(t == null ? '' : t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  // v2052 : pas d'emoji dans la cinématique (noms de séances comme « 🧠 Séance intelligente »)
  var RX_EMO = null; try { RX_EMO = new RegExp('[\\p{Extended_Pictographic}\\u{FE0F}\\u{200D}\\u{20E3}\\u{1F1E6}-\\u{1F1FF}]', 'gu'); } catch (e) { RX_EMO = /[\uD83C-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\uFE0F\u200D]/g; }
  function sansEmoji(t) { return String(t == null ? '' : t).replace(RX_EMO, '').replace(/\s{2,}/g, ' ').replace(/^[\s\-–—·:|]+|[\s\-–—·:|]+$/g, ''); }
  function nb(n) { return Number(n || 0).toLocaleString('fr-FR'); }

  // ── Données réelles du joueur ──
  var RANGS = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
  function rangIndex(niv) { return niv < 10 ? 0 : niv < 20 ? 1 : niv < 35 ? 2 : niv < 55 ? 3 : niv < 80 ? 4 : niv < 100 ? 5 : niv < 120 ? 6 : 7; }
  function donnees() {
    var D = { nomsLieux: {}, record: null, date: '', nom: '', min: 0, seances: 0, jours: 0, serie: 0, heures: 0, tonnes: 0, failles: 0, lieux: [], niveau: 1, rang: 0, compagnons: [], part: 'Nyra' };
    var st = {}, h = [];
    try { st = JSON.parse(localStorage.getItem('workoutStats') || '{}') || {}; } catch (e) { _e(e); }
    try { h = (typeof window.getWorkoutHistory === 'function' ? window.getWorkoutHistory() : null) || []; } catch (e) { _e(e); }
    var ok = h.filter(function (s) { return s && s.date && !isNaN(new Date(s.date).getTime()); })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    if (ok.length) {
      var p = ok[0], d0 = new Date(p.date);
      try { D.date = d0.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { D.date = ''; }
      D.nom = sansEmoji(p.name || '');
      // les deux premiers exercices de cette première séance, en français
      try {
        var ex = ((p.workoutData && p.workoutData.exercises) || []).filter(function (x) { return x && typeof x === 'object' && !x.isRest && !x.isInfo && (x._baseName || x.name); })
          .slice(0, 2).map(function (x) { var n = x._baseName || x.name; try { if (typeof window.awakNom === 'function') n = window.awakNom(n) || n; } catch (e) { _e(e); } return sansEmoji(n); });
        D.exos = ex.filter(Boolean).join(', ');
      } catch (e) { _e(e); }
      D.min = Math.round(p.duration || 0);
      D.jours = Math.max(1, Math.round((Date.now() - d0.getTime()) / 86400000) + 1);
      var min = 0, kg = 0;
      ok.forEach(function (s) { min += +s.duration || 0; kg += +s.volume || 0; });
      D.heures = Math.round(min / 60);
      D.tonnes = Math.round(kg / 1000);
    }
    D.seances = st.workouts || ok.length;
    D.serie = Math.max(st.bestStreak || 0, st.streak || 0);
    try { D.failles = typeof window.awakGetRiftsCompletedTotal === 'function' ? (window.awakGetRiftsCompletedTotal() || 0) : 0; } catch (e) { _e(e); }
    // Décors des Failles fermées, dans l'ordre où le joueur les a faites
    try {
      var r = typeof window.awakRiftsLoad === 'function' ? (window.awakRiftsLoad() || []) : [];
      var vus = {};
      r.filter(function (x) { return x && x.completed && !x.echec && x.themeId; })
        .sort(function (a, b) { return (a.completedAt || 0) - (b.completedAt || 0); })
        .forEach(function (x) {
          if (vus[x.themeId]) return;
          vus[x.themeId] = 1; D.lieux.push(x.themeId);
          try { D.nomsLieux[x.themeId] = typeof window.awakNomFailleAffiche === 'function' ? sansEmoji(window.awakNomFailleAffiche(x.name || '')) : sansEmoji(x.name || ''); } catch (e) { _e(e); }
        });
    } catch (e) { _e(e); }
    var DEF = ['frozen_city', 'neon_megacity', 'glass_cathedral', 'drowned_palace', 'celestial_forge', 'hollow_sun'];
    if (D.lieux.length > 4) { var L = D.lieux, n = L.length; D.lieux = [0, 1, 2, 3].map(function (k) { return L[Math.round(k * (n - 1) / 3)]; }); }
    for (var k = 0; D.lieux.length < 4 && k < DEF.length; k++) if (D.lieux.indexOf(DEF[k]) < 0) D.lieux.push(DEF[k]);
    try { D.niveau = (typeof window.rpgLevelFromXP === 'function' && typeof window.awakXPTotale === 'function') ? window.rpgLevelFromXP(window.awakXPTotale()) : 1; } catch (e) { _e(e); }
    D.rang = rangIndex(D.niveau);
    try {
      var COURTS = { marcus: 'Marcus', kira: 'Kira', elise: 'Élise', yuna: 'Yuna', chen: 'Chen' };
      var c = (typeof window.awakCompanionsLoad === 'function') ? window.awakCompanionsLoad() : null;
      var ids = window._awakFbEssaiTous ? Object.keys(COURTS) : (c && Array.isArray(c.unlocked) ? c.unlocked : []);
      ids.forEach(function (id) { if (COURTS[id]) D.compagnons.push({ id: id, nom: COURTS[id] }); });
    } catch (e) { _e(e); }
    // Meilleur record de charge (le plus lourd)
    try {
      var pr = (typeof window.getPRs === 'function') ? (window.getPRs() || {}) : {};
      Object.keys(pr).forEach(function (ex) {
        var w = pr[ex] && pr[ex].weight, v = w && (+w.value || +w);
        if (v > 0 && (!D.record || v > D.record.val)) D.record = { ex: sansEmoji(typeof window.awakNom === 'function' ? (window.awakNom(ex) || ex) : ex), val: Math.round(v * 10) / 10 };
      });
      if (D.record) D.record.unite = (typeof window.useKg !== 'undefined' && window.useKg === false) ? 'lb' : 'kg';
    } catch (e) { _e(e); }
    // v2054 : SOUVENIRS = images des scènes d'histoire que le joueur a vraiment vécues (dans l'ordre du jeu)
    D.souvenirs = [];
    try {
      var EXCL = /(nabdano|n70_avant_fin|face_effacement|monde_efface|\/fb_|\/fin_|quatre_epreuves|rencontre|lacets|malgre_tout|inscription_a_deux|intro_|rang_|victoire)/;
      var vusS = {}, tous = [];
      (window.STORY_EVENTS || []).forEach(function (ev) {
        var c = ev && ev.content, img = c && c.image;
        if (!img || img.indexOf('images/story/') !== 0 || EXCL.test(img) || vusS[img]) return;
        var vu = false; try { vu = localStorage.getItem('awakStoryEvt_' + ev.id) === '1'; } catch (e) { _e(e); }
        var titre = c.title || ''; try { if (typeof window.awakHerosTexte === 'function') titre = window.awakHerosTexte(titre); } catch (e) { _e(e); }
        vusS[img] = 1; tous.push({ img: img, titre: sansEmoji(titre), vu: vu });
      });
      var vecus = tous.filter(function (x) { return x.vu; });
      // trop peu de scènes vécues (essai) → on complète avec les scènes du jeu, dans l'ordre
      var src = vecus.length >= 10 ? vecus : vecus.concat(tous.filter(function (x) { return !x.vu; }));
      var n = Math.min(10, src.length);
      for (var q = 0; q < n; q++) D.souvenirs.push(src[Math.round(q * (src.length - 1) / Math.max(1, n - 1))]);
      if (vecus.length < 10) D.souvenirs.sort(function (a, b) { return tous.indexOf(a) - tous.indexOf(b); });
    } catch (e) { _e(e); }
    try { D.part = (localStorage.getItem('fitproAvatarGender') || 'homme') === 'femme' ? 'Esen' : 'Nyra'; } catch (e) { _e(e); }
    return D;
  }

  // ── Les plans (t0, t1 en secondes de la chanson) ──
  function plans(D, sty) {
    var S = 'images/story/';
    var P = [];
    // v2050 : coupes posées sur le temps (103,36 bpm, 1er temps à 0,23 s)
    function surTemps(x) { if (x <= 0.5 || x > DUREE) return x; var b = 60 / 103.36; return Math.round(((x - 0.23) / b)) * b + 0.23; }
    function add(t0, t1, img, kb, html, extra) { t0 = surTemps(t0); t1 = surTemps(t1); var p = { t0: t0, t1: t1, img: img, kb: kb || 'cc-zoom', html: html || '' }; for (var k in extra || {}) p[k] = extra[k]; P.push(p); }
    function leg(sur, gros, sous, cls) {
      return '<div class="cc-leg ' + (cls || '') + '">' + (sur ? '<div class="cc-sur">' + sur + '</div>' : '') + (gros ? '<div class="cc-gros">' + gros + '</div>' : '') + (sous ? '<div class="cc-sous">' + sous + '</div>' : '') + '</div>';
    }
    // Intro
    add(0, 6.6, S + 'intro_titre.webp', 'cc-monte', '<div class="cc-titre"><div class="cc-sur">AWAKENED</div><div class="cc-grand">Ton chemin</div></div>', { fondu: 0.4 });
    // Couplet 1 : le premier jour
    add(6.6, 11.3, S + 'intro_beat1.webp', 'cc-zoom', leg('JOUR 1', D.date ? esc(D.date) : 'Le premier jour', ''));
    add(11.3, 15.9, S + 'lacets.webp', 'cc-lent', leg('PREMIÈRE SÉANCE', D.nom ? esc(D.nom) : 'Un premier pas', [D.min ? D.min + ' minutes' : '', D.exos ? esc(D.exos) : ''].filter(Boolean).join(' · ')));
    add(15.9, 20.6, S + 'inscription_a_deux.webp', 'cc-pan', '<div class="cc-rangE"><div class="cc-sur">RANG DE DÉPART</div><div class="cc-lettre">E</div></div>');
    add(20.6, 25.2, S + 'intro_beat4.webp', 'cc-zoom', leg('LE SYSTÈME', '« Lève-toi. »', '', 'cc-sys'));
    // Couplet 2 : les Failles
    add(25.2, 30, S + 'intro_faille2.webp', 'cc-monte', leg('', 'Les Failles s\'ouvrent', ''));
    var t = 30, pas = 11.8 / D.lieux.length;
    D.lieux.forEach(function (th, i) {
      var nomL = '';   // v2053 : pas de nom de Faille sous le compteur (demandé par Marc-André)
      add(t, t + pas, 'images/failles/' + th + '.webp', i % 2 ? 'cc-pan' : 'cc-zoom', '<img class="cc-boss" src="images/Monstres/boss_' + th + '.webp" alt="" draggable="false" onerror="this.remove()">' + nomL, { faille: true, fondu: 0.8 });
      t += pas;
    });
    add(41.8, 46.6, S + 'malgre_tout.webp', 'cc-pan', D.serie > 1 ? leg('AU PLUS LONG', D.serie + ' jours de suite', 'sans lâcher') : leg('', 'Malgré tout', 'tu es revenu' + (D.part === 'Esen' ? 'e' : '')));
    // Pré-refrain : rang après rang
    add(46.6, 55.9, S + 'rang_s_porte.webp', 'cc-pan', '<div class="cc-echelle"><div class="cc-sur">RANG APRÈS RANG</div><div class="cc-lettre cc-rlet">E</div><div class="cc-ligne-rangs">' + RANGS.map(function (r, i) { return '<span data-r="' + i + '">' + r + '</span>'; }).join('') + '</div></div>', { echelle: true, sombre: true });
    // Refrain : jusqu'à l'Effaceur
    if (sty === 'b') {
      var SB = [['sousboss_cavalier', '#f59e0b'], ['sousboss_colosse', '#94a3b8'], ['sousboss_ombre', '#a855f7'], ['sousboss_siphon', '#dc2626']];
      var SV = D.souvenirs || [];
      function souv(t0, t1, k, avecTitre) { var x = SV[k]; if (!x) return false; add(t0, t1, x.img, 'cc-lent', avecTitre && x.titre ? leg('', '', esc(x.titre), 'cc-souv') : '', { fondu: 1.4 }); return true; }
      if (!souv(55.9, 60.6, 0, true)) add(55.9, 60.6, S + 'victoire_duo.webp', 'cc-lent', '');
      if (!souv(60.6, 65.2, 1, true)) add(60.6, 65.2, S + 'sur_epaule.webp', 'cc-lent', '');
      add(65.2, 69.9, S + 'quatre_epreuves.webp', 'cc-pan', leg('', 'Les Quatre Épreuves', 'quatre questions, quatre réponses'));   // v2056 : l'image seule, sans les 4 monstres par-dessus
      add(69.9, 74.5, S + 'fin_chute.webp', 'cc-zoom', leg('', 'L\'Effaceur est tombé', '', 'cc-or'));
    } else {
      add(55.9, 60.6, S + 'quatre_epreuves.webp', 'cc-pan', leg('', 'Les Quatre Épreuves', 'toutes passées'));
      add(60.6, 65.2, S + 'fb_prologue.webp', 'cc-monte', leg('AU BOUT DE LA ROUTE', 'L\'Effaceur', '', 'cc-rouge'));
      add(65.2, 69.9, S + 'fb_climax.webp', 'cc-zoom', '', { flash: true });
      add(69.9, 74.5, S + 'fin_chute.webp', 'cc-zoom', leg('', 'Il est tombé', '', 'cc-or'));
    }
    // Pont musical : le monde revient, ceux qui sont venus
    if (!(sty === 'b' && D.compagnons.length)) add(74.5, 83.3, S + 'fin_monde.webp', 'cc-monte', leg('DEPUIS LE ' + (D.date ? esc(D.date).toUpperCase() : 'PREMIER JOUR'), '<span data-c="' + D.jours + '">0</span> jours', 'pour en arriver là'));
    if (sty === 'b' && D.compagnons.length) {
      var pc0 = 17.9 / D.compagnons.length;
      D.compagnons.forEach(function (c, k) {
        add(74.5 + k * pc0, 74.5 + (k + 1) * pc0, S + 'rencontre_' + c.id + '.webp', 'cc-lent', leg(k ? '' : 'CEUX QUI SONT VENUS', esc(c.nom), ''), { fondu: 1.2 });
      });
    }
    var faces = '<div class="cc-faces">' + D.compagnons.map(function (c) { return '<div class="cc-face"><img src="images/companions/visage_' + c.id + '.webp" alt="" draggable="false"><span>' + esc(c.nom) + '</span></div>'; }).join('') + '</div>';
    if (!(sty === 'b' && D.compagnons.length)) add(83.3, 92.4, S + (D.compagnons.length ? 'fin_compagnons.webp' : 'victoire_duo.webp'), D.compagnons.length ? 'cc-monte' : 'cc-pan',
      leg('À TES CÔTÉS', esc(D.part), D.compagnons.length ? '' : 'du premier au dernier jour') + (D.compagnons.length ? faces : ''));
    // Pont chanté : calme
    if (sty === 'b' && D.souvenirs && D.souvenirs.length >= 5) {
      [2, 3, 4].forEach(function (k, j) { var x = D.souvenirs[k]; add(92.4 + j * 3.37, 92.4 + (j + 1) * 3.37, x.img, 'cc-lent', x.titre ? leg('', '', esc(x.titre), 'cc-souv') : '', { fondu: 1.4 }); });
    } else add(92.4, 102.5, S + 'fin_main.webp', 'cc-lent', '', { fondu: 1.6 });
    // Refrain final : les chiffres
    var ch = [];
    if (D.seances) ch.push([D.seances, 'séances']);
    if (sty === 'b' && D.jours) ch.push([D.jours, 'jours depuis le ' + (D.date ? esc(D.date) : 'premier')]);
    if (D.heures) ch.push([D.heures, 'heures d\'entraînement']);
    if (D.tonnes) ch.push([D.tonnes, 'tonnes soulevées']);
    if (D.failles) ch.push([D.failles, 'Failles fermées']);
    if (D.serie > 1 && sty !== 'b') ch.push([D.serie, 'jours de suite, au mieux']);
    ch.push([D.compagnons.length + 1, 'compagnons de route']);
    if (sty === 'b' && D.record) ch.splice(Math.min(2, ch.length), 0, [D.record.val, D.record.unite + ' · ' + esc(D.record.ex), 'TON RECORD']);
    ch = ch.slice(0, 5);
    var fonds = sty === 'b' ? ['victoire_duo', 'fin_monde', 'sur_epaule', 'dos_a_dos', 'encoches'] : ['victoire_duo', 'sur_epaule', 'mardi_matin', 'dos_a_dos', 'encoches'];
    var pc = 26 / ch.length;
    ch.forEach(function (c, i) {
      var fondS = (sty === 'b' && D.souvenirs && D.souvenirs[5 + i]) ? D.souvenirs[5 + i].img : S + fonds[i] + '.webp';
      add(102.5 + i * pc, 102.5 + (i + 1) * pc, fondS, i % 2 ? 'cc-pan' : 'cc-zoom',
        '<div class="cc-chiffre">' + (c[2] ? '<div class="cc-sur" style="color:#fbbf24;margin-bottom:8px">' + c[2] + '</div>' : '') + '<div class="cc-num" data-c="' + c[0] + '">0</div><div class="cc-lib">' + c[1] + '</div></div>', { sombre: true, fondu: sty === 'b' ? 1.2 : 0.5 });
    });
    add(128.5, 139.8, S + 'rang_sss_ancre.webp', 'cc-monte', '<div class="cc-final"><div class="cc-sur">NIVEAU ' + D.niveau + '</div><div class="cc-lettre cc-orl">' + RANGS[D.rang] + '</div><div class="cc-sous">Rang atteint</div></div>', { sombre: true });
    // Outro
    add(139.8, DUREE + 60, S + 'fin_route.webp', 'cc-lent', '<div class="cc-fin"><p class="cc-f1">Le monde ne s\'efface plus.</p><div class="cc-f2">AWAKENED</div><p class="cc-f3">Chaque séance a compté.</p><button type="button" class="cc-go" data-cc="fin">Continuer</button></div>', { fondu: 1.4, outro: true });
    return P;
  }

  var CSS = ''
    + '#' + ID + '{position:fixed;inset:0;z-index:100002;background:#000;color:#fff;overflow:hidden;font-family:inherit;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity 1s;}'
    + '#' + ID + '.cc-on{opacity:1}'
    + '#' + ID + ' .cc-plan{position:absolute;inset:0;opacity:0;transition:opacity .9s ease;pointer-events:none}'
    + '#' + ID + '.cc-sty-b .cc-plan{transition-duration:1.5s}'
    + '#' + ID + ' .cc-plan.cc-vis{opacity:1;pointer-events:auto}'
    + '#' + ID + ' .cc-img{position:absolute;inset:0;background-size:cover;background-position:50% 40%;background-repeat:no-repeat;will-change:transform}'
    + '#' + ID + ' .cc-voile{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.5) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 50%,rgba(0,0,0,.85) 82%,#000 100%)}'
    + '#' + ID + ' .cc-sombre .cc-voile{background:radial-gradient(circle at 50% 50%,rgba(0,0,0,.35),rgba(0,0,0,.82))}'
    + '@keyframes ccZoom{from{transform:scale(1.02)}to{transform:scale(1.14)}}'
    + '@keyframes ccLent{from{transform:scale(1)}to{transform:scale(1.08)}}'
    + '@keyframes ccPan{from{background-position:15% 45%;transform:scale(1.08)}to{background-position:85% 45%;transform:scale(1.02)}}'
    + '@keyframes ccMonte{from{background-position:50% 100%;transform:scale(1.1)}to{background-position:50% 15%;transform:scale(1.02)}}'
    + '#' + ID + ' .cc-anim .cc-zoom{animation:ccZoom 7s ease-out both}'
    + '#' + ID + ' .cc-anim .cc-lent{animation:ccLent 22s ease-out both}'
    + '@keyframes ccDoux{from{transform:scale(1.03)}to{transform:scale(1.1)}}'
    + '#' + ID + ' .cc-anim .cc-doux{animation:ccDoux 9s ease-out both}'
    + '#' + ID + ' .cc-anim .cc-pan{animation:ccPan 10s ease-in-out both}'
    + '#' + ID + ' .cc-anim .cc-monte{animation:ccMonte 9s ease-in-out both}'
    // bandes noires
    + '#' + ID + ' .cc-bande{position:absolute;left:0;right:0;height:9%;background:#000;z-index:5;transition:transform 1.4s cubic-bezier(.2,.8,.2,1)}'
    + '#' + ID + ' .cc-haut{top:0;transform:translateY(-100%)}#' + ID + ' .cc-bas{bottom:0;transform:translateY(100%)}'
    + '#' + ID + '.cc-on .cc-haut,#' + ID + '.cc-on .cc-bas{transform:none}'
    + '#' + ID + ' .cc-barre{position:absolute;left:0;right:0;bottom:9%;height:2px;z-index:6;background:rgba(255,255,255,.07)}'
    + '#' + ID + ' .cc-barre i{display:block;height:100%;width:0;background:linear-gradient(90deg,#60a8f0,#fbbf24)}'
    + '#' + ID + ' .cc-passer{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);right:12px;z-index:8;min-height:0;padding:7px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.45);color:#e2e8f0;font:inherit;font-size:12px;font-weight:700;cursor:pointer}'
    // textes
    + '@keyframes ccMonteT{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}'
    + '@keyframes ccLettres{from{opacity:0;letter-spacing:.6em}to{opacity:1;letter-spacing:.12em}}'
    + '@keyframes ccFrappe{0%{opacity:0;transform:scale(1.8)}60%{opacity:1;transform:scale(.96)}100%{opacity:1;transform:scale(1)}}'
    + '#' + ID + ' .cc-leg{position:absolute;left:0;right:0;bottom:calc(9% + 34px);padding:0 24px;text-align:center;z-index:4}'
    + '#' + ID + ' .cc-sur{font-size:11px;font-weight:900;letter-spacing:4px;color:#93c5fd;text-shadow:0 2px 8px #000}'
    + '#' + ID + ' .cc-gros{font-family:var(--font-display),sans-serif;font-size:clamp(28px,8.5vw,44px);font-weight:700;line-height:1.1;margin-top:6px;text-shadow:0 3px 18px #000,0 0 3px #000}'
    + '#' + ID + ' .cc-sous{font-size:15px;color:#cbd5e1;margin-top:6px;font-weight:600;text-shadow:0 2px 8px #000}'
    + '#' + ID + ' .cc-vis .cc-sur{animation:ccMonteT .7s ease-out .3s both}'
    + '#' + ID + ' .cc-vis .cc-gros{animation:ccMonteT .8s ease-out .6s both}'
    + '#' + ID + ' .cc-vis .cc-sous{animation:ccMonteT .8s ease-out 1.1s both}'
    + '#' + ID + ' .cc-souv .cc-sous{font-size:16px;font-style:italic;color:#e2e8f0;letter-spacing:.3px}'
    + '#' + ID + ' .cc-sys .cc-sur,#' + ID + ' .cc-sys .cc-gros{color:#60a8f0}'
    + '#' + ID + ' .cc-rouge .cc-gros{color:#fca5a5;text-shadow:0 0 26px rgba(220,38,38,.7),0 3px 14px #000}'
    + '#' + ID + ' .cc-or .cc-gros{color:#fde68a;text-shadow:0 0 30px rgba(251,191,36,.7),0 3px 14px #000}'
    + '#' + ID + ' .cc-titre{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:4}'
    + '#' + ID + ' .cc-grand{font-family:var(--font-display),sans-serif;font-size:clamp(38px,12vw,60px);font-weight:700;margin-top:10px;text-shadow:0 0 30px rgba(96,168,240,.5)}'
    + '#' + ID + ' .cc-vis .cc-grand{animation:ccLettres 3s cubic-bezier(.2,.8,.2,1) 1s both}'
    + '#' + ID + ' .cc-titre .cc-sur{letter-spacing:6px}'
    + '#' + ID + ' .cc-lettre{font-family:var(--font-display),sans-serif;font-size:clamp(110px,38vw,180px);font-weight:700;line-height:1;color:#fff;text-shadow:0 0 40px rgba(96,168,240,.6),0 4px 20px #000}'
    + '#' + ID + ' .cc-vis .cc-lettre{animation:ccFrappe .7s cubic-bezier(.2,.8,.2,1) .5s both}'
    + '#' + ID + ' .cc-rangE,#' + ID + ' .cc-echelle,#' + ID + ' .cc-final{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;z-index:4}'
    + '#' + ID + ' .cc-rangE .cc-lettre{color:#cbd5e1;text-shadow:0 0 30px rgba(0,0,0,.9)}'
    + '#' + ID + ' .cc-rlet{animation:none!important}'
    + '#' + ID + ' .cc-rlet.cc-coup{animation:ccFrappe .5s cubic-bezier(.2,.8,.2,1) both!important}'
    + '#' + ID + ' .cc-ligne-rangs{display:flex;justify-content:center;gap:8px;margin-top:18px}'
    + '#' + ID + ' .cc-ligne-rangs span{min-width:30px;padding:5px 6px;border-radius:8px;font-weight:900;font-size:13px;color:rgba(255,255,255,.3);border:1px solid rgba(255,255,255,.12);transition:all .35s}'
    + '#' + ID + ' .cc-ligne-rangs span.cc-ok{color:#0b1220;background:#93c5fd;border-color:#93c5fd}'
    + '#' + ID + ' .cc-ligne-rangs span.cc-ici{background:#fbbf24;border-color:#fbbf24;box-shadow:0 0 16px rgba(251,191,36,.6)}'
    + '#' + ID + ' .cc-orl{color:#fde68a;text-shadow:0 0 50px rgba(251,191,36,.75),0 4px 20px #000}'
    + '#' + ID + ' .cc-final .cc-sur{color:#fbbf24}'
    // Failles
    + '#' + ID + ' .cc-boss{position:absolute;left:50%;bottom:calc(9% + 20px);width:min(64vw,300px);transform:translateX(-50%);z-index:3;filter:drop-shadow(0 0 22px rgba(0,0,0,.9))}'
    + '@keyframes ccBoss{0%{opacity:0;transform:translateX(-50%) scale(1.15)}22%{opacity:1;transform:translateX(-50%) scale(1)}72%{opacity:1;filter:brightness(1)}100%{opacity:.15;transform:translateX(-50%) scale(.94) translateY(10px);filter:grayscale(1) brightness(.4)}}'
    + '#' + ID + ' .cc-anim .cc-boss{animation:ccBoss 2.9s ease-out both}'
    + '#' + ID + ' .cc-compteur{position:absolute;left:0;right:0;top:calc(9% + 18px);text-align:center;z-index:6;opacity:0;transition:opacity .5s}'
    + '#' + ID + ' .cc-compteur.cc-vis{opacity:1}'
    + '#' + ID + ' .cc-compteur b{display:block;font-family:var(--font-display),sans-serif;font-size:40px;font-weight:700;font-variant-numeric:tabular-nums;text-shadow:0 2px 14px #000}'
    + '#' + ID + ' .cc-compteur span{font-size:11px;font-weight:900;letter-spacing:4px;color:#93c5fd;text-shadow:0 2px 8px #000}'
    // flash
    + '#' + ID + ' .cc-flash{position:absolute;inset:0;background:#fff;z-index:7;opacity:0;pointer-events:none;transition:opacity 1.2s}'
    // compagnons
    + '#' + ID + ' .cc-faces{position:absolute;left:0;right:0;top:calc(9% + 22px);display:flex;justify-content:center;flex-wrap:wrap;gap:10px;padding:0 14px;z-index:4}'
    + '#' + ID + ' .cc-face{width:58px;text-align:center;opacity:0}'
    + '#' + ID + ' .cc-face img{width:58px;height:58px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,.7);box-shadow:0 4px 14px rgba(0,0,0,.7)}'
    + '#' + ID + ' .cc-face span{display:block;font-size:11px;font-weight:800;margin-top:4px;text-shadow:0 1px 6px #000}'
    + '#' + ID + ' .cc-vis .cc-face{animation:ccMonteT .6s ease-out both}'
    // chiffres
    + '#' + ID + ' .cc-chiffre{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;z-index:4}'
    + '#' + ID + ' .cc-num{font-family:var(--font-display),sans-serif;font-size:clamp(76px,24vw,120px);font-weight:700;line-height:1;color:#fde68a;font-variant-numeric:tabular-nums;text-shadow:0 0 36px rgba(251,191,36,.5),0 4px 18px #000}'
    + '#' + ID + ' .cc-lib{font-size:17px;font-weight:800;color:#e2e8f0;margin-top:10px;letter-spacing:.5px;text-shadow:0 2px 10px #000}'
    + '#' + ID + ' .cc-vis .cc-lib{animation:ccMonteT .7s ease-out .4s both}'
    // fin
    + '#' + ID + ' .cc-fin{position:absolute;left:0;right:0;bottom:calc(9% + 26px);padding:0 24px;text-align:center;z-index:4}'
    + '#' + ID + ' .cc-f1{font-size:17px;font-style:italic;color:#fde68a;margin:0 0 12px;text-shadow:0 2px 10px #000;opacity:0}'
    + '#' + ID + ' .cc-f2{font-family:var(--font-display),sans-serif;font-size:clamp(36px,11vw,54px);font-weight:700;letter-spacing:.12em;text-shadow:0 0 30px rgba(251,191,36,.55);opacity:0}'
    + '#' + ID + ' .cc-f3{font-size:14px;color:#cbd5e1;margin:8px 0 18px;opacity:0}'
    + '#' + ID + ' .cc-go{width:100%;max-width:400px;min-height:0;padding:15px;border:none;border-radius:14px;background:linear-gradient(135deg,#1d5fa8,#60a8f0);color:#fff;font:inherit;font-weight:900;font-size:16px;cursor:pointer;opacity:0;pointer-events:none}'
    + '#' + ID + ' .cc-fin.cc-e1 .cc-f1{animation:ccMonteT 1.2s ease-out both}'
    + '#' + ID + ' .cc-fin.cc-e2 .cc-f2{animation:ccLettres 3s cubic-bezier(.2,.8,.2,1) both}'
    + '#' + ID + ' .cc-fin.cc-e3 .cc-f3{animation:ccMonteT 1s ease-out both}'
    + '#' + ID + ' .cc-fin.cc-e4 .cc-go{animation:ccMonteT .8s ease-out both;pointer-events:auto}'
    // piste B : noms des Failles, Quatre Épreuves
    + '#' + ID + ' .cc-nomlieu{position:absolute;left:0;right:0;top:calc(9% + 84px);text-align:center;font-size:15px;font-weight:800;text-shadow:0 2px 10px #000;z-index:6;padding:0 20px}'
    + '#' + ID + ' .cc-quatre{position:absolute;left:7%;right:7%;top:calc(9% + 20px);bottom:42%;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:4%;z-index:3}'
    + '#' + ID + ' .cc-sb{position:relative;opacity:0}'
    + '#' + ID + ' .cc-sb img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}'
    + '#' + ID + ' .cc-sb i{position:absolute;inset:15%;border-radius:50%;filter:blur(24px);opacity:.5}'
    + '@keyframes ccSbV{from{opacity:0;transform:scale(1.25)}to{opacity:1;transform:none}}'
    + '@keyframes ccSbT{to{opacity:.35;filter:grayscale(1) brightness(.5);transform:scale(.94) translateY(8px)}}'
    + '#' + ID + ' .cc-anim .cc-sb{animation:ccSbV .5s ease-out both,ccSbT 1.2s ease-in forwards}'
    // piste C : cadre (images larges entières sur fond flou), grain, poussière d'or, balayage de lumière
    + '#' + ID + ' .cc-flou{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(22px) brightness(.45) saturate(1.2)}'
    + '#' + ID + '.cc-sty-c .cc-large .cc-img{background-size:contain;background-position:50% 42%}'
    // v2050 (piste B) : image large entière en hauteur dans une bande, bords fondus dans son propre fond flou
    + '#' + ID + '.cc-sty-b .cc-large .cc-img{top:18%;bottom:auto;height:42%;background-size:cover;-webkit-mask-image:linear-gradient(180deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(180deg,transparent,#000 12%,#000 88%,transparent)}'
    + '#' + ID + '.cc-sty-b .cc-large .cc-voile{background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 20%,rgba(0,0,0,0) 60%,rgba(0,0,0,.75) 85%,#000 100%)}'
    + '#' + ID + '.cc-sty-b .cc-sombre.cc-large .cc-voile{background:rgba(0,0,0,.5)}'
    + '#' + ID + '.cc-sty-c .cc-large .cc-voile{background:linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 26%,rgba(0,0,0,0) 58%,rgba(0,0,0,.9) 84%,#000 100%)}'
    + '@keyframes ccGrainC{0%{transform:translate(0,0)}25%{transform:translate(-3%,2%)}50%{transform:translate(2%,-3%)}75%{transform:translate(-2%,-1%)}100%{transform:translate(0,0)}}'
    + '#' + ID + ' .cc-grainC{position:absolute;inset:-10%;z-index:4;pointer-events:none;opacity:.09;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27140%27 height=%27140%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%272%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E");animation:ccGrainC .5s steps(4) infinite;mix-blend-mode:overlay}'
    + '@keyframes ccOr{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}100%{transform:translate(var(--dx),-55vh);opacity:0}}'
    + '#' + ID + ' .cc-or-p{position:absolute;bottom:8%;width:3px;height:3px;border-radius:50%;background:#fde68a;box-shadow:0 0 6px #fbbf24;z-index:4;pointer-events:none;animation:ccOr linear infinite;opacity:0}'
    + '#' + ID + ' .cc-poussiere{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity 2s}'
    + '#' + ID + ' .cc-poussiere.cc-vis{opacity:1}'
    + '@keyframes ccBal{from{transform:translateX(-120%) skewX(-18deg);opacity:.0}30%{opacity:.55}to{transform:translateX(220%) skewX(-18deg);opacity:0}}'
    + '#' + ID + ' .cc-bal{position:absolute;top:0;bottom:0;left:0;width:45%;z-index:6;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(253,230,138,.28),rgba(255,255,255,.18),transparent);opacity:0}'
    + '#' + ID + ' .cc-bal.cc-go-bal{animation:ccBal 1.1s ease-out both}'
    + '#' + ID + '.cc-sty-c .cc-chiffre:before,#' + ID + '.cc-sty-c .cc-chiffre:after{content:"";display:block;height:1px;max-width:220px;margin:14px auto;background:linear-gradient(90deg,transparent,#fbbf24,transparent)}'
    // piste A : battement
    + '#' + ID + '.cc-sty-a .cc-plan.cc-vis .cc-img{scale:var(--cc-pouls,1)}'
    // v2072 : pistes de rendu des images larges (window._awkCheminPiste) — 'd' photos qui s'empilent,
    // 'e' mosaïque (3 images l'une sous l'autre), 'f' pellicule qui monte. Base : piste B.
    + '#' + ID + ' .cc-table{position:absolute;inset:0;z-index:0;opacity:0;transition:opacity 1.2s;background:radial-gradient(ellipse at 50% 40%,#1c1915 0%,#0a0908 70%)}'
    + '#' + ID + '.cc-p-e .cc-table,#' + ID + '.cc-p-f .cc-table{background:radial-gradient(ellipse at 50% 40%,#111827 0%,#030306 72%)}'
    + '#' + ID + '.cc-pile-on .cc-table{opacity:1}'
    + '#' + ID + ' .cc-plan.cc-pil{z-index:var(--z,1)}'
    + '#' + ID + ' .cc-plan.cc-pile{opacity:1}'
    + '#' + ID + ' .cc-pil .cc-flou{display:none}'
    + '#' + ID + '[class*="cc-p-"] .cc-large.cc-pil .cc-voile{background:linear-gradient(180deg,transparent 0%,transparent 66%,rgba(0,0,0,.82) 84%,#000 100%)}'
    + '#' + ID + ' .cc-pile:not(.cc-vis) .cc-voile,#' + ID + ' .cc-pile:not(.cc-vis) .cc-leg{opacity:0;transition:opacity .6s}'
    + '#' + ID + ' .cc-pile:not(.cc-vis) .cc-img{filter:brightness(.55)}'
    + '#' + ID + '[class*="cc-p-"] .cc-large.cc-pil .cc-img{-webkit-mask-image:none;mask-image:none;background-size:cover;transition:filter 1s,top 1.4s cubic-bezier(.3,.7,.2,1)}'
    // d : photos
    + '#' + ID + '.cc-p-d .cc-large.cc-pil .cc-img{left:5%;right:5%;bottom:auto;top:var(--top,28%);height:auto;aspect-ratio:16/10;border:7px solid #f3eee3;border-bottom-width:26px;border-radius:2px;box-shadow:0 22px 44px rgba(0,0,0,.75);transform:rotate(var(--rot,0deg))}'
    + '@keyframes ccPose{from{opacity:0;transform:translateY(-40px) scale(1.18) rotate(0deg)}to{opacity:1;transform:rotate(var(--rot,0deg))}}'
    + '#' + ID + '.cc-p-d .cc-large.cc-pil.cc-anim .cc-img{animation:ccPose 1s cubic-bezier(.2,.8,.2,1) both}'
    // e : mosaïque
    + '#' + ID + '.cc-p-e .cc-large.cc-pil .cc-img{left:0;right:0;bottom:auto;top:calc(10% + var(--slot,0) * 26.4%);height:26%;border-top:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08)}'
    + '@keyframes ccGlisse{from{opacity:0;transform:translateX(calc(var(--dir,1) * 40%))}to{opacity:1;transform:none}}'
    + '#' + ID + '.cc-p-e .cc-large.cc-pil.cc-anim .cc-img{animation:ccGlisse 1.1s cubic-bezier(.2,.8,.2,1) both}'
    + '#' + ID + '.cc-p-e .cc-large.cc-pil .cc-leg{bottom:calc(9% + 14px)}'
    // f : pellicule
    + '#' + ID + '.cc-p-f .cc-large.cc-pil .cc-img{left:3%;right:3%;bottom:auto;top:calc(29% - var(--r,0) * 40%);height:auto;aspect-ratio:16/10;border:solid #0b0b0d;border-width:12px 22px;border-image:repeating-linear-gradient(180deg,#0b0b0d 0 7px,#d6d3cc 7px 14px,#0b0b0d 14px 21px) 0 22 / 12px 22px;box-shadow:0 0 0 1px #222,0 20px 50px rgba(0,0,0,.8)}'
    + '#' + ID + '.cc-p-f .cc-large.cc-pil .cc-img,#' + ID + '.cc-p-f .cc-large.cc-pil.cc-anim .cc-img{animation:none}'
    + '@keyframes ccMonteF{from{opacity:0;transform:translateY(46vh)}to{opacity:1;transform:none}}'
    + '#' + ID + '.cc-p-f .cc-large.cc-pil.cc-anim.cc-neuf .cc-img{animation:ccMonteF 1.5s cubic-bezier(.3,.7,.2,1) both}'
    + '@media(prefers-reduced-motion:reduce){#' + ID + ' *{animation-duration:.01s!important;animation-delay:0s!important}}';

  // v2050 : images plus larges que hautes (montrées dans une bande, sans couper les personnages)
  var LARGES = /\/(ancre_definition|au_bout_du_couloir|autres_signaux|bandes|boulangerie_faille|cailloux|carnet|carte_rallumee|ce_qui_reste|chambre|chanson|chanson_retrouvee|chen_systeme|cocasse_1|cocasse_2|cocasse_3|cocasse_4|cocasse_5|cocasse_6|cocasse_7|cocasse_8|coin_photo|court_de_lettres|dernier_stock|deuxieme_lampadaire|dispute|dos_a_dos|echo|economie_energie|elise_veille|encoches|esen_rit|face_effacement|face_porte|faux_systeme|fin_ancre|fin_echo|garcon_parc|inscription_a_deux|intro_duo_entrainement_large|intro_duo_separes_large|kira_traces|lacets|le_nom|ligne_de_trop|malgre_tout|marchand|marchand_client|marcus_sac|mardi_matin|moment_suspendu|monde_efface|mur_propre|murmure|n11_deux_silences|n21_question|n23_grimaces|n27_photo_esen|n3_regles_duo|n41_promesse|n4_sentir_failles|n55_esen_tient|n57_caillou_rendu|n5_boulangerie|n70_avant_fin|n7_pari|nyra_sans_blague|offre|photo_ilia|quatre_epreuves|rang_s_porte|rang_ss_personne|rang_sss_ancre|rencontre|rencontre_1|rencontre_2|rencontre_3|rencontre_4|rencontre_5|rencontre_6|rencontre_7|rencontre_8|rencontre_chen|rencontre_elise|rencontre_kira|rencontre_marcus|rencontre_yuna|repos|repos_avant_faille|retour_borne_esen|retour_borne_nyra|seuil|sur_epaule|systeme_revelation|un_visage_revient|une_question|victoire|victoire_duo|voix_familiere|yuna_noyau)\.webp/;   // v2054 : toutes les images d'histoire plus larges que hautes
  // point de cadrage par image (là où sont les visages)
  var FOCUS = { inscription_a_deux: '50% 30%', malgre_tout: '50% 30%', lacets: '50% 45%', rang_s_porte: '50% 40%', quatre_epreuves: '50% 40%', victoire_duo: '50% 25%', sur_epaule: '50% 30%', dos_a_dos: '50% 35%', encoches: '45% 30%', rang_sss_ancre: '50% 45%',
    rencontre_marcus: '50% 30%', rencontre_kira: '50% 30%', rencontre_elise: '50% 30%', rencontre_yuna: '50% 30%', rencontre_chen: '50% 30%', intro_beat1: '50% 40%', intro_beat4: '45% 45%', intro_faille2: '50% 45%', fin_main: '50% 40%', fin_aube: '50% 40%' };
  function cadrage(img, large) { var n = String(img).replace(/^.*\//, '').replace(/\.webp.*$/, ''); return FOCUS[n] || (large ? '50% 35%' : '50% 40%'); }
  var enCours = false;
  function jouer(opts) {
    opts = opts || {};
    if (enCours || document.getElementById(ID)) return;
    enCours = true;
    if (!document.getElementById('awkCheminCss')) { var st = document.createElement('style'); st.id = 'awkCheminCss'; st.textContent = CSS; document.head.appendChild(st); }
    var sty = opts.style || window._awkCheminStyle || 'b';   // v2050 : piste B choisie ; 'avant' = rendu v2049
    var piste = opts.piste || window._awkCheminPiste || 'd';   // v2072 : 'd' photos (choisie par Marc-André) | 'e' mosaïque | 'f' pellicule | 'non' = bande v2050
    if (piste === 'non') piste = '';
    if (sty !== 'b') piste = '';   // les pistes de photos ne vont qu'avec le rendu B
    if (sty === 'avant') sty = '';
    var D = donnees(), L = plans(D, sty);
    var o = document.createElement('div');
    o.id = ID; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Cinématique : ton chemin');
    o.setAttribute('data-emoji-keep', '');
    var html = '';
    L.forEach(function (p, i) {
      var large = sty === 'b' && LARGES.test(p.img);
      if (large) p.kb = 'cc-lent';
      else if (sty === 'b' && p.kb !== 'cc-lent' && !p.flash) p.kb = 'cc-doux';   // pas de panoramique : le cadrage reste sur les visages
      var pil = piste && large && !p.sombre && !/cc-rangE|cc-echelle|cc-final|cc-titre/.test(p.html);
      var stPil = pil ? '--rot:' + ((i % 2 ? 1 : -1) * (1.5 + (i * 7 % 5) * 0.6)).toFixed(1) + 'deg;--top:' + (24 + (i * 11 % 4) * 2.5) + '%;' : '';
      html += '<div class="cc-plan' + (p.sombre ? ' cc-sombre' : '') + (large ? ' cc-large' : '') + (pil ? ' cc-pil' : '') + '" data-p="' + i + '" style="' + stPil + (p.fondu != null ? 'transition-duration:' + p.fondu + 's' : '') + '">'
        + (sty === 'c' || (large && sty === 'b') ? '<div class="cc-flou" style="background-image:url(' + p.img + ')"></div>' : '')
        + '<div class="cc-img ' + p.kb + '" style="background-image:url(' + p.img + ')' + '' + ';background-position:' + cadrage(p.img, large) + ';transform-origin:' + cadrage(p.img, large) + '"></div><div class="cc-voile"></div>' + p.html + '</div>';
    });
    if (sty === 'c') {
      var gp = ''; for (var g = 0; g < 26; g++) gp += '<i class="cc-or-p" style="left:' + (4 + Math.random() * 92).toFixed(1) + '%;--dx:' + ((Math.random() - 0.5) * 80).toFixed(0) + 'px;animation-duration:' + (5 + Math.random() * 6).toFixed(1) + 's;animation-delay:' + (Math.random() * 6).toFixed(1) + 's"></i>';
      html += '<div class="cc-poussiere">' + gp + '</div><div class="cc-grainC"></div><div class="cc-bal"></div>';
    }
    html += '<div class="cc-compteur"><b>0</b><span>FAILLES FERMÉES</span></div><div class="cc-flash"></div>'
      + '<div class="cc-bande cc-haut"></div><div class="cc-bande cc-bas"></div><div class="cc-barre"><i></i></div>'
      + '<button type="button" class="cc-passer" data-cc="passer">Passer</button>';
    if (piste) html = '<div class="cc-table"></div>' + html;
    o.innerHTML = html;
    if (sty) o.classList.add('cc-sty-' + sty);
    if (piste) o.classList.add('cc-p-' + piste);
    document.body.appendChild(o);
    // piste C : les images plus larges que hautes s'affichent entières sur leur propre fond flou
    if (sty === 'c') L.forEach(function (p, i) {
      var im = new Image();
      im.onload = function () { if (im.naturalWidth > im.naturalHeight * 1.1) { var el = o.querySelector('.cc-plan[data-p="' + i + '"]'); if (el) { el.classList.add('cc-large'); el.querySelector('.cc-img').style.backgroundImage = 'url(' + p.img + ')'; } } };
      im.src = p.img;
    });
    // v2053 : images préchargées (sans image de secours : celle de la fin apparaissait au début pendant le chargement)
    var _pre = L.map(function (p) { var im = new Image(); im.decoding = 'async'; im.src = p.img; return im; });
    var poussiere = o.querySelector('.cc-poussiere'), bal = o.querySelector('.cc-bal');
    var ovfAvant = document.body.style.overflow; document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { o.classList.add('cc-on'); });

    var plansEl = o.querySelectorAll('.cc-plan'), barre = o.querySelector('.cc-barre i'), cpt = o.querySelector('.cc-compteur'), flash = o.querySelector('.cc-flash');
    var cptNum = cpt.querySelector('b');
    var fin = o.querySelector('.cc-fin');

    // ── Chanson ──
    var a = null, audioOk = false;
    try { a = (window.AwakMusique && AwakMusique.chanson) ? AwakMusique.chanson(AUDIO) : null; } catch (e) { _e(e); }
    if (a) {
      var pr = null; try { pr = a.play(); } catch (e) { _e(e); }
      if (pr && pr.then) pr.then(function () { audioOk = true; }).catch(function () { audioOk = false; }); else audioOk = true;
      a.addEventListener('error', function () { audioOk = false; });
    }
    // Horloge : suit la chanson quand elle joue, sinon chronomètre
    var base = performance.now(), tFige = null;
    function maintenant() {
      var n = performance.now();
      if (typeof window._awkCheminT === 'number') return window._awkCheminT;   // tests
      if (typeof window._awkCheminSaut === 'number') { base -= window._awkCheminSaut * 1000; try { if (a && audioOk) a.currentTime += window._awkCheminSaut; } catch (e) { _e(e); } window._awkCheminSaut = null; }   // tests : avancer
      if (a && audioOk && !a.ended) {
        if (a.paused) { if (tFige == null) tFige = (n - base) / 1000; base = n - tFige * 1000; return tFige; }
        tFige = null;
        if (a.currentTime > 0) base = n - a.currentTime * 1000;
      }
      return (n - base) / 1000;
    }

    var cour = -1, fini = false, raf = 0, rangVu = -1, etapeFin = 0;
    // v2072 : les images larges qui se suivent restent à l'écran (photos, mosaïque, pellicule)
    var pile = [];
    function lacher(j) { var el = plansEl[j]; el.classList.remove('cc-pile'); setTimeout(function () { if (!el.classList.contains('cc-pile') && !el.classList.contains('cc-vis')) el.style.removeProperty('--z'); }, 1600); }
    function empiler(i) {
      var el = plansEl[i];
      if (!el.classList.contains('cc-pil')) { pile.forEach(lacher); pile = []; o.classList.remove('cc-pile-on'); return; }
      o.classList.add('cc-pile-on');
      if (piste === 'e' && pile.length >= 3) { pile.forEach(lacher); pile = []; }
      el.style.setProperty('--slot', pile.length % 3); el.style.setProperty('--dir', pile.length % 2 ? -1 : 1);
      pile.push(i);
      var max = piste === 'd' ? 5 : piste === 'f' ? 2 : 3;
      while (pile.length > max) lacher(pile.shift());
      el.classList.add('cc-neuf'); setTimeout(function () { el.classList.remove('cc-neuf'); }, 1600);
      pile.forEach(function (j, k) { var r = pile.length - 1 - k, e2 = plansEl[j]; e2.classList.add('cc-pile'); e2.style.setProperty('--r', r); e2.style.setProperty('--z', Math.max(1, 4 - r)); });
    }
    function compte(el, t0, dur, t) {
      var v = +el.getAttribute('data-c') || 0, k = Math.max(0, Math.min(1, (t - t0) / dur));
      k = 1 - Math.pow(1 - k, 3);
      el.textContent = nb(Math.round(v * k));
    }
    function tick() {
      if (fini) return;
      var t = maintenant();
      barre.style.width = Math.min(100, t / DUREE * 100).toFixed(2) + '%';
      var i = -1;
      for (var k = 0; k < L.length; k++) if (t >= L[k].t0 && t < L[k].t1) { i = k; break; }
      if (i < 0 && t >= L[L.length - 1].t0) i = L.length - 1;
      if (i !== cour && i >= 0) {
        cour = i;
        for (var j = 0; j < plansEl.length; j++) plansEl[j].classList.toggle('cc-vis', j === i);
        // v2051 : le mouvement de l'image reste sur le plan qui s'efface (avant : retiré avec cc-vis,
        // l'image reprenait d'un coup sa taille pendant le fondu = saccade) ; il repart sur le nouveau.
        plansEl[i].classList.remove('cc-anim'); void plansEl[i].offsetWidth; plansEl[i].classList.add('cc-anim');
        if (piste) empiler(i);
        var p = L[i];
        if (bal && !p.faille && i > 0) { bal.classList.remove('cc-go-bal'); void bal.offsetWidth; bal.classList.add('cc-go-bal'); }
        if (p.flash) { flash.style.transition = 'none'; flash.style.opacity = '.9'; void flash.offsetWidth; flash.style.transition = 'opacity 1.4s'; flash.style.opacity = '0'; }
        try { if (p.flash && navigator.vibrate) navigator.vibrate([30, 40, 80]); } catch (e) { _e(e); }
      }
      var p2 = L[cour] || {};
      if (poussiere) poussiere.classList.toggle('cc-vis', t >= 55.9 && !(t >= 92.4 && t < 102.5));
      // piste A : les images battent au tempo dans les refrains, éclair léger à chaque mesure
      if (sty === 'a') {
        var refr = (t >= 55.9 && t < 74.5) || (t >= 102.5 && t < 139.8) || (t >= 46.6 && t < 55.9);
        var bt = (t - 0.23) / (60 / 103.36), ph = bt - Math.floor(bt);
        o.style.setProperty('--cc-pouls', refr ? (1 + 0.022 * Math.exp(-ph * 7)).toFixed(4) : '1');
        var mesure = Math.floor(bt / 4);
        if (refr && mesure !== tick._m && Math.floor(bt) % 4 === 0) { tick._m = mesure; flash.style.transition = 'none'; flash.style.opacity = '.18'; void flash.offsetWidth; flash.style.transition = 'opacity .45s'; flash.style.opacity = '0'; }
      }
      // compteur des Failles pendant le montage des décors
      cpt.classList.toggle('cc-vis', !!p2.faille && D.failles > 0);
      if (p2.faille) { var k2 = Math.max(0, Math.min(1, (t - 30) / 11)); cptNum.textContent = nb(Math.round(D.failles * k2)); }
      // échelle des rangs
      if (p2.echelle) {
        var n = Math.max(0, Math.min(D.rang, Math.floor((t - p2.t0 - 0.6) / (7.5 / Math.max(1, D.rang)))));
        if (n !== rangVu) {
          rangVu = n;
          var el = plansEl[cour], lt = el.querySelector('.cc-rlet');
          lt.textContent = RANGS[n]; lt.classList.remove("cc-coup"); void lt.offsetWidth; lt.classList.add("cc-coup");
          if (n === D.rang && D.rang > 0) { lt.style.color = '#fde68a'; lt.style.textShadow = '0 0 50px rgba(251,191,36,.75),0 4px 20px #000'; }
          el.querySelectorAll('.cc-ligne-rangs span').forEach(function (s) { var r = +s.getAttribute('data-r'); s.classList.toggle('cc-ok', r <= n); s.classList.toggle('cc-ici', r === n); });
        }
      }
      // nombres qui montent
      var cs = plansEl[cour] ? plansEl[cour].querySelectorAll('[data-c]') : [];
      for (var q = 0; q < cs.length; q++) compte(cs[q], p2.t0 + 0.3, Math.min(2.6, (p2.t1 - p2.t0) * 0.6), t);
      // fin en 4 temps
      if (p2.outro && fin) {
        var e = t < 141 ? 0 : t < 146 ? 1 : t < 151 ? 2 : t < 155 ? 3 : 4;
        if (opts.vite) e = 4;
        while (etapeFin < e) { etapeFin++; fin.classList.add('cc-e' + etapeFin); }
      }
      raf = requestAnimationFrame(tick);
    }
    function onVis() {
      if (!a || !audioOk) return;
      try { if (document.hidden) a.pause(); else if (!fini) a.play().catch(function () {}); } catch (e) { _e(e); }
    }
    document.addEventListener('visibilitychange', onVis);
    function terminer() {
      if (fini) return; fini = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      try { if (window.AwakMusique && AwakMusique.chanson) AwakMusique.chanson(null); } catch (e) { _e(e); }
      o.classList.remove('cc-on');
      setTimeout(function () {
        o.remove(); document.body.style.overflow = ovfAvant; enCours = false;
        if (typeof opts.apres === 'function') { try { opts.apres(); } catch (e) { _e(e); } }
      }, 1000);
    }
    o.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-cc]');
      if (!b) return;
      ev.stopPropagation();
      terminer();
    });
    raf = requestAnimationFrame(tick);
  }

  window.AwakCineChemin = { jouer: jouer, donnees: donnees, ouvert: function () { return !!document.getElementById(ID); } };
})();
