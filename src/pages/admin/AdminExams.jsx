import { Link } from 'react-router-dom'
import CrudPage from '../../components/admin/CrudPage'
import { adminService } from '../../services/adminService'
import { catalogService, clearCatalogCache } from '../../services/catalogService'
import { useFetch } from '../../utils/useFetch'
import { formatDate } from '../../utils/format'
import { useTranslation } from 'react-i18next'

export default function AdminExams() {
  const { t } = useTranslation()
  const vendors = useFetch(() => catalogService.getVendors()).data ?? []

  return (
    <CrudPage
      title={t('forms.examens')}
      subtitle={t('forms.supprimer_examen_supprime_aussi')}
      load={catalogService.getExams}
      extraLoad={clearCatalogCache}
      idOf={(e) => e.code}
      searchText={(e) => `${e.code} ${e.title} ${e.family} ${e.vendor?.name ?? ''}`}
      columns={[
        { label: t('forms.code'), render: (e) => <Link to={`/exams/${e.code}`} className="font-bold whitespace-nowrap text-blue-700 hover:underline">{e.code}</Link> },
        { label: t('forms.titre'), render: (e) => <div><p className="text-slate-800">{e.title}</p><p className="text-xs text-slate-500">{e.vendor?.name} · {e.family}{e.popular ? t('forms.popularTag') : ''}</p></div> },
        { label: t('forms.questions'), render: (e) => <Link to={`/admin/questions?exam=${e.code}`} className={`font-semibold ${e.questionCount ? 'text-slate-700' : 'text-orange-600'} hover:underline`}>{e.questionCount}</Link> },
        { label: t('forms.duree_reussite'), render: (e) => `${t('common.minutes', { n: e.durationMinutes })} · ${e.passingScore} %` },
        { label: t('forms.mis_jour'), render: (e) => <span className="whitespace-nowrap text-slate-500">{formatDate(e.updatedAt)}</span> },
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
        { name: 'code', label: t('forms.code'), required: true, lockedOnEdit: true, help: t('forms.az_900') },
        { name: 'vendorId', label: t('forms.fournisseur'), type: 'select', required: true, options: vendors.map((v) => ({ value: v.id, label: v.name })) },
        { name: 'title', label: t('forms.titre'), required: true, wide: true },
        { name: 'family', label: t('forms.famille'), help: t('forms.regroupement_tableau_azure_associate') },
        { name: 'updatedAt', label: t('forms.mis_jour2'), type: 'date', help: t('forms.vide_aujourd_hui') },
        { name: 'durationMinutes', label: t('forms.duree_officielle_min'), type: 'number', required: true },
        { name: 'passingScore', label: t('forms.score_reussite'), type: 'number', required: true },
        { name: 'popular', label: t('forms.afficher_les_examens_populaires'), type: 'checkbox' },
      ]}
      create={adminService.createExam}
      update={adminService.updateExam}
      remove={adminService.deleteExam}
    />
  )
}
