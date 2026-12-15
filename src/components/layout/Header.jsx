import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../utils/format'
import Logo from './Logo'
import SearchBar from '../ui/SearchBar'

const navClass = ({ isActive }) =>
  `px-3 py-2 text-sm font-medium rounded-md transition ${
    isActive ? 'text-orange-400' : 'text-slate-200 hover:text-white hover:bg-white/5'
  }`

export default function Header() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/')
  }

  return (
    <header className="bg-navy-900 text-white">
      {/* Bandeau supérieur */}
      <div className="border-b border-white/10 bg-navy-950 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5">
          <span>Entraînez-vous gratuitement aux examens de certification IT</span>
          <div className="hidden gap-4 sm:flex">
            <Link to="/vendors" className="hover:text-white">Fournisseurs</Link>
            <a href="#faq" className="hover:text-white">FAQ</a>
            <a href="#contact" className="hover:text-white">Contact</a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={navClass}>Accueil</NavLink>
          <NavLink to="/vendors" className={navClass}>Examens</NavLink>
          {user && <NavLink to="/dashboard" className={navClass}>Tableau de bord</NavLink>}
          {isAdmin && <NavLink to="/admin" className={navClass}>Administration</NavLink>}
        </nav>

        <div className="hidden flex-1 md:block">
          <SearchBar compact />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 hover:bg-white/10"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-orange-500 text-sm font-bold">
                  {initials(user.fullName)}
                </span>
                <span className="hidden text-sm font-medium sm:block">{user.fullName.split(' ')[0]}</span>
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" /></svg>
              </button>
              {menuOpen && (
                <div role="menu" className="absolute right-0 z-30 mt-2 w-52 overflow-hidden rounded-md bg-white py-1 text-sm text-slate-700 shadow-lg ring-1 ring-black/5">
                  <div className="border-b border-slate-100 px-4 py-2">
                    <p className="font-semibold text-slate-900">{user.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-50">Tableau de bord</Link>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-50">Mon profil</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-2 font-semibold text-navy-800 hover:bg-slate-50">Administration</Link>}
                  <button onClick={handleLogout} className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50">Se déconnecter</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="hidden px-3 py-2 text-sm font-medium text-slate-200 hover:text-white sm:block">Connexion</Link>
              <Link to="/register" className="btn-primary">Inscription</Link>
            </>
          )}
          <button
            className="rounded-md p-2 hover:bg-white/10 lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Ouvrir le menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="space-y-2 border-t border-white/10 px-4 py-3 lg:hidden">
          <SearchBar compact />
          <nav className="flex flex-col" onClick={() => setMobileOpen(false)}>
            <NavLink to="/" end className={navClass}>Accueil</NavLink>
            <NavLink to="/vendors" className={navClass}>Examens</NavLink>
            {user && <NavLink to="/dashboard" className={navClass}>Tableau de bord</NavLink>}
            {isAdmin && <NavLink to="/admin" className={navClass}>Administration</NavLink>}
            {!user && <NavLink to="/login" className={navClass}>Connexion</NavLink>}
          </nav>
        </div>
      )}
    </header>
  )
}
