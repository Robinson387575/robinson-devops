import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import { BarChart3, PieChart, Plus } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
)

function formatAr(value) {
  return `${Number(value || 0).toLocaleString('fr-FR')} Ar`
}

function Bilan() {
  const { isDark } = useTheme()
  const [bilan, setBilan] = useState(null)
  const [employes, setEmployes] = useState([])
  const [loading, setLoading] = useState(true)
  const [graphType, setGraphType] = useState('bar')
  const [selectedTier, setSelectedTier] = useState('all')

  useEffect(() => {
    let active = true
    Promise.all([
      fetch('/backend/api/employes.php?bilan=1').then((res) => res.json()),
      fetch('/backend/api/employes.php').then((res) => res.json()),
    ])
      .then(([bilanRes, empRes]) => {
        if (!active) return
        if (bilanRes?.success) setBilan(bilanRes.data)
        if (empRes?.success && Array.isArray(empRes.data)) setEmployes(empRes.data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const visibleEmployes = useMemo(() => {
    if (selectedTier === 'all') return employes
    return employes.filter((e) => e.obs === selectedTier)
  }, [employes, selectedTier])

  const medianSalary = useMemo(() => {
    if (employes.length === 0) return 0
    const sorted = [...employes]
      .map((e) => Number(e.salaire) || 0)
      .sort((a, b) => a - b)
    const mid = Math.floor(sorted.length / 2)
    return sorted.length % 2 !== 0
      ? sorted[mid]
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2)
  }, [employes])

  const tierBreakdown = useMemo(() => {
    const totalCount = employes.length || 1
    const tiers = [
      {
        key: 'grand',
        label: 'Grand',
        color: 'bg-emerald-500',
        textColor: 'text-emerald-600 dark:text-emerald-400',
      },
      {
        key: 'moyen',
        label: 'Moyen',
        color: 'bg-amber-400',
        textColor: 'text-amber-600 dark:text-amber-400',
      },
      {
        key: 'médiocre',
        label: 'Médiocre',
        color: 'bg-rose-500',
        textColor: 'text-rose-600 dark:text-rose-400',
      },
    ]
    return tiers.map((t) => {
      const items = employes.filter((e) => e.obs === t.key)
      const count = items.length
      const pct = employes.length > 0 ? Math.round((count / totalCount) * 100) : 0
      const sum = items.reduce((acc, e) => acc + (Number(e.salaire) || 0), 0)
      return { ...t, count, pct, sum }
    })
  }, [employes])

  const barData = useMemo(
    () => ({
      labels: visibleEmployes.map((e) => e.nom),
      datasets: [
        {
          label: 'Salaire (Ar)',
          data: visibleEmployes.map((e) => Number(e.salaire)),
          backgroundColor: visibleEmployes.map((e) =>
            e.obs === 'médiocre'
              ? isDark
                ? '#fb7185'
                : '#e11d48'
              : e.obs === 'moyen'
                ? isDark
                  ? '#fbbf24'
                  : '#d97706'
                : isDark
                  ? '#38bdf8'
                  : '#0284c7'
          ),
          borderRadius: 6,
          maxBarThickness: 48,
        },
      ],
    }),
    [visibleEmployes, isDark]
  )

  const doughnutData = useMemo(
    () => ({
      labels: visibleEmployes.map((e) => e.nom),
      datasets: [
        {
          data: visibleEmployes.map((e) => Number(e.salaire)),
          backgroundColor: [
            isDark ? '#38bdf8' : '#0284c7',
            '#e60278',
            isDark ? '#34d399' : '#059669',
            isDark ? '#fbbf24' : '#d97706',
            isDark ? '#818cf8' : '#4f46e5',
            isDark ? '#fb7185' : '#e11d48',
          ],
          borderColor: isDark ? '#0B1120' : '#ffffff',
          borderWidth: 2,
        },
      ],
    }),
    [visibleEmployes, isDark]
  )

  const barOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? '#060911' : '#ffffff',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#e2e8f0' : '#334155',
          borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(15,23,42,0.12)',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: (ctx) => ` ${Number(ctx.parsed.y).toLocaleString('fr-FR')} Ar`,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: isDark ? '#cbd5e1' : '#334155',
            font: { family: 'Plus Jakarta Sans', size: 12 },
          },
          grid: { display: false },
          border: { color: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)' },
        },
        y: {
          ticks: {
            color: isDark ? '#94a3b8' : '#475569',
            font: { family: 'JetBrains Mono', size: 11 },
            callback: (val) => `${Number(val).toLocaleString('fr-FR')} Ar`,
          },
          grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)' },
          border: { display: false },
        },
      },
    }),
    [isDark]
  )

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: isDark ? '#cbd5e1' : '#334155',
            padding: 16,
            usePointStyle: true,
            pointStyle: 'circle',
            font: { family: 'Plus Jakarta Sans', size: 12, weight: '500' },
          },
        },
        tooltip: {
          backgroundColor: isDark ? '#060911' : '#ffffff',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#e2e8f0' : '#334155',
          borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(15,23,42,0.12)',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: (ctx) => ` ${ctx.label} : ${Number(ctx.parsed).toLocaleString('fr-FR')} Ar`,
          },
        },
      },
    }),
    [isDark]
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
            <span className="text-[#0284C7] dark:text-[#38BDF8]">Bilan</span> salarial
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Synthèse de la masse salariale. Cliquez sur un palier à droite pour filtrer le graphique.
          </p>
        </div>

        <div
          role="group"
          aria-label="Type de graphique"
          className="inline-flex items-center gap-1 p-1 bg-white/90 dark:bg-[#0B1120]/85 border border-slate-200 dark:border-white/10 rounded-lg shadow-sm dark:shadow-none self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setGraphType('bar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              graphType === 'bar'
                ? 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#060911] font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Histogramme</span>
          </button>
          <button
            type="button"
            onClick={() => setGraphType('pie')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              graphType === 'pie'
                ? 'bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#060911] font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <PieChart className="w-3.5 h-3.5" />
            <span>Répartition</span>
          </button>
        </div>
      </div>

      <section
        aria-label="Indicateurs du bilan salarial"
        className="bg-white/90 dark:bg-[#0B1120]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-xl shadow-sm dark:shadow-none grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-white/10"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Salaire total</p>
          <p className="text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-1.5">
            {loading ? '—' : formatAr(bilan?.total)}
          </p>
          <p className="text-xs text-slate-500 mt-1">masse mensuelle</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Salaire maximum</p>
          <p className="text-2xl font-semibold text-[#0284C7] dark:text-[#38BDF8] font-mono tabular-nums mt-1.5">
            {loading ? '—' : formatAr(bilan?.maximal)}
          </p>
          <p className="text-xs text-slate-500 mt-1">rémunération haute</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Salaire minimum</p>
          <p className="text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-1.5">
            {loading ? '—' : formatAr(bilan?.minimal)}
          </p>
          <p className="text-xs text-slate-500 mt-1">rémunération basse</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Nombre d'employés</p>
          <p className="text-2xl font-semibold text-slate-900 dark:text-white font-mono tabular-nums mt-1.5">
            {loading ? '—' : bilan?.nombre ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">dossiers actifs</p>
        </div>
      </section>

      {loading ? (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-[420px] bg-white/90 dark:bg-[#0B1120]/85 border border-slate-200 dark:border-white/10 rounded-xl p-6 animate-pulse">
            <div className="h-5 w-48 bg-slate-200 dark:bg-white/10 rounded mb-6" />
            <div className="h-72 bg-slate-100 dark:bg-white/5 rounded" />
          </div>
          <div className="lg:col-span-4 h-[420px] bg-white/90 dark:bg-[#0B1120]/85 border border-slate-200 dark:border-white/10 rounded-xl p-6 animate-pulse">
            <div className="h-5 w-40 bg-slate-200 dark:bg-white/10 rounded mb-6" />
            <div className="space-y-4">
              <div className="h-12 bg-slate-100 dark:bg-white/5 rounded" />
              <div className="h-12 bg-slate-100 dark:bg-white/5 rounded" />
              <div className="h-12 bg-slate-100 dark:bg-white/5 rounded" />
            </div>
          </div>
        </div>
      ) : employes.length === 0 ? (
        <section className="bg-white/90 dark:bg-[#0B1120]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-xl shadow-sm dark:shadow-none p-12 text-center">
          <BarChart3 className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Aucune donnée salariale disponible
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
            Ajoutez au moins un employé pour générer les graphiques et statistiques.
          </p>
          <Link
            to="/ajout"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#E60278] rounded-md hover:bg-[#c80068] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un employé</span>
          </Link>
        </section>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <section className="lg:col-span-8 bg-white/92 dark:bg-[#0B1120]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-xl shadow-sm dark:shadow-none p-6 flex flex-col">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {graphType === 'bar'
                  ? 'Histogramme des salaires par employé'
                  : 'Part de chaque employé dans la masse salariale'}
              </h2>
              <div className="flex items-center gap-3">
                {selectedTier !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTier('all')}
                    className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Tout afficher
                  </button>
                )}
                <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  Unité : Ariary (Ar)
                </span>
              </div>
            </div>

            {visibleEmployes.length === 0 ? (
              <div className="h-[340px] flex flex-col items-center justify-center text-center">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Aucun employé dans ce palier
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedTier('all')}
                  className="mt-3 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/15 rounded-md hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                >
                  Réinitialiser le filtre
                </button>
              </div>
            ) : (
              <div className="relative h-[340px] mt-5">
                {graphType === 'bar' ? (
                  <Bar data={barData} options={barOptions} />
                ) : (
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                )}
              </div>
            )}
          </section>

          <section className="lg:col-span-4 bg-white/92 dark:bg-[#0B1120]/85 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-xl shadow-sm dark:shadow-none p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Répartition par palier
                </h2>
                {selectedTier !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTier('all')}
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Réinitialiser
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-2">
                {tierBreakdown.map((tier) => {
                  const isSelected = selectedTier === tier.key
                  return (
                    <button
                      key={tier.key}
                      type="button"
                      onClick={() =>
                        setSelectedTier((prev) => (prev === tier.key ? 'all' : tier.key))
                      }
                      aria-pressed={isSelected}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer space-y-2 ${
                        isSelected
                          ? 'border-[#0284C7]/60 bg-sky-50 dark:border-[#38BDF8]/60 dark:bg-[#38BDF8]/10'
                          : 'border-transparent hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className={`font-semibold ${tier.textColor}`}>
                          {tier.label}
                        </span>
                        <span className="font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                          {tier.count} emp. · {tier.pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${tier.color} rounded-full transition-all duration-300`}
                          style={{ width: `${tier.pct}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums text-right">
                        {formatAr(tier.sum)}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center justify-between">
                <span>Salaire médian</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {formatAr(medianSalary)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Écart max / min</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {formatAr((Number(bilan?.maximal) || 0) - (Number(bilan?.minimal) || 0))}
                </span>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default Bilan
