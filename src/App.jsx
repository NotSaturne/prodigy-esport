import React, { useState, useEffect, useRef } from 'react';
import {
  getTournamentFor,
  getRankFromPoints,
  getLeague,
  LEAGUES,
  RANKS,
  RANK_INDEX,
  PSEUDOS,
} from './database';

/* ============================================================================
   PRODIGY E-SPORT — v3
   Simulation de carrière e-sport, de 14 ans à la retraite.

   Nouveautés v3 :
   nationalité, potentiel en étoiles, mercato filtré (prestige / âge / académies),
   saison régionale simulée par tiers, actions in-game par rôle, smurf 1v9,
   KDA, palmarès saison par saison, objets à bonus passifs, lifestyle,
   bootcamp coréen, alchimie d’équipe, rival, retraite progressive.
   ========================================================================== */

/* -------------------------------------------------------------- UTILITAIRES */

const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const randF = (a, b) => Math.random() * (b - a) + a;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pickMany = (arr, n) => {
  const copy = [...arr];
  const out = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  return out;
};
const money = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' €';
const followersFmt = (n) =>
  n >= 1000000 ? (n / 1000000).toFixed(1) + 'M' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
const hashStr = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

const STAT_CAP = 100;
const START_YEAR = 2026;
const SLOTS_PER_QUARTER = 3;   // créneaux d’activité par trimestre
const MAX_AGE = 40;

/* ------------------------------------------------------------ NATIONALITÉS */

const NATIONS = [
  { id: 'fr',     name: 'France',            flag: '🇫🇷', region: 'EU',   blurb: 'LFL, Div 2, Open Tour : le circuit francophone au complet.' },
  { id: 'de',     name: 'Allemagne',         flag: '🇩🇪', region: 'EU',   blurb: 'Prime League et une filière académique solide.' },
  { id: 'es',     name: 'Espagne',           flag: '🇪🇸', region: 'EU',   blurb: 'Superliga, formation offensive, public énorme.' },
  { id: 'nordic', name: 'Pays nordiques',    flag: '🇸🇪', region: 'EU',   blurb: 'NLC : peu de places, mais un vivier réputé.' },
  { id: 'tr',     name: 'Turquie',           flag: '🇹🇷', region: 'EU',   blurb: 'TCL : ambiance de stade, scène très mécanique.' },
  { id: 'mena',   name: 'Moyen-Orient',      flag: '🇸🇦', region: 'MENA', blurb: 'Arabian League : argent frais, scène jeune.' },
  { id: 'na',     name: 'Amérique du Nord',  flag: '🇺🇸', region: 'NA',   blurb: 'NACL puis LCS. Salaires hauts, concurrence importée.' },
  { id: 'kr',     name: 'Corée du Sud',      flag: '🇰🇷', region: 'KR',   blurb: 'Seule nationalité qui ouvre librement les académies LCK.' },
  { id: 'cn',     name: 'Chine',             flag: '🇨🇳', region: 'CN',   blurb: 'LDL puis LPL. Le circuit le plus dur du monde.' },
];

const getNation = (id) => NATIONS.find((n) => n.id === id) || NATIONS[0];

/* Région d’appartenance de chaque ligue */
const LEAGUE_REGION = {
  lkl: 'EU', open: 'EU', div2: 'EU', lfl: 'EU', prime: 'EU', les: 'EU', nlc: 'EU',
  tcl: 'EU', lec: 'EU', al: 'MENA', nacl: 'NA', lcs: 'NA',
  lck_al: 'KR', lck_cl: 'KR', lck: 'KR', ldl: 'CN', lpl: 'CN',
};

/* Ligue « maison » d’une nationalité : accès naturel */
const NATION_HOME_LEAGUES = {
  fr: ['lkl', 'open', 'div2', 'lfl'],
  de: ['prime', 'open', 'div2'],
  es: ['les', 'open', 'div2'],
  nordic: ['nlc', 'open', 'div2'],
  tr: ['tcl', 'open'],
  mena: ['al', 'open'],
  na: ['nacl', 'lcs', 'open'],
  kr: ['lck_al', 'lck_cl', 'lck'],
  cn: ['ldl', 'lpl'],
};

const ACADEMY_LEAGUES = ['lck_al', 'lck_cl', 'ldl', 'nacl'];
const KOREAN_ACADEMIES = ['lck_al', 'lck_cl'];
const SMALL_LEAGUES = ['lkl', 'open', 'div2'];

/* -------------------------------------------------------------------- RÔLES */
/* Top et ADC : Communication de base abaissée au profit de Macro et Mécaniques. */

const ROLES = {
  Top: {
    mech: 0.62, macro: 0.26, com: 0.12, icon: '🛡️', accent: 'text-orange-300',
    blurb: 'Îlot isolé. Duel, gestion de vague, mécanique pure.',
    start: { mechanics: [40, 54], macro: [30, 44], communication: [16, 26] },
    kda: { k: [2, 6], d: [1, 6], a: [3, 8] },
  },
  Jungle: {
    mech: 0.38, macro: 0.37, com: 0.25, icon: '🌿', accent: 'text-emerald-300',
    blurb: 'Impact doublé sur le résultat des matchs, dans les deux sens.',
    start: { mechanics: [30, 42], macro: [34, 48], communication: [30, 42] },
    kda: { k: [2, 7], d: [2, 6], a: [6, 14] },
  },
  Mid: {
    mech: 0.60, macro: 0.24, com: 0.16, icon: '✦', accent: 'text-fuchsia-300',
    blurb: 'Centre de la carte, priorité de rotation, projecteur permanent.',
    start: { mechanics: [38, 54], macro: [28, 40], communication: [24, 36] },
    kda: { k: [3, 9], d: [1, 6], a: [4, 10] },
  },
  ADC: {
    mech: 0.62, macro: 0.25, com: 0.13, icon: '🏹', accent: 'text-amber-300',
    blurb: 'Dégâts constants, positionnement au pixel, zéro droit à l’erreur.',
    start: { mechanics: [40, 54], macro: [30, 44], communication: [16, 26] },
    kda: { k: [4, 11], d: [1, 5], a: [4, 10] },
  },
  Support: {
    mech: 0.14, macro: 0.43, com: 0.43, icon: '💠', accent: 'text-cyan-300',
    blurb: 'Vision, tempo, shotcall. La macro et la voix avant les réflexes.',
    start: { mechanics: [20, 30], macro: [34, 48], communication: [38, 52] },
    kda: { k: [0, 3], d: [2, 7], a: [10, 22] },
  },
};
const ROLE_KEYS = Object.keys(ROLES);
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

/* ------------------------------------------------- COURBES DE PROGRESSION - */
/* Éclosion 14-16 ans, plateau, puis déclin. */

const ageGrowth = (age) =>
  age <= 16 ? 1.55 : age <= 19 ? 1.15 : age <= 23 ? 1 : age <= 26 ? 0.8 : age <= 29 ? 0.58 : 0.3;

/* Nerf global des Mécaniques, buff de la Communication. */
const STAT_TUNING = { mechanics: 0.70, macro: 1, communication: 1.5 };

function gainValue(p, key, base, mult = 1) {
  const room = clamp((STAT_CAP - p[key]) / 60, 0.08, 1);
  let tuning = STAT_TUNING[key];
  if (key === 'mechanics' && p.age >= 14 && p.age <= 16) tuning = 1.5; // éclosion des prodiges
  const raw = base * p.hiddenPotential * Math.pow(room, 0.8) * tuning * ageGrowth(p.age) * mult;
  return Math.max(1, Math.round(raw));
}

function addStat(p, key, base, mult = 1) {
  const g = gainValue(p, key, base, mult);
  p[key] = clamp(p[key] + g, 1, STAT_CAP);
  return g;
}

/* ---------------------------------------------------------- POTENTIEL ★★★★ */

const potentialStars = (hidden) =>
  hidden >= 1.6 ? 5 : hidden >= 1.42 ? 4 : hidden >= 1.2 ? 3 : hidden >= 1.0 ? 2 : 1;

const starsText = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const isProdigy = (p) => p.hiddenPotential >= 1.6 && p.hiddenPotential <= 1.8;
const isKoreanGrade = (p) => p.hiddenPotential >= 1.68 && p.hiddenPotential <= 1.8;

/* ------------------------------------------- BOUTIQUE : BONUS PASSIFS SEULS */
/* Plus aucune statistique offerte à l’achat : uniquement des multiplicateurs. */

const SHOP = [
  {
    key: 'mouse', name: 'Souris e-sport', icon: '🖱️', effect: 'Gains de Mécaniques en SoloQ',
    tiers: [
      { price: 450,  label: 'Ambidextre 8K',     desc: '+15 % de gains de Mécaniques en SoloQ.' },
      { price: 1600, label: 'Superlight Pro',    desc: '+25 % de gains de Mécaniques en SoloQ.' },
      { price: 4500, label: 'Édition signature', desc: '+40 % de gains de Mécaniques en SoloQ.' },
    ],
  },
  {
    key: 'keyboard', name: 'Clavier magnétique', icon: '⌨️', effect: 'Résistance au tilt',
    tiers: [
      { price: 350,  label: 'Switchs linéaires', desc: 'Pertes de Mental réduites de 12 %.' },
      { price: 1400, label: 'Hall effect 8K',    desc: 'Pertes de Mental réduites de 22 %.' },
      { price: 3800, label: 'Clavier analogique',desc: 'Pertes de Mental réduites de 35 %.' },
    ],
  },
  {
    key: 'chair', name: 'Chaise ergonomique', icon: '🪑', effect: 'Énergie dépensée',
    tiers: [
      { price: 700,  label: 'Assise correcte',   desc: 'Coûts en Énergie réduits de 15 %.' },
      { price: 2200, label: 'Lombaire réglable', desc: 'Coûts en Énergie réduits de 25 %.' },
      { price: 6000, label: 'Fauteuil médical',  desc: 'Coûts en Énergie réduits de 35 %.' },
    ],
  },
  {
    key: 'screen', name: 'Écran haute fréquence', icon: '🖥️', effect: 'Progression en match officiel',
    tiers: [
      { price: 1200, label: '240 Hz',      desc: '+10 % de gains de stats en match officiel.' },
      { price: 3200, label: '360 Hz',      desc: '+20 % de gains de stats en match officiel.' },
      { price: 7500, label: '540 Hz OLED', desc: '+30 % de gains de stats en match officiel.' },
    ],
  },
  {
    key: 'stream', name: 'Setup stream', icon: '🎙️', effect: 'Followers et revenus de stream',
    tiers: [
      { price: 1800,  label: 'Micro + cam',    desc: 'Stream x1.5 en followers et en argent.' },
      { price: 5500,  label: 'Régie complète', desc: 'Stream x2.4 en followers et en argent.' },
      { price: 14000, label: 'Studio dédié',   desc: 'Stream x3.4 en followers et en argent.' },
    ],
  },
];

/* ------------------------------------------------------------- LIFESTYLE -- */
/* Dépenses de haut niveau : elles n’ajoutent aucune stat, elles changent la routine. */

const LIFESTYLE = [
  {
    key: 'flat', name: 'Logement', icon: '🏙️', effect: 'Efficacité de l’action Repos', minAge: 18,
    tiers: [
      { price: 3500,  label: 'Studio correct',       desc: 'Repos +25 % en Énergie et en Mental.' },
      { price: 12000, label: 'Appartement lumineux', desc: 'Repos +50 % en Énergie et en Mental.' },
      { price: 35000, label: 'Penthouse avec vue',   desc: 'Repos +90 % en Énergie et en Mental.' },
    ],
  },
  {
    key: 'physio', name: 'Coach sportif', icon: '🏋️', effect: 'Pertes de Mental',
    tiers: [
      { price: 2500, label: 'Deux séances par semaine', desc: 'Pertes de Mental réduites de 15 %.' },
      { price: 9000, label: 'Préparateur à demeure',    desc: 'Pertes de Mental réduites de 30 %.' },
    ],
  },
  {
    key: 'nutri', name: 'Nutritionniste', icon: '🥗', effect: 'Pertes d’Énergie',
    tiers: [
      { price: 2000, label: 'Suivi mensuel',   desc: 'Coûts en Énergie réduits de 12 %.' },
      { price: 7000, label: 'Chef à domicile', desc: 'Coûts en Énergie réduits de 25 %.' },
    ],
  },
  {
    key: 'studio', name: 'Studio de stream', icon: '📺', effect: 'Followers gagnés',
    tiers: [
      { price: 6000,  label: 'Pièce insonorisée', desc: '+35 % de followers sur toutes les activités stream.' },
      { price: 20000, label: 'Plateau télé',      desc: '+70 % de followers sur toutes les activités stream.' },
    ],
  },
];

const gearPct = (lvl, table) => (lvl <= 0 ? 0 : table[Math.min(lvl, table.length) - 1]);

const soloqMechMult = (p) => 1 + gearPct(p.setup.mouse, [0.15, 0.25, 0.40]);
const matchGainMult = (p) => 1 + gearPct(p.setup.screen, [0.10, 0.20, 0.30]);
const energyMult   = (p) => clamp(1 - gearPct(p.setup.chair, [0.15, 0.25, 0.35]) - gearPct(p.lifestyle.nutri, [0.12, 0.25]), 0.35, 1);
const mentalMult   = (p) => clamp(1 - gearPct(p.setup.keyboard, [0.12, 0.22, 0.35]) - gearPct(p.lifestyle.physio, [0.15, 0.30]), 0.35, 1);
const streamMult   = (p) => (1 + gearPct(p.setup.stream, [0.5, 1.4, 2.4])) * (1 + gearPct(p.lifestyle.studio, [0.35, 0.70]));
const restMult     = (p) => 1 + gearPct(p.lifestyle.flat, [0.25, 0.5, 0.9]);

const spendEnergy = (p, v) => { const c = Math.max(1, Math.round(v * energyMult(p))); p.energy = clamp(p.energy - c, 0, 100); return c; };
const loseMental  = (p, v) => { const c = Math.max(1, Math.round(v * mentalMult(p))); p.mental = clamp(p.mental - c, 0, 100); return c; };

/* Le coaching se paie au niveau du joueur. */
const coachPrice = (p) => Math.round(180 + rankOf(p).index * 140 + (p.currentTeam ? getLeague(p.currentTeam.leagueId).tier * 160 : 0));

/* -------------------------------------------------------------- ACTIONS --- */

const ACTIONS = [
  { id: 'soloq',    family: 'SoloQ',   name: 'SoloQ classique',      icon: '🎯', desc: 'Mécaniques · coûte de l’Énergie',                 anim: 'File d’attente… partie trouvée' },
  { id: 'marathon', family: 'SoloQ',   name: 'Marathon 14 heures',   icon: '🔥', desc: 'Grosse montée en Mécaniques · Énergie et Mental',  anim: 'Sixième heure d’affilée' },
  { id: 'duo',      family: 'SoloQ',   name: 'Duo avec un pote',     icon: '👥', desc: 'Mécaniques et Communication',                      anim: 'Vocal ouvert, duo lancé' },
  { id: 'flex',     family: 'SoloQ',   name: 'Inhouse 5v5',          icon: '🧩', desc: 'Macro et Communication',                           anim: 'Draft de l’inhouse en cours' },
  { id: 'stream',   family: 'Stream',  name: 'Stream ranked',        icon: '🔴', desc: 'Followers et argent · un peu de Macro en moins',   anim: 'En direct… le chat se remplit' },
  { id: 'chatting', family: 'Stream',  name: 'Just Chatting',        icon: '💬', desc: 'Beaucoup de followers · remonte le Mental',        anim: 'Story time face caméra' },
  { id: 'collab',   family: 'Stream',  name: 'Collab avec un gros',  icon: '🤝', desc: 'Pic de followers · coûte de l’Énergie',            anim: 'Raid entrant sur la chaîne' },
  { id: 'clips',    family: 'Stream',  name: 'Montage de clips',     icon: '✂️', desc: 'Followers modérés · aucun impact en jeu',          anim: 'Export du montage vertical' },
  { id: 'vod',      family: 'Analyse', name: 'VOD review',           icon: '📼', desc: 'Macro · use le Mental',                            anim: 'Ralenti image par image' },
  { id: 'coach',    family: 'Analyse', name: 'Séance avec un coach', icon: '🎓', desc: 'Macro et Communication · prix selon ton niveau',   anim: 'Écran partagé avec le coach' },
  { id: 'rest',     family: 'Vie',     name: 'Journée off complète', icon: '🛏️', desc: 'Uniquement de l’Énergie et du Mental',            anim: 'Téléphone en mode avion' },
  { id: 'gym',      family: 'Vie',     name: 'Sport et grand air',   icon: '🏃', desc: 'Énergie et Mental · un peu moins que le repos',    anim: 'Dix kilomètres, sans écran' },
];

/* ------------------------------------------------------- ÉVÉNEMENTS DE VIE - */
/* `big: true` déclenche une pop-up centrale : impossible de la rater. */

const LIFE_EVENTS = [
  {
    id: 'plat_maman', when: (p) => p.age < 18,
    apply: (p) => { const v = rand(10, 25); p.energy = clamp(p.energy + v, 0, 100); return { text: `Ta mère débarque avec un plat chaud et coupe le PC : +${v} Énergie.`, tone: 'good' }; },
  },
  {
    id: 'chez_parents', when: (p) => p.age < 18,
    apply: (p) => { const v = rand(6, 14); p.energy = clamp(p.energy + v, 0, 100); return { text: `Tu vis encore chez tes parents : zéro loyer, mais la porte reste ouverte en pleine ranked. +${v} Énergie.`, tone: 'warn' }; },
  },
  {
    id: 'couvre_feu', when: (p) => p.age < 18,
    apply: (p) => { const v = rand(15, 30); p.energy = clamp(p.energy + v, 0, 100); p.mechanics = Math.max(1, p.mechanics - 1); return { text: `Couvre-feu parental à 23 h : +${v} Énergie, -1 Méc.`, tone: 'warn' }; },
  },
  {
    id: 'conseil_classe', when: (p) => p.age < 18,
    apply: (p) => { const m = rand(2, 6); loseMental(p, m); return { text: `Conseil de classe : « le jeu vidéo, ce n’est pas un métier ». -${m} Mental.`, tone: 'warn' }; },
  },
  {
    id: 'sieste',
    apply: (p) => { const v = rand(8, 18); p.energy = clamp(p.energy + v, 0, 100); return { text: `Sieste de trois heures entre deux files d’attente : +${v} Énergie.`, tone: 'good' }; },
  },
  {
    id: 'serveurs_down',
    apply: (p) => { const v = rand(12, 25); p.energy = clamp(p.energy + v, 0, 100); return { text: `Serveurs en maintenance toute la soirée, repos forcé : +${v} Énergie.`, tone: 'warn' }; },
  },
  {
    id: 'nuit_correcte', when: (p) => p.age >= 18,
    apply: (p) => { const v = rand(10, 22); const mt = rand(3, 10); p.energy = clamp(p.energy + v, 0, 100); p.mental = clamp(p.mental + mt, 0, 100); return { text: `Une vraie nuit de sommeil, pour une fois : +${v} Énergie, +${mt} Mental.`, tone: 'good' }; },
  },
  {
    id: 'message_fan',
    apply: (p) => { const mt = rand(5, 15); p.mental = clamp(p.mental + mt, 0, 100); return { text: `Un spectateur raconte que tes VOD l’ont sorti d’une passe difficile : +${mt} Mental.`, tone: 'good' }; },
  },
  {
    id: 'patch',
    apply: (p) => { const m = rand(1, 3); p.macro = Math.max(1, p.macro - m); return { text: `Gros patch de mi-saison : toutes tes habitudes sautent. -${m} Macro.`, tone: 'warn' }; },
  },
  /* --- dépenses : pop-up centrale --- */
  {
    id: 'clavier_mort', need: 250, big: true, title: 'Clavier mort en pleine ranked', icon: '⌨️',
    apply: (p) => { const c = rand(80, 250); p.money = Math.max(0, p.money - c); return { text: `Ton clavier lâche à 2 h du matin, remplacement en urgence : -${money(c)}.`, tone: 'bad' }; },
  },
  {
    id: 'ventirad', need: 400, big: true, title: 'Ventirad hors service', icon: '💨',
    apply: (p) => { const c = rand(150, 400); p.money = Math.max(0, p.money - c); return { text: `La tour monte à 95 °C et coupe : réparation immédiate, -${money(c)}.`, tone: 'bad' }; },
  },
  {
    id: 'loyer', need: 900, when: (p) => p.age >= 18, big: true, title: 'Loyer du trimestre', icon: '🏠',
    apply: (p) => { const c = rand(300, 900); p.money = Math.max(0, p.money - c); return { text: `Loyer et charges du trimestre : -${money(c)}.`, tone: 'bad' }; },
  },
  {
    id: 'pc_hs', need: 1200, big: true, title: 'Alimentation grillée', icon: '⚡',
    apply: (p) => { const c = rand(400, 1200); p.money = Math.max(0, p.money - c); return { text: `Coup de jus sur la ligne, alimentation et carte mère à changer : -${money(c)}.`, tone: 'bad' }; },
  },
  {
    id: 'impots', need: 2500, when: (p) => p.age >= 18, big: true, title: 'Régularisation fiscale', icon: '🧾',
    apply: (p) => { const c = rand(800, 2500); p.money = Math.max(0, p.money - c); return { text: `Le statut d’indépendant se rappelle à toi : -${money(c)}.`, tone: 'bad' }; },
  },
  {
    id: 'skin_promo', need: 150,
    apply: (p) => { const c = rand(20, 150); const mt = rand(3, 10); p.money = Math.max(0, p.money - c); p.mental = clamp(p.mental + mt, 0, 100); return { text: `Skin légendaire en promotion, résistance nulle : -${money(c)}, +${mt} Mental.`, tone: 'warn' }; },
  },
  {
    id: 'anniv_pote', need: 180,
    apply: (p) => { const c = rand(40, 180); const mt = rand(3, 12); p.money = Math.max(0, p.money - c); p.mental = clamp(p.mental + mt, 0, 100); return { text: `Anniversaire d’un pote, resto et cadeau : -${money(c)}, +${mt} Mental.`, tone: 'warn' }; },
  },
  {
    id: 'fibre_gaming', need: 200,
    apply: (p) => { const c = rand(60, 200); p.money = Math.max(0, p.money - c); const g = addStat(p, 'mechanics', 1); return { text: `Passage sur une offre fibre bas-ping : -${money(c)}, +${g} Méc.`, tone: 'warn' }; },
  },
];

const rollLifeEvent = (p, chance = 0.32) => {
  if (Math.random() > chance) return null;
  const pool = LIFE_EVENTS.filter((e) => (!e.when || e.when(p)) && (!e.need || p.money >= e.need));
  if (!pool.length) return null;
  const ev = pick(pool);
  const res = ev.apply(p);
  return { ...res, big: !!ev.big, title: ev.title, icon: ev.icon };
};

/* ------------------------------------------------- ÉVÉNEMENTS DE GAMING HOUSE */

const HOUSE_EVENTS = [
  { text: 'Soirée bowling imposée par le manager : tout le monde rigole, même le coach.', alchemy: [6, 14], tone: 'good' },
  { text: 'Personne ne fait la vaisselle en gaming house. Le vocal devient sec.', alchemy: [-14, -6], tone: 'warn' },
  { text: 'Session de review collective : les rôles se comprennent enfin.', alchemy: [5, 12], tone: 'good' },
  { text: 'Le mid et le jungler s’engueulent sur les timings de gank.', alchemy: [-16, -7], tone: 'bad' },
  { text: 'Le staff impose des horaires de sommeil : râleries, mais efficacité.', alchemy: [3, 9], tone: 'warn' },
  { text: 'Un joueur poste une story qui vise clairement l’équipe.', alchemy: [-18, -8], tone: 'bad' },
  { text: 'Scrim parfait contre l’équipe leader : la confiance monte d’un cran.', alchemy: [8, 16], tone: 'good' },
];

const RIVAL_LINES = [
  'dit en conférence que ton laning est « surcoté par les clips ».',
  'te qualifie de « joueur de highlight, pas de série ».',
  'poste un tweet : « certains devraient rester en académie ».',
  'refuse de te serrer la main après le scrim.',
  'te tag dans un clip où tu te fais solo-kill.',
  'annonce qu’il va « te renvoyer en Div 2 » cette saison.',
];

/* ---------------------------------------------------- MICRO-DÉCISIONS RÔLE */
/* Chaque rôle a ses propres situations : un ADC ne smite pas le Nashor. */

const ROLE_EVENTS = {
  Top: [
    { title: 'Téléport ou side lane', desc: 'Un fight éclate mid, ta vague arrive sous leur tour.', risky: { label: 'TP dans le fight et tout retourner', diff: 58 }, safe: { label: 'Finir la vague et prendre la tour', diff: 42 } },
    { title: 'Split push isolé', desc: 'Trois adversaires convergent vers ta lane, l’inhib est à portée.', risky: { label: 'Rester et forcer l’inhibiteur en 1v3', diff: 70 }, safe: { label: 'Décrocher et rejoindre le groupe', diff: 45 } },
    { title: 'Duel de niveau 6', desc: 'Ultime prête des deux côtés, jungler adverse invisible.', risky: { label: 'All-in immédiat sur le matchup', diff: 56 }, safe: { label: 'Freeze la vague et cash-out plus tard', diff: 40 } },
    { title: 'Front to back', desc: 'Le teamfight se pose autour du Baron, tu es en première ligne.', risky: { label: 'Flash-engage sur leur backline', diff: 62 }, safe: { label: 'Tenir le front et absorber les dégâts', diff: 44 } },
  ],
  Jungle: [
    { title: 'Smite sur le Nashor', desc: 'Nashor à 900 PV, ils sont dessus, ton smite est prêt.', risky: { label: 'Sauter dans la fosse et smite', diff: 72 }, safe: { label: 'Échanger contre les deux tours de side', diff: 50 } },
    { title: 'Invade niveau 1', desc: 'Quatre adversaires repérés dans ta jungle basse.', risky: { label: 'Retourner l’invade et forcer le 5v5', diff: 55 }, safe: { label: 'Reset propre, lanes respectées', diff: 42 } },
    { title: 'Gank en contre-jungle', desc: 'Leur jungler farm son raptor, sans vision autour.', risky: { label: 'Collapse dessus sans ward', diff: 60 }, safe: { label: 'Poser le sweeper et sécuriser le drake', diff: 44 } },
    { title: 'Drake âme', desc: 'L’âme apparaît dans huit secondes, ton bot est mort.', risky: { label: 'Contest en infériorité numérique', diff: 66 }, safe: { label: 'Concéder l’âme et prendre le Herald', diff: 46 } },
  ],
  Mid: [
    { title: 'Roam ou prio', desc: 'Ta vague pousse vers toi, le bot adverse est overextend.', risky: { label: 'Roam bot et forcer le 3v2', diff: 57 }, safe: { label: 'Garder la prio et aider au drake', diff: 43 } },
    { title: 'Sidestep décisif', desc: 'Leur assassin saute sur toi, ton flash est up.', risky: { label: 'Rester et retourner le duel', diff: 63 }, safe: { label: 'Flash défensif sous la tour', diff: 41 } },
    { title: 'Pick avant Baron', desc: 'Leur support s’isole pour ward, sans vision alliée.', risky: { label: 'Ultimate à travers le mur pour le pick', diff: 61 }, safe: { label: 'Sweeper d’abord, engager après', diff: 45 } },
    { title: 'Prio de vague', desc: 'Reset ou deuxième vague : trois mille d’or d’avance.', risky: { label: 'Forcer le push mid sans buff', diff: 64 }, safe: { label: 'Reset, item, revenir à temps', diff: 42 } },
  ],
  ADC: [
    { title: 'Positionnement en teamfight', desc: 'Leur engage arrive de la brume, tu es au max range.', risky: { label: 'Avancer pour toucher la backline', diff: 64 }, safe: { label: 'Reculer et taper la première ligne', diff: 42 } },
    { title: 'Kite sous pression', desc: 'Deux adversaires te collent, ton support est mort.', risky: { label: 'Kiter à la frame et les tuer tous les deux', diff: 68 }, safe: { label: 'Flash mur et abandonner le fight', diff: 44 } },
    { title: 'Trade de lane', desc: 'Leur bot rate un skillshot, la vague est neutre.', risky: { label: 'All-in immédiat avec le support', diff: 55 }, safe: { label: 'Prendre les CS et poser la vision', diff: 39 } },
    { title: 'Cash-out du late', desc: 'Fin de partie, tu es la seule source de dégâts.', risky: { label: 'Rester sur le nexus sous les CC', diff: 66 }, safe: { label: 'Repositionner et taper depuis l’arrière', diff: 43 } },
  ],
  Support: [
    { title: 'Deep ward avant objectif', desc: 'Le Baron tombe dans une minute, aucune vision.', risky: { label: 'Aller warder leur jungle seul', diff: 60 }, safe: { label: 'Poser la vision défensive et sweep', diff: 40 } },
    { title: 'Peel ou engage', desc: 'Leur assassin plonge sur ton ADC, ton CC est prêt.', risky: { label: 'Engager sur leur carry à la place', diff: 63 }, safe: { label: 'Peel intégral sur l’ADC', diff: 41 } },
    { title: 'Hook dans le fog', desc: 'Une silhouette bouge dans la brume près du drake.', risky: { label: 'Tenter le hook à l’aveugle', diff: 65 }, safe: { label: 'Attendre la vision et jouer le repli', diff: 43 } },
    { title: 'Roam mid', desc: 'Ta lane est reset, le mid adverse pousse trop loin.', risky: { label: 'Roam et forcer le 2v1 mid', diff: 58 }, safe: { label: 'Rester bot et sécuriser les vagues', diff: 40 } },
  ],
};

/* --------------------------------------------------------- PLANS DE JEU --- */

const PLANS = [
  { id: 'aggro',   label: 'Étouffer la lane',     icon: '⚔️', hint: 'Porté par les Mécaniques. Forte variance.',           weights: { mech: 1.35, macro: 0.50, com: 0.45 } },
  { id: 'safe',    label: 'Jouer propre',         icon: '🧱', hint: 'Porté par la Macro. Très peu de variance.',           weights: { mech: 0.55, macro: 1.35, com: 0.60 } },
  { id: 'team',    label: 'Jouer pour l’équipe',  icon: '🤝', hint: 'Portée par la Communication. Récompense le groupe.',  weights: { mech: 0.50, macro: 0.70, com: 1.30 } },
  { id: 'scaling', label: 'Scaling late game',    icon: '⏳', hint: 'Macro et Com. Redoutable si l’équipe tient le début.', weights: { mech: 0.60, macro: 1.10, com: 1.00 } },
  { id: 'tempo',   label: 'Tempo et objectifs',   icon: '🐉', hint: 'Équilibré, joue la carte des neutres.',                weights: { mech: 0.90, macro: 1.05, com: 0.85 } },
];

const COUNTERED_BY = { aggro: 'safe', safe: 'team', team: 'tempo', tempo: 'scaling', scaling: 'aggro' };
const planLabel = (id) => PLANS.find((s) => s.id === id)?.label || id;
const planMatchup = (mine, theirs) => {
  if (!theirs) return 0;
  if (COUNTERED_BY[mine] === theirs) return -0.15;
  if (COUNTERED_BY[theirs] === mine) return 0.13;
  return 0;
};

/* ------------------------------------------------------------- CLASSEMENT - */
/* Force des équipes : références connues en dur, le reste dérivé du nom
   (déterministe, donc un classement stable et crédible saison après saison). */

const TEAM_TIERS = {
  'G2 Esports': 4.9, 'Karmine Corp': 4.6, 'Fnatic': 4.3, 'Team Vitality': 4.0, 'MAD Lions KOI': 3.5,
  'NAVI': 2.7, 'SK Gaming': 2.4, 'GiantX': 2.3, 'Team Heretics': 2.1, 'Shifters': 1.9,
  'T1': 4.9, 'Gen.G': 4.9, 'Hanwha Life': 4.4, 'Dplus KIA': 4.1, 'KT Rolster': 3.9,
  'DRX': 2.7, 'FearX': 2.6, 'SOOPers': 2.3, 'Nongshim RedForce': 2.4, 'OKSavingsBank BRION': 1.9,
  'JD Gaming': 4.8, 'Bilibili Gaming': 4.8, 'Top Esports': 4.4, 'Weibo Gaming': 4.0, 'LNG Esports': 3.9,
  'EDward Gaming': 3.3, "Anyone's Legends": 3.6, 'FunPlus Phoenix': 2.7, 'Ninjas in Pyjamas': 2.3,
  'Invictus Gaming': 2.1, 'Team WE': 1.9,
  'Cloud9': 4.5, 'Team Liquid': 4.6, 'FlyQuest': 4.2, 'Shopify Rebellion': 3.0, 'Disguised': 2.8,
  'Sentinels': 2.5, 'Dignitas': 2.3, 'LYON': 2.1,
  'Karmine Corp Blue': 4.5, 'Solary': 3.8, 'Vitality.Bee': 3.6, 'Galions': 3.2, 'TLN Pirates': 2.8,
  'Esprit Shonen': 2.6, 'Ici Japon Corp': 2.4, 'Zyb': 2.2, 'Joblife': 2.0, 'Skillcamp': 1.8,
  'T1 Esports Academy': 4.5, 'Gen.G Global Academy': 4.4, 'Dplus KIA Challengers': 3.9,
  'T1 Academy Rookies': 4.3, 'Gen.G Scholars': 4.2,
};

const teamStrength = (name) => TEAM_TIERS[name] ?? 1.4 + (hashStr(name) % 260) / 100;

function buildStandings(leagueId, playerTeamName) {
  const l = getLeague(leagueId);
  return l.teams.map((name) => ({
    name,
    strength: Number(teamStrength(name).toFixed(2)),
    pts: 0,
    played: 0,
    isPlayer: name === playerTeamName,
  }));
}

/* playerResult : true | false | 'auto' (le joueur est absent, l’équipe joue quand même) */
function playMatchday(standings, playerTeamName, playerResult) {
  return standings.map((t) => {
    if (t.name === playerTeamName && playerResult !== 'auto') {
      return { ...t, pts: t.pts + (playerResult ? 3 : 0), played: t.played + 1 };
    }
    const prob = clamp(0.16 + ((t.strength - 1) / 4) * 0.64, 0.14, 0.84);
    return { ...t, pts: t.pts + (Math.random() < prob ? 3 : 0), played: t.played + 1 };
  });
}

const sortedStandings = (st) => [...st].sort((a, b) => b.pts - a.pts || b.strength - a.strength);
const standingRank = (st, name) => sortedStandings(st).findIndex((t) => t.name === name) + 1;

/* Objectif affiché à la signature : « places visées » plutôt que critères de rang. */
function teamGoal(strength, teamCount) {
  if (strength >= 4.3) return `Viser le titre et la qualification internationale`;
  if (strength >= 3.5) return `Terminer sur le podium (top 3 sur ${teamCount})`;
  if (strength >= 2.8) return `Accrocher les playoffs (top 6 sur ${teamCount})`;
  if (strength >= 2.2) return `Milieu de tableau, gagner en expérience`;
  return `Assurer le maintien et former ses jeunes`;
}

/* ----------------------------------------------------------------- RANGS -- */
/* Progression volontairement ralentie à partir du Diamant, sans mur. */

function rankPoints(p) {
  const w = ROLES[p.role];
  const raw = (p.mechanics * w.mech + p.macro * w.macro + p.communication * w.com) * 38;
  const soft = RANKS[RANK_INDEX.diamond].min;
  return Math.round(raw <= soft ? raw : soft + (raw - soft) * 0.58);
}
const rankOf = (p) => getRankFromPoints(rankPoints(p));

/* -------------------------------------------------------- MATHS DU MATCH -- */

function normPower(p, plan) {
  const w = plan.weights;
  const sum = w.mech + w.macro + w.com;
  return (p.mechanics * w.mech + p.macro * w.macro + p.communication * w.com) / sum;
}

/* Niveau réellement exigé par une ligue, ramené sur l’échelle des stats (max 100).
   Compressé au sommet : un joueur au plafond doit pouvoir dominer, sans que la
   LPL devienne une formalité. */
const leagueDemand = (league) =>
  league.baseLevel <= 84 ? league.baseLevel * 0.82 : 68.9 + (league.baseLevel - 84) * 0.62;

/* Rapport de force joueur / ligue : c’est le cœur du smurf et du solo-lose. */
function gapRatio(p, plan, league, boost = 0) {
  return normPower(p, plan) / Math.max(18, leagueDemand(league) + boost);
}

function computeWinChance(p, plan, league, opts = {}) {
  const { teamRank = 5, teamCount = 10, boost = 0, oppPlan = null, alchemy = 50 } = opts;
  const ratio = gapRatio(p, plan, league, boost);

  /* 1v9 garanti : le niveau de ligue écrase tout le reste. */
  if (ratio >= 1.26) return { chance: clamp(0.90 + (ratio - 1.26) * 0.5, 0.90, 0.985), mode: 'smurf', ratio };
  /* Trop faible pour la ligue : solo-lose. */
  if (ratio <= 0.76) return { chance: clamp(0.03 + (ratio - 0.55) * 0.28, 0.03, 0.15), mode: 'drown', ratio };

  const base = 0.5 + (ratio - 1) * 1.25;
  const teamPerf = ((teamCount - teamRank + 1) / teamCount - 0.5) * 0.22;
  const chem = (alchemy - 50) / 500;
  const fatigue = p.energy < 40 ? (40 - p.energy) / 300 : 0;
  const tilt = p.mental < 45 ? (45 - p.mental) / 280 : 0;
  const matchup = planMatchup(plan.id, oppPlan);
  return {
    chance: clamp(base + teamPerf + chem + matchup - fatigue - tilt, 0.06, 0.94),
    mode: 'normal',
    ratio,
  };
}

function opponentPlan(playerPlanId, streak) {
  const readChance = clamp(0.16 + 0.16 * Math.max(0, streak - 1), 0.16, 0.7);
  if (Math.random() < readChance) return { id: COUNTERED_BY[playerPlanId], read: true };
  return { id: pick(PLANS).id, read: false };
}

/* ------------------------------------------------------------------- KDA -- */

function rollKda(p, win, league) {
  const pr = ROLES[p.role].kda;
  const edge = clamp(normPower(p, PLANS[4]) / Math.max(20, leagueDemand(league)), 0.5, 1.6);
  let k = rand(pr.k[0], pr.k[1]);
  let d = rand(pr.d[0], pr.d[1]);
  let a = rand(pr.a[0], pr.a[1]);
  if (win) {
    k = Math.round(k * randF(1.05, 1.5) * edge);
    d = Math.max(0, Math.round(d * randF(0.35, 0.8)));
    a = Math.round(a * randF(1.0, 1.35));
  } else {
    k = Math.max(0, Math.round(k * randF(0.45, 0.9) * edge));
    d = Math.round(d * randF(1.15, 1.8)) + 1;
    a = Math.round(a * randF(0.65, 1.05));
  }
  const ratio = (k + a) / Math.max(1, d);
  return { k, d, a, ratio: Number(ratio.toFixed(2)), text: `${k}/${d}/${a}` };
}

const avgKda = (p) => (p.kdaCount ? Number((p.kdaSum / p.kdaCount).toFixed(2)) : 0);

/* --------------------------------------------------------- ÉCONOMIE LIGUE - */
/* Nerf financier : rien en LKL, très peu en Open Tour et en Division 2. */

const leagueMoneyMult = (league) => {
  if (league.noMoney) return 0;
  if (league.id === 'open') return 0.3;
  if (league.id === 'div2') return 0.45;
  if (ACADEMY_LEAGUES.includes(league.id)) return 0.7;
  return league.isMajor ? 1.35 : 1;
};

/* --------------------------------------------------------------- JOUEUR --- */

function createPlayer(pseudo, role, nationId) {
  const s = ROLES[role].start;
  const hidden = Number(randF(0.8, 1.8).toFixed(2));
  return {
    pseudo: pseudo.trim() || pick(PSEUDOS),
    role,
    nation: nationId,
    mechanics: rand(s.mechanics[0], s.mechanics[1]),
    macro: rand(s.macro[0], s.macro[1]),
    communication: rand(s.communication[0], s.communication[1]),
    hiddenPotential: hidden,
    stars: potentialStars(hidden),
    money: 0,
    energy: 100,
    mental: 100,
    followers: 0,
    age: 14,
    year: START_YEAR,
    season: 1,
    quarter: 0,
    slots: SLOTS_PER_QUARTER,
    matchesThisQuarter: 0,
    currentTeam: null,
    lastLeagueTier: -1,
    standings: [],
    teamRank: 10,
    alchemy: 50,
    rival: null,
    benched: false,
    missedInGame: 0,
    setup: { mouse: 0, keyboard: 0, chair: 0, screen: 0, stream: 0 },
    lifestyle: { flat: 0, physio: 0, nutri: 0, studio: 0 },
    seasonWins: 0,
    seasonLosses: 0,
    careerWins: 0,
    careerLosses: 0,
    kdaSum: 0,
    kdaCount: 0,
    seasonMoneyStart: 0,
    titles: [],
    awards: [],
    seasonLog: [],
    majorSeasons: 0,
    proSeasons: 0,
    peakRankIndex: 0,
    lastPlan: null,
    planStreak: 0,
    bootcampDone: false,
    tournamentDone: {},
    reviewDone: {},
    retireAsked: {},
  };
}

/* ============================================================== MERCATO ==== */
/* Toutes les règles de recrutement vivent ici : nationalité, âge, prestige,
   académies, détection des jeunes, vétérans de très haut elo.               */

function offerAllowed(p, league, ctx) {
  const { rankIndex, effectiveRank, currentTier, maxTier, minTier, prodigy, nation } = ctx;

  if (p.age < league.minAge) return false;

  /* Académies : plus rien à partir de 22 ans. */
  const isAcademy = ACADEMY_LEAGUES.includes(league.id);
  if (isAcademy && p.age >= 22) return false;

  /* Académies coréennes : Coréens uniquement, sauf prodige 1.68 – 1.80. */
  if (KOREAN_ACADEMIES.includes(league.id) && nation !== 'kr' && !isKoreanGrade(p)) return false;

  /* Filtre de prestige : un joueur installé ne redescend pas d’office. */
  if (ctx.prestigeFilter && (SMALL_LEAGUES.includes(league.id) || isAcademy)) return false;

  /* Rang exigé : les jeunes sont jugés sur leur projection, pas sur leur elo. */
  if (effectiveRank < league.minRankIndex) return false;
  if (league.maxRankIndex !== undefined && rankIndex > league.maxRankIndex) return false;

  /* Hiérarchie des paliers. Une académie accepte un prodige hors hiérarchie. */
  const tierOk = league.tier <= maxTier && league.tier >= minTier;
  const prodigyAcademy = isAcademy && prodigy && p.age <= 19 && effectiveRank >= league.minRankIndex;
  if (!tierOk && !prodigyAcademy) return false;

  /* Barrière régionale : LCK et LPL n’importent que des joueurs d’exception. */
  const region = LEAGUE_REGION[league.id];
  const home = (NATION_HOME_LEAGUES[nation] || []).includes(league.id);
  if (!home && region !== getNation(nation).region) {
    if (league.tier >= 5) {
      const crack = rankIndex >= RANK_INDEX.challenger && p.hiddenPotential >= 1.55 && (p.titles.length > 0 || p.majorSeasons >= 2);
      if (!crack) return false;
    } else if (league.isMajor) {
      if (rankIndex < RANK_INDEX.grandmaster && p.majorSeasons < 1) return false;
    } else if (league.tier >= 3) {
      if (rankIndex < league.minRankIndex + 1 && !prodigy) return false;
    }
  }
  return true;
}

function buildOffers(p) {
  const rankIndex = rankOf(p).index;
  const nation = p.nation;
  const currentTier = p.currentTeam ? getLeague(p.currentTeam.leagueId).tier : p.lastLeagueTier;
  const prodigy = isProdigy(p);
  const young = p.age <= 17;

  /* Détection des jeunes : un gamin qui claque des mécaniques est repéré même
     s’il n’a pas encore le rang. Fini les carrières mortes à 15 ans.        */
  let youthBonus = 0;
  if (young) {
    youthBonus += p.stars >= 5 ? 3 : p.stars >= 4 ? 2 : p.stars >= 3 ? 1 : 0;
    if (p.mechanics >= 55) youthBonus += 1;
    if (p.age <= 15) youthBonus += 1;
  } else if (p.age <= 19 && p.stars >= 4) {
    youthBonus += 1;
  }
  const effectiveRank = clamp(rankIndex + youthBonus, 0, RANKS.length - 1);

  const prodigyJump = prodigy && rankIndex >= RANK_INDEX.diamond && Math.random() < 0.12;
  const youngJump = young && p.stars >= 4;
  const maxTier = currentTier + (prodigyJump || youngJump ? 2 : 1);

  /* Filtre de prestige : plusieurs saisons en majeure + statut élevé.
     Un joueur installé ne redescend plus dans les petits circuits. */
  const prestigeFilter = (p.majorSeasons >= 2 || p.titles.length >= 1) && rankIndex >= RANK_INDEX.master;
  const minTier = prestigeFilter
    ? Math.max(0, p.titles.length >= 1 ? currentTier : currentTier - 1)
    : Math.max(0, currentTier - 1);

  /* Malus d’âge : très atténué pour les hauts elo et les gros comptes. */
  const elite = rankIndex >= RANK_INDEX.master || p.followers >= 5000;
  const ageOfferChance =
    p.age <= 27 ? 1 : clamp(1 - (p.age - 27) * (elite ? 0.05 : 0.13), elite ? 0.55 : 0.12, 1);

  const ctx = { rankIndex, effectiveRank, currentTier, maxTier, minTier, prodigy, nation, prestigeFilter };
  const offers = [];

  LEAGUES.forEach((league) => {
    if (!offerAllowed(p, league, ctx)) return;
    if (Math.random() > ageOfferChance) return;

    const teams = pickMany(league.teams, rand(1, 2));
    teams.forEach((teamName, i) => {
      const strength = teamStrength(teamName);
      const [baseMin, baseMax] = league.baseSalaryRange;
      let salary = rand(baseMin, baseMax);
      salary = Math.round(salary * (0.7 + (strength - 1) / 6));
      if (p.followers > 10000) salary += 500;
      if (p.followers > 100000) salary += 2500;
      if (p.followers > 500000) salary += 12000;
      if (rankIndex >= RANK_INDEX.challenger) salary = Math.round(salary * 1.25);
      if (league.noMoney) salary = 0;

      offers.push({
        id: `${league.id}-${i}-${Date.now()}-${rand(0, 9999)}`,
        leagueId: league.id,
        leagueName: league.name,
        leagueShort: league.short,
        leagueTier: league.tier,
        name: teamName,
        strength: Number(strength.toFixed(2)),
        goal: teamGoal(strength, league.teams.length),
        baseSalary: salary,
        isMajor: league.isMajor,
        isAcademy: ACADEMY_LEAGUES.includes(league.id),
        isStepUp: league.tier > currentTier,
        prodigyJump: prodigyJump && league.tier === currentTier + 2,
      });
    });
  });

  /* Filet de sécurité : un joueur détectable ne finit jamais sans aucune offre. */
  if (!offers.length) {
    const fallback = LEAGUES.filter((l) => {
      if (p.age < l.minAge) return false;
      if (ACADEMY_LEAGUES.includes(l.id) && p.age >= 22) return false;
      if (KOREAN_ACADEMIES.includes(l.id) && nation !== 'kr' && !isKoreanGrade(p)) return false;
      if (prestigeFilter && (SMALL_LEAGUES.includes(l.id) || ACADEMY_LEAGUES.includes(l.id))) return false;
      if (effectiveRank < l.minRankIndex) return false;
      if (l.maxRankIndex !== undefined && rankIndex > l.maxRankIndex) return false;
      if (l.tier > currentTier + 1) return false;
      const region = LEAGUE_REGION[l.id];
      const home = (NATION_HOME_LEAGUES[nation] || []).includes(l.id);
      if (!home && region !== getNation(nation).region && l.tier >= 4) return false;
      return true;
    });
    const best = fallback.sort((a, b) => b.tier - a.tier)[0];
    if (best) {
      const teamName = pick(best.teams);
      const strength = teamStrength(teamName);
      offers.push({
        id: `fallback-${Date.now()}`,
        leagueId: best.id,
        leagueName: best.name,
        leagueShort: best.short,
        leagueTier: best.tier,
        name: teamName,
        strength: Number(strength.toFixed(2)),
        goal: teamGoal(strength, best.teams.length),
        baseSalary: best.noMoney ? 0 : Math.round(rand(best.baseSalaryRange[0], best.baseSalaryRange[1]) * 0.8),
        isMajor: best.isMajor,
        isAcademy: ACADEMY_LEAGUES.includes(best.id),
        isStepUp: best.tier > currentTier,
        prodigyJump: false,
        rescue: true,
      });
    }
  }

  return offers.sort((a, b) => b.leagueTier - a.leagueTier || b.baseSalary - a.baseSalary);
}

/* ------------------------------------------------------------ RÉCOMPENSES - */

function computeAwards(p, finalRank, kda, league) {
  const out = [];
  const label = league ? league.short : '';
  if (finalRank <= 2 && kda >= 3.4 && Math.random() < 0.65) out.push(`MVP de la ${label}`);
  if (kda >= 3.0 && finalRank <= 4 && Math.random() < 0.5) out.push(`${p.role} de l’année (${label})`);
  if (p.proSeasons <= 1 && p.age <= 19 && finalRank <= 6) out.push(`Rookie de l’année (${label})`);
  if (finalRank <= 4 && kda >= 2.6 && !out.length && Math.random() < 0.5) out.push(`Équipe-type de la ${label}`);
  return out;
}

/* ----------------------------------------------------- PHRASE DE RETRAITE - */

function retirementQuote(p) {
  const titles = p.titles.length;
  const worlds = p.titles.filter((t) => t.name === 'Worlds').length;
  const peak = RANKS[p.peakRankIndex].name;
  if (worlds >= 2) return `Deux fois au sommet du monde. On ne dira plus « un grand joueur » : on dira une époque, et elle portait le nom de ${p.pseudo}.`;
  if (worlds === 1) return `${p.pseudo} range la souris avec la seule chose que l’argent n’achète pas : une Coupe du Monde, et une salle entière debout ce soir-là.`;
  if (titles >= 3) return `${titles} trophées, un vestiaire qui l’a suivi partout, et une carrière que les jeunes rejoueront en VOD pour comprendre le tempo.`;
  if (titles >= 1) return `Un titre, quelques finales, beaucoup de nuits blanches. ${p.pseudo} laisse une scène plus dure qu’il ne l’a trouvée.`;
  if (p.peakRankIndex >= RANK_INDEX.master) return `Jamais de trophée, mais un pic en ${peak} et une réputation de joueur qu’aucun coach n’aimait affronter en scrim.`;
  if (p.followers >= 200000) return `La scène ne retiendra pas de titre : elle retiendra une communauté, ${followersFmt(p.followers)} personnes, et un type qui a rendu la SoloQ regardable.`;
  return `Pas de sacre, pas de légende. Juste ${p.careerWins} victoires, une chambre d’ado au départ, et l’honnêteté d’avoir tout essayé jusqu’au bout.`;
}

/* ============================================================= STYLES / FX */

function GameStyles() {
  return (
    <style>{`
      @keyframes pe-fade-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes pe-pop { 0% { opacity: 0; transform: scale(.7); } 60% { transform: scale(1.08); } 100% { opacity: 1; transform: scale(1); } }
      @keyframes pe-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-9px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(4px); } }
      @keyframes pe-scan { 0% { transform: translateX(-110%); } 100% { transform: translateX(110%); } }
      @keyframes pe-float { 0% { opacity: 0; transform: translateY(14px) scale(.9); } 15% { opacity: 1; transform: translateY(0) scale(1); } 80% { opacity: 1; } 100% { opacity: 0; transform: translateY(-40px); } }
      @keyframes pe-ring { 0% { box-shadow: 0 0 0 0 rgba(129,140,248,.55); } 100% { box-shadow: 0 0 0 26px rgba(129,140,248,0); } }
      @keyframes pe-confetti { 0% { transform: translateY(-12vh) rotate(0deg); opacity: 1; } 100% { transform: translateY(112vh) rotate(760deg); opacity: .85; } }
      @keyframes pe-spin-slow { to { transform: rotate(360deg); } }
      @keyframes pe-glow { 0%,100% { filter: drop-shadow(0 0 12px rgba(250,204,21,.55)); } 50% { filter: drop-shadow(0 0 40px rgba(250,204,21,.95)); } }
      @keyframes pe-bar { from { width: 4%; } to { width: 100%; } }
      @keyframes pe-slide-in { from { opacity: 0; transform: translateY(-24px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @keyframes pe-beam { 0%,100% { opacity: .25; transform: scaleY(1); } 50% { opacity: .7; transform: scaleY(1.15); } }
      @keyframes pe-zoom-slow { from { transform: scale(1); } to { transform: scale(1.12); } }
      @keyframes pe-letter { 0% { opacity: 0; transform: translateY(26px) rotateX(70deg); } 100% { opacity: 1; transform: translateY(0) rotateX(0); } }

      .pe-fade-up  { animation: pe-fade-up .38s ease-out both; }
      .pe-pop      { animation: pe-pop .42s cubic-bezier(.34,1.56,.64,1) both; }
      .pe-shake    { animation: pe-shake .5s ease-in-out both; }
      .pe-float    { animation: pe-float 1.6s ease-out forwards; }
      .pe-ring     { animation: pe-ring 1.4s ease-out infinite; }
      .pe-glow     { animation: pe-glow 2.2s ease-in-out infinite; }
      .pe-spin-slow{ animation: pe-spin-slow 14s linear infinite; }
      .pe-slide-in { animation: pe-slide-in .45s cubic-bezier(.34,1.4,.64,1) both; }
      .pe-bar      { animation: pe-bar .85s ease-in-out forwards; }
      .pe-beam     { animation: pe-beam 3s ease-in-out infinite; }
      .pe-zoom     { animation: pe-zoom-slow 9s ease-out forwards; }
      .pe-letter   { animation: pe-letter .6s cubic-bezier(.2,1.4,.5,1) both; display: inline-block; }
      .pe-scanline { position: absolute; inset: 0; overflow: hidden; }
      .pe-scanline::after { content: ''; position: absolute; top: 0; bottom: 0; width: 45%;
        background: linear-gradient(90deg, transparent, rgba(148,163,184,.22), transparent);
        animation: pe-scan 1.15s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) {
        .pe-fade-up, .pe-pop, .pe-shake, .pe-float, .pe-ring, .pe-glow, .pe-spin-slow,
        .pe-slide-in, .pe-bar, .pe-beam, .pe-zoom, .pe-letter { animation: none !important; }
        .pe-scanline::after { animation: none; }
      }
    `}</style>
  );
}

/* ------------------------------------------------------------- UI PRIMITIVES */

const TONE_CLASS = {
  good: 'border-emerald-400 text-emerald-200',
  bad: 'border-rose-400 text-rose-200',
  warn: 'border-amber-400 text-amber-200',      // neutre / mitigé : orange, jamais rouge
  info: 'border-indigo-400 text-indigo-200',
  neutral: 'border-slate-600 text-slate-200',
};

function Gauge({ label, value, max = STAT_CAP, tone = 'from-indigo-500 to-violet-400', suffix }) {
  const pct = clamp((value / max) * 100, 0, 100);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{label}</span>
        <span className="text-sm font-semibold tabular-nums text-slate-100">
          {Math.round(value)}
          {suffix}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div className={`h-full rounded-full bg-gradient-to-r ${tone} transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function RankBadge({ player, large }) {
  const { rank, next, progress } = rankOf(player);
  return (
    <div className={`rounded-xl border border-slate-700/70 bg-slate-800/50 ${large ? 'p-4' : 'px-3 py-2'}`}>
      <div className="flex items-center gap-2">
        <span className={large ? 'text-2xl' : 'text-lg'}>{rank.icon}</span>
        <div>
          <p className={`font-bold leading-none ${rank.color} ${large ? 'text-xl' : 'text-sm'}`}>{rank.name}</p>
          <p className="mt-0.5 text-[10px] uppercase tracking-widest text-slate-500">
            {next ? `vers ${next.name}` : 'sommet du ladder'}
          </p>
        </div>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300 transition-all duration-700"
             style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
    </div>
  );
}

function Modal({ title, subtitle, children, onClose, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div className={`pe-slide-in w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-xl'} max-h-[92vh] overflow-y-auto
                       rounded-t-3xl border border-slate-700/70 bg-slate-900 shadow-2xl sm:rounded-2xl`}>
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-800 bg-slate-900/95 px-5 py-4 backdrop-blur">
          <div>
            <h2 className="text-lg font-bold text-slate-50">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
          </div>
          {onClose && (
            <button onClick={onClose} className="rounded-lg px-2 py-1 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200" aria-label="Fermer">✕</button>
          )}
        </div>
        <div className="px-5 py-5">{children}</div>
      </div>
    </div>
  );
}

function ActionCard({ icon, title, desc, onClick, disabled, tone = 'indigo', badge }) {
  const tones = {
    indigo: 'hover:border-indigo-400/70 hover:bg-indigo-500/10',
    emerald: 'hover:border-emerald-400/70 hover:bg-emerald-500/10',
    amber: 'hover:border-amber-400/70 hover:bg-amber-500/10',
    rose: 'hover:border-rose-400/70 hover:bg-rose-500/10',
    cyan: 'hover:border-cyan-400/70 hover:bg-cyan-500/10',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group w-full rounded-xl border border-slate-700/70 bg-slate-800/40 p-4 text-left transition
                  hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${tones[tone]}`}
    >
      <div className="flex items-center gap-2 text-slate-100">
        <span className="text-lg transition group-hover:scale-110">{icon}</span>
        <span className="font-semibold">{title}</span>
        {badge && (
          <span className="ml-auto rounded bg-slate-700/70 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-slate-300">{badge}</span>
        )}
      </div>
      <p className="mt-1 text-sm leading-snug text-slate-400">{desc}</p>
    </button>
  );
}

function StatPill({ label, value, tone = 'text-slate-50' }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-800/40 px-4 py-3">
      <p className="text-[10px] uppercase tracking-widest text-slate-500">{label}</p>
      <p className={`mt-1 text-lg font-bold tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}

function HistoryTable({ log }) {
  if (!log.length) return <p className="text-sm text-slate-400">Aucune saison terminée pour l’instant.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-widest text-slate-500">
            <th className="py-2 pr-3">Saison</th>
            <th className="py-2 pr-3">Équipe</th>
            <th className="py-2 pr-3">Ligue</th>
            <th className="py-2 pr-3">Bilan</th>
            <th className="py-2 pr-3">KDA</th>
            <th className="py-2">Résultat</th>
          </tr>
        </thead>
        <tbody>
          {log.map((s) => (
            <tr key={`${s.season}-${s.year}`} className="border-t border-slate-800 align-top">
              <td className="py-2 pr-3 text-slate-400">S{s.season} · {s.year}</td>
              <td className="py-2 pr-3 font-semibold text-slate-100">{s.team}</td>
              <td className="py-2 pr-3 text-slate-400">{s.league}</td>
              <td className="py-2 pr-3 tabular-nums text-slate-300">{s.wins}V — {s.losses}D</td>
              <td className="py-2 pr-3 tabular-nums text-cyan-300">{s.kda || '—'}</td>
              <td className="py-2">
                <span className={s.champion ? 'font-semibold text-amber-300' : 'text-slate-300'}>{s.result}</span>
                {s.awards?.length > 0 && (
                  <span className="mt-0.5 block text-xs text-fuchsia-300">{s.awards.join(' · ')}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================================
   COMPOSANT PRINCIPAL
   ========================================================================== */

export default function App() {
  const [screen, setScreen] = useState('home');   // home | create | game | end
  const [player, setPlayer] = useState(null);
  const [log, setLog] = useState([]);
  const [modal, setModal] = useState(null);
  const [pending, setPending] = useState(null);
  const [tournament, setTournament] = useState(null);
  const [offers, setOffers] = useState([]);
  const [fx, setFx] = useState(null);
  const [deltas, setDeltas] = useState(null);
  const [rankFlash, setRankFlash] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const [bigEvent, setBigEvent] = useState(null);
  const [review, setReview] = useState(null);
  const [sanction, setSanction] = useState(null);
  const [flash, setFlash] = useState(null);
  const logRef = useRef(null);
  const logId = useRef(0);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  };

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = 0;
  }, [log]);

  /* ----------------------------------------------------------- JOURNAL ---- */

  const write = (text, tone = 'neutral') => {
    logId.current += 1;
    setLog((prev) => [{ id: logId.current, text, tone }, ...prev].slice(0, 120));
  };

  const writeMany = (lines) => {
    const entries = lines.filter(Boolean).map(([text, tone = 'neutral']) => {
      logId.current += 1;
      return { id: logId.current, text, tone };
    });
    setLog((prev) => [...entries.reverse(), ...prev].slice(0, 120));
  };

  const toast = (text) => {
    setFlash(text);
    later(() => setFlash(null), 2200);
  };

  const showDeltas = (list) => {
    if (!list?.length) return;
    setDeltas({ id: Math.random(), list });
    later(() => setDeltas(null), 1700);
  };

  /* Un événement de vie : ligne de journal, plus pop-up centrale si financier. */
  const pushEvent = (res, lines) => {
    if (!res) return;
    lines.push([res.text, res.tone]);
    if (res.big) later(() => setBigEvent(res), 500);
  };

  /* -------------------------------------------------------- DÉMARRAGE ----- */

  const startCareer = (pseudo, role, nationId) => {
    const p = createPlayer(pseudo, role, nationId);
    p.peakRankIndex = rankOf(p).index;
    setPlayer(p);
    setLog([]);
    logId.current = 0;
    setModal(null); setPending(null); setTournament(null); setOffers([]);
    setReview(null); setBigEvent(null); setSanction(null); setCelebration(null);
    setScreen('game');
    const r = rankOf(p);
    const n = getNation(nationId);
    later(() => {
      writeMany([
        [`${p.pseudo}, 14 ans, ${p.role}, ${n.flag} ${n.name}. Tout commence dans la chambre chez les parents.`, 'good'],
        [`Stats de départ — Méc ${p.mechanics} / Mac ${p.macro} / Com ${p.communication}.`],
        [`Les recruteurs parlent d’un potentiel ${starsText(p.stars)}${isProdigy(p) ? ' — statut PRODIGE, les académies vont appeler vite.' : '.'}`, isProdigy(p) ? 'good' : 'warn'],
        [`Classement actuel : ${r.rank.name}. Entre 14 et 16 ans, les mécaniques montent vite : c’est maintenant.`, 'info'],
      ]);
    }, 60);
  };

  /* ------------------------------------------------------- APPLICATION ---- */

  const commit = (next, lines) => {
    const before = rankOf(player).index;
    const p = { ...player, ...next };
    p.mechanics = clamp(p.mechanics, 1, STAT_CAP);
    p.macro = clamp(p.macro, 1, STAT_CAP);
    p.communication = clamp(p.communication, 1, STAT_CAP);
    p.energy = clamp(p.energy, 0, 100);
    p.mental = clamp(p.mental, 0, 100);
    p.alchemy = clamp(p.alchemy, 0, 100);
    p.money = Math.max(0, p.money);
    p.followers = Math.max(0, p.followers);
    const after = rankOf(p);
    p.peakRankIndex = Math.max(p.peakRankIndex, after.index);
    setPlayer(p);
    if (after.index !== before) {
      setRankFlash({ rank: after.rank, up: after.index > before });
      later(() => setRankFlash(null), 2600);
    }
    if (lines) writeMany(lines);
    return p;
  };

  /* ------------------------------------------------ RYTHME : CRÉNEAUX ----- */

  const finishSlot = (p, lines, list) => {
    p.slots = Math.max(0, p.slots - 1);
    if (p.slots <= 0) {
      endQuarter(p, lines, list);
    } else {
      commit(p, lines);
      showDeltas(list);
    }
  };

  const endQuarter = (p, lines = [], list = []) => {
    const league = p.currentTeam ? getLeague(p.currentTeam.leagueId) : null;
    if (league && p.quarter < 3 && !p.benched) {
      const key = `${p.year}-${p.quarter}`;
      const t = getTournamentFor(p.quarter, league, p.teamRank);
      if (t && !p.tournamentDone[`${p.year}-${t.id}`]) {
        p.tournamentDone = { ...p.tournamentDone, [`${p.year}-${t.id}`]: true, [key]: true };
        lines.push([`${t.name} : ${p.currentTeam.name} est qualifié (${p.teamRank}e de ${league.short}).`, 'good']);
        commit(p, lines);
        showDeltas(list);
        setTournament({ ...t, index: 0 });
        later(() => setModal('tournament'), 350);
        return;
      }
    }
    advanceQuarter(p, lines, list);
  };

  const advanceQuarter = (p, lines = [], list = []) => {
    if (p.quarter >= 3) { commit(p, lines); showDeltas(list); return; }
    p.quarter += 1;
    p.matchesThisQuarter = 0;
    p.slots = p.quarter === 3 ? 2 : SLOTS_PER_QUARTER;

    if (p.currentTeam) {
      const salary = Math.round(p.currentTeam.salary * 3 * (p.benched ? 0.5 : 1));
      if (salary > 0) {
        p.money += salary;
        lines.push([`Salaire du trimestre versé : +${money(salary)}${p.benched ? ' (réduit, joueur remplaçant)' : ''}.`, 'info']);
      }
      if (p.benched && p.standings.length) {
        p.standings = playMatchday(p.standings, p.currentTeam.name, 'auto');
        p.standings = playMatchday(p.standings, p.currentTeam.name, 'auto');
        p.teamRank = standingRank(p.standings, p.currentTeam.name);
        lines.push([`Deux journées jouées sans toi. ${p.currentTeam.name} est ${p.teamRank}e.`, 'warn']);
      }
    }

    if (p.quarter === 3) {
      seasonReview(p, lines, list);
      return;
    }
    lines.push([`— ${QUARTERS[p.quarter]} — ${SLOTS_PER_QUARTER} créneaux disponibles.`, 'info']);
    commit(p, lines);
    showDeltas(list);
  };

  /* -------------------------------------------------- BILAN DE FIN DE SAISON */

  const seasonReview = (p, lines = [], list = []) => {
    const league = p.currentTeam ? getLeague(p.currentTeam.leagueId) : null;
    const kda = p.kdaCount ? Number((p.kdaSum / p.kdaCount).toFixed(2)) : 0;
    let finalRank = null;
    let result = 'Saison sans contrat';
    let champion = false;
    let awards = [];

    if (league && p.currentTeam) {
      finalRank = p.standings.length ? standingRank(p.standings, p.currentTeam.name) : p.teamRank;
      const teamCount = league.teams.length;
      const seasonTitles = p.titles.filter((t) => t.year === p.year);
      if (seasonTitles.length) {
        champion = true;
        result = `Vainqueur : ${seasonTitles.map((t) => t.name).join(', ')} · ${finalRank}e de ${league.short}`;
      } else if (finalRank === 1) {
        champion = true;
        result = `Champion de la saison régulière (${league.short})`;
      } else if (finalRank >= teamCount - 1) {
        result = `${finalRank}e sur ${teamCount} — zone de relégation`;
      } else {
        result = `${finalRank}e sur ${teamCount} en ${league.short}`;
      }
      awards = computeAwards(p, finalRank, kda, league);
      if (p.benched) awards = [];
      p.proSeasons += 1;
      if (league.isMajor) p.majorSeasons += 1;
      if (awards.length) {
        p.awards = [...p.awards, ...awards.map((a) => ({ name: a, year: p.year, age: p.age }))];
        lines.push([`🏅 Récompenses de fin d’année : ${awards.join(' · ')}.`, 'good']);
      }
    }

    const entry = {
      season: p.season,
      year: p.year,
      age: p.age,
      team: p.currentTeam ? p.currentTeam.name : 'Sans équipe',
      league: league ? league.short : 'SoloQ',
      wins: p.seasonWins,
      losses: p.seasonLosses,
      kda,
      result,
      champion,
      awards,
    };
    p.seasonLog = [...p.seasonLog, entry];

    lines.push([`— Fin de saison ${p.season} (${p.year}) — ${result}.`, champion ? 'good' : 'warn']);
    commit(p, lines);
    showDeltas(list);
    setReview({
      ...entry,
      rank: rankOf(p).rank.name,
      money: p.money,
      followers: p.followers,
      titlesTotal: p.titles.length,
    });
    later(() => setModal('seasonReview'), 300);
  };

  /* --------------------------------------------------- CHANGEMENT DE SAISON */

  const endSeason = (base, extra = []) => {
    const p = { ...base };
    const lines = [...extra];
    const wasMinor = p.age < 18;

    p.age += 1;
    p.year += 1;
    p.season += 1;
    p.quarter = 0;
    p.slots = SLOTS_PER_QUARTER;
    p.matchesThisQuarter = 0;
    p.seasonWins = 0;
    p.seasonLosses = 0;
    p.kdaSum = 0;
    p.kdaCount = 0;
    p.missedInGame = 0;
    p.sanctioned = false;
    p.benched = false;
    p.bootcampDone = false;

    const rest = rand(15, 40);
    p.energy = clamp(p.energy + rest, 0, 100);
    p.mental = clamp(p.mental + rand(5, 25), 0, 100);

    /* Classement régional remis à zéro après l’intersaison. */
    if (p.currentTeam) {
      p.standings = buildStandings(p.currentTeam.leagueId, p.currentTeam.name);
      p.teamRank = standingRank(p.standings, p.currentTeam.name);
    } else {
      p.standings = [];
      p.teamRank = 10;
    }

    /* Vieillissement : léger dès 25 ans, brutal à partir de 30. */
    if (p.age >= 30) {
      const dm = rand(5, 11);
      const dr = rand(2, 5);
      p.mechanics = Math.max(1, p.mechanics - dm);
      p.communication = Math.max(1, p.communication - Math.round(dr / 2));
      const mg = rand(1, 3);
      p.macro = clamp(p.macro + mg, 1, STAT_CAP);
      lines.push([`${p.age} ans : les mains ne suivent plus. -${dm} Méc, +${mg} Macro (l’expérience reste).`, 'bad']);
    } else if (p.age >= 27) {
      const dm = rand(2, 5);
      p.mechanics = Math.max(1, p.mechanics - dm);
      const mg = rand(1, 3);
      p.macro = clamp(p.macro + mg, 1, STAT_CAP);
      lines.push([`${p.age} ans : réflexes en léger recul. -${dm} Méc, +${mg} Macro.`, 'warn']);
    } else if (p.age >= 25) {
      const dm = rand(1, 3);
      p.mechanics = Math.max(1, p.mechanics - dm);
      lines.push([`${p.age} ans : la SoloQ demande plus d’efforts. -${dm} Méc.`, 'warn']);
    }

    if (wasMinor && p.age >= 18) {
      lines.push(['Majorité atteinte : départ de chez les parents, loyer à payer, plus de couvre-feu.', 'warn']);
    }
    lines.push([`— Saison ${p.season} (${p.year}) — ${p.pseudo}, ${p.age} ans. +${rest} Énergie.`, 'info']);

    setModal(null); setOffers([]); setPending(null); setTournament(null); setReview(null);
    commit(p, lines);

    if (p.age >= MAX_AGE) {
      later(() => setScreen('end'), 600);
      return;
    }
    /* Pensées de retraite à partir de 28 ans, de plus en plus insistantes. */
    if (p.age >= 28 && !p.retireAsked[p.year]) {
      const chance = p.age >= 33 ? 0.95 : p.age >= 30 ? 0.8 : 0.5;
      if (Math.random() < chance) {
        setPlayer((prev) => ({ ...prev, retireAsked: { ...prev.retireAsked, [p.year]: true } }));
        later(() => setModal('retireThought'), 800);
      }
    }
  };

  /* ------------------------------------------------------------ BOUTIQUE -- */

  const buy = (item) => {
    const level = player.setup[item.key];
    if (level >= item.tiers.length) return toast('Palier maximum atteint.');
    const tier = item.tiers[level];
    if (player.money < tier.price) return toast('Pas assez d’argent.');
    const p = { ...player, money: player.money - tier.price, setup: { ...player.setup, [item.key]: level + 1 } };
    commit(p, [[`Achat — ${item.name} T${level + 1} « ${tier.label} » : -${money(tier.price)}. ${tier.desc}`, 'good']]);
    showDeltas([{ label: 'Argent', value: -tier.price, unit: '€' }]);
  };

  const buyLifestyle = (item) => {
    const level = player.lifestyle[item.key];
    if (level >= item.tiers.length) return toast('Niveau maximum atteint.');
    if (item.minAge && player.age < item.minAge) return toast(`Disponible à partir de ${item.minAge} ans.`);
    const tier = item.tiers[level];
    if (player.money < tier.price) return toast('Pas assez d’argent.');
    const p = { ...player, money: player.money - tier.price, lifestyle: { ...player.lifestyle, [item.key]: level + 1 } };
    const mt = rand(3, 10);
    p.mental = clamp(p.mental + mt, 0, 100);
    commit(p, [[`Lifestyle — ${item.name} « ${tier.label} » : -${money(tier.price)}, +${mt} Mental. ${tier.desc}`, 'good']]);
    showDeltas([{ label: 'Argent', value: -tier.price, unit: '€' }, { label: 'Mental', value: mt }]);
  };

  /* ------------------------------------------------------- ENTRAÎNEMENTS -- */

  const trainingOutcome = (p, action) => {
    const lines = [];
    const list = [];
    const add = (label, value, unit) => value && list.push({ label, value, unit });

    switch (action.id) {
      case 'soloq': {
        const g = addStat(p, 'mechanics', rand(2, 5), soloqMechMult(p));
        const cost = spendEnergy(p, rand(15, 30));
        lines.push([`SoloQ jusqu’à 3 h du matin : +${g} Méc, -${cost} Énergie.`, 'good']);
        add('Méc', g); add('Énergie', -cost);
        break;
      }
      case 'marathon': {
        const g = addStat(p, 'mechanics', rand(4, 8), soloqMechMult(p));
        const cost = spendEnergy(p, rand(35, 55));
        const ml = loseMental(p, rand(6, 16));
        lines.push([`Marathon de 14 heures, mains en compote : +${g} Méc, -${cost} Énergie, -${ml} Mental.`, 'warn']);
        add('Méc', g); add('Énergie', -cost); add('Mental', -ml);
        break;
      }
      case 'duo': {
        const g = addStat(p, 'mechanics', rand(1, 3), soloqMechMult(p));
        const c = addStat(p, 'communication', rand(2, 4));
        const cost = spendEnergy(p, rand(10, 20));
        lines.push([`Duo en vocal toute la soirée : +${g} Méc, +${c} Com, -${cost} Énergie.`, 'good']);
        add('Méc', g); add('Com', c); add('Énergie', -cost);
        break;
      }
      case 'flex': {
        const m = addStat(p, 'macro', rand(2, 4));
        const c = addStat(p, 'communication', rand(2, 5));
        const cost = spendEnergy(p, rand(10, 22));
        lines.push([`Inhouse 5v5 avec des joueurs du circuit : +${m} Macro, +${c} Com, -${cost} Énergie.`, 'good']);
        add('Macro', m); add('Com', c); add('Énergie', -cost);
        break;
      }
      case 'stream': {
        const mult = streamMult(p);
        const nf = Math.round((rand(25, 140) + p.followers * randF(0.02, 0.09)) * mult);
        const earned = Math.round((rand(20, 90) + p.followers * randF(0.02, 0.06)) * mult);
        const ml = Math.max(1, rand(1, 3));
        const cost = spendEnergy(p, rand(8, 18));
        p.followers += nf; p.money += earned; p.macro = Math.max(1, p.macro - ml);
        lines.push([`Stream ranked de ${rand(4, 11)} h : +${followersFmt(nf)} followers, +${money(earned)}, -${ml} Macro, -${cost} Énergie.`, 'good']);
        add('Followers', nf); add('Argent', earned, '€'); add('Macro', -ml); add('Énergie', -cost);
        break;
      }
      case 'chatting': {
        const mult = streamMult(p);
        const nf = Math.round((rand(60, 260) + p.followers * randF(0.03, 0.12)) * mult);
        const earned = Math.round((rand(10, 45) + p.followers * randF(0.01, 0.03)) * mult);
        const mt = rand(4, 12);
        const cost = spendEnergy(p, rand(5, 15));
        p.followers += nf; p.money += earned; p.mental = clamp(p.mental + mt, 0, 100);
        lines.push([`Just Chatting, story time et débats : +${followersFmt(nf)} followers, +${money(earned)}, +${mt} Mental, -${cost} Énergie.`, 'good']);
        add('Followers', nf); add('Argent', earned, '€'); add('Mental', mt);
        break;
      }
      case 'collab': {
        const mult = streamMult(p);
        const nf = Math.round((rand(300, 1500) + p.followers * randF(0.08, 0.22)) * mult);
        const earned = Math.round((rand(30, 200) + p.followers * randF(0.01, 0.04)) * mult);
        const cost = spendEnergy(p, rand(15, 25));
        const mt = rand(2, 8);
        p.followers += nf; p.money += earned; p.mental = clamp(p.mental + mt, 0, 100);
        lines.push([`Collab avec un gros streamer, raid en fin d’émission : +${followersFmt(nf)} followers, +${money(earned)}, -${cost} Énergie.`, 'good']);
        add('Followers', nf); add('Argent', earned, '€'); add('Énergie', -cost);
        break;
      }
      case 'clips': {
        const mult = streamMult(p);
        const nf = Math.round((rand(80, 400) + p.followers * randF(0.02, 0.07)) * mult);
        const cost = spendEnergy(p, rand(8, 18));
        p.followers += nf;
        lines.push([`Montage de clips verticaux jusqu’au bout de la nuit : +${followersFmt(nf)} followers, -${cost} Énergie.`, 'warn']);
        add('Followers', nf); add('Énergie', -cost);
        break;
      }
      case 'vod': {
        const m = addStat(p, 'macro', rand(2, 5));
        const ml = loseMental(p, rand(5, 18));
        lines.push([`VOD review image par image : +${m} Macro, -${ml} Mental.`, 'warn']);
        add('Macro', m); add('Mental', -ml);
        break;
      }
      case 'coach': {
        const price = coachPrice(p);
        if (p.money < price) {
          lines.push([`Le coach demande ${money(price)} à ton niveau. Séance annulée.`, 'warn']);
          break;
        }
        const m = addStat(p, 'macro', rand(3, 6));
        const c = addStat(p, 'communication', rand(2, 4));
        const cost = spendEnergy(p, rand(5, 15));
        p.money -= price;
        lines.push([`Séance avec un coach de la scène : -${money(price)}, +${m} Macro, +${c} Com, -${cost} Énergie.`, 'good']);
        add('Argent', -price, '€'); add('Macro', m); add('Com', c);
        break;
      }
      case 'rest': {
        const e = Math.round(rand(30, 50) * restMult(p));
        const mt = Math.round(rand(22, 40) * restMult(p));
        p.energy = clamp(p.energy + e, 0, 100);
        p.mental = clamp(p.mental + mt, 0, 100);
        lines.push([`Journée off complète, volets fermés : +${e} Énergie, +${mt} Mental.`, 'good']);
        add('Énergie', e); add('Mental', mt);
        break;
      }
      case 'gym': {
        const e = Math.round(rand(18, 32) * restMult(p));
        const mt = Math.round(rand(14, 28) * restMult(p));
        p.energy = clamp(p.energy + e, 0, 100);
        p.mental = clamp(p.mental + mt, 0, 100);
        lines.push([`Sport, grand air, zéro écran : +${e} Énergie, +${mt} Mental.`, 'good']);
        add('Énergie', e); add('Mental', mt);
        break;
      }
      default:
        break;
    }

    if (p.energy <= 0) {
      const loss = loseMental(p, rand(5, 15));
      lines.push([`Burnout : le corps lâche avant la tête, -${loss} Mental.`, 'bad']);
      add('Mental', -loss);
    }
    pushEvent(rollLifeEvent(p), lines);
    return { lines, list };
  };

  const runTraining = (action) => {
    setModal(null);
    setFx({ type: 'action', icon: action.icon, label: action.anim, name: action.name });
    later(() => {
      const p = { ...player };
      const { lines, list } = trainingOutcome(p, action);
      setFx(null);
      finishSlot(p, lines, list);
    }, 900);
  };

  /* ---------------------------------------------------- BOOTCAMP EN CORÉE - */

  const BOOTCAMP_PRICE = 5000;

  const runBootcamp = () => {
    if (player.money < BOOTCAMP_PRICE) return toast('Il faut 5 000 € pour partir.');
    setModal(null);
    setFx({ type: 'action', icon: '✈️', label: 'Trois semaines à Séoul, serveur coréen', name: 'Bootcamp en Corée' });
    later(() => {
      const p = { ...player, money: player.money - BOOTCAMP_PRICE, bootcampDone: true };
      const lines = [[`Bootcamp en Corée : -${money(BOOTCAMP_PRICE)}.`, 'info']];
      const list = [{ label: 'Argent', value: -BOOTCAMP_PRICE, unit: '€' }];
      const success = Math.random() < 0.55 + (p.mental - 50) / 400;
      setFx(null);
      if (success) {
        const g = addStat(p, 'mechanics', rand(7, 12), 1.4);
        const m = addStat(p, 'macro', rand(4, 8));
        const mt = rand(5, 15);
        p.mental = clamp(p.mental + mt, 0, 100);
        p.energy = clamp(p.energy - rand(10, 25), 0, 100);
        lines.push([`Serveur coréen, dix heures par jour, zéro français dans le vocal : +${g} Méc, +${m} Macro, +${mt} Mental.`, 'good']);
        list.push({ label: 'Méc', value: g }, { label: 'Macro', value: m });
      } else {
        const ml = loseMental(p, rand(25, 45));
        const d = rand(2, 5);
        p.mechanics = Math.max(1, p.mechanics - d);
        p.energy = clamp(p.energy - rand(15, 30), 0, 100);
        lines.push([`Décalage horaire, ping, solitude : le bootcamp tourne au cauchemar. -${ml} Mental, -${d} Méc.`, 'bad']);
        list.push({ label: 'Mental', value: -ml }, { label: 'Méc', value: -d });
      }
      commit(p, lines);
      showDeltas(list);
    }, 1100);
  };

  /* --------------------------------------------------------------- MATCHS - */

  const buildOpponent = (p) => {
    const league = getLeague(p.currentTeam.leagueId);
    const others = (p.standings.length ? p.standings : buildStandings(league.id, p.currentTeam.name))
      .filter((t) => t.name !== p.currentTeam.name);
    let team = pick(others);
    if (p.rival && Math.random() < 0.3) {
      const rivalTeam = others.find((t) => t.name === p.rival.team);
      if (rivalTeam) team = rivalTeam;
    }
    const isRival = p.rival && team.name === p.rival.team;
    return {
      team: team.name,
      strength: team.strength,
      rank: p.standings.length ? standingRank(p.standings, team.name) : rand(1, league.teams.length),
      laner: isRival ? p.rival.pseudo : pick(PSEUDOS),
      isRival,
    };
  };

  const openPlan = (context) => {
    const p = player;
    let opponent;
    if (context === 'tournament' && tournament?.majorOnly) {
      /* Adversaire international : une autre ligue majeure. */
      const foreign = pick(LEAGUES.filter((l) => l.isMajor && l.id !== p.currentTeam?.leagueId));
      const team = pick(foreign.teams);
      opponent = { team: `${team} (${foreign.short})`, laner: pick(PSEUDOS), isRival: false, rank: rand(1, 4), strength: teamStrength(team) };
    } else {
      opponent = buildOpponent(p);
    }
    setPending({ context, opponent, plans: pickMany(PLANS, 3) });
    setModal('plan');
  };

  const choosePlan = (plan) => {
    const league = getLeague(player.currentTeam?.leagueId);
    const streak = player.lastPlan === plan.id ? player.planStreak + 1 : 1;
    const opp = opponentPlan(plan.id, streak);
    const { context, opponent } = pending;

    let boost = 0;
    let stageLabel = `Journée de ${league.short}`;
    if (context === 'tournament' && tournament) {
      boost = 7 * (tournament.index + 1);
      stageLabel = `${tournament.name} — ${tournament.stages[tournament.index]}`;
    }

    const p = { ...player, lastPlan: plan.id, planStreak: streak };
    const lines = [[`${stageLabel} contre ${opponent.team} (${opponent.laner}) : plan « ${plan.label} ».`, 'info']];
    if (opponent.isRival) lines.push([`Duel direct contre ${player.rival.pseudo}. Toute la scène regarde ce matchup.`, 'warn']);
    if (streak >= 3) lines.push([`Troisième match d’affilée sur le même plan : les analystes adverses ont des notes.`, 'warn']);

    const teamCount = league.teams.length;
    const { chance, mode, ratio } = computeWinChance(p, plan, league, {
      teamRank: p.teamRank,
      teamCount,
      boost,
      oppPlan: opp.id,
      alchemy: p.alchemy,
    });

    if (mode === 'smurf') lines.push([`Tu es très au-dessus du niveau de la ${league.short}. Ça se voit dès la phase de lane.`, 'good']);
    if (mode === 'drown') lines.push([`Le niveau de la ${league.short} est nettement au-dessus du tien. Ça va faire mal.`, 'bad']);

    setModal(null);
    commit(p, lines);

    /* Le rythme varie : une partie sur deux se joue sans micro-décision. */
    const wantsEvent = mode === 'normal' && Math.random() < 0.55;
    const evPool = ROLE_EVENTS[p.role];
    if (wantsEvent) {
      setPending({ ...pending, plan, chance, opp, event: pick(evPool), mode, ratio });
      later(() => setModal('ingame'), 250);
    } else {
      setPending({ ...pending, plan, chance, opp, mode, ratio });
      runMatchResolution(p, { plan, chance, opp, context, mode, opponent, extra: [] });
    }
  };

  const chooseMicro = (type) => {
    const { event, chance, context, opp, plan, opponent } = pending;
    const p = { ...player };
    const lines = [];
    let finalChance = chance;
    let forcedLoss = false;
    let ok = true;
    let fxTitle = '';
    let fxDetail = '';

    if (type === 'risky') {
      const success = Math.random() < clamp(0.35 + (p.mechanics - event.risky.diff) / 110, 0.1, 0.9);
      ok = success;
      if (success) {
        finalChance = 0.95;
        fxTitle = 'RÉUSSI';
        fxDetail = `${event.risky.label} — le fight bascule.`;
        lines.push([`${event.title} — ${event.risky.label} : réussi, la salle explose.`, 'good']);
      } else {
        forcedLoss = true;
        const ml = loseMental(p, rand(10, 28));
        p.missedInGame += 1;
        fxTitle = 'RATÉ';
        fxDetail = `${event.risky.label} — -${ml} Mental.`;
        lines.push([`${event.title} — ${event.risky.label} : raté. -${ml} Mental.`, 'bad']);
        if (p.currentTeam) lines.push([`Le staff note l’erreur (${p.missedInGame} cette saison).`, 'warn']);
      }
    } else {
      const success = Math.random() < clamp(0.45 + (p.macro - event.safe.diff) / 110, 0.2, 0.88);
      finalChance = clamp(chance + (success ? 0.16 : 0.02), 0.05, 0.94);
      ok = success;
      fxTitle = success ? 'MACRO PROPRE' : 'NEUTRE';
      fxDetail = `${event.safe.label} — aucune perte de stats.`;
      lines.push([`${event.title} — ${event.safe.label} : ${success ? 'la macro paie' : 'sans dégât'}.`, 'warn']);
    }

    if (opp?.read) lines.push([`Le staff adverse avait préparé un contre : draft « ${planLabel(opp.id)} ».`, 'warn']);

    setModal(null);
    setFx({ type: 'micro', ok, title: fxTitle, detail: fxDetail, risky: type === 'risky' });
    later(() => {
      setFx(null);
      runMatchResolution(p, { plan, chance: finalChance, opp, context, forcedLoss, opponent, extra: lines });
    }, 1150);
  };

  /* Résolution finale : le coup de chance, l’animation, puis le verdict. */
  const runMatchResolution = (p, { plan, chance, context, forcedLoss, extra = [], opponent, mode }) => {
    let win = !forcedLoss && Math.random() < chance;
    const lines = [...extra];
    if (forcedLoss && Math.random() < 0.12) {
      win = true;
      lines.push([`Sur un coup de chance total, l’équipe adverse throw le Baron et la partie se retourne.`, 'good']);
    }
    setFx({ type: 'match', label: `${p.currentTeam?.name || 'Toi'} vs ${opponent?.team || 'inconnu'}` });
    later(() => {
      setFx({ type: 'verdict', win });
      later(() => {
        setFx(null);
        resolveMatch(p, win, { context, lines, plan, opponent, mode });
      }, 950);
    }, 900);
  };

  /* --------------------------------------------------------- RÉSOLUTION --- */

  const PLAN_STAT = {
    aggro: ['mechanics', 'Méc'],
    safe: ['macro', 'Macro'],
    team: ['communication', 'Com'],
    scaling: ['macro', 'Macro'],
    tempo: ['communication', 'Com'],
  };

  const resolveMatch = (base, win, { context, lines: extra, plan, opponent }) => {
    const p = { ...base };
    const league = getLeague(p.currentTeam?.leagueId);
    const moneyMult = leagueMoneyMult(league);
    const lines = [...extra];
    const list = [];

    /* KDA */
    const kda = rollKda(p, win, league);
    p.kdaSum += kda.ratio;
    p.kdaCount += 1;
    lines.push([`Score final : ${kda.text} (KDA ${kda.ratio.toFixed(2)}) contre ${opponent?.team || 'l’adversaire'}.`, win ? 'good' : 'warn']);

    /* Progression liée au plan joué */
    const [statKey, statLabel] = PLAN_STAT[plan?.id] || PLAN_STAT.safe;
    const isTournament = context === 'tournament';
    const xp = addStat(p, statKey, isTournament ? rand(3, 5) : rand(2, 4), matchGainMult(p));
    lines.push([`${isTournament ? 'Match international' : 'Match officiel'} disputé : +${xp} ${statLabel}.`, 'info']);
    list.push({ label: statLabel, value: xp });

    /* ---------- Tournoi ---------- */
    if (isTournament && tournament) {
      const stage = tournament.stages[tournament.index];
      const isFinal = tournament.index === tournament.stages.length - 1;

      if (win) {
        p.careerWins += 1;
        const prize = Math.round(rand(tournament.prizeRange[0], tournament.prizeRange[1]) * (tournament.index + 1) * (moneyMult || 0.2));
        const fol = rand(1500, 20000) * (tournament.index + 1);
        const mt = rand(5, 15);
        p.money += prize; p.followers += fol; p.mental = clamp(p.mental + mt, 0, 100);
        p.alchemy = clamp(p.alchemy + rand(3, 8), 0, 100);
        lines.push([`${tournament.name} — ${stage} remportée : ${prize ? `+${money(prize)}, ` : ''}+${followersFmt(fol)} followers, +${mt} Mental.`, 'good']);
        if (prize) list.push({ label: 'Argent', value: prize, unit: '€' });
        list.push({ label: 'Followers', value: fol });

        if (isFinal) {
          const title = { name: tournament.name, team: p.currentTeam.name, age: p.age, year: p.year, league: league.short };
          p.titles = [...p.titles, title];
          lines.push([`🏆 ${p.pseudo} remporte ${tournament.name} avec ${p.currentTeam.name}.`, 'good']);
          const finished = tournament;
          if (finished.id === 'firstStand' || finished.id === 'msi') {
            p.standings = buildStandings(league.id, p.currentTeam.name);
            p.teamRank = standingRank(p.standings, p.currentTeam.name);
            lines.push([`Retour en ligue régionale : le classement repart de zéro pour tout le monde.`, 'info']);
          }
          commit(p, lines);
          showDeltas(list);
          setTournament(null);
          setPending(null);
          setCelebration({
            player: p,
            tournament: finished,
            league,
            tier: finished.supreme ? 'supreme' : finished.majorOnly ? 'international' : 'regional',
          });
          later(() => advanceQuarter({ ...p }, []), 400);
          return;
        }

        setTournament({ ...tournament, index: tournament.index + 1 });
        commit(p, lines);
        showDeltas(list);
        later(() => setModal('tournament'), 300);
        return;
      }

      /* Élimination */
      p.careerLosses += 1;
      const ml = loseMental(p, rand(10, 28));
      lines.push([`${tournament.name} : éliminé en ${stage}. -${ml} Mental.`, 'bad']);
      const finished = tournament;
      if (finished.id === 'firstStand' || finished.id === 'msi') {
        p.standings = buildStandings(league.id, p.currentTeam.name);
        p.teamRank = standingRank(p.standings, p.currentTeam.name);
        lines.push([`Le classement régional repart de zéro après ${finished.name}.`, 'info']);
      }
      setTournament(null);
      setPending({ context: 'summary', result: `Éliminé en ${stage} — ${finished.name}` });
      commit(p, lines);
      showDeltas(list);
      later(() => setModal('tournamentEnd'), 250);
      later(() => advanceQuarter({ ...p }, []), 400);
      return;
    }

    /* ---------- Match de saison régulière ---------- */
    p.matchesThisQuarter += 1;
    p.standings = p.standings.length ? p.standings : buildStandings(league.id, p.currentTeam.name);
    p.standings = playMatchday(p.standings, p.currentTeam.name, win);
    p.teamRank = standingRank(p.standings, p.currentTeam.name);

    if (win) {
      p.seasonWins += 1;
      p.careerWins += 1;
      const bonus = Math.round((rand(200, 2500) + p.followers * randF(0.01, 0.04)) * moneyMult);
      const fol = rand(50, 900) + Math.round(p.followers * randF(0.01, 0.05));
      const mt = rand(3, 12);
      const ec = spendEnergy(p, rand(5, 15));
      p.money += bonus; p.followers += fol;
      p.mental = clamp(p.mental + mt, 0, 100);
      p.alchemy = clamp(p.alchemy + rand(1, 5), 0, 100);
      lines.push([`Victoire contre ${opponent?.team}. ${p.currentTeam.name} est ${p.teamRank}e de ${league.short}. ${bonus ? `+${money(bonus)}, ` : ''}+${followersFmt(fol)} followers, +${mt} Mental, -${ec} Énergie.`, 'good']);
      if (!bonus) lines.push([league.noMoney ? 'La LKL ne verse rien, jamais. C’est de l’inhouse.' : 'Prime symbolique à ce niveau de compétition.', 'warn']);
      if (bonus) list.push({ label: 'Argent', value: bonus, unit: '€' });
      list.push({ label: 'Followers', value: fol }, { label: 'Mental', value: mt });
      if (opponent?.isRival) {
        const f2 = rand(500, 4000);
        p.followers += f2;
        lines.push([`Duel gagné contre ${p.rival.pseudo}. Le clip tourne partout : +${followersFmt(f2)} followers.`, 'good']);
      }
    } else {
      p.seasonLosses += 1;
      p.careerLosses += 1;
      const ec = spendEnergy(p, rand(5, 15));
      const ml = loseMental(p, rand(4, 12));
      lines.push([`Défaite contre ${opponent?.team}. ${p.currentTeam.name} est ${p.teamRank}e de ${league.short}. -${ec} Énergie, -${ml} Mental.`, 'bad']);
      p.alchemy = clamp(p.alchemy - rand(1, 6), 0, 100);
      if (league.id === 'lkl') {
        const mt = rand(10, 25);
        p.mental = clamp(p.mental + mt, 0, 100);
        lines.push([`Clown fiesta intégrale, personne ne joue sérieusement : +${mt} Mental.`, 'warn']);
      }
      if (opponent?.isRival) {
        const ml2 = loseMental(p, rand(5, 15));
        lines.push([`${p.rival.pseudo} gagne le duel et le fait savoir en interview. -${ml2} Mental.`, 'bad']);
      }
    }

    /* Gaming house : l’alchimie bouge entre les matchs. */
    if (Math.random() < 0.3) {
      const ev = pick(HOUSE_EVENTS);
      const delta = rand(ev.alchemy[0], ev.alchemy[1]);
      p.alchemy = clamp(p.alchemy + delta, 0, 100);
      lines.push([`${ev.text} Alchimie ${delta >= 0 ? '+' : ''}${delta}.`, ev.tone]);
    }
    if (p.rival && Math.random() < 0.18) {
      lines.push([`${p.rival.pseudo} (${p.rival.team}) ${pick(RIVAL_LINES)}`, 'warn']);
    }
    pushEvent(rollLifeEvent(p, 0.22), lines);

    /* Sanctions : trop d’actions ratées en match. */
    if (p.currentTeam && p.missedInGame >= 3 && !p.sanctioned) {
      p.sanctioned = true;
      if (p.missedInGame >= 4 || Math.random() < 0.4) {
        const oldTeam = p.currentTeam.name;
        p.lastLeagueTier = getLeague(p.currentTeam.leagueId).tier;
        p.currentTeam = null;
        p.standings = [];
        p.benched = false;
        p.rival = null;
        lines.push([`Contrat rompu par ${oldTeam} : trop d’erreurs décisives.`, 'bad']);
        later(() => setSanction({ kind: 'fired', team: oldTeam }), 700);
      } else {
        p.benched = true;
        lines.push([`Mis sur le banc jusqu’à la fin de la saison. Le remplaçant prend ta place.`, 'bad']);
        later(() => setSanction({ kind: 'bench', team: p.currentTeam.name }), 700);
      }
    }

    finishSlot(p, lines, list);
  };

  /* ------------------------------------------------------------- MERCATO -- */

  const openMercato = () => {
    setOffers(buildOffers(player));
    setModal('mercato');
  };

  const signOffer = (offer) => {
    const p = { ...player };
    const league = getLeague(offer.leagueId);
    p.currentTeam = {
      name: offer.name,
      leagueId: offer.leagueId,
      leagueName: offer.leagueName,
      salary: offer.baseSalary,
      tier: league.tier,
      goal: offer.goal,
    };
    p.lastLeagueTier = league.tier;
    p.standings = buildStandings(league.id, offer.name);
    p.teamRank = standingRank(p.standings, offer.name);
    p.alchemy = clamp(rand(35, 70) + Math.round(p.communication / 6), 0, 100);

    const rivalTeam = pick(league.teams.filter((t) => t !== offer.name));
    p.rival = { pseudo: pick(PSEUDOS), team: rivalTeam, role: p.role };

    const lines = [
      [`Signature chez ${offer.name} (${league.short}) — ${offer.baseSalary > 0 ? `${money(offer.baseSalary)} / mois` : 'aucune rémunération'}.`, 'good'],
      [`Objectif fixé par le club : ${offer.goal}.`, 'info'],
      [`Alchimie de départ avec le roster : ${p.alchemy}/100.`, p.alchemy >= 60 ? 'good' : 'warn'],
      [`${p.rival.pseudo} (${rivalTeam}) est présenté comme ton rival direct cette saison.`, 'warn'],
    ];
    if (offer.prodigyJump) lines.push([`Saut de deux paliers d’un coup : la scène parle d’un talent générationnel.`, 'good']);
    if (league.noMoney) lines.push([`La LKL ne verse pas un centime, victoire comprise.`, 'warn']);
    endSeason(p, lines);
  };

  const stayOrFree = (mode) => {
    const p = { ...player };
    const lines = [];
    if (mode === 'stay' && p.currentTeam) {
      lines.push([`Prolongation chez ${p.currentTeam.name}. Rien ne change, sauf les attentes.`, 'info']);
      p.alchemy = clamp(p.alchemy + rand(5, 15), 0, 100);
    } else {
      if (p.currentTeam) {
        lines.push([`Départ de ${p.currentTeam.name}. Retour au statut de free agent.`, 'warn']);
        p.lastLeagueTier = getLeague(p.currentTeam.leagueId).tier;
      } else {
        lines.push(['Aucun contrat signé. La carrière continue en solo.', 'warn']);
      }
      p.currentTeam = null;
      p.standings = [];
      p.rival = null;
      p.alchemy = 50;
    }
    endSeason(p, lines);
  };

  /* ---------------------------------------------------------------- ÉCRANS - */

  if (screen === 'home')
    return (
      <>
        <GameStyles />
        <Home onStart={() => setScreen('create')} onTeaser={toast} flash={flash} />
      </>
    );

  if (screen === 'create')
    return (
      <>
        <GameStyles />
        <Creation onBack={() => setScreen('home')} onConfirm={startCareer} />
      </>
    );

  if (screen === 'end')
    return (
      <>
        <GameStyles />
        <EndScreen player={player} onRestart={() => setScreen('home')} />
      </>
    );

  const r = rankOf(player);
  const league = player.currentTeam ? getLeague(player.currentTeam.leagueId) : null;
  const roleMeta = ROLES[player.role];
  const nation = getNation(player.nation);
  const isQ4 = player.quarter === 3;
  const mustPlay = !!player.currentTeam && !player.benched && !isQ4 && player.slots === 1 && player.matchesThisQuarter === 0;
  const canPlayMatch = !!player.currentTeam && !player.benched && !isQ4 && player.slots > 0;
  const routineActions = (family) => ACTIONS.filter((a) => a.family === family);
  const standings = player.standings.length ? sortedStandings(player.standings) : [];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <GameStyles />

      {/* ---------------------------------------------------------- HEADER -- */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className={`text-2xl ${roleMeta.accent}`}>{roleMeta.icon}</span>
            <div>
              <p className="text-lg font-bold leading-none">
                {player.pseudo} <span className="text-base">{nation.flag}</span>
              </p>
              <p className="text-xs text-slate-400">
                {player.role} · {player.age} ans · <span className="text-amber-300">{starsText(player.stars)}</span>
                {isProdigy(player) && <span className="ml-1 text-amber-300">prodige</span>}
              </p>
            </div>
          </div>

          <div className={`flex items-center gap-2 rounded-lg border border-slate-700/70 px-2.5 py-1.5 ring-1 ${r.rank.ring}`}>
            <span>{r.rank.icon}</span>
            <div className="leading-none">
              <p className={`text-sm font-bold ${r.rank.color}`}>{r.rank.name}</p>
              <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300 transition-all duration-700"
                     style={{ width: `${Math.round(r.progress * 100)}%` }} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5 text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Argent</p>
              <p className="font-semibold tabular-nums text-emerald-300">{money(player.money)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Followers</p>
              <p className="font-semibold tabular-nums text-fuchsia-300">{followersFmt(player.followers)}</p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {player.age < 18 && (
              <span className="hidden rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400 sm:inline">🏠 chez les parents</span>
            )}
            <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">
              Saison {player.season} · {player.year} · {QUARTERS[player.quarter]}
            </span>
            <button onClick={() => setModal('career')}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-cyan-400/60 hover:text-cyan-200">
              Carrière
            </button>
            <button onClick={() => setModal('shop')}
                    className="rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-400">
              Boutique
            </button>
            {player.age >= 22 && (
              <button onClick={() => setModal('retire')}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-rose-400/60 hover:text-rose-300">
                Retraite
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-6 lg:grid-cols-[330px_1fr]">
        {/* -------------------------------------------------- COLONNE GAUCHE */}
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Compétences</h3>
            <div className="space-y-4">
              <Gauge label="Mécaniques" value={player.mechanics} tone="from-rose-500 to-orange-400" />
              <Gauge label="Macro" value={player.macro} tone="from-sky-500 to-cyan-400" />
              <Gauge label="Communication" value={player.communication} tone="from-violet-500 to-fuchsia-400" />
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              {player.age <= 16
                ? 'Tranche 14-16 ans : progression mécanique accélérée.'
                : player.age >= 30
                ? 'Passé 30 ans, les mécaniques chutent vite. La macro compense.'
                : `Plafond de compétence : ${STAT_CAP}. Les gains fondent à l’approche du mur.`}
            </p>
            <div className="mt-4 space-y-4 border-t border-slate-800 pt-4">
              <Gauge label="Énergie" value={player.energy} max={100} tone="from-emerald-500 to-lime-400" suffix="%" />
              <Gauge label="Mental" value={player.mental} max={100} tone="from-amber-500 to-yellow-300" suffix="%" />
              {player.currentTeam && (
                <Gauge label="Alchimie d’équipe" value={player.alchemy} max={100} tone="from-cyan-500 to-teal-300" suffix="%" />
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Contrat</h3>
            {player.currentTeam ? (
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-slate-100">{player.currentTeam.name}</p>
                <p className={league.color}>{league.name}</p>
                <p className="text-slate-400">Objectif : {player.currentTeam.goal}</p>
                <p className="text-slate-400">
                  Salaire : {player.currentTeam.salary > 0 ? `${money(player.currentTeam.salary)} / mois` : 'aucun (inhouse)'}
                </p>
                <p className="text-slate-400">Bilan saison : {player.seasonWins}V — {player.seasonLosses}D · KDA moyen {avgKda(player) || '—'}</p>
                {player.benched && <p className="font-semibold text-rose-300">Statut : sur le banc</p>}
                {player.rival && <p className="text-amber-300">Rival : {player.rival.pseudo} ({player.rival.team})</p>}
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                Free agent. {r.index < RANK_INDEX.gold ? 'La LKL est la seule porte ouverte en dessous de l’Or.' : 'Le mercato de fin de saison décidera.'}
              </p>
            )}
          </div>

          {standings.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Classement {league?.short} ({standings.length} équipes)
              </h3>
              <div className="space-y-1 text-sm">
                {standings.map((t, i) => (
                  <div key={t.name}
                       className={`flex items-center justify-between rounded px-2 py-1 ${
                         t.isPlayer ? 'bg-indigo-500/15 font-semibold text-indigo-200' : 'text-slate-400'
                       }`}>
                    <span className="truncate"><span className="mr-2 tabular-nums text-slate-500">{i + 1}.</span>{t.name}</span>
                    <span className="tabular-nums">{t.pts} pts</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Setup et lifestyle</h3>
            <div className="space-y-2">
              {[...SHOP, ...LIFESTYLE].map((item) => {
                const lvl = SHOP.includes(item) ? player.setup[item.key] : player.lifestyle[item.key];
                return (
                  <div key={item.key} className="flex items-center gap-2">
                    <span className={`text-base ${lvl ? '' : 'opacity-30 grayscale'}`}>{item.icon}</span>
                    <span className={`flex-1 text-xs ${lvl ? 'text-slate-200' : 'text-slate-600'}`}>{item.name}</span>
                    <span className="flex gap-1">
                      {item.tiers.map((_, t) => (
                        <span key={t} className={`h-2 w-4 rounded-sm ${lvl >= t + 1 ? 'bg-gradient-to-r from-indigo-400 to-cyan-300' : 'bg-slate-700/60'}`} />
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {player.titles.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Palmarès</h3>
              {player.titles.map((t, i) => (
                <p key={i} className="text-sm text-amber-300">🏆 {t.name} — {t.team} ({t.year})</p>
              ))}
            </div>
          )}
        </section>

        {/* --------------------------------------------------- COLONNE DROITE */}
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-800/30">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Journal de bord</h3>
              <span className="text-xs text-slate-500">{log.length} entrées</span>
            </div>
            <div ref={logRef} className="max-h-[46vh] space-y-3 overflow-y-auto px-5 py-4">
              {log.map((entry, i) => (
                <p key={entry.id}
                   className={`${i === 0 ? 'pe-fade-up ' : ''}border-l-[3px] pl-4 text-base leading-relaxed sm:text-lg ${TONE_CLASS[entry.tone] || TONE_CLASS.neutral}`}>
                  {entry.text}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                {isQ4 ? 'Intersaison — Q4' : `Trimestre ${QUARTERS[player.quarter]}`}
              </h3>
              <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">
                {player.slots} créneau{player.slots > 1 ? 'x' : ''} restant{player.slots > 1 ? 's' : ''}
              </span>
            </div>

            {!isQ4 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {player.currentTeam && (
                  <ActionCard
                    icon="🎮"
                    title={player.benched ? 'Match officiel (banc)' : 'Jouer le match officiel'}
                    desc={player.benched
                      ? 'Tu es sur le banc : impossible de jouer cette saison.'
                      : `Journée de ${league.short}. Plan de jeu, adversaire, KDA.`}
                    tone="rose"
                    disabled={!canPlayMatch}
                    badge={mustPlay ? 'obligatoire' : null}
                    onClick={() => openPlan('split')}
                  />
                )}
                <ActionCard
                  icon="🧭"
                  title="Routine du créneau"
                  desc="SoloQ, stream, analyse, repos. Douze activités."
                  disabled={mustPlay || player.slots <= 0}
                  badge={mustPlay ? 'match d’abord' : null}
                  onClick={() => setModal('routine')}
                />
                <ActionCard icon="🛒" title="Boutique et lifestyle" desc="Bonus passifs. N’utilise aucun créneau." tone="emerald" onClick={() => setModal('shop')} />
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <ActionCard
                  icon="🏕️"
                  title="Bootcamp en Corée"
                  desc={`${money(BOOTCAMP_PRICE)} · quitte ou double : énorme boost, ou effondrement mental.`}
                  tone="amber"
                  disabled={player.bootcampDone || player.money < BOOTCAMP_PRICE}
                  badge={player.bootcampDone ? 'déjà fait' : player.money < BOOTCAMP_PRICE ? 'trop cher' : null}
                  onClick={() => setModal('bootcamp')}
                />
                <ActionCard
                  icon="🧭"
                  title="Routine d’intersaison"
                  desc="Continuer à travailler avant le mercato."
                  disabled={player.slots <= 0}
                  onClick={() => setModal('routine')}
                />
                <ActionCard icon="🛒" title="Boutique et lifestyle" desc="Investir avant la reprise." tone="emerald" onClick={() => setModal('shop')} />
                <ActionCard icon="✍️" title="Ouvrir le mercato" desc="Consulter les offres et lancer la saison suivante." tone="cyan" onClick={openMercato} />
              </div>
            )}

            {!isQ4 && player.currentTeam && (
              <p className="mt-4 text-xs text-slate-500">
                {player.quarter === 0 && 'Fin de Q1 : les deux premiers d’une ligue majeure filent au First Stand.'}
                {player.quarter === 1 && 'Fin de Q2 : le podium d’une ligue majeure part au MSI.'}
                {player.quarter === 2 && 'Fin de Q3 : Worlds pour le podium des majeures, playoffs pour les autres circuits.'}
              </p>
            )}
          </div>
        </section>
      </main>

      {/* ---------------------------------------------------------- MODALES -- */}

      {modal === 'shop' && (
        <Modal title="Boutique" subtitle={`Solde : ${money(player.money)} — aucun objet ne donne de statistique directe.`} onClose={() => setModal(null)} wide>
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-slate-500">Matériel · bonus passifs</p>
          <div className="space-y-3">
            {SHOP.map((item) => (
              <ShopRow key={item.key} item={item} level={player.setup[item.key]} money={player.money} onBuy={() => buy(item)} />
            ))}
          </div>
          <p className="mb-3 mt-6 text-[11px] uppercase tracking-[0.2em] text-slate-500">Lifestyle · confort de carrière</p>
          <div className="space-y-3">
            {LIFESTYLE.map((item) => (
              <ShopRow key={item.key} item={item} level={player.lifestyle[item.key]} money={player.money}
                       locked={item.minAge && player.age < item.minAge ? `dès ${item.minAge} ans` : null}
                       onBuy={() => buyLifestyle(item)} />
            ))}
          </div>
        </Modal>
      )}

      {modal === 'routine' && (
        <Modal title={isQ4 ? 'Routine d’intersaison' : 'Routine du créneau'}
               subtitle={`Une activité par créneau. Coaching au tarif de ton niveau : ${money(coachPrice(player))}.`}
               onClose={() => setModal(null)} wide>
          {['SoloQ', 'Stream', 'Analyse', 'Vie'].map((family) => (
            <div key={family} className="mb-5 last:mb-0">
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-slate-500">{family}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {routineActions(family).map((a) => (
                  <ActionCard
                    key={a.id}
                    icon={a.icon}
                    title={a.name}
                    desc={a.id === 'coach' ? `${a.desc} — ${money(coachPrice(player))}` : a.desc}
                    tone={family === 'SoloQ' ? 'indigo' : family === 'Stream' ? 'rose' : family === 'Analyse' ? 'amber' : 'emerald'}
                    disabled={a.id === 'coach' && player.money < coachPrice(player)}
                    badge={a.id === 'coach' && player.money < coachPrice(player) ? 'trop cher' : null}
                    onClick={() => runTraining(a)}
                  />
                ))}
              </div>
            </div>
          ))}
        </Modal>
      )}

      {modal === 'bootcamp' && (
        <Modal title="Bootcamp en Corée" subtitle={`${money(BOOTCAMP_PRICE)} · trois semaines à Séoul`} onClose={() => setModal(null)}>
          <p className="text-slate-300">
            Serveur coréen, dix heures de SoloQ par jour, personne qui parle ta langue. Ceux qui tiennent reviennent
            transformés. Les autres reviennent cassés.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              Réussite : gros gain de Mécaniques et de Macro, Mental en hausse.
            </div>
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
              Échec : effondrement mental et perte de Mécaniques.
            </div>
          </div>
          <button onClick={runBootcamp}
                  className="pe-ring mt-5 w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-300">
            Réserver le vol — {money(BOOTCAMP_PRICE)}
          </button>
        </Modal>
      )}

      {modal === 'plan' && pending && (
        <Modal
          title={pending.context === 'tournament' && tournament ? `${tournament.name} — ${tournament.stages[tournament.index]}` : 'Avant le match'}
          subtitle={`Adversaire : ${pending.opponent.team} · en face de toi : ${pending.opponent.laner}${pending.opponent.isRival ? ' (ton rival)' : ''}`}
        >
          {player.planStreak >= 2 && player.lastPlan && (
            <p className="mb-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
              {player.planStreak} match{player.planStreak > 1 ? 's' : ''} d’affilée en « {planLabel(player.lastPlan)} ». Varier réduit le risque de contre.
            </p>
          )}
          <div className="grid gap-3">
            {pending.plans.map((s) => (
              <ActionCard
                key={s.id}
                icon={s.icon}
                title={s.label}
                desc={`${s.hint} Battu par « ${planLabel(COUNTERED_BY[s.id])} ».`}
                tone={s.id === 'aggro' ? 'rose' : s.id === 'safe' ? 'indigo' : s.id === 'team' ? 'emerald' : 'cyan'}
                onClick={() => choosePlan(s)}
              />
            ))}
          </div>
        </Modal>
      )}

      {modal === 'ingame' && pending?.event && (
        <Modal title={`In-game : ${pending.event.title}`} subtitle={`${player.role} · ${pending.event.desc}`}>
          <div className="grid gap-3">
            <button onClick={() => chooseMicro('risky')}
                    className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-4 text-left transition hover:-translate-y-0.5 hover:bg-rose-500/20">
              <p className="text-xs uppercase tracking-widest text-rose-300">Choix risqué · Mécaniques</p>
              <p className="mt-1 font-semibold text-slate-50">{pending.event.risky.label}</p>
              <p className="mt-1 text-sm text-slate-400">Réussi : victoire quasi assurée. Raté : défaite probable, perte de Mental et le staff le note.</p>
            </button>
            <button onClick={() => chooseMicro('safe')}
                    className="rounded-xl border border-sky-500/50 bg-sky-500/10 p-4 text-left transition hover:-translate-y-0.5 hover:bg-sky-500/20">
              <p className="text-xs uppercase tracking-widest text-sky-300">Choix safe · Macro</p>
              <p className="mt-1 font-semibold text-slate-50">{pending.event.safe.label}</p>
              <p className="mt-1 text-sm text-slate-400">Issue neutre, aucune perte de stats.</p>
            </button>
          </div>
        </Modal>
      )}

      {modal === 'tournament' && tournament && (
        <Modal title={tournament.name} subtitle={`${player.currentTeam?.name} · ${tournament.stages[tournament.index]}`}>
          <div className={`rounded-xl bg-gradient-to-r ${tournament.aura} p-[1px]`}>
            <div className="rounded-[11px] bg-slate-900 p-4">
              <p className="text-xs uppercase tracking-widest text-slate-400">Tour en cours</p>
              <p className="pe-pop mt-1 text-2xl font-black text-slate-50">{tournament.stages[tournament.index]}</p>
              <p className="mt-1 text-sm text-slate-400">
                Tour {tournament.index + 1} sur {tournament.stages.length}. Une défaite met fin au tournoi.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {tournament.stages.map((s, i) => (
              <span key={s} className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                i === tournament.index ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                : i < tournament.index ? 'border-emerald-400/50 text-emerald-300' : 'border-slate-700 text-slate-500'}`}>
                {i < tournament.index ? '✓ ' : ''}{s}
              </span>
            ))}
          </div>
          <button onClick={() => { setModal(null); openPlan('tournament'); }}
                  className="pe-ring mt-5 w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-300">
            Entrer sur scène
          </button>
        </Modal>
      )}

      {modal === 'tournamentEnd' && (
        <Modal title="Fin du tournoi" subtitle={pending?.result} onClose={() => { setModal(null); setPending(null); }}>
          <p className="text-slate-300">
            Le parcours s’arrête là pour cette édition. La saison régionale reprend son cours.
          </p>
          <button onClick={() => { setModal(null); setPending(null); }}
                  className="mt-5 w-full rounded-xl bg-indigo-500 px-4 py-3 font-semibold text-white transition hover:bg-indigo-400">
            Continuer
          </button>
        </Modal>
      )}

      {modal === 'seasonReview' && review && (
        <Modal title={`Bilan de la saison ${review.season}`} subtitle={`${review.year} · ${review.team} · ${review.league}`}
               onClose={() => setModal(null)} wide>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatPill label="Résultat" value={review.champion ? '🏆 Titre' : review.result.split('—')[0]} tone={review.champion ? 'text-amber-300' : 'text-slate-50'} />
            <StatPill label="Bilan" value={`${review.wins}V — ${review.losses}D`} />
            <StatPill label="KDA moyen" value={review.kda || '—'} tone="text-cyan-300" />
            <StatPill label="Rang" value={review.rank} />
          </div>
          <p className="mt-4 rounded-xl border border-slate-700 bg-slate-800/40 p-4 text-slate-200">{review.result}</p>
          {review.awards.length > 0 && (
            <div className="mt-4 rounded-xl border border-fuchsia-500/40 bg-fuchsia-500/10 p-4">
              <p className="text-[10px] uppercase tracking-widest text-fuchsia-300">Récompenses de fin d’année</p>
              {review.awards.map((a) => <p key={a} className="mt-1 font-semibold text-fuchsia-200">🏅 {a}</p>)}
            </div>
          )}
          <div className="mt-5 border-t border-slate-800 pt-4">
            <p className="mb-2 text-[10px] uppercase tracking-widest text-slate-500">Historique de carrière</p>
            <HistoryTable log={player.seasonLog} />
          </div>
          <button onClick={() => setModal(null)}
                  className="mt-5 w-full rounded-xl bg-indigo-500 px-4 py-3 font-semibold text-white transition hover:bg-indigo-400">
            Passer à l’intersaison
          </button>
        </Modal>
      )}

      {modal === 'career' && (
        <Modal title="Carrière" subtitle={`${player.pseudo} · ${player.season - 1} saison(s) terminée(s)`} onClose={() => setModal(null)} wide>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatPill label="Victoires" value={player.careerWins} tone="text-emerald-300" />
            <StatPill label="Défaites" value={player.careerLosses} tone="text-rose-300" />
            <StatPill label="Titres" value={player.titles.length} tone="text-amber-300" />
            <StatPill label="Pic de rang" value={RANKS[player.peakRankIndex].name} />
          </div>
          <div className="mt-5">
            <HistoryTable log={player.seasonLog} />
          </div>
          {player.awards.length > 0 && (
            <div className="mt-5 border-t border-slate-800 pt-4">
              <p className="mb-2 text-[10px] uppercase tracking-widest text-slate-500">Distinctions individuelles</p>
              {player.awards.map((a, i) => <p key={i} className="text-sm text-fuchsia-300">🏅 {a.name} — {a.year}</p>)}
            </div>
          )}
        </Modal>
      )}

      {modal === 'mercato' && (
        <Modal title="Mercato" subtitle={`${r.rank.name} · ${followersFmt(player.followers)} followers · ${player.age} ans · ${nation.flag} ${nation.name}`} wide>
          <div className="mb-4 rounded-lg border border-slate-700/70 bg-slate-800/40 px-3 py-2 text-xs text-slate-400">
            Progression par paliers. Les académies ferment à 22 ans, les académies coréennes sont réservées aux joueurs
            coréens (sauf potentiel exceptionnel), et un joueur installé en ligue majeure ne reçoit plus d’offres de bas de tableau.
          </div>
          <div className="space-y-3">
            {offers.length === 0 && (
              <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 text-sm text-slate-400">
                Aucune offre cette année. Le téléphone ne sonne pas : une saison à se refaire en SoloQ.
              </div>
            )}
            {offers.map((o) => {
              const l = getLeague(o.leagueId);
              return (
                <div key={o.id} className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 transition hover:border-slate-600">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-50">
                        {o.name}
                        <span className={`ml-2 text-sm ${l.color}`}>{l.short}</span>
                        {o.isMajor && <span className="ml-2 rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-violet-300">majeure</span>}
                        {o.isAcademy && <span className="ml-2 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-sky-300">académie</span>}
                        {o.isStepUp && <span className="ml-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-emerald-300">palier supérieur</span>}
                        {o.prodigyJump && <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">talent générationnel</span>}
                      </p>
                      <p className="mt-1 text-sm text-amber-200/90">🎯 {o.goal}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{l.name} · {l.teams.length} équipes · niveau moyen {l.baseLevel}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-emerald-300">{o.baseSalary > 0 ? money(o.baseSalary) : 'Aucun salaire'}</p>
                      <p className="text-xs text-slate-500">{o.baseSalary > 0 ? 'par mois' : 'inhouse, pour le fun'}</p>
                      <button onClick={() => signOffer(o)}
                              className="mt-2 rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-400">
                        Signer
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
            {player.currentTeam && (
              <button onClick={() => stayOrFree('stay')}
                      className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500">
                Rester chez {player.currentTeam.name}
              </button>
            )}
            <button onClick={() => stayOrFree('free')}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500">
              {player.currentTeam ? 'Quitter et rester libre' : 'Rester free agent'}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'retireThought' && (
        <Modal title="Et après ?" subtitle={`${player.pseudo}, ${player.age} ans`} onClose={() => setModal(null)}>
          <p className="text-slate-300">
            {player.age >= 33
              ? 'Les journalistes ne demandent plus tes objectifs, ils demandent ta date. Le poignet chauffe après deux heures de SoloQ, et les rookies te vouvoient.'
              : player.age >= 30
              ? 'Un analyste a écrit que tu jouais « à l’expérience ». C’est un compliment poli. Le staff parle déjà de la relève.'
              : 'Un club te propose un poste de coach dans deux ans. Ta mère demande si tu comptes faire ça longtemps.'}
          </p>
          <p className="mt-3 text-slate-400">
            Bilan : {player.careerWins} victoires, {player.titles.length} titre{player.titles.length > 1 ? 's' : ''}, pic en {RANKS[player.peakRankIndex].name}.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={() => { setModal(null); setScreen('end'); }}
                    className="rounded-lg bg-rose-500 px-4 py-2 font-semibold text-white transition hover:bg-rose-400">
              Raccrocher maintenant
            </button>
            <button onClick={() => { setModal(null); toast('Encore une saison.'); }}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-slate-200 transition hover:border-slate-500">
              Encore une saison
            </button>
          </div>
        </Modal>
      )}

      {modal === 'retire' && (
        <Modal title="Prendre sa retraite ?" subtitle="La décision est définitive." onClose={() => setModal(null)}>
          <p className="text-slate-300">
            {player.pseudo} a {player.age} ans, {player.careerWins} victoires, {player.titles.length} titre
            {player.titles.length > 1 ? 's' : ''} et un pic de carrière en {RANKS[player.peakRankIndex].name}.
          </p>
          <div className="mt-5 flex gap-3">
            <button onClick={() => { setModal(null); setScreen('end'); }}
                    className="rounded-lg bg-rose-500 px-4 py-2 font-semibold text-white transition hover:bg-rose-400">
              Raccrocher la souris
            </button>
            <button onClick={() => setModal(null)}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-slate-200 transition hover:border-slate-500">
              Encore une saison
            </button>
          </div>
        </Modal>
      )}

      {/* ------------------------------------------------------------- FX --- */}
      <FxLayer fx={fx} />
      <DeltaLayer deltas={deltas} />
      <RankFlash data={rankFlash} />
      {bigEvent && <BigEventModal data={bigEvent} onClose={() => setBigEvent(null)} />}
      {sanction && <SanctionModal data={sanction} onClose={() => setSanction(null)} />}
      {celebration && <Celebration data={celebration} onClose={() => setCelebration(null)} />}

      {flash && (
        <div className="pe-pop fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-100 shadow-xl">
          {flash}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   COMPOSANTS SECONDAIRES
   ========================================================================== */

function ShopRow({ item, level, money: cash, onBuy, locked }) {
  const maxed = level >= item.tiers.length;
  const tier = maxed ? null : item.tiers[level];
  const afford = tier && cash >= tier.price && !locked;
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
      <div className="flex items-start gap-3">
        <span className="text-2xl">{item.icon}</span>
        <div className="flex-1">
          <p className="font-semibold text-slate-100">
            {item.name}
            <span className="ml-2 text-xs font-normal text-slate-500">{item.effect}</span>
          </p>
          <div className="mt-2 space-y-1">
            {item.tiers.map((t, i) => (
              <p key={i} className={`text-xs ${level > i ? 'text-indigo-300' : level === i ? 'text-slate-200' : 'text-slate-600'}`}>
                <span className="font-semibold">T{i + 1}</span> · {t.label} — {t.desc}{level > i && ' ✓'}
              </p>
            ))}
          </div>
        </div>
        <div className="text-right">
          {maxed ? (
            <span className="rounded-lg bg-indigo-500/20 px-3 py-2 text-xs font-semibold text-indigo-200">Niveau max</span>
          ) : (
            <button onClick={onBuy} disabled={!afford}
                    className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-500">
              {locked || `T${level + 1} · ${money(tier.price)}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function FxLayer({ fx }) {
  if (!fx) return null;

  if (fx.type === 'action')
    return (
      <div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm">
        <div className="pe-pop relative w-72 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center">
          <div className="pe-scanline" />
          <div className="relative">
            <p className="pe-spin-slow mx-auto text-4xl">{fx.icon}</p>
            <p className="mt-3 text-sm font-semibold text-slate-100">{fx.name}</p>
            <p className="mt-1 text-xs text-slate-400">{fx.label}</p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="pe-bar h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300" />
            </div>
          </div>
        </div>
      </div>
    );

  if (fx.type === 'match')
    return (
      <div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm">
        <div className="pe-pop relative w-80 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center">
          <div className="pe-scanline" />
          <p className="relative text-xs uppercase tracking-[0.3em] text-slate-500">Match en cours</p>
          <p className="relative mt-2 text-lg font-bold text-slate-100">{fx.label}</p>
          <div className="relative mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="pe-bar h-full rounded-full bg-gradient-to-r from-rose-400 to-amber-300" />
          </div>
        </div>
      </div>
    );

  if (fx.type === 'micro')
    return (
      <div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm">
        <div className={`${fx.ok ? 'pe-pop' : 'pe-shake'} w-80 rounded-2xl border-2 p-6 text-center ${
          fx.ok ? 'border-emerald-400 bg-emerald-500/10' : 'border-rose-500 bg-rose-500/10'}`}>
          <p className="text-5xl">{fx.ok ? (fx.risky ? '⚡' : '🧠') : '💥'}</p>
          <p className={`mt-3 text-2xl font-black tracking-tight ${fx.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{fx.title}</p>
          <p className="mt-1 text-sm text-slate-300">{fx.detail}</p>
        </div>
      </div>
    );

  if (fx.type === 'verdict')
    return (
      <div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/90">
        <p className={`pe-pop text-6xl font-black tracking-tighter sm:text-8xl ${fx.win ? 'text-emerald-300 pe-glow' : 'text-rose-400'}`}>
          {fx.win ? 'VICTOIRE' : 'DÉFAITE'}
        </p>
      </div>
    );

  return null;
}

function DeltaLayer({ deltas }) {
  if (!deltas) return null;
  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-[68] flex -translate-x-1/2 flex-col items-center gap-1.5">
      {deltas.list.map((d, i) => (
        <span key={`${deltas.id}-${i}`}
              className={`pe-float rounded-full border px-3 py-1 text-sm font-bold shadow-lg ${
                d.value >= 0 ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200' : 'border-amber-400/60 bg-amber-500/20 text-amber-200'}`}
              style={{ animationDelay: `${i * 110}ms` }}>
          {d.value >= 0 ? '+' : '-'}
          {d.label === 'Followers' ? followersFmt(Math.abs(d.value)) : Math.abs(d.value)}
          {d.unit ? ` ${d.unit}` : ''} {d.label}
        </span>
      ))}
    </div>
  );
}

function RankFlash({ data }) {
  if (!data) return null;
  return (
    <div className="pointer-events-none fixed left-1/2 top-24 z-[69] -translate-x-1/2">
      <div className={`pe-slide-in flex items-center gap-3 rounded-xl border px-5 py-3 shadow-2xl ${
        data.up ? 'border-cyan-400/70 bg-slate-900' : 'border-amber-500/60 bg-slate-900'}`}>
        <span className="text-3xl">{data.rank.icon}</span>
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{data.up ? 'Nouveau palier' : 'Chute de palier'}</p>
          <p className={`text-lg font-black ${data.rank.color}`}>{data.rank.name}</p>
        </div>
      </div>
    </div>
  );
}

/* Pop-up centrale : événements financiers, impossibles à rater. */
function BigEventModal({ data, onClose }) {
  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/85 p-6 backdrop-blur-sm">
      <div className="pe-pop w-full max-w-lg rounded-3xl border-2 border-amber-400/60 bg-slate-900 p-8 text-center shadow-2xl">
        <p className="text-6xl">{data.icon || '💸'}</p>
        <p className="mt-4 text-xs uppercase tracking-[0.4em] text-amber-300">Imprévu</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-50">{data.title || 'Dépense imprévue'}</h2>
        <p className="mt-4 text-xl leading-relaxed text-amber-100">{data.text}</p>
        <button onClick={onClose}
                className="mt-8 w-full rounded-xl bg-amber-400 px-6 py-4 text-lg font-bold text-slate-950 transition hover:bg-amber-300">
          Encaisser le coup
        </button>
      </div>
    </div>
  );
}

function SanctionModal({ data, onClose }) {
  const fired = data.kind === 'fired';
  return (
    <div className="fixed inset-0 z-[76] flex items-center justify-center bg-slate-950/90 p-6 backdrop-blur-sm">
      <div className="pe-shake w-full max-w-lg rounded-3xl border-2 border-rose-500/70 bg-slate-900 p-8 text-center shadow-2xl">
        <p className="text-6xl">{fired ? '🚪' : '🪑'}</p>
        <p className="mt-4 text-xs uppercase tracking-[0.4em] text-rose-300">Décision du staff</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-50">{fired ? 'Contrat rompu' : 'Mis sur le banc'}</h2>
        <p className="mt-4 text-lg leading-relaxed text-slate-300">
          {fired
            ? `${data.team} met fin au contrat : trop d’erreurs décisives en match officiel. Le mercato décidera de la suite.`
            : `${data.team} te met sur le banc jusqu’à la fin de la saison. Salaire réduit de moitié, aucun match officiel.`}
        </p>
        <button onClick={onClose}
                className="mt-8 w-full rounded-xl bg-rose-500 px-6 py-4 text-lg font-bold text-white transition hover:bg-rose-400">
          Encaisser
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------- HIÉRARCHIE DES CÉLÉBRATIONS */

function Celebration({ data, onClose }) {
  const { player, tournament, league, tier } = data;
  const supreme = tier === 'supreme';
  const count = supreme ? 110 : tier === 'international' ? 60 : 26;
  const palette = supreme
    ? ['#fbbf24', '#fde047', '#f59e0b', '#ffffff', '#f472b6', '#38bdf8']
    : tier === 'international'
    ? ['#38bdf8', '#a78bfa', '#f472b6', '#fbbf24']
    : ['#34d399', '#22d3ee', '#a3e635'];

  const confetti = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2.2,
    dur: 2.4 + Math.random() * 2.6,
    size: 5 + Math.random() * (supreme ? 12 : 8),
    color: palette[i % palette.length],
  }));

  const headline = supreme ? 'CHAMPION DU MONDE' : tier === 'international' ? `VAINQUEUR ${tournament.name.toUpperCase()}` : 'TITRE RÉGIONAL';

  return (
    <div className="fixed inset-0 z-[80] overflow-hidden bg-slate-950">
      <div className={`absolute inset-0 ${supreme ? 'pe-zoom bg-gradient-to-b from-amber-500/30 via-slate-950 to-slate-950' : 'bg-gradient-to-b from-indigo-600/20 via-slate-950 to-slate-950'}`} />
      {supreme && (
        <>
          <div className="pe-spin-slow absolute left-1/2 top-1/2 h-[170vmax] w-[170vmax] -translate-x-1/2 -translate-y-1/2 opacity-[0.11]"
               style={{ background: 'conic-gradient(from 0deg, transparent 0 10deg, #fbbf24 10deg 20deg, transparent 20deg 30deg)' }} />
          <div className="pe-beam absolute left-1/4 top-0 h-full w-24 origin-top bg-gradient-to-b from-amber-200/30 to-transparent blur-2xl" />
          <div className="pe-beam absolute right-1/4 top-0 h-full w-24 origin-top bg-gradient-to-b from-amber-100/25 to-transparent blur-2xl" style={{ animationDelay: '1.1s' }} />
        </>
      )}

      {confetti.map((c) => (
        <span key={c.id} className="absolute top-0 block rounded-sm"
              style={{ left: `${c.left}%`, width: c.size, height: c.size * 1.6, background: c.color,
                       animation: `pe-confetti ${c.dur}s linear ${c.delay}s infinite` }} />
      ))}

      <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <p className={`${supreme ? 'pe-glow text-[92px] sm:text-[140px]' : 'text-[70px] sm:text-[96px]'} leading-none`}>🏆</p>
        <p className="pe-fade-up mt-2 text-xs uppercase tracking-[0.5em] text-amber-300" style={{ animationDelay: '150ms' }}>
          {tournament.name} · {supreme ? 'Grande Finale' : 'Finale'}
        </p>
        <h1 className={`mt-3 bg-gradient-to-r ${supreme ? 'from-amber-200 via-yellow-100 to-amber-300' : 'from-cyan-200 via-slate-50 to-violet-300'}
                        bg-clip-text font-black tracking-tighter text-transparent ${supreme ? 'text-5xl sm:text-8xl' : 'text-4xl sm:text-6xl'}`}>
          {headline.split(' ').map((word, i) => (
            <span key={i} className="pe-letter mr-3" style={{ animationDelay: `${250 + i * 130}ms` }}>{word}</span>
          ))}
        </h1>
        <p className="pe-fade-up mt-5 text-2xl font-bold text-slate-100 sm:text-3xl" style={{ animationDelay: '650ms' }}>
          {player.pseudo} · {player.currentTeam.name}
        </p>
        <p className="pe-fade-up mt-1 text-slate-400" style={{ animationDelay: '750ms' }}>
          {player.role} · {player.age} ans · {league.name}
        </p>

        <div className="pe-fade-up mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" style={{ animationDelay: '900ms' }}>
          {[
            ['Rang', rankOf(player).rank.name],
            ['Followers', followersFmt(player.followers)],
            ['Fortune', money(player.money)],
            ['Titres', player.titles.length],
          ].map(([k, v]) => (
            <div key={k} className={`rounded-xl border ${supreme ? 'border-amber-400/30' : 'border-slate-700'} bg-slate-900/70 px-5 py-3`}>
              <p className={`text-[10px] uppercase tracking-widest ${supreme ? 'text-amber-300/80' : 'text-slate-500'}`}>{k}</p>
              <p className="mt-1 text-lg font-bold text-slate-50">{v}</p>
            </div>
          ))}
        </div>

        <button onClick={onClose}
                className={`pe-fade-up mt-10 rounded-xl px-8 py-4 text-lg font-black shadow-2xl transition hover:-translate-y-0.5 ${
                  supreme ? 'bg-amber-400 text-slate-950 shadow-amber-500/30 hover:bg-amber-300' : 'bg-indigo-500 text-white hover:bg-indigo-400'}`}
                style={{ animationDelay: '1050ms' }}>
          {supreme ? 'Lever le trophée' : 'Célébrer avec l’équipe'}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   ACCUEIL
   ========================================================================== */

function Home({ onStart, onTeaser, flash }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-900 px-6 text-slate-100">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-10 h-72 w-72 rounded-full bg-fuchsia-600/20 blur-3xl" />

      <div className="pe-fade-up relative w-full max-w-lg text-center">
        <p className="mb-3 text-[11px] uppercase tracking-[0.45em] text-indigo-300">Simulation de carrière</p>
        <h1 className="bg-gradient-to-r from-indigo-300 via-slate-50 to-fuchsia-300 bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl">
          Prodigy E-sport
        </h1>
        <p className="mx-auto mt-4 max-w-md text-slate-400">
          Du Fer au Challenger, de la LKL aux Worlds. Quatorze ans, une chambre, un clavier — et une carrière à ne pas rater.
        </p>

        <button onClick={onStart}
                className="mt-9 w-full rounded-xl bg-indigo-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-indigo-900/50 transition hover:-translate-y-0.5 hover:bg-indigo-400">
          Lancer une carrière
        </button>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {[['🌍', 'Nationalités'], ['⭐', 'Potentiel'], ['🏆', 'Worlds']].map(([icon, label]) => (
            <div key={label} className="rounded-lg border border-slate-700 bg-slate-800/40 px-3 py-3 text-sm text-slate-300">
              <span className="mr-1">{icon}</span>{label}
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs text-slate-600">
          Pseudo, rôle et nationalité au choix. Le potentiel, lui, ne se choisit pas.
        </p>
      </div>

      {flash && (
        <div className="pe-pop fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-100">
          {flash}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   CRÉATION DU PERSONNAGE
   ========================================================================== */

function Creation({ onBack, onConfirm }) {
  const [pseudo, setPseudo] = useState('');
  const [role, setRole] = useState('Mid');
  const [nationId, setNationId] = useState('fr');
  const [rolled, setRolled] = useState(false);

  const randomPseudo = () => {
    setPseudo(pick(PSEUDOS));
    setRolled(true);
  };

  const nation = getNation(nationId);
  const meta = ROLES[role];

  return (
    <div className="min-h-screen bg-slate-900 px-5 py-10 text-slate-100">
      <div className="pe-fade-up mx-auto max-w-2xl">
        <button onClick={onBack} className="text-sm text-slate-500 transition hover:text-slate-300">← Retour</button>
        <h1 className="mt-4 text-3xl font-black tracking-tight">Créer son joueur</h1>
        <p className="mt-1 text-slate-400">Le pseudo, le rôle et la nationalité sont des choix. Le talent, non.</p>

        {/* Pseudo */}
        <div className="mt-8">
          <label className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Pseudo</label>
          <div className="mt-2 flex gap-2">
            <input value={pseudo} onChange={(e) => setPseudo(e.target.value.slice(0, 18))} placeholder="Ton pseudo en jeu"
                   className="flex-1 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-lg font-semibold text-slate-50 outline-none transition placeholder:text-slate-600 focus:border-indigo-400" />
            <button onClick={randomPseudo} title="Tirer un pseudo au hasard"
                    className={`rounded-xl border border-slate-700 px-4 text-xl transition hover:border-indigo-400 hover:bg-indigo-500/10 ${rolled ? 'pe-pop' : ''}`}>
              🎲
            </button>
          </div>
        </div>

        {/* Nationalité */}
        <div className="mt-8">
          <label className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Nationalité</label>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {NATIONS.map((n) => (
              <button key={n.id} onClick={() => setNationId(n.id)}
                      className={`rounded-xl border p-3 text-center transition ${
                        nationId === n.id ? 'border-indigo-400 bg-indigo-500/10 ring-1 ring-indigo-400/40' : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'}`}>
                <p className="text-2xl">{n.flag}</p>
                <p className="mt-1 text-[11px] leading-tight text-slate-300">{n.name}</p>
              </button>
            ))}
          </div>
          <p className="mt-2 rounded-xl border border-slate-800 bg-slate-800/30 p-3 text-sm text-slate-400">
            {nation.blurb}{' '}
            {nation.id === 'kr'
              ? 'Les académies coréennes te sont ouvertes.'
              : nation.id === 'cn'
              ? 'La LDL puis la LPL : le chemin le plus exigeant.'
              : 'Pour rejoindre la LCK ou la LPL, il faudra être un crack absolu : Challenger, potentiel maximum et un palmarès.'}
          </p>
        </div>

        {/* Rôle */}
        <div className="mt-8">
          <label className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Rôle</label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {ROLE_KEYS.map((key) => {
              const m = ROLES[key];
              const active = role === key;
              return (
                <button key={key} onClick={() => setRole(key)}
                        className={`rounded-xl border p-4 text-left transition ${
                          active ? 'border-indigo-400 bg-indigo-500/10 ring-1 ring-indigo-400/40' : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'}`}>
                  <p className="flex items-center gap-2 font-bold">
                    <span className={`text-lg ${m.accent}`}>{m.icon}</span>{key}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-slate-400">{m.blurb}</p>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Poids du rôle — Méc {Math.round(m.mech * 100)}% · Macro {Math.round(m.macro * 100)}% · Com {Math.round(m.com * 100)}%
                  </p>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Stats de départ {role} : Méc {meta.start.mechanics.join('-')} · Macro {meta.start.macro.join('-')} · Com {meta.start.communication.join('-')}.
          </p>
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-800/30 p-4 text-sm text-slate-400">
          Départ à 14 ans, sans équipe. Le potentiel est tiré au sort et affiché en étoiles (1 à 5) : au-delà de quatre
          étoiles, les académies appellent très vite.
        </div>

        <button onClick={() => onConfirm(pseudo, role, nationId)}
                className="mt-6 w-full rounded-xl bg-indigo-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-indigo-900/50 transition hover:-translate-y-0.5 hover:bg-indigo-400">
          Commencer la carrière
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   ÉCRAN DE FIN
   ========================================================================== */

function EndScreen({ player, onRestart }) {
  const r = rankOf(player);
  const worlds = player.titles.filter((t) => t.name === 'Worlds').length;
  return (
    <div className="min-h-screen bg-slate-900 px-6 py-16 text-slate-100">
      <div className="pe-fade-up mx-auto max-w-3xl">
        <p className="text-[11px] uppercase tracking-[0.4em] text-indigo-300">Fin de carrière</p>
        <h1 className="mt-2 text-4xl font-black">{player.pseudo}</h1>
        <p className="mt-1 text-slate-400">
          {getNation(player.nation).flag} {player.role} · retraite à {player.age} ans · {player.seasonLog.length} saisons
        </p>

        <div className={`mt-6 rounded-2xl border p-6 ${worlds ? 'border-amber-400/50 bg-amber-500/5' : 'border-slate-800 bg-slate-800/30'}`}>
          <p className="text-lg italic leading-relaxed text-slate-200">« {retirementQuote(player)} »</p>
        </div>

        <div className="mt-6">
          <RankBadge player={player} large />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[
            ['Rang final', r.rank.name],
            ['Pic de carrière', RANKS[player.peakRankIndex].name],
            ['Victoires', player.careerWins],
            ['Défaites', player.careerLosses],
            ['Followers', followersFmt(player.followers)],
            ['Fortune', money(player.money)],
          ].map(([label, value]) => (
            <StatPill key={label} label={label} value={value} />
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-800/30 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Palmarès</h2>
          {player.titles.length ? (
            player.titles.map((t, i) => (
              <p key={i} className="mt-2 text-amber-300">🏆 {t.name} — {t.team} ({t.league}, {t.year}, {t.age} ans)</p>
            ))
          ) : (
            <p className="mt-2 text-slate-400">Aucun trophée. La scène retiendra autre chose.</p>
          )}
          {player.awards.length > 0 && (
            <div className="mt-4 border-t border-slate-800 pt-3">
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Distinctions individuelles</p>
              {player.awards.map((a, i) => <p key={i} className="text-sm text-fuchsia-300">🏅 {a.name} — {a.year}</p>)}
            </div>
          )}
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-800/30 p-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Carrière saison par saison</h2>
          <HistoryTable log={player.seasonLog} />
        </div>

        <button onClick={onRestart}
                className="mt-8 w-full rounded-xl bg-indigo-500 px-6 py-4 font-bold text-white transition hover:bg-indigo-400">
          Nouvelle carrière
        </button>
      </div>
    </div>
  );
}
