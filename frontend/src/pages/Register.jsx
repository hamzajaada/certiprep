import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AuthShell } from './Login'
import { useTranslation } from 'react-i18next'

export default function Register() {
  const { t } = useTranslation()
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/dashboard'
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={from} replace />

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError(t('auth.passwordMismatch'))
    setLoading(true)
    try {
      await register(form)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
        <div>
          <label htmlFor="fullName" className="label">{t('auth.fullName')}</label>
          <input id="fullName" name="fullName" autoComplete="name" className="input" value={form.fullName} onChange={onChange} />
        </div>
        <div>
          <label htmlFor="email" className="label">{t('auth.email')}</label>
          <input id="email" name="email" type="email" autoComplete="email" className="input" value={form.email} onChange={onChange} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="label">{t('auth.password')}</label>
            <input id="password" name="password" type="password" autoComplete="new-password" className="input" value={form.password} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="confirm" className="label">{t('auth.confirm')}</label>
            <input id="confirm" name="confirm" type="password" autoComplete="new-password" className="input" value={form.confirm} onChange={onChange} />
          </div>
        </div>
        <p className="text-xs text-slate-500">{t('auth.minChars')}</p>
        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
          {loading ? t('auth.creating') : t('auth.registerButton')}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">
        {t('auth.hasAccount')} <Link to="/login" state={location.state} className="link">{t('auth.loginLink')}</Link>
      </p>
    </AuthShell>
  )
}
