import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.image('fundo', 'fundo.png');
    this.load.image('fundo_perdeu', 'fundo_perdeu.png');
    this.load.image('fundo_ranking', 'fundo_ranking.png');
    this.load.audio('music', 'song.mp3');
  }

  create() {
    this.createTextures();
    this.scene.start('MenuScene');
  }

  createTextures() {
    this.createTileTexture('path', 40, '#8c6741', '#9b7650', 32);
    this.createSafeTexture();
    this.createScorchedTextures();
    this.createTreeTextures();
    this.createBurntTreeTextures();
    this.createSeedTextures();
    this.createAnimalTextures();
    this.createCircleTexture('spark', 10, '#ffd45a', '#ff7b21');
    this.createCircleTexture('ember', 7, '#ffed8a', '#ff5a16');
    this.createCircleTexture('ash', 9, '#6d6c66', '#2e302d');
    this.createCircleTexture('water-drop', 8, '#9fe7ff', '#eefcff');
    this.createCircleTexture('smoke', 42, '#9c9c94', '#444642');
    this.createPlayerTextures();
    this.createFireFrames();
  }

  createTileTexture(key, size, base, accent, dots) {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(Phaser.Display.Color.HexStringToColor(base).color, 1);
    graphics.fillRect(0, 0, size, size);
    graphics.fillStyle(Phaser.Display.Color.HexStringToColor(accent).color, 1);

    for (let i = 0; i < dots; i += 1) {
      const x = Phaser.Math.Between(2, size - 4);
      const y = Phaser.Math.Between(2, size - 4);
      graphics.fillCircle(x, y, Phaser.Math.Between(1, 3));
    }

    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  createSafeTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0xa88653, 1);
    graphics.fillRect(0, 0, 40, 40);
    graphics.fillStyle(0xe7d991, 1);
    graphics.fillRoundedRect(3, 3, 34, 34, 5);
    graphics.lineStyle(2, 0x2f8f4e, 1);
    graphics.strokeRoundedRect(5, 5, 30, 30, 4);

    graphics.fillStyle(0x3eaa5c, 0.92);
    graphics.fillCircle(20, 20, 11);
    graphics.lineStyle(3, 0xffffff, 1);
    graphics.beginPath();
    graphics.moveTo(14, 20);
    graphics.lineTo(19, 25);
    graphics.lineTo(27, 15);
    graphics.strokePath();

    [
      [6, 6],
      [34, 6],
      [6, 34],
      [34, 34],
    ].forEach(([x, y]) => {
      graphics.fillStyle(0xf18432, 1);
      graphics.fillTriangle(x, y - 3, x - 4, y + 4, x + 4, y + 4);
      graphics.fillStyle(0xffffff, 1);
      graphics.fillRect(x - 2, y + 1, 4, 1);
    });

    graphics.generateTexture('safe', 40, 40);
    graphics.destroy();
  }

  createScorchedTextures() {
    for (let variant = 0; variant < 3; variant += 1) {
      const graphics = this.make.graphics({ x: 0, y: 0 }, false);
      graphics.fillStyle(0x251f18, 0.96);
      graphics.fillRect(0, 0, 40, 40);
      graphics.fillStyle(0x0f1110, 0.78);
      graphics.fillEllipse(20, 22, 34 - variant * 3, 25 + variant * 2);
      graphics.fillStyle(0x5c3922, 0.68);

      for (let i = 0; i < 14; i += 1) {
        graphics.fillCircle(
          Phaser.Math.Between(4, 36),
          Phaser.Math.Between(5, 35),
          Phaser.Math.Between(1, 3),
        );
      }

      graphics.lineStyle(1, 0x7e4726, 0.55);
      for (let i = 0; i < 5; i += 1) {
        const startX = Phaser.Math.Between(3, 20);
        const startY = Phaser.Math.Between(8, 34);
        graphics.beginPath();
        graphics.moveTo(startX, startY);
        graphics.lineTo(startX + Phaser.Math.Between(8, 24), startY + Phaser.Math.Between(-5, 5));
        graphics.strokePath();
      }

      graphics.generateTexture(`scorched-${variant}`, 40, 40);
      graphics.destroy();
    }
  }

  createTreeTextures() {
    const variants = [
      {
        key: 'tree-0',
        trunkX: 18,
        clusters: [
          [12, 16, 13, 0x1e6b3b],
          [24, 14, 15, 0x2f884d],
          [22, 26, 14, 0x225f36],
          [31, 24, 10, 0x3b9b5b],
        ],
      },
      {
        key: 'tree-1',
        trunkX: 16,
        clusters: [
          [11, 22, 14, 0x256f42],
          [20, 12, 13, 0x3d9657],
          [29, 20, 15, 0x1f6238],
          [20, 29, 10, 0x56a863],
        ],
      },
      {
        key: 'tree-2',
        trunkX: 21,
        clusters: [
          [13, 15, 12, 0x356f32],
          [24, 13, 16, 0x478c45],
          [28, 28, 13, 0x2f6a35],
          [14, 27, 12, 0x5b9f4d],
        ],
      },
      {
        key: 'tree-3',
        trunkX: 19,
        clusters: [
          [8, 20, 12, 0x235c35],
          [20, 12, 16, 0x338149],
          [31, 19, 13, 0x4d9c56],
          [20, 28, 14, 0x1d5331],
        ],
      },
    ];

    variants.forEach((variant) => this.createTreeTexture(variant));
  }

  createTreeTexture({ key, trunkX, clusters }) {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);

    graphics.fillStyle(0x0e2b1a, 0.45);
    graphics.fillEllipse(20, 33, 34, 12);

    graphics.fillStyle(0x624324, 1);
    graphics.fillRoundedRect(trunkX, 20, 7, 17, 2);
    graphics.fillStyle(0x8a6434, 1);
    graphics.fillRect(trunkX + 2, 21, 2, 14);

    clusters.forEach(([x, y, radius, color]) => {
      graphics.fillStyle(color, 1);
      graphics.fillCircle(x, y, radius);
    });

    clusters.forEach(([x, y, radius]) => {
      graphics.fillStyle(0x133d25, 0.35);
      graphics.fillCircle(x - 2, y + 3, radius * 0.72);
      graphics.fillStyle(0x78be67, 0.55);
      graphics.fillCircle(x - radius * 0.25, y - radius * 0.35, Math.max(3, radius * 0.28));
    });

    graphics.fillStyle(0x173f27, 0.85);
    for (let i = 0; i < 10; i += 1) {
      const leafX = Phaser.Math.Between(6, 34);
      const leafY = Phaser.Math.Between(6, 30);
      graphics.fillCircle(leafX, leafY, Phaser.Math.Between(1, 2));
    }

    graphics.generateTexture(key, 40, 40);
    graphics.destroy();
  }

  createBurntTreeTextures() {
    for (let variant = 0; variant < 4; variant += 1) {
      const graphics = this.make.graphics({ x: 0, y: 0 }, false);
      graphics.fillStyle(0x0d0f0d, 0.62);
      graphics.fillEllipse(20, 34, 35, 11);
      graphics.fillStyle(0x2c2119, 1);
      graphics.fillRoundedRect(17 + (variant % 2), 18, 8, 19, 2);
      graphics.fillStyle(0x141816, 1);

      [
        [12, 17, 12],
        [24, 14, 14],
        [27, 26, 12],
        [15, 27, 11],
      ].forEach(([x, y, radius]) => {
        graphics.fillCircle(x + (variant % 2), y, radius);
      });

      graphics.fillStyle(0x3a3a33, 0.9);
      graphics.fillCircle(19, 15, 7);
      graphics.fillCircle(28, 25, 5);
      graphics.lineStyle(1, 0xe35b22, 0.72);
      graphics.beginPath();
      graphics.moveTo(13, 30);
      graphics.lineTo(25, 24);
      graphics.lineTo(31, 29);
      graphics.strokePath();

      graphics.fillStyle(0xff7b21, 0.88);
      graphics.fillCircle(25, 27, 2);
      graphics.fillCircle(17, 31, 2);
      graphics.generateTexture(`burnt-tree-${variant}`, 40, 40);
      graphics.destroy();
    }
  }

  createSeedTextures() {
    this.createSeedPouchTexture();
    this.createSeedSproutTexture();
    this.createSeedConeTexture();
    this.createSeedClusterTexture();
  }

  createSeedPouchTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x1b140c, 0.25);
    graphics.fillEllipse(20, 29, 24, 6);

    graphics.fillStyle(0x7b4b24, 1);
    graphics.fillEllipse(20, 21, 18, 14);
    graphics.fillStyle(0xc8893a, 1);
    graphics.fillEllipse(18, 19, 10, 7);
    graphics.fillStyle(0xefc36b, 1);
    graphics.fillCircle(16, 18, 3);
    graphics.fillCircle(21, 20, 3);
    graphics.fillCircle(18, 24, 2);

    graphics.lineStyle(1, 0x4d2e16, 0.9);
    graphics.strokeEllipse(20, 21, 18, 14);
    graphics.generateTexture('seed-pouch', 40, 40);
    graphics.destroy();
  }

  createSeedSproutTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x1b140c, 0.23);
    graphics.fillEllipse(20, 30, 22, 6);

    graphics.fillStyle(0xb67832, 1);
    graphics.fillEllipse(18, 25, 10, 7);
    graphics.fillEllipse(24, 26, 8, 5);
    graphics.lineStyle(2, 0x4f8f3e, 1);
    graphics.beginPath();
    graphics.moveTo(20, 23);
    graphics.lineTo(20, 14);
    graphics.strokePath();
    graphics.fillStyle(0x6fbd5b, 1);
    graphics.fillEllipse(16, 15, 9, 5);
    graphics.fillEllipse(24, 14, 9, 5);
    graphics.fillStyle(0xbce18d, 0.8);
    graphics.fillEllipse(15, 14, 3, 2);

    graphics.generateTexture('seed-sprout', 40, 40);
    graphics.destroy();
  }

  createSeedConeTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x1b140c, 0.25);
    graphics.fillEllipse(20, 30, 24, 6);

    graphics.fillStyle(0x5d351b, 1);
    graphics.fillEllipse(20, 22, 16, 19);
    const scales = [
      [20, 13, 4],
      [16, 18, 4],
      [24, 18, 4],
      [18, 23, 4],
      [23, 24, 4],
      [20, 28, 3],
    ];
    scales.forEach(([x, y, radius], index) => {
      graphics.fillStyle(index % 2 === 0 ? 0xa06028 : 0xc27a34, 1);
      graphics.fillEllipse(x, y, radius + 3, radius + 1);
      graphics.lineStyle(1, 0x3a2111, 0.65);
      graphics.strokeEllipse(x, y, radius + 3, radius + 1);
    });

    graphics.generateTexture('seed-cone', 40, 40);
    graphics.destroy();
  }

  createSeedClusterTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x1b140c, 0.24);
    graphics.fillEllipse(20, 29, 25, 6);

    const seeds = [
      [14, 21, 0xc48c3c],
      [19, 19, 0xe6bd62],
      [24, 22, 0xa9652c],
      [17, 25, 0xdca94f],
      [23, 26, 0xf0cc76],
    ];
    seeds.forEach(([x, y, color], index) => {
      graphics.fillStyle(color, 1);
      graphics.fillEllipse(x, y, 7, 10);
      graphics.lineStyle(1, 0x5d351b, 0.55);
      graphics.strokeEllipse(x, y, 7, 10);
      graphics.fillStyle(0xffe7a3, 0.6);
      graphics.fillCircle(x - 1, y - 2, index % 2 === 0 ? 1 : 2);
    });

    graphics.generateTexture('seed-cluster', 40, 40);
    graphics.destroy();
  }

  createAnimalTextures() {
    this.createRabbitTexture();
    this.createBirdTexture();
    this.createTortoiseTexture();
    this.createSquirrelTexture();
    this.createLizardTexture();
    this.createFrogTexture();
    this.createOpossumTexture();
    this.createOwlTexture();
  }

  createRabbitTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x10140f, 0.28);
    graphics.fillEllipse(20, 29, 24, 7);

    graphics.fillStyle(0xd8c7ab, 1);
    graphics.fillEllipse(20, 20, 22, 15);
    graphics.fillCircle(28, 16, 7);
    graphics.fillEllipse(30, 8, 4, 14);
    graphics.fillEllipse(24, 7, 4, 13);

    graphics.fillStyle(0xf2dfc6, 1);
    graphics.fillEllipse(18, 18, 12, 7);
    graphics.fillEllipse(30, 8, 2, 9);
    graphics.fillEllipse(24, 7, 2, 8);

    graphics.fillStyle(0xa89172, 1);
    graphics.fillEllipse(12, 25, 7, 4);
    graphics.fillEllipse(25, 27, 8, 4);
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(10, 18, 4);
    graphics.fillStyle(0x201510, 1);
    graphics.fillCircle(30, 15, 1);
    graphics.fillStyle(0x8b5b52, 1);
    graphics.fillCircle(34, 17, 1);

    graphics.generateTexture('animal-rabbit', 40, 40);
    graphics.destroy();
  }

  createBirdTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x10140f, 0.25);
    graphics.fillEllipse(20, 29, 22, 6);

    graphics.fillStyle(0x355f76, 1);
    graphics.fillEllipse(20, 20, 20, 15);
    graphics.fillStyle(0x4f87a0, 1);
    graphics.fillEllipse(16, 19, 12, 10);
    graphics.fillEllipse(25, 19, 12, 10);

    graphics.fillStyle(0xe9ded0, 1);
    graphics.fillEllipse(20, 23, 10, 8);
    graphics.fillStyle(0x203542, 1);
    graphics.fillCircle(20, 12, 6);
    graphics.fillStyle(0xe0a13c, 1);
    this.fillPolygon(graphics, [[20, 10], [26, 12], [20, 14]], 0xe0a13c, 1);
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(22, 11, 2);
    graphics.fillStyle(0x1a1a18, 1);
    graphics.fillCircle(23, 11, 1);

    graphics.lineStyle(1, 0x5a3d24, 1);
    graphics.beginPath();
    graphics.moveTo(17, 29);
    graphics.lineTo(15, 33);
    graphics.moveTo(23, 29);
    graphics.lineTo(25, 33);
    graphics.strokePath();

    graphics.generateTexture('animal-bird', 40, 40);
    graphics.destroy();
  }

  createTortoiseTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x10140f, 0.3);
    graphics.fillEllipse(20, 29, 25, 7);

    graphics.fillStyle(0x556b38, 1);
    graphics.fillCircle(31, 19, 5);
    graphics.fillCircle(10, 16, 4);
    graphics.fillCircle(10, 25, 4);
    graphics.fillCircle(27, 29, 4);

    graphics.fillStyle(0x6e5a33, 1);
    graphics.fillEllipse(20, 21, 23, 18);
    graphics.fillStyle(0x8a7542, 1);
    graphics.fillEllipse(20, 20, 17, 13);
    graphics.lineStyle(1, 0x3f321d, 0.9);
    graphics.strokeEllipse(20, 20, 17, 13);
    graphics.beginPath();
    graphics.moveTo(20, 14);
    graphics.lineTo(20, 27);
    graphics.moveTo(13, 20);
    graphics.lineTo(27, 20);
    graphics.moveTo(16, 15);
    graphics.lineTo(24, 26);
    graphics.strokePath();

    graphics.fillStyle(0x171812, 1);
    graphics.fillCircle(33, 18, 1);

    graphics.generateTexture('animal-tortoise', 40, 40);
    graphics.destroy();
  }

  createSquirrelTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x10140f, 0.26);
    graphics.fillEllipse(20, 30, 24, 7);

    graphics.fillStyle(0x8b4d2c, 1);
    graphics.fillEllipse(19, 22, 18, 13);
    graphics.fillCircle(28, 17, 6);
    graphics.fillEllipse(10, 14, 10, 20);
    graphics.fillEllipse(8, 11, 9, 18);

    graphics.fillStyle(0xc98145, 1);
    graphics.fillEllipse(18, 21, 9, 7);
    graphics.fillEllipse(10, 13, 5, 14);
    graphics.fillCircle(30, 12, 2);

    graphics.fillStyle(0x4a2416, 1);
    graphics.fillCircle(30, 16, 1);
    graphics.fillCircle(33, 18, 1);
    graphics.fillStyle(0x5e321d, 1);
    graphics.fillEllipse(15, 28, 6, 3);
    graphics.fillEllipse(24, 28, 7, 3);

    graphics.generateTexture('animal-squirrel', 40, 40);
    graphics.destroy();
  }

  createLizardTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x10140f, 0.24);
    graphics.fillEllipse(20, 29, 28, 5);

    graphics.fillStyle(0x4f7f37, 1);
    graphics.fillEllipse(20, 20, 23, 9);
    graphics.fillCircle(31, 19, 5);
    this.fillPolygon(graphics, [[9, 21], [2, 18], [9, 17]], 0x4f7f37, 1);

    graphics.fillStyle(0x7dae54, 1);
    graphics.fillEllipse(20, 18, 15, 4);
    graphics.fillCircle(32, 17, 2);

    graphics.lineStyle(2, 0x2f4d23, 1);
    graphics.beginPath();
    graphics.moveTo(13, 17);
    graphics.lineTo(9, 13);
    graphics.moveTo(14, 23);
    graphics.lineTo(9, 27);
    graphics.moveTo(25, 17);
    graphics.lineTo(29, 13);
    graphics.moveTo(25, 23);
    graphics.lineTo(30, 27);
    graphics.strokePath();

    graphics.fillStyle(0x1b2216, 1);
    graphics.fillCircle(33, 18, 1);

    graphics.generateTexture('animal-lizard', 40, 40);
    graphics.destroy();
  }

  createFrogTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x10140f, 0.25);
    graphics.fillEllipse(20, 30, 24, 7);

    graphics.fillStyle(0x4f9a4a, 1);
    graphics.fillEllipse(20, 22, 20, 15);
    graphics.fillCircle(13, 14, 5);
    graphics.fillCircle(27, 14, 5);
    graphics.fillEllipse(11, 28, 9, 5);
    graphics.fillEllipse(29, 28, 9, 5);

    graphics.fillStyle(0x92c46f, 1);
    graphics.fillEllipse(20, 24, 11, 8);
    graphics.fillCircle(13, 14, 3);
    graphics.fillCircle(27, 14, 3);
    graphics.fillStyle(0x151b12, 1);
    graphics.fillCircle(13, 14, 1);
    graphics.fillCircle(27, 14, 1);
    graphics.lineStyle(1, 0x245b2b, 1);
    graphics.beginPath();
    graphics.moveTo(15, 21);
    graphics.lineTo(25, 21);
    graphics.strokePath();

    graphics.generateTexture('animal-frog', 40, 40);
    graphics.destroy();
  }

  createOpossumTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x10140f, 0.27);
    graphics.fillEllipse(20, 30, 27, 7);

    graphics.fillStyle(0x8f8b7d, 1);
    graphics.fillEllipse(19, 21, 21, 13);
    graphics.fillStyle(0xd6caba, 1);
    graphics.fillCircle(30, 18, 7);
    graphics.fillStyle(0xf0c5bd, 1);
    this.fillPolygon(graphics, [[33, 18], [38, 20], [33, 22]], 0xf0c5bd, 1);
    graphics.fillCircle(27, 12, 3);

    graphics.lineStyle(3, 0xc7a0a0, 1);
    graphics.beginPath();
    graphics.moveTo(9, 23);
    graphics.lineTo(4, 27);
    graphics.lineTo(2, 25);
    graphics.strokePath();

    graphics.fillStyle(0x1c1a18, 1);
    graphics.fillCircle(31, 17, 1);
    graphics.fillCircle(35, 20, 1);
    graphics.fillStyle(0x5f5b50, 1);
    graphics.fillEllipse(15, 28, 7, 3);
    graphics.fillEllipse(24, 28, 7, 3);

    graphics.generateTexture('animal-opossum', 40, 40);
    graphics.destroy();
  }

  createOwlTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(0x10140f, 0.27);
    graphics.fillEllipse(20, 30, 22, 7);

    graphics.fillStyle(0x6b4b2d, 1);
    graphics.fillEllipse(20, 21, 21, 20);
    this.fillPolygon(graphics, [[12, 14], [15, 7], [19, 14]], 0x6b4b2d, 1);
    this.fillPolygon(graphics, [[21, 14], [25, 7], [28, 14]], 0x6b4b2d, 1);

    graphics.fillStyle(0xd6b77a, 1);
    graphics.fillCircle(16, 18, 5);
    graphics.fillCircle(24, 18, 5);
    graphics.fillStyle(0x1a1813, 1);
    graphics.fillCircle(16, 18, 2);
    graphics.fillCircle(24, 18, 2);
    this.fillPolygon(graphics, [[20, 20], [17, 23], [23, 23]], 0xd58a2a, 1);

    graphics.fillStyle(0x8d6740, 1);
    graphics.fillEllipse(12, 23, 7, 11);
    graphics.fillEllipse(28, 23, 7, 11);
    graphics.lineStyle(1, 0x422916, 0.8);
    graphics.beginPath();
    graphics.moveTo(16, 27);
    graphics.lineTo(14, 32);
    graphics.moveTo(24, 27);
    graphics.lineTo(26, 32);
    graphics.strokePath();

    graphics.generateTexture('animal-owl', 40, 40);
    graphics.destroy();
  }

  createCircleTexture(key, size, base, accent) {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    graphics.fillStyle(Phaser.Display.Color.ValueToColor(base).color, 1);
    graphics.fillCircle(size / 2, size / 2, size / 2);
    graphics.fillStyle(Phaser.Display.Color.ValueToColor(accent).color, 1);
    graphics.fillCircle(size / 2, size / 2, size / 4);
    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  createPlayerTextures() {
    ['down', 'up', 'left', 'right'].forEach((direction) => {
      for (let step = 0; step < 2; step += 1) {
        this.createPlayerFrame(direction, step);
      }
    });
  }

  createPlayerFrame(direction, step) {
    const graphics = this.make.graphics({ x: 0, y: 0 }, false);
    const stride = step === 0 ? -2 : 2;
    const skin = 0xd6a77d;
    const visor = 0x2f2a20;
    const helmet = 0xc93722;
    const helmetLight = 0xf0b640;
    const suit = 0x2a2925;
    const suitDark = 0x171716;
    const stripe = 0xf2d36a;
    const boot = 0x10100f;
    const oxygen = 0x6b7b7f;

    graphics.fillStyle(0x0b120f, 0.32);
    graphics.fillEllipse(18, 30, 22, 7);

    if (direction === 'up') {
      this.drawFirefighterLegs(graphics, 14, 24, stride, suitDark, boot, stripe);
      graphics.fillStyle(suitDark, 1);
      graphics.fillRoundedRect(10, 13, 15, 14, 4);
      graphics.fillStyle(oxygen, 1);
      graphics.fillRoundedRect(12, 14, 11, 14, 3);
      graphics.lineStyle(1, 0xb8d1d2, 0.75);
      graphics.strokeRoundedRect(12, 14, 11, 14, 3);
      this.drawFirefighterArms(graphics, 9, 15, stride, suitDark, boot, stripe);
      graphics.fillStyle(skin, 1);
      graphics.fillCircle(17, 10, 7);
      this.drawHelmet(graphics, 17, 8, helmet, helmetLight, 'up');
    }

    if (direction === 'down') {
      this.drawFirefighterLegs(graphics, 14, 24, stride, suitDark, boot, stripe);
      this.drawFirefighterArms(graphics, 9, 15, stride, suitDark, boot, stripe);
      graphics.fillStyle(oxygen, 1);
      graphics.fillRoundedRect(8, 16, 5, 11, 2);
      graphics.fillRoundedRect(22, 16, 5, 11, 2);
      graphics.fillStyle(suit, 1);
      graphics.fillRoundedRect(10, 13, 15, 14, 4);
      this.drawReflectiveBands(graphics, 11, 18, 13, stripe);
      graphics.fillStyle(skin, 1);
      graphics.fillCircle(17, 9, 7);
      this.drawHelmet(graphics, 17, 6, helmet, helmetLight, 'down');
      graphics.fillStyle(visor, 1);
      graphics.fillRect(13, 9, 8, 2);
      graphics.fillStyle(0x3f2b22, 1);
      graphics.fillCircle(14, 11, 1);
      graphics.fillCircle(20, 11, 1);
    }

    if (direction === 'left' || direction === 'right') {
      const facingRight = direction === 'right';
      const headX = facingRight ? 20 : 14;
      const packX = facingRight ? 8 : 21;
      this.drawFirefighterSideLegs(graphics, 14, 24, stride, suitDark, boot, stripe);
      graphics.fillStyle(oxygen, 1);
      graphics.fillRoundedRect(packX, 15, 6, 12, 2);
      graphics.lineStyle(1, 0xb8d1d2, 0.75);
      graphics.strokeRoundedRect(packX, 15, 6, 12, 2);
      graphics.fillStyle(suit, 1);
      graphics.fillRoundedRect(11, 13, 15, 14, 4);
      this.drawReflectiveBands(graphics, 12, 18, 12, stripe);
      this.drawFirefighterSideArms(graphics, facingRight, stride, suitDark, boot, stripe);
      graphics.fillStyle(skin, 1);
      graphics.fillCircle(headX, 9, 7);
      this.drawHelmet(graphics, headX, 6, helmet, helmetLight, direction);
      graphics.fillStyle(visor, 1);
      graphics.fillRect(headX + (facingRight ? 1 : -7), 9, 6, 2);
      graphics.fillStyle(0x3f2b22, 1);
      graphics.fillCircle(headX + (facingRight ? 3 : -3), 11, 1);
    }

    graphics.generateTexture(`player-${direction}-${step}`, 34, 36);
    graphics.destroy();
  }

  drawHelmet(graphics, x, y, helmet, helmetLight, direction) {
    graphics.fillStyle(helmet, 1);
    graphics.fillEllipse(x, y + 1, 16, 11);
    graphics.fillRoundedRect(x - 8, y + 2, 16, 5, 2);
    graphics.fillStyle(helmetLight, 1);
    graphics.fillRect(x - 2, y - 4, 4, 9);
    graphics.fillStyle(0xffe1a0, 0.85);
    graphics.fillRect(x - 6, y + 3, 12, 1);

    if (direction === 'left') {
      graphics.fillRect(x - 8, y + 5, 5, 2);
    }

    if (direction === 'right') {
      graphics.fillRect(x + 3, y + 5, 5, 2);
    }
  }

  drawReflectiveBands(graphics, x, y, width, stripe) {
    graphics.fillStyle(stripe, 1);
    graphics.fillRect(x, y, width, 2);
    graphics.fillRect(x + 2, y + 6, width - 4, 2);
  }

  drawFirefighterLegs(graphics, x, y, stride, pants, boot, stripe) {
    graphics.fillStyle(pants, 1);
    graphics.fillRoundedRect(x, y, 5, 8 + Math.max(0, stride), 2);
    graphics.fillRoundedRect(x + 7, y, 5, 8 + Math.max(0, -stride), 2);
    graphics.fillStyle(stripe, 1);
    graphics.fillRect(x, y + 3, 5, 2);
    graphics.fillRect(x + 7, y + 3, 5, 2);
    graphics.fillStyle(boot, 1);
    graphics.fillRoundedRect(x - 1, y + 7 + Math.max(0, stride), 7, 4, 1);
    graphics.fillRoundedRect(x + 6, y + 7 + Math.max(0, -stride), 7, 4, 1);
  }

  drawFirefighterSideLegs(graphics, x, y, stride, pants, boot, stripe) {
    graphics.fillStyle(pants, 1);
    graphics.fillRoundedRect(x + (stride > 0 ? 2 : 0), y, 5, 9, 2);
    graphics.fillRoundedRect(x + 6 + (stride < 0 ? 2 : 0), y, 5, 8, 2);
    graphics.fillStyle(stripe, 1);
    graphics.fillRect(x + (stride > 0 ? 2 : 0), y + 3, 5, 2);
    graphics.fillRect(x + 6 + (stride < 0 ? 2 : 0), y + 3, 5, 2);
    graphics.fillStyle(boot, 1);
    graphics.fillRoundedRect(x + (stride > 0 ? 3 : 0), y + 8, 8, 4, 1);
    graphics.fillRoundedRect(x + 6 + (stride < 0 ? 3 : 0), y + 7, 8, 4, 1);
  }

  drawFirefighterArms(graphics, x, y, stride, suit, boot, stripe) {
    graphics.fillStyle(suit, 1);
    graphics.fillRoundedRect(x - 2, y + (stride > 0 ? 4 : 0), 4, 11, 2);
    graphics.fillRoundedRect(x + 17, y + (stride < 0 ? 4 : 0), 4, 11, 2);
    graphics.fillStyle(stripe, 1);
    graphics.fillRect(x - 2, y + 5 + (stride > 0 ? 4 : 0), 4, 2);
    graphics.fillRect(x + 17, y + 5 + (stride < 0 ? 4 : 0), 4, 2);
    graphics.fillStyle(boot, 1);
    graphics.fillCircle(x, y + 11 + (stride > 0 ? 4 : 0), 2);
    graphics.fillCircle(x + 19, y + 11 + (stride < 0 ? 4 : 0), 2);
  }

  drawFirefighterSideArms(graphics, facingRight, stride, suit, boot, stripe) {
    graphics.fillStyle(suit, 1);
    const frontX = facingRight ? 24 : 7;
    const backX = facingRight ? 10 : 22;
    graphics.fillRoundedRect(backX, 16 + (stride > 0 ? 3 : 0), 4, 10, 2);
    graphics.fillRoundedRect(frontX, 16 + (stride < 0 ? 3 : 0), 4, 10, 2);
    graphics.fillStyle(stripe, 1);
    graphics.fillRect(backX, 21 + (stride > 0 ? 3 : 0), 4, 2);
    graphics.fillRect(frontX, 21 + (stride < 0 ? 3 : 0), 4, 2);
    graphics.fillStyle(boot, 1);
    graphics.fillCircle(backX + 2, 26 + (stride > 0 ? 3 : 0), 2);
    graphics.fillCircle(frontX + 2, 26 + (stride < 0 ? 3 : 0), 2);
  }

  createFireFrames() {
    const frames = [
      {
        outer: [[8, 34], [14, 12], [19, 21], [23, 5], [32, 34]],
        mid: [[13, 33], [18, 15], [22, 24], [27, 10], [29, 33]],
        core: [[17, 33], [21, 18], [25, 33]],
      },
      {
        outer: [[7, 34], [12, 8], [19, 19], [25, 3], [33, 34]],
        mid: [[12, 33], [18, 12], [23, 22], [29, 13], [30, 33]],
        core: [[16, 33], [20, 16], [26, 33]],
      },
      {
        outer: [[8, 34], [16, 6], [20, 18], [27, 9], [32, 34]],
        mid: [[12, 33], [17, 14], [22, 20], [27, 8], [30, 33]],
        core: [[17, 33], [22, 17], [25, 33]],
      },
      {
        outer: [[6, 34], [13, 11], [18, 22], [24, 6], [34, 34]],
        mid: [[12, 33], [17, 12], [23, 24], [28, 11], [30, 33]],
        core: [[16, 33], [21, 19], [26, 33]],
      },
      {
        outer: [[7, 34], [14, 7], [21, 20], [26, 4], [33, 34]],
        mid: [[12, 33], [19, 13], [23, 21], [29, 9], [30, 33]],
        core: [[17, 33], [21, 15], [26, 33]],
      },
      {
        outer: [[8, 34], [13, 9], [19, 17], [24, 7], [32, 34]],
        mid: [[13, 33], [18, 15], [22, 19], [27, 12], [29, 33]],
        core: [[17, 33], [21, 18], [25, 33]],
      },
    ];

    frames.forEach((frame, i) => {
      const graphics = this.make.graphics({ x: 0, y: 0 }, false);
      graphics.fillStyle(0x5d1107, 0.34);
      graphics.fillEllipse(20, 33, 31, 9);
      this.fillPolygon(graphics, frame.outer, 0xe23216, 1);
      this.fillPolygon(graphics, frame.mid, 0xff8a1c, 1);
      this.fillPolygon(graphics, frame.core, 0xfff0a0, 1);
      graphics.fillStyle(0xffcf44, 0.7);
      graphics.fillCircle(17 + (i % 3), 24 - (i % 2), 4);
      graphics.generateTexture(`fire-${i}`, 40, 40);
      graphics.destroy();
    });
  }

  fillPolygon(graphics, points, color, alpha) {
    graphics.fillStyle(color, alpha);
    graphics.beginPath();
    graphics.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(([x, y]) => graphics.lineTo(x, y));
    graphics.closePath();
    graphics.fillPath();
  }
}
