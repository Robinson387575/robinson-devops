import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Plus,
  Users,
  Loader2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
} from 'lucide-react'

const FILTER_OPTIONS = [
  { key: 'all', label: 'Tous' },
  { key: 'grand', label: 'Grand' },
  { key: 'moyen', label: 'Moyen' },
  { key: 'médiocre', label: 'Médiocre' },
]

function getObsStyle(obs) {
  if (obs === 'médiocre') {
    return {
      label: 'Médiocre',
      className: 'text-rose-600 dark:text-rose-400 font-semibold',
      rank: 1,
    }
  }
  if (obs === 'moyen') {
    return {
      label: 'Moyen',
      className: 'text-amber-600 dark:text-amber-400 font-semibold',
      rank: 2,
    }
  }
  return {
    label: 'Grand',
    className: 'text-emerald-600 dark:text-emerald-400 font-semibold',
    rank: 3,
  }
}

function getPreviewObs(salaire) {
  const val = Number(salaire)
  if (salaire === '' || Number.isNaN(val) || val < 0) return null
  if (val < 1000) return getObsStyle('médiocre')
  if (val <= 5000) return getObsStyle('moyen')
  return getObsStyle('grand')
}

function formatAr(value) {
  return `${Number(value || 0).toLocaleString('fr-FR')} Ar`
}

function Liste() {
  const [employes, setEmployes] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState(null)
  const [editEmp, setEditEmp] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [search, setSearch] = useState('')
  const [obsFilter, setObsFilter] = useState('all')
  const [sortConfig, setSortConfig] = useState({ key: 'numEmp', direction: 'asc' })

  const showFeedback = (type, text) => {
    setFeedback({ type, text })
  }

  useEffect(() => {
    if (!feedback || feedback.type !== 'success') return undefined
    const timer = setTimeout(() => setFeedback(null), 4000)
    return () => clearTimeout(timer)
  }, [feedback])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (deleteTarget && !deleting) setDeleteTarget(null)
        else if (editEmp && !savingEdit) setEditEmp(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [editEmp, savingEdit, deleteTarget, deleting])

  const fetchEmployes = async () => {
    try {
      const res = await fetch('/backend/api/employes.php')
      const data = await res.json()
      if (data.success && Array.isArray(data.data)) {
        setEmployes(data.data)
      }
    } catch {
      showFeedback('error', 'Impossible de charger la liste des employés.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    fetch('/backend/api/employes.php')
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success && Array.isArray(data.data)) {
          setEmployes(data.data)
        }
      })
      .catch(() => {
        if (active) {
          setFeedback({ type: 'error', text: 'Impossible de charger la liste des employés.' })
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(() => {
    const count = employes.length
    const salaries = employes.map((e) => Number(e.salaire) || 0)
    const total = salaries.reduce((sum, val) => sum + val, 0)
    const max = count > 0 ? Math.max(...salaries) : 0
    const avg = count > 0 ? Math.round(total / count) : 0
    return { count, total, max, avg }
  }, [employes])

  const filterCounts = useMemo(() => {
    const counts = { all: employes.length, grand: 0, moyen: 0, médiocre: 0 }
    for (const e of employes) {
      if (e.obs in counts) counts[e.obs] += 1
    }
    return counts
  }, [employes])

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = employes.filter((e) => {
      const matchesName = e.nom.toLowerCase().includes(q)
      const matchesObs = obsFilter === 'all' || e.obs === obsFilter
      return matchesName && matchesObs
    })

    const { key, direction } = sortConfig
    const mult = direction === 'asc' ? 1 : -1

    return [...list].sort((a, b) => {
      if (key === 'nom') return a.nom.localeCompare(b.nom, 'fr') * mult
      if (key === 'salaire') return (Number(a.salaire) - Number(b.salaire)) * mult
      if (key === 'obs') {
        return (getObsStyle(a.obs).rank - getObsStyle(b.obs).rank) * mult
      }
      return (Number(a.numEmp) - Number(b.numEmp)) * mult
    })
  }, [employes, search, obsFilter, sortConfig])

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
    )
  }

  const handleExportCsv = () => {
    if (filteredAndSorted.length === 0) return
    const headers = ['Numero', 'Nom', 'Salaire (Ar)', 'Observation']
    const rows = filteredAndSorted.map((e, i) => [
      String(i + 1).padStart(2, '0'),
      `"${String(e.nom).replace(/"/g, '""')}"`,
      Number(e.salaire),
      getObsStyle(e.obs).label,
    ])
    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'employes.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    showFeedback('success', `Export CSV généré (${filteredAndSorted.length} lignes).`)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch('/backend/api/supprimer.php', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ numEmp: deleteTarget.numEmp }),
      })
      const data = await res.json()
      if (data.success) {
        showFeedback('success', `${deleteTarget.nom} a été supprimé avec succès.`)
        setDeleteTarget(null)
        await fetchEmployes()
      } else {
        showFeedback('error', data.message || 'Suppression échouée, veuillez réessayer.')
      }
    } catch {
      showFeedback('error', 'Suppression échouée : serveur introuvable.')
    } finally {
      setDeleting(false)
    }
  }

  const handleModifier = async (e) => {
    e.preventDefault()
    if (!editEmp || !editEmp.nom.trim() || editEmp.salaire === '' || Number(editEmp.salaire) < 0) {
      return
    }
    setSavingEdit(true)
    try {
      const res = await fetch('/backend/api/modifier.php', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numEmp: editEmp.numEmp,
          nom: editEmp.nom.trim(),
          salaire: Number(editEmp.salaire),
        }),
      })
      const data = await res.json()
      if (data.success) {
        showFeedback('success', `Informations de ${editEmp.nom.trim()} mises à jour.`)
        setEditEmp(null)
        await fetchEmployes()
      } else {
        showFeedback('error', data.message || 'Modification échouée, veuillez réessayer.')
      }
    } catch {
      showFeedback('error', 'Modification échouée : serveur introuvable.')
    } finally {
      setSavingEdit(false)
    }
  }

  const editPreviewObs = editEmp ? getPreviewObs(editEmp.salaire) : null

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
            <span className="text-[#0284C7] dark:text-[#38BDF8]">Liste</span> des employés
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Consultez l'effectif, triez par colonne, filtrez par palier ou exportez le registre.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredAndSorted.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-[#0B1120]/85 border border-slate-200 dark:border-white/15 rounded-md hover:bg-slate-50 dark:hover:bg-white/10 shadow-sm dark:shadow-none disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
          <span>Exporter CSV</span>
        </button>
      </div>

      <section
        aria-label="Indicateurs clés des effectifs"
        className="bg-white/90 dark:bg-[#0B1120]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-xl shadow-sm dark:shadow-none grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-white/10"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Effectif total</p>
          <p className="text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-1.5">
            {stats.count}
          </p>
          <p className="text-xs text-slate-500 mt-1">collaborateurs actifs</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Masse salariale</p>
          <p className="text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-1.5">
            {formatAr(stats.total)}
          </p>
          <p className="text-xs text-slate-500 mt-1">total mensuel</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Salaire moyen</p>
          <p className="text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-1.5">
            {formatAr(stats.avg)}
          </p>
          <p className="text-xs text-slate-500 mt-1">moyenne par employé</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Salaire maximum</p>
          <p className="text-2xl font-semibold text-[#0284C7] dark:text-[#38BDF8] font-mono tabular-nums mt-1.5">
            {formatAr(stats.max)}
          </p>
          <p className="text-xs text-slate-500 mt-1">plafond actuel</p>
        </div>
      </section>

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm backdrop-blur-md ${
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
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Fermer la notification"
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <section className="bg-white/92 dark:bg-[#0B1120]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-xl shadow-sm dark:shadow-none overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-white/10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Rechercher par nom..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Rechercher un employé"
              className="w-full h-10 pl-9 pr-8 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#060911]/80 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0284C7] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#0284C7]/20 dark:focus:ring-[#38BDF8]/20 transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filtrer par observation"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#060911]/80 border border-slate-200 dark:border-white/10 rounded-lg self-start md:self-auto"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setObsFilter(opt.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  obsFilter === opt.key
                    ? 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#060911] font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/5'
                }`}
              >
                {opt.label}{' '}
                <span
                  className={`font-mono tabular-nums text-[11px] ml-0.5 ${
                    obsFilter === opt.key
                      ? 'text-white/85 dark:text-[#060911]/80'
                      : 'text-slate-500'
                  }`}
                >
                  {filterCounts[opt.key]}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-white/[0.03] text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3 w-24">
                  <button
                    type="button"
                    onClick={() => toggleSort('numEmp')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>N°</span>
                    {renderSortIcon('numEmp')}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('nom')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Nom de l'employé</span>
                    {renderSortIcon('nom')}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('obs')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Observation</span>
                    {renderSortIcon('obs')}
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('salaire')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer ml-auto"
                  >
                    <span>Salaire mensuel</span>
                    {renderSortIcon('salaire')}
                  </button>
                </th>
                <th className="py-3 pl-3 pr-5 text-right w-44">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-sm">
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="h-12 animate-pulse">
                    <td className="py-3 pl-5 pr-3">
                      <div className="h-4 w-8 bg-slate-200 dark:bg-white/10 rounded" />
                    </td>
                    <td className="py-3 px-3">
                      <div className="h-4 w-40 bg-slate-200 dark:bg-white/10 rounded" />
                    </td>
                    <td className="py-3 px-3">
                      <div className="h-4 w-20 bg-slate-200 dark:bg-white/10 rounded" />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="h-4 w-24 bg-slate-200 dark:bg-white/10 rounded ml-auto" />
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      <div className="h-4 w-28 bg-slate-200 dark:bg-white/10 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : employes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 px-6 text-center">
                    <Users className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Aucun employé enregistré
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                      Ajoutez votre premier collaborateur pour commencer le suivi salarial.
                    </p>
                    <Link
                      to="/ajout"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#E60278] rounded-md hover:bg-[#c80068] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ajouter un employé</span>
                    </Link>
                  </td>
                </tr>
              ) : filteredAndSorted.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 px-6 text-center">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Aucun résultat correspondant
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                      Aucun employé ne correspond aux critères sélectionnés.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('')
                        setObsFilter('all')
                      }}
                      className="inline-flex items-center px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/15 rounded-md hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      Réinitialiser les filtres
                    </button>
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((emp, idx) => {
                  const obs = getObsStyle(emp.obs)
                  return (
                    <tr
                      key={emp.numEmp}
                      className="h-12 hover:bg-slate-50/90 dark:hover:bg-white/[0.04] transition-colors"
                    >
                      <td className="py-2.5 pl-5 pr-3 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                        {emp.nom}
                      </td>
                      <td className={`py-2.5 px-3 text-xs ${obs.className}`}>
                        {obs.label}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-800 dark:text-slate-100">
                        {formatAr(emp.salaire)}
                      </td>
                      <td className="py-2.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEditEmp({
                                numEmp: emp.numEmp,
                                nom: emp.nom,
                                salaire: String(emp.salaire),
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:bg-sky-50 dark:hover:bg-[#38BDF8]/10 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Modifier</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(emp)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && employes.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Affichage de{' '}
              <strong className="font-semibold text-slate-900 dark:text-white tabular-nums">
                {filteredAndSorted.length}
              </strong>{' '}
              sur{' '}
              <strong className="font-semibold text-slate-900 dark:text-white tabular-nums">
                {employes.length}
              </strong>{' '}
              employés
            </span>
            <span>Seuils · Médiocre &lt; 1 000 Ar · Moyen ≤ 5 000 Ar · Grand &gt; 5 000 Ar</span>
          </div>
        )}
      </section>

      {editEmp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingEdit) setEditEmp(null)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-white/15 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
              <h2 id="edit-modal-title" className="font-display text-base font-bold text-slate-900 dark:text-white">
                Modifier l'employé
              </h2>
              <button
                type="button"
                onClick={() => setEditEmp(null)}
                aria-label="Fermer"
                className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleModifier} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="edit-nom"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Nom complet
                </label>
                <input
                  id="edit-nom"
                  type="text"
                  autoFocus
                  required
                  value={editEmp.nom}
                  onChange={(e) => setEditEmp({ ...editEmp, nom: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#060911] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0284C7] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#0284C7]/20 dark:focus:ring-[#38BDF8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-salaire"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Salaire mensuel (Ar)
                </label>
                <input
                  id="edit-salaire"
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={editEmp.salaire}
                  onChange={(e) => setEditEmp({ ...editEmp, salaire: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#060911] text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0284C7] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#0284C7]/20 dark:focus:ring-[#38BDF8]/20"
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500 dark:text-slate-400">Nouvelle observation</span>
                {editPreviewObs ? (
                  <span className={editPreviewObs.className}>{editPreviewObs.label}</span>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500">—</span>
                )}
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setEditEmp(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/15 rounded-md hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || !editEmp.nom.trim() || editEmp.salaire === ''}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#E60278] rounded-md hover:bg-[#c80068] disabled:opacity-60 cursor-pointer"
                >
                  {savingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Sauvegarder</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) setDeleteTarget(null)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-white/15 rounded-xl p-6 shadow-2xl">
            <h2 id="delete-modal-title" className="font-display text-base font-bold text-slate-900 dark:text-white">
              Confirmer la suppression
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
              Voulez-vous vraiment supprimer{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{deleteTarget.nom}</span> du registre ? Cette action est définitive.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/15 rounded-md hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-rose-600 rounded-md hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Liste
