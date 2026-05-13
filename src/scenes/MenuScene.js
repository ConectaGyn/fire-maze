import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.scale;
    
    // Fundo com imagem
    const bg = this.add.image(width / 2, height / 2, 'fundo');
    bg.setDisplaySize(width, height);
    
    // Aplicar Blur (PostFX requer Phaser 3.60+)
    if (bg.postFX) {
      bg.postFX.addBlur(1, 1, 1, 0.75); // Blur muito leve
    }
    
    // Overlay escuro para aumentar contraste das letras
    this.add.rectangle(0, 0, width, height, 0x000000, 0.45).setOrigin(0);

    const titleStyle = {
      fontFamily: 'Pixelify Sans',
      fontSize: '82px',
      color: '#fff1a8',
      stroke: '#000000',
      strokeThickness: 10,
      shadow: { color: '#000000', fill: true, offsetX: 4, offsetY: 4, blur: 8 }
    };

    const descStyle = {
      fontFamily: 'Pixelify Sans',
      fontSize: '28px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: 720 },
      shadow: { color: '#000000', fill: true, offsetX: 2, offsetY: 2, blur: 4 }
    };

    const buttonStyle = {
      fontFamily: 'Pixelify Sans',
      fontSize: '42px',
      color: '#ffcf63',
      stroke: '#000000',
      strokeThickness: 6,
      shadow: { color: '#000000', fill: true, offsetX: 3, offsetY: 3, blur: 5 }
    };

    this.add.text(width / 2, 90, 'HERÓIS DAS FLORESTAS', titleStyle).setOrigin(0.5);

    this.add.text(width / 2, 220, 'Encontre a Área Segura antes que o fogo feche o labirinto.', descStyle).setOrigin(0.5);

    this.add.text(width / 2, 420, 'ENTER - Começar', buttonStyle).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('InstructionsScene'));
  }
}
