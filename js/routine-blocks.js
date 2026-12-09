/* ═══════════════════════════════════════════════════════════════════════
   🏗️  ROUTINES EN BLOCS — Awakened
   -----------------------------------------------------------------------
   Permet de composer une routine comme une vraie séance :
     « 5 min de vélo, puis du bench, puis un superset de 2 exercices »

   1. ÉDITEUR ENRICHI (AwakRoutineEditor)
      Chaque exercice devient réglable directement dans l'éditeur :
        • mode REPS  → séries × répétitions
        • mode DURÉE → séries × minutes:secondes  (cardio, gainage)
        • ordre : monter / descendre
        • superset : lier un exercice au suivant (groupe A/B/C…)

   2. MOTEUR DE SUPERSET (AwakSS)
      Vrai alternage : A série 1 → B série 1 → repos → A série 2 → …
      ⚠️ Le lecteur de séance remet `currentSetNumber` à 1 à chaque
         changement d'exercice (initSetsTracker). Le module garde donc le
         numéro de TOUR de son côté et le réinjecte après chaque bascule.

   MODÈLE DE DONNÉES — le tableau `exercises` reste PLAT (aucune imbrication,
   donc aucune routine existante ne casse). On ajoute un champ optionnel :
        ss : '<id de groupe>'   → exercices ADJACENTS partageant le même id
                                   sont enchaînés en superset.
   Un exercice sans `ss` se comporte exactement comme avant.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isTimed(ex) { return ex && (ex.mode === 'timer' || ex.mode === 'duration'); }

  // Libellé court pour les listes : '5 min' / '45 s'
  function shortDur(sec) {
    var s = Math.max(0, parseInt(sec, 10) || 0);
    if (s >= 60 && s % 60 === 0) return (s / 60) + ' min';
    if (s >= 60) return Math.floor(s / 60) + ' min ' + (s % 60) + ' s';
    return s + ' s';
  }

  // Lettres de superset : A, B, C…
  var LETTRES = ['A', 'B', 'C', 'D', 'E', 'F'];

  // Membres du groupe superset auquel appartient l'index i (adjacents uniquement)
  function groupMembers(exs, i) {
    var g = exs[i] && exs[i].ss;
    if (!g) return [i];
    var out = [i], k;
    for (k = i - 1; k >= 0 && exs[k] && exs[k].ss === g; k--) out.unshift(k);
    for (k = i + 1; k < exs.length && exs[k] && exs[k].ss === g; k++) out.push(k);
    return out;
  }

  // ═══════════════════════════════════════════════════════════════════
  // 1. ÉDITEUR
  // ═══════════════════════════════════════════════════════════════════
  var Editor = {};

  function currentRoutine() {
    try {
      var idx = (typeof window._getEditingRoutineIdx === 'function') ? window._getEditingRoutineIdx() : null;
      if (idx === null || idx === undefined) return null;
      var rs = window.getRoutines ? window.getRoutines() : [];
      return { routines: rs, r: rs[idx] };
    } catch (e) { return null; }
  }

  // 🔧 NORMALISATION DES SUPERSETS — appelée après CHAQUE changement de structure.
  // Sans elle, trois situations laissaient des données incohérentes :
  //   • déplacer un membre hors du groupe → deux « orphelins » gardant le même
  //     marqueur ss, susceptibles de se re-lier tout seuls plus tard ;
  //   • supprimer un membre → un marqueur ss orphelin sur l'exercice restant ;
  //   • insérer un exercice ENTRE deux membres → groupe éclaté.
  // On retire donc tout marqueur dont le groupe adjacent compte moins de
  // 2 membres, et on resynchronise les séries (un tour = un passage sur tous).
  function normaliserSS(exs) {
    if (!Array.isArray(exs)) return;
    // a) retirer les marqueurs orphelins (groupe adjacent < 2)
    exs.forEach(function (ex, i) {
      if (!ex || !ex.ss) return;
      var avant = (i > 0 && exs[i - 1] && exs[i - 1].ss === ex.ss);
      var apres = (i < exs.length - 1 && exs[i + 1] && exs[i + 1].ss === ex.ss);
      if (!avant && !apres) delete ex.ss;
    });
    // b) resynchroniser les séries à l'intérieur de chaque groupe
    var i = 0;
    while (i < exs.length) {
      var ex = exs[i];
      if (ex && ex.ss) {
        var fin = i;
        while (fin + 1 < exs.length && exs[fin + 1] && exs[fin + 1].ss === ex.ss) fin++;
        if (fin > i) {
          var s0 = parseInt(exs[i].sets, 10) || 3;
          for (var k = i; k <= fin; k++) exs[k].sets = s0;
        }
        i = fin + 1;
      } else i++;
    }
  }

  function commit(ctx, rerender) {
    if (!ctx || !ctx.r) return;
    normaliserSS(ctx.r.exercises);
    if (window.saveRoutines) window.saveRoutines(ctx.routines);
    if (rerender !== false) {
      // L'atelier gère le re-rendu complet (2 colonnes) quand il est actif.
      if (window.AwakBuilder && typeof window.AwakBuilder.refresh === 'function') {
        try { window.AwakBuilder.refresh(false); return; } catch (e) { _awkE(e); }
      }
      var cont = document.getElementById('routineEditorExercises');
      if (cont) cont.innerHTML = Editor.renderExercises(ctx.r);
    }
  }

  // Rendu d'une ligne d'exercice
  function rowHTML(ex, i, exs) {
    var timed = isTimed(ex);
    var g = ex.ss;
    var members = g ? groupMembers(exs, i) : null;
    var pos = members ? members.indexOf(i) : -1;
    var lettre = (pos >= 0) ? (LETTRES[pos] || '•') : '';
    var estGroupe = !!(members && members.length > 1);

    // Bandeau de groupe (affiché sur le premier membre seulement)
    var enTete = '';
    if (estGroupe && pos === 0) {
      enTete = '<div style="display:flex;align-items:center;gap:7px;margin:2px 0 5px;">' +
          '<span style="background:rgba(251,146,60,0.15);border:1px solid rgba(251,146,60,0.45);color:#fb923c;' +
            'padding:2px 9px;border-radius:99px;font-size:0.6em;font-weight:900;letter-spacing:1px;display:inline-flex;align-items:center;gap:4px;">' + (window.AwakIcon ? window.AwakIcon.get('eclair', 11, '#fb923c') : '⚡') + 'SUPERSET</span>' +
          '<span style="font-size:0.62em;color:#8391a7;font-weight:700;">' + members.length + ' exercices enchaînés sans repos</span>' +
        '</div>';
    }

    var bordure = estGroupe ? 'border-left:3px solid #fb923c;' : 'border-left:3px solid rgba(255,255,255,0.06);';

    // v1425 : réglages sur DEUX lignes fixes, mêmes colonnes pour chaque exercice
    // (avant : une ligne qui passait à la ligne n'importe où — « REPOS » à droite,
    // « auto s » en dessous, la bascule encore dessous).
    //   SÉRIES [3] × [10] reps
    //   REPOS  [auto] s          [Reps|Durée]
    var lbl = function (t) { return '<span class="awak-rb-lbl">' + t + '</span>'; };
    var champ = function (champ, val, min, max, step, ph, coul) {
      return '<input type="number" class="awak-num" min="' + min + '" max="' + max + '"' + (step ? ' step="' + step + '"' : '') +
        (ph ? ' placeholder="' + ph + '"' : '') + ' value="' + val + '" ' +
        'onchange="AwakRoutineEditor.setField(' + i + ',\'' + champ + '\',this.value)" style="width:58px;flex-shrink:0;' + (coul || '') + '">';
    };
    var unite = function (t, c) { return '<span style="font-size:0.66em;color:' + c + ';font-weight:800;white-space:nowrap;">' + t + '</span>'; };
    var ligneSeries =
      '<div class="awak-rb-ligne">' + lbl('SÉRIES') +
        champ('sets', parseInt(ex.sets, 10) || 3, 1, 20) +
        '<span style="color:#7c8aa0;font-weight:900;flex-shrink:0;">×</span>' +
        (timed
          ? champ('duration', parseInt(ex.duration, 10) || 45, 5, 3600, 5, '', 'width:66px;') + unite('s (' + esc(shortDur(ex.duration || 45)) + ')', '#93c5fd')
          : champ('reps', parseInt(ex.reps, 10) || 10, 1, 100) + unite('reps', '#86efac')) +
      '</div>';
    var bascule =
      '<div style="display:inline-flex;flex-shrink:0;margin-left:auto;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);' +
        'border-radius:8px;overflow:hidden;">' +
        '<button onclick="AwakRoutineEditor.setMode(' + i + ',\'reps\')" ' +
          'style="border:none;cursor:pointer;padding:6px 11px;min-height:0;font-size:0.68em;font-weight:800;font-family:inherit;' +
          'background:' + (timed ? 'transparent' : 'rgba(74,222,128,0.2)') + ';color:' + (timed ? '#8391a7' : '#86efac') + ';">Reps</button>' +
        '<button onclick="AwakRoutineEditor.setMode(' + i + ',\'timer\')" ' +
          'style="border:none;cursor:pointer;padding:6px 11px;min-height:0;font-size:0.68em;font-weight:800;font-family:inherit;' +
          'background:' + (timed ? 'rgba(96,168,240,0.2)' : 'transparent') + ';color:' + (timed ? '#93c5fd' : '#8391a7') + ';">Durée</button>' +
      '</div>';
    // ⏱ Repos après la série (vide = réglage global). En superset, c'est
    // le repos de FIN DE TOUR (réglé sur le 1er exercice du groupe).
    var ligneRepos =
      '<div class="awak-rb-ligne">' +
        ((!estGroupe || pos === 0)
          ? lbl(estGroupe ? 'TOUR' : 'REPOS') + champ('repos', ex.repos ? parseInt(ex.repos, 10) : '', 0, 600, 5, 'auto') + unite('s', '#94a3b8')
          : '') +
        bascule +
      '</div>';
    var reglages = ligneSeries + ligneRepos;

    // Actions : ordre, superset, suppression
    var btn = 'background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);color:#94a3b8;' +
      'border-radius:7px;padding:5px 9px;font-size:0.7em;font-weight:800;cursor:pointer;font-family:inherit;';
    var btnOff = 'background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);color:#7c8aa0;' +
      'border-radius:7px;padding:5px 9px;font-size:0.7em;font-weight:800;cursor:not-allowed;font-family:inherit;';

    var peutLier = (i < exs.length - 1);
    var lie = peutLier && exs[i + 1] && ex.ss && exs[i + 1].ss === ex.ss;

    var actions =
      '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:9px;padding-top:9px;' +
        'border-top:1px dashed rgba(255,255,255,0.07);">' +
        '<button onclick="AwakRoutineEditor.move(' + i + ',-1)" ' + (i > 0 ? 'style="' + btn + '"' : 'disabled style="' + btnOff + '"') + ' title="Monter">▲</button>' +
        '<button onclick="AwakRoutineEditor.move(' + i + ',1)" ' + (i < exs.length - 1 ? 'style="' + btn + '"' : 'disabled style="' + btnOff + '"') + ' title="Descendre">▼</button>' +
        (peutLier
          ? '<button onclick="AwakRoutineEditor.toggleSS(' + i + ')" style="' +
              (lie
                ? 'background:rgba(251,146,60,0.18);border:1px solid rgba(251,146,60,0.5);color:#fb923c;'
                : 'background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);color:#94a3b8;') +
              'border-radius:7px;padding:5px 10px;font-size:0.7em;font-weight:800;cursor:pointer;font-family:inherit;">' +
              (lie ? '⚡ Délier du suivant' : '⚡ Lier au suivant') + '</button>'
          : '') +
        '<span style="flex:1;"></span>' +
        '<button onclick="_removeExerciseFromEditing(' + i + ')" ' +
          'style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.25);color:#f87171;' +
          'border-radius:7px;padding:5px 10px;font-size:0.7em;font-weight:800;cursor:pointer;font-family:inherit;">✕</button>' +
      '</div>';

    return enTete +
      '<div data-awak-ex="' + i + '" style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);' + bordure +
        'border-radius:10px;padding:11px 12px;margin-bottom:' + (estGroupe && pos < members.length - 1 ? '4px' : '9px') + ';">' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          (estGroupe
            ? '<span style="flex-shrink:0;width:21px;height:21px;border-radius:6px;background:#fb923c;color:#1a0f04;' +
              'font-size:0.68em;font-weight:900;display:inline-flex;align-items:center;justify-content:center;">' + lettre + '</span>'
            : '<span style="flex-shrink:0;color:#7c8aa0;font-size:0.72em;font-weight:900;min-width:16px;">' + (i + 1) + '</span>') +
          '<div style="flex:1;min-width:0;cursor:pointer;" onclick="window.awakShowExercisePreview&&awakShowExercisePreview(this.getAttribute(\'data-n\'))" data-n="' + esc(ex.name) + '">' +
            '<div style="font-weight:800;color:#e8f0f8;font-size:0.86em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(ex.name) + '</div>' +
            '<div style="font-size:0.64em;color:#8391a7;margin-top:1px;">' + esc(ex.muscle || 'Corps') + '</div>' +
          '</div>' +
          // v1425 : voir l'image de l'exercice
          '<button type="button" class="awak-rb-voir" aria-label="Voir l\'image" onclick="event.stopPropagation();window.awakShowExercisePreview&&awakShowExercisePreview(this.getAttribute(\'data-n\'))" data-n="' + esc(ex.name) + '">' +
            (window.AwakIcon ? window.AwakIcon.get('image', 18, '#94a3b8') : 'i') + '</button>' +
        '</div>' +
        reglages +
        actions +
      '</div>';
  }

  // Les règles globales des champs (min-height 50 px, padding 13 px, en
  // !important) rendaient ces petits champs illisibles : « 10 » devenait
  // « 1 » coupé, « auto » devenait « au ». On les resserre ici.
  function stylesChamps() {
    if (document.getElementById('awakNumCSS')) return;
    var st = document.createElement('style');
    st.id = 'awakNumCSS';
    st.textContent =
      'input.awak-num,body.dark-mode input.awak-num{min-height:34px!important;height:34px!important;' +
      'padding:2px 4px!important;font-size:16px!important;border-radius:8px!important;' +
      'border:1px solid rgba(255,255,255,0.14)!important;background:rgba(255,255,255,0.05)!important;' +
      'color:#e8f0f8!important;text-align:center!important;box-sizing:border-box!important;}' +
      'input.awak-num::placeholder{color:#8391a7;font-size:13px;}' +
      // v1425 : lignes de réglage alignées (libellé de largeur fixe)
      '.awak-rb-ligne{display:flex;align-items:center;gap:6px;margin-top:8px;min-width:0;}' +
      '.awak-rb-lbl{width:52px;flex-shrink:0;font-size:0.6em;color:#8391a7;font-weight:900;letter-spacing:1px;}' +
      '.awak-rb-voir{flex-shrink:0;width:34px;height:34px;min-height:0!important;padding:0!important;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);}';
    document.head.appendChild(st);
  }

  Editor.renderExercises = function (routine) {
    stylesChamps();
    var exs = (routine && routine.exercises) || [];
    if (!exs.length) {
      return '<div style="text-align:center;padding:30px 18px;color:#7c8aa0;font-size:0.82em;font-style:italic;">' +
        'Aucun exercice. Ajoute-en !</div>';
    }
    var aide = '<div style="font-size:0.64em;color:#8391a7;line-height:1.5;margin-bottom:10px;padding:9px 11px;' +
      'background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);border-radius:9px;">' +
      '💡 Règle chaque exercice en <strong style="color:#86efac;">reps</strong> ou en ' +
      '<strong style="color:#93c5fd;">durée</strong> (ex. 5 min de vélo). ' +
      '<strong style="color:#fb923c;">⚡ Lier au suivant</strong> crée un superset : ' +
      'les exercices s\'enchaînent sans repos. ' +
      '<strong style="color:#cbd5e1;">Appui long</strong> sur une carte pour la déplacer, l\'icône image pour voir l\'exercice.</div>';
    return aide + exs.map(function (ex, i) { return rowHTML(ex, i, exs); }).join('');
  };

  Editor.setField = function (i, champ, val) {
    var ctx = currentRoutine();
    if (!ctx || !ctx.r || !ctx.r.exercises || !ctx.r.exercises[i]) return;
    var n = parseInt(val, 10);
    // Repos : champ vide ou 0 = revenir au réglage global
    if (champ === 'repos') {
      if (isNaN(n) || n <= 0) delete ctx.r.exercises[i].repos;
      else ctx.r.exercises[i].repos = Math.min(600, n);
      commit(ctx, false);
      return;
    }
    if (isNaN(n) || n < 1) n = 1;
    ctx.r.exercises[i][champ] = n;
    // Les séries pilotent le nombre de TOURS : elles doivent rester identiques
    // dans tout le groupe, sinon A et B ne font pas le même nombre de passages.
    if (champ === 'sets') {
      var mem = groupMembers(ctx.r.exercises, i);
      if (mem.length > 1) mem.forEach(function (m) { ctx.r.exercises[m].sets = n; });
    }
    // Pas de re-render : cela ferait perdre le focus du champ en cours de saisie.
    commit(ctx, champ === 'duration' ? true : false);
  };

  Editor.setMode = function (i, mode) {
    var ctx = currentRoutine();
    if (!ctx || !ctx.r || !ctx.r.exercises || !ctx.r.exercises[i]) return;
    var ex = ctx.r.exercises[i];
    ex.mode = (mode === 'timer') ? 'timer' : 'reps';
    if (ex.mode === 'timer' && !ex.duration) ex.duration = (ex.muscle === 'Cardio') ? 300 : 45;
    if (ex.mode === 'reps' && !ex.reps) ex.reps = 10;
    commit(ctx);
  };

  Editor.move = function (i, delta) {
    var ctx = currentRoutine();
    if (!ctx || !ctx.r || !ctx.r.exercises) return;
    var exs = ctx.r.exercises;
    var j = i + delta;
    if (j < 0 || j >= exs.length) return;
    var avant = Editor.nbSupersets(exs);
    var src = exs[i], tgt = exs[j];
    // v1574 : un exercice qui arrive sur un superset (dont il ne fait pas partie)
    // saute par-dessus TOUT le groupe au lieu de s'y glisser (avant : groupe défait sans rien dire).
    if (tgt && tgt.ss && (!src.ss || src.ss !== tgt.ss) && groupMembers(exs, j).length > 1) {
      var mem = groupMembers(exs, j);
      var item = exs.splice(i, 1)[0];
      if (delta < 0) exs.splice(mem[0], 0, item);
      else exs.splice(mem[mem.length - 1], 0, item);   // i < mem[0] : les indices ont reculé d'un
    } else {
      var tmp = exs[i]; exs[i] = exs[j]; exs[j] = tmp;
    }
    commit(ctx);
    if (Editor.nbSupersets(exs) < avant && typeof window.showToast === 'function') window.showToast('Superset défait', 'info', 1800);
  };

  // Lie / délie l'exercice i avec le suivant (superset)
  Editor.toggleSS = function (i) {
    var ctx = currentRoutine();
    if (!ctx || !ctx.r || !ctx.r.exercises) return;
    var exs = ctx.r.exercises;
    if (i >= exs.length - 1) return;
    var a = exs[i], b = exs[i + 1];

    if (a.ss && b.ss === a.ss) {
      // Délier : b (et la suite du groupe) quitte le groupe de a
      var g = a.ss;
      for (var k = i + 1; k < exs.length && exs[k].ss === g; k++) delete exs[k].ss;
    } else {
      // Lier : b rejoint le groupe de a (ou on en crée un)
      if (!a.ss) a.ss = 'ss' + Date.now() + Math.floor(Math.random() * 100);
      b.ss = a.ss;
    }
    // Un groupe partage le même nombre de séries (un tour = un passage sur tous)
    var mem = groupMembers(exs, i);
    if (mem.length > 1) {
      var s = parseInt(exs[mem[0]].sets, 10) || 3;
      mem.forEach(function (m) { exs[m].sets = s; });
    }
    commit(ctx);
    if (typeof window.showToast === 'function') {
      window.showToast(a.ss && b.ss === a.ss ? '⚡ Superset créé' : 'Superset défait', 'success', 1600);
    }
  };

  Editor.normaliser = normaliserSS;

  // ⏱ Durée estimée d'une routine (minutes). Hypothèses simples et affichées
  // comme telles (« ≈ ») : 4 s par répétition, repos réglé sinon 75 s,
  // 20 s de mise en place par exercice, pas de repos DANS un tour de superset.
  Editor.estimer = function (exs) {
    if (!Array.isArray(exs) || !exs.length) return 0;
    // Même calcul que l'écran « Préparez-vous » (source unique dans app.js)
    if (typeof window.awakEstimerSeance === 'function') {
      try {
        return Math.max(1, Math.round(window.awakEstimerSeance({ fromRoutine: true, exercises: exs }) / 60));
      } catch (e) { _awkE(e); }
    }
    function travail(ex) {
      return isTimed(ex) ? (parseInt(ex.duration, 10) || 45) : (parseInt(ex.reps, 10) || 10) * 4;
    }
    var sec = 0, i = 0;
    while (i < exs.length) {
      var ex = exs[i] || {};
      var s = Math.max(1, parseInt(ex.sets, 10) || 1);
      var repos = parseInt(ex.repos, 10) || 75;
      if (ex.ss) {
        var fin = i;
        while (fin + 1 < exs.length && exs[fin + 1] && exs[fin + 1].ss === ex.ss) fin++;
        var tour = 0;
        for (var k = i; k <= fin; k++) tour += travail(exs[k]) + 10;
        sec += s * tour + (s - 1) * repos + 20 * (fin - i + 1);
        i = fin + 1;
      } else {
        sec += s * travail(ex) + (s - 1) * (isTimed(ex) && ex.muscle === 'Cardio' ? 0 : repos) + 20;
        i++;
      }
    }
    return Math.max(1, Math.round(sec / 60));
  };
  Editor.nbSupersets = function (exs) {
    var vus = {}, n = 0;
    (exs || []).forEach(function (ex, i) {
      if (ex && ex.ss && !vus[ex.ss] && groupMembers(exs, i).length > 1) { vus[ex.ss] = 1; n++; }
    });
    return n;
  };
  window.AwakRoutineEditor = Editor;

  // ═══════════════════════════════════════════════════════════════════
  // 2. MOTEUR DE SUPERSET (alternage réel A → B → repos → A → B …)
  // ═══════════════════════════════════════════════════════════════════
  var SS = { st: null };

  // Accès aux variables internes du lecteur de séance (voir AwakSSBridge dans app.js)
  function B() { return window.AwakSSBridge || null; }

  // v1560 : superset déjà TERMINÉ (on y revient avec « Préc. ») → on ne le relance pas
  function _fini(w, g) { return !!(w && g && w._ssFinis && w._ssFinis[g]); }
  function _marquerFini(g) { try { var w = B() && B().getWorkout(); if (w && g) { w._ssFinis = w._ssFinis || {}; w._ssFinis[g] = true; } } catch (e) { _awkE(e); } }

  // Appelé au démarrage d'un exercice : arme le groupe si besoin.
  SS.sync = function () {
    try {
      // v1671 : le bandeau restait affiché hors superset (ancienne séance, échauffement)
      var b = B();
      if (!b) { SS.st = null; SS.clearBanner(); return; }
      var w = b.getWorkout();
      if (!w || !w.exercises) { SS.st = null; SS.clearBanner(); return; }
      var i = b.getExIdx();
      var ex = w.exercises[i];
      if (!ex || !ex.ss || ex.isRest || ex.isInfo || ex._echauff) { SS.st = null; SS.clearBanner(); return; }
      if (_fini(w, ex.ss)) { SS.st = null; SS.clearBanner(); return; }   // v1560

      var mem = groupMembers(w.exercises, i);
      if (mem.length < 2) { SS.st = null; SS.clearBanner(); return; }

      // Nouveau groupe (ou groupe différent, ou autre séance) → on repart au tour 1
      if (!SS.st || SS.st.g !== ex.ss || SS.st.w !== w) {
        SS.st = { g: ex.ss, members: mem, round: 1, total: parseInt(ex.sets, 10) || 3, w: w };
      } else {
        SS.st.members = mem;
      }
      // Réinjecte le numéro de tour (initSetsTracker vient de le remettre à 1).
      // v1445 : aussi au tour 1 — en minuteur, rien ne remettait le compteur à 1 et le
      // 1er exercice d'un superset affichait la série du groupe précédent (« 3/4 »).
      if (SS.st.round >= 1 && parseInt(b.getSetNum(), 10) !== SS.st.round) {
        b.setSetNum(SS.st.round);
        b.updateSetIndicator();
      }
      SS.banner();
    } catch (e) { SS.st = null; }
  };

  // v1589 : index du VRAI exercice suivant dans un superset (pour « Ensuite » et
  // le bandeau de repos) : membre suivant du tour ; au dernier membre, retour au
  // premier tant qu'il reste des tours ; -1 = hors superset ou dernier tour fini
  // (l'appelant prend alors l'exercice suivant de la liste).
  SS.prochain = function (w, idx) {
    try {
      var ex = w && w.exercises && w.exercises[idx];
      if (!ex || !ex.ss || _fini(w, ex.ss)) return -1;
      var mem = groupMembers(w.exercises, idx);
      if (mem.length < 2) return -1;
      var arme = SS.st && SS.st.g === ex.ss;
      var tour = arme ? SS.st.round : 1;
      var total = arme ? SS.st.total : (parseInt(mem.map(function (k) { return w.exercises[k].sets; })[0], 10) || 3);
      var pos = mem.indexOf(idx);
      if (pos < 0) return -1;
      if (pos < mem.length - 1) return mem[pos + 1];
      return tour < total ? mem[0] : -1;
    } catch (e) { return -1; }
  };

  // L'exercice affiché appartient-il à un superset de 2+ exercices ?
  // Indépendant de l'armement : sert à l'affichage dès l'arrivée sur l'exercice.
  SS.inGroup = function () {
    try {
      var b = B(); if (!b) return false;
      var w = b.getWorkout();
      var i = b.getExIdx();
      var ex = w && w.exercises && w.exercises[i];
      if (!ex || !ex.ss) return false;
      return groupMembers(w.exercises, i).length > 1;
    } catch (e) { return false; }
  };

  SS.isActive = function () {
    var b = B();
    if (!b || !SS.st) return false;
    var w = b.getWorkout();
    if (!w || !w.exercises) return false;
    var ex = w.exercises[b.getExIdx()];
    return !!(ex && ex.ss === SS.st.g);
  };

  // Bandeau « SUPERSET A/B » au-dessus de l'exercice
  SS.banner = function () {
    try {
      var old = document.getElementById('awakSSBanner');
      if (old) old.remove();
      var host = document.getElementById('exerciseName');
      if (!host || !SS.st) return;
      var b = B(); if (!b) return;
      var pos = SS.st.members.indexOf(b.getExIdx());
      if (pos < 0) return;
      var suivant = SS.st.members[pos + 1];
      var w = b.getWorkout();
      var nomSuivant = (suivant !== undefined && w.exercises[suivant]) ? w.exercises[suivant].name : null;

      var el = document.createElement('div');
      el.id = 'awakSSBanner';
      // v1968 : rendu « app pro » : ligne neutre (avant : bandeau orange)
      el.style.cssText = 'background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06);' +
        'border-radius:10px;padding:7px 11px;margin-bottom:8px;text-align:center;';
      el.innerHTML =
        '<div style="font-size:0.62em;color:#cbd5e1;font-weight:900;letter-spacing:1.5px;"><span style="color:#7db7f2;">SUPERSET</span>' +
          ' · ' + (LETTRES[pos] || '•') + ' sur ' + SS.st.members.length +
          ' · TOUR ' + SS.st.round + '/' + SS.st.total + '</div>' +
        (nomSuivant
          ? '<div style="font-size:0.66em;color:#94a3b8;margin-top:2px;">enchaîne sans repos → ' + esc(nomSuivant) + '</div>'
          : '<div style="font-size:0.66em;color:#94a3b8;margin-top:2px;">dernier du tour — repos après</div>');
      host.parentNode.insertBefore(el, host);
    } catch (e) { _awkE(e); }
  };

  SS.clearBanner = function () {
    var el = document.getElementById('awakSSBanner');
    if (el) el.remove();
  };

  // Bascule vers un autre membre du groupe en conservant le tour.
  function goTo(idx, round) {
    var b = B(); if (!b) return;
    SS.st.round = round;
    b.setExIdx(idx);
    window._awakSSGoTo = true;
    try { b.startExercise(); } finally { window._awakSSGoTo = false; }
    // startExercise → initSetsTracker a remis le compteur à 1 : on rétablit le tour
    b.setSetNum(round);
    b.updateSetIndicator();
    SS.sync();
  }

  // Repos de fin de tour, adapté au mode de l'exercice qui reprend.
  function reposAvant(idx, secondes) {
    var b = B(); if (!b) return;
    var w = b.getWorkout();
    var ex = w && w.exercises && w.exercises[idx];
    if (ex && ex.mode !== 'reps' && typeof b.restBeforeTimer === 'function') b.restBeforeTimer(secondes);
    else b.startSetRest(secondes);
  }

  // ⚡ Appelé par le bouton « Suivant » (skipExercise).
  // Sans cela, « Suivant » sautait droit à l'exercice d'après : on passait
  // A → B → exercice suivant, sans jamais revenir faire les tours 2 et 3.
  // Retourne true si le module a pris la main.
  SS.onNext = function () {
    var b = B(); if (!b) return false;

    // Auto-armement (même logique que afterSet, mais sans décalage de série :
    // ici le compteur n'a PAS été incrémenté).
    if (!SS.st) {
      try {
        var w0 = b.getWorkout();
        var i0 = b.getExIdx();
        var ex0 = w0 && w0.exercises && w0.exercises[i0];
        if (ex0 && ex0.ss && !_fini(w0, ex0.ss)) {
          var mem0 = groupMembers(w0.exercises, i0);
          if (mem0.length > 1) {
            SS.st = {
              g: ex0.ss, members: mem0,
              round: Math.max(1, parseInt(b.getSetNum(), 10) || 1),
              total: parseInt(ex0.sets, 10) || 3
            };
          }
        }
      } catch (e) { _awkE(e); }
    }
    if (!SS.isActive()) return false;

    var st = SS.st;
    var pos = st.members.indexOf(b.getExIdx());
    if (pos < 0) return false;

    // Encore un exercice dans le tour → on enchaîne SANS repos
    if (pos < st.members.length - 1) {
      goTo(st.members[pos + 1], st.round);
      if (typeof window.showToast === 'function') {
        window.showToast('⚡ Enchaîne — pas de repos !', 'info', 1600);
      }
      return true;
    }

    // Dernier du tour : tour suivant, ou sortie du groupe
    var prochain = st.round + 1;
    if (prochain > st.total) {
      _marquerFini(st.g);   // v1560
      SS.st = null;
      SS.clearBanner();
      if (typeof window.showToast === 'function') window.showToast('✅ Superset terminé !', 'success', 2000);
      return false;   // on laisse skipExercise avancer normalement
    }

    var premier = st.members[0];
    var repos = 60;
    try {
      var w = b.getWorkout();
      var exA = w.exercises[premier];
      repos = (exA && exA.repos) || w.restBetweenSets || b.globalRest() || (exA && exA.rest) || 60;
    } catch (e) { _awkE(e); }
    goTo(premier, prochain);
    reposAvant(premier, repos);
    return true;
  };

  // Appelé par completeCurrentSet APRÈS l'incrément de currentSetNumber.
  // Retourne true si le module a pris la main sur la suite.
  SS.afterSet = function () {
    var b = B(); if (!b) return false;

    // 🛠️ AUTO-ARMEMENT : le groupe n'est normalement armé que par
    // initSetsTracker (appelé uniquement en mode salle). Si l'exercice a
    // démarré par un autre chemin, SS.st est null et l'alternage ne se
    // déclencherait jamais. On arme donc ici, au besoin.
    if (!SS.st) {
      try {
        var w0 = b.getWorkout();
        var i0 = b.getExIdx();
        var ex0 = w0 && w0.exercises && w0.exercises[i0];
        if (ex0 && ex0.ss && !_fini(w0, ex0.ss)) {
          var mem0 = groupMembers(w0.exercises, i0);
          if (mem0.length > 1) {
            // completeCurrentSet vient d'incrémenter : le tour réellement
            // terminé est donc (compteur - 1).
            var tour = Math.max(1, (parseInt(b.getSetNum(), 10) || 2) - 1);
            SS.st = { g: ex0.ss, members: mem0, round: tour, total: parseInt(ex0.sets, 10) || 3 };
          }
        }
      } catch (e) { _awkE(e); }
    }

    if (!SS.isActive()) return false;
    var st = SS.st;
    var pos = st.members.indexOf(b.getExIdx());
    if (pos < 0) return false;

    // Encore un exercice dans le tour → on enchaîne SANS repos
    if (pos < st.members.length - 1) {
      var suivant = st.members[pos + 1];
      if (typeof window.showToast === 'function') {
        window.showToast('⚡ Enchaîne — pas de repos !', 'info', 1600);
      }
      b.vibrate([40, 30, 40]);
      // v1559 : si « Suivant » a déjà fait avancer, pas de 2e saut
      var _ici = b.getExIdx();
      setTimeout(function () { if (b.getExIdx() === _ici) goTo(suivant, st.round); }, 350);
      return true;
    }

    // Fin du tour
    var prochain = st.round + 1;
    if (prochain > st.total) {
      // Superset terminé → on sort par la voie normale (exercice suivant)
      _marquerFini(st.g);   // v1560
      SS.st = null;
      SS.clearBanner();
      if (typeof window.showToast === 'function') {
        window.showToast('✅ Superset terminé !', 'success', 2000);
      }
      b.setExIdx(st.members[st.members.length - 1]);
      var _fin = st.members[st.members.length - 1];
      // Drapeau : empêche onNext de rattraper ce skip et de rearmer le groupe.
      setTimeout(function () {
        if (b.getExIdx() !== _fin) return;   // v1559 : « Suivant » a déjà avancé → pas de 2e saut (le repos sautait)
        // v1908 : repos AVANT l'exercice qui suit le superset (avant : on y sautait aussitôt)
        try {
          var _w = b.getWorkout(), _nx = _w && _w.exercises[_fin + 1], _exA = _w && _w.exercises[st.members[0]];
          var _rS = (_exA && _exA.repos) || (_w && _w.restBetweenSets) || b.globalRest() || (_exA && _exA.rest) || 60;
          if (_nx && !_nx.isRest && !_nx.isInfo && !_w._isAssaut && _rS > 0 && typeof window.awakReposEntreExos === 'function') {
            window.awakReposEntreExos(_rS, _nx);
            return;
          }
        } catch (e) { _awkE(e); }
        window._awakSSBypass = true;
        try { b.skipExercise(); } finally { window._awakSSBypass = false; }
      }, 700);
      return true;
    }

    // Tour suivant : retour au premier exercice, AVEC repos
    var premier = st.members[0];
    var repos = 60;
    try {
      var w = b.getWorkout();
      var exA = w.exercises[premier];
      repos = (exA && exA.repos) || w.restBetweenSets || b.globalRest() || (exA && exA.rest) || 60;
    } catch (e) { repos = 60; }

    var _ici2 = b.getExIdx();
    setTimeout(function () {
      if (b.getExIdx() !== _ici2) return;   // v1559
      goTo(premier, prochain);
      reposAvant(premier, repos);
    }, 350);
    return true;
  };

  window.AwakSS = SS;
})();
