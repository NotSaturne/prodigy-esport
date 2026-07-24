// ==========================================
// 1. BASE DE DONNÉES DES PSEUDOS (100% Inventés / SoloQ)
// ==========================================
export const PSEUDOS = [
  // vite fait
  "Marme", "Sleipnir", "Nuage", "Saturne", "Hayate", "Ezo", "Fafa", "EtoSpark", 
  "Yank", "Creeps", "Drol", "Ours", "c0stum", "Koro", "Arde", "Mbappe", "Mazel", 
  "Mazv", "Forgive", "Rep", "Rxai", "Ryuu", "Wysboo", "Nexus",

  // Nom de merde de soloq
  "YasuoOrFeed", "JglDiff", "1v9Machine", "MuteAll", "FF15_Pls", "GigaSmurf", 
  "OTP_Shaco", "BaguetteCarry", "L9_Enjoyer", "IronStuck", "NoGankNoWin", 
  "PingSpammer", "ToxicBoy", "AFK_Farming", "Main_Yuumi", "FirstBloodKing", 
  "GankMePls", "ChallengerSmurf", "TiltMaster", "BronzeToChall", "GarenInBush",
  "MidOrFeed", "TopDiff", "SuppGap", "I_Miss_Her", "Katarina_God", "Zed_Main", 
  "BoostedAnimal", "ReportMyTeam", "GgGoNext", "We_Scale", "WhereIsMyJungle", 
  "KeyboardSmasher", "LagSpike", "Ping200", "UnkillableDemon", "DodgePls",
  "SmurfQueue", "EloTerrorist", "RightClickToWin", "AutoSpacing", "MacroGod",

  // Nom de merde
  "BaguetteDuFromage", "FriteSauceKebab", "LePiment", "CroissantMagique", 
  "Jean_Michel_Troll", "ChomeurProfessionnel", "RSA_Enjoyer", "ChefLurker",
  "PasDeClavier", "SourisEcoPlus", "WifiDuMacdo", "JeJoueAvecLesPieds",
  "GigaChad", "SigmaGrindset", "TacosDeuxViandes", "ZinzinDeLEspace",

  // Nom de merde en mode anime de con
  "ShadowMonarch", "DemonLord", "Kirito", "GokuSmurf", "DarkSasuke", 
  "UchihaSurvivor", "BleachFan", "TokyoGhoul", "ReaperOfSouls", "BloodThirst",
  "FallenAngel", "NoLifeKing", "AbyssalWalker", "VoidBorn", "Nightfall",
  "CrimsonBlade", "Shinobi", "Ronin", "SamuraiX", "Kage", "Akatsuki",

  // Nom mde emmrde de joueurs
  "Vortexa", "Kaelthas", "Xypher", "Zendro", "Krypton", "Astro", "Zyro", 
  "Maelstrom", "Syndicate", "Vanguard", "Oblivion", "Paradox", "DoomBringer",
  "Zephyr", "Rift", "Nova", "Echo", "Neon", "Pulse", "Quantum", "Aero", "Cipher", 
  "Glitch", "Krypt", "Lumina", "Onyx", "Pixl", "Qubit", "Stratos", "Tachyon", "Vortex", 
  "Wraith", "Xenon", "Zenith", "Aegis", "Bane", "Comet", "Drift", "Flux", "Grip", 
  "Holo", "Ion", "Jolt", "Kite", "Locus", "Mute", "Null", "Orbit", "Pact", "Quark", 
  "Rune", "Surge", "Tide", "Vibe", "Warp", "Zest", "Aura", "Bolt", "Clash", "Dawn", 
  "Edge", "Flare", "Gale", "Haze", "Iris", "Jinx", "Kael", "Lynx", "Mist", "Omen", 
  "Peak", "Quill", "Roar", "Spike", "Thorn", "Umbra", "Vail", "Wake", "Xray", 
  "Yarn", "Zion", "Kuroko", "Shinrai", "Valkyrie", "Chronos", "Eclipse", "Phant0m", 
  "Sly", "Venom", "Kraken", "Abyss"
];

// ==========================================
// 1.1 TWITTOS KC
// ==========================================
export const TWITTOS_KC = [
  "Yazgaa",
  "3IR",
  "Evudro",
  "Maurice Evrard",
  "KC Sleipnir",
  "Eto Stark"
];

// ==========================================
// 1.2 PRESSE
// ==========================================
export const PRESSE = [
  "RFT",
  "Sheep Esports"
];

// ==========================================
// 2. RANGS LEAGUE OF LEGENDS (paliers de points cachés)
// ==========================================
// Le joueur ne voit jamais ses points : uniquement son rang et sa progression.
export const RANKS = [
  { id: 'iron',        name: 'Fer',          min: 0,    color: 'text-stone-400',  ring: 'ring-stone-500/40',  icon: '🪨' },
  { id: 'bronze',      name: 'Bronze',       min: 1100, color: 'text-amber-600',  ring: 'ring-amber-700/40',  icon: '🥉' },
  { id: 'silver',      name: 'Argent',       min: 1450, color: 'text-slate-300',  ring: 'ring-slate-400/40',  icon: '🥈' },
  { id: 'gold',        name: 'Or',           min: 1800, color: 'text-yellow-400', ring: 'ring-yellow-500/40', icon: '🥇' },
  { id: 'platinum',    name: 'Platine',      min: 2100, color: 'text-teal-300',   ring: 'ring-teal-400/40',   icon: '💧' },
  { id: 'emerald',     name: 'Émeraude',     min: 2350, color: 'text-emerald-400',ring: 'ring-emerald-400/40',icon: '🌿' },
  { id: 'diamond',     name: 'Diamant',      min: 2600, color: 'text-sky-300',    ring: 'ring-sky-400/40',    icon: '💎' },
  { id: 'master',      name: 'Maître',       min: 2850, color: 'text-purple-300', ring: 'ring-purple-400/50', icon: '🔮' },
  { id: 'grandmaster', name: 'Grand-Maître', min: 3050, color: 'text-rose-300',   ring: 'ring-rose-400/50',   icon: '🔥' },
  { id: 'challenger',  name: 'Challenger',   min: 3250, color: 'text-cyan-200',   ring: 'ring-cyan-300/60',   icon: '👑' },
];

// Indices utiles pour les conditions d'accès aux ligues
export const RANK_INDEX = RANKS.reduce((acc, r, i) => ({ ...acc, [r.id]: i }), {});

/**
 * Convertit des points cachés en rang.
 * @returns {{ rank, index, next, progress }} progress = 0..1 vers le rang suivant
 */
export const getRankFromPoints = (points) => {
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) if (points >= RANKS[i].min) index = i;
  const rank = RANKS[index];
  const next = RANKS[index + 1] || null;
  const progress = next
    ? Math.max(0, Math.min(1, (points - rank.min) / (next.min - rank.min)))
    : 1;
  return { rank, index, next, progress };
};

// ==========================================
// 3. BASE DE DONNÉES DES LIGUES ET ÉQUIPES
// ==========================================
// tier         : position dans la hiérarchie (progression stricte, +1 palier max)
// minRankIndex : rang minimum exigé par les recruteurs
// maxRankIndex : rang au-delà duquel la ligue ne recrute plus (LKL uniquement)
// baseLevel    : niveau moyen des joueurs de la ligue (difficulté adaptative)
export const LEAGUES = [
  {
    id: 'lkl',
    name: 'Ligue Kamikaze (LKL)',
    short: 'LKL',
    tier: 0,
    minAge: 15,
    minRankIndex: RANK_INDEX.iron,
    maxRankIndex: RANK_INDEX.silver, // strictly below Gold
    baseLevel: 42,
    baseSalaryRange: [0, 0],   // zero money, ever
    noMoney: true,
    isMajor: false,
    color: 'text-pink-400',
    teams: ['Chicken Spot', 'Meta Edit', 'Sinj', 'YSL', 'Bluelock', 'Sky', 'K2S', 'ScuttleGap', "Griffin"]
  },
  {
    id: 'open',
    name: 'Open Tour',
    short: 'OPEN',
    tier: 1,
    minAge: 15,
    minRankIndex: RANK_INDEX.gold,
    baseLevel: 58,
    baseSalaryRange: [0, 350],
    isMajor: false,
    color: 'text-lime-300',
    teams: ['Scald Esport', 'Neptunia', 'Antic Esports', 'Colors Esport', 'Nexxus Esports', 'Le Zoo Esport', 'Klanik Esports', 'MetaEdit Pitchounes']
  },
  {
    id: 'div2',
    name: 'Division 2',
    short: 'D2',
    tier: 2,
    minAge: 16,
    minRankIndex: RANK_INDEX.platinum,
    baseLevel: 71,
    baseSalaryRange: [250, 1500],
    isMajor: false,
    color: 'text-slate-300',
    teams: ['KC Blue Stars', 'Project Conquerors', 'Lille Esport', 'Caldya Esport', 'Galions Sharks', 'Lausanne Esports ', 'Zephyr Esports', 'Crystal Rose']
  },
  {
    id: 'lfl',
    name: 'Ligue Française (LFL)',
    short: 'LFL',
    tier: 3,
    minAge: 16,
    minRankIndex: RANK_INDEX.emerald,
    baseLevel: 84,
    baseSalaryRange: [1500, 5000],
    isMajor: false,
    color: 'text-sky-300',
    teams: ['Karmine Corp Blue', 'Solary', 'Galions', 'Vitality.Bee', 'TLN Pirates', 'Esprit Shonen', 'Ici Japon Corp', 'Zyb', 'Joblife', 'Skillcamp']
  },
  {
    id: 'prime',
    name: 'Prime League (Allemagne)',
    short: 'PRIME',
    tier: 3,
    minAge: 16,
    minRankIndex: RANK_INDEX.emerald,
    baseLevel: 83,
    baseSalaryRange: [1500, 4800],
    isMajor: false,
    color: 'text-yellow-500',
    teams: ['Eintracht Spandau', 'BIG', 'SK Gaming Prime', 'Unicorns of Love Sexy Edition', 'Schalke 04', 'MOUZ', 'EWE Baskets', 'Austrian Force']
  },
  {
    id: 'les',
    name: 'Liga Española de Superliga (LES)',
    short: 'LES',
    tier: 3,
    minAge: 16,
    minRankIndex: RANK_INDEX.emerald,
    baseLevel: 83,
    baseSalaryRange: [1400, 4800],
    isMajor: false,
    color: 'text-red-400',
    teams: ['Los Heretics', 'Ramboot Club', 'Barça eSports', 'Movistar KOI Academy', 'UCAM Esports', 'GIANTX Academy', 'Guasones', 'ZETA']
  },
  {
    id: 'nlc',
    name: 'Northern League Championship (NLC)',
    short: 'NLC',
    tier: 3,
    minAge: 16,
    minRankIndex: RANK_INDEX.emerald,
    baseLevel: 81,
    baseSalaryRange: [1200, 4200],
    isMajor: false,
    color: 'text-blue-400',
    teams: ['Nord Esports', 'Verdant', 'NORD Esports', 'Lundqvist Lightnings', 'DMG Esports', 'Rich Gang', 'Ruddy Esports', 'KAOS Esports']
  },
  {
    id: 'tcl',
    name: 'Türkiye Championship League (TCL)',
    short: 'TCL',
    tier: 3,
    minAge: 16,
    minRankIndex: RANK_INDEX.emerald,
    baseLevel: 82,
    baseSalaryRange: [1200, 4500],
    isMajor: false,
    color: 'text-red-500',
    teams: ['Futbolist', 'Papara SuperMassive', 'Dark Passage', 'Besiktas Esports', 'MISA Esports', 'Galatasaray Esports', 'BoostGate Esports', 'S2G Esports']
  },
  {
    id: 'al',
    name: 'Arabian League (AL)',
    short: 'AL',
    tier: 3,
    minAge: 16,
    minRankIndex: RANK_INDEX.emerald,
    baseLevel: 82,
    baseSalaryRange: [1500, 5500],
    isMajor: false,
    color: 'text-emerald-300',
    teams: ['Geekay Esports', 'Twisted Minds', 'Nigma Galaxy', 'Anubis Gaming', 'RA\'AD', 'One More Time', 'ZOWIE', 'Fox Gaming']
  },
  {
    id: 'nacl',
    name: 'North American Challengers League (NACL)',
    short: 'NACL',
    tier: 3,
    minAge: 16,
    minRankIndex: RANK_INDEX.emerald,
    baseLevel: 86,
    baseSalaryRange: [1500, 6000],
    isMajor: false,
    color: 'text-indigo-400',
    teams: [
      'Disguised',
      'FlyQuest NZT',
      'Team Liquid Academy',
      'Shopify Rebellion Gold',
      'Dragonsteel',
      'Cincinnati Fear',
      'Supernova',
      'Maryville University'
    ]
  },
  {
    id: 'lck_al',
    name: 'LCK Academy League (LCK AS)',
    short: 'LCK AS',
    tier: 3,
    minAge: 15,
    minRankIndex: RANK_INDEX.emerald,
    baseLevel: 88,
    baseSalaryRange: [800, 3000],
    isMajor: false,
    color: 'text-sky-400',
    teams: [
      'T1 Academy Rookies',
      'Gen.G Scholars',
      'Dplus Academy',
      'Hanwha Life Academy',
      'KT Rolster Academy',
      'DRX Academy',
      'BNK FearX Academy',
      'Nongshim Academy',
      'BRION Academy',
      'KDF Academy'
    ]
  },
  {
    id: 'ldl',
    name: 'LoL Development League (LDL)',
    short: 'LDL',
    tier: 4,
    minAge: 15,
    minRankIndex: RANK_INDEX.diamond,
    baseLevel: 97,
    baseSalaryRange: [3500, 14000],
    isMajor: false,
    color: 'text-rose-400',
    teams: [
      'IG.Young',
      'EDG.Youth',
      'FPX.Blaze',
      'TES.Challengers',
      'WBG.Youth',
      'BLG.Junior',
      'JDG.Academy',
      'LNG.Academy',
      'AL.Young',
      'MAX',
      'MeiJia Esports'
    ]
  },
  {
    id: 'lck_cl',
    name: 'LCK Challengers League (LCK CL)',
    short: 'LCK CL',
    tier: 4,
    minAge: 15,
    minRankIndex: RANK_INDEX.diamond,
    baseLevel: 96,
    baseSalaryRange: [3000, 12000],
    isMajor: false,
    color: 'text-cyan-400',
    teams: [
      'T1 Esports Academy',
      'Gen.G Global Academy',
      'Dplus KIA Challengers',
      'Hanwha Life Esports Challengers',
      'KT Rolster Challengers',
      'DRX Challengers',
      'BNK FearX Youth',
      'Nongshim RedForce Academy',
      'OKSavingsBank BRION Youth',
      'KDF Academy'
    ]
  },
  {
    id: 'lcp',
    name: 'LCP (Pacifique)',
    short: 'LCP',
    tier: 4,
    minAge: 17,
    minRankIndex: RANK_INDEX.diamond,
    baseLevel: 98,
    baseSalaryRange: [6000, 22000],
    isMajor: true,
    color: 'text-teal-300',
    teams: [
      'Secret Whales',
      'Deep Cross Gaming',
      'GAM Esports',
      'MVK Esports',
      'CTBC Flying Oyster',
      'SoftBank HAWKS gaming',
      'Ground Zero Gaming',
      'DetonatioN FocusMe'
    ]
  },
  {
    id: 'lcs',
    name: 'LCS (Amérique du Nord)',
    short: 'LCS',
    tier: 4,
    minAge: 17,
    minRankIndex: RANK_INDEX.diamond,
    baseLevel: 99,
    baseSalaryRange: [10000, 35000],
    isMajor: true,
    color: 'text-indigo-300',
    teams: ['Cloud9', 'Team Liquid', 'FlyQuest', 'Dignitas', 'Shopify Rebellion', 'Sentinels', 'LYON', 'Disguised']
  },
  {
    id: 'lec',
    name: 'LEC (Europe)',
    short: 'LEC',
    tier: 4,
    minAge: 17,
    minRankIndex: RANK_INDEX.diamond,
    baseLevel: 104,
    baseSalaryRange: [5000, 25000],
    isMajor: true,
    color: 'text-violet-300',
    teams: ['G2 Esports', 'Fnatic', 'Karmine Corp', 'Team Vitality', 'MAD Lions KOI', 'NAVI', 'Team Heretics', 'SK Gaming', 'GiantX', 'Shifters']
  },
  {
    id: 'lck',
    name: 'LCK (Corée du Sud)',
    short: 'LCK',
    tier: 5,
    minAge: 17,
    minRankIndex: RANK_INDEX.master,
    baseLevel: 116,
    baseSalaryRange: [15000, 50000],
    isMajor: true,
    color: 'text-cyan-300',
    teams: ['T1', 'Gen.G', 'Dplus KIA', 'Hanwha Life', 'KT Rolster', 'DRX', 'FearX', 'SOOPers', 'Nongshim RedForce', 'OKSavingsBank BRION']
  },
  {
    id: 'lpl',
    name: 'LPL (Chine)',
    short: 'LPL',
    tier: 5,
    minAge: 17,
    minRankIndex: RANK_INDEX.master,
    baseLevel: 120,
    baseSalaryRange: [20000, 80000],
    isMajor: true,
    color: 'text-rose-300',
    teams: ['JD Gaming', 'Bilibili Gaming', 'Top Esports', 'Weibo Gaming', 'LNG Esports', 'EDward Gaming', 'Anyone\'s Legends', 'FunPlus Phoenix', 'Ninjas in Pyjamas', 'Invictus Gaming', "Team WE"]
  }
];

export const getLeague = (id) => LEAGUES.find((l) => l.id === id) || LEAGUES[0];

// ==========================================
// 4. TOURNOIS OFFICIELS
// ==========================================
// quarter : trimestre de déclenchement (0 = Q1, 1 = Q2, 2 = Q3)
// Un seul tournoi peut se déclencher par trimestre.
export const TOURNAMENTS = [
  {
    id: 'firstStand',
    name: 'First Stand',
    quarter: 0,
    majorOnly: true,
    maxRank: 2, // il faut finir 1er ou 2e de sa ligue
    stages: ['Demi-finale', 'Finale'],
    prizeRange: [8000, 45000],
    aura: 'from-sky-500 to-indigo-500',
  },
  {
    id: 'msi',
    name: 'MSI',
    quarter: 1,
    majorOnly: true,
    maxRank: 3,
    stages: ['Quart de finale', 'Demi-finale', 'Finale'],
    prizeRange: [15000, 80000],
    aura: 'from-amber-500 to-orange-500',
  },
  {
    id: 'worlds',
    name: 'Worlds',
    quarter: 2,
    majorOnly: true,
    maxRank: 3,
    stages: ['Phase de Groupes', 'Quart de finale', 'Demi-finale', 'Finale'],
    prizeRange: [25000, 140000],
    aura: 'from-yellow-400 to-amber-600',
    supreme: true, // sacre suprême : écran de célébration dédié
  },
  {
    id: 'playoffs',
    name: 'Playoffs régionaux',
    quarter: 2,
    majorOnly: false, // circuits amateurs et ligues nationales
    maxRank: 4,
    stages: ['Demi-finale', 'Finale'],
    prizeRange: [500, 9000],
    aura: 'from-emerald-500 to-teal-500',
  },
];

/**
 * Tournoi déclenché à la fin d'un trimestre, ou null.
 */
export const getTournamentFor = (quarterIndex, league, teamRank) => {
  if (!league) return null;
  return (
    TOURNAMENTS.find(
      (t) =>
        t.quarter === quarterIndex &&
        t.majorOnly === !!league.isMajor &&
        teamRank <= t.maxRank
    ) || null
  );
};

// ==========================================
// 5. GÉNÉRATION DU MERCATO
// ==========================================
/**
 * Offres disponibles, avec progression hiérarchique stricte.
 * @param {number} playerAge
 * @param {number} playerPoints    points cachés de classement
 * @param {number} playerFollowers
 * @param {object} options { rankIndex, currentLeagueId, lastLeagueTier, potentialMultiplier }
 */
export const getAvailableOffers = (playerAge, playerPoints, playerFollowers, options = {}) => {
  const {
    rankIndex = getRankFromPoints(playerPoints).index,
    currentLeagueId = null,
    lastLeagueTier = -1,
    potentialMultiplier = 1,
  } = options;

  const currentTier = currentLeagueId ? getLeague(currentLeagueId).tier : lastLeagueTier;

  // Progression stricte : un seul palier au-dessus. Exception très rare pour un
  // potentiel générationnel déjà installé dans l'élite du classement.
  const prodigyJump =
    potentialMultiplier >= 1.6 && rankIndex >= RANK_INDEX.diamond && Math.random() < 0.06;
  const maxTier = currentTier + (prodigyJump ? 2 : 1);
  const minTier = Math.max(0, currentTier - 1);

  const offers = [];

  LEAGUES.forEach((league) => {
    if (playerAge < league.minAge) return;
    if (rankIndex < league.minRankIndex) return;
    if (league.maxRankIndex !== undefined && rankIndex > league.maxRankIndex) return;
    if (league.tier > maxTier || league.tier < minTier) return;

    const shuffledTeams = [...league.teams].sort(() => 0.5 - Math.random());
    const numberOfOffers = Math.floor(Math.random() * 2) + 1;

    for (let i = 0; i < numberOfOffers; i++) {
      const teamName = shuffledTeams[i];
      if (!teamName) break;

      const [baseMin, baseMax] = league.baseSalaryRange;
      let salary = Math.floor(Math.random() * (baseMax - baseMin + 1)) + baseMin;

      if (playerFollowers > 10000) salary += 500;
      if (playerFollowers > 100000) salary += 2000;
      if (playerFollowers > 500000) salary += 10000;
      if (league.noMoney) salary = 0; // la LKL ne paie rien, jamais

      offers.push({
        id: `${league.id}-${i}-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
        leagueId: league.id,
        leagueName: league.name,
        leagueShort: league.short,
        leagueTier: league.tier,
        name: teamName,
        baseSalary: salary,
        isMajor: league.isMajor,
        isStepUp: league.tier > currentTier,
        prodigyJump: prodigyJump && league.tier === currentTier + 2,
      });
    }
  });

  return offers.sort((a, b) => b.leagueTier - a.leagueTier || b.baseSalary - a.baseSalary);
};
/* ============================================================================
   DATA STATIQUES — PRODIGY E-SPORT
   ========================================================================== */

/* -------------------------------------------------------------- CONSTANTES */

export const STAT_CAP = 100;
export const START_YEAR = 2026;
export const SLOTS_PER_QUARTER = 3;   // créneaux d’activité par trimestre
export const MAX_AGE = 40;
export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
export const BOOTCAMP_PRICE = 5000;

/* ------------------------------------------------------------ NATIONALITÉS */

export const NATIONS = [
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

export const getNation = (id) => NATIONS.find((n) => n.id === id) || NATIONS[0];

/* Région d’appartenance de chaque ligue */
export const LEAGUE_REGION = {
  lkl: 'EU', open: 'EU', div2: 'EU', lfl: 'EU', prime: 'EU', les: 'EU', nlc: 'EU',
  tcl: 'EU', lec: 'EU', al: 'MENA', nacl: 'NA', lcs: 'NA',
  lck_al: 'KR', lck_cl: 'KR', lck: 'KR', ldl: 'CN', lpl: 'CN',
};

/* Ligue « maison » d’une nationalité : accès naturel */
export const NATION_HOME_LEAGUES = {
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

export const ACADEMY_LEAGUES = ['lck_al', 'lck_cl', 'ldl', 'nacl'];
export const KOREAN_ACADEMIES = ['lck_al', 'lck_cl'];
export const SMALL_LEAGUES = ['lkl', 'open', 'div2'];

/* -------------------------------------------------------------------- RÔLES */

export const ROLES = {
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
export const ROLE_KEYS = Object.keys(ROLES);

/* ---------------------------------------------------------------- SHOP ---- */

export const SHOP = [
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

export const LIFESTYLE = [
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

/* -------------------------------------------------------------- ACTIONS --- */

export const ACTIONS = [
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

export const LIFE_EVENTS = [
  { id: 'plat_maman', when: (p) => p.age < 18 },
  { id: 'chez_parents', when: (p) => p.age < 18 },
  { id: 'couvre_feu', when: (p) => p.age < 18 },
  { id: 'conseil_classe', when: (p) => p.age < 18 },
  { id: 'sieste' },
  { id: 'serveurs_down' },
  { id: 'nuit_correcte', when: (p) => p.age >= 18 },
  { id: 'message_fan' },
  { id: 'patch' },
  { id: 'clavier_mort', need: 250, big: true, title: 'Clavier mort en pleine ranked', icon: '⌨️' },
  { id: 'ventirad', need: 400, big: true, title: 'Ventirad hors service', icon: '💨' },
  { id: 'loyer', need: 900, when: (p) => p.age >= 18, big: true, title: 'Loyer du trimestre', icon: '🏠' },
  { id: 'pc_hs', need: 1200, big: true, title: 'Alimentation grillée', icon: '⚡' },
  { id: 'impots', need: 2500, when: (p) => p.age >= 18, big: true, title: 'Régularisation fiscale', icon: '🧾' },
  { id: 'skin_promo', need: 150 },
  { id: 'anniv_pote', need: 180 },
  { id: 'fibre_gaming', need: 200 },
];

/* ------------------------------------------------- ÉVÉNEMENTS GAMING HOUSE */

export const HOUSE_EVENTS = [
  { text: 'Soirée bowling imposée par le manager : tout le monde rigole, même le coach.', alchemy: [6, 14], tone: 'good' },
  { text: 'Personne ne fait la vaisselle en gaming house. Le vocal devient sec.', alchemy: [-14, -6], tone: 'warn' },
  { text: 'Session de review collective : les rôles se comprennent enfin.', alchemy: [5, 12], tone: 'good' },
  { text: 'Le mid et le jungler s’engueulent sur les timings de gank.', alchemy: [-16, -7], tone: 'bad' },
  { text: 'Le staff impose des horaires de sommeil : râleries, mais efficacité.', alchemy: [3, 9], tone: 'warn' },
  { text: 'Un joueur poste une story qui vise clairement l’équipe.', alchemy: [-18, -8], tone: 'bad' },
  { text: 'Scrim parfait contre l’équipe leader : la confiance monte d’un cran.', alchemy: [8, 16], tone: 'good' },
];

export const RIVAL_LINES = [
  'dit en conférence que ton laning est « surcoté par les clips ».',
  'te qualifie de « joueur de highlight, pas de série ».',
  'poste un tweet : « certains devraient rester en académie ».',
  'refuse de te serrer la main après le scrim.',
  'te tag dans un clip où tu te fais solo-kill.',
  'annonce qu’il va « te renvoyer en Div 2 » cette saison.',
];

/* ---------------------------------------------------- MICRO-DÉCISIONS RÔLE */

export const ROLE_EVENTS = {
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

export const PLANS = [
  { id: 'aggro',   label: 'Étouffer la lane',     icon: '⚔️', hint: 'Porté par les Mécaniques. Forte variance.',           weights: { mech: 1.35, macro: 0.50, com: 0.45 } },
  { id: 'safe',    label: 'Jouer propre',         icon: '🧱', hint: 'Porté par la Macro. Très peu de variance.',           weights: { mech: 0.55, macro: 1.35, com: 0.60 } },
  { id: 'team',    label: 'Jouer pour l’équipe',  icon: '🤝', hint: 'Portée par la Communication. Récompense le groupe.',  weights: { mech: 0.50, macro: 0.70, com: 1.30 } },
  { id: 'scaling', label: 'Scaling late game',    icon: '⏳', hint: 'Macro et Com. Redoutable si l’équipe tient le début.', weights: { mech: 0.60, macro: 1.10, com: 1.00 } },
  { id: 'tempo',   label: 'Tempo et objectifs',   icon: '🐉', hint: 'Équilibré, joue la carte des neutres.',                weights: { mech: 0.90, macro: 1.05, com: 0.85 } },
];

export const COUNTERED_BY = { aggro: 'safe', safe: 'team', team: 'tempo', tempo: 'scaling', scaling: 'aggro' };

/* ------------------------------------------------- NIVEAUX DES ÉQUIPES --- */

export const TEAM_TIERS = {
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