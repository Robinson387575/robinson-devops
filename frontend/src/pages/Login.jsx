import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle'

function Login() {
  const [showLogin, setShowLogin] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const usernameRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!showLogin) return undefined
    const timer = setTimeout(() => usernameRef.current?.focus(), 50)
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        setShowLogin(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showLogin, loading])

  const openLogin = () => {
    setMessage('')
    setShowLogin(true)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!username.trim() || !password) {
      setMessage('Veuillez saisir votre nom d’utilisateur et votre mot de passe.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/backend/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      })
      const data = await res.json()
      if (data.success) {
        localStorage.setItem('user', data.user)
        navigate('/liste')
      } else {
        setMessage(data.message || 'Identifiants incorrects.')
      }
    } catch {
      setMessage('Connexion échouée : serveur introuvable.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-[#070B14]/85 backdrop-blur-md border-b border-slate-200 dark:border-white/10 transition-colors">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-8 min-w-0">
            <button
              type="button"
              onClick={() => setShowLogin(false)}
              className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#38BDF8] rounded"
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
            </button>

            <nav
              aria-label="Présentation"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              <a
                href="#accueil"
                onClick={() => setShowLogin(false)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Accueil
              </a>
              <a
                href="#accueil"
                onClick={() => setShowLogin(false)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Barème salarial
              </a>
              <a
                href="#accueil"
                onClick={() => setShowLogin(false)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Analytique
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <ThemeToggle />
            {showLogin ? (
              <button
                type="button"
                onClick={() => setShowLogin(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 border border-slate-200 dark:border-white/15 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Accueil</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openLogin}
                className="inline-flex items-center justify-center px-5 py-2 text-xs font-bold text-white bg-[#E60278] hover:bg-[#c80068] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign
              </button>
            )}
          </div>
        </div>
      </header>

      {!showLogin ? (
        <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-20 flex items-center">
          <section id="accueil" className="max-w-3xl space-y-10">
            <div className="space-y-5">
              <h1 className="font-display font-black uppercase tracking-tight leading-[0.95] text-[clamp(2.75rem,5.5vw,4.75rem)] text-balance">
                <span className="block text-[#0284C7] dark:text-[#38BDF8]">Pilotez vos</span>
                <span className="block text-slate-900 dark:text-white">équipes et salaires</span>
              </h1>
              <p className="text-slate-700 dark:text-slate-200 text-base sm:text-lg max-w-xl leading-relaxed">
                Centralisez votre registre du personnel, automatisez la classification salariale et visualisez vos indicateurs financiers en temps réel.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-x-10 gap-y-8 pt-2">
              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Registre centralisé
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Consultez, triez par colonne et recherchez vos collaborateurs instantanément avec export CSV en un clic.
                </p>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Paliers automatisés
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Chaque rémunération est classée automatiquement selon votre barème : Médiocre, Moyen ou Grand.
                </p>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Saisie rapide
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Ajoutez et mettez à jour vos fiches employés avec aperçu direct du palier et validation immédiate.
                </p>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Contrôle & Bilan
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Analysez la masse salariale totale, le salaire médian et la répartition grâce aux graphiques interactifs.
                </p>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-12 flex items-center justify-center">
          <div className="w-full max-w-md bg-white/92 dark:bg-[#0B1120]/90 backdrop-blur-xl border border-slate-200 dark:border-white/15 rounded-xl p-7 sm:p-8 shadow-xl shadow-slate-900/10 dark:shadow-2xl dark:shadow-black/60">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Connexion
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Identifiez-vous pour accéder au tableau de bord RH.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLogin(false)}
                className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Fermer
              </button>
            </div>

            {message && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-700 dark:text-rose-200"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{message}</span>
              </div>
            )}

            <form onSubmit={handleLogin} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Nom d'utilisateur
                </label>
                <input
                  ref={usernameRef}
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  placeholder="Votre identifiant"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060911]/80 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0284C7] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#0284C7]/20 dark:focus:ring-[#38BDF8]/20 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060911]/80 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0284C7] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#0284C7]/20 dark:focus:ring-[#38BDF8]/20 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#E60278] hover:bg-[#c80068] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connexion en cours...</span>
                  </>
                ) : (
                  <>
                    <span>Se connecter</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Login
