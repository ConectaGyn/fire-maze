import Phaser from 'phaser';
import { generateLevel, TILE_SIZE } from '../maps/levelGenerator.js';
import { calculateScore } from '../systems/ScoreSystem.js';
import { SoundSystem } from '../systems/SoundSystem.js';

const MAX_TIME = 60;
const WATER_MAX = 100;
const WATER_SHOT_COST = 6;
const WATER_RECHARGE_PER_SECOND = 24;
const WATER_RECHARGE_DELAY = 700;
const WATER_SHOT_COOLDOWN = 180;

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.grid = [];
    this.level = [];
    this.fireCells = new Set();
    this.fastFireCells = new Set();
    this.burnedCells = new Set();
    this.stats = null;
    this.sounds = new SoundSystem();
  }

  init(data) {
    this.currentLevel = data.level || 1;
    this.totalStats = data.totalStats || {
      seeds: 0,
      animals: 0,
      smokeDamage: 0,
      fireHits: 0,
      treesCleaned: 0,
      score: 0
    };
    this.finished = false;
  }

  create() {
    this.level = generateLevel(this.currentLevel);
    this.grid = this.level.map((row) => row.split(''));
    this.fireCells = new Set();
    this.fastFireCells = new Set();
    this.burnedCells = new Set();
    
    const timeLimit = Math.max(30, MAX_TIME - (this.currentLevel * 2));
    this.stats = {
      seeds: 0,
      animals: 0,
      smokeDamage: 0,
      fireHits: 0,
      treesCleaned: 0,
      timeRemaining: timeLimit,
      escaped: false,
    };

    this.walls = this.physics.add.staticGroup();
    this.seeds = this.physics.add.staticGroup();
    this.animals = this.physics.add.staticGroup();
    this.fires = this.physics.add.staticGroup();
    this.smokeParticles = [];
    this.fireSprites = new Map();
    this.fireGlows = new Map();
    this.scorchedSprites = new Map();
    this.smokeSprites = new Map();
    this.wallSprites = new Map();
    this.playerDirection = 'down';
    this.waterLevel = WATER_MAX;
    this.waterWarningUntil = 0;
    this.lastWaterUseAt = 0;
    this.lastWaterShotAt = 0;

    this.buildMap();
    this.createPlayer();
    this.createHud();
    this.createCompass();
    this.createFireEffects();
    this.createWaterEffects();
    this.sounds.unlock();
    
    // Música de fundo
    if (!this.bgMusic) {
      this.bgMusic = this.sound.add('music', { loop: true, volume: 0.35 });
    }
    if (!this.bgMusic.isPlaying) {
      this.bgMusic.play();
    }

    this.setupControls();
    this.setupCollisions();
    this.setupTimers();

    this.cameras.main.setBounds(0, 0, this.level[0].length * TILE_SIZE, this.level.length * TILE_SIZE);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.physics.world.setBounds(0, 0, this.level[0].length * TILE_SIZE, this.level.length * TILE_SIZE);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.sounds.shutdown());
  }

  update(_, delta) {
    if (this.finished) {
      this.player.setVelocity(0, 0);
      return;
    }
    this.handleMovement();
    this.handleWaterInput(delta);
    this.updateFireAnimation();
    this.updateSmokeVisibility();
    this.updateCompass();
    this.updateHud();
  }

  buildMap() {
    this.level.forEach((row, y) => {
      row.split('').forEach((tile, x) => {
        const worldX = x * TILE_SIZE + TILE_SIZE / 2;
        const worldY = y * TILE_SIZE + TILE_SIZE / 2;
        this.add.image(worldX, worldY, tile === 'E' ? 'safe' : 'path');

        if (tile === '1') {
          const variant = Math.abs((x * 17 + y * 31) % 4);
          const wall = this.walls.create(worldX, worldY, `tree-${variant}`);
          wall.setDepth(3);
          wall.setData('variant', variant);
          wall.setData('burnt', false);
          wall.refreshBody();
          this.wallSprites.set(`${x},${y}`, wall);
        }

        if (tile === 'S') {
          this.startPosition = { x: worldX, y: worldY };
        }

        if (tile === 'E') {
          this.exitPosition = { x: worldX, y: worldY };
          this.exitZone = this.add.zone(worldX, worldY, TILE_SIZE, TILE_SIZE);
          this.physics.add.existing(this.exitZone, true);
          this.createSafeAreaMarker(worldX, worldY);
        }

        if (tile === 'C') {
          const seed = this.seeds.create(worldX, worldY, this.getSeedTexture(x, y));
          seed.setDepth(4);
          seed.body.setSize(20, 18);
          seed.body.setOffset(10, 12);
          seed.refreshBody();
          this.addSeedIdle(seed, x, y);
        }

        if (tile === 'A') {
          const animal = this.animals.create(worldX, worldY, this.getAnimalTexture(x, y));
          animal.setDepth(5);
          animal.body.setSize(24, 22);
          animal.body.setOffset(8, 10);
          animal.refreshBody();
          this.addAnimalIdle(animal, x, y);
        }

        if (tile === 'F' || tile === 'B') {
          this.addFire(x, y, tile === 'B');
        }
      });
    });
  }

  getTreeTexture(x, y) {
    return `tree-${Math.abs((x * 17 + y * 31) % 4)}`;
  }

  createSafeAreaMarker(worldX, worldY) {
    const aura = this.add.circle(worldX, worldY, 25, 0x91f0a6, 0.16).setDepth(3);
    const signPost = this.add.rectangle(worldX, worldY - 32, 3, 17, 0x6a4425, 1).setDepth(6);
    const sign = this.add.rectangle(worldX, worldY - 43, 62, 18, 0x1f6f43, 0.96).setDepth(6);
    sign.setStrokeStyle(2, 0xf2d36a, 1);
    const signText = this.add.text(worldX, worldY - 43, 'AREA\nSEGURA', {
      fontFamily: 'Pixelify Sans',
      fontSize: '11px',
      color: '#fff6d0',
      align: 'center',
      lineSpacing: -3,
    }).setOrigin(0.5).setDepth(7);

    this.tweens.add({
      targets: aura,
      alpha: { from: 0.1, to: 0.3 },
      scale: { from: 0.92, to: 1.28 },
      duration: 1100,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    this.tweens.add({
      targets: [signPost, sign, signText],
      y: '-=2',
      duration: 1300,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  getSeedTexture(x, y) {
    const seeds = ['seed-pouch', 'seed-sprout', 'seed-cone', 'seed-cluster'];
    return seeds[Math.abs((x * 7 + y * 13) % seeds.length)];
  }

  addSeedIdle(seed, x, y) {
    const glow = this.add.circle(seed.x, seed.y, 14, 0xf4d56d, 0.12).setDepth(3);

    this.tweens.add({
      targets: seed,
      y: seed.y - 2,
      scale: { from: 0.95, to: 1.04 },
      duration: 1100 + ((x + y) % 5) * 90,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    this.tweens.add({
      targets: glow,
      alpha: { from: 0.06, to: 0.18 },
      scale: { from: 0.85, to: 1.15 },
      duration: 1200 + ((x * y) % 4) * 120,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  getAnimalTexture(x, y) {
    const animals = [
      'animal-rabbit',
      'animal-bird',
      'animal-tortoise',
      'animal-squirrel',
      'animal-lizard',
      'animal-frog',
      'animal-opossum',
      'animal-owl',
    ];
    return animals[Math.abs((x * 11 + y * 23) % animals.length)];
  }

  addAnimalIdle(animal, x, y) {
    const isTinyMover = ['animal-bird', 'animal-frog', 'animal-squirrel'].includes(animal.texture.key);

    this.tweens.add({
      targets: animal,
      scaleX: { from: 0.96, to: 1.04 },
      scaleY: { from: 1.02, to: 0.96 },
      y: animal.y + (isTinyMover ? ((x + y) % 2 === 0 ? -2 : 2) : ((x + y) % 2 === 0 ? -1 : 1)),
      duration: 900 + ((x * y) % 500),
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  createPlayer() {
    this.player = this.physics.add.sprite(this.startPosition.x, this.startPosition.y, 'player-down-0');
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(18, 20);
    this.player.body.setOffset(8, 12);
  }

  setupControls() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,SHIFT,SPACE');
    this.input.keyboard.on('keydown', () => this.sounds.unlock());

    this.devInput = '';
    this.devMode = false;
    this.input.keyboard.on('keydown', (event) => {
      this.devInput += event.key.toLowerCase();
      if (this.devInput.endsWith('dev')) {
        this.devMode = !this.devMode;
        this.devInput = '';
        if (this.devMode) {
          this.waterLevel = WATER_MAX;
          this.sounds.playSeed();
        }
      }
      if (this.devInput.length > 10) this.devInput = this.devInput.slice(-10);
    });

    this.input.keyboard.on('keydown-P', () => {
      if (this.finished) return;
      this.scene.pause();
      this.scene.launch('PauseScene');
    });

    this.input.keyboard.on('keydown-ESC', () => {
      if (this.bgMusic) this.bgMusic.stop();
      this.scene.start('MenuScene');
    });
  }

  createHud() {
    this.hud = this.add.container(this.scale.width / 2, this.scale.height - 36).setScrollFactor(0).setDepth(20);
    this.hudBg = this.add.rectangle(0, 0, 720, 56, 0x102018, 0.86).setOrigin(0.5);
    this.hudBg.setStrokeStyle(2, 0x7fcf8a, 0.7);
    this.hudText = this.add.text(0, -8, '', {
      fontFamily: 'Pixelify Sans',
      fontSize: '19px',
      color: '#fff6d0',
    }).setOrigin(0.5);
    this.hudDivider = this.add.rectangle(0, -27, 660, 2, 0xffcf63, 0.35).setOrigin(0.5);
    this.waterBarBg = this.add.rectangle(74, 16, 210, 10, 0x183442, 1).setOrigin(0, 0.5);
    this.waterBarBg.setStrokeStyle(1, 0x9fe7ff, 0.75);
    this.waterBarFill = this.add.rectangle(75, 16, 208, 8, 0x55cfff, 1).setOrigin(0, 0.5);
    this.waterText = this.add.text(-30, 16, 'AGUA', {
      fontFamily: 'Pixelify Sans',
      fontSize: '15px',
      color: '#bdefff',
    }).setOrigin(0.5);
    this.hud.add([this.hudBg, this.hudDivider, this.hudText, this.waterBarBg, this.waterBarFill, this.waterText]);

    this.warningText = this.add.text(this.scale.width / 2, this.scale.height - 92, 'ESC - Sair sem salvar', {
      fontFamily: 'Pixelify Sans',
      fontSize: '22px',
      color: '#ffffff',
      alpha: 0.7
    }).setOrigin(0.5).setScrollFactor(0).setDepth(21);
  }

  createCompass() {
    const x = this.scale.width - 86;
    const y = 88;

    this.compass = this.add.container(x, y).setScrollFactor(0).setDepth(22);
    const shadow = this.add.circle(3, 5, 46, 0x02080b, 0.42);
    const outer = this.add.circle(0, 0, 45, 0x10222b, 0.94);
    outer.setStrokeStyle(3, 0x8bdfff, 0.85);
    const ring = this.add.circle(0, 0, 36, 0x163b4d, 0.7);
    ring.setStrokeStyle(2, 0x2f8ec4, 0.8);
    const glass = this.add.circle(-7, -9, 25, 0x9fe7ff, 0.08);
    const center = this.add.circle(0, 0, 5, 0xd9f8ff, 0.95);

    const ticks = [];
    for (let i = 0; i < 16; i += 1) {
      const angle = (Math.PI * 2 * i) / 16;
      const longTick = i % 4 === 0;
      const tick = this.add.rectangle(
        Math.cos(angle) * 34,
        Math.sin(angle) * 34,
        longTick ? 3 : 2,
        longTick ? 10 : 6,
        longTick ? 0xbdefff : 0x5ab6df,
        longTick ? 0.95 : 0.72,
      );
      tick.setRotation(angle + Math.PI / 2);
      ticks.push(tick);
    }

    const north = this.add.text(0, -30, 'N', {
      fontFamily: 'Pixelify Sans',
      fontSize: '14px',
      color: '#e8fbff',
    }).setOrigin(0.5);
    const east = this.add.text(29, 0, 'L', {
      fontFamily: 'Pixelify Sans',
      fontSize: '13px',
      color: '#8edcff',
    }).setOrigin(0.5);
    const south = this.add.text(0, 30, 'S', {
      fontFamily: 'Pixelify Sans',
      fontSize: '13px',
      color: '#8edcff',
    }).setOrigin(0.5);
    const west = this.add.text(-29, 0, 'O', {
      fontFamily: 'Pixelify Sans',
      fontSize: '13px',
      color: '#8edcff',
    }).setOrigin(0.5);

    const labelBg = this.add.rectangle(0, 58, 116, 30, 0x10222b, 0.92);
    labelBg.setStrokeStyle(2, 0x2f8ec4, 0.7);
    const label = this.add.text(0, 51, 'AREA SEGURA', {
      fontFamily: 'Pixelify Sans',
      fontSize: '14px',
      color: '#bdefff',
    }).setOrigin(0.5);
    this.compassDistanceText = this.add.text(0, 65, '', {
      fontFamily: 'Pixelify Sans',
      fontSize: '13px',
      color: '#fff6d0',
    }).setOrigin(0.5);

    this.compassArrow = this.add.container(0, 0);
    const arrowGlow = this.add.triangle(0, -14, 0, -36, -16, 9, 16, 9, 0x4bd2ff, 0.22);
    const shaft = this.add.rectangle(0, -2, 8, 30, 0x1e8fe8, 1);
    const shaftHighlight = this.add.rectangle(-2, -3, 2, 25, 0xd9f8ff, 0.9);
    const tip = this.add.triangle(0, -27, 0, -18, -12, 5, 12, 5, 0x9fe7ff, 1);
    const tail = this.add.triangle(0, 17, -8, 4, 8, 4, 0, 14, 0x155ea8, 1);
    this.compassArrow.add([arrowGlow, shaft, shaftHighlight, tip, tail]);

    this.compass.add([
      shadow,
      outer,
      ring,
      glass,
      ...ticks,
      north,
      east,
      south,
      west,
      this.compassArrow,
      center,
      labelBg,
      label,
      this.compassDistanceText,
    ]);

    this.tweens.add({
      targets: ring,
      alpha: { from: 0.56, to: 0.86 },
      scale: { from: 0.94, to: 1.04 },
      duration: 900,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    this.tweens.add({
      targets: arrowGlow,
      alpha: { from: 0.12, to: 0.35 },
      duration: 520,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  updateCompass() {
    if (!this.exitPosition || !this.compassArrow) return;

    const angle = Phaser.Math.Angle.Between(
      this.player.x,
      this.player.y,
      this.exitPosition.x,
      this.exitPosition.y,
    );
    this.compassArrow.setRotation(angle + Math.PI / 2);

    const distanceInTiles = Math.max(
      0,
      Math.round(Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.exitPosition.x,
        this.exitPosition.y,
      ) / TILE_SIZE),
    );
    this.compassDistanceText.setText(`${distanceInTiles} m`);
  }

  createFireEffects() {
    this.sparkEmitter = this.add.particles(0, 0, 'spark', {
      angle: { min: 245, max: 295 },
      speed: { min: 35, max: 110 },
      lifespan: 680,
      scale: { start: 0.95, end: 0 },
      alpha: { start: 1, end: 0 },
      gravityY: -30,
      blendMode: 'ADD',
      emitting: false,
    });
    this.sparkEmitter.setDepth(12);

    this.ashEmitter = this.add.particles(0, 0, 'ash', {
      angle: { min: 250, max: 290 },
      speed: { min: 10, max: 38 },
      lifespan: 1700,
      scale: { start: 0.6, end: 0.15 },
      alpha: { start: 0.35, end: 0 },
      gravityY: -18,
      emitting: false,
    });
    this.ashEmitter.setDepth(13);
  }

  createWaterEffects() {
    this.waterEmitter = this.add.particles(0, 0, 'water-drop', {
      speed: { min: 170, max: 260 },
      lifespan: 280,
      scale: { start: 0.95, end: 0.1 },
      alpha: { start: 0.95, end: 0 },
      blendMode: 'ADD',
      emitting: false,
    });
    this.waterEmitter.setDepth(15);
  }

  setupCollisions() {
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.overlap(this.player, this.seeds, (_, seed) => {
      seed.destroy();
      this.stats.seeds += 1;
      this.sounds.playSeed();
    });
    this.physics.add.overlap(this.player, this.animals, (_, animal) => {
      animal.destroy();
      this.stats.animals += 1;
      this.sounds.playAnimal();
    });
    this.physics.add.overlap(this.player, this.exitZone, () => this.finishGame(true));
    this.physics.add.overlap(this.player, this.fires, () => {
      if (this.devMode) return;
      this.stats.fireHits += 1;
      this.finishGame(false);
    });
  }

  setupTimers() {
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (this.devMode) return;
        this.stats.timeRemaining -= 1;
        if (this.stats.timeRemaining <= 0) {
          this.finishGame(false);
        }
      },
    });

    this.time.addEvent({
      delay: Math.max(800, 3200 - this.currentLevel * 300),
      loop: true,
      callback: () => this.spreadFire(),
    });

    this.time.addEvent({
      delay: Math.max(400, 2000 - this.currentLevel * 200),
      loop: true,
      callback: () => this.spreadFastFire(),
    });

    this.time.addEvent({
      delay: 1300,
      loop: true,
      callback: () => {
        if (this.isPlayerInSmoke() && !this.devMode) {
          this.stats.smokeDamage += 1;
          this.cameras.main.shake(100, 0.002);
        }
      },
    });
  }

  handleMovement() {
    const speed = this.keys.SHIFT.isDown ? 190 : 135;
    let velocityX = 0;
    let velocityY = 0;

    if (this.cursors.left.isDown || this.keys.A.isDown) velocityX = -speed;
    if (this.cursors.right.isDown || this.keys.D.isDown) velocityX = speed;
    if (this.cursors.up.isDown || this.keys.W.isDown) velocityY = -speed;
    if (this.cursors.down.isDown || this.keys.S.isDown) velocityY = speed;

    this.player.setVelocity(velocityX, velocityY);
    this.player.body.velocity.normalize().scale(speed);
    this.updatePlayerFrame(velocityX, velocityY);

    if (velocityX !== 0 || velocityY !== 0) {
      // Som de caminhada removido a pedido do usuário
    }
  }

  updatePlayerFrame(velocityX, velocityY) {
    if (velocityX !== 0 || velocityY !== 0) {
      if (Math.abs(velocityX) > Math.abs(velocityY)) {
        this.playerDirection = velocityX > 0 ? 'right' : 'left';
      } else {
        this.playerDirection = velocityY > 0 ? 'down' : 'up';
      }
    }

    const moving = velocityX !== 0 || velocityY !== 0;
    const frame = moving ? Math.floor(this.time.now / 150) % 2 : 0;
    this.player.setTexture(`player-${this.playerDirection}-${frame}`);
  }

  handleWaterInput(delta) {
    if (this.devMode) {
      this.waterLevel = WATER_MAX;
    }

    if (this.keys.SPACE.isDown) {
      this.shootWater();
      return;
    }

    if (this.time.now - this.lastWaterUseAt < WATER_RECHARGE_DELAY) return;

    this.waterLevel = Math.min(
      WATER_MAX,
      this.waterLevel + WATER_RECHARGE_PER_SECOND * (delta / 1000),
    );
  }

  shootWater() {
    if (this.time.now - this.lastWaterShotAt < WATER_SHOT_COOLDOWN) return;
    if (this.waterLevel < WATER_SHOT_COST) {
      this.waterWarningUntil = this.time.now + 500;
      this.warningText.setText('SEM AGUA!');
      return;
    }

    const direction = this.getDirectionVector();
    const playerTileX = Math.floor(this.player.x / TILE_SIZE);
    const playerTileY = Math.floor(this.player.y / TILE_SIZE);
    const targetX = playerTileX + direction.x;
    const targetY = playerTileY + direction.y;
    const targetTile = this.grid[targetY]?.[targetX];

    if (!targetTile) return;

    this.lastWaterShotAt = this.time.now;
    this.lastWaterUseAt = this.time.now;
    if (!this.devMode) {
      this.waterLevel = Math.max(0, this.waterLevel - WATER_SHOT_COST);
    }
    this.sounds.playWater();
    this.showWaterJet(direction, targetX, targetY);

    if (targetTile === '1') {
      this.restoreBurntTree(targetX, targetY);
      return;
    }

    this.restoreScorchedPath(targetX, targetY);
  }

  getDirectionVector() {
    const vectors = {
      up: { x: 0, y: -1, angle: 270 },
      down: { x: 0, y: 1, angle: 90 },
      left: { x: -1, y: 0, angle: 180 },
      right: { x: 1, y: 0, angle: 0 },
    };

    return vectors[this.playerDirection] ?? vectors.down;
  }

  showWaterJet(direction, targetX, targetY) {
    const startX = this.player.x + direction.x * 12;
    const startY = this.player.y + direction.y * 12;
    const endX = targetX * TILE_SIZE + TILE_SIZE / 2;
    const endY = targetY * TILE_SIZE + TILE_SIZE / 2;
    const stream = this.add.line(0, 0, startX, startY, endX, endY, 0x9fe7ff, 0.85)
      .setOrigin(0)
      .setDepth(15)
      .setLineWidth(4);

    this.waterEmitter.setPosition(startX, startY);
    this.waterEmitter.setEmitterAngle(direction.angle);
    this.waterEmitter.explode(16);

    this.tweens.add({
      targets: stream,
      alpha: 0,
      duration: 180,
      onComplete: () => stream.destroy(),
    });

    const splash = this.add.circle(endX, endY, 8, 0xcaf6ff, 0.55).setDepth(15);
    this.tweens.add({
      targets: splash,
      alpha: 0,
      scale: 2.1,
      duration: 230,
      onComplete: () => splash.destroy(),
    });
  }

  restoreBurntTree(x, y) {
    const wall = this.wallSprites.get(`${x},${y}`);
    if (!wall || !wall.getData('burnt')) return;

    let variant = wall.getData('variant');
    if (variant === undefined) {
      variant = Math.abs((x * 17 + y * 31) % 4);
    }

    wall.setData('burnt', false);
    wall.setTexture(`tree-${variant}`);
    this.stats.treesCleaned += 1;
    this.sounds.playSeed();
    wall.setTint(0xbce8c0);
    this.time.delayedCall(180, () => wall.clearTint());
  }

  restoreScorchedPath(x, y) {
    const key = `${x},${y}`;
    if (!this.burnedCells.has(key) && !this.scorchedSprites.has(key)) return;

    this.fireCells.delete(key);
    this.fastFireCells.delete(key);
    this.burnedCells.delete(key);

    this.fireSprites.get(key)?.destroy();
    this.fireSprites.delete(key);

    this.scorchedSprites.get(key)?.destroy();
    this.scorchedSprites.delete(key);

    const glows = this.fireGlows.get(key) ?? [];
    glows.forEach((glow) => glow.destroy());
    this.fireGlows.delete(key);

    this.smokeSprites.get(key)?.destroy();
    this.smokeSprites.delete(key);

    if (this.fireCells.size === 0) {
      this.sounds.stopFire();
    }

    const restored = this.add.image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, 'path').setDepth(2);
    restored.setTint(0x9fe7a1);
    this.tweens.add({
      targets: restored,
      alpha: 0,
      duration: 520,
      onComplete: () => restored.destroy(),
    });
  }

  addFire(x, y, isFastFire = false) {
    const key = `${x},${y}`;
    if (this.fireCells.has(key) || this.grid[y]?.[x] === '1') return;

    this.fireCells.add(key);
    if (isFastFire) {
      this.fastFireCells.add(key);
    }
    this.burnedCells.add(key);
    const worldX = x * TILE_SIZE + TILE_SIZE / 2;
    const worldY = y * TILE_SIZE + TILE_SIZE / 2;

    const scorched = this.add.image(worldX, worldY, this.getScorchedTexture(x, y)).setDepth(2);
    this.scorchedSprites.set(key, scorched);
    this.destroyCollectiblesAt(worldX, worldY);
    this.scorchNearbyTrees(x, y);

    const outerGlow = this.add.circle(worldX, worldY, 38, 0xff3a10, 0.2).setDepth(6);
    const innerGlow = this.add.circle(worldX, worldY, 24, 0xffb133, 0.28).setDepth(7);
    this.fireGlows.set(key, [outerGlow, innerGlow]);

    const fire = this.fires.create(worldX, worldY - 2, 'fire-0');
    fire.setDepth(11);
    fire.refreshBody();
    this.fireSprites.set(key, fire);

    this.tweens.add({
      targets: [outerGlow, innerGlow],
      alpha: { from: 0.16, to: 0.5 },
      scale: { from: 0.85, to: 1.25 },
      duration: 430,
      yoyo: true,
      repeat: -1,
    });

    const smoke = this.add.image(worldX, worldY - 10, 'smoke').setAlpha(0.28).setDepth(14);
    this.tweens.add({
      targets: smoke,
      x: worldX + Phaser.Math.Between(-10, 10),
      y: worldY - Phaser.Math.Between(28, 48),
      alpha: { from: 0.28, to: 0.03 },
      scale: { from: 0.65, to: 1.55 },
      duration: Phaser.Math.Between(1600, 2300),
      yoyo: true,
      repeat: -1,
    });
    this.smokeParticles.push(smoke);
    this.smokeSprites.set(key, smoke);
    this.sounds.startFire();
  }

  getScorchedTexture(x, y) {
    return `scorched-${Math.abs((x * 13 + y * 19) % 3)}`;
  }

  destroyCollectiblesAt(worldX, worldY) {
    [this.seeds, this.animals].forEach((group) => {
      group.children.each((child) => {
        if (Phaser.Math.Distance.Between(child.x, child.y, worldX, worldY) < TILE_SIZE / 2) {
          child.destroy();
        }
      });
    });
  }

  scorchNearbyTrees(x, y) {
    [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ].forEach(([treeX, treeY]) => {
      const wall = this.wallSprites.get(`${treeX},${treeY}`);
      if (!wall || wall.getData('burnt')) return;

      wall.setData('burnt', true);
      wall.setTexture(`burnt-tree-${Math.abs((treeX * 17 + treeY * 31) % 4)}`);
      wall.setTint(0x9d6a45);
      this.time.delayedCall(160, () => wall.clearTint());
    });
  }

  spreadFire() {
    const regularFireCells = [...this.fireCells].filter((cell) => !this.fastFireCells.has(cell));
    const amount = this.currentLevel < 3 ? 1 : 2;
    this.spreadFromCells(regularFireCells, amount, false);
  }

  spreadFastFire() {
    this.spreadFromCells([...this.fastFireCells], 1, true);
  }

  spreadFromCells(sourceCells, amount, isFastFire) {
    const current = sourceCells.map((cell) => cell.split(',').map(Number));
    const candidates = [];

    current.forEach(([x, y]) => {
      [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ].forEach(([nextX, nextY]) => {
        const key = `${nextX},${nextY}`;
        const tile = this.grid[nextY]?.[nextX];
        if (tile && tile !== '1' && !this.burnedCells.has(key)) {
          candidates.push([nextX, nextY]);
        }
      });
    });

    Phaser.Utils.Array.Shuffle(candidates)
      .slice(0, amount)
      .forEach(([x, y]) => this.addFire(x, y, isFastFire));
  }

  updateFireAnimation() {
    const frame = Math.floor(this.time.now / 95) % 6;
    this.fireSprites.forEach((sprite) => sprite.setTexture(`fire-${frame}`));

    if (this.fireSprites.size > 0) {
      const activeFire = Phaser.Utils.Array.GetRandom([...this.fireSprites.values()]);
      this.sparkEmitter.setPosition(activeFire.x, activeFire.y + 3);
      this.sparkEmitter.explode(4);
      this.ashEmitter.setPosition(activeFire.x + Phaser.Math.Between(-8, 8), activeFire.y - 4);
      this.ashEmitter.explode(2);
    }
  }

  updateSmokeVisibility() {
    const inSmoke = this.isPlayerInSmoke();
    this.sounds.setSirenActive(inSmoke);
    if (this.time.now < this.waterWarningUntil) {
      this.warningText.setText('SEM AGUA!');
    } else {
      this.warningText.setText(inSmoke ? 'FUMACA!' : '');
    }
    const elapsed = MAX_TIME - this.stats.timeRemaining;
    const alpha = Phaser.Math.Clamp(elapsed / 180 + (inSmoke ? 0.2 : 0), 0, 0.52);

    if (!this.vignette) {
      this.vignette = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x20231f, 0)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(19);
    }

    this.vignette.setAlpha(alpha);
  }

  isPlayerInSmoke() {
    const playerTileX = Math.floor(this.player.x / TILE_SIZE);
    const playerTileY = Math.floor(this.player.y / TILE_SIZE);

    return [...this.fireCells].some((cell) => {
      const [x, y] = cell.split(',').map(Number);
      return Math.abs(playerTileX - x) + Math.abs(playerTileY - y) <= 2;
    });
  }

  updateHud() {
    const score = calculateScore(this.stats);
    let hudString = `NIVEL ${this.currentLevel}   TEMPO ${this.stats.timeRemaining}s   PTS ${this.totalStats.score + score}   SEMENTES ${this.totalStats.seeds + this.stats.seeds}   ANIMAIS ${this.totalStats.animals + this.stats.animals}`;
    
    if (this.devMode) {
      hudString += '   [DEV MODE]';
    }
    
    this.hudText.setText(hudString);

    const waterRatio = Phaser.Math.Clamp(this.waterLevel / WATER_MAX, 0, 1);
    this.waterBarFill.width = 208 * waterRatio;

    if (waterRatio < 0.2) {
      this.waterBarFill.fillColor = 0xff6f5e;
      this.waterText.setColor('#ffb5a8');
    } else {
      this.waterBarFill.fillColor = 0x55cfff;
      this.waterText.setColor('#bdefff');
    }
  }

  finishGame(escaped) {
    if (this.finished) return;
    this.finished = true;
    if (this.bgMusic) this.bgMusic.stop();
    this.sounds.shutdown();
    this.stats.escaped = escaped;
    this.stats.timeRemaining = Math.max(0, this.stats.timeRemaining);
    const stageScore = calculateScore(this.stats);

    if (escaped) {
      this.player.setVelocity(0, 0);
      this.player.setTint(0x91f0a6); // Feedback visual de "congelado/seguro"
      
      this.totalStats.seeds += this.stats.seeds;
      this.totalStats.animals += this.stats.animals;
      this.totalStats.treesCleaned += this.stats.treesCleaned;
      this.totalStats.smokeDamage += this.stats.smokeDamage;
      this.totalStats.fireHits += this.stats.fireHits;
      this.totalStats.score += stageScore;

      // Mostra mensagem de "Nivel Completo"
      const completeText = this.add.text(this.scale.width / 2, this.scale.height / 2, `NÍVEL ${this.currentLevel} COMPLETO!`, {
        fontFamily: 'Pixelify Sans',
        fontSize: '48px',
        color: '#fff1a8',
        backgroundColor: '#163020',
        padding: { x: 20, y: 10 }
      }).setOrigin(0.5).setScrollFactor(0).setDepth(100);

      this.time.delayedCall(1500, () => {
        this.scene.start('GameScene', {
          level: this.currentLevel + 1,
          totalStats: this.totalStats
        });
      });
    } else {
      const finalScore = this.totalStats.score + stageScore;
      this.scene.start('GameOverScene', {
        ...this.stats,
        seeds: this.totalStats.seeds + this.stats.seeds,
        animals: this.totalStats.animals + this.stats.animals,
        treesCleaned: this.totalStats.treesCleaned + this.stats.treesCleaned,
        smokeDamage: this.totalStats.smokeDamage + this.stats.smokeDamage,
        score: finalScore,
        level: this.currentLevel,
        escaped: false
      });
    }
  }
}
