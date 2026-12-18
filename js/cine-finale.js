// ═══ v2033 : CINÉMATIQUE « VERS L'EFFACEUR » ═══════════════════════════
// Jouée une fois après les Quatre Épreuves (remplace le texte de
// evt_avant_monarque, « Il n'y a plus de Porte »), ou au premier clic sur le
// combat final si le joueur ne l'a pas encore vue. Plans plein écran avec
// bandes noires, sous-titres qui défilent seuls (un toucher accélère),
// bouton Passer. Finit sur « Affronter l'Effaceur » ou « Plus tard ».
(function () {
  'use strict';
  var VUE_KEY = 'awakCineFinaleVue';
  var ID = 'awakCineFinaleOverlay';
  function _e(x) { try { if (typeof _awkE === 'function') _awkE(x); } catch (z) { } }
  function tx(t) { try { return (typeof awakHerosTexte === 'function') ? awakHerosTexte(t) : t; } catch (e) { return t; } }
  function esc(t) { return String(t == null ? '' : t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function partenaire() { return tx('{partenaire}'); }

  // ── Son (Web Audio, coupé si le son est désactivé) ──
  var ctx = null, drone = null;
  function audio() {
    try {
      if (localStorage.getItem('fitproMuted') === 'true') return null;
      ctx = ctx || window._awkEchCtx || (window._awkEchCtx = new (window.AudioContext || window.webkitAudioContext)());
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function son(t) {
    var C = audio(); if (!C) return;
    try {
      var n = C.currentTime;
      var grave = function (f0, f1, dur, vol, d) {
        var o = C.createOscillator(), g = C.createGain(); o.type = 'sine';
        o.frequency.setValueAtTime(f0, n + d); o.frequency.exponentialRampToValueAtTime(f1, n + d + dur);
        g.gain.setValueAtTime(0.0001, n + d); g.gain.exponentialRampToValueAtTime(vol, n + d + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, n + d + dur);
        o.connect(g); g.connect(C.destination); o.start(n + d); o.stop(n + d + dur + 0.05);
      };
      if (t === 'coup') { grave(70, 30, 1.2, 0.45, 0); }
      else if (t === 'coeur') { grave(62, 40, 0.28, 0.5, 0); grave(58, 38, 0.32, 0.38, 0.3); }
      else if (t === 'titre') { grave(110, 26, 2.6, 0.6, 0); grave(55, 30, 3, 0.3, 0.1); }
    } catch (e) { _e(e); }
  }
  function droneOn() {
    var C = audio(); if (!C || drone) return;
    try {
      var g = C.createGain(); g.gain.setValueAtTime(0.0001, C.currentTime); g.gain.exponentialRampToValueAtTime(0.07, C.currentTime + 3);
      var f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      var os = [55, 82.4, 110.6].map(function (hz, i) { var o = C.createOscillator(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = hz; o.detune.value = (i - 1) * 6; o.connect(f); o.start(); return o; });
      f.connect(g); g.connect(C.destination);
      drone = { g: g, os: os };
    } catch (e) { _e(e); }
  }
  function droneOff() {
    if (!drone || !ctx) return;
    try { var d = drone; drone = null; var n = ctx.currentTime; d.g.gain.cancelScheduledValues(n); d.g.gain.setValueAtTime(Math.max(d.g.gain.value, 0.0001), n); d.g.gain.exponentialRampToValueAtTime(0.0001, n + 1.2); d.os.forEach(function (o) { o.stop(n + 1.3); }); } catch (e) { _e(e); }
  }

  // ── Les plans ──
  // qui : 'systeme' | 'partenaire' | 'moi' | '' (narration)
  function plans() {
    var P = partenaire();
    return [
      { cls: 'cf-quatre', lignes: [
        { t: tx("La quatrième présence s'efface. Aucune ne t'a tué{e}. Aucune n'a essayé.") },
        { qui: 'systeme', t: "« Elles ont eu leurs réponses. »" }
      ] },
      { img: 'images/story/quatre_epreuves.webp', kb: 'cf-kb-pan', lignes: [
        { t: "Devant vous, la rue continue. Pas de Faille, pas de brèche, pas de seuil à franchir." }
      ] },
      { img: 'images/story/fb_prologue.webp', kb: 'cf-kb-monte', lignes: [
        { t: "Juste une route droite, et quelque chose d'assis tout au bout." },
        { qui: 'systeme', t: "« Plus de porte. Plus de gardien. Il n'a jamais rien mis d'autre entre vous que sa fatigue. »" }
      ] },
      { img: 'images/story/nabdano.webp', kb: 'cf-kb-zoom', poussiere: true, son: 'coeur', lignes: [
        { qui: 'systeme', t: "« Il a passé quarante et un ans à attendre que quelqu'un vienne jusqu'ici. »" },
        { qui: 'systeme', t: "« Personne n'est venu. »" }
      ] },
      { img: 'images/story/n70_avant_fin.webp', kb: 'cf-kb-pan2', lignes: [
        { qui: 'partenaire', t: "« Il a l'air fatigué. »" },
        { qui: 'systeme', t: "« Il l'est. C'est exactement ce qui le rend dangereux. »" },
        { qui: 'moi', t: "« Il ne va pas nous attaquer. »" },
        { qui: 'systeme', t: "« Non. Il va vous parler. Et il aura raison sur presque tout. »" },
        { qui: 'systeme', t: "« Presque. »" }
      ] },
      { cls: 'cf-titre', fin: true, lignes: [] }
    ].map(function (p) { p.lignes.forEach(function (l) { l.nom = l.qui === 'systeme' ? 'LE SYSTÈME' : l.qui === 'partenaire' ? P.toUpperCase() : l.qui === 'moi' ? 'TOI' : ''; }); return p; });
  }

  var CSS = ''
    + '#' + ID + '{position:fixed;inset:0;z-index:30004;background:#000;color:#fff;overflow:hidden;font-family:inherit;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .8s;}'
    + '#' + ID + '.cf-on{opacity:1}'
    + '#' + ID + ' .cf-plan{position:absolute;inset:0;opacity:0;transition:opacity 1.1s ease;}'
    + '#' + ID + ' .cf-plan.cf-vis{opacity:1}'
    + '#' + ID + ' .cf-img{position:absolute;inset:0;background-size:cover;background-repeat:no-repeat;will-change:transform;}'
    + '#' + ID + ' .cf-voile{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 28%,rgba(0,0,0,0) 52%,rgba(0,0,0,.88) 86%,#000 100%);}'
    + '@keyframes cfPan{from{background-position:12% 50%;transform:scale(1.04)}to{background-position:88% 50%;transform:scale(1)}}'
    + '@keyframes cfPan2{from{background-position:8% 50%}to{background-position:92% 50%}}'
    + '@keyframes cfMonte{from{background-position:50% 100%;transform:scale(1.12)}to{background-position:50% 10%;transform:scale(1.02)}}'
    + '@keyframes cfZoom{from{transform:scale(1)}to{transform:scale(1.12)}}'
    + '#' + ID + ' .cf-kb-pan{animation:cfPan 15s ease-in-out both}'
    + '#' + ID + ' .cf-kb-pan2{animation:cfPan2 26s linear both}'
    + '#' + ID + ' .cf-kb-monte{animation:cfMonte 15s ease-in-out both}'
    + '#' + ID + ' .cf-kb-zoom{background-position:36% 62%;transform-origin:36% 62%;animation:cfZoom 13s ease-out both;filter:contrast(1.1)}'
    // bandes noires
    + '#' + ID + ' .cf-bande{position:absolute;left:0;right:0;height:11%;background:#000;z-index:5;transition:transform 1.2s cubic-bezier(.2,.8,.2,1);}'
    + '#' + ID + ' .cf-haut{top:0;transform:translateY(-100%)}#' + ID + ' .cf-bas{bottom:0;transform:translateY(100%)}'
    + '#' + ID + '.cf-on .cf-haut,#' + ID + '.cf-on .cf-bas{transform:none}'
    // sous-titres
    + '#' + ID + ' .cf-sous{position:absolute;left:0;right:0;bottom:calc(11% + 18px);z-index:6;padding:0 26px;text-align:center;min-height:96px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;}'
    + '#' + ID + ' .cf-nom{font-size:11px;font-weight:900;letter-spacing:3px;margin-bottom:7px;opacity:.9}'
    + '#' + ID + ' .cf-txt{max-width:440px;font-size:17px;line-height:1.5;font-weight:600;text-shadow:0 2px 12px #000,0 0 3px #000;}'
    + '#' + ID + ' .cf-ligne{opacity:0;transform:translateY(8px);transition:opacity .6s,transform .6s}'
    + '#' + ID + ' .cf-ligne.cf-vis{opacity:1;transform:none}'
    + '#' + ID + ' .cf-passer{position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;z-index:8;min-height:0;padding:7px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.45);color:#cbd5e1;font:inherit;font-size:12.5px;font-weight:800;letter-spacing:.5px;cursor:pointer;}'
    + '#' + ID + ' .cf-barre{position:absolute;left:0;right:0;bottom:11%;height:2px;z-index:6;background:rgba(255,255,255,.08)}'
    + '#' + ID + ' .cf-barre i{display:block;height:100%;width:0;background:#60a8f0;transition:width .6s}'
    // plan 1 : les quatre
    + '#' + ID + ' .cf-quatre{background:radial-gradient(circle at 50% 45%,#141826 0%,#04050a 70%)}'
    + '#' + ID + ' .cf-grille{position:absolute;left:6%;right:6%;top:14%;bottom:36%;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:4%;}'
    + '#' + ID + ' .cf-m{position:relative;opacity:0;transform:scale(1.15);}'
    + '#' + ID + ' .cf-m img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}'
    + '@keyframes cfMVient{from{opacity:0;transform:scale(1.2)}to{opacity:1;transform:scale(1)}}'
    + '@keyframes cfMTombe{0%{filter:brightness(2.2);transform:scale(1)}20%{filter:brightness(1);transform:scale(1) translateX(-4px)}100%{filter:grayscale(1) brightness(.32);transform:scale(.94) translateY(10px);opacity:.55}}'
    + '#' + ID + ' .cf-m.cf-vient{animation:cfMVient .7s ease-out both}'
    + '#' + ID + ' .cf-m.cf-tombe{opacity:1;animation:cfMTombe 1.6s ease-out both}'
    + '#' + ID + ' .cf-m .cf-lueur{position:absolute;inset:12%;border-radius:50%;filter:blur(26px);opacity:.45}'
    + '#' + ID + ' .cf-m.cf-tombe .cf-lueur{opacity:0;transition:opacity 1s}'
    + '#' + ID + ' .cf-entete{position:absolute;left:0;right:0;top:calc(11% + 14px);text-align:center;font-size:11px;font-weight:900;letter-spacing:4px;color:#93c5fd;opacity:0;transition:opacity 1s}'
    + '#' + ID + ' .cf-entete.cf-vis{opacity:.85}'
    // poussière
    + '@keyframes cfGrain{from{transform:translate(0,0);opacity:0}15%{opacity:.8}to{transform:translate(70px,-160px);opacity:0}}'
    + '#' + ID + ' .cf-grain{position:absolute;width:3px;height:3px;border-radius:50%;background:#e2e8f0;animation:cfGrain linear infinite}'
    // plan final
    + '#' + ID + ' .cf-titre{background:#000}'
    + '#' + ID + ' .cf-boss{position:absolute;left:50%;top:13%;width:min(78vw,380px);aspect-ratio:1;transform:translateX(-50%);background:url(images/Monstres/boss_final.webp?v=2) 50% 50%/contain no-repeat;opacity:0;filter:brightness(.55) drop-shadow(0 0 30px rgba(220,38,38,.35));transition:opacity 3s ease}'
    + '#' + ID + ' .cf-titre.cf-vis .cf-boss{opacity:.7}'
    + '#' + ID + ' .cf-bloc{position:absolute;left:0;right:0;bottom:calc(11% + 18px);padding:0 24px;text-align:center;z-index:6}'
    + '@keyframes cfTrait{from{transform:scaleX(0)}to{transform:scaleX(1)}}'
    + '@keyframes cfLettres{from{opacity:0;letter-spacing:22px}to{opacity:1;letter-spacing:7px}}'
    + '@keyframes cfMonteB{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}'
    + '#' + ID + ' .cf-sur{font-size:11px;font-weight:900;letter-spacing:4px;color:#f87171;opacity:0;animation:cfMonteB .8s ease-out .6s both}'
    + '#' + ID + ' .cf-nomboss{font-size:38px;font-weight:900;margin:8px 0 10px;text-shadow:0 0 24px rgba(220,38,38,.6);animation:cfLettres 2.2s cubic-bezier(.2,.8,.2,1) .9s both}'
    + '#' + ID + ' .cf-trait{height:2px;max-width:260px;margin:0 auto 14px;background:linear-gradient(90deg,transparent,#dc2626,transparent);transform-origin:50% 50%;animation:cfTrait 1.4s ease-out 1.4s both}'
    + '#' + ID + ' .cf-fintxt{font-size:15px;line-height:1.5;color:#cbd5e1;max-width:400px;margin:0 auto;animation:cfMonteB .8s ease-out 2.4s both}'
    + '#' + ID + ' .cf-btns{max-width:400px;margin:20px auto 0;animation:cfMonteB .8s ease-out 3.2s both}'
    + '#' + ID + ' .cf-go{width:100%;min-height:0;padding:15px;border-radius:12px;border:none;background:linear-gradient(135deg,#1d5fa8,#60a8f0);color:#fff;font:inherit;font-weight:900;font-size:16px;letter-spacing:.5px;cursor:pointer;box-shadow:0 8px 26px rgba(29,95,168,.45)}'
    + '#' + ID + ' .cf-tard{width:100%;min-height:0;margin-top:10px;padding:11px;border:none;background:none;color:#94a3b8;font:inherit;font-weight:700;font-size:14px;cursor:pointer}'
    + '#' + ID + ' .cf-titre .cf-voile{background:radial-gradient(circle at 50% 35%,rgba(127,29,29,.25),transparent 60%)}'
    + '@media(prefers-reduced-motion:reduce){#' + ID + ' *{animation-duration:.01s!important;animation-delay:0s!important}}';

  function couleurNom(qui) { return qui === 'systeme' ? '#60a8f0' : qui === 'partenaire' ? '#c4b5fd' : qui === 'moi' ? '#e2e8f0' : ''; }

  var enCours = false;
  function jouer(opts) {
    opts = opts || {};
    if (document.getElementById(ID)) return;
    // une scène à la fois (sauf lancement par un toucher du joueur)
    if (!opts.direct && window.AwakCine && AwakCine.defer(function () { jouer(opts); })) return;
    enCours = true;
    try { localStorage.setItem(VUE_KEY, '1'); } catch (e) { _e(e); }
    if (!document.getElementById('awkCineFinaleCss')) { var st = document.createElement('style'); st.id = 'awkCineFinaleCss'; st.textContent = CSS; document.head.appendChild(st); }
    var L = plans();
    var o = document.createElement('div');
    o.id = ID; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Cinématique : vers l\'Effaceur');
    var nbLignes = L.reduce(function (s, p) { return s + p.lignes.length; }, 0) + 1;
    var html = '';
    L.forEach(function (p, i) {
      html += '<div class="cf-plan ' + (p.cls || '') + '" data-p="' + i + '">';
      if (p.img) html += '<div class="cf-img" data-kb="' + p.kb + '" style="background-image:url(' + p.img + ')"></div><div class="cf-voile"></div>';
      if (p.cls === 'cf-quatre') {
        var M = [['sousboss_cavalier', '#f59e0b'], ['sousboss_colosse', '#94a3b8'], ['sousboss_ombre', '#a855f7'], ['sousboss_siphon', '#dc2626']];
        html += '<div class="cf-entete">LES QUATRE ÉPREUVES</div><div class="cf-grille">'
          + M.map(function (m) { return '<div class="cf-m"><div class="cf-lueur" style="background:' + m[1] + '"></div><img src="images/Monstres/' + m[0] + '.webp" alt="" draggable="false"></div>'; }).join('') + '</div>';
      }
      if (p.poussiere) { var g = ''; for (var k = 0; k < 18; k++) g += '<i class="cf-grain" style="left:' + (8 + Math.random() * 84).toFixed(1) + '%;top:' + (30 + Math.random() * 60).toFixed(1) + '%;animation-duration:' + (4 + Math.random() * 5).toFixed(1) + 's;animation-delay:-' + (Math.random() * 6).toFixed(1) + 's;opacity:0;"></i>'; html += g; }
      if (p.fin) {
        html += '<div class="cf-voile"></div><div class="cf-boss"></div><div class="cf-bloc">'
          + '<div class="cf-sur">COMBAT FINAL</div><div class="cf-nomboss">L’EFFACEUR</div><div class="cf-trait"></div>'
          + '<div class="cf-fintxt">Tu vérifies tes appuis, comme avant chaque série. Vous avancez.</div>'
          + '<div class="cf-btns"><button type="button" class="cf-go" data-cf="go">Affronter l’Effaceur</button><button type="button" class="cf-tard" data-cf="tard">Plus tard</button></div></div>';
      }
      html += '</div>';
    });
    html += '<div class="cf-bande cf-haut"></div><div class="cf-bande cf-bas"></div><div class="cf-barre"><i></i></div><div class="cf-sous"></div>'
      + '<button type="button" class="cf-passer" data-cf="passer">Passer</button>';
    o.innerHTML = html;
    document.body.appendChild(o);
    var ovfAvant = document.body.style.overflow; document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { o.classList.add('cf-on'); });
    droneOn();

    var plansEl = o.querySelectorAll('.cf-plan'), sous = o.querySelector('.cf-sous'), barre = o.querySelector('.cf-barre i');
    var pi = -1, li = -1, faites = 0, minu = null, timers = [], fini = false;
    function later(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
    function montrerPlan(i) {
      pi = i; li = -1;
      for (var k = 0; k < plansEl.length; k++) plansEl[k].classList.toggle('cf-vis', k === i);
      var el = plansEl[i], p = L[i];
      var img = el.querySelector('.cf-img'); if (img) { img.className = 'cf-img'; void img.offsetWidth; img.className = 'cf-img ' + img.getAttribute('data-kb'); }
      sous.innerHTML = '';
      if (p.son) son(p.son);
      if (p.cls === 'cf-quatre') {
        var ms = el.querySelectorAll('.cf-m'), ent = el.querySelector('.cf-entete');
        later(function () { ent.classList.add('cf-vis'); }, 300);
        for (var k2 = 0; k2 < ms.length; k2++) (function (m, k3) {
          later(function () { m.classList.add('cf-vient'); son('coup'); }, 600 + k3 * 550);
          later(function () { m.classList.remove('cf-vient'); m.classList.add('cf-tombe'); }, 3400 + k3 * 220);
        })(ms[k2], k2);
        later(ligneSuivante, 4200);
        return;
      }
      if (p.fin) {
        droneOff(); son('titre');
        sous.style.display = 'none'; o.querySelector('.cf-passer').style.display = 'none';
        barre.style.width = '100%';
        return;
      }
      later(ligneSuivante, 1100);
    }
    function ligneSuivante() {
      if (fini) return;
      clearTimeout(minu);
      var p = L[pi];
      li++;
      if (li >= p.lignes.length) { montrerPlan(pi + 1); return; }
      var l = p.lignes[li];
      faites++; barre.style.width = Math.round(faites / nbLignes * 100) + '%';
      var old = sous.querySelector('.cf-ligne');
      var mettre = function () {
        sous.innerHTML = '<div class="cf-ligne">' + (l.nom ? '<div class="cf-nom" style="color:' + couleurNom(l.qui) + '">' + esc(l.nom) + '</div>' : '') + '<div class="cf-txt">' + esc(l.t) + '</div></div>';
        var n = sous.firstChild; requestAnimationFrame(function () { n.classList.add('cf-vis'); });
      };
      if (old) { old.classList.remove('cf-vis'); later(mettre, 380); } else mettre();
      minu = later(ligneSuivante, 2600 + l.t.length * 48);
    }
    function fermer(puis) {
      if (fini) return; fini = true; enCours = false;
      timers.forEach(clearTimeout); droneOff();
      o.style.opacity = '0';
      setTimeout(function () { o.remove(); document.body.style.overflow = ovfAvant; if (typeof puis === 'function') { try { puis(); } catch (e) { _e(e); } } }, 800);
    }
    o.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-cf]');
      if (b) {
        var a = b.getAttribute('data-cf');
        if (a === 'passer') { timers.forEach(clearTimeout); timers = []; montrerPlan(L.length - 1); return; }
        if (a === 'go') { fermer(function () { if (typeof opts.onAffronter === 'function') opts.onAffronter(); else if (window.awakStartFinalBoss) window.awakStartFinalBoss({ apresCine: true }); }); return; }
        if (a === 'tard') { fermer(function () { try { if (typeof renderGameTab === 'function') renderGameTab(); } catch (e) { _e(e); } if (typeof showToast === 'function') showToast('L’Effaceur t’attend dans l’onglet Jeu.', 'info', 4000); }); return; }
        return;
      }
      // un toucher : ligne suivante tout de suite
      if (pi >= 0 && !L[pi].fin && li >= 0) { timers.forEach(clearTimeout); timers = []; ligneSuivante(); }
    });
    later(function () { montrerPlan(0); }, 500);
  }

  window.AwakCineFinale = {
    jouer: jouer,
    vue: function () { try { return localStorage.getItem(VUE_KEY) === '1'; } catch (e) { return true; } },
    enCours: function () { return enCours; }
  };
})();
