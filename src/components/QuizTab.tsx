import { useMemo, useState } from 'react'
import { QUIZ_QUESTIONS, QUIZ_THEMES } from '../data/quiz'
import {
  filterQuestions,
  isCorrect,
  rankFor,
  scoreAnswers,
  type AnswerMap,
  type ThemeFilter,
} from '../lib/quiz'

const THEME_FILTERS: ThemeFilter[] = ['All', ...QUIZ_THEMES]

export function QuizTab() {
  const [theme, setTheme] = useState<ThemeFilter>('All')
  const [answers, setAnswers] = useState<AnswerMap>({})
  const [currentId, setCurrentId] = useState<number>(1)

  const visible = useMemo(() => filterQuestions(QUIZ_QUESTIONS, theme), [theme])
  const current = visible.find((q) => q.id === currentId) ?? visible[0]
  const position = visible.findIndex((q) => q.id === current.id)
  const score = scoreAnswers(QUIZ_QUESTIONS, answers)
  const rank = rankFor(score.correct)
  const chosen = answers[current.id]
  const hasAnswered = chosen !== undefined

  const choose = (optionIndex: number) => {
    if (hasAnswered) return
    setAnswers((prev) => ({ ...prev, [current.id]: optionIndex }))
  }

  const changeTheme = (next: ThemeFilter) => {
    setTheme(next)
    const first = filterQuestions(QUIZ_QUESTIONS, next)[0]
    if (first) setCurrentId(first.id)
  }

  const go = (delta: number) => {
    const next = visible[position + delta]
    if (next) setCurrentId(next.id)
  }

  const reset = () => {
    setAnswers({})
    setTheme('All')
    setCurrentId(1)
  }

  return (
    <div className="quiz">
      <div className="section-head">
        <h2 className="display">Thematic Quiz</h2>
        <p className="lead">Ten questions across four themes. Answers are checked instantly.</p>
      </div>

      <div className="score-panel" aria-live="polite">
        <div>
          <p className="eyebrow">Live score</p>
          <p className="score">
            {score.correct}<span> / {score.total}</span>
          </p>
          <p className="muted">
            {score.answered} answered · {score.total - score.answered} remaining
          </p>
        </div>
        <div className="rank">
          <span className="rank-label">Rank</span>
          <strong>{rank.title}</strong>
        </div>
        <button type="button" className="ghost" onClick={reset}>
          Reset
        </button>
      </div>

      <div className="filter-row" role="group" aria-label="Filter questions by theme">
        {THEME_FILTERS.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip${theme === t ? ' is-active' : ''}`}
            aria-pressed={theme === t}
            onClick={() => changeTheme(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <nav className="qnav" aria-label="Question numbers">
        {visible.map((q) => {
          const picked = answers[q.id]
          const state =
            picked === undefined ? '' : isCorrect(q, picked) ? ' is-correct' : ' is-wrong'
          return (
            <button
              key={q.id}
              type="button"
              className={`qnum${q.id === current.id ? ' is-current' : ''}${state}`}
              aria-current={q.id === current.id ? 'step' : undefined}
              onClick={() => setCurrentId(q.id)}
            >
              {q.id}
            </button>
          )
        })}
      </nav>

      <article className="question-card" aria-labelledby="question-text">
        <p className="eyebrow">
          Question {current.id} of {QUIZ_QUESTIONS.length} · {current.theme}
        </p>
        <h3 id="question-text">{current.question}</h3>

        <ul className="options">
          {current.options.map((opt, i) => {
            let cls = 'option'
            if (hasAnswered) {
              if (i === current.answer) cls += ' is-correct'
              else if (i === chosen) cls += ' is-wrong'
            }
            return (
              <li key={opt}>
                <button type="button" className={cls} onClick={() => choose(i)} disabled={hasAnswered}>
                  <span className="letter">{String.fromCharCode(65 + i)}</span>
                  {opt}
                </button>
              </li>
            )
          })}
        </ul>

        {hasAnswered && (
          <div className={`feedback ${isCorrect(current, chosen) ? 'good' : 'bad'}`} role="status">
            <strong>{isCorrect(current, chosen) ? 'Correct.' : 'Not quite.'}</strong>{' '}
            {current.explanation}
          </div>
        )}

        <div className="qpager">
          <button type="button" className="ghost" onClick={() => go(-1)} disabled={position <= 0}>
            ← Previous
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => go(1)}
            disabled={position >= visible.length - 1}
          >
            Next →
          </button>
        </div>
      </article>
    </div>
  )
}
