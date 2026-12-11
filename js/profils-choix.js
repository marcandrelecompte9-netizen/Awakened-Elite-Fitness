/* ══════════════════════════════════════════════════════════════════════
   v1995 : fenêtre « Choisir un profil » — nouveau rendu
   ----------------------------------------------------------------------
   Appelé par showProfileSelectionModal() (app.js).
   window._awkProfilStyle : 'a' = liste, 'b' = portraits (défaut),
   'c' = profil actif en tête, 'avant' = ancien rendu (cartes console).
   Les clics passent par data-switch / data-edit / data-new, branchés
   dans app.js (data-switch) et ici (data-edit, data-new).
   ⚠️ Jamais d'overflow:hidden ni de backdrop-filter sur .modal-content :
   la fenêtre défile au doigt quand il y a beaucoup de profils.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    const CSS = `
#profileSelectionModal.awk-ps .modal-content{font-family:inherit !important;background:#0c1118 !important;border:1px solid rgba(148,163,184,0.16) !important;border-radius:18px !important;padding:20px 16px 14px !important;}
#profileSelectionModal.awk-ps .modal-header{margin-bottom:2px;}
#profileSelectionModal.awk-ps h2{font-family:inherit !important;font-size:1.15em !important;font-weight:800 !important;letter-spacing:0 !important;color:#f1f5f9 !important;}
#profileSelectionModal.awk-ps .awk-ps-sous{font-size:0.8em;color:#7c8aa0;margin:2px 0 0;}
#profileSelectionModal.awk-ps #profileSelectionList{margin:16px 0 14px !important;}
#profileSelectionModal.awk-ps .btn{font-family:inherit !important;border-radius:12px !important;}
#profileSelectionModal.awk-ps #awakBtnCreerProfil{background:linear-gradient(135deg,#1d5fa8,#60a8f0) !important;border:none !important;color:#fff !important;font-weight:800 !important;padding:13px !important;display:flex;align-items:center;justify-content:center;gap:8px;}
#profileSelectionModal.awk-ps #awakBtnCreerProfil .awk-ps-cpt{font-weight:600;opacity:0.75;font-size:0.9em;}
#profileSelectionModal.awk-ps .btn-secondary{background:transparent !important;border:none !important;color:#94a3b8 !important;padding:10px !important;}
#profileSelectionModal.awk-ps .awk-ps-tag{display:inline-block;font-size:10px;font-weight:800;letter-spacing:0.8px;padding:2px 7px;border-radius:6px;}
#profileSelectionModal.awk-ps .awk-ps-tag.k{color:#fdba74;background:rgba(251,146,60,0.12);}
#profileSelectionModal.awk-ps .awk-ps-tag.a{color:#93c5fd;background:rgba(96,168,240,0.14);}
#profileSelectionModal.awk-ps .awk-ps-edit{width:36px;height:36px;border-radius:10px;border:1px solid rgba(96,168,240,0.30);background:rgba(96,168,240,0.10);display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;padding:0;}

/* ── A : liste ─────────────────────────────────────────────── */
#profileSelectionModal.awk-ps-a #profileSelectionList{display:block !important;background:#111823;border:1px solid rgba(148,163,184,0.12);border-radius:14px;}
#profileSelectionModal .awk-ps-row{display:flex;align-items:center;gap:13px;padding:12px 14px;min-height:68px;cursor:pointer;}
#profileSelectionModal .awk-ps-row + .awk-ps-row{border-top:1px solid rgba(148,163,184,0.10);}
#profileSelectionModal .awk-ps-row:active{background:rgba(96,168,240,0.06);}
#profileSelectionModal .awk-ps-row.cur{cursor:default;background:rgba(96,168,240,0.05);}
#profileSelectionModal .awk-ps-txt{flex:1;min-width:0;}
#profileSelectionModal .awk-ps-nom{font-size:1.02em;font-weight:700;color:#f1f5f9;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
#profileSelectionModal .awk-ps-info{font-size:0.78em;color:#7c8aa0;margin-top:3px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
#profileSelectionModal .awk-ps-row.cur .awk-ps-info .awk-ps-actif{color:#60a8f0;font-weight:700;}

/* ── B : portraits ─────────────────────────────────────────── */
#profileSelectionModal.awk-ps-b #profileSelectionList{display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 12px !important;}
#profileSelectionModal .awk-ps-tuile{display:flex;flex-direction:column;align-items:center;cursor:pointer;min-width:0;}
#profileSelectionModal .awk-ps-img{position:relative;width:100%;aspect-ratio:1;border-radius:18px;background:#141c28;border:1px solid rgba(148,163,184,0.14);display:flex;align-items:center;justify-content:center;}
#profileSelectionModal .awk-ps-img img{width:100%;height:100%;object-fit:cover;border-radius:17px;display:block;}
#profileSelectionModal .awk-ps-tuile.cur .awk-ps-img{border:2px solid #60a8f0;box-shadow:0 0 0 3px rgba(96,168,240,0.18);}
#profileSelectionModal .awk-ps-tuile:active .awk-ps-img{transform:scale(0.97);}
#profileSelectionModal .awk-ps-tuile .awk-ps-edit{position:absolute;top:-8px;right:-8px;width:32px;height:32px;border-radius:50%;background:#0c1118;border:1.5px solid #60a8f0;}
#profileSelectionModal .awk-ps-tuile .awk-ps-nom{font-size:0.92em;margin-top:8px;max-width:100%;text-align:center;}
#profileSelectionModal .awk-ps-tuile .awk-ps-sous2{height:18px;margin-top:3px;display:flex;gap:4px;justify-content:center;}
#profileSelectionModal .awk-ps-tuile.nv .awk-ps-img{background:transparent;border:1.5px dashed rgba(96,168,240,0.45);}
#profileSelectionModal .awk-ps-tuile.nv .awk-ps-nom{color:#93c5fd;}
#profileSelectionModal .awk-ps-tuile.nv.plein{opacity:0.45;cursor:default;}
#profileSelectionModal.awk-ps-b #awakBtnCreerProfil{display:none !important;}

/* ── C : profil actif en tête ──────────────────────────────── */
#profileSelectionModal.awk-ps-c #profileSelectionList{display:block !important;}
#profileSelectionModal .awk-ps-hero{display:flex;align-items:center;gap:16px;padding:16px;border-radius:16px;background:linear-gradient(135deg,rgba(29,95,168,0.22),rgba(96,168,240,0.06));border:1px solid rgba(96,168,240,0.30);}
#profileSelectionModal .awk-ps-hero .awk-ps-nom{font-size:1.25em;font-weight:800;}
#profileSelectionModal .awk-ps-lbl{font-size:0.72em;font-weight:800;letter-spacing:1px;color:#7c8aa0;margin:18px 2px 8px;}
#profileSelectionModal.awk-ps-c .awk-ps-liste{background:#111823;border:1px solid rgba(148,163,184,0.12);border-radius:14px;}
#profileSelectionModal .awk-ps-chev{flex-shrink:0;}
`;

    function injecterCss() {
        if (document.getElementById('awkProfilsChoixCss')) return;
        const s = document.createElement('style');
        s.id = 'awkProfilsChoixCss';
        s.textContent = CSS;
        document.head.appendChild(s);
    }

    const esc = (t) => (typeof window.escapeHtml === 'function' ? window.escapeHtml(t || '') : String(t || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const ico = (n, s, c) => (window.AwakIcon ? window.AwakIcon.get(n, s, c) : '');
    const CHEV = '<svg class="awk-ps-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
    const PLUS = (c, s) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

    // Infos d'un profil : enfant ? dernière séance ?
    function infos(p) {
        const gd = window.getProfileData || (() => null);
        let age = 0, der = 0;
        try { const u = JSON.parse(gd(p.id, 'userProfile') || '{}'); age = parseInt(u && u.age, 10) || 0; } catch (e) { age = 0; }
        try {
            const h = JSON.parse(gd(p.id, 'workoutHistory') || '[]');
            if (Array.isArray(h)) h.forEach(w => { const t = w && w.date ? new Date(w.date).getTime() : 0; if (t > der) der = t; });
        } catch (e) { der = 0; }
        let derTxt = 'Aucune séance';
        if (der) {
            const j = Math.floor((Date.now() - der) / 86400000);
            derTxt = j <= 0 ? 'Séance aujourd’hui' : j === 1 ? 'Séance hier' : 'Dernière séance il y a ' + j + ' j';
        }
        return { kid: age > 0 && age < 13, derTxt: derTxt };
    }

    // Portrait carré (B) : image pleine ; icône ou emoji centré sinon
    function portraitCarre(av) {
        const src = window.awakPortraitSrc ? window.awakPortraitSrc(av) : '';
        if (src) return '<img src="' + src + '" alt="" loading="lazy" onerror="this.outerHTML=\'\'">';
        return window.renderAvatar ? window.renderAvatar(av, 56) : '';
    }
    const rond = (av, s) => (window.renderAvatar ? window.renderAvatar(av, s) : '');

    function boutonEdit(taille) {
        return '<button type="button" class="awk-ps-edit" data-edit="1" aria-label="Modifier ce profil">' + ico('crayon', taille || 16, '#60a8f0') + '</button>';
    }

    function ligne(p, cur) {
        const i = infos(p);
        const tags = (i.kid ? '<span class="awk-ps-tag k">ENFANT</span>' : '');
        const info = cur ? '<span class="awk-ps-actif">Profil actif</span>' + (tags ? ' ' + tags : '') : (tags ? tags + ' ' : '') + '<span>' + i.derTxt + '</span>';
        return '<div class="awk-ps-row' + (cur ? ' cur' : '') + '"' + (cur ? '' : ' data-switch="' + p.id + '"') + '>'
            + rond(p.avatar, 46)
            + '<div class="awk-ps-txt"><div class="awk-ps-nom">' + esc(p.name) + '</div><div class="awk-ps-info">' + info + '</div></div>'
            + (cur ? boutonEdit() : CHEV) + '</div>';
    }

    function renduA(profiles, curId) {
        // Profil actif en premier, puis les autres dans l'ordre
        const tri = profiles.filter(p => p.id === curId).concat(profiles.filter(p => p.id !== curId));
        return tri.map(p => ligne(p, p.id === curId)).join('');
    }

    function renduB(profiles, curId, max) {
        const t = profiles.map(p => {
            const cur = p.id === curId, i = infos(p);
            const sous = (cur ? '<span class="awk-ps-tag a">ACTIF</span>' : '') + (i.kid ? '<span class="awk-ps-tag k">ENFANT</span>' : '');
            return '<div class="awk-ps-tuile' + (cur ? ' cur' : '') + '"' + (cur ? '' : ' data-switch="' + p.id + '"') + '>'
                + '<div class="awk-ps-img">' + portraitCarre(p.avatar) + (cur ? boutonEdit(15) : '') + '</div>'
                + '<div class="awk-ps-nom">' + esc(p.name) + '</div><div class="awk-ps-sous2">' + sous + '</div></div>';
        });
        const plein = profiles.length >= max;
        t.push('<div class="awk-ps-tuile nv' + (plein ? ' plein' : '') + '"' + (plein ? '' : ' data-new="1"') + '>'
            + '<div class="awk-ps-img">' + PLUS('#60a8f0', 30) + '</div>'
            + '<div class="awk-ps-nom">' + (plein ? 'Complet' : 'Nouveau') + '</div>'
            + '<div class="awk-ps-sous2"><span style="font-size:11px;color:#7c8aa0;">' + profiles.length + ' / ' + max + '</span></div></div>');
        return t.join('');
    }

    function renduC(profiles, curId) {
        const cur = profiles.find(p => p.id === curId);
        const autres = profiles.filter(p => p.id !== curId);
        let h = '';
        if (cur) {
            const i = infos(cur);
            h += '<div class="awk-ps-hero">' + rond(cur.avatar, 72)
                + '<div class="awk-ps-txt"><div class="awk-ps-nom">' + esc(cur.name) + '</div>'
                + '<div class="awk-ps-info"><span class="awk-ps-tag a">ACTIF</span>' + (i.kid ? '<span class="awk-ps-tag k">ENFANT</span>' : '') + '<span>' + i.derTxt + '</span></div></div>'
                + boutonEdit() + '</div>';
        }
        if (autres.length) {
            h += '<div class="awk-ps-lbl">CHANGER POUR</div><div class="awk-ps-liste">' + autres.map(p => ligne(p, false)).join('') + '</div>';
        }
        return h;
    }

    window.awkProfilsRendu = function (modal, container, profiles, curId, max) {
        const st = window._awkProfilStyle || 'b';
        injecterCss();
        modal.classList.remove('awk-ps', 'awk-ps-a', 'awk-ps-b', 'awk-ps-c');
        const h2 = modal.querySelector('.modal-header h2');
        if (st === 'avant') { if (h2) h2.textContent = 'Sélectionner un profil'; return false; }
        modal.classList.add('awk-ps', 'awk-ps-' + st);
        if (h2) h2.textContent = 'Qui s’entraîne ?';
        container.innerHTML = st === 'a' ? renduA(profiles, curId) : st === 'c' ? renduC(profiles, curId) : renduB(profiles, curId, max);

        const b = document.getElementById('awakBtnCreerProfil');
        if (b && st !== 'b') {
            const plein = profiles.length >= max;
            b.innerHTML = plein ? 'Maximum de ' + max + ' profils atteint'
                : PLUS('#fff', 18) + '<span>Nouveau profil</span><span class="awk-ps-cpt">' + profiles.length + ' / ' + max + '</span>';
        }
        container.querySelectorAll('[data-edit]').forEach(el => el.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.closeProfileSelectionModal) window.closeProfileSelectionModal();
            if (window.showProfileSetup) window.showProfileSetup();
        }));
        container.querySelectorAll('[data-new]').forEach(el => el.addEventListener('click', () => {
            if (window.showCreateProfileModal) window.showCreateProfileModal();
        }));
        return true;
    };
})();
