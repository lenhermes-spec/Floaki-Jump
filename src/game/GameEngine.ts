/**
 * floaki Jump - Game Engine & Canvas Renderer
 * Handles physics, progressive platform scarcity, moving & breaking platforms, tech monsters (Cookies, Ad-Blockers), and Floaki unicorn mechanics.
 */

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PHYSICS,
  UNICORN_SIZE,
  PLATFORM_CONFIG,
  THEME_COLORS,
} from './constants';
import {
  GameState,
  Platform,
  PlatformType,
  Item,
  Monster,
  MonsterType,
  Laser,
  Particle,
  GameStats,
} from '../types/game';
import { soundManager } from '../utils/audio';

interface ActiveCosmetics {
  rudolphHorn: boolean;
  candyTrail: boolean;
  auroraAura: boolean;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number = CANVAS_WIDTH;
  private height: number = CANVAS_HEIGHT;
  private animationFrameId: number | null = null;
  private lastTime: number = 0;

  // Assets
  private unicornImg: HTMLImageElement;
  private unicornLoaded: boolean = false;

  // Game State
  public state: GameState = 'MENU';
  public stats: GameStats = {
    score: 0,
    highScore: 0,
    altitudeMeters: 0,
    monstersDefeated: 0,
    platformsBounced: 0,
    maxCombo: 0,
  };

  // Player Physics
  public player = {
    x: CANVAS_WIDTH / 2 - UNICORN_SIZE.WIDTH / 2,
    y: CANVAS_HEIGHT - 180,
    vx: 0,
    vy: PHYSICS.JUMP_FORCE,
    facingRight: true,
    tilt: 0,
    hasJetpack: false,
    jetpackEndTime: 0,
    hasShield: false,
    springBootsRemaining: 0,
  };

  // World entities
  private platforms: Platform[] = [];
  private items: Item[] = [];
  private monsters: Monster[] = [];
  private lasers: Laser[] = [];
  private particles: Particle[] = [];
  private snowflakes: { x: number; y: number; size: number; speed: number; wobble: number }[] = [];

  // World Camera & Procedural Generation
  private cameraY: number = 0;
  private highestY: number = CANVAS_HEIGHT - 180;
  private nextPlatformY: number = CANVAS_HEIGHT - 80;
  private nextPlatformId: number = 1;
  private nextItemId: number = 1;
  private nextMonsterId: number = 1;
  private nextLaserId: number = 1;

  // Input states
  private keys: { left: boolean; right: boolean; shoot: boolean } = {
    left: false,
    right: false,
    shoot: false,
  };
  private targetX: number | null = null;
  private canShoot: boolean = true;

  // Active Cosmetics
  public activeCosmetics: ActiveCosmetics = {
    rudolphHorn: false,
    candyTrail: false,
    auroraAura: false,
  };

  // Callbacks for UI updates
  private onStatsUpdate?: (stats: GameStats) => void;
  private onGameOver?: (stats: GameStats) => void;

  constructor(
    canvas: HTMLCanvasElement,
    onStatsUpdate?: (stats: GameStats) => void,
    onGameOver?: (stats: GameStats) => void,
    initialWidth: number = CANVAS_WIDTH,
    initialHeight: number = CANVAS_HEIGHT
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.width = initialWidth;
    this.height = initialHeight;
    this.onStatsUpdate = onStatsUpdate;
    this.onGameOver = onGameOver;

    // Load saved high score
    const savedHighScore = localStorage.getItem('floaki_high_score');
    if (savedHighScore) {
      this.stats.highScore = parseInt(savedHighScore, 10) || 0;
    }

    // Load active cosmetics
    const savedCosmetics = localStorage.getItem('floaki_equipped_cosmetics');
    if (savedCosmetics) {
      try {
        this.activeCosmetics = JSON.parse(savedCosmetics);
      } catch {
        // use default
      }
    }

    // Initialize Snowflake ambient background particles
    for (let i = 0; i < 55; i++) {
      this.snowflakes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 2.5 + 1.2,
        speed: Math.random() * 0.7 + 0.4,
        wobble: Math.random() * Math.PI * 2,
      });
    }

    // Load shadow-free clean Floaki unicorn image
    this.unicornImg = new Image();
    this.unicornImg.src = '/assets/aistudio/floaki_unicorn.png';
    this.unicornImg.onload = () => {
      this.unicornLoaded = true;
      this.render();
    };
    this.unicornImg.onerror = () => {
      this.unicornLoaded = false;
      this.render();
    };

    this.resetGame();
  }

  public setEquippedCosmetics(cosmetics: ActiveCosmetics) {
    this.activeCosmetics = cosmetics;
    localStorage.setItem('floaki_equipped_cosmetics', JSON.stringify(cosmetics));
  }

  public setDimensions(width: number, height: number) {
    if (this.width === width && this.height === height) return;
    this.width = width;
    this.height = height;
    this.snowflakes = [];
    for (let i = 0; i < 55; i++) {
      this.snowflakes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 2.5 + 1.2,
        speed: Math.random() * 0.7 + 0.4,
        wobble: Math.random() * Math.PI * 2,
      });
    }
    this.state = 'MENU';
    this.resetGame();
    this.render();
  }

  public resetGame() {
    this.player.x = this.width / 2 - UNICORN_SIZE.WIDTH / 2;
    this.player.y = this.height - 220;
    this.player.vx = 0;
    this.player.vy = PHYSICS.JUMP_FORCE;
    this.player.facingRight = true;
    this.player.tilt = 0;
    this.player.hasJetpack = false;
    this.player.jetpackEndTime = 0;
    this.player.hasShield = false;
    this.player.springBootsRemaining = 0;

    this.cameraY = 0;
    this.highestY = this.player.y;
    this.nextPlatformY = this.height - 60;
    this.nextPlatformId = 1;
    this.nextItemId = 1;
    this.nextMonsterId = 1;
    this.nextLaserId = 1;

    this.platforms = [];
    this.items = [];
    this.monsters = [];
    this.lasers = [];
    this.particles = [];

    this.stats.score = 0;
    this.stats.altitudeMeters = 0;
    this.stats.monstersDefeated = 0;
    this.stats.platformsBounced = 0;
    this.stats.maxCombo = 0;

    // Create starting safety platform directly under player
    this.platforms.push({
      id: this.nextPlatformId++,
      x: this.width / 2 - 45,
      y: this.height - 120,
      width: 90,
      height: PLATFORM_CONFIG.HEIGHT,
      type: 'STANDARD',
      vx: 0,
      vy: 0,
      broken: false,
      breakProgress: 0,
    });

    // Populate initial ladder of platforms
    while (this.nextPlatformY > -this.height) {
      this.spawnNextPlatform();
    }
  }

  public startGame() {
    this.resetGame();
    this.state = 'PLAYING';
    soundManager.enableAudio();
    soundManager.playJump();
    this.lastTime = performance.now();
    if (!this.animationFrameId) {
      this.loop(this.lastTime);
    }
  }

  public pauseGame() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      this.lastTime = performance.now();
    }
  }

  public restartGame() {
    this.resetGame();
    this.state = 'PLAYING';
    soundManager.playJump();
    this.lastTime = performance.now();
  }

  // --- CONTROLS ---
  public setKey(key: 'left' | 'right' | 'shoot', active: boolean) {
    this.keys[key] = active;
    if ((key === 'left' || key === 'right') && active) {
      this.targetX = null;
    }
    if (key === 'shoot' && active && this.canShoot && this.state === 'PLAYING') {
      this.shootLaser();
    }
  }

  public setPointerTarget(x: number | null) {
    this.targetX = x;
  }

  public triggerShoot() {
    if (this.state === 'PLAYING' && this.canShoot) {
      this.shootLaser();
    }
  }

  private shootLaser() {
    if (this.player.hasJetpack) return;
    this.canShoot = false;
    soundManager.playLaser();

    // Spawn laser bolt from horn (tip of Floaki)
    const hornX = this.player.facingRight
      ? this.player.x + UNICORN_SIZE.WIDTH * 0.94
      : this.player.x + UNICORN_SIZE.WIDTH * 0.06;
    const hornY = this.player.y + 4;

    this.lasers.push({
      id: this.nextLaserId++,
      x: hornX,
      y: hornY,
      vx: 0,
      vy: PHYSICS.LASER_SPEED,
      life: 60,
      maxLife: 60,
      color: this.activeCosmetics.rudolphHorn ? '#f43f5e' : '#38bdf8',
    });

    // Particle flash at horn
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: hornX,
        y: hornY,
        vx: (Math.random() - 0.5) * 4,
        vy: -Math.random() * 3 - 1,
        color: this.activeCosmetics.rudolphHorn ? '#f43f5e' : '#67e8f9',
        size: Math.random() * 3 + 2,
        alpha: 1,
        life: 15,
        maxLife: 15,
        shape: 'STAR',
      });
    }

    setTimeout(() => {
      this.canShoot = true;
    }, 220);
  }

  // --- PROCEDURAL GENERATION ---
  private spawnNextPlatform() {
    const y = this.nextPlatformY;
    const currentScore = this.stats.score;

    // Platform types distribution based on altitude & score
    let type: PlatformType = 'STANDARD';
    const rand = Math.random();
    let moveSpeed = 2.0;

    if (currentScore < 3000) {
      // Phase 1 (0 - 3.000 Pkt): Einstieg mit rein soliden Neon-Tannen für entspannten Spielfluss
      type = 'STANDARD';
    } else if (currentScore < 6000) {
      // Phase 2 (3.000 - 6.000 Pkt): Hellblaue (bewegliche) Plattformen kommen sanft hinzu
      if (rand < 0.22) {
        type = 'MOVING';
        moveSpeed = 1.6;
      } else {
        type = 'STANDARD';
      }
    } else if (currentScore < 10000) {
      // Phase 3 (6.000 - 10.000 Pkt): Rote (zerbrechliche) Plattformen kommen jetzt erst hinzu
      if (rand < 0.26) {
        type = 'MOVING';
        moveSpeed = 2.0;
      } else if (rand < 0.48) {
        type = 'FRAGILE';
      } else {
        type = 'STANDARD';
      }
    } else {
      // Phase 4 (ab 10.000 Pkt): Tech-Monster Zone mit ausgewogener Mischung
      if (rand < 0.32) {
        type = 'MOVING';
        moveSpeed = 2.4;
      } else if (rand < 0.58) {
        type = 'FRAGILE';
      } else {
        type = 'STANDARD';
      }
    }

    const width = PLATFORM_CONFIG.WIDTH;
    const x = Math.max(15, Math.min(this.width - width - 15, Math.random() * (this.width - width)));

    const platform: Platform = {
      id: this.nextPlatformId++,
      x,
      y,
      width,
      height: PLATFORM_CONFIG.HEIGHT,
      type,
      vx: type === 'MOVING' ? (Math.random() > 0.5 ? moveSpeed : -moveSpeed) : 0,
      vy: 0,
      minX: 10,
      maxX: this.width - width - 10,
      minY: y - 55,
      maxY: y + 55,
      broken: false,
      breakProgress: 0,
      pieceLeftX: 0,
      pieceRightX: 0,
      pieceAngle: 0,
      opacity: 1,
      phase: Math.random() * Math.PI * 2,
    };

    // Spawn gadget on non-fragile platform (Springs / Trampoline / Jetpack / Shield) - NO GIFTS!
    if (type !== 'FRAGILE') {
      const itemChance = currentScore >= 10000 ? 0.32 : 0.20;
      if (Math.random() < itemChance) {
        const itemRoll = Math.random();
        let itemType: Item['type'] = 'SPRING';

        if (itemRoll < 0.48) {
          itemType = 'SPRING'; // Quantum neon spring
        } else if (itemRoll < 0.78) {
          itemType = 'TRAMPOLINE'; // Cyber star trampoline
        } else if (itemRoll < 0.90) {
          itemType = 'SHIELD'; // Holiday star shield
        } else {
          itemType = 'JETPACK'; // Candy-cane rocket pack
        }

        const itemX = x + width / 2 - 14;
        const itemY = y - 22;

        platform.hasItem = true;
        platform.item = {
          id: this.nextItemId++,
          type: itemType,
          x: itemX,
          y: itemY,
          width: 28,
          height: 22,
          collected: false,
          animationPhase: 0,
        };
        this.items.push(platform.item);
      }
    }

    // TECH MONSTERS: SPAWN ONLY AT 10,000+ POINTS!
    // (Cookies, Ad-Blockers, and Glitch Popups)
    if (currentScore >= 10000 && Math.random() < 0.24 && this.monsters.filter((m) => m.alive).length < 2) {
      const monsterRoll = Math.random();
      let monsterType: MonsterType = 'TECH_COOKIE';

      if (monsterRoll < 0.50) {
        monsterType = 'TECH_COOKIE'; // Digital Cookie Monster
      } else if (monsterRoll < 0.85) {
        monsterType = 'AD_BLOCKER'; // Cyber Ad-Blocker Shield
      } else {
        monsterType = 'GLITCH_POPUP'; // 404 Glitch Pop-Up
      }

      this.monsters.push({
        id: this.nextMonsterId++,
        x: Math.random() * (this.width - 90) + 20,
        y: y - 55 - Math.random() * 25,
        width: 48,
        height: 48,
        vx: Math.random() > 0.5 ? 1.6 : -1.6,
        type: monsterType,
        alive: true,
        deathProgress: 0,
        hoverPhase: Math.random() * Math.PI * 2,
      });
    }

    this.platforms.push(platform);

    // PROGRESSIVE SCARCITY: "Je höher man kommt, desto weniger Flächen erscheinen"
    let minGap = 62;
    let maxGap = 82;

    if (currentScore < 3000) {
      // 0 - 3.000 Pkt: Dichte, fehlertolerante Abstände für entspannten Einstieg
      minGap = 62;
      maxGap = 82;
    } else if (currentScore < 6000) {
      // 3.000 - 6.000 Pkt: Sanfte Steigerung mit ersten hellblauen beweglichen Plattformen
      minGap = 72;
      maxGap = 96;
    } else if (currentScore < 10000) {
      // 6.000 - 10.000 Pkt: Rote Glitch-Plattformen kommen hinzu, gezielte Sprünge
      minGap = 88;
      maxGap = 120;
    } else {
      // 10.000+ Pkt: Tech-Monster Zone mit weiten, herausfordernden Lücken
      minGap = 115;
      maxGap = 148;
    }

    this.nextPlatformY -= minGap + Math.random() * (maxGap - minGap);
  }

  // --- GAME LOOP ---
  private loop = (time: number) => {
    const dt = Math.min(50, time - this.lastTime);
    this.lastTime = time;

    if (this.state === 'PLAYING') {
      this.update(dt);
    }

    this.render();

    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  // --- UPDATE PHYSICS & ENTITIES ---
  private update(dt: number) {
    const now = performance.now();

    // 1. JETPACK HANDLING
    if (this.player.hasJetpack) {
      if (now > this.player.jetpackEndTime) {
        this.player.hasJetpack = false;
        this.player.vy = PHYSICS.JUMP_FORCE * 0.8;
      } else {
        this.player.vy = PHYSICS.JETPACK_SPEED;
        soundManager.playJetpackPulse();

        // Emit jetpack candy-cane rocket sparks & smoke
        const exhaustX = this.player.x + UNICORN_SIZE.WIDTH / 2;
        const exhaustY = this.player.y + UNICORN_SIZE.HEIGHT * 0.7;
        for (let i = 0; i < 3; i++) {
          this.particles.push({
            x: exhaustX + (Math.random() - 0.5) * 16,
            y: exhaustY,
            vx: (Math.random() - 0.5) * 3,
            vy: Math.random() * 4 + 4,
            color: Math.random() > 0.5 ? '#f43f5e' : '#ffffff',
            size: Math.random() * 4 + 2,
            alpha: 0.9,
            life: 25,
            maxLife: 25,
            shape: 'CIRCLE',
          });
        }
      }
    } else {
      // Normal Gravity
      this.player.vy += PHYSICS.GRAVITY;
    }

    // 2. HORIZONTAL MOVEMENT & CONTROLS
    let targetVx = 0;
    if (this.targetX !== null) {
      const playerCenterX = this.player.x + UNICORN_SIZE.WIDTH / 2;
      const diff = this.targetX - playerCenterX;
      if (Math.abs(diff) > 5) {
        targetVx = Math.sign(diff) * Math.min(PHYSICS.MOVE_SPEED, Math.abs(diff) * 0.2);
        this.player.facingRight = diff > 0;
      }
    } else {
      if (this.keys.left) {
        targetVx -= PHYSICS.MOVE_SPEED;
        this.player.facingRight = false;
      }
      if (this.keys.right) {
        targetVx += PHYSICS.MOVE_SPEED;
        this.player.facingRight = true;
      }
    }

    this.player.vx += (targetVx - this.player.vx) * 0.18;
    this.player.x += this.player.vx;
    this.player.y += this.player.vy;

    this.player.tilt = (this.player.vx / PHYSICS.MOVE_SPEED) * 0.25;

    // Screen wrap
    if (this.player.x < -UNICORN_SIZE.WIDTH * 0.6) {
      this.player.x = this.width - UNICORN_SIZE.WIDTH * 0.4;
    } else if (this.player.x > this.width - UNICORN_SIZE.WIDTH * 0.4) {
      this.player.x = -UNICORN_SIZE.WIDTH * 0.6;
    }

    // 3. COSMETIC TRAILS
    if (this.activeCosmetics.candyTrail || this.activeCosmetics.auroraAura) {
      if (Math.random() < 0.6) {
        this.particles.push({
          x: this.player.x + UNICORN_SIZE.WIDTH * 0.2 + Math.random() * (UNICORN_SIZE.WIDTH * 0.6),
          y: this.player.y + UNICORN_SIZE.HEIGHT * 0.8,
          vx: (Math.random() - 0.5) * 1.5,
          vy: Math.random() * 2 + 0.5,
          color: this.activeCosmetics.auroraAura
            ? Math.random() > 0.5
              ? '#10b981'
              : '#ec4899'
            : Math.random() > 0.5
            ? '#f43f5e'
            : '#ffffff',
          size: Math.random() * 3 + 1.5,
          alpha: 0.8,
          life: 20,
          maxLife: 20,
          shape: 'STAR',
        });
      }
    }

    // 4. CAMERA UPWARD SCROLLING
    const thresholdY = this.height * 0.45;
    if (this.player.y < thresholdY) {
      const deltaY = thresholdY - this.player.y;
      this.player.y = thresholdY;
      this.cameraY += deltaY;

      const currentAltitude = Math.floor(this.cameraY / 10);
      if (currentAltitude > this.stats.altitudeMeters) {
        this.stats.altitudeMeters = currentAltitude;
        this.stats.score = Math.floor(this.cameraY);
        if (this.stats.score > this.stats.highScore) {
          this.stats.highScore = this.stats.score;
          localStorage.setItem('floaki_high_score', String(this.stats.highScore));
        }
      }

      // Scroll world objects downwards
      for (const p of this.platforms) {
        p.y += deltaY;
        if (p.minY) p.minY += deltaY;
        if (p.maxY) p.maxY += deltaY;
      }
      for (const item of this.items) {
        item.y += deltaY;
      }
      for (const m of this.monsters) {
        m.y += deltaY;
      }
      for (const l of this.lasers) {
        l.y += deltaY;
      }
      for (const pt of this.particles) {
        pt.y += deltaY;
      }

      this.nextPlatformY += deltaY;
    }

    // 5. UPDATE PLATFORMS & COLLISIONS
    const hoovesX = this.player.x + UNICORN_SIZE.COLLISION_OFFSET_X;
    const hoovesY = this.player.y + UNICORN_SIZE.COLLISION_OFFSET_Y;
    const hoovesW = UNICORN_SIZE.COLLISION_WIDTH;
    const hoovesH = UNICORN_SIZE.COLLISION_HEIGHT;

    for (let i = this.platforms.length - 1; i >= 0; i--) {
      const p = this.platforms[i];

      // Update Moving Platforms
      if (p.type === 'MOVING') {
        p.x += p.vx;
        if (p.minX !== undefined && p.x <= p.minX) {
          p.x = p.minX;
          p.vx = Math.abs(p.vx);
        } else if (p.maxX !== undefined && p.x >= p.maxX) {
          p.x = p.maxX;
          p.vx = -Math.abs(p.vx);
        }
      }

      // Update Elevator Platforms
      if (p.type === 'ELEVATOR') {
        p.y += p.vy;
        if (p.minY !== undefined && p.y <= p.minY) {
          p.y = p.minY;
          p.vy = Math.abs(p.vy);
        } else if (p.maxY !== undefined && p.y >= p.maxY) {
          p.y = p.maxY;
          p.vy = -Math.abs(p.vy);
        }
      }

      // Update Disappearing Platforms
      if (p.type === 'DISAPPEARING') {
        p.phase = (p.phase || 0) + 0.04;
        p.opacity = 0.5 + 0.5 * Math.sin(p.phase);
      }

      // Update Fragile Platforms that cracked and are falling away!
      if (p.broken) {
        p.vy = (p.vy || 1) + 0.65; // Accelerate downward
        p.y += p.vy;
        p.pieceLeftX = (p.pieceLeftX || 0) - 2.2;
        p.pieceRightX = (p.pieceRightX || 0) + 2.2;
        p.pieceAngle = (p.pieceAngle || 0) + 0.05;
        p.breakProgress = (p.breakProgress || 0) + 0.04;

        if (p.y > this.height + 70) {
          this.platforms.splice(i, 1);
          continue;
        }
      }

      // Landing collision (ONLY when falling downwards, player.vy > 0)
      if (
        !this.player.hasJetpack &&
        this.player.vy > 0 &&
        !p.broken &&
        (p.type !== 'DISAPPEARING' || (p.opacity || 0) > 0.35)
      ) {
        const pLeft = p.x;
        const pRight = p.x + p.width;
        const pTop = p.y;
        const pBottom = p.y + p.height;

        if (
          hoovesX + hoovesW > pLeft &&
          hoovesX < pRight &&
          hoovesY + hoovesH >= pTop &&
          hoovesY + hoovesH <= pBottom + 14 &&
          this.player.vy >= 0
        ) {
          // Check for gadgets on platform
          let handledByItem = false;
          if (p.item && !p.item.collected) {
            const item = p.item;
            const itemLeft = item.x;
            const itemRight = item.x + item.width;
            if (hoovesX + hoovesW > itemLeft && hoovesX < itemRight) {
              handledByItem = this.handleItemCollect(item);
            }
          }

          // FRAGILE PLATFORMS: Gibt Floaki genau einen Sprung, bricht danach sofort weg!
          if (p.type === 'FRAGILE') {
            p.broken = true;
            p.vy = 3.5;
            p.pieceLeftX = 0;
            p.pieceRightX = 0;
            p.pieceAngle = 0;
            p.breakProgress = 0.05;
            soundManager.playShatter();

            // Emit digital fracture particles
            for (let s = 0; s < 18; s++) {
              this.particles.push({
                x: p.x + Math.random() * p.width,
                y: p.y + Math.random() * p.height,
                vx: (Math.random() - 0.5) * 7,
                vy: Math.random() * 4 - 2,
                color: '#f43f5e',
                size: Math.random() * 4 + 2,
                alpha: 1,
                life: 25,
                maxLife: 25,
                shape: 'SPARK',
              });
            }

            // Floaki erhält den vollen Sprung (kein zweiter Sprung möglich, da p.broken = true)
            if (this.player.springBootsRemaining > 0) {
              this.player.vy = PHYSICS.SPRING_FORCE;
              this.player.springBootsRemaining--;
              soundManager.playSpring();
            } else {
              this.player.vy = PHYSICS.JUMP_FORCE;
              soundManager.playJump();
            }

            this.stats.platformsBounced++;

            // Cyber bounce rings
            for (let k = 0; k < 6; k++) {
              this.particles.push({
                x: this.player.x + UNICORN_SIZE.WIDTH / 2,
                y: p.y,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * -2 - 1,
                color: '#f43f5e',
                size: Math.random() * 3 + 2,
                alpha: 1,
                life: 20,
                maxLife: 20,
                shape: 'SPARK',
              });
            }
          } else if (!handledByItem) {
            // Normal solid platform or Moving platform: full crisp bounce!
            if (this.player.springBootsRemaining > 0) {
              this.player.vy = PHYSICS.SPRING_FORCE;
              this.player.springBootsRemaining--;
              soundManager.playSpring();
            } else if (p.type === 'BOOST') {
              this.player.vy = PHYSICS.SPRING_FORCE;
              soundManager.playSpring();
            } else {
              this.player.vy = PHYSICS.JUMP_FORCE;
              soundManager.playJump();
            }

            this.stats.platformsBounced++;

            // Neon bounce ring particles
            for (let k = 0; k < 6; k++) {
              this.particles.push({
                x: p.x + p.width / 2 + (Math.random() - 0.5) * p.width * 0.8,
                y: p.y,
                vx: (Math.random() - 0.5) * 3,
                vy: -Math.random() * 2 - 0.5,
                color: p.type === 'MOVING' ? '#38bdf8' : '#34d399',
                size: Math.random() * 3 + 2,
                alpha: 0.9,
                life: 18,
                maxLife: 18,
                shape: 'CIRCLE',
              });
            }
          }
        }
      }

      // Remove platforms far below viewport
      if (p.y > this.height + 70 && !p.broken) {
        this.platforms.splice(i, 1);
      }
    }

    // Keep generating new platforms above as needed
    while (this.nextPlatformY > -this.height) {
      this.spawnNextPlatform();
    }

    // 6. UPDATE ITEMS
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.animationPhase = (item.animationPhase || 0) + 0.05;

      if (!item.collected && (item.type === 'SHIELD' || item.type === 'JETPACK')) {
        const pBox = {
          x: this.player.x + 10,
          y: this.player.y + 10,
          w: UNICORN_SIZE.WIDTH - 20,
          h: UNICORN_SIZE.HEIGHT - 20,
        };
        if (
          pBox.x < item.x + item.width &&
          pBox.x + pBox.w > item.x &&
          pBox.y < item.y + item.height &&
          pBox.y + pBox.h > item.y
        ) {
          this.handleItemCollect(item);
        }
      }

      if (item.y > this.height + 60 || item.collected) {
        this.items.splice(i, 1);
      }
    }

    // 7. UPDATE TECH MONSTERS (Cookies, Ad-Blockers)
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      if (m.alive) {
        m.x += m.vx;
        if (m.x <= 15 || m.x >= this.width - m.width - 15) {
          m.vx *= -1;
        }

        m.hoverPhase = (m.hoverPhase || 0) + 0.05;
        m.y += Math.sin(m.hoverPhase) * 0.7;

        // Check collision with player
        const pBox = {
          x: this.player.x + 14,
          y: this.player.y + 12,
          w: UNICORN_SIZE.WIDTH - 28,
          h: UNICORN_SIZE.HEIGHT - 24,
        };

        if (
          pBox.x < m.x + m.width &&
          pBox.x + pBox.w > m.x &&
          pBox.y < m.y + m.height &&
          pBox.y + pBox.h > m.y
        ) {
          // Did player stomp onto monster from above?
          if (this.player.vy > 0 && hoovesY + hoovesH <= m.y + 26) {
            m.alive = false;
            m.deathProgress = 0.05;
            this.player.vy = PHYSICS.SPRING_FORCE;
            this.stats.monstersDefeated++;
            this.stats.score += 750;
            soundManager.playMonsterPop();
            this.createTechMonsterDefeatParticles(m);
          } else if (this.player.hasShield) {
            this.player.hasShield = false;
            m.alive = false;
            soundManager.playMonsterPop();
            this.createTechMonsterDefeatParticles(m);
          } else if (!this.player.hasJetpack) {
            this.triggerGameOver();
            return;
          }
        }
      } else if (m.deathProgress !== undefined) {
        m.deathProgress += 0.1;
        m.y += 5;
        if (m.deathProgress >= 1) {
          this.monsters.splice(i, 1);
          continue;
        }
      }

      if (m.y > this.height + 80) {
        this.monsters.splice(i, 1);
      }
    }

    // 8. UPDATE LASERS
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const laser = this.lasers[i];
      laser.y += laser.vy;
      laser.life--;

      // Check collision with tech monsters
      for (const m of this.monsters) {
        if (
          m.alive &&
          laser.x >= m.x &&
          laser.x <= m.x + m.width &&
          laser.y >= m.y &&
          laser.y <= m.y + m.height
        ) {
          m.alive = false;
          m.deathProgress = 0.05;
          laser.life = 0;
          this.stats.monstersDefeated++;
          this.stats.score += 750;
          soundManager.playMonsterPop();
          this.createTechMonsterDefeatParticles(m);
          break;
        }
      }

      if (laser.life <= 0 || laser.y < -20) {
        this.lasers.splice(i, 1);
      }
    }

    // 9. UPDATE PARTICLES
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life--;
      pt.alpha = pt.life / pt.maxLife;

      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // 10. UPDATE PARALLAX SNOWFLAKES
    for (const snow of this.snowflakes) {
      snow.y += snow.speed;
      snow.wobble += 0.03;
      snow.x += Math.sin(snow.wobble) * 0.4;
      if (snow.y > this.height) {
        snow.y = -10;
        snow.x = Math.random() * this.width;
      }
    }

    // 11. CHECK FALL DEATH (GAME OVER)
    if (this.player.y > this.height + 30) {
      this.triggerGameOver();
    }

    // Inform React UI of stats change
    if (this.onStatsUpdate) {
      this.onStatsUpdate({ ...this.stats });
    }
  }

  // --- ITEM HANDLER ---
  private handleItemCollect(item: Item): boolean {
    item.collected = true;

    if (item.type === 'SPRING') {
      soundManager.playSpring();
      this.player.vy = PHYSICS.SPRING_FORCE;
      this.stats.platformsBounced++;
      return true;
    }

    if (item.type === 'TRAMPOLINE') {
      soundManager.playTrampoline();
      this.player.vy = PHYSICS.TRAMPOLINE_FORCE;
      this.stats.platformsBounced++;
      return true;
    }

    if (item.type === 'JETPACK') {
      soundManager.playCollectGift();
      this.player.hasJetpack = true;
      this.player.jetpackEndTime = performance.now() + PHYSICS.JETPACK_DURATION;
      return true;
    }

    if (item.type === 'SHIELD') {
      soundManager.playCollectGift();
      this.player.hasShield = true;
      return false;
    }

    return false;
  }

  private createTechMonsterDefeatParticles(m: Monster) {
    const cx = m.x + m.width / 2;
    const cy = m.y + m.height / 2;

    // Binary code particles (0 and 1)
    for (let b = 0; b < 10; b++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 20,
        y: cy + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 5 - 2,
        color: m.type === 'TECH_COOKIE' ? '#38bdf8' : '#f43f5e',
        size: 11,
        alpha: 1,
        life: 30,
        maxLife: 30,
        shape: 'BINARY',
        text: Math.random() > 0.5 ? '0' : '1',
      });
    }

    // Neon sparks
    for (let i = 0; i < 18; i++) {
      this.particles.push({
        x: cx,
        y: cy,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        color: m.type === 'TECH_COOKIE' ? '#fbbf24' : '#ef4444',
        size: Math.random() * 4 + 2,
        alpha: 1,
        life: 25,
        maxLife: 25,
        shape: 'SPARK',
      });
    }
  }

  private triggerGameOver() {
    this.state = 'GAME_OVER';
    soundManager.playGameOver();
    if (this.onGameOver) {
      this.onGameOver({ ...this.stats });
    }
  }

  // --- RENDER ---
  public render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Festive High-Tech Sky Gradient Background
    const altitude = this.stats.altitudeMeters;
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    if (altitude < 400) {
      bgGrad.addColorStop(0, '#061325');
      bgGrad.addColorStop(1, '#020712');
    } else if (altitude < 1000) {
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(0.5, '#042f2e');
      bgGrad.addColorStop(1, '#020617');
    } else {
      bgGrad.addColorStop(0, '#1e1b4b');
      bgGrad.addColorStop(0.5, '#064e3b');
      bgGrad.addColorStop(1, '#030712');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Parallax Cyber Aurora Ribbons
    this.renderAurora(ctx);

    // 3. Cyber Grid Horizon
    this.renderCyberGrid(ctx);

    // 4. Distant Cyber Trees
    this.renderDistantCyberTrees(ctx);

    // 5. Parallax Falling Snowflakes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    for (const snow of this.snowflakes) {
      ctx.beginPath();
      ctx.arc(snow.x, snow.y, snow.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Render Platforms (including falling broken halves)
    for (const p of this.platforms) {
      this.renderPlatform(ctx, p);
    }

    // 7. Render Items / Gadgets
    for (const item of this.items) {
      this.renderItem(ctx, item);
    }

    // 8. Render Tech Monsters
    for (const m of this.monsters) {
      this.renderMonster(ctx, m);
    }

    // 9. Render Lasers
    for (const l of this.lasers) {
      this.renderLaser(ctx, l);
    }

    // 10. Render Particles
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 8;

      if (pt.shape === 'BINARY' && pt.text) {
        ctx.font = 'bold 12px monospace';
        ctx.fillText(pt.text, pt.x, pt.y);
      } else if (pt.shape === 'STAR') {
        this.drawStar(ctx, pt.x, pt.y, 4, pt.size * 1.5, pt.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 11. Render Floaki the Chrome Unicorn
    this.renderPlayer(ctx);
  }

  // --- DRAWING HELPERS ---

  private renderAurora(ctx: CanvasRenderingContext2D) {
    const time = performance.now() * 0.0008;
    ctx.save();
    ctx.globalAlpha = 0.18;

    ctx.beginPath();
    ctx.moveTo(0, 80);
    for (let x = 0; x <= this.width; x += 30) {
      const y = 140 + Math.sin(x * 0.015 + time) * 35 + Math.cos(x * 0.02 - time * 0.5) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(this.width, 0);
    ctx.lineTo(0, 0);
    const grad1 = ctx.createLinearGradient(0, 0, 0, 220);
    grad1.addColorStop(0, '#10b981');
    grad1.addColorStop(1, 'transparent');
    ctx.fillStyle = grad1;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 160);
    for (let x = 0; x <= this.width; x += 30) {
      const y = 200 + Math.sin(x * 0.012 - time * 1.2) * 45;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(this.width, 0);
    ctx.lineTo(0, 0);
    const grad2 = ctx.createLinearGradient(0, 0, 0, 280);
    grad2.addColorStop(0, '#06b6d4');
    grad2.addColorStop(0.7, '#ec4899');
    grad2.addColorStop(1, 'transparent');
    ctx.fillStyle = grad2;
    ctx.fill();

    ctx.restore();
  }

  private renderCyberGrid(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.strokeStyle = THEME_COLORS.cyberGrid;
    ctx.lineWidth = 1;

    const gridSpacing = 40;
    for (let x = 0; x <= this.width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }

    const offset = (this.cameraY * 0.5) % gridSpacing;
    for (let y = offset; y <= this.height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderDistantCyberTrees(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    const treeY = this.height - 60 + ((this.cameraY * 0.08) % 300);

    for (let tx = 45; tx < this.width - 20; tx += 95) {
      ctx.fillStyle = '#064e3b';
      ctx.beginPath();
      ctx.moveTo(tx, treeY - 80);
      ctx.lineTo(tx - 25, treeY);
      ctx.lineTo(tx + 25, treeY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(tx, treeY - 80, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private renderPlatform(ctx: CanvasRenderingContext2D, p: Platform) {
    ctx.save();
    const { x, y, width, height, type, broken } = p;

    // IF FRAGILE AND BROKEN: Draw split halves tumbling away and falling!
    if (broken && type === 'FRAGILE') {
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = '#f43f5e';
      ctx.fillStyle = '#2a0812';
      ctx.lineWidth = 2;

      const halfW = width / 2;
      const angle = p.pieceAngle || 0;
      const leftShift = p.pieceLeftX || 0;
      const rightShift = p.pieceRightX || 0;

      // Left half falling & tilting counterclockwise
      ctx.save();
      ctx.translate(x + halfW / 2 + leftShift, y + height / 2);
      ctx.rotate(-angle);
      ctx.beginPath();
      ctx.roundRect(-halfW / 2, -height / 2, halfW - 2, height, [6, 2, 2, 6]);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Right half falling & tilting clockwise
      ctx.save();
      ctx.translate(x + halfW + halfW / 2 + rightShift, y + height / 2);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.roundRect(-halfW / 2, -height / 2, halfW - 2, height, [2, 6, 6, 2]);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();
      return;
    }

    if (p.opacity !== undefined) {
      ctx.globalAlpha = p.opacity;
    }

    const radius = 8;
    let mainColor = THEME_COLORS.neonGreen;
    let coreColor = '#a7f3d0';
    let glowColor = 'rgba(16, 185, 129, 0.7)';

    if (type === 'MOVING') {
      mainColor = THEME_COLORS.neonCyan;
      coreColor = '#cffafe';
      glowColor = 'rgba(6, 182, 212, 0.85)';
    } else if (type === 'FRAGILE') {
      mainColor = THEME_COLORS.neonRed;
      coreColor = '#ffe4e6';
      glowColor = 'rgba(244, 63, 94, 0.85)';
    } else if (type === 'ELEVATOR') {
      mainColor = THEME_COLORS.neonGold;
      coreColor = '#fef3c7';
      glowColor = 'rgba(245, 158, 11, 0.8)';
    } else if (type === 'DISAPPEARING') {
      mainColor = THEME_COLORS.neonPurple;
      coreColor = '#f3e8ff';
      glowColor = 'rgba(168, 85, 247, 0.8)';
    } else if (type === 'BOOST') {
      mainColor = '#22c55e';
      coreColor = '#ffffff';
      glowColor = 'rgba(34, 197, 94, 0.9)';
    }

    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12;

    // Platform Base Body
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = type === 'FRAGILE' ? '#250810' : '#051923';
    ctx.fill();

    // Platform Neon Border
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = mainColor;
    ctx.stroke();

    // High Tech Digital Neon Core Rail
    ctx.shadowBlur = 8;
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + height / 2);
    ctx.lineTo(x + width - 10, y + height / 2);
    ctx.stroke();

    // Platform decorative digital terminal dots
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(x + 8, y + height / 2, 2.2, 0, Math.PI * 2);
    ctx.arc(x + width - 8, y + height / 2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // SPECIAL VISUALS FOR FRAGILE PLATFORMS
    if (type === 'FRAGILE') {
      // Prominent digital crack down the center
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x + width * 0.48, y);
      ctx.lineTo(x + width * 0.52, y + height * 0.4);
      ctx.lineTo(x + width * 0.46, y + height * 0.7);
      ctx.lineTo(x + width * 0.51, y + height);
      ctx.stroke();

      // Subtle warning glitch dashes
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + 2);
      ctx.lineTo(x + 22, y + height - 2);
      ctx.moveTo(x + width - 22, y + 2);
      ctx.lineTo(x + width - 14, y + height - 2);
      ctx.stroke();
    } else if (type === 'MOVING') {
      // Animated chevron pulse and movement arrow indicators
      const t = (performance.now() * 0.005) % 1;
      ctx.fillStyle = '#a5f3fc';
      ctx.beginPath();
      ctx.arc(x + width * t, y + height / 2, 2, 0, Math.PI * 2);
      ctx.fill();

      // Tiny left/right arrow glow
      ctx.fillStyle = '#38bdf8';
      ctx.font = '8px monospace';
      ctx.fillText('◄', x + 12, y + height / 2 + 3);
      ctx.fillText('►', x + width - 18, y + height / 2 + 3);
    }

    ctx.restore();
  }

  private renderItem(ctx: CanvasRenderingContext2D, item: Item) {
    if (item.collected) return;
    const { x, y, width, height, type } = item;
    const floatOffset = Math.sin((item.animationPhase || 0) * 2) * 3;

    ctx.save();
    ctx.translate(x + width / 2, y + height / 2 + floatOffset);

    if (type === 'SPRING') {
      // Quantum Neon Spring
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.lineTo(10, 3);
      ctx.lineTo(-10, -3);
      ctx.lineTo(10, -8);
      ctx.stroke();
    } else if (type === 'TRAMPOLINE') {
      // Christmas Cyber Star Pad
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#f59e0b';
      this.drawStar(ctx, 0, 0, 5, 14, 6);
      ctx.fill();
    } else if (type === 'JETPACK') {
      // Candy-Cane Cyber Jetpack
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-11, -12, 9, 20);
      ctx.fillRect(2, -12, 9, 20);

      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(-11, -8, 9, 4);
      ctx.fillRect(-11, 0, 9, 4);
      ctx.fillRect(2, -8, 9, 4);
      ctx.fillRect(2, 0, 9, 4);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, 8, 7, 4);
      ctx.fillRect(3, 8, 7, 4);
    } else if (type === 'SHIELD') {
      // Star Shield Orb
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      this.drawStar(ctx, 0, 0, 6, 8, 3);
      ctx.fill();
    }

    ctx.restore();
  }

  // TECH MONSTERS: Cookies, Ad-Blockers & Glitch Popups
  private renderMonster(ctx: CanvasRenderingContext2D, m: Monster) {
    ctx.save();
    ctx.translate(m.x + m.width / 2, m.y + m.height / 2);

    if (m.alive) {
      if (m.type === 'TECH_COOKIE') {
        // --- DIGITAL COOKIE MONSTER ---
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 14;

        // Cookie Wafer Body
        ctx.fillStyle = '#b45309';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Chocolate Chip Circuit Nodes
        const chips = [
          { x: -7, y: -7 },
          { x: 6, y: -5 },
          { x: -5, y: 7 },
          { x: 7, y: 7 },
          { x: 0, y: 1 },
        ];
        for (const chip of chips) {
          ctx.fillStyle = '#451a03';
          ctx.beginPath();
          ctx.arc(chip.x, chip.y, 3, 0, Math.PI * 2);
          ctx.fill();

          // Glowing circuit center
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(chip.x, chip.y, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Cyber Binary Circuit Lines connecting chips
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-7, -7);
        ctx.lineTo(0, 1);
        ctx.lineTo(6, -5);
        ctx.stroke();

        // Angry Pixel Eyes / Visor
        ctx.fillStyle = '#38bdf8';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 6;
        ctx.fillRect(-8, -4, 4, 3);
        ctx.fillRect(4, -4, 4, 3);

        // Cyber Bite Mark at top right edge
        ctx.fillStyle = '#070d18';
        ctx.beginPath();
        ctx.arc(14, -13, 6, 0, Math.PI * 2);
        ctx.fill();

        // Tiny floating tech badge above
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('COOKIE.exe', 0, -22);
      } else if (m.type === 'AD_BLOCKER') {
        // --- CYBER AD-BLOCKER MONSTER ---
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 16;

        // Hexagonal Shield Body
        const r = 20;
        ctx.fillStyle = '#450a0a';
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2.5;

        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const angle = (a * Math.PI) / 3;
          const hx = r * Math.cos(angle);
          const hy = r * Math.sin(angle);
          if (a === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Universal Digital Stop / Block Symbol
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -2, 11, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-8, -10);
        ctx.lineTo(8, 6);
        ctx.stroke();

        // Bold text "AD"
        ctx.fillStyle = '#ffffff';
        ctx.font = 'black 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('AD', 0, 1);

        // Subtext "BLOCK"
        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 7px monospace';
        ctx.fillText('BLOCK', 0, 12);
      } else {
        // --- GLITCH POPUP DRONE ---
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 12;

        // Window Frame
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.fillRect(-18, -14, 36, 28);
        ctx.strokeRect(-18, -14, 36, 28);

        // Window Title Bar
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(-17, -13, 34, 7);

        // Window Text
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('! 404', 0, 4);

        // Robotic eye scanner on bottom
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Disintegrating / falling
      ctx.globalAlpha = 1 - (m.deathProgress || 0);
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private renderLaser(ctx: CanvasRenderingContext2D, l: Laser) {
    ctx.save();
    ctx.shadowColor = l.color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(l.x, l.y);
    ctx.lineTo(l.x, l.y + 18);
    ctx.stroke();

    this.drawStar(ctx, l.x, l.y, 4, 6, 2.5);
    ctx.fill();
    ctx.restore();
  }

  private renderPlayer(ctx: CanvasRenderingContext2D) {
    ctx.save();
    const px = this.player.x + UNICORN_SIZE.WIDTH / 2;
    const py = this.player.y + UNICORN_SIZE.HEIGHT / 2;

    ctx.translate(px, py);
    ctx.rotate(this.player.tilt);

    if (!this.player.facingRight) {
      ctx.scale(-1, 1);
    }

    // 1. Aurora / Frost Aura Effect
    if (this.activeCosmetics.auroraAura) {
      ctx.save();
      const auraPulse = Math.sin(performance.now() * 0.006) * 4;
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 24 + auraPulse;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, UNICORN_SIZE.WIDTH * 0.52 + auraPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Shield Bubble
    if (this.player.hasShield) {
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 20;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.beginPath();
      ctx.arc(0, 0, UNICORN_SIZE.WIDTH * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. Draw Clean Floaki Chrome Unicorn Image (Hat-Free & Shadow-Free!)
    const w = UNICORN_SIZE.WIDTH;
    const h = UNICORN_SIZE.HEIGHT;

    if (this.unicornLoaded) {
      ctx.drawImage(this.unicornImg, -w / 2, -h / 2, w, h);
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.4, h * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Rudolph Laser Horn Glow (Cosmetic or Active Horn)
    if (this.activeCosmetics.rudolphHorn) {
      const hornTipX = w * 0.44;
      const hornTipY = -h * 0.46;
      ctx.save();
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(hornTipX, hornTipY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Candy-Cane Jetpack strapped onto back during active boost
    if (this.player.hasJetpack) {
      ctx.save();
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-18, -10, 10, 24);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(-18, -6, 10, 5);
      ctx.fillRect(-18, 4, 10, 5);

      const flameH = 15 + Math.random() * 10;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-18, 14);
      ctx.lineTo(-8, 14);
      ctx.lineTo(-13, 14 + flameH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spikes: number,
    outerRadius: number,
    innerRadius: number
  ) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  }

  public destroy() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }
}
