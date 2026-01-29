
import React, { useState } from 'react';
import { COLORS, TOWER_CONFIGS } from '../constants';
import { TowerType } from '../types';

interface VictoryProps {
  levelIndex: number;
  gemsEarned: number;
  coinsEarned: number;
  onLobby: () => void;
  onNext: () => void;
  onOpenBox: () => { tower: TowerType | null, coins: number, gems: number };
}

const Victory: React.FC<VictoryProps> = ({ levelIndex, gemsEarned, coinsEarned, onLobby, onNext, onOpenBox }) => {
  const [boxOpened, setBoxOpened] = useState(false);
  const [reward, setReward] = useState<{ tower: TowerType | null, coins: number, gems: number } | null>(null);

  const handleOpenBox = () => {
    if (boxOpened) return;
    const res = onOpenBox();
    setReward(res);
    setBoxOpened(true);
  };

  return (
    <div className="absolute inset-0 z-[600] flex flex-col items-center justify-center bg-[#020617] overflow-hidden p-6 animate-in fade-in duration-1000">
      
      {/* HEAVENLY BACKGROUND */}
      <div className="heavenly-clouds">
        <div className="cloud w-[400px] h-[200px] top-[10%] left-[-10%]" style={{ animationDelay: '0s' }}></div>
        <div className="cloud w-[600px] h-[300px] top-[40%] left-[-20%]" style={{ animationDelay: '-15s' }}></div>
        <div className="cloud w-[500px] h-[250px] top-[70%] left-[-15%]" style={{ animationDelay: '-30s' }}></div>
      </div>
      
      <div className="absolute inset-0 pointer-events-none">
         <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#312E81] via-[#1e1b4b] to-[#020617]" />
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#2cff00]/10 blur-[150px] rounded-full animate-pulse" />
      </div>

      {/* CONTENT */}
      <div className="relative z-10 flex flex-col items-center text-center animate-in zoom-in slide-in-from-bottom-10 duration-700">
        <div className="animate-floating mb-6">
          <i className="fas fa-crown text-6xl sm:text-8xl mb-4" style={{ color: COLORS.LEMON_YELLOW }}></i>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white uppercase tracking-tighter leading-none mb-1">ASCENSION</h1>
        <h2 className="text-6xl sm:text-8xl font-black uppercase italic leading-none drop-shadow-[0_0_30px_rgba(44,255,0,0.5)]" style={{ color: COLORS.EMERALD_GREEN }}>COMPLETE</h2>
        
        {levelIndex === 30 && !boxOpened && (
          <div className="mt-8 mb-4 p-8 bg-slate-900/90 border-4 border-amber-400 rounded-[3rem] animate-bounce cursor-pointer flex flex-col items-center gap-4 group" onClick={handleOpenBox}>
            <i className="fas fa-box-open text-6xl text-amber-400 group-hover:scale-110 transition-transform"></i>
            <span className="text-xl font-black text-white uppercase tracking-widest">CLAIM DIVINE REWARD</span>
          </div>
        )}

        {boxOpened && reward && (
          <div className="mt-8 mb-4 p-8 bg-slate-900 border-4 border-[#2cff00] rounded-[3rem] animate-in zoom-in flex flex-col items-center gap-6 shadow-[0_0_50px_rgba(44,255,0,0.4)]">
             <div className="flex flex-col items-center">
                <span className="text-xs font-black text-[#2cff00] uppercase tracking-[0.4em] mb-4">REWARD UNLOCKED</span>
                {reward.tower ? (
                  <div className="flex flex-col items-center">
                    <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center border-2 border-[#2cff00] mb-2">
                       <i className={`fas ${TOWER_CONFIGS[reward.tower].icon} text-4xl`} style={{ color: TOWER_CONFIGS[reward.tower].color }}></i>
                    </div>
                    <span className="text-2xl font-black text-white uppercase">{TOWER_CONFIGS[reward.tower].name}</span>
                  </div>
                ) : (
                  <span className="text-lg font-black text-white italic">ALL TOWERS ALREADY PURIFIED</span>
                )}
             </div>
             <div className="flex gap-4">
                <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full border border-white/10">
                   <i className="fas fa-coins text-amber-400"></i>
                   <span className="font-black text-white">+{reward.coins}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full border border-white/10">
                   <i className="fas fa-gem text-blue-400"></i>
                   <span className="font-black text-white">+{reward.gems}</span>
                </div>
             </div>
          </div>
        )}

        <div className="mt-8 mb-12 flex flex-col gap-4 items-center">
          <div className="flex gap-4">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 px-8 py-4 rounded-[2rem] flex flex-col items-center gap-1 shadow-2xl">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#2cff00]">COINS PURIFIED</span>
              <div className="flex items-center gap-3">
                <i className="fas fa-coins text-amber-400 text-xl"></i>
                <span className="text-3xl font-black text-white">+{coinsEarned.toLocaleString()}</span>
              </div>
            </div>
            {gemsEarned > 0 && (
              <div className="bg-blue-600/10 backdrop-blur-xl border border-blue-400/20 px-8 py-4 rounded-[2rem] flex flex-col items-center gap-1 shadow-2xl animate-pulse">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">DIVINE GEMS EARNED</span>
                <div className="flex items-center gap-3">
                  <i className="fas fa-gem text-blue-400 text-xl"></i>
                  <span className="text-3xl font-black text-white">+{gemsEarned}</span>
                </div>
              </div>
            )}
          </div>
          <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.5em] text-white/30">LEVEL {levelIndex} SECURED • ZENITH REACHED</p>
        </div>

        <div className="flex flex-row gap-4 w-full max-w-lg items-center">
          <button 
            onClick={onLobby}
            className="bouncy-button flex-1 py-5 bg-[#312E81]/40 backdrop-blur-md border border-white/10 rounded-[1.5rem] text-[10px] sm:text-xs font-black uppercase text-white/80 tracking-[0.2em] hover:bg-[#312E81]/60 transition-colors shadow-xl"
          >
            <i className="fas fa-home mr-2 text-blue-400"></i>
            SANCTUARY
          </button>

          <button 
            onClick={onNext}
            className="bouncy-button flex-[1.5] py-5 sm:py-6 bg-gradient-to-b from-[#2cff00] to-[#16a34a] rounded-[2rem] shadow-[0_8px_0_#065f46] border-t border-white/40 active:translate-y-1 active:shadow-none"
          >
            <span className="text-sm sm:text-lg font-black uppercase flex items-center justify-center gap-3 text-[#020617] tracking-widest">
              NEXT ASCENT
              <i className="fas fa-arrow-right"></i>
            </span>
          </button>
        </div>
      </div>

      <div className="absolute bottom-4 text-center text-white/10 font-black uppercase tracking-[0.5em] text-[8px] pointer-events-none">
         9939777RESTORETHEEMERALDTHEME • RAY-ZENITH STUDIOS
      </div>
    </div>
  );
};

export default Victory;
