/* ═══════════════════════════════════════════════════════════════════
   DÉFIS FAMILIAUX — défier un membre lié (pour le fun)
   ───────────────────────────────────────────────────────────────────
   Le profil actif défie un membre lié sur 7 jours. La progression des deux
   se calcule à partir des séances DÉJÀ enregistrées (profile_<id>_workoutHistory)
   — aucun geste spécial requis. 100 % local, même appareil.
   Clé GLOBALE partagée « awakFamilyChallenges » (hors GAME_KEYS).
   Le gagnant remporte un simple titre (pour le fun, pas de récompense).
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

  var CH_KEY = 'awakFamilyChallenges';
  var DURATION_DAYS = 7;

  // Types de défis. metric(entry) extrait la valeur d'une séance ; on cumule
  // sur la fenêtre de 7 jours. « higher wins ».
  var CH_TYPES = {
    sessions: {
      label: 'Le plus de séances',
      emoji: '🔥',
      desc: 'Qui enchaîne le plus de séances en 7 jours ?',
      unit: 'séances',
      metric: function () { return 1; }
    },
    volume: {
      label: 'Le plus gros volume',
      emoji: '🏋️',
      desc: 'Qui soulève le plus de poids au total en 7 jours ?',
      // v1311 : volume en kg (awakVolKg), affiché dans l'unité choisie
      get unit() { try { return typeof weightUnit === 'function' ? weightUnit() : 'kg'; } catch (x) { return 'kg'; } },
      metric: function (e) {
        var kg = window.awakVolKg ? awakVolKg(e) : Math.max(0, e.volume || 0);
        try { return Math.round(typeof fmtWeightVal === 'function' ? fmtWeightVal(kg) : kg); } catch (x) { return Math.round(kg); }
      }
    },
    duration: {
      label: 'Le plus de temps',
      emoji: '⏱️',
      desc: 'Qui passe le plus de temps à s\'entraîner en 7 jours ?',
      unit: 'min',
      metric: function (e) { return Math.max(0, e.duration || 0); }
    },
    exercises: {
      label: 'Le plus d\'exercices',
      emoji: '🎯',
      desc: 'Qui réalise le plus d\'exercices au total en 7 jours ?',
      unit: 'exos',
      metric: function (e) {
        var n = e.exercises;
        if (typeof n === 'number') return Math.max(0, n);
        if (Array.isArray(n)) return n.length;
        return 0;
      }
    },
    calories: {
      label: 'Le plus de calories',
      emoji: '⚡',
      desc: 'Qui brûle le plus de calories au total en 7 jours ?',
      unit: 'cal',
      metric: function (e) { return Math.max(0, e.calories || 0); }
    },
    regular: {
      label: 'Le plus régulier',
      emoji: '📅',
      desc: 'Qui s\'entraîne le plus de jours différents en 7 jours ?',
      unit: 'jours',
      aggregate: function (entries) {
        var days = {};
        entries.forEach(function (e) {
          var t = e.date ? Date.parse(e.date) : (e.id || 0);
          if (!t) return;
          var d = new Date(t);
          days[d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate()] = true;
        });
        return Object.keys(days).length;
      }
    },
    streak: {
      label: 'La plus longue série',
      emoji: '📈',
      desc: 'Qui enchaîne le plus de jours consécutifs en 7 jours ?',
      unit: 'j d\'affilée',
      aggregate: function (entries) {
        var daySet = {};
        entries.forEach(function (e) {
          var t = e.date ? Date.parse(e.date) : (e.id || 0);
          if (!t) return;
          var d = new Date(t); d.setHours(0, 0, 0, 0);
          daySet[d.getTime()] = true;
        });
        var days = Object.keys(daySet).map(Number).sort(function (a, b) { return a - b; });
        if (!days.length) return 0;
        var best = 1, cur = 1, DAY = 86400000;
        for (var i = 1; i < days.length; i++) {
          if (days[i] - days[i - 1] === DAY) { cur++; if (cur > best) best = cur; }
          else cur = 1;
        }
        return best;
      }
    }
  };
  var OFFERABLE = ['sessions', 'volume', 'duration', 'exercises', 'calories', 'regular', 'streak'];

  // ── Persistance ────────────────────────────────────────────────────
  function load() {
    try {
      var raw = localStorage.getItem(CH_KEY);
      if (!raw) return [];
      var a = JSON.parse(raw);
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function save(a) { try { localStorage.setItem(CH_KEY, JSON.stringify(a || [])); return true; } catch (e) { return false; } }

  function _currentId() {
    try { if (typeof window.getCurrentProfileId === 'function') return window.getCurrentProfileId(); } catch (e) { _awkE(e); }
    try { return localStorage.getItem('currentProfileId'); } catch (e) { _awkE(e); }
    return null;
  }
  function _meta(id) {
    try {
      if (window.AwakFamily && typeof window.AwakFamily._meta === 'function') return window.AwakFamily._meta(id);
    } catch (e) { _awkE(e); }
    return { id: id, name: 'Membre', avatar: '🙂' };
  }

  // Historique d'un profil (repli clé non préfixée pour le profil actif).
  function _history(profileId) {
    try {
      var raw = localStorage.getItem('profile_' + profileId + '_workoutHistory');
      if (!raw && profileId === _currentId()) raw = localStorage.getItem('workoutHistory');
      if (!raw) return [];
      var h = JSON.parse(raw);
      return Array.isArray(h) ? h : [];
    } catch (e) { return []; }
  }

  function _entryTs(e) {
    if (!e) return 0;
    if (e.date) { var t = Date.parse(e.date); if (t) return t; }
    return e.id || 0;
  }

  // Score d'un profil pour un défi (cumul de la métrique sur la fenêtre).
  function _score(profileId, type, startTs, endTs) {
    var def = CH_TYPES[type] || CH_TYPES.sessions;
    // Séances du profil dans la fenêtre du défi
    var inWindow = _history(profileId).filter(function (e) {
      var ts = _entryTs(e);
      return ts >= startTs && ts <= endTs;
    });
    // Type à métrique GLOBALE (régularité, série de jours…) : on passe toutes
    // les séances de la fenêtre d'un coup.
    if (typeof def.aggregate === 'function') {
      return Math.round(def.aggregate(inWindow) || 0);
    }
    // Type CUMULATIF : on additionne la métrique de chaque séance.
    var total = 0;
    inWindow.forEach(function (e) { total += def.metric(e) || 0; });
    return Math.round(total);
  }

  // ── API défis ──────────────────────────────────────────────────────

  // Créer un défi entre le profil actif et opponentId.
  function create(opponentId, type) {
    var me = _currentId();
    if (!me || !opponentId || me === opponentId) return false;
    if (!CH_TYPES[type]) return false;
    // 🧒 SÉCURITÉ ENFANT — dans les DEUX SENS.
    // ⚠️ Avant, seul le type « volume » était bloqué : un adulte pouvait donc
    // défier un enfant sur les séances, la durée, les calories… Or ce sont
    // tous des défis de PERFORMANCE entre deux corps qui n'ont rien de
    // comparable, et l'enfant perd d'avance.
    // Reste autorisé : « regular » (le plus régulier), qui mesure l'assiduité
    // et non la performance — c'est justement ce qu'on veut encourager.
    var COMPETITIFS = ['volume', 'sessions', 'duration', 'exercises', 'calories'];
    if (COMPETITIFS.indexOf(type) !== -1) {
      try {
        if (window.AwakYouth) {
          var cibleEnfant = (typeof window.AwakYouth.isChildProfile === 'function')
            && window.AwakYouth.isChildProfile(opponentId);
          var moiEnfant = (typeof window.AwakYouth.isChild === 'function')
            && window.AwakYouth.isChild();
          if (cibleEnfant || moiEnfant) return false;
        }
      } catch (e) { _awkE(e); }
    }
    var list = load();
    // Un seul défi actif à la fois entre deux mêmes profils
    var now = Date.now();
    list = list.filter(function (c) {
      var pair = (c.a === me && c.b === opponentId) || (c.a === opponentId && c.b === me);
      return !(pair && c.endsAt > now);   // retirer un défi actif existant entre eux
    });
    list.push({
      id: 'ch_' + now,
      a: me, b: opponentId,
      type: type,
      startsAt: now,
      endsAt: now + DURATION_DAYS * 86400000
    });
    save(list);
    return true;
  }


  // ══════════════════════════════════════════════════════════════════
  // 🤝 DÉFIS COOPÉRATIFS — « nous contre l'objectif »
  // ------------------------------------------------------------------
  // Les défis existants sont tous « moi contre toi ». Or le mot famille
  // appelle l'inverse : un but commun où la réussite de l'un profite à
  // tous. C'est aussi cohérent avec le thème du jeu — porter ensemble
  // plutôt que seul — et bien plus adapté quand un enfant participe.
  // Les défis compétitifs restent disponibles, ils ne sont pas remplacés.
  // ══════════════════════════════════════════════════════════════════
  var COOP_KEY = 'awakFamilyCoop';
  var COOP_TYPES = {
    coop_sessions: {
      label: 'Séances en équipe',
      emoji: '🤝',
      desc: 'Cumuler des séances tous ensemble cette semaine.',
      unit: 'séances',
      paliers: [10, 20, 35],
      metric: function () { return 1; }
    },
    coop_minutes: {
      label: 'Minutes cumulées',
      emoji: '⏱️',
      desc: 'Additionner votre temps d\'entraînement à tous.',
      unit: 'min',
      paliers: [150, 300, 500],
      metric: function (e) { return Math.max(0, e.duration || 0); }
    },
    coop_chacun: {
      label: 'Tout le monde participe',
      emoji: '🌟',
      desc: 'Chaque membre fait au moins 2 séances cette semaine.',
      unit: 'membres',
      paliers: [0],
      metric: function () { return 1; }
    }
  };

  function coopLoad() {
    try { return JSON.parse(localStorage.getItem(COOP_KEY) || 'null'); }
    catch (e) { return null; }
  }
  function coopSave(o) {
    try {
      if (o) localStorage.setItem(COOP_KEY, JSON.stringify(o));
      else localStorage.removeItem(COOP_KEY);
    } catch (e) { _awkE(e); }
  }

  // Crée un défi coopératif de 7 jours (un seul à la fois).
  function coopCreate(type, cible) {
    var d = COOP_TYPES[type];
    if (!d) return false;
    var now = Date.now();
    coopSave({
      type: type,
      cible: cible || d.paliers[0],
      startsAt: now,
      endsAt: now + DURATION_DAYS * 86400000
    });
    return true;
  }
  function coopCancel() { coopSave(null); }

  // Progression : contribution de CHAQUE membre, additionnée.
  // 🎉 QUI A DÉJÀ VU LA RÉUSSITE (même mécanisme que l'objectif commun).
  // ⚠️ `awakCoopWin_<startsAt>` est GLOBAL au défi : il évite de recompter
  // le badge, mais ne dit rien sur les profils. Chacun doit être averti à
  // sa première connexion après l'atteinte.
  function _coopVuPar() {
    try { return JSON.parse(localStorage.getItem('awakCoopVu') || '{}'); }
    catch (e) { return {}; }
  }
  function _coopDejaVu(id, profileId) {
    var v = _coopVuPar();
    return !!(v[id] && v[id][profileId]);
  }
  window.AwakCoopMarquerVu = function () {
    try {
      var c = coopLoad();
      if (!c) return;
      var id = c.startsAt || 'c', p = _currentId();
      var v = _coopVuPar();
      if (!v[id]) v[id] = {};
      v[id][p] = true;
      localStorage.setItem('awakCoopVu', JSON.stringify(v));
    } catch (e) { _awkE(e); }
  };
  // 🏁 Clore un défi coopératif réussi : il restait affiché sans fin.
  window.AwakCoopClore = function () {
    try {
      if (typeof showConfirm === 'function') {
        showConfirm('Clore ce défi ? Le badge gagné est conservé.',
          function () { coopCancel(); if (window.renderFamilyTab) renderFamilyTab(); },
          null, { title: 'Défi terminé', confirmLabel: 'Clore' });
      } else { coopCancel(); if (window.renderFamilyTab) renderFamilyTab(); }
    } catch (e) { _awkE(e); }
  };

  function coopStatus() {
    var c = coopLoad();
    if (!c) return null;
    var d = COOP_TYPES[c.type];
    if (!d) return null;
    var expire = Date.now() > c.endsAt;

    var perMember = [], total = 0, participants = 0;
    // v1540 : membres de la famille (profils liés), pas tous les profils de l'appareil
    var _fam = (typeof window.awkFamilleMembres === 'function') ? window.awkFamilleMembres() : (window.getAllProfiles ? window.getAllProfiles() : []);
    _fam.forEach(function (p) {
      var v = 0, seances = 0;
      var hist = [];
      try {
        // Clé réelle : « profile_<id>_workoutHistory » ; le profil ACTIF utilise
        // « workoutHistory ». Sans ce repli, sa contribution serait invisible.
        var raw = localStorage.getItem('profile_' + p.id + '_workoutHistory');
        if (!raw && typeof _currentId === 'function' && p.id === _currentId()) {
          raw = localStorage.getItem('workoutHistory');
        }
        hist = JSON.parse(raw || '[]') || [];
      } catch (e) { hist = []; }
      hist.forEach(function (e) {
        var t = e && e.date ? Date.parse(e.date) : (e && e.id ? e.id : 0);
        if (t >= c.startsAt && t <= c.endsAt) { v += d.metric(e); seances++; }
      });
      if (seances > 0) {
        perMember.push({ id: p.id, name: p.name || 'Membre', avatar: p.avatar || '🙂', value: v, seances: seances });
        if (seances >= 2) participants++;
      }
      total += v;
    });
    perMember.sort(function (a, b) { return b.value - a.value; });

    // « Tout le monde participe » se juge au nombre de membres à ≥2 séances
    var atteint, pct;
    if (c.type === 'coop_chacun') {
      var nb = _fam.length;   // v1540 : chaque membre de la famille (avant : chaque profil de l'appareil)
      atteint = nb > 0 && participants >= nb;
      pct = nb > 0 ? Math.min(100, Math.round(participants / nb * 100)) : 0;
      total = participants;
    } else {
      atteint = total >= c.cible;
      pct = c.cible > 0 ? Math.min(100, Math.round(total / c.cible * 100)) : 0;
    }
    // 🏅 Badge « Esprit d'équipe » — compté UNE FOIS par défi, quand la cible
    // est atteinte. Le drapeau est indexé sur startsAt, identifiant unique du
    // défi en cours : sans lui, chaque affichage de la carte recompterait.
    try {
      if (atteint) {
        var _kc = 'awakCoopWin_' + c.startsAt;
        if (localStorage.getItem(_kc) !== '1') {
          localStorage.setItem(_kc, '1');
          if (typeof window.AwakFamBadgeInc === 'function') {
            window.AwakFamBadgeInc('coopsFinis', 1);
          }
        }
      }
    } catch (e) { _awkE(e); }

    return {
      type: c.type, def: d, cible: c.cible, total: total, pct: pct,
      atteint: atteint, expire: expire, perMember: perMember,
      // 🆕 Vrai si CE profil n'a pas encore vu l'annonce de réussite.
      nouveauPourMoi: atteint && !_coopDejaVu(c.startsAt || 'c', _currentId()),
      daysLeft: Math.max(0, Math.ceil((c.endsAt - Date.now()) / 86400000))
    };
  }

  function cancel(challengeId) {
    var list = load().filter(function (c) { return c.id !== challengeId; });
    save(list);
  }

  // Nettoyer les défis vers des profils supprimés.
  function pruneOrphans() {
    var ids = {};
    try { (window.getAllProfiles ? window.getAllProfiles() : []).forEach(function (p) { ids[p.id] = true; }); } catch (e) { _awkE(e); }
    var list = load();
    var kept = list.filter(function (c) { return ids[c.a] && ids[c.b]; });
    if (kept.length !== list.length) save(kept);
    return kept;
  }

  // Défis impliquant le profil actif, avec scores calculés.
  function myChallenges() {
    var me = _currentId();
    if (!me) return [];
    pruneOrphans();
    var now = Date.now();
    return load().filter(function (c) { return c.a === me || c.b === me; })
      .map(function (c) {
        var opp = (c.a === me) ? c.b : c.a;
        var def = CH_TYPES[c.type] || CH_TYPES.sessions;
        var myScore = _score(me, c.type, c.startsAt, c.endsAt);
        var oppScore = _score(opp, c.type, c.startsAt, c.endsAt);
        var ended = now > c.endsAt;
        var daysLeft = Math.max(0, Math.ceil((c.endsAt - now) / 86400000));
        var leader = myScore === oppScore ? null : (myScore > oppScore ? me : opp);

        // 🏅 VICTOIRE ENREGISTRÉE — les défis terminés ne laissaient aucune
        // trace : le tableau ne garde que les défis en cours, donc « 5 défis
        // gagnés » était incalculable. On compte la victoire UNE SEULE FOIS,
        // via un drapeau par défi, au moment où le résultat devient définitif.
        try {
          if (ended && leader === me) {
            var _k = 'awakChWin_' + c.id;
            if (localStorage.getItem(_k) !== '1') {
              localStorage.setItem(_k, '1');
              if (typeof window.AwakFamBadgeInc === 'function') {
                window.AwakFamBadgeInc('defisGagnes', 1);
              }
            }
          }
        } catch (e) { _awkE(e); }

        return {
          id: c.id, type: c.type, def: def,
          me: _meta(me), opponent: _meta(opp),
          myScore: myScore, oppScore: oppScore,
          ended: ended, daysLeft: daysLeft,
          leader: leader, isMeLeading: leader === me,
          startsAt: c.startsAt, endsAt: c.endsAt
        };
      })
      .sort(function (a, b) { return a.ended - b.ended || a.endsAt - b.endsAt; });
  }

  // Membres liés qu'on peut défier (pas déjà un défi actif en cours).
  function challengeableMembers() {
    var me = _currentId();
    var now = Date.now();
    var active = {};
    load().forEach(function (c) {
      if (c.endsAt > now) {
        if (c.a === me) active[c.b] = true;
        if (c.b === me) active[c.a] = true;
      }
    });
    var rels = [];
    try { if (window.AwakFamily && typeof window.AwakFamily.myRelations === 'function') rels = window.AwakFamily.myRelations(); } catch (e) { _awkE(e); }
    return rels.filter(function (r) { return !active[r.member.id]; })
      .map(function (r) { return { member: r.member, relation: r.relation }; });
  }

  window.AwakFamilyChallenge = {
    COOP_TYPES: COOP_TYPES,
    coopCreate: coopCreate,
    coopCancel: coopCancel,
    coopStatus: coopStatus,
    CH_TYPES: CH_TYPES,
    OFFERABLE: OFFERABLE,
    DURATION_DAYS: DURATION_DAYS,
    create: create,
    cancel: cancel,
    myChallenges: myChallenges,
    challengeableMembers: challengeableMembers,
    pruneOrphans: pruneOrphans
  };

  // ═══════════════════════════════════════════════════════════════════
  // INTERFACE
  // ═══════════════════════════════════════════════════════════════════
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function _fmtScore(v, unit) {
    if (unit === 'kg' && v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + ' t';
    return v.toLocaleString('fr-FR') + (unit ? ' ' + unit : '');
  }


  function renderCard() {
    if (!(window.AwakFamily && typeof window.AwakFamily.profileCount === 'function' && window.AwakFamily.profileCount() >= 2)) return '';
    var challenges = myChallenges();
    var canChallenge = challengeableMembers().length > 0;

    var html = '<div style="background:linear-gradient(160deg,#161020,#0d0d12);border:1px solid rgba(139,92,246,0.25);border-radius:18px;padding:18px;margin-bottom:14px;">'
      + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:' + (challenges.length ? '14px' : '10px') + ';">'
      +   '<span style="font-size:1.4em;">⚔️</span>'
      +   '<div style="flex:1;"><div style="font-size:0.62em;font-weight:800;letter-spacing:0.5px;color:#a78bfa;">DÉFIS</div>'
      +   '<div style="font-size:1em;font-weight:900;color:#fff;">Défie ta famille</div></div>'
      + '</div>';

    // Défis en cours / terminés
    challenges.forEach(function (c) {
      var total = c.myScore + c.oppScore;
      var myPct = total > 0 ? Math.round((c.myScore / total) * 100) : 50;
      var statusLine, statusColor;
      if (c.ended) {
        if (!c.leader) { statusLine = 'Égalité !'; statusColor = '#94a3b8'; }
        else if (c.isMeLeading) { statusLine = '🏆 Tu as gagné !'; statusColor = '#60a8f0'; }
        else { statusLine = c.opponent.name + ' a gagné'; statusColor = '#f87171'; }
      } else {
        statusLine = c.daysLeft + ' j restant' + (c.daysLeft > 1 ? 's' : '');
        statusColor = '#a78bfa';
      }

      html += '<div style="background:rgba(255,255,255,0.03);border-radius:13px;padding:13px;margin-bottom:10px;">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">'
        +   '<div style="font-size:0.82em;font-weight:800;color:#fff;">' + c.def.emoji + ' ' + esc(c.def.label) + '</div>'
        +   '<div style="font-size:0.68em;font-weight:700;color:' + statusColor + ';">' + statusLine + '</div>'
        + '</div>'
        // Barre comparative
        + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">'
        +   '<span style="font-size:1.2em;">' + _av(c.me.avatar, 22) + '</span>'
        +   '<div style="flex:1;height:14px;background:rgba(255,255,255,0.06);border-radius:99px;overflow:hidden;display:flex;">'
        +     '<div style="width:' + myPct + '%;background:linear-gradient(90deg,#8b5cf6,#6d28d9);height:100%;"></div>'
        +   '</div>'
        +   '<span style="font-size:1.2em;">' + _av(c.opponent.avatar, 22) + '</span>'
        + '</div>'
        + '<div style="display:flex;justify-content:space-between;font-size:0.72em;">'
        +   '<span style="color:' + (c.isMeLeading && c.myScore !== c.oppScore ? '#c4b5fd' : '#94a3b8') + ';font-weight:700;">' + _fmtScore(c.myScore, c.def.unit) + '</span>'
        +   '<span style="color:' + (!c.isMeLeading && c.myScore !== c.oppScore ? '#c4b5fd' : '#94a3b8') + ';font-weight:700;">' + _fmtScore(c.oppScore, c.def.unit) + '</span>'
        + '</div>'
        + (c.ended
            ? '<button onclick="AwakChallengeCancel(\'' + c.id + '\')" style="width:100%;margin-top:9px;padding:8px;border:none;border-radius:9px;cursor:pointer;background:rgba(255,255,255,0.05);color:#94a3b8;font-size:0.74em;font-weight:700;">Terminer</button>'
            : '<button onclick="AwakChallengeCancel(\'' + c.id + '\')" style="width:100%;margin-top:9px;padding:6px;border:none;border-radius:8px;cursor:pointer;background:transparent;color:#8391a7;font-size:0.7em;">Abandonner</button>')
        + '</div>';
    });

    // Bouton créer
    if (canChallenge) {
      html += '<button onclick="AwakChallengeNew()" style="width:100%;padding:12px;border:none;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;font-weight:800;font-size:0.88em;">⚔️ Défier un membre</button>';
    } else if (!challenges.length) {
      html += '<div style="font-size:0.76em;color:#8391a7;text-align:center;padding:6px 0;">Lie d\'abord un membre de ta famille pour le défier.</div>';
    }

    html += '</div>';
    return html;
  }

  // ── Modale : choisir un membre puis un type de défi ────────────────
  window.AwakChallengeNew = function () {
    var members = challengeableMembers();
    if (!members.length) return;
    var memberBtns = members.map(function (m) {
      return '<button onclick="AwakChallengePickMember(\'' + m.member.id + '\')" style="display:flex;align-items:center;gap:9px;width:100%;padding:12px;margin-bottom:8px;border:1.5px solid rgba(255,255,255,0.1);border-radius:12px;cursor:pointer;background:rgba(255,255,255,0.03);color:#fff;font-size:0.9em;font-weight:700;text-align:left;">'
        + '<span style="font-size:1.4em;">' + _av(m.member.avatar, 25) + '</span> ' + esc(m.member.name)
        + ' <span style="margin-left:auto;font-size:0.85em;color:#94a3b8;">' + m.relation.emoji + '</span></button>';
    }).join('');
    _showModal('Qui veux-tu défier ?', '⚔️', memberBtns);
  };

  window.AwakChallengePickMember = function (memberId) {
    // 🧒 Sécurité jeunes : on ne propose PAS le défi « volume » (poids soulevé)
    // si la cible OU le profil actif est un enfant — pour ne pas inciter un
    // enfant à soulever lourd. Les autres défis (séances, régularité, temps…)
    // restent disponibles et sont sans danger.
    var offered = OFFERABLE.slice();
    try {
      var childInvolved = false;
      if (window.AwakYouth) {
        if (typeof window.AwakYouth.isChildProfile === 'function' && window.AwakYouth.isChildProfile(memberId)) childInvolved = true;
        if (typeof window.AwakYouth.isChild === 'function' && window.AwakYouth.isChild()) childInvolved = true;

      }
      // ⚠️ On retire TOUS les défis de performance, pas seulement « volume ».
      // Cohérent avec create() : mieux vaut ne pas proposer un type qui sera
      // refusé ensuite. Seul « regular » (assiduité) reste offert.
      if (childInvolved) {
        offered = offered.filter(function (k) {
          return ['volume', 'sessions', 'duration', 'exercises', 'calories'].indexOf(k) === -1;
        });
      }
    } catch (e) { _awkE(e); }

    var typeBtns = offered.map(function (key) {
      var t = CH_TYPES[key];
      return '<button onclick="AwakChallengeStart(\'' + memberId + '\',\'' + key + '\')" style="display:flex;align-items:center;gap:10px;width:100%;padding:13px;margin-bottom:8px;border:1.5px solid rgba(139,92,246,0.25);border-radius:12px;cursor:pointer;background:rgba(139,92,246,0.06);color:#fff;text-align:left;">'
        // v2010 : icône SVG (le grand emoji passait le filtre no-emoji : 📅 📈 visibles)
        + '<span style="flex-shrink:0;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:rgba(139,92,246,0.14);">' + _ic(CH_ICO[key] || 'trophee', 19, '#c4b5fd') + '</span>'
        + '<span style="flex:1;"><span style="font-size:0.9em;font-weight:800;display:block;">' + t.label + '</span>'
        + '<span style="font-size:0.72em;color:#94a3b8;">' + t.desc + '</span></span></button>';
    }).join('');
    _showModal('Type de défi', '🎯', typeBtns + '<div style="font-size:0.72em;color:#8391a7;text-align:center;margin-top:4px;">Durée : ' + DURATION_DAYS + ' jours · pour le fun 😄</div>');
  };

  window.AwakChallengeStart = function (memberId, type) {
    // ⚠️ On LIT le retour de create() : il refuse les défis de performance
    // impliquant un enfant. Avant, le message « Défi lancé ! » s'affichait
    // même en cas de refus — l'utilisateur croyait le défi créé.
    var ok = create(memberId, type);
    _closeModal();
    var m = _meta(memberId);
    var t = CH_TYPES[type] || CH_TYPES.sessions;
    if (!ok) {
      if (typeof window.showToast === 'function') {
        window.showToast('🌱 Ce type de défi n\'est pas proposé avec un enfant. '
          + 'Essaie « Le plus régulier » : il compte l\'assiduité, pas la performance.',
          'info', 5000);
      }
      return;
    }
    if (typeof window.showToast === 'function') window.showToast('⚔️ Défi lancé contre ' + m.name + ' : ' + t.label + ' !', 'success', 3500);
    if (typeof window.renderFamilyTab === 'function') window.renderFamilyTab();
  };

  window.AwakChallengeCancel = function (id) {
    cancel(id);
    if (typeof window.renderFamilyTab === 'function') window.renderFamilyTab();
  };

  function _showModal(title, emoji, bodyHtml) {
    _closeModal();
    var overlay = document.createElement('div');
    // 🧹 Fermer toute autre modale famille avant d'ouvrir celle-ci.
    try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    overlay.id = 'awakChallengeModal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
    overlay.onclick = function (e) { if (e.target === overlay) _closeModal(); };
    overlay.innerHTML = '<div style="background:linear-gradient(160deg,#161020,#0d0d12);border:1px solid rgba(139,92,246,0.3);border-radius:20px;padding:22px;max-width:360px;width:100%;max-height:85vh;overflow-y:auto;box-shadow:0 8px 40px rgba(0,0,0,0.6);">'
      + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">'
      +   '<span style="font-size:1.7em;">' + emoji + '</span>'
      +   '<div style="font-size:1.1em;font-weight:900;color:#fff;">' + esc(title) + '</div>'
      + '</div>'
      + bodyHtml
      + '<button onclick="AwakChallengeCloseModal()" style="width:100%;margin-top:6px;padding:10px;border:none;border-radius:10px;cursor:pointer;background:transparent;color:#8391a7;font-size:0.8em;">Annuler</button>'
      + '</div>';
    document.body.appendChild(overlay);
  }
  function _closeModal() { var el = document.getElementById('awakChallengeModal'); if (el) el.remove(); }
  window.AwakChallengeCloseModal = _closeModal;

  window.AwakFamilyChallenge.renderCard = renderCard;

  // v1219 : icônes SVG à la place des emojis (seule la 2e tuile en avait une visible)
  function _ic(n, t, c) { return (window.AwakIcon && window.AwakIcon.get(n, t || 16, c || 'currentColor')) || ''; }
  var CH_ICO = { sessions: 'flamme', volume: 'halter', duration: 'chrono', exercises: 'cible', calories: 'eclair', regular: 'calendrier', streak: 'stats' };
  var COOP_ICO = { coop_sessions: 'groupe', coop_minutes: 'chrono', coop_chacun: 'etoile' };

  // ── Carte « Défi d'équipe » (coopératif) ──────────────────────────
  function renderCoopCard() {
    var profils = (window.getAllProfiles ? window.getAllProfiles() : []);
    if (profils.length < 2) return '';
    var st = coopStatus();

    if (!st) {
      // Aucun défi en cours → proposer les 3 formules
      var tuiles = Object.keys(COOP_TYPES).map(function (k) {
        var d = COOP_TYPES[k];
        var cible = d.paliers[0];
        var arg = (k === 'coop_chacun') ? '0' : String(cible);
        return '<button onclick="AwakCoopStart(\'' + k + '\',' + arg + ')" '
          + 'style="width:100%;display:flex;align-items:center;gap:12px;padding:12px 13px;margin-bottom:8px;border-radius:13px;cursor:pointer;'
          + 'background:rgba(96,168,240,0.07);border:1px solid rgba(96,168,240,0.28);color:#e2e8f0;text-align:left;">'
          + '<span style="flex-shrink:0;width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:rgba(96,168,240,0.16);">' + _ic(COOP_ICO[k], 20, '#93c5fd') + '</span>'
          + '<span style="flex:1;min-width:0;"><span style="display:block;font-size:0.84em;font-weight:800;">' + esc(d.label) + '</span>'
          + '<span style="display:block;font-size:0.68em;color:#94a3b8;margin-top:2px;">'
          + (k === 'coop_chacun' ? 'Chacun fait au moins 2 séances' : 'Objectif : ' + cible + ' ' + d.unit + ' à nous tous') + '</span></span>'
          + '<span style="flex-shrink:0;color:#93c5fd;">›</span>'
          + '</button>';
      }).join('');
      return '<div>'
        + '<div style="font-size:1.02em;font-weight:900;color:#fff;margin-bottom:4px;">Nous contre l\'objectif</div>'
        + '<div style="font-size:0.76em;color:#94a3b8;margin-bottom:14px;line-height:1.45;">Pas de gagnant, pas de perdant : on additionne les efforts de tout le monde pendant 7 jours. Choisis le défi :</div>'
        + tuiles
        + '</div>';
    }

    // Défi en cours
    var d = st.def;
    var barre = '<div style="height:9px;background:rgba(255,255,255,0.07);border-radius:99px;overflow:hidden;margin:9px 0 7px;">'
      + '<div style="height:100%;width:' + st.pct + '%;background:linear-gradient(90deg,#60a8f0,#60a8f0);border-radius:99px;"></div></div>';
    var membres = st.perMember.map(function (m) {
      return '<div style="display:flex;align-items:center;gap:7px;font-size:0.74em;color:#cbd5e1;padding:3px 0;">'
        + '<span>' + _av(m.avatar, 22) + '</span><span style="flex:1;">' + esc(m.name) + '</span>'
        + '<span style="color:#60a8f0;font-weight:800;">' + m.value + ' ' + esc(d.unit) + '</span></div>';
    }).join('') || '<div style="font-size:0.72em;color:#8391a7;">Aucune contribution pour l\'instant.</div>';

    var entete = st.atteint
      ? '<div style="font-size:0.92em;font-weight:900;color:#93c5fd;">Objectif atteint, ensemble !</div>'
      : '<div style="font-size:1.02em;font-weight:900;color:#fff;">' + esc(d.label) + '</div>';

    // 🎉 RÉUSSITE : annonce + bouton de clôture.
    // ⚠️ La carte ignorait `st.atteint` : rien n'indiquait un défi réussi,
    // et il restait affiché indéfiniment.
    var annonce = '';
    if (st.atteint) {
      try { window.AwakCoopMarquerVu(); } catch (e) { _awkE(e); }
      annonce = '<div style="text-align:center;padding:14px 12px 12px;margin-bottom:12px;'
        + 'border-radius:14px;background:linear-gradient(160deg,rgba(96,168,240,0.14),rgba(96,168,240,0.03));'
        + 'border:1px solid rgba(96,168,240,0.4);">'
        + (st.nouveauPourMoi
            ? '<div style="font-size:0.5em;letter-spacing:2.5px;color:#60a8f0;'
              + 'font-weight:900;margin-bottom:6px;">◈ NOUVEAU</div>'
            : '')
        + '<div style="font-family:var(--font-display),sans-serif;font-size:1.08em;'
        +   'font-weight:900;color:#93c5fd;">Défi réussi</div>'
        + '<div style="font-size:0.74em;color:#cbd5e1;margin-top:5px;line-height:1.45;">'
        +   'Vous y êtes arrivés ensemble. ' + st.total + ' / ' + st.cible + '.</div>'
        + '<button onclick="AwakCoopClore()" '
        +   'style="width:100%;margin-top:12px;padding:12px;border-radius:12px;border:none;'
        +   'cursor:pointer;background:linear-gradient(160deg,#bfdbfe,#60a8f0 45%,#174d8a);'
        +   'color:#04162b;font-weight:900;font-size:0.78em;letter-spacing:0.5px;">'
        +   'CLORE ET EN LANCER UN AUTRE</button>'
        + '</div>';
    }
    return annonce + '<div style="background:linear-gradient(160deg,#0a1620,#0d0d12);border:1px solid rgba(96,168,240,' + (st.atteint ? '0.45' : '0.22') + ');border-radius:18px;padding:15px;margin-bottom:14px;">'
      + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:4px;">'
      +   '<span style="flex-shrink:0;width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:rgba(96,168,240,0.16);">' + _ic(COOP_ICO[st.type] || 'groupe', 19, '#93c5fd') + '</span>'
      +   '<div style="flex:1;min-width:0;"><div style="font-size:0.62em;font-weight:800;letter-spacing:0.5px;color:#60a8f0;">DÉFI D\'ÉQUIPE</div>' + entete + '</div>'
      +   '<button onclick="AwakCoopStop()" style="background:transparent;border:none;color:#8391a7;font-size:1.1em;cursor:pointer;padding:4px 6px;">×</button>'
      + '</div>'
      + '<div style="font-size:0.74em;color:#94a3b8;">' + esc(d.desc) + '</div>'
      + barre
      + '<div style="display:flex;justify-content:space-between;font-size:0.72em;color:#94a3b8;margin-bottom:9px;">'
      +   '<span><strong style="color:#e2e8f0;">' + st.total + '</strong>'
      +   (st.type === 'coop_chacun' ? ' / ' + profils.length + ' membres' : ' / ' + st.cible + ' ' + esc(d.unit)) + '</span>'
      +   '<span>' + st.pct + ' % · ' + st.daysLeft + ' j restants</span>'
      + '</div>'
      + membres
      + '</div>';
  }
  window.AwakFamilyChallenge.renderCoopCard = renderCoopCard;

  // 🏠 HUB : ouvrir les cartes en MODALE plutôt que de les empiler dans l'onglet.
  // Le contenu est celui des cartes existantes — aucun rendu dupliqué.
  function _modale(titre, contenuHtml, id) {
    // ⚠️ On retire TOUTES les modales famille, pas seulement celle du même id.
    // Avant : seule `id` était supprimée, donc ouvrir « Jouer à deux » depuis
    // le menu d'une étoile empilait la nouvelle modale SOUS l'ancienne —
    // il fallait fermer la première à la main pour voir la seconde.
    ['awakCoopModal', 'awakChallengeModal', 'awakGamesModal',
     'awakConstMenu', 'awakFamilyManage', 'awakFamilyFeed', 'awakLocPicker']
      .forEach(function (m) { var e = document.getElementById(m); if (e) e.remove(); });
    var old = document.getElementById(id);
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = id;
    ov.className = 'modal';
    ov.style.cssText = 'display:flex;position:fixed;inset:0;z-index:9000;align-items:center;'
      + 'justify-content:center;background:rgba(0,0,0,0.9);backdrop-filter:blur(10px);overflow-y:auto;padding:20px 14px;';
    // v1219 : vrai panneau (fond, bord, centré). Avant, le titre et la carte
    // flottaient directement sur le voile, collés en haut de l'écran.
    ov.innerHTML =
      '<div style="width:100%;max-width:460px;margin:auto;background:linear-gradient(160deg,#16101f,#0b0b10);'
      +   'border:1.5px solid rgba(236,72,153,0.35);border-radius:22px;padding:16px 16px 6px;box-shadow:0 12px 40px rgba(0,0,0,0.6);">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">'
      +   '<div style="font-size:1.05em;font-weight:900;color:#fff;">' + titre + '</div>'
      +   '<button onclick="document.getElementById(\'' + id + '\').remove()" aria-label="Fermer" '
      +     'style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#94a3b8;font-size:1.1em;'
      +     'width:34px;height:34px;min-height:auto;border-radius:10px;cursor:pointer;line-height:1;">×</button>'
      + '</div>'
      + (contenuHtml || '<div style="color:#8391a7;font-size:0.85em;">Rien à afficher pour le moment.</div>')
      + '<div style="height:10px;"></div>'
      + '</div>';
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }

  window.AwakCoopOpen = function () {
    _modale("Défi d'équipe", renderCoopCard(), 'awakCoopModal');
  };
  window.AwakFamilyChallengeOpen = function () {
    var enf = false;
    try { enf = !!(window.AwakYouth && AwakYouth.isChild && AwakYouth.isChild()); } catch (e) { _awkE(e); }
    _modale(enf ? 'Défis' : 'Duels', renderCard(), 'awakChallengeModal');
  };
  window.AwakGamesOpen = function () {
    var html = '';
    try {
      if (window.AwakGames && typeof window.AwakGames.renderFamilyCard === 'function') {
        html = window.AwakGames.renderFamilyCard();
      }
    } catch (e) { _awkE(e); }
    _modale('Jeux à deux', html, 'awakGamesModal');
  };

  window.AwakCoopStart = function (type, cible) {
    coopCreate(type, cible || undefined);
    // fermer la modale du hub : le défi devient une carte visible dans l'onglet
    try { try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    document.getElementById('awakCoopModal')?.remove(); } catch (e) { _awkE(e); }
    try { if (typeof renderAdventure === 'function') renderAdventure(); } catch (e) { _awkE(e); }
    window._awkFamSous = 'defis';   // v1709 : le défi en cours s'affiche dans le sous-onglet Défis
    try { if (typeof switchTab === 'function') switchTab('family'); } catch (e) { _awkE(e); }
    try { if (window.AwakFamSous) window.AwakFamSous('defis'); } catch (e) { _awkE(e); }
  };
  window.AwakCoopStop = function () {
    coopCancel();
    try { try { if (window.AwakFamCloseAll) window.AwakFamCloseAll(); } catch (e) { _awkE(e); }
    document.getElementById('awakCoopModal')?.remove(); } catch (e) { _awkE(e); }
    try { if (typeof renderAdventure === 'function') renderAdventure(); } catch (e) { _awkE(e); }
  };

})();
