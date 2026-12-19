// v2002 — MODE DANSE (profil enfant)
// Deux façons de danser, 6 minutes chacune, avec les chansons pour enfants (audio/, v2057 ;
// synthé Web Audio en secours seulement) :
//  · « Suis les pas » : le renard montre un pas toutes les 30 s, l'enfant l'imite en rythme.
//  · « Danse-statue » : la musique s'arrête au hasard, l'enfant se fige jusqu'à « On danse ! ».
// Enregistré comme les jeux enfant (kids-games.js) : historique, étoiles (≥ 5 min),
// puis le Bravo du renard (pierre du chemin, autocollant) via AwakKid.fin.
(function () {
  'use strict';
  function _e(x) { try { if (typeof window._awkE === 'function') window._awkE(x); } catch (z) { /* rien */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ico(n, t, c) { try { return window.AwakIcon ? AwakIcon.get(n, t, c) : ''; } catch (e) { return ''; } }
  function enfant() { try { return !!(window.AwakYouth && AwakYouth.isChild && AwakYouth.isChild()); } catch (e) { return false; } }
  function muet() { try { return localStorage.getItem('fitproMuted') === 'true'; } catch (e) { return false; } }
  function dire(t) { try { if (typeof window.speak === 'function') window.speak(t, { interrupt: true, enfant: true }); } catch (e) { _e(e); } }
  function sfx(n, d) { try { if (window.AwakKid && AwakKid.sfx) AwakKid.sfx(n, d); } catch (e) { _e(e); } }

  var DUREE = 360;          // 6 minutes : au-dessus du minimum de 5 min pour les étoiles
  var PAS_SEC = 30;
  var BPM = 116;
  var BEAT = 60 / BPM;

  // [nom, consigne, image images/kid/ex/<img>.webp, animation]
  var PAS = [
    ['Le pas chassé', 'Glisse sur le côté, d\'un côté puis de l\'autre.', 'ex_pas_chasses', 'cote'],
    ['L\'étoile', 'Saute en ouvrant les bras et les jambes.', 'ex_etoile', 'saut'],
    ['Le kangourou', 'Petits sauts, pieds collés, en rythme.', 'ex_kangourou', 'saut'],
    ['Les genoux en l\'air', 'Monte les genoux bien haut, comme une parade.', 'ex_genoux', 'saut'],
    ['Le hula-hoop', 'Fais tourner tes hanches en rond.', 'ex_rotation_hanches', 'tourne'],
    ['Les moulins à vent', 'Fais de grands cercles avec tes bras.', 'ex_cercles_bras', 'balance'],
    ['Talon, pointe', 'Talon devant, puis pointe, et on change de pied.', 'ex_talon_pointe', 'balance'],
    ['La parade', 'Marche sur place en balançant les bras.', 'ex_marche_place', 'saut'],
    ['Les sauts de côté', 'Saute à droite, saute à gauche.', 'ex_sauts_lateraux', 'cote'],
    ['Le flamant rose', 'Sur un pied, les bras qui ondulent comme des ailes.', 'ex_flamant', 'balance'],
    ['Le boxeur', 'Petits coups de poing dans l\'air, en rythme.', 'ex_shadow', 'cote'],
    ['L\'avion', 'Bras en ailes, tourne doucement sur toi-même.', 'ex_avion', 'tourne'],
    ['Le petit trot', 'Trottine sur place, léger comme une plume.', 'ex_skipping', 'saut'],
    ['Les talons aux fesses', 'Touche tes fesses avec tes talons.', 'ex_talons_fesses', 'saut'],
    ['La toupie', 'Tourne le haut du corps de gauche à droite.', 'ex_rotation_tronc', 'tourne']
  ];
  var FINALE = ['Ta danse à toi !', 'Invente ta propre danse pour finir en beauté.', '', 'saut'];
  var STYLES = ['comme un robot', 'comme un pingouin', 'au ralenti', 'comme une pieuvre', 'comme un super-héros',
    'le plus vite possible', 'comme un dinosaure', 'comme une ballerine', 'comme un singe', 'avec les bras seulement',
    'sur la pointe des pieds', 'comme un spaghetti cuit', 'comme une étoile filante', 'comme un chat'];

  // ── Musique (Web Audio) : boucle de 4 mesures — grosse caisse, claps, charleston, basse, mélodie ──
  var _ac = null, _maitre = null, _musT = null, _prochain = 0, _temps = 0, _joue = false;
  var ACC = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]];    // Do, La m, Fa, Sol
  var MEL = [72, 76, 79, 76, 74, 72, 74, 76, 69, 72, 76, 72, 74, 71, 67, 71];
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function ctx() {
    try {
      if (!_ac) _ac = new (window.AudioContext || window.webkitAudioContext)();
      if (_ac.state === 'suspended') _ac.resume();
      return _ac;
    } catch (e) { return null; }
  }
  function ton(t, f, type, dur, vol) {
    var o = _ac.createOscillator(), g = _ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(_maitre); o.start(t); o.stop(t + dur + 0.02);
  }
  function kick(t) {
    var o = _ac.createOscillator(), g = _ac.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g); g.connect(_maitre); o.start(t); o.stop(t + 0.2);
  }
  var _bruitBuf = null;
  function bruit(t, dur, vol, freq) {
    if (!_bruitBuf) {
      var n = Math.floor(_ac.sampleRate * 0.3); _bruitBuf = _ac.createBuffer(1, n, _ac.sampleRate);
      var d = _bruitBuf.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = _ac.createBufferSource(), f = _ac.createBiquadFilter(), g = _ac.createGain();
    s.buffer = _bruitBuf; f.type = 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(_maitre); s.start(t); s.stop(t + dur + 0.02);
  }
  function croche(i, t) {          // i = n° de croche dans la boucle (0..31)
    var temps = Math.floor(i / 2), mesure = Math.floor(temps / 4) % 4, a = ACC[mesure];
    if (i % 2 === 0) {
      if (temps % 2 === 0) kick(t);
      else { bruit(t, 0.14, 0.35, 1400); kick(t); }
      ton(t, hz(a[0] - 12), 'triangle', BEAT * 0.45, 0.32);
    } else {
      bruit(t, 0.04, 0.12, 7000);
      ton(t, hz(a[0]), 'triangle', BEAT * 0.3, 0.16);
    }
    if (i % 2 === 0) ton(t, hz(MEL[temps % 16]), 'square', BEAT * 0.4, 0.05);
    if (i % 8 === 0) a.forEach(function (m) { ton(t, hz(m + 12), 'sine', BEAT * 1.8, 0.05); });
  }
  function boucle() {
    if (!_ac || !_joue) return;
    while (_prochain < _ac.currentTime + 0.25) {
      try { croche(_temps % 32, _prochain); } catch (e) { _e(e); }
      _prochain += BEAT / 2; _temps++;
    }
  }
  function synthe(on) {
    if (on) {
      if (_joue) return;
      var c = ctx(); if (!c) return;
      _maitre = c.createGain(); _maitre.gain.value = 0.55; _maitre.connect(c.destination);
      _joue = true; _temps = 0; _prochain = c.currentTime + 0.08;
      boucle(); _musT = setInterval(boucle, 60);
    } else {
      _joue = false; clearInterval(_musT); _musT = null;
      try { if (_maitre && _ac) { var g = _maitre; g.gain.setTargetAtTime(0.0001, _ac.currentTime, 0.03); setTimeout(function () { try { g.disconnect(); } catch (e) { /* rien */ } }, 400); } } catch (e) { _e(e); }
      _maitre = null;
    }
  }

  // v2057 : vraies chansons pour enfants (audio/, comme les séances enfant) dans les DEUX danses.
  // Avant : musique synthétisée en Web Audio seulement, muette sur iPhone (bouton silencieux,
  // contexte audio bloqué) → « les musiques ne partent pas ». Un seul élément <audio>, lancé
  // pendant le toucher de « Suis les pas » / « Danse-statue » ; ensuite pause()/play() reprend
  // la chanson là où elle était (Statue, bouton Pause). Le synthé ne sert plus que de secours.
  var CHANSONS = ['danser_sur_la_lune.mp3', 'groove_time.mp3', 'boing_workout.mp3', 'j_ai_des_superpouvoirs.mp3', 'je_monte_de_niveau.mp3', 'les_chats_sont_la.mp3'];
  var _au = null, _file = [], _fi = -1, _secours = false, _veut = false;
  function volume() {
    try { var r = window.AwakMusique && AwakMusique.reglages ? AwakMusique.reglages() : {}; var v = r.volume == null ? 0.6 : +r.volume; return Math.max(0.35, Math.min(1, v)); } catch (e) { return 0.6; }
  }
  function chansonSuivante() {
    if (!_file.length || _fi >= _file.length - 1) { _file = melange(CHANSONS); _fi = -1; }
    _fi++;
    _au.src = 'audio/' + _file[_fi];
  }
  function passerAuSecours() {
    if (_secours) return;
    _secours = true;
    try { if (_au) _au.pause(); } catch (e) { _e(e); }
    if (_veut) { _joue = false; synthe(true); }
  }
  function lecteur() {
    if (_au) return _au;
    _au = new Audio(); _au.preload = 'auto';
    try { _au.setAttribute('playsinline', ''); } catch (e) { _e(e); }
    _au.addEventListener('ended', function () { if (!_veut) return; _figeA = 0; chansonSuivante(); jouer(); });
    _au.addEventListener('error', function () { if (_veut) passerAuSecours(); });
    chansonSuivante();
    return _au;
  }
  function jouer() {
    try {
      _au.volume = volume();
      var p = _au.play();
      if (p && p.then) p.then(function () { _bloque = false; indice(); }).catch(function (er) {
        if (!_veut || (er && er.name === 'AbortError')) return;
        // v2060 : téléphone qui refuse play() hors d'un toucher (Android, reprise après « STATUE ! ») :
        // on NE passe PAS au synthé (lui aussi bloqué hors toucher, il restait muet jusqu'à la fin) ;
        // la chanson repart au prochain toucher de l'écran (rattraper) et un indice le dit.
        if (er && er.name === 'NotAllowedError') { _bloque = true; indice(); return; }
        passerAuSecours();
      });
    } catch (e) { _e(e); passerAuSecours(); }
  }
  var _bloque = false;
  function indice() {
    var el = document.getElementById('awkDzSon'); if (!el) return;
    el.style.display = (_bloque && _veut) ? 'block' : 'none';
  }
  // Au moindre toucher pendant la danse : relance la chanson si elle devait jouer mais est arrêtée
  // (refus du téléphone, ou pause imposée par le système, ex. la voix du renard sur Android).
  function rattraper() {
    try {
      if (!P || P.pause || !_veut || _secours || !_au || !_au.paused) return;
      jouer();
    } catch (e) { _e(e); }
  }
  ['touchend', 'click', 'pointerup', 'keydown'].forEach(function (ev) { document.addEventListener(ev, rattraper, true); });
  function musique(on) {
    if (on) {
      if (muet()) return;
      _veut = true;
      if (_secours) { synthe(true); return; }
      lecteur(); _joue = true;
      if (!_au.paused) { _bloque = false; indice(); return; }   // déjà en lecture (sortie de statue) : pas de play() hors toucher
      jouer();
    } else {
      _veut = false; _joue = false; _bloque = false; indice();
      try { if (_au) _au.pause(); } catch (e) { _e(e); }
      if (_secours) synthe(false);
    }
  }
  function nouvelleChanson() { _secours = false; _fige = false; if (_au) { try { _au.pause(); _au.muted = false; } catch (e) { _e(e); } chansonSuivante(); } }

  // v2063 : « STATUE ! » ne fait plus pause()/play(). Sur Android, la reprise (lancée par le minuteur,
  // pas par un toucher) restait muette. La chanson continue de jouer EN SOURDINE pendant la statue,
  // puis on la remet à l'endroit où elle était et on remet le son : pour l'enfant, c'est une pause,
  // mais aucun play() n'est demandé hors d'un toucher.
  var _fige = false, _figeA = 0;
  function figer() {
    if (_secours || !_au) { musique(false); return; }
    if (!_fige) { _fige = true; try { _figeA = _au.currentTime; } catch (e) { _figeA = 0; } }
    try { _au.muted = true; } catch (e) { _e(e); }
  }
  function degeler() {
    if (_secours || !_au) { musique(true); return; }
    if (_fige) { try { _au.currentTime = _figeA; } catch (e) { _e(e); } }
    _fige = false;
    try { _au.muted = false; } catch (e) { _e(e); }
    musique(true);
  }

  // ── Écrans ──
  var FOND = 'position:fixed;inset:0;z-index:11500;overflow-y:auto;background:radial-gradient(circle at 50% 12%,#3b1f5f,#0b1220 70%);'
    + 'padding:calc(12px + env(safe-area-inset-top)) 14px calc(24px + env(safe-area-inset-bottom));box-sizing:border-box;';
  var GROS = 'border:none;border-radius:18px;cursor:pointer;font-family:inherit;font-weight:900;color:#fff;background:linear-gradient(135deg,#fb923c,#f472b6);box-shadow:0 8px 24px rgba(251,146,60,0.35);';
  var CSS = '<style>'
    + '@keyframes awkDzSaut{0%,100%{transform:translateY(0) scale(1,1)}40%{transform:translateY(-16px) scale(.97,1.03)}80%{transform:translateY(0) scale(1.04,.96)}}'
    + '@keyframes awkDzCote{0%,100%{transform:translateX(-14px) rotate(-4deg)}50%{transform:translateX(14px) rotate(4deg)}}'
    + '@keyframes awkDzBalance{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}'
    + '@keyframes awkDzTourne{0%{transform:rotateY(0)}50%{transform:rotateY(180deg)}100%{transform:rotateY(360deg)}}'
    + '@keyframes awkDzNote{0%{opacity:0;transform:translateY(10px)}30%{opacity:1}100%{opacity:0;transform:translateY(-60px)}}'
    + '@keyframes awkDzPop{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}'
    + '#awkDansePlay.pause .awk-dz-anim,#awkDansePlay.pause .awk-dz-note{animation-play-state:paused!important;}'
    + '</style>';
  function anim(type) {
    var d = BEAT * (type === 'tourne' ? 4 : type === 'saut' ? 1 : 2);
    var k = { saut: 'awkDzSaut', cote: 'awkDzCote', balance: 'awkDzBalance', tourne: 'awkDzTourne' }[type] || 'awkDzSaut';
    return 'animation:' + k + ' ' + d.toFixed(3) + 's ease-in-out infinite;';
  }
  function fermer(id) { var v = document.getElementById(id); if (v) v.remove(); }

  function ouvrir() {
    try {
      fermer('awkDanse');
      var o = document.createElement('div'); o.id = 'awkDanse'; o.style.cssText = FOND;
      var carte = function (mode, coul, icone, titre, txt) {
        return '<button onclick="AwakDanse.lancer(\'' + mode + '\')" style="display:flex;align-items:center;gap:14px;width:100%;margin:0 0 14px;padding:16px;min-height:0;border-radius:22px;cursor:pointer;font-family:inherit;text-align:left;'
          + 'background:linear-gradient(160deg,' + coul + '33,' + coul + '10);border:2px solid ' + coul + '88;">'
          + '<span style="width:66px;height:66px;flex-shrink:0;border-radius:20px;display:flex;align-items:center;justify-content:center;background:' + coul + '33;">' + icone + '</span>'
          + '<span style="flex:1;min-width:0;"><span style="display:block;font-size:22px;font-weight:900;color:#fff;line-height:1.1;">' + titre + '</span>'
          + '<span style="display:block;font-size:15px;font-weight:800;color:' + coul + ';margin-top:5px;line-height:1.3;">' + txt + '</span>'
          + '<span style="display:block;font-size:13px;font-weight:800;color:#cbd5e1;margin-top:5px;">6 minutes</span></span></button>';
      };
      o.innerHTML = CSS + '<div style="max-width:480px;margin:0 auto;">'
        + '<div style="display:flex;justify-content:flex-end;"><button onclick="AwakDanse.fermer()" style="min-height:44px;padding:8px 18px;' + GROS + 'font-size:16px;box-shadow:none;">Retour</button></div>'
        + '<div style="display:flex;flex-direction:column;align-items:center;text-align:center;margin:4px 0 18px;">'
        +   '<div class="awk-dz-anim" style="' + anim('saut') + '"><img src="images/kid/renard_saut.webp" alt="" style="width:150px;height:150px;object-fit:contain;"></div>'
        +   '<div style="font-size:34px;font-weight:900;color:#fff;line-height:1.1;margin-top:4px;">Mode danse</div>'
        +   '<div style="font-size:17px;font-weight:800;color:#f9a8d4;margin-top:6px;">Monte le son et pousse les meubles !</div>'
        + '</div>'
        + carte('pas', '#f472b6', '<img src="images/kid/ex/ex_pas_chasses.webp" alt="" style="width:62px;height:62px;object-fit:contain;">', 'Suis les pas', 'Le renard te montre un pas, tu l\'imites en rythme.')
        + carte('statue', '#38bdf8', ico('pyramide', 38, '#38bdf8'), 'Danse-statue', 'Quand la musique s\'arrête, tu te figes comme une statue !')
        + (muet() ? '<div style="padding:12px 14px;border-radius:16px;background:rgba(250,204,21,0.1);border:2px solid rgba(250,204,21,0.4);font-size:15px;font-weight:800;color:#fde68a;text-align:center;">Le son de l\'app est coupé : la musique ne jouera pas.</div>' : '')
        + '</div>';
      document.body.appendChild(o);
      dire('Mode danse ! Choisis ta danse.');
    } catch (e) { _e(e); }
  }

  // ── Partie ──
  var P = null, _tic = null;
  function melange(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function hasard(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function fmt(s) { s = Math.max(0, s); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }

  function lancer(mode) {
    fermer('awkDanse');
    P = { mode: mode, debut: Date.now(), actif: 0, pause: false, reste: DUREE };
    if (mode === 'pas') {
      var n = DUREE / PAS_SEC;
      P.liste = melange(PAS).slice(0, n - 1).concat([FINALE]);
      P.i = 0; P.resteEtape = PAS_SEC;
    } else {
      P.phase = 'danse'; P.resteEtape = hasard(10, 16); P.style = STYLES[hasard(0, STYLES.length - 1)]; P.statues = 0;
    }
    ecran();
    nouvelleChanson();
    musique(true);
    if (mode === 'pas') dire('C\'est parti ! ' + P.liste[0][0] + '. ' + P.liste[0][1]);
    else dire('Danse ' + P.style + ' ! Quand la musique s\'arrête, tu te figes !');
    sfx('go');
    clearInterval(_tic); _tic = setInterval(tic, 1000);
  }

  function ecran() {
    fermer('awkDansePlay');
    var o = document.createElement('div'); o.id = 'awkDansePlay'; o.style.cssText = FOND + 'display:flex;align-items:center;justify-content:center;';
    o.innerHTML = CSS + '<div style="width:100%;max-width:420px;text-align:center;">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">'
      +   '<div style="font-size:15px;font-weight:900;color:#f9a8d4;">' + (P.mode === 'pas' ? 'Suis les pas' : 'Danse-statue') + '</div>'
      +   '<div style="display:flex;align-items:center;gap:6px;font-size:18px;font-weight:900;color:#fff;">' + ico('chrono', 18, '#fde68a') + '<span id="awkDzTotal">' + fmt(P.reste) + '</span></div>'
      + '</div>'
      + '<div id="awkDzScene" style="position:relative;"></div>'
      + '<div id="awkDzSon" onclick="AwakDanse._son()" style="display:none;margin-top:12px;padding:12px 14px;border-radius:16px;background:rgba(250,204,21,0.12);border:2px solid rgba(250,204,21,0.45);font-size:17px;font-weight:900;color:#fde68a;cursor:pointer;">Touche ici pour remettre la musique</div>'
      + '<button onclick="AwakDanse.finir()" style="width:100%;min-height:62px;font-size:20px;margin:14px 0 10px;' + GROS + '">On a fini !</button>'
      + '<div style="display:flex;gap:8px;">'
      +   '<button onclick="AwakDanse.pause()" id="awkDzPause" style="flex:1;min-height:50px;border-radius:16px;cursor:pointer;font-family:inherit;font-size:16px;font-weight:900;color:#fff;background:rgba(255,255,255,0.08);border:2px solid rgba(255,255,255,0.18);">Pause</button>'
      +   '<button onclick="AwakDanse.quitter()" style="flex:1;min-height:50px;border-radius:16px;cursor:pointer;font-family:inherit;font-size:14px;font-weight:800;color:#94a3b8;background:transparent;border:1px solid rgba(255,255,255,0.12);">Quitter</button>'
      + '</div></div>';
    document.body.appendChild(o);
    scene();
  }

  function notes() {
    var h = '';
    for (var i = 0; i < 4; i++) h += '<span class="awk-dz-note" style="position:absolute;' + (i % 2 ? 'right' : 'left') + ':' + (8 + i * 9) + '%;bottom:30%;width:14px;height:14px;border-radius:50%;background:' + ['#f472b6', '#fb923c', '#facc15', '#38bdf8'][i] + ';opacity:0;animation:awkDzNote ' + (BEAT * 4).toFixed(2) + 's ease-out ' + (i * BEAT).toFixed(2) + 's infinite;"></span>';
    return h;
  }
  function anneau(fait, coul) {
    return '<svg viewBox="0 0 120 120" width="64" height="64" style="display:block;transform:rotate(-90deg);">'
      + '<circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="12"/>'
      + '<circle id="awkDzArc" cx="60" cy="60" r="50" fill="none" stroke="' + coul + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="314" stroke-dashoffset="' + (fait * 314).toFixed(1) + '" style="transition:stroke-dashoffset 1s linear;"/></svg>';
  }
  function scene() {
    var el = document.getElementById('awkDzScene'); if (!el || !P) return;
    if (P.mode === 'pas') {
      var p = P.liste[P.i], n = P.liste.length;
      var pts = ''; for (var k = 0; k < n; k++) pts += '<span style="width:' + (k === P.i ? 22 : 9) + 'px;height:9px;border-radius:99px;background:' + (k < P.i ? '#facc15' : k === P.i ? '#f472b6' : 'rgba(255,255,255,0.15)') + ';"></span>';
      var img = p[2] ? 'images/kid/ex/' + p[2] + '.webp' : 'images/kid/renard_saut.webp';
      el.innerHTML = '<div style="display:flex;justify-content:center;gap:5px;margin:12px 0 6px;flex-wrap:wrap;">' + pts + '</div>'
        + '<div style="position:relative;height:250px;display:flex;align-items:center;justify-content:center;perspective:600px;">' + notes()
        +   '<div class="awk-dz-anim" style="' + anim(p[3]) + '"><img src="' + img + '" alt="" style="width:230px;height:230px;object-fit:contain;filter:drop-shadow(0 10px 24px rgba(244,114,182,0.35));"></div></div>'
        + '<div style="font-size:32px;font-weight:900;color:#fff;line-height:1.1;animation:awkDzPop .35s ease-out both;">' + esc(p[0]) + '</div>'
        + '<div style="font-size:18px;font-weight:800;color:#bae6fd;margin-top:8px;line-height:1.35;min-height:48px;">' + esc(p[1]) + '</div>'
        + '<div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:8px;">' + anneau(1 - P.resteEtape / PAS_SEC, '#f472b6')
        +   '<div style="text-align:left;"><div style="font-size:13px;font-weight:800;color:#94a3b8;">' + (P.i < n - 1 ? 'Pas suivant dans' : 'Fin dans') + '</div><div id="awkDzEtape" style="font-size:26px;font-weight:900;color:#fff;">' + P.resteEtape + ' s</div></div></div>';
    } else if (P.phase === 'danse') {
      el.innerHTML = '<div style="position:relative;height:270px;display:flex;align-items:center;justify-content:center;margin-top:12px;">' + notes()
        +   '<div class="awk-dz-anim" style="' + anim('cote') + '"><img src="images/kid/renard_saut.webp" alt="" style="width:230px;height:230px;object-fit:contain;filter:drop-shadow(0 10px 24px rgba(251,146,60,0.4));"></div></div>'
        + '<div style="font-size:36px;font-weight:900;color:#fff;line-height:1.05;animation:awkDzPop .35s ease-out both;">Danse !</div>'
        + '<div style="font-size:21px;font-weight:900;color:#fdba74;margin-top:8px;line-height:1.3;">' + esc(P.style.charAt(0).toUpperCase() + P.style.slice(1)) + '</div>'
        + '<div style="font-size:15px;font-weight:800;color:#94a3b8;margin-top:12px;">Écoute bien la musique…</div>'
        + '<div style="font-size:14px;font-weight:800;color:#93c5fd;margin-top:6px;">Statues réussies : ' + P.statues + '</div>';
    } else {
      el.innerHTML = '<div style="margin-top:12px;padding:22px 12px;border-radius:28px;border:4px solid #93c5fd;background:linear-gradient(160deg,rgba(147,197,253,0.25),rgba(59,130,214,0.12));box-shadow:0 0 40px rgba(147,197,253,0.35) inset;">'
        +   '<img src="images/kid/renard_pouce.webp" alt="" style="width:170px;height:170px;object-fit:contain;filter:saturate(.4) brightness(1.15);">'
        +   '<div style="font-size:52px;font-weight:900;color:#fff;line-height:1;letter-spacing:1px;animation:awkDzPop .3s cubic-bezier(.2,1.6,.4,1) both;">STATUE !</div>'
        +   '<div style="font-size:19px;font-weight:900;color:#bfdbfe;margin-top:10px;">Plus personne ne bouge !</div>'
        +   '<div id="awkDzEtape" style="font-size:48px;font-weight:900;color:#93c5fd;margin-top:10px;">' + P.resteEtape + '</div>'
        + '</div>';
    }
  }

  function tic() {
    if (!P || P.pause) return;
    // v2060 : la chanson doit jouer mais s'est arrêtée toute seule (Android) → on la relance
    try { if (_veut && !_secours && _au && _au.paused && !_au.ended && !_bloque) jouer(); } catch (e) { _e(e); }
    P.actif++; P.reste--; P.resteEtape--;
    var t = document.getElementById('awkDzTotal'); if (t) t.textContent = fmt(P.reste);
    if (P.reste <= 0) { finir(); return; }
    if (P.mode === 'pas') {
      if (P.resteEtape <= 0 && P.i < P.liste.length - 1) {
        P.i++; P.resteEtape = PAS_SEC; sfx('whoosh'); scene();
        var p = P.liste[P.i]; dire((P.i === P.liste.length - 1 ? 'Dernier pas ! ' : '') + p[0] + '. ' + p[1]);
        return;
      }
      if (P.resteEtape === 3) sfx('tic');
    } else if (P.phase === 'danse') {
      if (P.resteEtape <= 0) {
        P.phase = 'statue'; P.resteEtape = hasard(3, 5);
        figer(); sfx('boing');
        try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) { /* rien */ }
        scene(); dire('Statue !');
        return;
      }
    } else {
      if (P.resteEtape <= 0) {
        P.statues++; P.phase = 'danse'; P.resteEtape = hasard(8, 16);
        var avant = P.style; while (P.style === avant) P.style = STYLES[hasard(0, STYLES.length - 1)];
        degeler(); sfx('go'); scene(); dire('On danse ! ' + P.style + ' !');
        return;
      }
      sfx('tic');
    }
    var e = document.getElementById('awkDzEtape'); if (e) e.textContent = P.mode === 'pas' ? P.resteEtape + ' s' : P.resteEtape;
    var a = document.getElementById('awkDzArc'); if (a && P.mode === 'pas') a.style.strokeDashoffset = ((1 - P.resteEtape / PAS_SEC) * 314).toFixed(1);
  }

  function pause() {
    if (!P) return;
    P.pause = !P.pause;
    var b = document.getElementById('awkDzPause'); if (b) b.textContent = P.pause ? 'Reprendre' : 'Pause';
    var o = document.getElementById('awkDansePlay'); if (o) o.classList.toggle('pause', P.pause);
    if (P.pause) musique(false);
    else if (P.mode === 'pas' || P.phase === 'danse') musique(true);
    else { musique(true); figer(); }   // reprise pendant une statue : relancée (toucher) mais en sourdine
  }
  function arreter() { clearInterval(_tic); _tic = null; musique(false); fermer('awkDansePlay'); }
  function quitter() { arreter(); P = null; }

  function finir() {
    if (!P) return;
    var p = P; P = null; arreter();
    if (p.actif < 60) {
      try { if (typeof window.showToast === 'function') window.showToast('Danse trop courte : danse au moins 1 minute pour qu\'elle compte', 'info', 3000); } catch (e) { _e(e); }
      return;
    }
    var nom = 'Mode danse — ' + (p.mode === 'pas' ? 'Suis les pas' : 'Danse-statue');
    var minActifs = p.actif / 60, minutes = Math.max(1, Math.round(minActifs)), kid = enfant();
    try {
      if (typeof window.saveWorkoutToHistory === 'function') {
        window.saveWorkoutToHistory({ name: nom, exercises: [{ name: 'Danse' }], _kidsGame: true, _danse: true, _legere: !kid }, minutes);
      }
    } catch (e) { _e(e); }
    var etoiles = 0;
    try { if (kid && window.AwakEtoiles) etoiles = AwakEtoiles.gagnerSeance(minActifs, p.debut, nom); } catch (e) { _e(e); }
    if (kid && window.AwakKid && AwakKid.fin) { try { AwakKid.fin(etoiles, minutes, 'danse:' + p.debut); return; } catch (e) { _e(e); } }
    try { if (typeof window.showToast === 'function') window.showToast('Bravo ! ' + minutes + ' min de danse enregistrées', 'success', 3000); } catch (e) { _e(e); }
    try { if (window.updateHomeStats) window.updateHomeStats(); } catch (e) { _e(e); }
  }

  document.addEventListener('visibilitychange', function () { if (document.hidden && P && !P.pause) pause(); });

  window.AwakDanse = {
    ouvrir: ouvrir, fermer: function () { fermer('awkDanse'); }, lancer: lancer, pause: pause, finir: finir, quitter: quitter,
    _etat: function () { return P ? { mode: P.mode, reste: P.reste, actif: P.actif, i: P.i, phase: P.phase, pause: P.pause, musique: _joue, secours: _secours, chanson: _au ? String(_au.src).split('/').pop() : '', temps: _au ? Math.round(_au.currentTime * 10) / 10 : 0, enLecture: !!(_au && !_au.paused), bloque: _bloque, sourdine: !!(_au && _au.muted) } : null; },
    _son: function () { rattraper(); }, _avancer: function (s) { for (var k = 0; k < s; k++) tic(); }
  };
})();
