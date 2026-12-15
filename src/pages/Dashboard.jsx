import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { attemptService } from '../services/attemptService'
import { favoriteService } from '../services/favoriteService'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import { formatDateTime, formatDuration } from '../utils/format'
import { ApiErrorBox, EmptyState, Loader, StatCard, VendorMark } from '../components/ui/Misc'

export default function Dashboard() {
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
      <h1 className="text-3xl font-extrabold text-navy-900">Bonjour {user.fullName.split(' ')[0]}</h1>
      <p className="text-slate-600">Voici votre progression sur CertiPrep.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Tentatives" value={s.count} hint={`${s.examsTried} examen(s) différent(s)`} />
        <StatCard label="Score moyen" value={`${s.average} %`} accent="text-blue-700" />
        <StatCard label="Meilleur score" value={`${s.best} %`} accent="text-green-600" />
        <StatCard label="Taux de réussite" value={`${s.passRate} %`} accent="text-orange-600" />
        <StatCard label="Temps d'entraînement" value={formatDuration(s.timeSpent)} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Historique */}
        <section>
          <h2 className="mb-4 text-xl font-bold text-navy-900">Historique des tentatives</h2>
          {history.data.length === 0 ? (
            <EmptyState
              title="Aucune tentative pour le moment"
              text="Lancez votre premier examen d'entraînement pour voir vos résultats ici."
              action={<Link to="/vendors" className="btn-primary">Parcourir les examens</Link>}
            />
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-800 text-xs text-white uppercase">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Examen</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Mode</th>
                    <th className="px-4 py-3 text-center">Score</th>
                    <th className="hidden px-4 py-3 md:table-cell">Durée</th>
                    <th className="px-4 py-3" aria-label="Action" />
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
                          {a.mode === 'EXAM' ? 'Examen' : 'Entraînement'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`font-bold ${a.passed ? 'text-green-600' : 'text-red-600'}`}>{a.score} %</span>
                      </td>
                      <td className="hidden px-4 py-3 text-slate-500 md:table-cell">{formatDuration(a.timeSpentSec)}</td>
                      <td className="px-4 py-3 text-right">
                        <Link to={`/results/${a.id}`} className="link text-xs">Voir</Link>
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
            <h2 className="mb-4 text-xl font-bold text-navy-900">Mes favoris</h2>
            {favs.loading ? (
              <Loader />
            ) : !favs.data?.length ? (
              <p className="card p-5 text-sm text-slate-500">Ajoutez des examens à vos favoris depuis leur page de détail.</p>
            ) : (
              <ul className="space-y-2">
                {favs.data.map((e) => (
                  <li key={e.code} className="card flex items-center gap-3 p-3">
                    <VendorMark vendor={e.vendor} size="sm" />
                    <Link to={`/exams/${e.code}`} className="min-w-0 flex-1">
                      <p className="font-bold text-blue-700">{e.code}</p>
                      <p className="truncate text-xs text-slate-500">{e.title}</p>
                    </Link>
                    <button onClick={() => toggleFavorite(e.code)} className="text-lg text-amber-500 hover:text-slate-400" aria-label={`Retirer ${e.code} des favoris`}>★</button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-navy-900">À essayer ensuite</h2>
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
