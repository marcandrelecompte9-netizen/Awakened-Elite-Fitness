/* ═══════════════════════════════════════════════════════════════════
   RÉSEAU FAMILIAL — relations typées entre les profils d'un appareil
   ───────────────────────────────────────────────────────────────────
   Remplace l'ancien « duo » (une seule paire) par un vrai réseau : chaque
   profil peut être lié à plusieurs autres, avec un TYPE de relation
   (couple, parent, enfant, frère/sœur, autre).
   Les liens parent/enfant sont DIRECTIONNELS (A parent de B ⇔ B enfant de A) ;
   couple / frère-sœur / autre sont symétriques.
   100 % local, clé GLOBALE partagée (hors GAME_KEYS).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // Rend un avatar : les avatars modernes sont des clés « av:… » qui doivent
  // passer par renderAvatar() pour devenir un SVG. Sans ça, la clé s'affichait
  // en texte brut (« av:… ») devant le nom. Défini en tête du module pour être
  // visible par TOUTES les fonctions (leçon v623).
  function _av(a, size) {
    size = size || 26;
    try {
      if (typeof window.renderAvatar === 'function') return window.renderAvatar(a, size);
    } catch (e) { _awkE(e); }
    return '<span style="font-size:' + Math.round(size * 0.62) + 'px;">' +
           String(a == null ? '\u{1F464}' : a).replace(/[&<>"]/g, function (c) {
             return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }) + '</span>';
  }

  function _ic(n, t, c) { return (window.AwakIcon && window.AwakIcon.get(n, t || 16, c || 'currentColor')) || ''; }

  var LINKS_KEY = 'awakFamilyLinks';   // GLOBALE : partagée entre tous les profils.
  var NUDGE_KEY = 'awakFamilyNudges';  // GLOBALE : boîte de réception des encouragements.

  // Types de relation. « directed:true » = le sens compte (parent→enfant).
  var REL_TYPES = {
    // `vue` (v1219) : ce que le MEMBRE est pour moi. « Parent de » / « Enfant de »
    // étaient lus à l'envers (« Léo — Enfant de » voulait dire « je suis enfant
    // de Léo ») : incompréhensible, surtout pour un enfant.
    couple:  { label: 'En couple',    vue: 'Mon amoureux·se', ico: 'coeur',    emoji: '💞', directed: false, inverse: 'couple'  },
    parent:  { label: 'Parent de',    vue: 'Mon enfant',      ico: 'personne', emoji: '👪', directed: true,  inverse: 'enfant'  },
    enfant:  { label: 'Enfant de',    vue: 'Mon parent',      ico: 'maison',   emoji: '🧒', directed: true,  inverse: 'parent'  },
    sibling: { label: 'Frère / Sœur', vue: 'Frère ou sœur',   ico: 'groupe',   emoji: '🧑‍🤝‍🧑', directed: false, inverse: 'sibling' },
    autre:   { label: 'Autre',        vue: 'Un proche',       ico: 'lien',     emoji: '🔗', directed: false, inverse: 'autre'   }
  };

  // Types proposés à l'utilisateur au moment de créer un lien (enfant est
  // l'inverse de parent, on ne le propose donc pas séparément).
  var OFFERABLE = ['couple', 'parent', 'enfant', 'sibling', 'autre'];

  // ── Persistance ────────────────────────────────────────────────────
  function loadLinks() {
    try {
      var raw = localStorage.getItem(LINKS_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveLinks(arr) {
    try { localStorage.setItem(LINKS_KEY, JSON.stringify(arr || [])); return true; }
    catch (e) { return false; }
  }

  // ── Profils ────────────────────────────────────────────────────────
  function allProfiles() {
    try { if (typeof window.getAllProfiles === 'function') return window.getAllProfiles() || []; } catch (e) { _awkE(e); }
    return [];
  }
  function currentId() {
    try { if (typeof window.getCurrentProfileId === 'function') return window.getCurrentProfileId(); } catch (e) { _awkE(e); }
    try { return localStorage.getItem('currentProfileId'); } catch (e) { _awkE(e); }
    return null;
  }
  function meta(id) {
    var all = allProfiles();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) {
      return { id: id, name: all[i].name || 'Membre', avatar: all[i].avatar || '🙂' };
    }
    return { id: id, name: 'Membre', avatar: '🙂' };
  }

  // Un lien est stocké sous forme normalisée { from, to, type } où `type` est
  // TOUJOURS du point de vue de `from` → `to`. On stocke le sens canonique :
  // pour parent/enfant on enregistre en 'parent' (from = le parent).
  function _normalize(fromId, toId, type) {
    if (type === 'enfant') return { from: toId, to: fromId, type: 'parent' };
    return { from: fromId, to: toId, type: type };
  }

  // Existe-t-il déjà un lien (quel qu'en soit le sens) entre a et b ?
  function _findLinkIndex(links, a, b) {
    for (var i = 0; i < links.length; i++) {
      var l = links[i];
      if ((l.from === a && l.to === b) || (l.from === b && l.to === a)) return i;
    }
    return -1;
  }

  // ── API relations ──────────────────────────────────────────────────

  // Crée / met à jour un lien entre le profil ACTIF et `otherId`.
  function setRelation(otherId, type) {
    var me = currentId();
    if (!me || !otherId || me === otherId) return false;
    if (!REL_TYPES[type]) return false;
    var links = loadLinks();
    var norm = _normalize(me, otherId, type);
    var idx = _findLinkIndex(links, me, otherId);
    if (idx >= 0) links[idx] = norm;      // remplace le lien existant
    else links.push(norm);
    return saveLinks(links);
  }

  function removeRelation(otherId) {
    var me = currentId();
    if (!me || !otherId) return false;
    var links = loadLinks();
    var idx = _findLinkIndex(links, me, otherId);
    if (idx < 0) return false;
    links.splice(idx, 1);
    return saveLinks(links);
  }

  // Quelle relation le profil `viewerId` a-t-il avec `otherId` ?
  // Renvoie { type, label, emoji } DU POINT DE VUE de viewer, ou null.
  function relationOf(viewerId, otherId) {
    var links = loadLinks();
    for (var i = 0; i < links.length; i++) {
      var l = links[i];
      if (l.from === viewerId && l.to === otherId) {
        var t = REL_TYPES[l.type] || REL_TYPES.autre;
        return { type: l.type, label: t.vue || t.label, vue: t.vue, ico: t.ico, emoji: '' };
      }
      if (l.to === viewerId && l.from === otherId) {
        // sens inverse : traduire (parent → enfant, etc.)
        var base = REL_TYPES[l.type] || REL_TYPES.autre;
        var invKey = base.inverse;
        var inv = REL_TYPES[invKey] || base;
        return { type: invKey, label: inv.vue || inv.label, vue: inv.vue, ico: inv.ico, emoji: '' };
      }
    }
    return null;
  }

  // Membres liés au profil actif (lien précisé), avec la relation traduite pour lui.
  function linkedRelations() {
    var me = currentId();
    if (!me) return [];
    var links = loadLinks();
    var out = [];
    links.forEach(function (l) {
      var other = null;
      if (l.from === me) other = l.to;
      else if (l.to === me) other = l.from;
      if (!other) return;
      var rel = relationOf(me, other);
      if (rel) out.push({ member: meta(other), relation: rel });
    });
    return out;
  }
  // v1295 : TOUS les profils de l'appareil font partie de la famille. Avant, il
  // fallait « lier » chaque profil un par un (étape que personne ne devinait) :
  // un parent qui venait de créer le profil de son enfant voyait « Ton étoile est
  // seule ». Le lien (parent, couple…) devient une étiquette facultative.
  var REL_FAMILLE = { type: 'famille', label: 'Ma famille', vue: 'Ma famille', ico: 'groupe', emoji: '', implicite: true };
  function myRelations() {
    var me = currentId();
    if (!me) return [];
    var out = linkedRelations();
    var vus = {};
    out.forEach(function (r) { vus[r.member.id] = true; });
    allProfiles().forEach(function (p) {
      if (!p || p.id === me || vus[p.id]) return;
      out.push({ member: meta(p.id), relation: REL_FAMILLE });
    });
    return out;
  }

  // Profils encore liables au profil actif (pas soi, pas déjà lié).
  function linkableProfiles() {
    var me = currentId();
    var links = loadLinks();
    return allProfiles().filter(function (p) {
      if (p.id === me) return false;
      return _findLinkIndex(links, me, p.id) < 0;
    });
  }

  // Nettoyage : retirer les liens vers des profils supprimés.
  function pruneOrphans() {
    var ids = {};
    allProfiles().forEach(function (p) { ids[p.id] = true; });
    var links = loadLinks();
    var kept = links.filter(function (l) { return ids[l.from] && ids[l.to]; });
    if (kept.length !== links.length) saveLinks(kept);
    return kept;
  }

  // ── Rappels d'inactivité ───────────────────────────────────────────
  // Pour chaque membre lié, depuis combien de jours ne s'est-il pas entraîné ?
  // On lit son historique (profile_<id>_workoutHistory) — accessible car les
  // données de profil vivent toutes dans le même localStorage.
  function _lastWorkoutTs(profileId) {
    try {
      var raw = localStorage.getItem('profile_' + profileId + '_workoutHistory');
      if (!raw) {
        var cur = currentId();
        if (profileId === cur) raw = localStorage.getItem('workoutHistory');
      }
      if (!raw) return null;
      // ⚠️ JSON.parse non protégé : un historique corrompu faisait planter
      //    tout le rendu de l'onglet Famille, pas seulement ce membre.
      var hist;
      try { hist = JSON.parse(raw); } catch (e) { return null; }
      if (!Array.isArray(hist) || !hist.length) return null;
      var newest = 0;
      hist.forEach(function (e) {
        var t = e && e.date ? Date.parse(e.date) : (e && e.id ? e.id : 0);
        if (t && t > newest) newest = t;
      });
      return newest || null;
    } catch (e) { return null; }
  }

  function _daysSince(ts) {
    if (!ts) return null;
    return Math.floor((Date.now() - ts) / (24 * 3600 * 1000));
  }

  // Statut d'un membre : { level:'active'|'slipping'|'inactive'|'never', days }
  function memberStatus(profileId) {
    var ts = _lastWorkoutTs(profileId);
    if (!ts) return { level: 'never', days: null };
    var d = _daysSince(ts);
    if (d <= 3) return { level: 'active', days: d };
    if (d <= 6) return { level: 'slipping', days: d };
    return { level: 'inactive', days: d };
  }


  // 📊 Stats hebdo d'un membre : séances, jours actifs, niveau.
  // Trois chiffres suffisent à donner une identité à chacun — sans transformer
  // la carte en tableau de bord ni créer de classement entre membres.
  function memberWeekStats(profileId) {
    var debut = Date.now() - 7 * 24 * 60 * 60 * 1000;
    var seances = 0, jours = {};
    try {
      // ⚠️ Clé réelle : « profile_<id>_workoutHistory » (voir _lastWorkoutTs).
      // Le profil ACTIF stocke, lui, sous « workoutHistory ».
      var raw = localStorage.getItem('profile_' + profileId + '_workoutHistory');
      if (!raw && profileId === currentId()) raw = localStorage.getItem('workoutHistory');
      (JSON.parse(raw || '[]') || []).forEach(function (w) {
        var t = w && w.date ? Date.parse(w.date) : (w && w.id ? w.id : 0);
        if (t >= debut) { seances++; jours[new Date(t).toDateString()] = true; }
      });
    } catch (e) { _awkE(e); }
    return { seances: seances, joursActifs: Object.keys(jours).length };
  }


  // ══════════════════════════════════════════════════════════════════



  // ══════════════════════════════════════════════════════════════



  // 🧹 FERMETURE GLOBALE DES MODALES FAMILLE
  // ⚠️ Chaque modale ne retirait QUE la sienne (`getElementById(monId).remove()`).
  // Depuis que la Constellation ouvre plusieurs écrans (menu d'étoile → jeux,
  // défis, objectif…), on pouvait en empiler deux : la nouvelle s'affichait
  // SOUS l'ancienne, et il fallait fermer la première à la main.
  // Toute modale famille appelle désormais ceci avant de s'ouvrir.
  var AWAK_FAM_MODALES = [
    'awakFamBadges', 'awakFamilyManage', 'awakFamilyFeed', 'awakConstMenu',
    'awakFamilyModal', 'awakNudgeModal', 'awakInboxModal',
    'awakChallengeModal', 'awakCoopModal', 'awakGoalModal',
    'awakGamesPicker', 'awakGamesFamilyPicker', 'awakLocPicker'
  ];
  window.AwakFamCloseAll = function (sauf) {
    AWAK_FAM_MODALES.forEach(function (id) {
      if (id === sauf) return;
      var e = document.getElementById(id);
      if (e) e.remove();
    });
  };

  // ✦ CENTRE « ENSEMBLE »
  // Regroupe les TROIS choses qui se font à plusieurs : l'objectif commun,
  // le défi d'équipe (coopératif) et le duel contre un membre.
  // ⚠️ Elles vivaient à trois endroits différents — bouton du pied, menu de
  //    l'étoile centrale, et carte de l'onglet — au point qu'objectif et défi
  //    d'équipe semblaient faire doublon sans qu'on sache lequel ouvrir.
  window.AwakEnsembleOpen = function () {
    var old = document.getElementById('awakEnsembleModal');
    if (old) old.remove();

    // État de chaque brique (null si rien en cours)
    var goal = null, coop = null;
    try { if (window.AwakFamilyGoal && window.AwakFamilyGoal.status) goal = window.AwakFamilyGoal.status(); } catch (e) { _awkE(e); }
    try { if (window.AwakFamilyChallenge && window.AwakFamilyChallenge.coopStatus) coop = window.AwakFamilyChallenge.coopStatus(); } catch (e) { _awkE(e); }

    function bloc(couleur, surtitre, titre, desc, etat, action, libelle) {
      return '<div style="background:rgba(255,255,255,0.025);border:1px solid ' + couleur + '33;'
        + 'border-left:3px solid ' + couleur + ';border-radius:14px;padding:14px 15px;margin-bottom:10px;">'
        + '<div style="font-size:0.54em;letter-spacing:2px;color:' + couleur + ';font-weight:900;">' + surtitre + '</div>'
        + '<div style="font-size:0.96em;font-weight:900;color:#fff;margin:3px 0 5px;">' + titre + '</div>'
        + '<div style="font-size:0.76em;color:#94a3b8;line-height:1.45;margin-bottom:' + (etat ? '9px' : '11px') + ';">' + desc + '</div>'
        + (etat || '')
        + '<button onclick="' + action + '" style="width:100%;padding:11px;border:none;border-radius:11px;'
        +   'cursor:pointer;background:' + couleur + ';color:#0b0b10;font-weight:900;font-size:0.82em;'
        +   'font-family:inherit;">' + libelle + '</button>'
        + '</div>';
    }

    function barre(pct, couleur) {
      var p = Math.max(0, Math.min(100, pct || 0));
      return '<div style="height:8px;background:rgba(255,255,255,0.07);border-radius:5px;overflow:hidden;margin-bottom:10px;">'
        + '<div style="height:100%;width:' + p + '%;background:' + couleur + ';border-radius:5px;"></div></div>';
    }

    var html = '';

    // 1. Objectif commun
    html += bloc('#f472b6', 'OBJECTIF COMMUN',
      goal && goal.def ? ((goal.def.emoji || '') + ' ' + esc(_dispLabelSafe(goal))) : 'Aucun objectif en cours',
      goal && goal.def
        ? 'Chaque séance de chacun fait avancer le compteur.'
        : 'Un but pour toute la famille, sur 1 ou 2 semaines (ex. 20 séances à nous tous). Chaque séance compte.',
      goal && goal.def ? barre(goal.pct, '#f472b6') : '',
      'document.getElementById(\'awakEnsembleModal\').remove();AwakFamilyGoalOpen()',
      goal && goal.def ? 'Voir l\'objectif' : 'Créer un objectif commun');

    // 2. Défi d'équipe (coopératif)
    html += bloc('#60a8f0', 'DÉFI D\'ÉQUIPE',
      coop ? esc((coop.def && coop.def.label) || 'En cours') : 'Aucun défi d\'équipe',
      coop
        ? coop.total + ' / ' + coop.cible + ' — vous jouez CONTRE l\'objectif, pas l\'un contre l\'autre.'
        : 'Une semaine pour réussir ensemble : on additionne nos séances ou nos minutes.',
      coop ? barre(coop.pct, '#60a8f0') : '',
      'document.getElementById(\'awakEnsembleModal\').remove();AwakCoopOpen()',
      coop ? 'Voir le défi d\'équipe' : 'Lancer un défi d\'équipe');

    // 3. Duel — compétitif : jamais proposé à un profil enfant (comme le menu d'étoile)
    var _enfD = false;
    try { _enfD = !!(window.AwakYouth && window.AwakYouth.isChild && window.AwakYouth.isChild()); } catch (e) { _awkE(e); }
    // v1256 : pour un enfant, un défi d'assiduité (le plus de jours actifs).
    if (!_enfD) html += bloc('#a78bfa', 'DUEL',
      'Défier un membre',
      'Toi contre un membre de la famille : celui qui en fait le plus cette semaine gagne.',
      '',
      'document.getElementById(\'awakEnsembleModal\').remove();AwakFamilyChallengeOpen()',
      'Défier un membre');
    else html += bloc('#a78bfa', 'DÉFI',
      'Défier un membre',
      'Qui bougera le plus de jours cette semaine ? Ce qui compte, c\'est de bouger souvent.',
      '',
      'document.getElementById(\'awakEnsembleModal\').remove();AwakFamilyChallengeOpen()',
      'Lancer un défi');

    var ov = document.createElement('div');
    ov.id = 'awakEnsembleModal';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.9);backdrop-filter:blur(9px);'
      + 'z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px;';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    ov.innerHTML = '<div style="background:linear-gradient(160deg,#141021,#0d0d12);border:1px solid rgba(236,72,153,0.28);'
      + 'border-radius:20px;max-width:440px;width:100%;max-height:88vh;display:flex;flex-direction:column;'
      + 'box-shadow:0 8px 40px rgba(0,0,0,0.6);overflow:hidden;">'
      + '<div style="padding:15px 18px 12px;flex-shrink:0;border-bottom:1px solid rgba(236,72,153,0.18);'
      +   'display:flex;align-items:center;gap:10px;">'
      +   '<div style="min-width:0;flex:1;">'
      +     '<div style="font-size:0.56em;letter-spacing:2.5px;color:#ec4899;font-weight:900;">EN FAMILLE</div>'
      +     '<div style="font-size:1em;font-weight:900;color:#fff;">Défis & objectifs</div>'
      +   '</div>'
      +   '<button onclick="document.getElementById(\'awakEnsembleModal\').remove()" '
      +     'style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:#94a3b8;'
      +     'border-radius:10px;width:32px;height:32px;min-height:auto;font-size:1.05em;font-weight:800;'
      +     'cursor:pointer;flex-shrink:0;line-height:1;">×</button>'
      + '</div>'
      + '<div style="flex:1;overflow-y:auto;padding:14px 16px 18px;-webkit-overflow-scrolling:touch;">' + html + '</div>'
      + '</div>';
    document.body.appendChild(ov);
  };

  // Libellé lisible de l'objectif, sans dépendre des internes de family-goal.
  function _dispLabelSafe(st) {
    try {
      if (st && st.def && st.def.label) return st.def.label;
      if (st && st.type) return st.type;
    } catch (e) { _awkE(e); }
    return 'Objectif';
  }

  // 🏅 BADGES FAMILLE
  // --------------------------------------------------------------
  // Les défis ne laissaient AUCUNE trace une fois terminés : le tableau
  // awakFamilyChallenges ne garde que les défis en cours. On enregistre donc
  // les victoires à part, dans un compteur cumulatif — sans quoi un badge
  // « 5 défis gagnés » serait impossible à calculer.
  // ══════════════════════════════════════════════════════════════
  var FAM_BADGES = [
    { id: 'premier_duel', emoji: '⚔️', nom: 'Premier duel',
      desc: 'Gagner un défi',            seuil: 1,  cle: 'defisGagnes' },
    { id: 'duelliste',    emoji: '🏆', nom: 'Duelliste',
      desc: 'Gagner 5 défis',            seuil: 5,  cle: 'defisGagnes' },
    { id: 'champion',     emoji: '👑', nom: 'Champion de famille',
      desc: 'Gagner 15 défis',           seuil: 15, cle: 'defisGagnes' },
    { id: 'equipe',       emoji: '🤝', nom: 'Esprit d\'équipe',
      desc: 'Terminer 3 défis d\'équipe', seuil: 3,  cle: 'coopsFinis' },
    { id: 'objectif',     emoji: '🎯', nom: 'Cap tenu',
      desc: 'Atteindre un objectif commun', seuil: 1, cle: 'objectifsAtteints' },
    { id: 'soutien',      emoji: '💜', nom: 'Toujours là',
      desc: 'Envoyer 20 encouragements', seuil: 20, cle: 'encouragements' },
    { id: 'constellation', emoji: '✦', nom: 'Constellation',
      desc: 'Lier 3 membres à ta famille', seuil: 3, cle: 'membresLies' },
    { id: 'duo',          emoji: '🎮', nom: 'À deux c\'est mieux',
      desc: 'Faire 10 séances à deux',   seuil: 10, cle: 'seancesDuo' },
    // v1219 : constellation de la semaine (family-sky.js)
    { id: 'ciel',         emoji: '✦', nom: 'Premier ciel',
      desc: 'Compléter une constellation de la semaine', seuil: 1, cle: 'cielsComplets' },
    { id: 'astronomes',   emoji: '✦', nom: 'Astronomes',
      desc: 'Compléter 5 constellations', seuil: 5, cle: 'cielsComplets' }
  ];

  var FB_KEY = 'awakFamBadgeStats';
  var FB_ICO = { premier_duel: 'epee', duelliste: 'trophee', champion: 'couronne', equipe: 'groupe',
                 objectif: 'cible', soutien: 'coeur', constellation: 'lien', duo: 'manette', ciel: 'constel', astronomes: 'etoile' };

  function _famStats() {
    try { return JSON.parse(localStorage.getItem(FB_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function _famStatsSave(o) {
    try { localStorage.setItem(FB_KEY, JSON.stringify(o || {})); } catch (e) { _awkE(e); }
  }

  // Incrémente un compteur et signale les badges NOUVELLEMENT obtenus.
  window.AwakFamBadgeInc = function (cle, n) {
    var st = _famStats();
    var avant = st[cle] || 0;
    st[cle] = avant + (n || 1);
    _famStatsSave(st);
    // Un badge vient-il d'être franchi ?
    FAM_BADGES.forEach(function (b) {
      if (b.cle !== cle) return;
      if (avant < b.seuil && st[cle] >= b.seuil) {
        try {
          if (typeof window.showToast === 'function') {
            window.showToast('Badge de famille débloqué : ' + b.nom + ' !', 'success', 4000);
          }
        } catch (e) { _awkE(e); }
      }
    });
    return st[cle];
  };

  window.AwakFamBadges = function () {
    var st = _famStats();
    // Membres liés : compté en direct, pas besoin d'un compteur.
    // v1540 : membres liés à la famille (hors soi), sans jamais redescendre
    try {
      // v1541 : le badge récompense les liens créés (la famille = tous les profils)
      var _ids = {}, _n = 0;
      loadLinks().forEach(function (l) { if (l) { _ids[l.from] = true; _ids[l.to] = true; } });
      _n = Math.max(0, Object.keys(_ids).length - 1);
      if (_n > (st.membresLies || 0)) { st.membresLies = _n; _famStatsSave(st); }
    } catch (e) { _awkE(e); }
    return FAM_BADGES.map(function (b) {
      var v = st[b.cle] || 0;
      return { id: b.id, emoji: b.emoji, nom: b.nom, desc: b.desc,
               seuil: b.seuil, valeur: v, obtenu: v >= b.seuil };
    });
  };

  // 🏅 Carte des badges, ouverte depuis l'icône de la Constellation.
  window.AwakFamBadgesOpen = function () {
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    document.getElementById('awakFamBadges')?.remove();
    var b = window.AwakFamBadges();
    var n = b.filter(function (x) { return x.obtenu; }).length;
    var ov = document.createElement('div');
    ov.id = 'awakFamBadges';
    ov.style.cssText = 'position:fixed;inset:0;z-index:11000;background:rgba(0,0,0,0.88);'
      + 'backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;'
      + 'padding:16px;overflow-y:auto;';
    ov.innerHTML =
      '<div style="width:100%;max-width:440px;margin:auto;background:linear-gradient(160deg,#16101f,#0b0b10);'
    +   'border:1.5px solid rgba(251,191,36,0.38);border-radius:22px;padding:18px;'
    +   'box-shadow:0 0 40px rgba(251,191,36,0.12);">'
    +   '<div style="width:36px;height:4px;background:rgba(255,255,255,0.18);border-radius:99px;margin:0 auto 14px;"></div>'
    +   '<div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:4px;">'
    +     '<span style="font-size:0.56em;letter-spacing:2.5px;color:#fbbf24;font-weight:900;">BADGES DE FAMILLE</span>'
    +     '<span style="font-size:0.72em;color:#fde68a;font-weight:800;">' + n + ' / ' + b.length + '</span>'
    +   '</div>'
    +   '<div style="font-size:0.68em;color:#94a3b8;margin-bottom:12px;">Ils se gagnent tous ensemble, pas les uns contre les autres.</div>'
    +   '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:9px;">'
    +   b.map(function (x) {
          var p = Math.min(100, Math.round(Math.min(x.valeur, x.seuil) / x.seuil * 100));
          var c = x.obtenu ? '#fbbf24' : '#64748b';
          return '<div style="padding:12px 10px;border-radius:13px;text-align:center;'
            + 'background:' + (x.obtenu ? 'rgba(251,191,36,0.10)' : 'rgba(255,255,255,0.03)') + ';'
            + 'border:1px solid ' + (x.obtenu ? 'rgba(251,191,36,0.45)' : 'rgba(255,255,255,0.08)') + ';">'
            // v1889 : médaille illustrée (images/famille/badge_<id>.webp) ; grisée tant qu'elle n'est pas obtenue
            + '<div style="position:relative;width:68px;height:68px;margin:0 auto 7px;border-radius:50%;display:flex;align-items:center;justify-content:center;'
            +   'background:' + (x.obtenu ? 'rgba(251,191,36,0.18)' : 'rgba(255,255,255,0.04)') + ';'
            +   (x.obtenu ? 'box-shadow:0 0 16px rgba(251,191,36,0.4);' : '') + '">' + _ic(FB_ICO[x.id] || 'etoile', 24, x.obtenu ? '#fbbf24' : '#64748b')
            +   '<img src="images/famille/badge_' + x.id + '.webp" alt="" aria-hidden="true" loading="lazy" onerror="this.remove()" style="position:absolute;inset:-4px;width:76px;height:76px;object-fit:contain;'
            +     (x.obtenu ? 'filter:drop-shadow(0 0 8px rgba(251,191,36,0.45));' : 'filter:grayscale(1) brightness(0.55);opacity:0.75;') + '">'
            + '</div>'
            + '<div style="font-size:0.68em;font-weight:900;color:' + (x.obtenu ? '#fde68a' : '#cbd5e1') + ';">' + x.nom + '</div>'
            + '<div style="font-size:0.56em;color:#94a3b8;margin-top:3px;line-height:1.3;min-height:2.6em;">' + x.desc + '</div>'
            + '<div style="height:5px;background:rgba(255,255,255,0.07);border-radius:99px;overflow:hidden;margin-top:6px;">'
            +   '<div style="height:100%;width:' + p + '%;background:' + c + ';border-radius:99px;"></div></div>'
            + '<div style="font-size:0.56em;color:' + c + ';font-weight:800;margin-top:4px;">'
            +   (x.obtenu ? 'Obtenu' : Math.min(x.valeur, x.seuil) + ' / ' + x.seuil) + '</div>'
            + '</div>';
        }).join('')
    +   '</div>'
    +   '<button onclick="document.getElementById(\'awakFamBadges\').remove()" '
    +     'style="width:100%;padding:12px;margin-top:14px;border-radius:13px;cursor:pointer;'
    +     'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);'
    +     'color:#94a3b8;font-size:0.75em;font-weight:800;letter-spacing:1px;">FERMER</button>'
    + '</div>';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  };

  // 👨‍👩‍👧 GESTION DE LA FAMILLE — modale unique.
  // La carte « Ma famille » restait sous la constellation uniquement parce
  // qu'elle portait l'ajout de membre et le journal. On la déplace ici pour
  // que la constellation soit le seul point d'entrée de l'onglet.
  window.AwakFamilyManage = function () {
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    document.getElementById('awakFamilyManage')?.remove();
    var ov = document.createElement('div');
    ov.id = 'awakFamilyManage';
    ov.style.cssText = 'position:fixed;inset:0;z-index:11000;background:rgba(0,0,0,0.88);'
      + 'backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;'
      + 'padding:16px;overflow-y:auto;';
    var contenu = '';
    try {
      contenu = (window.AwakFamily && typeof window.AwakFamily.renderCard === 'function')
        ? window.AwakFamily.renderCard() : '';
    } catch (e) { _awkE(e); }
    ov.innerHTML =
      '<div style="width:100%;max-width:460px;margin:auto;">'
    +   '<div style="width:36px;height:4px;background:rgba(255,255,255,0.18);border-radius:99px;margin:0 auto 14px;"></div>'
    +   (contenu || '<div style="color:#8391a7;text-align:center;padding:24px;">Aucune famille pour l\'instant.</div>')
    +   '<button onclick="document.getElementById(\'awakFamilyManage\').remove()" '
    +     'style="width:100%;padding:12px;margin-top:4px;border-radius:13px;cursor:pointer;'
    +     'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);'
    +     'color:#94a3b8;font-size:0.75em;font-weight:800;letter-spacing:1px;">FERMER</button>'
    + '</div>';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  };

  // 📖 Journal familial en modale (même raison).
  window.AwakFamilyFeedOpen = function () {
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    document.getElementById('awakFamilyFeed')?.remove();
    var ov = document.createElement('div');
    ov.id = 'awakFamilyFeed';
    ov.style.cssText = 'position:fixed;inset:0;z-index:11000;background:rgba(0,0,0,0.88);'
      + 'backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;'
      + 'padding:16px;overflow-y:auto;';
    var contenu = '';
    try {
      contenu = (window.AwakFamilyFeed && typeof window.AwakFamilyFeed.render === 'function')
        ? window.AwakFamilyFeed.render() : '';
    } catch (e) { _awkE(e); }
    ov.innerHTML =
      '<div style="width:100%;max-width:460px;margin:auto;background:linear-gradient(160deg,#12101a,#0b0b0f);'
    +   'border:1px solid rgba(236,72,153,0.22);border-radius:20px;padding:18px;">'
    +   '<div style="width:36px;height:4px;background:rgba(255,255,255,0.18);border-radius:99px;margin:0 auto 14px;"></div>'
    +   '<div style="font-size:0.56em;letter-spacing:2.5px;color:#ec4899;font-weight:900;margin-bottom:12px;">◈ JOURNAL FAMILIAL</div>'
    +   (contenu || '<div style="color:#8391a7;text-align:center;padding:20px;font-size:0.85em;">Rien à raconter pour l\'instant.</div>')
    +   '<button onclick="document.getElementById(\'awakFamilyFeed\').remove()" '
    +     'style="width:100%;padding:12px;margin-top:12px;border-radius:13px;cursor:pointer;'
    +     'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);'
    +     'color:#94a3b8;font-size:0.75em;font-weight:800;letter-spacing:1px;">FERMER</button>'
    + '</div>';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  };

  // ✦ MENU D'UNE ÉTOILE — toucher un membre ouvre ses actions.
  // Avant, toucher envoyait directement un encouragement : c'était la seule
  // interaction possible et elle ne laissait aucun choix. Le menu ouvre les
  // trois actions qui concernent CE membre.
  window.AwakConstMenu = function (memberId) {
    var liens = myRelations();
    var lien = liens.find(function (r) { return r.member.id === memberId; });
    if (!lien) return;
    var st = memberWeekStats(memberId);
    var enf = false;
    try {
      enf = !!(window.AwakYouth && typeof window.AwakYouth.isChild === 'function'
               && window.AwakYouth.isChild());
    } catch (e) { _awkE(e); }
    var cibleEnf = false;
    try { cibleEnf = !!(window.AwakYouth && typeof AwakYouth.isChildProfile === 'function' && AwakYouth.isChildProfile(memberId)); } catch (e) { _awkE(e); }

    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    document.getElementById('awakConstMenu')?.remove();
    var ov = document.createElement('div');
    ov.id = 'awakConstMenu';
    ov.style.cssText = 'position:fixed;inset:0;z-index:11000;background:rgba(0,0,0,0.88);'
      + 'backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:16px;';

    var act = function (emoji, label, sous, fn, couleur) {
      return '<button onclick="' + fn + '" style="width:100%;display:flex;align-items:center;gap:13px;'
        + 'padding:14px 15px;margin-bottom:9px;border-radius:14px;cursor:pointer;text-align:left;'
        + 'background:rgba(255,255,255,0.04);border:1px solid ' + couleur + '33;">'
        // 🎨 Icône dans un CADRE coloré (maquette) : chaque action se
        // distingue au premier coup d'œil, sans lire le texte.
        + '<div style="flex-shrink:0;width:42px;height:42px;border-radius:12px;'
        +   'background:' + couleur + '1c;border:1px solid ' + couleur + '40;'
        +   'display:flex;align-items:center;justify-content:center;">'
        +   _ic(emoji, 21, couleur) + '</div>'
        + '<div style="flex:1;min-width:0;">'
        +   '<div style="font-size:0.86em;font-weight:800;color:#f1f5f9;">' + label + '</div>'
        +   '<div style="font-size:0.68em;color:#94a3b8;margin-top:2px;">' + sous + '</div>'
        + '</div>'
        + '<div style="color:' + couleur + ';font-size:1.1em;">›</div></button>';
    };

    var etat = st.seances
      ? (enf ? 'A bougé cette semaine' : st.seances + ' séance' + (st.seances > 1 ? 's' : '') + ' cette semaine')
      : 'Pas encore bougé cette semaine';

    ov.innerHTML =
      // ✨ Bordure et halo VERTS (maquette) : la modale se détache du ciel
      // étoilé au lieu de s'y fondre. Coins uniformes — elle flotte au centre
      // depuis v890, elle n'est plus calée en bas d'écran.
      '<div style="width:100%;max-width:440px;background:linear-gradient(160deg,#16101f,#0b0b10);'
    +   'border:1.5px solid rgba(236,72,153,0.42);border-radius:22px;padding:18px;'
    +   'box-shadow:0 0 40px rgba(236,72,153,0.16),0 12px 40px rgba(0,0,0,0.6);">'
    +   '<div style="width:36px;height:4px;background:rgba(255,255,255,0.18);border-radius:99px;margin:0 auto 16px;"></div>'
    +   '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">'
    // ⚠️ _av() et non esc() : les avatars modernes sont des clés « av:… »
    // qui doivent devenir un SVG. Sans conversion, la clé s'affichait en
    // texte brut (« av:sword ») à la place de l'image.
    +     '<div style="flex-shrink:0;">' + _av(lien.member.avatar, 40) + '</div>'
    +     '<div style="flex:1;min-width:0;">'
    +       '<div style="font-size:1.05em;font-weight:900;color:#fff;">' + esc(lien.member.name || 'Membre') + '</div>'
    +       '<div style="font-size:0.7em;color:#ec4899;font-weight:700;display:flex;align-items:center;gap:5px;">'
    +         _ic(lien.relation && lien.relation.ico, 13, '#ec4899') + esc((lien.relation && lien.relation.label) || '') + '</div>'
    +       '<div style="font-size:0.68em;color:#94a3b8;margin-top:2px;">' + etat + '</div>'
    +     '</div>'
    +   '</div>'
    +   act('coeur', 'Envoyer un encouragement', 'Un petit mot gentil pour lui donner envie',
          "AwakConstAction('nudge','" + memberId + "')", '#ec4899')
    +   act('manette', 'Jouer à deux', 'Un jeu ou une séance à faire ensemble',
          "AwakConstAction('games','" + memberId + "')", '#60a8f0')
    // ⚔️ v1256 : un enfant peut AUSSI lancer un défi (avant : bouton masqué).
    // Avec un enfant (lui ou la cible), seuls les défis d'ASSIDUITÉ sont
    // proposés (le plus régulier, la plus longue série) — le filtre est dans
    // AwakChallengePickMember / create() (family-challenge.js).
    +   ((enf || cibleEnf)
          ? act('epee', 'Lancer un défi', 'Qui bougera le plus de jours cette semaine ?',
              "AwakConstAction('challenge','" + memberId + "')", '#a78bfa')
          : act('epee', 'Lancer un duel', 'Qui en fera le plus cette semaine ?',
              "AwakConstAction('challenge','" + memberId + "')", '#a78bfa'))
    // ✏️ Modifier le lien : c'était impossible depuis la constellation, alors
    // que toucher le nom d'un membre est le geste naturel pour ça.
    +   act('crayon', 'Modifier le lien', 'Changer qui il est pour toi, ou le retirer',
          "AwakConstAction('edit','" + memberId + "')", '#94a3b8')
    +   '<button onclick="document.getElementById(\'awakConstMenu\').remove()" '
    +     'style="width:100%;padding:12px;margin-top:5px;border-radius:13px;cursor:pointer;'
    +     'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);'
    +     'color:#94a3b8;font-size:0.75em;font-weight:800;letter-spacing:1px;">FERMER</button>'
    + '</div>';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  };

  window.AwakConstAction = function (quoi, memberId) {
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    document.getElementById('awakConstMenu')?.remove();
    try {
      if (quoi === 'nudge' && typeof window.AwakFamilyNudge === 'function') {
        // 🏅 Le badge est compté à l'ENVOI (AwakFamilyNudgeEnvoyer), plus ici :
        //    depuis l'ajout du choix du message, ouvrir le menu puis renoncer
        //    aurait compté un encouragement jamais envoyé.
        window.AwakFamilyNudge(memberId);
      } else if (quoi === 'games' && typeof window.AwakGamesOpen === 'function') {
        window.AwakGamesOpen();
      } else if (quoi === 'challenge') {
        // ⚠️ On ouvre DIRECTEMENT le choix du type pour CE membre.
        // Avant, on appelait AwakFamilyChallengeOpen() sans transmettre
        // l'identifiant : le sélecteur ne savait pas qui était visé, donc
        // le filtre « enfant » ne s'appliquait pas et tous les types de
        // défi restaient proposés.
        if (typeof window.AwakChallengePickMember === 'function') {
          window.AwakChallengePickMember(memberId);
        } else if (typeof window.AwakFamilyChallengeOpen === 'function') {
          window.AwakFamilyChallengeOpen();
        }
      } else if (quoi === 'edit' && typeof window.AwakFamilyEdit === 'function') {
        window.AwakFamilyEdit(memberId);
      }
    } catch (e) { _awkE(e); }
  };

  // ✦ LA CONSTELLATION DES ANCRES
  // ------------------------------------------------------------------
  // Équivalent famille de la Carte de l'Effacement : au lieu d'empiler
  // des cartes, on montre le foyer comme un ciel. Le profil actif est
  // l'étoile centrale ; chaque membre lié gravite autour, relié par un
  // fil de lumière. L'éclat d'une étoile dépend de son activité récente :
  // une famille qui bouge brille, une famille à l'arrêt s'éteint.
  // Tout en SVG — aucune image à charger, aucune donnée envoyée.
  // ══════════════════════════════════════════════════════════════════
  function _constEclat(seances) {
    if (seances >= 5) return { c: '#fbbf24', r: 7.5, o: 1 };     // or
    if (seances >= 3) return { c: '#4ade80', r: 6.5, o: 0.95 };  // vert
    if (seances >= 1) return { c: '#38bdf8', r: 5.5, o: 0.85 };  // bleu
    return { c: '#64748b', r: 4.5, o: 0.5 };                     // éteinte
  }

  function renderConstellation() {
    var moi = currentId();
    var liens = myRelations();
    // 🧒 PROFIL ENFANT : on retire toute lecture COMPARATIVE. L'enfant voit
    // que les autres sont là et s'ils ont bougé (couleur de l'étoile), mais
    // pas leur décompte de séances — sinon « papa 5 / moi 0 » devient une
    // comparaison, exactement ce que le reste de l'app évite déjà pour eux.
    var estEnfant = false;
    try {
        estEnfant = !!(window.AwakYouth && typeof window.AwakYouth.isChild === 'function'
                       && window.AwakYouth.isChild());
    } catch (e) { _awkE(e); }
    // ⚠️ Un joueur SEUL doit voir sa constellation : son étoile brille déjà,
    // et le ciel vide donne envie d'y ajouter quelqu'un. Renvoyer '' faisait
    // que la refonte semblait n'avoir jamais été appliquée.
    var solo = !liens.length;

    var membres = liens.map(function (r) {
      var st = memberWeekStats(r.member.id);
      return {
        id: r.member.id,
        nom: r.member.name || 'Membre',
        avatar: r.member.avatar || '🙂',
        relation: (r.relation && r.relation.label) || '',
        seances: st.seances,
        jours: st.joursActifs,
        recent: (function () {   // séance dans les dernières 24 h → anneau animé
          try {
            var raw = localStorage.getItem('profile_' + r.member.id + '_workoutHistory');
            var h = JSON.parse(raw || '[]') || [];
            return h.some(function (w) { var t = w && w.date ? Date.parse(w.date) : (w && w.id ? +w.id : 0); return Date.now() - t < 86400000; });
          } catch (e) { return false; }
        })()
      };
    });

    // Moi au centre
    var moiSt = memberWeekStats(moi);
    var moiE = _constEclat(moiSt.seances);
    // v1349 : mon portrait au centre
    var moiSrc = '';
    try {
      var _pm = (window.getAllProfiles ? window.getAllProfiles() : []).find(function (p) { return p && p.id === moi; });
      moiSrc = (_pm && typeof window.awakPortraitSrc === 'function') ? window.awakPortraitSrc(_pm.avatar) : '';
    } catch (x) { _awkE(x); }
    var moiR = moiSrc ? Math.max(moiE.r, 19) : moiE.r;
    var moiVisage = moiSrc ? '<clipPath id="cstPtMoi"><circle cx="150" cy="150" r="18"/></clipPath>'
      + '<image href="' + moiSrc + '" x="125" y="130" width="50" height="50" clip-path="url(#cstPtMoi)" preserveAspectRatio="xMidYMid slice"/>'
      + '<circle cx="150" cy="150" r="18.5" fill="none" stroke="' + moiE.c + '" stroke-width="2.2"/>' : '';

    // Étoiles réparties en cercle, la première en haut
    var n = membres.length;
    var rayon = n <= 2 ? 78 : (n <= 4 ? 88 : 96);
    // (si solo, la boucle ci-dessous ne s'exécute pas : pas de division par 0)
    var etoiles = '', fils = '', total = moiSt.seances;

    membres.forEach(function (m, i) {
      var a = (-90 + (360 / n) * i) * Math.PI / 180;
      var x = 150 + Math.cos(a) * rayon;
      var y = 150 + Math.sin(a) * rayon;
      var e = _constEclat(m.seances);
      total += m.seances;

      // fil de lumière vers le centre — plus vif si le membre est actif
      // (v1316) Fil bien visible sur la nébuleuse : avant, 0,6 px à 14 % d'opacité
      // disparaissait dans le fond et les noms semblaient flotter sans lien.
      var fc = m.seances ? e.c : '#a5b4c8';
      fils += '<line x1="150" y1="150" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" '
        + 'stroke="' + fc + '" stroke-width="' + (m.seances ? 4 : 3) + '" stroke-linecap="round" opacity="0.18" filter="url(#constLueur)"/>'
        + '<line x1="150" y1="150" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" '
        + 'stroke="' + fc + '" stroke-width="' + (m.seances ? 1.8 : 1.3) + '" stroke-linecap="round" '
        + (m.seances ? '' : 'stroke-dasharray="4 4" ')
        + 'opacity="' + (m.seances ? 0.85 : 0.6) + '"/>';

      var dur = (3 + (i % 4) * 0.7).toFixed(1);
      var haut = Math.sin(a) < -0.5;
      // v1349 : membre avec un PORTRAIT → son visage dans l'étoile (cerclé de la couleur d'activité)
      var srcP = ''; try { srcP = (typeof window.awakPortraitSrc === 'function') ? window.awakPortraitSrc(m.avatar) : ''; } catch (x) { _awkE(x); }
      var rr = srcP ? Math.max(e.r, 16) : e.r;
      var visage = srcP ? '<clipPath id="cstPt' + i + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="15"/></clipPath>'
        + '<image href="' + srcP + '" x="' + (x - 21).toFixed(1) + '" y="' + (y - 17).toFixed(1) + '" width="42" height="42" clip-path="url(#cstPt' + i + ')" preserveAspectRatio="xMidYMid slice" opacity="' + (m.seances ? 1 : 0.6) + '"/>'
        + '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="15.5" fill="none" stroke="' + e.c + '" stroke-width="2"/>' : '';
      etoiles += '<g style="cursor:pointer;" onclick="AwakConstMenu(\'' + m.id + '\')">'
        + '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="26" fill="transparent"/>'
        + '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (e.r + 9) + '" fill="' + e.c + '" fill-opacity="0.10"/>'
        + (m.recent ? '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (e.r + 6) + '" fill="none" stroke="#fbbf24" stroke-width="1.4">'
            + '<animate attributeName="r" values="' + (e.r + 6) + ';' + (e.r + 20) + '" dur="1.8s" repeatCount="indefinite"/>'
            + '<animate attributeName="opacity" values="0.9;0" dur="1.8s" repeatCount="indefinite"/></circle>' : '')
        + '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + e.r + '" fill="' + e.c + '" '
        +   'opacity="' + e.o + '" filter="url(#constLueur)">'
        +   (m.seances ? '<animate attributeName="opacity" values="' + e.o + ';' + (e.o * 0.6) + ';' + e.o
              + '" dur="' + dur + 's" repeatCount="indefinite"/>' : '')
        + '</circle>'
        + visage
        // Police agrandie : sur mobile, 8,5 px SVG ne faisait que ~10 px réels.
        // Étoile du haut : le nom passe au-dessus, sinon il tombait sur le fil.
        // v1349 : étoile du haut avec portrait → nom À DROITE (au-dessus, il passait sous l'en-tête « NOTRE CIEL »)
        + '<text x="' + (haut && srcP ? x + rr + 7 : x).toFixed(1) + '" y="' + (haut ? (srcP ? y - 2 : y - rr - 24) : y + rr + 16).toFixed(1) + '" text-anchor="' + (haut && srcP ? 'start' : 'middle') + '" '
        +   'fill="#f1f5f9" font-size="11" font-weight="800">' + esc(m.nom) + '</text>'
        + '<text x="' + (haut && srcP ? x + rr + 7 : x).toFixed(1) + '" y="' + (haut ? (srcP ? y + 10 : y - rr - 12) : y + rr + 28).toFixed(1) + '" text-anchor="' + (haut && srcP ? 'start' : 'middle') + '" '
        +   'fill="' + e.c + '" font-size="10" font-weight="800">'
        +   (estEnfant
              ? (m.recent ? 'vient de bouger' : (m.seances ? 'a bougé' : 'pas encore bougé'))
              : (m.recent ? 'vient de bouger !' : (m.seances ? m.seances + ' séance' + (m.seances > 1 ? 's' : '') : 'pas encore bougé'))) + '</text>'
        + '</g>';
    });

    // Objectif commun : anneau de progression autour de la constellation
    var anneau = '';
    try {
      if (window.AwakFamilyGoal && typeof window.AwakFamilyGoal.status === 'function') {
        var g = window.AwakFamilyGoal.status();
        if (g && typeof g.pct === 'number') {
          var C = 2 * Math.PI * 132;
          // 🎯 L'anneau EST l'objectif commun : le toucher l'ouvre.
          anneau = '<g style="cursor:pointer;" onclick="AwakFamilyGoalOpen()">'
            + '<circle cx="150" cy="150" r="132" fill="none" stroke="transparent" stroke-width="22"/>'
            + '<circle cx="150" cy="150" r="132" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="3"/>'
            + '<circle cx="150" cy="150" r="132" fill="none" stroke="#22c55e" stroke-width="3" '
            + 'stroke-linecap="round" stroke-dasharray="' + (C * g.pct / 100).toFixed(1) + ' ' + C.toFixed(1) + '" '
            + 'transform="rotate(-90 150 150)" opacity="0.75"/>'
            // v1345 : le % était en haut du cercle, collé au nom du membre placé en haut.
            // Il va dans le coin bas-droit, hors du cercle, toujours libre.
            + '<text x="292" y="292" text-anchor="end" fill="#4ade80" font-size="10" font-weight="900">'
            + 'Objectif ' + g.pct + ' %</text></g>';
        }
      }
    } catch (e) { _awkE(e); }

    return '<div style="position:relative;border-radius:18px;overflow:hidden;'
      +   'background:#07070b;'
      +   'border:1px solid rgba(236,72,153,0.22);margin-bottom:14px;">'
      +   '<svg viewBox="0 0 300 300" style="width:100%;height:auto;display:block;">'
      +     '<defs><filter id="constLueur"><feGaussianBlur stdDeviation="3" result="b"/>'
      +       '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
      // 🌌 Nébuleuse de fond : remplace la poussière d'étoiles dessinée.
      +     '<image href="images/constellation_bg.webp?v=1079" x="0" y="0" width="300" height="300" '
      +       'preserveAspectRatio="xMidYMid slice" opacity="0.95"/>'
      +     anneau
      +     fils
      +     etoiles
      // étoile centrale : moi
      // ⌖ Mon étoile : ouvre le défi d'équipe (l'action collective).
      +     '<g style="cursor:pointer;" onclick="AwakConstMoi()">'
      +     '<circle cx="150" cy="150" r="30" fill="transparent"/>'
      +     '<circle cx="150" cy="150" r="' + (moiE.r + 12) + '" fill="' + moiE.c + '" fill-opacity="0.12"/>'
      +     '<circle cx="150" cy="150" r="' + (moiE.r + 2) + '" fill="' + moiE.c + '" filter="url(#constLueur)"/>'
      +     '<circle cx="150" cy="150" r="' + (moiE.r + 11) + '" fill="none" stroke="' + moiE.c + '" stroke-width="1" opacity="0.4">'
      +       '<animate attributeName="r" values="' + (moiE.r + 9) + ';' + (moiE.r + 20) + ';' + (moiE.r + 9)
      +         '" dur="4.2s" repeatCount="indefinite"/>'
      +       '<animate attributeName="opacity" values="0.4;0;0.4" dur="4.2s" repeatCount="indefinite"/>'
      +     '</circle>'
      +     moiVisage
      +     '<text x="150" y="' + (150 + moiR + 26) + '" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">Toi</text>'
      +     '<text x="150" y="' + (150 + moiR + 38) + '" text-anchor="middle" fill="' + moiE.c + '" font-size="10" font-weight="800">'
      +       (estEnfant ? (moiSt.seances ? 'a bougé' : 'pas encore bougé') : (moiSt.seances ? moiSt.seances + ' séance' + (moiSt.seances > 1 ? 's' : '') : 'pas encore bougé')) + '</text>'
      +     '</g>'
      +   '</svg>'
      +   '<div style="position:absolute;top:0;left:0;right:0;padding:11px 13px 22px;'
      +     'background:linear-gradient(180deg,rgba(8,9,12,0.85),rgba(8,9,12,0));'
      +     'display:flex;align-items:baseline;justify-content:space-between;pointer-events:none;">'
      +     '<div style="font-size:0.56em;letter-spacing:2.5px;color:#ec4899;font-weight:900;">NOTRE CIEL</div>'
      +     '<div style="font-size:0.52em;letter-spacing:1.5px;color:#94a3b8;font-weight:800;">'
      +       (membres.length + 1) + ' MEMBRES</div>'

      +   '</div>'
      // 🎨 Légende des couleurs (v1219) : jamais expliquées avant.
      +   '<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:10px;padding:8px 10px;background:rgba(8,9,12,0.55);'
      +     'border-top:1px solid rgba(255,255,255,0.05);font-size:0.56em;color:#94a3b8;font-weight:700;">'
      +     (estEnfant ? [['#64748b', 'pas bougé'], ['#38bdf8', 'a bougé'], ['#4ade80', 'très actif'], ['#fbbf24', 'super actif']]
                         : [['#64748b', 'pas bougé'], ['#38bdf8', '1 séance'], ['#4ade80', '3 séances'], ['#fbbf24', '5 et +']]).map(function (l) {
              return '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:8px;height:8px;border-radius:50%;background:' + l[0] + ';box-shadow:0 0 6px ' + l[0] + ';"></span>' + l[1] + '</span>';
            }).join('')
      +   '</div>'
      // ⚠️ EN FLUX, pas en position:absolute — les boutons du pied (v900)
      // passaient sous ce bandeau et le texte se chevauchait.
      +   '<div style="padding:10px 13px 9px;background:rgba(8,9,12,0.55);font-size:0.6em;'
      +     'border-top:1px solid rgba(255,255,255,0.05);">'
      +     (solo
                ? '<span style="color:#94a3b8;">Ton étoile est seule. Ajoute un proche avec « Ma famille ».</span>'
                : (estEnfant
                    ? (total
                        ? '<span style="color:#fbbf24;font-weight:800;">Votre ciel brille</span><span style="color:#94a3b8;"> — touche une étoile pour envoyer un message</span>'
                        : '<span style="color:#8391a7;">Le ciel dort. Bouge un peu et il s\'allume.</span>')
                    : (total
                        ? ('<span style="color:#fbbf24;font-weight:800;">' + total + ' séance' + (total > 1 ? 's' : '') + ' en 7 jours</span><span style="color:#94a3b8;"> — touche une étoile pour encourager</span>')
                        : '<span style="color:#8391a7;">Le ciel est calme. Une séance et il s\'allume.</span>')))
      +   '</div>'
      // 👨‍👩‍👧 Deux accès discrets, pour ce que la constellation ne peut pas
      // montrer : ajouter/retirer un membre, et l'historique familial.
      // 💜 Encouragements reçus : carte dédiée AU-DESSUS du ciel (family-sky.js, v1219).
      // 🧒 Jeux parent-enfant — visible seulement si un enfant est dans la
      // famille. Pour ceux qui préfèrent jouer plutôt que « s'entraîner ».
      +   (function () {
            var enf = false;
            try {
              if (window.AwakYouth && typeof window.AwakYouth.isChildProfile === 'function') {
                enf = (window.getAllProfiles ? window.getAllProfiles() : [])
                  .some(function (p) { return p && window.AwakYouth.isChildProfile(p.id); });
              }
            } catch (e) { _awkE(e); }
            if (!enf) return '';
            return '<div onclick="AwakKidsOpen()" style="cursor:pointer;margin:0 12px 10px;'
              + 'padding:11px 13px;border-radius:13px;display:flex;align-items:center;gap:10px;'
              + 'background:rgba(96,168,240,0.08);border:1px solid rgba(96,168,240,0.26);">'
              + '<span style="flex-shrink:0;display:inline-flex;">' + _ic('manette', 20, '#60a8f0') + '</span>'
              + '<span style="flex:1;min-width:0;">'
              +   '<span style="display:block;font-size:0.7em;font-weight:800;color:#f1f5f9;">'
              +     'Jeux à faire ensemble</span>'
              +   '<span style="display:block;font-size:0.6em;color:#94a3b8;margin-top:1px;">'
              +     'Tag, statue, marche des animaux…</span>'
              + '</span>'
              + '<span style="color:#60a8f0;flex-shrink:0;">\u203a</span></div>';
          })()

      // 📋 Rappel des défis et objectifs en cours (rien s'il n'y en a pas).
      // 📋 « En cours » : section dédiée SOUS le ciel (family-sky.js, v1219).
      // v1346 : la barre Défis · Badges · Ma famille · Journal est réservée aux grands
      // v1709 : adulte → la barre passe dans le sous-onglet « Défis » (window._awkFamSansBarre)
      +   ((window._awkFamSansBarre || (window.AwakYouth && AwakYouth.isChild && AwakYouth.isChild())) ? '' : '<div style="display:flex;border-top:1px solid rgba(255,255,255,0.06);">'
      // 🏅 Accès aux badges de famille, dans la barre du pied de carte.


      // 🎯 Accès à l'objectif commun. ⚠️ Avant, il n'existait QUE via l'anneau
      // vert — lequel n'est dessiné que si un objectif est DÉJÀ actif. Sans
      // objectif en cours, il n'y avait donc aucun moyen d'en créer un depuis
      // la Constellation, seul écran de l'onglet depuis v902.
      +     (function () {
              function bt(fn, icone, txt, c, der) {
                return '<button onclick="' + fn + '" style="flex:1;padding:10px 2px;background:transparent;border:none;'
                  + (der ? '' : 'border-right:1px solid rgba(255,255,255,0.06);') + 'color:' + c + ';font-size:0.6em;font-weight:800;'
                  + 'cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;">'
                  + _ic(icone, 18, c) + '<span style="white-space:nowrap;">' + txt + '</span></button>';
              }
              return bt('AwakEnsembleOpen()', 'trophee', 'Défis', '#f472b6')
                + bt('AwakFamBadgesOpen()', 'etoile', 'Badges', '#fbbf24')
                + bt('AwakFamilyManage()', 'groupe', 'Ma famille', '#c4b5fd')
                + bt('AwakFamilyFeedOpen()', 'liste', 'Journal', '#94a3b8', true);
            })()
      +   '</div>')
      + '</div>';
  }

  // (Poussière d'étoiles dessinée RETIRÉE en v875 : remplacée par la
  // vraie nébuleuse images/constellation_bg.webp)
  // (exposé plus bas, dans l'objet window.AwakFamily unique — l'exposer ici
  //  ne servait à rien : l'affectation `window.AwakFamily = {...}` de la fin
  //  du fichier écrasait l'objet et supprimait cette fonction.)

  // Membres liés qui « traînent », triés du plus inactif au moins.
  function membersNeedingNudge() {
    var out = [];
    myRelations().forEach(function (r) {
      var st = memberStatus(r.member.id);
      if (st.level === 'active') return;
      out.push({ member: r.member, relation: r.relation, status: st });
    });
    out.sort(function (a, b) {
      var rank = { never: 3, inactive: 2, slipping: 1 };
      var ra = rank[a.status.level] || 0, rb = rank[b.status.level] || 0;
      if (ra !== rb) return rb - ra;
      return (b.status.days || 0) - (a.status.days || 0);
    });
    return out;
  }

  // Message d'encouragement adapté à la relation (local, pas d'envoi réseau).
  // 💜 ENCOURAGER, PAS SURVEILLER.
  // Les relances doivent donner envie, jamais culpabiliser : « Tu n'as pas fait
  // de séance depuis 5 jours » et « On en fait une ensemble ? » disent la même
  // chose et produisent l'inverse. Pools élargis pour ne pas répéter le même
  // message, et formulés comme une invitation — pas comme un rappel à l'ordre.
  function nudgeMessage(relationType, memberName) {
    var name = memberName || 'toi';
    var byRel = {
      couple: [
        'On en fait une ensemble, ' + name + ' ? 💞',
        'Je pense à toi ❤️',
        'Qui commence en premier ? 😎',
        'On lâche rien 🔥',
        'Même 10 minutes, ça compte 💪',
        'Ta séance quand tu veux — je suis là 💜'
      ],
      parent: [
        'Fier de toi, ' + name + ' 👏',
        'On bouge ensemble aujourd\'hui ? 💪',
        'Prends ton temps, mais reviens quand tu peux ❤️',
        'Une petite séance à deux, ça te dit ? 😊',
        'Je pense à toi 💜',
        'Chaque pas compte, ' + name + ' 🌱'
      ],
      enfant: [
        'On s\'entraîne ensemble, ' + name + ' ? 😃',
        'Prêt pour une mission ? 🎮',
        'On bouge un peu aujourd\'hui ? 🔥',
        'T\'es capable, je le sais 💪',
        'Qui commence en premier ? 😎',
        'On fait un jeu à deux ? 🎯'
      ],
      sibling: [
        'Qui commence en premier ? 😎',
        'On lâche rien 🔥',
        'Une séance ensemble, ' + name + ' ? 💪',
        'Je pense à toi 👊',
        'On se motive mutuellement ? ⚡',
        'Même petite, une séance reste une séance 💪'
      ],
      autre: [
        'On en fait une ensemble ? 💪',
        'Je pense à toi 💜',
        'Ça te dit de bouger un peu ? 🔥',
        'Quand tu veux — je suis là 😊',
        'Même 10 minutes, ça compte ⚡',
        'On lâche rien 🌟'
      ]
    };
    var pool = byRel[relationType] || byRel.autre;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Le même réservoir, mais RENDU EN ENTIER : sert à proposer un choix
  // plutôt qu'à tirer un message au hasard.
  function nudgeChoix(relationType, memberName) {
    var pool = [];
    // On réutilise nudgeMessage en tirant jusqu'à couvrir tout le réservoir :
    // évite de dupliquer la liste des messages à deux endroits (et donc de
    // les faire diverger à la première modification).
    for (var i = 0; i < 60 && pool.length < 6; i++) {
      var m = nudgeMessage(relationType, memberName);
      if (pool.indexOf(m) < 0) pool.push(m);
    }
    return pool;
  }


  // v1540 : DÉFINITION UNIQUE de la famille — tous les profils liés à au moins un
  // autre membre. Même liste quel que soit le profil qui regarde. Utilisée par
  // l'objectif commun, le défi d'équipe, la constellation et le boss familial.
  // v1541 : règle v1295 — tous les profils de l'appareil sont la famille
  // (le lien n'est qu'une étiquette). Avant : seulement les profils liés,
  // donc un enfant non « lié » ne comptait ni pour le ciel, ni l'objectif, ni le boss.
  function familleMembres() {
    var all = [];
    try { all = (typeof window.getAllProfiles === 'function') ? (window.getAllProfiles() || []) : []; } catch (e) { _awkE(e); }
    return all.filter(function (p) { return p && p.id; });
  }
  window.awkFamilleMembres = familleMembres;

  window.AwakFamily = {
    familleMembres: familleMembres,
    renderConstellation: renderConstellation,
    REL_TYPES: REL_TYPES,
    OFFERABLE: OFFERABLE,
    setRelation: setRelation,
    removeRelation: removeRelation,
    relationOf: relationOf,
    myRelations: myRelations,
    linkedRelations: linkedRelations,
    memberStatus: memberStatus,
    memberWeekStats: memberWeekStats,
    membersNeedingNudge: membersNeedingNudge,
    nudgeMessage: nudgeMessage,
    linkableProfiles: linkableProfiles,
    pruneOrphans: pruneOrphans,
    loadLinks: loadLinks,
    _meta: meta,
    currentId: currentId,
    profileCount: function () { return allProfiles().length; },
    // v1746 : pour l'onglet Famille version enfant
    sendNudge: function (to, msg) { return sendNudge(to, msg); },
    pendingNudges: function () { return pendingNudges(); },
    markNudgesSeen: function () { return markNudgesSeen(); }
  };

  // ═══════════════════════════════════════════════════════════════════
  // INTERFACE — carte « Ma famille » dans l'onglet Famille
  // ═══════════════════════════════════════════════════════════════════
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function renderCard() {
    if (allProfiles().length < 2) return '';
    pruneOrphans();
    var me = currentId();
    var mine = myRelations();
    var linkable = linkableProfiles();

    // Liste des membres liés
    var rows = mine.map(function (r) {
      return '<div style="display:flex;align-items:center;gap:11px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.05);">'
        + '<div style="flex-shrink:0;">' + _av(r.member.avatar, 32) + '</div>'
        + '<div style="flex:1;min-width:0;">'
        +   '<div style="font-size:0.92em;font-weight:800;color:#fff;">' + esc(r.member.name) + '</div>'
        +   '<div style="font-size:0.74em;color:#ec4899;font-weight:700;display:flex;align-items:center;gap:5px;">' + _ic(r.relation.ico, 13, '#ec4899') + esc(r.relation.label) + '</div>'
        +   (function () {
              // 📊 Trois chiffres pour donner une identité au membre — sans classement.
              var ws = memberWeekStats(r.member.id);
              // 🧒 Profil enfant : pas de décompte des autres — on dit
              // seulement s'ils ont bougé, sans chiffre à comparer.
              var _enf = false;
              try {
                  _enf = !!(window.AwakYouth && typeof window.AwakYouth.isChild === 'function'
                            && window.AwakYouth.isChild());
              } catch (e) { _awkE(e); }
              if (!ws.seances) return '<div style="font-size:0.68em;color:#8391a7;margin-top:2px;">Pas encore de séance cette semaine</div>';
              if (_enf) return '<div style="font-size:0.68em;color:#4ade80;margin-top:2px;">🏋️ A bougé cette semaine</div>';
              return '<div style="font-size:0.68em;color:#94a3b8;margin-top:2px;">'
                + '🏋️ ' + ws.seances + ' séance' + (ws.seances > 1 ? 's' : '')
                + '<span style="color:#7c8aa0;"> · </span>'
                + '🔥 ' + ws.joursActifs + ' jour' + (ws.joursActifs > 1 ? 's' : '')
                + '</div>';
            })()
        + '</div>'
        + '<button onclick="AwakFamilyEdit(\'' + r.member.id + '\')" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:#94a3b8;border-radius:9px;padding:6px 11px;font-size:0.72em;font-weight:700;cursor:pointer;">Modifier</button>'
        + '</div>';
    }).join('');

    if (!mine.length) {
      rows = '<div style="font-size:0.78em;color:#8391a7;text-align:center;padding:14px 0;">Aucun lien pour l\'instant. Ajoute un membre de ta famille ci-dessous.</div>';
    }


    // 📊 RÉCAP HEBDO — vue d'ensemble immédiate de l'état de la famille.
    // Sans ça, on voit la liste des membres mais aucune idée de la dynamique
    // collective : qui bouge, combien de séances, où en est l'objectif.
    var recap = '';
    try {
      var _debut = Date.now() - 7 * 24 * 60 * 60 * 1000;
      var _ids = mine.map(function (r) { return r.member.id; });
      _ids.push(me);
      var _seances = 0, _joursActifs = {};
      _ids.forEach(function (pid) {
        var h = [];
        try {
          var raw = localStorage.getItem('profile_' + pid + '_workoutHistory');
          if (!raw && pid === me) raw = localStorage.getItem('workoutHistory');
          h = raw ? JSON.parse(raw) : [];
        } catch (e) { h = []; }
        (h || []).forEach(function (w) {
          var t = w && w.date ? Date.parse(w.date) : (w && w.id ? w.id : 0);
          if (t >= _debut) {
            _seances++;
            _joursActifs[new Date(t).toDateString()] = true;
          }
        });
      });
      var _pct = null;
      try {
        if (window.AwakFamilyGoal && typeof window.AwakFamilyGoal.status === 'function') {
          var _st = window.AwakFamilyGoal.status();
          if (_st && typeof _st.pct === 'number') _pct = Math.round(_st.pct);
        }
      } catch (e) { _awkE(e); }
      var _bits = ['🏋️ ' + _seances + ' séance' + (_seances > 1 ? 's' : ''),
                   '🔥 ' + Object.keys(_joursActifs).length + ' jour' + (Object.keys(_joursActifs).length > 1 ? 's' : '') + ' actif' + (Object.keys(_joursActifs).length > 1 ? 's' : '')];
      if (_pct !== null) _bits.push('🎯 ' + _pct + ' % de l\'objectif');
      recap = '<div style="background:rgba(236,72,153,0.06);border:1px solid rgba(236,72,153,0.16);border-radius:12px;padding:9px 12px;margin-bottom:12px;">'
        + '<div style="font-size:0.6em;color:#ec4899;font-weight:800;letter-spacing:1px;margin-bottom:4px;">CETTE SEMAINE</div>'
        + '<div style="font-size:0.78em;color:#e2e8f0;">' + _bits.join('<span style="color:#7c8aa0;"> · </span>') + '</div>'
        + '</div>';
    } catch (e) { recap = ''; }

    // Boutons d'ajout pour les profils encore liables
    var addBlock = '';
    if (linkable.length) {
      var chips = linkable.map(function (p) {
        return '<button onclick="AwakFamilyEdit(\'' + p.id + '\')" style="display:flex;align-items:center;gap:7px;padding:9px 13px;border:1px dashed rgba(236,72,153,0.4);border-radius:10px;cursor:pointer;background:rgba(236,72,153,0.06);color:#e2e8f0;font-size:0.78em;font-weight:700;">'
          + _av(p.avatar, 22) + ' ' + esc(p.name) + ' <span style="color:#ec4899;">+</span></button>';
      }).join('');
      addBlock = '<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.06);">'
        + '<div style="font-size:0.72em;color:#94a3b8;font-weight:700;margin-bottom:9px;">Préciser le lien (facultatif) :</div>'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap;">' + chips + '</div></div>';
    }

    return '<div style="background:linear-gradient(160deg,#1a1018,#0d0d12);border:1px solid rgba(236,72,153,0.25);border-radius:18px;padding:18px;margin-bottom:14px;box-shadow:0 4px 24px rgba(236,72,153,0.08);">'
      + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">'
      +   '<span style="display:inline-flex;width:38px;height:38px;border-radius:11px;align-items:center;justify-content:center;background:rgba(236,72,153,0.14);">' + _ic('groupe', 20, '#f9a8d4') + '</span>'
      +   '<div><div style="font-size:0.62em;font-weight:800;letter-spacing:0.5px;color:#ec4899;">MA FAMILLE</div>'
      +   '<div style="font-size:1.02em;font-weight:900;color:#fff;">Ma famille</div></div>'
      + '</div>'
      + recap
      + rows
      + addBlock
      + '</div>';
  }

  // ── Modale de choix de relation ────────────────────────────────────
  window.AwakFamilyEdit = function (otherId) {
    var m = meta(otherId);
    var existing = relationOf(currentId(), otherId);
    var buttons = OFFERABLE.map(function (key) {
      var t = REL_TYPES[key];
      var isCurrent = existing && existing.type === key;
      return '<button onclick="AwakFamilyPick(\'' + otherId + '\',\'' + key + '\')" style="'
        + 'display:flex;align-items:center;gap:10px;width:100%;padding:13px;margin-bottom:8px;border-radius:12px;cursor:pointer;'
        + 'border:1.5px solid ' + (isCurrent ? '#ec4899' : 'rgba(255,255,255,0.1)') + ';'
        + 'background:' + (isCurrent ? 'rgba(236,72,153,0.12)' : 'rgba(255,255,255,0.03)') + ';color:#fff;font-size:0.9em;font-weight:700;text-align:left;">'
        + '<span style="display:inline-flex;width:30px;height:30px;border-radius:9px;align-items:center;justify-content:center;background:rgba(236,72,153,0.12);flex-shrink:0;">' + _ic(t.ico, 16, '#f9a8d4') + '</span> ' + t.vue
        + (isCurrent ? ' <span style="margin-left:auto;color:#ec4899;">✓</span>' : '')
        + '</button>';
    }).join('');

    var removeBtn = existing
      ? '<button onclick="AwakFamilyRemove(\'' + otherId + '\')" style="width:100%;margin-top:6px;padding:11px;border:none;border-radius:10px;cursor:pointer;background:rgba(239,68,68,0.1);color:#f87171;font-size:0.8em;font-weight:700;">Retirer ce lien</button>'
      : '';

    var overlay = document.createElement('div');
    // 🧹 Fermer toute autre modale famille avant d'ouvrir celle-ci.
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    overlay.id = 'awakFamilyModal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
    overlay.onclick = function (e) { if (e.target === overlay) overlay.remove(); };
    overlay.innerHTML = '<div style="background:linear-gradient(160deg,#1a1018,#0d0d12);border:1px solid rgba(236,72,153,0.3);border-radius:20px;padding:22px;max-width:360px;width:100%;box-shadow:0 8px 40px rgba(0,0,0,0.6);">'
      + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">'
      +   _av(m.avatar, 36)
      +   '<div><div style="font-size:0.62em;color:#ec4899;font-weight:800;letter-spacing:0.5px;">POUR TOI, ' + esc(m.name).toUpperCase() + ' EST…</div>'
      +   '<div style="font-size:1.1em;font-weight:900;color:#fff;">' + esc(m.name) + '</div></div>'
      + '</div>'
      + buttons
      + removeBtn
      + '<button onclick="document.getElementById(\'awakFamilyModal\').remove()" style="width:100%;margin-top:6px;padding:10px;border:none;border-radius:10px;cursor:pointer;background:transparent;color:#8391a7;font-size:0.8em;">Annuler</button>'
      + '</div>';
    document.body.appendChild(overlay);
  };

  window.AwakFamilyPick = function (otherId, type) {
    setRelation(otherId, type);
    var el = document.getElementById('awakFamilyModal'); if (el) el.remove();
    var m = meta(otherId);
    var t = REL_TYPES[type];
    if (typeof window.showToast === 'function') window.showToast('Lien défini : ' + m.name + ' — ' + t.vue, 'success', 3000);
    if (typeof window.renderFamilyTab === 'function') window.renderFamilyTab();
  };

  window.AwakFamilyRemove = function (otherId) {
    removeRelation(otherId);
    var el = document.getElementById('awakFamilyModal'); if (el) el.remove();
    if (typeof window.showToast === 'function') window.showToast('Lien retiré.', 'info', 2000);
    if (typeof window.renderFamilyTab === 'function') window.renderFamilyTab();
  };

  // Carte des rappels : membres liés qui traînent + bouton Encourager.
  function renderNudgeCard() {
    if (allProfiles().length < 2) return '';
    var list = membersNeedingNudge();
    if (!list.length) {
      // Tout le monde est actif : petit encart positif (uniquement s'il y a des liens)
      if (!myRelations().length) return '';
      return '<div style="background:linear-gradient(160deg,#0f1a12,#0d0d12);border:1px solid rgba(34,197,94,0.25);border-radius:18px;padding:16px;margin-bottom:14px;">'
        + '<div style="display:flex;align-items:center;gap:9px;">'
        +   '<span style="font-size:1.5em;">🌟</span>'
        +   '<div><div style="font-size:0.9em;font-weight:800;color:#4ade80;">Famille en mouvement 🌟</div>'
        +   '<div style="font-size:0.74em;color:#94a3b8;">Tout le monde a bougé récemment. Beau travail à tous.</div></div>'
        + '</div></div>';
    }

    var rows = list.map(function (x) {
      var st = x.status;
      // 🎨 Pas de ROUGE : un membre qui n'a pas bougé n'est pas en faute. Le rouge
      // est une couleur d'alerte, elle transforme une invitation en reproche.
      var color = st.level === 'inactive' || st.level === 'never' ? '#a78bfa' : '#f59e0b';
      // 📝 Formulations tournées vers l'action à venir, pas vers le manquement passé.
      var when;
      if (st.level === 'never') when = 'Sa première séance l\'attend';
      else if (st.days === 0) when = 'Pas encore bougé aujourd\'hui';
      else if (st.days === 1) when = 'A bougé hier';
      else if (st.days <= 6) when = 'N\'a pas encore bougé cette semaine';
      else when = 'Ça fait un moment — un petit mot ?';
      return '<div style="display:flex;align-items:center;gap:11px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.05);">'
        + '<div style="flex-shrink:0;position:relative;">' + _av(x.member.avatar, 32)
        +   '<span style="position:absolute;bottom:-2px;right:-2px;width:11px;height:11px;border-radius:50%;background:' + color + ';border:2px solid #0d0d12;"></span>'
        + '</div>'
        + '<div style="flex:1;min-width:0;">'
        +   '<div style="font-size:0.9em;font-weight:800;color:#fff;">' + esc(x.member.name) + ' <span style="font-size:0.8em;color:#94a3b8;font-weight:600;">' + x.relation.emoji + '</span></div>'
        +   '<div style="font-size:0.72em;color:' + color + ';">' + when + '</div>'
        + '</div>'
        + '<button onclick="AwakFamilyNudge(\'' + x.member.id + '\')" style="background:linear-gradient(135deg,#8b5cf6,#6d28d9);border:none;color:#fff;border-radius:9px;padding:7px 13px;font-size:0.74em;font-weight:800;cursor:pointer;flex-shrink:0;">👏 Encourager</button>'
        + '</div>';
    }).join('');

    return '<div style="background:linear-gradient(160deg,#1a1018,#0d0d12);border:1px solid rgba(245,158,11,0.25);border-radius:18px;padding:18px;margin-bottom:14px;">'
      + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">'
      +   '<span style="font-size:1.4em;">🔔</span>'
      +   '<div><div style="font-size:0.62em;font-weight:800;letter-spacing:0.5px;color:#f59e0b;">ENCOURAGEMENTS</div>'
      +   '<div style="font-size:1em;font-weight:900;color:#fff;">Ils ont besoin d\'un coup de pouce</div></div>'
      + '</div>'
      + rows
      + '</div>';
  }

  // 💬 CHOIX DU MESSAGE — l'app envoyait auparavant un message TIRÉ AU HASARD,
  // sans rien demander. On propose désormais le réservoir adapté à la relation,
  // plus un message libre.
  window.AwakFamilyNudge = function (memberId) {
    var rel = relationOf(currentId(), memberId);
    var m = meta(memberId);
    var choix = nudgeChoix(rel ? rel.type : 'autre', m.name);

    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    var old = document.getElementById('awakNudgePick');
    if (old) old.remove();

    var lignes = choix.map(function (txt, i) {
      return '<button onclick="AwakFamilyNudgeEnvoyer(\'' + esc(memberId) + '\',' + i + ')" '
        + 'style="width:100%;text-align:left;margin-bottom:8px;padding:13px 14px;border-radius:13px;cursor:pointer;'
        + 'background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.25);color:#e8e2ff;'
        + 'font-size:0.88em;font-weight:700;line-height:1.4;font-family:inherit;">' + esc(txt) + '</button>';
    }).join('');

    var ov = document.createElement('div');
    ov.id = 'awakNudgePick';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.88);backdrop-filter:blur(9px);'
      + 'z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    ov.innerHTML = '<div style="background:linear-gradient(160deg,#16121f,#0d0d12);border:1px solid rgba(139,92,246,0.3);'
      + 'border-radius:20px;max-width:420px;width:100%;max-height:88vh;display:flex;flex-direction:column;'
      + 'box-shadow:0 8px 40px rgba(0,0,0,0.6);overflow:hidden;">'
      + '<div style="padding:16px 18px 12px;flex-shrink:0;border-bottom:1px solid rgba(139,92,246,0.2);'
      +   'display:flex;align-items:center;gap:11px;">'
      +   '<span style="flex-shrink:0;">' + _av(m.avatar, 38) + '</span>'
      +   '<div style="min-width:0;flex:1;">'
      +     '<div style="font-size:0.58em;color:#a78bfa;font-weight:900;letter-spacing:2px;">ENCOURAGEMENT</div>'
      +     '<div style="font-size:0.98em;font-weight:900;color:#fff;overflow:hidden;text-overflow:ellipsis;'
      +       'white-space:nowrap;">Pour ' + esc(m.name) + '</div>'
      +   '</div>'
      +   '<button onclick="document.getElementById(\'awakNudgePick\').remove()" '
      +     'style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:#94a3b8;'
      +     'border-radius:10px;width:32px;height:32px;min-height:auto;font-size:1.05em;font-weight:800;'
      +     'cursor:pointer;flex-shrink:0;line-height:1;">×</button>'
      + '</div>'
      + '<div style="flex:1;overflow-y:auto;padding:14px 16px 18px;-webkit-overflow-scrolling:touch;">'
      +   '<div style="font-size:0.72em;color:#94a3b8;margin-bottom:11px;">Choisis ton message :</div>'
      +   lignes
      +   '<div style="font-size:0.58em;letter-spacing:1.6px;color:#8391a7;font-weight:900;margin:16px 0 7px;">OU ÉCRIS LE TIEN</div>'
      +   '<textarea id="awakNudgeLibre" rows="2" maxlength="140" placeholder="Ton message…" '
      +     'style="width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);'
      +     'color:#e8f0f8;border-radius:12px;padding:11px 13px;font-size:0.86em;font-weight:600;'
      +     'font-family:inherit;box-sizing:border-box;resize:vertical;line-height:1.45;"></textarea>'
      +   '<button onclick="AwakFamilyNudgeEnvoyer(\'' + esc(memberId) + '\',-1)" '
      +     'style="width:100%;margin-top:9px;padding:13px;border:none;border-radius:13px;cursor:pointer;'
      +     'background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;font-weight:900;font-size:0.9em;'
      +     'font-family:inherit;">Envoyer mon message</button>'
      + '</div></div>';
    document.body.appendChild(ov);
  };

  // Envoi effectif : index >= 0 = message proposé, -1 = message libre.
  window.AwakFamilyNudgeEnvoyer = function (memberId, index) {
    var rel = relationOf(currentId(), memberId);
    var m = meta(memberId);
    var msg;
    if (index === -1) {
      var champ = document.getElementById('awakNudgeLibre');
      msg = champ ? (champ.value || '').trim() : '';
      if (!msg) {
        if (typeof window.showToast === 'function') window.showToast('✍️ Écris un message d\'abord', 'info', 2500);
        return;
      }
    } else {
      msg = nudgeChoix(rel ? rel.type : 'autre', m.name)[index] || nudgeMessage(rel ? rel.type : 'autre', m.name);
    }

    var pick = document.getElementById('awakNudgePick');
    if (pick) pick.remove();

    // 🏅 Badge « Toujours là » : compté ici, à l'envoi effectif.
    // v1540 : au plus UN encouragement compté par membre et par jour (avant : sans limite)
    try {
      var _jour = new Date().toDateString(), _cle = currentId() + '>' + memberId;
      var _faits = JSON.parse(localStorage.getItem('awakNudgeBadgeJour') || '{}');
      if (_faits[_cle] !== _jour) {
        _faits[_cle] = _jour;
        localStorage.setItem('awakNudgeBadgeJour', JSON.stringify(_faits));
        if (typeof window.AwakFamBadgeInc === 'function') window.AwakFamBadgeInc('encouragements', 1);
      }
    } catch (e) { _awkE(e); }

    // 📬 Déposer l'encouragement dans la boîte du destinataire : les profils
    // partagent le même appareil, il le verra en prenant la main.
    var delivered = sendNudge(memberId, msg);

    var overlay = document.createElement('div');
    // 🧹 Fermer toute autre modale famille avant d'ouvrir celle-ci.
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    overlay.id = 'awakNudgeModal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
    overlay.onclick = function (e) { if (e.target === overlay) overlay.remove(); };
    overlay.innerHTML = '<div style="background:linear-gradient(160deg,#16121f,#0d0d12);border:1px solid rgba(139,92,246,0.3);border-radius:20px;padding:24px;max-width:340px;width:100%;text-align:center;box-shadow:0 8px 40px rgba(0,0,0,0.6);">'
      + '<div style="font-size:2.6em;margin-bottom:8px;">' + _av(m.avatar, 44) + '</div>'
      + '<div style="font-size:0.62em;color:#a78bfa;font-weight:800;letter-spacing:0.5px;margin-bottom:4px;">MESSAGE POUR ' + esc(m.name).toUpperCase() + '</div>'
      + '<div style="font-size:1.05em;font-weight:700;color:#fff;line-height:1.5;margin-bottom:14px;">« ' + esc(msg) + ' »</div>'
      + (delivered
          ? '<div style="font-size:0.74em;color:#4ade80;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.25);border-radius:9px;padding:8px 10px;margin-bottom:16px;line-height:1.4;">📬 Envoyé ! ' + esc(m.name) + ' le verra en ouvrant son profil.</div>'
          : '<div style="font-size:0.72em;color:#8391a7;margin-bottom:16px;">Transmets-lui ce message.</div>')
      + '<button onclick="document.getElementById(\'awakNudgeModal\').remove()" style="width:100%;padding:12px;border:none;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;font-weight:800;font-size:0.9em;">Compris 💪</button>'
      + '</div>';
    document.body.appendChild(overlay);
  };

  /* ═══════════════════════════════════════════════════════════════════
     BOÎTE DE RÉCEPTION DES ENCOURAGEMENTS (v623)
     Les profils partagent l'appareil : un encouragement est déposé dans une
     clé globale et s'affiche au destinataire quand il prend la main.
     ═══════════════════════════════════════════════════════════════════ */
  function _loadNudges() {
    try { var a = JSON.parse(localStorage.getItem(NUDGE_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function _saveNudges(arr) {
    try { localStorage.setItem(NUDGE_KEY, JSON.stringify((arr || []).slice(-60))); } catch (e) { _awkE(e); }
  }

  // Dépose un encouragement pour `toId`. Retourne false si impossible.
  function sendNudge(toId, msg) {
    var from = currentId();
    if (!from || !toId || from === toId) return false;
    var me = meta(from);
    var all = _loadNudges();
    all.push({
      to: toId, from: from,
      fromName: (me && me.name) || 'Un proche',
      fromAvatar: (me && me.avatar) || '\u{1F464}',
      msg: msg || '', ts: Date.now(), seen: false
    });
    _saveNudges(all);
    return true;
  }

  // Encouragements non lus destinés au profil actif.
  function pendingNudges() {
    var me = currentId();
    if (!me) return [];
    return _loadNudges().filter(function (n) { return n && n.to === me && !n.seen; });
  }

  function markNudgesSeen() {
    var me = currentId();
    if (!me) return;
    var all = _loadNudges();
    all.forEach(function (n) { if (n && n.to === me) n.seen = true; });
    _saveNudges(all);
  }

  // Bandeau d'accueil : « X t'encourage ! »
  function renderInboxBanner() {
    var list = pendingNudges();
    if (!list.length) return '';
    var last = list[list.length - 1];
    var extra = list.length > 1 ? ' <span style="color:#a78bfa;">(+' + (list.length - 1) + ' autre' + (list.length > 2 ? 's' : '') + ')</span>' : '';
    return '<div onclick="AwakFamilyNudgeOpenInbox()" style="margin-bottom:14px;padding:14px 16px;border-radius:16px;cursor:pointer;background:linear-gradient(135deg,rgba(139,92,246,0.14),rgba(109,40,217,0.06));border:1px solid rgba(139,92,246,0.4);">'
      + '<div style="display:flex;align-items:center;gap:12px;">'
      +   '<div style="flex-shrink:0;">' + _av(last.fromAvatar, 36) + '</div>'
      +   '<div style="flex:1;min-width:0;">'
      +     '<div style="font-size:0.6em;color:#a78bfa;font-weight:900;letter-spacing:1.5px;">📬 ENCOURAGEMENT REÇU</div>'
      +     '<div style="font-size:0.88em;font-weight:800;color:#fff;margin-top:2px;">' + esc(last.fromName) + ' t\'encourage !' + extra + '</div>'
      +   '</div>'
      +   '<div style="font-size:1.1em;color:#8b5cf6;">›</div>'
      + '</div></div>';
  }

  function updateInboxBanner() {
    var host = document.getElementById('familyNudgeInbox');
    if (host) host.innerHTML = renderInboxBanner();
  }

  // Ouvre les messages reçus, puis les marque comme lus.
  window.AwakFamilyNudgeOpenInbox = function () {
    var list = pendingNudges();
    if (!list.length) return;
    var items = list.slice().reverse().map(function (n) {
      return '<div style="background:rgba(255,255,255,0.04);border-radius:12px;padding:12px;margin-bottom:8px;text-align:left;">'
        + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">'
        +   _av(n.fromAvatar, 26)
        +   '<span style="font-size:0.8em;font-weight:800;color:#c4b5fd;">' + esc(n.fromName) + '</span>'
        + '</div>'
        + '<div style="font-size:0.9em;color:#fff;line-height:1.5;">« ' + esc(n.msg) + ' »</div>'
        + '</div>';
    }).join('');

    var overlay = document.createElement('div');
    // 🧹 Fermer toute autre modale famille avant d'ouvrir celle-ci.
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    overlay.id = 'awakInboxModal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
    overlay.onclick = function (e) { if (e.target === overlay) _closeInbox(); };
    overlay.innerHTML = '<div style="background:linear-gradient(160deg,#16121f,#0d0d12);border:1px solid rgba(139,92,246,0.3);border-radius:20px;padding:22px;max-width:380px;width:100%;max-height:85vh;overflow-y:auto;box-shadow:0 8px 40px rgba(0,0,0,0.6);">'
      + '<div style="text-align:center;font-size:2em;margin-bottom:4px;">📬</div>'
      + '<div style="text-align:center;font-size:1.05em;font-weight:900;color:#fff;margin-bottom:16px;">Ta famille t\'encourage</div>'
      + items
      + '<button onclick="AwakFamilyNudgeCloseInbox()" style="width:100%;margin-top:8px;padding:12px;border:none;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;font-weight:800;font-size:0.9em;">Merci ! 💪</button>'
      + '</div>';
    document.body.appendChild(overlay);
  };

  function _closeInbox() {
    markNudgesSeen();
    var el = document.getElementById('awakInboxModal');
    if (el) el.remove();
    updateInboxBanner();
  }
  window.AwakFamilyNudgeCloseInbox = _closeInbox;

  window.AwakFamily.sendNudge = sendNudge;
  window.AwakFamily.pendingNudges = pendingNudges;
  window.AwakFamily.renderInboxBanner = renderInboxBanner;
  window.AwakFamily.updateInboxBanner = updateInboxBanner;

  window.AwakFamily.renderNudgeCard = renderNudgeCard;
  window.AwakFamily.renderCard = renderCard;
})();
