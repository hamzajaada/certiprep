import CrudPage from '../../components/admin/CrudPage'
import { LevelBadge } from '../../components/ui/Misc'
import { adminService } from '../../services/adminService'
import { catalogService } from '../../services/catalogService'
import { useFetch } from '../../utils/useFetch'
import { levelLabels, levels } from '../../utils/labels'

export default function AdminCertifications() {
  const vendors = useFetch(() => catalogService.getVendors()).data ?? []
  const exams = useFetch(() => catalogService.getExams()).data ?? []

  return (
    <CrudPage
      title="Certifications"
      subtitle="Chaque certification est liée à un fournisseur et à un ou plusieurs examens requis."
      load={catalogService.getCertifications}
      idOf={(c) => c.id}
      searchText={(c) => `${c.id} ${c.name} ${c.vendor?.name ?? ''} ${c.examCodes.join(' ')}`}
      columns={[
        { label: 'Certification', render: (c) => <div><p className="font-semibold text-navy-900">{c.name}</p><p className="text-xs text-slate-500">{c.id}</p></div> },
        { label: 'Fournisseur', render: (c) => c.vendor?.name },
        { label: 'Niveau', render: (c) => <LevelBadge level={c.level} /> },
        { label: 'Examens requis', render: (c) => <span className="font-mono text-xs">{c.examCodes.join(', ') || '—'}</span> },
      ]}
      emptyForm={{ id: '', vendorId: '', name: '', level: 'FUNDAMENTALS', description: '', examCodes: [] }}
      toForm={(c) => ({ id: c.id, vendorId: c.vendorId, name: c.name, level: c.level, description: c.description ?? '', examCodes: c.examCodes })}
      toPayload={(f) => ({ ...f, id: f.id.trim().toLowerCase() })}
      fields={[
        { name: 'id', label: 'Identifiant (URL)', required: true, lockedOnEdit: true, help: 'ex. azure-fundamentals' },
        { name: 'name', label: 'Nom', required: true },
        { name: 'vendorId', label: 'Fournisseur', type: 'select', required: true, options: vendors.map((v) => ({ value: v.id, label: v.name })) },
        { name: 'level', label: 'Niveau', type: 'select', required: true, options: levels.map((l) => ({ value: l, label: levelLabels[l] })) },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'examCodes', label: 'Examens requis', type: 'multiselect', options: exams.map((e) => ({ value: e.code, label: e.code })) },
      ]}
      create={adminService.createCertification}
      update={adminService.updateCertification}
      remove={adminService.deleteCertification}
    />
  )
}
