import { Link, useParams } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import { formatDate, formatDuration } from '../utils/format'
import { SECONDS_PER_QUESTION } from '../utils/scoring'
import Breadcrumb from '../components/ui/Breadcrumb'
import { ApiErrorBox, FavoriteButton, LevelBadge, Loader, VendorMark } from '../components/ui/Misc'
import NotFound from './NotFound'
import { useTranslation } from 'react-i18next'

export default function ExamDetail() {
  const { t } = useTranslation()
  const { code } = useParams()
  const exam = useFetch(() => catalogService.getExam(code), [code])
  const questions = useFetch(() => catalogService.getQuestions(code), [code])

  if (exam.loading) return <Loader />
  if (exam.error && exam.error.status !== 404) return <ApiErrorBox error={exam.error} />
  if (!exam.data) return <NotFound />

  const e = exam.data
  const available = e.questionCount > 0
  const simulation = formatDuration(e.questionCount * SECONDS_PER_QUESTION)

  const infos = [
    [t('exam.info.questions'), available ? e.questionCount : '—'],
    [t('exam.info.officialDuration'), t('common.minutes', { n: e.durationMinutes })],
    [t('exam.info.simulationDuration'), available ? simulation : '—'],
    [t('exam.info.passingScore'), `${e.passingScore} %`],
    [t('exam.info.family'), e.family],
    [t('exam.info.updated'), formatDate(e.updatedAt)],
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: e.vendor.name, to: `/vendors/${e.vendor.id}` }, { label: e.code }]} />

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          {/* En-tête */}
          <div className="card p-6">
            <div className="flex items-start gap-4">
              <VendorMark vendor={e.vendor} size="lg" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-orange-600">{e.vendor.name} · {e.code}</p>
                <h1 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">{e.title}</h1>
                <div className="mt-3 flex flex-wrap gap-2">
                  {e.certifications.map((c) => (
                    <Link key={c.id} to={`/certifications/${c.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200">
                      {c.name} <LevelBadge level={c.level} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-3">
              {infos.map(([label, value]) => (
                <div key={label} className="bg-white px-4 py-3">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="font-bold text-navy-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Aperçu des questions */}
          <section className="mt-8">
            <h2 className="mb-4 text-xl font-bold text-navy-900">{t('exam.preview')}</h2>
            {questions.loading ? (
              <Loader />
            ) : available ? (
              <div className="space-y-4">
                {(questions.data ?? []).slice(0, 2).map((q, i) => (
                  <div key={q.id} className="card p-5">
                    <p className="text-xs font-semibold text-slate-400 uppercase">{t('exam.questionLabel', { n: i + 1 })} · {q.type === 'MULTIPLE' ? t('exam.multiple') : t('exam.single')}</p>
                    <p dir="auto" className="mt-1 font-medium text-slate-800">{q.text}</p>
                    <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                      {q.choices.map((c) => (
                        <li key={c.id} className="flex gap-2"><span className="font-semibold uppercase">{c.id}.</span><span dir="auto">{c.label}</span></li>
                      ))}
                    </ul>
                  </div>
                ))}
                <p className="text-sm text-slate-500">
                  {t('exam.previewNote')} {e.questionCount - 2 > 0 && t('exam.moreQuestions', { n: e.questionCount - 2 })}
                </p>
              </div>
            ) : (
              <div className="card p-6 text-slate-600">
                {t('exam.inPreparation')}
              </div>
            )}
          </section>
        </div>

        {/* Choix du mode */}
        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <ModeCard
            to={`/exams/${e.code}/session?mode=practice`}
            title={t('exam.practiceMode')}
            text={t('exam.practiceText')}
            cta={t('exam.practiceCta')}
            primary
            disabled={!available}
          />
          <ModeCard
            to={`/exams/${e.code}/session?mode=exam`}
            title={t('exam.examMode')}
            text={t('exam.examText', { time: available ? simulation : '—' })}
            cta={t('exam.examCta')}
            disabled={!available}
          />
          <FavoriteButton code={e.code} className="w-full" />
        </aside>
      </div>
    </div>
  )
}

function ModeCard({ to, title, text, cta, primary, disabled }) {
  const { t } = useTranslation()
  return (
    <div className={`card p-5 ${primary ? 'border-orange-300 ring-1 ring-orange-200' : ''}`}>
      <h3 className="font-bold text-navy-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-600">{text}</p>
      {disabled ? (
        <button disabled className={`${primary ? 'btn-primary' : 'btn-secondary'} mt-4 w-full`}>{t('exam.soon')}</button>
      ) : (
        <Link to={to} className={`${primary ? 'btn-primary' : 'btn-secondary'} mt-4 w-full`}>{cta}</Link>
      )}
    </div>
  )
}
