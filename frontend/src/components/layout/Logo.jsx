import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Logo({ light = true }) {
  const { t } = useTranslation()
  return (
    <Link to="/" className="flex items-center gap-2" aria-label={t('common.homeLink')}>
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-orange-500 text-white shadow">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7" />
        </svg>
      </span>
      <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>
        Certi<span className="text-orange-500">Prep</span>
      </span>
    </Link>
  )
}
