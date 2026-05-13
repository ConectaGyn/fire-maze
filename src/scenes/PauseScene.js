import Phaser from 'phaser';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('PauseScene');
  }

  create() {
    const { width, height } = this.scale;

    // Overlay escuro
    this.add.rectangle(0, 0, width, height, 0x000000, 0.6).setOrigin(0);

    this.add.text(width / 2, height / 2 - 40, 'PAUSADO', {
      fontFamily: 'Pixelify Sans',
      fontSize: '64px',
      color: '#fff1a8',
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 80, 'ESC para Sair ao Menu', {
      fontFamily: 'Pixelify Sans',
      fontSize: '24px',
      color: '#ffb16a',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-P', () => {
      this.scene.resume('GameScene');
      this.scene.stop();
    });

    this.input.keyboard.once('keydown-ESC', () => {
      this.scene.stop('GameScene');
      this.scene.start('MenuScene');
    });
  }
}
