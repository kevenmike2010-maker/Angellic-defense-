
import React, { useEffect, useState } from 'react';
import { BOSS_METADATA } from '../constants';

interface BossIntroProps {
  wave: number;
  onConfirm: () => void;
}

const BossIntro: React.FC<BossIntroProps> = ({ wave, onConfirm }) => {
  const boss = BOSS_METADATA[wave];
  const [timeLeft, setTimeLeft] = useState(2);

  useEffect(() => {
    if (!boss) return;

    // 2-second automatic timer as requested
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onConfirm();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [boss, onConfirm]);

  if (!boss) return null;

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/80 backdrop-blur-3xl p-6">
      <div className="relative max-w-4xl w-full flex flex-col items-center animate-in zoom-in duration-500">
        {/* Background Aura */}
        <div 
          className="absolute inset-0 blur-[120px] opacity-30 rounded-full"
          style={{ backgroundColor: '#3b82f6' }} 
        />

        <div className="relative flex flex-col items-center text-center">
          <div className="mb-4 flex flex-col items-center gap-2">
            <span className="text-amber-400 font-black tracking-[0.5em] text-sm uppercase">Threat Detected</span>
            <div className="h-1.5 w-48 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-400 transition-all duration-1000 ease-linear" 
                style={{ width: `${(timeLeft / 2) * 100}%` }}
              />
            </div>
          </div>
          
          <h1 className="text-6xl sm:text-8xl md:text-9xl font-black text-white uppercase tracking-tighter leading-none mb-6 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
            {boss.name}
          </h1>

          <div className="flex items-center justify-center mb-12">
             <div 
               className="w-40 h-40 sm:w-60 sm:h-60 rounded-full flex items-center justify-center border-4 border-white/10 shadow-2xl relative overflow-hidden"
               style={{ background: `radial-gradient(circle at center, rgba(59, 130, 246, 0.3), transparent)` }}
             >
                <div 
                   className="w-3/4 h-3/4 rounded-full shadow-[0_0_50px_rgba(255,255,255,0.2)] animate-pulse"
                   style={{ background: `radial-gradient(circle at 30% 30%, #fff 0%, #3b82f6 50%, #000 100%)` }}
                />
             </div>
          </div>

          <div className="max-w-2xl">
            <p className="text-xl sm:text-2xl font-bold text-slate-300 leading-relaxed italic">
              "{boss.description}"
            </p>
          </div>

          <button 
            onClick={onConfirm}
            className="mt-16 px-16 py-6 bg-white text-black rounded-full font-black text-2xl uppercase tracking-widest bouncy-button shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
          >
            ENGAGING IN {timeLeft}s...
          </button>
        </div>
      </div>
      
      {/* Decorative scan lines */}
      <div className="fixed inset-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
    </div>
  );
};

export default BossIntro;
