/* ═══════════════════════════════════════════════════════════════════════
   🏠  ACCUEIL « PRO » — Awakened
   -----------------------------------------------------------------------
   Remplace l'empilement de cartes de l'accueil par 4 blocs, dans un seul
   style (cartes neutres, un accent cyan, aucun halo ni coin lumineux) :
     1. Carte héros : date, « Prêt pour aujourd'hui ? », portrait (changer de
                     profil), objectif du jour (durée, exercices) + UN bouton
     2. Deux tuiles : progression (XP en mode jeu, sinon le mois) · semaine
     3. Une carte   : quête du jour (mode jeu) ou muscles à prévoir
     4. Raccourcis  : liste uniforme (Routines, Exercices, Réveil, Douleur…)

   COMMENT
   • Les anciennes cartes ne sont PAS supprimées : d'autres fonctions y
     écrivent par id (#homeStatStreak, #userName…). On les masque par CSS.
   • Les conteneurs conditionnels utiles (reprise de séance, mode récup,
     encouragements famille, profil jeune, Éveil, programme actif…) sont
     DÉPLACÉS dans la nouvelle page : ils gardent leur id, donc leurs
     fonctions de rendu continuent de fonctionner.
   • Le planning vient de window.AwakCalPlan (calendar-tab.js) : l'accueil
     et l'agenda affichent exactement les mêmes chiffres.
   • Rendu appelé depuis updateHomeStats() (app.js), à chaque affichage.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var ACCENT = '#60a8f0';
  var JOURS_LONG = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  var LETTRES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MUSCLES_CLES = ['Pectoraux', 'Dos', 'Épaules', 'Quadriceps', 'Fessiers', 'Ischio-jambiers', 'Abdominaux', 'Biceps', 'Triceps'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ico(nom, taille, couleur) {
    try { return window.AwakIcon ? window.AwakIcon.get(nom, taille || 18, couleur || '#94a3b8') : ''; } catch (e) { return ''; }
  }
  function wIdx(d) { return (d.getDay() + 6) % 7; }
  function lundiDe(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - wIdx(x)); return x; }
  function ymd(d) { return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }

  function profilActif() {
    try {
      var id = (typeof getCurrentProfileId === 'function') ? getCurrentProfileId() : null;
      var list = (typeof getAllProfiles === 'function') ? (getAllProfiles() || []) : [];
      var p = list.filter(function (x) { return x && x.id === id; })[0];
      return { id: id, profil: p || null, nb: list.length };
    } catch (e) { return { id: null, profil: null, nb: 0 }; }
  }

  function historique(id) {
    try {
      var cle = id ? ('profile_' + id + '_workoutHistory') : 'workoutHistory';
      var h = JSON.parse(localStorage.getItem(cle) || '[]');
      return Array.isArray(h) ? h : [];
    } catch (e) { return []; }
  }
  function dateSeance(w) { return new Date(w && (w.date || w.completedAt || w.timestamp) || 0); }

  // Série : jours consécutifs avec au moins une séance (aujourd'hui ou hier inclus)
  function serie(hist) {
    var jours = {};
    hist.forEach(function (w) { var d = dateSeance(w); if (!isNaN(d)) jours[d.toDateString()] = true; });
    var n = 0, c = new Date();
    if (!jours[c.toDateString()]) c.setDate(c.getDate() - 1);
    while (jours[c.toDateString()]) { n++; c.setDate(c.getDate() - 1); }
    return n;
  }

  // ── Planning (même source que l'agenda) ──
  function planning(id) {
    var P = window.AwakCalPlan;
    if (!P || !id) return { plan: {}, faits: {}, P: null };
    var plan = {}, faits = {};
    try { plan = P.planFor(id) || {}; } catch (e) { _awkE(e); }
    try { faits = P.doneDates(id) || {}; } catch (e) { _awkE(e); }
    return { plan: plan, faits: faits, P: P };
  }
  function seanceDu(pl, id, d) {
    var cle = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'][wIdx(d)];
    var s = pl.plan[cle];
    if (!s || !s.muscles || !s.muscles.length) return null;
    try { if (pl.P && pl.P.actifLe && !pl.P.actifLe(s, d)) return null; } catch (e) { _awkE(e); }   // v1572 : pas avant le début du planning
    var heure = null;
    try { heure = pl.P ? pl.P.timeFor(id, ymd(d), cle, pl.plan) : s.heure; } catch (e) { heure = s.heure || null; }
    return { s: s, heure: heure, faite: !!pl.faits[ymd(d)] };
  }
  function fmtH(t) {
    try { return (window.AwakCalPlan && t) ? window.AwakCalPlan.fmtTime(t) : (t || ''); } catch (e) { return t || ''; }
  }

  // ═══ STYLES ════════════════════════════════════════════════════════
  function styles() {
    if (document.getElementById('awakHomeProCSS')) return;
    var st = document.createElement('style');
    st.id = 'awakHomeProCSS';
    st.textContent =
      // Anciennes cartes remplacées : masquées, pas supprimées
      '#homeTab #profileCard,#homeTab #homeWeekCalendar,#homeTab #homeWeekStrip,#homeTab #homeCoachCard,' +
      '#homeTab #weeklySuggestionCard,#homeTab #painCheckCard,#homeTab #homeMoreCardsHint{display:none!important;}' +
      // Affiche AWAKENED : image COMPLÈTE, sans rognage ni zoom
      '#appHeader{height:auto!important;padding:0!important;margin-bottom:12px!important;border:1px solid rgba(255,255,255,0.06)!important;box-shadow:none!important;}' +
      '#appHeader picture{display:block!important;height:auto!important;}' +
      '#appHeader img{width:100%!important;height:auto!important;object-fit:contain!important;transform:none!important;display:block!important;}' +
      '#appHeader > div{display:none!important;}' +
      // v1727 : titre AWAKENED écrit en code sur la bannière (fondu + logo + mot)
      '#appHeader > div.awk-ban-diapo{display:block!important;}' +
      '#appHeader > div.awk-ban-fondu{display:block!important;}#appHeader > div.awk-ban-titre{display:flex!important;}' +
      '#appHeader .awk-ban-titre img{width:auto!important;height:clamp(22px,5.2vw,40px)!important;object-fit:contain!important;}' +
      // Composants
      '.ahp-card{background:#12161c;border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:16px;margin-bottom:12px;}' +
      '.ahp-lbl{font-size:0.7em;color:#94a3b8;font-weight:600;}' +
      '.ahp-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:none;border-radius:12px;' +
        'padding:13px 14px;font-family:inherit;font-size:0.9em;font-weight:800;cursor:pointer;}' +
      '.ahp-btn-p{background:' + ACCENT + ';color:#ffffff;}' +
      '.ahp-btn-s{background:rgba(255,255,255,0.05);color:#e2e8f0;border:1px solid rgba(255,255,255,0.08);}' +
      '.ahp-row{display:flex;align-items:center;gap:12px;width:100%;padding:12px 2px;background:none;border:none;' +
        'border-top:1px solid rgba(255,255,255,0.05);cursor:pointer;font-family:inherit;text-align:left;color:#e2e8f0;}' +
      '.ahp-row:first-child{border-top:none;}' +
      // v1421 : raccourcis en tuiles 2 colonnes
      '.ahp-raccs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;}' +
      '.ahp-row.ahp-tq{flex-direction:column;align-items:flex-start;gap:9px;padding:12px;min-height:96px;border:1px solid rgba(255,255,255,0.07);' +
        'border-radius:14px;background:linear-gradient(160deg,rgba(255,255,255,0.035),rgba(255,255,255,0.01));transition:transform .15s,border-color .2s;}' +
      '.ahp-row.ahp-tq:active{transform:scale(.97);border-color:rgba(96,168,240,0.35);}' +
      '.ahp-row.ahp-tq .ahp-tq-d{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}' +
      '.ahp-raccs > .ahp-tq:last-child:nth-child(odd){grid-column:1/-1;min-height:0;flex-direction:row;align-items:center;}' +
      '.ahp-ic{flex-shrink:0;width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,0.04);' +
        'display:flex;align-items:center;justify-content:center;}' +
      // Conteneurs conditionnels déplacés : vides → aucune marge
      '[data-ahp-extras] > :empty{display:none!important;}' +
      '[data-ahp-extras] > *{margin-bottom:12px;}' +
      // v1318 : accueil « objectif du jour »
      '.ahp-kick{font-size:0.7em;color:#94a3b8;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;}' +
      '.ahp-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:8px;font-size:0.8em;color:#e2e8f0;}' +
      '.ahp-m{display:inline-flex;align-items:center;gap:6px;}' +
      '.ahp-cta{display:block;width:100%;min-height:auto;border:none;border-radius:12px;padding:15px 14px;font-family:inherit;' +
        'font-size:0.98em;font-weight:800;letter-spacing:0.2px;cursor:pointer;background:' + ACCENT + ';color:#ffffff;}' +
      '.ahp-cta-s{background:rgba(255,255,255,0.06);color:#e2e8f0;border:1px solid rgba(255,255,255,0.1);}' +
      '.ahp-tile{display:block;width:100%;min-width:0;min-height:auto;text-align:left;cursor:pointer;font-family:inherit;color:inherit;' +
        'background:#12161c;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:13px 13px 12px;box-sizing:border-box;}' +
      '.ahp-quest{display:block;width:100%;text-align:left;cursor:pointer;font-family:inherit;color:inherit;box-sizing:border-box;}' +
      // v1991 : rendus de l'Accueil (a compacte, b bonjour sur la photo, c carte unique)
      '.ahp-kpis{display:grid;grid-template-columns:repeat(3,1fr);}' +
      '.ahp-kpi{display:block;min-width:0;min-height:auto;text-align:left;cursor:pointer;font-family:inherit;color:inherit;background:none;border:none;' +
        'border-left:1px solid rgba(255,255,255,0.07);padding:13px 12px 12px;box-sizing:border-box;}' +
      '.ahp-kpi:first-child{border-left:none;}' +
      '.ahp-kpi-v{display:block;font-family:var(--font-display);font-size:1.45em;font-weight:800;color:#f8fafc;line-height:1.05;margin-top:5px;white-space:nowrap;}' +
      '.ahp-kpi-u{font-size:0.62em;color:#94a3b8;font-weight:700;}' +
      '.ahp-kpi-s{display:block;font-size:0.66em;color:#94a3b8;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ahp-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;font-size:0.66em;font-weight:800;letter-spacing:0.3px;}' +
      'body.awk-acc-a #appHeader picture img,body.awk-acc-c #appHeader picture img{height:178px!important;object-fit:cover!important;object-position:50% 22%!important;}' +
      'body.awk-acc-b #appHeader picture img{height:228px!important;object-fit:cover!important;object-position:50% 18%!important;}' +
      'body.awk-acc-b #appHeader > div.awk-ban-fondu{height:72%!important;background:linear-gradient(180deg,transparent,rgba(5,7,11,0.78) 50%,rgba(5,7,11,0.96))!important;}' +
      'body.awk-acc-b #appHeader > div.awk-ban-titre{top:8px!important;bottom:auto!important;left:8px!important;right:auto!important;justify-content:flex-start!important;gap:7px!important;' +
        'padding:4px 8px 4px 6px;border-radius:99px;background:rgba(5,7,11,0.55);gap:5px!important;}' +
      'body.awk-acc-b #appHeader .awk-ban-titre img{height:12px!important;}' +
      'body.awk-acc-b #appHeader .awk-ban-titre span{font-size:9.5px!important;letter-spacing:2.5px!important;margin-right:-2.5px!important;}' +
      '#appHeader > div.awk-ban-salut{display:flex!important;position:absolute;left:16px;right:14px;bottom:14px;align-items:flex-end;gap:12px;}' +
      'body:not(.awk-acc-b) #appHeader > div.awk-ban-salut{display:none!important;}';
    document.head.appendChild(st);
  }

  // ═══ 2. AUJOURD'HUI ════════════════════════════════════════════════
  function prochaine(pl, id) {
    var d = new Date();
    for (var k = 1; k <= 7; k++) {
      var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
      var s = seanceDu(pl, id, x);
      if (s) return { d: x, k: k, e: s };
    }
    return null;
  }



  // ── Choix du planning suivi (routine / plan / programme / auto) ──
  var SRC_LIB = {
    auto:      { t: 'Automatique',       d: 'Routines d\'abord, puis ton plan de la semaine' , ic: 'grille' },
    routine:   { t: 'Mes routines',      d: 'Les routines assignées aux jours',                ic: 'liste' },
    ia:        { t: 'Plan de la semaine', d: 'Plan intelligent, manuel ou programme star',     ic: 'eclair' },
    programme: { t: 'Programme',         d: 'La semaine en cours de ton programme',           ic: 'trophee' }
  };
  window.awakChoisirPlanning = function () {
    var P = window.AwakCalPlan;
    if (!P || !P.sourcePref) return;
    var id = null;
    try { id = (typeof getCurrentProfileId === 'function') ? getCurrentProfileId() : null; } catch (e) { _awkE(e); }
    if (!id) return;
    var v = P.sourcePref(id), dispo = {};
    try { dispo = P.sourcesDispo(id) || {}; } catch (e) { _awkE(e); }
    document.getElementById('awakPlanSrcModal') && document.getElementById('awakPlanSrcModal').remove();
    var ov = document.createElement('div');
    ov.id = 'awakPlanSrcModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:12000;background:rgba(0,0,0,0.75);display:flex;align-items:flex-end;justify-content:center;';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    var lignes = ['auto', 'routine', 'ia', 'programme'].map(function (k) {
      var L = SRC_LIB[k], sel = k === v;
      var vide = k !== 'auto' && !dispo[k];
      var desc = L.d;
      if (k === 'programme' && dispo.nomProgramme) desc = dispo.nomProgramme + ' · semaine en cours';
      if (vide) desc = k === 'routine' ? 'Aucune routine assignée à un jour' : (k === 'ia' ? 'Aucun plan de la semaine créé' : 'Aucun programme démarré');
      return '<button ' + (vide ? 'disabled ' : '') + 'onclick="awakPlanSrcSet(\'' + k + '\')" style="display:flex;align-items:center;gap:12px;width:100%;min-height:auto;' +
          'padding:12px;margin-bottom:7px;border-radius:12px;cursor:' + (vide ? 'default' : 'pointer') + ';font-family:inherit;text-align:left;' +
          'opacity:' + (vide ? '0.45' : '1') + ';' +
          'background:' + (sel ? 'rgba(96,168,240,0.10)' : 'rgba(255,255,255,0.03)') + ';border:1px solid ' + (sel ? 'rgba(96,168,240,0.55)' : 'rgba(255,255,255,0.08)') + ';">' +
          '<span style="width:36px;height:36px;border-radius:10px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.04);">' + ico(L.ic, 18, sel ? ACCENT : '#94a3b8') + '</span>' +
          '<span style="flex:1;min-width:0;"><span style="display:block;font-size:0.88em;font-weight:800;color:#f1f5f9;">' + L.t + '</span>' +
          '<span style="display:block;font-size:0.72em;color:#94a3b8;margin-top:2px;">' + esc(desc) + '</span></span>' +
          (sel ? ico('valide', 18, ACCENT) : '') +
        '</button>';
    }).join('');
    ov.innerHTML = '<div style="width:100%;max-width:480px;background:#12161c;border:1px solid rgba(255,255,255,0.08);border-radius:18px 18px 0 0;padding:16px 14px 22px;box-sizing:border-box;">' +
        '<div style="width:40px;height:4px;background:rgba(255,255,255,0.12);border-radius:99px;margin:0 auto 12px;"></div>' +
        '<div style="font-size:1.02em;font-weight:800;color:#f1f5f9;">Quel planning suivre ?</div>' +
        '<div style="font-size:0.74em;color:#94a3b8;margin:4px 0 14px;line-height:1.45;">L\'accueil et l\'agenda afficheront seulement ce planning.</div>' +
        lignes + '</div>';
    document.body.appendChild(ov);
  };
  window.awakPlanSrcSet = function (k) {
    var P = window.AwakCalPlan, id = null;
    try { id = getCurrentProfileId(); } catch (e) { _awkE(e); }
    if (P && P.setSourcePref && id) P.setSourcePref(id, k);
    var m = document.getElementById('awakPlanSrcModal'); if (m) m.remove();
    render();
    try { if (typeof window.renderCalendarTab === 'function' && document.getElementById('calendarTab') && document.getElementById('calendarTab').classList.contains('active')) window.renderCalendarTab(); } catch (e) { _awkE(e); }
  };

  // ═══ 4. RACCOURCIS ═════════════════════════════════════════════════
  function raccourcisHTML() {
    var zones = 0;
    try { zones = (window.AwakPain && window.AwakPain.activeZones) ? window.AwakPain.activeZones().length : 0; } catch (e) { _awkE(e); }
    var faille = document.getElementById('quickFailleBtn');
    var jeu = faille && faille.style.display !== 'none';

    // v1421 : tuiles (2 colonnes) au lieu d'une liste de lignes
    function ligne(icone, couleur, titre, detail, action) {
      return '<button class="ahp-row ahp-tq" onclick="' + action + '">' +
          '<span class="ahp-ic" style="background:' + couleur + '1f;">' + ico(icone, 18, couleur) + '</span>' +
          '<span style="display:block;min-width:0;">' +
            '<span style="display:block;font-size:0.86em;font-weight:800;color:#e2e8f0;">' + titre + '</span>' +
            '<span class="ahp-tq-d" style="font-size:0.72em;color:#a3b1c2;margin-top:2px;line-height:1.35;">' + detail + '</span>' +
          '</span>' +
        '</button>';
    }

    // v1834 : deux bandeaux longs illustrés (Mes routines, Exercices, Failles et Tout explorer retirés ;
    // ils restent dans la barre du bas et dans Plus). Image à droite fondue vers la gauche ;
    // absente → simple dégradé.
    function bandeau(img, icone, couleur, titre, detail, action) {
      return '<button class="ahp-row ahp-band" onclick="' + action + '" style="position:relative;overflow:hidden;width:100%;min-height:92px;display:flex;align-items:center;gap:12px;padding:14px 16px;text-align:left;border-radius:16px;border:1px solid ' + couleur + '33;background:#11151c;cursor:pointer;font-family:inherit;">' +
          '<span aria-hidden="true" style="position:absolute;top:0;right:0;bottom:0;width:62%;background:url(images/accueil/' + img + '.webp) 70% 35%/cover no-repeat;-webkit-mask-image:linear-gradient(270deg,#000 40%,transparent 100%);mask-image:linear-gradient(270deg,#000 40%,transparent 100%);"></span>' +
          '<span aria-hidden="true" style="position:absolute;inset:0;background:linear-gradient(90deg,#11151c 30%,rgba(17,21,28,0.35) 70%,rgba(17,21,28,0.05));"></span>' +
          '<span class="ahp-ic" style="position:relative;background:' + couleur + '24;">' + ico(icone, 18, couleur) + '</span>' +
          '<span style="position:relative;flex:1;min-width:0;">' +
            '<span style="display:block;font-size:0.98em;font-weight:900;color:#f1f5f9;text-shadow:0 1px 4px #000;">' + titre + '</span>' +
            '<span style="display:block;font-size:0.76em;color:#cbd5e1;margin-top:3px;line-height:1.35;text-shadow:0 1px 3px #000;max-width:62%;">' + detail + '</span>' +
          '</span>' +
          '<span style="position:relative;color:#cbd5e1;font-size:1.3em;">›</span>' +
        '</button>';
    }
    void ligne; void jeu;
    return '<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">' +
        bandeau('reveil', 'soleil', '#fbbf24', 'Réveil du corps', 'Mobilité douce, sans matériel', 'if(typeof showMorningRoutineModal===\'function\')showMorningRoutineModal()') +
        bandeau('douleur', 'sante', zones ? '#f87171' : '#60a8f0', 'Où as-tu mal ?',
          zones ? zones + ' zone' + (zones > 1 ? 's' : '') + ' signalée' + (zones > 1 ? 's' : '') + ' — exercices évités' : 'Adapter tes séances à une douleur',
          'if(window.AwakPainOpen)AwakPainOpen()') +
      '</div>';
  }

  // ═══ v1318 : ACCUEIL « OBJECTIF DU JOUR » ══════════════════════════
  //   Carte héros (en-tête + objectif du jour + UN bouton) · 2 tuiles
  //   (progression, semaine) · 1 carte quête (mode jeu) ou muscles à prévoir.
  // v1543 : séance en cours / mode récupération / enfant
  function seanceEnCours() { try { var s = (typeof window.loadActiveWorkoutState === 'function') ? window.loadActiveWorkoutState() : null; return s && s.workout ? s : null; } catch (e) { return null; } }
  function enRecup() { try { return !!(window.AwakRecovery && AwakRecovery.isActive && AwakRecovery.isActive()); } catch (e) { return false; } }
  function estEnfant() { try { return !!(window.AwakYouth && AwakYouth.isChild && AwakYouth.isChild()); } catch (e) { return false; } }
  function jeuActif() { try { return typeof window.rpgEnabled === 'function' && window.rpgEnabled(); } catch (e) { return false; } }
  function niveauJeu() {
    try {
      if (!jeuActif() || typeof window.rpgLoad !== 'function') return null;
      // v1411 : même XP que la Carte de Chasseur (avant : profile.xp seul → niveau plus bas que dans le Jeu)
      var xp = typeof window.awakXPTotale === 'function' ? window.awakXPTotale() : Math.max(0, Math.floor(((window.rpgLoad() || {}).profile || {}).xp || 0));
      var n = window.rpgLevelFromXP(xp), a = window.rpgXPForLevel(n), b = window.rpgXPForLevel(n + 1);
      return { n: n, dans: xp - a, pas: Math.max(1, b - a) };
    } catch (e) { return null; }
  }
  function objectifHebdo() {
    try { var up = (typeof getUserProfile === 'function') ? (getUserProfile() || {}) : {}; return Math.max(1, parseInt(up.weeklyGoal, 10) || 3); } catch (e) { return 3; }
  }
  function lireJSON(cle, def) { try { var v = JSON.parse(localStorage.getItem(cle) || 'null'); return v == null ? def : v; } catch (e) { return def; } }
  function fourchette(min) {
    var r5 = function (x) { return Math.max(5, Math.round(x / 5) * 5); };
    var lo = r5(min * 0.85), hi = r5(min * 1.15);
    if (hi <= lo) hi = lo + 5;
    return lo + '–' + hi + ' min';
  }
  // Durée et nombre d'exercices d'une séance prévue (quand on peut le savoir)
  function metaSeance(id, s) {
    if (s && s.famille) return { exos: 0, duree: '~15 min' };   // v1407 : Bouger ensemble
    var exos = null;
    try {
      if (s.routineId) {
        var r = (lireJSON('routines_' + id, []) || []).filter(function (x) { return x && x.id === s.routineId; })[0];
        if (r) exos = (r.exercises || []).filter(function (e) { return e && !e.isRest; });
      } else if (s.source === 'programme') {
        var o = lireJSON('activePlan_' + id, null), sem = o && o.weeks && o.weeks[(+s.planWeek || 1) - 1];
        var se = sem && sem.sessions && sem.sessions[+s.planIdx || 0];
        if (se && se.exercises) exos = se.exercises.map(function (n) { return typeof n === 'string' ? { name: n } : n; });
      }
    } catch (e) { _awkE(e); }
    if (!exos || !exos.length) return { exos: 0, duree: '' };
    var repos = parseInt(localStorage.getItem('fitproGlobalRest') || '90', 10) || 90, sec = 0;
    exos.forEach(function (e) {
      var series = parseInt(e.sets, 10) || 3;
      var effort = e.mode === 'timer' ? (parseInt(e.duration, 10) || 40) : 40;
      sec += series * (effort + repos);
    });
    return { exos: exos.length, duree: fourchette(sec / 60) };
  }

  function lienAutre() {
    if (estEnfant()) return '';   // v1687 : accueil enfant épuré
    var P = window.AwakCalPlan, plan = '';
    try {
      if (P && P.sourcePref) {
        var id = getCurrentProfileId(), v = P.sourcePref(id), nom = (SRC_LIB[v] || SRC_LIB.auto).t;
        if (v === 'programme') { var dp = P.sourcesDispo(id); if (dp.nomProgramme) nom = dp.nomProgramme; }
        plan = '<button onclick="awakChoisirPlanning()" style="min-height:auto;padding:4px 0;background:none;border:none;cursor:pointer;font-family:inherit;' +
          'font-size:0.74em;color:#94a3b8;display:inline-flex;align-items:center;gap:5px;max-width:52%;">' +
          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Planning : <b style="color:#e2e8f0;">' + esc(nom) + '</b></span><span style="color:' + ACCENT + ';">›</span></button>';
      }
    } catch (e) { _awkE(e); }
    return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:9px;">' +
        '<button onclick="awakAutreActivite()" style="min-height:auto;padding:4px 0;background:none;border:none;cursor:pointer;font-family:inherit;' +
          'font-size:0.76em;color:#cbd5e1;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(203,213,225,0.35);">Ou choisir une autre activité</button>' +
        plan +
      '</div>';
  }

  function heroHTML(info, pl, hist) {
    var p = info.profil || {}, id = info.id;
    var nom = p.name || (document.getElementById('userName') || {}).textContent || '';
    if (/^\s*(Mon profil|Athlète)\s*$/i.test(nom)) nom = '';
    var d = new Date();
    var date = JOURS_LONG[wIdx(d)] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
    var faiteAuj = hist.some(function (w) { return ymd(dateSeance(w)) === ymd(d); });
    var niv = niveauJeu();
    var but = ((document.getElementById('userGoal') || {}).textContent || '').trim();
    // v1407 : pas de « Non défini » (enfant, objectif pas encore choisi)
    if (/^non d[ée]fini$/i.test(but)) but = '';
    var sousTitre = [nom, niv ? 'Niveau ' + niv.n : (but && but !== '-' ? but : '')].filter(Boolean).join(' · ');

    // Portrait : le chasseur en mode jeu, sinon l'avatar du profil
    var portrait = '';
    try { portrait = (typeof renderAvatar === 'function') ? renderAvatar(p.avatar, 50) : ''; } catch (e) { _awkE(e); }
    var srcPortrait = (typeof window.awakPortraitSrc === 'function') ? window.awakPortraitSrc(p.avatar) : '';
    if (srcPortrait) {
      // v1320 : portrait choisi par le membre → plein cadre
      portrait = '<img src="' + srcPortrait + '" alt="" data-fb="' + esc(portrait) + '" style="width:100%;height:100%;object-fit:cover;object-position:50% 22%;display:block;" ' +
        'onerror="this.parentNode.innerHTML=this.getAttribute(\'data-fb\')">';
    } else if (niv && (!p.avatar || p.avatar === '\u{1F464}' || p.avatar === '\u{1F642}')) {
      // v1990 : le chasseur (Esen/Nyra) seulement si AUCUN avatar n'a été choisi.
      // Avant : une icône choisie comme photo de profil était remplacée par Nyra/Esen.
      var g = localStorage.getItem('fitproAvatarGender') === 'femme' ? 'femme' : 'homme';
      // Image absente : on revient à l'avatar du profil
      portrait = '<img src="images/avatars/avatar_' + g + '.png" alt="" data-fb="' + esc(portrait) + '" style="width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block;" ' +
        'onerror="this.parentNode.innerHTML=this.getAttribute(\'data-fb\')">';
    }

    // Objectif du jour
    var auj = seanceDu(pl, id, d), aPlan = Object.keys(pl.plan || {}).length > 0;
    var etiq = 'TON OBJECTIF DU JOUR', titre, meta = '', bouton, _bandC = false;
    var go = 'if(window.awakLancerSeanceSysteme)awakLancerSeanceSysteme();else{switchTab(\'workouts\');window.scrollTo(0,0)}';   // v1411 : directement
    // v1399 : Parcours de l'Éveil actif → SA séance est l'objectif du jour.
    // Avant : « Jour de repos » (plan automatique) juste au-dessus de la carte
    // Éveil qui proposait la séance du jour — deux messages contraires.
    var ev = null; try { ev = window.awakEveilAujourdhui ? window.awakEveilAujourdhui() : null; } catch (e) { _awkE(e); }
    var runP = null; try { runP = (!ev && window.AwakCoachRun && AwakCoachRun.aujourdhui) ? AwakCoachRun.aujourdhui() : null; } catch (e) { _awkE(e); }
    // v1409 : semaine HYBRIDE (course + muscu) → c'est le jour du plan qui décide. La sortie
    // du plan de course n'est l'objectif que les jours de course (avant : tous les jours,
    // et les jours de muscu disparaissaient de l'accueil).
    var _hyb = false; try { _hyb = Object.keys(pl.plan || {}).some(function (k) { return pl.plan[k] && pl.plan[k].hybride; }); } catch (e) { _awkE(e); }
    if (runP && _hyb && !(auj && auj.s && auj.s.discipline === 'course')) runP = null;
    var _enc = seanceEnCours();
    if (_enc) {
      etiq = 'SÉANCE EN COURS';
      titre = 'Reprendre : ' + (_enc.workout.name || 'Séance');
      var _nEx = (_enc.workout.exercises || []).length, _pc = _nEx ? Math.round((_enc.exerciseIndex || 0) / _nEx * 100) : 0;
      meta = '<span class="ahp-m">' + ico('chrono', 15, '#cbd5e1') + '<span>' + _pc + ' % fait</span></span>';
      bouton = '<button class="ahp-cta" onclick="if(typeof resumeActiveWorkout===\'function\')resumeActiveWorkout()">Reprendre ma séance</button>' +
        '<button onclick="if(typeof abandonActiveWorkout===\'function\')abandonActiveWorkout()" style="display:block;margin:7px auto 0;min-height:auto;padding:4px 8px;background:none;border:none;cursor:pointer;font-family:inherit;font-size:0.76em;color:#8d9cb1;">Abandonner cette séance</button>';
    } else if (enRecup()) {
      etiq = 'MODE RÉCUPÉRATION';
      titre = 'Prends soin de toi';
      meta = '<span>Ta progression est gelée. Bouge en douceur si ton corps le permet.</span>';
      bouton = '<button class="ahp-cta" onclick="if(typeof showMorningRoutineModal===\'function\')showMorningRoutineModal()">Mobilité douce</button>';
    } else if (ev) {
      if (ev.seance && !ev.faite) {
        titre = ev.titre;
        meta = (ev.duree ? '<span class="ahp-m">' + ico('chrono', 15, '#cbd5e1') + '<span>~' + ev.duree + ' min</span></span>' : '')
          + '<span class="ahp-m">' + ico('calendrier', 15, '#cbd5e1') + '<span>Parcours de l\'Éveil · jour ' + ev.jour + ' / 28</span></span>';
        bouton = '<button class="ahp-cta" onclick="if(typeof awakEveilLaunchToday===\'function\')awakEveilLaunchToday()">Commencer ma séance</button>';
      } else if (ev.faite || faiteAuj) {
        etiq = 'TON OBJECTIF DU JOUR · ACCOMPLI';
        titre = 'Séance de l\'Éveil faite';
        meta = '<span>Bien joué. Le repos fait partie du progrès.</span>';
        bouton = '<button class="ahp-cta ahp-cta-s" onclick="switchTab(\'history\')">Voir ma progression</button>';
      } else {
        titre = 'Jour de récupération';
        meta = '<span>Parcours de l\'Éveil · jour ' + ev.jour + ' / 28. Une marche ou un peu de mobilité suffit.</span>';
        bouton = '<button class="ahp-cta" onclick="if(typeof showMorningRoutineModal===\'function\')showMorningRoutineModal()">Mobilité douce</button>';
      }
    } else if (runP && runP.titre && !faiteAuj) {
      // v1400 : plan de course en cours → sa prochaine sortie est l'objectif du jour
      _bandC = true;
      titre = runP.titre;
      meta = '<span class="ahp-m">' + ico('calendrier', 15, '#cbd5e1') + '<span>Plan ' + esc(runP.plan) + ' · semaine ' + runP.semaine + ' / ' + runP.S + ' · ' + runP.faites + ' / ' + runP.total + ' sorties</span></span>';
      bouton = '<button class="ahp-cta" onclick="switchTab(\'course\');setTimeout(function(){AwakCoachRun.lancerPlan(' + runP.w + ',' + runP.i + ')},150)">Lancer cette sortie</button>';
    } else if (auj) {
      var s = auj.s;
      titre = s.label || s.muscles.slice(0, 3).join(' · ');
      var M = metaSeance(id, s), bits = [];
      if (M.duree) bits.push('<span class="ahp-m">' + ico('chrono', 15, '#cbd5e1') + '<span>' + M.duree + '</span></span>');
      if (M.exos) bits.push('<span class="ahp-m">' + ico('halter', 15, '#cbd5e1') + '<span>' + M.exos + ' exercice' + (M.exos > 1 ? 's' : '') + '</span></span>');
      else if (s.label) bits.push('<span class="ahp-m">' + ico('muscle', 15, '#cbd5e1') + '<span>' + esc(s.muscles.slice(0, 3).join(' · ')) + '</span></span>');
      if (auj.heure) bits.push('<span class="ahp-m">' + ico('calendrier', 15, '#cbd5e1') + '<span>' + esc(fmtH(auj.heure)) + '</span></span>');
      meta = bits.join('');
      if (s.famille) go = 'if(window.AwakFamilyMove)AwakFamilyMove()';   // v1407 : jour en famille
      else if (s.source === 'mentor') go = 'if(typeof startCelebrityWorkoutToday===\'function\')startCelebrityWorkoutToday(\'' + esc(s.mentorDay) + '\')';   // v1556
      else if (s.routineId) go = 'if(typeof startRoutineById===\'function\')startRoutineById(\'' + esc(s.routineId) + '\')';
      // v1400 : jour de yoga / pilates / mobilité du plan → la séance de la discipline
      else if (s.discipline === 'course' && s.session !== 'renfo') go = 'switchTab(\'course\');window.scrollTo(0,0)';   // course : l'onglet GPS
      else if (s.discipline) go = 'if(typeof startDisciplineSession===\'function\')startDisciplineSession(\'' + esc(s.discipline) + '\',\'' + esc(s.session || '') + '\')';
      else if (s.source === 'programme' && s.planWeek) go = 'if(typeof startPlanSession===\'function\')startPlanSession(' + (+s.planWeek) + ',' + (+s.planIdx) + ')';
      if (auj.faite) etiq = 'TON OBJECTIF DU JOUR · ACCOMPLI';
      bouton = auj.faite
        ? '<button class="ahp-cta ahp-cta-s" onclick="switchTab(\'history\')">Voir ma progression</button>'
        : '<button class="ahp-cta" onclick="' + go + '">Commencer ma séance</button>';
    } else if (!faiteAuj && aPlan && (Object.keys(pl.plan || {}).some(function (k) { return pl.plan[k] && pl.plan[k].source === 'mentor'; }) || typeof window.awakSeanceRecente !== 'function' || window.awakSeanceRecente(2))) {
      // v1400 : « Jour de repos » seulement après une séance récente (sinon : la séance du Système)
      titre = 'Jour de repos';
      var pr = prochaine(pl, id);
      meta = '<span>' + (pr
        ? 'Prochaine séance ' + (pr.k === 1 ? 'demain' : JOURS_LONG[wIdx(pr.d)].toLowerCase()) + ' : ' + esc(pr.e.s.label || pr.e.s.muscles.slice(0, 2).join(' · '))
        : 'La récupération fait partie de l\'entraînement.') + '</span>';
      bouton = '<button class="ahp-cta" onclick="if(typeof showMorningRoutineModal===\'function\')showMorningRoutineModal()">Mobilité douce</button>';
      // v1400 : quelqu'un qui aime le yoga se voit proposer un yoga doux
      try { var _aimeH = ((typeof getUserProfile === 'function' ? getUserProfile() : {}) || {}).aime || [];
        if (_aimeH.indexOf('yoga') >= 0) bouton = '<button class="ahp-cta" onclick="if(typeof startDisciplineSession===\'function\')startDisciplineSession(\'yoga\',\'soir\')">Yoga doux</button>'; } catch (e) { _awkE(e); }
    } else if (faiteAuj) {
      etiq = 'TON OBJECTIF DU JOUR · ACCOMPLI';
      titre = 'Séance faite';
      meta = '<span>Bien joué. Le repos fait partie du progrès.</span>';
      bouton = '<button class="ahp-cta ahp-cta-s" onclick="switchTab(\'history\')">Voir ma progression</button>';
    } else {
      titre = 'Séance du Système';
      if (estEnfant()) {   // v1543 : l'enfant reçoit une séance de jeux, pas un split adulte
        titre = 'Séance du jour';
        meta = '<span class="ahp-m">' + ico('eclair', 15, '#cbd5e1') + '<span>Jeux et mouvements pour ton âge</span></span>';
      } else {
      // v1331 : le type du jour (haut du corps, jambes…) quand il y en a un
      try { var sp = window.awakSplitDuJour ? window.awakSplitDuJour() : null; if (sp) titre = sp.nom; } catch (e) { _awkE(e); }
      meta = '<span class="ahp-m">' + ico('eclair', 15, '#cbd5e1') + '<span>Choisie selon ta récupération</span></span>';
      }
      // v1403 : « Boxe » cochée → une séance de boxe plutôt qu'une séance de muscu
      try {
        var _aimeB = ((typeof getUserProfile === 'function' ? getUserProfile() : {}) || {}).aime || [];
        if (_aimeB.indexOf('boxe') >= 0 && typeof window.startDisciplineSession === 'function') {
          var _lvB = 1; try { _lvB = window.getDisciplineLevel('boxe').level || 1; } catch (e) { _awkE(e); }
          var _sB = _lvB >= 2 ? ['enchainements', 'Boxe · enchaînements'] : ['shadow', 'Boxe · shadow'];
          titre = _sB[1];
          meta = '<span class="ahp-m">' + ico('chrono', 15, '#cbd5e1') + '<span>Rounds avec récupération</span></span>';
          go = 'startDisciplineSession(\'boxe\',\'' + _sB[0] + '\')';
        }
      } catch (e) { _awkE(e); }
      bouton = '<button class="ahp-cta" onclick="' + go + '">Commencer ma séance</button>';
    }

    // v1413 : séance du Système → dernière durée reprise, « Autre durée » pour la changer
    try {
      var _dd = window.awakDerniereDuree && /awakLancerSeanceSysteme/.test(bouton) && /Commencer ma séance/.test(bouton) ? window.awakDerniereDuree() : null;
      if (_dd && !(window.AwakYouth && AwakYouth.isChild && AwakYouth.isChild())) {
        var _txtD = _dd.n ? _dd.n + ' exercices' : _dd.min + ' min';
        if (!/\d\s*min</.test(meta)) meta += '<span class="ahp-m">' + ico('chrono', 15, '#cbd5e1') + '<span>' + esc(_txtD) + '</span></span>';
        bouton += '<button onclick="awakLancerSeanceSysteme(true)" style="display:block;margin:7px auto 0;min-height:auto;padding:4px 8px;background:none;border:none;cursor:pointer;font-family:inherit;font-size:0.76em;color:#cbd5e1;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(203,213,225,0.35);">Autre durée</button>';
      }
    } catch (e) { _awkE(e); }
    // v1400 : aime la course, pas encore de plan → raccourci vers le plan (même sans courir encore)
    try {
      var _aimeC = ((typeof getUserProfile === 'function' ? getUserProfile() : {}) || {}).aime || [];
      if (!ev && !runP && (_aimeC.indexOf('course') >= 0 || ((typeof getUserProfile === 'function' ? getUserProfile() : {}) || {}).goal === 'hybride') && window.AwakCoachRun && AwakCoachRun.creerPlanUI && !(AwakCoachRun.lePlan && AwakCoachRun.lePlan()))
        bouton += '<button onclick="switchTab(\'course\');setTimeout(function(){AwakCoachRun.creerPlanUI()},200)" style="display:block;width:100%;margin-top:8px;min-height:auto;padding:9px;border-radius:11px;cursor:pointer;font-family:inherit;font-weight:800;font-size:0.8em;background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.4);color:#fde68a;">Créer mon plan de course (5 km au marathon)</button>';
    } catch (e) { _awkE(e); }
    // v1991 : rendus a / b / c de l'Accueil
    var _st = estEnfant() ? 'avant' : accStyle();
    // v2005 : bouton principal de l'objectif du jour (pistes a / b / c ; _awkCtaStyle='avant' = ancien)
    try { if (_st !== 'avant') bouton = ctaRiche(bouton, titre, meta); } catch (e) { _awkE(e); }
    var _salut = faiteAuj ? 'Bien joué aujourd\'hui' : (window.awakFem && awakFem() ? 'Prête' : 'Prêt') + ' pour aujourd\'hui ?';
    var _etatJ = faiteAuj || (auj && auj.faite) || (ev && ev.faite) ? 'faite' : _bandC ? 'course' : (/repos/i.test(titre || '') || /Mobilit|Yoga doux/.test(bouton || '')) ? 'repos' : 'seance';
    var _profilBtn = function (taille, rond) {
      return '<button onclick="if(typeof showProfileSelectionModal===\'function\')showProfileSelectionModal()" aria-label="Changer de profil" data-emoji-keep="1" ' +
        'style="flex-shrink:0;width:' + taille + 'px;height:' + taille + 'px;min-height:auto;padding:0 !important;border-radius:' + (rond ? '50%' : '14px') + ';overflow:hidden;cursor:pointer;pointer-events:auto;' +
        'background:#0b0e13;border:' + (rond ? '2px solid rgba(255,255,255,0.85)' : '1px solid rgba(255,255,255,0.12)') + ';display:flex;align-items:center;justify-content:center;">' + portrait + '</button>';
    };
    if (_st !== 'avant') {
      var _accompli = /ACCOMPLI/.test(etiq);
      var _etiq2 = etiq.replace(/\s*·\s*ACCOMPLI/, '').replace('TON OBJECTIF DU JOUR', 'OBJECTIF DU JOUR');
      var _pill = _accompli ? '<span class="ahp-pill" style="background:rgba(96,168,240,0.14);color:#93c5fd;border:1px solid rgba(96,168,240,0.35);">' + ico('valide', 12, '#93c5fd') + 'Accompli</span>'
        : (_enc ? '<span class="ahp-pill" style="background:rgba(251,191,36,0.12);color:#fde68a;border:1px solid rgba(251,191,36,0.35);">En cours</span>' : '');
      var _obj =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<div class="ahp-kick" style="color:' + (auj && !auj.faite ? ACCENT : '#94a3b8') + ';">' + esc(_etiq2) + '</div>' + _pill + '</div>' +
        '<div style="font-family:var(--font-display);font-size:1.3em;font-weight:800;color:#f8fafc;margin-top:6px;line-height:1.15;">' + esc(titre) + '</div>' +
        (meta ? '<div class="ahp-meta">' + meta + '</div>' : '') +
        mentorHTML() +
        '<div style="margin-top:14px;">' + bouton + '</div>' +
        lienAutre() + rituelsHTML(info, hist);
      try { setTimeout(function () { banniereDiapo(_etatJ); }, 0); } catch (e) { _awkE(e); }
      if (_st === 'b') {
        salutBanniere(
          '<div style="flex:1;min-width:0;">' +
            '<div class="ahp-kick" style="color:#cbd5e1;text-shadow:0 1px 4px #000;">' + esc(date) + '</div>' +
            '<div style="font-family:var(--font-display);font-size:1.5em;font-weight:800;color:#fff;line-height:1.1;margin-top:3px;text-shadow:0 2px 10px rgba(0,0,0,0.8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + _salut + '</div>' +
            (sousTitre ? '<div style="font-size:0.8em;color:#e2e8f0;margin-top:3px;text-shadow:0 1px 4px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sousTitre) + '</div>' : '') +
          '</div>');
        // v1993 : la photo de profil passe dans la carte de l'objectif du jour (avant : sur la photo du haut)
        var _objB =
          '<div style="display:flex;align-items:flex-start;gap:12px;">' +
            '<div style="flex:1;min-width:0;">' +
              '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;">' +
                '<div class="ahp-kick" style="color:' + (auj && !auj.faite ? ACCENT : '#94a3b8') + ';">' + esc(_etiq2) + '</div>' + _pill + '</div>' +
              '<div style="font-family:var(--font-display);font-size:1.3em;font-weight:800;color:#f8fafc;margin-top:6px;line-height:1.15;">' + esc(titre) + '</div>' +
              (meta ? '<div class="ahp-meta">' + meta + '</div>' : '') +
            '</div>' + _profilBtn(64, false) +
          '</div>' +
          mentorHTML() +
          '<div style="margin-top:14px;">' + bouton + '</div>' +
          lienAutre() + rituelsHTML(info, hist);
        return '<div class="ahp-card" style="padding:16px 16px 12px;">' + _objB + '</div>';
      }
      if (_st === 'c') {
        var _tete = '<div style="display:flex;align-items:center;gap:12px;">' + _profilBtn(48, true) +
            '<div style="flex:1;min-width:0;">' +
              '<div class="ahp-kick">' + esc(date) + '</div>' +
              '<div style="font-family:var(--font-display);font-size:1.12em;font-weight:800;color:#f8fafc;line-height:1.15;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + _salut + '</div>' +
              (sousTitre ? '<div style="font-size:0.76em;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sousTitre) + '</div>' : '') +
            '</div></div>';
        var _ch = ''; try { tuilesHTML(info, pl, hist); _ch = bandeChiffres(info, pl, hist); } catch (e) { _awkE(e); }
        return '<div class="ahp-card" style="padding:16px 16px 0;">' + _tete +
            '<div style="height:1px;background:rgba(255,255,255,0.06);margin:14px -16px 14px;"></div>' + _obj +
            (_ch ? '<div style="border-top:1px solid rgba(255,255,255,0.06);margin:14px -16px 0;">' + _ch + '</div>' : '<div style="height:12px;"></div>') +
          '</div>';
      }
      // a : compacte — même contenu, en-tête resserré
      return '<div class="ahp-card" style="padding:16px 16px 12px;">' +
          '<div style="display:flex;align-items:center;gap:12px;">' +
            '<div style="flex:1;min-width:0;">' +
              '<div class="ahp-kick">' + esc(date) + '</div>' +
              '<div style="font-family:var(--font-display);font-size:1.22em;font-weight:800;color:#f8fafc;line-height:1.15;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + _salut + '</div>' +
              (sousTitre ? '<div style="font-size:0.78em;color:#94a3b8;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sousTitre) + '</div>' : '') +
            '</div>' + _profilBtn(60, false) +
          '</div>' +
          '<div style="height:1px;background:rgba(255,255,255,0.06);margin:14px -16px 14px;"></div>' + _obj +
        '</div>';
    }
    return '<div class="ahp-card" style="padding:16px 16px 12px;">' +
        '<div style="display:flex;align-items:flex-start;gap:12px;">' +
          '<div style="flex:1;min-width:0;padding-top:2px;">' +
            '<div class="ahp-kick">' + esc(date) + '</div>' +
            '<div style="font-family:var(--font-display);font-size:clamp(0.98em,4.4vw,1.38em);font-weight:800;color:#f8fafc;line-height:1.15;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' +
              (faiteAuj ? 'Bien joué aujourd\'hui' : (window.awakFem && awakFem() ? 'Prête' : 'Prêt') + ' pour aujourd\'hui\u00a0?') + '</div>' +
            (sousTitre ? '<div style="font-size:0.8em;color:#cbd5e1;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sousTitre) + '</div>' : '') +
          '</div>' +
          '<button onclick="if(typeof showProfileSelectionModal===\'function\')showProfileSelectionModal()" aria-label="Changer de profil" data-emoji-keep="1" ' +
            'style="flex-shrink:0;width:86px;height:86px;min-height:auto;padding:0 !important;border-radius:16px;overflow:hidden;cursor:pointer;' +
            'background:#0b0e13;border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center;">' + portrait + '</button>' +
        '</div>' +
        bandeauJour(faiteAuj || (auj && auj.faite) || (ev && ev.faite) ? 'faite' : _bandC ? 'course' : (/repos/i.test(titre || '') || /Mobilit|Yoga doux/.test(bouton || '')) ? 'repos' : 'seance') +
        '<div class="ahp-kick" style="color:' + (auj && !auj.faite ? ACCENT : '#94a3b8') + ';">' + etiq + '</div>' +
        '<div style="font-family:var(--font-display);font-size:1.18em;font-weight:800;color:#f8fafc;margin-top:6px;line-height:1.2;">' + esc(titre) + '</div>' +
        (meta ? '<div class="ahp-meta">' + meta + '</div>' : '') +
        mentorHTML() +
        '<div style="margin-top:14px;">' + bouton + '</div>' +
        lienAutre() +
        rituelsHTML(info, hist) +
      '</div>';
  }

  // v1801 : bandeau illustré de l'objectif du jour (images/accueil/jour_<etat>.webp).
  // Image absente → simple dégradé, comme le séparateur d'avant. Pas chez l'enfant.
  function bandeauJour(etat) {
    // v1849 : l'image du jour passe dans la bannière du haut (diaporama) ; ici, simple séparateur
    try { setTimeout(function () { banniereDiapo(etat); }, 0); } catch (e) { _awkE(e); }
    return '<div style="height:1px;background:rgba(255,255,255,0.06);margin:14px -16px 14px;"></div>';
    var src = 'images/accueil/jour_' + etat + '.webp';
    // Séparateur tant que l'image n'est pas chargée (ou si elle manque)
    return '<div aria-hidden="true" data-bj="' + src + '" style="height:1px;background:rgba(255,255,255,0.06);margin:14px -16px 14px;">' +
      '<img src="' + src + '" alt="" style="display:none" onload="var d=this.parentNode;d.style.cssText=\'height:118px;margin:14px -16px 12px;border-top:1px solid rgba(255,255,255,0.06);background:linear-gradient(180deg,rgba(18,22,28,0) 45%,#12161c 100%),linear-gradient(90deg,rgba(18,22,28,0.35),rgba(18,22,28,0) 60%),#161c26 url(\'+d.getAttribute(\'data-bj\')+\') 70% 40%/cover no-repeat\';this.remove()"></div>';
  }

  // v1850 : bannière du haut selon l'état du jour — séance faite → image « faite »
  // (titre AWAKENED par-dessus) ; sinon l'affiche AWAKENED de départ. Pas de diaporama.
  function banniereDiapo(etat) {
    var hd = document.getElementById('appHeader'); if (!hd) return;
    var box = hd.querySelector('.awk-ban-diapo');
    var img = { faite: 'jour_faite', repos: 'jour_repos' }[etat];   // v1851 : repos → Nyra au balcon
    if (estEnfant() || !img) { if (box) box.remove(); return; }
    if (box && box.dataset.img === img) return;
    if (box) box.remove();
    box = document.createElement('div');
    box.className = 'awk-ban-diapo';
    box.dataset.img = img;
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
    box.innerHTML = '<img src="images/accueil/' + img + '.webp" alt="" style="position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:cover!important;object-position:' + (img === 'jour_faite' ? '90%' : '70%') + ' 30%;" onerror="this.parentNode.remove()">';
    var pic = hd.querySelector('picture');
    if (pic) pic.insertAdjacentElement('afterend', box); else hd.insertBefore(box, hd.firstChild);
  }

  // v1791 : le mentor choisi (programme actif) — portrait rond + semaine ; toucher ouvre son programme
  function mentorHTML() {
    try {
      if (estEnfant() || typeof getActiveCelebrity !== 'function') return '';
      var m = getActiveCelebrity(); if (!m) return '';
      var pr = typeof getCelebProgression === 'function' ? getCelebProgression(m.id) : null;
      var col = m.color || ACCENT;
      var rond = typeof window.awakMentorIco === 'function' ? window.awakMentorIco(m, 20, col) : '';
      return '<button type="button" onclick="switchTab(\'program\');window.scrollTo(0,0)" aria-label="Ton mentor : ' + esc(m.nickname) + '" ' +
          'style="display:flex;align-items:center;gap:11px;width:100%;margin-top:12px;min-height:auto;padding:8px 10px;border-radius:12px;cursor:pointer;font-family:inherit;text-align:left;' +
          'background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);color:#f8fafc;">' +
        '<span style="flex-shrink:0;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:' + col + '22;border:1.5px solid ' + col + '88;">' + rond + '</span>' +
        '<span style="flex:1;min-width:0;">' +
          '<span style="display:block;font-size:0.66em;font-weight:900;letter-spacing:1.5px;color:#94a3b8;">TON MENTOR</span>' +
          '<span style="display:block;font-size:0.92em;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(m.nickname) +
            (pr ? '<span style="color:#94a3b8;font-weight:700;"> · semaine ' + pr.week + ' sur ' + (pr.totalWeeks || 12) + '</span>' : '') + '</span>' +
        '</span>' +
        '<span style="flex-shrink:0;color:#64748b;font-size:1.2em;">›</span></button>';
    } catch (e) { _awkE(e); return ''; }
  }

  // v1570 : rituels du jour (Rituels) sur la carte du jour — avant : affichés nulle part
  function rituelsHTML(info, hist) {
    try {
      if (estEnfant() || !window.awakRituelsDuJour) return '';
      var auj = new Date(), L = window.awakRituelsDuJour(info.id, wIdx(auj));
      if (!L.length) return '';
      var cle = ymd(auj);
      return '<div style="height:1px;background:rgba(255,255,255,0.06);margin:14px -16px 12px;"></div>' +
        '<div class="ahp-kick" style="color:#93c5fd;">RITUEL DU JOUR</div>' +
        L.map(function (r) {
          var fait = (hist || []).some(function (w) { return ymd(dateSeance(w)) === cle && w.workoutData && w.workoutData._discipline === r.disciplineId; });
          return '<div style="display:flex;align-items:center;gap:10px;margin-top:8px;">' +
            '<span style="flex:1;min-width:0;font-weight:800;color:#f8fafc;font-size:0.92em;">' + esc(r.nom) + '</span>' +
            (fait ? '<span style="font-size:0.7em;font-weight:900;color:#93c5fd;">FAIT</span>'
                  : '<button onclick="if(typeof startDisciplineSession===\'function\')startDisciplineSession(\'' + esc(r.disciplineId) + '\')" style="flex-shrink:0;min-height:auto;padding:8px 13px;border-radius:10px;border:1px solid rgba(147,197,253,0.4);background:rgba(147,197,253,0.1);color:#93c5fd;font-weight:800;font-size:0.78em;cursor:pointer;">Lancer</button>') +
          '</div>';
        }).join('');
    } catch (e) { return ''; }
  }

  // ── Tuiles : progression + semaine ──
  function tuilesHTML(info, pl, hist) {
    var id = info.id, today = new Date(), debut = lundiDe(today);
    var niv = niveauJeu();
    var t1, _recup = enRecup();
    var _viseeSem = 0; try { tuileSemaine(); _viseeSem = (_semaine && _semaine.visee) || 0; } catch (e) { _awkE(e); }
    if (niv) {
      t1 = tuile('eclair', ACCENT, 'PROGRESSION', niv.dans + ' / ' + niv.pas + ' XP', barreHTML(niv.dans / niv.pas), 'Niveau ' + niv.n, 'switchTab(\'game\')');
    } else {
      var d1 = new Date(today.getFullYear(), today.getMonth(), 1), mois = 0;
      hist.forEach(function (w) { if (dateSeance(w) >= d1) mois++; });
      var visee = (_viseeSem || objectifHebdo()) * 4, sr = serie(hist);   // v1543 : même objectif que la semaine
      t1 = tuile('stats', ACCENT, 'CE MOIS-CI', mois + ' séance' + (mois > 1 ? 's' : ''), barreHTML(mois / visee),
        sr > 0 ? sr + ' jour' + (sr > 1 ? 's' : '') + ' de suite' : 'Objectif : ' + visee + ' ce mois', 'switchTab(\'history\')');
    }
    var _tS = tuileSemaine();
    var _st = accStyle();
    if (_st === 'c') return '';   // c : chiffres dans la carte du jour
    if (_st === 'b') return '<div class="ahp-card" style="padding:0;">' + bandeChiffres(info, pl, hist) + '</div>';
    return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">' + t1 + _tS + '</div>';
   function tuileSemaine() {
    // Semaine : séances faites / objectif (séances prévues, sinon objectif du profil)
    var prevues = 0, prevuesFaites = 0, faites = {}, total = 0, points = '';
    hist.forEach(function (w) { var d = dateSeance(w); if (!isNaN(d) && d >= debut) { total++; faites[ymd(d)] = true; } });
    for (var i = 0; i < 7; i++) {
      var d = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i);
      var e = seanceDu(pl, id, d), f = !!faites[ymd(d)], estAuj = ymd(d) === ymd(today);
      if (e) { prevues++; if (f) prevuesFaites++; }
      points += '<span title="' + LETTRES[i] + '" style="width:9px;height:9px;border-radius:50%;box-sizing:border-box;' +
        (f ? 'background:' + ACCENT + ';' : 'border:1.5px solid ' + (estAuj ? ACCENT : (e ? 'rgba(147,197,253,0.55)' : 'rgba(255,255,255,0.14)')) + ';') + '"></span>';
    }
    // v1399 : TOUTES les séances de la semaine comptent (avant, avec un planning,
    // une séance faite un jour non prévu ne comptait pas : « 0 / 5 » après une
    // séance). Objectif = séances prévues, sinon le rythme de l'Éveil, sinon le profil.
    var evS = null; try { evS = window.awakEveilAujourdhui ? window.awakEveilAujourdhui() : null; } catch (e) { _awkE(e); }
    var runS = null; try { runS = (!evS && window.AwakCoachRun && AwakCoachRun.aujourdhui) ? AwakCoachRun.aujourdhui() : null; } catch (e) { _awkE(e); }
    // v1400 : plan de course → ses sorties de la semaine sont l'objectif
    // v1409 : semaine hybride → toutes les séances prévues (courses + muscu), pas seulement les sorties
    var _hybS = false; try { var _plS = planning((typeof getCurrentProfileId === 'function') ? getCurrentProfileId() : null); _hybS = Object.keys(_plS.plan || {}).some(function (k) { return _plS.plan[k] && _plS.plan[k].hybride; }); } catch (e) { _awkE(e); }
    var visee2 = evS ? evS.parSemaine : ((runS && !_hybS) ? runS.total : Math.max(prevues, objectifHebdo())), fait2 = total, reste = visee2 - fait2;
    var sous = reste <= 0 ? 'Objectif atteint' : (reste === 1 ? 'Plus qu\'une pour l\'objectif' : 'Encore ' + reste + ' pour l\'objectif');
    _semaine = { fait: fait2, visee: visee2, points: points, sous: sous };   // v1410 : lu par la mission de la semaine
    var _pts = '<div style="display:flex;justify-content:space-between;margin:9px 0 2px;">' + points + '</div>';
    if (_recup) {   // v1543 : mode récupération → pas d'objectif (ni mission)
      _semaine = { fait: fait2, visee: 0, points: points, sous: 'Mode récupération', pause: true };
      return tuile('calendrier', '#60a8f0', 'CETTE SEMAINE', 'En pause', _pts, 'Mode récupération', 'switchTab(\'calendar\')');
    }
    return tuile('calendrier', '#60a8f0', 'CETTE SEMAINE', Math.min(fait2, 99) + ' / ' + visee2 + ' séance' + (visee2 > 1 ? 's' : ''),
      _pts, sous, 'switchTab(\'calendar\')');
   }
  }
  // v1991 : Accueil « bonjour sur la photo » (b, choix de Marc-André) ; window._awkAccStyle = 'avant' | 'a' | 'c' pour les autres rendus
  // v2005 : bouton « Commencer ma séance » de l'Accueil, plus net et plus engageant
  function ctaStyle() { var v = window._awkCtaStyle; return (v === 'a' || v === 'avant' || v === 'c') ? v : 'b'; }
  function ctaCss() {
    if (document.getElementById('ahpCtaCss')) return;
    var st = document.createElement('style'); st.id = 'ahpCtaCss';
    st.textContent =
      '.ahp-cta.ahp-cx{display:flex!important;align-items:center;gap:12px;text-align:left;position:relative;transition:transform .12s ease,filter .12s ease;-webkit-tap-highlight-color:transparent;}' +
      '.ahp-cta.ahp-cx:active{transform:scale(0.98);filter:brightness(0.95);}' +
      '.ahp-cx-t{flex:1;min-width:0;display:block;}' +
      '.ahp-cx-l{display:block;font-size:1.02em;font-weight:800;color:#fff;line-height:1.15;}' +
      '.ahp-cx-s{display:block;margin-top:3px;font-size:0.74em;font-weight:600;color:rgba(255,255,255,0.82);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ahp-cx-ico{flex-shrink:0;display:flex;align-items:center;justify-content:center;}' +
      // a : disque translucide + texte + chevron
      '.ahp-cx-a{padding:12px 16px 12px 12px!important;min-height:58px!important;box-shadow:0 6px 18px rgba(29,95,168,0.32)!important;}' +
      '.ahp-cx-a .ahp-cx-ico.p{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.2);}' +
      // b : pastille blanche, deux lignes, flèche
      '.ahp-cx-b{padding:12px 16px 12px 12px!important;min-height:64px!important;border-radius:16px!important;' +
        'box-shadow:0 8px 22px rgba(29,95,168,0.38),inset 0 1px 0 rgba(255,255,255,0.22)!important;}' +
      '.ahp-cx-b .ahp-cx-ico.p{width:42px;height:42px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(9,30,60,0.25);}' +
      '.ahp-cx-b .ahp-cx-ico.f{width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,0.16);}' +
      // c : barre pleine, flèche dans un bloc plus foncé à droite
      '.ahp-cx-c{padding:0 0 0 18px!important;min-height:58px!important;overflow:hidden;border-radius:14px!important;}' +
      '.ahp-cx-c .ahp-cx-ico.f{align-self:stretch;width:58px;background:rgba(9,30,60,0.28);border-left:1px solid rgba(255,255,255,0.14);}';
    document.head.appendChild(st);
  }
  function ctaRiche(bouton, titre, meta) {
    var k = ctaStyle();
    if (k === 'avant') return bouton;
    var m = /^<button class="ahp-cta" onclick="([^"]*)">([^<]+)<\/button>/.exec(bouton);
    if (!m) return bouton;
    ctaCss();
    var lbl = m[2];
    var play = function (c, t) { return '<svg width="' + t + '" height="' + t + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.4-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5z" fill="' + c + '"/></svg>'; };
    var fleche = function (t) { return '<svg width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'; };
    var chev = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    var dans;
    if (k === 'a') {
      dans = '<span class="ahp-cx-ico p">' + play('#fff', 18) + '</span><span class="ahp-cx-t"><span class="ahp-cx-l">' + lbl + '</span></span><span class="ahp-cx-ico">' + chev + '</span>';
    } else if (k === 'c') {
      dans = '<span class="ahp-cx-t"><span class="ahp-cx-l">' + lbl + '</span></span><span class="ahp-cx-ico f">' + fleche(22) + '</span>';
    } else {
      // sous-ligne : la séance + sa durée (ou l'avancement si on reprend)
      var txt = String(meta || '').replace(/<[^>]+>/g, '|').split('|').map(function (x) { return x.trim(); }).filter(Boolean);
      var dur = txt.filter(function (x) { return /\d\s*min\b|\d+ exercices?|% fait/.test(x); })[0] || '';
      var sous = [/Reprendre/.test(titre || '') ? '' : (titre || ''), dur].filter(Boolean).join(' · ');
      dans = '<span class="ahp-cx-ico p">' + play('#1d5fa8', 20) + '</span>' +
        '<span class="ahp-cx-t"><span class="ahp-cx-l">' + lbl + '</span>' + (sous ? '<span class="ahp-cx-s">' + esc(sous) + '</span>' : '') + '</span>' +
        '<span class="ahp-cx-ico f">' + fleche(16) + '</span>';
    }
    return '<button class="ahp-cta ahp-cx ahp-cx-' + k + '" onclick="' + m[1] + '" aria-label="' + lbl + '">' + dans + '</button>' + bouton.slice(m[0].length);
  }
  function accStyle() { var v = window._awkAccStyle; return (v === 'a' || v === 'avant' || v === 'c') ? v : 'b'; }
  // Trois chiffres côte à côte (niveau ou mois · semaine · série), séparés par un trait fin
  function bandeChiffres(info, pl, hist) {
    var niv = niveauJeu(), sem = _semaine || {}, sr = serie(hist), today = new Date();
    function col(lbl, val, milieu, sous, action) {
      return '<button class="ahp-kpi" onclick="' + action + '">' +
          '<span class="ahp-kick" style="display:block;font-size:0.62em;">' + lbl + '</span>' +
          '<span class="ahp-kpi-v">' + val + '</span>' + (milieu || '') +
          '<span class="ahp-kpi-s">' + esc(sous) + '</span>' +
        '</button>';
    }
    var c1;
    if (niv) c1 = col('NIVEAU', String(niv.n), barreHTML(niv.dans / niv.pas).replace('margin:9px 0 2px', 'margin:7px 0 0'), niv.dans + ' / ' + niv.pas + ' XP', 'switchTab(\'game\')');
    else {
      var d1 = new Date(today.getFullYear(), today.getMonth(), 1), mois = 0;
      hist.forEach(function (w) { if (dateSeance(w) >= d1) mois++; });
      c1 = col('CE MOIS-CI', String(mois), barreHTML(mois / Math.max(1, (sem.visee || objectifHebdo()) * 4)).replace('margin:9px 0 2px', 'margin:7px 0 0'), 'séance' + (mois > 1 ? 's' : ''), 'switchTab(\'history\')');
    }
    var pts = '<span style="display:flex;justify-content:space-between;margin:9px 0 0;">' + (sem.points || '').replace(/width:9px;height:9px/g, 'width:7px;height:7px') + '</span>';
    var c2 = col('SEMAINE', sem.pause ? 'Pause' : (Math.min(sem.fait || 0, 99) + '<span class="ahp-kpi-u"> / ' + (sem.visee || 0) + '</span>'), pts, sem.pause ? 'Récupération' : ((sem.visee && sem.fait >= sem.visee) ? 'Objectif atteint' : 'séances'), 'switchTab(\'calendar\')');
    var c3 = col('SÉRIE', String(sr), '<span style="display:block;height:6px;margin:7px 0 0;"></span>', sr > 1 ? 'jours de suite' : 'jour de suite', 'switchTab(\'history\')');
    return '<div class="ahp-kpis">' + c1 + c2 + c3 + '</div>';
  }
  // b : le bonjour s'écrit sur la photo du haut (date, titre, nom · niveau, portrait)
  function salutBanniere(html) {
    var hd = document.getElementById('appHeader'); if (!hd) return;
    var el = hd.querySelector('.awk-ban-salut');
    if (!html) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.className = 'awk-ban-salut'; hd.appendChild(el); }
    el.innerHTML = html;
  }
  function barreHTML(r) {
    var pct = Math.max(0, Math.min(100, Math.round((r || 0) * 100)));
    return '<div style="height:6px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;margin:9px 0 2px;">' +
      '<div style="height:100%;width:' + pct + '%;background:' + ACCENT + ';border-radius:99px;"></div></div>';
  }
  function tuile(icone, couleur, lbl, valeur, milieu, sous, action) {
    return '<button class="ahp-tile" onclick="' + action + '">' +
        '<span style="display:flex;">' + ico(icone, 18, couleur) + '</span>' +
        '<span class="ahp-kick" style="display:block;margin-top:9px;">' + lbl + '</span>' +
        '<span style="display:block;font-family:var(--font-display);font-size:1.02em;font-weight:800;color:#f8fafc;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + valeur + '</span>' +
        milieu +
        '<span style="display:block;font-size:0.7em;color:#a3b1c2;margin-top:5px;">' + esc(sous) + '</span>' +
      '</button>';
  }

  // ── Carte quête (mode jeu) ou muscles à prévoir ──
  function queteHTML(info, hist) {
    if (jeuActif() && typeof window.rpgGetDailyQuests === 'function') {
      var q = [];
      try { q = window.rpgGetDailyQuests() || []; } catch (e) { _awkE(e); }
      if (q.length) {
        var a = q.filter(function (x) { return !x.done; })[0];
        var reste = q._timeLeft || '';
        var texte = a
          ? esc(a.name) + ' <span style="color:#94a3b8;">(' + (a.progress || 0) + ' / ' + a.target + ')</span>'
          : 'Les quêtes du jour sont accomplies. De nouvelles arrivent demain.';
        var detail = a ? '+' + (a.xpReward || 0) + ' XP' + (reste ? ' · ' + esc(reste) : '') : (q.length + ' / ' + q.length + ' terminées');
        return '<button class="ahp-card ahp-quest" onclick="switchTab(\'game\')">' +
            '<span style="display:flex;align-items:center;gap:9px;">' + ico('bouclier', 19, '#60a8f0') +
              '<span style="font-size:0.95em;font-weight:800;color:#f8fafc;">' + (a ? 'Une quête à accomplir' : 'Quêtes du jour accomplies') + '</span></span>' +
            '<span style="display:block;font-size:0.82em;color:#e2e8f0;margin-top:8px;line-height:1.45;">' + texte + '</span>' +
            '<span style="display:block;font-size:0.72em;color:#94a3b8;margin-top:5px;">' + detail + '</span>' +
          '</button>';
      }
    }
    // Hors jeu : les grands muscles pas encore travaillés depuis lundi
    // v1407 : pas pour un enfant (liste de muscles d'adulte : biceps, triceps…)
    try { if (window.AwakYouth && AwakYouth.isChild && AwakYouth.isChild()) return ''; } catch (e) { _awkE(e); }
    var debut = lundiDe(new Date()), compte = {};
    hist.forEach(function (w) {
      if (dateSeance(w) < debut) return;
      try {
        if (typeof accumulateWeightedMuscles === 'function') accumulateWeightedMuscles(w, compte);
        else (w.musclesWorked || w.muscles || []).forEach(function (m) { compte[m] = (compte[m] || 0) + 1; });
      } catch (e) { _awkE(e); }
    });
    var aPrevoir = MUSCLES_CLES.filter(function (m) { return !compte[m]; });
    if (!aPrevoir.length || aPrevoir.length === MUSCLES_CLES.length) return '';
    return '<div class="ahp-card ahp-quest" style="cursor:default;">' +
        '<span style="display:flex;align-items:center;gap:9px;">' + ico('cible', 19, '#60a8f0') +
          '<span style="font-size:0.95em;font-weight:800;color:#f8fafc;">À prévoir cette semaine</span></span>' +
        '<span style="display:block;font-size:0.82em;color:#e2e8f0;margin-top:8px;line-height:1.45;">Pas encore travaillés : ' +
          esc(aPrevoir.slice(0, 5).join(', ')) + (aPrevoir.length > 5 ? '…' : '') + '</span>' +
      '</div>';
  }

  // ── « Ou choisir une autre activité » ──
  // Ouvre la discipline calme préférée (yoga par défaut) dans Programme › Sports
  window.awakOuvrirCalme = function (disc) {
    var up = {}; try { up = (typeof getUserProfile === 'function' ? getUserProfile() : {}) || {}; } catch (e) { _awkE(e); }
    var a = up.aime || [];
    disc = disc || (a.indexOf('yoga') >= 0 ? 'yoga' : (a.indexOf('pilates') >= 0 ? 'pilates' : 'yoga'));
    try {
      try { localStorage.setItem('awakSelectedDiscipline', disc); } catch (e) { _awkE(e); }
      if (typeof window.setProgramTabView === 'function') window.setProgramTabView('discipline');
      if (typeof window.switchTab === 'function') window.switchTab('program');
      if (typeof window.selectDisciplineCard === 'function') window.selectDisciplineCard(disc);
    } catch (e) { _awkE(e); }
  };
  window.awakAutreActivite = function () {
    var vieux = document.getElementById('awakAutreModal'); if (vieux) vieux.remove();
    var ov = document.createElement('div');
    ov.id = 'awakAutreModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:12000;background:rgba(0,0,0,0.75);display:flex;align-items:flex-end;justify-content:center;';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    var f = 'document.getElementById(\'awakAutreModal\').remove();';
    var L = [
      ['halter', ACCENT, 'Séance libre', 'Compose-la, ou laisse le Système choisir', f + 'switchTab(\'workouts\');window.scrollTo(0,0)'],
      ['liste', '#93c5fd', 'Mes routines', 'Tes séances enregistrées', f + 'switchTab(\'routines\')'],
      ['course', '#93c5fd', 'Course, marche ou vélo', 'Sortie au GPS ou sur tapis', f + 'switchTab(\'course\')'],
      ['soleil', '#fbbf24', 'Réveil du corps', 'Mobilité douce, sans matériel', f + 'if(typeof showMorningRoutineModal===\'function\')showMorningRoutineModal()'],
      // v1400 : yoga, pilates, sérénité (avant : rangés dans Séance › Programme › Sports)
      ['repos', '#60a8f0', 'Yoga, pilates, sérénité', 'Postures, respiration, cours de 5 à 45 min', f + 'awakOuvrirCalme()'],
      // v1403 : les sports (boxe en tête) — avant : seulement dans Séance › Programme › Sports
      ['cible', '#f87171', 'Boxe, calisthénie, HIIT', 'Séances en rounds, guide pour débuter', f + 'awakOuvrirCalme(\'' + (function () { try { var a = ((typeof getUserProfile === 'function' ? getUserProfile() : {}) || {}).aime || []; return a.indexOf('boxe') >= 0 || a.indexOf('hiit') < 0 ? 'boxe' : 'hiit'; } catch (e) { return 'boxe'; } })() + '\')'],
      ['calendrier', '#60a8f0', 'Planifier ma semaine', 'Choisir quoi faire chaque jour', f + 'if(typeof openManualPlanEditor===\'function\')openManualPlanEditor();else switchTab(\'calendar\')']
    ].map(function (x) {
      return '<button class="ahp-row" onclick="' + x[4] + '">' +
          '<span class="ahp-ic">' + ico(x[0], 18, x[1]) + '</span>' +
          '<span style="flex:1;min-width:0;"><span style="display:block;font-size:0.9em;font-weight:700;color:#f1f5f9;">' + x[2] + '</span>' +
          '<span style="display:block;font-size:0.76em;color:#a3b1c2;margin-top:2px;">' + x[3] + '</span></span>' +
          '<span style="color:#7c8aa0;font-size:1.2em;">›</span></button>';
    }).join('');
    ov.innerHTML = '<div style="width:100%;max-width:480px;background:#12161c;border:1px solid rgba(255,255,255,0.08);border-radius:18px 18px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px);box-sizing:border-box;">' +
        '<div style="width:40px;height:4px;background:rgba(255,255,255,0.12);border-radius:99px;margin:0 auto 12px;"></div>' +
        '<div style="font-size:1.02em;font-weight:800;color:#f1f5f9;margin-bottom:6px;">Une autre activité</div>' + L + '</div>';
    document.body.appendChild(ov);
  };

  // ═══ MONTAGE ═══════════════════════════════════════════════════════
  // Conteneurs conditionnels conservés (déplacés dans la nouvelle page).
  var AVANT = ['resumeSessionCard', 'recoveryBannerContainer', 'familyNudgeInbox', 'youthSafetyBanner'];
  var APRES = ['eveilJourneyCard', 'badgesEnfantCard', 'activeCelebBanner', 'activePlanContainer',
               'groupWorkoutBtnContainer', 'homeRpgCard', 'fatigueAlertCard',
               'sexFocusCard', 'cycleCard', 'strengthCard'];   // v1542 : avant, seules sous les raccourcis

  function monter() {
    var tab = document.getElementById('homeTab');
    if (!tab) return null;
    var root = document.getElementById('ahpRoot');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'ahpRoot';
    root.innerHTML =
      '<div id="ahpEntete"></div>' +
      '<div id="ahpAvant"></div>' +
      '<div id="ahpAujourdhui"></div>' +
      '<div id="ahpSemaine"></div>' +
      '<div id="ahpApres"></div>' +
      '<div id="ahpRaccourcis"></div>';
    tab.insertBefore(root, tab.firstChild);
    function deplacer(ids, hoteId) {
      var hote = document.getElementById(hoteId);
      ids.forEach(function (i) {
        var el = document.getElementById(i);
        if (el && hote) { el.style.marginTop = '0'; hote.appendChild(el); }
      });
    }
    deplacer(AVANT, 'ahpAvant');
    deplacer(APRES, 'ahpApres');
    // Les deux zones partagent la règle « vide = invisible »
    ['ahpAvant', 'ahpApres'].forEach(function (i) { document.getElementById(i).setAttribute('data-ahp-extras', '1'); });
    return root;
  }

  function render() {
    try {
      styles();
      var root = monter();
      if (!root) return;
      // v1687 : accueil ENFANT épuré — sa séance, ses étoiles, ses badges, les messages
      // de la famille et la reprise de séance. Le reste (tuiles de stats, raccourcis
      // d'adulte, séance à plusieurs, avertissement pour les parents…) est masqué.
      try {
        document.body.classList.toggle('awk-accueil-enfant', estEnfant());
        if (window.AwakEtoiles && AwakEtoiles.majNav) AwakEtoiles.majNav();   // v1688
        if (window.AwakRecomp && !estEnfant()) setTimeout(AwakRecomp.annoncer, 1400);   // v1696 : objectif atteint / offert
        if (!document.getElementById('awkAccueilEnfantCSS')) {
          var st = document.createElement('style'); st.id = 'awkAccueilEnfantCSS';
          st.textContent = 'body.awk-accueil-enfant #ahpAujourdhui,body.awk-accueil-enfant #ahpRaccourcis,'
            + ['youthSafetyBanner', 'groupWorkoutBtnContainer', 'activePlanContainer', 'homeRpgCard', 'fatigueAlertCard', 'sexFocusCard', 'cycleCard', 'strengthCard', 'eveilJourneyCard', 'recoveryBannerContainer']
                .map(function (i) { return 'body.awk-accueil-enfant #' + i; }).join(',')
            + '{display:none !important;}';
          document.head.appendChild(st);
        }
      } catch (e) { _awkE(e); }
      try { ['a', 'b', 'c'].forEach(function (k) { document.body.classList.toggle('awk-acc-' + k, accStyle() === k && !estEnfant()); }); if (accStyle() !== 'b' || estEnfant()) salutBanniere(''); } catch (e) { _awkE(e); }
      var info = profilActif();
      var pl = planning(info.id);
      var hist = historique(info.id);
      // v1318 : carte héros · tuiles · quête
      document.getElementById('ahpEntete').innerHTML = heroHTML(info, pl, hist);
      // v1543 : séance en cours → la carte du jour porte « Reprendre », pas de carte en double
      try { var _rc = document.getElementById('resumeSessionCard'); if (_rc) _rc.style.display = seanceEnCours() ? 'none' : ''; } catch (e) { _awkE(e); }
      document.getElementById('ahpAujourdhui').innerHTML = tuilesHTML(info, pl, hist);
      document.getElementById('ahpSemaine').innerHTML = queteHTML(info, hist);
      // v1683 : étoiles de l'enfant (récompenses)
      try { if (window.AwakEtoiles) document.getElementById('ahpSemaine').insertAdjacentHTML('afterbegin', estEnfant() ? AwakEtoiles.carteEnfant() : (AwakEtoiles.carteEnfant() || AwakEtoiles.bandeauParent())); } catch (e) { _awkE(e); }
      try { if (!estEnfant() && window.AwakRecomp) document.getElementById('ahpSemaine').insertAdjacentHTML('afterbegin', AwakRecomp.bandeauAccueil()); } catch (e) { _awkE(e); }   // v1696 : conjoint à qui offrir   // v1685 : + demandes pour le parent, + ado qui a encore des étoiles
      document.getElementById('ahpRaccourcis').innerHTML = raccourcisHTML();
      // v1544 : Carte du Système du jour gardée pour l'accueil si une séance l'a retardée
      try { if (jeuActif() && typeof window.awakShowSystemCard === 'function' && !seanceEnCours()) setTimeout(function () { try { window.awakShowSystemCard(); } catch (e) { _awkE(e); } }, 1800); } catch (e) { _awkE(e); }
      // v1410 : bilan des 4 semaines (une fois par cycle de 28 jours)
      try { if (window.AwakBilan4) AwakBilan4.monter(document.getElementById('ahpAvant')); } catch (e) { _awkE(e); }
    } catch (e) { try { console.warn('AwakHomePro', e); } catch (x) { _awkE(x); } }
  }

  var _semaine = null;
  // v1410 : séances faites / objectif de la semaine (même calcul que la tuile « Cette semaine »)
  function semaine() {
    try { var info = profilActif(); tuilesHTML(info, planning(info.id), historique(info.id)); } catch (e) { _awkE(e); }
    return _semaine;
  }
  // v1413 : « demain : Haut du corps » — pour le Prochain objectif de l'écran de fin
  function prochaineTexte() {
    try {
      var info = profilActif(), pr = prochaine(planning(info.id), info.id);
      if (!pr) return '';
      var quand = pr.k === 1 ? 'demain' : JOURS_LONG[wIdx(pr.d)].toLowerCase();
      var quoi = (pr.e.s && (pr.e.s.label || (pr.e.s.muscles || []).slice(0, 2).join(' · '))) || '';
      return quand + (quoi ? ' : ' + quoi : '');
    } catch (e) { return ''; }
  }
  window.AwakHomePro = { render: render, semaine: semaine, prochaineTexte: prochaineTexte };

  function init() { render(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 0);
})();
