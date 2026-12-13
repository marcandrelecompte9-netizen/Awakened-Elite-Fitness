// Awakened — Hall of Fame : nouveaux rendus (v2019)
// window._awkHofStyle : 'b' (défaut) fiches classées · 'a' affiche du meneur ·
// 'c' tableau comparatif · 'avant' = ancien rendu d'app.js.
// Les données (records par exercice et par personne) sont calculées par
// awakHallRenderGrid (app.js) ; ce fichier ne fait que l'affichage.
(function () {
  'use strict';
  function STY() { return window._awkHofStyle || 'b'; }
  function actif() { return STY() !== 'avant'; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function jsq(s) { return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }
  function aff(kg) { return typeof _hofAff === 'function' ? _hofAff(kg) : Math.round(kg * 10) / 10; }
  var CIBLE = '\uD83C\uDFAF';
  function av(a, n) {
    // Objectif : icône cible bleue au lieu de l'emoji
    if (a === CIBLE) return '<span style="width:' + n + 'px;height:' + n + 'px;border-radius:50%;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;background:rgba(96,168,240,0.12);border:1px solid rgba(96,168,240,0.35);">' + ico('cible', Math.round(n * 0.6), '#93c5fd') + '</span>';
    return typeof renderAvatar === 'function' ? renderAvatar(a, n) : '';
  }
  function ico(nom, n, col) { return window.AwakIcon ? window.AwakIcon.get(nom, n, col) : ''; }
  function imgExo(cles) {
    var M = window.EXERCISE_IMAGES || {};
    for (var i = 0; i < cles.length; i++) if (M[cles[i]]) return M[cles[i]];
    return '';
  }
  // Valeur servant au classement et aux barres : poids si présent, sinon reps, sinon temps
  function score(v) { return v.weight ? v.weight : (v.reps ? v.reps : (v.time || 0)); }
  function genre(v) { return v.weight ? 'w' : (v.reps ? 'r' : 't'); }
  function valeur(v, unit, gros) {
    var g = gros ? 'font-size:1.25em;' : '';
    if (v.weight) return '<b style="color:#f1f5f9;' + g + '">' + aff(v.weight) + '</b><span class="hf-u"> ' + unit + '</span>' + (v.weightReps ? '<span class="hf-x"> × ' + v.weightReps + '</span>' : '');
    if (v.reps) return '<b style="color:#f1f5f9;' + g + '">' + v.reps + '</b><span class="hf-u"> reps</span>';
    if (v.time) return '<b style="color:#f1f5f9;' + g + '">' + v.time + '</b><span class="hf-u"> s</span>';
    return '<span class="hf-u">—</span>';
  }
  function clic(v) { return v.pid ? "awakHallEditPR('" + v.pid + "','" + jsq(v.exo) + "')" : (v.cid ? "awakHallEditCustom('" + v.cid + "')" : ''); }
  var CRAYON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
  function btnCrayon(v) { var c = clic(v); return c ? '<button class="hf-ed" onclick="' + c + '" aria-label="Corriger">' + CRAYON + '</button>' : ''; }

  // Lignes d'un exercice : records triés (objectifs à la fin)
  function lignesDe(g, columns) {
    return columns.filter(function (c) { return g.cells[c.key]; }).map(function (c) { return { c: c, v: g.cells[c.key] }; })
      .sort(function (a, b) { return (a.v.isGoal ? 1 : 0) - (b.v.isGoal ? 1 : 0) || score(b.v) - score(a.v); });
  }

  var CSS = ''
    + '#awakHallModal.awk-hof-nv{background:#0B0C10!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;padding:14px 12px 40px!important;}'
    + '.awk-hof-nv .hf-ban{position:relative;height:132px;border-radius:16px;overflow:hidden;margin-bottom:12px;background:#15130e;border:1px solid rgba(255,255,255,0.08);}'
    + '.awk-hof-nv .hf-ban img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 40%;display:block;}'
    + '.awk-hof-nv .hf-ban .hf-voile{position:absolute;inset:0;background:linear-gradient(0deg,rgba(11,12,16,0.96) 0%,rgba(11,12,16,0.45) 55%,rgba(11,12,16,0.05) 100%);}'
    + '.awk-hof-nv .hf-ban .hf-t{position:absolute;left:16px;right:16px;bottom:12px;}'
    + '.awk-hof-nv .hf-k{font-size:10px;letter-spacing:2px;color:#cbd5e1;font-weight:800;display:flex;align-items:center;gap:6px;}'
    + '.awk-hof-nv .hf-h{font-family:var(--font-display),sans-serif;font-size:24px;font-weight:900;color:#fff;line-height:1.1;margin-top:3px;}'
    + '.awk-hof-nv .hf-x0{position:absolute;top:10px;right:10px;width:36px;height:36px;min-height:auto;padding:0;border-radius:10px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.18);color:#e2e8f0;display:flex;align-items:center;justify-content:center;cursor:pointer;}'
    + '.awk-hof-nv .hf-tuiles{display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:8px;margin-bottom:12px;}'
    + '.awk-hof-nv .hf-tu{background:#14161C;border:1px solid rgba(255,255,255,0.07);border-radius:12px;padding:9px 11px;min-width:0;}'
    + '.awk-hof-nv .hf-tu b{display:block;font-size:20px;font-weight:900;color:#f1f5f9;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
    + '.awk-hof-nv .hf-tu span{display:block;font-size:10.5px;color:#8391a7;font-weight:700;margin-top:2px;}'
    + '.awk-hof-nv .hf-outils{display:flex;gap:8px;margin-bottom:8px;}'
    + '.awk-hof-nv .hf-outils input,.awk-hof-nv .hf-outils select{flex:1;min-width:0;box-sizing:border-box;padding:9px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.10);background:#14161C;color:#e2e8f0;font-size:0.82em;}'
    + '.awk-hof-nv .hf-add{flex-shrink:0;border:none;border-radius:10px;padding:0 14px;min-height:38px;font-weight:800;font-size:0.82em;color:#fff;background:linear-gradient(135deg,#1d5fa8,#60a8f0);cursor:pointer;}'
    + '.awk-hof-nv #hofPeople button{background:#14161C!important;border:1px solid rgba(255,255,255,0.10)!important;}'
    + '.awk-hof-nv #hofPeople button[style*="line-through"]{background:transparent!important;border-style:dashed!important;}'
    + '.awk-hof-nv #hofAddPanel > div{background:#14161C!important;border-color:rgba(255,255,255,0.10)!important;}'
    + '.awk-hof-nv #hofAddPanel button{background:linear-gradient(135deg,#1d5fa8,#60a8f0)!important;color:#fff!important;}'
    + '.awk-hof-nv .hf-u{color:#8391a7;font-size:0.82em;}.awk-hof-nv .hf-x{color:#94a3b8;}'
    + '.awk-hof-nv .hf-ed{background:transparent;border:1px solid rgba(255,255,255,0.08);color:#8391a7;border-radius:8px;width:30px;height:30px;min-height:auto;padding:0;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;}'
    + '.awk-hof-nv .hf-sec{font-size:10.5px;letter-spacing:1.5px;color:#8391a7;font-weight:800;margin:14px 2px 8px;}'
    + '.awk-hof-nv .hf-obj{font-size:0.75em;color:#93c5fd;background:rgba(96,168,240,0.12);border-radius:6px;padding:1px 6px;margin-left:4px;font-weight:800;}'
    // Piste B : fiches classées
    + '.awk-hof-nv .hf-f{background:#14161C;border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:11px 12px 6px;margin-bottom:10px;}'
    + '.awk-hof-nv .hf-fh{display:flex;align-items:center;gap:11px;margin-bottom:6px;}'
    + '.awk-hof-nv .hf-im{width:54px;height:54px;border-radius:11px;flex-shrink:0;background:#1c1f27 center/cover no-repeat;border:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;justify-content:center;}'
    + '.awk-hof-nv .hf-n{font-size:0.92em;font-weight:800;color:#f1f5f9;line-height:1.25;}'
    + '.awk-hof-nv .hf-m{font-size:0.7em;color:#8391a7;font-weight:700;margin-top:2px;}'
    + '.awk-hof-nv .hf-rec{text-align:right;flex-shrink:0;font-size:0.9em;}'
    + '.awk-hof-nv .hf-rec small{display:block;font-size:0.68em;color:#fbbf24;font-weight:800;letter-spacing:1px;margin-bottom:1px;}'
    + '.awk-hof-nv .hf-l{display:flex;align-items:center;gap:9px;padding:6px 0;border-top:1px solid rgba(255,255,255,0.05);}'
    + '.awk-hof-nv .hf-r{width:16px;text-align:center;font-size:11px;font-weight:900;color:#64748b;flex-shrink:0;}'
    + '.awk-hof-nv .hf-r.or{color:#fbbf24;}'
    + '.awk-hof-nv .hf-nm{font-size:0.8em;font-weight:700;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
    + '.awk-hof-nv .hf-bar{height:4px;border-radius:3px;background:rgba(255,255,255,0.06);margin-top:4px;overflow:hidden;}'
    + '.awk-hof-nv .hf-bar i{display:block;height:100%;border-radius:3px;background:#3b82d6;}'
    + '.awk-hof-nv .hf-bar i.or{background:#fbbf24;}'
    + '.awk-hof-nv .hf-bar i.obj{background:transparent;border:1px dashed #93c5fd;box-sizing:border-box;}'
    + '.awk-hof-nv .hf-v{font-size:0.82em;white-space:nowrap;text-align:right;min-width:70px;}'
    // Piste A : affiche du meneur
    + '.awk-hof-nv .hf-a{background:#14161C;border:1px solid rgba(255,255,255,0.07);border-radius:16px;margin-bottom:12px;overflow:hidden;}'
    + '.awk-hof-nv .hf-ah{position:relative;height:138px;background:#1c1f27 center 30%/cover no-repeat;}'
    + '.awk-hof-nv .hf-ah:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(20,22,28,1) 2%,rgba(20,22,28,0.35) 55%,rgba(20,22,28,0) 100%);}'
    + '.awk-hof-nv .hf-at{position:absolute;left:14px;right:14px;bottom:10px;z-index:1;display:flex;align-items:flex-end;gap:10px;}'
    + '.awk-hof-nv .hf-ab{padding:4px 14px 8px;}'
    // Piste C : tableau
    + '.awk-hof-nv .hf-tab{background:#14161C;border:1px solid rgba(255,255,255,0.07);border-radius:14px;overflow-x:auto;-webkit-overflow-scrolling:touch;}'
    + '.awk-hof-nv .hf-tab table{border-collapse:collapse;width:100%;font-size:0.8em;}'
    + '.awk-hof-nv .hf-tab th{position:sticky;top:0;background:#181b22;padding:9px 8px;color:#cbd5e1;font-weight:800;font-size:0.86em;text-align:center;white-space:nowrap;border-bottom:1px solid rgba(255,255,255,0.08);}'
    + '.awk-hof-nv .hf-tab th:first-child,.awk-hof-nv .hf-tab td:first-child{text-align:left;position:sticky;left:0;background:#14161C;z-index:1;min-width:128px;max-width:150px;}'
    + '.awk-hof-nv .hf-tab th:first-child{background:#181b22;}'
    + '.awk-hof-nv .hf-tab td{padding:9px 8px;border-top:1px solid rgba(255,255,255,0.05);text-align:center;white-space:nowrap;color:#cbd5e1;}'
    + '.awk-hof-nv .hf-tab td.or{background:rgba(251,191,36,0.10);}'
    + '.awk-hof-nv .hf-tab td.or b{color:#fbbf24!important;}'
    + '.awk-hof-nv .hf-tab td button{background:none;border:none;color:inherit;padding:0;min-height:auto;cursor:pointer;font:inherit;}';

  function css() {
    if (document.getElementById('awkHofCss')) return;
    var s = document.createElement('style'); s.id = 'awkHofCss'; s.textContent = CSS; document.head.appendChild(s);
  }

  // Habillage de la fenêtre (en-tête photo, tuiles chiffrées, outils). Garde
  // tous les id lus par app.js (hofFilterMuscle, hofSearch, hofPeople…).
  window.awkHofHabiller = function (ov) {
    if (!actif() || !ov) return;
    css();
    ov.classList.add('awk-hof-nv');
    var selM = ov.querySelector('#hofFilterMuscle'), selE = ov.querySelector('#hofFilterEquip');
    var optM = selM ? selM.innerHTML.replace(/>[^<]*Tous les muscles</, '>Tous les muscles<') : '';
    var optE = selE ? selE.innerHTML.replace(/>[^<]*Tout équipement</, '>Tout le matériel<') : '';
    ov.innerHTML = '<div style="max-width:640px;margin:0 auto;">'
      + '<div class="hf-ban"><img src="images/progres/records.webp" alt="" aria-hidden="true" onerror="this.remove()"><span class="hf-voile"></span>'
      +   '<button class="hf-x0" onclick="document.getElementById(\'awakHallModal\').remove()" aria-label="Fermer"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 5 L19 19 M19 5 L5 19" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" fill="none"/></svg></button>'
      +   '<div class="hf-t"><div class="hf-k">' + ico('trophee', 13, '#fbbf24') + 'TES RECORDS</div><div class="hf-h">Hall of Fame</div></div>'
      + '</div>'
      + '<div id="hofStats" class="hf-tuiles"></div>'
      + '<div class="hf-outils"><input id="hofSearch" type="search" oninput="awakHallRenderGrid()" placeholder="Rechercher un exercice"><button class="hf-add" onclick="awakHallToggleAdd()">+ Ajouter</button></div>'
      + '<div class="hf-outils"><select id="hofFilterMuscle" onchange="awakHallRenderGrid()">' + optM + '</select><select id="hofFilterEquip" onchange="awakHallRenderGrid()">' + optE + '</select></div>'
      + '<div id="hofAddPanel" style="display:none;"></div>'
      + '<div id="hofPeople" style="display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:4px 0;margin-bottom:4px;"></div>'
      + '<div id="hofGridWrap"></div>'
      + '<div style="margin-top:12px;font-size:0.68em;color:#8391a7;text-align:center;line-height:1.5;">Touche une personne pour la masquer · le crayon corrige un record</div>'
      + '</div>';
  };

  function tuiles(liste, columns) {
    var cour = {}, nbRec = 0;
    liste.forEach(function (g) {
      var l = lignesDe(g, columns).filter(function (x) { return !x.v.isGoal; });
      nbRec += l.length;
      if (l.length > 1) cour[l[0].c.label] = (cour[l[0].c.label] || 0) + 1;
    });
    var champ = Object.keys(cour).sort(function (x, y) { return cour[y] - cour[x]; })[0];
    return '<div class="hf-tu"><b>' + liste.length + '</b><span>exercice' + (liste.length > 1 ? 's' : '') + '</span></div>'
      + '<div class="hf-tu"><b>' + nbRec + '</b><span>record' + (nbRec > 1 ? 's' : '') + '</span></div>'
      + '<div class="hf-tu"><b style="font-size:16px;padding-top:3px;color:' + (champ ? '#fbbf24' : '#64748b') + ';">' + (champ ? esc(champ) : '—') + '</b><span>' + (champ ? 'en tête sur ' + cour[champ] + ' exercice' + (cour[champ] > 1 ? 's' : '') : 'en tête') + '</span></div>';
  }

  function vignette(g, cls) {
    var im = imgExo(g.cles);
    return '<div class="' + cls + '"' + (im ? ' style="background-image:url(\'' + encodeURI(im).replace(/'/g, '%27') + '\')"' : '') + '>' + (im ? '' : ico('halter', 22, '#64748b')) + '</div>';
  }

  // ── Piste B : fiches classées (vignette, record en tête, barres relatives) ──
  function ficheB(g, columns, unit, meta) {
    var l = lignesDe(g, columns), recs = l.filter(function (x) { return !x.v.isGoal; });
    var tete = recs[0], m = meta(g.cles[0]).muscle;
    var maxS = 0; l.forEach(function (x) { if (genre(x.v) === genre((tete || x).v)) maxS = Math.max(maxS, score(x.v)); });
    var rang = 0;
    var rows = l.map(function (x) {
      var v = x.v, prem = !v.isGoal && rang === 0;
      var r = v.isGoal ? '' : String(++rang);
      var pct = maxS && genre(v) === genre((tete || x).v) ? Math.max(4, Math.round(score(v) / maxS * 100)) : 0;
      return '<div class="hf-l"><span class="hf-r' + (prem && recs.length > 1 ? ' or' : '') + '">' + r + '</span>' + av(x.c.avatar, 26)
        + '<div style="flex:1;min-width:0;"><div class="hf-nm">' + esc(x.c.label) + (v.isGoal && x.c.label !== 'Objectif' ? '<span class="hf-obj">Objectif</span>' : '') + '</div>'
        + (l.length > 1 && pct ? '<div class="hf-bar"><i class="' + (v.isGoal ? 'obj' : (prem ? 'or' : '')) + '" style="width:' + pct + '%"></i></div>' : '') + '</div>'
        + '<div class="hf-v">' + valeur(v, unit) + (v.time && (v.weight || v.reps) ? '<div class="hf-x" style="font-size:0.9em;">' + v.time + ' s</div>' : '') + '</div>' + btnCrayon(v) + '</div>';
    }).join('');
    return '<div class="hf-f"><div class="hf-fh">' + vignette(g, 'hf-im')
      + '<div style="flex:1;min-width:0;"><div class="hf-n">' + esc(g.nom) + '</div>' + (m ? '<div class="hf-m">' + esc(m) + '</div>' : '') + '</div>'
      + (tete ? '<div class="hf-rec"><small>RECORD</small>' + valeur(tete.v, unit, true) + '</div>' : '') + '</div>' + rows + '</div>';
  }

  // ── Piste A : affiche du meneur (grande photo, meneur en gros) ──
  function ficheA(g, columns, unit, meta) {
    var l = lignesDe(g, columns), recs = l.filter(function (x) { return !x.v.isGoal; });
    var tete = recs[0], m = meta(g.cles[0]).muscle, im = imgExo(g.cles);
    var autres = l.filter(function (x) { return x !== tete; });
    var rang = 1;
    return '<div class="hf-a"><div class="hf-ah"' + (im ? ' style="background-image:url(\'' + encodeURI(im).replace(/'/g, '%27') + '\')"' : '') + '>'
      + '<div class="hf-at"><div style="flex:1;min-width:0;"><div class="hf-n" style="font-size:1.02em;">' + esc(g.nom) + '</div>' + (m ? '<div class="hf-m" style="color:#cbd5e1;">' + esc(m) + '</div>' : '') + '</div></div></div>'
      + '<div class="hf-ab">'
      + (tete ? '<div class="hf-l" style="border-top:none;padding:8px 0;">' + av(tete.c.avatar, 34) + '<div style="flex:1;min-width:0;"><div style="font-size:0.66em;color:#fbbf24;font-weight:800;letter-spacing:1px;">EN TÊTE</div><div class="hf-nm" style="font-size:0.9em;color:#f1f5f9;">' + esc(tete.c.label) + '</div></div><div class="hf-v" style="font-size:0.95em;">' + valeur(tete.v, unit, true) + '</div>' + btnCrayon(tete.v) + '</div>' : '')
      + autres.map(function (x) {
        var v = x.v;
        return '<div class="hf-l"><span class="hf-r">' + (v.isGoal ? '' : ++rang) + '</span>' + av(x.c.avatar, 22) + '<div style="flex:1;min-width:0;" class="hf-nm">' + esc(x.c.label) + (v.isGoal && x.c.label !== 'Objectif' ? '<span class="hf-obj">Objectif</span>' : '') + '</div><div class="hf-v">' + valeur(v, unit) + '</div>' + btnCrayon(v) + '</div>';
      }).join('')
      + '</div></div>';
  }

  // ── Piste C : tableau comparatif (exercices × personnes) ──
  function tableauC(liste, columns, unit, meta) {
    var cols = columns.filter(function (c) { return liste.some(function (g) { return g.cells[c.key]; }); });
    var h = '<tr><th>Exercice</th>' + cols.map(function (c) { return '<th><div style="display:flex;flex-direction:column;align-items:center;gap:4px;">' + av(c.avatar, 26) + '<span style="max-width:76px;overflow:hidden;text-overflow:ellipsis;">' + esc(c.label) + '</span></div></th>'; }).join('') + '</tr>';
    var b = liste.map(function (g) {
      var recs = lignesDe(g, cols).filter(function (x) { return !x.v.isGoal; });
      var tete = recs.length > 1 ? recs[0].c.key : '';
      var m = meta(g.cles[0]).muscle;
      return '<tr><td><div style="font-weight:800;color:#f1f5f9;white-space:normal;line-height:1.25;">' + esc(g.nom) + '</div>' + (m ? '<div class="hf-m">' + esc(m) + '</div>' : '') + '</td>'
        + cols.map(function (c) {
          var v = g.cells[c.key]; if (!v) return '<td><span style="color:#3a4150;">·</span></td>';
          var cl = clic(v);
          return '<td' + (c.key === tete ? ' class="or"' : '') + '>' + (cl ? '<button onclick="' + cl + '">' : '') + valeur(v, unit) + (cl ? '</button>' : '') + '</td>';
        }).join('') + '</tr>';
    }).join('');
    return '<div class="hf-tab"><table>' + h + b + '</table></div>'
      + '<div style="margin-top:8px;font-size:0.68em;color:#8391a7;text-align:center;">Case dorée = meilleur résultat · touche une valeur pour la corriger</div>';
  }

  // Appelé par awakHallRenderGrid (app.js). Renvoie true si le rendu est fait ici.
  window.awkHofRendu = function (o) {
    if (!actif()) return false;
    var ov = document.getElementById('awakHallModal');
    if (ov && !ov.classList.contains('awk-hof-nv')) return false;
    var st = document.getElementById('hofStats');
    if (st) st.innerHTML = tuiles(o.liste, o.columns);
    var pe = document.getElementById('hofPeople');
    if (pe) Array.prototype.forEach.call(pe.querySelectorAll('button'), function (bt) {
      var f = bt.firstElementChild;
      if (f && f.textContent.trim() === CIBLE) f.outerHTML = av(CIBLE, 24);
    });
    if (!o.liste.length || !o.columns.length) return false;
    var s = STY(), h;
    if (s === 'c') h = tableauC(o.liste, o.columns, o.unit, o.meta);
    else if (s === 'a') h = '<div class="hf-sec">' + o.liste.length + ' EXERCICE' + (o.liste.length > 1 ? 'S' : '') + '</div>' + o.liste.map(function (g) { return ficheA(g, o.columns, o.unit, o.meta); }).join('');
    else h = '<div class="hf-sec">' + o.liste.length + ' EXERCICE' + (o.liste.length > 1 ? 'S' : '') + ' · DE A À Z</div>' + o.liste.map(function (g) { return ficheB(g, o.columns, o.unit, o.meta); }).join('');
    o.wrap.innerHTML = h;
    return true;
  };
})();
