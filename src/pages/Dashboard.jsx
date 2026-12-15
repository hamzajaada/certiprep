import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { attemptService } from '../services/attemptService'
import { favoriteService } from '../services/favoriteService'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import { formatDateTime, formatDuration } from '../utils/format'
import { ApiErrorBox, EmptyState, Loader, StatCard, VendorMark } from '../components/ui/Misc'
import { useTranslation } from 'react-i18next'

export default function Dashboard() {
  const { t } = useTranslation()
  const { user, favorites, toggleFavorite } = useAuth()
  const stats = useFetch(() => attemptService.getStats(), [user.id])
  const history = useFetch(() => attemptService.getByUser(), [user.id])
  const favs = useFetch(() => favoriteService.getExams(), [user.id, favorites.join(',')])
  const popular = useFetch(() => catalogService.getPopularExams())

  if (stats.loading || history.loading) return <Loader />
  if (stats.error || history.error) return <ApiErrorBox error={stats.error ?? history.error} />

  const s = stats.data
  const tried = new Set(history.data.map((a) => a.examCode))
  const suggestions = (popular.data ?? []).filter((e) => !tried.has(e.code) && e.questionCount > 0).slice(0, 3)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-extrabold text-navy-900">{t('dashboard.hello', { name: user.fullName.split(' ')[0] })}</h1>
      <p className="text-slate-600">{t('dashboard.intro')}</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label={t('dashboard.attempts')} value={s.count} hint={t('dashboard.examsTried', { n: s.examsTried })} />
        <StatCard label={t('dashboard.average')} value={`${s.average} %`} accent="text-blue-700" />
        <StatCard label={t('dashboard.best')} value={`${s.best} %`} accent="text-green-600" />
        <StatCard label={t('dashboard.passRate')} value={`${s.passRate} %`} accent="text-orange-600" />
        <StatCard label={t('dashboard.time')} value={formatDuration(s.timeSpent)} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Historique */}
        <section>
          <h2 className="mb-4 text-xl font-bold text-navy-900">{t('dashboard.history')}</h2>
          {history.data.length === 0 ? (
            <EmptyState
              title={t('dashboard.emptyTitle')}
              text={t('dashboard.emptyText')}
              action={<Link to="/vendors" className="btn-primary">{t('dashboard.browse')}</Link>}
            />
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="bg-navy-800 text-xs text-white uppercase">
                  <tr>
                    <th className="px-4 py-3">{t('dashboard.date')}</th>
                    <th className="px-4 py-3">{t('dashboard.exam')}</th>
                    <th className="hidden px-4 py-3 sm:table-cell">{t('dashboard.mode')}</th>
                    <th className="px-4 py-3 text-center">{t('dashboard.score')}</th>
                    <th className="hidden px-4 py-3 md:table-cell">{t('dashboard.duration')}</th>
                    <th className="px-4 py-3" aria-label={t('table.action')} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.data.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 whitespace-nowrap text-slate-500">{formatDateTime(a.finishedAt)}</td>
                      <td className="px-4 py-3">
                        <Link to={`/exams/${a.examCode}`} className="font-bold text-blue-700 hover:underline">{a.examCode}</Link>
                        <p className="text-xs text-slate-500">{a.examTitle}</p>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <span className={`rounded px-2 py-0.5 text-xs font-semibold ${a.mode === 'EXAM' ? 'bg-navy-800 text-white' : 'bg-slate-100 text-slate-700'}`}>
                          {a.mode === 'EXAM' ? t('dashboard.modeExam') : t('dashboard.modePractice')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`font-bold ${a.passed ? 'text-green-600' : 'text-red-600'}`}>{a.score} %</span>
                      </td>
                      <td className="hidden px-4 py-3 text-slate-500 md:table-cell">{formatDuration(a.timeSpentSec)}</td>
                      <td className="px-4 py-3 text-end">
                        <Link to={`/results/${a.id}`} className="link text-xs">{t('dashboard.view')}</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-8">
          {/* Favoris */}
          <section>
            <h2 className="mb-4 text-xl font-bold text-navy-900">{t('dashboard.favorites')}</h2>
            {favs.loading ? (
              <Loader />
            ) : !favs.data?.length ? (
              <p className="card p-5 text-sm text-slate-500">{t('dashboard.favoritesEmpty')}</p>
            ) : (
              <ul className="space-y-2">
                {favs.data.map((e) => (
                  <li key={e.code} className="card flex items-center gap-3 p-3">
                    <VendorMark vendor={e.vendor} size="sm" />
                    <Link to={`/exams/${e.code}`} className="min-w-0 flex-1">
                      <p className="font-bold text-blue-700">{e.code}</p>
                      <p className="truncate text-xs text-slate-500">{e.title}</p>
                    </Link>
                    <button onClick={() => toggleFavorite(e.code)} className="text-lg text-amber-500 hover:text-slate-400" aria-label={t('dashboard.removeFavorite', { code: e.code })}>★</button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-navy-900">{t('dashboard.next')}</h2>
              <ul className="space-y-2">
                {suggestions.map((e) => (
                  <li key={e.code}>
                    <Link to={`/exams/${e.code}`} className="card flex items-center gap-3 p-3 hover:border-orange-300">
                      <VendorMark vendor={e.vendor} size="sm" />
                      <div className="min-w-0">
                        <p className="font-bold text-navy-900">{e.code}</p>
                        <p className="truncate text-xs text-slate-500">{e.title}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
