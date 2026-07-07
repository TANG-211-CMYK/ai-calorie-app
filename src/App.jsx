import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import SplashPage from './pages/SplashPage'
import OnboardingPage from './pages/OnboardingPage'
import HomePage from './pages/HomePage'
import CameraPage from './pages/CameraPage'
import ResultPage from './pages/ResultPage'
import HistoryPage from './pages/HistoryPage'
import RecipesPage from './pages/RecipesPage'
import ProfilePage from './pages/ProfilePage'
import WeightTrendPage from './pages/WeightTrendPage'
import SettingsPage from './pages/SettingsPage'

function AppLayout() {
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const visited = localStorage.getItem('hasVisited')
    if (visited === 'true') {
      setShowSplash(false)
    } else {
      const timer = setTimeout(() => {
        setShowSplash(false)
        localStorage.setItem('hasVisited', 'true')
      }, 2800)
      return () => clearTimeout(timer)
    }
  }, [])

  const [onboarded, setOnboarded] = useState(() => {
    return localStorage.getItem('onboarded') === 'true'
  })

  if (showSplash) return <SplashPage />

  if (!onboarded) {
    return <OnboardingPage onComplete={() => { setOnboarded(true); localStorage.setItem('onboarded', 'true') }} />
  }

  return (
    <Routes>
      <Route path='/' element={<HomePage />} />
      <Route path='/camera' element={<CameraPage />} />
      <Route path='/result' element={<ResultPage />} />
      <Route path='/history' element={<HistoryPage />} />
      <Route path='/recipes' element={<RecipesPage />} />
      <Route path='/profile' element={<ProfilePage />} />
      <Route path='/weight' element={<WeightTrendPage />} />
      <Route path='/settings' element={<SettingsPage />} />
    </Routes>
  )
}

export default function App() { return <AppLayout /> }

