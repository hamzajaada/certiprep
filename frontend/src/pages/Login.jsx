import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'

export default function Login() {
  const { t } = useTranslation()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/dashboard'
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={from} replace />

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title={t('auth.loginTitle')} subtitle={t('auth.loginSubtitle')}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
        <div>
          <label htmlFor="email" className="label">{t('auth.email')}</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" value={form.email} onChange={onChange} />
        </div>
        <div>
          <label htmlFor="password" className="label">{t('auth.password')}</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className="input" value={form.password} onChange={onChange} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
          {loading ? t('auth.loggingIn') : t('auth.loginButton')}
        </button>
      </form>
      <div className="mt-5 space-y-1 rounded-md bg-blue-50 px-3 py-2 text-xs text-blue-800">
        <p>
          {t('auth.demoUser')} <strong>demo@certiprep.ma</strong> / <strong>demo123</strong>
          <button type="button" onClick={() => setForm({ email: 'demo@certiprep.ma', password: 'demo123' })} className="ms-2 font-semibold underline">{t('auth.fill')}</button>
        </p>
        <p>
          {t('auth.demoAdmin')} <strong>admin@certiprep.ma</strong> / <strong>admin123</strong>
          <button type="button" onClick={() => setForm({ email: 'admin@certiprep.ma', password: 'admin123' })} className="ms-2 font-semibold underline">{t('auth.fill')}</button>
        </p>
      </div>
      <p className="mt-5 text-center text-sm text-slate-600">
        {t('auth.noAccount')} <Link to="/register" state={location.state} className="link">{t('auth.registerLink')}</Link>
      </p>
    </AuthShell>
  )
}

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">{subtitle}</p>
        {children}
      </div>
    </div>
  )
}
