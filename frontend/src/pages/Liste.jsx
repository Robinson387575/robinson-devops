import { useState, useEffect } from 'react'

function Liste() {
  const [employes, setEmployes] = useState([])
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [editEmp, setEditEmp] = useState(null)
  const [search, setSearch] = useState('')

  const fetchEmployes = async () => {
    const res = await fetch('http://localhost:8080/backend/api/employes.php')
    const data = await res.json()
    setEmployes(data.data)
  }

  useEffect(() => { fetchEmployes() }, [])

  const handleSupprimer = async (numEmp) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ?')) return
    try {
      const res = await fetch('http://localhost:8080/backend/api/supprimer.php', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ numEmp })
      })
      const data = await res.json()
      setSuccess(data.success)
      if (data.success) {
        setMessage('Supprimé avec succès !')
        setTimeout(() => setMessage(''), 3000)
      } else {
        setMessage('Suppression échouée, veuillez réessayer')
        setTimeout(() => setMessage(''), 3000)
      }
      fetchEmployes()
    } catch (err) {
      setSuccess(false)
      setMessage('Suppression échouée : serveur introuvable')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const handleModifier = async () => {
    try {
      const res = await fetch('http://localhost:8080/backend/api/modifier.php', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editEmp)
      })
      const data = await res.json()
      setSuccess(data.success)
      if (data.success) {
        setMessage('Modifié avec succès !')
        setTimeout(() => setMessage(''), 3000)
      } else {
        setMessage('Modification échouée, veuillez réessayer')
        setTimeout(() => setMessage(''), 3000)
      }
      setEditEmp(null)
      fetchEmployes()
    } catch (err) {
      setSuccess(false)
      setMessage('Modification échouée : serveur introuvable')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const getBadge = (obs) => {
    if (obs === 'médiocre') return { background: '#fee2e2', color: '#991b1b' }
    if (obs === 'moyen') return { background: '#fef9c3', color: '#854d0e' }
    return { background: '#dcfce7', color: '#14532d' }
  }

  const filtered = employes.filter(e =>
    e.nom.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={styles.container}>

      {/* HERO */}
      <div style={styles.hero}>
        <div style={styles.heroLeft}>
          <div style={styles.heroTag}>Gestion RH</div>
          <div style={styles.heroTitle}>
            Liste des Employes
            <span style={styles.heroSub}>Gerez, modifiez et supprimez les employes</span>
          </div>
        </div>
        <div style={styles.heroRight}>
          <div style={styles.statRow}>
            <div style={styles.stat}>
              <div style={styles.statLabel}>Total</div>
              <div style={styles.statValue}>{employes.length}</div>
              <div style={styles.statSub}>employes</div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statLabel}>Salaire Max</div>
              <div style={styles.statValue}>
                {employes.length > 0 ? Math.max(...employes.map(e => e.salaire)).toLocaleString() : 0}
              </div>
              <div style={styles.statSub}>Ariary</div>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.content}>

        {/* Message */}
        {message && (
          <div style={success ? styles.alertSuccess : styles.alertError}>
            {message}
          </div>
        )}

        {/* Formulaire modification */}
        {editEmp && (
          <div style={styles.editCard}>
            <h3 style={styles.editTitle}>Modifier l'employe</h3>
            <div style={styles.editFields}>
              <div style={styles.field}>
                <label style={styles.label}>Nom</label>
                <input
                  style={styles.input}
                  type="text"
                  value={editEmp.nom}
                  onChange={e => setEditEmp({...editEmp, nom: e.target.value})}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Salaire</label>
                <input
                  style={styles.input}
                  type="number"
                  value={editEmp.salaire}
                  onChange={e => setEditEmp({...editEmp, salaire: e.target.value})}
                />
              </div>
            </div>
            <div style={styles.editBtns}>
              <button style={styles.btnSave} onClick={handleModifier}>
                Sauvegarder
              </button>
              <button style={styles.btnCancel} onClick={() => setEditEmp(null)}>
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Tableau */}
        <div style={styles.tableCard}>
          <div style={styles.tableTop}>
            <div style={styles.tableTitle}>Tous les employes</div>
            <input
              style={styles.searchInput}
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={styles.thead}>
            <span>N</span>
            <span>Nom</span>
            <span>Salaire</span>
            <span>Observation</span>
            <span>Actions</span>
          </div>
          {filtered.map((emp, i) => (
            <div key={emp.numEmp} style={styles.trow}>
              <span><div style={styles.num}>{String(i+1).padStart(2,'0')}</div></span>
              <span style={styles.cellName}>{emp.nom}</span>
              <span style={styles.cellSalary}>{parseFloat(emp.salaire).toLocaleString()} Ar</span>
              <span>
                <span style={{...styles.badge, ...getBadge(emp.obs)}}>
                  {emp.obs}
                </span>
              </span>
              <span style={styles.btnWrap}>
                <button style={styles.btnEdit} onClick={() => setEditEmp(emp)}>
                  Modifier
                </button>
                <button style={styles.btnDel} onClick={() => handleSupprimer(emp.numEmp)}>
                  Supprimer
                </button>
              </span>
            </div>
          ))}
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
  alertSuccess: {
    background: '#dcfce7', color: '#14532d',
    border: '1px solid #bbf7d0', borderRadius: '10px',
    padding: '12px 16px', fontSize: '14px', fontWeight: '600',
    marginBottom: '16px', textAlign: 'center',
  },
  alertError: {
    background: '#fee2e2', color: '#991b1b',
    border: '1px solid #fecaca', borderRadius: '10px',
    padding: '12px 16px', fontSize: '14px', fontWeight: '600',
    marginBottom: '16px', textAlign: 'center',
  },
  editCard: {
    background: 'white', borderRadius: '16px', padding: '24px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 24px rgba(0,0,0,0.07)', marginBottom: '20px',
  },
  editTitle: { fontSize: '15px', fontWeight: '800', color: '#0f172a', marginBottom: '16px' },
  editFields: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '12px', fontWeight: '600', color: '#374151' },
  input: {
    padding: '10px 14px', borderRadius: '10px',
    border: '1px solid #e2e8f0', fontSize: '14px',
    outline: 'none', color: '#0f172a', background: '#f8fafc',
  },
  editBtns: { display: 'flex', gap: '10px' },
  btnSave: {
    padding: '9px 22px', background: '#16a34a',
    border: 'none', color: 'white', borderRadius: '30px',
    cursor: 'pointer', fontSize: '13px', fontWeight: '700',
    boxShadow: '0 2px 8px rgba(22,163,74,0.3)',
  },
  btnCancel: {
    padding: '9px 22px', background: '#f1f5f9',
    border: '1px solid #e2e8f0', color: '#64748b',
    borderRadius: '30px', cursor: 'pointer',
    fontSize: '13px', fontWeight: '600',
  },
  tableCard: {
    background: 'white', border: '1px solid #e2e8f0',
    borderRadius: '18px', overflow: 'hidden',
    boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
  },
  tableTop: {
    padding: '18px 20px', borderBottom: '1px solid #e2e8f0',
    display: 'flex', gap: '12px', alignItems: 'center',
  },
  tableTitle: { fontSize: '15px', fontWeight: '800', color: '#0f172a', marginRight: 'auto' },
  searchInput: {
    padding: '9px 16px', background: '#f8fafc',
    border: '1px solid #e2e8f0', borderRadius: '30px',
    color: '#0f172a', fontSize: '13px', outline: 'none', width: '220px',
  },
  thead: {
    display: 'grid',
    gridTemplateColumns: '56px 1fr 130px 130px 200px',
    padding: '11px 20px',
    background: '#f0fdf4',
    borderBottom: '1px solid #dcfce7',
    fontSize: '10px', color: '#14532d',
    fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px',
  },
  trow: {
    display: 'grid',
    gridTemplateColumns: '56px 1fr 130px 130px 200px',
    padding: '14px 20px',
    borderBottom: '1px solid #e2e8f0',
    alignItems: 'center', transition: 'background 0.15s',
  },
  num: {
    width: '30px', height: '30px', borderRadius: '8px',
    background: '#dcfce7', color: '#14532d',
    fontSize: '12px', fontWeight: '800',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  cellName: { fontSize: '13px', fontWeight: '700', color: '#0f172a' },
  cellSalary: { fontSize: '13px', fontWeight: '700', color: '#14532d' },
  badge: {
    display: 'inline-flex', padding: '5px 14px',
    borderRadius: '30px', fontSize: '11px', fontWeight: '700',
  },
  btnWrap: { display: 'flex', gap: '6px' },
  btnEdit: {
    padding: '7px 16px', background: '#16a34a',
    border: 'none', color: 'white', borderRadius: '30px',
    cursor: 'pointer', fontSize: '11px', fontWeight: '700',
    boxShadow: '0 2px 8px rgba(22,163,74,0.25)',
  },
  btnDel: {
    padding: '7px 16px', background: '#dcfce7',
    border: 'none', color: '#14532d', borderRadius: '30px',
    cursor: 'pointer', fontSize: '11px', fontWeight: '700',
  },
}

export default Liste
