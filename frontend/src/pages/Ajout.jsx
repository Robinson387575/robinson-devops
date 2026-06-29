import { useState } from 'react'

function Ajout() {
  const [nom, setNom] = useState('')
  const [salaire, setSalaire] = useState('')
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const handleAjouter = async () => {
    try {
      const res = await fetch('http://localhost:8080/backend/api/ajouter.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, salaire: parseFloat(salaire) })
      })
      const data = await res.json()
      setSuccess(data.success)
      if (data.success) {
        setMessage('Ajouter avec succès !')
        setNom('')
        setSalaire('')
        setTimeout(() => setMessage(''), 3000)
      } else {
        setMessage('Ajout échoué, veuillez réessayer')
        setTimeout(() => setMessage(''), 3000)
      }
    } catch (err) {
      setSuccess(false)
      setMessage('Ajout échoué : serveur introuvable')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <div style={styles.heroLeft}>
          <div style={styles.heroTag}>Gestion RH</div>
          <div style={styles.heroTitle}>
            Ajouter un Employe
            <span style={styles.heroSub}>Remplissez les informations ci-dessous</span>
          </div>
        </div>
        <div style={styles.heroRight}>
          <div style={styles.heroStat}>
            <div style={styles.heroStatLabel}>Formulaire</div>
            <div style={styles.heroStatValue}>Ajout</div>
            <div style={styles.heroStatSub}>employe</div>
          </div>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Informations de l'employe</h3>

          {message && (
            <div style={success ? styles.alertSuccess : styles.alertError}>
              {message}
            </div>
          )}

          <div style={styles.field}>
            <label style={styles.label}>Nom de l'employe</label>
            <input
              style={styles.input}
              type="text"
              placeholder="Ex: Jean Dupont"
              value={nom}
              onChange={e => setNom(e.target.value)}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Salaire (Ariary)</label>
            <input
              style={styles.input}
              type="number"
              placeholder="Ex: 3000"
              value={salaire}
              onChange={e => setSalaire(e.target.value)}
            />
          </div>

          <button style={styles.btn} onClick={handleAjouter}>
            Ajouter l'employe
          </button>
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
  heroTitle: {
    color: 'white', fontSize: '24px',
    fontWeight: '900', lineHeight: '1.2',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.7)', fontWeight: '400',
    fontSize: '14px', display: 'block', marginTop: '6px',
  },
  heroRight: {
    background: '#f0fdf4', padding: '36px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  heroStat: {
    background: 'white', borderRadius: '14px',
    padding: '20px 32px', border: '1px solid #dcfce7',
    boxShadow: '0 4px 24px rgba(0,0,0,0.07)', textAlign: 'center',
  },
  heroStatLabel: { fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600', marginBottom: '6px' },
  heroStatValue: { fontSize: '28px', fontWeight: '900', color: '#14532d' },
  heroStatSub: { fontSize: '11px', color: '#16a34a', fontWeight: '600', marginTop: '4px' },
  content: { padding: '32px', maxWidth: '600px', margin: '0 auto' },
  card: {
    background: 'white', borderRadius: '18px',
    padding: '32px', border: '1px solid #e2e8f0',
    boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
  },
  cardTitle: {
    fontSize: '16px', fontWeight: '800', color: '#0f172a',
    marginBottom: '20px', paddingBottom: '12px',
    borderBottom: '2px solid #f0fdf4',
  },
  alertSuccess: {
    background: '#dcfce7', color: '#14532d',
    border: '1px solid #bbf7d0',
    borderRadius: '10px', padding: '12px 16px',
    fontSize: '14px', fontWeight: '600',
    marginBottom: '16px', textAlign: 'center',
  },
  alertError: {
    background: '#fee2e2', color: '#991b1b',
    border: '1px solid #fecaca',
    borderRadius: '10px', padding: '12px 16px',
    fontSize: '14px', fontWeight: '600',
    marginBottom: '16px', textAlign: 'center',
  },
  field: { display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '16px' },
  label: { fontSize: '12px', fontWeight: '600', color: '#374151' },
  input: {
    padding: '11px 14px', borderRadius: '10px',
    border: '1px solid #e2e8f0', fontSize: '14px',
    outline: 'none', color: '#0f172a', background: '#f8fafc',
  },
  btn: {
    width: '100%', padding: '12px',
    background: '#16a34a', border: 'none',
    borderRadius: '30px', color: 'white',
    fontSize: '15px', fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(22,163,74,0.3)',
    marginTop: '8px',
  },
}

export default Ajout
