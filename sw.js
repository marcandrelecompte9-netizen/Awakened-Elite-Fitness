// Awakened — Service Worker
// Enables full offline support and PWA installation
// Strategy: network-first for code files (HTML/JS/CSS), cache-first for assets (images/fonts)

const CACHE_NAME = 'awakened-v2080';
// v1586 : images d'exercices dans un cache DURABLE, jamais vidé à une mise à jour
// (avant : chaque déploiement les effaçait → retéléchargées, absentes hors ligne)
const IMG_CACHE = 'awakened-images';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/native.js',
  './js/essai.js',
  './js/exercises.js',
  './js/disciplines.js',
  './js/eveil.js',
  './js/exercise-visuals.js',
  './js/strength-standards.js',
  './js/system-cards.js',
  './js/story-events.js',
  './js/share-card.js',
  './js/app.js',
  './js/failles.js',
  './js/calendar-tab.js',
  './js/routine-blocks.js',
  './js/routine-builder.js',
  './js/etirements.js',
  './js/etoiles-enfants.js',
  './js/enfant-simple.js',
  './js/consignes-enfants.js',
  './js/recompenses-adultes.js',
  './js/icons.js',
  './js/no-emoji.js',
  './js/fermer.js',
  './js/stat-noms.js',
  './js/fenetres.js',
  './js/seuil.js',
  './js/qrcode.js',
  './js/partage-seance.js',
  './js/salle.js',
  './js/sports.js',
  './js/strength-balance.js',
  './js/analyse.js',
  './js/limitations.js',
  './js/custom-exercises.js',
  './images/calendar_banner.webp',
  './images/kiosk_bg.webp',
  './images/tree_bg.webp',
  './images/calendar_empty.webp',
  './js/awakening-tree.js',
  './js/ui-kit.js',
  './js/feature-map.js',
  './js/visite.js',
  './js/weekly-recap.js',
  './js/final-boss.js',
  './js/cine-finale.js',
  './js/cine-fin.js',
  './js/cine-chemin.js',
  './js/adventure.js',
  './js/economy.js',
  './js/challenges.js',
  './js/family-boss.js',
  './js/family-network.js',
  './js/family-challenge.js',
  './js/family-goal.js',
  './js/family-feed.js',
  './js/pre-workout-mood.js',
  './js/workout-games.js',
  './js/kids-games.js',
  './js/danse.js',
  './js/bilan-4sem.js',
  './js/home-pro.js',
  './js/profils-choix.js',
  './js/reglages-style.js',
  './js/hall-fame.js',
  './js/echelle.js',
  './js/seance-ecran.js',
  './js/regle-mesures.js',
  './js/photos-mesures.js',
  './js/back-button.js',
  './js/gestures.js',
  './js/rift-visuals.js',
  './js/musique.js',
  './js/family-sky.js',
  './js/family-week.js',
  './js/famille-page.js',
  './js/session-ux.js',
  './js/progress-tab.js',
  './js/progres-onglets.js',
  './js/dev-outils.js',
  './js/ressenti.js',
  './js/mission-semaine.js',
  './js/xp-fin.js',
  './js/fin-seance.js',
  './js/import-csv.js',
  './js/reglage-machine.js',
  './js/dev-temps.js',
  './js/mon-defi.js',
  './js/health-sync.js',
  './js/regle.js',
  './js/run-gps.js',
  './js/run-coach.js',
  './js/backup.js',
  './js/routine-print.js',
  './js/item-icons.js',
  './js/skill-tree.js',
  './js/nav-icons.js',
  './js/exercise-names.js',
  './js/group-workout.js',
  './js/duo.js',
  './js/youth-safety.js',
  './js/kids-programs.js',
  './js/senior-programs.js',
  './js/adaptive.js',
  './js/pain-mode.js',
  './js/recovery-mode.js',
  './data/items.js',
  './manifest.json?v=2080',
  './icons/icon-192.png?v=2080',
  './icons/icon-512.png?v=2080',
  './icons/icon-192-maskable.png?v=2080',
  './icons/icon-512-maskable.png?v=2080',
  // icon-1024.png : asset de soumission aux stores, volontairement hors du
  // précache (487 Ko). Reste dans manifest.json, récupérable à la demande.
  './images/banner_v4.webp',
  './images/banner_v4_mobile.webp',
  './images/kid/renard_salut.webp',
  './images/kid/renard_bravo.webp',
  './images/kid/renard_pouce.webp',
  './images/kid/renard_saut.webp',
  './images/kid/chemin_aventure.webp',
  './images/kid/chemin_montagnes.webp',
  './images/kid/chemin_chateau.webp',
  './images/kid/auto_ballon.webp',
  './images/kid/auto_dino.webp',
  './images/kid/auto_cerfvolant.webp',
  './images/kid/auto_planche.webp',
  './images/kid/auto_arcenciel.webp',
  './images/kid/auto_corde.webp',
  './images/kid/auto_pingouin.webp',
  './images/kid/auto_eclair.webp',
  './images/kid/auto_couronne.webp',
  './images/kid/auto_basket.webp',
  './images/kid/auto_etoile.webp',
  './images/kid/auto_medaille.webp',
  './images/kid/auto_grenouille.webp',
  './images/kid/auto_fusee.webp',
  './images/kid/auto_coeur.webp',
  './images/kid/auto_soleil.webp',
  './images/kid/auto_velo.webp',
  './images/kid/auto_trophee.webp',
  './images/kid/auto_licorne.webp',
  './images/kid/auto_basket2.webp',
  './images/kid/auto_planete.webp',
  './images/kid/auto_tortue.webp',
  './images/kid/auto_glace.webp',
  './images/kid/auto_sifflet.webp',
  './images/kid/auto_dauphin.webp',
  './images/kid/auto_chrono.webp',
  './images/kid/auto_baguette.webp',
  './images/kid/ex/ex_course.webp',
  './images/kid/ex/ex_crabe.webp',
  './images/kid/ex/ex_etoile.webp',
  './images/kid/ex/ex_marche_place.webp',
  './images/kid/ex/ex_rotation_tronc.webp',
  './images/kid/ex/ex_rotation_epaules.webp',
  './images/kid/ex/ex_rotation_hanches.webp',
  './images/kid/ex/ex_balancement_jambe.webp',
  './images/kid/ex/ex_clochepied.webp',
  './images/kid/ex/ex_rotation_bras.webp',
  './images/kid/ex/ex_pompes.webp',
  './images/kid/ex/ex_fente.webp',
  './images/kid/ex/ex_pont.webp',
  './images/kid/ex/ex_superman.webp',
  './images/kid/ex/ex_birddog.webp',
  './images/kid/ex/ex_deadbug.webp',
  './images/kid/ex/ex_snowangels.webp',
  './images/kid/ex/ex_ytw.webp',
  './images/kid/ex/ex_planche_laterale.webp',
  './images/kid/ex/ex_mountain.webp',
  './images/kid/ex/ex_crunch.webp',
  './images/kid/ex/ex_sumo.webp',
  './images/kid/ex/ex_chaise_mur.webp',
  './images/kid/ex/ex_inchworm.webp',
  './images/kid/ex/ex_marelle.webp',
  './images/kid/ex/ex_sauts_lateraux.webp',
  './images/kid/ex/ex_skipping.webp',
  './images/kid/ex/ex_talons_fesses.webp',
  './images/kid/ex/ex_pas_chasses.webp',
  './images/kid/ex/ex_burpee.webp',
  './images/kid/ex/ex_saut_longueur.webp',
  './images/kid/ex/ex_navette.webp',
  './images/kid/ex/ex_avion.webp',
  './images/kid/ex/ex_talon_pointe.webp',
  './images/kid/ex/ex_shoulder_taps.webp',
  './images/kid/ex/ex_pointes.webp',
  './images/kid/ex/ex_fire_hydrant.webp',
  './images/kid/ex/ex_donkey.webp',
  './images/kid/ex/ex_clamshell.webp',
  './images/kid/ex/ex_pompes_mur.webp',
  './images/kid/ex/ex_shadow.webp',
  './images/kid/ex/ex_garde.webp',
  './images/kid/ex/ex_cercles_bras.webp',
  './images/kid/ex/ex_chat_vache.webp',
  './images/kid/ex/ex_pompes_genoux.webp',
  './images/kid/ex/ex_squat.webp',
  './images/kid/ex/ex_planche.webp',
  './images/kid/ex/ex_genoux.webp',
  './images/kid/ex/ex_flamant.webp',
  './images/kid/ex/ex_grenouille.webp',
  './images/kid/ex/ex_kangourou.webp',
  './images/kid/ex/ex_ours.webp',
  './images/kid/ex/ex_serpent.webp',
  './images/kid/ex/yoga_arbre.webp',
  './images/kid/ex/yoga_chat.webp',
  './images/kid/ex/yoga_chien.webp',
  './images/kid/ex/yoga_cobra.webp',
  './images/kid/ex/yoga_grenouille.webp',
  './images/kid/ex/yoga_montagne.webp',
  './images/kid/ex/yoga_papillon.webp',
  './images/kid/ex/yoga_souris.webp',
  './images/avatars/kid_01.webp',
  './images/avatars/kid_02.webp',
  './images/avatars/kid_03.webp',
  './images/avatars/kid_04.webp',
  './images/avatars/kid_05.webp',
  './images/avatars/kid_06.webp',
  './images/avatars/kid_07.webp',
  './images/avatars/kid_08.webp',
  './images/avatars/kid_09.webp',
  './images/avatars/kid_10.webp',
  './images/avatars/kid_11.webp',
  './images/avatars/kid_12.webp',
  './images/avatars/kid_13.webp',
  './images/avatars/kid_14.webp',
  './images/avatars/kid_15.webp',
  './images/avatars/kid_16.webp',
  './images/avatars/kid_17.webp',
  './images/avatars/kid_18.webp',
  './images/avatars/avatar_homme.webp',
  './images/avatars/avatar_femme.webp',
  './js/vendor/chart.umd.min.js',
  './js/vendor/leaflet.js',
  './css/leaflet.css',
  './fonts/outfit-latin-400-normal.woff2',
  './fonts/outfit-latin-500-normal.woff2',
  './fonts/outfit-latin-600-normal.woff2',
  './fonts/outfit-latin-700-normal.woff2',
  './fonts/outfit-latin-800-normal.woff2',
  './fonts/outfit-latin-900-normal.woff2',
  './fonts/rajdhani-latin-600-normal.woff2',
  './fonts/rajdhani-latin-700-normal.woff2',
];

// v1623 : images d'interface (fonds, silhouettes, coffres, avatars, compagnons, ~3,5 Mo)
// mises en cache durable en arrière-plan à l'activation : disponibles hors ligne
// même si on ne les a jamais vues en ligne. (Les images d'exercices de la
// semaine sont préchargées par la page : awakPrechargerImages, exercise-visuals.js.)
const UI_IMAGES = [
  './images/Coffres/coffre_commun.webp',
  './images/Coffres/coffre_commun_ouvert.webp',
  './images/Coffres/coffre_epique.webp',
  './images/Coffres/coffre_epique_ouvert.webp',
  './images/Coffres/coffre_rare.webp',
  './images/Coffres/coffre_rare_ouvert.webp',
  './images/avatars/avatar_femme.webp',
  './images/avatars/avatar_homme.webp',
  './images/avatars/portrait_01.webp',
  './images/avatars/portrait_02.webp',
  './images/avatars/portrait_03.webp',
  './images/avatars/portrait_04.webp',
  './images/avatars/portrait_05.webp',
  './images/avatars/portrait_06.webp',
  './images/avatars/portrait_07.webp',
  './images/avatars/portrait_08.webp',
  './images/avatars/portrait_09.webp',
  './images/avatars/portrait_10.webp',
  './images/avatars/portrait_11.webp',
  './images/avatars/portrait_12.webp',
  './images/banner_v4.webp',
  './images/banner_v4_mobile.webp',
  './images/body/body_dos.webp',
  './images/body/body_face.webp',
  './images/calendar_banner.webp',
  './images/calendar_empty.webp',
  './images/card_bg_femme_v2.webp',
  './images/card_bg_homme_v2.webp',
  './images/carte_ville.webp',
  './images/combat_bg_v1.webp',
  './images/companions/chen.webp',
  './images/companions/elise.webp',
  './images/companions/kira.webp',
  './images/companions/marcus.webp',
  './images/companions/visage_marcus.webp', './images/companions/visage_kira.webp', './images/companions/visage_chen.webp', './images/companions/visage_elise.webp', './images/companions/visage_yuna.webp',
  './images/companions/yuna.webp',
  './images/constellation_bg.webp',
  './images/faille_fermee_bg.webp',
  './images/faille_ouverte.webp',
  './images/journal_bg.webp',
  './images/kiosk_bg.webp',
  './images/miroir_vide.webp',
  './images/salle_bg_v6.webp',
  './images/seuil_fond.webp',
  './images/tree_bg.webp',
];
// Clé de cache d'une image : sans « ?v=NNNN ». Avant, chaque build changeait l'URL
// (salle_bg_v5.webp?v=1621 → ?v=2016) et ajoutait une copie de plus dans le cache
// durable, sans jamais la retirer.
function cleImage(url) { return url.split('?')[0]; }
// v1654 : images REMPLACÉES sous le même nom → retirées une fois du cache durable,
// sinon le téléphone garde l'ancienne (ex. silhouette « Ton corps » décalée de ses zones).
// Ajouter ici tout fichier remplacé, et monter « rev ».
// v1730 : nouvelle bannière d'accueil et nouvelles icônes (logo) — même nom de fichier.
const IMAGES_REMPLACEES = { rev: 2080, fichiers: [
  // v2080 : images d'exercices 431-440 refaites (431 TRX Row, 432 TRX sprinter start, 433 TRX Squat, 434 TRX Y-fly et 439 Turkish Get-Up pas reçues)
  './images/exercises/Tuck_front_lever__tenue_.webp', './images/exercises/Tuck_Jump__saut_groupé_.webp', './images/exercises/Tuck_planche__tenue_.webp', './images/exercises/Tuck_planche_avancée__tenue_.webp', './images/exercises/V_ups.webp',
  // v2076 : images d'exercices 421-430 refaites (421 Tricep Machine dips, 424 TRX Chest Press, 428 TRX planche et 430 TRX rollout pas reçues)
  './images/exercises/Tricep_Pushdown_corde.webp', './images/exercises/TRX_Atomic_Push-up.webp', './images/exercises/TRX_Hamstring_Curl.webp', './images/exercises/TRX_Pike.webp', './images/exercises/TRX_pistol_squat.webp', './images/exercises/TRX_Push_up.webp',
  // v2075 : images d'exercices 411-420 refaites (413 Tire-bouchon, 414 Towel Pull-Up grip et 416 Tractions pronation pas reçues)
  './images/exercises/Tirage_vertical_large.webp', './images/exercises/Tire_Flip__retourné_de_pneu_.webp', './images/exercises/Traction_sur_barre_fixe.webp', './images/exercises/Tractions_supination.webp', './images/exercises/Treadmill_HIIT.webp', './images/exercises/Treadmill_Incline_Walk.webp', './images/exercises/Treadmill_Sprint.webp',
  // v2065 : images d'exercices 401-410 refaites (401 Straight Arm Pushdown et 404 T-Bar Row machine pas reçues)
  './images/exercises/Swiss_Ball_Crunch.webp', './images/exercises/Swiss_Ball_Pike.webp', './images/exercises/Tapis_roulant_intervalles.webp', './images/exercises/Thruster.webp', './images/exercises/Upright_Row_haltères.webp', './images/exercises/Tirage_nuque_prise_large.webp', './images/exercises/Tirage_poulie_basse_câble.webp', './images/exercises/Tirage_unilatéral_câble.webp',
  // v2040 : images d'exercices 391-400 refaites (396 Stair Climbing et 397 StairMaster pas reçues)
  './images/exercises/Squat_élastique.webp', './images/exercises/Squat_KB_sumo.webp', './images/exercises/Squat_Smith_machine.webp', './images/exercises/Squat_sumo.webp', './images/exercises/Squats_au_poids_du_corps.webp', './images/exercises/Step-Up_sur_banc.webp', './images/exercises/Step-ups.webp', './images/exercises/Stiff_Leg_Deadlift.webp',
  // v2039 : images d'exercices 381-390 refaites (385 Soulevé de terre et 388 Squat avant barre pas reçues)
  './images/exercises/Sled_Pull__tirage_traîneau_.webp', './images/exercises/Sled_Push__poussée_traîneau_.webp', './images/exercises/Sledgehammer_sur_pneu.webp', './images/exercises/Snatch_Grip_Shrug.webp', './images/exercises/Sprawl.webp', './images/exercises/Sprint_Intervals__fractionné_.webp', './images/exercises/Squat_bulgare.webp', './images/exercises/Squat_classique.webp',
  // v2030 : images d'exercices 371-380 refaites
  './images/exercises/Shrug_machine_trapèzes.webp', './images/exercises/Shrugs_barre.webp', './images/exercises/Shrugs_en_marche__Atlas_Stones_imitation_.webp', './images/exercises/Shrugs_haltères.webp', './images/exercises/Side_Crunch_au_sol.webp', './images/exercises/Single_leg_deadlift.webp', './images/exercises/Single_Leg_Glute_Bridge.webp', './images/exercises/Sirène_Mermaid.webp', './images/exercises/Sissy_Squat.webp', './images/exercises/Skater_jumps.webp',
  // v2029 : images d'exercices 361-370 refaites (369 Shoulder Press machine pas reçue)
  './images/exercises/Rowing_haltere_un_bras.webp', './images/exercises/Rowing_KB_renegade.webp', './images/exercises/Rowing_sprint.webp', './images/exercises/Rowing_Steady_State.webp', './images/exercises/Sandbag_Carry__portage_sac_de_sable_.webp', './images/exercises/Sandbag_Clean_Press.webp', './images/exercises/Sauts_mollets.webp', './images/exercises/Calf_raise_machine_assise.webp', './images/exercises/Shoulder_Press_Smith_machine.webp',
  // v2027 : images d'exercices 351-360 refaites (351 et 359 pas reçues)
  './images/exercises/Rear_Delt_machine.webp', './images/exercises/Relevé_de_jambes_machine.webp', './images/exercises/Reverse_Curl_barre.webp', './images/exercises/Reverse_Wrist_Curl.webp', './images/exercises/Romanian_deadlift.webp', './images/exercises/Romanian_Deadlift_barre.webp', './images/exercises/Rotation_obliques_machine.webp', './images/exercises/Rowing_élastique.webp',
  // v2026 : images d'exercices 341-350 refaites (343 et 345 pas reçues)
  './images/exercises/Pompes_larges.webp', './images/exercises/Power_Clean.webp', './images/exercises/Presse_épaules_unilatérale.webp', './images/exercises/Pseudo_planche_push_up.webp', './images/exercises/Pull-over_haltere.webp', './images/exercises/Pullover_machine.webp', './images/exercises/Push_Press.webp', './images/exercises/Rack_Pull_demi-soulevé.webp',
  // v2025 : images d'exercices 331-340 refaites (Pompes classiques et Pompes diamant : nouveaux fichiers)
  './images/exercises/Planche.webp', './images/exercises/Plate_Pinch.webp', './images/exercises/Pliés_pulsés.webp', './images/exercises/Pompes_declinees.webp', './images/exercises/Pompes_équilibre__mur_.webp', './images/exercises/Pompes_explosives.webp', './images/exercises/Pompes_genoux_lentes.webp',
  // v2024 : images d'exercices 321-330 refaites
  './images/exercises/Pallof_Press.webp', './images/exercises/Parallel_Bar_Knee_Raises.webp', './images/exercises/Pec_Deck_Butterfly.webp', './images/exercises/Pigeon_pose.webp', './images/exercises/Pike_push_up.webp', './images/exercises/Pistol_squat.webp', './images/exercises/Planche_courte.webp', './images/exercises/Planche_latérale_avec_rotation.webp', './images/exercises/Planche_latérale_dynamique.webp', './images/exercises/Planche_latérale.webp',
  // v2023 : images d'exercices 311-320 refaites
  './images/exercises/Neck_Pull.webp', './images/exercises/Nordic_hamstring_curl.webp', './images/exercises/Oiseau_halteres.webp', './images/exercises/Oiseau_inversé.webp', './images/exercises/Overhead_Extension_barre.webp', './images/exercises/Overhead_Press_barre.webp', './images/exercises/Overhead_press_élastique.webp', './images/exercises/Overhead_Slam.webp', './images/exercises/Overhead_squat.webp', './images/exercises/Overhead_Tricep_câble.webp',
  // v2022 : images d'exercices 301-310 refaites (302 et 306 pas reçues)
  './images/exercises/Medicine_Ball_Slam_rotatif.webp', './images/exercises/Medicine_Ball_V-Up.webp', './images/exercises/Mobilité_hanches_90_90.webp', './images/exercises/Mollets_debout_machine.webp', './images/exercises/Monster_walk.webp', './images/exercises/Mountain_climbers.webp', './images/exercises/Muscle_Up.webp', './images/exercises/Navette__Shuttle_Run_.webp',
  // v2020 : images d'exercices 281-290 refaites
  './images/exercises/Kettlebell_Snatch.webp', './images/exercises/Kettlebell_swing.webp', './images/exercises/Kettlebell_Windmill.webp', './images/exercises/Kickback_haltère.webp', './images/exercises/Kickback_triceps_câble.webp', './images/exercises/L_sit_groupé__tenue_.webp', './images/exercises/L_sit_groupé___tendu.webp', './images/exercises/L-Sit_Hold.webp', './images/exercises/Leg_raises.webp', './images/exercises/Man_maker.webp',
  // v2018 : images d'exercices 271-280 refaites (274 Incline_Bench_Press, déjà listée plus bas, refaite encore)
  './images/exercises/Hollow_rocks.webp', './images/exercises/Hyperextension_machine.webp', './images/exercises/Inchworm_avec_pompe.webp', './images/exercises/Incline_Shrug__banc_incliné_.webp', './images/exercises/Jackknife_Canif.webp', './images/exercises/Jump_Rope_Calf_Focus.webp', './images/exercises/Jump_squat.webp', './images/exercises/Kettlebell_Clean.webp', './images/exercises/Kettlebell_High_Pull.webp',
  // v2016 : images d'exercices 265-270 refaites + 3 refaites avec Esen (curl biceps, développé épaules assis, développé incliné haltères)
  './images/exercises/Hip_Abduction_machine.webp', './images/exercises/Hip_Adduction_machine.webp', './images/exercises/Hip_thrust_machine.webp', './images/exercises/Hollow_hold.webp', './images/exercises/Curl_biceps_haltères.webp', './images/exercises/Développé_militaire_haltères.webp', './images/exercises/Incline_Bench_Press.webp',
  // v1994 : images d'exercices 251-260 refaites
  './images/exercises/Front_lever_groupé.webp', './images/exercises/Glute_Ham_Raise.webp', './images/exercises/Glute_machine_abduction.webp', './images/exercises/Kettlebell_Goblet_Squat.webp', './images/exercises/Good_Morning.webp', './images/exercises/Good_morning_léger.webp', './images/exercises/Hack_Squat.webp', './images/exercises/Hack_squat_barre.webp',
  // v1989 : images d'exercices 232-250 refaites
  './images/exercises/Extensions_couché_barre.webp', './images/exercises/Farmer_Walk_on_Toes.webp', './images/exercises/Farmer_s_Walk.webp', './images/exercises/Fente_basse_ouverture_hanches.webp', './images/exercises/Fentes_arrière.webp', './images/exercises/Fentes_KB_overhead.webp', './images/exercises/Fentes_marchées_barre.webp', './images/exercises/Fentes_marchées.webp', './images/exercises/Finisher_gainage_actif.webp', './images/exercises/Finisher_planche.webp', './images/exercises/Finisher_planche_maximale.webp', './images/exercises/Finisher_pompes_lentes.webp', './images/exercises/Fire_hydrant.webp', './images/exercises/Flexions_de_poignets.webp', './images/exercises/Flexions_extensions_bras.webp',
  './images/story/rencontre_kira.webp', './images/story/rencontre_elise.webp', './images/story/rencontre_yuna.webp', './images/story/rencontre_chen.webp', './images/story/intro_duo_separes.webp', './images/story/intro_duo_entrainement.webp', './images/story/repos.webp', './images/story/victoire_duo.webp', './images/story/marchand.webp',
  './images/story/n3_regles_duo.webp', './images/story/n4_sentir_failles.webp', './images/story/n5_boulangerie.webp', './images/story/n7_pari.webp', './images/story/n11_deux_silences.webp', './images/story/repos_avant_faille.webp', './images/story/n21_question.webp', './images/story/n23_grimaces.webp', './images/story/face_effacement.webp', './images/story/dos_a_dos.webp', './images/story/n41_promesse.webp', './images/story/moment_suspendu.webp', './images/story/n57_caillou_rendu.webp', './images/story/n70_avant_fin.webp', './images/story/fin_ancre.webp', './images/story/rencontre_marcus.webp',
  // v1946 : scènes du scénario refaites (nouvelle Nyra), renard, onglet Jeu…
  './"images/exercises/Adduction_machine__int\303\251rieur_.webp"', './"images/exercises/Atlas_Stone_Lift__lev\303\251e_de_pierre_.webp"', './"images/exercises/Biceps_curl_\303\251lastique.webp"', './"images/exercises/Burpees_l\303\251gers.webp"', './"images/exercises/Coup_de_pied_lat\303\251ral_en_s\303\251rie.webp"', './"images/exercises/Curl_altern\303\251s.webp"', './"images/exercises/Curl_biceps_halt\303\250res.webp"', './"images/exercises/Curl_c\303\242ble_barre_droite.webp"', './"images/exercises/Curl_c\303\242ble_unilat\303\251ral.webp"', './"images/exercises/Curl_concentr\303\251.webp"', './"images/exercises/Curl_inclin\303\251.webp"', './"images/exercises/Curl_sur_banc_inclin\303\251.webp"', './"images/exercises/D\303\251velopp\303\251_Arnold.webp"', './"images/exercises/D\303\251velopp\303\251_couch\303\251_barre.webp"', './"images/exercises/D\303\251velopp\303\251_d\303\251clin\303\251_barre.webp"', './"images/exercises/D\303\251velopp\303\251_inclin\303\251_barre.webp"', './"images/exercises/D\303\251velopp\303\251_militaire_halt\303\250res.webp"', './"images/exercises/Dips_sur_barres_parall\303\250les.webp"', './"images/exercises/\303\211l\303\251vations_frontales.webp"', './"images/exercises/\303\211l\303\251vations_frontales_c\303\242ble.webp"', './"images/exercises/\303\211l\303\251vations_lat\303\251rales.webp"', './images/failles/inverted_reality.webp', './images/story/cocasse_1.webp', './images/story/cocasse_2.webp', './images/story/cocasse_3.webp', './images/story/cocasse_4.webp', './images/story/cocasse_5.webp', './images/story/cocasse_6.webp', './images/story/cocasse_7.webp', './images/story/cocasse_8.webp', './images/story/monde_efface.webp', './images/story/rencontre_1.webp', './images/story/rencontre_2.webp', './images/story/rencontre_3.webp', './images/story/rencontre_4.webp', './images/story/rencontre_5.webp', './images/story/rencontre_6.webp', './images/story/rencontre_7.webp', './images/story/rencontre_8.webp',
  './images/body/body_face.webp', './images/body/body_dos.webp',
  './images/banner_v4.webp', './images/banner_v4_mobile.webp',
  './images/progres/bandeau.webp',
  './images/progres/arbre.webp', './images/progres/analyse.webp', './images/progres/equilibre.webp', './images/progres/records.webp', './images/progres/corps.webp',
  './images/accueil/groupe.webp',
  './images/onglets/routines.webp',
  './images/accueil/reveil.webp', './images/accueil/douleur.webp', './images/salle/machines.webp',
  './images/sports/boxe.webp', './images/sports/calisthenie.webp', './images/sports/course.webp', './images/sports/hiit.webp', './images/sports/core.webp', './images/sports/yoga.webp',
  './images/accueil/jour_seance.webp', './images/accueil/jour_faite.webp', './images/accueil/jour_repos.webp',
  './images/Objets/skill_full_sets.webp', './images/Objets/skill_record_breaker.webp', './images/Objets/skill_long_breath.webp',
  './images/Objets/skill_ib_bloodlust.webp', './images/Objets/skill_ib_immortal.webp', './images/Objets/skill_ib_iron_skin.webp', './images/Objets/skill_ib_overpower.webp', './images/Objets/skill_ib_rampage.webp', './images/Objets/skill_ib_war_god.webp', './images/Objets/skill_sa_eclipse.webp', './images/Objets/skill_sa_void_blade.webp',
  './images/Objets/skill_apex_predator.webp', './images/Objets/skill_as_eagle_eye.webp', './images/Objets/skill_compound_pro.webp', './images/Objets/skill_iron_will.webp', './images/Objets/skill_limit_break.webp', './images/Objets/skill_prospector.webp', './images/Objets/skill_sa_critical.webp', './images/Objets/skill_sa_phantom.webp', './images/Objets/skill_sa_shadow_step.webp', './images/Objets/skill_sa_silent_hunt.webp', './images/Objets/skill_second_wind.webp', './images/Objets/skill_streak_lord.webp', './images/Objets/skill_tg_atlas.webp', './images/Objets/skill_transcendence.webp', './images/Objets/skill_vital_drain.webp', './images/Objets/skill_xp_surge.webp',
  './images/Objets/jeu_competences.webp', './images/Objets/jeu_equipement.webp',
  './images/onglets/course.webp', './images/onglets/defis.webp', './images/onglets/routines_vide.webp',
  './images/seance/tabata.webp', './images/seance/superset.webp', './images/seance/circuit.webp', './images/seance/amrap.webp',
  './images/famille/bandeau.webp', './images/famille/seance.webp', './images/famille/jeux.webp', './images/famille/vide.webp', './images/famille/tuile_defis.webp', './images/famille/tuile_badges.webp', './images/famille/tuile_etoiles.webp', './images/famille/tuile_jours.webp', './images/famille/tuile_liens.webp', './images/famille/tuile_journal.webp', './images/libre_bg_salon.webp', './images/famille/action_changer.webp', './images/famille/action_duel.webp', './images/famille/action_encourager.webp', './images/famille/action_equipe.webp', './images/famille/action_jouer.webp', './images/famille/action_profil.webp', './images/jeux/jeu_bingo.webp', './images/jeux/jeu_cartes.webp', './images/jeux/jeu_chipper.webp', './images/jeux/jeu_deathby.webp', './images/jeux/jeu_des.webp', './images/jeux/jeu_duel.webp', './images/jeux/jeu_egalisateur.webp', './images/jeux/jeu_emom.webp', './images/jeux/jeu_miroir.webp', './images/jeux/jeu_partage.webp', './images/jeux/jeu_planche.webp', './images/jeux/jeu_pyramide.webp', './images/jeux/jeu_relais.webp', './images/jeux/jeu_roi.webp', './images/jeux/jeu_v21159.webp', './images/jeux/jeu_yougo.webp', './images/jeux/enfant_animaux.webp', './images/jeux/enfant_chasseur.webp', './images/jeux/enfant_cirque.webp', './images/jeux/enfant_compte.webp', './images/jeux/enfant_miroir.webp', './images/jeux/enfant_ombres.webp', './images/jeux/enfant_statue.webp', './images/jeux/enfant_tresor.webp', './images/jeux/enfant_volcan.webp', './images/famille/badge_premier_duel.webp', './images/famille/badge_duelliste.webp', './images/famille/badge_champion.webp', './images/famille/badge_equipe.webp', './images/famille/badge_objectif.webp', './images/famille/badge_soutien.webp', './images/famille/badge_constellation.webp', './images/famille/badge_duo.webp', './images/famille/badge_ciel.webp', './images/famille/badge_astronomes.webp',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-192-maskable.png', './icons/icon-512-maskable.png', './icons/icon-1024.png'] };
function purgerRemplacees() {
  return caches.open(IMG_CACHE).then(cache => {
    const marque = new URL('./__purge_' + IMAGES_REMPLACEES.rev, self.registration.scope).href;
    return cache.match(marque).then(fait => fait ? null : Promise.all(IMAGES_REMPLACEES.fichiers.map(f =>
      cache.delete(new URL(f, self.registration.scope).href, { ignoreSearch: true })))
      .then(() => cache.put(marque, new Response('1'))));
  }).catch(() => {});
}
function estImage(url) { return /\/images\/|\.(webp|png|jpe?g|svg|gif)(\?|$)/i.test(url); }

// Identifie les fichiers critiques (code) → network-first pour avoir les MAJ immédiates
function isCodeFile(url) {
  // 🐛 `url.endsWith('./')` ne matchait JAMAIS : une URL réelle ne se termine
  // pas par « ./ ». La page racine du site (.../fitpro/) n'était donc pas
  // traitée comme du code → servie en CACHE-FIRST, donc figée sur une
  // ancienne version d'index.html même après déploiement.
  // 📱 manifest.json est TRAITÉ COMME DU CODE (network-first).
  // ⚠️ Servi depuis le cache, Android reconstruisait l'app installée avec
  //    l'ANCIEN manifest — donc toujours verrouillée en portrait, même après
  //    une réinstallation. Il doit toujours venir du réseau quand c'est possible.
  return /\.(html|js|css|webmanifest)(\?|$)/.test(url)
      || /manifest\.json(\?|$)/.test(url)
      || /\/(\?|$)/.test(url);
}

// Install — cache all core assets (résilient : un fichier manquant ne casse pas tout)
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      // Cache chaque asset individuellement pour qu'un 404 ne fasse pas échouer toute l'install
      // v2077 : mais un fichier de code coupé par le RÉSEAU annule l'installation → l'ancienne
      // version, complète, reste en place (avant : elle était effacée, l'app ne s'ouvrait plus hors ligne)
      return Promise.all(ASSETS.map(url => fetch(estImage(url) ? url : new Request(url, { cache: 'no-cache' })).then(r => {
        if (r.ok) return cache.put(url, r);
        console.warn('[SW] Asset non mis en cache:', url, r.status);
      }).catch(err => {
        if (isCodeFile(url)) throw err;
        console.warn('[SW] Asset non mis en cache:', url, err);
      })));
    }).then(() => self.skipWaiting())
  );
});

// Activate — clean up old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      // v1586 : seulement les ANCIENS caches d'Awakened (sur GitHub Pages, l'origine est
      // partagée avec les autres projets du compte : on ne touche pas à leurs caches)
      Promise.all(keys.filter(k => k !== CACHE_NAME && k !== IMG_CACHE && /^(awakened-v|fitpro)/.test(k)).map(k => caches.delete(k)))
    ).then(() => migrerImages())
     .then(() => purgerRemplacees())
     .then(() => self.clients.claim())
     .then(() => { prechargerUI(); })   // v1623 : sans attendre (arrière-plan)
  );
});

// v1623 : ramène les copies « ?v=NNNN » du cache d'images à une seule entrée sans requête
function migrerImages() {
  return caches.open(IMG_CACHE).then(cache => cache.keys().then(reqs => Promise.all(reqs.map(req => {
    if (req.url.indexOf('?') < 0) return null;
    const cle = cleImage(req.url);
    return cache.match(cle).then(deja => deja ? null : cache.match(req).then(r => r && cache.put(cle, r)))
      .then(() => cache.delete(req));
  })))).catch(() => {});
}
function prechargerUI() {
  return caches.open(IMG_CACHE).then(cache => Promise.all(UI_IMAGES.map(u => {
    const abs = new URL(u, self.registration.scope).href;
    return cache.match(abs).then(deja => deja ? null : fetch(abs).then(r => { if (r && r.status === 200) return cache.put(abs, r); }).catch(() => {}));
  }))).catch(() => {});
}

// ── v2077 : RÉSEAU QUI NE RÉPOND PAS (sous-sol, gym) ──
// Avant : le code attendait le réseau sans limite → l'app ne s'ouvrait jamais, alors
// qu'hors ligne elle s'ouvrait. Maintenant, après DELAI_RESEAU, la copie locale prend
// le relais, mais seulement une copie de la MÊME version (jamais un index.html d'un
// build avec les fichiers d'un autre).
const VERSION = CACHE_NAME.replace(/^\D+/, '');
const DELAI_RESEAU = 3000;
let reseauMuetJusqua = 0;   // une attente ratée → les fichiers suivants n'attendent pas à leur tour
function estPageApp(req) {
  if (req.mode !== 'navigate') return false;
  const p = new URL(req.url).pathname, base = new URL(self.registration.scope).pathname;
  return p === base || p === base + 'index.html';
}
function copieLocale(req) {
  return caches.open(CACHE_NAME).then(c => {
    if (estPageApp(req)) return c.match('./index.html');
    return c.match(req).then(r => {
      if (r) return r;
      return new URL(req.url).searchParams.get('v') === VERSION ? c.match(req, { ignoreSearch: true }) : null;
    });
  });
}
function garderCode(req, r) {
  if (!estPageApp(req)) return caches.open(CACHE_NAME).then(c => c.put(req, r));
  // La page d'un build plus récent n'est pas gardée ici : ses fichiers arrivent avec le prochain service worker
  return r.clone().text().then(t => t.indexOf('js/app.js?v=' + VERSION + '"') < 0 ? null
    : caches.open(CACHE_NAME).then(c => c.put('./index.html', r)));
}
async function repondreCode(e) {
  const req = e.request;
  const local = await copieLocale(req).catch(() => null);
  if (local && Date.now() < reseauMuetJusqua) return local;
  const reseau = fetch(req).then(r => {
    if (r && r.status === 200) {
      const garde = garderCode(req, r.clone()).catch(() => {});
      // Avec une copie locale, on attend le fichier COMPLET (le réseau peut se figer au milieu)
      if (local) return garde.then(() => r);
    }
    return r;
  });
  if (!local) {
    return reseau.catch(() => caches.match(req).then(c => c || caches.match(req, { ignoreSearch: true })).then(c => {
      if (c) return c;
      if (req.mode === 'navigate') return caches.match('./index.html');
      return new Response('', { status: 503, statusText: 'Offline' });
    }));
  }
  let minuteur;
  const delai = new Promise(ok => { minuteur = setTimeout(() => { reseauMuetJusqua = Date.now() + 20000; ok(local); }, DELAI_RESEAU); });
  return Promise.race([reseau.then(r => (r && r.status >= 500) ? local : r).catch(() => local), delai])
    .then(r => { clearTimeout(minuteur); return r; });
}

// Fetch — network-first for code (HTML/JS/CSS), cache-first for assets
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  const url = e.request.url;

  // 🎵 v1471 : l'audio n'est PAS intercepté (requêtes « Range » : Safari refuse de
  // lire une musique servie d'un bloc par le service worker).
  if (/\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(url) || e.request.headers.has('range')) return;

  // 🌐 NETWORK-FIRST pour les fichiers de code (HTML, JS, CSS)
  // → les modifications de code apparaissent immédiatement
  // Toute NAVIGATION (ouverture de l'app) est traitée comme du code : on veut
  // toujours la dernière page, avec repli sur le cache si hors ligne.
  // v2077 : le contrôle de connexion de « Forcer la mise à jour » doit toucher le vrai réseau
  if (url.indexOf('_ping=') >= 0) return;
  if (isCodeFile(url) || e.request.mode === 'navigate') {
    e.respondWith(repondreCode(e));
    return;
  }

  // 🖼️ v1623 : IMAGES — cache durable sans « ?v= », servies du cache puis rafraîchies
  // en arrière-plan (une image remplacée apparaît à la vue suivante).
  if (estImage(url)) {
    const cle = cleImage(url);
    e.respondWith(
      caches.open(IMG_CACHE).then(cache => cache.match(cle)
        .then(cached => cached || caches.match(e.request) || null)
        .then(cached => {
          const reseau = () => fetch(e.request).then(r => {
            if (r && r.status === 200 && r.type !== 'opaque') cache.put(cle, r.clone());
            return r;
          });
          if (cached) {
            // rafraîchir au plus une fois par jour (v1654 : 3 jours → 1 jour)
            const d = Date.parse(cached.headers.get('date') || '');
            if (!d || Date.now() - d > 86400000) reseau().catch(() => {});
            return cached;
          }
          return reseau().catch(() => caches.match(e.request, { ignoreSearch: true })
            .then(c2 => c2 || new Response('', { status: 503, statusText: 'Offline' })));
        }))
    );
    return;
  }

  // 💾 CACHE-FIRST pour les assets (images, fonts, etc.)
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) {
        // Refresh en arrière-plan pour les images d'exercices
        // v1946 : aussi les scènes, le renard, les avatars et l'onglet Jeu (souvent remplacés sous le même nom)
        if (/\/images\/(exercises|story|kid|avatars|Objets|accueil|failles)\//.test(url)) {
          fetch(e.request).then(response => {
            if (response && response.status === 200) {
              caches.open(IMG_CACHE).then(c => c.put(e.request, response));
            }
          }).catch(() => {});
        }
        return cached;
      }
      return fetch(e.request).then(response => {
        if (!response || response.status !== 200 || response.type === 'opaque') return response;
        const clone = response.clone();
        if (url.includes('/images/') || url.includes('.webp') || url.includes('.png') ||
            url.includes('.jpg') || url.includes('.woff') || url.includes('.svg')) {
          // images → cache durable ; le reste (polices…) → cache de la version
          caches.open(/\/images\/|\.(webp|png|jpe?g|svg)(\?|$)/.test(url) ? IMG_CACHE : CACHE_NAME).then(c => c.put(e.request, clone));
        }
        return response;
      }).catch(() => {
        if (e.request.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});

// Messages depuis l'app (pour forcer la mise à jour)
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
