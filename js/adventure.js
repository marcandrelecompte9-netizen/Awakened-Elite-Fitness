if (typeof window.awakJourLocal !== 'function') window.awakJourLocal = function (d) { var x = d ? new Date(d) : new Date(); if (isNaN(x)) x = new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
// ═══════════════════════════════════════════════════════════════════════
// Awakened — Système d'Aventure v2
// ═══════════════════════════════════════════════════════════════════════
(function() {
'use strict';
// v2041 : exporté dès le début (déclaration hissée) pour rester disponible
// même si une ligne plus bas plante avant l'export de fin de fichier.
window.getAdventureEnabled = getAdventureEnabled;
window.setAdventureEnabled = setAdventureEnabled;

// 🚹🚺 Icônes SVG silhouette homme / femme (pour le bouton de changement d'avatar)
const GENDER_SVG = {
    homme: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="2.5"/><path d="M9 9h6a1 1 0 0 1 1 1v5h-2v6h-4v-6H8v-5a1 1 0 0 1 1-1z"/></svg>`,
    femme: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="2.5"/><path d="M12 8c-2 0-3 1.2-3.5 3l-1.3 5h2.3l.5 5h4l.5-5h2.3l-1.3-5C15 9.2 14 8 12 8z"/></svg>`
};

// v1536 : libellés d'effets d'anneau alignés sur ce qu'ils font vraiment
// (XP : récompense de fin de Faille ; récupération : PV récupérés en Faille)
try {
    if (typeof EQUIPMENT_DATABASE !== 'undefined') EQUIPMENT_DATABASE.forEach(function (it) {
        var e = it && it.ringEffect; if (!e || typeof e.value !== 'number') return;
        var pc = Math.round(e.value * 100);
        if (e.type === 'xpGain') e.label = '+' + pc + ' % d\'XP en fin de Faille';
        else if (e.type === 'recovery') e.label = '+' + pc + ' % de PV récupérés en Faille';
    });
} catch (e) { _awkE(e); }

// v2064 : si data/items.js n'a pas pu se charger (réseau coupé pendant une
// mise à jour), EQUIPMENT_DATABASE n'existe pas et tout le calcul des stats
// plantait (« EQUIPMENT_DATABASE is not defined »). On lit la base par ce
// garde-fou (liste vide en attendant) et on retente une fois le chargement.
function _eqDb() {
    return (typeof EQUIPMENT_DATABASE !== 'undefined' && Array.isArray(EQUIPMENT_DATABASE)) ? EQUIPMENT_DATABASE : [];
}
try {
    if (typeof EQUIPMENT_DATABASE === 'undefined' && !window._awkItemsRetente) {
        window._awkItemsRetente = true;
        var _sc = document.createElement('script');
        _sc.src = 'data/items.js?r=' + Date.now();
        document.head.appendChild(_sc);
    }
} catch (e) { _awkE(e); }

// RARITIES locaux (étendus) — indépendants de items.js
const RARITIES = {
    common:    { id:'common',    label:'E', labelFull:'Commun',     color:'#94a3b8', bg:'rgba(148,163,184,0.10)', glow:'rgba(148,163,184,0.18)', dropRate:0.60 },
    uncommon:  { id:'uncommon',  label:'D', labelFull:'Peu Commun', color:'#22c55e', bg:'rgba(34,197,94,0.10)',   glow:'rgba(34,197,94,0.26)',   dropRate:0.40 },
    rare:      { id:'rare',      label:'C', labelFull:'Rare',       color:'#3b82f6', bg:'rgba(59,130,246,0.10)',  glow:'rgba(59,130,246,0.28)',  dropRate:0.28 },
    superior:  { id:'superior',  label:'B', labelFull:'Supérieur',  color:'#3b82d6', bg:'rgba(59,130,214,0.10)',   glow:'rgba(59,130,214,0.34)',   dropRate:0.18 },
    epic:      { id:'epic',      label:'A', labelFull:'Épique',     color:'#a855f7', bg:'rgba(168,85,247,0.10)', glow:'rgba(168,85,247,0.38)', dropRate:0.10 },
    legendary: { id:'legendary', label:'S', labelFull:'Légendaire', color:'#f59e0b', bg:'rgba(245,158,11,0.10)', glow:'rgba(245,158,11,0.45)', dropRate:0.02 },
    mythic:    { id:'mythic',    label:'SS', labelFull:'Mythique',  color:'#f43f5e', bg:'rgba(244,63,94,0.12)',  glow:'rgba(244,63,94,0.55)',  dropRate:0.008 },
};
const SLOTS = {
    head:      { label:'Tête',       icon:'⛑️' },
    chest:     { label:'Torse',      icon:'🛡️' },
    hands:     { label:'Mains',      icon:'🥊' },
    legs:      { label:'Jambes',     icon:'🦵' },
    feet:      { label:'Pieds',      icon:'👟' },
    weapon:    { label:'Arme',       icon:'⚔️' },
    accessory: { label:'Accessoire', icon:'💍' },
};

const ADVENTURE_STORAGE = {
    enabled:    'fitpro_adventure_enabled',
    inventory:  'fitpro_inventory',
    equipped:   'fitpro_equipped',
    dailyDrops: 'fitpro_daily_drops',
};
const MAX_DROPS_PER_DAY = 2;

// RARITIES et SLOTS sont définis dans data/items.js (chargé avant adventure.js)

// ── PERSISTENCE ─────────────────────────────────────────────────────────
// ⚠️ Le MODE JEU est l'interrupteur MAÎTRE de toute la couche RPG.
// Ce garde-fou est indispensable car les deux réglages n'ont PAS la même
// portée : 'fitproGameMode' est PAR PROFIL (il figure dans GAME_KEYS) alors que
// cette clé-ci était GLOBALE. Un profil dont le jeu était éteint héritait donc
// du drapeau laissé actif par un autre profil — et recevait des notifications
// de Faille alors que le mode jeu était désactivé chez lui.
function getAdventureEnabled() {
    try {
        if (typeof window.rpgEnabled === 'function') { if (!window.rpgEnabled()) return false; }
        else if (localStorage.getItem('fitproGameMode') !== '1') return false;
    } catch (e) { _awkE(e); }
    return localStorage.getItem(ADVENTURE_STORAGE.enabled) === 'true';
}
function setAdventureEnabled(val) { localStorage.setItem(ADVENTURE_STORAGE.enabled, val ? 'true' : 'false'); }
function getInventory() { try { return JSON.parse(localStorage.getItem(ADVENTURE_STORAGE.inventory) || '[]'); } catch(e) { return []; } }
function saveInventory(inv) { localStorage.setItem(ADVENTURE_STORAGE.inventory, JSON.stringify(inv)); }
function getEquipped() {
    try { return { head:null,chest:null,hands:null,legs:null,feet:null,weapon:null,accessory:null, ...JSON.parse(localStorage.getItem(ADVENTURE_STORAGE.equipped)||'{}') }; }
    catch(e) { return { head:null,chest:null,hands:null,legs:null,feet:null,weapon:null,accessory:null }; }
}
function saveEquipped(eq) { localStorage.setItem(ADVENTURE_STORAGE.equipped, JSON.stringify(eq)); }
function getDailyDrops() {
    try {
        const d = JSON.parse(localStorage.getItem(ADVENTURE_STORAGE.dailyDrops)||'{}');
        const today = awakJourLocal();
        if (d.date !== today) return { date:today, count:0 };
        return d;
    } catch(e) { return { date:awakJourLocal(), count:0 }; }
}
function saveDailyDrops(d) { localStorage.setItem(ADVENTURE_STORAGE.dailyDrops, JSON.stringify(d)); }
function getItemById(id) { return _eqDb().find(i => i.id === id) || null; }
function getRarityInfo(id) { return RARITIES[id] || RARITIES.common; }
function getSetById(id) { return (typeof EQUIPMENT_SETS !== 'undefined' && EQUIPMENT_SETS[id]) || null; }

// ── EQUIP ────────────────────────────────────────────────────────────────
// ── Rang chasseur et rang item sur la même échelle ────────────────────
// Chasseur : E=0, D=1, C=2, B=3, A=4, S=5
// Items    : common→E(0), uncommon→D(1), rare→C(2), superior→B(3), epic→A(4), legendary→S(5)
// Règle    : item_rank <= hunter_rank + 2
function getHunterRankIndex() {
    const rpgData = (typeof rpgLoad === 'function') ? rpgLoad() : {};
    const muscleXP = Object.values(rpgData.muscles || {}).reduce((s,m) => s + (m.xp||0), 0);
    // Aligner sur le rang AFFICHÉ (_awakGetCurrentLevel) : muscle XP + XP cumulée à vie.
    // Sans le lifetime, le rang d'équipement diverge du rang réel du joueur.
    let lifetimeXP = 0;
    try { lifetimeXP = parseInt(localStorage.getItem('fitproRPGLifetimeXP') || '0') || 0; } catch(e) { _awkE(e); }
    const totalXP = muscleXP + lifetimeXP;
    const level   = (typeof rpgLevelFromXP === 'function') ? rpgLevelFromXP(totalXP) : 1;
    // Seuils alignés sur le rang affiché (v1536) : E=1, D=10, C=20, B=35, A=55, S=80, SS=100, SSS=120
    return level < 10  ? 0 :
           level < 20  ? 1 :
           level < 35  ? 2 :
           level < 55  ? 3 :
           level < 80  ? 4 :
           level < 100 ? 5 :
           level < 120 ? 6 : 7;
}

// (v551) Doublon de getItemRankValue() retiré ici — définition identique
// conservée plus bas (~L164). La dernière gagnait de toute façon.

// Niveau de muscle minimum requis par rareté
const MUSCLE_LEVEL_REQ = { common: 1, uncommon: 3, rare: 5, superior: 8, epic: 12, legendary: 25, mythic: 40 };

// Noms de muscles français → clés dans rpgLoad().muscles
const MUSCLE_FR_MAP = {
    'Pectoraux':'Pectoraux','Dos':'Dos','Quadriceps':'Quadriceps','Fessiers':'Fessiers',
    'Abdominaux':'Abdominaux','Épaules':'Épaules','Biceps':'Biceps','Triceps':'Triceps',
    'Ischio-jambiers':'Ischio-jambiers','Mollets':'Mollets','Trapèzes':'Trapèzes',
    'Avant-bras':'Avant-bras','Obliques':'Obliques','Cardio':'Cardio',
};

function getMuscleLevel(muscleName) {
    if (typeof rpgLoad !== 'function' || typeof rpgLevelFromXP !== 'function') return 1;
    const rpgData = rpgLoad();
    const muscles = rpgData.muscles || {};

    if (muscleName === 'Corps entier') {
        // Utiliser le niveau du muscle le plus haut
        const levels = Object.values(muscles).map(m => rpgLevelFromXP(m.xp || 0));
        return levels.length ? Math.max(...levels) : 1;
    }

    const key = MUSCLE_FR_MAP[muscleName] || muscleName;
    const m = muscles[key];
    return m ? rpgLevelFromXP(m.xp || 0) : 0;
}

function canEquipItem(item) {
    // Condition 1 : rang du chasseur
    const hunterRank = getHunterRankIndex();
    const itemRank   = getItemRankValue(item.rarity);
    if (itemRank > hunterRank + 2) return false;

    // Condition 2 : niveau du muscle lié
    const reqLevel    = MUSCLE_LEVEL_REQ[item.rarity] || 1;
    const muscleLevel = getMuscleLevel(item.muscle);
    if (muscleLevel < reqLevel) return false;

    return true;
}

// Retourne les détails du blocage (null si équipable)
function getEquipBlockReason(item) {
    const hunterRankIndex = getHunterRankIndex();
    const itemRank        = getItemRankValue(item.rarity);
    const hunterNames     = ['E','D','C','B','A','S','SS','SSS','National'];

    if (itemRank > hunterRankIndex + 2) {
        const minHunterRank = Math.max(0, itemRank - 2);
        return {
            reason: 'rank_too_low',
            label:  `Rang chasseur ${hunterNames[minHunterRank]} requis`,
            detail: `Ton rang : ${hunterNames[hunterRankIndex]} · Requis : ${hunterNames[minHunterRank]}`,
        };
    }

    const reqLevel    = MUSCLE_LEVEL_REQ[item.rarity] || 1;
    const muscleLevel = getMuscleLevel(item.muscle);
    if (muscleLevel < reqLevel) {
        const muscleName = item.muscle === 'Corps entier' ? 'ton meilleur muscle' : item.muscle;
        return {
            reason: 'muscle_too_weak',
            label:  `${muscleName} niv. ${reqLevel} requis`,
            detail: `${muscleName} : niv. ${muscleLevel} · Requis : niv. ${reqLevel}`,
        };
    }

    return null;
}

function getItemRankValue(rarity) {
    // Rang d'item sur l'échelle : E=0, D=1, C=2, B=3, A=4, S=5
    return { common: 0, uncommon: 1, rare: 2, superior: 3, epic: 4, legendary: 5, mythic: 6 }[rarity] || 0;
}

function getRequiredRankLabel(rarity) {
    const itemRank = getItemRankValue(rarity);
    const minHunterRank = Math.max(0, itemRank - 2);
    return ['E','D','C','B','A','S','SS','SSS','National'][minHunterRank] || 'E';
}

function equipItem(invId) {
    const inv = getInventory();
    const entry = inv.find(e => e.id === invId);
    if (!entry) return { success: false, reason: 'Item introuvable' };
    const item = getItemById(entry.itemId);
    if (!item) return { success: false, reason: 'Item invalide' };

    const block = getEquipBlockReason(item);
    if (block) {
        return {
            success:   false,
            reason:    block.reason,
            label:     block.label,
            detail:    block.detail,
            itemName:  item.name,
        };
    }

    // v1537 : Sceau d'emplacement (pénalité de défi)
    try {
        const _lk = (typeof window.awkDefiEffets === 'function') ? window.awkDefiEffets().locks : [];
        if (_lk.indexOf(item.slot) >= 0) return { success: false, reason: 'slot_locked', label: 'Emplacement scellé', itemName: item.name };
    } catch (e) { _awkE(e); }
    const eq = getEquipped();
    eq[item.slot] = invId;
    saveEquipped(eq);
    // v680 : équiper modifie les stats affichées (getPlayerEquipStats entre dans
    // awakGetTotalStats). On émet rpg:statsChanged pour que la Carte de Chasseur
    // suive — jusqu'ici seuls les appelants redessinaient la Power Card, la
    // Carte de Chasseur restait figée sur l'ancienne valeur jusqu'au changement
    // d'onglet. Émis au point de mutation → tous les chemins d'équipement couverts.
    if (typeof window.awakEmit === 'function') window.awakEmit('rpg:statsChanged', { source: 'equip', invId: invId });
    return { success: true };
}
function unequipSlot(slot) {
    try {
        const _lk = (typeof window.awkDefiEffets === 'function') ? window.awkDefiEffets().locks : [];
        if (_lk.indexOf(slot) >= 0) { if (typeof showToast === 'function') showToast('Emplacement scellé par le Système : impossible de le changer pour l\'instant', 'error', 3200); return; }
    } catch (e) { _awkE(e); }
    const eq = getEquipped(); eq[slot] = null; saveEquipped(eq);
    // v680 : voir equipItem — le retrait modifie aussi les stats affichées, la
    // Carte de Chasseur doit suivre.
    if (typeof window.awakEmit === 'function') window.awakEmit('rpg:statsChanged', { source: 'unequip', slot: slot });
}

// 🗑️ Supprimer un item de l'inventaire (irréversible)
function discardItem(invId) {
    const inv = getInventory();
    const entryIdx = inv.findIndex(e => e.id === invId);
    if (entryIdx === -1) return { success: false, reason: 'Item introuvable' };

    // Vérifier qu'il n'est pas équipé
    const eq = getEquipped();
    for (const slot of Object.keys(eq)) {
        if (eq[slot] === invId) {
            return { success: false, reason: 'Item équipé — déséquiper d\'abord' };
        }
    }

    const removed = inv.splice(entryIdx, 1)[0];
    saveInventory(inv);
    return { success: true, removed };
}
window.discardItem = discardItem;

function getEquippedItems() {
    const eq = getEquipped(), inv = getInventory(), result = {};
    for (const [slot, invId] of Object.entries(eq)) {
        if (!invId) { result[slot] = null; continue; }
        const entry = inv.find(e => e.id === invId);
        result[slot] = entry ? getItemById(entry.itemId) : null;
    }
    return result;
}
function getSetBonuses() {
    const eqItems = getEquippedItems(), setCount = {}, bonuses = [];
    for (const item of Object.values(eqItems)) {
        if (!item?.set) continue;
        setCount[item.set] = (setCount[item.set]||0) + 1;
    }
    for (const [setId, count] of Object.entries(setCount)) {
        const set = getSetById(setId);
        if (!set) continue;
        for (const [threshold, bonus] of Object.entries(set.bonuses)) {
            if (count >= parseInt(threshold)) bonuses.push({ set, bonus, count, threshold:parseInt(threshold) });
        }
    }
    return bonuses;
}
function getPlayerEquipStats() {
    const eqItems = getEquippedItems(), setBonuses = getSetBonuses();
    const stats = { STR:0, AGI:0, VIT:0, END:0, PER:0, SEN:0 };
    // 🌳 COMPÉTENCE equipPenaltyReduction (Peau de Fer) : atténue les stats négatives des équipements
    let _penaltyRed = 0;
    try {
        const sk = (typeof rpgGetActiveEffects === 'function') ? rpgGetActiveEffects() : {};
        _penaltyRed = Math.min(0.9, sk.equipPenaltyReduction || 0);
    } catch(e) { _awkE(e); }
    for (const item of Object.values(eqItems)) {
        if (!item) continue;
        for (const [s,v] of Object.entries(item.stats||{})) {
            let val = v;
            if (val < 0 && _penaltyRed > 0) val = Math.ceil(val * (1 - _penaltyRed)); // malus réduit
            stats[s] = (stats[s]||0)+val;
        }
    }
    // ☠️ MALÉDICTION disableOtherPassives : annule les bonus de set
    let _disablePassives = false;
    try {
        for (const it of Object.values(eqItems)) {
            if (it && it.cursed && it.curse && (it.curse.type === 'disableOtherPassives')) { _disablePassives = true; break; }
        }
    } catch(e) { _awkE(e); }
    if (!_disablePassives) {
        for (const {bonus} of setBonuses) {
            for (const [s,v] of Object.entries(bonus.stats||{})) stats[s] = (stats[s]||0)+v;
        }

    }
    // v1537 : défis du Système (Drain, Gel… / Stats d'équipement +25 à +50 %) — avant : sans effet
    try {
        const _dm = (typeof window.awkDefiEffets === 'function') ? window.awkDefiEffets().equip : 1;
        if (_dm !== 1) for (const s of Object.keys(stats)) stats[s] = Math.round(stats[s] * _dm);
    } catch (e) { _awkE(e); }
    // Ajouter les points de stats alloués par le joueur
    try {
        const sp = JSON.parse(localStorage.getItem('fitproStatPoints') || 'null');
        if (sp && sp.allocated) {
            for (const [s,v] of Object.entries(sp.allocated)) stats[s] = (stats[s]||0)+(v||0);
        }
    } catch(e) { _awkE(e); }
    // 🐛 Bonus « SET COMPLET » (tous les stats +30 %, +45 %…) : ils n'étaient
    // que du TEXTE, jamais appliqués. On les applique EN DERNIER, sur le total
    // (équipement + sets + points investis) — sinon le pourcentage ne
    // porterait que sur l'équipement, ce qui le rendrait dérisoire.
    try {
        let _pctTotal = 0;
        for (const {bonus} of setBonuses) { _pctTotal += (bonus.allStatsPct || 0); }
        if (_pctTotal > 0) {
            for (const k of Object.keys(stats)) stats[k] = Math.round(stats[k] * (1 + _pctTotal));
        }
    } catch(e) { _awkE(e); }
    // Ajouter les bonus de stats permanents de la classe (évolution incluse)
    try {
        const classId = localStorage.getItem('fitproRPGClass');
        if (classId && typeof RPG_CLASSES !== 'undefined') {
            const cls = RPG_CLASSES.find(c => c.id === classId);
            if (cls) {
                // Récupérer l'évolution actuelle si disponible
                let statBonus = cls.statBonus || {};
                if (typeof CLASS_EVOLUTIONS !== 'undefined' && CLASS_EVOLUTIONS[classId]) {
                    const data = JSON.parse(localStorage.getItem('fitproRPG')||'{}');
                    const totalXP = Object.values(data.muscles||{}).reduce((s,m)=>s+(m.xp||0),0)
                                  + parseInt(localStorage.getItem('fitproRPGLifetimeXP')||'0');
                    const level = typeof rpgLevelFromXP === 'function' ? rpgLevelFromXP(totalXP) : 1;
                    const evos = CLASS_EVOLUTIONS[classId];
                    const _N = window.CLASS_EVO_NIVEAUX || [35, 55];   // v1536
                    if (level >= _N[1] && evos[1]) statBonus = evos[1].statBonus;
                    else if (level >= _N[0] && evos[0]) statBonus = evos[0].statBonus;
                }
                for (const [s,v] of Object.entries(statBonus)) stats[s] = (stats[s]||0)+(v||0);
            }
        }
    } catch(e) { _awkE(e); }
    // Ajouter les bonus de stats des compétences débloquées
    try {
        const unlocked = JSON.parse(localStorage.getItem('fitproRPGSkills') || '[]');
        if (typeof rpgGetSkillTree === 'function') {
            const tree = rpgGetSkillTree();
            tree.filter(s => unlocked.includes(s.id)).forEach(s => {
                if (s.effect && s.effect.statBonus) {
                    const _f = (window.AwakArbre && AwakArbre.facteur) ? AwakArbre.facteur(s.id) : 1;   // v1528 : rang
                    for (const [k,v] of Object.entries(s.effect.statBonus)) stats[k] = (stats[k]||0)+Math.round((v||0)*_f);
                }
            });
        }
    } catch(e) { _awkE(e); }
    return stats;
}

// ── EFFETS DE MALÉDICTION ────────────────────────────────────────────────
// Agrège les effets `curse` des items maudits équipés.
function getActiveCurseEffects() {
    const eqItems = (typeof getEquippedItems === 'function') ? getEquippedItems() : {};
    const eff = {
        xpMalus: 0,            // réduction % d'XP (cumulé)
        lootMalus: 0,          // réduction % chance de loot
        healMalus: 0,          // réduction % régén HP
        bossWeak: 0,           // réduction % dégâts vs boss
        hpDrain: 0,            // % HP max drainé par vague
        backfire: 0,           // proba que l'attaque se retourne
        jam: 0,                // proba de coup perdu
        noXpChance: 0,         // proba qu'une série ne donne pas d'XP
        firstHitMiss: false,   // le 1er coup du combat rate
        noHealBetweenWaves: false,
        disableOtherPassives: false,
        labels: []             // descriptions actives (pour affichage)
    };
    for (const item of Object.values(eqItems)) {
        if (!item || !item.cursed || !item.curse) continue;
        const c = item.curse;
        // Effet principal
        switch (c.type) {
            case 'xpMalus':    eff.xpMalus   += (c.value || 0); break;
            case 'lootMalus':  eff.lootMalus += (c.value || 0); break;
            case 'healMalus':  eff.healMalus += (c.value || 0); break;
            case 'bossWeak':   eff.bossWeak  += (c.value || 0); break;
            case 'hpDrain':    eff.hpDrain   += (c.value || 0); break;
            case 'backfire':   eff.backfire   = Math.max(eff.backfire, c.value || 0); break;
            case 'jam':        eff.jam        = Math.max(eff.jam, c.value || 0); break;
            case 'noXpChance': eff.noXpChance = Math.max(eff.noXpChance, c.value || 0); break;
            case 'firstHitMiss':        eff.firstHitMiss = true; break;
            case 'noHealBetweenWaves':  eff.noHealBetweenWaves = true; break;
            case 'disableOtherPassives':eff.disableOtherPassives = true; break;
        }
        // Effets secondaires (items légendaires à double malédiction)
        if (c.xpMalus)   eff.xpMalus   += c.xpMalus;
        if (c.lootMalus) eff.lootMalus += c.lootMalus;
        if (c.label) eff.labels.push(c.label);
    }
    // Plafonner les malus % à 80% pour éviter les valeurs absurdes
    eff.xpMalus   = Math.min(0.8, eff.xpMalus);
    eff.lootMalus = Math.min(0.8, eff.lootMalus);
    eff.healMalus = Math.min(0.8, eff.healMalus);
    eff.bossWeak  = Math.min(0.8, eff.bossWeak);
    return eff;
}
window.getActiveCurseEffects = getActiveCurseEffects;

// ── EFFETS D'ANNEAUX ─────────────────────────────────────────────────────
// Agrège les `ringEffect` des accessoires équipés (combat + progression).
function getActiveRingEffects() {
    const eqItems = (typeof getEquippedItems === 'function') ? getEquippedItems() : {};
    const eff = {
        crit: 0,        // +% chance critique
        double: 0,      // +% chance double attaque
        dodge: 0,       // +% chance esquive
        bossDmg: 0,     // +% dégâts vs boss
        hpRegen: 0,     // +% régénération HP entre vagues
        xpGain: 0,      // +% XP gagnée
        lootChance: 0,  // +% chance de loot
        rareLoot: 0,    // +% chance de loot rare
        recovery: 0,    // -% temps de récupération musculaire
        questXp: 0,     // +% XP des quêtes
        firstShield: false, // encaisse le 1er coup
        compFailReduce: 0,  // -% risque d'échec missions compagnons
        compSpeed: 0,       // -% durée missions compagnons
        compStamina: 0,     // +% récup endurance compagnons
        labels: []
    };
    for (const item of Object.values(eqItems)) {
        if (!item || !item.ringEffect) continue;
        const e = item.ringEffect;
        switch (e.type) {
            case 'crit':        eff.crit       += e.value; break;
            case 'double':      eff.double     += e.value; break;
            case 'dodge':       eff.dodge      += e.value; break;
            case 'bossDmg':     eff.bossDmg    += e.value; break;
            case 'hpRegen':     eff.hpRegen    += e.value; break;
            case 'xpGain':      eff.xpGain     += e.value; break;
            case 'lootChance':  eff.lootChance += e.value; break;
            case 'rareLoot':    eff.rareLoot   += e.value; break;
            case 'recovery':    eff.recovery   += e.value; break;
            case 'questXp':     eff.questXp    += e.value; break;
            case 'firstShield': eff.firstShield = true; break;
            case 'compFailReduce': eff.compFailReduce += e.value; break;
            case 'compSpeed':      eff.compSpeed      += e.value; break;
            case 'compStamina':    eff.compStamina    += e.value; break;
            case 'compAll':
                eff.compFailReduce += e.value;
                eff.compSpeed      += e.value;
                eff.compStamina    += e.value;
                break;
        }
        if (e.label) eff.labels.push(e.label);
    }
    return eff;
}
window.getActiveRingEffects = getActiveRingEffects;



// v2052 : table de rareté par rang sortie de tryEquipmentDrop (aussi utilisée par les coffres de butin)
const _AWK_RANK_TABLES = [
    [0.80,  0.16,  0.04,  0.00,  0.00,  0.00],  // E
    [0.55,  0.28,  0.13,  0.04,  0.00,  0.00],  // D
    [0.38,  0.28,  0.22,  0.10,  0.02,  0.00],  // C
    [0.25,  0.24,  0.26,  0.16,  0.08,  0.01],  // B
    [0.15,  0.18,  0.26,  0.22,  0.16,  0.03],  // A
    [0.08,  0.13,  0.22,  0.25,  0.24,  0.08],  // S
    [0.04,  0.08,  0.18,  0.25,  0.30,  0.15],  // SS
    [0.02,  0.05,  0.13,  0.22,  0.33,  0.25],  // SSS
];
function tryEquipmentDrop(muscle, workoutQuality) {
    if (!getAdventureEnabled()) return null;
    const daily = getDailyDrops();
    // v1835 : les 4 premières séances d'un profil donnent un équipement à coup sûr
    // (ni le plafond du jour ni la chance de butin ne s'appliquent). Compteur par profil ;
    // un profil qui a déjà plus de 5 séances au premier passage n'est pas concerné.
    let _depart = false;
    try {
        const _ck = (typeof window._cleProfil === 'function') ? window._cleProfil('awakDropDepart') : 'awakDropDepart';
        const _n = parseInt(localStorage.getItem(_ck) || '0', 10) || 0;
        const _h = (typeof getWorkoutHistory === 'function' ? (getWorkoutHistory() || []) : []).length;
        if (_n < 4 && (_n > 0 || _h <= 5)) _depart = true;
        else if (_n === 0 && _h > 5) localStorage.setItem(_ck, '4');   // profil déjà lancé : on ferme
    } catch (e) { _awkE(e); }
    if (daily.count >= MAX_DROPS_PER_DAY && !_depart) return null;
    // v1537 : défis du Système — butin interdit / bonus de chance / butin garanti (avant : sans effet)
    let _garanti = null, _bonusDrop = 1;
    try { if (typeof window.awkDefiEffets === 'function' && window.awkDefiEffets().ban) return null; } catch (e) { _awkE(e); }
    try {
        _garanti = JSON.parse(localStorage.getItem('fitpro_guaranteed_drop') || 'null');
        const _db = JSON.parse(localStorage.getItem('fitpro_drop_bonus') || 'null');
        if (_db && (!_db.expiresAt || _db.expiresAt > Date.now())) _bonusDrop = _db.multiplier || 1;
        localStorage.removeItem('fitpro_drop_bonus');   // « prochaine séance » : utilisé maintenant
    } catch (e) { _awkE(e); }

    // ── Drop ultra-rare du Tome de l'Éveil (0.5%) ────────────────────
    // Conditions : avoir déjà une classe ET ne pas déjà avoir un tome
    try {
        const hasClass = !!localStorage.getItem('fitproRPGClass');
        const inv = getInventory();
        const hasTome = inv.some(e => e.itemId === 'tome_of_awakening');
        if (hasClass && !hasTome && Math.random() < 0.005) {
            const tome = _eqDb().find(i => i.id === 'tome_of_awakening');
            if (tome) {
                inv.unshift({ itemId: tome.id, obtainedAt: new Date().toISOString(), id: Date.now() });
                saveInventory(inv);
                daily.count++;
                saveDailyDrops(daily);
                return { item: tome, rarity: RARITIES.legendary, qualityScore: 1.0, effectiveRank: 5, isSpecial: true };
            }
        }
    } catch(e) { _awkE(e); }

    // ── Qualité de l'entraînement (0 à 1) ────────────────────────────
    // workoutQuality = { exerciseCount, durationSeconds, skipRatio }
    const wq = workoutQuality || {};
    const exCount    = Math.max(1, wq.exerciseCount || 1);
    const durationS  = Math.max(0, wq.durationSeconds || 0);
    const skipRatio  = Math.min(1, Math.max(0, wq.skipRatio || 0)); // 0 = aucun skip, 1 = tout skipé

    // Score basé sur le nombre d'exercices (1 ex = très faible, 8+ = max)
    const exScore = Math.min(1, (exCount - 1) / 7);

    // Score basé sur la durée (< 5min = très faible, 30min+ = max)
    const durationScore = Math.min(1, durationS / (30 * 60));

    // Malus de skip (0 = aucun malus, 1 = -70%)
    const skipMalus = 1 - (skipRatio * 0.70);

    // Score qualité final (0 à 1)
    const qualityScore = ((exScore * 0.4) + (durationScore * 0.6)) * skipMalus;

    // Chance de base qu'un drop se produise selon la qualité
    // Légère hausse : 1 exercice ~15%, entraînement complet ~85%
    let baseDrop = 0.15 + (qualityScore * 0.70);
    // 💍 ANNEAU : bonus de chance de loot
    if (typeof getActiveRingEffects === 'function') {
        const _r = getActiveRingEffects();
        if (_r.lootChance > 0) baseDrop = baseDrop * (1 + _r.lootChance);
    }
    // ☠️ MALÉDICTION : réduction de la chance de loot
    if (typeof getActiveCurseEffects === 'function') {
        const _c = getActiveCurseEffects();
        if (_c.lootMalus > 0) baseDrop = baseDrop * (1 - _c.lootMalus);
    }
    baseDrop *= _bonusDrop;
    if (!_garanti && !_depart && Math.random() > baseDrop) return null;

    // ── Rang du chasseur ── v1537 : même rang que l'affichage (avant : XP des muscles seule, SS 120 / SSS 200)
    const hunterRankIndex = getHunterRankIndex();

    // ── Table de probabilités par rang ────────────────────────────────
    // [common(E), uncommon(D), rare(C), superior(B), epic(A), legendary(S)]
    const rankTables = _AWK_RANK_TABLES;

    // La qualité d'entraînement pousse vers les raretés plus hautes
    // qualityScore > 0.7 : +1 rang effectif (jusqu'à S)
    // qualityScore < 0.3 : -1 rang effectif (jusqu'à E)
    let effectiveRank = hunterRankIndex;
    if (qualityScore >= 0.75) effectiveRank = Math.min(7, effectiveRank + 1);
    else if (qualityScore <= 0.25) effectiveRank = Math.max(0, effectiveRank - 1);

    // 🎭 Phase 4 : Yuna Veilbreaker — rareLootBoost
    let rareLootMult = 1;
    let doubleDropChance = 0;
    try {
        if (typeof awakCompanionsGetActiveBonuses === 'function') {
            const compBonus = awakCompanionsGetActiveBonuses();
            if (compBonus.rareLootBoost) rareLootMult = 1 + compBonus.rareLootBoost;
            if (compBonus.doubleDropChance) doubleDropChance = compBonus.doubleDropChance;
        }
    } catch(e) { _awkE(e); }

    // 🌀 SEN : bonus chance de loot rare (depuis les stats joueur)
    try {
        if (typeof window.awakComputeStatBonuses === 'function') {
            const bonuses = window.awakComputeStatBonuses();
            if (bonuses.rareLootBonus > 0) {
                rareLootMult += bonuses.rareLootBonus;
            }
        }
    } catch(e) { _awkE(e); }

    const baseTable = rankTables[effectiveRank];
    // Si Yuna est active, redistribuer les probas vers les hautes raretés
    const table = rareLootMult > 1
        ? baseTable.map((p, idx) => {
            // Renforcer rare/epic/legendary et réduire common
            if (idx === 0) return p / rareLootMult;
            return p * rareLootMult;
        })
        : baseTable;
    // Re-normaliser
    if (rareLootMult > 1) {
        const sum = table.reduce((s,v) => s+v, 0);
        for (let i = 0; i < table.length; i++) table[i] = table[i] / sum;
    }

    // Tirage de la rareté
    const roll = Math.random();
    let cumul = 0;
    const rarityOrder = ['common', 'uncommon', 'rare', 'superior', 'epic', 'legendary', 'mythic'];
    let rarity = 'common';
    for (let i = 0; i < rarityOrder.length; i++) {
        cumul += table[i];
        if (roll <= cumul) { rarity = rarityOrder[i]; break; }
    }

    // 🌳 COMPÉTENCES : amélioration de rareté selon les skills débloqués
    try {
        const sk = (typeof rpgGetActiveEffects === 'function') ? rpgGetActiveEffects() : {};
        // epicDropBonus : chance de promouvoir un drop rare/superior vers épique
        if (sk.epicDropBonus && (rarity === 'rare' || rarity === 'superior') && Math.random() < sk.epicDropBonus) {
            rarity = 'epic';
        }
        // legendaryDropBonus : chance de promouvoir un épique vers légendaire
        if (sk.legendaryDropBonus && rarity === 'epic' && Math.random() < sk.legendaryDropBonus) {
            rarity = 'legendary';
        }
        // epicToLegendary : un drop épique devient légendaire
        if (sk.epicToLegendary && rarity === 'epic' && Math.random() < sk.epicToLegendary) {
            rarity = 'legendary';
        }
    } catch(e) { _awkE(e); }

    // v1537 : butin garanti d'un défi réussi (rareté minimale), puis consommé
    if (_garanti && _garanti.minRarity) {
        const _ord = ['common', 'uncommon', 'rare', 'superior', 'epic', 'legendary', 'mythic'];
        if (_ord.indexOf(rarity) < _ord.indexOf(_garanti.minRarity)) rarity = _garanti.minRarity;
        try { localStorage.removeItem('fitpro_guaranteed_drop'); } catch (e) { _awkE(e); }
    }

    // ── Sélection de l'item ──────────────────────────────────────────
    // Les items 'riftOnly' ne droppent QUE dans les Failles (pas en séance normale).
    const allowRiftOnly = (typeof arguments !== 'undefined' && arguments.length > 0 && arguments[arguments.length-1] === 'rift');
    const dbPool = _eqDb().filter(i => allowRiftOnly ? true : !i.riftOnly);
    const candidates = dbPool.filter(i =>
        i.rarity === rarity && (i.muscle === muscle || i.muscle === 'Corps entier')
    );
    const pool = candidates.length > 0 ? candidates : dbPool.filter(i => i.rarity === rarity);
    if (!pool.length) return null;

    const item = pool[Math.floor(Math.random() * pool.length)];
    const inv = getInventory();
    inv.unshift({ itemId: item.id, obtainedAt: new Date().toISOString(), id: Date.now() });
    // v1536 : DOUBLE BUTIN (Yuna, compétences, passif du Souverain) — calculé mais jamais appliqué avant
    let bonusItem = null;
    try {
        const _fxD = (typeof rpgGetActiveEffects === 'function') ? rpgGetActiveEffects() : {};
        const _chD = Math.min(0.5, (doubleDropChance || 0) + (_fxD.doubleDropChance || 0));
        if (_chD > 0 && Math.random() < _chD) {
            bonusItem = pool[Math.floor(Math.random() * pool.length)];
            inv.unshift({ itemId: bonusItem.id, obtainedAt: new Date().toISOString(), id: Date.now() + 1 });
            if (typeof showToast === 'function') setTimeout(() => showToast('Double butin : ' + bonusItem.name + ' rejoint ton inventaire', 'success', 3500), 2500);
        }
    } catch (e) { _awkE(e); }
    saveInventory(inv);
    daily.count++;
    saveDailyDrops(daily);

    // Retourner aussi la qualité pour le modal
    if (_depart) { try { const _ck = (typeof window._cleProfil === 'function') ? window._cleProfil('awakDropDepart') : 'awakDropDepart'; localStorage.setItem(_ck, String((parseInt(localStorage.getItem(_ck) || '0', 10) || 0) + 1)); } catch (e) { _awkE(e); } }
    return { item, rarity: RARITIES[rarity], qualityScore, effectiveRank, bonusItem };
}

// ═══════════════════════════════════════════════════════════════════════
// RENDER
// ═══════════════════════════════════════════════════════════════════════
function renderAdventureDisabled() {
    return `<div style="background:linear-gradient(160deg,#0a0014,#00081a);border:1px solid rgba(168,85,247,0.2);border-radius:20px;padding:28px 20px;text-align:center;">
        <div style="font-size:0.6em;color:rgba(168,85,247,0.5);font-weight:700;text-transform:uppercase;letter-spacing:4px;margin-bottom:16px;">⚠ SYSTÈME ⚠</div>
        <div style="font-size:3em;margin-bottom:14px;">⚔️</div>
        <h2 style="color:white;font-size:1.15em;font-weight:900;margin-bottom:8px;">Mode Chasseur</h2>
        <p style="color:#7c8aa0;font-size:0.82em;line-height:1.6;margin-bottom:22px;">Active le mode aventure pour recevoir des défis du Système, obtenir des équipements et bâtir ton chasseur.</p>
        <div style="background:rgba(168,85,247,0.06);border:1px solid rgba(168,85,247,0.12);border-radius:14px;padding:14px;margin-bottom:20px;text-align:left;display:flex;flex-direction:column;gap:10px;">
            ${[['📜','Défis imposés','Accomplis-les ou subis les conséquences'],['🎒','Équipements','Gagne des items en t\'entraînant (max 2/jour)'],['🛡️','Sets légendaires','Complète des sets pour des bonus surpuissants']].map(([icon,title,desc])=>`
            <div style="display:flex;gap:10px;align-items:center;">
                <span style="font-size:1.2em;">${icon}</span>
                <div><div style="font-size:0.82em;font-weight:700;color:#e2e8f0;">${title}</div><div style="font-size:0.7em;color:#7c8aa0;">${desc}</div></div>
            </div>`).join('')}
        </div>
        <button onclick="setAdventureEnabled(true);renderAdventureTab();" style="width:100%;padding:15px;border-radius:14px;border:none;cursor:pointer;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:white;font-size:0.95em;font-weight:800;box-shadow:0 4px 24px rgba(124,58,237,0.4);">
            ⚔️ Éveiller le Mode Chasseur
        </button>
    </div>`;
}


// ═══════════════════════════════════════════════════════════════
// 🎭 AVATAR : Choix homme / femme
// ═══════════════════════════════════════════════════════════════
function toggleAvatarGender() {
    const current = localStorage.getItem('fitproAvatarGender') || 'homme';
    const next = current === 'homme' ? 'femme' : 'homme';
    localStorage.setItem('fitproAvatarGender', next);

    // Toast de confirmation
    if (typeof showToast === 'function') {
        const emoji = next === 'femme' ? '👩' : '👨';
        showToast(`${emoji} Avatar : ${next === 'femme' ? 'Femme' : 'Homme'}`, 'info', 1800);
    }

    // Re-render le VRAI modal d'équipement (rpgEquipModal)
    const rpgModal = document.getElementById('rpgEquipModal');
    if (rpgModal && typeof showRPGEquipmentModal === 'function') {
        // Récupérer l'onglet actif courant (equip/inventory)
        const activeTab = rpgModal.dataset.currentTab || 'equip';
        rpgModal.remove();
        showRPGEquipmentModal(activeTab);
    }

    // 🎴 La CARTE DU JOUEUR utilise aussi cet avatar comme fond : sans ce
    // re-rendu, le fond restait celui de l'ancien genre jusqu'au prochain
    // changement d'onglet.
    try { if (typeof renderGameTab === 'function') renderGameTab(); } catch (e) { _awkE(e); }
}
window.toggleAvatarGender = toggleAvatarGender;


// 👨‍👩‍👧 ONGLET FAMILLE — coopération familiale & duo, INDÉPENDANT du mode jeu.
// Monte les mêmes cartes que l'onglet Aventure (Boss Familial + Défis de Duo)
// mais sans aucune condition sur getAdventureEnabled() : accessible à tous,
// même si le RPG/Aventure est désactivé.
function renderFamilyTab() {
    const container = document.getElementById('familyContainer');
    if (!container) return;

    const profileCount = (window.AwakFamily && typeof window.AwakFamily.profileCount === 'function')
        ? window.AwakFamily.profileCount()
        : ((window.AwakFamilyBoss && typeof window.AwakFamilyBoss.profileCount === 'function')
            ? window.AwakFamilyBoss.profileCount() : 1);

    // Onglet Famille = réseau familial (relations typées). Le Boss Familial
    // reste exclusivement dans l'onglet Jeu.
    const familyCard = (window.AwakFamily && typeof window.AwakFamily.renderCard === 'function')
        ? window.AwakFamily.renderCard() : '';
    // ℹ️ goalCard/challengeCard restent CALCULÉES (le test de repli plus bas
    //    s'en sert), mais ne sont pas affichées ici : tout ce qui se fait à
    //    plusieurs est réuni dans le centre ✦ ENSEMBLE du pied de page.
    const goalCard = (window.AwakFamilyGoal && typeof window.AwakFamilyGoal.renderCard === 'function')
        ? window.AwakFamilyGoal.renderCard() : '';
    const feedCard = (window.AwakFamilyFeed && typeof window.AwakFamilyFeed.renderCard === 'function')
        ? window.AwakFamilyFeed.renderCard() : '';
    // ⚠️ duoGamesCard et challengeCard ne sont PLUS affichées directement
    // (leurs actions sont dans le menu d'une étoile), mais elles restent
    // calculées : le test de repli plus bas s'en sert pour savoir si la
    // famille a du contenu, avant d'afficher « Rien à afficher ».
    const duoGamesCard = (window.AwakGames && typeof window.AwakGames.renderFamilyCard === 'function')
        ? window.AwakGames.renderFamilyCard() : '';
    const nudgeCard = (window.AwakFamily && typeof window.AwakFamily.renderNudgeCard === 'function')
        ? window.AwakFamily.renderNudgeCard() : '';
    const challengeCard = (window.AwakFamilyChallenge && typeof window.AwakFamilyChallenge.renderCard === 'function')
        ? window.AwakFamilyChallenge.renderCard() : '';

    // En-tête de l'onglet
    // ⚠️ L'ancienne description annonçait « Bientôt : encouragez-vous et
    // progressez ensemble » — ces fonctions EXISTENT depuis longtemps
    // (encouragements, objectif commun, défis, jeux à deux).
    // En-tête aligné sur le langage des autres onglets : surtitre discret,
    // titre en police d'affichage, pas de paragraphe explicatif.
    let html = '<div class="awk-entete" data-echelle-garder style="border-left:2px solid #60a8f0;padding-left:11px;margin-bottom:14px;">'
        + '<div style="font-size:0.56em;letter-spacing:2.5px;color:#60a8f0;font-weight:900;">LES TIENS</div>'
        + '<h2 style="font-size:1.15em;font-weight:900;color:#fff;margin:2px 0 0;'
        +   'font-family:var(--font-display),sans-serif;letter-spacing:0.5px;">Ma famille</h2>'
        + '</div>';

    // Cas : un seul profil → inviter à en créer un second
    if (profileCount < 2) {
        // v1784 : image « famille encore seule » (images/famille/vide.webp), sans rose
        html += '<div style="position:relative;overflow:hidden;border:1px solid rgba(96,168,240,0.3);border-radius:20px;text-align:center;background:#16233f;">'
            + '<img src="images/famille/vide.webp" alt="" style="display:block;width:100%;aspect-ratio:1200/720;object-fit:cover;object-position:50% 0;" onerror="this.style.display=\'none\'">'
            + '<div style="padding:4px 20px 22px;margin-top:-34px;position:relative;background:linear-gradient(180deg,rgba(22,35,63,0) 0,#16233f 34px);">'
            + '<div style="font-size:1.15em;font-weight:900;color:#fff;margin-bottom:6px;padding-top:30px;">La famille se construit à plusieurs</div>'
            + '<p style="font-size:0.84em;color:#b6c4d8;line-height:1.5;margin:0 0 16px;">Crée un profil pour chaque membre de ta famille. Vous pourrez bouger ensemble, vous encourager et relever des défis.</p>'
            + '<button onclick="if(typeof showCreateProfileModal===\'function\')showCreateProfileModal();else showProfileSelectionModal()" style="padding:13px 24px;border:none;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,#1d5fa8 0%,#60a8f0 100%);color:#fff;font-weight:900;font-size:0.92em;font-family:inherit;">Ajouter un membre</button>'
            + '</div></div>';
        container.innerHTML = html;
        return;
    }

    // 📣 Le fil d'activité passe dans un ACCORDÉON replié par défaut, pour ne pas
    // occuper tout l'écran (il peut contenir jusqu'à 15 séances).
    const feedAccordion = feedCard
        ? '<div class="accordion-section">'
          + '<div class="accordion-header" onclick="toggleSettingsAccordion(this)">'
          +   '<div class="accordion-title"><span>📣</span><span>Activité de la famille</span></div>'
          +   '<div class="accordion-icon">▼</div>'
          + '</div>'
          + '<div class="accordion-body"><div class="accordion-content">' + feedCard + '</div></div>'
          + '</div>'
        : '';
    // 🤝 Le défi d'équipe suit l'objectif commun : ce sont les deux actions
    // de coopération. Les défis compétitifs (1 contre 1) viennent après.
    const coopCard = (window.AwakFamilyChallenge && typeof window.AwakFamilyChallenge.renderCoopCard === 'function')
        ? window.AwakFamilyChallenge.renderCoopCard() : '';
    // ══════════════════════════════════════════════════════════════════
    // 🏠 HUB FAMILIAL
    // ------------------------------------------------------------------
    // Principe : ce qui a un ÉTAT reste visible (l'information change toute
    // seule et mérite un coup d'œil) ; ce qui est une ACTION devient un
    // bouton. Avant, 7 cartes s'empilaient en permanence — y compris les
    // grosses cartes d'invitation « lance un objectif / choisis un défi »,
    // qui ne servent qu'une fois mais occupaient l'écran à chaque visite.
    // Résultat : onglet court quand rien n'est en cours, riche quand la
    // famille est active.
    // ══════════════════════════════════════════════════════════════════

    // Une carte est « en cours » si son moteur signale un état actif.
    const goalActif = !!(window.AwakFamilyGoal && typeof window.AwakFamilyGoal.status === 'function'
        && window.AwakFamilyGoal.status());
    const coopActif = !!(window.AwakFamilyChallenge && typeof window.AwakFamilyChallenge.coopStatus === 'function'
        && window.AwakFamilyChallenge.coopStatus());

    // ✦ La Constellation ouvre l'onglet : le foyer d'un coup d'œil.
    // ⚠️ Cette déclaration avait été supprimée par erreur en v889 avec le
    // code mort de la rangée de boutons — `constCard` restait utilisée plus
    // bas, ce qui levait une ReferenceError et VIDAIT tout l'onglet Famille.
    const constCard = (window.AwakFamily && typeof window.AwakFamily.renderConstellation === 'function')
        ? window.AwakFamily.renderConstellation() : '';

    // (Le constructeur de boutons et la rangée d'actions ont été retirés en
    //  v889 : la Constellation porte désormais toutes ces actions.)

    // 🧹 ALLÉGEMENT (v889) — la Constellation couvre désormais :
    //   membres et activité (étoiles), encourager / jouer / défier (menu de
    //   l'étoile), objectif commun (anneau) et défi d'équipe (étoile centrale).
    // La rangée de boutons faisait donc doublon avec ses propres zones
    // cliquables : elle est retirée. Les cartes d'objectif et de défi d'équipe
    // ne s'affichent QUE si elles sont actives — c'est là qu'on suit la
    // progression en détail, ce que l'anneau ne montre qu'en pourcentage.
    // « Ma famille » reste : elle seule permet d'AJOUTER un membre.
    // 🧹 « Ma famille » et le journal sont désormais dans des MODALES ouvertes
    // depuis le pied de la constellation (v900). Ne restent affichées que les
    // cartes qui montrent une progression EN COURS — l'anneau donne un
    // pourcentage, ces cartes donnent le détail par membre.
    // 🧹 PLUS AUCUNE CARTE SOUS LA CONSTELLATION (v902).
    // Tout est atteignable depuis elle :
    //   · objectif commun   → anneau vert
    //   · défi d'équipe     → étoile centrale
    //   · encourager        → menu d'une étoile
    //   · encouragements reçus → bandeau du pied (si présents)
    //   · ma famille / journal → boutons du pied
    // ✦ v1219 : nouveautés + message reçu AU-DESSUS du ciel ; constellation de
    // la semaine + « en cours » EN DESSOUS (family-sky.js) — l'écran n'est plus
    // à moitié vide, et ce qui se passe se voit sans ouvrir de fenêtre.
    const _sky = window.AwakFamilySky || null;
    let _enfant = false;
    try { _enfant = !!(window.AwakYouth && AwakYouth.isChild && AwakYouth.isChild()); } catch (e) { _awkE(e); }
    if (_sky && _enfant) { try { html += _sky.avant(); } catch (e) { _awkE(e); } }   // v1709 : adulte → dans « Ensemble »
    if (_enfant) {
        // 🧒 v1346 : version ENFANT allégée (7 blocs → 4) : le ciel (qui montre déjà qui
        // a bougé) avec ses jeux, « Bouger ensemble », puis la constellation de la semaine.
        // Sans tableau « Notre semaine », barre Défis/Badges/Ma famille/Journal ni invitation à un défi.
        html += constCard;
        // v1694 : « Bouger ensemble » retiré pour l'enfant (onglet trop chargé) : ciel + jeux + constellation
        if (_sky) { try { html += (_sky.apresEnfant || _sky.apres)(); } catch (e) { _awkE(e); } }
    } else if (window.AwakFamPage) {
        // v1781 : page unique rangée par personne et par action (js/famille-page.js)
        try { html += AwakFamPage.render({ sky: _sky }); } catch (e) { _awkE(e); }
    } else {
        // v1709 : 3 sous-onglets (Ensemble · Enfants · Défis) — l'onglet était trop chargé.
        // Les trois volets sont dans le DOM ; seul l'actif est affiché (AwakFamSous).
        let pEns = '', pEnf = '', pDef = '';
        if (_sky) { try { pEns += _sky.avant(); } catch (e) { _awkE(e); } }
        // v1295 : « Notre semaine » — qui a bougé, jour par jour, avant le ciel
        try { if (window.AwakFamilyWeek) pEns += window.AwakFamilyWeek.render(); } catch (e) { _awkE(e); }
        window._awkFamSansBarre = true;
        try { pEns += (window.AwakFamily && typeof window.AwakFamily.renderConstellation === 'function') ? window.AwakFamily.renderConstellation() : constCard; } catch (e) { _awkE(e); pEns += constCard; }
        window._awkFamSansBarre = false;
        // v1683 : étoiles des enfants (récompenses)
        try { if (window.AwakEtoiles) pEnf += AwakEtoiles.carteParent(); } catch (e) { _awkE(e); }
        // v1767 : gérer les profils enfants (supprimer depuis un profil adulte)
        try { if (pEnf && typeof window.awakCarteProfilsEnfants === 'function') pEnf += window.awakCarteProfilsEnfants(); } catch (e) { _awkE(e); }
        // Défis : Défis · Badges · Ma famille · Journal (avant : pied du ciel), jours, constellation, en cours
        const _ic = (n, c) => (window.AwakIcon ? AwakIcon.get(n, 20, c) : '');
        const _tuile = (fn, ico, c, titre, det) => '<button onclick="' + fn + '" style="display:flex;align-items:center;gap:10px;min-width:0;padding:12px;border-radius:13px;cursor:pointer;font-family:inherit;text-align:left;background:#12161c;border:1px solid rgba(255,255,255,0.07);min-height:auto;">'
            + '<span style="flex-shrink:0;display:inline-flex;">' + _ic(ico, c) + '</span>'
            + '<span style="min-width:0;"><span style="display:block;font-size:0.78em;font-weight:800;color:#f1f5f9;">' + titre + '</span>'
            + '<span style="display:block;font-size:0.64em;color:#94a3b8;margin-top:2px;line-height:1.3;">' + det + '</span></span></button>';
        pDef += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px;">'
            + _tuile('AwakEnsembleOpen()', 'trophee', '#f472b6', 'Défis', 'Objectif commun, duels')
            + _tuile('AwakFamBadgesOpen()', 'etoile', '#fbbf24', 'Badges', 'Ceux de la famille')
            + _tuile('AwakFamilyManage()', 'groupe', '#93c5fd', 'Ma famille', 'Les membres')
            + _tuile('AwakFamilyFeedOpen()', 'liste', '#94a3b8', 'Journal', 'Qui a fait quoi')
            + '</div>';
        if (_sky) { try { pDef += _sky.apres(); } catch (e) { _awkE(e); } }
        // v1407 : « Ajouter un membre » reste visible (avant : seulement avec 1 profil —
        // pour ajouter un 3e ou un 4e membre, il fallait passer par le portrait de l'accueil)
        if (profileCount < (window.AWAK_MAX_PROFILS || 8)) {
            pDef += '<button onclick="if(typeof showCreateProfileModal===\'function\')showCreateProfileModal();else showProfileSelectionModal()" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0 0 12px;padding:8px;border-radius:10px;cursor:pointer;font-family:inherit;font-weight:700;font-size:0.76em;color:#94a3b8;background:transparent;border:none;min-height:auto;">'
                + ((window.AwakIcon && AwakIcon.get('groupe', 14, '#94a3b8')) || '') + '+ Ajouter un membre (' + profileCount + ' / ' + (window.AWAK_MAX_PROFILS || 8) + ')</button>';
        }
        const _ongl = [['ensemble', 'Ensemble'], ['enfants', 'Enfants'], ['defis', 'Défis']].filter(o => o[0] !== 'enfants' || pEnf);
        let _sous = window._awkFamSous || 'ensemble';
        if (!_ongl.some(o => o[0] === _sous)) _sous = 'ensemble';
        window._awkFamSous = _sous;
        html += '<div id="awakFamBarre" role="tablist">' + _ongl.map(o => '<button type="button" role="tab" data-fam-btn="' + o[0] + '" class="' + (o[0] === _sous ? 'actif' : '') + '" onclick="AwakFamSous(\'' + o[0] + '\')">' + o[1] + '</button>').join('') + '</div>'
            + '<div data-fam-p="ensemble"' + (_sous === 'ensemble' ? '' : ' hidden') + '>' + pEns + '</div>'
            + (pEnf ? '<div data-fam-p="enfants"' + (_sous === 'enfants' ? '' : ' hidden') + '>' + pEnf + '</div>' : '')
            + '<div data-fam-p="defis"' + (_sous === 'defis' ? '' : ' hidden') + '>' + pDef + '</div>';
    }

    // Filet de sécurité
    if (!constCard && !familyCard && !nudgeCard && !challengeCard && !goalCard && !feedCard && !duoGamesCard && !coopCard) {
        html += '<div style="padding:20px;text-align:center;color:#8391a7;font-size:0.85em;">Rien à afficher pour le moment.</div>';
    }

    container.innerHTML = html;
}

// Rafraîchit la vue coopérative où qu'elle soit affichée (onglet Jeu ET/OU
// onglet Famille). Les actions des cartes (attaque, réclamation, liaison…)
// appellent cette fonction pour que les deux onglets restent synchronisés.
function refreshCoopViews() {
    try { if (typeof renderFamilyTab === 'function') renderFamilyTab(); } catch (e) { _awkE(e); }
    try {
        const adv = document.getElementById('adventureContainer');
        if (adv && typeof renderAdventureTab === 'function' && typeof getAdventureEnabled === 'function' && getAdventureEnabled()) {
            renderAdventureTab();
        }
    } catch (e) { _awkE(e); }
}
window.renderFamilyTab = renderFamilyTab;
// v1709 : sous-onglets de Famille (adulte) — bascule sans tout redessiner
window.AwakFamSous = function (p) {
    const c = document.getElementById('familyContainer'); if (!c) return null;
    if (!c.querySelector('[data-fam-p="' + p + '"]')) p = 'ensemble';
    window._awkFamSous = p;
    c.querySelectorAll('[data-fam-p]').forEach(el => { el.hidden = el.getAttribute('data-fam-p') !== p; });
    c.querySelectorAll('[data-fam-btn]').forEach(b => { const on = b.getAttribute('data-fam-btn') === p; b.classList.toggle('actif', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    return p;
};
window.refreshCoopViews = refreshCoopViews;

function renderAdventureTab() {
    const container = document.getElementById('adventureContainer');
    if (!container) return;
    if (!getAdventureEnabled()) { container.innerHTML = renderAdventureDisabled(); return; }
    // 👨‍👩‍👧 Boss Familial — reste dans l'onglet Jeu. Les 💞 Défis de Duo ont
    // désormais leur onglet dédié « Duo » (renderFamilyTab), indépendant du jeu.
    // 👨‍👩‍👧 BOSS FAMILIAL : plus de carte ici — il est désormais un POINT
    // AMBRE sur la carte de l'Effacement (v1027), cliquable.
    // ⚠️ Le doublon affichait la même information à deux endroits,
    // dont l'un juste sous l'autre.
    const familyBossCard = '';
    // 🌌 AWAKENED Power Card est maintenant fusionnée dans la carte Profil (renderGameTab)
    // 🌀 Failles actives
    // 🗺️ LISTE DES FAILLES RETIRÉE (v864) : elles s'atteignent désormais
    // UNIQUEMENT par la Carte de l'Effacement — on touche une brèche pour
    // ouvrir son briefing. La fonction renderActiveRiftsCard() reste
    // disponible si l'on veut rétablir la liste un jour.
    const riftsCard = '';
    // 👹 Monstres échappés (Phase 3)
    // 🔴 MONSTRES ÉCHAPPÉS : plus de carte ici — ils sont désormais des
    // POINTS ROUGES sur la carte de l'Effacement (v1029), cliquables.
    const monstersCard = '';
    // 🎭 Compagnons (Phase 4)
    const companionsCard = '';
    // 🧪 Consommables (Phase 5)
    const consumablesCard = '';
    // v1818 : Alliés et Objets s'ouvrent depuis la Carte de Chasseur (tuiles), plus en bas de l'onglet
    void companionsCard; void consumablesCard;
    container.innerHTML = familyBossCard
        + monstersCard
        + riftsCard
        + (typeof renderChallengeSection==='function' ? renderChallengeSection() : '');
    if (typeof startChallengeTimer==='function') startChallengeTimer();
    try { if (typeof window.awakGrouperEnCours === 'function') window.awakGrouperEnCours(); } catch (e) { _awkE(e); }   // v1827
}

function showItemDetail(itemId, context, invId) {
    const item = getItemById(itemId);
    if (!item) return;
    const r = getRarityInfo(item.rarity), set = item.set ? getSetById(item.set) : null;
    const eq = getEquipped(), isEq = Object.values(eq).includes(invId);
    document.getElementById('itemDetailModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'itemDetailModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,0.88);display:flex;align-items:flex-end;justify-content:center;padding:0;';
    modal.innerHTML = `<div style="width:100%;max-width:460px;background:#0d0d0d;border-radius:20px 20px 0 0;padding:20px 18px 36px;border:1px solid ${r.color}28;border-bottom:none;box-shadow:0 -8px 40px ${r.glow};animation:slideUpModal 0.28s cubic-bezier(0.34,1.2,0.64,1);max-height:88vh;overflow-y:auto;">
        <div style="width:36px;height:3px;background:#1a1a1a;border-radius:99px;margin:0 auto 18px;"></div>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
            <div style="width:52px;height:52px;border-radius:14px;flex-shrink:0;background:${r.bg};border:1.5px solid ${r.color}38;display:flex;align-items:center;justify-content:center;font-size:1.8em;box-shadow:0 0 14px ${r.glow};">${item.icon}</div>
            <div style="flex:1;">
                <div style="font-size:0.98em;font-weight:900;color:white;margin-bottom:4px;">${item.name}</div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    <span style="font-size:0.6em;font-weight:800;padding:2px 7px;border-radius:99px;background:${r.bg};color:${r.color};border:1px solid ${r.color}38;">RANG ${r.label} · ${r.labelFull}</span>
                    <span style="font-size:0.6em;font-weight:600;padding:2px 7px;border-radius:99px;background:rgba(255,255,255,0.03);color:#334155;">${SLOTS[item.slot]?.label}</span>
                </div>
            </div>
            <button onclick="document.getElementById('itemDetailModal').remove()" style="width:30px;height:30px;border-radius:50%;background:#111;border:1px solid #1a1a1a;color:#334155;font-size:0.95em;cursor:pointer;flex-shrink:0;">✕</button>
        </div>
        <div style="font-size:0.78em;color:#7c8aa0;margin-bottom:14px;line-height:1.6;">${item.description}</div>
        <div style="background:#0a0a0a;border-radius:14px;padding:12px;margin-bottom:12px;border:1px solid #1a1a1a;">
            <div style="font-size:0.56em;color:#1e293b;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:8px;">Statistiques</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                ${[['⚔️','STR','STR','#ef4444'],['⚡','AGI','AGI','#f59e0b'],['💚','END','END','#f472b6'],['💙','VIT','VIT','#60a5fa'],['👁️','PER','PER','#60a8f0'],['🌀','SEN','SEN','#cbd5e1']].map(([icon,label,key,c])=>`
                <div style="display:flex;align-items:center;gap:6px;background:#0d0d0d;padding:7px 9px;border-radius:10px;border:1px solid #1a1a1a;">
                    <span style="font-size:0.82em;">${icon}</span>
                    <span style="font-size:0.68em;color:#1e293b;flex:1;">${label}</span>
                    <span style="font-size:0.85em;font-weight:800;color:${(item.stats[key]||0)<0?'#f87171':c};">${(item.stats[key]||0)<0?'':'+'}${item.stats[key]||0}</span>
                </div>`).join('')}
            </div>
        </div>
        ${set?`<div style="background:rgba(245,158,11,0.05);border:1px solid rgba(245,158,11,0.12);border-radius:10px;padding:9px 11px;margin-bottom:12px;"><div style="font-size:0.62em;color:#f59e0b;font-weight:700;margin-bottom:2px;">${set.icon} Set : ${set.name}</div><div style="font-size:0.68em;color:#334155;">${set.description}</div></div>`:''}
        <div style="font-size:0.7em;color:#1e293b;font-style:italic;text-align:center;margin-bottom:16px;line-height:1.5;">${item.lore}</div>
        ${context==='inventory'&&invId?`<div style="display:flex;gap:8px;">${isEq?
            `<button onclick="unequipSlot('${item.slot}');renderAdventureTab();document.getElementById('itemDetailModal').remove();" style="flex:1;padding:13px;border-radius:14px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.18);color:#f87171;font-weight:700;cursor:pointer;font-size:0.83em;">✕ Déséquiper</button>` :
            `<button onclick="tryEquipWithFeedback(${invId},function(){document.getElementById('itemDetailModal')?.remove();});" style="flex:1;padding:13px;border-radius:14px;background:linear-gradient(135deg,${r.color},${r.color}bb);border:none;color:white;font-weight:800;cursor:pointer;font-size:0.85em;box-shadow:0 4px 14px ${r.glow};">⚔️ Équiper</button>`
        }</div>` : `<button onclick="document.getElementById('itemDetailModal').remove();" style="width:100%;padding:12px;border-radius:14px;background:#0a0a0a;border:1px solid #1a1a1a;color:#334155;font-weight:700;cursor:pointer;font-size:0.82em;">Fermer</button>`}
    </div><style>@keyframes slideUpModal{from{transform:translateY(60px);opacity:0}to{transform:translateY(0);opacity:1}}</style>`;
    modal.addEventListener('click', e=>{ if(e.target===modal) modal.remove(); });
    document.body.appendChild(modal);
}

function showDropModal(item, rarityInfo, qualityScore) {
    if (!item) return;
    // v1413 : sur l'écran de fin, l'équipement va dans « Butin de la séance » (« Voir » rouvre cette fenêtre)
    try { if (!window._awakFinVoir && window.AwakFin && window.AwakFin.objet(item, rarityInfo, qualityScore)) return; } catch (e) { _awkE(e); }
    // v1450 : ailleurs aussi, l'équipement sort d'un coffre (« Voir l'objet » rouvre cette fenêtre)
    try { if (!window._awakFinVoir && typeof window.awakCoffreEquipement === 'function' && window.awakCoffreEquipement(item, rarityInfo, qualityScore)) return; } catch (e) { _awkE(e); }
    document.getElementById('dropModal')?.remove();

    const qScore = Math.round((qualityScore || 0.5) * 100);
    const qColor = qScore >= 75 ? '#22c55e' : qScore >= 50 ? '#f59e0b' : '#94a3b8';
    const qLabel = qScore >= 75 ? '⭐ Excellent' : qScore >= 50 ? '👍 Bon' : qScore >= 25 ? '😐 Faible' : '⚠️ Très faible';
    const qBars  = Math.round(qScore / 20); // 0 à 5 barres

    const modal = document.createElement('div');
    modal.id = 'dropModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,0.92);display:flex;align-items:center;justify-content:center;padding:20px;';
    modal.innerHTML = `<div style="width:100%;max-width:320px;background:#0a0a0a;border-radius:20px;padding:26px 18px;text-align:center;border:2px solid ${rarityInfo.color};box-shadow:0 0 60px ${rarityInfo.glow},0 0 120px ${rarityInfo.glow}40;animation:dropPop 0.5s cubic-bezier(0.34,1.56,0.64,1);">
        <div style="font-size:0.58em;color:${rarityInfo.color};font-weight:700;text-transform:uppercase;letter-spacing:4px;margin-bottom:12px;">✦ ITEM OBTENU · RANG ${rarityInfo.label} ✦</div>
        <div style="font-size:4em;margin-bottom:8px;filter:drop-shadow(0 0 18px ${rarityInfo.glow});animation:iconBounce 0.6s ease 0.15s both;">${item.icon}</div>
        <div style="font-size:1.1em;font-weight:900;color:white;margin-bottom:4px;">${item.name}</div>
        <div style="font-size:0.68em;padding:2px 10px;border-radius:99px;background:${rarityInfo.bg};color:${rarityInfo.color};border:1px solid ${rarityInfo.color}38;display:inline-block;margin-bottom:10px;font-weight:800;">${rarityInfo.labelFull}</div>
        <div style="font-size:0.75em;color:#334155;margin-bottom:8px;line-height:1.5;">${item.description}</div>
        ${item.passive ? `<div style="background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.18);border-radius:10px;padding:7px 10px;margin-bottom:10px;"><span style="font-size:0.62em;color:#22c55e;font-weight:700;text-transform:uppercase;letter-spacing:1px;">⚡ Passif</span><div style="font-size:0.7em;color:#4ade80;margin-top:2px;line-height:1.4;">${item.passive}</div></div>` : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:12px;">
            ${[['⚔️','STR','STR','#ef4444'],['⚡','AGI','AGI','#f59e0b'],['💚','END','END','#f472b6'],['💙','VIT','VIT','#60a5fa'],['👁️','PER','PER','#60a8f0'],['🌀','SEN','SEN','#cbd5e1']].map(([icon,label,key,c])=>`<div style="background:#111;border-radius:6px;padding:5px;border:1px solid #1a1a1a;"><span style="font-size:0.72em;">${icon}</span><span style="font-size:0.62em;color:#1e293b;"> ${label} </span><span style="font-size:0.75em;font-weight:800;color:${(item.stats[key]||0)<0?'#f87171':c};">${(item.stats[key]||0)<0?'':'+'}${item.stats[key]||0}</span></div>`).join('')}
        </div>
        <!-- Qualité de l'entraînement -->
        <div style="background:#111;border:1px solid #1a1a1a;border-radius:14px;padding:10px 12px;margin-bottom:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <span style="font-size:0.65em;color:#334155;font-weight:700;text-transform:uppercase;letter-spacing:1px;">Qualité séance</span>
                <span style="font-size:0.7em;color:${qColor};font-weight:800;">${qLabel}</span>
            </div>
            <div style="display:flex;gap:3px;">
                ${Array.from({length:5}, (_,i) => `<div style="flex:1;height:5px;border-radius:99px;background:${i < qBars ? qColor : '#1e293b'};"></div>`).join('')}
            </div>
        </div>
        <button onclick="document.getElementById('dropModal').remove();renderAdventureTab();" style="width:100%;padding:13px;border-radius:14px;border:none;cursor:pointer;background:linear-gradient(135deg,${rarityInfo.color},${rarityInfo.color}bb);color:white;font-size:0.9em;font-weight:800;box-shadow:0 4px 18px ${rarityInfo.glow};">🎒 Ajouter à l'inventaire</button>
    </div><style>@keyframes dropPop{from{transform:scale(0.7);opacity:0}to{transform:scale(1);opacity:1}}@keyframes iconBounce{0%{transform:scale(0)}60%{transform:scale(1.2)}100%{transform:scale(1)}}</style>`;
    modal.addEventListener('click', e=>{ if(e.target===modal) modal.remove(); });
    document.body.appendChild(modal);
    if (navigator.vibrate) {
        if (rarityInfo.id==='legendary') navigator.vibrate([100,50,100,50,200]);
        else if (rarityInfo.id==='epic')  navigator.vibrate([80,40,120]);
        else                              navigator.vibrate([60]);
    }
}

function initAdventureSystem() { /* Adventure is separate from RPG */ }

// ═══════════════════════════════════════════════════════════════════════
// MODAL ÉQUIPEMENT RPG — Accessible depuis l'onglet Jeu
// ═══════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════
// 🎯 POPUP DÉTAIL ITEM — par-dessus le modal d'équipement
// ═══════════════════════════════════════════════════════════════════════
// v1530 : COMPARAISON avec l'objet équipé au même emplacement
// Total de TOUT l'équipement avant / après l'échange (stats des objets + bonus
// de set à paliers), plus les deux objets côte à côte.
function awkTotauxEquip(parSlot) {
    const T = { STR:0, AGI:0, VIT:0, END:0, PER:0, SEN:0 }, sets = {}, actifs = [];
    Object.values(parSlot).forEach(it => {
        if (!it) return;
        for (const [k, v] of Object.entries(it.stats || {})) if (k in T) T[k] += v || 0;
        if (it.set) sets[it.set] = (sets[it.set] || 0) + 1;
    });
    for (const [sid, n] of Object.entries(sets)) {
        const s = getSetById(sid); if (!s || !s.bonuses) continue;
        for (const [seuil, b] of Object.entries(s.bonuses)) {
            if (n < parseInt(seuil)) continue;
            actifs.push(s.name + ' (' + seuil + ') : ' + String(b.desc || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim());
            for (const [k, v] of Object.entries(b.stats || {})) if (k in T) T[k] += v || 0;
        }
    }
    return { T, actifs };
}
function awkDeltaEquip(item, invId) {
    if (!item || !item.slot) return null;
    const eq = getEquipped();
    if (eq[item.slot] === invId) return null;
    const avantSlots = getEquippedItems(), apresSlots = Object.assign({}, avantSlots, { [item.slot]: item });
    const a = awkTotauxEquip(avantSlots), b = awkTotauxEquip(apresSlots);
    const d = {}; let total = 0;
    Object.keys(a.T).forEach(k => { d[k] = b.T[k] - a.T[k]; total += d[k]; });
    return { actuel: avantSlots[item.slot] || null, a, b, d, total };
}
window.awkDeltaEquip = awkDeltaEquip;
function awkComparaisonHTML(item, invId) {
    const D = awkDeltaEquip(item, invId);
    if (!D) return '';
    const HAUT = '#60a5fa', BAS = '#f87171', EGAL = '#64748b';
    const fl = (v) => v > 0
        ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="${HAUT}" style="vertical-align:-1px;"><path d="M12 5l7 9H5z"/></svg>`
        : v < 0 ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="${BAS}" style="vertical-align:-1px;"><path d="M12 19l7-9H5z"/></svg>` : '';
    const effet = { STR:v=>`${v>0?'+':''}${v}% dégâts`, AGI:v=>`${v>0?'+':''}${(v*0.5).toFixed(1).replace('.',',')}% critique`, VIT:v=>`${v>0?'+':''}${v}% double coup · défense`,
        END:v=>`${v>0?'+':''}${v*5} PV max`, PER:v=>`${v>0?'+':''}${v}% vs boss`, SEN:v=>`${v>0?'+':''}${v}% XP` };
    const carteObj = (it, titre, accent) => {
        if (!it) return `<div style="flex:1;min-width:0;border-radius:12px;padding:10px 8px;text-align:center;background:rgba(255,255,255,0.02);border:1px dashed rgba(255,255,255,0.14);">
            <div style="font-size:10.5px;color:#94a3b8;font-weight:800;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">${titre}</div>
            <div style="font-size:13px;color:#94a3b8;font-weight:700;padding:14px 0;">Emplacement libre</div></div>`;
        const ri = getRarityInfo(it.rarity);
        const st = Object.entries(it.stats || {}).filter(([, v]) => v).map(([k, v]) => `<span style="color:${v < 0 ? BAS : '#e2e8f0'};">${v > 0 ? '+' : ''}${v} ${k}</span>`).join(' · ');
        return `<div style="flex:1;min-width:0;border-radius:12px;padding:10px 8px;text-align:center;background:${ri.color}10;border:1.5px solid ${accent ? ri.color : ri.color + '55'};">
            <div style="font-size:10.5px;color:${accent ? ri.color : '#94a3b8'};font-weight:800;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">${titre}</div>
            <div style="font-size:2em;line-height:1;">${it.icon}</div>
            <div style="font-size:12.5px;font-weight:800;color:#f1f5f9;margin-top:6px;line-height:1.2;">${it.name}</div>
            <div style="font-size:11px;color:${ri.color};font-weight:700;margin-top:2px;">${(ri.labelFull || '').charAt(0) + (ri.labelFull || '').slice(1).toLowerCase()}</div>
            <div style="font-size:11px;margin-top:5px;line-height:1.35;font-weight:700;">${st || '<span style="color:#8391a7;">Aucune stat</span>'}</div>
            ${it.passive ? `<div style="font-size:10.5px;color:${it.cursed ? '#d8b4fe' : '#a3b1c2'};margin-top:5px;line-height:1.3;">${it.cursed ? 'Malédiction' : 'Passif'} : ${it.passive}</div>` : ''}
        </div>`;
    };
    const lignes = Object.keys(D.d).filter(k => D.a.T[k] || D.b.T[k]).map(k => {
        const v = D.d[k], c = v > 0 ? HAUT : v < 0 ? BAS : EGAL;
        return `<div style="display:grid;grid-template-columns:minmax(70px,auto) 1fr auto auto;gap:8px;align-items:center;padding:6px 0;border-top:1px solid rgba(255,255,255,0.05);font-variant-numeric:tabular-nums;">
            <span style="font-size:12px;font-weight:800;color:#94a3b8;">${k}</span>
            <span style="font-size:13px;color:#cbd5e1;font-weight:700;">${D.a.T[k]} <span style="color:#7c8aa0;">→</span> <b style="color:#f1f5f9;">${D.b.T[k]}</b></span>
            <span style="font-size:11px;color:${v ? c : EGAL};text-align:right;">${v ? effet[k](v) : ''}</span>
            <span style="min-width:44px;text-align:right;font-size:13.5px;font-weight:900;color:${c};">${fl(v)} ${v > 0 ? '+' : ''}${v}</span>
        </div>`;
    }).join('');
    const tc = D.total > 0 ? HAUT : D.total < 0 ? BAS : EGAL;
    const perdus = D.a.actifs.filter(x => D.b.actifs.indexOf(x) < 0), gagnes = D.b.actifs.filter(x => D.a.actifs.indexOf(x) < 0);
    const sets = (gagnes.length || perdus.length) ? `<div style="margin-top:8px;font-size:11.5px;line-height:1.45;">
        ${gagnes.map(x => `<div style="color:${HAUT};font-weight:700;">Bonus de set gagné · ${x}</div>`).join('')}
        ${perdus.map(x => `<div style="color:${BAS};font-weight:700;">Bonus de set perdu · ${x}</div>`).join('')}</div>` : '';
    return `<div style="margin-bottom:14px;">
        <div style="font-size:0.6em;color:#94a3b8;font-weight:800;letter-spacing:1.5px;margin-bottom:8px;">◈ COMPARAISON</div>
        <div style="display:flex;gap:8px;align-items:stretch;">
            ${carteObj(D.actuel, 'Équipé', false)}
            <div style="flex-shrink:0;display:flex;align-items:center;color:#7c8aa0;"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></div>
            ${carteObj(item, 'Celui-ci', true)}
        </div>
        <div style="margin-top:10px;background:#0a0e18;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:8px 12px 4px;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;padding-bottom:4px;">
                <span style="font-size:11px;color:#94a3b8;font-weight:800;letter-spacing:1px;text-transform:uppercase;">Ton équipement complet</span>
                <span style="font-size:13px;font-weight:900;color:${tc};">${D.total > 0 ? '+' : ''}${D.total} au total</span>
            </div>
            ${lignes || '<div style="font-size:12px;color:#8391a7;padding:6px 0;">Aucune différence de stats.</div>'}
        </div>
        ${sets}
    </div>`;
}

function showItemPopup(item, invId, equippedSlot) {
    if (!item) return;
    document.getElementById('itemPopupModal')?.remove();

    const r = getRarityInfo(item.rarity);
    const block = getEquipBlockReason(item);
    const isEquipped = equippedSlot !== null && equippedSlot !== undefined;
    const set = item.set ? getSetById(item.set) : null;

    const modal = document.createElement('div');
    modal.id = 'itemPopupModal';
    modal.className = 'modal active';
    modal.style.cssText = `position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:16px;animation:awakFadeIn 0.25s;`;

    // Stats à afficher (positives ET négatives pour les items maudits)
    const stats = Object.entries(item.stats || {}).filter(([_,v]) => v !== 0);

    modal.innerHTML = `
        <div style="max-width:380px;width:100%;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow-y:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(160deg,#0a0e18,#0F1014);border:1.5px solid ${r.color}55;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,0.6),0 0 40px ${r.glow};animation:slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1);">

            <!-- Header rareté -->
            <div style="background:linear-gradient(135deg,${r.color}25,${r.color}05);padding:18px 20px;text-align:center;border-bottom:1px solid ${r.color}30;position:relative;">
                <button onclick="document.getElementById('itemPopupModal').remove()" aria-label="Fermer" style="position:absolute;top:10px;right:10px;z-index:3;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.1);color:#94a3b8;cursor:pointer;font-size:0.9em;font-weight:700;display:flex;align-items:center;justify-content:center;">✕</button>

                <div style="font-size:3em;line-height:1;margin-bottom:8px;filter:drop-shadow(0 0 14px ${r.glow});">${item.icon}</div>
                <div style="font-weight:900;color:white;font-size:1.05em;line-height:1.3;margin-bottom:4px;">${item.name}</div>
                <div style="display:inline-block;background:${r.color}25;color:${r.color};border:1px solid ${r.color}50;padding:2px 8px;border-radius:6px;font-size:0.6em;font-weight:900;letter-spacing:1.5px;">${(r.labelFull || r.label || '').toUpperCase()}</div>
                ${isEquipped ? `<div style="margin-top:6px;display:inline-block;background:rgba(96,168,240,0.14);color:#93c5fd;border:1px solid rgba(96,168,240,0.4);padding:2px 9px;border-radius:99px;font-size:11px;font-weight:800;">Équipé</div>` : ''}
            </div>

            <!-- Corps -->
            <div style="padding:16px 20px;">
                ${(!isEquipped && invId !== null && invId !== undefined) ? awkComparaisonHTML(item, invId) : ''}
                <!-- Description -->
                <div style="font-size:0.78em;color:#cbd5e1;line-height:1.55;font-style:italic;margin-bottom:14px;text-align:center;">${item.description || ''}</div>

                <!-- Passif / Malédiction -->
                ${item.passive ? `
                <div style="background:${item.cursed?'rgba(168,85,247,0.10)':'rgba(96,168,240,0.07)'};border:1px solid ${item.cursed?'rgba(168,85,247,0.35)':'rgba(96,168,240,0.25)'};border-radius:12px;padding:10px 12px;margin-bottom:12px;">
                    <div style="font-size:11px;color:${item.cursed?'#c084fc':'#93c5fd'};font-weight:800;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:4px;">${item.cursed?'Malédiction':'Effet passif'}</div>
                    <div style="font-size:14px;color:${item.cursed?'#d8b4fe':'#e2e8f0'};line-height:1.4;font-weight:600;">${item.passive}</div>
                    ${item.cursed && item.curse && item.curse.label ? `<div style="margin-top:7px;padding-top:7px;border-top:1px solid rgba(168,85,247,0.2);font-size:0.72em;color:#f0abfc;font-weight:700;display:flex;align-items:center;gap:5px;"><span>⚠️</span> ${item.curse.label}</div>` : ''}
                </div>` : ''}

                <!-- 💍 Effet d'anneau -->
                ${item.ringEffect ? (() => {
                    const isCmd = ['compFailReduce','compSpeed','compStamina','compAll'].includes(item.ringEffect.type);
                    const ec = isCmd ? '#f5b942' : '#60a8f0';
                    const ecLight = isCmd ? '#fcd34d' : '#93c5fd';
                    const ecBg = isCmd ? 'rgba(245,185,66,0.10)' : 'rgba(96,168,240,0.08)';
                    const ecBd = isCmd ? 'rgba(245,185,66,0.4)' : 'rgba(96,168,240,0.3)';
                    const label = isCmd ? '👑 ANNEAU DE COMMANDEMENT' : '💍 EFFET D\'ANNEAU';
                    return `<div style="background:${ecBg};border:1px solid ${ecBd};border-radius:10px;padding:10px 12px;margin-bottom:12px;">
                        <div style="font-size:0.58em;color:${ec};font-weight:900;letter-spacing:2px;margin-bottom:4px;">${label}</div>
                        <div style="font-size:0.85em;color:${ecLight};line-height:1.4;font-weight:800;">${item.ringEffect.label}</div>
                    </div>`;
                })() : ''}

                <!-- Stats -->
                ${stats.length > 0 ? `
                <div style="margin-bottom:12px;">
                    <div style="font-size:0.6em;color:#94a3b8;font-weight:800;letter-spacing:1.5px;margin-bottom:6px;">◈ STATISTIQUES</div>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;">
                        ${stats.map(([k,v]) => {
                            const neg = v < 0;
                            const av = Math.abs(v);
                            // 🎯 Effet combat de chaque stat
                            const effects = {
                                STR: `${neg?'-':'+'}${av}% dgts`,
                                AGI: `${neg?'-':'+'}${(av*0.5).toFixed(1)}% crit`,
                                VIT: `${neg?'-':'+'}${av}% × 2 · défense`,
                                END: `${neg?'-':'+'}${av*5} HP max`,
                                PER: `${neg?'-':'+'}${av}% vs boss`,
                                SEN: `${neg?'-':'+'}${av}% XP`
                            };
                            const effectText = effects[k] || '';
                            const statColor = neg ? '#f87171' : r.color;
                            const effColor = neg ? '#f87171' : '#93c5fd';
                            return `
                            <div style="background:#0a0e18;border:1px solid ${neg?'rgba(239,68,68,0.25)':'rgba(255,255,255,0.06)'};border-radius:10px;padding:6px 4px;text-align:center;">
                                <div style="font-size:0.55em;color:#8391a7;font-weight:800;letter-spacing:0.5px;">${k}</div>
                                <div style="font-size:1em;color:${statColor};font-weight:900;line-height:1.1;">${neg?'':'+'}${v}</div>
                                ${effectText ? `<div style="font-size:0.48em;color:${effColor};font-weight:700;margin-top:2px;letter-spacing:0.3px;">${effectText}</div>` : ''}
                            </div>
                        `;
                        }).join('')}
                    </div>
                </div>` : ''}

                <!-- Set bonus -->
                ${set ? `
                <div style="background:rgba(168,85,247,0.08);border:1px solid rgba(168,85,247,0.25);border-radius:10px;padding:10px 12px;margin-bottom:12px;">
                    <div style="font-size:0.58em;color:#c084fc;font-weight:900;letter-spacing:2px;margin-bottom:4px;">🏛️ SET — ${set.name.toUpperCase()}</div>
                    <div style="font-size:0.7em;color:#cbd5e1;line-height:1.4;">${set.description || ''}</div>
                </div>` : ''}

                <!-- Actions -->
                <div style="display:flex;gap:8px;margin-top:14px;">
                    ${isEquipped ? `
                        <button onclick="unequipSlot('${equippedSlot}');renderAdventureTab();document.getElementById('itemPopupModal').remove();if(typeof window._rpgRefreshEquipView==='function')window._rpgRefreshEquipView();" style="flex:1;padding:13px;border-radius:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.13);color:#e2e8f0;font-weight:800;cursor:pointer;font-size:14px;font-family:inherit;">Déséquiper</button>
                    ` : (invId !== null && invId !== undefined ? (block ? `
                        <button disabled style="flex:1;padding:13px;border-radius:10px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.25);color:#f87171;font-weight:700;font-size:0.82em;">${block.reason === 'muscle_too_weak' ? '💪' : '🔒'} ${block.label}</button>
                    ` : `
                        <button onclick="tryEquipWithFeedback(${invId},function(){document.getElementById('itemPopupModal')?.remove();});" style="flex:1;padding:13px;border-radius:12px;background:linear-gradient(135deg,#1d5fa8,#60a8f0);border:none;color:#ffffff;font-weight:800;cursor:pointer;font-size:15px;font-family:inherit;box-shadow:0 6px 18px rgba(96,168,240,0.22);">Équiper</button>
                    `) : '')}
                </div>

                <!-- 🗑️ Bouton supprimer (seulement si non équipé et présent dans l'inventaire) -->
                ${(!isEquipped && invId !== null && invId !== undefined) ? `
                <button onclick="confirmDiscardItem(${invId}, '${(item.name || '').replace(/'/g, '\\\'')}', '${r.color}')" style="width:100%;margin-top:8px;padding:10px;border-radius:10px;background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.25);color:#f87171;font-weight:800;cursor:pointer;font-size:0.78em;letter-spacing:0.5px;display:flex;align-items:center;justify-content:center;gap:6px;">
                    Supprimer cet objet
                </button>` : ''}

                <button onclick="document.getElementById('itemPopupModal').remove()" style="width:100%;margin-top:8px;padding:10px;border-radius:10px;background:transparent;border:1px solid rgba(255,255,255,0.08);color:#94a3b8;font-weight:700;cursor:pointer;font-size:0.78em;">Fermer</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    // Click outside to close
    modal.addEventListener('click', e => {
        if (e.target === modal) modal.remove();
    });
}
window.showItemPopup = showItemPopup;

// 🗑️ Modal de confirmation pour la suppression d'un item
function confirmDiscardItem(invId, itemName, color) {
    document.getElementById('discardConfirmModal')?.remove();

    const modal = document.createElement('div');
    modal.id = 'discardConfirmModal';
    modal.className = 'modal active';
    modal.style.cssText = `position:fixed;inset:0;z-index:99995;background:rgba(0,0,0,0.92);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:20px;animation:awakFadeIn 0.2s;`;

    modal.innerHTML = `
        <div style="max-width:360px;width:100%;background:linear-gradient(160deg,#0a0e18,#0F1014);border:1.5px solid rgba(239,68,68,0.5);border-radius:14px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.7),0 0 40px rgba(239,68,68,0.2);animation:slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1);">

            <!-- Header rouge avec icône -->
            <div style="background:linear-gradient(135deg,rgba(239,68,68,0.25),rgba(239,68,68,0.05));padding:18px 20px;text-align:center;border-bottom:1px solid rgba(239,68,68,0.3);">
                <div style="font-size:2.6em;line-height:1;margin-bottom:6px;filter:drop-shadow(0 0 14px rgba(239,68,68,0.5));">🗑️</div>
                <div style="font-weight:900;color:white;font-size:1em;letter-spacing:0.5px;margin-bottom:4px;text-transform:uppercase;">SUPPRIMER L'ITEM ?</div>
                <div style="font-size:0.55em;color:#f87171;font-weight:900;letter-spacing:2.5px;text-transform:uppercase;">◈ ACTION IRRÉVERSIBLE ◈</div>
            </div>

            <!-- Corps -->
            <div style="padding:18px 20px;text-align:center;">
                <div style="font-size:0.85em;color:#cbd5e1;line-height:1.55;margin-bottom:12px;">Tu es sur le point de supprimer définitivement :</div>

                <div style="background:rgba(255,255,255,0.04);border:1px solid ${color}50;border-radius:10px;padding:12px;margin-bottom:14px;">
                    <div style="font-size:0.95em;font-weight:900;color:${color};line-height:1.3;">${itemName}</div>
                </div>

                <div style="font-size:0.72em;color:#f87171;font-weight:700;line-height:1.5;margin-bottom:16px;background:rgba(239,68,68,0.05);padding:8px 12px;border-radius:10px;border:1px solid rgba(239,68,68,0.2);">
                    ⚠️ Cette action ne peut pas être annulée. L'item sera perdu pour toujours.
                </div>

                <!-- Boutons -->
                <div style="display:flex;gap:8px;">
                    <button onclick="document.getElementById('discardConfirmModal').remove()" style="flex:1;padding:12px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#cbd5e1;font-weight:800;cursor:pointer;font-size:0.82em;letter-spacing:0.5px;">
                        ✕ Annuler
                    </button>
                    <button onclick="executeDiscardItem(${invId})" style="flex:1;padding:12px;border-radius:10px;background:linear-gradient(135deg,#dc2626,#ef4444);border:1px solid #ef4444;color:white;font-weight:900;cursor:pointer;font-size:0.85em;letter-spacing:1px;text-transform:uppercase;box-shadow:0 4px 16px rgba(239,68,68,0.4);">
                        🗑️ Supprimer
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    modal.addEventListener('click', e => {
        if (e.target === modal) modal.remove();
    });
}
window.confirmDiscardItem = confirmDiscardItem;

// Exécute la suppression après confirmation
function executeDiscardItem(invId) {
    const inv = getInventory();
    const entry = inv.find(e => e.id === invId);
    const item = entry ? getItemById(entry.itemId) : null;
    const itemName = item ? item.name : 'Item';

    const result = discardItem(invId);

    // Ferme les modals
    document.getElementById('discardConfirmModal')?.remove();
    document.getElementById('itemPopupModal')?.remove();

    if (result.success) {
        if (typeof showToast === 'function') {
            showToast(`🗑️ "${itemName}" supprimé`, 'info', 2000);
        }
        if (typeof vibrate === 'function') vibrate([30, 20, 30]);

        // Re-render les vues
        if (typeof renderAdventureTab === 'function') renderAdventureTab();
        // Si on est dans le modal d'équipement, le re-render aussi
        const rpgModal = document.getElementById('rpgEquipModal');
        if (rpgModal && typeof showRPGEquipmentModal === 'function') {
            const activeTab = rpgModal.dataset.currentTab || 'inventory';
            rpgModal.remove();
            showRPGEquipmentModal(activeTab);
        }
    } else {
        if (typeof showToast === 'function') {
            showToast(`⚠️ ${result.reason || 'Impossible de supprimer'}`, 'error', 2500);
        }
    }
}
window.executeDiscardItem = executeDiscardItem;

// 🧹 Modal de nettoyage en masse de l'inventaire
function openInventoryCleanupModal() {
    document.getElementById('inventoryCleanupModal')?.remove();

    const inv = getInventory();
    const eq = getEquipped();
    const equippedIds = new Set(Object.values(eq).filter(Boolean));

    // Grouper les items par rareté (seulement non équipés)
    const byRarity = {};
    inv.forEach(entry => {
        if (equippedIds.has(entry.id)) return; // skip équipés
        const item = getItemById(entry.itemId);
        if (!item) return;
        const rarity = item.rarity || 'common';
        if (!byRarity[rarity]) byRarity[rarity] = [];
        byRarity[rarity].push({ entry, item });
    });

    // Ordre d'affichage des raretés
    const rarityOrder = ['common', 'uncommon', 'rare', 'superior', 'epic', 'legendary', 'mythic'];
    const rarityRows = rarityOrder
        .filter(rar => byRarity[rar] && byRarity[rar].length > 0)
        .map(rar => {
            const r = getRarityInfo(rar);
            const items = byRarity[rar];
            return `<div style="background:rgba(255,255,255,0.02);border:1px solid ${r.color}40;border-radius:10px;padding:10px 12px;margin-bottom:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="color:${r.color};font-weight:900;font-size:0.75em;letter-spacing:1.5px;text-transform:uppercase;">${r.labelFull || r.label || rar}</span>
                        <span style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#cbd5e1;padding:2px 7px;border-radius:99px;font-size:0.6em;font-weight:800;">${items.length}</span>
                    </div>
                    <button onclick="confirmBulkDiscard('${rar}', ${items.length})" style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.3);color:#f87171;border-radius:6px;padding:4px 10px;font-size:0.62em;font-weight:900;cursor:pointer;letter-spacing:0.5px;">
                        🗑️ Tout supprimer
                    </button>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:3px;">
                    ${items.slice(0, 10).map(({item}) => `<span style="font-size:1.1em;filter:drop-shadow(0 0 4px ${r.glow});">${item.icon}</span>`).join('')}
                    ${items.length > 10 ? `<span style="font-size:0.65em;color:#94a3b8;align-self:center;margin-left:4px;">+${items.length - 10}</span>` : ''}
                </div>
            </div>`;
        })
        .join('');

    const totalNonEquipped = Object.values(byRarity).reduce((s, arr) => s + arr.length, 0);

    const modal = document.createElement('div');
    modal.id = 'inventoryCleanupModal';
    modal.className = 'modal active';
    modal.style.cssText = `position:fixed;inset:0;z-index:99996;background:rgba(0,0,0,0.92);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:16px;animation:awakFadeIn 0.25s;`;

    modal.innerHTML = `
        <div style="max-width:420px;width:100%;background:linear-gradient(160deg,#0a0e18,#0F1014);border:1.5px solid rgba(239,68,68,0.4);border-radius:14px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.7),0 0 40px rgba(239,68,68,0.15);max-height:85vh;display:flex;flex-direction:column;animation:slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1);">

            <!-- Header -->
            <div style="background:linear-gradient(135deg,rgba(239,68,68,0.18),rgba(239,68,68,0.04));padding:16px 20px;border-bottom:1px solid rgba(239,68,68,0.3);position:relative;flex-shrink:0;">
                <button onclick="document.getElementById('inventoryCleanupModal').remove()" aria-label="Fermer" style="position:absolute;top:10px;right:10px;z-index:3;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.1);color:#94a3b8;cursor:pointer;font-size:0.9em;font-weight:700;display:flex;align-items:center;justify-content:center;">✕</button>
                <div style="display:flex;align-items:center;gap:10px;">
                    <div style="font-size:2em;line-height:1;filter:drop-shadow(0 0 10px rgba(239,68,68,0.4));">🧹</div>
                    <div>
                        <div style="font-size:0.95em;font-weight:900;color:white;line-height:1.2;text-transform:uppercase;letter-spacing:0.5px;">Nettoyage Inventaire</div>
                        <div style="font-size:0.62em;color:#f87171;font-weight:900;letter-spacing:2px;text-transform:uppercase;margin-top:2px;">${totalNonEquipped} items non équipés</div>
                    </div>
                </div>
            </div>

            <!-- Corps scrollable -->
            <div style="padding:14px 16px;overflow-y:auto;flex:1;">
                ${rarityRows || `
                    <div style="text-align:center;padding:30px 20px;color:#94a3b8;font-size:0.85em;">
                        <div style="font-size:2.4em;margin-bottom:8px;opacity:0.6;">✨</div>
                        <div style="font-weight:700;">Inventaire propre !</div>
                        <div style="font-size:0.85em;color:#8391a7;margin-top:4px;">Aucun item à nettoyer.</div>
                    </div>
                `}

                ${totalNonEquipped > 0 ? `
                <div style="background:rgba(239,68,68,0.05);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:10px 12px;margin-top:8px;font-size:0.72em;color:#f87171;line-height:1.5;">
                    ⚠️ <strong>Action irréversible.</strong> Les items équipés sont protégés et ne peuvent pas être supprimés.
                </div>
                ` : ''}
            </div>

            <!-- Footer -->
            <div style="padding:12px 16px;border-top:1px solid rgba(255,255,255,0.06);flex-shrink:0;">
                <button onclick="document.getElementById('inventoryCleanupModal').remove()" style="width:100%;padding:11px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#cbd5e1;font-weight:800;cursor:pointer;font-size:0.82em;letter-spacing:0.5px;">
                    Fermer
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    modal.addEventListener('click', e => {
        if (e.target === modal) modal.remove();
    });
}
window.openInventoryCleanupModal = openInventoryCleanupModal;

// Confirmation pour suppression en masse par rareté
function confirmBulkDiscard(rarity, count) {
    const r = getRarityInfo(rarity);
    const rarityLabel = (r.labelFull || r.label || rarity).toUpperCase();

    const doDiscard = () => {
        const inv = getInventory();
        const eq = getEquipped();
        const equippedIds = new Set(Object.values(eq).filter(Boolean));

        let removedCount = 0;
        const newInv = inv.filter(entry => {
            if (equippedIds.has(entry.id)) return true; // garde équipés
            const item = getItemById(entry.itemId);
            if (!item) return true;
            const itemRarity = item.rarity || 'common';
            if (itemRarity === rarity) {
                removedCount++;
                return false;
            }
            return true;
        });

        saveInventory(newInv);

        if (typeof showToast === 'function') {
            showToast(`🗑️ ${removedCount} item(s) ${(r.label || rarity)} supprimé(s)`, 'info', 2500);
        }
        if (typeof vibrate === 'function') vibrate([40, 30, 60]);

        // Re-render le modal de nettoyage
        document.getElementById('inventoryCleanupModal')?.remove();
        openInventoryCleanupModal();

        // Re-render le modal d'équipement
        const rpgModal = document.getElementById('rpgEquipModal');
        if (rpgModal && typeof showRPGEquipmentModal === 'function') {
            const activeTab = rpgModal.dataset.currentTab || 'inventory';
            rpgModal.remove();
            showRPGEquipmentModal(activeTab);
        }

        if (typeof renderAdventureTab === 'function') renderAdventureTab();
    };

    if (typeof window.showConfirm === 'function') {
        window.showConfirm(
            `<strong style="color:${r.color}">${count} item(s)</strong> de rareté <strong style="color:${r.color}">${rarityLabel}</strong> seront supprimés définitivement. Cette action ne peut pas être annulée.`,
            doDiscard,
            null,
            {
                title: 'Supprimer en masse ?',
                subtitle: '◈ ACTION IRRÉVERSIBLE ◈',
                icon: '🗑️',
                confirmLabel: `🗑️ Supprimer ${count}`,
                cancelLabel: '↩ Annuler',
                danger: true
            }
        );
    } else {
        // Fallback
        if (confirm(`⚠️ Supprimer définitivement ${count} item(s) de rareté ${rarityLabel} ?\n\nCette action est irréversible.`)) {
            doDiscard();
        }
    }
}
window.confirmBulkDiscard = confirmBulkDiscard;



function showRPGEquipmentModal(defaultTab) {
    document.getElementById('rpgEquipModal')?.remove();

    let selectedInvId = null;
    let selectedItem  = null;
    let invRarityFilter = 'all'; // filtre d'inventaire par rareté ('all' ou un id de rareté)
    let invSlotFilter = 'all';   // filtre d'inventaire par emplacement ('all' ou un id de slot)

    // ─── Layout des slots autour du personnage ───────────────────────
    // L = gauche, R = droite (chaque côté = liste verticale)
    const _slotSvg = (p) => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
    const SLOT_LAYOUT_LEFT  = [
        { id:'head',      label:'TÊTE',     icon:'⛑️', svg:_slotSvg('<path d="M4 13a8 8 0 0 1 16 0"/><path d="M2 13h20"/><path d="M2 13v2a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2"/><line x1="12" y1="5" x2="12" y2="2"/>') },
        { id:'weapon',    label:'ARME',     icon:'⚔️', svg:_slotSvg('<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/>') },
        { id:'hands',     label:'MAINS',    icon:'🥊', svg:_slotSvg('<path d="M7 11V7a2 2 0 0 1 4 0v3"/><path d="M11 9a2 2 0 0 1 4 0v1"/><path d="M15 10a2 2 0 0 1 4 0v4a6 6 0 0 1-6 6h-2a5 5 0 0 1-3.6-1.5L4 15.5a1.8 1.8 0 0 1 2.5-2.5L8 14"/>') },
        { id:'legs',      label:'JAMBES',   icon:'🦵', svg:_slotSvg('<path d="M9 3v8l-1 10h3l1-7 1 7h3l-1-12V3"/>') },
        { id:'accessory', label:'ANNEAU',   icon:'💍', svg:_slotSvg('<circle cx="12" cy="14" r="6"/><path d="M9 8 8 3h8l-1 5"/>') },
    ];
    const SLOT_LAYOUT_RIGHT = [
        { id:'chest',     label:'TORSE',    icon:'🛡️', svg:_slotSvg('<path d="M12 3 5 6v6a9 9 0 0 0 7 8 9 9 0 0 0 7-8V6z"/>') },
        { id:'feet',      label:'PIEDS',    icon:'👟', svg:_slotSvg('<path d="M2 17h13l5-1c1-.2 2-1 2-2 0-1-1-1.5-2-2l-6-3-2-3H6l1 6-5 3z"/><path d="M2 17v2h20v-2"/>') },
    ];


    // ─── v1361 : habillage au goût du jour (palette cyan/neutre, libellés
    // en minuscules, grille d'inventaire compacte). Logique inchangée.
    const EQ_C = '#60a8f0', EQ_CL = '#93c5fd', EQ_LIGNE = 'rgba(255,255,255,0.08)', EQ_TXT2 = '#a3b1c2';
    const SLOT_NOMS = { head:'Tête', weapon:'Arme', hands:'Mains', legs:'Jambes', accessory:'Anneau', chest:'Torse', feet:'Pieds' };
    const _svgCoche = '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const _svgCadenas = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    const _svgPoubelle = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/></svg>';
    const _etiquette = (txt, bord) => `<div style="font-size:11px;color:#e2e8f0;font-weight:700;background:rgba(5,7,11,0.78);padding:1px 7px;border-radius:6px;border:1px solid ${bord || 'rgba(255,255,255,0.10)'};white-space:nowrap;">${txt}</div>`;

    // ─── Panneau personnage (avatar pleine largeur + emplacements par-dessus) ───
    function renderCharacterPanel() {
        const gender = localStorage.getItem('fitproAvatarGender') || 'homme';
        const path = gender === 'femme' ? 'images/avatars/avatar_femme.webp' : 'images/avatars/avatar_homme.webp';
        const toggleIcon = gender === 'femme' ? GENDER_SVG.homme : GENDER_SVG.femme;

        function renderFloatingSlot(slot, position) {
            const eqItems = getEquippedItems();
            const item = eqItems[slot.id];
            const r = item ? getRarityInfo(item.rarity) : null;
            const isCursed = item && item.cursed;
            const coul = item ? (isCursed ? '#a855f7' : r.color) : null;
            const fullSlot = [...SLOT_LAYOUT_LEFT, ...SLOT_LAYOUT_RIGHT].find(s => s.id === slot.id);
            const slotSvg = (fullSlot && fullSlot.svg) || '';
            return `<div style="position:absolute;${position};z-index:5;display:flex;flex-direction:column;align-items:center;gap:4px;">
                <div onclick="window._rpgEqSelectSlot('${slot.id}')" class="${isCursed ? 'cursed-slot' : ''}" style="
                    width:56px;height:56px;border-radius:12px;cursor:pointer;position:relative;
                    background:${item ? (isCursed ? 'rgba(168,85,247,0.16)' : r.bg) : 'rgba(8,10,14,0.72)'};
                    border:${item ? '1.5px solid ' + coul : '1px solid rgba(255,255,255,0.16)'};
                    ${item ? 'box-shadow:0 0 14px ' + (isCursed ? 'rgba(168,85,247,0.4)' : r.glow) + ';' : 'box-shadow:0 4px 12px rgba(0,0,0,0.45);'}
                    display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);">
                    ${item
                        ? `<span style="font-size:1.55em;line-height:1;">${item.icon}</span>
                           <span style="position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:50%;background:${coul};box-shadow:0 0 6px ${coul};"></span>`
                        : `<span style="color:#8d9cb1;display:flex;opacity:0.9;">${slotSvg}</span>`}
                </div>
                ${_etiquette(SLOT_NOMS[slot.id] || slot.label, item ? coul + '66' : null)}
            </div>`;
        }

        const coin = (pos) => `<div style="position:absolute;${pos};width:22px;height:22px;pointer-events:none;z-index:4;border-color:rgba(96,168,240,0.55);border-style:solid;border-width:0;"></div>`;
        return `
        <div style="position:relative;width:100%;aspect-ratio:1066/1476;min-height:490px;max-height:700px;overflow:hidden;border-radius:16px;background:#05070b;">
            <img src="${path}" alt="Avatar ${gender}"
                 style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;z-index:1;"
                 onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
            <div style="display:none;position:absolute;inset:0;align-items:center;justify-content:center;color:${EQ_TXT2};font-size:13px;text-align:center;">Avatar indisponible</div>
            <!-- Voiles : côtés (lisibilité des emplacements) + bas -->
            <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,7,11,0.55) 0%,transparent 22%,transparent 78%,rgba(5,7,11,0.55) 100%),linear-gradient(180deg,transparent 70%,rgba(5,7,11,0.6) 100%);pointer-events:none;z-index:2;"></div>

            ${renderFloatingSlot({id:'head'}, 'top:14px;left:12px')}
            ${renderFloatingSlot({id:'weapon'}, 'top:110px;left:12px')}
            ${renderFloatingSlot({id:'hands'}, 'top:206px;left:12px')}
            ${renderFloatingSlot({id:'legs'}, 'top:302px;left:12px')}
            ${renderFloatingSlot({id:'accessory'}, 'top:398px;left:12px')}
            ${renderFloatingSlot({id:'chest'}, 'top:14px;right:12px')}
            ${renderFloatingSlot({id:'feet'}, 'top:110px;right:12px')}

            <div style="position:absolute;top:206px;right:12px;z-index:5;display:flex;flex-direction:column;align-items:center;gap:4px;">
                <button onclick="window.toggleAvatarGender && window.toggleAvatarGender()" title="Changer d'avatar" aria-label="Changer d'avatar"
                        style="width:56px;height:56px;border-radius:12px;cursor:pointer;padding:0;
                               background:rgba(96,168,240,0.10);border:1px solid rgba(96,168,240,0.45);color:${EQ_CL};
                               display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.45);
                               backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);">
                    <span style="display:flex;width:28px;height:28px;">${toggleIcon.replace('width="17" height="17"', 'width="28" height="28"')}</span>
                </button>
                ${_etiquette('Avatar', 'rgba(96,168,240,0.35)')}
            </div>

            ${coin('top:10px;left:10px;border-top-width:1.5px;border-left-width:1.5px;border-top-left-radius:10px')}
            ${coin('top:10px;right:10px;border-top-width:1.5px;border-right-width:1.5px;border-top-right-radius:10px')}
            ${coin('bottom:10px;left:10px;border-bottom-width:1.5px;border-left-width:1.5px;border-bottom-left-radius:10px')}
            ${coin('bottom:10px;right:10px;border-bottom-width:1.5px;border-right-width:1.5px;border-bottom-right-radius:10px')}
        </div>`;
    }

    // ─── Barre de statistique ────────────────────────────────────────
    function statRow(label, val, color, icon) {
        const pct = Math.min(100, val);
        return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <span style="font-size:12.5px;color:${EQ_TXT2};font-weight:700;width:78px;flex-shrink:0;">${label}</span>
            <div style="flex:1;height:6px;background:rgba(255,255,255,0.06);border-radius:99px;overflow:hidden;">
                <div style="height:100%;width:${pct}%;background:${color};border-radius:99px;"></div>
            </div>
            <span style="font-size:14px;color:#e2e8f0;font-weight:800;width:28px;text-align:right;font-variant-numeric:tabular-nums;">${val}</span>
        </div>`;
    }

    function renderStatsPanel() {
        const st = getPlayerEquipStats();
        const setBonuses = getSetBonuses();
        const baseSt = { STR:10, AGI:10, VIT:10, END:10, PER:5, SEN:5 };
        return `
            ${statRow('Force',      baseSt.STR + (st.STR||0), '#f87171')}
            ${statRow('Agilité',    baseSt.AGI + (st.AGI||0), '#fbbf24')}
            ${statRow('Vitalité',   baseSt.VIT + (st.VIT||0), '#60a5fa')}
            ${statRow('Endurance',  baseSt.END + (st.END||0), '#34d399')}
            ${statRow('Perception', baseSt.PER + (st.PER||0), EQ_C)}
            ${statRow('Sens',       baseSt.SEN + (st.SEN||0), '#a78bfa')}
            ${setBonuses.length > 0 ? `
                <div style="margin-top:10px;padding-top:10px;border-top:1px solid ${EQ_LIGNE};">
                    ${setBonuses.map(sb => `
                        <div style="font-size:12.5px;color:#fbbf24;font-weight:800;margin-bottom:2px;">Set ${sb.set.name} (${sb.count})</div>
                        <div style="font-size:12.5px;color:#c4b5fd;line-height:1.4;margin-bottom:6px;">${sb.bonus.desc}</div>
                    `).join('')}
                </div>` : ''}`;
    }

    // ─── Grille d'inventaire ─────────────────────────────────────────
    function renderInventoryGrid() {
        const inv = getInventory();
        const eq = getEquipped();
        const equippedIds = new Set(Object.values(eq).filter(Boolean));
        const allItems = inv.map(entry => ({ entry, item: getItemById(entry.itemId) })).filter(x => x.item);
        if (allItems.length < 6) { invRarityFilter = 'all'; invSlotFilter = 'all'; }   // filtres masqués

        const rarityOrder = ['common','uncommon','rare','superior','epic','legendary','mythic'];
        const bySlotForRarity = invSlotFilter === 'all' ? allItems : allItems.filter(({item}) => item.slot === invSlotFilter);
        const counts = {};
        bySlotForRarity.forEach(({item}) => { counts[item.rarity] = (counts[item.rarity] || 0) + 1; });
        const presentRarities = rarityOrder.filter(r => counts[r] > 0);

        const filterBtn = (onclick, id, activeId, label, color, count) => {
            const on = activeId === id, c = color || EQ_C;
            return `<button onclick="${onclick}('${id}')" style="
                background:${on ? c + '22' : 'rgba(255,255,255,0.04)'};border:1px solid ${on ? c + 'aa' : EQ_LIGNE};
                color:${on ? c : EQ_TXT2};border-radius:99px;padding:6px 11px;font-size:12.5px;font-weight:700;font-family:inherit;
                cursor:pointer;white-space:nowrap;flex-shrink:0;min-height:0;">
                ${label}${count !== null ? ` <span style="opacity:0.65;font-variant-numeric:tabular-nums;">${count}</span>` : ''}
            </button>`;
        };
        const barre = (contenu) => `<div style="display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:0 2px 8px;scrollbar-width:none;">${contenu}</div>`;

        let rarityBar = filterBtn('window._rpgInvFilter', 'all', invRarityFilter, 'Toutes raretés', EQ_C, bySlotForRarity.length);
        presentRarities.forEach(r => {
            const info = getRarityInfo(r);
            const nom = (info.labelFull || r); rarityBar += filterBtn('window._rpgInvFilter', r, invRarityFilter, nom.charAt(0) + nom.slice(1).toLowerCase(), info.color, counts[r]);
        });

        const slotOrder = ['head','chest','hands','legs','feet','weapon','accessory'];
        const byRarityForSlot = invRarityFilter === 'all' ? allItems : allItems.filter(({item}) => item.rarity === invRarityFilter);
        const slotCounts = {};
        byRarityForSlot.forEach(({item}) => { slotCounts[item.slot] = (slotCounts[item.slot] || 0) + 1; });
        const presentSlots = slotOrder.filter(s => slotCounts[s] > 0);
        let slotBar = filterBtn('window._rpgInvSlotFilter', 'all', invSlotFilter, 'Tous les emplacements', EQ_C, byRarityForSlot.length);
        presentSlots.forEach(s => { slotBar += filterBtn('window._rpgInvSlotFilter', s, invSlotFilter, s === 'accessory' ? 'Accessoire' : (SLOT_NOMS[s] || s), EQ_C, slotCounts[s]); });

        const itemsList = allItems.filter(({item}) =>
            (invRarityFilter === 'all' || item.rarity === invRarityFilter) &&
            (invSlotFilter === 'all'   || item.slot   === invSlotFilter));

        // v1377 : LISTE (icône, nom, rareté · emplacement, stats) au lieu d'une
        // grille de petites cases muettes ; objets équipés d'abord, puis par
        // rareté décroissante. Filtres affichés seulement à partir de 6 objets.
        const _rangR = r => rarityOrder.indexOf(r);
        itemsList.sort((a, b) => (equippedIds.has(b.entry.id) - equippedIds.has(a.entry.id)) || (_rangR(b.item.rarity) - _rangR(a.item.rarity)));
        const _statsTxt = (item) => Object.entries(item.stats || {}).filter(([, v]) => v).map(([k, v]) =>
            `<span style="color:${v < 0 ? '#f87171' : '#cbd5e1'};">${v > 0 ? '+' : ''}${v} ${k}</span>`).join('<span style="color:#7c8aa0;"> · </span>');
        const grid = itemsList.length === 0
            ? `<div style="text-align:center;color:${EQ_TXT2};font-size:14px;padding:26px 10px;">${allItems.length ? 'Aucun objet pour ce filtre.' : 'Ton inventaire est vide. Entraîne-toi pour gagner des objets (2 par jour au maximum).'}</div>`
            : `<div style="display:flex;flex-direction:column;gap:6px;">
            ${itemsList.map(({entry, item}) => {
                const isEq = equippedIds.has(entry.id);
                const r2 = getRarityInfo(item.rarity);
                const block = !isEq ? getEquipBlockReason(item) : null;
                const nomR = (r2.labelFull || item.rarity); const rar = nomR.charAt(0) + nomR.slice(1).toLowerCase();
                const emp = item.slot === 'accessory' ? 'Accessoire' : (SLOT_NOMS[item.slot] || item.slot);
                const st = _statsTxt(item);
                // v1530 : gain / perte de stats si on l'équipe à la place de l'actuel
                const _dq = (!isEq && typeof awkDeltaEquip === 'function') ? awkDeltaEquip(item, entry.id) : null;
                const _cmp = !_dq ? '' : !_dq.actuel
                    ? `<span style="flex-shrink:0;font-size:11px;font-weight:800;color:#60a5fa;border:1px solid rgba(96,165,250,0.4);border-radius:99px;padding:2px 7px;">Libre</span>`
                    : _dq.total ? `<span style="flex-shrink:0;font-size:12px;font-weight:900;color:${_dq.total > 0 ? '#60a5fa' : '#f87171'};font-variant-numeric:tabular-nums;">${_dq.total > 0 ? '▴ +' : '▾ '}${_dq.total}</span>` : '<span style="flex-shrink:0;font-size:12px;font-weight:800;color:#8391a7;">=</span>';
                const etat = isEq
                    ? `<span style="flex-shrink:0;font-size:11px;font-weight:800;color:#ffffff;background:${EQ_C};border-radius:99px;padding:3px 8px;">Équipé</span>`
                    : block
                        ? `<span style="flex-shrink:0;display:flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:${EQ_TXT2};">${_svgCadenas}</span>`
                        : `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M9 6l6 6-6 6"/></svg>`;
                return `<div onclick="window._rpgEqInvSelect('${item.id}',${entry.id})" class="awk-inv-ligne" style="
                    display:flex;align-items:center;gap:11px;padding:9px 11px 9px 9px;border-radius:12px;cursor:pointer;
                    background:${isEq ? 'rgba(96,168,240,0.06)' : 'rgba(255,255,255,0.025)'};
                    border:1px solid ${isEq ? 'rgba(96,168,240,0.35)' : EQ_LIGNE};
                    border-left:3px solid ${r2.color};opacity:${block ? 0.6 : 1};">
                    <div style="width:42px;height:42px;border-radius:11px;flex-shrink:0;display:flex;align-items:center;justify-content:center;
                        background:${r2.bg};border:1px solid ${r2.color}55;font-size:1.35em;line-height:1;${block ? 'filter:grayscale(0.7);' : ''}">${item.icon}</div>
                    <div style="flex:1;min-width:0;">
                        <div style="font-size:14px;font-weight:800;color:#f1f5f9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.name}</div>
                        <div style="font-size:12px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                            <span style="color:${r2.color};font-weight:700;">${rar}</span><span style="color:#8391a7;"> · ${emp}</span>${item.cursed ? '<span style="color:#c084fc;font-weight:700;"> · Maudit</span>' : ''}
                        </div>
                        ${block ? `<div style="font-size:11px;margin-top:2px;color:${EQ_TXT2};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${block.label}</div>`
                            : (st ? `<div style="font-size:11px;margin-top:2px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;">${st}</div>` : '')}
                    </div>
                    ${_cmp}${etat}
                </div>`;
            }).join('')}
        </div>`;

        const filtres = allItems.length >= 6 ? barre(rarityBar) + barre(slotBar) : '';
        return filtres + grid;
    }

    function rebuild() {
        const m = document.getElementById('rpgEqContent');
        if (!m) return;
        m.innerHTML = renderFullLayout();
    }

    function renderFullLayout() {
        const nbObjets = getInventory().length;
        const nbEq = Object.values(getEquipped()).filter(Boolean).length;
        const titreSection = (txt) => `<div style="font-size:11px;color:${EQ_CL};font-weight:800;letter-spacing:1.5px;text-transform:uppercase;">${txt}</div>`;
        const carte = 'background:#12161c;border:1px solid ' + EQ_LIGNE + ';border-radius:16px;';
        return `
        <div style="padding:16px 16px 14px;border-bottom:1px solid ${EQ_LIGNE};display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="min-width:0;">
                <div style="font-size:19px;font-weight:800;color:#f1f5f9;line-height:1.15;">Équipement</div>
                <div style="font-size:12.5px;color:${EQ_TXT2};margin-top:3px;">${nbObjets} objet${nbObjets > 1 ? 's' : ''} · ${nbEq} équipé${nbEq > 1 ? 's' : ''} sur 7</div>
            </div>
            <button onclick="document.getElementById('rpgEquipModal').remove()" aria-label="Fermer" style="
                width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,0.06);border:1px solid ${EQ_LIGNE};color:#cbd5e1;
                cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center;padding:0;min-height:0;">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
        </div>

        <div style="flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px;">
            <div style="${carte}overflow:hidden;margin-bottom:12px;">${renderCharacterPanel()}</div>

            <div style="${carte}padding:14px 14px 8px;margin-bottom:12px;">
                <div style="margin-bottom:12px;">${titreSection('Statistiques et effets')}</div>
                ${renderStatsPanel()}
            </div>

            <div style="${carte}padding:14px 12px 12px;margin-bottom:14px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                    ${titreSection('Inventaire')}
                    ${nbObjets ? `<button onclick="openInventoryCleanupModal()" style="display:inline-flex;align-items:center;gap:5px;background:transparent;border:1px solid rgba(248,113,113,0.35);color:#f87171;border-radius:99px;padding:5px 11px;font-size:12.5px;font-weight:700;font-family:inherit;cursor:pointer;min-height:0;">${_svgPoubelle}Nettoyer</button>` : ''}
                </div>
                <div id="rpgInvGridContainer">${renderInventoryGrid()}</div>
            </div>
        </div>`;
    }

    // ─── Handlers globaux ────────────────────────────────────────────
    // 🔍 Filtre d'inventaire par rareté
    window._rpgInvFilter = function(rarityId) {
        invRarityFilter = rarityId;
        const invContainer = document.getElementById('rpgInvGridContainer');
        if (invContainer) {
            invContainer.innerHTML = renderInventoryGrid();
        } else {
            const m = document.getElementById('rpgEqContent');
            if (m) m.innerHTML = renderFullLayout();
        }
    };

    // 🔍 Filtre d'inventaire par emplacement
    window._rpgInvSlotFilter = function(slotId) {
        invSlotFilter = slotId;
        const invContainer = document.getElementById('rpgInvGridContainer');
        if (invContainer) {
            invContainer.innerHTML = renderInventoryGrid();
        } else {
            const m = document.getElementById('rpgEqContent');
            if (m) m.innerHTML = renderFullLayout();
        }
    };

    window._rpgEqSelectSlot = function(slotId) {
        const eqItems = getEquippedItems();
        const item = eqItems[slotId];
        if (item) {
            // 🎯 Ouvre une popup au-dessus du modal d'équipement
            showItemPopup(item, null, slotId);
        }
    };

    window._rpgEqInvSelect = function(itemId, invId) {
        const item = getItemById(itemId);
        if (!item) return;
        // 🎯 Ouvre une popup au-dessus du modal d'équipement
        showItemPopup(item, invId, null);
    };

    window._rpgEqEquipSelected = function() {
        if (!selectedInvId) return;
        if (typeof window.tryEquipWithFeedback === 'function') {
            window.tryEquipWithFeedback(selectedInvId, function() {
                selectedItem = null;
                selectedInvId = null;
                rebuild();
            });
        } else {
            const result = equipItem(selectedInvId);
            if (result && result.success) {
                selectedItem = null;
                selectedInvId = null;
                rebuild();
            }
        }
    };

    window._rpgRefreshEquipView = rebuild;

    // ─── Construire le modal ─────────────────────────────────────────
    const modal = document.createElement('div');
    modal.id = 'rpgEquipModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,0.95);display:flex;align-items:center;justify-content:center;padding:0;';

    modal.innerHTML = `
        <div id="rpgEqContent" style="
            width:100%;max-width:520px;height:100%;max-height:100vh;
            background:#0b0d12;
            display:flex;flex-direction:column;overflow:hidden;
            border-left:1px solid rgba(255,255,255,0.06);border-right:1px solid rgba(255,255,255,0.06);position:relative;">
            ${renderFullLayout()}
        </div>`;

    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
}

// ── Exposer les fonctions nécessaires globalement ─────────────────────
window.getAdventureEnabled   = getAdventureEnabled;
window.setAdventureEnabled   = setAdventureEnabled;
window.getInventory          = getInventory;
window.saveInventory         = saveInventory;
window.getEquipped           = getEquipped;
window.saveEquipped          = saveEquipped;
window.getDailyDrops         = getDailyDrops;
window.saveDailyDrops        = saveDailyDrops;
window.getItemById           = getItemById;
window.getRarityInfo         = getRarityInfo;
window.getSetById            = getSetById;
window.equipItem             = equipItem;
window.canEquipItem          = canEquipItem;
window.getHunterRankIndex    = getHunterRankIndex;
window.getItemRankValue      = getItemRankValue;
window.getRequiredRankLabel  = getRequiredRankLabel;

// Handler global avec feedback visuel — à utiliser partout à la place de equipItem()
window.tryEquipWithFeedback = function(invId, onSuccess) {
    const result = equipItem(invId);
    if (result.success) {
        if (typeof onSuccess === 'function') onSuccess();
        if (typeof renderAdventureTab === 'function') renderAdventureTab();
        if (typeof window._rpgRefreshEquipView === 'function') window._rpgRefreshEquipView();
    } else if (result.reason === 'slot_locked') {
        if (typeof showToast === 'function') showToast('Emplacement scellé par le Système : impossible de le changer pour l\'instant', 'error', 3200);
    } else if (result.reason === 'rank_too_low' || result.reason === 'muscle_too_weak') {
        const isMuscle = result.reason === 'muscle_too_weak';
        document.getElementById('rankBlockModal')?.remove();
        const m = document.createElement('div');
        m.id = 'rankBlockModal';
        m.style.cssText = 'position:fixed;inset:0;z-index:10200;background:rgba(0,0,0,0.88);display:flex;align-items:center;justify-content:center;padding:20px;';
        m.innerHTML = `<div style="width:100%;max-width:300px;background:#0d0d0d;border-radius:20px;padding:24px 20px;text-align:center;border:2px solid rgba(239,68,68,0.5);box-shadow:0 0 40px rgba(239,68,68,0.12);animation:dropPop 0.3s ease;">
            <div style="font-size:2.5em;margin-bottom:10px;">${isMuscle ? '💪' : '🔒'}</div>
            <div style="font-size:0.58em;color:rgba(239,68,68,0.7);font-weight:800;text-transform:uppercase;letter-spacing:3px;margin-bottom:8px;">
                ${isMuscle ? 'Muscle trop faible' : 'Rang insuffisant'}
            </div>
            <div style="font-size:0.95em;font-weight:800;color:white;margin-bottom:10px;">${result.itemName || ''}</div>
            <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:14px;padding:12px 14px;margin-bottom:14px;">
                <div style="font-size:0.78em;font-weight:700;color:#f87171;margin-bottom:4px;">⛔ ${result.label}</div>
                <div style="font-size:0.7em;color:#7c8aa0;line-height:1.6;">${result.detail}</div>
            </div>
            <div style="font-size:0.7em;color:#334155;margin-bottom:14px;line-height:1.55;">
                ${isMuscle
                    ? 'Entraîne ce groupe musculaire pour augmenter son niveau et déverrouiller cet équipement.'
                    : 'Continue de t\'entraîner pour augmenter ton rang de chasseur et débloquer cet équipement.'}
            </div>
            <button onclick="document.getElementById('rankBlockModal').remove()" style="width:100%;padding:11px;border-radius:14px;border:none;background:rgba(239,68,68,0.15);color:#f87171;font-weight:700;cursor:pointer;font-size:0.85em;">Compris</button>
        </div>`;
        m.addEventListener('click', e => { if (e.target === m) m.remove(); });
        document.body.appendChild(m);
    }
};
window.unequipSlot           = unequipSlot;
window.getEquipBlockReason   = getEquipBlockReason;   // v1539 : utilisé par la boutique et le butin du boss familial
window.getEquippedItems      = getEquippedItems;
window.getSetBonuses         = getSetBonuses;
window.getPlayerEquipStats   = getPlayerEquipStats;
// Octroie un item légendaire garanti (pour les Failles Anomalie / événements).
// Retourne { item, rarity, isSpecial } ou null.
function grantGuaranteedLegendary(muscle) {
    try {
        const pool = _eqDb().filter(i =>
            i.rarity === 'legendary' && (!muscle || i.muscle === muscle || i.muscle === 'Corps entier')
        );
        const fallback = _eqDb().filter(i => i.rarity === 'legendary');
        const chosen = (pool.length ? pool : fallback);
        if (!chosen.length) return null;
        const item = chosen[Math.floor(Math.random() * chosen.length)];
        const inv = getInventory();
        inv.unshift({ itemId: item.id, obtainedAt: new Date().toISOString(), id: Date.now() });
        saveInventory(inv);
        return { item, rarity: RARITIES.legendary, qualityScore: 1.0, effectiveRank: 5, isSpecial: true };
    } catch(e) { return null; }
}
window.grantGuaranteedLegendary = grantGuaranteedLegendary;

// v2052 : équipement trouvé dans un COFFRE DE BUTIN (fin de séance). Rareté tirée sur la
// table du rang du chasseur, décalée de 0 / 1 / 2 rangs selon le coffre (commun / rare / épique),
// jamais au-dessus de ce qu'il peut porter (rang item <= rang chasseur + 2). Hors plafond du jour.
function awakCoffreObjet(tierId) {
    try {
        if (!getAdventureEnabled()) return null;
        const hr = getHunterRankIndex();
        const bump = ({ common: 0, rare: 1, epic: 2 })[tierId] || 0;
        const table = _AWK_RANK_TABLES[Math.min(7, hr + bump)];
        const order = ['common', 'uncommon', 'rare', 'superior', 'epic', 'legendary'];
        let idx = 0, cumul = 0;
        const roll = Math.random();
        for (let i = 0; i < table.length; i++) { cumul += table[i]; if (roll <= cumul) { idx = i; break; } }
        idx = Math.min(idx, hr + 2, order.length - 1);
        let pool = [];
        for (let j = idx; j >= 0 && !pool.length; j--) {
            pool = _eqDb().filter(i => i.rarity === order[j] && !i.riftOnly && i.id !== 'tome_of_awakening');
            if (pool.length) idx = j;
        }
        if (!pool.length) return null;
        const item = pool[Math.floor(Math.random() * pool.length)];
        const inv = getInventory();
        inv.unshift({ itemId: item.id, obtainedAt: new Date().toISOString(), id: Date.now() + 7 });
        saveInventory(inv);
        return { item, rarity: RARITIES[order[idx]], qualityScore: 0.6 };
    } catch (e) { _awkE(e); return null; }
}
window.awakCoffreObjet = awakCoffreObjet;

window.tryEquipmentDrop      = tryEquipmentDrop;
window.renderAdventureTab    = renderAdventureTab;
window.showItemDetail        = showItemDetail;
window.showDropModal         = showDropModal;
window.initAdventureSystem   = initAdventureSystem;
window.showRPGEquipmentModal = showRPGEquipmentModal;

})(); // end IIFE
