
export enum TowerType {
  PENITENT = 'PENITENT',
  DAWN = 'DAWN',
  ZEAL = 'ZEAL',
  JUDGMENT = 'JUDGMENT',
  GRACE = 'GRACE',
  ARCHANGEL_BLADE = 'ARCHANGEL_BLADE',
  SERAPHIM = 'SERAPHIM',
  CHERUBIM = 'CHERUBIM',
  LIVING_FROST = 'LIVING_FROST',
  VALKYRIE = 'VALKYRIE',
  TEMPLAR = 'TEMPLAR',
  MICHAEL_TOWER = 'MICHAEL_TOWER'
}

export enum PlayerType {
  GABRIEL = 'GABRIEL',
  MICHAEL = 'MICHAEL',
  RAPHAEL = 'RAPHAEL',
  URIEL = 'URIEL',
  AZRAEL = 'AZRAEL',
  METATRON = 'METATRON'
}

export enum UpgradePath {
  PATH_A = 'PATH_A', 
  PATH_B = 'PATH_B'  
}

export enum GameView {
  INTRO = 'INTRO',
  LOBBY = 'LOBBY',
  SHOP = 'SHOP',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER',
  INVENTORY = 'INVENTORY',
  MERCY = 'MERCY',
  VICTORY = 'VICTORY'
}

export interface Point {
  x: number;
  y: number;
}

export interface DivineEggData {
  id: string;
  pos: Point;
  hatchTimer: number; 
  isActive: boolean;
  isAscended: boolean;
  ascensionLife: number; 
}

export interface TowerData {
  id: string;
  type: TowerType;
  pos: Point;
  level: number;
  xp: number;
  maxXP: number;
  range: number;
  damage: number;
  fireRate: number;
  pierce: number; 
  upgrades: Record<UpgradePath, number>;
  lastFired: number;
  sizeMultiplier: number;
  stunnedUntil?: number; 
  ammo: number;
  maxAmmo: number;
  isReloading: boolean;
  reloadStartTime: number;
}

export type EnemyClass = 'grump' | 'runner' | 'tank' | 'boss' | 'mid_boss' | 'final_boss' | 'swarmer' | 'phaser' | 'splasher' | 'glutton';

export interface EnemyData {
  id: string;
  type: EnemyClass;
  health: number;
  maxHealth: number;
  speed: number;
  baseSpeed: number; // Added to handle slow recovery
  slowTimer: number; // Added for 3s slow logic
  pos: Point;
  pathIndex: number;
  t: number; 
  reward: number;
  wobble: number;
  scale: number;
  isBoss?: boolean;
  isPhased?: boolean; 
  phaseTimer?: number; 
  stunnedUntil?: number;
  stunType?: 'zeal' | 'frost' | 'splash';
  hitBy?: string[];
}

export interface ProjectileData {
  id: string;
  type: string;
  sourceType?: TowerType;
  pos: Point;
  targetPos: Point;
  damage: number;
  speed: number;
  color: string;
  life?: number; 
  angle?: number;
  pierce: number; 
  hitEnemies: string[];
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
  type?: 'circle' | 'gem' | 'star' | 'stun' | 'flare' | 'feather';
}

export interface LevelTheme {
  skyTop: string;
  skyBottom: string;
  landColor: string;
  pathColor: string;
  pathBorder: string;
}

export interface SectionData {
  id: string;
  name: string;
  theme: LevelTheme;
  isHardMode?: boolean;
  costMultiplier?: number;
}

export interface LevelData {
  id: string;
  sectionId: string;
  index: number; 
  name: string;
  description: string;
  difficulty: 'EASY' | 'NORMAL' | 'DIVINE' | 'ETERNAL' | 'OMEGA';
  path: Point[];
  maxWaves: number;
}

export interface AbilityState {
  cooldown: number;
  maxCooldown: number;
  ready: boolean;
  summonReady: boolean; 
  summonCooldown: number;
}

export interface GameState {
  seeds: number;
  praiseCombo: number; 
  comboMultiplier: number;
  lives: number;
  wave: number;
  isWaveActive: boolean;
  isPaused: boolean;
  selectedTowerId: string | null;
  view: GameView;
  totalGems: number; 
  totalCoins: number; 
  unlockedVariants: TowerType[];
  selectedTowerTypes: TowerType[];
  unlockedPlayers: PlayerType[];
  selectedPlayer: PlayerType;
  damageModifier: number;
  selectedLevelId: string;
  selectedSectionId: string;
  unlockedLevelIndex: number; 
  ability: AbilityState;
}
