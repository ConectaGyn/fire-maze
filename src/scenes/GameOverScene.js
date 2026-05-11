import Phaser from 'phaser';
import { getTitle } from '../systems/ScoreSystem.js';
import { saveScore } from '../systems/RankingStore.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  create(data) {
    const { width, height } = this.scale;
    const title = getTitle(data.score);
    saveScore({
      name: 'Visitante',
      score: data.score,
      seeds: data.seeds,
      animals: data.animals,
      escaped: data.escaped,
      createdAt: new Date().toISOString(),
    });

    this.add.rectangle(0, 0, width, height, data.escaped ? 0x163020 : 0x2a1714).setOrigin(0);
    this.add.text(width / 2, 82, data.escaped ? 'Você escapou!' : 'O fogo alcançou você', {
      fontFamily: 'Pixelify Sans',
      fontSize: '54px',
      color: data.escaped ? '#fff1a8' : '#ffb16a',
    }).setOrigin(0.5);

    this.add.text(width / 2, 180, `${data.score} pontos`, {
      fontFamily: 'Pixelify Sans',
      fontSize: '58px',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.add.text(width / 2, 250, title, {
      fontFamily: 'Pixelify Sans',
      fontSize: '35px',
      color: '#bfe8a5',
    }).setOrigin(0.5);

    this.add.text(width / 2, 345, `Sementes: ${data.seeds}   Animais: ${data.animals}   Fumaça: ${data.smokeDamage}`, {
      fontFamily: 'Pixelify Sans',
      fontSize: '27px',
      color: '#f4e6c7',
    }).setOrigin(0.5);

    this.add.text(width / 2, 438, data.escaped
      ? 'Prevenir queimadas salva vidas e protege ecossistemas.'
      : 'Na vida real, queimadas se espalham mais rápido do que parecem.', {
      fontFamily: 'Pixelify Sans',
      fontSize: '27px',
      color: '#d8f2cf',
      align: 'center',
      wordWrap: { width: 760 },
    }).setOrigin(0.5);

    this.add.text(width / 2, height - 86, 'ENTER - Jogar novamente   |   R - Ranking', {
      fontFamily: 'Pixelify Sans',
      fontSize: '27px',
      color: '#ffcf63',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('GameScene'));
    this.input.keyboard.once('keydown-R', () => this.scene.start('RankingScene'));
  }
}
