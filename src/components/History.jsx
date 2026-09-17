import React, { useState, useMemo } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Weight,
  Search,
  X,
  Calendar,
  Flame,
  MapPin,
  Copy,
  Filter
} from 'lucide-react'
import { GymBadge } from './ui/Plate'
import { getPlateColorKey, getPlateHex } from '../utils/plateColors'

/**
 * Historique amélioré - Vue claire par jour
 */
export default function History({ workoutData, onStartWorkout }) {
  const { workoutHistory, userSettings, gyms } = workoutData
  
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedDay, setExpandedDay] = useState(null)
  const [selectedGym, setSelectedGym] = useState(null) // Filtre par salle
  
  // Grouper par jour
  const historyByDay = useMemo(() => {
    const grouped = {}
    
    workoutHistory.forEach(workout => {
      workout.exercises?.forEach(exercise => {
        exercise.sets?.forEach(set => {
          if (set.completed !== false) {
            const dateKey = new Date(workout.date).toLocaleDateString('fr-FR')
            if (!grouped[dateKey]) {
              grouped[dateKey] = {
                date: workout.date,
                workoutId: workout.id,
                gymId: workout.gymId,
                duration: workout.duration,
                exercises: {},
                totalVolume: 0,
                totalSets: 0
              }
            }
            
            const exName = exercise.name || exercise.exerciseId
            if (!grouped[dateKey].exercises[exName]) {
              grouped[dateKey].exercises[exName] = {
                name: exName,
                sets: [],
                bestWeight: 0
              }
            }
            
            grouped[dateKey].exercises[exName].sets.push({
              weight: set.weight,
              reps: set.reps,
              notes: set.notes
            })
            
            if (set.weight > grouped[dateKey].exercises[exName].bestWeight) {
              grouped[dateKey].exercises[exName].bestWeight = set.weight
            }
            
            grouped[dateKey].totalVolume += (set.weight || 0) * (set.reps || 0)
            grouped[dateKey].totalSets++
          }
        })
      })
    })
    
    return Object.entries(grouped)
      .map(([dateKey, data]) => ({
        dateKey,
        ...data,
        exercisesList: Object.values(data.exercises)
      }))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [workoutHistory])
  
  // Filtrer par recherche et par salle
  const filteredHistory = useMemo(() => {
    let filtered = historyByDay
    
    // Filtre par salle
    if (selectedGym) {
      filtered = filtered.filter(day => day.gymId === selectedGym)
    }
    
    // Filtre par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(day => 
        day.exercisesList.some(ex => 
          ex.name.toLowerCase().includes(query)
        )
      ).map(day => ({
        ...day,
        exercisesList: day.exercisesList.filter(ex => 
          ex.name.toLowerCase().includes(query)
        )
      }))
    }
    
    return filtered
  }, [historyByDay, searchQuery, selectedGym])
  
  // Stats globales
  const globalStats = useMemo(() => {
    let totalDays = historyByDay.length
    let totalSets = 0
    let totalVolume = 0
    
    historyByDay.forEach(day => {
      totalSets += day.totalSets
      totalVolume += day.totalVolume
    })
    
    return { totalDays, totalSets, totalVolume }
  }, [historyByDay])
  
  return (
    <div className="h-full flex flex-col bg-dark-bg">
      {/* Header */}
      <header className="bg-dark-surface border-b border-dark-border p-4">
        <h1 className="text-xl font-bold mb-1 text-text-primary">Historique</h1>
        <p className="text-sm text-text-secondary">
          {globalStats.totalDays} jour{globalStats.totalDays > 1 ? 's' : ''} d'entraînement
        </p>

        {/* Stats rapides */}
        <div className="flex gap-5 mt-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-plate border border-plate-red/40 bg-plate-red/10 flex items-center justify-center flex-shrink-0">
              <Dumbbell size={16} className="text-plate-red" />
            </div>
            <div>
              <div className="font-display font-bold text-xl leading-none text-text-primary">{globalStats.totalSets}</div>
              <div className="text-xs text-text-secondary mt-0.5">séries</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-plate border border-plate-green/40 bg-plate-green/10 flex items-center justify-center flex-shrink-0">
              <Weight size={16} className="text-plate-green" />
            </div>
            <div>
              <div className="font-display font-bold text-xl leading-none text-text-primary">{Math.round(globalStats.totalVolume / 1000)}k</div>
              <div className="text-xs text-text-secondary mt-0.5">kg total</div>
            </div>
          </div>
        </div>
      </header>

      {/* Barre de recherche */}
      <div className="p-4 bg-dark-surface border-b border-dark-border space-y-3">
        {/* Recherche */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
          <input
            type="text"
            placeholder="Rechercher un exercice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-dark-bg border border-dark-border rounded-plate pl-10 pr-10 py-2.5 text-text-primary placeholder-text-tertiary focus:border-plate-red focus:outline-none focus:ring-2 focus:ring-plate-red/30 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Filtre par salle */}
        {gyms && gyms.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Filter size={16} className="text-text-secondary" />
              <span className="text-sm text-text-secondary">Filtrer par salle</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
              <button
                onClick={() => setSelectedGym(null)}
                className={`flex-shrink-0 px-4 py-2 rounded-plate whitespace-nowrap font-medium transition-all animate-tap min-h-touch ${
                  selectedGym === null
                    ? 'bg-dark-elevated text-text-primary border border-text-tertiary'
                    : 'bg-dark-bg text-text-secondary border border-dark-border'
                }`}
              >
                Toutes
              </button>
              {gyms.map(gym => (
                <button
                  key={gym.id}
                  onClick={() => setSelectedGym(gym.id)}
                  className="flex-shrink-0 animate-tap"
                >
                  <GymBadge
                    name={gym.name}
                    color={getPlateColorKey(gym.id, gyms)}
                    active={selectedGym === gym.id}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Liste par jour */}
      <div className="flex-1 overflow-y-auto">
        {filteredHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="w-16 h-16 rounded-full border-2 border-dark-border flex items-center justify-center mb-4">
              <Calendar size={28} className="text-text-tertiary" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-text-primary">Aucun historique</h3>
            <p className="text-text-secondary">
              {searchQuery ? `Aucun résultat pour "${searchQuery}"` : 'Commence à enregistrer tes séries !'}
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {filteredHistory.map((day) => (
              <DayCard
                key={day.dateKey}
                day={day}
                gyms={gyms}
                isExpanded={expandedDay === day.dateKey}
                onToggle={() => setExpandedDay(expandedDay === day.dateKey ? null : day.dateKey)}
                onRepeat={onStartWorkout}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Carte d'un jour
 */
function DayCard({ day, gyms, isExpanded, onToggle, onRepeat }) {
  const date = new Date(day.date)
  const isToday = new Date().toDateString() === date.toDateString()
  const isYesterday = new Date(Date.now() - 86400000).toDateString() === date.toDateString()
  
  // Le titre porte toujours la date réelle ; le badge "Aujourd'hui"/"Hier"
  // est l'indicateur relatif — jamais les deux disant la même chose.
  const dateLabel = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  const relativeLabel = isToday ? "Aujourd'hui" : isYesterday ? 'Hier' : null
  
  const gymName = gyms?.find(g => g.id === day.gymId)?.name
  const gymHex = day.gymId ? getPlateHex(day.gymId, gyms || []) : null

  const handleRepeat = () => {
    if (onRepeat) {
      // Créer une nouvelle séance avec les mêmes exercices
      const exercisesToRepeat = day.exercisesList.map(ex => ({
        exerciseId: ex.name,
        name: ex.name
      }))
      onRepeat(exercisesToRepeat, day.gymId)
    }
  }
  
  const formatDuration = (seconds) => {
    if (!seconds) return null
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${mins}min`
    return `${mins}min`
  }
  
  return (
    <div className="bg-dark-surface rounded-plate-lg overflow-hidden shadow-plate">
      {/* Header cliquable */}
      <button
        onClick={onToggle}
        className="w-full p-4 text-left animate-tap"
      >
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold capitalize text-text-primary">{dateLabel}</h3>
              {relativeLabel && (
                <span className="px-2 py-0.5 bg-plate-red/15 text-plate-red text-xs rounded-full font-medium">
                  {relativeLabel}
                </span>
              )}
              {gymName && (
                <span
                  className="flex items-center gap-1 px-2 py-0.5 text-xs rounded-full font-medium"
                  style={{ backgroundColor: `${gymHex}22`, color: gymHex }}
                >
                  <MapPin size={12} />
                  {gymName}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-1 text-sm text-text-secondary flex-wrap">
              <span>{day.exercisesList.length} exercice{day.exercisesList.length > 1 ? 's' : ''}</span>
              <span>•</span>
              <span>{day.totalSets} séries</span>
              {!!day.duration && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {formatDuration(day.duration)}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-right">
              <div className="font-display font-bold text-xl leading-none text-plate-red">{Math.round(day.totalVolume)} <span className="text-xs font-sans font-medium">kg</span></div>
              <div className="text-xs text-text-secondary mt-0.5">volume</div>
            </div>
            {isExpanded ? <ChevronUp size={20} className="text-text-secondary" /> : <ChevronDown size={20} className="text-text-secondary" />}
          </div>
        </div>
      </button>

      {/* Détails */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-3 animate-fade-in">
          {/* Bouton refaire séance */}
          {onRepeat && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleRepeat()
              }}
              className="w-full flex items-center justify-center gap-2 bg-plate-red/10 hover:bg-plate-red/20 text-plate-red py-3 rounded-plate transition-colors font-medium animate-tap min-h-touch"
            >
              <Copy size={18} />
              Refaire cette séance
            </button>
          )}

          {day.exercisesList.map((exercise, i) => (
            <div key={i} className="bg-dark-bg rounded-plate p-3 border border-dark-border">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-text-primary">{exercise.name}</h4>
                <div className="flex items-center gap-1 text-sm">
                  <Flame size={14} className="text-plate-yellow" />
                  <span className="font-display font-bold text-plate-red">{exercise.bestWeight} kg</span>
                </div>
              </div>
              <div className="space-y-1.5">
                {exercise.sets.map((set, j) => (
                  <div key={j} className="flex items-center gap-2">
                    <span className="px-3 py-1.5 bg-dark-surface rounded-plate text-sm font-display">
                      <span className="font-bold text-text-primary">{set.weight}</span>
                      <span className="text-text-secondary font-sans"> kg × </span>
                      <span className="font-bold text-text-primary">{set.reps}</span>
                    </span>
                    {set.notes && (
                      <span className="text-xs text-text-secondary italic flex-1 truncate">
                        "{set.notes}"
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
