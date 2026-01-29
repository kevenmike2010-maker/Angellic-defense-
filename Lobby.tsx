
import React, { useEffect, useRef } from 'react';
import { PlayerType, SectionData, LevelData } from '../types';
import { PLAYER_CONFIGS, LEVELS, SECTIONS, COLORS } from '../constants';

interface LobbyProps {
  onStart: () => void;
  onShop: () => void;
  onInventory: () => void;
  totalGems: number;
  totalCoins: number;
  selectedPlayer: PlayerType;
  selectedLevelId: string;
  selectedSectionId: string;
  unlockedLevelIndex: number;
  onSelectLevel: (id: string) => void;
  onSelectSection: (id: string) => void;
}

const Lobby: React.FC<LobbyProps> = ({ 
  onStart, 
  onShop, 
  onInventory, 
  totalGems, 
  totalCoins,
  selectedPlayer, 
  selectedLevelId,
  selectedSectionId,
  unlockedLevelIndex,
  onSelectLevel,
  onSelectSection
}) => {
  const activeHero = PLAYER_CONFIGS[selectedPlayer];
  const sectionLevels = LEVELS.filter(l => l.sectionId === selectedSectionId);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to selected level if it exists
  useEffect(() => {
    if (carouselRef.current) {
      const activeEl = carouselRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      }
    }
  }, [selectedLevelId, selectedSectionId]);

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'NORMAL': return 'text-amber-500';
      case 'DIVINE': return 'text-rose-500';
      case 'ETERNAL': return 'text-purple-600';
      case 'OMEGA': return 'text-red-500 animate-pulse';
      default: return 'text-[#2cff00]';
    }
  };

  return (
    <div className="absolute inset-0 z-[100] bg-[#020617] text-white w-full h-full flex flex-col items-center animate-in fade-in zoom-in duration-700 ease-out overflow-y-auto custom-scrollbar">
      
      {/* HEAVENLY BACKGROUND - Fixed position */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#312E81] via-[#1e1b4b] to-[#020617]" />
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#2cff00]/5 blur-[120px] rounded-full animate-pulse" />
         <div className="heavenly-clouds">
           <div className="cloud w-[300px] h-[150px] top-[10%] left-[-10%]" style={{ animationDelay: '0s' }}></div>
           <div className="cloud w-[500px] h-[250px] top-[45%] left-[-20%]" style={{ animationDelay: '-20s' }}></div>
         </div>
      </div>

      {/* TOP BAR */}
      <div className="relative z-10 w-full flex items-center justify-between px-4 sm:px-6 py-4 max-w-6xl shrink-0 mt-safe">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 sm:gap-3 bg-white/10 backdrop-blur-2xl border border-white/20 p-2 sm:p-2.5 pl-4 sm:pl-5 rounded-full shadow-2xl">
            <i className="fas fa-coins text-amber-400 text-xs sm:text-sm"></i>
            <span className="text-[8px] sm:text-[9px] font-black uppercase text-white/40 leading-none mr-1 sm:mr-2">COINS</span>
            <span className="text-sm sm:text-xl font-black text-white tracking-tighter mr-1 sm:mr-2">{totalCoins.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 bg-white/10 backdrop-blur-2xl border border-white/20 p-2 sm:p-2.5 pl-4 sm:pl-5 rounded-full shadow-2xl">
            <i className="fas fa-gem text-blue-400 text-xs sm:text-sm"></i>
            <span className="text-[8px] sm:text-[9px] font-black uppercase text-white/40 leading-none mr-1 sm:mr-2">GEMS</span>
            <span className="text-sm sm:text-xl font-black text-white tracking-tighter mr-1 sm:mr-2">{totalGems.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-1.5 sm:p-2 pr-4 sm:pr-6 rounded-full flex items-center gap-2 sm:gap-4 shadow-2xl hover:bg-white/20 transition-all cursor-pointer" onClick={onShop}>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-900 flex items-center justify-center border border-white/20 text-xs sm:text-base shadow-inner" style={{ color: activeHero.color }}>
            <i className={`fas ${activeHero.icon}`}></i>
          </div>
          <div className="text-left hidden xs:block">
            <span className="text-[8px] sm:text-[9px] font-black uppercase text-white/40 block leading-none">COMMANDER</span>
            <span className="text-[10px] sm:text-base font-black block leading-none">{activeHero.name}</span>
          </div>
        </div>
      </div>

      {/* CENTER PILLAR */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-5xl text-center px-4 pt-2 pb-6 space-y-4 sm:space-y-8">
        
        <div className="animate-floating mb-2 sm:mb-4">
          <h1 className="text-3xl sm:text-7xl font-black tracking-tighter text-white uppercase leading-none mb-1">ANGELIC</h1>
          <h2 className="text-5xl sm:text-9xl font-black tracking-tighter uppercase italic leading-none drop-shadow-[0_0_40px_rgba(44,255,0,0.6)]" style={{ color: COLORS.EMERALD_GREEN }}>DEFENSE</h2>
          <p className="mt-2 sm:mt-4 text-[8px] sm:text-[12px] font-black uppercase tracking-[0.4em] sm:tracking-[0.6em] text-white/30">9939777 IN THE NAME OF JESUS 7779399</p>
        </div>

        {/* SECTION NAVIGATION */}
        <div className="flex justify-center flex-wrap gap-2 sm:gap-4 mb-1 px-2">
          {SECTIONS.map(s => (
            <button 
              key={s.id}
              onClick={() => onSelectSection(s.id)}
              className={`h-10 sm:h-14 px-5 sm:px-12 rounded-full font-black uppercase text-[9px] sm:text-[13px] tracking-widest transition-all ${selectedSectionId === s.id ? 'bg-[#2cff00] text-[#020617] shadow-[0_0_25px_rgba(44,255,0,0.5)] scale-105' : 'bg-white/5 text-white/50 hover:bg-white/10 border border-white/10'} ${s.isHardMode ? 'border-red-500/50' : ''}`}
            >
              {s.isHardMode && <i className="fas fa-fire-flame-curved mr-2 text-red-500"></i>}
              {s.name}
            </button>
          ))}
        </div>

        {/* LEVEL CAROUSEL */}
        <div className="w-full relative max-w-5xl shrink-0">
          <div ref={carouselRef} className="flex gap-4 sm:gap-8 overflow-x-auto py-6 sm:py-10 px-8 sm:px-12 snap-x custom-scrollbar items-center scroll-smooth">
            {sectionLevels.map((lvl) => {
              const isUnlocked = lvl.index <= unlockedLevelIndex || lvl.sectionId === 'zenith_trials'; // Trials unlocked for preview or specific progression
              const isActive = selectedLevelId === lvl.id;
              
              return (
                <button 
                  key={lvl.id}
                  disabled={!isUnlocked}
                  data-active={isActive}
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`snap-center shrink-0 w-40 sm:w-64 p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] border-2 transition-all flex flex-col text-left group relative ${isActive ? 'bg-white/20 border-[#2cff00] scale-105 sm:scale-115 shadow-[0_0_50px_rgba(44,255,0,0.4)] z-10' : isUnlocked ? 'bg-white/10 border-white/20 hover:border-white/40' : 'bg-black/80 border-white/10 opacity-50 grayscale cursor-not-allowed'}`}
                >
                  <div className="flex justify-between items-center mb-3 sm:mb-4">
                    <h3 className="text-base sm:text-xl font-black uppercase tracking-tighter leading-none text-white">{lvl.sectionId === 'zenith_trials' ? 'TRIAL' : 'LVL'} {lvl.index % 90 || 90}</h3>
                    {!isUnlocked && <i className="fas fa-lock text-[10px] sm:text-sm text-white/40"></i>}
                  </div>
                  <p className={`text-[9px] sm:text-[11px] font-black uppercase mb-4 sm:mb-8 ${getDifficultyColor(lvl.difficulty)} tracking-widest`}>{lvl.difficulty}</p>
                  
                  <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden shadow-inner">
                     <div className={`h-full rounded-full transition-all duration-1000 ${isActive ? 'bg-[#2cff00] shadow-[0_0_20px_#2cff00]' : isUnlocked ? 'bg-blue-500/50' : 'bg-transparent'}`} style={{ width: isActive ? '100%' : isUnlocked ? '50%' : '0%' }}></div>
                  </div>

                  {isActive && (
                    <div className="absolute -top-3 -right-3 sm:-top-5 sm:-right-5 bg-[#2cff00] w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-[#020617] text-sm sm:text-lg animate-bounce shadow-2xl">
                      <i className="fas fa-play ml-1"></i>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="absolute top-0 left-0 h-full w-12 sm:w-24 bg-gradient-to-r from-[#020617] to-transparent pointer-events-none"></div>
          <div className="absolute top-0 right-0 h-full w-12 sm:w-24 bg-gradient-to-l from-[#020617] to-transparent pointer-events-none"></div>
        </div>
      </div>

      {/* BOTTOM ACTION PILLAR */}
      <div className="relative z-10 w-full max-w-md flex flex-col gap-3 sm:gap-5 mb-10 px-6 shrink-0">
        <button 
          onClick={onStart} 
          className="bouncy-button py-5 sm:py-8 bg-gradient-to-b from-[#2cff00] to-[#16a34a] rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_8px_0_#065f46] sm:shadow-[0_12px_0_#065f46] border-t border-white/50 active:translate-y-2 active:shadow-none"
        >
          <span className="text-xl sm:text-4xl font-black uppercase flex items-center justify-center gap-4 sm:gap-6 text-[#020617] tracking-[0.2em] sm:tracking-[0.25em]">
            ASCEND
          </span>
        </button>
        
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <button onClick={onShop} className="bouncy-button h-12 sm:h-16 bg-[#312E81]/40 backdrop-blur-3xl border border-white/20 rounded-xl sm:rounded-2xl text-[10px] sm:text-[13px] font-black uppercase text-white hover:bg-white/10 flex items-center justify-center gap-2 sm:gap-4 shadow-xl">
            <i className="fas fa-shopping-cart text-[#2cff00] text-sm sm:text-lg"></i>
            ARMORY
          </button>
          <button onClick={onInventory} className="bouncy-button h-12 sm:h-16 bg-[#312E81]/40 backdrop-blur-3xl border border-white/20 rounded-xl sm:rounded-2xl text-[10px] sm:text-[13px] font-black uppercase text-white hover:bg-white/10 flex items-center justify-center gap-2 sm:gap-4 shadow-xl">
            <i className="fas fa-vault text-[#2cff00] text-sm sm:text-lg"></i>
            VAULT
          </button>
        </div>
      </div>

      <div className="relative z-10 pb-8 text-center text-white/10 font-black uppercase tracking-[0.5em] text-[8px] pointer-events-none">
         9939777 • RAY-ZENITH STUDIOS
      </div>
    </div>
  );
};

export default Lobby;
