import Phaser from 'phaser';

export class InstructionsScene extends Phaser.Scene {
  constructor() {
    super('InstructionsScene');
  }

  create() {
    const { width, height } = this.scale;

    // Fundo
    const bg = this.add.image(width / 2, height / 2, 'fundo');
    bg.setDisplaySize(width, height);
    if (bg.postFX) bg.postFX.addBlur(1, 1, 1, 2);
    this.add.rectangle(0, 0, width, height, 0x000000, 0.6).setOrigin(0);

    this.add.text(width / 2, 80, 'COMO JOGAR', {
      fontFamily: 'Pixelify Sans',
      fontSize: '48px',
      color: '#fff1a8',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    const instructions = [
      { key: 'WASD / Setas', desc: 'Movimentação do Herói' },
      { key: 'SHIFT', desc: 'Correr (Gasta fôlego)' },
      { key: 'ESPAÇO', desc: 'Usar Mangueira (Apaga fogo e restaura solo/árvores +PONTOS)' },
      { key: 'P', desc: 'Pausar o Jogo' },
      { key: 'ESC', desc: 'Sair para o Menu' },
      { key: 'OBJETIVO', desc: 'Encontre a Área Segura azul antes que o tempo acabe ou o fogo o cerque!' }
    ];

    instructions.forEach((inst, i) => {
      this.add.text(width / 2 - 200, 180 + i * 50, inst.key, {
        fontFamily: 'Pixelify Sans',
        fontSize: '24px',
        color: '#ffcf63',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0, 0.5);

      this.add.text(width / 2 - 20, 180 + i * 50, inst.desc, {
        fontFamily: 'Pixelify Sans',
        fontSize: '22px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2
      }).setOrigin(0, 0.5);
    });

    this.add.text(width / 2, height - 80, 'Pressione ENTER para Começar', {
      fontFamily: 'Pixelify Sans',
      fontSize: '32px',
      color: '#fff1a8',
      stroke: '#000000',
      strokeThickness: 5
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => {
      this.scene.start('GameScene', { level: 1 });
    });

    this.input.keyboard.once('keydown-ESC', () => {
      this.scene.start('MenuScene');
    });
  }
}
