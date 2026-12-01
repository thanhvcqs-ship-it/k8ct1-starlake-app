import { describe, expect, it } from 'vitest'
import { QUIZ_QUESTIONS } from '../data/quiz'
import { filterQuestions, isCorrect, rankFor, scoreAnswers, type AnswerMap } from './quiz'

const correctAnswers = (ids: number[]): AnswerMap =>
  Object.fromEntries(ids.map((id) => [id, QUIZ_QUESTIONS.find((q) => q.id === id)!.answer]))

describe('filterQuestions', () => {
  it('returns all 10 questions for the All filter', () => {
    expect(filterQuestions(QUIZ_QUESTIONS, 'All')).toHaveLength(10)
  })

  it('returns only the questions for a single theme', () => {
    const scale = filterQuestions(QUIZ_QUESTIONS, 'Scale & Engineering')
    expect(scale.map((q) => q.id)).toEqual([4, 5])
    expect(scale.every((q) => q.theme === 'Scale & Engineering')).toBe(true)
  })

  it('returns the floor plan questions in order', () => {
    const floor = filterQuestions(QUIZ_QUESTIONS, 'Floor Plans, Areas & Standards')
    expect(floor.map((q) => q.id)).toEqual([8, 9, 10])
  })

  it('does not mutate the source array', () => {
    const copy = [...QUIZ_QUESTIONS]
    filterQuestions(QUIZ_QUESTIONS, 'All').pop()
    expect(QUIZ_QUESTIONS).toEqual(copy)
  })
})

describe('isCorrect', () => {
  const q = QUIZ_QUESTIONS[0]

  it('is true only for the right option', () => {
    expect(isCorrect(q, q.answer)).toBe(true)
    expect(isCorrect(q, (q.answer + 1) % 4)).toBe(false)
  })

  it('is false when unanswered', () => {
    expect(isCorrect(q, undefined)).toBe(false)
  })
})

describe('scoreAnswers', () => {
  it('scores zero with no answers', () => {
    expect(scoreAnswers(QUIZ_QUESTIONS, {})).toEqual({ correct: 0, answered: 0, total: 10 })
  })

  it('counts correct and answered questions accurately', () => {
    const answers: AnswerMap = { ...correctAnswers([1, 2, 3]), 4: (QUIZ_QUESTIONS[3].answer + 1) % 4 }
    expect(scoreAnswers(QUIZ_QUESTIONS, answers)).toEqual({ correct: 3, answered: 4, total: 10 })
  })

  it('scores a perfect game as 10 of 10', () => {
    const all = correctAnswers(QUIZ_QUESTIONS.map((q) => q.id))
    expect(scoreAnswers(QUIZ_QUESTIONS, all)).toEqual({ correct: 10, answered: 10, total: 10 })
  })

  it('scores only the questions passed in (theme scope)', () => {
    const floor = filterQuestions(QUIZ_QUESTIONS, 'Floor Plans, Areas & Standards')
    const answers = correctAnswers([1, 2, 8, 9])
    expect(scoreAnswers(floor, answers)).toEqual({ correct: 2, answered: 2, total: 3 })
  })
})

describe('rankFor', () => {
  it.each([
    [0, 'Newcomer'],
    [3, 'Newcomer'],
    [4, 'Resident'],
    [5, 'Resident'],
    [6, 'Connoisseur'],
    [7, 'Connoisseur'],
    [8, 'Prime Expert'],
    [9, 'Prime Expert'],
    [10, 'West Lake Master'],
  ])('maps %i correct answers to %s', (correct, title) => {
    expect(rankFor(correct).title).toBe(title)
  })
})
