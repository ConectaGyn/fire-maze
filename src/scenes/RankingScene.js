import Phaser from 'phaser';
import { getRanking } from '../systems/RankingStore.js';

export class RankingScene extends Phaser.Scene {
  constructor() {
    super('RankingScene');
  }

  create() {
    const { width, height } = this.scale;
    const ranking = getRanking();

    const bg = this.add.image(width / 2, height / 2, 'fundo_ranking');
    bg.setDisplaySize(width, height);
    this.add.rectangle(0, 0, width, height, 0x000000, 0.55).setOrigin(0);
    this.add.text(width / 2, 70, 'TOP 10 GUARDIÕES DA FLORESTA', {
      fontFamily: 'Pixelify Sans',
      fontSize: '42px',
      color: '#fff1a8',
    }).setOrigin(0.5);

    const lines = ranking.length > 0
      ? ranking.map((entry, index) => `${index + 1}. ${entry.name} - ${entry.score} pts`)
      : ['Nenhuma pontuação registrada ainda.'];

    this.add.text(width / 2, 135, lines.join('\n'), {
      fontFamily: 'Pixelify Sans',
      fontSize: '26px',
      color: '#f4e6c7',
      align: 'left',
      lineSpacing: 8,
    }).setOrigin(0.5, 0);

    this.add.text(width / 2, height - 55, 'ENTER - Jogar   |   ESC - Menu', {
      fontFamily: 'Pixelify Sans',
      fontSize: '24px',
      color: '#ffcf63',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('GameScene'));
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('MenuScene'));
  }
}
