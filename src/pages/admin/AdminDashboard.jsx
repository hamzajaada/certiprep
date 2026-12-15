import { Link } from 'react-router-dom'
import { adminService } from '../../services/adminService'
import { useFetch } from '../../utils/useFetch'
import { formatDateTime } from '../../utils/format'
import { ApiErrorBox, Loader, StatCard } from '../../components/ui/Misc'

export default function AdminDashboard() {
  const { data: s, loading, error } = useFetch(() => adminService.getStats())
  if (loading) return <Loader />
  if (error) return <ApiErrorBox error={error} />

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-navy-900">Tableau de bord</h1>
      <p className="text-sm text-slate-500">Vue d'ensemble de la plateforme.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Utilisateurs" value={s.users} hint={`dont ${s.admins} administrateur(s)`} />
        <StatCard label="Examens" value={s.exams} hint={`${s.vendors} fournisseurs · ${s.certifications} certifications`} accent="text-blue-700" />
        <StatCard label="Questions" value={s.questions} accent="text-orange-600" />
        <StatCard label="Tentatives" value={s.attempts} hint={`Score moyen ${s.averageScore} % · réussite ${s.passRate} %`} accent="text-green-600" />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link to="/admin/exams" className="card p-4 text-sm font-semibold text-navy-900 hover:border-orange-300">+ Ajouter un examen</Link>
        <Link to="/admin/questions" className="card p-4 text-sm font-semibold text-navy-900 hover:border-orange-300">+ Ajouter des questions</Link>
        <Link to="/admin/users" className="card p-4 text-sm font-semibold text-navy-900 hover:border-orange-300">Gérer les utilisateurs</Link>
      </div>

      <h2 className="mt-10 mb-3 text-lg font-bold text-navy-900">Dernières tentatives</h2>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Utilisateur</th>
              <th className="px-4 py-3">Examen</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3 text-center">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {s.recentAttempts.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 whitespace-nowrap text-slate-500">{formatDateTime(a.finishedAt)}</td>
                <td className="px-4 py-3">{a.userName}</td>
                <td className="px-4 py-3"><span className="font-semibold text-blue-700">{a.examCode}</span> <span className="text-slate-500">{a.examTitle}</span></td>
                <td className="px-4 py-3">{a.mode === 'EXAM' ? 'Examen' : 'Entraînement'}</td>
                <td className={`px-4 py-3 text-center font-bold ${a.passed ? 'text-green-600' : 'text-red-600'}`}>{a.score} %</td>
              </tr>
            ))}
            {s.recentAttempts.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Aucune tentative pour le moment.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
