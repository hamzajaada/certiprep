import { Link } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import SearchBar from '../components/ui/SearchBar'
import ExamTable from '../components/ui/ExamTable'
import { ApiErrorBox, Loader, VendorMark } from '../components/ui/Misc'
import { useAuth } from '../context/AuthContext'

const steps = [
  { n: '1', title: 'Choisissez un examen', text: 'Parcourez le catalogue par fournisseur ou recherchez directement un code comme AZ-900.' },
  { n: '2', title: "Entraînez-vous", text: 'Mode Entraînement avec correction immédiate, ou mode Examen chronométré comme le jour J.' },
  { n: '3', title: 'Suivez vos progrès', text: 'Score détaillé, explication de chaque réponse et historique dans votre tableau de bord.' },
]

export default function Home() {
  const { user } = useAuth()
  const stats = useFetch(() => catalogService.getStats())
  const vendors = useFetch(() => catalogService.getVendors())
  const popular = useFetch(() => catalogService.getPopularExams())

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-4 py-16 text-center sm:py-20">
          <p className="mb-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-orange-300 uppercase">
            Examens d'entraînement gratuits
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Réussissez vos <span className="text-orange-400">certifications IT</span> du premier coup
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-300">
            Questions corrigées et expliquées pour Microsoft Azure, AWS, Cisco, CompTIA, Google Cloud et Oracle.
          </p>
          <div className="mx-auto mt-8 max-w-2xl shadow-xl">
            <SearchBar />
          </div>
          {stats.data && (
            <dl className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                ['Fournisseurs', stats.data.vendors],
                ['Certifications', stats.data.certifications],
                ['Examens', stats.data.exams],
                ['Questions', stats.data.questions],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-white/5 px-4 py-3 ring-1 ring-white/10">
                  <dt className="text-xs text-slate-400 uppercase">{label}</dt>
                  <dd className="text-2xl font-extrabold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* Fournisseurs */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-navy-900">Examens par fournisseur</h2>
          <Link to="/vendors" className="link text-sm">Voir tous les fournisseurs »</Link>
        </div>
        {vendors.loading ? (
          <Loader />
        ) : vendors.error ? (
          <ApiErrorBox error={vendors.error} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.data.map((v) => (
              <Link key={v.id} to={`/vendors/${v.id}`} className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md">
                <VendorMark vendor={v} />
                <div>
                  <p className="font-bold text-navy-900 group-hover:text-orange-600">Examens {v.name}</p>
                  <p className="text-sm text-slate-500">{v.certificationCount} certifications · {v.examCount} examens</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Examens populaires */}
      <section className="mx-auto max-w-7xl px-4">
        <h2 className="mb-6 text-2xl font-bold text-navy-900">Examens les plus populaires</h2>
        {popular.loading ? <Loader /> : <ExamTable exams={popular.data ?? []} showVendor />}
      </section>

      {/* Comment ça marche */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="mb-6 text-2xl font-bold text-navy-900">Comment ça marche ?</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-orange-100 font-extrabold text-orange-600">{s.n}</span>
              <h3 className="mt-4 font-bold text-navy-900">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Appel à l'action */}
      {!user && (
        <section className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col items-center justify-between gap-4 rounded-xl bg-orange-500 px-8 py-8 text-white sm:flex-row">
            <div>
              <h2 className="text-xl font-bold">Créez votre compte gratuit</h2>
              <p className="text-orange-50">Enregistrez vos résultats, vos favoris et suivez votre progression.</p>
            </div>
            <Link to="/register" className="btn bg-white text-orange-600 hover:bg-orange-50">Commencer maintenant</Link>
          </div>
        </section>
      )}
    </>
  )
}
