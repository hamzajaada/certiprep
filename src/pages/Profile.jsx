import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { formatDate, initials } from '../utils/format'
import Breadcrumb from '../components/ui/Breadcrumb'

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({ fullName: user.fullName, email: user.email, currentPassword: '', newPassword: '' })
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    setLoading(true)
    try {
      await updateProfile(form)
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }))
      setMessage({ type: 'ok', text: 'Profil mis à jour.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumb items={[{ label: 'Mon profil' }]} />

      <div className="card mt-4 flex items-center gap-4 p-6">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-orange-500 text-2xl font-bold text-white">{initials(user.fullName)}</span>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">{user.fullName}</h1>
          <p className="text-sm text-slate-500">{user.email} · membre depuis le {formatDate(user.createdAt)}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="card mt-6 space-y-6 p-6" noValidate>
        {message && (
          <p role="alert" className={`rounded-md px-3 py-2 text-sm ${message.type === 'ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {message.text}
          </p>
        )}
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 font-bold text-navy-900">Informations personnelles</legend>
          <div>
            <label htmlFor="fullName" className="label">Nom complet</label>
            <input id="fullName" name="fullName" className="input" value={form.fullName} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" name="email" type="email" className="input" value={form.email} onChange={onChange} />
          </div>
        </fieldset>
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-1 font-bold text-navy-900">Changer le mot de passe</legend>
          <p className="text-xs text-slate-500 sm:col-span-2">Laissez vide pour conserver le mot de passe actuel.</p>
          <div>
            <label htmlFor="currentPassword" className="label">Mot de passe actuel</label>
            <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" className="input" value={form.currentPassword} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="newPassword" className="label">Nouveau mot de passe</label>
            <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" className="input" value={form.newPassword} onChange={onChange} />
          </div>
        </fieldset>
        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
        </div>
      </form>
    </div>
  )
}
