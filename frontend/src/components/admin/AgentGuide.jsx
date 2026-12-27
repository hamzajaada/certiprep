import { useState } from 'react'
import { useTranslation } from 'react-i18next'

/** Guide pour bien formuler une demande à l'agent de code (affiché dans la page Agent) */
function PromptExample({ item }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="font-semibold text-navy-900">{item.label}</p>
        <button type="button" onClick={copy} className="btn-outline shrink-0 px-3 py-1 text-xs">
          {copied ? t('agent.guide.copied') : t('agent.guide.copy')}
        </button>
      </div>
      <pre dir="ltr" className="whitespace-pre-wrap rounded bg-slate-100 p-2 text-start text-xs">{item.text}</pre>
    </div>
  )
}

export default function AgentGuide() {
  const { t } = useTranslation()
  const structure = t('agent.guide.structure', { returnObjects: true })
  const tips = t('agent.guide.tips', { returnObjects: true })
  const prompts = t('agent.guide.prompts', { returnObjects: true })

  return (
    <details className="card p-4">
      <summary className="cursor-pointer text-sm font-semibold text-navy-900">{t('agent.guide.title')}</summary>
      <div className="mt-4 space-y-5 text-sm text-slate-700">
        <p>{t('agent.guide.intro')}</p>

        <div>
          <h3 className="mb-2 font-semibold text-navy-900">{t('agent.guide.structureTitle')}</h3>
          <ol className="list-decimal space-y-1 ps-5">
            {structure.map((item, i) => <li key={i}>{item}</li>)}
          </ol>
        </div>

        <div>
          <h3 className="mb-2 font-semibold text-navy-900">{t('agent.guide.templateTitle')}</h3>
          <pre dir="ltr" className="whitespace-pre-wrap rounded-md bg-slate-100 p-3 text-start text-xs">{t('agent.guide.template')}</pre>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3">
            <h3 className="mb-1 font-semibold text-emerald-800">{t('agent.guide.goodTitle')}</h3>
            <p>{t('agent.guide.good')}</p>
          </div>
          <div className="rounded-md border border-red-200 bg-red-50 p-3">
            <h3 className="mb-1 font-semibold text-red-800">{t('agent.guide.badTitle')}</h3>
            <p>{t('agent.guide.bad')}</p>
          </div>
        </div>

        <div>
          <h3 className="mb-2 font-semibold text-navy-900">{t('agent.guide.promptsTitle')}</h3>
          <p className="mb-3 text-xs text-slate-500">{t('agent.guide.promptsHelp')}</p>
          <div className="space-y-3">
            {prompts.map((p, i) => <PromptExample key={i} item={p} />)}
          </div>
        </div>

        <div>
          <h3 className="mb-2 font-semibold text-navy-900">{t('agent.guide.tipsTitle')}</h3>
          <ul className="list-disc space-y-1 ps-5">
            {tips.map((tip, i) => <li key={i}>{tip}</li>)}
          </ul>
        </div>
      </div>
    </details>
  )
}
