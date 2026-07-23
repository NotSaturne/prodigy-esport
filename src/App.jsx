import React, { useState, useEffect, useRef } from 'react';
import {
  getAvailableOffers,
  getTournamentFor,
  getRankFromPoints,
  getLeague,
  RANKS,
  RANK_INDEX,
  PSEUDOS,
} from './database';

/* ============================================================================
   PRODIGY E-SPORT — v2
   Simulation de carrière e-sport / streamer, de 14 ans à la retraite.

   Règle d'or : tout gain et toute perte sont tirés au hasard dans une fourchette.
   ========================================================================== */

/* -------------------------------------------------------------- UTILITAIRES */

const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const randF = (a, b) => Math.random() * (b - a) + a;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const money = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' €';
const followersFmt = (n) =>
  n >= 1000000 ? (n / 1000000).toFixed(1) + 'M' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);

/* Plafond des statistiques : c'est LE correctif d'équilibrage.
   Les gains fondent à l'approche du plafond, donc plus de Mécaniques à 180. */
const STAT_CAP = 100;

const softGain = (current, base, potential) => {
  const room = clamp((STAT_CAP - current) / 60, 0.1, 1);
  return Math.max(1, Math.round(base * potential * Math.pow(room, 0.75)));
};

/* -------------------------------------------------------------------- RÔLES */

const ROLES = {
  Top:     { mech: 0.70, macro: 0.15, com: 0.15, icon: '🛡️', accent: 'text-orange-300', blurb: 'Îlot isolé. Duel, gestion de vague, mécanique pure.' },
  Jungle:  { mech: 0.40, macro: 0.40, com: 0.20, icon: '🌿', accent: 'text-emerald-300', blurb: 'Impact doublé sur le résultat des matchs, dans les deux sens.' },
  Mid:     { mech: 0.70, macro: 0.15, com: 0.15, icon: '✦',  accent: 'text-fuchsia-300', blurb: 'Centre de la carte, priorité de rotation, projecteur permanent.' },
  ADC:     { mech: 0.70, macro: 0.15, com: 0.15, icon: '🏹', accent: 'text-amber-300', blurb: 'Dégâts constants et positionnement au pixel en teamfight.' },
  Support: { mech: 0.10, macro: 0.45, com: 0.45, icon: '💠', accent: 'text-cyan-300', blurb: 'Vision, tempo, shotcall. La macro et la voix avant les réflexes.' },
};
const ROLE_KEYS = Object.keys(ROLES);
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

/* --------------------------------------------------------- BOUTIQUE À TIERS */

const SHOP = [
  {
    key: 'mouse',
    name: 'Souris E-sport',
    icon: '🖱️',
    effect: 'Mécaniques immédiates',
    tiers: [
      { price: 500,  label: 'Ambidextre 8K',   desc: '+3 à +7 Mécaniques immédiatement.' },
      { price: 1800, label: 'Superlight Pro',  desc: '+5 à +10 Mécaniques immédiatement.' },
      { price: 5000, label: 'Édition Signature', desc: '+8 à +14 Mécaniques immédiatement.' },
    ],
  },
  {
    key: 'chair',
    name: 'Chaise Ergonomique',
    icon: '🪑',
    effect: 'Énergie économisée par entraînement',
    tiers: [
      { price: 800,  label: 'Assise correcte',  desc: 'Économise 4 à 8 Énergie par entraînement.' },
      { price: 2400, label: 'Lombaire réglable', desc: 'Économise 6 à 12 Énergie par entraînement.' },
      { price: 6500, label: 'Fauteuil médical', desc: 'Économise 9 à 16 Énergie par entraînement.' },
    ],
  },
  {
    key: 'screen',
    name: 'Écran haute fréquence',
    icon: '🖥️',
    effect: 'Mécaniques bonus en SoloQ et en jeu agressif',
    tiers: [
      { price: 1500, label: '240 Hz',       desc: '+1 à +3 Méc à chaque SoloQ ou match agressif.' },
      { price: 3500, label: '360 Hz',       desc: '+2 à +5 Méc à chaque SoloQ ou match agressif.' },
      { price: 8000, label: '540 Hz OLED',  desc: '+3 à +7 Méc à chaque SoloQ ou match agressif.' },
    ],
  },
  {
    key: 'stream',
    name: 'Setup Stream',
    icon: '🎙️',
    effect: 'Multiplicateur de followers et de revenus',
    tiers: [
      { price: 2000,  label: 'Micro + cam',     desc: 'Stream x1.5 à x2.5 followers et argent.' },
      { price: 6000,  label: 'Régie complète',  desc: 'Stream x2.5 à x3.5 followers et argent.' },
      { price: 15000, label: 'Studio dédié',    desc: 'Stream x3.5 à x5 followers et argent.' },
    ],
  },
];

const chairSave   = (lvl) => (lvl === 0 ? 0 : lvl === 1 ? rand(4, 8) : lvl === 2 ? rand(6, 12) : rand(9, 16));
const screenBonus = (lvl) => (lvl === 0 ? 0 : lvl === 1 ? rand(1, 3) : lvl === 2 ? rand(2, 5) : rand(3, 7));
const streamMult  = (lvl) => (lvl === 0 ? 1 : lvl === 1 ? randF(1.5, 2.5) : lvl === 2 ? randF(2.5, 3.5) : randF(3.5, 5));
const mouseGain   = (lvl) => (lvl === 1 ? rand(3, 7) : lvl === 2 ? rand(5, 10) : rand(8, 14));

/* -------------------------------------------------------------- ACTIONS ---- */

const ACTIONS = [
  { id: 'soloq',    family: 'SoloQ',  name: 'SoloQ classique',        icon: '🎯', desc: '+1 à +4 Méc · -15 à -30 Énergie',              anim: 'File d’attente… partie trouvée' },
  { id: 'marathon', family: 'SoloQ',  name: 'Marathon 14 heures',     icon: '🔥', desc: '+3 à +7 Méc · -35 à -55 Énergie · -5 à -15 Mental', anim: 'Sixième heure d’affilée' },
  { id: 'duo',      family: 'SoloQ',  name: 'Duo avec un pote',       icon: '👥', desc: '+1 à +3 Méc · +1 à +3 Com · -10 à -20 Énergie', anim: 'Vocal ouvert, duo lancé' },
  { id: 'flex',     family: 'SoloQ',  name: 'Inhouse 5v5',            icon: '🧩', desc: '+1 à +3 Macro · +1 à +3 Com · -10 à -22 Énergie', anim: 'Draft de l’inhouse en cours' },
  { id: 'stream',   family: 'Stream', name: 'Stream ranked',          icon: '🔴', desc: 'Followers + argent · -1 à -4 Macro',           anim: 'En direct… le chat se remplit' },
  { id: 'chatting', family: 'Stream', name: 'Just Chatting',          icon: '💬', desc: 'Beaucoup de followers · +3 à +10 Mental',       anim: 'Story time face caméra' },
  { id: 'collab',   family: 'Stream', name: 'Collab avec un gros',    icon: '🤝', desc: 'Pic de followers · -15 à -25 Énergie',         anim: 'Raid entrant sur la chaîne' },
  { id: 'clips',    family: 'Stream', name: 'Montage de clips',       icon: '✂️', desc: 'Followers modérés · aucun impact en jeu',      anim: 'Export du montage vertical' },
  { id: 'vod',      family: 'Analyse',name: 'VOD Review',             icon: '📼', desc: '+1 à +4 Macro · -5 à -20 Mental',              anim: 'Ralenti image par image' },
  { id: 'coach',    family: 'Analyse',name: 'Séance avec un coach',   icon: '🎓', desc: 'Coûte 200 à 600 € · +2 à +6 Macro · +1 à +3 Com', anim: 'Écran partagé avec le coach' },
];

/* ------------------------------------------------------- ÉVÉNEMENTS DE VIE - */
/* Chaque événement renvoie une ligne de journal et applique ses effets.
   `when` filtre selon l'âge ou l'argent disponible.                         */

const LIFE_EVENTS = [
  /* --- récupération d'énergie --- */
  {
    id: 'plat_maman', kind: 'energy', when: (p) => p.age < 18,
    apply: (p) => { const v = rand(10, 25); p.energy += v; return [`Ta mère débarque avec un plat chaud et coupe le PC : +${v} Énergie.`, 'good']; },
  },
  {
    id: 'couvre_feu', kind: 'energy', when: (p) => p.age < 18,
    apply: (p) => { const v = rand(15, 30); const m = rand(1, 2); p.energy += v; p.mechanics -= m; return [`Couvre-feu parental à 23h : +${v} Énergie, -${m} Méc.`, 'info']; },
  },
  {
    id: 'vacances_famille', kind: 'energy', when: (p) => p.age < 18,
    apply: (p) => { const v = rand(20, 40); const m = rand(1, 3); p.energy += v; p.macro -= m; return [`Une semaine chez les grands-parents, zéro écran : +${v} Énergie, -${m} Macro.`, 'info']; },
  },
  {
    id: 'sieste', kind: 'energy',
    apply: (p) => { const v = rand(8, 18); p.energy += v; return [`Sieste de trois heures entre deux files d’attente : +${v} Énergie.`, 'good']; },
  },
  {
    id: 'serveurs_down', kind: 'energy',
    apply: (p) => { const v = rand(12, 25); p.energy += v; return [`Serveurs en maintenance toute la soirée, repos forcé : +${v} Énergie.`, 'good']; },
  },
  {
    id: 'nuit_correcte', kind: 'energy', when: (p) => p.age >= 18,
    apply: (p) => { const v = rand(10, 22); const mt = rand(3, 10); p.energy += v; p.mental += mt; return [`Une vraie nuit de sommeil, pour une fois : +${v} Énergie, +${mt} Mental.`, 'good']; },
  },
  {
    id: 'message_fan', kind: 'energy',
    apply: (p) => { const mt = rand(5, 15); p.mental += mt; return [`Un spectateur raconte que tes VOD l’ont sorti d’une passe difficile : +${mt} Mental.`, 'good']; },
  },
  /* --- dépenses --- */
  {
    id: 'clavier_mort', kind: 'money', need: 250,
    apply: (p) => { const c = rand(80, 250); p.money -= c; return [`Ton clavier meurt en pleine ranked, remplacement en urgence : -${money(c)}.`, 'bad']; },
  },
  {
    id: 'skin_promo', kind: 'money', need: 150,
    apply: (p) => { const c = rand(20, 150); const mt = rand(3, 10); p.money -= c; p.mental += mt; return [`Skin légendaire en promotion, résistance nulle : -${money(c)}, +${mt} Mental.`, 'info']; },
  },
  {
    id: 'part_internet', kind: 'money', need: 120, when: (p) => p.age < 18,
    apply: (p) => { const c = rand(30, 120); p.money -= c; return [`Tes parents te réclament ta part de la fibre : -${money(c)}.`, 'bad']; },
  },
  {
    id: 'loyer', kind: 'money', need: 900, when: (p) => p.age >= 18,
    apply: (p) => { const c = rand(300, 900); p.money -= c; return [`Loyer et charges du trimestre : -${money(c)}.`, 'bad']; },
  },
  {
    id: 'ventirad', kind: 'money', need: 400,
    apply: (p) => { const c = rand(150, 400); p.money -= c; return [`Ventirad hors service, réparation de la tour : -${money(c)}.`, 'bad']; },
  },
  {
    id: 'anniv_pote', kind: 'money', need: 180,
    apply: (p) => { const c = rand(40, 180); const mt = rand(3, 12); p.money -= c; p.mental += mt; return [`Anniversaire d’un pote, resto et cadeau : -${money(c)}, +${mt} Mental.`, 'info']; },
  },
  {
    id: 'amende_train', kind: 'money', need: 200,
    apply: (p) => { const c = rand(50, 200); p.money -= c; return [`Amende dans le train du retour de LAN : -${money(c)}.`, 'bad']; },
  },
  {
    id: 'fibre_gaming', kind: 'money', need: 200,
    apply: (p) => { const c = rand(60, 200); const g = rand(1, 3); p.money -= c; p.mechanics += g; return [`Passage sur une offre fibre bas-ping : -${money(c)}, +${g} Méc.`, 'info']; },
  },
];

const rollLifeEvent = (p, chance = 0.34) => {
  if (Math.random() > chance) return null;
  const pool = LIFE_EVENTS.filter(
    (e) => (!e.when || e.when(p)) && (!e.need || p.money >= e.need)
  );
  if (!pool.length) return null;
  return pick(pool).apply(p);
};

/* ---------------------------------------------------------- MICRO-DÉCISIONS */

const IN_GAME_EVENTS = [
  { title: 'Invade niveau 1',  desc: "Quatre adversaires sont repérés dans votre jungle. Le timer tourne.", risky: { label: 'Retourner l’invade et forcer le 5v5', diff: 55 }, safe: { label: 'Reset propre, lanes respectées', diff: 45 } },
  { title: 'Dive sous la tour',desc: "L’adversaire est bas life sous sa tour, à deux secondes de son support.", risky: { label: 'Dive et prendre l’aggro', diff: 60 }, safe: { label: 'Poser la vision et laisser filer', diff: 42 } },
  { title: 'Steal le Nashor',  desc: "Le Nashor est à 900 PV, l’équipe adverse est dessus, le smite est prêt.", risky: { label: 'Sauter dans la fosse et smite', diff: 72 }, safe: { label: 'Trade contre les deux tours de side', diff: 50 } },
  { title: 'Flash offensif',   desc: "Un flash met en position de tuer, mais laisse sans échappatoire.", risky: { label: 'Flash-engage sur la carry', diff: 58 }, safe: { label: 'Garder le flash, jouer la portée', diff: 44 } },
  { title: 'Drake ou tour',    desc: "Le drake âme apparaît dans huit secondes, la tour adverse est à 15%.", risky: { label: 'Contest le drake en infériorité', diff: 66 }, safe: { label: 'Finir la tour et concéder l’âme', diff: 48 } },
  { title: 'Backdoor',         desc: "Seul dans leur base, nexus à découvert, équipe au respawn.", risky: { label: 'Aller au bout du backdoor', diff: 75 }, safe: { label: 'Repartir défendre les inhibiteurs', diff: 52 } },
  { title: 'Fight dans le fog',desc: "Aucune vision autour du Baron, le shotcall hésite dans le vocal.", risky: { label: 'Engage à l’aveugle', diff: 62 }, safe: { label: 'Sweeper d’abord, engage après', diff: 46 } },
  { title: '1v1 en side lane', desc: "Le matchup est jouable, mais leur jungler n’est pas tracké.", risky: { label: 'All-in immédiat', diff: 56 }, safe: { label: 'Freeze et cash-out plus tard', diff: 40 } },
  { title: 'Reset ou push',    desc: "Trois mille d’or d’avance et une fenêtre de vingt secondes.", risky: { label: 'Forcer le push mid sans buff', diff: 64 }, safe: { label: 'Reset, item, deuxième vague', diff: 43 } },
  { title: 'Overstay',         desc: "Un dernier objectif à portée, respawn adverse imminent.", risky: { label: 'Rester et tout prendre', diff: 68 }, safe: { label: 'Décrocher immédiatement', diff: 45 } },
];

/* ------------------------------------------------------------- STRATÉGIES -- */

const STRATEGIES = [
  { id: 'aggro', label: 'Jouer Agressif',      icon: '⚔️', hint: 'Porté par les Mécaniques. Bonus d’écran haute fréquence.', weights: { mech: 1.35, macro: 0.45, com: 0.40 } },
  { id: 'safe',  label: 'Jouer Safe',          icon: '🧱', hint: 'Porté par la Macro. Peu de variance.',                     weights: { mech: 0.50, macro: 1.35, com: 0.55 } },
  { id: 'team',  label: 'Jouer pour l’équipe', icon: '🤝', hint: 'Portée par la Communication. Récompense le groupe.',       weights: { mech: 0.50, macro: 0.70, com: 1.30 } },
];

/* Triangle de contres : la valeur est la stratégie qui bat la clé.
   Le staff adverse lit les patterns : spammer la même approche devient punitif. */
const COUNTERED_BY = { aggro: 'safe', safe: 'team', team: 'aggro' };

const strategyMatchup = (mine, theirs) => {
  if (!theirs) return 0;
  if (COUNTERED_BY[mine] === theirs) return -0.17;
  if (COUNTERED_BY[theirs] === mine) return 0.14;
  return 0;
};

const stratLabel = (id) => STRATEGIES.find((s) => s.id === id)?.label || id;

/* --------------------------------------------------------------- PERSONNAGE */

function createPlayer(pseudo, role) {
  return {
    pseudo: pseudo.trim() || pick(PSEUDOS),
    role,
    mechanics: rand(25, 55),
    macro: rand(25, 55),
    communication: rand(25, 55),
    potentialMultiplier: Number(randF(0.8, 1.8).toFixed(2)),
    money: 0,
    energy: 100,
    followers: 0,
    mental: 100,
    currentTeam: null,
    lastLeagueTier: -1,
    teamRank: rand(1, 10),
    age: 14,
    quarter: 0,
    setup: { mouse: 0, chair: 0, screen: 0, stream: 0 },
    seasonWins: 0,
    seasonLosses: 0,
    careerWins: 0,
    careerLosses: 0,
    titles: [],
    history: [],
    peakRankIndex: 0,
    lastStrategy: null,
    strategyStreak: 0,
    bootcampDone: false,
    tournamentDone: {},
  };
}

/* Points cachés de classement : la seule chose que le joueur ne voit jamais. */
function rankPoints(p) {
  const w = ROLES[p.role];
  return Math.round((p.mechanics * w.mech + p.macro * w.macro + p.communication * w.com) * 35);
}
const rankOf = (p) => getRankFromPoints(rankPoints(p));

function statPower(p, strategy) {
  const w = strategy.weights;
  return p.mechanics * w.mech + p.macro * w.macro + p.communication * w.com;
}

/* Difficulté adaptative : le niveau adverse suit celui du joueur.
   Empiler les Mécaniques ne suffit plus à écraser la ligue. */
function opponentLevel(league, p, boost = 0) {
  const playerLevel = (p.mechanics + p.macro + p.communication) / 3;
  return league.baseLevel * 0.62 + playerLevel * 0.52 + boost;
}

function computeWinChance(p, strategy, league, { teamRank, boost = 0, oppStrategy }) {
  const playerWeight = p.role === 'Jungle' ? 0.5 : 0.25;
  const threshold = opponentLevel(league, p, boost) * 2;
  const playerPerf = clamp(statPower(p, strategy) / threshold, 0, 1.6);
  const teamPerf = clamp(((11 - teamRank) / 10) * 1.15, 0.1, 1.2);
  const perf = playerPerf * playerWeight + teamPerf * (1 - playerWeight);
  const fatigue = p.energy < 40 ? (40 - p.energy) / 240 : 0;
  const tilt = p.mental < 45 ? (45 - p.mental) / 220 : 0;
  return clamp(0.1 + perf * 0.62 + strategyMatchup(strategy.id, oppStrategy) - fatigue - tilt, 0.05, 0.9);
}

/* Le staff adverse choisit sa réponse : plus le joueur se répète, plus il est lu. */
function opponentStrategy(playerStratId, streak) {
  const readChance = clamp(0.18 + 0.17 * Math.max(0, streak - 1), 0.18, 0.72);
  if (Math.random() < readChance) return { id: COUNTERED_BY[playerStratId], read: true };
  return { id: pick(STRATEGIES).id, read: false };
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
      @keyframes pe-glow { 0%,100% { filter: drop-shadow(0 0 12px rgba(250,204,21,.55)); } 50% { filter: drop-shadow(0 0 34px rgba(250,204,21,.95)); } }
      @keyframes pe-bar { from { width: 4%; } to { width: 100%; } }
      @keyframes pe-slide-in { from { opacity: 0; transform: translateY(-24px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

      .pe-fade-up  { animation: pe-fade-up .38s ease-out both; }
      .pe-pop      { animation: pe-pop .42s cubic-bezier(.34,1.56,.64,1) both; }
      .pe-shake    { animation: pe-shake .5s ease-in-out both; }
      .pe-float    { animation: pe-float 1.5s ease-out forwards; }
      .pe-ring     { animation: pe-ring 1.4s ease-out infinite; }
      .pe-glow     { animation: pe-glow 2.2s ease-in-out infinite; }
      .pe-spin-slow{ animation: pe-spin-slow 14s linear infinite; }
      .pe-slide-in { animation: pe-slide-in .45s cubic-bezier(.34,1.4,.64,1) both; }
      .pe-bar      { animation: pe-bar .85s ease-in-out forwards; }
      .pe-scanline { position: absolute; inset: 0; overflow: hidden; }
      .pe-scanline::after { content: ''; position: absolute; top: 0; bottom: 0; width: 45%;
        background: linear-gradient(90deg, transparent, rgba(148,163,184,.22), transparent);
        animation: pe-scan 1.15s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) {
        .pe-fade-up, .pe-pop, .pe-shake, .pe-float, .pe-ring, .pe-glow, .pe-spin-slow, .pe-slide-in, .pe-bar { animation: none !important; }
        .pe-scanline::after { animation: none; }
      }
    `}</style>
  );
}

/* ------------------------------------------------------------- UI PRIMITIVES */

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
        <div
          className={`h-full rounded-full bg-gradient-to-r ${tone} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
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
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300 transition-all duration-700"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
    </div>
  );
}

function Modal({ title, subtitle, children, onClose, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div
        className={`pe-slide-in w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-xl'} max-h-[92vh] overflow-y-auto
                    rounded-t-3xl border border-slate-700/70 bg-slate-900 shadow-2xl sm:rounded-2xl`}
      >
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-800 bg-slate-900/95 px-5 py-4 backdrop-blur">
          <div>
            <h2 className="text-lg font-bold text-slate-50">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg px-2 py-1 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
              aria-label="Fermer"
            >
              ✕
            </button>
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
          <span className="ml-auto rounded bg-slate-700/70 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-slate-300">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm leading-snug text-slate-400">{desc}</p>
    </button>
  );
}

/* ============================================================================
   COMPOSANT PRINCIPAL
   ========================================================================== */

export default function App() {
  const [screen, setScreen] = useState('home'); // home | create | game | end
  const [player, setPlayer] = useState(null);
  const [log, setLog] = useState([]);
  const [modal, setModal] = useState(null);
  const [pending, setPending] = useState(null);
  const [tournament, setTournament] = useState(null);
  const [offers, setOffers] = useState([]);
  const [fx, setFx] = useState(null);         // animation plein écran
  const [deltas, setDeltas] = useState(null); // chips flottantes de gains
  const [rankFlash, setRankFlash] = useState(null);
  const [celebration, setCelebration] = useState(null);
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
    setLog((prev) => [{ id: logId.current, text, tone }, ...prev].slice(0, 90));
  };

  const writeMany = (lines) => {
    const entries = lines.filter(Boolean).map(([text, tone = 'neutral']) => {
      logId.current += 1;
      return { id: logId.current, text, tone };
    });
    setLog((prev) => [...entries.reverse(), ...prev].slice(0, 90));
  };

  const toast = (text) => {
    setFlash(text);
    later(() => setFlash(null), 2200);
  };

  const showDeltas = (list) => {
    if (!list?.length) return;
    setDeltas({ id: Math.random(), list });
    later(() => setDeltas(null), 1600);
  };

  /* -------------------------------------------------------- DÉMARRAGE ----- */

  const startCareer = (pseudo, role) => {
    const p = createPlayer(pseudo, role);
    p.peakRankIndex = rankOf(p).index;
    setPlayer(p);
    setLog([]);
    logId.current = 0;
    setModal(null);
    setPending(null);
    setTournament(null);
    setOffers([]);
    setScreen('game');
    const r = rankOf(p);
    later(() => {
      writeMany([
        [`${p.pseudo}, 14 ans, ${p.role}. Tout commence dans la chambre chez les parents.`, 'good'],
        [`Stats de départ — Méc ${p.mechanics} / Mac ${p.macro} / Com ${p.communication}. Potentiel x${p.potentialMultiplier}.`],
        [`Classement actuel : ${r.rank.name}. Seule la LKL recrute en dessous de l’Or.`, 'warn'],
      ]);
    }, 60);
  };

  /* ------------------------------------------------------- APPLICATION ---- */

  /* Toutes les mutations passent ici : bornage des stats, suivi du rang, journal.
     `next` est un instantané complet ou un patch partiel du joueur courant. */
  const commit = (next, lines) => {
    const before = rankOf(player).index;
    const p = { ...player, ...next };
    p.mechanics = clamp(p.mechanics, 1, STAT_CAP);
    p.macro = clamp(p.macro, 1, STAT_CAP);
    p.communication = clamp(p.communication, 1, STAT_CAP);
    p.energy = clamp(p.energy, 0, 100);
    p.mental = clamp(p.mental, 0, 100);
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
  };

  const advanceQuarter = () => {
    setPlayer((prev) => (prev.quarter >= 3 ? prev : { ...prev, quarter: prev.quarter + 1 }));
  };

  /* ------------------------------------------------------------ BOUTIQUE -- */

  const buy = (item) => {
    const level = player.setup[item.key];
    if (level >= 3) return toast('Palier maximum atteint.');
    const tier = item.tiers[level];
    if (player.money < tier.price) return toast('Pas assez d’argent.');

    const next = { money: player.money - tier.price, setup: { ...player.setup, [item.key]: level + 1 } };
    const lines = [[`Achat — ${item.name} Tier ${level + 1} « ${tier.label} » : -${money(tier.price)}.`, 'good']];
    const list = [{ label: 'Argent', value: -tier.price, unit: '€' }];

    if (item.key === 'mouse') {
      const g = mouseGain(level + 1);
      next.mechanics = player.mechanics + g;
      lines.push([`Précision immédiate : +${g} Mécaniques.`, 'good']);
      list.push({ label: 'Méc', value: g });
    }
    commit(next, lines);
    showDeltas(list);
  };

  /* ------------------------------------------------------- ENTRAÎNEMENTS -- */

  const trainingOutcome = (p, action) => {
    const lines = [];
    const list = [];
    const save = chairSave(p.setup.chair);
    const bonus = screenBonus(p.setup.screen);
    const pot = p.potentialMultiplier;
    const add = (label, value, unit) => value && list.push({ label, value, unit });

    switch (action.id) {
      case 'soloq': {
        const g = softGain(p.mechanics, rand(1, 4), pot) + bonus;
        const cost = Math.max(3, rand(15, 30) - save);
        p.mechanics += g; p.energy -= cost;
        lines.push([`SoloQ jusqu’à 3h du matin : +${g} Méc, -${cost} Énergie.`, 'good']);
        if (bonus) lines.push([`L’écran haute fréquence a offert ${bonus} Méc de plus.`, 'info']);
        if (save) lines.push([`La chaise a sauvé ${save} Énergie.`, 'info']);
        add('Méc', g); add('Énergie', -cost);
        break;
      }
      case 'marathon': {
        const g = softGain(p.mechanics, rand(3, 7), pot) + bonus;
        const cost = Math.max(8, rand(35, 55) - save);
        const ml = rand(5, 15);
        p.mechanics += g; p.energy -= cost; p.mental -= ml;
        lines.push([`Marathon de 14 heures, mains en compote : +${g} Méc, -${cost} Énergie, -${ml} Mental.`, 'good']);
        add('Méc', g); add('Énergie', -cost); add('Mental', -ml);
        break;
      }
      case 'duo': {
        const g = softGain(p.mechanics, rand(1, 3), pot);
        const c = softGain(p.communication, rand(1, 3), pot);
        const cost = Math.max(3, rand(10, 20) - save);
        p.mechanics += g; p.communication += c; p.energy -= cost;
        lines.push([`Duo en vocal toute la soirée : +${g} Méc, +${c} Com, -${cost} Énergie.`, 'good']);
        add('Méc', g); add('Com', c); add('Énergie', -cost);
        break;
      }
      case 'flex': {
        const m = softGain(p.macro, rand(1, 3), pot);
        const c = softGain(p.communication, rand(1, 3), pot);
        const cost = Math.max(3, rand(10, 22) - save);
        p.macro += m; p.communication += c; p.energy -= cost;
        lines.push([`Inhouse 5v5 avec des joueurs du circuit : +${m} Macro, +${c} Com, -${cost} Énergie.`, 'good']);
        add('Macro', m); add('Com', c); add('Énergie', -cost);
        break;
      }
      case 'stream': {
        const mult = streamMult(p.setup.stream);
        const nf = Math.round((rand(25, 140) + p.followers * randF(0.02, 0.09)) * mult);
        const earned = Math.round((rand(20, 90) + p.followers * randF(0.02, 0.06)) * mult);
        const ml = Math.max(1, rand(1, 4) - (p.setup.stream >= 2 ? rand(0, 1) : 0));
        const cost = Math.max(2, rand(8, 18) - save);
        p.followers += nf; p.money += earned; p.macro -= ml; p.energy -= cost;
        lines.push([`Stream ranked de ${rand(4, 11)}h : +${followersFmt(nf)} followers, +${money(earned)}, -${ml} Macro, -${cost} Énergie.`, 'good']);
        if (mult > 1) lines.push([`Setup Stream Tier ${p.setup.stream} : multiplicateur x${mult.toFixed(2)}.`, 'info']);
        add('Followers', nf); add('Argent', earned, '€'); add('Macro', -ml); add('Énergie', -cost);
        break;
      }
      case 'chatting': {
        const mult = streamMult(p.setup.stream);
        const nf = Math.round((rand(60, 260) + p.followers * randF(0.03, 0.12)) * mult);
        const earned = Math.round((rand(10, 45) + p.followers * randF(0.01, 0.03)) * mult);
        const mt = rand(3, 10);
        const cost = Math.max(2, rand(5, 15) - save);
        p.followers += nf; p.money += earned; p.mental += mt; p.energy -= cost;
        lines.push([`Just Chatting, story time et débats : +${followersFmt(nf)} followers, +${money(earned)}, +${mt} Mental.`, 'good']);
        add('Followers', nf); add('Argent', earned, '€'); add('Mental', mt);
        break;
      }
      case 'collab': {
        const mult = streamMult(p.setup.stream);
        const nf = Math.round((rand(300, 1500) + p.followers * randF(0.08, 0.22)) * mult);
        const earned = Math.round((rand(30, 200) + p.followers * randF(0.01, 0.04)) * mult);
        const cost = rand(15, 25);
        const mt = rand(2, 8);
        p.followers += nf; p.money += earned; p.energy -= cost; p.mental += mt;
        lines.push([`Collab avec un gros streamer, raid de fin d’émission : +${followersFmt(nf)} followers, +${money(earned)}, -${cost} Énergie.`, 'good']);
        add('Followers', nf); add('Argent', earned, '€'); add('Énergie', -cost); add('Mental', mt);
        break;
      }
      case 'clips': {
        const mult = streamMult(p.setup.stream);
        const nf = Math.round((rand(80, 400) + p.followers * randF(0.02, 0.07)) * mult);
        const cost = rand(8, 18);
        p.followers += nf; p.energy -= cost;
        lines.push([`Montage de clips verticaux jusqu’au bout de la nuit : +${followersFmt(nf)} followers, -${cost} Énergie.`, 'good']);
        add('Followers', nf); add('Énergie', -cost);
        break;
      }
      case 'vod': {
        const m = softGain(p.macro, rand(1, 4), pot);
        const ml = rand(5, 20);
        p.macro += m; p.mental -= ml;
        lines.push([`VOD Review image par image : +${m} Macro, -${ml} Mental.`, 'good']);
        add('Macro', m); add('Mental', -ml);
        break;
      }
      case 'coach': {
        const price = rand(200, 600);
        const m = softGain(p.macro, rand(2, 6), pot);
        const c = softGain(p.communication, rand(1, 3), pot);
        const cost = rand(5, 15);
        p.money -= price; p.macro += m; p.communication += c; p.energy -= cost;
        lines.push([`Séance avec un coach de la scène : -${money(price)}, +${m} Macro, +${c} Com.`, 'good']);
        add('Argent', -price, '€'); add('Macro', m); add('Com', c);
        break;
      }
      default:
        break;
    }

    p.energy = clamp(p.energy, 0, 100);
    p.mental = clamp(p.mental, 0, 100);
    if (p.energy <= 0) {
      const loss = rand(5, 15);
      p.mental = clamp(p.mental - loss, 0, 100);
      lines.push([`Burnout : le corps lâche avant la tête, -${loss} Mental.`, 'bad']);
      add('Mental', -loss);
    }

    const ev = rollLifeEvent(p);
    if (ev) lines.push(ev);

    return { lines, list };
  };

  const runTraining = (action, isBootcamp) => {
    setModal(null);
    setFx({ type: 'action', icon: action.icon, label: action.anim, name: action.name });
    later(() => {
      const p = { ...player };
      if (isBootcamp) p.bootcampDone = true;
      const { lines, list } = trainingOutcome(p, action);
      setFx(null);
      commit(p, lines);
      showDeltas(list);
      if (!isBootcamp) advanceQuarter();
    }, 900);
  };

  /* --------------------------------------------------------------- MATCHS - */

  const openStrategy = (context) => {
    setPending({ context });
    setModal('strategy');
  };

  const chooseStrategy = (strategy) => {
    const league = getLeague(player.currentTeam?.leagueId);
    const streak = player.lastStrategy === strategy.id ? player.strategyStreak + 1 : 1;
    const opp = opponentStrategy(strategy.id, streak);

    let boost = 0;
    let stageLabel = 'Split';
    if (pending.context === 'tournament' && tournament) {
      boost = 6 * (tournament.index + 1); // l'adversité monte à chaque tour
      stageLabel = `${tournament.name} — ${tournament.stages[tournament.index]}`;
    }

    const p = { ...player, lastStrategy: strategy.id, strategyStreak: streak };
    const lines = [[`${stageLabel} : stratégie « ${strategy.label} » annoncée.`, 'info']];

    if (strategy.id === 'aggro' && p.setup.screen > 0) {
      const g = screenBonus(p.setup.screen);
      p.mechanics += g;
      lines.push([`Écran haute fréquence en jeu agressif : +${g} Mécaniques.`, 'info']);
    }
    if (streak >= 3) {
      lines.push([`Troisième match d’affilée sur la même approche : les analystes adverses ont des notes.`, 'warn']);
    }

    const chance = computeWinChance(p, strategy, league, {
      teamRank: player.teamRank,
      boost,
      oppStrategy: opp.id,
    });

    commit(p, lines);
    setPending({ ...pending, strategy, chance, opp, event: pick(IN_GAME_EVENTS) });
    setModal('ingame');
  };

  const chooseMicro = (type) => {
    const { event, chance, context, opp, strategy } = pending;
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
        const ml = rand(10, 30);
        p.mental -= ml;
        fxTitle = 'RATÉ';
        fxDetail = `${event.risky.label} — -${ml} Mental.`;
        lines.push([`${event.title} — ${event.risky.label} : raté. -${ml} Mental.`, 'bad']);
      }
    } else {
      const success = Math.random() < clamp(0.45 + (p.macro - event.safe.diff) / 110, 0.2, 0.88);
      finalChance = clamp(chance + (success ? 0.18 : 0.02), 0.05, 0.9);
      ok = success;
      fxTitle = success ? 'MACRO PROPRE' : 'NEUTRE';
      fxDetail = `${event.safe.label} — aucune perte de stats.`;
      lines.push([
        `${event.title} — ${event.safe.label} : ${success ? 'la macro paie' : 'sans dégât'}. Aucune perte.`,
        'info',
      ]);
    }

    if (opp?.read) {
      lines.push([`Le staff adverse avait préparé un contre : draft « ${stratLabel(opp.id)} ».`, 'warn']);
    }

    setModal(null);
    setFx({ type: 'micro', ok, title: fxTitle, detail: fxDetail, risky: type === 'risky' });

    const win = !forcedLoss && Math.random() < finalChance;
    later(() => {
      setFx({ type: 'verdict', win });
      later(() => {
        setFx(null);
        resolveMatch(p, win, { context, lines, strategy });
      }, 950);
    }, 1150);
  };

  /* --------------------------------------------------------- RÉSOLUTION --- */

  /* Stat travaillée par la stratégie jouée : disputer des matchs officiels est
     la meilleure école, sinon un joueur sous contrat ne progresserait plus. */
  const STRATEGY_STAT = { aggro: ['mechanics', 'Méc'], safe: ['macro', 'Macro'], team: ['communication', 'Com'] };

  const resolveMatch = (base, win, { context, lines: extra, strategy }) => {
    const p = { ...base };
    const league = getLeague(p.currentTeam?.leagueId);
    const noMoney = !!league.noMoney;
    const lines = [...extra];
    const list = [];

    const [statKey, statLabel] = STRATEGY_STAT[strategy?.id] || STRATEGY_STAT.safe;
    const isTournament = context === 'tournament';
    const xp = softGain(p[statKey], isTournament ? rand(2, 4) : rand(1, 3), p.potentialMultiplier);
    p[statKey] += xp;
    lines.push([
      `${isTournament ? 'Match international' : 'Match officiel'} disputé : +${xp} ${statLabel}.`,
      'info',
    ]);
    list.push({ label: statLabel, value: xp });

    /* ---------- Tournoi officiel ---------- */
    if (context === 'tournament' && tournament) {
      const stage = tournament.stages[tournament.index];
      const isFinal = tournament.index === tournament.stages.length - 1;

      if (win) {
        p.careerWins += 1;
        const prize = noMoney ? 0 : rand(tournament.prizeRange[0], tournament.prizeRange[1]) * (tournament.index + 1);
        const fol = rand(1500, 20000) * (tournament.index + 1);
        const mt = rand(5, 15);
        p.money += prize; p.followers += fol; p.mental = clamp(p.mental + mt, 0, 100);
        lines.push([
          `${tournament.name} — ${stage} remportée : ${prize ? `+${money(prize)}, ` : ''}+${followersFmt(fol)} followers, +${mt} Mental.`,
          'good',
        ]);
        if (prize) list.push({ label: 'Argent', value: prize, unit: '€' });
        list.push({ label: 'Followers', value: fol });

        if (isFinal) {
          const title = { name: tournament.name, team: p.currentTeam.name, age: p.age, league: league.short };
          p.titles = [...p.titles, title];
          p.history = [...p.history, `${tournament.name} : vainqueur (${p.age} ans)`];
          lines.push([`🏆 ${p.pseudo} remporte ${tournament.name} avec ${p.currentTeam.name}.`, 'good']);
          commit(p, lines);
          showDeltas(list);
          const finished = tournament;
          setTournament(null);
          setPending(null);
          if (finished.supreme) {
            setCelebration({ player: p, tournament: finished, league });
          } else {
            later(() => setModal('tournamentEnd'), 200);
            setPending({ context: 'summary', result: `Vainqueur de ${finished.name}` });
          }
          later(() => advanceQuarter(), 300);
          return;
        }

        setTournament({ ...tournament, index: tournament.index + 1 });
        commit(p, lines);
        showDeltas(list);
        later(() => setModal('tournament'), 250);
        return;
      }

      /* élimination */
      p.careerLosses += 1;
      const ml = rand(10, 30);
      p.mental = clamp(p.mental - ml, 0, 100);
      lines.push([`${tournament.name} : éliminé en ${stage}. -${ml} Mental.`, 'bad']);
      p.history = [...p.history, `${tournament.name} : éliminé en ${stage} (${p.age} ans)`];
      const finished = tournament;
      commit(p, lines);
      setTournament(null);
      setPending({ context: 'summary', result: `Éliminé en ${stage} — ${finished.name}` });
      later(() => setModal('tournamentEnd'), 200);
      later(() => advanceQuarter(), 300);
      return;
    }

    /* ---------- Match de split ---------- */
    if (win) {
      p.seasonWins += 1;
      p.careerWins += 1;
      p.teamRank = clamp(p.teamRank - rand(0, 2), 1, 10);
      const bonus = noMoney ? 0 : rand(200, 2500) + Math.round(p.followers * randF(0.01, 0.04));
      const fol = rand(50, 900) + Math.round(p.followers * randF(0.01, 0.05));
      const mt = rand(3, 12);
      const ec = rand(5, 15);
      p.money += bonus; p.followers += fol;
      p.mental = clamp(p.mental + mt, 0, 100);
      p.energy = clamp(p.energy - ec, 0, 100);
      lines.push([
        `Victoire en ${league.short}. Classement : ${p.teamRank}e. ${bonus ? `+${money(bonus)}, ` : ''}+${followersFmt(fol)} followers, +${mt} Mental, -${ec} Énergie.`,
        'good',
      ]);
      if (noMoney) lines.push(['La LKL ne verse rien : c’est de l’inhouse, pas un contrat.', 'info']);
      if (bonus) list.push({ label: 'Argent', value: bonus, unit: '€' });
      list.push({ label: 'Followers', value: fol }, { label: 'Mental', value: mt });

      const ev = rollLifeEvent(p, 0.22);
      if (ev) lines.push(ev);

      commit(p, lines);
      showDeltas(list);
      endQuarter(p);
      return;
    }

    p.seasonLosses += 1;
    p.careerLosses += 1;
    p.teamRank = clamp(p.teamRank + rand(0, 2), 1, 10);
    const ec = rand(5, 15);
    p.energy = clamp(p.energy - ec, 0, 100);
    lines.push([`Défaite en ${league.short}. Classement : ${p.teamRank}e. -${ec} Énergie.`, 'bad']);

    if (league.id === 'lkl') {
      const mt = rand(10, 25);
      p.mental = clamp(p.mental + mt, 0, 100);
      lines.push([`Clown fiesta intégrale, personne ne joue sérieusement : +${mt} Mental.`, 'good']);
      if (Math.random() < 0.2) {
        const rage = rand(15, 35);
        p.mental = clamp(p.mental - rage, 0, 100);
        lines.push([`Pénalité de Rage : clavier détruit en direct. -${rage} Mental.`, 'bad']);
      }
      commit(p, lines);
      endQuarter(p);
      return;
    }

    commit(p, lines);
    setModal('defeat');
  };

  const afterDefeat = (choice) => {
    const p = { ...player };
    const lines = [];
    const list = [];
    if (choice === 'vod') {
      const macroG = softGain(p.macro, rand(1, 4), p.potentialMultiplier);
      const mechG = softGain(p.mechanics, rand(1, 3), p.potentialMultiplier);
      const ec = rand(20, 40);
      const ml = rand(5, 20);
      p.macro += macroG; p.mechanics += mechG;
      p.energy = clamp(p.energy - ec, 0, 100);
      p.mental = clamp(p.mental - ml, 0, 100);
      lines.push([`VOD Review de la défaite avec le staff : +${macroG} Macro, +${mechG} Méc, -${ec} Énergie, -${ml} Mental.`, 'info']);
      list.push({ label: 'Macro', value: macroG }, { label: 'Méc', value: mechG }, { label: 'Énergie', value: -ec });
      if (p.energy <= 0) {
        const loss = rand(5, 15);
        p.mental = clamp(p.mental - loss, 0, 100);
        lines.push([`Burnout après la séance : -${loss} Mental.`, 'bad']);
      }
    } else {
      p.energy = 100;
      p.mental = 100;
      lines.push(['Repos complet, téléphone en mode avion : Énergie et Mental à 100.', 'good']);
      list.push({ label: 'Énergie', value: 100 - player.energy }, { label: 'Mental', value: 100 - player.mental });
    }
    setModal(null);
    commit(p, lines);
    showDeltas(list);
    endQuarter(p);
  };

  /* ---------------------------------------------- FIN DE TRIMESTRE / TOURNOI */

  const endQuarter = (p) => {
    const league = p.currentTeam ? getLeague(p.currentTeam.leagueId) : null;
    const t = league ? getTournamentFor(p.quarter, league, p.teamRank) : null;

    if (t && !p.tournamentDone?.[`${p.age}-${t.id}`]) {
      setPlayer((prev) => ({
        ...prev,
        tournamentDone: { ...prev.tournamentDone, [`${p.age}-${t.id}`]: true },
      }));
      setTournament({ ...t, index: 0 });
      write(
        `${t.name} : ${p.currentTeam.name} est qualifié (${p.teamRank}e de ${league.short}).`,
        'good'
      );
      later(() => setModal('tournament'), 300);
      return;
    }
    advanceQuarter();
  };

  /* ------------------------------------------------------------- MERCATO -- */

  const openMercato = () => {
    const r = rankOf(player);
    const list = getAvailableOffers(player.age, rankPoints(player), player.followers, {
      rankIndex: r.index,
      currentLeagueId: player.currentTeam?.leagueId || null,
      lastLeagueTier: player.lastLeagueTier,
      potentialMultiplier: player.potentialMultiplier,
    });
    setOffers(list);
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
    };
    p.lastLeagueTier = league.tier;
    p.teamRank = rand(3, 9);
    const lines = [
      [
        `Signature chez ${offer.name} (${league.short}) — ${offer.baseSalary > 0 ? `${money(offer.baseSalary)} / mois` : 'aucune rémunération'}.`,
        'good',
      ],
    ];
    if (offer.prodigyJump) lines.push([`Saut de deux paliers d’un coup : la scène parle d’un talent générationnel.`, 'good']);
    if (league.noMoney) lines.push([`La LKL ne verse pas un centime, victoire comprise. C’est de l’inhouse.`, 'info']);
    endSeason(p, lines);
  };

  const stayOrFree = (mode) => {
    const p = { ...player };
    const lines = [];
    if (mode === 'stay' && p.currentTeam) {
      lines.push([`Prolongation chez ${p.currentTeam.name}. Rien ne change, sauf les attentes.`, 'info']);
    } else {
      if (p.currentTeam) {
        lines.push([`Départ de ${p.currentTeam.name}. Retour au statut de free agent.`, 'warn']);
        p.lastLeagueTier = getLeague(p.currentTeam.leagueId).tier;
      } else {
        lines.push(['Aucun contrat signé. La carrière continue en solo.', 'warn']);
      }
      p.currentTeam = null;
      p.teamRank = rand(1, 10);
    }
    endSeason(p, lines);
  };

  const endSeason = (base, extra) => {
    const p = { ...base };
    const lines = [...extra];
    const wasMinor = p.age < 18;

    p.age += 1;
    p.quarter = 0;
    p.seasonWins = 0;
    p.seasonLosses = 0;
    p.bootcampDone = false;

    const rest = rand(15, 40);
    p.energy = clamp(p.energy + rest, 0, 100);
    p.mental = clamp(p.mental + rand(5, 25), 0, 100);

    if (p.age >= 25) {
      const decay = rand(1, 4);
      p.mechanics = Math.max(1, p.mechanics - decay);
      lines.push([`Les réflexes s’émoussent (${p.age} ans) : -${decay} Mécaniques.`, 'bad']);
    }
    if (wasMinor && p.age >= 18) {
      lines.push(['Majorité atteinte : départ de chez les parents, loyer à payer, plus de couvre-feu.', 'warn']);
    }
    lines.push([`— Nouvelle saison — ${p.pseudo}, ${p.age} ans. +${rest} Énergie.`, 'info']);

    setModal(null);
    setOffers([]);
    setPending(null);
    setTournament(null);
    commit(p, lines);

    if (p.age >= 42) later(() => setScreen('end'), 500);
  };

  /* Salaire versé à chaque trimestre (baseSalary est mensuel). */
  useEffect(() => {
    const s = player?.currentTeam?.salary;
    if (!s) return;
    const paid = s * 3;
    setPlayer((prev) => ({ ...prev, money: prev.money + paid }));
    write(`Salaire du trimestre versé : +${money(paid)}.`, 'info');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player?.quarter, player?.currentTeam?.name]);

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
        <EndScreen player={player} log={log} onRestart={() => setScreen('home')} />
      </>
    );

  const r = rankOf(player);
  const league = player.currentTeam ? getLeague(player.currentTeam.leagueId) : null;
  const roleMeta = ROLES[player.role];
  const isQ4 = player.quarter === 3;
  const soloqActions = ACTIONS.filter((a) => a.family === 'SoloQ');
  const streamActions = ACTIONS.filter((a) => a.family === 'Stream');
  const analysisActions = ACTIONS.filter((a) => a.family === 'Analyse');

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <GameStyles />

      {/* ---------------------------------------------------------- HEADER -- */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className={`text-2xl ${roleMeta.accent}`}>{roleMeta.icon}</span>
            <div>
              <p className="text-lg font-bold leading-none">{player.pseudo}</p>
              <p className="text-xs text-slate-400">
                {player.role} · {player.age} ans · potentiel x{player.potentialMultiplier}
              </p>
            </div>
          </div>

          <div className={`flex items-center gap-2 rounded-lg border border-slate-700/70 px-2.5 py-1.5 ring-1 ${r.rank.ring}`}>
            <span>{r.rank.icon}</span>
            <div className="leading-none">
              <p className={`text-sm font-bold ${r.rank.color}`}>{r.rank.name}</p>
              <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300 transition-all duration-700"
                  style={{ width: `${Math.round(r.progress * 100)}%` }}
                />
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
              <span className="hidden rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400 sm:inline">
                🏠 chez les parents
              </span>
            )}
            <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">
              Saison {player.age - 13} · {QUARTERS[player.quarter]}
            </span>
            <button
              onClick={() => setModal('shop')}
              className="rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
            >
              Boutique
            </button>
            {player.age >= 22 && (
              <button
                onClick={() => setModal('retire')}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-rose-400/60 hover:text-rose-300"
              >
                Retraite
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-6 lg:grid-cols-[320px_1fr]">
        {/* -------------------------------------------------- COLONNE GAUCHE */}
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Compétences</h3>
            <div className="space-y-4">
              <Gauge label="Mécaniques" value={player.mechanics} tone="from-rose-500 to-orange-400" />
              <Gauge label="Macro" value={player.macro} tone="from-sky-500 to-cyan-400" />
              <Gauge label="Communication" value={player.communication} tone="from-violet-500 to-fuchsia-400" />
            </div>
            <p className="mt-3 text-[11px] text-slate-500">Plafond de compétence : {STAT_CAP}. Les gains fondent à l’approche du mur.</p>
            <div className="mt-4 space-y-4 border-t border-slate-800 pt-4">
              <Gauge label="Énergie" value={player.energy} max={100} tone="from-emerald-500 to-lime-400" suffix="%" />
              <Gauge label="Mental" value={player.mental} max={100} tone="from-amber-500 to-yellow-300" suffix="%" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Setup</h3>
            <div className="space-y-2">
              {SHOP.map((item) => {
                const lvl = player.setup[item.key];
                return (
                  <div key={item.key} className="flex items-center gap-2">
                    <span className={`text-base ${lvl ? '' : 'opacity-30 grayscale'}`}>{item.icon}</span>
                    <span className={`flex-1 text-xs ${lvl ? 'text-slate-200' : 'text-slate-600'}`}>{item.name}</span>
                    <span className="flex gap-1">
                      {[1, 2, 3].map((t) => (
                        <span
                          key={t}
                          className={`h-2 w-4 rounded-sm ${
                            lvl >= t ? 'bg-gradient-to-r from-indigo-400 to-cyan-300' : 'bg-slate-700/60'
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Contrat</h3>
            {player.currentTeam ? (
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-slate-100">{player.currentTeam.name}</p>
                <p className={league.color}>{league.name}</p>
                <p className="text-slate-400">Classement : {player.teamRank}e / 10</p>
                <p className="text-slate-400">
                  Salaire : {player.currentTeam.salary > 0 ? `${money(player.currentTeam.salary)} / mois` : 'aucun (inhouse)'}
                </p>
                <p className="text-slate-400">
                  Bilan saison : {player.seasonWins}V — {player.seasonLosses}D
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                Free agent. {r.index < RANK_INDEX.gold ? 'La LKL est la seule porte ouverte en dessous de l’Or.' : 'L’Open Tour recrute à partir de l’Or.'}
              </p>
            )}
            {player.titles.length > 0 && (
              <div className="mt-4 border-t border-slate-800 pt-3">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">Palmarès</p>
                {player.titles.map((t, i) => (
                  <p key={i} className="text-sm text-amber-300">
                    🏆 {t.name} — {t.team} ({t.age} ans)
                  </p>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* --------------------------------------------------- COLONNE DROITE */}
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-800/30">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Journal de bord</h3>
              <span className="text-xs text-slate-500">{log.length} entrées</span>
            </div>
            <div ref={logRef} className="max-h-[44vh] space-y-2.5 overflow-y-auto px-5 py-4">
              {log.map((entry, i) => (
                <p
                  key={entry.id}
                  className={`${i === 0 ? 'pe-fade-up ' : ''}border-l-[3px] pl-3.5 text-[15px] leading-relaxed sm:text-base ${
                    entry.tone === 'good'
                      ? 'border-emerald-400 text-emerald-200'
                      : entry.tone === 'bad'
                      ? 'border-rose-400 text-rose-200'
                      : entry.tone === 'warn'
                      ? 'border-amber-400 text-amber-200'
                      : entry.tone === 'info'
                      ? 'border-indigo-400 text-indigo-200'
                      : 'border-slate-600 text-slate-200'
                  }`}
                >
                  {entry.text}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              {isQ4 ? 'Intersaison — Q4' : `Trimestre ${QUARTERS[player.quarter]}`}
            </h3>

            {!isQ4 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {player.currentTeam ? (
                  <ActionCard
                    icon="🎮"
                    title="Jouer le Split"
                    desc={`Match officiel en ${league.short}. Stratégie, puis micro-décision in-game.`}
                    tone="rose"
                    onClick={() => openStrategy('split')}
                  />
                ) : (
                  <ActionCard
                    icon="🧭"
                    title="Choisir sa routine"
                    desc="Dix activités de SoloQ, de stream et d’analyse."
                    onClick={() => setModal('routine')}
                  />
                )}
                <ActionCard
                  icon="🛒"
                  title="Boutique Setup"
                  desc="Trois paliers par objet. N’utilise pas le trimestre."
                  tone="emerald"
                  onClick={() => setModal('shop')}
                />
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {!player.bootcampDone && (
                  <ActionCard
                    icon="🏕️"
                    title="Bootcamp d’intersaison"
                    desc="Une activité bonus avant le mercato."
                    onClick={() => setModal('routine')}
                  />
                )}
                <ActionCard
                  icon="✍️"
                  title="Ouvrir le Mercato"
                  desc="Consulter les offres et clore la saison."
                  tone="emerald"
                  onClick={openMercato}
                />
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
        <Modal title="Boutique Setup" subtitle={`Solde : ${money(player.money)}`} onClose={() => setModal(null)}>
          <div className="space-y-4">
            {SHOP.map((item) => {
              const lvl = player.setup[item.key];
              const maxed = lvl >= 3;
              const tier = maxed ? null : item.tiers[lvl];
              const afford = tier && player.money >= tier.price;
              return (
                <div key={item.key} className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{item.icon}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-100">
                        {item.name}
                        <span className="ml-2 text-xs font-normal text-slate-500">{item.effect}</span>
                      </p>
                      <div className="mt-2 space-y-1">
                        {item.tiers.map((t, i) => (
                          <p
                            key={i}
                            className={`text-xs ${
                              lvl > i ? 'text-indigo-300' : lvl === i ? 'text-slate-200' : 'text-slate-600'
                            }`}
                          >
                            <span className="font-semibold">T{i + 1}</span> · {t.label} — {t.desc}
                            {lvl > i && ' ✓'}
                          </p>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      {maxed ? (
                        <span className="rounded-lg bg-indigo-500/20 px-3 py-2 text-xs font-semibold text-indigo-200">
                          Tier 3 max
                        </span>
                      ) : (
                        <button
                          onClick={() => buy(item)}
                          disabled={!afford}
                          className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-500"
                        >
                          T{lvl + 1} · {money(tier.price)}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {modal === 'routine' && (
        <Modal
          title={isQ4 ? 'Bootcamp d’intersaison' : 'Routine du trimestre'}
          subtitle="Une seule activité possible."
          onClose={() => setModal(null)}
          wide
        >
          {[
            ['SoloQ', soloqActions, 'indigo'],
            ['Stream', streamActions, 'rose'],
            ['Analyse', analysisActions, 'amber'],
          ].map(([label, list, tone]) => (
            <div key={label} className="mb-5 last:mb-0">
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-slate-500">{label}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {list.map((a) => (
                  <ActionCard
                    key={a.id}
                    icon={a.icon}
                    title={a.name}
                    desc={a.desc}
                    tone={tone}
                    disabled={a.id === 'coach' && player.money < 600}
                    badge={a.id === 'coach' && player.money < 600 ? 'trop cher' : null}
                    onClick={() => runTraining(a, isQ4)}
                  />
                ))}
              </div>
            </div>
          ))}
        </Modal>
      )}

      {modal === 'strategy' && pending && (
        <Modal
          title={pending.context === 'tournament' && tournament ? `${tournament.name} — ${tournament.stages[tournament.index]}` : 'Avant le match'}
          subtitle="Annoncer la stratégie globale. Le staff adverse lit les habitudes."
        >
          {player.strategyStreak >= 2 && player.lastStrategy && (
            <p className="mb-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
              {player.strategyStreak} match{player.strategyStreak > 1 ? 's' : ''} d’affilée en « {stratLabel(player.lastStrategy)} ». Varier réduit le risque de contre.
            </p>
          )}
          <div className="grid gap-3">
            {STRATEGIES.map((s) => (
              <ActionCard
                key={s.id}
                icon={s.icon}
                title={s.label}
                desc={`${s.hint} Battu par « ${stratLabel(COUNTERED_BY[s.id])} ».`}
                tone={s.id === 'aggro' ? 'rose' : s.id === 'safe' ? 'indigo' : 'emerald'}
                onClick={() => chooseStrategy(s)}
              />
            ))}
          </div>
        </Modal>
      )}

      {modal === 'ingame' && pending?.event && (
        <Modal title={`In-game : ${pending.event.title}`} subtitle={pending.event.desc}>
          <div className="grid gap-3">
            <button
              onClick={() => chooseMicro('risky')}
              className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-4 text-left transition hover:-translate-y-0.5 hover:bg-rose-500/20"
            >
              <p className="text-xs uppercase tracking-widest text-rose-300">Choix risqué · Mécaniques</p>
              <p className="mt-1 font-semibold text-slate-50">{pending.event.risky.label}</p>
              <p className="mt-1 text-sm text-slate-400">
                Réussi : victoire quasi assurée. Raté : défaite et -10 à -30 Mental.
              </p>
            </button>
            <button
              onClick={() => chooseMicro('safe')}
              className="rounded-xl border border-sky-500/50 bg-sky-500/10 p-4 text-left transition hover:-translate-y-0.5 hover:bg-sky-500/20"
            >
              <p className="text-xs uppercase tracking-widest text-sky-300">Choix safe · Macro</p>
              <p className="mt-1 font-semibold text-slate-50">{pending.event.safe.label}</p>
              <p className="mt-1 text-sm text-slate-400">Issue neutre, aucune perte de stats.</p>
            </button>
          </div>
        </Modal>
      )}

      {modal === 'defeat' && (
        <Modal title="Défaite" subtitle="Une décision reste à prendre avant la suite.">
          <div className="grid gap-3">
            <ActionCard
              icon="📼"
              title="VOD Review"
              desc="+1 à +4 Macro, +1 à +3 Méc, -20 à -40 Énergie, -5 à -20 Mental."
              onClick={() => afterDefeat('vod')}
            />
            <ActionCard
              icon="🛏️"
              title="Se Reposer"
              desc="Énergie et Mental remis à 100."
              tone="emerald"
              onClick={() => afterDefeat('rest')}
            />
          </div>
        </Modal>
      )}

      {modal === 'tournament' && tournament && (
        <Modal
          title={tournament.name}
          subtitle={`${player.currentTeam?.name} · ${tournament.stages[tournament.index]}`}
        >
          <div className={`rounded-xl bg-gradient-to-r ${tournament.aura} p-[1px]`}>
            <div className="rounded-[11px] bg-slate-900 p-4">
              <p className="text-xs uppercase tracking-widest text-slate-400">Tour en cours</p>
              <p className="pe-pop mt-1 text-2xl font-black text-slate-50">
                {tournament.stages[tournament.index]}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Tour {tournament.index + 1} sur {tournament.stages.length}. Une défaite met fin au tournoi.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {tournament.stages.map((s, i) => (
              <span
                key={s}
                className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                  i === tournament.index
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                    : i < tournament.index
                    ? 'border-emerald-400/50 text-emerald-300'
                    : 'border-slate-700 text-slate-500'
                }`}
              >
                {i < tournament.index ? '✓ ' : ''}
                {s}
              </span>
            ))}
          </div>

          <button
            onClick={() => {
              setModal(null);
              openStrategy('tournament');
            }}
            className="pe-ring mt-5 w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            Entrer sur scène
          </button>
        </Modal>
      )}

      {modal === 'tournamentEnd' && (
        <Modal title="Fin du tournoi" subtitle={pending?.result} onClose={() => { setModal(null); setPending(null); }}>
          <p className="text-slate-300">
            {pending?.result?.startsWith('Vainqueur')
              ? 'Le trophée part dans la vitrine du club. La suite de la saison continue.'
              : 'Le parcours s’arrête là pour cette édition. La saison reprend son cours.'}
          </p>
          <button
            onClick={() => { setModal(null); setPending(null); }}
            className="mt-5 w-full rounded-xl bg-indigo-500 px-4 py-3 font-semibold text-white transition hover:bg-indigo-400"
          >
            Continuer
          </button>
        </Modal>
      )}

      {modal === 'mercato' && (
        <Modal
          title="Mercato"
          subtitle={`${r.rank.name} · ${followersFmt(player.followers)} followers · ${player.age} ans`}
          wide
        >
          <div className="mb-4 rounded-lg border border-slate-700/70 bg-slate-800/40 px-3 py-2 text-xs text-slate-400">
            Progression hiérarchique stricte : un seul palier de ligue au-dessus du niveau actuel
            {player.currentTeam ? ` (${getLeague(player.currentTeam.leagueId).short})` : ''}. Les rangs commandent l’accès :
            LKL en dessous de l’Or, Open Tour à partir de l’Or, Division 2 en Platine, LFL en Émeraude, LEC et LCS en Diamant, LCK et LPL en Maître.
          </div>
          <div className="space-y-3">
            {offers.length === 0 && (
              <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 text-sm text-slate-400">
                Aucune offre. Le rang, l’âge ou le palier de ligue ne collent pas encore. Une saison de plus en solo.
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
                        {o.isMajor && (
                          <span className="ml-2 rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-violet-300">
                            majeure
                          </span>
                        )}
                        {o.isStepUp && (
                          <span className="ml-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-emerald-300">
                            palier supérieur
                          </span>
                        )}
                        {o.prodigyJump && (
                          <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">
                            talent générationnel
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {l.name} · accès dès {RANKS[l.minRankIndex].name}
                        {l.maxRankIndex !== undefined ? ` et jusqu’à ${RANKS[l.maxRankIndex].name}` : ''} · palier {l.tier}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-emerald-300">{o.baseSalary > 0 ? money(o.baseSalary) : 'Aucun salaire'}</p>
                      <p className="text-xs text-slate-500">{o.baseSalary > 0 ? 'par mois' : 'inhouse, pour le fun'}</p>
                      <button
                        onClick={() => signOffer(o)}
                        className="mt-2 rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
                      >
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
              <button
                onClick={() => stayOrFree('stay')}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500"
              >
                Rester chez {player.currentTeam.name}
              </button>
            )}
            <button
              onClick={() => stayOrFree('free')}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500"
            >
              {player.currentTeam ? 'Quitter et rester libre' : 'Rester free agent'}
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
            <button
              onClick={() => { setModal(null); setScreen('end'); }}
              className="rounded-lg bg-rose-500 px-4 py-2 font-semibold text-white transition hover:bg-rose-400"
            >
              Raccrocher la souris
            </button>
            <button
              onClick={() => setModal(null)}
              className="rounded-lg border border-slate-700 px-4 py-2 text-slate-200 transition hover:border-slate-500"
            >
              Encore une saison
            </button>
          </div>
        </Modal>
      )}

      {/* ------------------------------------------------------------- FX --- */}
      <FxLayer fx={fx} />
      <DeltaLayer deltas={deltas} />
      <RankFlash data={rankFlash} />
      {celebration && (
        <Celebration
          data={celebration}
          onClose={() => setCelebration(null)}
        />
      )}

      {flash && (
        <div className="pe-pop fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-100 shadow-xl">
          {flash}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   COUCHES D'ANIMATION
   ========================================================================== */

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

  if (fx.type === 'micro')
    return (
      <div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm">
        <div
          className={`${fx.ok ? 'pe-pop' : 'pe-shake'} w-80 rounded-2xl border-2 p-6 text-center ${
            fx.ok ? 'border-emerald-400 bg-emerald-500/10' : 'border-rose-500 bg-rose-500/10'
          }`}
        >
          <p className="text-5xl">{fx.ok ? (fx.risky ? '⚡' : '🧠') : '💥'}</p>
          <p className={`mt-3 text-2xl font-black tracking-tight ${fx.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
            {fx.title}
          </p>
          <p className="mt-1 text-sm text-slate-300">{fx.detail}</p>
        </div>
      </div>
    );

  if (fx.type === 'verdict')
    return (
      <div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/90">
        <p
          className={`pe-pop text-6xl font-black tracking-tighter sm:text-8xl ${
            fx.win ? 'text-emerald-300 pe-glow' : 'text-rose-400'
          }`}
        >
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
        <span
          key={`${deltas.id}-${i}`}
          className={`pe-float rounded-full border px-3 py-1 text-sm font-bold shadow-lg ${
            d.value >= 0
              ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
              : 'border-rose-400/60 bg-rose-500/20 text-rose-200'
          }`}
          style={{ animationDelay: `${i * 110}ms` }}
        >
          {d.value >= 0 ? '+' : ''}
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
      <div
        className={`pe-slide-in flex items-center gap-3 rounded-xl border px-5 py-3 shadow-2xl ${
          data.up ? 'border-cyan-400/70 bg-slate-900' : 'border-rose-500/60 bg-slate-900'
        }`}
      >
        <span className="text-3xl">{data.rank.icon}</span>
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">
            {data.up ? 'Nouveau palier' : 'Chute de palier'}
          </p>
          <p className={`text-lg font-black ${data.rank.color}`}>{data.rank.name}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- SACRE SUPRÊME ---- */

function Celebration({ data, onClose }) {
  const { player, tournament, league } = data;
  const confetti = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2.2,
    dur: 2.6 + Math.random() * 2.4,
    size: 6 + Math.random() * 10,
    color: pick(['#fbbf24', '#f472b6', '#38bdf8', '#a3e635', '#c084fc', '#fde047']),
  }));

  return (
    <div className="fixed inset-0 z-[80] overflow-hidden bg-slate-950">
      <div className="absolute inset-0 bg-gradient-to-b from-amber-500/25 via-slate-950 to-slate-950" />
      <div className="pe-spin-slow absolute left-1/2 top-1/2 h-[160vmax] w-[160vmax] -translate-x-1/2 -translate-y-1/2 opacity-[0.09]"
           style={{ background: 'conic-gradient(from 0deg, transparent 0 12deg, #fbbf24 12deg 24deg, transparent 24deg 36deg)' }} />

      {confetti.map((c) => (
        <span
          key={c.id}
          className="absolute top-0 block rounded-sm"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size * 1.6,
            background: c.color,
            animation: `pe-confetti ${c.dur}s linear ${c.delay}s infinite`,
          }}
        />
      ))}

      <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <p className="pe-glow text-[86px] leading-none sm:text-[130px]">🏆</p>
        <p className="pe-fade-up mt-2 text-xs uppercase tracking-[0.5em] text-amber-300" style={{ animationDelay: '150ms' }}>
          {tournament.name} · Grande Finale
        </p>
        <h1
          className="pe-pop mt-3 bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-5xl font-black tracking-tighter text-transparent sm:text-7xl"
          style={{ animationDelay: '250ms' }}
        >
          CHAMPION DU MONDE
        </h1>
        <p className="pe-fade-up mt-4 text-2xl font-bold text-slate-100 sm:text-3xl" style={{ animationDelay: '450ms' }}>
          {player.pseudo} · {player.currentTeam.name}
        </p>
        <p className="pe-fade-up mt-1 text-slate-400" style={{ animationDelay: '550ms' }}>
          {player.role} · {player.age} ans · {league.name}
        </p>

        <div className="pe-fade-up mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" style={{ animationDelay: '700ms' }}>
          {[
            ['Rang', rankOf(player).rank.name],
            ['Followers', followersFmt(player.followers)],
            ['Fortune', money(player.money)],
            ['Titres', player.titles.length],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-amber-400/30 bg-slate-900/70 px-5 py-3">
              <p className="text-[10px] uppercase tracking-widest text-amber-300/80">{k}</p>
              <p className="mt-1 text-lg font-bold text-slate-50">{v}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="pe-fade-up mt-10 rounded-xl bg-amber-400 px-8 py-4 text-lg font-black text-slate-950 shadow-2xl shadow-amber-500/30 transition hover:-translate-y-0.5 hover:bg-amber-300"
          style={{ animationDelay: '850ms' }}
        >
          Lever le trophée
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
          Du Fer au Challenger, de la LKL aux Worlds. Quatorze ans, une chambre, un clavier.
        </p>

        <button
          onClick={onStart}
          className="mt-9 w-full rounded-xl bg-indigo-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-indigo-900/50 transition hover:-translate-y-0.5 hover:bg-indigo-400"
        >
          Lancer une Carrière
        </button>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {[['🛒', 'Boutique'], ['🏆', 'Palmarès'], ['⭐', 'Succès']].map(([icon, label]) => (
            <button
              key={label}
              onClick={() => onTeaser(`${label} : bientôt disponible.`)}
              className="rounded-lg border border-slate-700 bg-slate-800/40 px-3 py-3 text-sm text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
            >
              <span className="mr-1">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        <p className="mt-8 text-xs text-slate-600">
          Rôle et pseudo au choix. Statistiques et potentiel tirés au sort.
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
  const [rolled, setRolled] = useState(false);

  const randomPseudo = () => {
    setPseudo(pick(PSEUDOS));
    setRolled(true);
  };

  return (
    <div className="min-h-screen bg-slate-900 px-5 py-10 text-slate-100">
      <div className="pe-fade-up mx-auto max-w-2xl">
        <button onClick={onBack} className="text-sm text-slate-500 transition hover:text-slate-300">
          ← Retour
        </button>
        <h1 className="mt-4 text-3xl font-black tracking-tight">Créer son joueur</h1>
        <p className="mt-1 text-slate-400">Le pseudo et le rôle sont des choix. Le talent, non.</p>

        {/* Pseudo */}
        <div className="mt-8">
          <label className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Pseudo</label>
          <div className="mt-2 flex gap-2">
            <input
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value.slice(0, 18))}
              placeholder="Ton pseudo en jeu"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-lg font-semibold text-slate-50 outline-none transition placeholder:text-slate-600 focus:border-indigo-400"
            />
            <button
              onClick={randomPseudo}
              title="Tirer un pseudo au hasard"
              className={`rounded-xl border border-slate-700 px-4 text-xl transition hover:border-indigo-400 hover:bg-indigo-500/10 ${rolled ? 'pe-pop' : ''}`}
            >
              🎲
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Laisser vide pour tirer au sort dans les {PSEUDOS.length} pseudos de la base.
          </p>
        </div>

        {/* Rôle */}
        <div className="mt-8">
          <label className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Rôle</label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {ROLE_KEYS.map((key) => {
              const meta = ROLES[key];
              const active = role === key;
              return (
                <button
                  key={key}
                  onClick={() => setRole(key)}
                  className={`rounded-xl border p-4 text-left transition ${
                    active
                      ? 'border-indigo-400 bg-indigo-500/10 ring-1 ring-indigo-400/40'
                      : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'
                  }`}
                >
                  <p className="flex items-center gap-2 font-bold">
                    <span className={`text-lg ${meta.accent}`}>{meta.icon}</span>
                    {key}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-slate-400">{meta.blurb}</p>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Méc {Math.round(meta.mech * 100)}% · Macro {Math.round(meta.macro * 100)}% · Com{' '}
                    {Math.round(meta.com * 100)}%
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-800/30 p-4 text-sm text-slate-400">
          Départ à 14 ans, rang Fer ou Bronze, aucune équipe. Statistiques de base entre 25 et 55, potentiel
          entre x0.8 et x1.8, tirés au sort à la validation.
        </div>

        <button
          onClick={() => onConfirm(pseudo, role)}
          className="mt-6 w-full rounded-xl bg-indigo-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-indigo-900/50 transition hover:-translate-y-0.5 hover:bg-indigo-400"
        >
          Commencer la carrière
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   ÉCRAN DE FIN
   ========================================================================== */

function EndScreen({ player, onRestart, log }) {
  const r = rankOf(player);
  return (
    <div className="min-h-screen bg-slate-900 px-6 py-16 text-slate-100">
      <div className="pe-fade-up mx-auto max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.4em] text-indigo-300">Fin de carrière</p>
        <h1 className="mt-2 text-4xl font-black">{player.pseudo}</h1>
        <p className="mt-1 text-slate-400">
          {player.role} · retraite à {player.age} ans
        </p>

        <div className="mt-8">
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
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
              <p className="text-[10px] uppercase tracking-widest text-slate-500">{label}</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-slate-50">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-800/30 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Palmarès</h2>
          {player.titles.length ? (
            player.titles.map((t, i) => (
              <p key={i} className="mt-2 text-amber-300">
                🏆 {t.name} — {t.team} ({t.league}, {t.age} ans)
              </p>
            ))
          ) : (
            <p className="mt-2 text-slate-400">Aucun trophée. La scène retiendra autre chose.</p>
          )}
          {player.history.length > 0 && (
            <div className="mt-4 border-t border-slate-800 pt-3">
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Parcours internationaux</p>
              {player.history.slice(-8).map((h, i) => (
                <p key={i} className="text-sm text-slate-400">
                  {h}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 max-h-64 overflow-y-auto rounded-xl border border-slate-800 bg-slate-800/20 p-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Derniers moments</h2>
          {log.slice(0, 12).map((e) => (
            <p key={e.id} className="border-l-2 border-slate-700 pl-3 text-sm text-slate-400">
              {e.text}
            </p>
          ))}
        </div>

        <button
          onClick={onRestart}
          className="mt-8 w-full rounded-xl bg-indigo-500 px-6 py-4 font-bold text-white transition hover:bg-indigo-400"
        >
          Nouvelle carrière
        </button>
      </div>
    </div>
  );
}
