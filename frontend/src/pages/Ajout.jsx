import { useState, useMemo, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, AlertCircle, Loader2, UserPlus, ArrowRight } from 'lucide-react'

const TIER_PRESETS = [
  {
    key: 'médiocre',
    label: 'Médiocre',
    range: '< 1 000 Ar',
    presetValue: '800',
    accentText: 'text-rose-600 dark:text-rose-400',
    activeBorder:
      'border-rose-500/60 bg-rose-50 dark:border-rose-400/60 dark:bg-rose-500/10',
    barColor: 'bg-rose-500',
  },
  {
    key: 'moyen',
    label: 'Moyen',
    range: '1 000 – 5 000 Ar',
    presetValue: '3000',
    accentText: 'text-amber-600 dark:text-amber-400',
    activeBorder:
      'border-amber-500/60 bg-amber-50 dark:border-amber-400/60 dark:bg-amber-500/10',
    barColor: 'bg-amber-400',
  },
  {
    key: 'grand',
    label: 'Grand',
    range: '> 5 000 Ar',
    presetValue: '6000',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    activeBorder:
      'border-emerald-500/60 bg-emerald-50 dark:border-emerald-400/60 dark:bg-emerald-500/10',
    barColor: 'bg-emerald-500',
  },
]

function getPreviewTier(salaire) {
  if (salaire === '' || Number.isNaN(Number(salaire)) || Number(salaire) < 0) return null
  const val = Number(salaire)
  if (val < 1000) {
    return {
      ...TIER_PRESETS[0],
      progress: Math.max(8, Math.min(33, (val / 1000) * 33)),
    }
  }
  if (val <= 5000) {
    return {
      ...TIER_PRESETS[1],
      progress: 33 + ((val - 1000) / 4000) * 34,
    }
  }
  return {
    ...TIER_PRESETS[2],
    progress: Math.min(100, 67 + ((val - 5000) / 5000) * 33),
  }
}

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'GE'
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function formatAr(value) {
  return `${Number(value || 0).toLocaleString('fr-FR')} Ar`
}

function Ajout() {
  const [nom, setNom] = useState('')
  const [salaire, setSalaire] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [bilan, setBilan] = useState({ total: 0, nombre: 0 })
  const nomInputRef = useRef(null)
  const navigate = useNavigate()

  const refreshBilan = () => {
    fetch('/backend/api/employes.php?bilan=1')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.data) {
          setBilan({
            total: Number(data.data.total) || 0,
            nombre: Number(data.data.nombre) || 0,
          })
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    let active = true
    fetch('/backend/api/employes.php?bilan=1')
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && data.data) {
          setBilan({
            total: Number(data.data.total) || 0,
            nombre: Number(data.data.nombre) || 0,
          })
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const previewTier = useMemo(() => getPreviewTier(salaire), [salaire])
  const parsedSalaire = useMemo(() => {
    const num = Number(salaire)
    return salaire !== '' && !Number.isNaN(num) && num >= 0 ? num : 0
  }, [salaire])

  const validate = () => {
    const errs = {}
    if (!nom.trim()) errs.nom = 'Le nom complet est requis.'
    if (salaire === '' || Number.isNaN(Number(salaire)) || Number(salaire) < 0) {
      errs.salaire = 'Saisissez un salaire positif ou nul.'
    }
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const submitEmployee = async (redirectToList) => {
    setFeedback(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const res = await fetch('/backend/api/ajouter.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: nom.trim(), salaire: parseFloat(salaire) }),
      })
      const data = await res.json()
      if (data.success) {
        if (redirectToList) {
          navigate('/liste')
          return
        }
        setFeedback({ type: 'success', text: `${nom.trim()} a été ajouté au registre.` })
        setNom('')
        setSalaire('')
        setFieldErrors({})
        refreshBilan()
        nomInputRef.current?.focus()
      } else {
        setFeedback({ type: 'error', text: data.message || 'Ajout échoué, veuillez réessayer.' })
      }
    } catch {
      setFeedback({ type: 'error', text: 'Ajout échoué : serveur introuvable.' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    submitEmployee(false)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
            <span className="text-[#0284C7] dark:text-[#38BDF8]">Nouveau</span> collaborateur
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Créez une fiche employé et visualisez son impact immédiat sur la masse salariale.
          </p>
        </div>

        <Link
          to="/liste"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>Consulter le registre</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
        </Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Structured Form + Interactive Tier Cards */}
        <section className="lg:col-span-7 bg-white/92 dark:bg-[#0B1120]/88 backdrop-blur-xl border border-slate-200 dark:border-white/15 rounded-2xl shadow-sm dark:shadow-none p-6 sm:p-8">
          {feedback && (
            <div
              role="status"
              className={`mb-6 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
                feedback.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : 'border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
              {feedback.type === 'success' && (
                <Link
                  to="/liste"
                  className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] underline underline-offset-2 whitespace-nowrap shrink-0"
                >
                  Voir la liste
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="ajout-nom"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
                >
                  Nom complet
                </label>
                <input
                  ref={nomInputRef}
                  id="ajout-nom"
                  type="text"
                  autoFocus
                  placeholder="Ex. Jean Dupont"
                  value={nom}
                  onChange={(e) => {
                    setNom(e.target.value)
                    if (fieldErrors.nom) setFieldErrors((prev) => ({ ...prev, nom: undefined }))
                  }}
                  aria-invalid={Boolean(fieldErrors.nom)}
                  className={`w-full h-11 px-3.5 rounded-lg border bg-slate-50 dark:bg-[#060911]/90 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.nom
                      ? 'border-rose-500/60 focus:border-rose-500 dark:focus:border-rose-400 focus:ring-rose-500/20'
                      : 'border-slate-300 dark:border-white/15 focus:border-[#0284C7] dark:focus:border-[#38BDF8] focus:ring-[#0284C7]/20 dark:focus:ring-[#38BDF8]/20'
                  }`}
                />
                {fieldErrors.nom && (
                  <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.nom}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ajout-salaire"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
                >
                  Salaire mensuel
                </label>
                <div className="relative">
                  <input
                    id="ajout-salaire"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="3000"
                    value={salaire}
                    onChange={(e) => {
                      setSalaire(e.target.value)
                      if (fieldErrors.salaire) {
                        setFieldErrors((prev) => ({ ...prev, salaire: undefined }))
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.salaire)}
                    className={`w-full h-11 pl-3.5 pr-12 rounded-lg border bg-slate-50 dark:bg-[#060911]/90 text-sm font-mono tabular-nums text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.salaire
                        ? 'border-rose-500/60 focus:border-rose-500 dark:focus:border-rose-400 focus:ring-rose-500/20'
                        : 'border-slate-300 dark:border-white/15 focus:border-[#0284C7] dark:focus:border-[#38BDF8] focus:ring-[#0284C7]/20 dark:focus:ring-[#38BDF8]/20'
                    }`}
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500 dark:text-slate-400 pointer-events-none">
                    Ar
                  </span>
                </div>
                {fieldErrors.salaire && (
                  <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.salaire}</p>
                )}
              </div>
            </div>

            {/* Interactive Salary Tier Selector */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Sélection rapide ou palier détecté
                </span>
                <span className="text-slate-500">Cliquez pour pré-remplir</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {TIER_PRESETS.map((tier) => {
                  const isActive = previewTier?.key === tier.key
                  return (
                    <button
                      key={tier.key}
                      type="button"
                      onClick={() => {
                        setSalaire(tier.presetValue)
                        setFieldErrors((prev) => ({ ...prev, salaire: undefined }))
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        isActive
                          ? tier.activeBorder
                          : 'border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#060911]/60 hover:bg-slate-100/80 dark:hover:bg-white/5 hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                    >
                      <p className={`text-sm font-bold ${tier.accentText}`}>{tier.label}</p>
                      <p className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {tier.range}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-end gap-3">
              <Link
                to="/liste"
                className="px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/15 rounded-md hover:bg-slate-200 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                Annuler
              </Link>
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitEmployee(true)}
                className="px-4 py-2.5 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] bg-sky-50 dark:bg-[#38BDF8]/10 border border-sky-200 dark:border-[#38BDF8]/30 rounded-md hover:bg-sky-100 dark:hover:bg-[#38BDF8]/20 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Enregistrer et voir la liste
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#E60278] rounded-md hover:bg-[#c80068] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UserPlus className="w-3.5 h-3.5" />
                )}
                <span>Enregistrer et ajouter</span>
              </button>
            </div>
          </form>
        </section>

        {/* Right: Live Dossier Card Preview + Real Payroll Impact */}
        <aside className="lg:col-span-5 bg-white/92 dark:bg-[#0B1120]/88 backdrop-blur-xl border border-slate-200 dark:border-white/15 rounded-2xl shadow-sm dark:shadow-none p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Aperçu du dossier
            </h2>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              #{String(bilan.nombre + 1).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-sky-50 dark:bg-[#38BDF8]/15 border border-sky-200 dark:border-[#38BDF8]/30 text-[#0284C7] dark:text-[#38BDF8] font-display text-lg font-black flex items-center justify-center shrink-0">
              {getInitials(nom)}
            </div>
            <div className="min-w-0">
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white truncate">
                {nom.trim() || 'Nom du collaborateur'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {previewTier ? (
                  <>
                    Observation :{' '}
                    <span className={`font-semibold ${previewTier.accentText}`}>
                      {previewTier.label}
                    </span>
                  </>
                ) : (
                  'En attente de saisie salariale'
                )}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Rémunération déclarée</span>
              <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
                {formatAr(parsedSalaire)}
              </span>
            </div>

            <div className="h-2 w-full bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  previewTier ? previewTier.barColor : 'bg-slate-300 dark:bg-white/10'
                }`}
                style={{ width: `${previewTier ? previewTier.progress : 0}%` }}
              />
            </div>
          </div>

          <dl className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Effectif après ajout</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {bilan.nombre + 1} employés
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Masse salariale actuelle</dt>
              <dd className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                {formatAr(bilan.total)}
              </dd>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10">
              <dt className="text-slate-700 dark:text-slate-300 font-medium">Nouvelle masse estimée</dt>
              <dd className="font-mono tabular-nums font-bold text-[#0284C7] dark:text-[#38BDF8]">
                {formatAr(bilan.total + parsedSalaire)}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}

export default Ajout
