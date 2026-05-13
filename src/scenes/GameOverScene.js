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
    this.playerName = 'HEROI';
    this.cursorVisible = true;

    if (!data.escaped) {
      const bg = this.add.image(width / 2, height / 2, 'fundo_perdeu');
      bg.setDisplaySize(width, height);
      if (bg.postFX) bg.postFX.addBlur(1, 1, 1, 0.75);
      this.add.rectangle(0, 0, width, height, 0x000000, 0.4).setOrigin(0);
    } else {
      this.add.rectangle(0, 0, width, height, 0x163020).setOrigin(0);
    }
    
    this.add.text(width / 2, 82, data.escaped ? 'Você escapou!' : 'O fogo alcançou você', {
      fontFamily: 'Pixelify Sans',
      fontSize: '54px',
      color: data.escaped ? '#fff1a8' : '#ffb16a',
    }).setOrigin(0.5);

    this.add.text(width / 2, 165, `${data.score} pontos`, {
      fontFamily: 'Pixelify Sans',
      fontSize: '58px',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.add.text(width / 2, 230, `${title} - Nível ${data.level || 1}`, {
      fontFamily: 'Pixelify Sans',
      fontSize: '35px',
      color: '#bfe8a5',
    }).setOrigin(0.5);

    this.add.text(width / 2, 310, `Sementes: ${data.seeds}   Animais: ${data.animals}   Árvores: ${data.treesCleaned}   Fumaça: ${data.smokeDamage}`, {
      fontFamily: 'Pixelify Sans',
      fontSize: '24px',
      color: '#f4e6c7',
    }).setOrigin(0.5);

    // Name Input Area
    const inputBg = this.add.rectangle(width / 2, 395, 450, 60, 0x000000, 0.4).setStrokeStyle(2, 0xffcf63);
    const nameLabel = this.add.text(width / 2 - 210, 395, 'SEU NOME:', {
      fontFamily: 'Pixelify Sans',
      fontSize: '24px',
      color: '#fff1a8',
    }).setOrigin(0, 0.5);

    const nameText = this.add.text(width / 2 - 80, 395, this.playerName + '_', {
      fontFamily: 'Pixelify Sans',
      fontSize: '28px',
      color: '#ffffff',
    }).setOrigin(0, 0.5);

    // Cursor piscante
    this.time.addEvent({
      delay: 500,
      loop: true,
      callback: () => {
        if (this.scene.isActive('GameOverScene')) {
          this.cursorVisible = !this.cursorVisible;
          nameText.setText(this.playerName + (this.cursorVisible ? '_' : ' '));
        }
      }
    });

    this.add.text(width / 2, 470, data.escaped
      ? 'Prevenir queimadas salva vidas e protege ecossistemas.'
      : 'Na vida real, queimadas se espalham mais rápido do que parecem.', {
      fontFamily: 'Pixelify Sans',
      fontSize: '22px',
      color: '#d8f2cf',
      align: 'center',
      wordWrap: { width: 760 },
    }).setOrigin(0.5);

    const saveLabel = this.add.text(width / 2, height - 60, 'ENTER - Salvar e Ver Ranking', {
      fontFamily: 'Pixelify Sans',
      fontSize: '28px',
      color: '#ffcf63',
    }).setOrigin(0.5);

    this.add.text(width / 2, height - 25, 'ESC - Sair ao Menu', {
      fontFamily: 'Pixelify Sans',
      fontSize: '20px',
      color: '#ffffff',
      alpha: 0.6
    }).setOrigin(0.5);

    // Keyboard handling for name input
    const keyListener = this.input.keyboard.on('keydown', (event) => {
      if (event.keyCode === 8) { // Backspace
        this.playerName = this.playerName.slice(0, -1);
      } else if (event.key.length === 1 && this.playerName.length < 12) {
        this.playerName += event.key.toUpperCase();
      }
      this.cursorVisible = true;
      nameText.setText(this.playerName + '_');
    });

    const handleFinish = () => {
      saveScore({
        name: this.playerName || 'VISITANTE',
        score: data.score,
        seeds: data.seeds,
        animals: data.animals,
        escaped: data.escaped,
        createdAt: new Date().toISOString(),
      });
      this.input.keyboard.off('keydown', keyListener);
      this.scene.start('RankingScene');
    };

    this.input.keyboard.once('keydown-ENTER', handleFinish);
    this.input.keyboard.once('keydown-ESC', () => {
      this.input.keyboard.off('keydown', keyListener);
      this.scene.start('MenuScene');
    });
  }
}
