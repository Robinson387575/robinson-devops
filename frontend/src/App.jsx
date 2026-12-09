import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import Ajout from './pages/Ajout'
import Liste from './pages/Liste'
import Bilan from './pages/Bilan'
import Navbar from './components/Navbar'

function Layout() {
  const location = useLocation()
  const isAuth = Boolean(localStorage.getItem('user'))
  const isLogin = location.pathname === '/'

  return (
    <div className="relative min-h-screen bg-[#060911] text-slate-100 overflow-x-hidden">
      {/* Global Background Image + Measured Dark Atmospheric Scrim */}
      <div className="fixed inset-0 z-0 pointer-events-none select-none" aria-hidden="true">
        <img
          src="/assets/aistudio/Employee_cb236aca.png"
          alt=""
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-center transition-opacity duration-500 ${
            !isAuth || isLogin ? 'opacity-45' : 'opacity-20'
          }`}
        />
        <div
          className={`absolute inset-0 ${
            !isAuth || isLogin
              ? 'bg-gradient-to-r from-[#060911]/95 via-[#060911]/78 to-[#060911]/65'
              : 'bg-gradient-to-b from-[#060911]/92 via-[#060911]/88 to-[#060911]/96'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060911] via-transparent to-[#060911]/70" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {isAuth && !isLogin && <Navbar />}

        <main
          className={
            isAuth && !isLogin
              ? 'flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8'
              : 'flex-1 flex flex-col'
          }
        >
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/ajout" element={isAuth ? <Ajout /> : <Navigate to="/" />} />
            <Route path="/liste" element={isAuth ? <Liste /> : <Navigate to="/" />} />
            <Route path="/bilan" element={isAuth ? <Bilan /> : <Navigate to="/" />} />
            <Route
              path="*"
              element={<Navigate to={isAuth ? '/liste' : '/'} replace />}
            />
          </Routes>
        </main>
      </div>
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
