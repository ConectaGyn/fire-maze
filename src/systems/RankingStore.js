const STORAGE_KEY = 'fuga-do-incendio-ranking';

export function getRanking() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveScore(entry) {
  const ranking = getRanking();
  const nextRanking = [...ranking, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRanking));
  return nextRanking;
}
