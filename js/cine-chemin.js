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
  function nb(n) { return Number(n || 0).toLocaleString('fr-FR'); }

  // ── Données réelles du joueur ──
  var RANGS = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
  function rangIndex(niv) { return niv < 10 ? 0 : niv < 20 ? 1 : niv < 35 ? 2 : niv < 55 ? 3 : niv < 80 ? 4 : niv < 100 ? 5 : niv < 120 ? 6 : 7; }
  function donnees() {
    var D = { date: '', nom: '', min: 0, seances: 0, jours: 0, serie: 0, heures: 0, tonnes: 0, failles: 0, lieux: [], niveau: 1, rang: 0, compagnons: [], part: 'Nyra' };
    var st = {}, h = [];
    try { st = JSON.parse(localStorage.getItem('workoutStats') || '{}') || {}; } catch (e) { _e(e); }
    try { h = (typeof window.getWorkoutHistory === 'function' ? window.getWorkoutHistory() : null) || []; } catch (e) { _e(e); }
    var ok = h.filter(function (s) { return s && s.date && !isNaN(new Date(s.date).getTime()); })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    if (ok.length) {
      var p = ok[0], d0 = new Date(p.date);
      try { D.date = d0.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { D.date = ''; }
      D.nom = p.name || '';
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
        .forEach(function (x) { if (!vus[x.themeId]) { vus[x.themeId] = 1; D.lieux.push(x.themeId); } });
    } catch (e) { _e(e); }
    var DEF = ['frozen_city', 'neon_megacity', 'glass_cathedral', 'drowned_palace', 'celestial_forge', 'hollow_sun'];
    if (D.lieux.length > 6) { var L = D.lieux, n = L.length; D.lieux = [0, 1, 2, 3, 4, 5].map(function (k) { return L[Math.round(k * (n - 1) / 5)]; }); }
    for (var k = 0; D.lieux.length < 6 && k < DEF.length; k++) if (D.lieux.indexOf(DEF[k]) < 0) D.lieux.push(DEF[k]);
    try { D.niveau = (typeof window.rpgLevelFromXP === 'function' && typeof window.awakXPTotale === 'function') ? window.rpgLevelFromXP(window.awakXPTotale()) : 1; } catch (e) { _e(e); }
    D.rang = rangIndex(D.niveau);
    try {
      var COURTS = { marcus: 'Marcus', kira: 'Kira', elise: 'Élise', yuna: 'Yuna', chen: 'Chen' };
      var c = (typeof window.awakCompanionsLoad === 'function') ? window.awakCompanionsLoad() : null;
      var ids = window._awakFbEssaiTous ? Object.keys(COURTS) : (c && Array.isArray(c.unlocked) ? c.unlocked : []);
      ids.forEach(function (id) { if (COURTS[id]) D.compagnons.push({ id: id, nom: COURTS[id] }); });
    } catch (e) { _e(e); }
    try { D.part = (localStorage.getItem('fitproAvatarGender') || 'homme') === 'femme' ? 'Esen' : 'Nyra'; } catch (e) { _e(e); }
    return D;
  }

  // ── Les plans (t0, t1 en secondes de la chanson) ──
  function plans(D) {
    var S = 'images/story/';
    var P = [];
    function add(t0, t1, img, kb, html, extra) { var p = { t0: t0, t1: t1, img: img, kb: kb || 'cc-zoom', html: html || '' }; for (var k in extra || {}) p[k] = extra[k]; P.push(p); }
    function leg(sur, gros, sous, cls) {
      return '<div class="cc-leg ' + (cls || '') + '">' + (sur ? '<div class="cc-sur">' + sur + '</div>' : '') + (gros ? '<div class="cc-gros">' + gros + '</div>' : '') + (sous ? '<div class="cc-sous">' + sous + '</div>' : '') + '</div>';
    }
    // Intro
    add(0, 6.6, S + 'intro_titre.webp', 'cc-monte', '<div class="cc-titre"><div class="cc-sur">AWAKENED</div><div class="cc-grand">Ton chemin</div></div>', { fondu: 0.4 });
    // Couplet 1 : le premier jour
    add(6.6, 11.3, S + 'intro_beat1.webp', 'cc-zoom', leg('JOUR 1', D.date ? esc(D.date) : 'Le premier jour', ''));
    add(11.3, 15.9, S + 'intro_duo_entrainement.webp', 'cc-monte', leg('PREMIÈRE SÉANCE', D.nom ? esc(D.nom) : 'Un premier pas', D.min ? D.min + ' minutes' : ''));
    add(15.9, 20.6, S + 'inscription_a_deux.webp', 'cc-pan', '<div class="cc-rangE"><div class="cc-sur">RANG DE DÉPART</div><div class="cc-lettre">E</div></div>');
    add(20.6, 25.2, S + 'intro_beat4.webp', 'cc-zoom', leg('LE SYSTÈME', '« Lève-toi. »', '', 'cc-sys'));
    // Couplet 2 : les Failles
    add(25.2, 30, S + 'intro_faille2.webp', 'cc-monte', leg('', 'Les Failles s\'ouvrent', ''));
    var t = 30, pas = 11.8 / D.lieux.length;
    D.lieux.forEach(function (th, i) {
      add(t, t + pas, 'images/failles/' + th + '.webp', i % 2 ? 'cc-pan' : 'cc-zoom', '<img class="cc-boss" src="images/Monstres/boss_' + th + '.webp" alt="" draggable="false" onerror="this.remove()">', { faille: true, fondu: 0.25 });
      t += pas;
    });
    add(41.8, 46.6, S + 'malgre_tout.webp', 'cc-pan', D.serie > 1 ? leg('AU PLUS LONG', D.serie + ' jours de suite', 'sans lâcher') : leg('', 'Malgré tout', 'tu es revenu' + (D.part === 'Esen' ? 'e' : '')));
    // Pré-refrain : rang après rang
    add(46.6, 55.9, S + 'rang_s_porte.webp', 'cc-pan', '<div class="cc-echelle"><div class="cc-sur">RANG APRÈS RANG</div><div class="cc-lettre cc-rlet">E</div><div class="cc-ligne-rangs">' + RANGS.map(function (r, i) { return '<span data-r="' + i + '">' + r + '</span>'; }).join('') + '</div></div>', { echelle: true, sombre: true });
    // Refrain : jusqu'à l'Effaceur
    add(55.9, 60.6, S + 'quatre_epreuves.webp', 'cc-pan', leg('', 'Les Quatre Épreuves', 'toutes passées'));
    add(60.6, 65.2, S + 'fb_prologue.webp', 'cc-monte', leg('AU BOUT DE LA ROUTE', 'L\'Effaceur', '', 'cc-rouge'));
    add(65.2, 69.9, S + 'fb_climax.webp', 'cc-zoom', '', { flash: true });
    add(69.9, 74.5, S + 'fin_chute.webp', 'cc-zoom', leg('', 'Il est tombé', '', 'cc-or'));
    // Pont musical : le monde revient, ceux qui sont venus
    add(74.5, 83.3, S + 'fin_monde.webp', 'cc-monte', leg('DEPUIS LE ' + (D.date ? esc(D.date).toUpperCase() : 'PREMIER JOUR'), '<span data-c="' + D.jours + '">0</span> jours', 'pour en arriver là'));
    var faces = '<div class="cc-faces">' + D.compagnons.map(function (c) { return '<div class="cc-face"><img src="images/companions/visage_' + c.id + '.webp" alt="" draggable="false"><span>' + esc(c.nom) + '</span></div>'; }).join('') + '</div>';
    add(83.3, 92.4, S + (D.compagnons.length ? 'fin_compagnons.webp' : 'victoire_duo.webp'), D.compagnons.length ? 'cc-monte' : 'cc-pan',
      leg('À TES CÔTÉS', esc(D.part), D.compagnons.length ? '' : 'du premier au dernier jour') + (D.compagnons.length ? faces : ''));
    // Pont chanté : calme
    add(92.4, 102.5, S + 'fin_main.webp', 'cc-lent', '', { fondu: 1.6 });
    // Refrain final : les chiffres
    var ch = [];
    if (D.seances) ch.push([D.seances, 'séances']);
    if (D.heures) ch.push([D.heures, 'heures d\'entraînement']);
    if (D.tonnes) ch.push([D.tonnes, 'tonnes soulevées']);
    if (D.failles) ch.push([D.failles, 'Failles fermées']);
    if (D.serie > 1) ch.push([D.serie, 'jours de suite, au mieux']);
    ch.push([D.compagnons.length + 1, 'compagnons de route']);
    ch = ch.slice(0, 5);
    var fonds = ['victoire_duo', 'sur_epaule', 'mardi_matin', 'dos_a_dos', 'encoches'];
    var pc = 26 / ch.length;
    ch.forEach(function (c, i) {
      add(102.5 + i * pc, 102.5 + (i + 1) * pc, S + fonds[i] + '.webp', i % 2 ? 'cc-pan' : 'cc-zoom',
        '<div class="cc-chiffre"><div class="cc-num" data-c="' + c[0] + '">0</div><div class="cc-lib">' + c[1] + '</div></div>', { sombre: true, fondu: 0.5 });
    });
    add(128.5, 139.8, S + 'rang_sss_ancre.webp', 'cc-monte', '<div class="cc-final"><div class="cc-sur">NIVEAU ' + D.niveau + '</div><div class="cc-lettre cc-orl">' + RANGS[D.rang] + '</div><div class="cc-sous">Rang atteint</div></div>', { sombre: true });
    // Outro
    add(139.8, DUREE + 60, S + 'fin_aube.webp', 'cc-lent', '<div class="cc-fin"><p class="cc-f1">Le monde ne s\'efface plus.</p><div class="cc-f2">AWAKENED</div><p class="cc-f3">Chaque séance a compté.</p><button type="button" class="cc-go" data-cc="fin">Continuer</button></div>', { fondu: 1.4, outro: true });
    return P;
  }

  var CSS = ''
    + '#' + ID + '{position:fixed;inset:0;z-index:100002;background:#000;color:#fff;overflow:hidden;font-family:inherit;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity 1s;}'
    + '#' + ID + '.cc-on{opacity:1}'
    + '#' + ID + ' .cc-plan{position:absolute;inset:0;opacity:0;transition:opacity .9s ease;pointer-events:none}'
    + '#' + ID + ' .cc-plan.cc-vis{opacity:1;pointer-events:auto}'
    + '#' + ID + ' .cc-img{position:absolute;inset:0;background-size:cover;background-position:50% 40%;background-repeat:no-repeat;will-change:transform}'
    + '#' + ID + ' .cc-voile{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.5) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 50%,rgba(0,0,0,.85) 82%,#000 100%)}'
    + '#' + ID + ' .cc-sombre .cc-voile{background:radial-gradient(circle at 50% 50%,rgba(0,0,0,.35),rgba(0,0,0,.82))}'
    + '@keyframes ccZoom{from{transform:scale(1.02)}to{transform:scale(1.14)}}'
    + '@keyframes ccLent{from{transform:scale(1)}to{transform:scale(1.08)}}'
    + '@keyframes ccPan{from{background-position:15% 45%;transform:scale(1.08)}to{background-position:85% 45%;transform:scale(1.02)}}'
    + '@keyframes ccMonte{from{background-position:50% 100%;transform:scale(1.1)}to{background-position:50% 15%;transform:scale(1.02)}}'
    + '#' + ID + ' .cc-vis .cc-zoom{animation:ccZoom 7s ease-out both}'
    + '#' + ID + ' .cc-vis .cc-lent{animation:ccLent 22s ease-out both}'
    + '#' + ID + ' .cc-vis .cc-pan{animation:ccPan 10s ease-in-out both}'
    + '#' + ID + ' .cc-vis .cc-monte{animation:ccMonte 9s ease-in-out both}'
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
    + '@keyframes ccBoss{0%{opacity:0;transform:translateX(-50%) scale(1.25)}25%{opacity:1;transform:translateX(-50%) scale(1)}70%{opacity:1;filter:brightness(1)}100%{opacity:.15;transform:translateX(-50%) scale(.94) translateY(10px);filter:grayscale(1) brightness(.4)}}'
    + '#' + ID + ' .cc-vis .cc-boss{animation:ccBoss 2s ease-out both}'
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
    + '@media(prefers-reduced-motion:reduce){#' + ID + ' *{animation-duration:.01s!important;animation-delay:0s!important}}';

  var enCours = false;
  function jouer(opts) {
    opts = opts || {};
    if (enCours || document.getElementById(ID)) return;
    enCours = true;
    if (!document.getElementById('awkCheminCss')) { var st = document.createElement('style'); st.id = 'awkCheminCss'; st.textContent = CSS; document.head.appendChild(st); }
    var D = donnees(), L = plans(D);
    var o = document.createElement('div');
    o.id = ID; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Cinématique : ton chemin');
    o.setAttribute('data-emoji-keep', '');
    var html = '';
    L.forEach(function (p, i) {
      html += '<div class="cc-plan' + (p.sombre ? ' cc-sombre' : '') + '" data-p="' + i + '"' + (p.fondu != null ? ' style="transition-duration:' + p.fondu + 's"' : '') + '>'
        + '<div class="cc-img ' + p.kb + '" style="background-image:url(' + p.img + '),url(images/story/fin_aube.webp)"></div><div class="cc-voile"></div>' + p.html + '</div>';
    });
    html += '<div class="cc-compteur"><b>0</b><span>FAILLES FERMÉES</span></div><div class="cc-flash"></div>'
      + '<div class="cc-bande cc-haut"></div><div class="cc-bande cc-bas"></div><div class="cc-barre"><i></i></div>'
      + '<button type="button" class="cc-passer" data-cc="passer">Passer</button>';
    o.innerHTML = html;
    document.body.appendChild(o);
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
      if (a && audioOk && !a.ended) {
        if (a.paused) { if (tFige == null) tFige = (n - base) / 1000; base = n - tFige * 1000; return tFige; }
        tFige = null;
        if (a.currentTime > 0) base = n - a.currentTime * 1000;
      }
      return (n - base) / 1000;
    }

    var cour = -1, fini = false, raf = 0, rangVu = -1, etapeFin = 0;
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
        var p = L[i];
        if (p.flash) { flash.style.transition = 'none'; flash.style.opacity = '.9'; void flash.offsetWidth; flash.style.transition = 'opacity 1.4s'; flash.style.opacity = '0'; }
        try { if (p.flash && navigator.vibrate) navigator.vibrate([30, 40, 80]); } catch (e) { _e(e); }
      }
      var p2 = L[cour] || {};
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
