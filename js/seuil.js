/* ═══════════════════════════════════════════════════════════════════
   LE SEUIL (v1447) — entrée cinématique dans une Faille
   ─────────────────────────────────────────────────────────────────────
   Écran noir, une faille de lumière cyan, une phrase. Deux temps :
     1. « Maintenir pour approcher » : appui long, la faille s'élargit.
     2. « Glisser vers le haut pour entrer » (mode complet) : on franchit.
        Relâcher avant le seuil = on recule, la faille se referme un peu.
   Mode rapide (Failles ordinaires) : l'appui long suffit pour entrer.
   « Reculer » referme sans entrer (bouton Retour du téléphone aussi).

   AwakSeuil.ouvrir({
     titre, sous,            // temps 1
     titre2, sous2,          // temps 2 (mode complet)
     complet: true|false,
     etiquette: 'SYSTÈME',
     onEntrer(), onReculer()
   })
   Mouvement réduit (préférence du téléphone) : pas d'animation continue.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var ID = 'awakSeuilOverlay';
  var CYAN = '96,168,240', CYAN_C = '147,197,253';
  var SERIF = "'Iowan Old Style','Palatino Linotype','Book Antiqua',Palatino,Georgia,serif";

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { _awkE(e); } }
  function reduit() { try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  function styles() {
    if (document.getElementById('awakSeuilCss')) return;
    var st = document.createElement('style');
    st.id = 'awakSeuilCss';
    st.textContent =
      '#' + ID + '{position:fixed;inset:0;z-index:100003;background:#000;color:#e2e8f0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Outfit,system-ui,sans-serif;opacity:0;transition:opacity .6s ease}' +
      '#' + ID + '.on{opacity:1}' +
      '#' + ID + ' canvas{position:absolute;inset:0;width:100%;height:100%}' +
      '#' + ID + ' .sl-et{position:absolute;top:max(22px,env(safe-area-inset-top));left:24px;font-size:11px;letter-spacing:4px;color:#a3b1c2}' +
      '#' + ID + ' .sl-et i{display:block;width:120px;height:1px;margin-top:9px;background:linear-gradient(90deg,rgba(' + CYAN + ',.5),transparent)}' +
      '#' + ID + ' .sl-x{position:absolute;top:max(14px,env(safe-area-inset-top));right:12px;background:none;border:none;color:#8d9cb1;font:inherit;font-size:11px;letter-spacing:3px;padding:10px 12px;cursor:pointer;min-height:44px}' +
      '#' + ID + ' .sl-t{position:absolute;left:24px;right:24px;text-align:center;transition:opacity .7s ease,transform .7s ease}' +
      '#' + ID + ' .sl-t1{bottom:25%}' +
      '#' + ID + ' .sl-t h2{margin:0;font-family:' + SERIF + ' !important;font-weight:400 !important;font-size:clamp(22px,6vw,30px);color:#e8eef5;letter-spacing:.3px;line-height:1.3}' +
      '#' + ID + ' .sl-t p{margin:12px auto 0;max-width:440px;font-family:' + SERIF + ' !important;font-size:clamp(14px,3.9vw,17px);color:#a3b1c2;line-height:1.55}' +
      '#' + ID + ' .sl-t2{top:50%;transform:translateY(-50%);opacity:0;pointer-events:none;text-align:left;left:auto;right:6%;width:min(44%,300px)}' +
      '#' + ID + '.p2 .sl-t1{opacity:0;transform:translateY(12px)}' +
      '#' + ID + '.p2 .sl-t2{opacity:1}' +
      '#' + ID + ' .sl-t2 h2{font-size:clamp(20px,5.4vw,27px);color:rgba(' + CYAN_C + ',.95)}' +
      '#' + ID + ' .sl-t2 .sl-trait{width:64px;height:1px;margin:16px 0 12px;background:rgba(' + CYAN + ',.6)}' +
      '#' + ID + ' .sl-t2 p{margin:0;text-align:left;font-size:clamp(13px,3.6vw,15px)}' +
      '#' + ID + ' .sl-hold{position:absolute;left:50%;bottom:max(13%,calc(env(safe-area-inset-bottom) + 70px));transform:translateX(-50%);text-align:center;width:240px}' +
      '#' + ID + ' .sl-hold b{display:block;font-weight:500;font-size:12px;letter-spacing:3px;color:#a3b1c2}' +
      '#' + ID + ' .sl-hold i{display:block;width:120px;height:2px;margin:12px auto 0;background:rgba(255,255,255,.12);border-radius:2px;overflow:hidden}' +
      '#' + ID + ' .sl-hold i u{display:block;height:100%;width:0;background:rgba(' + CYAN_C + ',.95);box-shadow:0 0 10px rgba(' + CYAN + ',.9)}' +
      '#' + ID + '.p2 .sl-hold{opacity:0;pointer-events:none}' +
      '#' + ID + ' .sl-glis{position:absolute;left:6%;top:16%;bottom:22%;width:120px;opacity:0;pointer-events:none;transition:opacity .6s}' +
      '#' + ID + '.p2 .sl-glis{opacity:1}' +
      '#' + ID + ' .sl-glis .sl-rail{position:absolute;left:0;top:0;bottom:0;width:1px;background:linear-gradient(transparent,rgba(' + CYAN + ',.45),transparent)}' +
      '#' + ID + ' .sl-chev{position:absolute;left:26px;width:16px;height:16px;border-left:1.5px solid rgba(' + CYAN_C + ',.7);border-top:1.5px solid rgba(' + CYAN_C + ',.7);transform:rotate(45deg);opacity:.15;animation:slChev 1.8s infinite}' +
      '#' + ID + ' .sl-glis b{position:absolute;left:14px;bottom:-46px;font-weight:500;font-size:11px;letter-spacing:3px;color:#a3b1c2;line-height:1.7;white-space:nowrap}' +
      '#' + ID + ' .sl-recul{position:absolute;left:0;right:0;text-align:center;bottom:calc(max(5%,env(safe-area-inset-bottom)) + 58px);font-size:10px;letter-spacing:3px;color:#8d9cb1;opacity:0;transition:opacity .6s}' +
      '#' + ID + '.p2 .sl-recul{opacity:1}' +
      '#' + ID + ' .sl-go{position:absolute;left:50%;bottom:max(5%,env(safe-area-inset-bottom));transform:translateX(-50%);background:none;border:1px solid rgba(' + CYAN + ',.35);color:#cfeff7;font:inherit;font-size:12px;letter-spacing:3px;padding:10px 18px;border-radius:2px;cursor:pointer;opacity:0;pointer-events:none;min-height:44px}' +
      '#' + ID + '.p2 .sl-go{opacity:.75;pointer-events:auto}' +
      '#' + ID + ' .sl-flash{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(' + CYAN_C + ',.95),rgba(' + CYAN + ',.35) 40%,#000 75%);opacity:0;pointer-events:none;transition:opacity .45s ease}' +
      '#' + ID + '.entre .sl-flash{opacity:1}' +
      '@keyframes slChev{0%{opacity:.12}40%{opacity:.85}100%{opacity:.12}}' +
      // v1813 : fond qui se rapproche, silhouette du gardien, voix du Système, sortie en fondu
      '#' + ID + ' .sl-bg{position:absolute;inset:-4%;background-size:cover;background-position:center;transform-origin:50% 40%;will-change:transform}' +
      '#' + ID + ' .sl-mon{position:absolute;left:50%;top:0;width:220px;height:220px;margin-left:-110px;margin-top:-110px;pointer-events:none;opacity:0;will-change:transform,opacity,filter}' +
      '#' + ID + ' .sl-mon > *{width:100% !important;height:100% !important}' +
      '#' + ID + ' .sl-mon .awk-mon-aura,#' + ID + ' .sl-mon .awk-mon-anneau{display:none !important}' +
      '#' + ID + ' .sl-sys{margin:14px auto 0;max-width:420px;min-height:1.6em;font-family:ui-monospace,Menlo,Consolas,monospace !important;font-size:12px !important;letter-spacing:1.5px;color:rgba(' + CYAN_C + ',.9) !important;text-transform:uppercase}' +
      '#' + ID + ' .sl-sys i{display:inline-block;width:7px;height:12px;margin-left:3px;vertical-align:-1px;background:currentColor;animation:slCur 1s steps(1) infinite}' +
      '@keyframes slCur{50%{opacity:0}}' +
      '@keyframes slSortie{0%{opacity:1}100%{opacity:0}}' +
      '@keyframes slArrive{0%{transform:scale(1.07);filter:brightness(1.8) blur(3px)}100%{transform:none;filter:none}}' +
      // v1985 : transitions d'entrée sobres (fondu, traversée, volet)
      '@keyframes slArriveDoux{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:none}}' +
      '@keyframes slArriveZoom{0%{opacity:0;transform:scale(.97)}100%{opacity:1;transform:none}}' +
      '#' + ID + ' .sl-voile{position:absolute;inset:0;background:#0b0d11;opacity:0;pointer-events:none;z-index:20}' +
      '#' + ID + ' .sl-zoom{position:absolute;inset:0;transform-origin:50% 42%}' +
      '#' + ID + ' .sl-volet{position:absolute;top:0;bottom:0;left:50%;width:0;transform:translateX(-50%);background:#0b0d11;pointer-events:none;z-index:20}' +
      '@media (prefers-reduced-motion: reduce){#' + ID + ' .sl-chev{animation:none;opacity:.5}}' +
      // v1983 : refonte (typo de l'app, anneau d'appui, panneau d'infos). Classes s-a / s-b / s-c.
      '#' + ID + '.s-n .sl-t h2{font-family:Outfit,system-ui,sans-serif !important;font-weight:800 !important;font-size:clamp(24px,7vw,32px);letter-spacing:-.3px;color:#fff;line-height:1.15}' +
      '#' + ID + '.s-n .sl-t p{font-family:Outfit,system-ui,sans-serif !important;font-size:14px;color:#a3b1c2;margin-top:8px}' +
      '#' + ID + '.s-n .sl-t p.sl-sys{font-family:Outfit,system-ui,sans-serif !important;font-size:12px !important;letter-spacing:1.5px;font-weight:700;color:rgba(' + CYAN_C + ',.95) !important}' +
      '#' + ID + '.s-n .sl-t2 h2{font-size:clamp(20px,5.6vw,26px);color:#fff}' +
      '#' + ID + '.s-n .sl-et{font-weight:700;letter-spacing:3px;color:#93c5fd}' +
      '#' + ID + '.s-n .sl-et i{background:#60a8f0;width:28px;height:2px}' +
      '#' + ID + '.s-n .sl-x{font-weight:700;letter-spacing:1px;font-size:13px;color:#cbd5e1;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:99px;padding:8px 14px;min-height:0;top:max(14px,env(safe-area-inset-top))}' +
      '#' + ID + '.s-n .sl-hold{width:260px;bottom:max(7%,calc(env(safe-area-inset-bottom) + 34px))}' +
      '#' + ID + '.s-n .sl-hold i{display:none}' +
      '#' + ID + '.s-n .sl-hold b{margin-top:10px;font-size:12px;letter-spacing:1.5px;font-weight:700;color:#cbd5e1;text-transform:uppercase}' +
      '#' + ID + ' .sl-ring{display:none;position:relative;width:76px;height:76px;margin:0 auto;border-radius:50%;background:rgba(10,12,18,.72);border:1px solid rgba(255,255,255,.14)}' +
      '#' + ID + '.s-n .sl-ring{display:block}' +
      '#' + ID + ' .sl-ring > svg{position:absolute;inset:-1px;width:78px;height:78px;transform:rotate(-90deg)}' +
      '#' + ID + ' .sl-ring .sl-ic{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff}' +
      '#' + ID + '.s-n .sl-t1{bottom:calc(max(7%,env(safe-area-inset-bottom) + 34px) + 130px)}' +
      '#' + ID + '.s-b .sl-t1{left:16px;right:16px;text-align:left;padding:16px 18px;background:rgba(11,13,17,.86);border:1px solid rgba(255,255,255,.1);border-radius:18px}' +
      '#' + ID + '.s-b .sl-t1 .sl-chips{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}' +
      '#' + ID + '.s-b .sl-t1 .sl-chips span{font-size:12px;font-weight:700;color:#e2e8f0;padding:4px 10px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}' +
      '#' + ID + '.s-b .sl-t1 > p:not(.sl-sys){display:none}' +
      '#' + ID + '.s-b .sl-t1 p.sl-sys{margin:10px 0 0;text-align:left}' +
      '#' + ID + '.s-c .sl-et i{display:none}' +
      '#' + ID + '.s-n .sl-t2{top:auto;transform:none;left:24px;right:24px;width:auto;text-align:center;bottom:calc(max(5%,env(safe-area-inset-bottom)) + 120px)}' +
      '#' + ID + '.s-n .sl-t2 .sl-trait{margin:12px auto 10px;width:28px;height:2px;background:#60a8f0}' +
      '#' + ID + '.s-n .sl-t2 p{text-align:center;font-family:Outfit,system-ui,sans-serif !important;font-size:14px;color:#a3b1c2}' +
      '#' + ID + '.s-b .sl-t2{left:16px;right:16px;text-align:left;padding:16px 18px;background:rgba(11,13,17,.86);border:1px solid rgba(255,255,255,.1);border-radius:18px}' +
      '#' + ID + '.s-b .sl-t2 .sl-trait{margin:10px 0 8px}#' + ID + '.s-b .sl-t2 p{text-align:left}' +
      '#' + ID + '.s-n .sl-go{border-radius:99px;font-weight:700;letter-spacing:1px;border-color:rgba(255,255,255,.2);color:#e2e8f0}' +
      '#' + ID + '.s-n .sl-glis b{display:none}' +
      '#' + ID + '.s-n .sl-recul{font-size:0 !important;letter-spacing:0}' +
      '#' + ID + '.s-n .sl-recul::after{content:"Glisser vers le haut pour entrer";font-size:12px;font-weight:700;letter-spacing:1.5px;color:#cbd5e1;text-transform:uppercase}';
    document.head.appendChild(st);
  }

  // v1518 : couleur de la Faille (thème) — cyan par défaut ; pas de vert (palette du jeu)
  function couleurFaille(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); if (!m) return CYAN;
    var n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0;
    if (mx !== mn) { var d = mx - mn; h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    if (mx - mn < 30 || (h > 75 && h < 165)) return CYAN;
    return r + ',' + g + ',' + b;
  }
  function eclaircir(c) { var p = c.split(',').map(Number); return p.map(function (v) { return Math.round(v + (255 - v) * 0.45); }).join(','); }

  // Tracé de la faille : ligne brisée verticale + quelques ramifications
  function trace(h) {
    var pts = [], n = 46, x = 0;
    for (var i = 0; i <= n; i++) {
      x += (Math.random() - 0.5) * 7; x *= 0.86;
      pts.push({ y: i / n, x: x + Math.sin(i * 0.55) * 4 });
    }
    var br = [];
    for (var b = 0; b < 9; b++) {
      var k = 6 + Math.floor(Math.random() * (n - 12)), dir = Math.random() < 0.5 ? -1 : 1, seg = [];
      var bx = pts[k].x, by = pts[k].y;
      for (var j = 0; j < 5 + Math.floor(Math.random() * 5); j++) { bx += dir * (6 + Math.random() * 14); by += (Math.random() - 0.35) * 0.03; seg.push({ x: bx, y: by }); }
      br.push({ k: k, seg: seg, a: 0.25 + Math.random() * 0.5 });
    }
    return { pts: pts, br: br };
  }

  function ouvrir(o) {
    o = o || {};
    var vieux = document.getElementById(ID); if (vieux) vieux.remove();
    styles();
    var complet = !!o.complet;
    var el = document.createElement('div');
    el.id = ID;
    // v1983 : piste B « Panneau d'infos » (choix de Marc-André). 'avant' = ancien rendu.
    var STY = window._awkSeuilStyle === 'avant' ? 'avant' : 'b';
    el.className = STY === 'avant' ? '' : 's-n s-' + STY;
    el.setAttribute('data-emoji-keep', '');
    var chev = '';
    for (var c = 0; c < 9; c++) chev += '<span class="sl-chev" style="top:' + (6 + c * 8.5) + '%;animation-delay:' + (-(c * 0.16)).toFixed(2) + 's"></span>';
    el.innerHTML =
      '<div class="sl-bg"></div>' +
      '<canvas></canvas>' +
      (o.monstre ? '<div class="sl-mon">' + o.monstre + '</div>' : '') +
      '<div class="sl-et">' + esc(o.etiquette || 'SYSTÈME') + '<i></i></div>' +
      '<button type="button" class="sl-x" aria-label="Fermer" onclick="AwakSeuil.reculer()">RECULER</button>' +
      '<div class="sl-t sl-t1"><h2>' + esc(o.titre || 'Une Faille s\'est ouverte.') + '</h2>' + (o.sous ? '<p>' + esc(o.sous) + '</p>' : '') + (o.sous ? '<div class="sl-chips" style="display:none">' + String(o.sous).split(' · ').map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') + (o.systeme ? '<p class="sl-sys"><span></span><i></i></p>' : '') + '</div>' +
      (complet ? '<div class="sl-t sl-t2"><h2>' + esc(o.titre2 || 'Au-delà, le silence est plus lourd.') + '</h2><div class="sl-trait"></div>' + (o.sous2 ? '<p>' + esc(o.sous2) + '</p>' : '') + '</div>' : '') +
      '<div class="sl-hold"><div class="sl-ring"><svg viewBox="0 0 78 78"><circle cx="39" cy="39" r="36" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="3"/><circle class="sl-arc" cx="39" cy="39" r="36" fill="none" stroke="#60a8f0" stroke-width="3" stroke-linecap="round" stroke-dasharray="226.2" stroke-dashoffset="226.2"/></svg><span class="sl-ic"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14l5-5 5 5"/><path d="M7 19l5-5 5 5" opacity=".45"/></svg></span></div><b>' + (STY === 'avant' ? 'MAINTENIR POUR APPROCHER' : 'Maintenir pour approcher') + '</b><i><u></u></i></div>' +
      (complet ? '<div class="sl-glis"><span class="sl-rail"></span>' + chev + '<b>GLISSER<br>POUR ENTRER</b></div><div class="sl-recul">RELÂCHER POUR RECULER</div>'
        + '<button type="button" class="sl-go">ENTRER</button>' : '') +
      '<div class="sl-flash"></div>';
    document.body.appendChild(el);
    if (STY === 'b') { var chp = el.querySelector('.sl-chips'); if (chp) chp.style.display = ''; }
    requestAnimationFrame(function () { el.classList.add('on'); });
    vib([30]);
    // v1813 : la voix du Système s'écrit lettre par lettre
    (function () {
      var sp = el.querySelector('.sl-sys span'); if (!sp || !o.systeme) return;
      var txt = String(o.systeme), i = 0;
      if (reduit()) { sp.textContent = txt; return; }
      setTimeout(function tape() { if (!el.isConnected) return; sp.textContent = txt.slice(0, ++i); if (i < txt.length) setTimeout(tape, 34 + (/[.,]/.test(txt[i - 1]) ? 180 : 0)); }, 650);
    })();

    var cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0;
    function taille() { W = el.clientWidth; H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    taille(); window.addEventListener('resize', taille);
    // v1518 : LE SEUIL refait — ville au loin, brume, faille à plusieurs couches de
    // lumière, monde intérieur qui tourbillonne, éclairs, débris aspirés, onde de choc, reflet au sol.
    var COL = couleurFaille(o.couleur), COLC = eclaircir(COL);
    // v1519 : image de fond (images/seuil_fond.webp) — si elle charge, elle remplace le ciel
    // et la ville dessinés ; la faille, ses éclairs et ses débris restent dessinés par-dessus.
    var fondOk = false;
    (function () { var im = new Image(); im.onload = function () { fondOk = true; var bgd = el.querySelector('.sl-bg'); if (bgd) bgd.style.backgroundImage = 'url(images/seuil_fond.webp)'; else { el.style.backgroundImage = 'url(images/seuil_fond.webp)'; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; } }; im.src = 'images/seuil_fond.webp'; })();
    try { el.querySelector('.sl-flash').style.background = 'radial-gradient(ellipse at 50% 50%,rgba(255,255,255,.95),rgba(' + COLC + ',.6) 30%,rgba(' + COL + ',.3) 50%,#000 78%)'; } catch (e) { _awkE(e); }
    var T = trace(H), parts = [], debris = [], eclairs = [], ondes = [], ville = [];
    for (var p = 0; p < 90; p++) parts.push({ x: (Math.random() - 0.5) * 2, y: Math.random(), v: 0.0004 + Math.random() * 0.0012, r: Math.random() * 1.4 + 0.2, a: Math.random() });
    for (var d = 0; d < 26; d++) debris.push(nouveauDebris(true));
    (function () { var x = -10; while (x < 1400) { var w = 16 + Math.random() * 50, h = 0.025 + Math.random() * 0.075 * (Math.random() < 0.2 ? 1.9 : 1); ville.push({ x: x, w: w, h: h, f: Math.random(), c1: Math.random(), c2: Math.random() }); x += w + Math.random() * 10; } })();
    function nouveauDebris(init) { return { a: Math.random() * Math.PI * 2, r: init ? 0.2 + Math.random() * 0.9 : 0.85 + Math.random() * 0.3, s: 2 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.08, v: 0.0012 + Math.random() * 0.002, al: 0.3 + Math.random() * 0.5 }; }
    var st = { ouv: 0.08, cible: 0.08, phase: 1, appui: 0, appuiDebut: 0, glisse: 0, fini: false, t0: performance.now(), p2: 0, prochainEclair: 0, choc: 0 };
    var calme = reduit();
    var sobre = STY === 'c';                 // piste C : ni éclairs, ni débris, ni ondes
    if (STY === 'a' || STY === 'b') { st.ouv = st.cible = 0.2; }   // la faille est déjà entrouverte
    function onde(force) { ondes.push({ t: performance.now(), f: force || 1 }); st.choc = Math.max(st.choc, 0.6 * (force || 1)); }
    api._onde = onde;

    function bordsX(q, o2, larg, cote) { var env = Math.sin(q.y * Math.PI); return q.x * (0.6 + o2) + cote * larg * env * 0.5; }
    function cheminFaille(cx, top, hh, o2, larg, k) {
      ctx.beginPath();
      T.pts.forEach(function (q, i) { var x = cx + bordsX(q, o2, larg, -k), y = top + q.y * hh; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      for (var j = T.pts.length - 1; j >= 0; j--) { var q2 = T.pts[j]; ctx.lineTo(cx + bordsX(q2, o2, larg, k), top + q2.y * hh); }
      ctx.closePath();
    }

    function dessin(now) {
      if (st.fini && !el.isConnected) return;
      var t = (now - st.t0) / 1000;
      st.ouv += (st.cible - st.ouv) * 0.08;
      st.p2 += ((st.phase === 2 ? 1 : 0) - st.p2) * 0.06;
      st.choc *= 0.9;
      var o2 = st.ouv, puls = calme ? 1 : 0.85 + Math.sin(t * 2.1) * 0.15;
      var _nv = STY !== 'avant', cx = W * (0.5 - (_nv ? 0 : 0.09) * st.p2), top = H * (0.13 + 0.02 * st.p2), bas = H * (0.6 + (_nv ? 0.04 : 0.24) * st.p2), hh = bas - top, cy = top + hh / 2;
      var larg = Math.max(0, o2 - 0.12) * Math.min(110, W * 0.26);
      // tremblement (appui, onde de choc)
      var tr = calme ? 0 : (st.appui * 1.6 + st.choc * 7);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (tr > 0.05) ctx.translate((Math.random() - 0.5) * tr, (Math.random() - 0.5) * tr);

      // 1. ciel : nuit profonde teintée par la faille
      var ciel = ctx.createLinearGradient(0, 0, 0, H);
      ciel.addColorStop(0, '#010104'); ciel.addColorStop(0.7, 'rgba(' + COL + ',' + (0.02 + o2 * 0.035) + ')'); ciel.addColorStop(1, '#020308');
      if (!fondOk) { ctx.fillStyle = ciel; ctx.fillRect(-20, -20, W + 40, H + 40); }
      else { ctx.fillStyle = 'rgba(0,0,0,' + (0.45 - o2 * 0.2) + ')'; ctx.fillRect(-20, -20, W + 40, H + 40); }   // l'image s'éclaire quand la faille s'ouvre
      var halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(80, H * 0.55 * (0.45 + o2)));
      halo.addColorStop(0, 'rgba(' + COL + ',' + (0.12 + o2 * 0.22) * puls + ')');
      halo.addColorStop(0.5, 'rgba(' + COL + ',' + (0.03 + o2 * 0.05) + ')');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo; ctx.fillRect(-20, -20, W + 40, H + 40);

      // 2. ville au loin + brume
      var sol = H * 0.86;
      if (!fondOk) ville.forEach(function (b) {
        var bx = b.x * (W / 1000) - 20, bh = b.h * H, d = Math.abs(bx + b.w / 2 - cx) / W;
        // v1520 : ville intacte (toits droits, parfois une antenne)
        var bw = b.w * (W / 1000) + 1;
        ctx.fillStyle = 'rgba(5,7,12,' + (0.95 - d * 0.15) + ')';
        ctx.fillRect(bx, sol - bh, bw, bh);
        if (b.c1 > 0.8) ctx.fillRect(bx + bw * 0.5 - 1, sol - bh - 10, 2, 10);
        if (b.c2 > 0.55) { ctx.fillStyle = 'rgba(253,230,138,' + (0.05 + 0.05 * Math.sin(t * 0.7 + b.x)) + ')'; ctx.fillRect(bx + bw * 0.3, sol - bh * 0.7, 2, 2); ctx.fillRect(bx + bw * 0.6, sol - bh * 0.45, 2, 2); }
        // bord éclairé par la faille
        ctx.fillStyle = 'rgba(' + COL + ',' + Math.max(0, (0.22 - d * 0.5) * (0.3 + o2)) + ')';
        ctx.fillRect(bx + (bx < cx ? b.w * (W / 1000) - 1.5 : 0), sol - bh, 1.5, bh);
        if (b.f > 0.7) { ctx.fillStyle = 'rgba(' + COLC + ',' + (0.08 + 0.1 * Math.sin(t * 1.3 + b.x)) + ')'; ctx.fillRect(bx + 4, sol - bh + 6, 2, 2); }
      });
      var brume = ctx.createLinearGradient(0, sol - H * 0.12, 0, H);
      brume.addColorStop(0, 'rgba(' + COL + ',0)'); brume.addColorStop(0.5, 'rgba(' + COL + ',' + (0.05 + o2 * 0.07) + ')'); brume.addColorStop(1, 'rgba(1,2,6,0.95)');
      if (!fondOk) { ctx.fillStyle = brume; ctx.fillRect(-20, sol - H * 0.12, W + 40, H); }
      // reflet de la faille au sol
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var refl = ctx.createRadialGradient(cx, sol + 6, 2, cx, sol + 6, W * 0.5);
      refl.addColorStop(0, 'rgba(' + COLC + ',' + (0.12 + o2 * 0.25) * puls + ')'); refl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = refl; ctx.beginPath(); ctx.ellipse(cx, sol + 6, W * 0.5, 18 + o2 * 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 3. ondes de choc
      ondes = ondes.filter(function (w) { return now - w.t < 1400; });
      if (!sobre) ondes.forEach(function (w) {
        var k = (now - w.t) / 1400, R = 20 + k * Math.max(W, H) * 0.8 * w.f;
        ctx.strokeStyle = 'rgba(' + COLC + ',' + (0.5 * (1 - k)) + ')'; ctx.lineWidth = 2 + 10 * (1 - k);
        ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.92, 0, 0, Math.PI * 2); ctx.stroke();
      });

      // 4. monde intérieur (dans l'ouverture) : nébuleuse qui tourne + étoiles
      if (larg > 1.5) {
        ctx.save();
        cheminFaille(cx, top, hh, o2, larg, 0.46); ctx.clip();
        var coeur = ctx.createRadialGradient(cx, cy, 2, cx, cy, hh * 0.55);
        coeur.addColorStop(0, 'rgba(255,255,255,' + (0.55 + o2 * 0.4) + ')');
        coeur.addColorStop(0.25, 'rgba(' + COLC + ',0.85)');
        coeur.addColorStop(0.7, 'rgba(' + COL + ',0.45)');
        coeur.addColorStop(1, 'rgba(2,4,12,0.95)');
        ctx.fillStyle = coeur; ctx.fillRect(cx - larg * 2, top, larg * 4, hh);
        ctx.globalCompositeOperation = 'lighter';
        for (var s = 0; s < 7; s++) {
          var ang = t * (0.5 + s * 0.13) * (s % 2 ? 1 : -1) + s;
          ctx.strokeStyle = 'rgba(' + COLC + ',' + (0.12 + 0.06 * s / 7) + ')'; ctx.lineWidth = 2 + s;
          ctx.beginPath(); ctx.ellipse(cx, cy, larg * (0.3 + s * 0.16), hh * (0.06 + s * 0.05), ang, 0, Math.PI * 1.3); ctx.stroke();
        }
        for (var e = 0; e < 18; e++) { var ey = top + ((e * 0.137 + t * 0.05) % 1) * hh; ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.5 * Math.abs(Math.sin(t * 3 + e))) + ')'; ctx.fillRect(cx + Math.sin(e * 7.3) * larg * 0.3, ey, 1.4, 1.4); }
        ctx.restore();
      }

      // 5. lèvres de la faille : 3 couches de lumière (halo large, lueur, âme blanche)
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
      function levre(sign, lw, alpha, blur, couleur) {
        ctx.shadowColor = 'rgba(' + COL + ',1)'; ctx.shadowBlur = blur;
        ctx.strokeStyle = 'rgba(' + couleur + ',' + alpha + ')'; ctx.lineWidth = lw;
        ctx.beginPath();
        T.pts.forEach(function (q, i) { var x = cx + bordsX(q, o2, larg, sign), y = top + q.y * hh; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.stroke();
      }
      [-1, 1].forEach(function (sg) {
        if (!sobre) levre(sg, 10 + o2 * 14, 0.10 * puls, 40 + o2 * 30, COL);
        levre(sg, 3 + o2 * 3, 0.55 * puls, 18 + o2 * 20, COLC);
        levre(sg, 1.2, 0.95, 6, '240,253,255');
      });
      if (o2 < 0.3) levre(0, 1.4, 0.9 * puls, 10, '255,255,255');
      // ramifications
      ctx.shadowBlur = 8;
      T.br.forEach(function (b) {
        var q = T.pts[b.k], sx = cx + q.x * (0.6 + o2), sy = top + q.y * hh;
        ctx.strokeStyle = 'rgba(' + COLC + ',' + (b.a * (0.3 + o2) * puls) + ')'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        var droite = b.seg.length && b.seg[b.seg.length - 1].x > q.x, kx = (0.4 + o2) * (droite ? 1 - 0.75 * st.p2 : 1);
        b.seg.forEach(function (s2) { ctx.lineTo(sx + (s2.x - q.x) * kx, top + s2.y * hh); });
        ctx.stroke();
      });
      // 6. éclairs qui crépitent depuis les bords (plus fréquents quand on approche)
      if (!calme && !sobre && now > st.prochainEclair) {
        st.prochainEclair = now + 260 + Math.random() * (900 - (st.appui + o2) * 500);
        var qk = T.pts[3 + Math.floor(Math.random() * (T.pts.length - 6))], dir = Math.random() < 0.5 ? -1 : 1, pts2 = [], ex = 0, ey2 = 0;
        for (var z = 0; z < 7; z++) { ex += dir * (10 + Math.random() * 22) * (0.6 + o2); ey2 += (Math.random() - 0.5) * 26; pts2.push([ex, ey2]); }
        eclairs.push({ x: qk.x, y: qk.y, side: dir, pts: pts2, t: now });
      }
      eclairs = eclairs.filter(function (z2) { return now - z2.t < 220; });
      eclairs.forEach(function (z2) {
        var ox = cx + bordsX({ x: z2.x, y: z2.y }, o2, larg, z2.side), oy = top + z2.y * hh;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - (now - z2.t) / 220)) + ')'; ctx.lineWidth = 1.3; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.moveTo(ox, oy); z2.pts.forEach(function (pp) { ctx.lineTo(ox + pp[0], oy + pp[1]); }); ctx.stroke();
      });
      ctx.restore();

      // 7. débris aspirés vers la faille + particules qui montent
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (!sobre) debris.forEach(function (db, i) {
        if (!calme) { db.r -= db.v * (1 + o2 * 2 + st.appui * 2); db.rot += db.vr; db.a += 0.004; }
        if (db.r < 0.04) { debris[i] = nouveauDebris(false); return; }
        var R = db.r * Math.max(W, H) * 0.6, x = cx + Math.cos(db.a) * R, y = cy + Math.sin(db.a) * R * 0.8;
        ctx.save(); ctx.translate(x, y); ctx.rotate(db.rot);
        ctx.fillStyle = 'rgba(' + COLC + ',' + (db.al * (1 - db.r * 0.6) * (0.4 + o2)) + ')';
        ctx.beginPath(); ctx.moveTo(-db.s, 0); ctx.lineTo(0, -db.s * 0.6); ctx.lineTo(db.s * 0.8, db.s * 0.3); ctx.closePath(); ctx.fill();
        ctx.restore();
      });
      parts.forEach(function (pt) {
        if (!calme) { pt.y -= pt.v * (1 + o2 * 2); if (pt.y < 0) { pt.y = 1; pt.x = (Math.random() - 0.5) * 2; } }
        var px = cx + pt.x * (60 + o2 * 160), py = top + pt.y * hh;
        ctx.fillStyle = 'rgba(' + COLC + ',' + (0.15 + pt.a * 0.5) * (0.5 + o2) + ')';
        ctx.beginPath(); ctx.arc(px, py, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      // vignette
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)');
      ctx.fillStyle = vg; ctx.fillRect(-20, -20, W + 40, H + 40);
      ctx.restore();

      // v1813 : on avance — le fond se rapproche, le gardien sort de l'ombre, le cœur bat
      if (!calme) {
        var bg = el.querySelector('.sl-bg');
        if (bg) bg.style.transform = 'scale(' + (1 + Math.min(1, o2) * 0.14 + st.p2 * 0.04).toFixed(4) + ')';
      }
      var mon = el.querySelector('.sl-mon');
      if (mon) {
        var rv = Math.max(0, Math.min(1, (o2 - 0.09) / 0.36));          // 0 → 1 pendant l'approche
        mon.style.top = cy + 'px';
        mon.style.left = cx + 'px';
        mon.style.opacity = (rv * 0.95 * (1 - st.p2 * 0.75)).toFixed(3);   // 2e temps : il s'efface derrière le texte
        mon.style.transform = 'scale(' + (0.55 + rv * 0.5 + (calme ? 0 : Math.sin(t * 1.6) * 0.015)).toFixed(3) + ')';
        // ombre d'abord, puis il s'éclaire un peu (contour de la couleur de la faille)
        mon.style.filter = 'brightness(' + (0.04 + rv * rv * 0.75).toFixed(3) + ') drop-shadow(0 0 ' + Math.round(6 + rv * 18) + 'px rgba(' + COL + ',' + (0.35 + rv * 0.5).toFixed(2) + '))';
      }
      if (st.phase === 1 && st.appuiDebut && !calme && now > (st.prochainBat || 0)) {
        vib([22]);
        st.prochainBat = now + 640 - st.appui * 440;                      // le battement accélère
      }

      // jauge d'appui
      if (st.phase === 1 && st.appuiDebut) {
        st.appui = Math.min(1, (now - st.appuiDebut) / 1700);
        st.cible = ((STY === 'a' || STY === 'b') ? 0.2 : 0.08) + st.appui * ((STY === 'a' || STY === 'b') ? 0.4 : 0.45);
        var u = el.querySelector('.sl-hold u'); if (u) u.style.width = (st.appui * 100) + '%';
        var arc = el.querySelector('.sl-arc'); if (arc) arc.setAttribute('stroke-dashoffset', (226.2 * (1 - st.appui)).toFixed(1));
        if (st.appui >= 1) passer2();
      } else st.appui *= 0.85;
      if (el.isConnected) requestAnimationFrame(dessin);
    }
    requestAnimationFrame(dessin);

    function finir(entrer) {
      if (st.fini) return; st.fini = true;
      window.removeEventListener('resize', taille);
      // v1985 : piste B « Traversée » (choix de Marc-André) ; 'avant' = ancien flash blanc.
      var ENT = window._awkEntreeStyle || 'portes';
      if (entrer && ENT !== 'avant') { entreeSobre(ENT); return; }
      if (entrer) {
        vib([60, 40, 120]);
        st.cible = 1.2; onde(1.5);
        el.classList.add('entre');
        setTimeout(function () {
          el.remove();
          try { if (o.onEntrer) o.onEntrer(); } catch (e) { _awkE(e); }
          // v1813 : éclair qui se dissipe sur l'écran suivant (plus de coupure sèche)
          try {
            if (!calme) {
              var f = document.createElement('div');
              f.setAttribute('aria-hidden', 'true');
              f.style.cssText = 'position:fixed;inset:0;z-index:100004;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,#fff 0%,rgba(' + COLC + ',.85) 35%,rgba(' + COL + ',.5) 65%,#000 100%);animation:slSortie .7s ease-out .05s forwards';
              document.body.appendChild(f);
              setTimeout(function () { f.remove(); }, 900);
              setTimeout(function () { var m = document.getElementById('awakRiftCombatModal'); var c = m && m.firstElementChild; if (c) c.style.animation = 'slArrive .6s ease-out'; }, 60);
            }
          } catch (e) { _awkE(e); }
        }, 520);
      } else {
        el.classList.remove('on');
        setTimeout(function () { el.remove(); try { if (o.onReculer) o.onReculer(); } catch (e) { _awkE(e); } }, 450);
      }
    }
    // v1985 : entrée sans flash blanc ni onde de choc.
    //  a : la faille s'élargit, fondu au noir, l'écran suivant monte doucement
    //  b : traversée — on avance dans la faille (zoom), elle remplit l'écran, puis fondu
    //  c : volet — une bande sombre s'ouvre depuis la faille et couvre l'écran, puis s'écarte
    function entreeSobre(ENT) {
      vib([40, 30, 60]);
      if (ENT === 'portes') { entreeRiche(ENT); return; }
      var cov = function (anim, ms) {
        var f = document.createElement('div');
        f.setAttribute('aria-hidden', 'true');
        f.style.cssText = 'position:fixed;inset:0;z-index:100004;pointer-events:none;background:#0b0d11;clip-path:inset(0 0 0 0);';
        document.body.appendChild(f);
        requestAnimationFrame(function () { requestAnimationFrame(function () { anim(f); }); });
        setTimeout(function () { f.remove(); }, ms + 80);
      };
      var arrivee = function (nom, ms) { setTimeout(function () { var m = document.getElementById('awakRiftCombatModal'); var c = m && m.firstElementChild; if (c) c.style.animation = nom + ' ' + ms + 'ms cubic-bezier(.2,.7,.2,1) both'; }, 40); };
      var dur = ENT === 'b' ? 700 : 460;
      if (ENT === 'a') {
        st.cible = 1.0;
        var v = document.createElement('div'); v.className = 'sl-voile'; el.appendChild(v);
        v.style.transition = 'opacity 420ms ease-in'; requestAnimationFrame(function () { v.style.opacity = '1'; });
      } else if (ENT === 'b') {
        st.cible = 3.2;
        var z = [el.querySelector('.sl-bg'), cv, el.querySelector('.sl-mon')];
        z.forEach(function (n) { if (n) { n.style.transition = 'transform 700ms cubic-bezier(.55,0,.75,.2)'; n.style.transformOrigin = '50% 42%'; } });
        el.querySelectorAll('.sl-t,.sl-hold,.sl-glis,.sl-recul,.sl-go,.sl-et,.sl-x').forEach(function (n) { n.style.transition = 'opacity 250ms'; n.style.opacity = '0'; });
        requestAnimationFrame(function () { z.forEach(function (n) { if (n) n.style.transform = 'scale(1.9)'; }); });
        var v2 = document.createElement('div'); v2.className = 'sl-voile'; el.appendChild(v2);
        v2.style.background = 'radial-gradient(ellipse at 50% 42%,rgba(' + COL + ',.55),#0b0d11 70%)';
        v2.style.transition = 'opacity 300ms ease-in 400ms'; requestAnimationFrame(function () { v2.style.opacity = '1'; });
      } else {
        st.cible = 0.9;
        var vo = document.createElement('div'); vo.className = 'sl-volet'; el.appendChild(vo);
        vo.style.boxShadow = '-1px 0 0 rgba(' + COLC + ',.7),1px 0 0 rgba(' + COLC + ',.7)';
        vo.style.transition = 'width 460ms cubic-bezier(.7,0,.3,1)'; requestAnimationFrame(function () { vo.style.width = '100%'; });
      }
      setTimeout(function () {
        el.remove();
        try { if (o.onEntrer) o.onEntrer(); } catch (e) { _awkE(e); }
        if (calme) return;
        if (ENT === 'c') {
          cov(function (f) { f.style.transition = 'clip-path 480ms cubic-bezier(.7,0,.3,1)'; f.style.clipPath = 'inset(0 50% 0 50%)'; }, 480);
          arrivee('slArriveZoom', 520);
        } else {
          cov(function (f) { f.style.transition = 'opacity 420ms ease-out'; f.style.opacity = '0'; }, 420);
          arrivee(ENT === 'b' ? 'slArriveZoom' : 'slArriveDoux', 480);
        }
      }, dur);
    }
    // v1987 : « Portes » (choix de Marc-André). Le combat s'ouvre SOUS le Seuil, la faille déchire l'écran
    // le long de son tracé et les deux moitiés s'écartent. _awkEntreeStyle='b' = Traversée (v1985), 'avant' = flash.
    function entreeRiche(ENT) {
      var tex = el.querySelectorAll('.sl-t,.sl-hold,.sl-glis,.sl-recul,.sl-go,.sl-et,.sl-x');
      tex.forEach(function (n) { n.style.transition = 'opacity 200ms'; n.style.opacity = '0'; });
      var cx = W / 2, top = H * (0.13 + 0.02 * st.p2), bas = H * (0.6 + 0.04 * st.p2), hh = bas - top, cy = top + hh / 2;
      var combat = function (from) {
        try { if (o.onEntrer) o.onEntrer(); } catch (e) { _awkE(e); }
        var m = document.getElementById('awakRiftCombatModal') || document.querySelector('.modal.active:last-of-type');
        var c = m && m.firstElementChild;
        if (c && !calme) { c.style.transformOrigin = '50% ' + Math.round(cy) + 'px'; c.style.transform = from; }
        return c;
      };
      var poser = function (c, ms) { if (!c) return; c.style.transition = 'transform ' + ms + 'ms cubic-bezier(.2,.7,.2,1)'; requestAnimationFrame(function () { c.style.transform = 'none'; }); setTimeout(function () { c.style.transition = ''; c.style.transform = ''; c.style.transformOrigin = ''; }, ms + 60); };
      if (calme) { el.remove(); combat(''); return; }
      if (ENT === 'portes') {
        st.cible = 0.9;
        setTimeout(function () {
          // ligne de déchirure = le tracé de la faille, prolongé jusqu'en haut et en bas
          var pts = T.pts.map(function (q) { return [cx + q.x * (0.6 + st.ouv), top + q.y * hh]; });
          var g = ['0 0', pts[0][0].toFixed(1) + 'px 0'].concat(pts.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }), [pts[pts.length - 1][0].toFixed(1) + 'px 100%', '0 100%']);
          var d = ['100% 0', pts[0][0].toFixed(1) + 'px 0'].concat(pts.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }), [pts[pts.length - 1][0].toFixed(1) + 'px 100%', '100% 100%']);
          var cl = el.cloneNode(true);
          try { var c2 = cl.querySelector('canvas'); c2.getContext('2d').drawImage(cv, 0, 0); } catch (e) { _awkE(e); }
          el.parentNode.appendChild(cl);
          el.style.clipPath = 'polygon(' + g.join(',') + ')';
          cl.style.clipPath = 'polygon(' + d.join(',') + ')';
          var c = combat('scale(1.08)');
          [el, cl].forEach(function (n) { n.style.transition = 'transform 720ms cubic-bezier(.65,0,.25,1), filter 720ms'; });
          vib([30, 20, 70]);
          requestAnimationFrame(function () { requestAnimationFrame(function () {
            el.style.transform = 'translateX(-102%)';
            cl.style.transform = 'translateX(102%)';
            el.style.filter = cl.style.filter = 'brightness(.55)';
          }); });
          poser(c, 760);
          setTimeout(function () { el.remove(); cl.remove(); }, 760);
        }, 260);
      }
    }
    function passer2() {
      st.appuiDebut = 0;
      if (!complet) { st.cible = 1; finir(true); return; }
      st.phase = 2; st.cible = 0.62; el.classList.add('p2'); vib([40, 30, 40]); onde(1);
    }

    // ── Gestes ──
    var y0 = null;
    el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.sl-x') || e.target.closest('.sl-go')) return;
      if (st.phase === 1) { st.appuiDebut = performance.now(); }
      else { y0 = e.clientY; }
    });
    function lacher() {
      if (st.phase === 1 && st.appuiDebut) {
        st.appuiDebut = 0; st.cible = (STY === 'a' || STY === 'b') ? 0.2 : 0.08;
        var u = el.querySelector('.sl-hold u'); if (u) u.style.width = '0';
        var arc = el.querySelector('.sl-arc'); if (arc) arc.setAttribute('stroke-dashoffset', '226.2');
      }
      if (st.phase === 2 && y0 !== null) { y0 = null; if (!st.fini) st.cible = 0.62; }
    }
    el.addEventListener('pointerup', lacher);
    el.addEventListener('pointercancel', lacher);
    el.addEventListener('pointerleave', lacher);
    el.addEventListener('pointermove', function (e) {
      if (st.phase !== 2 || y0 === null || st.fini) return;
      var d = Math.max(0, y0 - e.clientY), seuil = Math.min(170, H * 0.22);
      st.cible = 0.62 + Math.min(1, d / seuil) * 0.38;
      if (d >= seuil) finir(true);
    });
    var go = el.querySelector('.sl-go'); if (go) go.onclick = function () { finir(true); };   // sans geste (accessibilité)
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') finir(false); });
    api._fin = finir;
    api._passer = passer2;
    return el;
  }

  var api = {
    ouvrir: ouvrir,
    reculer: function () { if (api._fin) api._fin(false); },
    // tests / outils : franchir sans geste
    _entrer: function () { if (api._passer) { var el = document.getElementById(ID); if (el && !el.classList.contains('p2')) api._passer(); } if (api._fin) api._fin(true); },
    ouvert: function () { return !!document.getElementById(ID); }
  };
  window.AwakSeuil = api;
})();
