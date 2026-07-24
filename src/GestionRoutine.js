import React, { useState } from 'react';
import { ACTIONS } from '../database';

// Utilitaires de calcul
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const randF = (a, b) => Math.random() * (b - a) + a;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default function GestionRoutine({ player, updatePlayer, onClose }) {
  const [fx, setFx] = useState(null);

  // Prix dynamique du coach (basé sur l'estimation de l'ancien App.jsx)
  // On utilise une base fixe + un calcul sur les stats pour simplifier
  const coachPrice = Math.round(180 + (player.macro / 10) * 140);

  const runTraining = (action) => {
    // 1. Déclenchement de l'animation
    setFx({ icon: action.icon, name: action.name, label: action.anim });

    // 2. Calcul des gains après un délai (pour l'effet visuel)
    setTimeout(() => {
      let nextSubStats = { ...player.subStats };
      let nextEnergy = player.energy;
      let nextMental = player.mental;
      let nextMoney = player.money;
      let nextFollowers = player.followers;
      let logs = [];

      // Astuce des multiplicateurs (équipement et lifestyle)
      const streamMult = 1 + (player.setup?.stream || 0) * 0.5;
      const restMult = 1 + (player.lifestyle?.flat || 0) * 0.25;

      switch (action.id) {
        case 'soloq':
          nextSubStats.reaction += rand(1, 3);
          nextSubStats.precision += rand(1, 3);
          nextEnergy -= rand(15, 30);
          logs.push([`SoloQ jusqu'à 3h du matin : Réflexes & Précision en hausse, -${100 - nextEnergy} Énergie.`, 'good']);
          break;

        case 'marathon':
          nextSubStats.reaction += rand(2, 5);
          nextSubStats.precision += rand(2, 4);
          nextEnergy -= rand(35, 55);
          nextMental -= rand(6, 16);
          logs.push([`Marathon de 14 heures : Grosse montée mécanique, mais épuisement total.`, 'warn']);
          break;

        case 'duo':
          nextSubStats.precision += rand(1, 2);
          nextSubStats.teamSpirit += rand(2, 4);
          nextEnergy -= rand(10, 20);
          logs.push([`Duo avec un pote : Précision et Esprit d'équipe améliorés.`, 'good']);
          break;

        case 'flex':
          nextSubStats.decision += rand(2, 4);
          nextSubStats.shotcalling += rand(2, 4);
          nextEnergy -= rand(10, 22);
          logs.push([`Inhouse 5v5 : Bon pour la prise de décision et le shotcall.`, 'good']);
          break;

        case 'stream':
          const nf = Math.round((rand(25, 140) + player.followers * randF(0.02, 0.09)) * streamMult);
          const earned = Math.round((rand(20, 90) + player.followers * randF(0.02, 0.06)) * streamMult);
          nextFollowers += nf;
          nextMoney += earned;
          nextSubStats.mapAwareness = Math.max(1, nextSubStats.mapAwareness - 1); // Le stream distrait
          nextEnergy -= rand(8, 18);
          logs.push([`Stream ranked : +${nf} followers, +${earned}€, légère perte de focus map.`, 'good']);
          break;

        case 'chatting':
          nextFollowers += Math.round(rand(60, 260) * streamMult);
          nextMental += rand(4, 12);
          nextEnergy -= rand(5, 15);
          logs.push([`Just Chatting : La commu adore. Le mental remonte un peu.`, 'good']);
          break;

        case 'vod':
          nextSubStats.mapAwareness += rand(2, 4);
          nextSubStats.decision += rand(1, 3);
          nextMental -= rand(5, 18);
          logs.push([`Review de VOD : Map Awareness en hausse, mais ça brûle le cerveau.`, 'warn']);
          break;

        case 'coach':
          if (player.money >= coachPrice) {
            nextMoney -= coachPrice;
            nextSubStats.mapAwareness += rand(2, 5);
            nextSubStats.shotcalling += rand(2, 4);
            nextEnergy -= rand(5, 15);
            logs.push([`Coaching payé (${coachPrice}€) : Vision de jeu et comms au top.`, 'good']);
          } else {
            logs.push([`Pas assez d'argent pour payer le coach (${coachPrice}€).`, 'bad']);
          }
          break;

        case 'rest':
          const e = Math.round(rand(30, 50) * restMult);
          const m = Math.round(rand(22, 40) * restMult);
          nextEnergy += e;
          nextMental += m;
          logs.push([`Journée Off : +${e} Énergie, +${m} Mental.`, 'good']);
          break;

        case 'gym':
          nextEnergy += Math.round(rand(18, 32) * restMult);
          nextMental += Math.round(rand(14, 28) * restMult);
          logs.push([`Sport au grand air : Énergie et Mental rechargés proprement.`, 'good']);
          break;

        default:
          logs.push([`Activité effectuée : ${action.name}.`, 'info']);
          break;
      }

      // 3. Mise à jour via le State Manager global (App.jsx)
      updatePlayer({
        subStats: nextSubStats,
        energy: clamp(nextEnergy, 0, 100),
        mental: clamp(nextMental, 0, 100),
        money: nextMoney,
        followers: nextFollowers,
        slots: Math.max(0, player.slots - 1) // On consomme un créneau
      }, logs);

      setFx(null);
      
      // Si plus de créneaux, on ferme la modale
      if (player.slots - 1 <= 0) {
        onClose();
      }

    }, 900); // Durée de l'animation
  };

  // Grouper les actions par famille
  const routineActions = (family) => ACTIONS.filter((a) => a.family === family);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        
        {/* HEADER MODALE */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="text-xl font-bold text-slate-50">Routine du Créneau</h2>
            <p className="text-sm text-slate-400">
              Il te reste <strong className="text-indigo-400">{player.slots}</strong> créneaux ce trimestre.
            </p>
          </div>
          <button onClick={onClose} className="text-2xl text-slate-500 hover:text-slate-300">✕</button>
        </div>

        {/* CORPS MODALE */}
        <div className="p-6">
          {['SoloQ', 'Stream', 'Analyse', 'Vie'].map((family) => (
            <div key={family} className="mb-6 last:mb-0">
              <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-slate-500">{family}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {routineActions(family).map((a) => {
                  const isCoach = a.id === 'coach';
                  const cannotAfford = isCoach && player.money < coachPrice;
                  
                  return (
                    <button
                      key={a.id}
                      onClick={() => runTraining(a)}
                      disabled={cannotAfford || player.slots <= 0}
                      className="group flex flex-col items-start rounded-xl border border-slate-700 bg-slate-800/40 p-4 text-left transition hover:-translate-y-1 hover:border-indigo-400 hover:bg-indigo-500/10 disabled:opacity-40"
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="flex items-center gap-2 text-slate-100 font-semibold">
                          <span className="text-xl">{a.icon}</span>
                          {a.name}
                        </span>
                        {isCoach && <span className="text-xs text-amber-300 font-bold">{coachPrice}€</span>}
                      </div>
                      <p className="mt-2 text-sm text-slate-400">{a.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* OVERLAY D'ANIMATION */}
        {fx && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-slate-900/90 backdrop-blur-sm">
            <div className="text-center animate-pulse">
              <p className="text-6xl">{fx.icon}</p>
              <p className="mt-4 text-xl font-bold text-white">{fx.name}</p>
              <p className="mt-2 text-slate-400">{fx.label}...</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}