import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { adminService } from '../../services/adminService'
import { translateServerMessage } from '../../services/api'
import { Loader } from '../../components/ui/Misc'
import AgentGuide from '../../components/admin/AgentGuide'

function Code({ title, text }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs font-semibold text-slate-500">{title}</p>
      <pre dir="ltr" className="max-h-96 overflow-auto rounded-md bg-navy-950 p-3 text-start text-xs text-slate-100">{text}</pre>
    </div>
  )
}

function Message({ message, busy, onApply, onUndo }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-2">
      <div className="ms-auto w-fit max-w-[85%] rounded-lg bg-blue-700 px-4 py-2 text-sm whitespace-pre-wrap text-white">
        <p className="text-xs font-semibold text-blue-200">{t('agent.you')}</p>
        {message.task}
      </div>
      <div className="card space-y-3 p-4">
        <p className="text-xs font-semibold text-slate-500">{t('admin.nav.agent')}</p>
        {message.error ? (
          <p className="text-sm text-red-700">{translateServerMessage(message.error)}</p>
        ) : (
          <>
            <p className="text-sm whitespace-pre-wrap text-slate-700">{message.summary}</p>
            <details>
              <summary className="cursor-pointer text-sm font-medium text-blue-700">
                {t('agent.files', { count: message.changes.length })}
              </summary>
              <div className="mt-3 space-y-4">
                <p className="text-xs text-slate-500">{t('agent.review')}</p>
                {message.changes.map((c) => (
                  <div key={c.path}>
                    <p dir="ltr" className="mb-2 text-start font-mono text-sm font-semibold text-navy-900">{c.path}</p>
                    <div className={c.before === null ? '' : 'grid gap-3 xl:grid-cols-2'}>
                      {c.before !== null && <Code title={t('agent.before')} text={c.before} />}
                      <Code title={c.before === null ? t('agent.newFile') : t('agent.after')} text={c.after} />
                    </div>
                  </div>
                ))}
              </div>
            </details>
            {message.status === 'APPLIED' ? (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-semibold text-emerald-700">{t('agent.applied')}</p>
                <button className="btn-outline" disabled={busy} onClick={onUndo}>{t('agent.undo')}</button>
              </div>
            ) : (
              <button className="btn-secondary" disabled={busy} onClick={onApply}>{t('agent.apply')}</button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function AdminAgent() {
  const { t } = useTranslation()
  const [status, setStatus] = useState(null)
  const [conversations, setConversations] = useState([])
  const [currentId, setCurrentId] = useState(null)
  const [messages, setMessages] = useState([])
  const [task, setTask] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const end = useRef(null)

  const refreshList = () => adminService.getConversations().then(setConversations)

  useEffect(() => {
    adminService
      .getAgentStatus()
      .then((s) => {
        setStatus(s)
        return s.enabled ? refreshList() : null
      })
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages.length])

  // Une seule action à la fois : la conversation affichée ne change pas pendant que l'agent travaille
  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const open = (id) =>
    run(async () => {
      const list = await adminService.getConversation(id)
      setCurrentId(id)
      setMessages(list)
    })

  const newChat = () => {
    setCurrentId(null)
    setMessages([])
    setError('')
  }

  const remove = (id) => {
    if (!window.confirm(t('agent.confirmDelete'))) return
    run(async () => {
      await adminService.deleteConversation(id)
      if (id === currentId) newChat()
      await refreshList()
    })
  }

  const submit = (event) => {
    event.preventDefault()
    run(async () => {
      const reply = await adminService.sendToAgent(currentId, task)
      setCurrentId(reply.conversationId)
      setMessages((list) => [...list, reply.message])
      if (!reply.message.error) setTask('')
      await refreshList()
    })
  }

  const setMessageStatus = (id, value) =>
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, status: value } : m)))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">{t('agent.title')}</h1>
        <p className="mt-1 text-sm text-slate-500">{t('agent.subtitle')}</p>
      </div>

      <AgentGuide />

      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {status && !status.enabled && <p className="card px-4 py-3 text-sm text-slate-600">{t('agent.disabled')}</p>}

      {status?.enabled && (
        <div className="grid items-start gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="card space-y-2 p-3">
            <button className="btn-primary w-full" disabled={busy} onClick={newChat}>{t('agent.newChat')}</button>
            <p className="pt-2 text-xs font-semibold text-slate-500 uppercase">{t('agent.history')}</p>
            {conversations.length === 0 && <p className="text-sm text-slate-400">{t('agent.empty')}</p>}
            <ul className="max-h-[60vh] space-y-1 overflow-y-auto">
              {conversations.map((c) => (
                <li key={c.id} className={`flex items-center gap-1 rounded-md ${c.id === currentId ? 'bg-orange-50' : 'hover:bg-slate-100'}`}>
                  <button className="min-w-0 flex-1 cursor-pointer truncate px-2 py-2 text-start text-sm" disabled={busy} title={c.title} onClick={() => open(c.id)}>
                    {c.title}
                  </button>
                  <button className="cursor-pointer px-2 text-slate-400 hover:text-red-600" disabled={busy} aria-label={t('agent.delete')} title={t('agent.delete')} onClick={() => remove(c.id)}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <section className="min-w-0 space-y-4">
            {messages.map((m) => (
              <Message key={m.id} message={m} busy={busy}
                onApply={() => run(async () => { await adminService.applyChanges(m.id); setMessageStatus(m.id, 'APPLIED') })}
                onUndo={() => run(async () => { await adminService.undoChanges(m.id); setMessageStatus(m.id, 'PROPOSED') })} />
            ))}
            {busy && <Loader label={t('agent.working')} />}
            <form ref={end} onSubmit={submit} className="card space-y-3 p-4">
              <label className="label" htmlFor="agent-task">{t('agent.task')}</label>
              <textarea id="agent-task" className="input min-h-24" maxLength={4000} required value={task}
                placeholder={t('agent.placeholder')} onChange={(e) => setTask(e.target.value)} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">{t('agent.model', { model: status.model })}</span>
                <button className="btn-primary" disabled={busy || !task.trim()}>{t('agent.send')}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
