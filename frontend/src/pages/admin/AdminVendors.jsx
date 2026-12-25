import CrudPage from '../../components/admin/CrudPage'
import { VendorMark } from '../../components/ui/Misc'
import { adminService } from '../../services/adminService'
import { catalogService, clearCatalogCache } from '../../services/catalogService'
import { useTranslation } from 'react-i18next'

export default function AdminVendors() {
  const { t } = useTranslation()
  return (
    <CrudPage
      title={t('forms.fournisseurs')}
      subtitle={t('forms.microsoft_aws_cisco_fournisseur')}
      load={() => {
        clearCatalogCache()
        return catalogService.getVendors()
      }}
      extraLoad={clearCatalogCache}
      idOf={(v) => v.id}
      searchText={(v) => `${v.id} ${v.name}`}
      columns={[
        { label: t('forms.fournisseur'), render: (v) => <div className="flex items-center gap-3"><VendorMark vendor={v} size="sm" /><div><p className="font-semibold text-navy-900">{v.name}</p><p className="text-xs text-slate-500">{v.id}</p></div></div> },
        { label: t('forms.certifications'), render: (v) => v.certificationCount },
        { label: t('forms.examens'), render: (v) => v.examCount },
        { label: t('forms.description'), render: (v) => <span className="line-clamp-2 text-slate-600">{v.description}</span> },
      ]}
      emptyForm={{ id: '', name: '', short: '', color: '#1D4ED8', description: '' }}
      toForm={(v) => ({ id: v.id, name: v.name, short: v.short ?? '', color: v.color ?? '', description: v.description ?? '' })}
      toPayload={(f) => ({ ...f, id: f.id.trim().toLowerCase() })}
      fields={[
        { name: 'id', label: t('forms.identifiant_url'), required: true, lockedOnEdit: true, help: t('forms.microsoft_minuscules_tirets') },
        { name: 'name', label: t('forms.nom'), required: true },
        { name: 'short', label: t('forms.sigle'), help: t('forms.ms_aws_3_lettres') },
        { name: 'color', label: t('forms.couleur'), type: 'color' },
        { name: 'description', label: t('forms.description'), type: 'textarea' },
      ]}
      create={adminService.createVendor}
      update={adminService.updateVendor}
      remove={adminService.deleteVendor}
    />
  )
}
