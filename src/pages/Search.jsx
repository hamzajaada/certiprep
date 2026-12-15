import { Link, useSearchParams } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import Breadcrumb from '../components/ui/Breadcrumb'
import ExamTable from '../components/ui/ExamTable'
import SearchBar from '../components/ui/SearchBar'
import { ApiErrorBox, EmptyState, LevelBadge, Loader } from '../components/ui/Misc'
import { useTranslation } from 'react-i18next'

export default function Search() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const { data, loading, error } = useFetch(() => catalogService.search(q), [q])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumb items={[{ label: t('search.breadcrumb') }]} />
      <div className="mt-4 rounded-lg bg-navy-900 p-4">
        <SearchBar key={q} />
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ApiErrorBox error={error} />
      ) : (
        <>
          <h1 className="mt-8 text-2xl font-bold text-navy-900">
            {t('search.results', { n: data.exams.length + data.certifications.length, q })}
          </h1>

          {data.certifications.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-3 font-bold text-slate-700">{t('search.certifications')}</h2>
              <div className="flex flex-wrap gap-2">
                {data.certifications.map((c) => (
                  <Link key={c.id} to={`/certifications/${c.id}`} className="card flex items-center gap-2 px-4 py-2 hover:border-orange-300">
                    <span className="font-semibold text-navy-900">{c.name}</span>
                    <span className="text-xs text-slate-500">{c.vendor.name}</span>
                    <LevelBadge level={c.level} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="mt-6">
            {data.exams.length > 0 ? (
              <>
                <h2 className="mb-3 font-bold text-slate-700">{t('search.exams')}</h2>
                <ExamTable exams={data.exams} showVendor />
              </>
            ) : (
              data.certifications.length === 0 && (
                <EmptyState
                  title={t('search.noneTitle')}
                  text={t('search.noneText')}
                  action={<Link to="/vendors" className="btn-primary">{t('footer.allExams')}</Link>}
                />
              )
            )}
          </section>
        </>
      )}
    </div>
  )
}
