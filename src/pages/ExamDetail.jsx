import { Link, useParams } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import { formatDate, formatDuration } from '../utils/format'
import { SECONDS_PER_QUESTION } from '../utils/scoring'
import Breadcrumb from '../components/ui/Breadcrumb'
import { ApiErrorBox, FavoriteButton, LevelBadge, Loader, VendorMark } from '../components/ui/Misc'
import NotFound from './NotFound'

export default function ExamDetail() {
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
    ['Questions disponibles', available ? e.questionCount : '—'],
    ['Durée examen officiel', `${e.durationMinutes} min`],
    ['Durée de la simulation', available ? simulation : '—'],
    ['Score de réussite', `${e.passingScore} %`],
    ['Famille', e.family],
    ['Mis à jour', formatDate(e.updatedAt)],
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
            <h2 className="mb-4 text-xl font-bold text-navy-900">Aperçu des questions</h2>
            {questions.loading ? (
              <Loader />
            ) : available ? (
              <div className="space-y-4">
                {(questions.data ?? []).slice(0, 2).map((q, i) => (
                  <div key={q.id} className="card p-5">
                    <p className="text-xs font-semibold text-slate-400 uppercase">Question {i + 1} · {q.type === 'MULTIPLE' ? 'Choix multiple' : 'Choix unique'}</p>
                    <p className="mt-1 font-medium text-slate-800">{q.text}</p>
                    <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                      {q.choices.map((c) => (
                        <li key={c.id} className="flex gap-2"><span className="font-semibold uppercase">{c.id}.</span>{c.label}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                <p className="text-sm text-slate-500">
                  Les réponses et explications s'affichent pendant l'entraînement. {e.questionCount - 2 > 0 && `+ ${e.questionCount - 2} autres questions.`}
                </p>
              </div>
            ) : (
              <div className="card p-6 text-slate-600">
                La banque de questions de cet examen est en préparation. Revenez bientôt ou ajoutez-le à vos favoris.
              </div>
            )}
          </section>
        </div>

        {/* Choix du mode */}
        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <ModeCard
            to={`/exams/${e.code}/session?mode=practice`}
            title="Mode Entraînement"
            text="Vérifiez chaque réponse et lisez l'explication immédiatement. Sans limite de temps."
            cta="Commencer l'entraînement"
            primary
            disabled={!available}
          />
          <ModeCard
            to={`/exams/${e.code}/session?mode=exam`}
            title="Mode Examen"
            text={`Conditions réelles : questions mélangées, minuteur de ${available ? simulation : '—'}, correction à la fin.`}
            cta="Lancer l'examen"
            disabled={!available}
          />
          <FavoriteButton code={e.code} className="w-full" />
        </aside>
      </div>
    </div>
  )
}

function ModeCard({ to, title, text, cta, primary, disabled }) {
  return (
    <div className={`card p-5 ${primary ? 'border-orange-300 ring-1 ring-orange-200' : ''}`}>
      <h3 className="font-bold text-navy-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-600">{text}</p>
      {disabled ? (
        <button disabled className={`${primary ? 'btn-primary' : 'btn-secondary'} mt-4 w-full`}>Bientôt disponible</button>
      ) : (
        <Link to={to} className={`${primary ? 'btn-primary' : 'btn-secondary'} mt-4 w-full`}>{cta}</Link>
      )}
    </div>
  )
}
