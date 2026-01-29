
import React, { useState } from 'react';
import { TowerType, PlayerType } from '../types';
import { TOWER_CONFIGS, PLAYER_CONFIGS, COLORS } from '../constants';

interface ShopProps {
  onBack: () => void;
  totalGems: number;
  totalCoins: number;
  unlockedVariants: TowerType[];
  unlockedPlayers: PlayerType[];
  selectedPlayer: PlayerType;
  onSelectPlayer: (player: PlayerType) => void;
  onBuyTower: (variant: TowerType) => void;
  onBuyPlayer: (player: PlayerType) => void;
}

type ShopTab = 'TOWERS' | 'GEM_TOWERS' | 'HEROES';

const Shop: React.FC<ShopProps> = ({ 
  onBack, 
  totalGems, 
  totalCoins,
  unlockedVariants, 
  unlockedPlayers, 
  selectedPlayer,
  onSelectPlayer,
  onBuyTower, 
  onBuyPlayer 
}) => {
  const [tab, setTab] = useState<ShopTab>('TOWERS');
  const [detailsItem, setDetailsItem] = useState<{ type: 'TOWER' | 'PLAYER' | 'ABILITY', id: any } | null>(null);

  const allTowers = Object.values(TowerType).filter(t => TOWER_CONFIGS[t].shopCurrency !== 'gems');
  const gemTowers = Object.values(TowerType).filter(t => TOWER_CONFIGS[t].shopCurrency === 'gems');
  const allPlayers = Object.values(PlayerType);

  return (
    <div className="fixed inset-0 z-[500] flex flex-col items-center bg-[#020617] text-white p-4 sm:p-6 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-500">
      
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[100px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-600/10 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#2cff00]/5 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between w-full mb-6 sm:mb-8 shrink-0 max-w-6xl">
        <button onClick={onBack} className="bouncy-button w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-blue-400 hover:bg-white/10 shadow-xl">
          <i className="fas fa-arrow-left text-lg"></i>
        </button>
        <div className="text-center">
          <h1 className="text-3xl sm:text-6xl font-black uppercase tracking-tighter text-amber-400 leading-none">EMPORIUM</h1>
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30 mt-1 sm:mt-2">PURIFY YOUR ARSENAL</p>
        </div>
        <div className="flex gap-2">
           <div className="flex items-center gap-2 sm:gap-3 bg-white/10 px-4 sm:px-6 py-2 rounded-full border border-white/20 shadow-2xl">
              <i className="fas fa-coins text-amber-400 text-base sm:text-xl"></i>
              <div className="flex flex-col">
                 <span className="text-[7px] sm:text-[8px] font-black uppercase text-amber-400/60 leading-none mb-0.5 sm:mb-1">COINS</span>
                 <span className="text-sm sm:text-2xl font-black tracking-tight leading-none">{totalCoins.toLocaleString()}</span>
              </div>
           </div>
           <div className="flex items-center gap-2 sm:gap-3 bg-white/10 px-4 sm:px-6 py-2 rounded-full border border-white/20 shadow-2xl">
              <i className="fas fa-gem text-blue-400 text-base sm:text-xl"></i>
              <div className="flex flex-col">
                 <span className="text-[7px] sm:text-[8px] font-black uppercase text-blue-400/60 leading-none mb-0.5 sm:mb-1">GEMS</span>
                 <span className="text-sm sm:text-2xl font-black tracking-tight leading-none">{totalGems.toLocaleString()}</span>
              </div>
           </div>
        </div>
      </div>

      {/* Category Filter (Tab System) */}
      <div className="relative z-10 flex gap-2 sm:gap-4 mb-8 bg-slate-900/90 p-1.5 sm:p-2.5 rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 shrink-0 w-full max-w-3xl overflow-x-auto custom-scrollbar no-scrollbar">
         <button 
           onClick={() => setTab('TOWERS')}
           className={`flex-1 min-w-[120px] py-3 sm:py-4 rounded-[1.5rem] sm:rounded-[1.8rem] font-black uppercase text-[10px] sm:text-sm tracking-widest transition-all flex items-center justify-center gap-2 sm:gap-4 ${tab === 'TOWERS' ? 'bg-[#2cff00] text-slate-950 shadow-[0_0_25px_rgba(44,255,0,0.5)]' : 'text-slate-500 hover:text-white'}`}
         >
           <i className="fas fa-shield-halved text-xs sm:text-base"></i>
           <span>TOWERS</span>
         </button>
         <button 
           onClick={() => setTab('GEM_TOWERS')}
           className={`flex-1 min-w-[120px] py-3 sm:py-4 rounded-[1.5rem] sm:rounded-[1.8rem] font-black uppercase text-[10px] sm:text-sm tracking-widest transition-all flex items-center justify-center gap-2 sm:gap-4 ${tab === 'GEM_TOWERS' ? 'bg-blue-500 text-white shadow-[0_0_25px_rgba(59,130,246,0.5)]' : 'text-slate-500 hover:text-white'}`}
         >
           <i className="fas fa-gem text-xs sm:text-base"></i>
           <span>GEM TOWERS</span>
         </button>
         <button 
           onClick={() => setTab('HEROES')}
           className={`flex-1 min-w-[120px] py-3 sm:py-4 rounded-[1.5rem] sm:rounded-[1.8rem] font-black uppercase text-[10px] sm:text-sm tracking-widest transition-all flex items-center justify-center gap-2 sm:gap-4 ${tab === 'HEROES' ? 'bg-amber-500 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.5)]' : 'text-slate-500 hover:text-white'}`}
         >
           <i className="fas fa-crown text-xs sm:text-base"></i>
           <span>HEROES</span>
         </button>
      </div>

      {/* Grid List */}
      <div className="relative z-10 flex-1 w-full overflow-y-auto custom-scrollbar pb-24 px-2 sm:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto">
          {tab === 'TOWERS' && allTowers.map((v) => {
            const config = TOWER_CONFIGS[v];
            const isUnlocked = unlockedVariants.includes(v);
            const canAfford = totalCoins >= (config.shopCost || 0);
            return (
              <ShopCard 
                key={v}
                title={config.name}
                desc={config.description}
                icon={config.icon}
                color={config.color}
                isUnlocked={isUnlocked}
                canAfford={canAfford}
                cost={config.shopCost || 0}
                onBuy={() => onBuyTower(v)}
                onDetails={() => setDetailsItem({ type: 'TOWER', id: v })}
                currency="coins"
              />
            );
          })}

          {tab === 'GEM_TOWERS' && gemTowers.map((v) => {
            const config = TOWER_CONFIGS[v];
            const isUnlocked = unlockedVariants.includes(v);
            const canAfford = totalGems >= (config.shopCost || 0);
            return (
              <ShopCard 
                key={v}
                title={config.name}
                desc={config.description}
                icon={config.icon}
                color={config.color}
                isUnlocked={isUnlocked}
                canAfford={canAfford}
                cost={config.shopCost || 0}
                onBuy={() => onBuyTower(v)}
                onDetails={() => setDetailsItem({ type: 'TOWER', id: v })}
                currency="gems"
              />
            );
          })}

          {tab === 'HEROES' && allPlayers.map((p) => {
            const config = PLAYER_CONFIGS[p];
            const isUnlocked = unlockedPlayers.includes(p);
            const isEquipped = selectedPlayer === p;
            const canAfford = totalCoins >= (config.shopCost || 0);
            return (
              <ShopCard 
                key={p}
                title={config.name}
                desc={config.bonus}
                icon={config.icon}
                color={config.color}
                isUnlocked={isUnlocked}
                isEquipped={isEquipped}
                canAfford={canAfford}
                cost={config.shopCost || 0}
                onBuy={() => { if (isUnlocked) onSelectPlayer(p); else onBuyPlayer(p); }}
                onDetails={() => setDetailsItem({ type: 'PLAYER', id: p })}
                isPlayer
                currency="coins"
              />
            );
          })}
        </div>
      </div>

      {/* Details Modal */}
      {detailsItem && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/98 backdrop-blur-3xl p-4 sm:p-6" onClick={() => setDetailsItem(null)}>
           <div className="bg-slate-900 border-2 border-white/20 rounded-[3rem] sm:rounded-[3.5rem] p-6 sm:p-12 w-full max-w-xl shadow-2xl relative animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
              <div className="flex flex-col items-center gap-6 sm:gap-8 mb-8 sm:mb-10">
                 <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-[2.5rem] sm:rounded-[3rem] bg-slate-800 flex items-center justify-center text-4xl sm:text-7xl shadow-2xl border border-white/10 group" style={{ color: detailsItem.type === 'TOWER' ? TOWER_CONFIGS[detailsItem.id as TowerType].color : PLAYER_CONFIGS[detailsItem.id as PlayerType].color }}>
                    <i className={`fas ${detailsItem.type === 'TOWER' ? TOWER_CONFIGS[detailsItem.id as TowerType].icon : PLAYER_CONFIGS[detailsItem.id as PlayerType].icon} group-hover:scale-110 transition-transform`}></i>
                 </div>
                 <div className="text-center">
                    <h2 className="text-3xl sm:text-6xl font-black uppercase tracking-tighter leading-none mb-2 sm:mb-3">
                        {detailsItem.type === 'TOWER' ? TOWER_CONFIGS[detailsItem.id as TowerType].name : PLAYER_CONFIGS[detailsItem.id as PlayerType].name}
                    </h2>
                    <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.6em] text-[#2cff00]">BLESSED ARTEFACT</span>
                 </div>
              </div>
              
              <div className="bg-black/50 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 mb-8 sm:mb-10 border border-white/10 shadow-inner">
                <p className="text-lg sm:text-2xl font-bold italic text-slate-200 text-center leading-relaxed mb-6 sm:mb-8">
                   "{detailsItem.type === 'TOWER' ? TOWER_CONFIGS[detailsItem.id as TowerType].description : PLAYER_CONFIGS[detailsItem.id as PlayerType].details}"
                </p>

                {detailsItem.type === 'TOWER' && (
                  <div className="grid grid-cols-3 gap-4 sm:gap-6 border-t border-white/10 pt-6 sm:pt-8">
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 sm:mb-2">DAMAGE</span>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <i className="fas fa-fire text-rose-500 text-xs sm:text-sm"></i>
                        <span className="text-lg sm:text-2xl font-black text-white">{TOWER_CONFIGS[detailsItem.id as TowerType].damage}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 sm:mb-2">RANGE</span>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <i className="fas fa-eye text-blue-500 text-xs sm:text-sm"></i>
                        <span className="text-lg sm:text-2xl font-black text-white">{TOWER_CONFIGS[detailsItem.id as TowerType].range}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 sm:mb-2">SPEED</span>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <i className="fas fa-bolt text-amber-500 text-xs sm:text-sm"></i>
                        <span className="text-lg sm:text-2xl font-black text-white">{TOWER_CONFIGS[detailsItem.id as TowerType].fireRate.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={() => setDetailsItem(null)}
                className="w-full h-14 sm:h-18 py-4 sm:py-6 bg-white text-slate-950 rounded-[1.5rem] sm:rounded-[1.8rem] font-black text-xl sm:text-2xl uppercase tracking-widest bouncy-button shadow-2xl"
              >
                RETURN
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

interface ShopCardProps {
  title: string;
  desc: string;
  icon: string;
  color: string;
  isUnlocked: boolean;
  isEquipped?: boolean;
  canAfford: boolean;
  cost: number;
  onBuy: () => void;
  onDetails: () => void;
  isPlayer?: boolean;
  isAbility?: boolean;
  currency: 'coins' | 'gems';
}

const ShopCard: React.FC<ShopCardProps> = ({ title, desc, icon, color, isUnlocked, isEquipped, canAfford, cost, onBuy, onDetails, isPlayer, isAbility, currency }) => {
  const getButtonState = () => {
    if (isPlayer) {
      if (isEquipped) return { label: 'ACTIVE', className: 'bg-[#2cff00] text-slate-950 shadow-lg' };
      if (isUnlocked) return { label: 'SELECT', className: 'bg-white text-slate-900 shadow-xl' };
    } else {
      if (isUnlocked) return { label: 'PURIFIED', className: 'bg-slate-800 text-slate-500 opacity-50 cursor-default' };
    }
    
    const costLabel = `${cost.toLocaleString()}`;
    if (canAfford) {
      const colorClass = currency === 'gems' ? 'bg-blue-500 text-white shadow-[0_6px_0_#1e3a8a]' : 'bg-amber-400 text-amber-950 shadow-[0_6px_0_#92400e]';
      return { label: costLabel, className: `${colorClass} border-t border-white/40` };
    }
    return { label: costLabel, className: 'bg-slate-800 text-slate-600 border border-slate-700 cursor-not-allowed grayscale' };
  };

  const btn = getButtonState();

  return (
    <div className={`relative bg-slate-900/90 backdrop-blur-3xl border-2 rounded-[2.5rem] sm:rounded-[3rem] p-6 sm:p-8 flex flex-col shadow-2xl transition-all duration-300 ${isEquipped ? 'border-[#2cff00] scale-105' : 'border-white/5 hover:border-white/20'}`}>
      <div className="flex items-center gap-6 sm:gap-8">
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-800 rounded-[1.8rem] sm:rounded-[2.2rem] flex items-center justify-center shrink-0 border border-white/10 shadow-inner">
          <i className={`fas ${icon} text-3xl sm:text-4xl`} style={{ color }}></i>
        </div>
        <div className="flex-1 min-w-0">
           <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tighter leading-none mb-2 sm:mb-3 truncate text-white">{title}</h3>
           <p className="text-[9px] sm:text-[11px] font-bold text-slate-500 truncate tracking-widest leading-none uppercase">{desc}</p>
        </div>
      </div>

      <div className="flex gap-3 sm:gap-5 mt-8 sm:mt-10">
        <button 
          onClick={onDetails}
          className="w-14 h-14 sm:w-18 sm:h-18 bg-white/5 border-2 border-white/10 rounded-[1.2rem] sm:rounded-[1.8rem] flex items-center justify-center text-xl sm:text-2xl bouncy-button hover:bg-white/15 text-[#2cff00] shadow-xl"
        >
          <i className="fas fa-scroll"></i>
        </button>
        <button 
          disabled={(isPlayer ? isEquipped : isUnlocked) || (!isUnlocked && !canAfford)}
          onClick={onBuy}
          className={`flex-1 h-14 sm:h-18 rounded-[1.2rem] sm:rounded-[1.8rem] font-black text-xs sm:text-sm uppercase tracking-widest transition-all bouncy-button flex items-center justify-center gap-2 sm:gap-3 ${btn.className}`}
        >
          {btn.label}
          {!isUnlocked && !isEquipped && <i className={`fas ${currency === 'gems' ? 'fa-gem' : 'fa-coins'} text-[10px]`}></i>}
        </button>
      </div>
    </div>
  );
};

export default Shop;
