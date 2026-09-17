import React, { useState, useEffect, useCallback } from 'react'
import {
  TrendingUp,
  Settings as SettingsIcon,
  Wifi,
  WifiOff,
  RefreshCw,
  Target
} from 'lucide-react'

import { useWorkoutData } from './hooks/useWorkoutData'
import { useServiceWorker } from './hooks/useServiceWorker'

import ExerciseTracker from './components/ExerciseTracker'
import Progress from './components/Progress'
import Settings from './components/Settings'

// Écrans de l'application — plus de notion de "séance", on ne logue
// que série par série depuis la fiche exercice (voir logQuickExercise).
const SCREENS = {
  EXERCISES: 'exercises',
  PROGRESS: 'progress',
  SETTINGS: 'settings',
}

function App() {
  const [currentScreen, setCurrentScreen] = useState(SCREENS.EXERCISES)

  const workoutData = useWorkoutData()

  const {
    isInstalled,
    canInstall,
    updateAvailable,
    isOnline,
    promptInstall,
    applyUpdate
  } = useServiceWorker()

  // Un seul monde visuel — sol caoutchouc noir, la couleur porte toujours une donnée.
  useEffect(() => {
    document.documentElement.classList.add('dark')
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', '#0B0A09')
    }
  }, [])

  // Gestion du bouton retour (Android)
  useEffect(() => {
    const handlePopState = (e) => {
      if (currentScreen !== SCREENS.EXERCISES) {
        e.preventDefault()
        setCurrentScreen(SCREENS.EXERCISES)
        window.history.pushState(null, '', window.location.href)
      }
    }

    window.history.pushState(null, '', window.location.href)
    window.addEventListener('popstate', handlePopState)

    return () => window.removeEventListener('popstate', handlePopState)
  }, [currentScreen])

  const navigate = useCallback((screen) => {
    setCurrentScreen(screen)
  }, [])

  const renderScreen = () => {
    switch (currentScreen) {
      case SCREENS.EXERCISES:
        return <ExerciseTracker workoutData={workoutData} />

      case SCREENS.PROGRESS:
        return <Progress workoutData={workoutData} />

      case SCREENS.SETTINGS:
        return (
          <Settings
            workoutData={workoutData}
            canInstall={canInstall}
            isInstalled={isInstalled}
            onInstall={promptInstall}
          />
        )

      default:
        return null
    }
  }

  return (
    // Le monde reste un écran de téléphone même dans une fenêtre large : plutôt
    // que d'étirer les cartes bord à bord, l'app se recentre dans un cadre
    // téléphone et laisse le sol caoutchouc combler les marges.
    <div className="min-h-screen min-h-[100dvh] bg-dark-bg">
    <div className="relative min-h-screen min-h-[100dvh] max-w-[560px] mx-auto bg-dark-bg text-text-primary flex flex-col md:border-x md:border-dark-border">
      {/* Notification de mise à jour disponible */}
      {updateAvailable && (
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[560px] z-50 bg-plate-red px-4 py-3 flex items-center justify-between safe-area-top animate-slide-down shadow-plate-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-dark-bg/20 rounded-full flex items-center justify-center animate-spin-slow">
              <RefreshCw size={16} className="text-dark-bg" />
            </div>
            <div>
              <div className="text-sm font-semibold text-dark-bg">Mise à jour disponible</div>
              <div className="text-xs text-dark-bg/80">Nouvelle version prête à installer</div>
            </div>
          </div>
          <button
            onClick={applyUpdate}
            className="px-4 py-2 bg-dark-bg text-plate-red rounded-plate text-sm font-semibold active:scale-95 transition-all"
          >
            Installer
          </button>
        </div>
      )}

      {/* Indicateur hors ligne */}
      {!isOnline && (
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[560px] z-40 bg-plate-yellow px-4 py-2.5 flex items-center justify-center gap-2 safe-area-top shadow-plate">
          <WifiOff size={16} className="text-dark-bg" />
          <span className="text-sm font-semibold text-dark-bg">Mode hors ligne — données sauvegardées localement</span>
        </div>
      )}

      {/* Contenu principal */}
      <main className={`flex-1 overflow-hidden ${updateAvailable ? 'pt-12' : ''} ${!isOnline && !updateAvailable ? 'pt-10' : ''}`}>
        {renderScreen()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[560px] border-t border-dark-border safe-area-bottom" style={{ backgroundColor: 'rgba(11,10,9,0.92)', backdropFilter: 'blur(20px)' }}>
        {(!isOnline || updateAvailable) && (
          <div className="absolute top-0 left-0 right-0 h-0.5">
            {!isOnline && <div className="h-full bg-plate-yellow" />}
            {updateAvailable && <div className="h-full bg-plate-red" />}
          </div>
        )}
        <div className="flex items-center h-16">
          <NavButton
            icon={Target}
            label="Exercices"
            isActive={currentScreen === SCREENS.EXERCISES}
            onClick={() => navigate(SCREENS.EXERCISES)}
          />
          <NavButton
            icon={TrendingUp}
            label="Progression"
            isActive={currentScreen === SCREENS.PROGRESS}
            onClick={() => navigate(SCREENS.PROGRESS)}
          />
          <NavButton
            icon={SettingsIcon}
            label="Réglages"
            isActive={currentScreen === SCREENS.SETTINGS}
            onClick={() => navigate(SCREENS.SETTINGS)}
          />
        </div>
      </nav>

      {/* Padding pour la nav bar */}
      <div className="h-16 pb-safe-bottom" />
    </div>
    </div>
  )
}

// Bouton de navigation — l'anneau de plaque rouge marque l'onglet actif
function NavButton({ icon: Icon, label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex-1 flex flex-col items-center justify-center h-full py-2 transition-all relative animate-tap"
    >
      <div
        className={`flex items-center justify-center w-11 h-11 rounded-full transition-all border ${
          isActive ? 'border-plate-red bg-plate-red/10' : 'border-transparent'
        }`}
      >
        <Icon
          size={20}
          strokeWidth={isActive ? 2.25 : 1.75}
          className={isActive ? 'text-plate-red' : 'text-text-secondary'}
        />
      </div>
      <span className={`text-[10px] mt-0.5 font-medium ${isActive ? 'text-plate-red' : 'text-text-secondary'}`}>
        {label}
      </span>
    </button>
  )
}

export default App
