import Phaser from 'phaser';
import { getRanking } from '../systems/RankingStore.js';

export class RankingScene extends Phaser.Scene {
  constructor() {
    super('RankingScene');
  }

  create() {
    const { width, height } = this.scale;
    const ranking = getRanking();

    this.add.rectangle(0, 0, width, height, 0x122218).setOrigin(0);
    this.add.text(width / 2, 70, 'TOP 10 GUARDIÕES DA FLORESTA', {
      fontFamily: 'Pixelify Sans',
      fontSize: '42px',
      color: '#fff1a8',
    }).setOrigin(0.5);

    const lines = ranking.length > 0
      ? ranking.map((entry, index) => `${index + 1}. ${entry.name} - ${entry.score} pts`)
      : ['Nenhuma pontuação registrada ainda.'];

    this.add.text(width / 2, 155, lines.join('\n'), {
      fontFamily: 'Pixelify Sans',
      fontSize: '31px',
      color: '#f4e6c7',
      align: 'left',
      lineSpacing: 12,
    }).setOrigin(0.5, 0);

    this.add.text(width / 2, height - 78, 'ENTER - Jogar   |   ESC - Menu', {
      fontFamily: 'Pixelify Sans',
      fontSize: '27px',
      color: '#ffcf63',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('GameScene'));
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('MenuScene'));
  }
}
