import { useState, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { Bar, Pie } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend
)

function Bilan() {
  const [bilan, setBilan] = useState(null)
  const [employes, setEmployes] = useState([])
  const [graphType, setGraphType] = useState('bar')

  useEffect(() => {
    fetch('http://localhost:8080/backend/api/employes.php?bilan=1')
      .then(res => res.json())
      .then(data => setBilan(data.data))

    fetch('http://localhost:8080/backend/api/employes.php')
      .then(res => res.json())
      .then(data => setEmployes(data.data))
  }, [])

  const barData = {
    labels: employes.map(e => e.nom),
    datasets: [{
      label: 'Salaire (Ar)',
      data: employes.map(e => e.salaire),
      backgroundColor: employes.map(e =>
        e.obs === 'médiocre' ? 'rgba(220,38,38,0.7)' :
        e.obs === 'moyen'    ? 'rgba(234,179,8,0.7)' :
                               'rgba(22,163,74,0.7)'
      ),
      borderColor: employes.map(e =>
        e.obs === 'médiocre' ? '#dc2626' :
        e.obs === 'moyen'    ? '#ca8a04' : '#16a34a'
      ),
      borderWidth: 1,
      borderRadius: 8,
    }]
  }

  const pieData = {
    labels: employes.map(e => e.nom),
    datasets: [{
      data: employes.map(e => e.salaire),
      backgroundColor: [
        'rgba(22,163,74,0.8)',
        'rgba(20,83,45,0.8)',
        'rgba(34,197,94,0.8)',
        'rgba(74,222,128,0.8)',
        'rgba(187,247,208,0.8)',
      ],
      borderColor: 'white',
      borderWidth: 2,
    }]
  }

  const chartOptions = {
    plugins: {
      legend: {
        labels: { color: '#0f172a', font: { size: 12, weight: '600' } }
      }
    },
    scales: graphType === 'bar' ? {
      x: { ticks: { color: '#64748b' }, grid: { color: '#f1f5f9' } },
      y: { ticks: { color: '#64748b' }, grid: { color: '#f1f5f9' } }
    } : {}
  }

  return (
    <div style={styles.container}>

      {/* HERO */}
      <div style={styles.hero}>
        <div style={styles.heroLeft}>
          <div style={styles.heroTag}>Gestion RH</div>
          <div style={styles.heroTitle}>
            Bilan des Employes
            <span style={styles.heroSub}>Statistiques et graphiques des salaires</span>
          </div>
        </div>
        <div style={styles.heroRight}>
          {bilan && (
            <div style={styles.statRow}>
              <div style={styles.stat}>
                <div style={styles.statLabel}>Total</div>
                <div style={styles.statValue}>{parseFloat(bilan.total).toLocaleString()}</div>
                <div style={styles.statSub}>Ariary</div>
              </div>
              <div style={styles.stat}>
                <div style={styles.statLabel}>Employes</div>
                <div style={styles.statValue}>{bilan.nombre}</div>
                <div style={styles.statSub}>actifs</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={styles.content}>

        {/* Cartes bilan */}
        {bilan && (
          <div style={styles.cards}>
            <div style={styles.card}>
              <div style={styles.cardIcon}>Tot</div>
              <div style={styles.cardLabel}>Salaire Total</div>
              <div style={styles.cardValue}>{parseFloat(bilan.total).toLocaleString()} Ar</div>
            </div>
            <div style={styles.card}>
              <div style={styles.cardIcon}>Max</div>
              <div style={styles.cardLabel}>Salaire Maximum</div>
              <div style={styles.cardValue}>{parseFloat(bilan.maximal).toLocaleString()} Ar</div>
            </div>
            <div style={styles.card}>
              <div style={styles.cardIcon}>Min</div>
              <div style={styles.cardLabel}>Salaire Minimum</div>
              <div style={styles.cardValue}>{parseFloat(bilan.minimal).toLocaleString()} Ar</div>
            </div>
            <div style={styles.card}>
              <div style={styles.cardIcon}>Nb</div>
              <div style={styles.cardLabel}>Nb Employes</div>
              <div style={styles.cardValue}>{bilan.nombre}</div>
            </div>
          </div>
        )}

        {/* Choix graphe */}
        <div style={styles.btnGroup}>
          <button
            style={graphType === 'bar' ? styles.btnActive : styles.btnInactive}
            onClick={() => setGraphType('bar')}
          >
            Histogramme
          </button>
          <button
            style={graphType === 'pie' ? styles.btnActive : styles.btnInactive}
            onClick={() => setGraphType('pie')}
          >
            Camembert
          </button>
        </div>

        {/* Graphe */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>
            {graphType === 'bar' ? 'Histogramme des salaires' : 'Repartition des salaires'}
          </h3>
          {graphType === 'bar'
            ? <Bar data={barData} options={chartOptions} />
            : <Pie data={pieData} options={chartOptions} />
          }
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: { background: '#f8fafc', minHeight: '100vh' },
  hero: {
    background: 'white', display: 'grid',
    gridTemplateColumns: '1fr 1fr', minHeight: '160px',
  },
  heroLeft: {
    background: 'linear-gradient(135deg, #14532d 0%, #16a34a 100%)',
    padding: '36px 44px', display: 'flex',
    flexDirection: 'column', justifyContent: 'center',
  },
  heroTag: {
    display: 'inline-block',
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: 'white', fontSize: '11px', fontWeight: '700',
    padding: '4px 14px', borderRadius: '30px',
    marginBottom: '12px', textTransform: 'uppercase',
    letterSpacing: '0.8px', width: 'fit-content',
  },
  heroTitle: { color: 'white', fontSize: '24px', fontWeight: '900', lineHeight: '1.2' },
  heroSub: { color: 'rgba(255,255,255,0.7)', fontWeight: '400', fontSize: '14px', display: 'block', marginTop: '6px' },
  heroRight: { background: '#f0fdf4', padding: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  statRow: { display: 'flex', gap: '16px' },
  stat: { background: 'white', borderRadius: '14px', padding: '20px 28px', border: '1px solid #dcfce7', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', textAlign: 'center' },
  statLabel: { fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600', marginBottom: '6px' },
  statValue: { fontSize: '26px', fontWeight: '900', color: '#14532d' },
  statSub: { fontSize: '11px', color: '#16a34a', fontWeight: '600', marginTop: '4px' },
  content: { padding: '28px', maxWidth: '1200px', margin: '0 auto' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' },
  card: {
    background: 'white', border: '1px solid #e2e8f0',
    borderRadius: '16px', padding: '20px 18px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
    transition: 'all 0.3s',
  },
  cardIcon: {
    width: '42px', height: '42px', borderRadius: '12px',
    background: '#dcfce7', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    fontSize: '11px', fontWeight: '900', color: '#14532d',
    marginBottom: '12px',
  },
  cardLabel: { fontSize: '12px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' },
  cardValue: { fontSize: '22px', fontWeight: '900', color: '#0f172a' },
  btnGroup: { display: 'flex', gap: '8px', marginBottom: '20px' },
  btnActive: {
    background: '#16a34a', color: 'white',
    border: 'none', padding: '10px 24px',
    borderRadius: '30px', cursor: 'pointer',
    fontSize: '13px', fontWeight: '700',
    boxShadow: '0 2px 10px rgba(22,163,74,0.3)',
  },
  btnInactive: {
    background: 'white', color: '#64748b',
    border: '1px solid #e2e8f0', padding: '10px 24px',
    borderRadius: '30px', cursor: 'pointer',
    fontSize: '13px', fontWeight: '600',
  },
  chartCard: {
    background: 'white', borderRadius: '18px',
    padding: '28px', border: '1px solid #e2e8f0',
    boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
    maxWidth: '700px',
  },
  chartTitle: { fontSize: '15px', fontWeight: '800', color: '#0f172a', marginBottom: '20px' },
}

export default Bilan
