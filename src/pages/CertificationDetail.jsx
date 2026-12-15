import { useParams } from 'react-router-dom'
import { catalogService } from '../services/catalogService'
import { useFetch } from '../utils/useFetch'
import Breadcrumb from '../components/ui/Breadcrumb'
import ExamTable from '../components/ui/ExamTable'
import { ApiErrorBox, Loader, LevelBadge, VendorMark } from '../components/ui/Misc'
import NotFound from './NotFound'
import { useTranslation } from 'react-i18next'

export default function CertificationDetail() {
  const { t } = useTranslation()
  const { certId } = useParams()
  const { data: cert, loading, error } = useFetch(() => catalogService.getCertification(certId), [certId])

  if (loading) return <Loader />
  if (error && error.status !== 404) return <ApiErrorBox error={error} />
  if (!cert) return <NotFound />

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumb items={[{ label: cert.vendor.name, to: `/vendors/${cert.vendor.id}` }, { label: cert.name }]} />

      <div className="card mt-4 flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <VendorMark vendor={cert.vendor} size="lg" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-navy-900">{cert.name}</h1>
            <LevelBadge level={cert.level} />
          </div>
          <p className="mt-1 text-slate-600">{cert.description}</p>
        </div>
      </div>

      <h2 className="mt-8 mb-1 text-xl font-bold text-navy-900">{t('cert.required')}</h2>
      <p className="mb-4 text-sm text-slate-500">
        {t('cert.requiredCount', { n: cert.exams.length })}
      </p>
      <ExamTable exams={cert.exams} />
    </div>
  )
}
