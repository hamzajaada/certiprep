// Règles de gestion RG1 à RG4 du cahier des charges

// RG1 : juste si l'ensemble coché = exactement l'ensemble des bonnes réponses
export function isAnswerCorrect(question, selectedIds = []) {
  const good = question.choices.filter((c) => c.correct).map((c) => c.id).sort()
  const picked = [...selectedIds].sort()
  return good.length === picked.length && good.every((id, i) => id === picked[i])
}

// RG2 + RG3 + RG4
export function computeResult(questions, answers, passingScore) {
  const details = questions.map((question) => {
    const selected = answers[question.id]?.selected ?? []
    return {
      questionId: question.id,
      selectedChoiceIds: selected,
      marked: answers[question.id]?.marked ?? false,
      correct: isAnswerCorrect(question, selected), // RG4 : sans réponse = faux
    }
  })
  const correctCount = details.filter((d) => d.correct).length
  const total = questions.length
  const score = total === 0 ? 0 : Math.round((correctCount / total) * 100)
  return { details, correctCount, total, score, passed: score >= passingScore }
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
