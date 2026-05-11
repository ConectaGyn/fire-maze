import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.scale;
    this.add.rectangle(0, 0, width, height, 0x14251b).setOrigin(0);
    this.add.text(width / 2, 115, 'Fuga do Incêndio', {
      fontFamily: 'Pixelify Sans',
      fontSize: '64px',
      color: '#fff1a8',
    }).setOrigin(0.5);

    this.add.text(width / 2, 210, 'Encontre a Área Segura antes que o fogo feche o labirinto.', {
      fontFamily: 'Pixelify Sans',
      fontSize: '27px',
      color: '#d8f2cf',
      align: 'center',
      wordWrap: { width: 720 },
    }).setOrigin(0.5);

    this.add.text(width / 2, 350, 'ENTER - Jogar', {
      fontFamily: 'Pixelify Sans',
      fontSize: '38px',
      color: '#ffcf63',
    }).setOrigin(0.5);

    this.add.text(width / 2, 415, 'R - Ranking', {
      fontFamily: 'Pixelify Sans',
      fontSize: '30px',
      color: '#f4e6c7',
    }).setOrigin(0.5);

    this.add.text(width / 2, height - 72, 'WASD ou setas para andar | Shift para correr | Espaço para jogar água', {
      fontFamily: 'Pixelify Sans',
      fontSize: '24px',
      color: '#a7c8a2',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('GameScene'));
    this.input.keyboard.once('keydown-R', () => this.scene.start('RankingScene'));
  }
}
