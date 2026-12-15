import { useEffect, useState } from 'react'
import { adminService } from '../../services/adminService'
import { useAuth } from '../../context/AuthContext'
import { formatDate, initials } from '../../utils/format'
import { roleLabels } from '../../utils/labels'
import { Loader } from '../../components/ui/Misc'
import Modal from '../../components/ui/Modal'

export default function AdminUsers() {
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

  const t = query.trim().toLowerCase()
  const visible = (users ?? []).filter((u) => !t || `${u.fullName} ${u.email}`.toLowerCase().includes(t))

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Utilisateurs</h1>
          <p className="text-sm text-slate-500">Changer un rôle ou supprimer un compte (ses tentatives sont supprimées avec lui).</p>
        </div>
        <input type="search" placeholder="Nom ou email…" value={query} onChange={(e) => setQuery(e.target.value)} className="input w-64" />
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
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Utilisateur</th>
                <th className="px-4 py-3">Inscrit le</th>
                <th className="px-4 py-3">Rôle</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className={`grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-white ${u.role === 'ADMIN' ? 'bg-navy-800' : 'bg-orange-500'}`}>{initials(u.fullName)}</span>
                      <div>
                        <p className="font-semibold text-navy-900">{u.fullName} {u.id === me.id && <span className="text-xs font-normal text-slate-400">(vous)</span>}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <select value={u.role} disabled={u.id === me.id} onChange={(e) => changeRole(u, e.target.value)} className="input w-40 py-1 disabled:bg-slate-100" aria-label={`Rôle de ${u.fullName}`}>
                      {Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== me.id && (
                      <button onClick={() => setToDelete(u)} className="text-xs font-medium text-red-600 hover:underline">Supprimer</button>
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
        title="Supprimer ce compte ?"
        onClose={() => setToDelete(null)}
        actions={
          <>
            <button className="btn-outline" onClick={() => setToDelete(null)}>Annuler</button>
            <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={confirmDelete}>Supprimer</button>
          </>
        }
      >
        Le compte de <strong>{toDelete?.fullName}</strong> et toutes ses tentatives seront supprimés définitivement.
      </Modal>
    </div>
  )
}
