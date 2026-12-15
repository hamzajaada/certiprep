import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function NotFound() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-7xl font-extrabold text-orange-500">404</p>
      <h1 className="mt-4 text-2xl font-bold text-navy-900">{t('notFound.title')}</h1>
      <p className="mt-2 text-slate-600">{t('notFound.text')}</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className="btn-primary">{t('nav.home')}</Link>
        <Link to="/vendors" className="btn-outline">{t('footer.allExams')}</Link>
      </div>
    </div>
  )
}
