import { Link } from 'react-router-dom'
import CrudPage from '../../components/admin/CrudPage'
import { adminService } from '../../services/adminService'
import { catalogService, clearCatalogCache } from '../../services/catalogService'
import { useFetch } from '../../utils/useFetch'
import { formatDate } from '../../utils/format'

export default function AdminExams() {
  const vendors = useFetch(() => catalogService.getVendors()).data ?? []

  return (
    <CrudPage
      title="Examens"
      subtitle="Supprimer un examen supprime aussi ses questions et les tentatives associées."
      load={catalogService.getExams}
      extraLoad={clearCatalogCache}
      idOf={(e) => e.code}
      searchText={(e) => `${e.code} ${e.title} ${e.family} ${e.vendor?.name ?? ''}`}
      columns={[
        { label: 'Code', render: (e) => <Link to={`/exams/${e.code}`} className="font-bold whitespace-nowrap text-blue-700 hover:underline">{e.code}</Link> },
        { label: 'Titre', render: (e) => <div><p className="text-slate-800">{e.title}</p><p className="text-xs text-slate-500">{e.vendor?.name} · {e.family}{e.popular ? ' · ★ populaire' : ''}</p></div> },
        { label: 'Questions', render: (e) => <Link to={`/admin/questions?exam=${e.code}`} className={`font-semibold ${e.questionCount ? 'text-slate-700' : 'text-orange-600'} hover:underline`}>{e.questionCount}</Link> },
        { label: 'Durée / réussite', render: (e) => `${e.durationMinutes} min · ${e.passingScore} %` },
        { label: 'Mis à jour', render: (e) => <span className="whitespace-nowrap text-slate-500">{formatDate(e.updatedAt)}</span> },
      ]}
      emptyForm={{ code: '', vendorId: '', title: '', family: '', durationMinutes: 90, passingScore: 70, updatedAt: '', popular: false }}
      toForm={(e) => ({ code: e.code, vendorId: e.vendorId, title: e.title, family: e.family ?? '', durationMinutes: e.durationMinutes, passingScore: e.passingScore, updatedAt: e.updatedAt ?? '', popular: e.popular })}
      toPayload={(f) => ({
        ...f,
        code: f.code.trim().toUpperCase(),
        durationMinutes: Number(f.durationMinutes),
        passingScore: Number(f.passingScore),
        updatedAt: f.updatedAt || null,
      })}
      fields={[
        { name: 'code', label: 'Code', required: true, lockedOnEdit: true, help: 'ex. AZ-900' },
        { name: 'vendorId', label: 'Fournisseur', type: 'select', required: true, options: vendors.map((v) => ({ value: v.id, label: v.name })) },
        { name: 'title', label: 'Titre', required: true, wide: true },
        { name: 'family', label: 'Famille', help: 'Regroupement dans le tableau : Azure, Associate…' },
        { name: 'updatedAt', label: 'Mis à jour le', type: 'date', help: "Vide = aujourd'hui" },
        { name: 'durationMinutes', label: 'Durée officielle (min)', type: 'number', required: true },
        { name: 'passingScore', label: 'Score de réussite (%)', type: 'number', required: true },
        { name: 'popular', label: 'Afficher dans les examens populaires', type: 'checkbox' },
      ]}
      create={adminService.createExam}
      update={adminService.updateExam}
      remove={adminService.deleteExam}
    />
  )
}
