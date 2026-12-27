import CrudPage from '../../components/admin/CrudPage'
import { LevelBadge } from '../../components/ui/Misc'
import { adminService } from '../../services/adminService'
import { catalogService } from '../../services/catalogService'
import { useFetch } from '../../utils/useFetch'
import { levels } from '../../utils/labels'
import { useTranslation } from 'react-i18next'

export default function AdminCertifications() {
  const { t } = useTranslation()
  const vendors = useFetch(() => catalogService.getVendors()).data ?? []
  const exams = useFetch(() => catalogService.getExams()).data ?? []

  return (
    <CrudPage
      title={t('forms.certifications')}
      subtitle={t('forms.chaque_certification_liee_fournisseur')}
      load={catalogService.getCertifications}
      idOf={(c) => c.id}
      searchText={(c) => `${c.id} ${c.name} ${c.vendor?.name ?? ''} ${c.examCodes.join(' ')}`}
      columns={[
        { label: t('forms.certification'), render: (c) => <div><p className="font-semibold text-navy-900">{c.name}</p><p className="text-xs text-slate-500">{c.id}</p></div> },
        { label: t('forms.fournisseur'), render: (c) => c.vendor?.name },
        { label: t('forms.niveau'), render: (c) => <LevelBadge level={c.level} /> },
        { label: t('forms.examens_requis'), render: (c) => <span className="font-mono text-xs">{c.examCodes.join(', ') || '—'}</span> },
      ]}
      emptyForm={{ id: '', vendorId: '', name: '', level: 'FUNDAMENTALS', description: '', examCodes: [] }}
      toForm={(c) => ({ id: c.id, vendorId: c.vendorId, name: c.name, level: c.level, description: c.description ?? '', examCodes: c.examCodes })}
      toPayload={(f) => ({ ...f, id: f.id.trim().toLowerCase() })}
      fields={[
        { name: 'id', label: t('forms.identifiant_url'), required: true, lockedOnEdit: true, help: t('forms.azure_fundamentals') },
        { name: 'name', label: t('forms.nom'), required: true },
        { name: 'vendorId', label: t('forms.fournisseur'), type: 'select', required: true, options: vendors.map((v) => ({ value: v.id, label: v.name })) },
        { name: 'level', label: t('forms.niveau'), type: 'select', required: true, options: levels.map((l) => ({ value: l, label: t(`levels.${l}`) })) },
        { name: 'description', label: t('forms.description'), type: 'textarea' },
        { name: 'examCodes', label: t('forms.examens_requis'), type: 'multiselect', options: exams.map((e) => ({ value: e.code, label: e.code })) },
      ]}
      create={adminService.createCertification}
      update={adminService.updateCertification}
      remove={adminService.deleteCertification}
    />
  )
}
