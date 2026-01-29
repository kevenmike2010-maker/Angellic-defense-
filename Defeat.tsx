
import React from 'react';
import { COLORS } from '../constants';

interface DefeatProps {
  wave: number;
  gemsEarned: number;
  onLobby: () => void;
  onRetry: () => void;
}

const Defeat: React.FC<DefeatProps> = ({ wave, gemsEarned, onLobby, onRetry }) => {
  return (
    <div className="absolute inset-0 z-[600] flex flex-col items-center justify-center bg-[#020617] overflow-hidden p-6 animate-in fade-in duration-500">
      
      <div className="absolute inset-0 pointer-events-none">
         <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-rose-950/60 via-[#020617] to-[#020617]" />
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-600/10 blur-[150px] rounded-full" />
      </div>

      {/* CONTENT */}
      <div className="relative z-10 flex flex-col items-center text-center animate-in zoom-in duration-500">
        <div className="mb-6 opacity-80 animate-pulse">
          <i className="fas fa-skull-crossbones text-7xl sm:text-9xl text-rose-600 mb-4 drop-shadow-[0_0_30px_rgba(225,29,72,0.8)]"></i>
        </div>

        <h1 className="text-5xl sm:text-8xl font-black text-white uppercase tracking-tighter leading-none mb-1 drop-shadow-lg">YOU LOSS</h1>
        <h2 className="text-xl sm:text-3xl font-black uppercase text-rose-500 tracking-[0.4em] mb-12">SANCTUARY BREACHED</h2>
        
        <div className="mt-4 mb-16 flex flex-col gap-4 items-center scale-110">
          <div className="bg-slate-900/90 backdrop-blur-3xl border-2 border-rose-500/20 px-12 py-8 rounded-[3rem] flex flex-col items-center gap-2 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-1">DIVINE GEMS SECURED</span>
            <div className="flex items-center gap-4">
              <i className="fas fa-gem text-blue-400 text-3xl"></i>
              <span className="text-5xl font-black text-white">+{gemsEarned}</span>
            </div>
            <div className="h-px w-24 bg-white/10 my-4" />
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-rose-500/60">END WAVE: {wave}</p>
          </div>
        </div>

        <div className="flex flex-row gap-4 w-full max-w-lg items-center">
          <button 
            onClick={onLobby}
            className="bouncy-button flex-1 py-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-[1.8rem] text-[10px] sm:text-xs font-black uppercase text-white/60 tracking-[0.3em] hover:bg-white/10 transition-colors"
          >
            SANCTUARY
          </button>

          <button 
            onClick={onRetry}
            className="bouncy-button flex-[1.5] py-6 sm:py-7 bg-gradient-to-b from-rose-500 to-rose-700 rounded-[2.2rem] shadow-[0_10px_0_#4c0519] border-t border-white/40 active:translate-y-1 active:shadow-none"
          >
            <span className="text-sm sm:text-xl font-black uppercase flex items-center justify-center gap-4 text-white tracking-[0.2em]">
              RETRY ASCENT
              <i className="fas fa-rotate-right"></i>
            </span>
          </button>
        </div>
      </div>

      <div className="absolute bottom-6 text-center text-white/10 font-black uppercase tracking-[0.5em] text-[10px] pointer-events-none">
         9939777 • RAY-ZENITH STUDIOS • DEFEAT_V3
      </div>
    </div>
  );
};

export default Defeat;
