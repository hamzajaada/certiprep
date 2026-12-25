import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { adminService } from '../../services/adminService'
import { catalogService } from '../../services/catalogService'
import { useFetch } from '../../utils/useFetch'
import { Loader } from '../../components/ui/Misc'
import Modal from '../../components/ui/Modal'
import { useTranslation } from 'react-i18next'

const letters = ['A', 'B', 'C', 'D', 'E', 'F']
const emptyForm = () => ({ text: '', explanation: '', choices: [{ label: '', correct: true }, { label: '', correct: false }, { label: '', correct: false }, { label: '', correct: false }] })

export default function AdminQuestions() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const examCode = params.get('exam') ?? ''
  const exams = useFetch(() => catalogService.getExams()).data ?? []

  const [questions, setQuestions] = useState(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | question
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)

  const refresh = (code = examCode) => {
    if (!code) return setQuestions(null)
    setQuestions(null)
    adminService.getQuestions(code).then(setQuestions).catch((e) => setError(e.message))
  }

  useEffect(() => {
    refresh(examCode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examCode])

  const openNew = () => {
    setForm(emptyForm())
    setFormError('')
    setEditing('new')
  }
  const openEdit = (q) => {
    setForm({ text: q.text, explanation: q.explanation ?? '', choices: q.choices.map((c) => ({ label: c.label, correct: c.correct })) })
    setFormError('')
    setEditing(q)
  }

  const setChoice = (i, patch) => setForm((f) => ({ ...f, choices: f.choices.map((c, j) => (j === i ? { ...c, ...patch } : c)) }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = { examCode, text: form.text, explanation: form.explanation, choices: form.choices }
      if (editing === 'new') await adminService.createQuestion(payload)
      else await adminService.updateQuestion(editing.id, payload)
      setEditing(null)
      refresh()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    try {
      await adminService.deleteQuestion(toDelete.id)
      setToDelete(null)
      refresh()
    } catch (err) {
      setToDelete(null)
      setError(err.message)
    }
  }

  const exam = exams.find((e) => e.code === examCode)
  const goodCount = form.choices.filter((c) => c.correct).length

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-navy-900">{t('admin.nav.questions')}</h1>
      <p className="text-sm text-slate-500">{t('adminQ.intro')}</p>

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <div className="w-full max-w-md">
          <label htmlFor="exam" className="label">{t('adminQ.exam')}</label>
          <select id="exam" className="input" value={examCode} onChange={(e) => setParams(e.target.value ? { exam: e.target.value } : {})}>
            <option value="">{t('adminQ.chooseExam')}</option>
            {exams.map((e) => (
              <option key={e.code} value={e.code}>{e.code} — {e.title} ({e.questionCount})</option>
            ))}
          </select>
        </div>
        {examCode && <button onClick={openNew} className="btn-primary">{t('adminQ.add')}</button>}
      </div>

      {error && (
        <p className="mt-4 flex justify-between rounded-md bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error} <button onClick={() => setError('')} className="font-bold">×</button>
        </p>
      )}

      {examCode && (
        <section className="mt-6">
          {questions === null ? (
            <Loader />
          ) : questions.length === 0 ? (
            <div className="card p-8 text-center text-slate-500">{t('adminQ.none', { exam: exam?.title ?? examCode })}</div>
          ) : (
            <ol className="space-y-3">
              {questions.map((q, i) => (
                <li key={q.id} className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-semibold text-navy-900"><span className="text-slate-400">Q{i + 1}. </span><span dir="auto">{q.text}</span></p>
                    <div className="flex shrink-0 gap-3 text-xs">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">{q.type === 'MULTIPLE' ? t('exam.multiple') : t('exam.single')}</span>
                      <button onClick={() => openEdit(q)} className="link">{t('crud.edit')}</button>
                      <button onClick={() => setToDelete(q)} className="font-medium text-red-600 hover:underline">{t('crud.delete')}</button>
                    </div>
                  </div>
                  <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                    {q.choices.map((c) => (
                      <li key={c.id} className={`rounded px-2 py-1 ${c.correct ? 'bg-green-50 font-medium text-green-800' : 'text-slate-600'}`}>
                        <span className="font-bold uppercase">{c.id}.</span> {c.label} {c.correct && '✓'}
                      </li>
                    ))}
                  </ul>
                  {q.explanation && <p className="mt-2 text-xs text-slate-500"><strong>{t('adminQ.explanation')}</strong> {q.explanation}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy-950/60 p-4" role="dialog" aria-modal="true" onClick={() => setEditing(null)}>
          <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-2xl" noValidate>
            <h2 className="text-lg font-bold text-navy-900">{editing === 'new' ? t('adminQ.new', { code: examCode }) : t('adminQ.edit', { code: examCode })}</h2>
            {formError && <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{formError}</p>}

            <label htmlFor="q-text" className="label mt-4">{t('adminQ.question')} <span className="text-red-500">*</span></label>
            <textarea id="q-text" rows={3} className="input" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />

            <div className="mt-4 flex items-center justify-between">
              <p className="label mb-0">{t('adminQ.choicesHelp')}</p>
              <span className="text-xs text-slate-500">{goodCount > 1 ? t('exam.multiple') : t('exam.single')}</span>
            </div>
            <div className="mt-2 space-y-2">
              {form.choices.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="checkbox" checked={c.correct} onChange={(e) => setChoice(i, { correct: e.target.checked })} className="h-4 w-4 accent-green-600" aria-label={t('adminQ.choiceCorrect', { letter: letters[i] })} />
                  <span className="w-5 text-sm font-bold text-slate-500">{letters[i]}</span>
                  <input className="input" value={c.label} onChange={(e) => setChoice(i, { label: e.target.value })} placeholder={t('adminQ.choice', { letter: letters[i] })} />
                  <button
                    type="button"
                    disabled={form.choices.length <= 2}
                    onClick={() => setForm((f) => ({ ...f, choices: f.choices.filter((_, j) => j !== i) }))}
                    className="px-2 text-lg text-slate-400 hover:text-red-600 disabled:opacity-30"
                    aria-label={t('adminQ.removeChoice', { letter: letters[i] })}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            {form.choices.length < 6 && (
              <button type="button" onClick={() => setForm((f) => ({ ...f, choices: [...f.choices, { label: '', correct: false }] }))} className="link mt-2 text-sm">
                {t('adminQ.addChoice')}
              </button>
            )}

            <label htmlFor="q-expl" className="label mt-4">{t('adminQ.explanationLabel')}</label>
            <textarea id="q-expl" rows={2} className="input" value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline">{t('crud.cancel')}</button>
              <button type="submit" disabled={saving} className="btn-primary">{saving ? t('common.saving') : t('common.save')}</button>
            </div>
          </form>
        </div>
      )}

      <Modal
        open={!!toDelete}
        title={t('adminQ.deleteTitle')}
        onClose={() => setToDelete(null)}
        actions={
          <>
            <button className="btn-outline" onClick={() => setToDelete(null)}>{t('crud.cancel')}</button>
            <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={confirmDelete}>{t('crud.delete')}</button>
          </>
        }
      >
        {toDelete?.text}
      </Modal>
    </div>
  )
}
