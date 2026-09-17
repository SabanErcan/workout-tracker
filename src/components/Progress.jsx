import React, { useState } from 'react'
import { Clock, BarChart3 } from 'lucide-react'
import History from './History'
import ProgressCharts from './ProgressCharts'

/**
 * Écran "Progression" — regroupe l'historique chronologique et les
 * statistiques/records sous un seul onglet de nav, via un sélecteur interne.
 * (Avant la refonte, ces deux écrans existaient mais n'étaient reliés à
 * aucun bouton de navigation — inaccessibles. Voir DESIGN.md.)
 */
export default function Progress({ workoutData }) {
  const [tab, setTab] = useState('history')

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-4 pt-6 pb-2 safe-area-top bg-dark-bg">
        <div className="flex bg-dark-elevated border border-dark-border rounded-plate p-1 gap-1">
          <SegmentButton
            icon={Clock}
            label="Historique"
            active={tab === 'history'}
            onClick={() => setTab('history')}
          />
          <SegmentButton
            icon={BarChart3}
            label="Statistiques"
            active={tab === 'stats'}
            onClick={() => setTab('stats')}
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {tab === 'history' ? (
          <History workoutData={workoutData} />
        ) : (
          <ProgressCharts workoutData={workoutData} />
        )}
      </div>
    </div>
  )
}

function SegmentButton({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-plate text-sm font-semibold transition-all animate-tap min-h-touch ${
        active ? 'bg-plate-red text-dark-bg shadow-plate-glow-red' : 'text-text-secondary'
      }`}
    >
      <Icon size={16} />
      {label}
    </button>
  )
}
