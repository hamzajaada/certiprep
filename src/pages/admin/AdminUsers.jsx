import { useEffect, useState } from 'react'
import { adminService } from '../../services/adminService'
import { useAuth } from '../../context/AuthContext'
import { formatDate, initials } from '../../utils/format'
import { roles } from '../../utils/labels'
import { Trans } from 'react-i18next'
import { Loader } from '../../components/ui/Misc'
import Modal from '../../components/ui/Modal'
import { useTranslation } from 'react-i18next'

export default function AdminUsers() {
  const { t } = useTranslation()
  const { user: me } = useAuth()
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [toDelete, setToDelete] = useState(null)

  const refresh = () => adminService.getUsers().then(setUsers).catch((e) => setError(e.message))
  useEffect(() => {
    refresh()
  }, [])

  const changeRole = async (u, role) => {
    try {
      await adminService.changeRole(u.id, role)
      refresh()
    } catch (e) {
      setError(e.message)
    }
  }

  const confirmDelete = async () => {
    try {
      await adminService.deleteUser(toDelete.id)
      setToDelete(null)
      refresh()
    } catch (e) {
      setToDelete(null)
      setError(e.message)
    }
  }

  const term = query.trim().toLowerCase()
  const visible = (users ?? []).filter((u) => !term || `${u.fullName} ${u.email}`.toLowerCase().includes(term))

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">{t('admin.nav.users')}</h1>
          <p className="text-sm text-slate-500">{t('adminUsers.intro')}</p>
        </div>
        <input type="search" placeholder={t('adminUsers.search')} value={query} onChange={(e) => setQuery(e.target.value)} className="input w-64" />
      </div>

      {error && (
        <p className="mt-4 flex justify-between rounded-md bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error} <button onClick={() => setError('')} className="font-bold">×</button>
        </p>
      )}

      <div className="card mt-6 overflow-x-auto">
        {users === null ? (
          <Loader />
        ) : (
          <table className="w-full text-start text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">{t('adminUsers.user')}</th>
                <th className="px-4 py-3">{t('adminUsers.registered')}</th>
                <th className="px-4 py-3">{t('adminUsers.role')}</th>
                <th className="px-4 py-3 text-end">{t('crud.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className={`grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-white ${u.role === 'ADMIN' ? 'bg-navy-800' : 'bg-orange-500'}`}>{initials(u.fullName)}</span>
                      <div>
                        <p className="font-semibold text-navy-900">{u.fullName} {u.id === me.id && <span className="text-xs font-normal text-slate-400">{t('adminUsers.you')}</span>}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <select value={u.role} disabled={u.id === me.id} onChange={(e) => changeRole(u, e.target.value)} className="input w-40 py-1 disabled:bg-slate-100" aria-label={t('adminUsers.roleOf', { name: u.fullName })}>
                      {roles.map((r) => <option key={r} value={r}>{t(`roles.${r}`)}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-end">
                    {u.id !== me.id && (
                      <button onClick={() => setToDelete(u)} className="text-xs font-medium text-red-600 hover:underline">{t('crud.delete')}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={!!toDelete}
        title={t('adminUsers.deleteTitle')}
        onClose={() => setToDelete(null)}
        actions={
          <>
            <button className="btn-outline" onClick={() => setToDelete(null)}>{t('crud.cancel')}</button>
            <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={confirmDelete}>{t('crud.delete')}</button>
          </>
        }
      >
        <Trans i18nKey="adminUsers.deleteText" values={{ name: toDelete?.fullName ?? '' }} components={{ 1: <strong /> }} />
      </Modal>
    </div>
  )
}
