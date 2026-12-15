import { Link } from 'react-router-dom'
import { catalogService } from '../../services/catalogService'
import { useFetch } from '../../utils/useFetch'
import Logo from './Logo'

export default function Footer() {
  const vendors = useFetch(() => catalogService.getVendors()).data ?? []
  const popular = (useFetch(() => catalogService.getPopularExams()).data ?? []).slice(0, 8)
  return (
    <footer className="mt-16 bg-navy-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Plateforme d'entraînement aux examens de certification IT. Projet de fin d'année (PFA) réalisé avec React et Tailwind CSS.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold tracking-wide text-white uppercase">Examens populaires</h3>
          <ul className="space-y-1.5 text-sm">
            {popular.map((e) => (
              <li key={e.code}>
                <Link to={`/exams/${e.code}`} className="hover:text-orange-400">{e.code} — Entraînement</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold tracking-wide text-white uppercase">Fournisseurs</h3>
          <ul className="space-y-1.5 text-sm">
            {vendors.map((v) => (
              <li key={v.id}>
                <Link to={`/vendors/${v.id}`} className="hover:text-orange-400">Examens {v.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div id="faq">
          <h3 className="mb-3 text-sm font-semibold tracking-wide text-white uppercase">Aide</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link to="/register" className="hover:text-orange-400">Créer un compte</Link></li>
            <li><Link to="/dashboard" className="hover:text-orange-400">Suivre ma progression</Link></li>
            <li><Link to="/vendors" className="hover:text-orange-400">Tous les examens</Link></li>
            <li id="contact" className="pt-2 text-slate-400">contact@certiprep.ma</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} CertiPrep — Projet PFA. Les questions sont des exemples d'entraînement, non des questions officielles.
      </div>
    </footer>
  )
}
