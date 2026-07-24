import React, { useState } from 'react';
import { NATIONS, getNation, ROLES, ROLE_KEYS } from '../database';

// Petits utilitaires nécessaires pour la création
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const randF = (a, b) => Math.random() * (b - a) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const potentialStars = (hidden) => hidden >= 1.6 ? 5 : hidden >= 1.42 ? 4 : hidden >= 1.2 ? 3 : hidden >= 1.0 ? 2 : 1;

// Quelques pseudos par défaut si le joueur clique sur le dé (tu peux allonger la liste)
const PSEUDOS = ['Faker', 'ShowMaker', 'Chovy', 'Caps', 'Rookie', 'Scout', 'Knight', 'Bdd'];

export default function CreationPerso({ onBack, onStart }) {
  const [pseudo, setPseudo] = useState('');
  const [role, setRole] = useState('Mid');
  const [nationId, setNationId] = useState('fr');
  const [rolled, setRolled] = useState(false);

  const randomPseudo = () => {
    setPseudo(pick(PSEUDOS));
    setRolled(true);
  };

  const handleConfirm = () => {
    const s = ROLES[role].start;
    const hidden = Number(randF(0.8, 1.8).toFixed(2));
    
    // CRÉATION DU JOUEUR AVEC LES NOUVELLES SOUS-STATISTIQUES
    const newPlayer = {
      pseudo: pseudo.trim() || pick(PSEUDOS),
      role,
      nation: nationId,
      hiddenPotential: hidden,
      stars: potentialStars(hidden),
      
      // Les fameuses sous-catégories d'entraînement
      subStats: {
        reaction: rand(s.mechanics[0], s.mechanics[1]),
        precision: rand(s.mechanics[0], s.mechanics[1]),
        mapAwareness: rand(s.macro[0], s.macro[1]),
        decision: rand(s.macro[0], s.macro[1]),
        shotcalling: rand(s.communication[0], s.communication[1]),
        teamSpirit: rand(s.communication[0], s.communication[1]),
      },

      // Variables de base conservées
      money: 0,
      energy: 100,
      mental: 100,
      followers: 0,
      age: 14,
      year: 2026,
      season: 1,
      quarter: 0,
      slots: 3,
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

    onStart(newPlayer);
  };

  const nation = getNation(nationId);
  const meta = ROLES[role];

  return (
    <div className="min-h-screen bg-slate-900 px-5 py-10 text-slate-100">
      <div className="pe-fade-up mx-auto max-w-2xl">
        {onBack && (
          <button onClick={onBack} className="text-sm text-slate-500 transition hover:text-slate-300">
            ← Retour
          </button>
        )}
        <h1 className="mt-4 text-3xl font-black tracking-tight">Créer son joueur</h1>
        <p className="mt-1 text-slate-400">Le pseudo, le rôle et la nationalité sont des choix. Le talent, non.</p>

        {/* ================= PSEUDO ================= */}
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
        </div>

        {/* ================= NATIONALITÉ ================= */}
        <div className="mt-8">
          <label className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Nationalité</label>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {NATIONS.map((n) => (
              <button 
                key={n.id} 
                onClick={() => setNationId(n.id)}
                className={`rounded-xl border p-3 text-center transition ${
                  nationId === n.id ? 'border-indigo-400 bg-indigo-500/10 ring-1 ring-indigo-400/40' : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'
                }`}
              >
                <p className="text-2xl">{n.flag}</p>
                <p className="mt-1 text-[11px] leading-tight text-slate-300">{n.name}</p>
              </button>
            ))}
          </div>
          <p className="mt-2 rounded-xl border border-slate-800 bg-slate-800/30 p-3 text-sm text-slate-400">
            {nation.blurb}
            {nation.id === 'kr'
              ? ' Les académies coréennes te sont ouvertes.'
              : nation.id === 'cn'
              ? ' La LDL puis la LPL : le chemin le plus exigeant.'
              : ' Pour rejoindre la LCK ou la LPL, il faudra être un crack absolu : Challenger, potentiel maximum et un palmarès.'}
          </p>
        </div>

        {/* ================= RÔLE ================= */}
        <div className="mt-8">
          <label className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Rôle</label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {ROLE_KEYS.map((key) => {
              const m = ROLES[key];
              const active = role === key;
              return (
                <button 
                  key={key} 
                  onClick={() => setRole(key)}
                  className={`rounded-xl border p-4 text-left transition ${
                    active ? 'border-indigo-400 bg-indigo-500/10 ring-1 ring-indigo-400/40' : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'
                  }`}
                >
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

        <button 
          onClick={handleConfirm}
          className="mt-6 w-full rounded-xl bg-indigo-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-indigo-900/50 transition hover:-translate-y-0.5 hover:bg-indigo-400"
        >
          Commencer la carrière
        </button>
      </div>
    </div>
  );
}