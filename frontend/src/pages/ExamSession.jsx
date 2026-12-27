import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { attemptService } from '../services/attemptService'
import { isAnswerCorrect, shuffle, SECONDS_PER_QUESTION } from '../utils/scoring'
import { formatDuration } from '../utils/format'
import { useFullscreen } from '../utils/useFullscreen'
import { Loader } from '../components/ui/Misc'
import Modal from '../components/ui/Modal'
import Logo from '../components/layout/Logo'
import { useTranslation } from 'react-i18next'

export default function ExamSession() {
  const { t } = useTranslation()
  const { code } = useParams()
  const [params] = useSearchParams()
  const mode = params.get('mode') === 'exam' ? 'EXAM' : 'PRACTICE'
  const isExam = mode === 'EXAM'
  const navigate = useNavigate()

  const [exam, setExam] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({}) // { [qid]: { selected: [], marked: bool } }
  const [checked, setChecked] = useState({}) // mode Entraînement : questions vérifiées
  const [timeLeft, setTimeLeft] = useState(0)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const [saveError, setSaveError] = useState('')
  const fullscreen = useFullscreen()
  const startedAt = useRef(new Date().toISOString())
  const finished = useRef(false)

  // Chargement de l'examen et des questions (RG5 : mélange en mode Examen)
  useEffect(() => {
    Promise.all([catalogService.getExam(code), catalogService.getQuestions(code)])
      .then(([e, qs]) => {
        setExam(e)
        setQuestions(isExam ? shuffle(qs) : qs)
        setTimeLeft(qs.length * SECONDS_PER_QUESTION)
        startedAt.current = new Date().toISOString()
      })
      .catch(() => setExam(null))
      .finally(() => setLoading(false))
  }, [code, isExam])

  // Envoie les réponses au serveur, qui corrige (RG1 à RG4) et enregistre la tentative
  const finish = useCallback(async () => {
    if (finished.current || !exam) return
    finished.current = true
    setSaveError('')
    try {
      const attempt = await attemptService.save({
        examCode: exam.code,
        mode,
        startedAt: startedAt.current,
        questionOrder: questions.map((q) => q.id),
        answers: questions.map((q) => ({
          questionId: q.id,
          selected: answers[q.id]?.selected ?? [],
          marked: answers[q.id]?.marked ?? false,
        })),
      })
      navigate(`/results/${attempt.id}`, { replace: true })
    } catch (err) {
      finished.current = false
      setConfirmFinish(false)
      setSaveError(err.message)
    }
  }, [answers, exam, mode, navigate, questions])

  // Plein écran : raccourci clavier F, et sortie automatique en quittant la session
  const { toggle: toggleFullscreen, exit: exitFullscreen } = fullscreen
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'f' || e.ctrlKey || e.metaKey || e.altKey) return
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
      toggleFullscreen()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleFullscreen])
  useEffect(() => () => exitFullscreen(), [exitFullscreen])

  // Minuteur (mode Examen) — soumission automatique à 0 (scénario A1)
  const finishRef = useRef(finish)
  useEffect(() => {
    finishRef.current = finish
  }, [finish])

  useEffect(() => {
    if (!isExam || loading) return
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          finishRef.current()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [isExam, loading])

  const question = questions[index]
  const current = question ? answers[question.id] ?? { selected: [], marked: false } : null
  const isChecked = question ? checked[question.id] : false
  const answeredCount = useMemo(() => Object.values(answers).filter((a) => a.selected.length > 0).length, [answers])
  const unanswered = questions.length - answeredCount

  if (loading) return <Loader label={t('session.preparing')} />
  if (!exam || questions.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-lg font-semibold">{t('session.noQuestions')}</p>
        <Link to={`/exams/${code}`} className="btn-primary mt-6">{t('session.backToExam')}</Link>
      </div>
    )
  }

  const select = (choiceId) => {
    if (isChecked) return
    setAnswers((prev) => {
      const prevSel = prev[question.id]?.selected ?? []
      const selected =
        question.type === 'SINGLE'
          ? [choiceId]
          : prevSel.includes(choiceId)
            ? prevSel.filter((id) => id !== choiceId)
            : [...prevSel, choiceId]
      return { ...prev, [question.id]: { ...prev[question.id], marked: prev[question.id]?.marked ?? false, selected } }
    })
  }

  const toggleMark = () =>
    setAnswers((prev) => ({
      ...prev,
      [question.id]: { selected: prev[question.id]?.selected ?? [], marked: !prev[question.id]?.marked },
    }))

  const goTo = (i) => setIndex(Math.max(0, Math.min(questions.length - 1, i)))
  const isLast = index === questions.length - 1
  const correctNow = isChecked && isAnswerCorrect(question, current.selected)
  const lowTime = isExam && timeLeft <= 60

  // Style d'un choix
  const choiceClass = (choice) => {
    const selected = current.selected.includes(choice.id)
    if (isChecked) {
      if (choice.correct) return 'border-green-500 bg-green-50'
      if (selected) return 'border-red-500 bg-red-50'
      return 'border-slate-200 opacity-70'
    }
    return selected ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
  }

  // Couleur d'une case de la grille de navigation
  const navClass = (q, i) => {
    const a = answers[q.id]
    let base = 'bg-white text-slate-600 border-slate-300'
    if (!isExam && checked[q.id]) base = isAnswerCorrect(q, a?.selected) ? 'bg-green-500 text-white border-green-500' : 'bg-red-500 text-white border-red-500'
    else if (a?.selected?.length) base = 'bg-blue-600 text-white border-blue-600'
    const ring = i === index ? 'ring-2 ring-orange-400 ring-offset-1' : ''
    return `${base} ${ring}`
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Barre du simulateur */}
      <header className="sticky top-0 z-20 bg-navy-900 text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <Logo />
          <div className="hidden min-w-0 flex-1 sm:block">
            <p className="truncate text-sm font-semibold">{exam.code} — {exam.title}</p>
            <p className="text-xs text-slate-400">{isExam ? t('exam.examMode') : t('exam.practiceMode')}</p>
          </div>
          {isExam && (
            <div className={`rounded-md px-3 py-1.5 font-mono text-lg font-bold tabular-nums ${lowTime ? 'animate-pulse bg-red-600' : 'bg-white/10'}`} aria-live="polite">
              ⏱ {formatDuration(timeLeft)}
            </div>
          )}
          {fullscreen.supported && (
            <button
              onClick={fullscreen.toggle}
              aria-pressed={fullscreen.active}
              title={t('session.fullscreenHint')}
              className="ms-auto flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white sm:ms-0"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {fullscreen.active ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
              </svg>
              <span className="hidden md:inline">{fullscreen.active ? t('session.exitFullscreen') : t('session.fullscreen')}</span>
            </button>
          )}
          <button onClick={() => setConfirmQuit(true)} className={`rounded-md px-3 py-1.5 text-sm text-slate-300 hover:bg-white/10 ${fullscreen.supported ? '' : 'ms-auto sm:ms-0'}`}>
            {t('session.quit')}
          </button>
        </div>
        {/* Progression */}
        <div className="h-1 bg-white/10">
          <div className="h-1 bg-orange-500 transition-all" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>
      </header>

      {saveError && (
        <div role="alert" className="mx-auto mt-4 max-w-6xl px-4">
          <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            {t('session.saveError', { error: saveError })}
          </p>
        </div>
      )}

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_260px]">
        {/* Question */}
        <main className="card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-slate-500">
              {t('session.progress', { n: index + 1, total: questions.length })}
              <span className="ms-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                {question.type === 'MULTIPLE' ? t('session.multipleCount', { n: question.choices.filter((c) => c.correct).length }) : t('exam.single')}
              </span>
            </p>
            <button onClick={toggleMark} className={`rounded-md px-3 py-1.5 text-sm font-medium ${current.marked ? 'bg-amber-100 text-amber-800' : 'text-slate-500 hover:bg-slate-100'}`} aria-pressed={current.marked}>
              {current.marked ? t('session.marked') : t('session.mark')}
            </button>
          </div>

          <h1 dir="auto" className="mt-4 text-lg font-semibold text-navy-900 sm:text-xl">{question.text}</h1>

          <ul className="mt-6 space-y-3" role={question.type === 'SINGLE' ? 'radiogroup' : 'group'}>
            {question.choices.map((choice) => {
              const selected = current.selected.includes(choice.id)
              return (
                <li key={choice.id}>
                  <button
                    onClick={() => select(choice.id)}
                    disabled={isChecked}
                    role={question.type === 'SINGLE' ? 'radio' : 'checkbox'}
                    aria-checked={selected}
                    className={`flex w-full items-start gap-3 rounded-lg border-2 px-4 py-3 text-start transition ${choiceClass(choice)}`}
                  >
                    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center border-2 text-xs font-bold uppercase ${question.type === 'SINGLE' ? 'rounded-full' : 'rounded'} ${selected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 text-slate-500'}`}>
                      {choice.id}
                    </span>
                    <span dir="auto" className="text-slate-800">{choice.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* Correction immédiate (mode Entraînement) */}
          {isChecked && (
            <div className={`mt-6 rounded-lg border-s-4 p-4 ${correctNow ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`} role="status">
              <p className={`font-bold ${correctNow ? 'text-green-700' : 'text-red-700'}`}>
                {correctNow ? t('session.correct') : t('session.wrong', { answer: question.choices.filter((c) => c.correct).map((c) => c.id.toUpperCase()).join(', ') })}
              </p>
              <p dir="auto" className="mt-1 text-sm text-slate-700">{question.explanation}</p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
            <button onClick={() => goTo(index - 1)} disabled={index === 0} className="btn-outline">{t('session.previous')}</button>
            <div className="flex gap-2">
              {!isExam && !isChecked && (
                <button onClick={() => setChecked((c) => ({ ...c, [question.id]: true }))} disabled={current.selected.length === 0} className="btn-secondary">
                  {t('session.check')}
                </button>
              )}
              {isLast ? (
                <button onClick={() => setConfirmFinish(true)} className="btn-primary">{isExam ? t('session.finishExam') : t('session.finishPractice')}</button>
              ) : (
                <button onClick={() => goTo(index + 1)} className="btn-primary">{t('session.next')}</button>
              )}
            </div>
          </div>
        </main>

        {/* Grille de navigation */}
        <aside className="card h-fit p-5 lg:sticky lg:top-20">
          <p className="text-sm font-semibold text-navy-900">{t('session.navigation')}</p>
          <p className="text-xs text-slate-500">{t('session.answeredCount', { n: answeredCount, total: questions.length })}</p>
          <div className="mt-4 grid grid-cols-6 gap-2 lg:grid-cols-5">
            {questions.map((q, i) => (
              <button key={q.id} onClick={() => goTo(i)} className={`relative h-9 rounded border text-sm font-semibold ${navClass(q, i)}`} aria-label={t('session.goTo', { n: i + 1 })}>
                {i + 1}
                {answers[q.id]?.marked && <span className="absolute -top-1 -end-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white" />}
              </button>
            ))}
          </div>
          <ul className="mt-4 space-y-1 text-xs text-slate-500">
            <li className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-blue-600" /> {t('session.legendAnswered')}</li>
            {!isExam && <li className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-green-500" /> {t('session.legendRight')} / <span className="h-3 w-3 rounded bg-red-500" /> {t('session.legendWrong')}</li>}
            <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-400" /> {t('session.legendMarked')}</li>
          </ul>
          <button onClick={() => setConfirmFinish(true)} className="btn-primary mt-5 w-full">{t('session.finish')}</button>
        </aside>
      </div>

      <Modal
        open={confirmFinish}
        title={isExam ? t('session.confirmExam') : t('session.confirmPractice')}
        onClose={() => setConfirmFinish(false)}
        actions={
          <>
            <button className="btn-outline" onClick={() => setConfirmFinish(false)}>{t('session.continue')}</button>
            <button className="btn-primary" onClick={finish}>{t('session.seeResult')}</button>
          </>
        }
      >
        {unanswered > 0 ? (
          <p><strong className="text-red-600">{t('session.unanswered', { n: unanswered })}</strong> {t('session.unansweredSuffix')}</p>
        ) : (
          <p>{t('session.allAnswered')}</p>
        )}
      </Modal>

      <Modal
        open={confirmQuit}
        title={t('session.quitTitle')}
        onClose={() => setConfirmQuit(false)}
        actions={
          <>
            <button className="btn-outline" onClick={() => setConfirmQuit(false)}>{t('session.stay')}</button>
            <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={() => navigate(`/exams/${exam.code}`)}>{t('session.quitNoSave')}</button>
          </>
        }
      >
        {t('session.quitText')}
      </Modal>
    </div>
  )
}
