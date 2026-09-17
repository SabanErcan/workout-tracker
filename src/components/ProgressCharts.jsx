import React, { useState, useMemo } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Flame,
  Award,
  Calendar,
  Dumbbell,
  Target,
  ChevronRight,
  ChevronLeft,
  Activity,
  BarChart3,
  Trophy,
  Clock,
  Zap
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { exerciseLibrary } from '../data/exercises/index.js'
import { PLATE_HEX } from '../utils/plateColors'

// Thème des graphiques recharts — tiré de la palette disques, jamais du défaut recharts
const CHART_GRID_COLOR = '#2A2824'
const CHART_AXIS_COLOR = '#6B665F'

function ChartTooltip({ active, payload, label, unit = 'kg' }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="bg-dark-elevated border border-dark-border rounded-plate px-3 py-2 shadow-plate-lg">
      <p className="text-xs text-text-secondary mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="font-display font-semibold text-sm" style={{ color: entry.color || PLATE_HEX.red }}>
          {entry.value} {unit}
        </p>
      ))}
    </div>
  )
}

/**
 * Page de statistiques et progression - Version améliorée avec heatmap et records
 */
export default function ProgressCharts({ workoutData }) {
  const { workoutHistory, userSettings } = workoutData
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [timeRange, setTimeRange] = useState('30') // 7, 30, 90, all
  const [viewMode, setViewMode] = useState('overview') // overview, calendar, records
  
  // Filtrer l'historique selon la période
  const filteredHistory = useMemo(() => {
    if (timeRange === 'all') return workoutHistory
    
    const days = parseInt(timeRange)
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)
    
    return workoutHistory.filter(w => new Date(w.date) >= cutoffDate)
  }, [workoutHistory, timeRange])
  
  // Stats globales
  const globalStats = useMemo(() => {
    const totalDays = new Set(workoutHistory.map(w => 
      new Date(w.date).toDateString()
    )).size
    
    let totalSets = 0
    let totalVolume = 0
    
    workoutHistory.forEach(w => {
      w.exercises?.forEach(ex => {
        ex.sets?.forEach(set => {
          if (set.completed) {
            totalSets++
            totalVolume += (set.weight || 0) * (set.reps || 0)
          }
        })
      })
    })
    
    return { totalDays, totalSets, totalVolume }
  }, [workoutHistory])
  
  // Progression par exercice
  const exerciseProgression = useMemo(() => {
    const progression = {}
    
    workoutHistory.forEach(w => {
      w.exercises?.forEach(ex => {
        if (!progression[ex.exerciseId]) {
          progression[ex.exerciseId] = {
            id: ex.exerciseId,
            name: ex.name,
            sessions: [],
            maxWeight: 0,
            totalVolume: 0,
            totalSets: 0
          }
        }
        
        let sessionVolume = 0
        let sessionMaxWeight = 0
        let sessionSets = 0
        
        ex.sets?.forEach(set => {
          if (set.completed) {
            sessionSets++
            sessionVolume += (set.weight || 0) * (set.reps || 0)
            sessionMaxWeight = Math.max(sessionMaxWeight, set.weight || 0)
          }
        })
        
        if (sessionSets > 0) {
          progression[ex.exerciseId].sessions.push({
            date: new Date(w.date),
            volume: sessionVolume,
            maxWeight: sessionMaxWeight,
            sets: sessionSets
          })
          progression[ex.exerciseId].totalVolume += sessionVolume
          progression[ex.exerciseId].totalSets += sessionSets
          progression[ex.exerciseId].maxWeight = Math.max(
            progression[ex.exerciseId].maxWeight,
            sessionMaxWeight
          )
        }
      })
    })
    
    // Calculer la progression (% d'augmentation)
    Object.values(progression).forEach(ex => {
      if (ex.sessions.length >= 2) {
        ex.sessions.sort((a, b) => a.date - b.date)
        const firstWeight = ex.sessions[0].maxWeight
        const lastWeight = ex.sessions[ex.sessions.length - 1].maxWeight
        ex.progressPercent = firstWeight > 0 
          ? ((lastWeight - firstWeight) / firstWeight * 100)
          : 0
      } else {
        ex.progressPercent = 0
      }
    })
    
    return Object.values(progression).sort((a, b) => b.totalVolume - a.totalVolume)
  }, [workoutHistory])
  
  // Top exercices
  const topExercises = exerciseProgression.slice(0, 10)
  
  // Calendrier d'activité (heatmap)
  const activityHeatmap = useMemo(() => {
    const days = {}
    const today = new Date()
    const startDate = new Date()
    startDate.setDate(today.getDate() - 90) // 90 derniers jours
    
    // Initialiser tous les jours à 0
    for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().split('T')[0]
      days[key] = { count: 0, volume: 0 }
    }
    
    // Compter les workouts
    workoutHistory.forEach(w => {
      const dateKey = new Date(w.date).toISOString().split('T')[0]
      if (days[dateKey]) {
        days[dateKey].count++
        days[dateKey].volume += w.totalVolume || 0
      }
    })
    
    return days
  }, [workoutHistory])
  
  // Records personnels
  const personalRecords = useMemo(() => {
    const records = []
    
    exerciseProgression.forEach(ex => {
      if (ex.sessions.length > 0) {
        ex.sessions.sort((a, b) => b.date - a.date)
        const recordSession = ex.sessions.reduce((max, s) => 
          s.maxWeight > max.maxWeight ? s : max
        )
        
        records.push({
          exerciseId: ex.id,
          exerciseName: ex.name,
          weight: recordSession.maxWeight,
          date: recordSession.date,
          isRecent: (new Date() - recordSession.date) < 7 * 24 * 60 * 60 * 1000 // 7 jours
        })
      }
    })
    
    return records.sort((a, b) => b.date - a.date).slice(0, 10)
  }, [exerciseProgression])
  
  // Streak (jours consécutifs)
  const currentStreak = useMemo(() => {
    if (workoutHistory.length === 0) return 0
    
    const sortedDates = [...new Set(workoutHistory.map(w => 
      new Date(w.date).toISOString().split('T')[0]
    ))].sort((a, b) => new Date(b) - new Date(a))
    
    let streak = 0
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]
    
    // Si pas d'entraînement aujourd'hui ni hier, streak = 0
    if (sortedDates[0] !== today && sortedDates[0] !== yesterdayStr) return 0
    
    for (let i = 0; i < sortedDates.length - 1; i++) {
      const current = new Date(sortedDates[i])
      const next = new Date(sortedDates[i + 1])
      const diffDays = Math.floor((current - next) / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) {
        streak++
      } else {
        break
      }
    }
    
    return streak + 1
  }, [workoutHistory])
  
  // Vue détail d'un exercice
  if (selectedExercise) {
    return <ExerciseProgressDetail 
      exercise={selectedExercise}
      onBack={() => setSelectedExercise(null)}
      userSettings={userSettings}
    />
  }
  
  return (
    <div className="h-full flex flex-col bg-dark-bg">
      {/* Header */}
      <header className="bg-dark-surface border-b border-dark-border p-4">
        <h1 className="text-xl font-bold mb-3 text-text-primary">Progression</h1>

        {/* Onglets de vue */}
        <div className="flex gap-2 mb-3 overflow-x-auto hide-scrollbar">
          {[
            { value: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
            { value: 'calendar', label: 'Calendrier', icon: Calendar },
            { value: 'records', label: 'Records', icon: Trophy }
          ].map(mode => {
            const Icon = mode.icon
            const isActive = viewMode === mode.value
            return (
              <button
                key={mode.value}
                onClick={() => setViewMode(mode.value)}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-plate text-sm font-medium whitespace-nowrap transition-all animate-tap min-h-touch ${
                  isActive
                    ? 'bg-plate-red text-dark-bg'
                    : 'bg-dark-bg text-text-secondary border border-dark-border'
                }`}
              >
                <Icon size={16} />
                {mode.label}
              </button>
            )
          })}
        </div>

        {/* Sélecteur de période (seulement pour vue d'ensemble) */}
        {viewMode === 'overview' && (
          <div className="flex gap-2 overflow-x-auto hide-scrollbar">
            {[
              { value: '7', label: '7j' },
              { value: '30', label: '30j' },
              { value: '90', label: '3 mois' },
              { value: 'all', label: 'Tout' }
            ].map(range => (
              <button
                key={range.value}
                onClick={() => setTimeRange(range.value)}
                className={`flex-shrink-0 px-4 py-2 rounded-plate text-sm font-medium whitespace-nowrap transition-all animate-tap min-h-touch ${
                  timeRange === range.value
                    ? 'bg-dark-elevated text-text-primary border border-text-tertiary'
                    : 'bg-dark-bg text-text-secondary border border-dark-border'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        )}
      </header>
      
      {/* Contenu */}
      <main className="flex-1 overflow-y-auto pb-24">
        {workoutHistory.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full border-2 border-dark-border flex items-center justify-center">
              <BarChart3 size={28} className="text-text-tertiary" />
            </div>
            <h3 className="font-bold text-lg mb-2 text-text-primary">Pas encore de données</h3>
            <p className="text-text-secondary">
              Commence à t'entraîner pour voir ta progression !
            </p>
          </div>
        ) : (
          <>
            {/* Vue d'ensemble */}
            {viewMode === 'overview' && (
              <>
                {/* Stats globales avec streak */}
                <div className="p-4">
                  <div className="grid grid-cols-4 gap-3">
                    <StatCard
                      icon={<Calendar size={18} />}
                      label="Jours"
                      value={globalStats.totalDays}
                    />
                    <StatCard
                      icon={<Dumbbell size={18} />}
                      label="Séries"
                      value={globalStats.totalSets}
                    />
                    <StatCard
                      icon={<Flame size={18} />}
                      label="Volume"
                      value={`${(globalStats.totalVolume / 1000).toFixed(1)}t`}
                    />
                    <StatCard
                      icon={<Zap size={18} />}
                      label="Série"
                      value={currentStreak > 0 ? `${currentStreak}j` : '0'}
                      color={currentStreak > 0 ? 'green' : 'neutral'}
                    />
                  </div>
                </div>

                {/* Progression par exercice */}
                <div className="px-4 pb-4">
                  <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-text-primary">
                    <Activity size={20} className="text-plate-red" />
                    Progression des exercices
                  </h2>

                  {topExercises.length === 0 ? (
                    <div className="bg-dark-surface rounded-plate-lg p-6 text-center text-text-secondary">
                      Aucun exercice enregistré
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {topExercises.map(ex => (
                        <ExerciseProgressCard
                          key={ex.id}
                          exercise={ex}
                          onClick={() => setSelectedExercise(ex)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
            
            {/* Vue calendrier (heatmap) */}
            {viewMode === 'calendar' && (
              <div className="p-4">
                <div className="bg-dark-surface rounded-plate-lg p-4 mb-4 shadow-plate">
                  <h2 className="text-lg font-bold mb-2 text-text-primary">Activité des 90 derniers jours</h2>
                  <p className="text-sm text-text-secondary mb-4 flex items-center gap-1.5">
                    {currentStreak > 0 && <Flame size={14} className="text-plate-yellow" />}
                    {currentStreak > 0 ? `${currentStreak} jour${currentStreak > 1 ? 's' : ''} d'affilée` : 'Pas de série en cours'}
                  </p>
                  <ActivityHeatmap data={activityHeatmap} />
                </div>

                <div className="bg-dark-surface rounded-plate-lg p-4 shadow-plate">
                  <h3 className="font-bold mb-3 text-text-primary">Légende</h3>
                  <div className="flex items-center gap-4 text-sm flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-sm bg-dark-bg border border-dark-border"></div>
                      <span className="text-text-secondary">Aucun</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-sm bg-plate-red/30"></div>
                      <span className="text-text-secondary">Léger</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-sm bg-plate-red/60"></div>
                      <span className="text-text-secondary">Moyen</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-sm bg-plate-red"></div>
                      <span className="text-text-secondary">Intense</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Vue records */}
            {viewMode === 'records' && (
              <div className="p-4">
                <div className="bg-dark-surface rounded-plate-lg p-4 mb-4 shadow-plate border border-dark-border">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-plate border-2 border-plate-yellow flex items-center justify-center flex-shrink-0">
                      <Trophy size={22} className="text-plate-yellow" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-text-primary">Records personnels</h2>
                      <p className="text-sm text-text-secondary">{personalRecords.length} exercices</p>
                    </div>
                  </div>
                </div>

                {personalRecords.length === 0 ? (
                  <div className="bg-dark-surface rounded-plate-lg p-6 text-center text-text-secondary">
                    Aucun record enregistré
                  </div>
                ) : (
                  <div className="space-y-2">
                    {personalRecords.map((record, i) => (
                      <div key={i} className="bg-dark-surface rounded-plate-lg p-4 shadow-plate">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-semibold text-text-primary">{record.exerciseName}</h3>
                              {record.isRecent && (
                                <span className="px-2 py-0.5 bg-plate-green/15 text-plate-green text-xs rounded-full font-medium">
                                  Nouveau
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-text-secondary">
                              {new Date(record.date).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="font-display font-bold text-2xl leading-none text-plate-yellow">{record.weight} <span className="text-sm font-sans font-medium">kg</span></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

/**
 * Carte de stat simple
 */
// La couleur d'une tuile de stat ne se justifie que pour un vrai statut
// (progrès positif/négatif) ou la convention "record = jaune" déjà utilisée
// partout ailleurs — jamais pour décorer une simple liste de métriques
// (Color-Is-Data Rule, voir DESIGN.md).
const STAT_COLOR_CLASSES = {
  neutral: { border: 'border-dark-border', bg: 'bg-dark-elevated', text: 'text-text-secondary' },
  red: { border: 'border-plate-red/40', bg: 'bg-plate-red/10', text: 'text-plate-red' },
  yellow: { border: 'border-plate-yellow/40', bg: 'bg-plate-yellow/10', text: 'text-plate-yellow' },
  green: { border: 'border-plate-green/40', bg: 'bg-plate-green/10', text: 'text-plate-green' },
}

function StatCard({ icon, label, value, color = 'neutral' }) {
  const c = STAT_COLOR_CLASSES[color] || STAT_COLOR_CLASSES.neutral
  return (
    <div className="bg-dark-surface rounded-plate-lg p-4 shadow-plate">
      <div className={`w-10 h-10 rounded-plate flex items-center justify-center mb-2 border ${c.border} ${c.bg} ${c.text}`}>
        {icon}
      </div>
      <div className="font-display font-bold text-2xl leading-none mb-1 text-text-primary">{value}</div>
      <div className="text-sm text-text-secondary">{label}</div>
    </div>
  )
}

/**
 * Carte de progression d'un exercice
 */
function ExerciseProgressCard({ exercise, onClick }) {
  const trend = exercise.progressPercent > 0 ? 'up' : exercise.progressPercent < 0 ? 'down' : 'neutral'

  return (
    <button
      onClick={onClick}
      className="w-full bg-dark-surface rounded-plate-lg p-4 flex items-center gap-4 hover:bg-dark-elevated transition-colors animate-tap shadow-plate"
    >
      {/* Info */}
      <div className="flex-1 text-left min-w-0">
        <h3 className="font-semibold truncate mb-1 text-text-primary">{exercise.name}</h3>
        <div className="flex items-center gap-3 text-sm text-text-secondary">
          <span>{exercise.totalSets} séries</span>
          <span>•</span>
          <span>{(exercise.totalVolume / 1000).toFixed(1)}t volume</span>
        </div>
      </div>

      {/* Progression */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="text-right">
          <div className="font-display font-bold text-lg leading-none text-text-primary">{exercise.maxWeight} kg</div>
          {exercise.progressPercent !== 0 && (
            <div className={`text-xs flex items-center justify-end gap-1 mt-1 ${
              trend === 'up' ? 'text-plate-green' : 'text-plate-red'
            }`}>
              {trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(exercise.progressPercent).toFixed(0)}%
            </div>
          )}
        </div>
        <ChevronRight size={20} className="text-text-secondary" />
      </div>
    </button>
  )
}

/**
 * Heatmap d'activité (calendrier) — intensité réelle par jour, teintée en plate-red
 */
function ActivityHeatmap({ data }) {
  const days = Object.entries(data).slice(-90) // 90 derniers jours
  const maxCount = Math.max(...days.map(([, d]) => d.count), 1)

  // Grouper par semaine
  const weeks = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }

  return (
    <div className="overflow-x-auto hide-scrollbar">
      <div className="inline-flex gap-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-1">
            {week.map(([date, dayData]) => {
              const intensity = dayData.count === 0 ? 0 : Math.ceil((dayData.count / maxCount) * 3)
              const colorClass = [
                'bg-dark-bg border border-dark-border',
                'bg-plate-red/30',
                'bg-plate-red/60',
                'bg-plate-red'
              ][intensity]

              return (
                <div
                  key={date}
                  className={`w-3 h-3 rounded-sm ${colorClass} transition-transform hover:scale-125`}
                  title={`${new Date(date).toLocaleDateString('fr-FR')} - ${dayData.count} workout${dayData.count > 1 ? 's' : ''}`}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Vue détail de progression d'un exercice
 */
function ExerciseProgressDetail({ exercise, onBack, userSettings }) {
  // Trier les sessions par date
  const sessions = useMemo(() => {
    return [...exercise.sessions].sort((a, b) => a.date - b.date)
  }, [exercise.sessions])
  
  // Stats
  const firstSession = sessions[0]
  const lastSession = sessions[sessions.length - 1]
  const avgWeight = sessions.reduce((sum, s) => sum + s.maxWeight, 0) / sessions.length
  const totalProgress = firstSession ? lastSession.maxWeight - firstSession.maxWeight : 0

  // Données du graphique recharts
  const chartData = useMemo(() => sessions.map(s => ({
    label: new Date(s.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
    weight: s.maxWeight,
  })), [sessions])

  return (
    <div className="h-full flex flex-col bg-dark-bg">
      {/* Header */}
      <header className="bg-dark-surface border-b border-dark-border p-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-plate-red mb-3 animate-tap"
        >
          <ChevronLeft size={20} />
          <span>Retour</span>
        </button>
        <h1 className="text-xl font-bold text-text-primary">{exercise.name}</h1>
        <p className="text-sm text-text-secondary">{sessions.length} séances enregistrées</p>
      </header>

      {/* Contenu */}
      <main className="flex-1 overflow-y-auto pb-24">
        {/* Stats rapides */}
        <div className="p-4">
          <div className="grid grid-cols-3 gap-3 mb-4">
            <StatCard
              icon={<Award size={18} />}
              label="Record"
              value={`${exercise.maxWeight} kg`}
              color="yellow"
            />
            <StatCard
              icon={<Target size={18} />}
              label="Moyenne"
              value={`${avgWeight.toFixed(1)} kg`}
            />
            <StatCard
              icon={<TrendingUp size={18} />}
              label="Progrès"
              value={totalProgress > 0 ? `+${totalProgress} kg` : `${totalProgress} kg`}
              color={totalProgress > 0 ? 'green' : 'red'}
            />
          </div>
        </div>

        {/* Graphique */}
        <div className="px-4 pb-4">
          <h2 className="text-lg font-bold mb-3 text-text-primary">Évolution du poids max</h2>
          <div className="bg-dark-surface rounded-plate-lg p-4 shadow-plate">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke={CHART_AXIS_COLOR}
                  tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: CHART_GRID_COLOR }}
                />
                <YAxis
                  stroke={CHART_AXIS_COLOR}
                  tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(245, 243, 239, 0.04)' }} />
                <Bar dataKey="weight" fill={PLATE_HEX.red} radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Historique des séances */}
        <div className="px-4 pb-4">
          <h2 className="text-lg font-bold mb-3 text-text-primary">Historique</h2>
          <div className="space-y-2">
            {sessions.slice().reverse().map((session, i) => (
              <div key={i} className="bg-dark-surface rounded-plate-lg p-4 shadow-plate">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-text-primary">
                    {new Date(session.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long'
                    })}
                  </span>
                  <span className="text-sm text-text-secondary">
                    {session.sets} série{session.sets > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="text-sm text-text-secondary mb-1">Poids max</div>
                    <div className="font-display font-bold text-xl leading-none text-plate-red">{session.maxWeight} kg</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-text-secondary mb-1">Volume</div>
                    <div className="font-display font-bold text-xl leading-none text-text-primary">{(session.volume / 1000).toFixed(1)}t</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
