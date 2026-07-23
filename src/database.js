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
    minAge: 14,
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
    minAge: 16,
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
    minAge: 16,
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