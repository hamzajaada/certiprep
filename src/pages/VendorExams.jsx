import { Link, useParams } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import Breadcrumb from '../components/ui/Breadcrumb'
import ExamTable from '../components/ui/ExamTable'
import { ApiErrorBox, Loader, LevelBadge, VendorMark } from '../components/ui/Misc'
import NotFound from './NotFound'

// Page inspirée de examcollection.com/microsoft_exams.html
export default function VendorExams() {
  const { vendorId } = useParams()
  const { data: vendor, loading, error } = useFetch(() => catalogService.getVendor(vendorId), [vendorId])

  if (loading) return <Loader />
  if (error && error.status !== 404) return <ApiErrorBox error={error} />
  if (!vendor) return <NotFound />

  const withQuestions = vendor.exams.filter((e) => e.questionCount > 0)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: 'Fournisseurs', to: '/vendors' }, { label: vendor.name }]} />

      <div className="mt-4 flex items-center gap-4">
        <VendorMark vendor={vendor} size="lg" />
        <div>
          <h1 className="text-3xl font-extrabold text-navy-900">Top certifications {vendor.name}</h1>
          <p className="text-slate-600">{vendor.description}</p>
        </div>
      </div>

      {/* Tuiles des certifications */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {vendor.certifications.map((c) => (
          <Link
            key={c.id}
            to={`/certifications/${c.id}`}
            className="card group flex flex-col justify-between gap-3 border-l-4 p-4 transition hover:shadow-md"
            style={{ borderLeftColor: vendor.color }}
          >
            <span className="font-semibold text-navy-900 group-hover:text-orange-600">{c.name}</span>
            <span className="flex items-center justify-between">
              <LevelBadge level={c.level} />
              <span className="text-xs text-slate-500">{c.examCodes.join(' + ')}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_280px]">
        <section>
          <h2 className="mb-1 text-xl font-bold text-navy-900">Examens d'entraînement {vendor.name}</h2>
          <p className="mb-4 text-sm text-slate-500">
            {vendor.exams.length} examens · {withQuestions.length} avec banque de questions disponible
          </p>
          <ExamTable exams={vendor.exams} groupBy />
        </section>

        <aside className="space-y-5">
          <div className="card p-5">
            <h3 className="font-bold text-navy-900">Deux modes d'entraînement</h3>
            <ul className="mt-3 space-y-3 text-sm text-slate-600">
              <li><strong className="text-slate-800">Entraînement :</strong> correction et explication après chaque question.</li>
              <li><strong className="text-slate-800">Examen :</strong> chronométré, questions mélangées, résultat à la fin.</li>
            </ul>
          </div>
          <div className="card p-5">
            <h3 className="font-bold text-navy-900">Les plus travaillés</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {withQuestions.slice(0, 5).map((e) => (
                <li key={e.code} className="flex justify-between">
                  <Link to={`/exams/${e.code}`} className="link">{e.code}</Link>
                  <span className="text-slate-500">{e.questionCount} Q</span>
                </li>
              ))}
              {withQuestions.length === 0 && <li className="text-slate-500">Aucun pour le moment.</li>}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
