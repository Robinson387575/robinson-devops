import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import Ajout from './pages/Ajout'
import Liste from './pages/Liste'
import Bilan from './pages/Bilan'
import Navbar from './components/Navbar'

function Layout() {
  const location = useLocation()
  const isAuth = localStorage.getItem('user')
  const isLogin = location.pathname === '/'

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {isAuth && !isLogin && <Navbar />}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/ajout" element={isAuth ? <Ajout /> : <Navigate to="/" />} />
        <Route path="/liste" element={isAuth ? <Liste /> : <Navigate to="/" />} />
        <Route path="/bilan" element={isAuth ? <Bilan /> : <Navigate to="/" />} />
      </Routes>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}

export default App
