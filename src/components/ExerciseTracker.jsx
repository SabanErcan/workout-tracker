import React, { useState, useMemo, useCallback, useEffect } from 'react'
import {
  ChevronLeft,
  Plus,
  TrendingUp,
  Clock,
  Target,
  Search,
  X,
  Check,
  ChevronRight,
  Flame,
  History,
  Star,
  MapPin,
  Shield,
  Layers,
  ChevronsUp,
  Dumbbell,
  Activity,
  Zap,
} from 'lucide-react'

import { exerciseLibrary } from '../data/exercises/index.js'
import { loadData, saveData, STORAGE_KEYS } from '../utils/storage.js'
import { toDisplay, toKg } from '../utils/units'
import { getPlateColorKey, getPlateHex, PLATE_HEX } from '../utils/plateColors'
import { PlateRing } from './ui/Plate'

// Teinte unique pour les catégories de navigation — la couleur ne porte de
// sens réel que pour le poids/la salle, jamais pour du chrome de navigation.
const CATEGORY_ACCENT = PLATE_HEX.red

// Catégories musculaires — rendus anatomiques réels (voir public/muscles/)
const MUSCLE_CATEGORIES = [
  { id: 'chest', name: 'Pectoraux', icon: Shield, accent: CATEGORY_ACCENT, image: '/muscles/chest.webp', muscles: ['Chest'] },
  { id: 'back', name: 'Dos', icon: Layers, accent: CATEGORY_ACCENT, image: '/muscles/back.webp', muscles: ['Back'] },
  { id: 'shoulders', name: 'Épaules', icon: ChevronsUp, accent: CATEGORY_ACCENT, image: '/muscles/shoulders.webp', muscles: ['Shoulders'] },
  { id: 'arms', name: 'Bras', icon: Dumbbell, accent: CATEGORY_ACCENT, image: '/muscles/arms.webp', muscles: ['Biceps', 'Triceps', 'Forearms'] },
  { id: 'legs', name: 'Jambes', icon: Zap, accent: CATEGORY_ACCENT, image: '/muscles/legs.webp', muscles: ['Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Adductors'] },
  { id: 'core', name: 'Abdos', icon: Target, accent: CATEGORY_ACCENT, image: '/muscles/core.webp', muscles: ['Core', 'Abs'] },
]

/**
 * Composant principal - Vue par exercice
 */
export default function ExerciseTracker({ workoutData }) {
  const { workoutHistory, logQuickSet, getExerciseHistory, gyms, userSettings } = workoutData
  
  // États
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddSet, setShowAddSet] = useState(false)
  
  // Favoris
  const [favorites, setFavorites] = useState(() => 
    loadData(STORAGE_KEYS.FAVORITE_EXERCISES, [])
  )
  
  // Compteur d'usage des exercices
  const [exerciseUsage, setExerciseUsage] = useState(() => 
    loadData(STORAGE_KEYS.EXERCISE_USAGE, {})
  )
  
  // Sauvegarder les favoris quand ils changent
  useEffect(() => {
    saveData(STORAGE_KEYS.FAVORITE_EXERCISES, favorites)
  }, [favorites])
  
  // Calculer l'usage à partir de l'historique
  useEffect(() => {
    const usage = {}
    workoutHistory.forEach(workout => {
      workout.exercises?.forEach(ex => {
        const key = ex.exerciseId || ex.name
        usage[key] = (usage[key] || 0) + 1
      })
    })
    setExerciseUsage(usage)
    saveData(STORAGE_KEYS.EXERCISE_USAGE, usage)
  }, [workoutHistory])
  
  // Toggle favori
  const toggleFavorite = useCallback((exerciseId) => {
    setFavorites(prev => {
      if (prev.includes(exerciseId)) {
        return prev.filter(id => id !== exerciseId)
      }
      return [...prev, exerciseId]
    })
  }, [])
  
  // Exercices favoris
  const favoriteExercises = useMemo(() => {
    return exerciseLibrary.filter(ex => favorites.includes(ex.id))
  }, [favorites])
  
  // Exercices filtrés par catégorie et triés par usage
  const exercisesByCategory = useMemo(() => {
    const grouped = {}
    MUSCLE_CATEGORIES.forEach(cat => {
      // Filtrer par catégorie
      let exercises = exerciseLibrary.filter(ex => 
        cat.muscles.includes(ex.category?.primary)
      )
      
      // Trier par usage (les plus utilisés en premier)
      exercises = exercises.sort((a, b) => {
        const usageA = exerciseUsage[a.id] || 0
        const usageB = exerciseUsage[b.id] || 0
        return usageB - usageA // Ordre décroissant
      })
      
      grouped[cat.id] = exercises
    })
    return grouped
  }, [exerciseUsage])
  
  // Recherche globale
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return []
    const query = searchQuery.toLowerCase()
    return exerciseLibrary.filter(ex => 
      ex.name?.toLowerCase().includes(query) ||
      ex.nameTranslations?.fr?.toLowerCase().includes(query) ||
      ex.aliases?.some(a => a.toLowerCase().includes(query))
    ).slice(0, 20)
  }, [searchQuery])
  
  // Historique d'un exercice spécifique
  const exerciseHistory = useMemo(() => {
    if (!selectedExercise) return []
    
    // Parcourir l'historique pour trouver cet exercice
    const history = []
    workoutHistory.forEach(workout => {
      workout.exercises?.forEach(ex => {
        if (ex.exerciseId === selectedExercise.id || ex.name === selectedExercise.name) {
          ex.sets?.forEach(set => {
            if (set.completed) {
              history.push({
                date: workout.date,
                weight: set.weight,
                reps: set.reps,
                workoutId: workout.id,
                exerciseId: ex.exerciseId,
                timestamp: set.timestamp,
                gymId: workout.gymId || null,
              })
            }
          })
        }
      })
    })
    
    // Trier par date décroissante
    return history.sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [selectedExercise, workoutHistory])
  
  const currentGymId = userSettings?.currentGym || null

  // Record et dernière perf ne doivent JAMAIS mélanger deux salles : le même
  // exercice peut avoir une charge très différente d'une salle à l'autre
  // (câbles, machines, chargement différents) à force égale. On les calcule
  // donc sur la salle active uniquement — la section "Par salle" plus bas
  // reste le seul endroit où les autres salles apparaissent, explicitement.
  const gymHistory = useMemo(() => {
    if (!currentGymId) return exerciseHistory
    return exerciseHistory.filter(h => h.gymId === currentGymId)
  }, [exerciseHistory, currentGymId])

  // Meilleur record (1RM estimé) — sur la salle active uniquement
  const personalRecord = useMemo(() => {
    if (!gymHistory.length) return null

    let best = { weight: 0, reps: 0, estimated1RM: 0 }
    gymHistory.forEach(h => {
      // Formule Epley pour estimer 1RM
      const estimated1RM = h.weight * (1 + h.reps / 30)
      if (estimated1RM > best.estimated1RM) {
        best = { ...h, estimated1RM }
      }
    })
    return best
  }, [gymHistory])

  // Dernière performance — sur la salle active uniquement
  const lastPerformance = gymHistory[0] || null

  // Vue détail exercice - PRIORITAIRE
  if (selectedExercise) {
    return (
      <ExerciseDetail
        exercise={selectedExercise}
        history={exerciseHistory}
        personalRecord={personalRecord}
        lastPerformance={lastPerformance}
        workoutData={workoutData}
        gyms={gyms}
        currentGym={currentGymId}
        onBack={() => {
          setSelectedExercise(null)
        }}
      />
    )
  }
  
  // Vue recherche
  if (searchQuery) {
    return (
      <div className="h-full flex flex-col">
        <header className="bg-dark-surface border-b border-dark-border p-4 pt-6 safe-area-top">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder="Rechercher un exercice..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="w-full bg-dark-bg border border-dark-border rounded-plate pl-10 pr-10 py-3 text-text-primary placeholder-text-tertiary focus:border-plate-red focus:outline-none transition-colors"
            />
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {searchResults.length === 0 ? (
            <div className="p-8 text-center text-text-secondary">
              Aucun exercice trouvé pour "{searchQuery}"
            </div>
          ) : (
            <div className="divide-y divide-dark-border">
              {searchResults.map(ex => (
                <ExerciseListItem
                  key={ex.id}
                  exercise={ex}
                  workoutHistory={workoutHistory}
                  isFavorite={favorites.includes(ex.id)}
                  onToggleFavorite={() => toggleFavorite(ex.id)}
                  weightUnit={userSettings?.weightUnit}
                  onClick={() => {
                    setSelectedExercise(ex)
                    setSearchQuery('')
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }
  
  // Vue liste exercices d'une catégorie
  if (selectedCategory) {
    const exercises = exercisesByCategory[selectedCategory.id] || []
    
    return (
      <div className="h-full flex flex-col">
        <header className="bg-dark-surface border-b border-dark-border p-4 pt-6 safe-area-top">
          <button
            onClick={() => setSelectedCategory(null)}
            className="flex items-center gap-2 text-plate-red mb-2 animate-tap"
          >
            <ChevronLeft size={20} />
            <span>Retour</span>
          </button>
          <div className="flex items-center gap-3">
            {(() => { const Icon = selectedCategory.icon; return (
              <PlateRing color="red" size="md">
                <Icon size={20} strokeWidth={1.75} className="text-plate-red" />
              </PlateRing>
            ) })()}
            <div>
              <h1 className="text-xl font-bold text-text-primary">{selectedCategory.name}</h1>
              <p className="text-sm text-text-secondary font-display">{exercises.length} exercices</p>
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto">
          <div className="divide-y divide-dark-border">
            {exercises.map(ex => (
              <ExerciseListItem
                key={ex.id}
                exercise={ex}
                workoutHistory={workoutHistory}
                isFavorite={favorites.includes(ex.id)}
                onToggleFavorite={() => toggleFavorite(ex.id)}
                weightUnit={userSettings?.weightUnit}
                onClick={() => setSelectedExercise(ex)}
              />
            ))}
          </div>
        </div>
      </div>
    )
  }
  
  // Vue catégories (accueil)
  if (!selectedCategory && !searchQuery) {
    return (
      <div className="h-full flex flex-col">
        {/* Header */}
        <header className="bg-dark-surface border-b border-dark-border p-4 pt-6 safe-area-top">
          <h1 className="text-xl font-bold text-text-primary">Exercices</h1>
          <p className="text-sm text-text-secondary">Choisis un muscle pour suivre tes progrès</p>
        </header>

        {/* Barre de recherche */}
        <div className="p-4 bg-dark-surface">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={20} />
            <input
              type="text"
              placeholder="Rechercher un exercice..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-bg border border-dark-border rounded-plate pl-10 pr-4 py-3 text-text-primary placeholder-text-tertiary focus:border-plate-red focus:outline-none transition-colors"
            />
          </div>
        </div>
        
        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Section Favoris */}
          {favoriteExercises.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-text-primary">
                <Star size={20} className="text-plate-yellow fill-plate-yellow" />
                Favoris
              </h2>
              <div className="space-y-2">
                {favoriteExercises.map(ex => (
                  <FavoriteExerciseItem
                    key={ex.id}
                    exercise={ex}
                    workoutHistory={workoutHistory}
                    isFavorite={true}
                    onToggleFavorite={() => toggleFavorite(ex.id)}
                    weightUnit={userSettings?.weightUnit}
                    onClick={() => setSelectedExercise(ex)}
                  />
                ))}
              </div>
            </div>
          )}
          
          {/* Grille des catégories — l'anatomie porte la distinction, l'anneau rouge porte l'action */}
          <h2 className="text-sm font-semibold uppercase tracking-widest text-text-secondary mb-3">Groupes musculaires</h2>
          <div className="grid grid-cols-2 gap-3">
            {MUSCLE_CATEGORIES.map(cat => {
              const exerciseCount = exercisesByCategory[cat.id]?.length || 0
              const Icon = cat.icon
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat)}
                  className="animate-tap bg-dark-surface rounded-plate-lg text-left overflow-hidden relative border border-dark-border shadow-plate"
                  style={{ minHeight: '148px' }}
                >
                  {/* Rendu anatomique — motif dominant, pas décoratif */}
                  <img
                    src={cat.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="absolute bottom-0 right-0 h-[132px] w-auto opacity-80 pointer-events-none select-none"
                    style={{ maskImage: 'linear-gradient(to left, black 60%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to left, black 60%, transparent 100%)' }}
                  />
                  {/* Text content */}
                  <div className="relative z-10 p-4 flex flex-col" style={{ minHeight: '148px' }}>
                    <PlateRing color="red" size="sm" className="mb-auto">
                      <Icon size={16} strokeWidth={1.75} className="text-plate-red" />
                    </PlateRing>
                    <div className="mt-3">
                      <h3 className="font-bold text-sm leading-tight text-text-primary">{cat.name}</h3>
                      <p className="text-xs text-text-secondary mt-0.5 font-display">{exerciseCount} exos</p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
          
          {/* Exercices récents */}
          <RecentExercises
            workoutHistory={workoutHistory}
            weightUnit={userSettings?.weightUnit}
            onSelect={(ex) => {
              const found = exerciseLibrary.find(e => e.id === ex.exerciseId || e.name === ex.name)
              if (found) setSelectedExercise(found)
            }}
          />
        </div>
      </div>
    )
  }
  
  return null
}

/**
 * Item d'exercice dans la liste
 */
function ExerciseListItem({ exercise, workoutHistory, onClick, isFavorite, onToggleFavorite, weightUnit = 'kg' }) {
  // Trouver la dernière perf
  let lastWeight = null
  let lastReps = null
  
  for (const workout of workoutHistory) {
    for (const ex of workout.exercises || []) {
      if (ex.exerciseId === exercise.id || ex.name === exercise.name) {
        const lastSet = ex.sets?.filter(s => s.completed).pop()
        if (lastSet) {
          lastWeight = lastSet.weight
          lastReps = lastSet.reps
          break
        }
      }
    }
    if (lastWeight) break
  }
  
  return (
    <button
      onClick={onClick}
      className="w-full p-4 flex items-center gap-3 bg-dark-surface/30 hover:bg-dark-surface transition-colors text-left"
    >
      {/* Icône favori (cliquable pour toggle) */}
      <div 
        onClick={(e) => {
          e.stopPropagation()
          onToggleFavorite?.()
        }}
        className="flex-shrink-0 cursor-pointer hover:scale-110 transition-transform"
      >
        <Star
          size={20}
          className={isFavorite ? 'text-plate-yellow fill-plate-yellow' : 'text-text-secondary'}
        />
      </div>

      {/* Info exercice */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold truncate text-text-primary">
          {exercise.nameTranslations?.fr || exercise.name}
        </h3>
        <p className="text-sm text-text-secondary truncate">
          {exercise.equipment?.type || 'Libre'}
        </p>
      </div>

      {/* Stats */}
      {lastWeight && (
        <div className="text-right flex-shrink-0 font-display">
          <div className="font-bold text-plate-red">{toDisplay(lastWeight, weightUnit)} {weightUnit}</div>
          <div className="text-xs text-text-secondary">{lastReps} reps</div>
        </div>
      )}

      <ChevronRight size={20} className="text-text-secondary flex-shrink-0" />
    </button>
  )
}

/**
 * Item favori sur la page d'accueil
 */
function FavoriteExerciseItem({ exercise, workoutHistory, onClick, isFavorite, onToggleFavorite, weightUnit = 'kg' }) {
  // Trouver la dernière perf
  let lastWeight = null
  let lastReps = null
  
  for (const workout of workoutHistory) {
    for (const ex of workout.exercises || []) {
      if (ex.exerciseId === exercise.id || ex.name === exercise.name) {
        const lastSet = ex.sets?.filter(s => s.completed).pop()
        if (lastSet) {
          lastWeight = lastSet.weight
          lastReps = lastSet.reps
          break
        }
      }
    }
    if (lastWeight) break
  }
  
  return (
    <div className="bg-dark-surface rounded-plate-lg overflow-hidden shadow-plate">
      <button
        onClick={onClick}
        className="w-full p-4 flex items-center gap-3 text-left touch-feedback transition-colors"
      >
        {/* Étoile favori (non cliquable, juste affichage) */}
        <div className="flex-shrink-0">
          <Star
            size={20}
            className="text-plate-yellow fill-plate-yellow"
          />
        </div>

        {/* Info exercice */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate text-text-primary">
            {exercise.nameTranslations?.fr || exercise.name}
          </h3>
          <p className="text-sm text-text-secondary truncate">
            {exercise.equipment?.type || 'Libre'}
          </p>
        </div>

        {/* Stats */}
        {lastWeight && (
          <div className="text-right flex-shrink-0 font-display">
            <div className="font-bold text-plate-red">{toDisplay(lastWeight, weightUnit)} {weightUnit}</div>
            <div className="text-xs text-text-secondary">{lastReps} reps</div>
          </div>
        )}

        <ChevronRight size={20} className="text-text-secondary flex-shrink-0" />
      </button>
    </div>
  )
}

/**
 * Exercices récents
 */
function RecentExercises({ workoutHistory, onSelect, weightUnit = 'kg' }) {
  const recentExercises = useMemo(() => {
    const seen = new Set()
    const recent = []
    
    for (const workout of workoutHistory.slice(0, 10)) {
      for (const ex of workout.exercises || []) {
        if (!seen.has(ex.exerciseId) && ex.sets?.some(s => s.completed)) {
          seen.add(ex.exerciseId)
          recent.push({
            ...ex,
            date: workout.date,
            lastSet: ex.sets.filter(s => s.completed).pop()
          })
        }
        if (recent.length >= 5) break
      }
      if (recent.length >= 5) break
    }
    
    return recent
  }, [workoutHistory])
  
  if (recentExercises.length === 0) return null
  
  return (
    <div className="mt-6">
      <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-text-primary">
        <History size={20} className="text-plate-red" />
        Récents
      </h2>
      <div className="space-y-2">
        {recentExercises.map((ex, i) => (
          <button
            key={`${ex.exerciseId}-${i}`}
            onClick={() => onSelect(ex)}
            className="animate-tap touch-feedback w-full bg-dark-surface rounded-plate-lg p-4 flex items-center gap-4 text-left shadow-plate"
          >
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate text-text-primary">{ex.name}</h3>
              <p className="text-xs text-text-secondary">
                {new Date(ex.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
              </p>
            </div>
            {ex.lastSet && (
              <div className="text-right font-display">
                <div className="font-bold text-plate-red">{toDisplay(ex.lastSet.weight, weightUnit)} {weightUnit}</div>
                <div className="text-xs text-text-secondary">{ex.lastSet.reps} reps</div>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * Vue détail d'un exercice avec historique et ajout rapide
 */
function ExerciseDetail({ exercise, history, personalRecord, lastPerformance, workoutData, gyms, currentGym, onBack }) {
  const weightUnit = workoutData.userSettings?.weightUnit || 'kg'
  const [showAddSet, setShowAddSet] = useState(false)
  const [weight, setWeight] = useState(
    lastPerformance?.weight != null ? toDisplay(lastPerformance.weight, weightUnit).toString() : ''
  )
  const [reps, setReps] = useState(lastPerformance?.reps?.toString() || '')
  const [sets, setSets] = useState('1')
  // Salle vers laquelle logger cette série — distincte du "currentGym" global,
  // pour ne jamais mélanger les charges de deux salles par oubli de changement
  // dans les réglages (voir logGym / handleAddSet).
  const [logGym, setLogGym] = useState(currentGym)
  const currentGymName = useMemo(
    () => (currentGym ? gyms?.find(g => g.id === currentGym)?.name : null),
    [currentGym, gyms]
  )

  // À l'ouverture du sheet, retombe sur la salle active, ou l'unique salle
  // enregistrée s'il n'y en a qu'une — jamais une sélection périmée.
  useEffect(() => {
    if (showAddSet) {
      setLogGym(currentGym || (gyms?.length === 1 ? gyms[0].id : null))
    }
  }, [showAddSet, currentGym, gyms])

  // Dernière perf par salle (history trié du plus récent au plus ancien)
  const gymStats = useMemo(() => {
    if (!gyms || gyms.length === 0) return []
    const seen = {}
    for (const h of history) {
      if (!h.gymId) continue
      if (seen[h.gymId]) continue
      seen[h.gymId] = {
        gymId: h.gymId,
        gymName: gyms.find(g => g.id === h.gymId)?.name ?? h.gymId,
        weight: h.weight,
        reps: h.reps,
        date: h.date,
      }
    }
    return Object.values(seen)
  }, [history, gyms])
  
  // Fonction pour ajouter une série rapide
  const handleAddSet = () => {
    if (!weight || !reps) return

    const numSets = parseInt(sets) || 1

    workoutData.logQuickExercise({
      exerciseId: exercise.id,
      name: exercise.nameTranslations?.fr || exercise.name,
      weight: toKg(parseFloat(weight), weightUnit),
      reps: parseInt(reps),
      sets: numSets,
      date: new Date().toISOString(),
      gymId: logGym,
    })

    setShowAddSet(false)
  }
  
  // Grouper l'historique par jour
  const historyByDay = useMemo(() => {
    const grouped = {}
    history.forEach(h => {
      const dateKey = new Date(h.date).toLocaleDateString('fr-FR')
      if (!grouped[dateKey]) {
        grouped[dateKey] = { date: h.date, sets: [] }
      }
      grouped[dateKey].sets.push(h)
    })
    return Object.values(grouped).slice(0, 20)
  }, [history])
  
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="bg-dark-surface border-b border-dark-border p-4 pt-6 safe-area-top">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-plate-red mb-3 animate-tap"
        >
          <ChevronLeft size={20} />
          <span>Retour</span>
        </button>
        <h1 className="text-xl font-bold text-text-primary">
          {exercise.nameTranslations?.fr || exercise.name}
        </h1>
        <p className="text-sm text-text-secondary">
          {exercise.equipment?.type || 'Poids libre'} &bull; {exercise.category?.primary}
        </p>
      </header>
      
      {/* Stats rapides */}
      <div className="px-4 pt-4 pb-2 space-y-3">

        {/* Par salle — la salle active est frappée au premier plan, les autres restent fantômes derrière */}
        {gymStats.length > 0 ? (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <MapPin size={14} className="text-text-secondary" />
              <span className="text-xs uppercase tracking-widest text-text-secondary font-semibold">Par salle</span>
            </div>
            <div className="space-y-2">
              {[...gymStats]
                .sort((a, b) => (a.gymId === currentGym ? -1 : b.gymId === currentGym ? 1 : 0))
                .map(({ gymId, gymName, weight: w, reps: r }) => {
                  const colorKey = getPlateColorKey(gymId, gyms)
                  const hex = getPlateHex(gymId, gyms)
                  const isActive = gymId === currentGym
                  return (
                    <div
                      key={gymId}
                      className={`flex items-center gap-3 rounded-plate-lg px-4 py-3 border ${
                        isActive ? 'bg-dark-elevated animate-strike-in' : 'bg-dark-surface ghost-value'
                      }`}
                      style={{ borderColor: isActive ? hex : '#2A2824' }}
                    >
                      <PlateRing color={colorKey} size="sm" />
                      <div className="flex-1 min-w-0">
                        <div className={`text-xs font-semibold truncate ${isActive ? '' : 'text-text-secondary'}`} style={isActive ? { color: hex } : undefined}>
                          {gymName}
                        </div>
                        <div className="text-xs text-text-secondary mt-0.5">dernière fois</div>
                      </div>
                      <div className="text-right font-display">
                        <span className="text-2xl font-bold" style={{ color: isActive ? hex : undefined }}>
                          {toDisplay(w, weightUnit)}
                        </span>
                        <span className="text-sm text-text-secondary ml-1">{weightUnit}</span>
                        <div className="text-xs text-text-secondary">&times; {r} reps</div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        ) : (
          /* Record + Dernier côte à côte si pas encore de données par salle */
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-dark-surface rounded-plate-lg p-4 border border-plate-yellow/30 shadow-plate">
              <div className="flex items-center gap-2 mb-2">
                <Flame size={16} className="text-plate-yellow" />
                <span className="text-xs text-text-secondary uppercase tracking-wide">
                  Record{currentGymName ? ` · ${currentGymName}` : ''}
                </span>
              </div>
              {personalRecord ? (
                <>
                  <div className="text-2xl font-bold font-display text-plate-yellow">{toDisplay(personalRecord.weight, weightUnit)} {weightUnit}</div>
                  <div className="text-sm text-text-secondary font-display">&times; {personalRecord.reps} reps</div>
                </>
              ) : (
                <div className="text-text-secondary text-sm">Aucun</div>
              )}
            </div>
            <div className="bg-dark-surface rounded-plate-lg p-4 border border-dark-border shadow-plate">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={16} className="text-plate-red" />
                <span className="text-xs text-text-secondary uppercase tracking-wide">
                  Dernier{currentGymName ? ` · ${currentGymName}` : ''}
                </span>
              </div>
              {lastPerformance ? (
                <>
                  <div className="text-2xl font-bold font-display text-text-primary">{toDisplay(lastPerformance.weight, weightUnit)} {weightUnit}</div>
                  <div className="text-sm text-text-secondary font-display">&times; {lastPerformance.reps} reps</div>
                </>
              ) : (
                <div className="text-text-secondary text-sm">Aucun</div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Bouton ajouter */}
      <div className="px-4 mb-4">
        <button
          onClick={() => setShowAddSet(true)}
          className="animate-tap w-full bg-plate-red text-dark-bg rounded-plate py-4 font-bold flex items-center justify-center gap-2 min-h-touch shadow-plate-glow-red"
        >
          <Plus size={20} />
          Ajouter une série
        </button>
      </div>

      {/* Historique */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-text-primary">
          <TrendingUp size={20} className="text-plate-red" />
          Historique
        </h2>

        {historyByDay.length === 0 ? (
          <div className="text-center py-8 text-text-secondary">
            <Target size={48} className="mx-auto mb-3 opacity-50" />
            <p>Aucune donnée pour cet exercice</p>
            <p className="text-sm">Ajoute ta première série !</p>
          </div>
        ) : (
          <div className="space-y-3">
            {historyByDay.map((day, i) => (
              <div key={i} className="bg-dark-surface rounded-plate-lg p-4 shadow-plate">
                <div className="text-sm text-text-secondary mb-2">
                  {new Date(day.date).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long'
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  {day.sets.map((set, j) => {
                    const hex = set.gymId ? getPlateHex(set.gymId, gyms) : null
                    return (
                      <div
                        key={j}
                        className="group flex items-center gap-1.5 bg-dark-bg pl-3 pr-1.5 py-2 rounded-plate text-sm font-display"
                      >
                        {hex && (
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: hex }} />
                        )}
                        <span className="font-bold text-text-primary">{toDisplay(set.weight, weightUnit)}</span>
                        <span className="text-text-secondary"> {weightUnit} &times; </span>
                        <span className="font-bold text-text-primary">{set.reps}</span>
                        <button
                          onClick={() => workoutData.deleteLoggedSet(set.workoutId, set.exerciseId, set.timestamp)}
                          aria-label="Supprimer cette série"
                          className="ml-1 w-6 h-6 flex items-center justify-center rounded-full text-text-tertiary hover:text-plate-red hover:bg-plate-red/10 active:scale-90 transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Modal ajout série */}
      {showAddSet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center modal-backdrop">
          <div className="w-full max-w-lg bg-dark-surface rounded-t-plate-xl p-6 animate-slide-up safe-area-bottom shadow-plate-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text-primary">Nouvelle série</h2>
              <button onClick={() => setShowAddSet(false)} className="p-2 text-text-secondary animate-tap">
                <X size={24} />
              </button>
            </div>
            {/* Salle de cette série — toujours confirmée ici pour ne jamais mélanger
                les charges de deux salles par oubli de changement dans les réglages */}
            {gyms && gyms.length > 1 && (
              <div className="mb-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <MapPin size={12} className="text-text-secondary" />
                  <span className="text-xs uppercase tracking-widest text-text-secondary font-semibold">Cette série est faite à</span>
                </div>
                <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
                  {gyms.map(gym => {
                    const colorKey = getPlateColorKey(gym.id, gyms)
                    const hex = getPlateHex(gym.id, gyms)
                    const isActive = logGym === gym.id
                    return (
                      <button
                        key={gym.id}
                        type="button"
                        onClick={() => {
                          setLogGym(gym.id)
                          if (gym.id !== currentGym) workoutData.selectGym(gym.id)
                        }}
                        className={`flex-shrink-0 flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border transition-all animate-tap ${
                          isActive ? 'bg-dark-elevated' : 'bg-transparent'
                        }`}
                        style={{ borderColor: isActive ? hex : '#2A2824' }}
                      >
                        <PlateRing color={colorKey} size="sm" />
                        <span className="text-sm font-medium whitespace-nowrap" style={{ color: isActive ? hex : undefined }}>
                          {gym.name}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            {gyms && gyms.length === 1 && logGym && (() => {
              const gym = gyms[0]
              const colorKey = getPlateColorKey(logGym, gyms)
              const hex = getPlateHex(logGym, gyms)
              return (
                <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-plate bg-dark-elevated border" style={{ borderColor: `${hex}55` }}>
                  <PlateRing color={colorKey} size="sm">
                    <MapPin size={12} style={{ color: hex }} />
                  </PlateRing>
                  <span className="text-sm font-medium" style={{ color: hex }}>{gym.name}</span>
                </div>
              )
            })()}

            <div className="space-y-4">
              {/* Poids */}
              <div>
                <label className="block text-sm text-text-secondary mb-2">Poids (kg)</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setWeight(w => String(Math.max(0, (parseFloat(w) || 0) - 2.5)))}
                    className="animate-tap w-14 h-14 bg-dark-elevated rounded-plate text-xl font-bold text-text-primary min-h-touch min-w-touch"
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="flex-1 min-w-0 bg-dark-bg border border-dark-border rounded-plate text-center text-2xl font-bold font-display text-text-primary focus:border-plate-red focus:outline-none transition-colors"
                    placeholder="0"
                  />
                  <button
                    onClick={() => setWeight(w => String((parseFloat(w) || 0) + 2.5))}
                    className="animate-tap w-14 h-14 bg-dark-elevated rounded-plate text-xl font-bold text-text-primary min-h-touch min-w-touch"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Reps */}
              <div>
                <label className="block text-sm text-text-secondary mb-2">Répétitions</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setReps(r => String(Math.max(1, (parseInt(r) || 0) - 1)))}
                    className="animate-tap w-14 h-14 bg-dark-elevated rounded-plate text-xl font-bold text-text-primary min-h-touch min-w-touch"
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    className="flex-1 min-w-0 bg-dark-bg border border-dark-border rounded-plate text-center text-2xl font-bold font-display text-text-primary focus:border-plate-red focus:outline-none transition-colors"
                    placeholder="0"
                  />
                  <button
                    onClick={() => setReps(r => String((parseInt(r) || 0) + 1))}
                    className="animate-tap w-14 h-14 bg-dark-elevated rounded-plate text-xl font-bold text-text-primary min-h-touch min-w-touch"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Nombre de séries */}
              <div>
                <label className="block text-sm text-text-secondary mb-2">Nombre de séries identiques</label>
                <div className="flex gap-2 justify-center">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      onClick={() => setSets(String(n))}
                      className={`animate-tap w-12 h-12 rounded-plate font-bold font-display transition-colors ${
                        sets === String(n)
                          ? 'bg-plate-red text-dark-bg'
                          : 'bg-dark-elevated text-text-secondary'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bouton valider */}
              <button
                onClick={handleAddSet}
                disabled={!weight || !reps}
                className="animate-tap w-full bg-plate-red text-dark-bg rounded-plate py-4 font-bold flex items-center justify-center gap-2 min-h-touch shadow-plate-glow-red disabled:shadow-none disabled:bg-dark-elevated disabled:text-text-tertiary disabled:cursor-not-allowed mt-4"
              >
                <Check size={20} />
                Enregistrer {sets !== '1' ? `${sets} séries` : '1 série'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
