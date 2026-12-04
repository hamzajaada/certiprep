import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-7xl font-extrabold text-orange-500">404</p>
      <h1 className="mt-4 text-2xl font-bold text-navy-900">Page introuvable</h1>
      <p className="mt-2 text-slate-600">La page ou l'examen demandé n'existe pas.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className="btn-primary">Accueil</Link>
        <Link to="/vendors" className="btn-outline">Tous les examens</Link>
      </div>
    </div>
  )
}
