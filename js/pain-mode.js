/* ═══════════════════════════════════════════════════════════════════
   MODE DOULEUR — adapter la séance en évitant une zone qui fait mal
   ───────────────────────────────────────────────────────────────────
   L'utilisateur signale une ou plusieurs zones douloureuses (ex : « bras »).
   La séance générée évite alors ces muscles — pas seulement comme cible, mais
   aussi comme muscle SECONDAIRE (un développé couché sollicite les triceps,
   donc on l'écarte si le bras fait mal).
   État valable pour la séance du jour (clé locale, réinitialisable).
   Ce n'est pas un avis médical : en cas de douleur forte ou persistante,
   consulter un professionnel de santé.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // ⚠️ ZONES DOULOUREUSES PAR PROFIL (v663). Auparavant la clé était GLOBALE :
  // une douleur signalée par un membre restreignait les séances de TOUS les
  // autres. Protection par excès, mais absurde — l'épaule sensible du père
  // privait sa fille d'exercices d'épaules.
  // La clé est maintenant préfixée par le profil actif. Une MIGRATION unique
  // reprend l'ancienne clé globale au profit du profil courant, pour ne perdre
  // aucun signalement en cours.
  var LEGACY_KEY = 'awakPainZones';
  function KEY() {
    try {
      var pid = (typeof window.getCurrentProfileId === 'function') ? window.getCurrentProfileId() : null;
      return pid ? ('profile_' + pid + '_awakPainZones') : LEGACY_KEY;
    } catch (e) { return LEGACY_KEY; }
  }
  // Reprise unique de l'ancienne clé globale vers le profil actif.
  function _migrer() {
    try {
      var ancien = localStorage.getItem(LEGACY_KEY);
      if (!ancien) return;
      var cible = KEY();
      if (cible === LEGACY_KEY) return;            // profil inconnu : on attend
      if (!localStorage.getItem(cible)) localStorage.setItem(cible, ancien);
      localStorage.removeItem(LEGACY_KEY);
    } catch (e) { _awkE(e); }
  }

  // Zones proposées → muscles (dbName) qu'elles recouvrent.
  var ZONES = [
    { id: 'bras',    label: 'Bras',            emoji: '💪', muscles: ['Biceps', 'Triceps', 'Avant-bras'] },
    { id: 'epaules', label: 'Épaules',         emoji: '🤷', muscles: ['Épaules', 'Trapèzes'] },
    { id: 'poitrine',label: 'Poitrine',        emoji: '🫁', muscles: ['Pectoraux'] },
    { id: 'dos',     label: 'Dos',             emoji: '🦴', muscles: ['Dos', 'Trapèzes'] },
    { id: 'abdos',   label: 'Ventre',          emoji: '🔥', muscles: ['Abdominaux', 'Obliques'] },
    { id: 'jambes',  label: 'Jambes',          emoji: '🦵', muscles: ['Quadriceps', 'Ischio-jambiers', 'Mollets', 'Fessiers', 'Adducteurs'] },
    { id: 'poignets',label: 'Poignets / mains',emoji: '✋', muscles: ['Avant-bras'] },
    { id: 'genoux',  label: 'Genoux',          emoji: '🦿', muscles: ['Quadriceps', 'Ischio-jambiers', 'Mollets'] }
  ];


  // 🧍 Correspondance muscle (silhouette) → zone de douleur.
  var MUSCLE_TO_ZONE = {
    'Biceps':'bras', 'Triceps':'bras', 'Avant-bras':'bras',
    'Épaules':'epaules', 'Trapèzes':'epaules',
    'Pectoraux':'poitrine', 'Dos':'dos',
    'Abdominaux':'abdos', 'Obliques':'abdos',
    'Quadriceps':'jambes', 'Ischio-jambiers':'jambes', 'Mollets':'jambes',
    'Fessiers':'jambes', 'Adducteurs':'jambes'
  };
  // Clic sur un muscle du personnage → bascule la zone correspondante.
  window.AwakPainToggleMuscle = function (muscleName) {
    var zid = MUSCLE_TO_ZONE[muscleName];
    if (!zid) return;
    // 🐛 On NE rouvre PAS la fenêtre : cela réinitialisait la vue sur « Face »
    // dès qu'on cliquait un muscle du dos. On bascule et on repeint sur place.
    toggleZone(zid);
    _paintBody();
    _refreshExtraChips();
    try { updateButton(); } catch (e) { _awkE(e); }
  };
  // Exposé : permet de rallumer les zones douloureuses après un changement de vue
  window.AwakPainRepaint = function () { try { _paintBody(); } catch (e) { _awkE(e); } };
  // Rafraîchit les pastilles Poignets / Genoux sans reconstruire la fenêtre
  function _refreshExtraChips() {
    var active = _load();
    ['poignets', 'genoux'].forEach(function (zid) {
      var b = document.getElementById('painChip_' + zid);
      if (!b) return;
      var on = active.indexOf(zid) !== -1;
      b.style.borderColor = on ? '#f59e0b' : 'rgba(255,255,255,0.1)';
      b.style.background  = on ? 'rgba(245,158,11,0.14)' : 'rgba(255,255,255,0.03)';
      b.style.color       = on ? '#f59e0b' : '#94a3b8';
    });
  }
  // Rallume sur le personnage tous les muscles des zones actives.
  function _paintBody() {
    if (!window._mmpHighlight) return;
    var active = _load();
    for (var m in MUSCLE_TO_ZONE) {
      window._mmpHighlight(m, active.indexOf(MUSCLE_TO_ZONE[m]) !== -1);
    }
  }

  function _load() {
    try {
      _migrer();
      var raw = localStorage.getItem(KEY());
      if (!raw) return [];
      var a = JSON.parse(raw);
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function _save(a) { try { _migrer(); localStorage.setItem(KEY(), JSON.stringify(a || [])); } catch (e) { _awkE(e); } }

  function activeZones() { return _load(); }

  // Zones douloureuses d'un AUTRE profil — nécessaire aux jeux à deux, où il
  // faut protéger les deux joueurs et pas seulement celui qui tient l'appareil.
  function zonesOf(profileId) {
    if (!profileId) return [];
    try {
      var raw = localStorage.getItem('profile_' + profileId + '_awakPainZones');
      var a = raw ? JSON.parse(raw) : [];
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  // Un exercice touche-t-il une zone douloureuse de l'un des profils fournis ?
  function exerciseHitsPainFor(ex, profileIds) {
    if (!ex) return false;
    var zones = [];
    (profileIds || []).forEach(function (id) {
      zonesOf(id).forEach(function (z) { if (zones.indexOf(z) === -1) zones.push(z); });
    });
    if (!zones.length) return false;
    var muscles = [];
    zones.forEach(function (zid) {
      var z = zoneById(zid);
      if (z) z.muscles.forEach(function (m) { if (muscles.indexOf(m) === -1) muscles.push(m); });
    });
    if (!muscles.length) return false;
    if (ex.muscle && muscles.indexOf(ex.muscle) !== -1) return true;
    if (Array.isArray(ex.secondaryMuscles)) {
      for (var i = 0; i < ex.secondaryMuscles.length; i++) {
        var sm = ex.secondaryMuscles[i];
        var nom = (sm && sm.muscle) ? sm.muscle : sm;
        if (nom && muscles.indexOf(nom) !== -1) return true;
      }
    }
    return false;
  }
  function isActive() { return _load().length > 0; }
  // v1570 : date de chaque zone — une douleur se revoit après 3 jours (avant : active pour toujours)
  var DUREE_JOURS = 3;
  function _dates() { try { return JSON.parse(localStorage.getItem(KEY() + '_dates') || '{}') || {}; } catch (e) { return {}; } }
  function _saveDates(d) { try { localStorage.setItem(KEY() + '_dates', JSON.stringify(d || {})); } catch (e) { _awkE(e); } }
  function clear() { try { localStorage.removeItem(KEY()); localStorage.removeItem(LEGACY_KEY); localStorage.removeItem(KEY() + '_dates'); } catch (e) { _awkE(e); } }

  function toggleZone(id) {
    var a = _load();
    var i = a.indexOf(id);
    var d = _dates();
    if (i === -1) { a.push(id); d[id] = Date.now(); } else { a.splice(i, 1); delete d[id]; }
    _save(a);
    _saveDates(d);
    return a;
  }
  // Zones notées il y a plus de 3 jours (une zone sans date reçoit la date du jour)
  function aRevoir() {
    var a = _load(), d = _dates(), change = false, out = [];
    a.forEach(function (id) {
      if (!d[id]) { d[id] = Date.now(); change = true; return; }
      if (Date.now() - d[id] >= DUREE_JOURS * 86400000) out.push(id);
    });
    if (change) _saveDates(d);
    return out;
  }
  function prolonger(id) { var d = _dates(); d[id] = Date.now(); _saveDates(d); }
  function retirer(id) { var a = _load(), i = a.indexOf(id); if (i !== -1) toggleZone(id); }
  var _revueOuverte = false;
  function revoirSiBesoin() {
    try {
      if (_revueOuverte || document.getElementById('awakPainRevue')) return;
      var L = aRevoir(); if (!L.length) return;
      var z = zoneById(L[0]); if (!z) { retirer(L[0]); return; }
      _revueOuverte = true;
      var ov = document.createElement('div');
      ov.id = 'awakPainRevue';
      ov.style.cssText = 'position:fixed;inset:0;z-index:12000;background:rgba(0,0,0,0.72);display:flex;align-items:center;justify-content:center;padding:16px;';
      var ic = window.AwakIcon ? window.AwakIcon.get('alerte', 26, '#f59e0b') : '';
      ov.innerHTML = '<div style="max-width:360px;width:100%;background:#12151c;border:1px solid rgba(245,158,11,0.35);border-radius:16px;padding:18px;text-align:center;">'
        + '<div style="margin-bottom:8px;">' + ic + '</div>'
        + '<div style="font-weight:900;color:#fff;font-size:1em;margin-bottom:6px;">Toujours mal : ' + z.label.toLowerCase() + ' ?</div>'
        + '<div style="font-size:0.78em;color:#94a3b8;line-height:1.45;margin-bottom:14px;">Tu l\'as signalé il y a plus de ' + DUREE_JOURS + ' jours. Tant que la zone est active, tes séances l\'évitent.</div>'
        + '<div style="display:flex;gap:8px;">'
        +   '<button id="awakPainOui" style="flex:1;padding:12px 6px;border-radius:11px;cursor:pointer;border:1px solid rgba(245,158,11,0.45);background:rgba(245,158,11,0.12);color:#fbbf24;font-weight:800;font-size:0.8em;">Oui, 3 jours de plus</button>'
        +   '<button id="awakPainNon" style="flex:1;padding:12px 6px;border-radius:11px;cursor:pointer;border:none;background:linear-gradient(135deg,#1d5fa8,#60a8f0);color:#ffffff;font-weight:900;font-size:0.8em;">Non, c\'est passé</button>'
        + '</div></div>';
      document.body.appendChild(ov);
      var fin = function (msg) { ov.remove(); _revueOuverte = false; if (msg && typeof window.showToast === 'function') window.showToast(msg, 'info', 3000); setTimeout(revoirSiBesoin, 300); };
      ov.querySelector('#awakPainOui').onclick = function () { prolonger(z.id); fin('Zone gardée 3 jours de plus'); };
      ov.querySelector('#awakPainNon').onclick = function () { retirer(z.id); fin('Zone retirée : tes prochaines séances la retravaillent'); };
    } catch (e) { _revueOuverte = false; }
  }

  function zoneById(id) {
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id === id) return ZONES[i];
    return null;
  }

  // Ensemble des muscles (dbName) à éviter, d'après les zones actives.
  function painfulMuscles() {
    var set = {};
    _load().forEach(function (zid) {
      var z = zoneById(zid);
      if (z) z.muscles.forEach(function (m) { set[m] = true; });
    });
    return Object.keys(set);
  }

  // Un muscle donné est-il douloureux ?
  function isMusclePainful(muscleName) {
    return painfulMuscles().indexOf(muscleName) !== -1;
  }

  // Un exercice sollicite-t-il un muscle douloureux (principal OU secondaire) ?
  function exerciseHitsPain(ex) {
    if (!ex) return false;
    var painful = painfulMuscles();
    if (!painful.length) return false;
    if (ex.muscle && painful.indexOf(ex.muscle) !== -1) return true;
    if (Array.isArray(ex.secondaryMuscles)) {
      for (var i = 0; i < ex.secondaryMuscles.length; i++) {
        var sm = ex.secondaryMuscles[i];
        var name = (sm && sm.muscle) ? sm.muscle : sm;
        if (name && painful.indexOf(name) !== -1) return true;
      }
    }
    return false;
  }

  // Filtrer une liste de noms de muscles cibles en retirant les douloureux.
  function filterTargetMuscles(muscleNames) {
    if (!Array.isArray(muscleNames)) return muscleNames;
    var painful = painfulMuscles();
    if (!painful.length) return muscleNames;
    return muscleNames.filter(function (m) { return painful.indexOf(m) === -1; });
  }

  window.AwakPain = {
    ZONES: ZONES,
    activeZones: activeZones,
    isActive: isActive,
    clear: clear,
    toggleZone: toggleZone,
    aRevoir: aRevoir, prolonger: prolonger, retirer: retirer, revoirSiBesoin: revoirSiBesoin,
    zoneById: zoneById,
    painfulMuscles: painfulMuscles,
    isMusclePainful: isMusclePainful,
    exerciseHitsPain: exerciseHitsPain,
    zonesOf: zonesOf,
    exerciseHitsPainFor: exerciseHitsPainFor,
    filterTargetMuscles: filterTargetMuscles
  };

  // ═══════════════════════════════════════════════════════════════════
  // INTERFACE — bouton d'accueil + modale de sélection des zones
  // ═══════════════════════════════════════════════════════════════════
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Bouton à afficher sur l'accueil (rempli par updatePainButton).
  function renderButton() {
    var active = _load();
    if (active.length > 0) {
      var names = active.map(function (id) { var z = zoneById(id); return z ? z.emoji + ' ' + z.label : ''; }).filter(Boolean).join(', ');
      return '<button onclick="AwakPainOpen()" style="width:100%;padding:13px 15px;border:1px solid rgba(245,158,11,0.5);border-radius:14px;cursor:pointer;background:rgba(245,158,11,0.1);color:#f59e0b;font-weight:800;font-size:0.86em;text-align:left;display:flex;align-items:center;gap:10px;">'
        + '<svg viewBox="0 0 24 24" width="21" height="21" style="flex-shrink:0;" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#ef4444"/></svg>'
        + '<span style="flex:1;min-width:0;">Douleur signalée : <span style="color:#fcd34d;">' + esc(names) + '</span><br><span style="font-size:0.82em;color:#94a3b8;font-weight:600;">Les séances éviteront ces zones · touche pour modifier</span></span>'
        + '</button>';
    }
    return '<button onclick="AwakPainOpen()" style="width:100%;padding:12px 15px;border:1px solid rgba(255,255,255,0.12);border-radius:14px;cursor:pointer;background:rgba(255,255,255,0.03);color:#cbd5e1;font-weight:700;font-size:0.84em;text-align:left;display:flex;align-items:center;gap:10px;">'
      + '<svg viewBox="0 0 24 24" width="20" height="20" style="flex-shrink:0;" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#ef4444"/></svg>'
      + '<span style="flex:1;">J\'ai mal quelque part<br><span style="font-size:0.82em;color:#8391a7;font-weight:600;">Adapte la séance en évitant une zone douloureuse</span></span>'
      + '</button>';
  }

  // Injecte le bouton dans #painButtonContainer (appelé au chargement + après maj).
  function updateButton() {
    var host = document.getElementById('painButtonContainer');
    if (host) host.innerHTML = renderButton();
    // v1262 : le personnage de l'onglet Séance montre les zones douloureuses
    try { if (typeof window.awakRafraichirCorps === 'function') window.awakRafraichirCorps(); } catch (e) { _awkE(e); }
  }

  window.AwakPainOpen = function () {
    var active = _load();
    // Le personnage passe en mode « douleur » (surbrillance rouge, clics → zones)
    try { if (window._mmpSetMode) { window._mmpSetMode('pain'); if (!document.getElementById('awakPainModal')) window._mmpResetView(); } } catch (e) { _awkE(e); }
    // Zones sans équivalent sur la silhouette → conservées en pastilles
    var extraChips = ZONES.filter(function (z) { return z.id === 'poignets' || z.id === 'genoux'; }).map(function (z) {
      var on = active.indexOf(z.id) !== -1;
      return '<button id="painChip_' + z.id + '" onclick="AwakPainToggleChip(\'' + z.id + '\')" style="display:flex;align-items:center;justify-content:center;gap:7px;padding:11px 8px;border-radius:12px;cursor:pointer;border:1.5px solid ' + (on ? '#f59e0b' : 'rgba(255,255,255,0.1)') + ';background:' + (on ? 'rgba(245,158,11,0.14)' : 'rgba(255,255,255,0.03)') + ';color:' + (on ? '#f59e0b' : '#94a3b8') + ';font-weight:800;font-size:0.78em;">'
        + '<span style="font-size:1.2em;">' + z.emoji + '</span>' + esc(z.label) + (on ? ' ✓' : '') + '</button>';
    }).join('');
    var chips = ZONES.map(function (z) {
      var on = active.indexOf(z.id) !== -1;
      return '<button onclick="AwakPainToggle(\'' + z.id + '\')" style="display:flex;flex-direction:column;align-items:center;gap:5px;padding:14px 8px;border-radius:14px;cursor:pointer;border:2px solid ' + (on ? '#f59e0b' : 'rgba(255,255,255,0.1)') + ';background:' + (on ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.03)') + ';color:#fff;transition:all 0.15s;">'
        + '<span style="font-size:1.7em;">' + z.emoji + '</span>'
        + '<span style="font-size:0.76em;font-weight:800;text-align:center;">' + esc(z.label) + '</span>'
        + (on ? '<span style="font-size:0.6em;color:#f59e0b;font-weight:800;">✓ ÉVITÉ</span>' : '')
        + '</button>';
    }).join('');

    var overlay = document.createElement('div');
    overlay.id = 'awakPainModal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:99999;display:flex;align-items:flex-end;justify-content:center;padding:0;';
    overlay.onclick = function (e) { if (e.target === overlay) _closeModal(); };
    // v1913 : même présentation que « Routine matinale » — grande image, titre posé dessus,
    // carte sombre sobre, pied de fenêtre en liens texte.
    var AC = '#fdba74';
    overlay.innerHTML = '<div style="background:#0f1115;border:1px solid rgba(255,255,255,0.06);border-radius:20px 20px 0 0;padding:20px 16px calc(16px + env(safe-area-inset-bottom)) !important;width:100%;max-width:480px;max-height:88vh;overflow-y:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;">'
      + '<div aria-hidden="true" style="position:relative;height:170px;margin:-20px -16px 0;border-radius:20px 20px 0 0;overflow:hidden;background:#141210;">'
      +   '<img src="images/accueil/douleur.webp" alt="" style="width:100%;height:100%;object-fit:cover;object-position:78% 25%;display:block;" onerror="this.remove()">'
      +   '<span style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,17,21,0) 40%,#0f1115 100%);"></span>'
      +   '<span style="position:absolute;top:8px;left:50%;margin-left:-20px;width:40px;height:4px;background:rgba(255,255,255,0.45);border-radius:99px;"></span>'
      + '</div>'
      + '<div style="margin:-34px 2px 6px;position:relative;">'
      +   '<h3 style="margin:0 0 4px;color:#fff;font-size:1.3em;">Où as-tu mal ?</h3>'
      +   '<p style="margin:0;font-size:0.8em;color:#a3a3a3;line-height:1.5;">Touche les zones à éviter aujourd\'hui. Tes séances s\'adaptent.</p>'
      + '</div>'
      + (window._mmpBodyBlock
            ? '<div id="mmpBodyHost" style="margin:12px 0 4px;">' + window._mmpBodyBlock() + '</div>'
              + '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:6px 0 12px;">' + extraChips + '</div>'
            : '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0;">' + chips + '</div>')
      + '<button onclick="AwakPainCloseModal(); if(window.AwakRecoveryOffer) AwakRecoveryOffer();" style="width:100%;text-align:left;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:13px 14px !important;margin-bottom:8px;cursor:pointer;display:flex;align-items:center;gap:12px;font-family:inherit;min-height:0 !important;">'
      +   '<div style="flex:1;min-width:0;"><div style="font-weight:800;font-size:0.95em;color:#f1f5f9;">Blessure ou pause forcée ?</div>'
      +   '<div style="font-size:0.74em;color:#94a3b8;line-height:1.4;margin-top:2px;">Le mode récupération gèle ta progression le temps de guérir, sans perte d\'XP.</div></div>'
      +   '<div style="flex-shrink:0;color:' + AC + ';opacity:0.7;font-size:1.2em;">›</div>'
      + '</button>'
      + '<div style="font-size:0.7em;color:#7c8696;line-height:1.45;margin:4px 4px 0;">Les exercices qui sollicitent ces zones, même indirectement, sont évités. Consulte un professionnel si la douleur est forte ou dure.</div>'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding:0 4px;">'
      +   '<button onclick="AwakPainClear()" style="background:none;border:none;color:' + AC + ';font-weight:700;font-size:0.82em;cursor:pointer;padding:8px 0 !important;min-height:0 !important;">Aucune douleur</button>'
      +   '<button onclick="AwakPainCloseModal()" style="background:none;border:none;color:#e2e8f0;font-weight:800;font-size:0.86em;cursor:pointer;padding:8px 0 !important;min-height:0 !important;">Terminé</button>'
      + '</div>'
      + '</div>';
    document.body.appendChild(overlay);
    try { _paintBody(); } catch (e) { _awkE(e); }
  };

  window.AwakPainToggle = function (id) {
    toggleZone(id);
    _closeModal();
    window.AwakPainOpen();   // rouvrir pour refléter l'état
  };
  window.AwakPainToggleChip = function (zid) {
    toggleZone(zid);
    _refreshExtraChips();
    try { updateButton(); } catch (e) { _awkE(e); }
  };
  window.AwakPainClear = function () {
    // 🐛 Avant : on vidait le stockage puis on FERMAIT la fenêtre, sans rafraîchir
    // la carte d'accueil ni les pastilles — il fallait rouvrir et faire « Terminé »
    // pour que ce soit pris en compte. Désormais on efface et on met tout à jour
    // SUR PLACE, la fenêtre reste ouverte.
    clear();
    try { _paintBody(); } catch (e) { _awkE(e); }            // éteint les zones sur le personnage
    try { _refreshExtraChips(); } catch (e) { _awkE(e); }    // Poignets / Genoux
    try { updateButton(); } catch (e) { _awkE(e); }          // bouton d'accès
    try { if (window.awakRenderPainCard) window.awakRenderPainCard(); } catch (e) { _awkE(e); } // carte d'accueil
  };
  function _closeModal() { var el = document.getElementById('awakPainModal'); if (el) el.remove(); try { if (window._mmpSetMode) window._mmpSetMode('select'); } catch (e) { _awkE(e); } }
  window.AwakPainCloseModal = function () { _closeModal(); try { if (window._mmpSetMode) window._mmpSetMode('select'); } catch (e) { _awkE(e); } updateButton(); try { if (window.awakRenderPainCard) window.awakRenderPainCard(); } catch (e) { _awkE(e); } };

  window.AwakPain.renderButton = renderButton;
  window.AwakPain.updateButton = updateButton;
})();
