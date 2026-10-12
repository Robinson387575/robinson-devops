import { Link, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/')
  }

  const user = localStorage.getItem('user')

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <div style={styles.brandLogo}>GE</div>
        <div style={styles.brandName}>
          Gestion <span style={styles.brandSpan}>Employes — Démo CI/CD</span>
        </div>
      </div>

      <div style={styles.links}>
        <Link to="/ajout" style={styles.linkAdd}>Ajouter</Link>
        <Link to="/liste" style={styles.link}>Liste</Link>
        <Link to="/bilan" style={styles.link}>Bilan</Link>
      </div>

      <div style={styles.right}>
        <div style={styles.user}>
          <div style={styles.avatar}>{user ? user.substring(0,2).toUpperCase() : 'AD'}</div>
          <span style={styles.userName}>{user || 'Admin'}</span>
        </div>
        <button onClick={handleLogout} style={styles.logout}>
          Deconnexion
        </button>
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 32px',
    height: '64px',
    background: 'white',
    borderBottom: '1px solid #e2e8f0',
    boxShadow: '0 1px 16px rgba(0,0,0,0.05)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  brandLogo: {
    width: '36px',
    height: '36px',
    background: 'linear-gradient(135deg, #22c55e, #14532d)',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: '900',
    fontSize: '13px',
    boxShadow: '0 2px 8px rgba(22,163,74,0.3)',
  },
  brandName: {
    fontSize: '15px',
    fontWeight: '800',
    color: '#0f172a',
  },
  brandSpan: {
    color: '#16a34a',
  },
  links: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
  },
  linkAdd: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: '700',
    padding: '8px 20px',
    borderRadius: '30px',
    background: '#16a34a',
    boxShadow: '0 2px 10px rgba(22,163,74,0.35)',
    transition: 'all 0.2s',
  },
  link: {
    color: '#64748b',
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: '500',
    padding: '8px 18px',
    borderRadius: '30px',
    transition: 'all 0.2s',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  user: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 14px 6px 6px',
    borderRadius: '30px',
    border: '1px solid #e2e8f0',
    background: 'white',
  },
  avatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #22c55e, #14532d)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '11px',
    fontWeight: '700',
  },
  userName: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#0f172a',
  },
  logout: {
    background: 'white',
    color: '#dc2626',
    border: '1px solid #fca5a5',
    fontSize: '13px',
    padding: '7px 16px',
    borderRadius: '30px',
    cursor: 'pointer',
    fontWeight: '600',
  },
}

export default Navbar
