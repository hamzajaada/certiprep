// Règles de gestion côté front : correction immédiate du mode Entraînement.
// Le score officiel est recalculé par le serveur (ScoringRules.java).

// RG1 : juste si l'ensemble coché = exactement l'ensemble des bonnes réponses
export function isAnswerCorrect(question, selectedIds = []) {
  const good = question.choices.filter((c) => c.correct).map((c) => c.id).sort()
  const picked = [...selectedIds].sort()
  return good.length === picked.length && good.every((id, i) => id === picked[i])
}

// RG5 : mélange de Fisher-Yates
export function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// Durée de la simulation : 90 secondes par question
export const SECONDS_PER_QUESTION = 90
