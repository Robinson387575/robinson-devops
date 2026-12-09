import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, ArrowRight, Loader2, Sparkles } from 'lucide-react'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const usernameRef = useRef(null)
  const navigate = useNavigate()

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

  const fillDemoCredentials = () => {
    setUsername('admin')
    setPassword('admin123')
    setMessage('')
    usernameRef.current?.focus()
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar matching reference design */}
      <header className="sticky top-0 z-30 bg-[#070B14]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-8 min-w-0">
            <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
              <svg
                viewBox="0 0 28 24"
                fill="none"
                className="w-7 h-6 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M2 4L14 10L26 2L19 14L23 22L12 16L4 21L9 12L2 4Z"
                  fill="#38BDF8"
                />
              </svg>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                Gestion Employés
              </span>
            </div>

            <nav
              aria-label="Présentation"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
            >
              <a href="#fonctionnalites" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                Fonctionnalités
              </a>
              <a href="#fonctionnalites" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                Barème salarial
              </a>
              <a href="#fonctionnalites" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                Analytique
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="hidden sm:inline-flex text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Démo rapide
            </button>
            <button
              type="button"
              onClick={() => usernameRef.current?.focus()}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-[#E60278] hover:bg-[#c80068] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Accéder à l'espace
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Grid inspired by Image 1 over Image 2 background */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Editorial Hero & 2x2 Grid */}
        <section id="fonctionnalites" className="lg:col-span-7 space-y-10">
          <div className="space-y-4">
            <h1 className="font-display font-black uppercase tracking-tight leading-[0.95] text-[clamp(2.5rem,5vw,4.25rem)] text-balance">
              <span className="block text-[#38BDF8]">Pilotez vos</span>
              <span className="block text-white">équipes et salaires</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Centralisez votre registre du personnel, automatisez la classification salariale et visualisez vos indicateurs financiers en temps réel.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-7 pt-2 max-w-2xl">
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-white">
                Registre centralisé
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Consultez, triez par colonne et recherchez vos collaborateurs instantanément avec export CSV en un clic.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-white">
                Paliers automatisés
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Chaque rémunération est classée automatiquement selon votre barème : Médiocre, Moyen ou Grand.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-white">
                Saisie rapide
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Ajoutez et mettez à jour vos fiches employés avec aperçu direct du palier et validation immédiate.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-white">
                Contrôle & Bilan
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Analysez la masse salariale totale, le salaire médian et la répartition grâce aux graphiques interactifs.
              </p>
            </div>
          </div>
        </section>

        {/* Right Frosted Dark Sign-In Panel */}
        <section className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-md bg-[#0B1120]/88 backdrop-blur-xl border border-white/15 rounded-xl p-7 sm:p-8 shadow-2xl shadow-black/50">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
                Connexion
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Identifiez-vous pour accéder au tableau de bord RH.
              </p>
            </div>

            {message && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-200"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
                <span>{message}</span>
              </div>
            )}

            <form onSubmit={handleLogin} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Nom d'utilisateur
                </label>
                <input
                  ref={usernameRef}
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full h-11 px-3.5 rounded-lg border border-white/15 bg-[#060911]/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/20 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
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
                    className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-white/15 bg-[#060911]/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/20 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-slate-400 hover:text-white cursor-pointer"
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

            <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-3 text-xs text-slate-400">
              <span>
                Démo : <span className="font-mono text-slate-200">admin</span> ·{' '}
                <span className="font-mono text-slate-200">admin123</span>
              </span>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold text-[#38BDF8] hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pré-remplir</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Login
