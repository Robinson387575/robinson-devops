import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

const NAV_ITEMS = [
  { to: '/liste', label: 'Liste' },
  { to: '/ajout', label: 'Ajouter' },
  { to: '/bilan', label: 'Bilan' },
]

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const user = localStorage.getItem('user') || 'admin'

  const handleLogout = () => {
    localStorage.removeItem('user')
    setMobileOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 bg-white/88 dark:bg-[#070B14]/90 backdrop-blur-md border-b border-slate-200 dark:border-white/10 transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        <div className="flex items-center gap-8 min-w-0">
          <Link
            to="/liste"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#38BDF8] rounded"
          >
            <svg
              viewBox="0 0 28 24"
              fill="none"
              className="w-7 h-6 shrink-0 text-[#0284C7] dark:text-[#38BDF8]"
              aria-hidden="true"
            >
              <path
                d="M2 4L14 10L26 2L19 14L23 22L12 16L4 21L9 12L2 4Z"
                fill="currentColor"
              />
            </svg>
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              Gestion Employés
            </span>
          </Link>

          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    isActive
                      ? 'text-slate-900 dark:text-white border-[#0284C7] dark:border-[#38BDF8]'
                      : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-4 shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Connecté : <strong className="font-semibold text-slate-800 dark:text-slate-200">{user}</strong>
          </span>
          <ThemeToggle />
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Déconnexion
          </button>
          <Link
            to="/ajout"
            className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-[#E60278] hover:bg-[#c80068] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Nouvel employé
          </Link>
        </div>

        <div className="md:hidden flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#070B14] px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-1">
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-md text-sm font-medium ${
                    isActive
                      ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            >
              Déconnexion ({user})
            </button>
            <Link
              to="/ajout"
              onClick={() => setMobileOpen(false)}
              className="px-4 py-2 text-xs font-bold text-white bg-[#E60278] rounded-md whitespace-nowrap"
            >
              Nouvel employé
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
