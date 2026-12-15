import { NavLink } from 'react-router-dom'
import { catalogService } from '../../services/catalogService'
import { useFetch } from '../../utils/useFetch'

// Seconde barre « Practice Exams » façon ExamCollection
export default function VendorBar() {
  const vendors = useFetch(() => catalogService.getVendors()).data ?? []
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 text-sm">
        <span className="shrink-0 py-2.5 pr-3 font-bold tracking-wide text-navy-900 uppercase">Examens :</span>
        {vendors.map((v) => (
          <NavLink
            key={v.id}
            to={`/vendors/${v.id}`}
            className={({ isActive }) =>
              `shrink-0 border-b-2 px-3 py-2.5 font-medium transition ${
                isActive ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-600 hover:text-blue-700'
              }`
            }
          >
            {v.name}
          </NavLink>
        ))}
        <NavLink to="/vendors" end className="shrink-0 px-3 py-2.5 font-semibold text-blue-700 hover:text-orange-600">
          Voir tout »
        </NavLink>
      </div>
    </div>
  )
}
