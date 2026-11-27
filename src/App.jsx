import React, { useState, useEffect } from 'react'
import LandingPage from './pages/LandingPage/LandingPage'
import RegistrationForm from './pages/RegistrationForm/RegistrationForm'

function App() {
  const [currentView, setCurrentView] = useState(() => {
    return window.location.hash === '#registro' ? 'register' : 'landing'
  })

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#registro') {
        setCurrentView('register')
      } else {
        setCurrentView('landing')
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigateToRegister = () => {
    window.location.hash = 'registro'
    setCurrentView('register')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToLanding = () => {
    window.location.hash = ''
    setCurrentView('landing')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main>
      {currentView === 'register' ? (
        <RegistrationForm onBack={navigateToLanding} />
      ) : (
        <LandingPage onGoToRegister={navigateToRegister} />
      )}
    </main>
  )
}

export default App
