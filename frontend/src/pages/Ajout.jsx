import { useState, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, AlertCircle, Loader2, UserPlus } from 'lucide-react'

function getPreviewTier(salaire) {
  if (salaire === '' || Number.isNaN(Number(salaire)) || Number(salaire) < 0) return null
  const val = Number(salaire)
  if (val < 1000) {
    return {
      key: 'médiocre',
      label: 'Médiocre',
      className: 'text-rose-400',
      barColor: 'bg-rose-500',
      rule: 'Inférieur à 1 000 Ar',
      progress: Math.max(8, Math.min(33, (val / 1000) * 33)),
    }
  }
  if (val <= 5000) {
    return {
      key: 'moyen',
      label: 'Moyen',
      className: 'text-amber-400',
      barColor: 'bg-amber-400',
      rule: 'Entre 1 000 et 5 000 Ar',
      progress: 33 + ((val - 1000) / 4000) * 34,
    }
  }
  return {
    key: 'grand',
    label: 'Grand',
    className: 'text-emerald-400',
    barColor: 'bg-emerald-500',
    rule: 'Supérieur à 5 000 Ar',
    progress: Math.min(100, 67 + ((val - 5000) / 5000) * 33),
  }
}

function Ajout() {
  const [nom, setNom] = useState('')
  const [salaire, setSalaire] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const nomInputRef = useRef(null)
  const navigate = useNavigate()

  const previewTier = useMemo(() => getPreviewTier(salaire), [salaire])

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
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
          <span className="text-[#38BDF8]">Ajouter</span> un employé
        </h1>
        <p className="text-sm text-slate-300 mt-1.5">
          Enregistrez un nouveau collaborateur. Le palier d'observation est calculé en direct.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-[#0B1120]/85 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-white pb-4 border-b border-white/10">
            Informations du collaborateur
          </h2>

          {feedback && (
            <div
              role="status"
              className={`mt-5 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
                feedback.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
              {feedback.type === 'success' && (
                <Link
                  to="/liste"
                  className="text-xs font-semibold text-[#38BDF8] underline underline-offset-2 whitespace-nowrap shrink-0"
                >
                  Voir la liste
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="ajout-nom"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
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
                className={`w-full h-11 px-3.5 rounded-lg border bg-[#060911]/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                  fieldErrors.nom
                    ? 'border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/20'
                    : 'border-white/15 focus:border-[#38BDF8] focus:ring-[#38BDF8]/20'
                }`}
              />
              {fieldErrors.nom && (
                <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.nom}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="ajout-salaire"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Salaire mensuel (Ariary)
              </label>
              <input
                id="ajout-salaire"
                type="number"
                min="0"
                step="any"
                placeholder="Ex. 3000"
                value={salaire}
                onChange={(e) => {
                  setSalaire(e.target.value)
                  if (fieldErrors.salaire) {
                    setFieldErrors((prev) => ({ ...prev, salaire: undefined }))
                  }
                }}
                aria-invalid={Boolean(fieldErrors.salaire)}
                className={`w-full h-11 px-3.5 rounded-lg border bg-[#060911]/80 text-sm font-mono tabular-nums text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                  fieldErrors.salaire
                    ? 'border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/20'
                    : 'border-white/15 focus:border-[#38BDF8] focus:ring-[#38BDF8]/20'
                }`}
              />
              {fieldErrors.salaire && (
                <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.salaire}</p>
              )}
            </div>

            {/* Live Salary Tier Indicator */}
            <div className="pt-3 pb-1 space-y-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Observation calculée</span>
                {previewTier ? (
                  <span className={`font-semibold ${previewTier.className}`}>
                    {previewTier.label} ·{' '}
                    <span className="font-normal text-slate-400">{previewTier.rule}</span>
                  </span>
                ) : (
                  <span className="text-slate-500">Saisissez un montant</span>
                )}
              </div>
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    previewTier ? previewTier.barColor : 'bg-white/10'
                  }`}
                  style={{ width: `${previewTier ? previewTier.progress : 0}%` }}
                />
              </div>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-end gap-2.5">
              <Link
                to="/liste"
                className="px-4 py-2.5 text-xs font-semibold text-slate-300 bg-white/5 border border-white/15 rounded-md hover:bg-white/10 transition-colors"
              >
                Annuler
              </Link>
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitEmployee(true)}
                className="px-4 py-2.5 text-xs font-semibold text-[#38BDF8] bg-[#38BDF8]/10 border border-[#38BDF8]/30 rounded-md hover:bg-[#38BDF8]/20 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                Enregistrer et voir la liste
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#E60278] rounded-md hover:bg-[#c80068] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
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

        <aside className="lg:col-span-5 bg-[#0B1120]/85 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-white pb-4 border-b border-white/10">
            Barème de classification
          </h2>
          <p className="text-xs text-slate-300 mt-4 leading-relaxed">
            Chaque fiche employé reçoit automatiquement un niveau d'observation selon son salaire mensuel déclaré :
          </p>

          <dl className="mt-4 divide-y divide-white/10 text-sm">
            <div className="py-3 flex items-center justify-between">
              <dt className="font-semibold text-rose-400">Médiocre</dt>
              <dd className="font-mono tabular-nums text-xs text-slate-300">&lt; 1 000 Ar</dd>
            </div>
            <div className="py-3 flex items-center justify-between">
              <dt className="font-semibold text-amber-400">Moyen</dt>
              <dd className="font-mono tabular-nums text-xs text-slate-300">1 000 – 5 000 Ar</dd>
            </div>
            <div className="py-3 flex items-center justify-between">
              <dt className="font-semibold text-emerald-400">Grand</dt>
              <dd className="font-mono tabular-nums text-xs text-slate-300">&gt; 5 000 Ar</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}

export default Ajout
