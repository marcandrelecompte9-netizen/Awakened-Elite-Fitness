/* v1924 — Boutons « fermer » identiques partout.
   Les fenêtres ont été écrites à des moments différents : ×, ✕, ronds gris, carrés,
   « FERMER » en majuscules… Ce script repère les boutons de fermeture dès qu'ils
   apparaissent et leur pose une classe commune (le style est dans le CSS ci-dessous).
   - Croix : bouton dont le texte est ×, ✕, ✖ (ou une icône seule) et qui ferme
     vraiment la fenêtre (onclick qui ferme / cache / retire, classe close, aria-label Fermer).
     Les croix qui SUPPRIMENT un élément d'une liste ne sont pas touchées.
   - Texte : bouton dont le texte est exactement « Fermer ».
   La position (en haut à droite, en bas…) reste celle de chaque fenêtre. */
(function () {
  'use strict';
  var CROIX = /^[×✕✖xX]$/;
  var FERME = /close|Close|fermer|Fermer|\.remove\(\)|remove\(\)|hide|Hide|display\s*=\s*['"]none|classList\.add\(['"]hidden|history\.back|dismiss|Dismiss/;
  var PAS_FERME = /Remove[A-Z]?\w*\(|delete|Delete|supprim|Supprim|retir|Retir|Cancel|Stop\(|Effacer|clear/;

  function estCroix(b) {
    var t = (b.textContent || '').trim();
    var al = (b.getAttribute('aria-label') || '').trim();
    var oc = b.getAttribute('onclick') || '';
    var cls = typeof b.className === 'string' ? b.className : '';
    if (/toast/.test(cls)) return false;
    var signe = CROIX.test(t) || (t === '' && /^fermer$/i.test(al) && b.querySelector('svg'));
    if (!signe) return false;
    if (PAS_FERME.test(oc)) return false;
    return /^fermer$/i.test(al) || /close/i.test(cls) || FERME.test(oc) || (!oc && /^fermer$/i.test(b.title || ''));
  }
  function estTexte(b) {
    if (b.children.length > 1) return false;
    return /^fermer$/i.test((b.textContent || '').trim());
  }
  function traiter(b) {
    if (!b || b.nodeType !== 1 || b.dataset.awkFermer) return;
    if (b.tagName !== 'BUTTON' && b.getAttribute('role') !== 'button') return;
    try {
      if (estCroix(b)) {
        b.dataset.awkFermer = 'x';
        b.classList.add('awk-x');
        if (CROIX.test((b.textContent || '').trim())) b.textContent = '×';
        if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', 'Fermer');
      } else if (estTexte(b)) {
        b.dataset.awkFermer = 't';
        b.classList.add('awk-fermer');
        b.textContent = 'Fermer';
      }
    } catch (e) { /* jamais bloquant */ }
  }
  function balayer(racine) {
    if (!racine || !racine.querySelectorAll) return;
    if (racine.tagName === 'BUTTON') traiter(racine);
    var l = racine.querySelectorAll('button,[role="button"]');
    for (var i = 0; i < l.length; i++) traiter(l[i]);
  }

  var css = document.createElement('style');
  css.id = 'awkFermerCss';
  css.textContent =
    'button.awk-x,[role="button"].awk-x{width:36px!important;height:36px!important;min-width:36px!important;min-height:0!important;' +
    'padding:0!important;margin:0;border-radius:50%!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;' +
    'background:rgba(15,17,21,0.78)!important;border:1px solid rgba(255,255,255,0.16)!important;color:#e2e8f0!important;' +
    'font:400 22px/1 system-ui,-apple-system,sans-serif!important;letter-spacing:0!important;text-transform:none!important;' +
    'box-shadow:none!important;transform:none!important;flex-shrink:0;cursor:pointer;opacity:1!important}' +
    'button.awk-x:hover,button.awk-x:focus-visible{background:rgba(255,255,255,0.12)!important;color:#fff!important}' +
    'button.awk-x svg{width:16px!important;height:16px!important}' +
    'button.awk-fermer{background:transparent!important;border:1px solid rgba(255,255,255,0.16)!important;color:#cbd5e1!important;' +
    'font-family:inherit!important;font-size:0.9rem!important;font-weight:700!important;letter-spacing:0!important;text-transform:none!important;' +
    'border-radius:12px!important;min-height:44px!important;padding:10px 18px!important;box-shadow:none!important;cursor:pointer}' +
    'button.awk-fermer:hover,button.awk-fermer:focus-visible{background:rgba(255,255,255,0.06)!important;color:#fff!important}';
  (document.head || document.documentElement).appendChild(css);

  function demarrer() {
    balayer(document.body);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var a = ms[i].addedNodes;
        for (var j = 0; j < a.length; j++) if (a[j].nodeType === 1) balayer(a[j]);
        // fenêtres réécrites avec innerHTML
        if (ms[i].type === 'childList' && ms[i].target && ms[i].target.nodeType === 1 && !a.length) continue;
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) demarrer(); else document.addEventListener('DOMContentLoaded', demarrer);
  window.AwakFermerBalayer = balayer;
})();
