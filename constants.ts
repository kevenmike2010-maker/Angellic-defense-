
import { TowerType, Point, PlayerType, LevelData, SectionData, UpgradePath } from './types';

export const COLORS = {
  HOLY_GOLD: '#FFD700',
  CELESTIAL_BLUE: '#3B82F6',
  SKY_BLUE: '#00D1FF',
  ICE_BLUE: '#99f6ff',
  RUBY_JUDGMENT: '#FF4444',
  LUMINOUS_WHITE: '#FFFFFF',
  SERAPHIM_ULTRA: '#FF00FF', 
  CHERUBIM_LIGHT: '#FACC15',
  POCKET_DEMON: '#312E81',
  ABYSS_SHADOW: '#020617',
  GEM_SPARK: '#60A5FA',
  
  // TRUMPESIX ACTIVATION COLORS
  HYACINTH_BLUE: '#312E81',
  EMERALD_GREEN: '#50C878',
  FIERY_RED: '#ff2400',
  LEMON_YELLOW: '#E8FF00',
  DIVINE_PURPLE: '#A855F7'
};

export const ZENITH_GEMS_PER_WAVE = 3; 

export const SECTIONS: SectionData[] = [
  {
    id: 'meadows',
    name: 'Verdant Meadows',
    costMultiplier: 1.0,
    theme: {
      skyTop: '#d9f99d',
      skyBottom: '#fefce8',
      landColor: '#f0fdf4',
      pathColor: '#ffffff',
      pathBorder: 'rgba(74, 222, 128, 0.4)'
    }
  },
  {
    id: 'ethereal',
    name: 'Ethereal Heights',
    costMultiplier: 1.0,
    theme: {
      skyTop: '#0ea5e9',
      skyBottom: '#fef9c3',
      landColor: '#fef9c3',
      pathColor: '#ffffff',
      pathBorder: 'rgba(59, 130, 246, 0.2)'
    }
  },
  {
    id: 'abyss',
    name: 'Abyssal Void',
    costMultiplier: 1.1,
    theme: {
      skyTop: '#450a0a',
      skyBottom: '#991b1b',
      landColor: '#1a0404',
      pathColor: '#ffffff',
      pathBorder: 'rgba(239, 68, 68, 0.3)'
    }
  },
  {
    id: 'zenith_trials',
    name: 'Trial of Zenith',
    isHardMode: true,
    costMultiplier: 0.8,
    theme: {
      skyTop: '#000000',
      skyBottom: '#50C878',
      landColor: '#020617',
      pathColor: '#000000',
      pathBorder: '#50C878'
    }
  }
];

const generatePath = (index: number): Point[] => {
  if (index === 1) {
    return [
      { x: -50, y: 350 },
      { x: 300, y: 350 },
      { x: 300, y: 150 },
      { x: 700, y: 150 },
      { x: 700, y: 550 },
      { x: 1050, y: 550 }
    ];
  }
  
  if (index % 4 === 0) {
    return [
      { x: -50, y: 150 },
      { x: 400, y: 150 },
      { x: 400, y: 550 },
      { x: 150, y: 550 },
      { x: 150, y: 350 },
      { x: 850, y: 350 },
      { x: 850, y: 550 },
      { x: 1050, y: 550 }
    ];
  } else if (index % 4 === 1) {
    return [
      { x: 200, y: -50 },
      { x: 200, y: 250 },
      { x: 800, y: 250 },
      { x: 800, y: 450 },
      { x: 200, y: 450 },
      { x: 200, y: 750 }
    ];
  } else if (index % 4 === 2) {
    return [
      { x: -50, y: 50 },
      { x: 500, y: 350 },
      { x: -50, y: 650 },
      { x: 1050, y: 650 },
      { x: 500, y: 350 },
      { x: 1050, y: 50 }
    ];
  } else {
    return [
      { x: -50, y: 350 },
      { x: 200, y: 350 },
      { x: 200, y: 100 },
      { x: 500, y: 100 },
      { x: 500, y: 600 },
      { x: 800, y: 600 },
      { x: 800, y: 350 },
      { x: 1050, y: 350 }
    ];
  }
};

export const STANDARD_LEVELS: LevelData[] = Array.from({ length: 90 }).map((_, i) => {
  const index = i + 1;
  const sectionId = index <= 30 ? 'meadows' : index <= 60 ? 'ethereal' : 'abyss';
  
  let maxWaves = 7;
  if (index >= 10) {
    const baseWaves = 8 + Math.floor(index / 2.5);
    maxWaves = baseWaves + (index % 5 === 0 ? 3 : 0);
  }

  return {
    id: `level-${index}`,
    sectionId,
    index,
    name: `Sanctuary Part ${index}`,
    description: `Master the geometric flow of the heavens.`,
    difficulty: index <= 9 ? 'EASY' : index <= 40 ? 'NORMAL' : index <= 70 ? 'DIVINE' : 'ETERNAL',
    path: generatePath(index),
    maxWaves
  };
});

export const TRIAL_LEVELS: LevelData[] = Array.from({ length: 5 }).map((_, i) => {
  const index = i + 1;
  return {
    id: `trial-${index}`,
    sectionId: 'zenith_trials',
    index: 90 + index, 
    name: `Zenith Trial ${index}`,
    description: `TDS Logic Squads. Discounted Costs. Standard HP: 120. Gems rewards.`,
    difficulty: 'OMEGA',
    path: [
      { x: -50, y: 350 },
      { x: 150, y: 350 },
      { x: 150, y: 100 },
      { x: 850, y: 100 },
      { x: 850, y: 600 },
      { x: 150, y: 600 },
      { x: 150, y: 450 },
      { x: 1050, y: 450 }
    ],
    maxWaves: 30
  };
});

export const LEVELS: LevelData[] = [...STANDARD_LEVELS, ...TRIAL_LEVELS];
export const LEVEL_CONFIGS: Record<string, LevelData> = LEVELS.reduce((acc, lvl) => ({ ...acc, [lvl.id]: lvl }), {});

export const PLAYER_CONFIGS = {
  [PlayerType.GABRIEL]: {
    name: "Gabriel",
    bonus: "Strategic Insight",
    icon: "fa-dove",
    color: "#fbbf24",
    shopCost: 0,
    lore: "The Archangel of Revelation.",
    details: "All towers gain +1 Pierce."
  },
  [PlayerType.MICHAEL]: {
    name: "Michael",
    bonus: "Commanding Authority",
    icon: "fa-shield-halved",
    color: "#3b82f6",
    shopCost: 0,
    lore: "The Commander of Heavenly Armies.",
    details: "Grants +250 base Sanctity. Increases Trumpesix destructive power."
  },
  [PlayerType.RAPHAEL]: {
    name: "Raphael",
    bonus: "Harmony Resonance",
    icon: "fa-wand-sparkles",
    color: "#10b981",
    shopCost: 25000,
    lore: "The Angel of Healing.",
    details: "Builds power significantly faster."
  },
  [PlayerType.URIEL]: {
    name: "Uriel",
    bonus: "Consuming Flame",
    icon: "fa-fire-glow",
    color: "#ef4444",
    shopCost: 50000,
    lore: "The Light of the Eternal.",
    details: "1.35x global damage."
  },
  [PlayerType.AZRAEL]: {
    name: "Azrael",
    bonus: "The Final End",
    icon: "fa-skull-crossbones",
    color: "#6366f1",
    shopCost: 150000,
    lore: "Angel of Transition.",
    details: "10% chance to vaporize enemies instantly."
  },
  [PlayerType.METATRON]: {
    name: "Metatron",
    bonus: "Infinite Voice",
    icon: "fa-scroll",
    color: "#d946ef",
    shopCost: 500000,
    lore: "The Divine Scribe.",
    details: "+100% Electric Coin generation."
  }
};

export interface UpgradeEffect {
  stat: 'fireRate' | 'damage' | 'pierce' | 'range' | 'ammo';
  multiplier?: number;
  add?: number;
}

export interface TowerConfig {
  name: string;
  cost: number;
  range: number;
  damage: number;
  fireRate: number;
  pierce: number;
  ammo: number;
  reloadTime: number;
  color: string;
  icon: string;
  face: string;
  description: string;
  shopCost: number;
  shopCurrency?: 'coins' | 'gems';
  upgrades: {
    [UpgradePath.PATH_A]: { name: string, icon: string, desc: string, effect: UpgradeEffect };
    [UpgradePath.PATH_B]: { name: string, icon: string, desc: string, effect: UpgradeEffect };
  };
}

export const TOWER_CONFIGS: Record<TowerType, TowerConfig> = {
  [TowerType.PENITENT]: {
    name: "Penitent Spirit",
    cost: 250, 
    range: 140,
    damage: 7, 
    fireRate: 2.5, 
    pierce: 1,
    ammo: 15, 
    reloadTime: 1200, 
    color: '#94a3b8',
    icon: 'fa-ghost',
    face: 'dawn',
    description: 'An expendable spirit seeking redemption.',
    shopCost: 0, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Ascetic Agility", icon: "fa-wind", desc: "Focuses on swift spiritual presence (Fire Rate Focus).", 
        effect: { stat: 'fireRate', multiplier: 1.45 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Wrathful Burden", icon: "fa-skull", desc: "Weight of sin converted to force (Damage Focus).", 
        effect: { stat: 'damage', multiplier: 1.8 } 
      }
    }
  },
  [TowerType.DAWN]: {
    name: "Dawn Messenger",
    cost: 1400, 
    range: 175,
    damage: 15, 
    fireRate: 2.0, 
    pierce: 2, 
    ammo: 15, 
    reloadTime: 1200, 
    color: COLORS.HOLY_GOLD,
    icon: 'fa-sun',
    face: 'dawn',
    description: 'Piercing light for group control.',
    shopCost: 0, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Radiant Pierce", icon: "fa-bolt", desc: "Extends light further through crowds (Pierce Focus).", 
        effect: { stat: 'pierce', add: 3 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Morning Nova", icon: "fa-fire", desc: "Concentrated sunburst for singular foes (Damage Focus).", 
        effect: { stat: 'damage', multiplier: 2.0 } 
      }
    }
  },
  [TowerType.ZEAL]: {
    name: "Zeal Striker",
    cost: 3800, 
    range: 10000,
    damage: 60, 
    fireRate: 0.6, 
    pierce: 1, 
    ammo: 40, 
    reloadTime: 1800, 
    color: COLORS.SKY_BLUE,
    icon: 'fa-bolt',
    face: 'zeal',
    description: 'Global reach for stragglers.',
    shopCost: 5000, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Quick Resonance", icon: "fa-forward", desc: "Targets acquired at lightning speed (Speed Focus).", 
        effect: { stat: 'fireRate', multiplier: 1.55 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Static Chain", icon: "fa-expand", desc: "Bolts arc through multiple demonic entities (Pierce Focus).", 
        effect: { stat: 'pierce', add: 2 } 
      }
    }
  },
  [TowerType.LIVING_FROST]: {
    name: "Living Frost",
    cost: 11000, 
    range: 220,
    damage: 15, 
    fireRate: 1.0, 
    pierce: 5, 
    ammo: 20,
    reloadTime: 2500,
    color: COLORS.ICE_BLUE,
    icon: 'fa-snowflake',
    face: 'grace',
    description: 'Slows swarms effectively.',
    shopCost: 15000, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Permafrost Aura", icon: "fa-temperature-low", desc: "Cold expands significantly across the land (Range Focus).", 
        effect: { stat: 'range', multiplier: 1.6 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Ice Shard", icon: "fa-cloud-meatball", desc: "Jagged frost for increased physical impact (Damage Focus).", 
        effect: { stat: 'damage', multiplier: 2.2 } 
      }
    }
  },
  [TowerType.JUDGMENT]: {
    name: "Heavy Judgment",
    cost: 18000, 
    range: 160,
    damage: 850, 
    fireRate: 0.75,
    pierce: 1, 
    ammo: 8,
    reloadTime: 3000,
    color: COLORS.RUBY_JUDGMENT,
    icon: 'fa-sword',
    face: 'judgment',
    description: 'The Boss-Buster.',
    shopCost: 45000, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Swift Decree", icon: "fa-shuttle-space", desc: "Decisions made at an accelerated pace (Speed Focus).", 
        effect: { stat: 'fireRate', multiplier: 1.45 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Divine Verdict", icon: "fa-skull", desc: "Unmatched power in every blow (Pure Damage).", 
        effect: { stat: 'damage', multiplier: 2.6 } 
      }
    }
  },
  [TowerType.VALKYRIE]: {
    name: "Swift Valkyrie",
    cost: 28000,
    range: 280,
    damage: 45,
    fireRate: 15.0, 
    pierce: 2,
    ammo: 150,
    reloadTime: 1500,
    color: '#f8fafc',
    icon: 'fa-person-rays',
    face: 'dawn',
    description: 'Fires a relentless barrage of light spears.',
    shopCost: 125000, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Gale Force", icon: "fa-wind", desc: "Spear throw speed becomes a blur (Extreme Speed).", 
        effect: { stat: 'fireRate', multiplier: 1.3 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Longinus Legacy", icon: "fa-cloud-bolt", desc: "Spears pass through entire demon legions (Pierce Focus).", 
        effect: { stat: 'pierce', add: 5 } 
      }
    }
  },
  [TowerType.TEMPLAR]: {
    name: "Holy Templar",
    cost: 55000,
    range: 200,
    damage: 450, 
    fireRate: 1.2,
    pierce: 12,
    ammo: 10,
    reloadTime: 4000,
    color: '#fde047',
    icon: 'fa-shield-heart',
    face: 'judgment',
    description: 'Smites the ground, purging all nearby shadows.',
    shopCost: 180000, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Sanctified Ground", icon: "fa-sun", desc: "Smite reach covers more shadow-land (Range Focus).", 
        effect: { stat: 'range', multiplier: 1.6 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Crushing Might", icon: "fa-hammer", desc: "Earth-shaking power against the wicked (Damage Focus).", 
        effect: { stat: 'damage', multiplier: 2.4 } 
      }
    }
  },
  [TowerType.GRACE]: {
    name: "Grace Weaver",
    cost: 42000, 
    range: 350,
    damage: 120, 
    fireRate: 9.0, 
    pierce: 2,
    ammo: 200,
    reloadTime: 2000,
    color: COLORS.LUMINOUS_WHITE,
    icon: 'fa-dove',
    face: 'grace',
    description: 'Rapid stream of light.',
    shopCost: 95000, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Distant Vision", icon: "fa-eye", desc: "Sees across the battlefield (Range Focus).", 
        effect: { stat: 'range', multiplier: 1.7 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Thread of Light", icon: "fa-infinity", desc: "Infinite penetration through demonic lines (Pierce Focus).", 
        effect: { stat: 'pierce', add: 8 } 
      }
    }
  },
  [TowerType.ARCHANGEL_BLADE]: {
    name: "Archangel Blade",
    cost: 180000, 
    range: 300,
    damage: 1800, 
    fireRate: 1.5,
    pierce: 8,
    ammo: 100,
    reloadTime: 1200,
    color: '#e2e8f0',
    icon: 'fa-khanda',
    face: 'zeal',
    description: 'A masterpiece of celestial warfare.',
    shopCost: 500000, 
    shopCurrency: 'coins',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Omni-Slayer", icon: "fa-infinity", desc: "The blade cuts through all in its wake (Pierce Focus).", 
        effect: { stat: 'pierce', add: 15 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "God-Killer", icon: "fa-fire-glow", desc: "One strike to end an eternity of darkness (Damage Focus).", 
        effect: { stat: 'damage', multiplier: 3.0 } 
      }
    }
  },
  [TowerType.CHERUBIM]: {
    name: "Divine Cherubim",
    cost: 260000, 
    range: 450,
    damage: 1100, 
    fireRate: 28.0, 
    pierce: 1,
    ammo: 10000, 
    reloadTime: 4000,
    color: COLORS.CHERUBIM_LIGHT,
    icon: 'fa-shield-halved',
    face: 'zeal',
    description: 'The ultimate wall of fire.',
    shopCost: 750, 
    shopCurrency: 'gems',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Heavenly Rhythm", icon: "fa-music", desc: "Strikes with the heartbeat of God (Extreme Speed).", 
        effect: { stat: 'fireRate', multiplier: 1.25 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Solar Intensity", icon: "fa-shield", desc: "Heat that melts the very soul (Damage Focus).", 
        effect: { stat: 'damage', multiplier: 1.9 } 
      }
    }
  },
  [TowerType.SERAPHIM]: {
    name: "Grand Seraphim",
    cost: 350000, 
    range: 650,
    damage: 18000, 
    fireRate: 2.2,
    pierce: 10, 
    ammo: 250,
    reloadTime: 1200,
    color: COLORS.SERAPHIM_ULTRA,
    icon: 'fa-fire',
    face: 'dawn',
    description: 'Cleanses the entire path.',
    shopCost: 1000, 
    shopCurrency: 'gems',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Path Cleanser", icon: "fa-eye-low-vision", desc: "Vision spans the entire sanctuary path (Range Focus).", 
        effect: { stat: 'range', multiplier: 1.3 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Eternal Inferno", icon: "fa-sun-plant-wilt", desc: "Fires that can never be quenched (Pierce Focus).", 
        effect: { stat: 'pierce', add: 30 } 
      }
    }
  },
  [TowerType.MICHAEL_TOWER]: {
    name: "Archangel Michael",
    cost: 220000,
    range: 350,
    damage: 1200,
    fireRate: 1.8,
    pierce: 15,
    ammo: 50,
    reloadTime: 1800,
    color: '#3b82f6',
    icon: 'fa-shield-halved',
    face: 'zeal',
    description: 'The Commander strikes from above with divine fury.',
    shopCost: 670, 
    shopCurrency: 'gems',
    upgrades: {
      [UpgradePath.PATH_A]: { 
        name: "Legion Command", icon: "fa-bolt", desc: "Haste orders from the throne (Speed Focus).", 
        effect: { stat: 'fireRate', multiplier: 1.6 } 
      },
      [UpgradePath.PATH_B]: { 
        name: "Shield Smite", icon: "fa-shield", desc: "Unbreakable barrier of force (Pierce Focus).", 
        effect: { stat: 'pierce', add: 20 } 
      }
    }
  }
};

export const BOSS_METADATA: Record<number, { name: string, description: string, icon: string }> = {
  5: { name: "SHADOW ARCHON", description: "Guardian of the first gate. Fractions into Runners.", icon: "fa-ghost" },
  10: { name: "VOID REAPER", description: "Harvester of the Ethereal. Splits into multiple Tanks.", icon: "fa-skull" },
  15: { name: "TWIN BLIGHTS", description: "Darkness in duality. Faster as health drops.", icon: "fa-spaghetti-monster-flying" },
  20: { name: "THE SILENCER", description: "Ruler of the Abyssal Void. Absorbs nearby towers.", icon: "fa-khanda" },
  25: { name: "PRIME MALICE", description: "The source of all grumps. Infinite health scaling.", icon: "fa-fire-glow" },
  30: { name: "ZENITH LORD", description: "The Ultimate Void Entity. Only Divinity can stop him.", icon: "fa-hurricane" }
};
