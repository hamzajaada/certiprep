import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

// items : [{ label, to? }]
export default function Breadcrumb({ items }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('breadcrumb.label')} className="text-sm text-slate-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li><Link to="/" className="link">{t('nav.home')}</Link></li>
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <span aria-hidden="true">›</span>
            {item.to ? <Link to={item.to} className="link">{item.label}</Link> : <span className="text-slate-700">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
