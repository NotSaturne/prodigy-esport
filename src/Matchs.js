import React, { useState, useEffect } from 'react';
import { PLANS, ROLE_EVENTS, COUNTERED_BY } from '../database';

// Utilitaires
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const randF = (a, b) => Math.random() * (b - a) + a;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default function Matchs({ player, updatePlayer, onClose }) {
  // Machine d'état du match : 'plan' -> 'event' -> 'result'
  const [phase, setPhase] = useState('plan');
  
  const [opponent, setOpponent] = useState('Équipe Adverse');
  const [chance, setChance] = useState(0.5); // Probabilité de victoire calculée
  const [currentEvent, setCurrentEvent] = useState(null);
  const [fx, setFx] = useState(null);
  const [matchResult, setMatchResult] = useState(null);

  // Initialisation de l'adversaire et de l'événement au montage
  useEffect(() => {
    // Génère un nom d'adversaire fictif pour l'exemple (si pas d'équipe)
    const oppName = player.currentTeam ? 'Équipe de la Ligue' : 'Stack de Challengers (SoloQ)';
    setOpponent(oppName);

    // Prépare l'événement in-game spécifique au rôle
    const roleEvents = ROLE_EVENTS[player.role];
    setCurrentEvent(roleEvents[Math.floor(Math.random() * roleEvents.length)]);
  }, [player]);

  // Étape 1 : Choix du plan de jeu
  const choosePlan = (plan) => {
    // Calcul basique de la chance de victoire selon le plan et les stats dérivées
    const planWeight = plan.weights;
    const power = (player.mechanics * planWeight.mech) + 
                  (player.macro * planWeight.macro) + 
                  (player.communication * planWeight.com);
    
    // Formule simplifiée pour déterminer la base de victoire
    let baseChance = clamp(power / 150, 0.2, 0.8);
    setChance(baseChance);
    setPhase('event');
  };

  // Étape 2 : L'action décisive en jeu
  const handleMicro = (type) => {
    let finalChance = chance;
    let isSuccess = false;
    let title = '';
    let detail = '';
    let nextMental = player.mental;
    let nextEnergy = player.energy - rand(10, 20); // Le match fatigue
    let logs = [];

    if (type === 'risky') {
      // Le choix risqué dépend des Mécaniques
      isSuccess = Math.random() < clamp((player.mechanics - currentEvent.risky.diff) / 100 + 0.5, 0.1, 0.9);
      if (isSuccess) {
        finalChance = 0.95; // Quasi victoire assurée
        title = 'INCROYABLE !';
        detail = `${currentEvent.risky.label} réussi à la perfection.`;
        logs.push([`In-game : Highlight mécanique réussi, la game est pliée.`, 'good']);
      } else {
        finalChance = 0.15; // Game throw
        nextMental -= rand(15, 25);
        title = 'DÉSASTRE';
        detail = `${currentEvent.risky.label} raté. L'équipe est en tilt.`;
        logs.push([`In-game : Grosse erreur mécanique. L'équipe adverse prend l'avantage.`, 'bad']);
      }
    } else {
      // Le choix safe dépend de la Macro
      isSuccess = Math.random() < clamp((player.macro - currentEvent.safe.diff) / 100 + 0.6, 0.2, 0.9);
      if (isSuccess) {
        finalChance = clamp(chance + 0.15, 0.1, 0.9);
        title = 'MACRO PROPRE';
        detail = `${currentEvent.safe.label} : L'avantage est sécurisé sans risque.`;
        logs.push([`In-game : Décision safe et intelligente. La macro paie.`, 'info']);
      } else {
        finalChance = clamp(chance - 0.1, 0.1, 0.9);
        title = 'NEUTRE';
        detail = `La situation stagne, aucune perte majeure.`;
        logs.push([`In-game : Décision safe mais lente, on perd un peu de tempo.`, 'warn']);
      }
    }

    // Lance l'animation
    setFx({ ok: isSuccess, risky: type === 'risky', title, detail });
    
    // Résolution après l'animation
    setTimeout(() => {
      setFx(null);
      resolveMatch(finalChance, nextMental, nextEnergy, logs);
    }, 2000);
  };

  // Étape 3 : Résolution Finale
  const resolveMatch = (winChance, newMental, newEnergy, logs) => {
    const isWin = Math.random() < winChance;
    
    // Génération KDA
    const k = rand(isWin ? 3 : 0, isWin ? 12 : 5);
    const d = rand(isWin ? 0 : 3, isWin ? 4 : 9);
    const a = rand(isWin ? 5 : 2, isWin ? 15 : 8);
    const kdaRatio = ((k + a) / Math.max(1, d)).toFixed(2);

    let nextMoney = player.money;
    let nextFollowers = player.followers;

    if (isWin) {
      const bonusMoney = rand(200, 800);
      const bonusFol = rand(100, 500);
      nextMoney += bonusMoney;
      nextFollowers += bonusFol;
      newMental = clamp(newMental + rand(5, 15), 0, 100);
      logs.push([`Victoire contre ${opponent} ! KDA: ${k}/${d}/${a} (${kdaRatio}). +${bonusMoney}€, +${bonusFol} followers.`, 'good']);
    } else {
      newMental = clamp(newMental - rand(10, 20), 0, 100);
      logs.push([`Défaite contre ${opponent}. KDA: ${k}/${d}/${a} (${kdaRatio}). Baisse de moral.`, 'bad']);
    }

    // On prépare l'écran de résultat
    setMatchResult({
      isWin,
      kda: `${k} / ${d} / ${a}`,
      kdaRatio,
      moneyGained: isWin ? nextMoney - player.money : 0,
      followersGained: isWin ? nextFollowers - player.followers : 0
    });

    // On envoie les données à App.jsx
    updatePlayer({
      money: nextMoney,
      followers: nextFollowers,
      mental: newMental,
      energy: newEnergy,
      slots: Math.max(0, player.slots - 1) // Le match consomme un slot
    }, logs);
  };

  // ==========================================
  // RENDU DES DIFFÉRENTES PHASES
  // ==========================================

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md">
      
      {/* PHASE 1 : LA DRAFT ET LE PLAN DE JEU */}
      {phase === 'plan' && (
        <div className="relative w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
          <div className="mb-6 border-b border-slate-800 pb-4 text-center">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">Avant le Match</h2>
            <p className="mt-1 text-2xl font-black text-slate-100">Adversaire : {opponent}</p>
          </div>

          <p className="mb-4 text-sm text-slate-400 text-center">Sélectionne ton plan de jeu. Ton équipe compte sur toi.</p>
          
          <div className="grid gap-3">
            {PLANS.map((s) => (
              <button
                key={s.id}
                onClick={() => choosePlan(s)}
                className="flex items-center gap-4 rounded-xl border border-slate-700 bg-slate-800/50 p-4 text-left transition hover:-translate-y-1 hover:border-indigo-400 hover:bg-indigo-500/10"
              >
                <span className="text-3xl">{s.icon}</span>
                <div>
                  <p className="font-bold text-slate-100">{s.label}</p>
                  <p className="text-xs text-slate-400">{s.hint}</p>
                </div>
              </button>
            ))}
          </div>
          
          <button onClick={onClose} className="mt-6 w-full text-sm text-slate-500 hover:text-slate-300">Fuire (Fermer)</button>
        </div>
      )}

      {/* PHASE 2 : L'ÉVÉNEMENT IN-GAME */}
      {phase === 'event' && currentEvent && !matchResult && !fx && (
        <div className="relative w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
          <div className="mb-6 border-b border-slate-800 pb-4 text-center">
            <h2 className="text-xs font-bold uppercase tracking-widest text-amber-500 animate-pulse">Action Décisive en cours</h2>
            <p className="mt-1 text-xl font-black text-slate-100">{currentEvent.title}</p>
            <p className="text-slate-400 mt-2">{currentEvent.desc}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <button
              onClick={() => handleMicro('risky')}
              className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-5 text-left transition hover:-translate-y-1 hover:bg-rose-500/20"
            >
              <p className="text-xs uppercase tracking-widest text-rose-400">Choix Risqué · Mécaniques</p>
              <p className="mt-2 text-lg font-bold text-slate-50">{currentEvent.risky.label}</p>
              <p className="mt-2 text-xs text-slate-400">Passe ou casse. Demande d'excellents réflexes. En cas d'échec, la défaite est presque assurée.</p>
            </button>

            <button
              onClick={() => handleMicro('safe')}
              className="rounded-xl border border-sky-500/50 bg-sky-500/10 p-5 text-left transition hover:-translate-y-1 hover:bg-sky-500/20"
            >
              <p className="text-xs uppercase tracking-widest text-sky-400">Choix Safe · Macro</p>
              <p className="mt-2 text-lg font-bold text-slate-50">{currentEvent.safe.label}</p>
              <p className="mt-2 text-xs text-slate-400">Jeu d'équipe propre. Renforce légèrement vos chances si votre vision de jeu est bonne.</p>
            </button>
          </div>
        </div>
      )}

      {/* ANIMATION DE L'ACTION (FX) */}
      {fx && (
        <div className={`w-80 rounded-3xl border-2 p-8 text-center shadow-2xl transition-all scale-110 ${
          fx.ok ? 'border-emerald-400 bg-emerald-900/80' : 'border-rose-500 bg-rose-900/80'
        }`}>
          <p className="text-6xl">{fx.ok ? (fx.risky ? '⚡' : '🧠') : '💥'}</p>
          <p className={`mt-4 text-3xl font-black tracking-tight ${fx.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
            {fx.title}
          </p>
          <p className="mt-2 text-slate-200">{fx.detail}</p>
        </div>
      )}

      {/* PHASE 3 : RÉSULTAT DU MATCH */}
      {matchResult && (
        <div className="relative w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-8 text-center shadow-2xl">
          <p className={`text-5xl font-black tracking-tighter ${matchResult.isWin ? 'text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]' : 'text-rose-500'}`}>
            {matchResult.isWin ? 'VICTOIRE' : 'DÉFAITE'}
          </p>
          
          <div className="mt-6 rounded-xl bg-slate-800/50 p-4">
            <p className="text-xs uppercase tracking-widest text-slate-500">Statistiques de la partie</p>
            <p className="mt-2 text-2xl font-bold text-slate-100">{matchResult.kda}</p>
            <p className="text-sm text-cyan-400">Ratio KDA : {matchResult.kdaRatio}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-3">
              <p className="text-[10px] uppercase text-slate-500">Gains Financiers</p>
              <p className="font-bold text-emerald-300">+{matchResult.moneyGained} €</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-3">
              <p className="text-[10px] uppercase text-slate-500">Nouveaux Fans</p>
              <p className="font-bold text-fuchsia-300">+{matchResult.followersGained}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="mt-8 w-full rounded-xl bg-indigo-500 px-6 py-4 text-lg font-bold text-white transition hover:bg-indigo-400"
          >
            Retourner au lobby
          </button>
        </div>
      )}

    </div>
  );
}