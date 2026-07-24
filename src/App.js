import React, { useState, useRef } from 'react';

// Importation de nos nouveaux modules propres
import CreationPerso from './components/CreationPerso';
import GestionRoutine from './components/GestionRoutine';
import Matchs from './components/Matchs';
import Boutique from './components/Boutique';

export default function App() {
  // ==========================================
  // 1. STATES GLOBAUX (Le cerveau de l'app)
  // ==========================================
  const [screen, setScreen] = useState('home'); // 'home', 'create', 'game', 'end'
  const [playerState, setPlayerState] = useState(null);
  const [log, setLog] = useState([]);
  
  // Modale active : 'shop', 'routine', 'match', etc.
  const [activeModal, setActiveModal] = useState(null);
  const logId = useRef(0);

  // ==========================================
  // 2. MOTEUR DE STATISTIQUES
  // ==========================================
  // Calcul dynamique des stats principales depuis les sous-catégories
  const derivedPlayer = playerState ? {
    ...playerState,
    mechanics: Math.round((playerState.subStats.reaction + playerState.subStats.precision) / 2),
    macro: Math.round((playerState.subStats.mapAwareness + playerState.subStats.decision) / 2),
    communication: Math.round((playerState.subStats.shotcalling + playerState.subStats.teamSpirit) / 2),
  } : null;

  // ==========================================
  // 3. LOGIQUE GLOBALE
  // ==========================================
  const writeManyLogs = (lines) => {
    if (!lines || lines.length === 0) return;
    const entries = lines.filter(Boolean).map(([text, tone = 'neutral']) => {
      logId.current += 1;
      return { id: logId.current, text, tone };
    });
    setLog((prev) => [...entries.reverse(), ...prev].slice(0, 120));
  };

  const updatePlayer = (updates, logLines = []) => {
    setPlayerState((prev) => {
      const next = { ...prev, ...updates };
      
      // Sécurité : Maintenir les sous-stats entre 1 et 100
      if (updates.subStats) {
        next.subStats = {
          reaction: Math.max(1, Math.min(100, next.subStats.reaction)),
          precision: Math.max(1, Math.min(100, next.subStats.precision)),
          mapAwareness: Math.max(1, Math.min(100, next.subStats.mapAwareness)),
          decision: Math.max(1, Math.min(100, next.subStats.decision)),
          shotcalling: Math.max(1, Math.min(100, next.subStats.shotcalling)),
          teamSpirit: Math.max(1, Math.min(100, next.subStats.teamSpirit)),
        };
      }
      
      // Sécurité : Jauges bloquées entre 0 et 100
      next.energy = Math.max(0, Math.min(100, next.energy));
      next.mental = Math.max(0, Math.min(100, next.mental));
      next.money = Math.max(0, next.money);

      return next;
    });

    if (logLines && logLines.length > 0) {
      writeManyLogs(logLines);
    }
  };

  // ==========================================
  // 4. ROUTEUR (Écrans de l'application)
  // ==========================================

  if (screen === 'home') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center animate-fade-up">
          <p className="mb-3 text-[11px] uppercase tracking-[0.45em] text-indigo-300">Simulation de carrière</p>
          <h1 className="bg-gradient-to-r from-indigo-300 via-slate-50 to-fuchsia-300 bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl">
            Prodigy E-sport
          </h1>
          <button 
            onClick={() => setScreen('create')}
            className="mt-9 w-full rounded-xl bg-indigo-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-indigo-900/50 transition hover:-translate-y-0.5 hover:bg-indigo-400"
          >
            Lancer une carrière
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'create') {
    return (
      <CreationPerso 
        onBack={() => setScreen('home')}
        onStart={(initialPlayerState) => {
          setPlayerState(initialPlayerState);
          setScreen('game');
          writeManyLogs([[`Début de la carrière de ${initialPlayerState.pseudo}. Tout reste à prouver.`, 'good']]);
        }} 
      />
    );
  }

  // Écran de jeu principal
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      
      {/* HEADER GLOBAL */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 p-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-50">{derivedPlayer.pseudo}</h2>
            <p className="text-xs text-slate-400">{derivedPlayer.role} · {derivedPlayer.age} ans</p>
          </div>
          <div className="flex gap-6 text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Argent</p>
              <p className="font-semibold text-emerald-300">{new Intl.NumberFormat('fr-FR').format(derivedPlayer.money)} €</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Followers</p>
              <p className="font-semibold text-fuchsia-300">
                {derivedPlayer.followers > 1000 ? `${(derivedPlayer.followers / 1000).toFixed(1)}k` : derivedPlayer.followers}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 p-4 lg:grid-cols-[330px_1fr]">
        
        {/* SIDEBAR : STATISTIQUES */}
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Statistiques (Calculées)</h3>
            <div className="space-y-2 text-sm font-semibold text-slate-200">
              <p className="flex justify-between"><span>Mécaniques</span> <span className="text-rose-400">{derivedPlayer.mechanics}</span></p>
              <p className="flex justify-between"><span>Macro</span> <span className="text-sky-400">{derivedPlayer.macro}</span></p>
              <p className="flex justify-between"><span>Communication</span> <span className="text-fuchsia-400">{derivedPlayer.communication}</span></p>
            </div>
            
            <hr className="my-4 border-slate-800" />
            
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Entraînement (Sous-stats)</h3>
            <div className="space-y-1 text-xs text-slate-400">
              <p className="flex justify-between"><span>Réflexes</span> <span>{derivedPlayer.subStats.reaction}</span></p>
              <p className="flex justify-between"><span>Précision</span> <span>{derivedPlayer.subStats.precision}</span></p>
              <p className="flex justify-between"><span>Map Awareness</span> <span>{derivedPlayer.subStats.mapAwareness}</span></p>
              <p className="flex justify-between"><span>Prise de décision</span> <span>{derivedPlayer.subStats.decision}</span></p>
              <p className="flex justify-between"><span>Shotcalling</span> <span>{derivedPlayer.subStats.shotcalling}</span></p>
              <p className="flex justify-between"><span>Esprit d'équipe</span> <span>{derivedPlayer.subStats.teamSpirit}</span></p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-800/30 p-5 space-y-4">
            <p className="flex justify-between text-sm">
              <span className="text-slate-400">Énergie</span> 
              <span className="font-bold text-emerald-400">{derivedPlayer.energy}%</span>
            </p>
            <p className="flex justify-between text-sm">
              <span className="text-slate-400">Mental</span> 
              <span className="font-bold text-amber-400">{derivedPlayer.mental}%</span>
            </p>
            <p className="flex justify-between text-sm border-t border-slate-800 pt-3">
              <span className="text-slate-400">Créneaux restants</span> 
              <span className="font-bold text-indigo-400">{derivedPlayer.slots}</span>
            </p>
          </div>
        </section>

        {/* CONTENU PRINCIPAL : ACTIONS & JOURNAL */}
        <section className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <button 
              onClick={() => setActiveModal('routine')} 
              className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 transition hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-500/10"
              disabled={derivedPlayer.slots <= 0}
            >
              <span className="text-2xl block mb-2">🧭</span>
              <span className="font-bold text-slate-100">Routine</span>
            </button>
            <button 
              onClick={() => setActiveModal('match')} 
              className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 transition hover:-translate-y-0.5 hover:border-rose-400 hover:bg-rose-500/10"
              disabled={derivedPlayer.slots <= 0}
            >
              <span className="text-2xl block mb-2">🎮</span>
              <span className="font-bold text-slate-100">Lancer Match</span>
            </button>
            <button 
              onClick={() => setActiveModal('shop')} 
              className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-500/10"
            >
              <span className="text-2xl block mb-2">🛒</span>
              <span className="font-bold text-slate-100">Boutique</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-800/30">
            <div className="border-b border-slate-800 px-5 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Journal de bord</h3>
            </div>
            <div className="h-96 space-y-3 overflow-y-auto px-5 py-4">
              {log.map((entry) => {
                // Couleurs du journal en fonction du "tone"
                const colors = {
                  good: 'border-emerald-400 text-emerald-200 bg-emerald-900/10',
                  bad: 'border-rose-400 text-rose-200 bg-rose-900/10',
                  warn: 'border-amber-400 text-amber-200 bg-amber-900/10',
                  info: 'border-indigo-400 text-indigo-200 bg-indigo-900/10',
                  neutral: 'border-slate-600 text-slate-300',
                };
                return (
                  <div key={entry.id} className={`border-l-4 p-3 rounded-r-lg text-sm ${colors[entry.tone] || colors.neutral}`}>
                    {entry.text}
                  </div>
                );
              })}
              {log.length === 0 && (
                <p className="text-slate-500 text-sm text-center mt-4">Aucun événement à afficher.</p>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* OUVERTURE DES MODALES SELON LE CLIC */}
      {activeModal === 'routine' && (
        <GestionRoutine player={derivedPlayer} updatePlayer={updatePlayer} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'match' && (
        <Matchs player={derivedPlayer} updatePlayer={updatePlayer} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'shop' && (
        <Boutique player={derivedPlayer} updatePlayer={updatePlayer} onClose={() => setActiveModal(null)} />
      )}
    </div>
  );
}