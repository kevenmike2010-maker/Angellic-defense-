
import React from 'react';
import { TowerType } from '../types';
import { TOWER_CONFIGS } from '../constants';

interface InventoryProps {
  onBack: () => void;
  unlockedVariants: TowerType[];
  selectedTowerTypes: TowerType[];
  onToggleSelection: (type: TowerType) => void;
}

const Inventory: React.FC<InventoryProps> = ({ 
  onBack, 
  unlockedVariants, 
  selectedTowerTypes, 
  onToggleSelection 
}) => {
  return (
    <div className="absolute inset-0 z-[120] flex flex-col bg-[#010409] text-white p-6 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 shrink-0">
        <button onClick={onBack} className="bouncy-button text-4xl text-blue-400 p-2"><i className="fas fa-circle-left"></i></button>
        <div className="text-center">
          <h1 className="text-3xl font-black uppercase tracking-tighter text-blue-400 leading-none">THE VAULT</h1>
          <p className="text-[11px] font-black tracking-[0.2em] uppercase opacity-40 mt-1">SELECT YOUR ARSENAL (5 MAX)</p>
        </div>
        <div className="bg-slate-900/80 px-5 py-2.5 rounded-full border border-white/10 flex items-center gap-3 shadow-lg">
           <span className="text-2xl font-black text-blue-400 leading-none">{selectedTowerTypes.length}</span>
           <span className="text-[10px] font-black opacity-30 uppercase tracking-widest">/ 5</span>
        </div>
      </div>

      {/* Grid Container */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto w-full pb-16">
          {Object.values(TowerType).map((type) => {
            const config = TOWER_CONFIGS[type];
            const isUnlocked = unlockedVariants.includes(type);
            const isSelected = selectedTowerTypes.includes(type);
            
            return (
              <div 
                key={type} 
                onClick={() => isUnlocked && onToggleSelection(type)}
                className={`relative p-8 rounded-[2.5rem] border-2 flex flex-col items-center text-center shadow-2xl transition-all group ${
                  isUnlocked 
                    ? isSelected 
                      ? 'bg-blue-600/10 border-blue-500 scale-[1.02] ring-8 ring-blue-500/5' 
                      : 'bg-slate-900 border-slate-700 cursor-pointer hover:border-slate-500' 
                    : 'bg-black/40 border-slate-800 grayscale cursor-not-allowed'
                }`}
              >
                {/* Selection Marker */}
                {isUnlocked && isSelected && (
                   <div className="absolute top-5 right-5 w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center shadow-2xl animate-in zoom-in">
                      <i className="fas fa-check text-white text-lg"></i>
                   </div>
                )}

                <div className={`w-28 h-28 rounded-full flex items-center justify-center mb-6 border-2 transition-all ${
                  isUnlocked ? 'bg-slate-800 border-slate-700 shadow-inner' : 'bg-slate-900 border-slate-800'
                }`}>
                  <i className={`fas ${config.icon} text-5xl`} style={{ color: isUnlocked ? config.color : '#222' }}></i>
                </div>

                <h3 className="text-2xl font-black mb-2 uppercase tracking-tight leading-none">{config.name}</h3>
                <p className="text-sm font-bold opacity-40 mb-8 leading-tight px-4 italic">"{config.description}"</p>
                
                {!isUnlocked ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 rounded-[2.5rem] backdrop-blur-sm">
                     <i className="fas fa-lock text-5xl text-white/10 mb-4"></i>
                     <span className="text-xs font-black uppercase tracking-widest text-white/30">Dormant</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 w-full">
                    <div className="bg-blue-500/10 p-4 rounded-2xl border border-blue-500/10">
                      <span className="text-[10px] font-black uppercase block opacity-30 tracking-[0.2em] mb-1">POWER</span>
                      <span className="text-2xl font-black text-blue-400">{config.damage}</span>
                    </div>
                    <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/10">
                      <span className="text-[10px] font-black uppercase block opacity-30 tracking-[0.2em] mb-1">RATE</span>
                      <span className="text-2xl font-black text-amber-400">{config.fireRate.toFixed(1)}</span>
                    </div>
                  </div>
                )}
                
                {isUnlocked && (
                  <div className={`mt-8 text-xs font-black uppercase tracking-widest py-3 px-8 rounded-full border transition-all ${
                    isSelected ? 'bg-blue-600 text-white border-blue-400 shadow-lg' : 'bg-slate-800 text-slate-500 border-slate-700'
                  }`}>
                    {isSelected ? 'IN DECK' : 'SELECT'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 shrink-0 text-center text-white/5 font-black uppercase tracking-[1em] text-[10px] pb-4">
         DIVINE PROTOCOL 1.5 • MOBILE OPTIMIZED
      </div>
    </div>
  );
};

export default Inventory;
