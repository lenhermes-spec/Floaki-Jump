/**
 * floaki Jump - Game Constants & Physics Configurations
 */

import { FloakiCosmetic } from '../types/game';

export type DeviceLayout = 'DESKTOP' | 'MOBILE';

export const VIEWPORT_PRESETS: Record<DeviceLayout, { width: number; height: number }> = {
  DESKTOP: { width: 760, height: 600 },
  MOBILE: { width: 480, height: 760 },
};

export const CANVAS_WIDTH = 480;
export const CANVAS_HEIGHT = 760;

export const PHYSICS = {
  GRAVITY: 0.38,
  JUMP_FORCE: -11.8,
  SPRING_FORCE: -17.8,
  TRAMPOLINE_FORCE: -22.5,
  JETPACK_SPEED: -10.5,
  JETPACK_DURATION: 3500, // 3.5 seconds
  MOVE_SPEED: 8.5,
  ACCELERATION: 1.1,
  FRICTION: 0.88,
  LASER_SPEED: -15,
};

export const UNICORN_SIZE = {
  WIDTH: 84,
  HEIGHT: 71,
  // Collision box for landing hooves
  COLLISION_WIDTH: 48,
  COLLISION_HEIGHT: 16,
  COLLISION_OFFSET_X: 18,
  COLLISION_OFFSET_Y: 55,
};

export const PLATFORM_CONFIG = {
  WIDTH: 80,
  HEIGHT: 16,
  MIN_GAP_Y: 55,
  MAX_GAP_Y: 150,
  INITIAL_PLATFORMS: 16,
};

export const COSMETICS_LIST: FloakiCosmetic[] = [
  {
    id: 'rudolph_laser_horn',
    name: 'Rudolph Laser-Horn',
    description: 'Glühend rotes Cyber-Horn mit verstärktem Sternen-Schweif',
    requiredScore: 0,
    type: 'HORN',
    unlocked: true,
  },
  {
    id: 'candy_rocket_trail',
    name: 'Zuckerstangen-Schweif',
    description: 'Rot-weißer Festtags-Partikelschweif bei jedem Sprung',
    requiredScore: 5000,
    type: 'TRAIL',
    unlocked: false,
  },
  {
    id: 'aurora_borealis_aura',
    name: 'Nordlicht Polar-Aura',
    description: 'Schimmernde grüne und magentafarbene Cyber-Aura um Floaki',
    requiredScore: 10000,
    type: 'AURA',
    unlocked: false,
  },
];

export const THEME_COLORS = {
  canvasBg: '#070d18',
  cyberGrid: 'rgba(56, 189, 248, 0.08)',
  neonGreen: '#10b981',
  neonCyan: '#06b6d4',
  neonRed: '#f43f5e',
  neonGold: '#f59e0b',
  neonPurple: '#a855f7',
  neonWhite: '#f8fafc',
};
