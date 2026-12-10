# Fuga do Incêndio

Jogo web 2D feito com **Phaser** e **Vite**, em que o jogador precisa atravessar um labirinto de floresta, coletar sementes, resgatar animais e encontrar a área segura antes que o fogo se espalhe.

## Sobre o projeto

O projeto simula uma situação de fuga em meio a um incêndio florestal. A cada partida, um labirinto é gerado automaticamente com caminhos, árvores, focos de fogo, sementes, animais e uma área segura.

Durante a partida, o jogador deve equilibrar velocidade, exploração e uso de água para apagar focos de incêndio. A pontuação final considera tempo restante, itens coletados, animais resgatados, dano por fumaça, contato com fogo e se o jogador conseguiu escapar.

## Funcionalidades

- Labirinto gerado proceduralmente a cada partida.
- Sistema de fogo e fumaça durante o jogo.
- Barra de água para apagar focos de incêndio.
- Coleta de sementes.
- Resgate de animais.
- Área segura como objetivo final.
- Sistema de pontuação.
- Ranking local com as 10 melhores pontuações.
- Visual pixel art com fonte temática.

## Tecnologias utilizadas

- [Phaser](https://phaser.io/) para motor do jogo, cenas, física arcade e renderização.
- [Vite](https://vite.dev/) para ambiente de desenvolvimento e build.
- JavaScript moderno com módulos ES.
- HTML e CSS.
- LocalStorage para salvar o ranking no navegador.

## Estrutura do projeto

```text
.
|-- index.html
|-- package.json
|-- package-lock.json
`-- src
    |-- main.js
    |-- styles.css
    |-- maps
    |   `-- levelGenerator.js
    |-- scenes
    |   |-- BootScene.js
    |   |-- MenuScene.js
    |   |-- GameScene.js
    |   |-- GameOverScene.js
    |   `-- RankingScene.js
    `-- systems
        |-- RankingStore.js
        |-- ScoreSystem.js
        `-- SoundSystem.js
```

## Como rodar o projeto

### Pré-requisitos

Tenha o **Node.js** instalado na máquina. Recomenda-se usar uma versão recente do Node compatível com o Vite.

### Instalação

Clone o repositório e acesse a pasta do projeto:

```bash
git clone <url-do-repositorio>
cd escape
```

Instale as dependências:

```bash
npm install
```

### Rodando em desenvolvimento

```bash
npm run dev
```

Depois, abra no navegador o endereço exibido no terminal. Por padrão, o projeto usa:

```text
http://127.0.0.1:5173
```

### Gerando build de produção

```bash
npm run build
```

Os arquivos finais serão gerados na pasta `dist`.

### Visualizando o build

```bash
npm run preview
```

## Como jogar

- `W`, `A`, `S`, `D` ou setas: mover o personagem.
- `Shift`: correr.
- `Espaço`: jogar água.
- `Enter`: iniciar ou jogar novamente.
- `R`: abrir o ranking.

## Pontuação

A pontuação é calculada com base em:

- Tempo restante.
- Quantidade de sementes coletadas.
- Quantidade de animais resgatados.
- Bônus por chegar à área segura.
- Penalidades por dano de fumaça.
- Penalidades por contato com o fogo.

O ranking é salvo localmente no navegador usando `localStorage`.

## Scripts disponíveis

```bash
npm run dev
```

Inicia o servidor de desenvolvimento.

```bash
npm run build
```

Gera a versão de produção.

```bash
npm run preview
```

Executa uma prévia local da versão de produção.

## Observações

Este projeto é uma experiência interativa com temática ambiental, usando mecânicas simples de sobrevivência para reforçar a importância da prevenção de queimadas e da proteção dos ecossistemas.

## Contribuindo

Veja [CONTRIBUTING.md](CONTRIBUTING.md).
\n## Licença\n\n[MIT](LICENSE) © ConectaGyn\n
---
ConectaGyn
