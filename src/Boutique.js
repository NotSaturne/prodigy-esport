import React, { useState } from 'react';
import { SHOP, LIFESTYLE } from '../database';

// Petit utilitaire pour formater l'argent
const moneyFormat = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' €';
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

export default function Boutique({ player, updatePlayer, onClose }) {
  const [localMessage, setLocalMessage] = useState(null);

  // Fonction pour afficher une erreur ou un succès temporaire dans la modale
  const showMessage = (text, type = 'error') => {
    setLocalMessage({ text, type });
    setTimeout(() => setLocalMessage(null), 2500);
  };

  const buyHardware = (item) => {
    const currentLevel = player.setup[item.key] || 0;
    
    if (currentLevel >= item.tiers.length) return showMessage('Niveau maximum atteint.');
    
    const tier = item.tiers[currentLevel];
    if (player.money < tier.price) return showMessage("Fonds insuffisants.");

    // Mise à jour via le State Manager
    updatePlayer({
      money: player.money - tier.price,
      setup: { ...player.setup, [item.key]: currentLevel + 1 }
    }, [[`Achat Matériel — ${item.name} T${currentLevel + 1} : -${moneyFormat(tier.price)}`, 'good']]);
    
    showMessage("Achat réussi !", 'success');
  };

  const buyLifestyle = (item) => {
    const currentLevel = player.lifestyle[item.key] || 0;
    
    if (currentLevel >= item.tiers.length) return showMessage('Niveau maximum atteint.');
    if (item.minAge && player.age < item.minAge) return showMessage(`Disponible à partir de ${item.minAge} ans seulement.`);
    
    const tier = item.tiers[currentLevel];
    if (player.money < tier.price) return showMessage("Fonds insuffisants.");

    // Le lifestyle donne un petit boost de mental immédiat à l'achat
    const mentalBoost = rand(3, 10);
    
    updatePlayer({
      money: player.money - tier.price,
      mental: Math.min(100, player.mental + mentalBoost),
      lifestyle: { ...player.lifestyle, [item.key]: currentLevel + 1 }
    }, [[`Amélioration Lifestyle — ${item.name} : -${moneyFormat(tier.price)}, +${mentalBoost} Mental`, 'good']]);

    showMessage("Achat réussi !", 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        
        {/* HEADER */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="text-xl font-bold text-slate-50">Boutique & Lifestyle</h2>
            <p className="text-sm text-slate-400">
              Solde actuel : <strong className="text-emerald-400">{moneyFormat(player.money)}</strong>
            </p>
          </div>
          <button onClick={onClose} className="text-2xl text-slate-500 hover:text-slate-300">✕</button>
        </div>

        {/* MESSAGE TEMPORAIRE (Erreur ou Succès) */}
        {localMessage && (
          <div className="absolute left-1/2 top-20 z-10 -translate-x-1/2">
            <div className={`rounded-full px-4 py-2 text-sm font-bold shadow-lg ${
              localMessage.type === 'error' ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-slate-900'
            }`}>
              {localMessage.text}
            </div>
          </div>
        )}

        {/* CONTENU */}
        <div className="p-6">
          
          {/* SECTION MATÉRIEL */}
          <div className="mb-8">
            <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-slate-500">Matériel E-sport (Bonus passifs)</p>
            <div className="grid gap-4 md:grid-cols-2">
              {SHOP.map((item) => {
                const lvl = player.setup[item.key] || 0;
                return (
                  <ShopRow 
                    key={item.key} 
                    item={item} 
                    level={lvl} 
                    money={player.money} 
                    onBuy={() => buyHardware(item)} 
                  />
                );
              })}
            </div>
          </div>

          <hr className="my-8 border-slate-800" />

          {/* SECTION LIFESTYLE */}
          <div>
            <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-slate-500">Lifestyle (Confort & Récupération)</p>
            <div className="grid gap-4 md:grid-cols-2">
              {LIFESTYLE.map((item) => {
                const lvl = player.lifestyle[item.key] || 0;
                const locked = item.minAge && player.age < item.minAge ? `Dès ${item.minAge} ans` : null;
                return (
                  <ShopRow 
                    key={item.key} 
                    item={item} 
                    level={lvl} 
                    money={player.money} 
                    locked={locked}
                    onBuy={() => buyLifestyle(item)} 
                  />
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// SOUS-COMPOSANT : Ligne de boutique réutilisable pour faire plus propre
function ShopRow({ item, level, money, onBuy, locked }) {
  const maxed = level >= item.tiers.length;
  const nextTier = maxed ? null : item.tiers[level];
  const canAfford = nextTier && money >= nextTier.price && !locked;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-700 bg-slate-800/40 p-4 transition hover:border-slate-600">
      
      <div className="flex items-start gap-3">
        <span className="text-3xl">{item.icon}</span>
        <div className="flex-1">
          <p className="font-bold text-slate-100">{item.name}</p>
          <p className="text-xs font-semibold text-indigo-300">{item.effect}</p>
          
          {/* Liste des paliers */}
          <div className="mt-3 space-y-1">
            {item.tiers.map((t, i) => (
              <p key={i} className={`text-xs ${level > i ? 'text-slate-400 line-through' : level === i ? 'text-slate-100 font-semibold' : 'text-slate-600'}`}>
                T{i + 1} : {t.label} {level > i && '✓'}
                {level === i && <span className="block mt-1 text-slate-400 font-normal">{t.desc}</span>}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Bouton d'achat en bas */}
      <div className="mt-4 border-t border-slate-700/50 pt-4 text-right">
        {maxed ? (
          <span className="inline-block rounded-lg bg-indigo-500/20 px-4 py-2 text-sm font-semibold text-indigo-300">
            Niveau Max
          </span>
        ) : (
          <button 
            onClick={onBuy} 
            disabled={!canAfford}
            className={`w-full rounded-lg px-4 py-2 text-sm font-bold transition md:w-auto ${
              locked 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : canAfford 
                  ? 'bg-emerald-500 text-slate-900 hover:bg-emerald-400' 
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            {locked || `Acheter (${moneyFormat(nextTier.price)})`}
          </button>
        )}
      </div>
    </div>
  );
}