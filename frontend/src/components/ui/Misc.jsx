import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTranslation } from 'react-i18next'

export function Loader({ label }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-slate-500" role="status">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-orange-500" />
      {label ?? t('common.loading')}
    </div>
  )
}

export function ApiErrorBox({ error }) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="card border-red-200 px-6 py-10 text-center">
        <p className="text-lg font-semibold text-red-700">{t('common.loadError')}</p>
        <p className="mt-1 text-sm text-slate-600">{error?.message ?? t('common.unknownError')}</p>
        <button onClick={() => window.location.reload()} className="btn-outline mt-5">{t('common.retry')}</button>
      </div>
    </div>
  )
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="card px-6 py-12 text-center">
      <p className="text-lg font-semibold text-slate-800">{title}</p>
      {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

const levelStyles = {
  FUNDAMENTALS: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  ASSOCIATE: 'bg-blue-50 text-blue-700 ring-blue-200',
  PROFESSIONAL: 'bg-violet-50 text-violet-700 ring-violet-200',
  EXPERT: 'bg-amber-50 text-amber-800 ring-amber-200',
}

export function LevelBadge({ level }) {
  const { t } = useTranslation()
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${levelStyles[level]}`}>
      {t(`levels.${level}`)}
    </span>
  )
}

export function VendorMark({ vendor, size = 'md' }) {
  const s = size === 'lg' ? 'h-14 w-14 text-lg' : size === 'sm' ? 'h-8 w-8 text-xs' : 'h-11 w-11 text-sm'
  return (
    <span className={`grid shrink-0 place-items-center rounded-lg font-extrabold text-white ${s}`} style={{ backgroundColor: vendor.color }}>
      {vendor.short}
    </span>
  )
}

export function StatCard({ label, value, hint, accent = 'text-navy-900' }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${accent}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

export function FavoriteButton({ code, className = '' }) {
  const { t } = useTranslation()
  const { user, favorites, toggleFavorite } = useAuth()
  if (!user) {
    return (
      <Link to="/login" className={`btn-outline ${className}`} title={t('favorites.loginToAdd')}>
        {t('favorites.short')}
      </Link>
    )
  }
  const active = favorites.includes(code)
  return (
    <button
      onClick={() => toggleFavorite(code)}
      aria-pressed={active}
      className={`btn ${active ? 'border border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100' : 'btn-outline'} ${className}`}
    >
      {active ? t('favorites.inList') : t('favorites.add')}
    </button>
  )
}

export function ScoreRing({ score, passed, size = 140 }) {
  const { t } = useTranslation()
  const r = 52
  const c = 2 * Math.PI * r
  const color = passed ? '#16a34a' : '#dc2626'
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={t('result.scoreAria', { score })}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
      <circle
        cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (score / 100) * c} transform="rotate(-90 60 60)"
      />
      <text x="60" y="66" textAnchor="middle" fontSize="26" fontWeight="800" fill="#0f1b33">{score}%</text>
    </svg>
  )
}
