import type { QuizQuestion, QuizTheme } from '../data/quiz'

export type ThemeFilter = 'All' | QuizTheme

/** Map of question id -> chosen option index. */
export type AnswerMap = Record<number, number>

export interface ScoreSummary {
  correct: number
  answered: number
  total: number
}

export interface RankBadge {
  title: string
  minCorrect: number
}

export const RANK_BADGES: RankBadge[] = [
  { title: 'West Lake Master', minCorrect: 10 },
  { title: 'Prime Expert', minCorrect: 8 },
  { title: 'Connoisseur', minCorrect: 6 },
  { title: 'Resident', minCorrect: 4 },
  { title: 'Newcomer', minCorrect: 0 },
]

export function filterQuestions(
  questions: readonly QuizQuestion[],
  theme: ThemeFilter,
): QuizQuestion[] {
  return theme === 'All' ? [...questions] : questions.filter((q) => q.theme === theme)
}

export function isCorrect(question: QuizQuestion, chosen: number | undefined): boolean {
  return chosen !== undefined && chosen === question.answer
}

export function scoreAnswers(
  questions: readonly QuizQuestion[],
  answers: AnswerMap,
): ScoreSummary {
  let correct = 0
  let answered = 0
  for (const q of questions) {
    const chosen = answers[q.id]
    if (chosen === undefined) continue
    answered += 1
    if (isCorrect(q, chosen)) correct += 1
  }
  return { correct, answered, total: questions.length }
}

export function rankFor(correct: number): RankBadge {
  return RANK_BADGES.find((r) => correct >= r.minCorrect) ?? RANK_BADGES[RANK_BADGES.length - 1]
}
