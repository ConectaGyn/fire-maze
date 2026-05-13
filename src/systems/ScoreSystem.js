export function calculateScore(stats) {
  const smokePenalty = stats.smokeDamage * 50;
  const firePenalty = stats.fireHits * 500;
  const exitBonus = stats.escaped ? 1000 : 0;

  return Math.max(
    0,
    stats.timeRemaining * 100 +
      stats.seeds * 150 +
      stats.animals * 300 +
      stats.treesCleaned * 50 +
      exitBonus -
      smokePenalty -
      firePenalty,
  );
}

export function getTitle(score) {
  if (score >= 8001) return 'Herói da Floresta';
  if (score >= 5001) return 'Guardião Verde';
  if (score >= 2001) return 'Sobrevivente Ambiental';
  return 'Visitante da Floresta';
}
