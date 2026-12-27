import { Link } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import SearchBar from '../components/ui/SearchBar'
import ExamTable from '../components/ui/ExamTable'
import { ApiErrorBox, Loader, VendorMark } from '../components/ui/Misc'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'

const steps = ['1', '2', '3']

export default function Home() {
  const { t } = useTranslation()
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
            {t('home.badge')}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            {t('home.titleStart')} <span className="text-orange-400">{t('home.titleHighlight')}</span> {t('home.titleEnd')}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-300">
            {t('home.subtitle')}
          </p>
          <div className="mx-auto mt-8 max-w-2xl shadow-xl">
            <SearchBar />
          </div>
          {stats.data && (
            <dl className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                [t('home.stats.vendors'), stats.data.vendors],
                [t('home.stats.certifications'), stats.data.certifications],
                [t('home.stats.exams'), stats.data.exams],
                [t('home.stats.questions'), stats.data.questions],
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
          <h2 className="text-2xl font-bold text-navy-900">{t('home.byVendor')}</h2>
          <Link to="/vendors" className="link text-sm">{t('home.allVendors')}</Link>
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
                  <p className="font-bold text-navy-900 group-hover:text-orange-600">{t('home.vendorExams', { name: v.name })}</p>
                  <p className="text-sm text-slate-500">{t('home.vendorCounts', { certs: v.certificationCount, exams: v.examCount })}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Examens populaires */}
      <section className="mx-auto max-w-7xl px-4">
        <h2 className="mb-6 text-2xl font-bold text-navy-900">{t('home.popular')}</h2>
        {popular.loading ? <Loader /> : <ExamTable exams={popular.data ?? []} showVendor />}
      </section>

      {/* Comment ça marche */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="mb-6 text-2xl font-bold text-navy-900">{t('home.how')}</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s} className="card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-orange-100 font-extrabold text-orange-600">{s}</span>
              <h3 className="mt-4 font-bold text-navy-900">{t(`home.steps.${s}.title`)}</h3>
              <p className="mt-1 text-sm text-slate-600">{t(`home.steps.${s}.text`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Appel à l'action */}
      {!user && (
        <section className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col items-center justify-between gap-4 rounded-xl bg-orange-500 px-8 py-8 text-white sm:flex-row">
            <div>
              <h2 className="text-xl font-bold">{t('home.ctaTitle')}</h2>
              <p className="text-orange-50">{t('home.ctaText')}</p>
            </div>
            <Link to="/register" className="btn bg-white text-orange-600 hover:bg-orange-50">{t('home.ctaButton')}</Link>
          </div>
        </section>
      )}
    </>
  )
}
