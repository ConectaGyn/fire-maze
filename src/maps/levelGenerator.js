export const TILE_SIZE = 40;

export function generateLevel(levelNumber = 1) {
  // Pac-man style: starts small and gets slightly larger
  // Level 1: 21x15, Level 2: 23x17, etc.
  const width = Math.min(61, 19 + levelNumber * 2);
  const height = Math.min(51, 13 + levelNumber * 2);

  const grid = Array.from({ length: height }, () => Array.from({ length: width }, () => '1'));
  const visited = new Set();
  const start = { x: 1, y: 1 };

  carveMaze(grid, visited, start.x, start.y, width, height);
  addLoops(grid, Math.floor((width * height) / 15), width, height);

  const openCells = getOpenCells(grid, width, height);
  const exit = getFarthestCell(grid, start, openCells);
  const fires = getFireCells(openCells, start, exit, levelNumber);

  placeTile(grid, start, 'S');
  placeTile(grid, exit, 'E');
  fires.forEach((fire, index) => placeTile(grid, fire, index === 0 ? 'B' : 'F'));
  placeCollectibles(grid, openCells, start, exit, fires, levelNumber);

  return grid.map((row) => row.join(''));
}

function carveMaze(grid, visited, x, y, width, height) {
  visited.add(`${x},${y}`);
  grid[y][x] = '0';

  const directions = shuffle([
    [2, 0],
    [-2, 0],
    [0, 2],
    [0, -2],
  ]);

  directions.forEach(([dx, dy]) => {
    const nextX = x + dx;
    const nextY = y + dy;

    if (!isInsideMaze(nextX, nextY, width, height) || visited.has(`${nextX},${nextY}`)) return;

    grid[y + dy / 2][x + dx / 2] = '0';
    carveMaze(grid, visited, nextX, nextY, width, height);
  });
}

function addLoops(grid, count, width, height) {
  const walls = [];

  for (let y = 2; y < height - 2; y += 1) {
    for (let x = 2; x < width - 2; x += 1) {
      if (grid[y][x] !== '1') continue;

      const horizontal = grid[y][x - 1] === '0' && grid[y][x + 1] === '0';
      const vertical = grid[y - 1][x] === '0' && grid[y + 1][x] === '0';
      if (horizontal || vertical) walls.push({ x, y });
    }
  }

  shuffle(walls)
    .slice(0, count)
    .forEach(({ x, y }) => {
      grid[y][x] = '0';
    });
}

function getFireCells(openCells, start, exit, levelNumber) {
  const fireCount = Math.min(12, 2 + Math.floor(levelNumber / 2));
  const nearbyFireDist = Math.max(8, 15 - levelNumber);
  
  const nearbyFire = getNearestCellByDistance(openCells, start, nearbyFireDist, (cell) => distance(cell, exit) > 5);
  const candidates = shuffle(
    openCells.filter((cell) => (
      distance(cell, start) > nearbyFireDist &&
      distance(cell, exit) > 4 &&
      distance(cell, nearbyFire) > 6
    )),
  );
  const fires = [nearbyFire];

  candidates.forEach((cell) => {
    if (fires.length >= fireCount) return;
    if (fires.every((fire) => distance(fire, cell) > 8)) {
      fires.push(cell);
    }
  });

  return fires;
}

function getNearestCellByDistance(cells, origin, targetDistance, predicate = () => true) {
  return cells
    .filter(predicate)
    .sort((a, b) => (
      Math.abs(distance(a, origin) - targetDistance) -
      Math.abs(distance(b, origin) - targetDistance)
    ))[0];
}

function placeCollectibles(grid, openCells, start, exit, fires, levelNumber) {
  const candidates = shuffle(
    openCells.filter((cell) => (
      distance(cell, start) > 2 &&
      distance(cell, exit) > 1 &&
      fires.every((fire) => distance(cell, fire) > 3)
    )),
  );

  const totalItems = Math.min(candidates.length, 15 + levelNumber * 5);
  const seedsCount = Math.floor(totalItems * 0.7);

  candidates.slice(0, seedsCount).forEach((cell) => placeTile(grid, cell, 'C'));
  candidates.slice(seedsCount, totalItems).forEach((cell) => placeTile(grid, cell, 'A'));
}

function getOpenCells(grid, width, height) {
  const cells = [];

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      if (grid[y][x] === '0') cells.push({ x, y });
    }
  }

  return cells;
}

function getFarthestCell(grid, from, candidates) {
  const distances = getDistances(grid, from);
  return candidates
    .filter((cell) => distances.has(`${cell.x},${cell.y}`))
    .sort((a, b) => distances.get(`${b.x},${b.y}`) - distances.get(`${a.x},${a.y}`))[0];
}

function getDistances(grid, start) {
  const queue = [{ ...start, distance: 0 }];
  const distances = new Map([[`${start.x},${start.y}`, 0]]);

  while (queue.length > 0) {
    const current = queue.shift();

    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].forEach(([dx, dy]) => {
      const nextX = current.x + dx;
      const nextY = current.y + dy;
      const key = `${nextX},${nextY}`;

      if (grid[nextY]?.[nextX] !== '0' || distances.has(key)) return;

      distances.set(key, current.distance + 1);
      queue.push({ x: nextX, y: nextY, distance: current.distance + 1 });
    });
  }

  return distances;
}

function placeTile(grid, cell, tile) {
  grid[cell.y][cell.x] = tile;
}

function isInsideMaze(x, y, width, height) {
  return x > 0 && y > 0 && x < width - 1 && y < height - 1;
}

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function shuffle(items) {
  const nextItems = [...items];

  for (let i = nextItems.length - 1; i > 0; i -= 1) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [nextItems[i], nextItems[randomIndex]] = [nextItems[randomIndex], nextItems[i]];
  }

  return nextItems;
}
