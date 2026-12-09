import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import Ajout from './pages/Ajout'
import Liste from './pages/Liste'
import Bilan from './pages/Bilan'
import Navbar from './components/Navbar'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import bg1 from './assets/images/bg1.jpg'
import bg2 from './assets/images/bg2.jpg'

const BACKGROUND_IMAGES = [bg1, bg2]

function Layout() {
  const location = useLocation()
  const { isDark } = useTheme()
  const isAuth = Boolean(localStorage.getItem('user'))
  const isLogin = location.pathname === '/'
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const [activeBgIndex, setActiveBgIndex] = useState(0)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mediaQuery.matches) return undefined

    const interval = setInterval(() => {
      setActiveBgIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length)
    }, 3500)

    const handleMouseMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -18
      const ny = (e.clientY / window.innerHeight - 0.5) * -12
      setParallax({ x: nx, y: ny })
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => {
      clearInterval(interval)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  const targetOpacity = isDark
    ? !isAuth || isLogin
      ? 'opacity-50'
      : 'opacity-22'
    : !isAuth || isLogin
      ? 'opacity-35'
      : 'opacity-14'

  const scrimPrimary = isDark
    ? !isAuth || isLogin
      ? 'bg-gradient-to-r from-[#060911]/95 via-[#060911]/75 to-[#060911]/60'
      : 'bg-gradient-to-b from-[#060911]/92 via-[#060911]/88 to-[#060911]/96'
    : !isAuth || isLogin
      ? 'bg-gradient-to-r from-[#F4F7FB]/95 via-[#F4F7FB]/82 to-[#F4F7FB]/65'
      : 'bg-gradient-to-b from-[#F4F7FB]/94 via-[#F4F7FB]/90 to-[#F4F7FB]/96'

  const scrimBottom = isDark
    ? 'bg-gradient-to-t from-[#060911] via-transparent to-[#060911]/70'
    : 'bg-gradient-to-t from-[#F4F7FB] via-transparent to-[#F4F7FB]/70'

  return (
    <div className="relative min-h-screen bg-[#F4F7FB] dark:bg-[#060911] text-slate-900 dark:text-slate-100 overflow-x-hidden transition-colors duration-200">
      {/* Moving & Alternating Background Images + Ambient Light Sweep + Contrast Scrim */}
      <div className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
          }}
        >
          {BACKGROUND_IMAGES.map((src, index) => (
            <img
              key={src}
              src={src}
              alt=""
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover object-center animate-hero-motion transition-opacity duration-300 ease-out ${
                activeBgIndex === index ? targetOpacity : 'opacity-0'
              }`}
            />
          ))}
        </div>

        <div
          className={`absolute -inset-x-1/4 top-1/4 h-48 bg-gradient-to-r from-transparent ${
            isDark ? 'via-[#38BDF8]/15' : 'via-sky-500/12'
          } to-transparent blur-2xl animate-beam-drift`}
        />

        <div className={`absolute inset-0 transition-colors duration-200 ${scrimPrimary}`} />
        <div className={`absolute inset-0 transition-colors duration-200 ${scrimBottom}`} />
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
    <ThemeProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
