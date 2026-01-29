
import React, { useEffect, useRef, forwardRef, useImperativeHandle, useState } from 'react';
import { 
  LEVEL_CONFIGS, COLORS, TOWER_CONFIGS, SECTIONS, PLAYER_CONFIGS 
} from '../constants';
import { 
  GameState, TowerData, EnemyData, ProjectileData, Particle, Point, TowerType, UpgradePath, GameView, EnemyClass, PlayerType, DivineEggData 
} from '../types';

interface GameEngineProps {
  towers: TowerData[];
  setTowers: React.Dispatch<React.SetStateAction<TowerData[]>>;
  gameState: GameState;
  updateGameState: (updates: Partial<GameState>) => void;
  placingTower: TowerType | null;
  onConfirmPlacement: (pos: Point) => void;
  placingSummon: boolean;
  onConfirmSummon: (pos: Point) => void;
}

interface SpawningSquad {
  type: EnemyClass;
  count: number;
  interval: number;
  delayAfter: number;
}

const GameEngine = forwardRef(({ 
  towers, 
  setTowers, 
  gameState, 
  updateGameState, 
  placingTower,
  onConfirmPlacement,
  placingSummon,
  onConfirmSummon
}: GameEngineProps, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const [dimensions, setDimensions] = useState({ 
    width: window.innerWidth || 1000, 
    height: window.innerHeight || 700 
  });
  
  const level = LEVEL_CONFIGS[gameState.selectedLevelId];
  const section = SECTIONS.find(s => s.id === level.sectionId)!;

  const enemiesRef = useRef<(EnemyData & { flash: number })[]>([]);
  const projectilesRef = useRef<ProjectileData[]>([]);
  const particlesRef = useRef<(Particle & { text?: string, sizeVel?: number })[]>([]);
  const activeSummonsRef = useRef<DivineEggData[]>([]);
  const mousePosRef = useRef<Point>({ x: 0, y: 0 });
  const timeRef = useRef<number>(0);
  const waveCompleteRef = useRef<boolean>(true);
  
  const trumpesixTimerRef = useRef<number>(0);
  const whiteOutAlphaRef = useRef<number>(0); 
  const audioCtxRef = useRef<AudioContext | null>(null);

  const DAMAGE_TO_SEED_RATIO = 0.15; 
  const PURIFICATION_BONUS_MULT = 0.05; 

  useEffect(() => {
    const handleResize = () => setDimensions({ 
      width: window.innerWidth || 1000, 
      height: window.innerHeight || 700 
    });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const distToSegment = (p: Point, v: Point, w: Point) => {
    const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
    if (l2 === 0) return Math.sqrt((p.x - v.x) ** 2 + (p.y - v.y) ** 2);
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.sqrt((p.x - (v.x + t * (w.x - v.x))) ** 2 + (p.y - (v.y + t * (w.y - v.y))) ** 2);
  };

  const isPositionOnPath = (pos: Point) => {
    const path = getScaledPath(level.path);
    const threshold = 45; 
    for (let i = 0; i < path.length - 1; i++) {
      if (distToSegment(pos, path[i], path[i + 1]) < threshold) return true;
    }
    return false;
  };

  const playDivineSound = (freq: number, dur: number = 0.5) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + dur);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + dur);
    } catch (e) {}
  };

  useImperativeHandle(ref, () => ({
    resetEngine: () => {
      enemiesRef.current = [];
      projectilesRef.current = [];
      particlesRef.current = [];
      activeSummonsRef.current = [];
      waveCompleteRef.current = true;
      timeRef.current = 0;
      trumpesixTimerRef.current = 0;
    },
    startSpawning: (waveNum: number) => {
      waveCompleteRef.current = false;
      spawnWaveTDS(waveNum);
    },
    dropDivineEgg: (pos: Point) => {
      activeSummonsRef.current.push({
        id: Math.random().toString(36),
        pos,
        hatchTimer: 100, 
        isActive: true,
        isAscended: false,
        ascensionLife: 0
      });
      playDivineSound(432, 0.8);
    },
    activateTrumpesix: (dmg: number) => {
       trumpesixTimerRef.current = 120;
       whiteOutAlphaRef.current = 0.8; 
       
       enemiesRef.current.forEach(e => {
         e.health = -1; 
         e.flash = 1;
       });
       
       playDivineSound(216, 1.2);
    }
  }));

  const spawnWaveTDS = async (waveNum: number) => {
    const isZenith = section.id === 'zenith_trials';
    const lvlIdx = level.index;
    const squads: SpawningSquad[] = [];

    // GATING LOGIC: Ensuring different demons for different levels
    if (isZenith) {
      // ZENITH TRIALS: High intensity from wave 1
      squads.push({ type: 'grump', count: 8 + waveNum, interval: 400, delayAfter: 3000 });
      if (waveNum >= 2) squads.push({ type: 'runner', count: 10, interval: 150, delayAfter: 2000 });
      if (waveNum >= 5) squads.push({ type: 'tank', count: 4, interval: 900, delayAfter: 4000 });
      if (waveNum >= 10) squads.push({ type: 'phaser', count: 5, interval: 600, delayAfter: 3000 });
      
      if (waveNum % 10 === 0) squads.push({ type: 'boss', count: 1, interval: 0, delayAfter: 0 });
      if (waveNum === 30) squads.push({ type: 'final_boss', count: 1, interval: 0, delayAfter: 0 });
    } else {
      // STANDARD LEVELS (Meadows, Ethereal, Abyss)
      // Level 1-10 should only have basic Grumps in early waves
      if (lvlIdx <= 5) {
        squads.push({ type: 'grump', count: 3 + waveNum, interval: 1200, delayAfter: 5000 });
        if (waveNum >= level.maxWaves) squads.push({ type: 'mid_boss', count: 1, interval: 0, delayAfter: 0 });
      } 
      else if (lvlIdx <= 30) {
        // Meadows Mid-Late: Grumps and occasional Runners
        squads.push({ type: 'grump', count: 5 + waveNum, interval: 900, delayAfter: 4000 });
        if (waveNum >= 3) squads.push({ type: 'runner', count: 3 + Math.floor(waveNum/2), interval: 400, delayAfter: 2000 });
      }
      else if (lvlIdx <= 60) {
        // Ethereal Heights: Fast units and Tanks
        squads.push({ type: 'runner', count: 6 + waveNum, interval: 350, delayAfter: 3000 });
        if (waveNum >= 4) squads.push({ type: 'tank', count: 1 + Math.floor(waveNum/5), interval: 1500, delayAfter: 4000 });
      }
      else {
        // Abyssal Void: High HP swarms
        squads.push({ type: 'tank', count: 2 + Math.floor(waveNum/3), interval: 1200, delayAfter: 5000 });
        squads.push({ type: 'runner', count: 10 + waveNum, interval: 250, delayAfter: 2000 });
      }

      // Small boss on max wave of standard levels
      if (waveNum === level.maxWaves && lvlIdx > 5) {
        squads.push({ type: 'boss', count: 1, interval: 0, delayAfter: 0 });
      }
    }

    let cumulativeDelay = 0;
    // Difficulty HP multi: EASY is 0.35x HP compared to standard
    const diffHPBonus = level.difficulty === 'EASY' ? 0.35 : level.difficulty === 'NORMAL' ? 1.0 : level.difficulty === 'DIVINE' ? 3.0 : 8.0;
    const difficultyMultiplier = (1 + (lvlIdx * 0.05)) * diffHPBonus;

    for (const squad of squads) {
      for (let i = 0; i < squad.count; i++) {
        setTimeout(() => {
          if (gameState.view !== GameView.PLAYING) return;
          createEnemy(waveNum, squad.type, difficultyMultiplier, lvlIdx);
        }, cumulativeDelay + (i * squad.interval));
      }
      cumulativeDelay += (squad.count * squad.interval) + squad.delayAfter;
    }
  };

  const createEnemy = (waveNum: number, type: EnemyClass, diffMult: number, lvlIdx: number, startPos?: Point, startPathIdx?: number) => {
    const isZenithHard = section.id === 'zenith_trials';
    
    let health = 0;
    if (isZenithHard) {
      health = 120 + (waveNum * 12);
      if (type === 'tank') health = 1200 + (waveNum * 60); 
      if (type === 'boss') health = 18000 + (waveNum * 1200);
      if (type === 'final_boss') health = 150000;
    } else {
      // BASE HP SCALING FOR STANDARD LEVELS
      // Level 1: Grumps have ~10 HP. Level 90: Grumps have ~400 HP.
      let baseHP = lvlIdx <= 10 ? 8 : lvlIdx <= 30 ? 30 : lvlIdx <= 60 ? 100 : 250;
      let waveHPAdd = lvlIdx <= 10 ? 3 : 15;
      health = (baseHP + (waveNum - 1) * waveHPAdd) * diffMult;
      
      if (type === 'runner') health *= 0.7;
      if (type === 'tank') health *= 8;
      if (type === 'mid_boss') health *= 12;
      if (type === 'boss') health *= 25;
    }

    // SPEED SCALING: Meadows is slower than Zenith
    let speedLevelFactor = lvlIdx <= 10 ? 0.75 : lvlIdx <= 30 ? 0.9 : 1.1;
    let speedMult = isZenithHard ? 0.45 : speedLevelFactor; 
    let baseSpeed = (1.3 + (waveNum * 0.07)) * (Math.max(500, dimensions.width) / 1000) * speedMult;
    
    if (type === 'runner') baseSpeed *= 2.0;
    if (type === 'tank') baseSpeed *= 0.45;
    if (type === 'boss' || type === 'final_boss' || type === 'mid_boss') baseSpeed *= 0.4;

    const path = getScaledPath(level.path);
    if (!path[0]) return;
    
    const baseReward = type === 'final_boss' ? 500 : type === 'boss' ? 150 : type === 'tank' ? 30 : 10;
    const reward = Math.round((baseReward + Math.floor(waveNum / 2)) * (1 + (lvlIdx * 0.01)));

    enemiesRef.current.push({
      id: Math.random().toString(36), type, health, maxHealth: health, speed: baseSpeed, baseSpeed, slowTimer: 0,
      pos: startPos ? { ...startPos } : { ...path[0] }, 
      pathIndex: startPathIdx || 0, 
      t: 0, reward: reward,
      wobble: Math.random() * 100, 
      scale: type.includes('boss') ? 3.5 : type === 'tank' ? 2.2 : type === 'runner' ? 0.8 : 1.0, 
      flash: 0,
      hitEnemies: []
    } as any);
  };

  const getScaledPath = (path: Point[]) => {
    const w = Math.max(dimensions.width, 100);
    const h = Math.max(dimensions.height, 100);
    return path.map(p => ({ x: (p.x / 1000) * w, y: (p.y / 700) * h }));
  };

  const update = (dt: number) => {
    if (gameState.isPaused || gameState.view !== GameView.PLAYING) return;

    let frameStrengthAccumulator = 0;
    let comboGained = 0;

    if (trumpesixTimerRef.current > 0) trumpesixTimerRef.current--;
    if (whiteOutAlphaRef.current > 0) whiteOutAlphaRef.current -= 0.05;

    const path = getScaledPath(level.path);
    timeRef.current += dt * 0.001;
    const now = Date.now();

    enemiesRef.current.forEach(enemy => {
      const p1 = path[enemy.pathIndex]; const p2 = path[enemy.pathIndex + 1];
      if (!p1 || !p2) return;
      const dx = p2.x - p1.x; const dy = p2.y - p1.y;
      const dist = Math.max(0.1, Math.sqrt(dx*dx + dy*dy));
      enemy.t += (enemy.speed / dist) * (dt / 16.6);
      if (enemy.t >= 1) { 
        enemy.t = 0; enemy.pathIndex++; 
        if (enemy.pathIndex >= path.length - 1) { 
          const healthPenalty = Math.max(1, Math.ceil(enemy.health / 10)); 
          updateGameState({ lives: Math.max(0, gameState.lives - healthPenalty) }); 
          enemy.health = -1; return; 
        } 
      }
      enemy.pos.x = p1.x + dx * enemy.t; enemy.pos.y = p1.y + dy * enemy.t;
      if (enemy.flash > 0) enemy.flash -= 0.1;
    });

    enemiesRef.current.forEach((enemy) => {
      if (enemy.health <= 0 && enemy.health !== -99) {
        if (enemy.health !== -1 && (enemy.type === 'tank' || enemy.type === 'boss')) {
          const spawnType = enemy.type === 'boss' ? 'tank' : 'runner';
          const spawnCount = enemy.type === 'boss' ? 2 : 2;
          // Only split if not Level 1 (to keep it EASY)
          if (level.index > 1) {
            for (let i = 0; i < spawnCount; i++) createEnemy(gameState.wave, spawnType, 1.0, level.index, enemy.pos, enemy.pathIndex);
          }
        }
        if (enemy.health !== -1) {
           frameStrengthAccumulator += enemy.reward * PURIFICATION_BONUS_MULT;
           comboGained += 5;
        }
        enemy.health = -99;
      }
    });
    enemiesRef.current = enemiesRef.current.filter(e => e.health > 0);

    towers.forEach(tower => {
      if (tower.stunnedUntil && now < tower.stunnedUntil) return;
      if (tower.isReloading && now - tower.reloadStartTime > TOWER_CONFIGS[tower.type].reloadTime) { tower.isReloading = false; tower.ammo = tower.maxAmmo; }
      if (tower.isReloading) return;
      
      let target: EnemyData | null = null; let maxProgress = -1;
      let minDist = (tower.range * (dimensions.width / 1000));

      enemiesRef.current.forEach(e => {
        const d = Math.sqrt((e.pos.x - tower.pos.x)**2 + (e.pos.y - tower.pos.y)**2);
        if (d < minDist) {
          const progress = e.pathIndex + e.t;
          if (progress > maxProgress) { maxProgress = progress; target = e; }
        }
      });

      if (target && now - tower.lastFired > (1000 / (tower.fireRate * gameState.comboMultiplier))) {
        const dx = target.pos.x - tower.pos.x; const dy = target.pos.y - tower.pos.y;
        const angle = Math.atan2(dy, dx);
        const towerPierce = (TOWER_CONFIGS[tower.type].pierce || 1) + (gameState.selectedPlayer === PlayerType.GABRIEL ? 1 : 0);

        projectilesRef.current.push({
          id: Math.random().toString(36), type: 'bolt', sourceType: tower.type,
          pos: { ...tower.pos }, targetPos: { ...target.pos }, damage: tower.damage, 
          speed: 40 * (dimensions.width / 1000), color: TOWER_CONFIGS[tower.type].color,
          life: 1.0, angle, pierce: towerPierce, hitEnemies: []
        });
        tower.lastFired = now; tower.ammo--; 
        if (tower.ammo <= 0) { tower.isReloading = true; tower.reloadStartTime = now; }
      }
    });

    projectilesRef.current.forEach(proj => {
      proj.life = (proj.life || 1.0) - (0.012 * (dt / 16.6));
      const vx = Math.cos(proj.angle || Math.atan2(proj.targetPos.y-proj.pos.y, proj.targetPos.x-proj.pos.x)) * proj.speed * (dt/16.6);
      const vy = Math.sin(proj.angle || Math.atan2(proj.targetPos.y-proj.pos.y, proj.targetPos.x-proj.pos.x)) * proj.speed * (dt/16.6);
      proj.pos.x += vx; proj.pos.y += vy;

      enemiesRef.current.forEach(enemy => {
        if (proj.hitEnemies.includes(enemy.id)) return;
        const collisionDist = Math.sqrt((enemy.pos.x - proj.pos.x)**2 + (enemy.pos.y - proj.pos.y)**2);
        const radius = 25 * enemy.scale * (dimensions.width / 1000);
        if (collisionDist < radius) {
          const actualDamage = Math.min(enemy.health, proj.damage);
          enemy.health -= actualDamage; 
          enemy.flash = 1;
          frameStrengthAccumulator += actualDamage * DAMAGE_TO_SEED_RATIO;
          proj.hitEnemies.push(enemy.id); proj.pierce--;
        }
      });
    });
    projectilesRef.current = projectilesRef.current.filter(p => p.pierce > 0 && p.life! > 0);
    particlesRef.current.forEach(p => { p.x += p.vx; p.y += p.vy; p.life -= 0.085; });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);

    if (frameStrengthAccumulator > 0 || comboGained > 0) {
       updateGameState({ 
         seeds: Math.floor(gameState.seeds + frameStrengthAccumulator),
         praiseCombo: Math.min(100, gameState.praiseCombo + comboGained)
       });
    }

    if (gameState.isWaveActive && enemiesRef.current.length === 0 && !waveCompleteRef.current) {
      waveCompleteRef.current = true; 
      updateGameState({ isWaveActive: false, seeds: gameState.seeds + 50 });
    }
  };

  const drawRangeIndicator = (ctx: CanvasRenderingContext2D, pos: Point, range: number, color: string = 'rgba(255, 255, 255, 0.1)') => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, range * (dimensions.width / 1000), 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = color.replace(/[^,]+(?=\))/, '0.3');
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.restore();
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);
    const grad = ctx.createLinearGradient(0, 0, 0, dimensions.height);
    grad.addColorStop(0, section.theme.skyTop); grad.addColorStop(1, section.theme.skyBottom);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, dimensions.width, dimensions.height);

    const path = getScaledPath(level.path);
    ctx.beginPath(); ctx.lineWidth = 60; ctx.strokeStyle = section.theme.pathBorder; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
    ctx.beginPath(); ctx.lineWidth = 42; ctx.strokeStyle = section.theme.pathColor;
    path.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();

    const now = Date.now();

    const hoveredTower = towers.find(t => Math.sqrt((t.pos.x - mousePosRef.current.x)**2 + (t.pos.y - mousePosRef.current.y)**2) < 40);

    towers.forEach(t => {
      if (t.id === gameState.selectedTowerId || t.id === hoveredTower?.id) {
        drawRangeIndicator(ctx, t.pos, t.range, COLORS.EMERALD_GREEN + '1A');
      }
    });

    towers.forEach(t => drawMalakhi(ctx, t.pos, t.type, t.sizeMultiplier, (t.stunnedUntil && now < t.stunnedUntil)));
    
    if (placingTower) {
      const isBlocked = isPositionOnPath(mousePosRef.current);
      const config = TOWER_CONFIGS[placingTower];
      drawRangeIndicator(ctx, mousePosRef.current, config.range, isBlocked ? 'rgba(255, 0, 0, 0.1)' : COLORS.EMERALD_GREEN + '1A');
      ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = isBlocked ? COLORS.FIERY_RED : COLORS.EMERALD_GREEN;
      ctx.beginPath(); ctx.arc(mousePosRef.current.x, mousePosRef.current.y, 40, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      drawMalakhi(ctx, mousePosRef.current, placingTower, 1, isBlocked, true);
    }

    activeSummonsRef.current.forEach(s => s.isAscended ? drawAscendedAngel(ctx, s) : drawDivineEgg(ctx, s));
    if (placingSummon) {
       const isBlocked = isPositionOnPath(mousePosRef.current);
       ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = isBlocked ? COLORS.FIERY_RED : COLORS.EMERALD_GREEN;
       ctx.beginPath(); ctx.arc(mousePosRef.current.x, mousePosRef.current.y, 40, 0, Math.PI * 2); ctx.fill(); ctx.restore();
       drawDivineEgg(ctx, { pos: mousePosRef.current, isAscended: false } as any);
    }

    enemiesRef.current.forEach(enemy => {
      const s = 10 * enemy.scale * (dimensions.width / 1000);
      ctx.save(); ctx.translate(enemy.pos.x, enemy.pos.y);
      
      // Visual distinction for enemy tiers
      let color = COLORS.POCKET_DEMON; // Standard Grump
      if (enemy.type === 'runner') color = COLORS.FIERY_RED;
      if (enemy.type === 'tank') color = COLORS.HYACINTH_BLUE;
      if (enemy.type.includes('boss')) color = '#000000';
      if (enemy.type === 'mid_boss') color = COLORS.DIVINE_PURPLE;

      ctx.fillStyle = enemy.flash > 0 ? 'white' : color;
      
      // Draw shadow circle
      ctx.shadowBlur = enemy.type.includes('boss') ? 30 : 10;
      ctx.shadowColor = color;
      ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      const healthStr = Math.ceil(enemy.health).toString();
      ctx.font = `900 ${Math.max(12, s * 1.2)}px Outfit`; ctx.textAlign = 'center';
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.strokeText(healthStr, 0, -s - 12);
      ctx.fillStyle = enemy.type.includes('boss') ? COLORS.LEMON_YELLOW : '#dc2626'; ctx.fillText(healthStr, 0, -s - 12);
      ctx.restore();
    });

    if (trumpesixTimerRef.current > 0) {
       ctx.fillStyle = `rgba(80, 200, 120, ${Math.min(0.25, trumpesixTimerRef.current / 120)})`;
       ctx.fillRect(0,0, dimensions.width, dimensions.height);
    }
    
    if (whiteOutAlphaRef.current > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${whiteOutAlphaRef.current})`;
      ctx.fillRect(0,0, dimensions.width, dimensions.height);
    }

    projectilesRef.current.forEach(proj => {
      ctx.save(); ctx.translate(proj.pos.x, proj.pos.y); ctx.rotate(proj.angle || 0);
      ctx.globalAlpha = Math.max(0, proj.life || 1.0);
      const streakLen = 45 * (dimensions.width / 1000);
      const streakGrad = ctx.createLinearGradient(-streakLen, 0, 0, 0);
      streakGrad.addColorStop(0, 'transparent'); streakGrad.addColorStop(0.6, proj.color + 'bb'); streakGrad.addColorStop(1, COLORS.LUMINOUS_WHITE);
      ctx.fillStyle = streakGrad; ctx.beginPath(); ctx.ellipse(-streakLen/2, 0, streakLen/2, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fillStyle = COLORS.LUMINOUS_WHITE; ctx.fill();
      ctx.restore();
    });

    particlesRef.current.forEach(p => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(0, 0, Math.max(0.1, p.size * p.life), 0, Math.PI*2); ctx.fill(); ctx.restore();
    });
  };

  const drawDivineEgg = (ctx: CanvasRenderingContext2D, egg: DivineEggData) => {
    const s = 40 * (dimensions.width / 1000);
    const pulse = 1 + Math.sin(timeRef.current * 8) * 0.1;
    const hover = Math.sin(timeRef.current * 4) * 10;
    ctx.save(); ctx.translate(egg.pos.x, egg.pos.y + hover);
    const flap = Math.sin(timeRef.current * 10) * 0.3;
    ctx.fillStyle = '#FFFFFF';
    ctx.save(); ctx.rotate(-0.3 + flap); ctx.beginPath(); ctx.ellipse(-s*1.5, 0, s*1.8, s*0.8, 0.5, 0, Math.PI*2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.rotate(0.3 - flap); ctx.beginPath(); ctx.ellipse(s*1.5, 0, s*1.8, s*0.8, -0.5, 0, Math.PI*2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(0, -s*1.5); 
    ctx.strokeStyle = COLORS.LEMON_YELLOW; ctx.lineWidth = s*0.2;
    ctx.beginPath(); ctx.ellipse(0, 0, s*1.2, s*0.3, 0, 0, Math.PI*2); ctx.stroke();
    ctx.restore();
    const eggGrad = ctx.createRadialGradient(-s*0.3, -s*0.3, 0, 0, 0, s);
    eggGrad.addColorStop(0, '#FFFFFF'); eggGrad.addColorStop(0.6, '#cbd5e1'); eggGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = eggGrad;
    ctx.beginPath(); ctx.ellipse(0, 0, s, s*1.4, 0, 0, Math.PI*2); ctx.fill();
    ctx.font = `900 ${s*1.2}px Outfit`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = COLORS.LEMON_YELLOW; ctx.shadowBlur = 15 * pulse;
    ctx.fillStyle = COLORS.LEMON_YELLOW; ctx.fillText('Y', 0, 0); ctx.shadowBlur = 0;
    ctx.restore();
  };

  const drawAscendedAngel = (ctx: CanvasRenderingContext2D, egg: DivineEggData) => {
    const s = 60 * (dimensions.width / 1000);
    ctx.save(); ctx.translate(egg.pos.x, egg.pos.y);
    const beamGrad = ctx.createLinearGradient(0, -500, 0, 100);
    beamGrad.addColorStop(0, 'transparent'); beamGrad.addColorStop(0.5, COLORS.EMERALD_GREEN + '44'); beamGrad.addColorStop(1, COLORS.EMERALD_GREEN + '88');
    ctx.fillStyle = beamGrad; ctx.fillRect(-s*1.5, -500, s*3, 600);
    const coreGrad = ctx.createRadialGradient(0,0,0,0,0,s*2);
    coreGrad.addColorStop(0, '#FFFFFF'); coreGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = coreGrad; ctx.beginPath(); ctx.arc(0,0,s*2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    const flap = Math.sin(timeRef.current * 15) * 0.4;
    ctx.save(); ctx.rotate(-0.5 + flap); ctx.beginPath(); ctx.ellipse(-s*2, -s, s*2.5, s, 0.6, 0, Math.PI*2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.rotate(0.5 - flap); ctx.beginPath(); ctx.ellipse(s*2, -s, s*2.5, s, -0.6, 0, Math.PI*2); ctx.fill(); ctx.restore();
    ctx.restore();
  };

  const drawMalakhi = (ctx: CanvasRenderingContext2D, pos: Point, type: TowerType, sizeMultiplier: number, isBlocked: boolean, isGhost: boolean = false) => {
    const config = TOWER_CONFIGS[type];
    const s = sizeMultiplier * (dimensions.width < 768 ? 16 : 22) * (dimensions.width / 1000);
    const hover = Math.sin(timeRef.current * 3) * 5;
    ctx.save(); ctx.translate(pos.x, pos.y + hover);
    if (isGhost) ctx.globalAlpha = isBlocked ? 0.3 : 0.6;
    ctx.fillStyle = isBlocked ? COLORS.FIERY_RED : '#FFFFFF';
    const flap = Math.sin(timeRef.current * 5) * 0.2;
    ctx.save(); ctx.rotate(-0.2 + flap); ctx.beginPath(); ctx.ellipse(-s*1.2, 0, s*1.5, s*0.6, 0.4, 0, Math.PI*2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.rotate(0.2 - flap); ctx.beginPath(); ctx.ellipse(s*1.2, 0, s*1.5, s*0.6, -0.4, 0, Math.PI*2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(0, -s * 1.6); ctx.beginPath(); ctx.ellipse(0, 0, s * 0.95, s * 0.24, 0, 0, Math.PI * 2);
    ctx.strokeStyle = isBlocked ? COLORS.FIERY_RED : COLORS.HOLY_GOLD; ctx.lineWidth = s * 0.22; ctx.stroke(); ctx.restore();
    const bodyGrad = ctx.createLinearGradient(0, -s, 0, s);
    if (isBlocked) { bodyGrad.addColorStop(0, COLORS.FIERY_RED); bodyGrad.addColorStop(1, '#000000'); } else { bodyGrad.addColorStop(0, '#FFFFFF'); bodyGrad.addColorStop(1, config.color + '77'); }
    ctx.fillStyle = bodyGrad;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s, -s, s*1.5, s, 0, s*1.2); ctx.bezierCurveTo(-s*1.5, s, -s, -s, 0, -s); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, -s*0.4, s*0.6, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = isBlocked ? '#000' : COLORS.HOLY_GOLD; ctx.lineWidth = s * 0.24; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s*0.32, -s*0.65); ctx.lineTo(0, -s*0.4); ctx.lineTo(s*0.32, -s*0.65);
    ctx.moveTo(0, -s*0.4); ctx.lineTo(0, -s*0.1); ctx.stroke(); ctx.restore();
  };

  const loop = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) { update(16.6); draw(ctx); }
    }
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [gameState, towers, placingTower, dimensions, placingSummon]);

  return <canvas ref={canvasRef} width={dimensions.width} height={dimensions.height} onMouseMove={(e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) mousePosRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }} onClick={() => {
    if (gameState.view !== GameView.PLAYING) return;
    if (placingTower) {
       if (!isPositionOnPath(mousePosRef.current)) {
          onConfirmPlacement(mousePosRef.current);
       } 
    }
    else if (placingSummon) {
       if (!isPositionOnPath(mousePosRef.current)) {
          onConfirmSummon(mousePosRef.current);
       }
    }
    else {
      const found = towers.find(t => Math.sqrt((t.pos.x - mousePosRef.current.x)**2 + (t.pos.y - mousePosRef.current.y)**2) < 40);
      updateGameState({ selectedTowerId: found ? found.id : null });
    }
  }} className="w-full h-full block cursor-crosshair touch-none" />;
});

export default GameEngine;
