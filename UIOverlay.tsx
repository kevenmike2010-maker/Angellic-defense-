
import React, { useState } from 'react';
import { GameState, TowerType, TowerData, UpgradePath } from '../types';
import { TOWER_CONFIGS, COLORS, LEVELS } from '../constants';

interface UIOverlayProps {
  gameState: GameState;
  towers: TowerData[];
  onPlaceTower: (type: TowerType) => void;
  onStartWave: () => void;
  onUpgrade: (path: UpgradePath) => void;
  onUseAbility: () => void;
  onSummonEgg: () => void;
  onExit: () => void;
  onToggleFullscreen: () => void;
  selectedTowerId: string | null;
  onSelectTower: (id: string | null) => void;
  onCancelPlacement: () => void;
  isPlacingSummon: boolean;
  isBossLevel: boolean;
  isHardLevel: boolean;
  costMultiplier: number;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ 
  gameState, 
  onPlaceTower, 
  onStartWave,
  onUpgrade,
  onUseAbility,
  onSummonEgg,
  onExit,
  selectedTowerId,
  onSelectTower,
  towers,
  isPlacingSummon,
  isBossLevel,
  isHardLevel,
  costMultiplier
}) => {
  const [activeInfoPath, setActiveInfoPath] = useState<UpgradePath | null>(null);
  const selectedTower = towers.find(t => t.id === selectedTowerId);
  const showWaveButton = !gameState.isWaveActive;
  const currentLvl = LEVELS.find(l => l.id === gameState.selectedLevelId)!;

  const handleToggleInfo = (e: React.MouseEvent, path: UpgradePath) => {
    e.stopPropagation();
    setActiveInfoPath(activeInfoPath === path ? null : path);
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-[50] flex flex-col items-center justify-between p-2 pb-4 sm:p-4 sm:pb-6" onClick={() => setActiveInfoPath(null)}>
      
      {/* TOP COMPACT STATS */}
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 bg-slate-900/80 backdrop-blur-xl px-3 py-2 sm:px-5 sm:py-2.5 rounded-full border border-white/10 shadow-2xl mt-safe">
        <button onClick={onExit} className="text-blue-400 hover:text-white p-2 active:scale-90 transition-transform">
          <i className="fas fa-home text-sm sm:text-base"></i>
        </button>
        <div className="flex items-center gap-3 sm:gap-6">
          <StatCompact icon="fa-bolt" value={gameState.seeds} color="text-[#2cff00]" label="STRENGTH" />
          <StatCompact icon="fa-heart" value={gameState.lives} color="text-rose-400" label="SANCTITY" />
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="text-[9px] sm:text-[10px] font-black text-slate-400 tracking-widest uppercase leading-none">WAVE {gameState.wave}/{currentLvl.maxWaves}</span>
              {costMultiplier > 1 && <i className="fas fa-arrow-trend-up text-red-400 text-[8px] animate-pulse"></i>}
            </div>
            {isBossLevel && (
               <span className="text-[7px] font-black text-amber-400 uppercase tracking-tighter animate-pulse mt-0.5">BOSS LEVEL</span>
            )}
          </div>
        </div>
      </div>

      {/* CENTER WAVE CONTROL */}
      {showWaveButton && gameState.wave < currentLvl.maxWaves && (
        <div className="pointer-events-auto flex flex-col items-center gap-4">
          {(isBossLevel || isHardLevel) && (
             <div className="bg-rose-600/20 border border-rose-500/30 px-5 py-1.5 rounded-full animate-bounce">
                <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">THREAT IMMINENT</span>
             </div>
          )}
          <button 
            onClick={onStartWave} 
            className="bouncy-button h-14 sm:h-16 px-8 sm:px-12 bg-[#2cff00] text-[#020617] rounded-[2rem] shadow-[0_6px_0_#065f46] border-t border-white/30 font-black text-base sm:text-lg uppercase tracking-widest"
          >
            {gameState.wave === 0 ? 'START ASCENT' : 'NEXT WAVE'}
          </button>
        </div>
      )}

      {/* BOTTOM HUD PILLAR */}
      <div className="pointer-events-auto flex flex-col items-center gap-3 sm:gap-4 w-full max-w-md px-2">
        
        {/* Upgrade Panel */}
        {selectedTower && (
          <div 
            key={selectedTowerId} 
            className="bg-slate-900/95 backdrop-blur-2xl border-2 border-white/10 rounded-[2rem] p-3 sm:p-4 shadow-2xl flex flex-col gap-3 w-full animate-in slide-in-from-bottom-6 upgrade-container-active relative"
            onClick={(e) => e.stopPropagation()}
          >
            {activeInfoPath && (
              <div className="absolute inset-0 bg-slate-950/98 backdrop-blur-md rounded-[2rem] z-20 p-6 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-200 border-2 border-[#2cff00]">
                 <div className="w-12 h-12 rounded-full bg-[#2cff00]/20 flex items-center justify-center mb-3 border border-[#2cff00]/40">
                    <i className="fas fa-scroll text-[#2cff00] text-xl"></i>
                 </div>
                 <h4 className="text-[#2cff00] font-black text-sm uppercase tracking-widest mb-2">
                    {TOWER_CONFIGS[selectedTower.type].upgrades[activeInfoPath].name}
                 </h4>
                 <p className="text-white text-xs font-bold italic px-6 leading-normal opacity-90">
                    {TOWER_CONFIGS[selectedTower.type].upgrades[activeInfoPath].desc}
                 </p>
                 <button 
                   onClick={() => setActiveInfoPath(null)}
                   className="mt-4 px-8 py-2.5 bg-white text-slate-950 rounded-full font-black text-[10px] uppercase tracking-widest bouncy-button shadow-lg"
                 >
                   CLOSE
                 </button>
              </div>
            )}

            <div className="flex justify-between items-center px-2">
              <span className="text-[10px] sm:text-xs font-black uppercase text-[#2cff00] tracking-[0.3em] flex items-center gap-2">
                <i className={`fas ${TOWER_CONFIGS[selectedTower.type].icon}`}></i>
                {TOWER_CONFIGS[selectedTower.type].name}
              </span>
              <button onClick={() => { onSelectTower(null); setActiveInfoPath(null); }} className="text-slate-500 hover:text-white p-2"><i className="fas fa-times text-sm"></i></button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
               <div className="relative group flex flex-col">
                  <UpgradeBtn 
                    label={TOWER_CONFIGS[selectedTower.type].upgrades[UpgradePath.PATH_A].name} 
                    level={selectedTower.upgrades[UpgradePath.PATH_A]} 
                    cost={Math.round(TOWER_CONFIGS[selectedTower.type].cost * 0.7 * Math.pow(1.95, selectedTower.upgrades[UpgradePath.PATH_A]) * costMultiplier)} 
                    onClick={() => onUpgrade(UpgradePath.PATH_A)} 
                    color="bg-[#2cff00]" 
                  />
                  <button 
                    onClick={(e) => handleToggleInfo(e, UpgradePath.PATH_A)}
                    className="absolute top-2 right-2 w-7 h-7 bg-white/10 rounded-full flex items-center justify-center text-[10px] text-white/50 hover:text-[#2cff00] hover:bg-white/20 z-10"
                  >
                    <i className="fas fa-info"></i>
                  </button>
               </div>
               
               <div className="relative group flex flex-col">
                  <UpgradeBtn 
                    label={TOWER_CONFIGS[selectedTower.type].upgrades[UpgradePath.PATH_B].name} 
                    level={selectedTower.upgrades[UpgradePath.PATH_B]} 
                    cost={Math.round(TOWER_CONFIGS[selectedTower.type].cost * 0.7 * Math.pow(1.95, selectedTower.upgrades[UpgradePath.PATH_B]) * costMultiplier)} 
                    onClick={() => onUpgrade(UpgradePath.PATH_B)} 
                    color="bg-amber-400" 
                  />
                  <button 
                    onClick={(e) => handleToggleInfo(e, UpgradePath.PATH_B)}
                    className="absolute top-2 right-2 w-7 h-7 bg-white/10 rounded-full flex items-center justify-center text-[10px] text-white/50 hover:text-amber-400 hover:bg-white/20 z-10"
                  >
                    <i className="fas fa-info"></i>
                  </button>
               </div>
            </div>
          </div>
        )}

        {/* TRUMPESIX Resonance Bar + DIVINE EGG SUMMON */}
        <div className="flex items-center gap-3 w-full">
          <div className="bg-slate-900/80 border border-white/5 rounded-full pl-4 pr-2 py-2.5 flex items-center flex-1 gap-3 shadow-xl">
            <span className="text-[8px] font-black text-[#2cff00] tracking-widest uppercase">POWER</span>
            <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-[#2cff00] shadow-[0_0_10px_#2cff00] transition-all duration-300" style={{ width: `${gameState.praiseCombo}%` }} />
            </div>
          </div>

          <button 
            disabled={!gameState.ability.ready}
            onClick={onUseAbility}
            className={`h-11 sm:h-12 px-5 rounded-2xl flex items-center justify-center border transition-all gap-2 ${gameState.ability.ready ? 'bg-[#2cff00] border-white text-[#020617] animate-pulse shadow-[0_0_20px_rgba(44,255,0,0.6)]' : 'bg-slate-900 border-slate-700 text-slate-600'}`}
          >
            <i className="fas fa-crown text-xs"></i>
            <span className="text-[9px] font-black uppercase tracking-widest">TRUMPESIX</span>
          </button>

          {isBossLevel && (
            <button 
              onClick={onSummonEgg}
              disabled={!gameState.ability.summonReady || isPlacingSummon}
              className={`h-11 sm:h-12 px-5 rounded-2xl flex items-center justify-center border transition-all gap-2 ${gameState.ability.summonReady ? 'bg-amber-400 border-white text-slate-950 animate-bounce' : 'bg-slate-900 border-slate-700 text-slate-600'}`}
            >
              <i className="fas fa-egg text-xs"></i>
              <span className="text-[9px] font-black uppercase tracking-widest">{isPlacingSummon ? 'DROPPING...' : 'SUMMON'}</span>
            </button>
          )}
        </div>

        {/* TOWER DECK */}
        <div className="bg-slate-900/95 backdrop-blur-3xl p-2 rounded-[2rem] border border-white/10 shadow-2xl flex justify-center items-center gap-2 w-full">
          {gameState.selectedTowerTypes.map((type) => {
            const config = TOWER_CONFIGS[type];
            const actualCost = Math.round(config.cost * costMultiplier);
            const canAfford = gameState.seeds >= actualCost;
            return (
              <button 
                key={type} 
                onClick={() => onPlaceTower(type)} 
                disabled={!canAfford} 
                className={`bouncy-button h-14 sm:h-16 flex-1 min-w-[75px] max-w-[110px] rounded-2xl flex flex-col items-center justify-center p-1 gap-1 transition-all ${!canAfford ? 'opacity-30 grayscale' : 'bg-slate-800 border border-white/10 hover:bg-slate-700'}`}
              >
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-slate-950 flex items-center justify-center shrink-0">
                  <i className={`fas ${config.icon} text-[10px] sm:text-xs`} style={{ color: config.color }}></i>
                </div>
                <div className={`px-2 py-0.5 rounded-full text-white font-black text-[8px] sm:text-[9px] shadow-lg leading-none ${costMultiplier > 1 ? 'bg-rose-600' : 'bg-blue-600'}`}>
                  {actualCost}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const StatCompact = ({ icon, value, color, label }: { icon: string, value: number, color: string, label: string }) => (
  <div className="flex items-center gap-2">
    <i className={`fas ${icon} text-xs sm:text-sm ${color}`}></i>
    <div className="flex flex-col leading-none">
       <span className="text-[7px] font-black text-slate-500 uppercase tracking-tighter mb-0.5">{label}</span>
       <span className="text-xs sm:text-sm font-black text-white tracking-tighter">{value.toLocaleString()}</span>
    </div>
  </div>
);

const UpgradeBtn = ({ label, level, cost, onClick, color }: any) => (
  <button onClick={onClick} disabled={level >= 5} className="bouncy-button flex flex-col p-3 sm:p-4 bg-slate-800 rounded-2xl border border-white/5 text-left w-full relative overflow-hidden group">
    <div className="flex justify-between items-center mb-2">
      <span className="text-[8px] font-black text-slate-400 uppercase truncate tracking-widest pr-6 leading-none">{label}</span>
      <span className="text-[9px] font-black text-[#2cff00] leading-none">{level >= 5 ? 'MAX' : cost}</span>
    </div>
    <div className="flex gap-1 h-1.5 w-full">
      {[1,2,3,4,5].map(i => <div key={i} className={`flex-1 rounded-full ${i <= level ? color : 'bg-slate-700'}`}></div>)}
    </div>
    {level < 5 && <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors pointer-events-none" />}
  </button>
);

export default UIOverlay;
