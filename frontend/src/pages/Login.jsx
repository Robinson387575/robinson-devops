import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleLogin = async () => {
    try {
      const res = await fetch('http://localhost:8080/backend/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const data = await res.json()
      if (data.success) {
        localStorage.setItem('user', data.user)
        navigate('/liste')
      } else {
        setMessage(data.message)
      }
    } catch (err) {
      setMessage('Connexion echouee : serveur introuvable')
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logoWrap}>
          <div style={styles.logo}>GE</div>
        </div>
        <h2 style={{...styles.title, textTransform: 'uppercase'}}>CONNEXION</h2>
        <p style={styles.sub}>Accedez a votre espace de gestion</p>

        <div style={styles.field}>
          <label style={styles.label}>Nom d'utilisateur</label>
          <input
            style={styles.input}
            type="text"
            placeholder="admin"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Mot de passe</label>
          <input
            style={styles.input}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>

        <button style={styles.btn} onClick={handleLogin}>
          Se connecter
        </button>

        {message && <p style={styles.error}>{message}</p>}
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: '#f0fdf4',
  },
  card: {
    background: 'white',
    padding: '40px 36px',
    borderRadius: '20px',
    boxShadow: '0 8px 40px rgba(22,163,74,0.1)',
    border: '1px solid #dcfce7',
    width: '360px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  logoWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '8px',
  },
  logo: {
    width: '52px', height: '52px',
    background: 'linear-gradient(135deg, #22c55e, #14532d)',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '16px',
    fontWeight: '900',
    boxShadow: '0 4px 14px rgba(22,163,74,0.3)',
  },
  title: {
    textAlign: 'center',
    color: '#0f172a',
    fontSize: '22px',
    fontWeight: '800',
  },
  sub: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: '13px',
    marginBottom: '12px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    marginBottom: '8px',
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    padding: '11px 14px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    color: '#0f172a',
    background: '#f8fafc',
    transition: 'border-color 0.2s',
  },
  btn: {
    marginTop: '10px',
    padding: '12px',
    background: '#16a34a',
    border: 'none',
    borderRadius: '30px',
    color: 'white',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(22,163,74,0.3)',
  },
  error: {
    color: '#dc2626',
    fontSize: '13px',
    textAlign: 'center',
    marginTop: '6px',
  }
}

export default Login
