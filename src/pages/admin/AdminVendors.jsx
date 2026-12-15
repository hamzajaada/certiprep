import CrudPage from '../../components/admin/CrudPage'
import { VendorMark } from '../../components/ui/Misc'
import { adminService } from '../../services/adminService'
import { catalogService, clearCatalogCache } from '../../services/catalogService'

export default function AdminVendors() {
  return (
    <CrudPage
      title="Fournisseurs"
      subtitle="Microsoft, AWS, Cisco… Un fournisseur ne peut être supprimé que s'il n'a plus d'examens ni de certifications."
      load={() => {
        clearCatalogCache()
        return catalogService.getVendors()
      }}
      extraLoad={clearCatalogCache}
      idOf={(v) => v.id}
      searchText={(v) => `${v.id} ${v.name}`}
      columns={[
        { label: 'Fournisseur', render: (v) => <div className="flex items-center gap-3"><VendorMark vendor={v} size="sm" /><div><p className="font-semibold text-navy-900">{v.name}</p><p className="text-xs text-slate-500">{v.id}</p></div></div> },
        { label: 'Certifications', render: (v) => v.certificationCount },
        { label: 'Examens', render: (v) => v.examCount },
        { label: 'Description', render: (v) => <span className="line-clamp-2 text-slate-600">{v.description}</span> },
      ]}
      emptyForm={{ id: '', name: '', short: '', color: '#1D4ED8', description: '' }}
      toForm={(v) => ({ id: v.id, name: v.name, short: v.short ?? '', color: v.color ?? '', description: v.description ?? '' })}
      toPayload={(f) => ({ ...f, id: f.id.trim().toLowerCase() })}
      fields={[
        { name: 'id', label: 'Identifiant (URL)', required: true, lockedOnEdit: true, help: 'ex. microsoft — minuscules et tirets' },
        { name: 'name', label: 'Nom', required: true },
        { name: 'short', label: 'Sigle', help: 'ex. MS, AWS (3 lettres max conseillé)' },
        { name: 'color', label: 'Couleur', type: 'color' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
      create={adminService.createVendor}
      update={adminService.updateVendor}
      remove={adminService.deleteVendor}
    />
  )
}
