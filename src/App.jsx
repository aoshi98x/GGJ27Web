import React, { useState, useEffect } from 'react'
import LandingPage from './pages/LandingPage/LandingPage'
import RegistrationForm from './pages/RegistrationForm/RegistrationForm'
import GeneralRegistrationForm from './pages/GeneralRegistrationForm/GeneralRegistrationForm'
import AdminDashboard from './pages/AdminDashboard/AdminDashboard'

function App() {
  const getInitialView = () => {
    const hash = window.location.hash
    if (hash === '#admin') return 'admin'
    if (hash === '#registro') return 'register'
    if (hash === '#registro-general') return 'register-general'
    return 'landing'
  }

  const [currentView, setCurrentView] = useState(getInitialView)

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash
      if (hash === '#admin') {
        setCurrentView('admin')
      } else if (hash === '#registro') {
        setCurrentView('register')
      } else if (hash === '#registro-general') {
        setCurrentView('register-general')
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

  const navigateToGeneralRegister = () => {
    window.location.hash = 'registro-general'
    setCurrentView('register-general')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToAdmin = () => {
    window.location.hash = 'admin'
    setCurrentView('admin')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToLanding = () => {
    window.location.hash = ''
    setCurrentView('landing')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main>
      {currentView === 'admin' ? (
        <AdminDashboard onBack={navigateToLanding} />
      ) : currentView === 'register' ? (
        <RegistrationForm onBack={navigateToLanding} />
      ) : currentView === 'register-general' ? (
        <GeneralRegistrationForm onBack={navigateToLanding} />
      ) : (
        <LandingPage
          onGoToRegister={navigateToRegister}
          onGoToGeneralRegister={navigateToGeneralRegister}
          onGoToAdmin={navigateToAdmin}
        />
      )}
    </main>
  )
}

export default App
