// ═══ v2070 : LES 7 SCÈNES DE FIN EN CINÉMATIQUE ═══════════════════════
// Après la victoire sur l'Effaceur, les 7 scènes (Il tombe → L'aube) ne sont
// plus des pages à « Continuer » : plans plein écran avec bandes noires,
// sous-titres qui défilent seuls avec le nom de qui parle (un toucher
// accélère), barre de progression, comme « Vers l'Effaceur » (v2033).
// Jouée DANS l'overlay #awakFinale (final-boss.js), puis « Ton chemin ».
// Pistes : window._awkFinStyle = 'a' (sous-titres) | 'b' (film d'un seul
// tenant : la chute de l'Effaceur ouvre le film, titres de chapitre) |
// 'c' (dialogues avec visages) | 'avant' (pages v1504).
(function () {
  'use strict';
  var ID = 'awakCineFin';
  function _e(x) { try { if (typeof _awkE === 'function') _awkE(x); } catch (z) { } }
  function esc(t) { return String(t == null ? '' : t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function femme() { try { return (localStorage.getItem('fitproAvatarGender') || 'homme') === 'femme'; } catch (e) { return false; } }
  function partenaire() { return femme() ? 'Esen' : 'Nyra'; }
  function compagnons() {
    var COURTS = { marcus: 'Marcus', kira: 'Kira', elise: 'Élise', yuna: 'Yuna', chen: 'Chen' }, noms = [];
    try {
      var d = (typeof window.awakCompanionsLoad === 'function') ? window.awakCompanionsLoad() : null;
      var ids = window._awakFbEssaiTous ? Object.keys(COURTS) : (d && Array.isArray(d.unlocked) ? d.unlocked : []);
      ids.forEach(function (id) { if (COURTS[id]) noms.push(COURTS[id]); });
    } catch (e) { _e(e); }
    return noms;
  }
  function liste(l) { return l.length === 1 ? l[0] : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1]; }

  // ── Son (Web Audio, coupé si le son est désactivé) ──
  var ctx = null;
  function son(t) {
    try {
      if (localStorage.getItem('fitproMuted') === 'true') return;
      ctx = ctx || window._awkEchCtx || (window._awkEchCtx = new (window.AudioContext || window.webkitAudioContext)());
      if (ctx.state === 'suspended') ctx.resume();
      var C = ctx, n = C.currentTime;
      var grave = function (f0, f1, dur, vol, d) {
        var o = C.createOscillator(), g = C.createGain(); o.type = 'sine';
        o.frequency.setValueAtTime(f0, n + d); o.frequency.exponentialRampToValueAtTime(f1, n + d + dur);
        g.gain.setValueAtTime(0.0001, n + d); g.gain.exponentialRampToValueAtTime(vol, n + d + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, n + d + dur);
        o.connect(g); g.connect(C.destination); o.start(n + d); o.stop(n + d + dur + 0.05);
      };
      if (t === 'coup') { grave(80, 28, 1.6, 0.55, 0); grave(40, 22, 2.2, 0.35, 0.05); }
      else if (t === 'titre') { grave(110, 26, 2.6, 0.5, 0); }
    } catch (e) { _e(e); }
  }

  // ── Les 7 scènes. qui : 'nabdano' | 'systeme' | 'partenaire' | 'moi' | '' (récit) ──
  function scenes() {
    var P = partenaire(), e = femme() ? 'e' : '', N = compagnons();
    return [
      { img: 'fin_chute', titre: 'Il tombe', kb: 'cn-kb-zoom', flocons: true, lignes: [
        { t: "Le tourbillon d'or se tait d'un coup. Pour la première fois depuis quarante et un ans, Nabdano pose un genou à terre." },
        { t: "Sa vraie forme se défait en flocons de lumière. Ce qui reste, c'est un homme. Seulement un homme, très fatigué." }] },
      { img: 'fin_assis', titre: 'Il se rassoit', kb: 'cn-kb-monte', lignes: [
        { t: "Il se rassoit au milieu du blanc, là où il t'attendait." },
        { qui: 'nabdano', t: "« Tu as gagné. »" },
        { t: "Ce n'est pas de la résignation. C'est un constat." },
        { t: "Autour de lui, des visages apparaissent et s'effacent. Des rues. Une boulangerie. Une chanson que personne ne connaît plus." },
        { qui: 'nabdano', t: "« Regarde tout ce que j'ai perdu en tenant. Combien de temps avant que toi aussi tu sois fatigué" + e + " ? Assieds-toi. »" }] },
      { img: 'fin_main', titre: 'La main', kb: 'cn-kb-zoom2', lignes: [
        { t: "Pour la première fois, le Système n'affiche aucune commande. Aucune attaque. Rien." },
        { t: "Tu tends la main. Il la regarde sans comprendre." },
        { qui: 'nabdano', t: "« Qu'est-ce que tu fais. »" },
        { qui: 'moi', t: "« Tu n'avais pas tort d'être fatigué. Tu avais tort de croire que tu devais porter le monde seul. »" }] },
      { img: N.length ? 'fin_compagnons' : 'victoire_duo', titre: 'Ceux qui sont venus', kb: 'cn-kb-descend', lignes: [
        { t: N.length ? "Derrière toi, des pas. " + liste([P].concat(N)) + ". Tous ceux qui ont marché avec toi jusqu'ici." : "Derrière toi, des pas. " + P + ". Personne ne lui a demandé de venir." },
        { t: N.length ? "Nabdano les regarde. Longtemps. Ses mains tremblent." : "Nabdano vous regarde, tous les deux. Longtemps. Ses mains tremblent." },
        { qui: 'nabdano', t: "« …Voilà ce que je n'avais pas. »" }] },
      { img: 'fin_depart', titre: 'Parti', kb: 'cn-kb-zoom', flocons: true, lignes: [
        { t: "Il ne sourit pas. Il ne demande pas pardon. Quelque chose se défait, simplement." },
        { qui: 'nabdano', t: "« Alors… vous pouvez continuer sans moi. »" },
        { t: "Il s'efface. Pas comme le monde s'efface : plus doucement. Comme quelqu'un qu'on laisse enfin dormir." },
        { qui: 'systeme', t: "« Il est parti. Pas effacé. Parti. Ce n'est pas la même chose. »" }] },
      { img: 'fin_monde', titre: 'Le monde revient', kb: 'cn-kb-monte', couleurs: true, lignes: [
        { t: "Le blanc recule. Les couleurs reviennent sur les façades, rue après rue. Les noms reviennent sur les plaques." },
        { t: "Une boulangerie rallume sa lumière. Quelque part, quelqu'un fredonne une chanson qu'on croyait perdue." }] },
      { img: 'fin_aube', titre: 'L’aube', kb: 'cn-kb-zoom2', lignes: [
        { t: "Sur un toit, au lever du jour, vous regardez la ville respirer. " + P + " te donne un coup d'épaule." },
        { qui: 'partenaire', t: "« On a réussi. »" },
        { qui: 'systeme', t: "« Tu peux te reposer, maintenant. Ce n'est plus la même chose qu'abandonner. Tu le sais. »" }] }
    ].map(function (s) { s.lignes.forEach(function (l) { l.nom = l.qui === 'nabdano' ? 'NABDANO' : l.qui === 'systeme' ? 'LE SYSTÈME' : l.qui === 'partenaire' ? P.toUpperCase() : l.qui === 'moi' ? 'TOI' : ''; }); return s; });
  }
  var COUL = { nabdano: '#fbbf24', systeme: '#60a8f0', partenaire: '#c4b5fd', moi: '#e2e8f0' };
  // Visages (piste C)
  function visage(qui) {
    if (qui === 'nabdano') return 'images/Monstres/boss_final_assis.webp';
    if (qui === 'partenaire') return femme() ? 'images/story/esen_rit.webp' : 'images/story/nyra_sans_blague.webp';
    if (qui === 'moi') return femme() ? 'images/story/nyra_sans_blague.webp' : 'images/story/esen_rit.webp';
    return '';
  }

  var S = '#' + ID;
  var CSS = ''
    + S + '{position:absolute;inset:0;z-index:10;background:#000;color:#fff;overflow:hidden;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .9s;}'
    + S + '.cn-on{opacity:1}'
    + S + ' .cn-plan{position:absolute;inset:0;opacity:0;transition:opacity 1.5s ease;}'
    + S + ' .cn-plan.cn-vis{opacity:1}'
    + S + ' .cn-img{position:absolute;inset:-2%;background-size:cover;background-position:50% 35%;background-repeat:no-repeat;will-change:transform;}'
    + S + ' .cn-voile{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.3) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 50%,rgba(0,0,0,.85) 84%,#000 100%);}'
    // mouvements lents, liés à .cn-anim (jamais à la classe du fondu, cf. v2051)
    + '@keyframes cnZoom{from{transform:scale(1)}to{transform:scale(1.1)}}'
    + '@keyframes cnZoom2{from{transform:scale(1.1)}to{transform:scale(1)}}'
    + '@keyframes cnMonte{from{transform:scale(1.08) translateY(3%)}to{transform:scale(1.08) translateY(-3%)}}'
    + '@keyframes cnDescend{from{transform:scale(1.08) translateY(-3%)}to{transform:scale(1.08) translateY(3%)}}'
    + S + ' .cn-anim.cn-kb-zoom{animation:cnZoom 24s ease-out both}'
    + S + ' .cn-anim.cn-kb-zoom2{animation:cnZoom2 24s ease-out both}'
    + S + ' .cn-anim.cn-kb-monte{animation:cnMonte 30s ease-in-out both}'
    + S + ' .cn-anim.cn-kb-descend{animation:cnDescend 24s ease-in-out both}'
    // le monde revient : l'image part du blanc et se recolore
    + '@keyframes cnCouleurs{0%{filter:grayscale(1) brightness(1.6) contrast(.7)}100%{filter:none}}'
    + S + ' .cn-anim.cn-couleurs{animation:cnMonte 30s ease-in-out both,cnCouleurs 7s 1s ease-in-out both}'
    // bandes
    + S + ' .cn-bande{position:absolute;left:0;right:0;height:10%;background:#000;z-index:5;transition:transform 1.3s cubic-bezier(.2,.8,.2,1);}'
    + S + ' .cn-haut{top:0;transform:translateY(-100%)}' + S + ' .cn-bas{bottom:0;transform:translateY(100%)}'
    + S + '.cn-on .cn-haut,' + S + '.cn-on .cn-bas{transform:none}'
    + S + '.cn-ouvre .cn-haut{transform:translateY(-100%)}' + S + '.cn-ouvre .cn-bas{transform:translateY(100%)}'
    // sous-titres
    + S + ' .cn-sous{position:absolute;left:0;right:0;bottom:calc(10% + 18px);z-index:6;padding:0 24px;text-align:center;min-height:100px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;}'
    + S + ' .cn-nom{font-size:11px;font-weight:900;letter-spacing:3px;margin-bottom:7px}'
    + S + ' .cn-txt{max-width:440px;font-size:17px;line-height:1.5;font-weight:600;text-shadow:0 2px 12px #000,0 0 3px #000;}'
    + S + ' .cn-txt.cn-recit{font-weight:500;color:#e2e8f0;font-style:italic}'
    + S + ' .cn-ligne{opacity:0;transform:translateY(8px);transition:opacity .6s,transform .6s}'
    + S + ' .cn-ligne.cn-vis{opacity:1;transform:none}'
    + S + ' .cn-passer{position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;z-index:8;min-height:0;padding:7px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.45);color:#cbd5e1;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;}'
    + S + ' .cn-barre{position:absolute;left:0;right:0;bottom:10%;height:2px;z-index:6;background:rgba(255,255,255,.08)}'
    + S + ' .cn-barre i{display:block;height:100%;width:0;background:#fbbf24;transition:width .6s}'
    // titre de chapitre dans la bande du haut (piste B)
    + S + ' .cn-chap{position:absolute;left:0;right:0;top:calc(10% + 16px);z-index:6;text-align:center;pointer-events:none}'
    + S + ' .cn-chap .n{font-size:10px;font-weight:900;letter-spacing:4px;color:rgba(255,255,255,.55)}'
    + S + ' .cn-chap .t{font-size:13px;font-weight:900;letter-spacing:5px;text-transform:uppercase;color:#fde68a;text-shadow:0 2px 10px #000;margin-top:3px}'
    + '@keyframes cnChap{0%{opacity:0;letter-spacing:12px}15%{opacity:1;letter-spacing:5px}80%{opacity:1}100%{opacity:0}}'
    + S + ' .cn-chap.cn-joue{animation:cnChap 5.5s ease-out both}'
    // flocons de lumière
    + '@keyframes cnFlocon{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}100%{transform:translate(var(--dx),-220px);opacity:0}}'
    + S + ' .cn-flocon{position:absolute;width:4px;height:4px;border-radius:50%;background:#fde68a;box-shadow:0 0 8px #fbbf24;animation:cnFlocon linear infinite;z-index:3}'
    // piste C : dialogue avec visage
    + S + '.cn-c .cn-sous{bottom:calc(10% + 14px);min-height:120px}'
    + S + ' .cn-bulle{display:flex;align-items:center;gap:12px;max-width:440px;width:100%;text-align:left;padding:12px 14px;border-radius:14px;background:rgba(5,8,16,.72);border:1px solid rgba(255,255,255,.12)}'
    + S + ' .cn-bulle .v{flex:0 0 58px;width:58px;height:58px;border-radius:50%;background-size:cover;background-position:50% 22%;border:2px solid var(--c)}'
    + S + ' .cn-bulle .s{flex:0 0 58px;width:58px;height:58px;border-radius:12px;display:flex;align-items:center;justify-content:center;border:2px solid #60a8f0;color:#60a8f0;font-weight:900;font-size:22px;background:rgba(29,95,168,.18)}'
    + S + ' .cn-bulle .cn-txt{font-size:15.5px;text-shadow:none}'
    + S + ' .cn-bulle .cn-nom{margin-bottom:4px}'
    // la chute (piste B)
    + S + ' .cn-chute{background:radial-gradient(circle at 50% 42%,#1c1a24 0%,#030306 70%)}'
    + S + ' .cn-boss{position:absolute;left:50%;top:40%;width:min(86vw,420px);aspect-ratio:1;transform:translate(-50%,-50%);background:url(images/Monstres/boss_final_ultime.webp) 50% 50%/contain no-repeat}'
    + '@keyframes cnTremble{0%,100%{transform:translate(-50%,-50%)}10%{transform:translate(calc(-50% - 9px),calc(-50% + 4px))}20%{transform:translate(calc(-50% + 8px),calc(-50% - 5px))}30%{transform:translate(calc(-50% - 6px),-50%)}40%{transform:translate(calc(-50% + 5px),calc(-50% + 5px))}60%{transform:translate(calc(-50% + 2px),calc(-50% - 2px))}}'
    + '@keyframes cnDefait{0%{opacity:1;filter:brightness(1) blur(0)}40%{filter:brightness(2.8) blur(0)}100%{opacity:0;filter:brightness(3.2) blur(18px)}}'
    + S + ' .cn-chute.cn-anim .cn-boss{animation:cnTremble 1s ease-in-out .3s both,cnDefait 3s 1.4s ease-in both}'
    + '@keyframes cnEclat{0%{opacity:1}100%{opacity:0}}'
    + S + ' .cn-eclat{position:absolute;inset:0;background:#fff;opacity:0;z-index:4;pointer-events:none}'
    + S + ' .cn-chute.cn-anim .cn-eclat{animation:cnEclat 1.1s ease-out both}'
    + '@keyframes cnFrag{0%{opacity:0;transform:translate(0,0)}10%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}'
    + S + ' .cn-frag{position:absolute;left:50%;top:40%;width:5px;height:5px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fde68a;opacity:0}'
    + S + ' .cn-chute.cn-anim .cn-frag{animation:cnFrag 3s ease-out both}'
    + '@keyframes cnTitreL{from{opacity:0;letter-spacing:.6em;filter:blur(8px)}to{opacity:1;letter-spacing:.1em;filter:none}}'
    + S + ' .cn-chute .cn-tt{position:absolute;left:0;right:0;bottom:calc(10% + 40px);text-align:center;z-index:6;opacity:0}'
    + S + ' .cn-chute.cn-anim .cn-tt{animation:cnTitreL 1.4s 3.4s ease-out both}'
    + S + ' .cn-tt .a{font-size:11px;font-weight:900;letter-spacing:6px;color:#fbbf24}'
    + S + ' .cn-tt .b{font-size:clamp(30px,9vw,44px);font-weight:900;line-height:1.1;margin-top:8px;text-shadow:0 0 30px #fbbf24}'
    + '@media(prefers-reduced-motion:reduce){' + S + ' *{animation-duration:.01s!important;animation-delay:0s!important}}';

  var enCours = false;
  function jouer(opts) {
    opts = opts || {};
    var hote = opts.hote || document.body;
    if (document.getElementById(ID)) return;
    var sty = opts.style || window._awkFinStyle || 'b';
    enCours = true;
    if (!document.getElementById('awkCineFinCss')) { var st = document.createElement('style'); st.id = 'awkCineFinCss'; st.textContent = CSS; document.head.appendChild(st); }
    var L = scenes();
    if (sty === 'b' && opts.chute) L.unshift({ chute: true, lignes: [] });
    // préchargement
    L.forEach(function (s) { if (s.img) { var im = new Image(); im.src = 'images/story/' + s.img + '.webp'; } });
    var o = document.createElement('div');
    o.id = ID; o.className = sty === 'c' ? 'cn-c' : '';
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'La fin');
    var nbLignes = L.reduce(function (s, p) { return s + p.lignes.length; }, 0);
    var html = '';
    L.forEach(function (p, i) {
      html += '<div class="cn-plan' + (p.chute ? ' cn-chute' : '') + '" data-p="' + i + '">';
      if (p.img) html += '<div class="cn-img" data-kb="' + (p.couleurs ? 'cn-couleurs' : p.kb) + '" style="background-image:url(images/story/' + p.img + '.webp)"></div><div class="cn-voile"></div>';
      if (p.flocons && sty !== 'a') { for (var k = 0; k < 22; k++) html += '<i class="cn-flocon" style="left:' + (6 + Math.random() * 88).toFixed(1) + '%;top:' + (25 + Math.random() * 60).toFixed(1) + '%;--dx:' + Math.round(Math.random() * 60 - 30) + 'px;animation-duration:' + (5 + Math.random() * 5).toFixed(1) + 's;animation-delay:-' + (Math.random() * 8).toFixed(1) + 's;"></i>'; }
      if (p.chute) {
        html += '<div class="cn-boss"></div>';
        for (var f = 0; f < 40; f++) { var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 240; html += '<i class="cn-frag" style="--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d - 80) + 'px;animation-delay:' + (1.6 + Math.random() * 1.2).toFixed(2) + 's"></i>'; }
        html += '<div class="cn-tt"><div class="a">LE BLANC SE DÉCHIRE</div><div class="b">L’Effaceur est tombé</div></div><div class="cn-eclat"></div>';
      }
      html += '</div>';
    });
    html += '<div class="cn-bande cn-haut"></div><div class="cn-bande cn-bas"></div><div class="cn-barre"><i></i></div>'
      + (sty === 'b' ? '<div class="cn-chap"><div class="n"></div><div class="t"></div></div>' : '')
      + '<div class="cn-sous"></div>'
      + (opts.passer ? '<button type="button" class="cn-passer" data-cn="passer">Passer</button>' : '');
    o.innerHTML = html;
    hote.appendChild(o);
    requestAnimationFrame(function () { o.classList.add('cn-on'); });

    var plansEl = o.querySelectorAll('.cn-plan'), sous = o.querySelector('.cn-sous'), barre = o.querySelector('.cn-barre i'), chap = o.querySelector('.cn-chap');
    var pi = -1, li = -1, faites = 0, timers = [], fini = false, numChap = 0;
    function later(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
    function montrerPlan(i) {
      if (i >= L.length) { terminer(); return; }
      pi = i; li = -1;
      for (var k = 0; k < plansEl.length; k++) plansEl[k].classList.toggle('cn-vis', k === i);
      var el = plansEl[i], p = L[i];
      // le mouvement : relancé sur le nouveau plan, gardé sur l'ancien pendant le fondu
      var img = el.querySelector('.cn-img');
      if (img) { img.className = 'cn-img'; void img.offsetWidth; img.className = 'cn-img cn-anim ' + img.getAttribute('data-kb'); }
      if (p.chute) { el.classList.remove('cn-anim'); void el.offsetWidth; el.classList.add('cn-anim'); son('coup'); later(function () { son('titre'); }, 3400); try { if (navigator.vibrate) navigator.vibrate([120, 60, 120, 60, 400]); } catch (e) { _e(e); } later(function () { montrerPlan(i + 1); }, 7200); return; }
      sous.innerHTML = '';
      if (chap) {
        numChap++;
        chap.querySelector('.n').textContent = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][numChap - 1] || '';
        chap.querySelector('.t').textContent = p.titre;
        chap.classList.remove('cn-joue'); void chap.offsetWidth; chap.classList.add('cn-joue');
      }
      later(ligneSuivante, chap ? 1800 : 1300);
    }
    function htmlLigne(l) {
      var txt = '<div class="cn-txt' + (l.qui ? '' : ' cn-recit') + '">' + esc(l.t) + '</div>';
      var nom = l.nom ? '<div class="cn-nom" style="color:' + COUL[l.qui] + '">' + esc(l.nom) + '</div>' : '';
      if (sty === 'c' && l.qui) {
        var v = visage(l.qui);
        return '<div class="cn-ligne cn-bulle" style="--c:' + COUL[l.qui] + '">' + (v ? '<div class="v" style="background-image:url(' + v + ')"></div>' : '<div class="s">S</div>') + '<div>' + nom + txt + '</div></div>';
      }
      return '<div class="cn-ligne">' + nom + txt + '</div>';
    }
    function ligneSuivante() {
      if (fini) return;
      var p = L[pi];
      li++;
      if (li >= p.lignes.length) { montrerPlan(pi + 1); return; }
      var l = p.lignes[li];
      faites++; barre.style.width = Math.round(faites / nbLignes * 100) + '%';
      var old = sous.querySelector('.cn-ligne');
      var mettre = function () { sous.innerHTML = htmlLigne(l); var n = sous.firstChild; requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.add('cn-vis'); }); }); };
      if (old) { old.classList.remove('cn-vis'); later(mettre, 420); } else mettre();
      later(ligneSuivante, 2400 + l.t.length * 45);
    }
    function terminer(passe) {
      if (fini) return; fini = true; enCours = false;
      timers.forEach(clearTimeout);
      var sortie = function () {
        o.style.opacity = '0';
        setTimeout(function () { o.remove(); var f = passe ? (opts.onPasser || opts.apres) : opts.apres; if (typeof f === 'function') { try { f(); } catch (e) { _e(e); } } }, 900);
      };
      if (passe) { sortie(); return; }
      // fin : la dernière ligne s'efface, les bandes s'ouvrent, puis noir
      var old = sous.querySelector('.cn-ligne'); if (old) old.classList.remove('cn-vis');
      if (chap) chap.style.opacity = '0';
      o.classList.add('cn-ouvre');
      setTimeout(sortie, 1600);
    }
    o.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-cn]');
      if (b) { if (b.getAttribute('data-cn') === 'passer') terminer(true); return; }
      // un toucher : ligne suivante tout de suite
      if (pi >= 0 && !L[pi].chute && li >= 0) { timers.forEach(clearTimeout); timers = []; ligneSuivante(); }
    });
    later(function () { montrerPlan(0); }, 400);
  }

  window.AwakCineFin = { jouer: jouer, enCours: function () { return enCours; } };
})();
