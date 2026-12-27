import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { adminService } from '../../services/adminService'
import { catalogService } from '../../services/catalogService'
import { translateServerMessage } from '../../services/api'
import { Loader } from '../../components/ui/Misc'

const input = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm'

export default function AdminQuestionBot() {
  const { t } = useTranslation()
  const [status, setStatus] = useState(null)
  const [exams, setExams] = useState([])
  const [examCode, setExamCode] = useState('')
  const [count, setCount] = useState(3)
  const [drafts, setDrafts] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    adminService.getQuestionBotStatus().then(setStatus).catch(() => setStatus({ enabled: false }))
    catalogService.getExams().then((list) => {
      setExams(list)
      setExamCode((current) => current || list[0]?.code || '')
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!examCode) return
    adminService.getQuestionDrafts(examCode).then(setDrafts).catch(() => setDrafts([]))
  }, [examCode])

  const run = async (action, doneMessage) => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
      if (doneMessage) setNotice(t(doneMessage))
    } catch (e) {
      setError(translateServerMessage(e.message))
    } finally {
      setBusy(false)
    }
  }

  const reload = () => adminService.getQuestionDrafts(examCode).then(setDrafts)

  const generate = (event) => {
    event.preventDefault()
    run(async () => {
      await adminService.generateQuestions({ examCode, count: Number(count) })
      await reload()
    }, 'qbot.generated')
  }

  const publish = (id) => run(async () => {
    await adminService.publishDraft(id)
    await reload()
  }, 'qbot.published')

  const remove = (id) => {
    if (!window.confirm(t('qbot.confirmDelete'))) return
    run(async () => {
      await adminService.deleteDraft(id)
      await reload()
    }, 'qbot.deleted')
  }

  if (!status) return <Loader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">{t('qbot.title')}</h1>
        <p className="text-sm text-slate-500">{t('qbot.subtitle')}</p>
      </div>

      {!status.enabled && <p className="card p-4 text-sm text-amber-800">{t('qbot.disabled')}</p>}

      <form onSubmit={generate} className="card space-y-4 p-5">
        <div className="grid gap-4 md:grid-cols-4">
          <label className="block text-sm md:col-span-3">
            <span className="mb-1 block font-medium text-slate-700">{t('qbot.exam')}</span>
            <select className={input} value={examCode} onChange={(e) => setExamCode(e.target.value)}>
              {exams.map((x) => <option key={x.code} value={x.code}>{x.code} — {x.title}</option>)}
            </select>
          </label>
          <label className="block text-sm md:col-span-1">
            <span className="mb-1 block font-medium text-slate-700">{t('qbot.count')}</span>
            <input className={input} type="number" min="1" max="10" value={count} onChange={(e) => setCount(e.target.value)} />
          </label>
        </div>
        <p className="text-xs text-slate-500">{t('qbot.sourceHelp')}</p>
        <button className="btn-secondary" disabled={busy || !status.enabled || !examCode}>
          {busy ? t('qbot.working') : t('qbot.generate')}
        </button>
      </form>

      {error && <p className="text-sm text-red-700">{error}</p>}
      {notice && <p className="text-sm font-semibold text-emerald-700">{notice}</p>}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-navy-900">{t('qbot.drafts', { count: drafts.length })}</h2>
        {drafts.length === 0 && <p className="text-sm text-slate-500">{t('qbot.empty')}</p>}
        {drafts.map((d) => (
          <div key={d.id} className="card space-y-3 p-4">
            <p className="font-semibold text-navy-900">{d.text}</p>
            <ul className="space-y-1 text-sm">
              {d.choices.map((c) => (
                <li key={c.id} className={c.correct ? 'font-semibold text-emerald-700' : 'text-slate-700'}>
                  {c.id}) {c.label}{c.correct ? ' ✓' : ''}
                </li>
              ))}
            </ul>
            {d.explanation && <p className="text-sm text-slate-600">{d.explanation}</p>}
            <a href={d.sourceUrl} target="_blank" rel="noreferrer" dir="ltr" className="block break-all text-xs text-blue-700 underline">
              {t('qbot.source')} : {d.sourceUrl}
            </a>
            <div className="flex flex-wrap gap-3">
              <button className="btn-secondary" disabled={busy} onClick={() => publish(d.id)}>{t('qbot.publish')}</button>
              <button className="btn-outline" disabled={busy} onClick={() => remove(d.id)}>{t('qbot.delete')}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
