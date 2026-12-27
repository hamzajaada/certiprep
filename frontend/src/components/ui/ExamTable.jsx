import { Link } from 'react-router-dom'
import { formatDate } from '../../utils/format'
import { useTranslation } from 'react-i18next'

// Tableau « Examen / Titre » façon ExamCollection, groupé par famille si groupBy = true
export default function ExamTable({ exams, groupBy = false, showVendor = false }) {
  const { t } = useTranslation()
  const groups = groupBy
    ? exams.reduce((acc, e) => {
        ;(acc[e.family] ??= []).push(e)
        return acc
      }, {})
    : { '': exams }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className="bg-navy-800 text-xs tracking-wide text-white uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">{t('table.exam')}</th>
              <th className="px-4 py-3 font-semibold">{t('table.title')}</th>
              {showVendor && <th className="hidden px-4 py-3 font-semibold md:table-cell">{t('table.vendor')}</th>}
              <th className="hidden px-4 py-3 text-center font-semibold sm:table-cell">{t('table.questions')}</th>
              <th className="hidden px-4 py-3 font-semibold lg:table-cell">{t('table.updated')}</th>
              <th className="px-4 py-3" aria-label={t('table.action')} />
            </tr>
          </thead>
          {Object.entries(groups).map(([family, list]) => (
            <tbody key={family || 'all'} className="divide-y divide-slate-100">
              {family && (
                <tr className="bg-slate-100">
                  <th colSpan={6} className="px-4 py-2 text-xs font-bold tracking-wide text-navy-800 uppercase">
                    {family}
                  </th>
                </tr>
              )}
              {list.map((exam) => (
                <tr key={exam.code} className="transition odd:bg-white even:bg-slate-50/60 hover:bg-orange-50/60">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Link to={`/exams/${exam.code}`} className="font-bold text-blue-700 hover:text-orange-600 hover:underline">
                      {exam.code}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/exams/${exam.code}`} className="text-slate-700 hover:text-blue-700">{exam.title}</Link>
                  </td>
                  {showVendor && <td className="hidden px-4 py-3 text-slate-500 md:table-cell">{exam.vendor?.name}</td>}
                  <td className="hidden px-4 py-3 text-center sm:table-cell">
                    {exam.questionCount > 0 ? (
                      <span className="font-semibold text-slate-700">{exam.questionCount}</span>
                    ) : (
                      <span className="text-xs text-slate-400">{t('table.soon')}</span>
                    )}
                  </td>
                  <td className="hidden px-4 py-3 whitespace-nowrap text-slate-500 lg:table-cell">{formatDate(exam.updatedAt)}</td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <Link
                      to={`/exams/${exam.code}`}
                      className={`inline-block rounded px-3 py-1.5 text-xs font-semibold ${
                        exam.questionCount > 0 ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {exam.questionCount > 0 ? t('table.practice') : t('table.details')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  )
}
