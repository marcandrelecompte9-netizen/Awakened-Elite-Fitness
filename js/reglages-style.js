/* ============================================================
   v2046 : HABILLAGE DE L'ONGLET RÉGLAGES
   Les accordéons d'index.html ne changent pas (ids, onclick,
   contenu) : ce fichier ajoute seulement, à chaque ouverture de
   l'onglet, une pastille (ou une photo) devant chaque titre, une
   carte du profil en haut et des intertitres de groupe.
   Piste B « pastilles + profil » choisie (v2047, après la A) ; window._awkRegStyle = 'a' | 'c' | 'avant' = autres rendus.
   ============================================================ */
(function () {
  'use strict';

  // Icône haut-parleur (absente d'AwakIcon)
  var SVG_SON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';

  // Ordre = priorité de reconnaissance du titre
  var SECTIONS = [
    { k: 'limit',   re: /limitation/i,          ic: 'bouclier', col: '#6366f1', ph: 'images/accueil/douleur.webp',  pos: '50% 30%' },
    { k: 'eveil',   re: /[ée]veil/i,            ic: 'arbre',    col: '#d99a2b', ph: 'images/progres/arbre.webp',    pos: '50% 40%' },
    { k: 'jeu',     re: /jeu|progression/i,     ic: 'manette',  col: '#8b5cf6', ph: 'images/faille_ouverte.webp',   pos: '50% 45%' },
    { k: 'entr',    re: /entra[iî]nement/i,     ic: 'halter',   col: '#3b82d6', ph: 'images/salle/machines.webp',   pos: '55% 40%' },
    { k: 'sante',   re: /montre|sant[ée]/i,     ic: 'coeur',    col: '#e0525c', ph: 'images/progres/analyse.webp',  pos: '50% 40%' },
    { k: 'audio',   re: /audio|notif/i,         ic: '_son',     col: '#e07b39', ph: 'images/accueil/reveil.webp',   pos: '55% 35%' },
    { k: 'compte',  re: /compte|donn[ée]es/i,   ic: 'personne', col: '#64748b', ph: 'images/banner_v4.webp',        pos: '50% 25%' },
    { k: 'apropos', re: /propos/i,              ic: 'info',     col: '#475569', ph: 'images/progres/corps.webp',    pos: '70% 30%' }
  ];
  var DEFAUT = { k: 'autre', ic: 'reglages', col: '#475569', ph: 'images/progres/bandeau.webp', pos: '50% 50%' };

  var GROUPES = [
    { avant: 'jeu',   t: 'Jeu et entraînement' },
    { avant: 'sante', t: 'Corps et santé' },
    { avant: 'audio', t: 'Application' }
  ];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function icone(nom, px) {
    if (nom === '_son') return SVG_SON;
    try { return window.AwakIcon ? window.AwakIcon.get(nom, px || 20, 'currentColor', 1.9) : ''; } catch (e) { return ''; }
  }
  function titreDe(sec) {
    var t = sec.querySelector(':scope > .accordion-header .accordion-title > span:first-child') || sec.querySelector(':scope > .accordion-header .accordion-title');
    return t ? t.textContent : '';
  }
  function infoDe(sec) {
    var t = titreDe(sec);
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].re.test(t)) return SECTIONS[i];
    return DEFAUT;
  }

  function css() {
    if (document.getElementById('awkRegCss')) return;
    var s = document.createElement('style');
    s.id = 'awkRegCss';
    s.textContent = [
      // ── commun (a, b, c)
      'body.awk-reg #settingsTab .accordion-header{display:flex !important;align-items:center !important;gap:13px !important;}',
      'body.awk-reg #settingsTab .accordion-title{flex:1;min-width:0;}',
      'body.awk-reg #settingsTab .accordion-title > span:last-child{color:#8f9cb0 !important;font-weight:500 !important;}',
      'body.awk-reg #settingsTab .accordion-icon{flex-shrink:0;}',
      '.awk-rg-ic{flex-shrink:0;display:flex;align-items:center;justify-content:center;}',
      // textes du contenu : une seule taille (les <p> étaient plus gros que les <div>)
      'body.awk-reg #settingsTab .settings-sub-desc{font-size:13px !important;line-height:1.45 !important;color:#94a3b8 !important;}',
      'body.awk-reg #settingsTab .settings-sub-title{font-size:15px !important;margin-bottom:4px;}',
      'body.awk-reg #settingsTab .accordion-content{padding-left:16px !important;padding-right:16px !important;}',
      '.awk-rg-grp{font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:#7c8aa0;margin:20px 4px 8px;}',
      '.awk-rg-grp.premier{margin-top:6px;}',
      // carte profil
      '#awkRegProfil{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;background:#12161c;border:1px solid rgba(255,255,255,0.06);margin:0 0 4px;position:relative;overflow:hidden;}',
      '#awkRegProfil .pv{flex-shrink:0;width:54px;height:54px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#0b0e13;}',
      '#awkRegProfil .pv > span{width:54px !important;height:54px !important;border:none !important;}',
      '#awkRegProfil .pn{flex:1;min-width:0;}',
      '#awkRegProfil .pn b{display:block;color:#f1f5f9;font-size:17px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '#awkRegProfil .pn span{display:block;color:#8f9cb0;font-size:12.5px;margin-top:2px;}',
      '#awkRegProfil button{flex-shrink:0;min-height:auto;padding:9px 14px;border-radius:99px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:#e2e8f0;font:inherit;font-size:13px;font-weight:700;cursor:pointer;}',

      // ── A : liste groupée (rangées collées, pastilles de couleur)
      'body.awk-reg-a #settingsTab > .accordion-section{border-radius:0 !important;margin:0 !important;border-top:none !important;border-left:1px solid rgba(255,255,255,0.06) !important;border-right:1px solid rgba(255,255,255,0.06) !important;border-bottom:1px solid rgba(255,255,255,0.06) !important;}',
      'body.awk-reg-a #settingsTab > .accordion-section.rg-haut{border-top:1px solid rgba(255,255,255,0.06) !important;border-top-left-radius:14px !important;border-top-right-radius:14px !important;}',
      'body.awk-reg-a #settingsTab > .accordion-section.rg-bas{border-bottom-left-radius:14px !important;border-bottom-right-radius:14px !important;}',
      'body.awk-reg-a #settingsTab .accordion-header{padding:11px 14px !important;min-height:52px !important;}',
      'body.awk-reg-a #settingsTab .accordion-title > span:first-child{font-size:15.5px !important;font-weight:700 !important;}',
      'body.awk-reg-a #settingsTab .accordion-title > span:last-child{font-size:12px !important;margin-top:1px !important;}',
      'body.awk-reg-a .awk-rg-ic{width:32px;height:32px;border-radius:9px;color:#fff;}',
      'body.awk-reg-a .awk-rg-ic svg{width:18px;height:18px;}',

      // ── B : rangées à pastilles (cartes séparées, pastille bleue)
      'body.awk-reg-b #settingsTab > .accordion-section{margin-bottom:8px !important;border-radius:16px !important;}',
      'body.awk-reg-b #settingsTab .accordion-header{padding:13px 14px !important;}',
      'body.awk-reg-b .awk-rg-ic{width:42px;height:42px;border-radius:12px;background:rgba(96,168,240,0.12);border:1px solid rgba(96,168,240,0.22);color:#93c5fd;}',
      'body.awk-reg-b #settingsTab .accordion-header.active .awk-rg-ic{background:linear-gradient(135deg,#1d5fa8,#60a8f0);border-color:transparent;color:#fff;}',
      'body.awk-reg-b #settingsTab .accordion-title > span:first-child{font-size:16px !important;}',
      'body.awk-reg-b #settingsTab .accordion-title > span:last-child{font-size:12.5px !important;}',

      // ── C : rangées photo (vignette à gauche, comme le menu Plus)
      'body.awk-reg-c #settingsTab > .accordion-section{margin-bottom:9px !important;border-radius:16px !important;overflow:hidden;}',
      'body.awk-reg-c #settingsTab .accordion-header{padding:9px 14px 9px 9px !important;min-height:76px !important;}',
      'body.awk-reg-c .awk-rg-ic{width:64px;height:58px;border-radius:11px;background-size:cover;background-color:#0b0e13;position:relative;overflow:hidden;}',
      'body.awk-reg-c .awk-rg-ic::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,0.55));}',
      'body.awk-reg-c .awk-rg-ic i{position:absolute;right:4px;bottom:4px;z-index:1;width:22px;height:22px;border-radius:7px;background:rgba(10,12,18,0.72);display:flex;align-items:center;justify-content:center;color:#fff;}',
      'body.awk-reg-c .awk-rg-ic i svg{width:13px;height:13px;}',
      'body.awk-reg-c #settingsTab .accordion-title > span:first-child{font-size:16px !important;}',
      'body.awk-reg-c #settingsTab .accordion-title > span:last-child{font-size:12.5px !important;}',
      'body.awk-reg-c #awkRegProfil{min-height:96px;background:#0b0e13 url(images/banner_v4.webp) center 22%/cover;margin-bottom:12px;}',
      'body.awk-reg-c #awkRegProfil::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,12,18,0.92) 30%,rgba(10,12,18,0.45));}',
      'body.awk-reg-c #awkRegProfil > *{position:relative;}',
      'body.awk-reg-c #awkRegProfil .pv{border:2px solid rgba(255,255,255,0.85);}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function nettoyer(tab) {
    tab.querySelectorAll('.awk-rg-ic,.awk-rg-grp,#awkRegProfil').forEach(function (e) { e.remove(); });
    tab.querySelectorAll('.rg-haut,.rg-bas').forEach(function (e) { e.classList.remove('rg-haut', 'rg-bas'); });
    document.body.classList.remove('awk-reg', 'awk-reg-a', 'awk-reg-b', 'awk-reg-c');
  }

  function carteProfil() {
    var p = {}; try { p = (typeof getUserProfile === 'function' ? getUserProfile() : null) || {}; } catch (e) { _awkE(e); }
    var nom = p.name || 'Mon profil';
    var av = ''; try { av = typeof renderAvatar === 'function' ? renderAvatar(p.avatar, 54) : ''; } catch (e) { _awkE(e); }
    if (!av) av = icone('personne', 26);
    var ver = ''; try { var el = document.querySelector('[data-app-version]'); ver = el && el.textContent ? el.textContent.trim() : ''; } catch (e) { _awkE(e); }
    var d = document.createElement('div');
    d.id = 'awkRegProfil';
    d.innerHTML = '<div class="pv">' + av + '</div>' +
      '<div class="pn"><b>' + esc(nom) + '</b><span>Profil actif' + (ver ? ' · ' + esc(ver) : '') + '</span></div>' +
      '<button type="button" onclick="showProfileSelectionModal()">Changer</button>';
    return d;
  }

  function habiller() {
    var tab = document.getElementById('settingsTab');
    if (!tab) return;
    var st = window._awkRegStyle || 'b';   // v2047 : piste B choisie par Marc-André (après la A)
    nettoyer(tab);
    if (st === 'avant') return;
    css();
    document.body.classList.add('awk-reg', 'awk-reg-' + st);

    var secs = Array.prototype.slice.call(tab.querySelectorAll(':scope > .accordion-section'));
    // « Mes limitations » rejoint « Montre & santé » (groupe Corps et santé)
    var lim = null, sante = null;
    secs.forEach(function (s) { var k = infoDe(s).k; if (k === 'limit') lim = s; if (k === 'sante') sante = s; });
    if (lim && sante && sante.nextElementSibling !== lim) sante.parentNode.insertBefore(lim, sante.nextElementSibling);
    secs = Array.prototype.slice.call(tab.querySelectorAll(':scope > .accordion-section'));

    secs.forEach(function (sec) {
      var inf = infoDe(sec);
      var h = sec.querySelector(':scope > .accordion-header');
      if (!h) return;
      // pas d'emoji dans les titres (♿ de « Mes limitations »)
      var t1 = h.querySelector('.accordion-title > span:first-child');
      if (t1 && /^[^\wÀ-ÿ]+\s/.test(t1.textContent)) t1.textContent = t1.textContent.replace(/^[^\wÀ-ÿ]+\s+/, '');
      var ic = document.createElement('div');
      ic.className = 'awk-rg-ic';
      if (st === 'c') {
        ic.style.backgroundImage = 'url(\'' + inf.ph + '\')';
        ic.style.backgroundPosition = inf.pos;
        ic.innerHTML = '<i>' + icone(inf.ic, 13) + '</i>';
      } else {
        ic.innerHTML = icone(inf.ic, 20);
        if (st === 'a') ic.style.background = inf.col;
      }
      h.insertBefore(ic, h.firstChild);
    });

    // Carte du profil en haut (b, c)
    var ent = tab.querySelector('.awk-entete');
    if (st !== 'a' && ent) ent.parentNode.insertBefore(carteProfil(), ent.nextSibling);

    // Intertitres de groupe (a, b)
    if (st !== 'c') {
      var premier = true;
      GROUPES.forEach(function (g) {
        var cible = null;
        secs.forEach(function (s) { if (!cible && infoDe(s).k === g.avant) cible = s; });
        if (!cible) return;
        var e = document.createElement('div');
        e.className = 'awk-rg-grp' + (premier && st === 'a' ? ' premier' : '');
        e.textContent = g.t;
        cible.parentNode.insertBefore(e, cible);
        premier = false;
      });
    }

    // A : bords arrondis seulement en haut et en bas de chaque groupe
    if (st === 'a') {
      secs.forEach(function (s, i) {
        var prev = s.previousElementSibling, next = s.nextElementSibling;
        if (!prev || !prev.classList.contains('accordion-section') || prev.style.display === 'none') s.classList.add('rg-haut');
        if (!next || !next.classList.contains('accordion-section')) s.classList.add('rg-bas');
      });
    }
  }

  window.AwakReglages = { habiller: habiller };
})();
