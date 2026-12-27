import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Logo from '../layout/Logo'
import LanguageSwitcher from '../LanguageSwitcher'
import { useTranslation } from 'react-i18next'

const links = [
  { to: '/admin', label: 'admin.nav.dashboard', icon: 'M3 12l9-9 9 9M5 10v10h14V10', end: true },
  { to: '/admin/vendors', label: 'admin.nav.vendors', icon: 'M4 21V8l8-5 8 5v13M9 21v-6h6v6' },
  { to: '/admin/certifications', label: 'admin.nav.certifications', icon: 'M12 15l-4 6 1-5-4-3 5-1 2-5 2 5 5 1-4 3 1 5z' },
  { to: '/admin/exams', label: 'admin.nav.exams', icon: 'M9 5h10M9 12h10M9 19h10M5 5h.01M5 12h.01M5 19h.01' },
  { to: '/admin/questions', label: 'admin.nav.questions', icon: 'M9 9a3 3 0 116 0c0 2-3 2-3 5M12 18h.01' },
  { to: '/admin/users', label: 'admin.nav.users', icon: 'M16 11a4 4 0 10-8 0 4 4 0 008 0zM4 21a8 8 0 0116 0' },
  { to: '/admin/question-bot', label: 'admin.nav.questionBot', icon: 'M12 6v6l4 2M12 21a9 9 0 110-18 9 9 0 010 18z' },
  { to: '/admin/agent', label: 'admin.nav.agent', icon: 'M8 9l-4 3 4 3M16 9l4 3-4 3M14 5l-4 14' },
]

export default function AdminLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-navy-900 text-slate-300 md:flex">
        <div className="px-5 py-5"><Logo /></div>
        <div className="px-5 pb-3"><LanguageSwitcher /></div>
        <p className="px-5 pb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">{t('admin.title')}</p>
        <nav className="flex-1 space-y-0.5 px-3">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-orange-500 text-white' : 'hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={l.icon} /></svg>
              {t(l.label)}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4 text-sm">
          <p className="font-semibold text-white">{user.fullName}</p>
          <p className="truncate text-xs text-slate-400">{user.email}</p>
          <div className="mt-3 flex gap-3 text-xs">
            <Link to="/" className="hover:text-white">{t('admin.viewSite')}</Link>
            <button onClick={async () => { await logout(); navigate('/') }} className="text-red-300 hover:text-red-200">{t('admin.logout')}</button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Navigation mobile */}
        <div className="flex gap-1 overflow-x-auto bg-navy-900 px-3 py-2 md:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `shrink-0 rounded px-3 py-1.5 text-xs font-medium ${isActive ? 'bg-orange-500 text-white' : 'text-slate-300'}`}>
              {t(l.label)}
            </NavLink>
          ))}
        </div>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
