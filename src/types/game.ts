/**
 * floaki Jump - Game Types
 */

export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type PlatformType =
  | 'STANDARD'     // Solid green neon Christmas pine platform
  | 'MOVING'       // Cyan laser neon platform moving horizontally
  | 'FRAGILE'      // Red/amber glitch tech platform that cracks and drops away
  | 'ELEVATOR'     // Golden amber neon platform moving vertically
  | 'DISAPPEARING' // Violet pulsing hologram platform (blinks on/off)
  | 'BOOST';       // High-voltage neon platform with super bounce

export type ItemType =
  | 'SPRING'         // Quantum neon spring (medium high jump)
  | 'TRAMPOLINE'     // Christmas cyber star pad (extra high jump)
  | 'JETPACK'        // Candy-cane cyber rocket pack (fly upwards for 4 seconds)
  | 'SHIELD';        // Holographic star holiday shield (protects from 1 hazard)

export interface Platform {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PlatformType;
  vx: number;
  vy: number;
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  broken?: boolean;
  breakProgress?: number; // 0 to 1 for falling split halves
  pieceLeftX?: number;
  pieceRightX?: number;
  pieceAngle?: number;
  opacity?: number;
  phase?: number;
  hasItem?: boolean;
  item?: Item;
}

export interface Item {
  id: number;
  type: ItemType;
  x: number;
  y: number;
  width: number;
  height: number;
  collected?: boolean;
  animationPhase?: number;
}

export type MonsterType = 'TECH_COOKIE' | 'AD_BLOCKER' | 'GLITCH_POPUP';

export interface Monster {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  type: MonsterType;
  alive: boolean;
  deathProgress?: number;
  hoverPhase?: number;
}

export interface Laser {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  shape?: 'CIRCLE' | 'STAR' | 'SNOWFLAKE' | 'SPARK' | 'BINARY';
  text?: string;
}

export interface FloakiCosmetic {
  id: string;
  name: string;
  description: string;
  requiredScore: number;
  type: 'TRAIL' | 'AURA' | 'HORN';
  unlocked: boolean;
}

export interface GameStats {
  score: number;
  highScore: number;
  altitudeMeters: number;
  highAltitudeMeters: number;
  monstersDefeated: number;
  platformsBounced: number;
  maxCombo: number;
  elapsedSeconds: number;
}

export interface PlayerProfile {
  email: string;
  name: string;
  username: string;
  acceptedTerms: boolean;
}

export interface LeaderboardEntry {
  id: string;
  uid: string;
  username: string;
  score: number;
  altitudeMeters: number;
}

