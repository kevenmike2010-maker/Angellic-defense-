
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, TowerType, TowerData, Point, UpgradePath, GameView, PlayerType, AbilityState } from './types';
import { TOWER_CONFIGS, COLORS, BOSS_METADATA, PLAYER_CONFIGS, LEVELS, SECTIONS, ZENITH_GEMS_PER_WAVE } from './constants';
import GameEngine from './components/GameEngine';
import UIOverlay from './components/UIOverlay';
import Lobby from './components/Lobby';
import Shop from './components/Shop';
import Inventory from './components/Inventory';
import IntroVideo from './components/IntroVideo';
import Victory from './components/Victory';
import Defeat from './components/Defeat';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    seeds: 500,
    praiseCombo: 0,
    comboMultiplier: 1.0,
    lives: 300,
    wave: 0,
    isWaveActive: false,
    isPaused: false,
    selectedTowerId: null,
    view: GameView.INTRO,
    totalCoins: Number(localStorage.getItem('hh_coins')) || 0, 
    totalGems: Number(localStorage.getItem('hh_gems')) || 0, // Set to 0 as requested
    unlockedVariants: JSON.parse(localStorage.getItem('hh_towers') || '[ "PENITENT", "DAWN", "ZEAL" ]'), 
    selectedTowerTypes: JSON.parse(localStorage.getItem('hh_selected_towers') || '[ "PENITENT", "DAWN", "ZEAL" ]'), 
    unlockedPlayers: [PlayerType.GABRIEL, PlayerType.MICHAEL],
    selectedPlayer: PlayerType.GABRIEL,
    damageModifier: 1.0,
    selectedLevelId: LEVELS[0].id,
    selectedSectionId: SECTIONS[0].id,
    unlockedLevelIndex: Number(localStorage.getItem('hh_unlocked_lvl')) || 1,
    ability: { cooldown: 0, maxCooldown: 30000, ready: false, summonReady: false, summonCooldown: 0 } 
  });

  const [towers, setTowers] = useState<TowerData[]>([]);
  const [placingTower, setPlacingTower] = useState<TowerType | null>(null);
  const [isPlacingSummon, setIsPlacingSummon] = useState(false);
  const [isPortrait, setIsPortrait] = useState(window.innerHeight > window.innerWidth);
  
  const [lastGameReward, setLastGameReward] = useState({ coins: 0, gems: 0 });
  
  const currentLevel = LEVELS.find(l => l.id === gameState.selectedLevelId) || LEVELS[0];
  const currentSection = SECTIONS.find(s => s.id === currentLevel.sectionId)!;
  const costMult = currentSection.costMultiplier || 1.0;
  
  const isBossWave = currentLevel.maxWaves > 7 && (gameState.wave % 10 === 0 || gameState.wave === currentLevel.maxWaves);
  const isHardLevel = currentLevel.difficulty === 'DIVINE' || currentLevel.difficulty === 'ETERNAL' || currentLevel.difficulty === 'OMEGA';

  const engineRef = useRef<{ 
    startSpawning: (wave: number) => void, 
    activateTrumpesix: (dmg: number) => void,
    resetEngine: () => void,
    dropDivineEgg: (pos: Point) => void
  } | null>(null);

  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    localStorage.setItem('hh_towers', JSON.stringify(gameState.unlockedVariants));
    localStorage.setItem('hh_selected_towers', JSON.stringify(gameState.selectedTowerTypes));
    localStorage.setItem('hh_coins', gameState.totalCoins.toString());
    localStorage.setItem('hh_gems', gameState.totalGems.toString());
  }, [gameState.unlockedVariants, gameState.selectedTowerTypes, gameState.totalCoins, gameState.totalGems]);

  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
      if (portrait && gameState.view === GameView.PLAYING) {
        setGameState(prev => ({ ...prev, isPaused: true }));
      }
    };
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    checkOrientation();
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, [gameState.view]);

  useEffect(() => {
    if (!bgMusicRef.current) {
      bgMusicRef.current = new Audio("https://res.cloudinary.com/dynnrhsvx/video/upload/v1768933331/VORTEX_LIBERATED_432Hz_ANGELIC_DEFENSE_MUSI_ctaxyr.wav");
      bgMusicRef.current.loop = true;
      bgMusicRef.current.volume = 0.45;
    }
    if (gameState.view !== GameView.INTRO) {
      bgMusicRef.current.play().catch(() => {
        const playOnce = () => { bgMusicRef.current?.play(); window.removeEventListener('click', playOnce); };
        window.addEventListener('click', playOnce);
      });
    }
    return () => { if (gameState.view === GameView.INTRO) bgMusicRef.current?.pause(); };
  }, [gameState.view]);

  useEffect(() => {
    if (gameState.view !== GameView.PLAYING) return;
    const timer = setInterval(() => {
      setGameState(prev => {
        if (prev.isPaused) return prev;
        const comboLoss = 0.25;
        const comboGainBonus = prev.selectedPlayer === PlayerType.RAPHAEL ? 1.5 : 1.0;
        
        let nextCooldown = prev.ability.cooldown;
        let isReady = prev.ability.ready;
        if (!isReady) {
           nextCooldown = Math.min(prev.ability.maxCooldown, prev.ability.cooldown + 100);
           if (nextCooldown >= prev.ability.maxCooldown) isReady = true;
        }

        let nextSummonCD = prev.ability.summonCooldown;
        let isSummonReady = prev.ability.summonReady;
        if (!isSummonReady && isBossWave) {
          nextSummonCD = Math.min(60000, nextSummonCD + 100); 
          if (nextSummonCD >= 60000) isSummonReady = true;
        }

        return {
          ...prev,
          praiseCombo: Math.max(0, prev.praiseCombo - comboLoss),
          comboMultiplier: 1.0 + (Math.floor(prev.praiseCombo / 10) * 0.2 * comboGainBonus),
          ability: { ...prev.ability, cooldown: nextCooldown, ready: logicSquadReady(prev), summonReady: isSummonReady, summonCooldown: nextSummonCD }
        };
      });
    }, 100);
    return () => clearInterval(timer);
  }, [gameState.view, isBossWave]);

  const logicSquadReady = (prev: GameState) => prev.ability.cooldown >= prev.ability.maxCooldown;

  const handleStartGame = () => {
    engineRef.current?.resetEngine();
    setTowers([]);
    const baseStrength = 500;
    setGameState(prev => ({
      ...prev,
      view: GameView.PLAYING,
      seeds: baseStrength, 
      lives: 300 + (prev.selectedPlayer === PlayerType.MICHAEL ? 250 : 0),
      damageModifier: prev.selectedPlayer === PlayerType.URIEL ? 1.35 : 1.0,
      wave: 0,
      praiseCombo: 0,
      isWaveActive: false,
      isPaused: false,
      ability: { ...prev.ability, cooldown: 0, ready: false, summonReady: false, summonCooldown: 0 }
    }));
  };

  const handleLevel30Reward = () => {
    const forbiddenTowers = [
      TowerType.CHERUBIM, 
      TowerType.SERAPHIM, 
      TowerType.MICHAEL_TOWER, 
      TowerType.ARCHANGEL_BLADE 
    ];

    const eligibleLockedTowers = Object.values(TowerType).filter(t => 
      !gameState.unlockedVariants.includes(t) && 
      !forbiddenTowers.includes(t) &&
      TOWER_CONFIGS[t].shopCurrency !== 'gems'
    );
    
    let randomTower: TowerType | null = null;
    if (eligibleLockedTowers.length > 0) {
      randomTower = eligibleLockedTowers[Math.floor(Math.random() * eligibleLockedTowers.length)];
    }

    const coinReward = 250;
    const gemReward = 3;

    updateGameState({
      totalCoins: gameState.totalCoins + coinReward,
      totalGems: gameState.totalGems + gemReward,
      unlockedVariants: randomTower ? [...gameState.unlockedVariants, randomTower] : gameState.unlockedVariants
    });

    return { tower: randomTower, coins: coinReward, gems: gemReward };
  };

  const updateGameState = useCallback((updates: Partial<GameState>) => {
    setGameState(prev => {
      const newState = { ...prev, ...updates };
      const lvl = LEVELS.find(l => l.id === newState.selectedLevelId)!;
      const isZenithTrial = lvl.sectionId === 'zenith_trials';

      if (newState.lives <= 0 && newState.view === GameView.PLAYING) {
        let gemsGained = 0;
        if (isZenithTrial) gemsGained = Math.max(0, newState.wave * ZENITH_GEMS_PER_WAVE);
        const finalGems = newState.totalGems + gemsGained;
        localStorage.setItem('hh_gems', finalGems.toString());
        setLastGameReward({ coins: 0, gems: gemsGained });
        return { ...newState, view: GameView.GAMEOVER, totalGems: finalGems, isWaveActive: false, lives: 0 };
      }

      if (newState.wave >= lvl.maxWaves && !newState.isWaveActive && newState.view === GameView.PLAYING) {
        let newUnlockedIdx = newState.unlockedLevelIndex;
        if (lvl.index >= newState.unlockedLevelIndex && newState.unlockedLevelIndex < 100) {
            newUnlockedIdx = lvl.index + 1;
            localStorage.setItem('hh_unlocked_lvl', newUnlockedIdx.toString());
        }
        let coinsEarned = isZenithTrial ? 25000 : (5000 + (lvl.index * 100));
        let gemsEarned = isZenithTrial ? 100 : 0;
        const finalCoins = newState.totalCoins + coinsEarned;
        const finalGems = newState.totalGems + gemsEarned;
        localStorage.setItem('hh_coins', finalCoins.toString());
        localStorage.setItem('hh_gems', finalGems.toString());
        return { ...newState, view: GameView.VICTORY, totalCoins: finalCoins, totalGems: finalGems, unlockedLevelIndex: newUnlockedIdx };
      }
      return newState;
    });
  }, []);

  const onUpgrade = (path: UpgradePath) => {
    if (!gameState.selectedTowerId) return;
    const tower = towers.find(t => t.id === gameState.selectedTowerId);
    if (!tower || tower.upgrades[path] >= 5) return;

    const cost = Math.round(TOWER_CONFIGS[tower.type].cost * 0.7 * Math.pow(1.95, tower.upgrades[path]) * costMult);
    if (gameState.seeds < cost) return;

    const effect = TOWER_CONFIGS[tower.type].upgrades[path].effect;
    
    setTowers(prev => prev.map(t => {
      if (t.id !== tower.id) return t;
      const newTower = { ...t, upgrades: { ...t.upgrades, [path]: t.upgrades[path] + 1 } };
      
      if (effect.stat === 'damage') {
        newTower.damage = effect.multiplier ? t.damage * effect.multiplier : t.damage + (effect.add || 0);
      } else if (effect.stat === 'fireRate') {
        newTower.fireRate = effect.multiplier ? t.fireRate * effect.multiplier : t.fireRate + (effect.add || 0);
      } else if (effect.stat === 'pierce') {
        newTower.pierce = effect.multiplier ? t.pierce * effect.multiplier : t.pierce + (effect.add || 0);
      } else if (effect.stat === 'range') {
        newTower.range = effect.multiplier ? t.range * effect.multiplier : t.range + (effect.add || 0);
      }
      return newTower;
    }));

    updateGameState({ seeds: gameState.seeds - cost });
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-slate-950 font-['Outfit'] overflow-hidden">
      <div className="relative w-full h-full">
        <GameEngine 
          ref={engineRef}
          towers={towers} setTowers={setTowers}
          gameState={gameState} updateGameState={updateGameState}
          placingTower={gameState.view === GameView.PLAYING ? placingTower : null}
          placingSummon={isPlacingSummon}
          onConfirmPlacement={(pos) => {
             if (!placingTower) return;
             const config = TOWER_CONFIGS[placingTower];
             const actualCost = Math.round(config.cost * costMult);
             if (gameState.seeds < actualCost) return;
             const newTower: TowerData = {
               id: Math.random().toString(36).substr(2, 9), type: placingTower, pos, level: 1, xp: 0, maxXP: 60,
               range: config.range, damage: config.damage * gameState.damageModifier, fireRate: config.fireRate,
               pierce: config.pierce || 1, upgrades: { [UpgradePath.PATH_A]: 0, [UpgradePath.PATH_B]: 0 }, lastFired: 0, sizeMultiplier: 1.0,
               ammo: config.ammo || 30, maxAmmo: config.ammo || 30, isReloading: false, reloadStartTime: 0
             };
             setTowers(prev => [...prev, newTower]);
             setGameState(prev => ({ ...prev, seeds: prev.seeds - actualCost }));
             setPlacingTower(null);
          }}
          onConfirmSummon={(pos) => {
            engineRef.current?.dropDivineEgg(pos);
            setIsPlacingSummon(false);
            setGameState(prev => ({ ...prev, ability: { ...prev.ability, summonReady: false, summonCooldown: 0 } }));
          }}
        />

        {gameState.view === GameView.INTRO && <IntroVideo onComplete={() => updateGameState({ view: GameView.LOBBY })} />}

        {gameState.view === GameView.LOBBY && (
          <Lobby 
            onStart={handleStartGame} 
            onShop={() => updateGameState({ view: GameView.SHOP })} 
            onInventory={() => updateGameState({ view: GameView.INVENTORY })} 
            totalGems={gameState.totalGems} 
            totalCoins={gameState.totalCoins}
            selectedPlayer={gameState.selectedPlayer} 
            selectedLevelId={gameState.selectedLevelId} 
            selectedSectionId={gameState.selectedSectionId} 
            unlockedLevelIndex={gameState.unlockedLevelIndex} 
            onSelectLevel={(id) => updateGameState({ selectedLevelId: id, selectedSectionId: LEVELS.find(l => l.id === id)!.sectionId })} 
            onSelectSection={(id) => updateGameState({ selectedSectionId: id })} 
          />
        )}

        {gameState.view === GameView.SHOP && (
          <Shop 
            onBack={() => updateGameState({ view: GameView.LOBBY })}
            totalGems={gameState.totalGems}
            totalCoins={gameState.totalCoins}
            unlockedVariants={gameState.unlockedVariants}
            unlockedPlayers={gameState.unlockedPlayers}
            selectedPlayer={gameState.selectedPlayer}
            onSelectPlayer={(p) => setGameState(prev => ({ ...prev, selectedPlayer: p }))}
            onBuyTower={(v) => {
              const config = TOWER_CONFIGS[v];
              const cost = config.shopCost || 0;
              const currency = config.shopCurrency || 'coins';
              if (currency === 'gems') {
                if (gameState.totalGems >= cost) {
                   const newTotal = gameState.totalGems - cost;
                   setGameState(prev => ({ ...prev, totalGems: newTotal, unlockedVariants: [...prev.unlockedVariants, v] }));
                   localStorage.setItem('hh_gems', newTotal.toString());
                }
              } else {
                if (gameState.totalCoins >= cost) {
                  const newTotal = gameState.totalCoins - cost;
                  setGameState(prev => ({ ...prev, totalCoins: newTotal, unlockedVariants: [...prev.unlockedVariants, v] }));
                  localStorage.setItem('hh_coins', newTotal.toString());
                }
              }
            }}
            onBuyPlayer={(p) => {
              const cost = PLAYER_CONFIGS[p].shopCost || 0;
              if (gameState.totalCoins >= cost) {
                const newTotal = gameState.totalCoins - cost;
                setGameState(prev => ({ ...prev, totalCoins: newTotal, unlockedPlayers: [...prev.unlockedPlayers, p] }));
                localStorage.setItem('hh_coins', newTotal.toString());
              }
            }}
          />
        )}

        {gameState.view === GameView.INVENTORY && (
          <Inventory 
            onBack={() => updateGameState({ view: GameView.LOBBY })}
            unlockedVariants={gameState.unlockedVariants}
            selectedTowerTypes={gameState.selectedTowerTypes}
            onToggleSelection={(v) => {
               setGameState(prev => {
                 const isSelected = prev.selectedTowerTypes.includes(v);
                 if (isSelected) return { ...prev, selectedTowerTypes: prev.selectedTowerTypes.filter(t => t !== v) };
                 if (prev.selectedTowerTypes.length >= 5) return prev;
                 return { ...prev, selectedTowerTypes: [...prev.selectedTowerTypes, v] };
               });
            }}
          />
        )}

        {gameState.view === GameView.VICTORY && (
          <Victory 
            levelIndex={currentLevel.index} 
            gemsEarned={currentLevel.sectionId === 'zenith_trials' ? 100 : 0} 
            coinsEarned={currentLevel.sectionId === 'zenith_trials' ? 25000 : (5000 + currentLevel.index * 100)}
            onLobby={() => updateGameState({ view: GameView.LOBBY })} 
            onNext={() => { 
              const currentIdx = LEVELS.findIndex(l => l.id === gameState.selectedLevelId); 
              const nextLvl = LEVELS[currentIdx + 1] || LEVELS[currentIdx]; 
              updateGameState({ selectedLevelId: nextLvl.id, selectedSectionId: nextLvl.sectionId }); 
              handleStartGame(); 
            }}
            onOpenBox={handleLevel30Reward}
          /> 
        )}

        {gameState.view === GameView.GAMEOVER && (
          <Defeat 
            wave={gameState.wave}
            gemsEarned={lastGameReward.gems}
            onLobby={() => updateGameState({ view: GameView.LOBBY })}
            onRetry={handleStartGame}
          />
        )}

        {gameState.view === GameView.PLAYING && (
          <UIOverlay 
            gameState={gameState} towers={towers} 
            onPlaceTower={(type) => {
              const actualCost = Math.round(TOWER_CONFIGS[type].cost * costMult);
              if (gameState.seeds >= actualCost) {
                setPlacingTower(type);
                setIsPlacingSummon(false);
                setGameState(prev => ({ ...prev, selectedTowerId: null }));
              }
            }}
            onStartWave={() => { if (gameState.isWaveActive) return; const nextWave = gameState.wave + 1; updateGameState({ wave: nextWave, isWaveActive: true }); engineRef.current?.startSpawning(nextWave); }}
            onUpgrade={onUpgrade}
            onUseAbility={() => { if (!gameState.ability.ready) return; engineRef.current?.activateTrumpesix(1500 + (gameState.wave * 800)); updateGameState({ ability: { ...gameState.ability, cooldown: 0, ready: false } }); }}
            onSummonEgg={() => { if (gameState.ability.summonReady && isBossWave) { setIsPlacingSummon(true); setPlacingTower(null); } }}
            isPlacingSummon={isPlacingSummon}
            onExit={() => updateGameState({ view: GameView.LOBBY })}
            onToggleFullscreen={() => {}}
            selectedTowerId={gameState.selectedTowerId}
            onSelectTower={(id) => updateGameState({ selectedTowerId: id })}
            onCancelPlacement={() => { setPlacingTower(null); setIsPlacingSummon(false); }}
            isBossLevel={isBossWave}
            isHardLevel={isHardLevel}
            costMultiplier={costMult}
          />
        )}
      </div>
    </div>
  );
};

export default App;
