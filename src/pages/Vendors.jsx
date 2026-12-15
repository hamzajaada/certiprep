import { Link } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import Breadcrumb from '../components/ui/Breadcrumb'
import { ApiErrorBox, Loader, VendorMark } from '../components/ui/Misc'
import { useTranslation } from 'react-i18next'

export default function Vendors() {
  const { t } = useTranslation()
  const { data, loading, error } = useFetch(() => catalogService.getVendors())

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: t('vendors.all') }]} />
      <h1 className="mt-4 text-3xl font-extrabold text-navy-900">{t('vendors.all')}</h1>
      <p className="mt-2 max-w-2xl text-slate-600">{t('vendors.intro')}</p>

      {loading ? (
        <Loader />
      ) : error ? (
        <ApiErrorBox error={error} />
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((v) => (
            <Link key={v.id} to={`/vendors/${v.id}`} className="card group flex flex-col p-6 transition hover:border-orange-300 hover:shadow-md">
              <div className="flex items-center gap-4">
                <VendorMark vendor={v} size="lg" />
                <h2 className="text-lg font-bold text-navy-900 group-hover:text-orange-600">{v.name}</h2>
              </div>
              <p className="mt-4 flex-1 text-sm text-slate-600">{v.description}</p>
              <div className="mt-5 flex gap-6 border-t border-slate-100 pt-4 text-sm">
                <span><strong className="text-navy-900">{v.certificationCount}</strong> {t('vendors.certCount')}</span>
                <span><strong className="text-navy-900">{v.examCount}</strong> {t('vendors.examCount')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
