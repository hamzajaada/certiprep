import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { attemptService } from '../services/attemptService'
import { catalogService } from '../services/catalogService'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../utils/useFetch'
import { formatDateTime, formatDuration } from '../utils/format'
import Breadcrumb from '../components/ui/Breadcrumb'
import { EmptyState, Loader, ScoreRing } from '../components/ui/Misc'
import { useTranslation } from 'react-i18next'

const filters = [
  ['all', 'result.filters.all'],
  ['wrong', 'result.filters.wrong'],
  ['marked', 'result.filters.marked'],
]

export default function Result() {
  const { t } = useTranslation()
  const { attemptId } = useParams()
  const { user } = useAuth()
  const [filter, setFilter] = useState('all')

  const { data, loading } = useFetch(async () => {
    const attempt = await attemptService.getById(attemptId)
    const [exam, questions] = await Promise.all([
      catalogService.getExam(attempt.examCode),
      catalogService.getQuestions(attempt.examCode),
    ])
    return { attempt, exam, questions }
  }, [attemptId, user.id])

  if (loading) return <Loader />
  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState title={t('result.notFound')} text={t('result.notFoundText')} action={<Link to="/dashboard" className="btn-primary">{t('result.myDashboard')}</Link>} />
      </div>
    )
  }

  const { attempt, exam, questions } = data
  const byId = Object.fromEntries(questions.map((q) => [q.id, q]))
  const answerById = Object.fromEntries(attempt.answers.map((a) => [a.questionId, a]))
  const ordered = attempt.questionOrder.map((id) => byId[id]).filter(Boolean)
  const visible = ordered.filter((q) => {
    const a = answerById[q.id]
    if (filter === 'wrong') return !a?.correct
    if (filter === 'marked') return a?.marked
    return true
  })
  const modeParam = attempt.mode === 'EXAM' ? 'exam' : 'practice'

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumb items={[{ label: t('nav.dashboard'), to: '/dashboard' }, { label: t('result.breadcrumb', { code: exam.code }) }]} />

      {/* Synthèse */}
      <section className="card mt-4 grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <ScoreRing score={attempt.score} passed={attempt.passed} />
        <div>
          <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${attempt.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {attempt.passed ? t('result.passed') : t('result.failed')}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-navy-900">{exam.code} — {exam.title}</h1>
          <p className="text-sm text-slate-500">
            {attempt.mode === 'EXAM' ? t('exam.examMode') : t('exam.practiceMode')} · {formatDateTime(attempt.finishedAt)}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Info label={t('result.correctAnswers')} value={`${attempt.correctCount} / ${attempt.total}`} />
            <Info label={t('result.requiredScore')} value={`${attempt.passingScore} %`} />
            <Info label={t('result.timeSpent')} value={formatDuration(attempt.timeSpentSec)} />
            <Info label={t('result.marked')} value={attempt.answers.filter((a) => a.marked).length} />
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to={`/exams/${exam.code}/session?mode=${modeParam}`} className="btn-primary">{t('result.retry')}</Link>
            <Link to={`/exams/${exam.code}`} className="btn-outline">{t('result.examPage')}</Link>
            <Link to="/dashboard" className="btn-outline">{t('nav.dashboard')}</Link>
          </div>
        </div>
      </section>

      {/* Correction détaillée */}
      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-navy-900">{t('result.details')}</h2>
          <div className="flex rounded-md border border-slate-300 bg-white p-0.5 text-sm">
            {filters.map(([key, label]) => (
              <button key={key} onClick={() => setFilter(key)} className={`rounded px-3 py-1.5 font-medium ${filter === key ? 'bg-navy-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState title={t('result.noneInFilter')} />
        ) : (
          <ol className="space-y-4">
            {visible.map((q) => {
              const a = answerById[q.id] ?? { selectedChoiceIds: [], correct: false }
              const n = ordered.indexOf(q) + 1
              return (
                <li key={q.id} className={`card border-s-4 p-5 ${a.correct ? 'border-s-green-500' : 'border-s-red-500'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-navy-900">
                      <span className="text-slate-400">Q{n}. </span><span dir="auto">{q.text}</span>
                    </p>
                    <span className={`shrink-0 text-sm font-bold ${a.correct ? 'text-green-600' : 'text-red-600'}`}>
                      {a.correct ? '✓' : a.selectedChoiceIds.length ? '✗' : t('result.noAnswer')}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {q.choices.map((c) => {
                      const picked = a.selectedChoiceIds.includes(c.id)
                      const cls = c.correct ? 'bg-green-50 text-green-800 font-medium' : picked ? 'bg-red-50 text-red-700 line-through' : 'text-slate-600'
                      return (
                        <li key={c.id} className={`flex gap-2 rounded px-2 py-1 ${cls}`}>
                          <span className="font-bold uppercase">{c.id}.</span>
                          <span dir="auto" className="flex-1">{c.label}</span>
                          {picked && <span className="text-xs no-underline">{t('result.yourChoice')}</span>}
                        </li>
                      )
                    })}
                  </ul>
                  <p className="mt-3 rounded bg-slate-50 px-3 py-2 text-sm text-slate-700"><strong>{t('result.explanation')} </strong><span dir="auto">{q.explanation}</span></p>
                </li>
              )
            })}
          </ol>
        )}
      </section>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-lg font-bold text-navy-900">{value}</dd>
    </div>
  )
}
