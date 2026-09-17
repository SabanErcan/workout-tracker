import React, { useState, useRef } from 'react'
import {
  Bell,
  BellOff,
  Vibrate,
  Download,
  Upload,
  Trash2,
  ChevronRight,
  Smartphone,
  Info,
  Clock,
  Scale,
  Check,
  X,
  AlertTriangle,
  Dumbbell,
} from 'lucide-react'
import { exportToJSON, importFromJSON, getStorageUsage, clearAllData } from '../utils/storage'
import GymSelector from './GymSelector'
import GymComparison from './GymComparison'

/**
 * Réglages améliorés - Tout fonctionne !
 */
export default function Settings({ workoutData, canInstall, isInstalled, onInstall }) {
  const { userSettings, updateSetting, workoutHistory } = workoutData
  
  const [showImportModal, setShowImportModal] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [importResult, setImportResult] = useState(null)
  const [showSuccess, setShowSuccess] = useState(null)
  
  const fileInputRef = useRef(null)
  const storageUsage = getStorageUsage()
  
  // Export des données
  const handleExport = () => {
    try {
      const data = exportToJSON()
      const blob = new Blob(['﻿' + data], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `workout-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      setShowSuccess('Données exportées !')
      setTimeout(() => setShowSuccess(null), 2000)
    } catch (error) {
      console.error('Export error:', error)
    }
  }
  
  // Import des données
  const handleImport = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    try {
      const content = await file.text()
      const result = importFromJSON(content)
      setImportResult(result)
      setShowImportModal(true)
      
      if (result.success) {
        setTimeout(() => window.location.reload(), 1500)
      }
    } catch (error) {
      setImportResult({ success: false, error: 'Erreur de lecture du fichier' })
      setShowImportModal(true)
    }
    
    e.target.value = ''
  }
  
  // Clear all data
  const handleClearData = () => {
    clearAllData()
    window.location.reload()
  }
  
  return (
    <div className="h-full flex flex-col bg-dark-bg">
      {/* Header */}
      <header className="bg-dark-surface border-b border-dark-border p-4 pt-6 safe-area-top">
        <h1 className="text-xl font-bold text-text-primary">Réglages</h1>
      </header>

      {/* Success toast */}
      {showSuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-plate-green text-dark-bg px-4 py-2 rounded-plate font-medium flex items-center gap-2 animate-fade-in shadow-plate-lg">
          <Check size={18} />
          {showSuccess}
        </div>
      )}

      {/* Contenu */}
      <main className="flex-1 overflow-y-auto pb-24">
        {/* Section Unités */}
        <Section title="Préférences">
          {/* Unité de poids */}
          <SettingCard>
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-plate border border-dark-border bg-dark-elevated flex items-center justify-center flex-shrink-0">
                  <Scale size={20} className="text-text-secondary" />
                </div>
                <div>
                  <div className="font-medium text-text-primary">Unité de poids</div>
                  <div className="text-sm text-text-secondary">Kilogrammes ou livres</div>
                </div>
              </div>
              <div className="flex bg-dark-bg rounded-plate p-1 border border-dark-border">
                <button
                  onClick={() => updateSetting('weightUnit', 'kg')}
                  className={`px-4 py-2 rounded-plate text-sm font-medium transition-colors animate-tap ${
                    userSettings.weightUnit === 'kg'
                      ? 'bg-plate-red text-dark-bg'
                      : 'text-text-secondary'
                  }`}
                >
                  kg
                </button>
                <button
                  onClick={() => updateSetting('weightUnit', 'lbs')}
                  className={`px-4 py-2 rounded-plate text-sm font-medium transition-colors animate-tap ${
                    userSettings.weightUnit === 'lbs'
                      ? 'bg-plate-red text-dark-bg'
                      : 'text-text-secondary'
                  }`}
                >
                  lbs
                </button>
              </div>
            </div>
          </SettingCard>

        </Section>
        
        {/* Section Salles de Sport */}
        <Section title="Salles de Sport">
          <SettingCard>
            <div className="p-4">
              <GymSelector
                gyms={workoutData.gyms}
                currentGym={userSettings.currentGym}
                onSelectGym={workoutData.selectGym}
                onUpdateGyms={workoutData.updateGyms}
              />
            </div>
          </SettingCard>
          
          {/* Comparaison entre salles */}
          {workoutData.gyms.length > 0 && (
            <SettingCard>
              <div className="p-4">
                <GymComparison
                  workoutHistory={workoutHistory}
                  gyms={workoutData.gyms}
                  currentGym={userSettings.currentGym}
                />
              </div>
            </SettingCard>
          )}
        </Section>
        
        {/* Section Données */}
        <Section title="Données">
          {/* Usage stockage */}
          <SettingCard>
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-text-secondary">Espace utilisé</span>
                <span className="font-display font-semibold text-text-primary">{storageUsage}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${storageUsage}%` }}
                />
              </div>
              <p className="text-xs text-text-secondary mt-3 flex items-center gap-1">
                <Dumbbell size={12} />
                {workoutHistory.length} jour{workoutHistory.length !== 1 ? 's' : ''} enregistré{workoutHistory.length !== 1 ? 's' : ''}
              </p>
            </div>
          </SettingCard>

          {/* Export */}
          <SettingCard>
            <button
              onClick={handleExport}
              className="w-full flex items-center justify-between p-4 animate-tap"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-plate border border-dark-border bg-dark-elevated flex items-center justify-center flex-shrink-0">
                  <Download size={20} className="text-text-secondary" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-text-primary">Exporter les données</div>
                  <div className="text-sm text-text-secondary">Télécharger une sauvegarde</div>
                </div>
              </div>
              <ChevronRight size={20} className="text-text-secondary" />
            </button>
          </SettingCard>

          {/* Import */}
          <SettingCard>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-between p-4 animate-tap"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-plate border border-dark-border bg-dark-elevated flex items-center justify-center flex-shrink-0">
                  <Upload size={20} className="text-text-secondary" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-text-primary">Importer des données</div>
                  <div className="text-sm text-text-secondary">Restaurer une sauvegarde</div>
                </div>
              </div>
              <ChevronRight size={20} className="text-text-secondary" />
            </button>
          </SettingCard>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />

          {/* Clear data */}
          <SettingCard>
            <button
              onClick={() => setShowClearConfirm(true)}
              className="w-full flex items-center justify-between p-4 animate-tap"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-plate border border-plate-red/40 bg-plate-red/10 flex items-center justify-center flex-shrink-0">
                  <Trash2 size={20} className="text-plate-red" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-plate-red">Effacer toutes les données</div>
                  <div className="text-sm text-text-secondary">Supprimer tout définitivement</div>
                </div>
              </div>
            </button>
          </SettingCard>
        </Section>
        
        {/* Section App */}
        <Section title="Application">
          {!isInstalled && canInstall && (
            <SettingCard>
              <button
                onClick={onInstall}
                className="w-full flex items-center justify-between p-4 animate-tap"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-plate border border-plate-red/40 bg-plate-red/10 flex items-center justify-center flex-shrink-0">
                    <Smartphone size={20} className="text-plate-red" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-text-primary">Installer l'application</div>
                    <div className="text-sm text-text-secondary">Ajouter à l'écran d'accueil</div>
                  </div>
                </div>
                <ChevronRight size={20} className="text-text-secondary" />
              </button>
            </SettingCard>
          )}

          {isInstalled && (
            <SettingCard>
              <div className="flex items-center gap-3 p-4">
                <div className="w-10 h-10 rounded-plate border border-plate-green/40 bg-plate-green/10 flex items-center justify-center flex-shrink-0">
                  <Check size={20} className="text-plate-green" />
                </div>
                <div>
                  <div className="font-medium text-text-primary">Application installée</div>
                  <div className="text-sm text-text-secondary">Disponible sur l'écran d'accueil</div>
                </div>
              </div>
            </SettingCard>
          )}

          <SettingCard>
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-plate border border-dark-border bg-dark-elevated flex items-center justify-center flex-shrink-0">
                  <Info size={20} className="text-text-tertiary" />
                </div>
                <div>
                  <div className="font-medium text-text-primary">Version</div>
                  <div className="text-sm text-text-secondary">Workout Tracker</div>
                </div>
              </div>
              <span className="text-text-secondary font-display">1.0.0</span>
            </div>
          </SettingCard>
        </Section>
      </main>
      
      {/* Modal Import Result */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="bg-dark-surface rounded-plate-lg p-6 w-full max-w-sm shadow-plate-lg border border-dark-border animate-scale-in">
            <div
              className="w-14 h-14 mx-auto mb-4 rounded-plate border-2 flex items-center justify-center"
              style={{
                borderColor: importResult?.success ? '#3FA66B' : '#E5484D',
                backgroundColor: importResult?.success ? 'rgba(63,166,107,0.12)' : 'rgba(229,72,77,0.12)',
              }}
            >
              {importResult?.success ? (
                <Check size={26} className="text-plate-green" />
              ) : (
                <X size={26} className="text-plate-red" />
              )}
            </div>
            <h3 className="text-lg font-bold text-center mb-2 text-text-primary">
              {importResult?.success ? 'Import réussi' : 'Erreur'}
            </h3>
            <p className="text-center text-text-secondary mb-4">
              {importResult?.success
                ? 'Données importées. Rechargement...'
                : importResult?.error || 'Erreur lors de l\'import'
              }
            </p>
            {!importResult?.success && (
              <button
                onClick={() => setShowImportModal(false)}
                className="w-full py-3 bg-dark-elevated text-text-primary rounded-plate font-medium animate-tap min-h-touch"
              >
                Fermer
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal Clear Confirm */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="bg-dark-surface rounded-plate-lg p-6 w-full max-w-sm shadow-plate-lg border border-dark-border animate-scale-in">
            <div className="w-14 h-14 mx-auto mb-4 rounded-plate border-2 border-plate-red bg-plate-red/10 flex items-center justify-center">
              <AlertTriangle size={26} className="text-plate-red" />
            </div>
            <h3 className="text-lg font-bold text-center mb-2 text-text-primary">Tout supprimer ?</h3>
            <p className="text-center text-text-secondary mb-6">
              Cette action est irréversible. Toutes tes données seront perdues.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-3 bg-dark-elevated text-text-primary rounded-plate font-medium animate-tap min-h-touch"
              >
                Annuler
              </button>
              <button
                onClick={handleClearData}
                className="flex-1 py-3 bg-plate-red text-dark-bg rounded-plate font-semibold shadow-plate-glow-red animate-tap min-h-touch"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="mb-6">
      <h2 className="px-4 py-2 text-sm font-medium text-text-secondary uppercase tracking-wide">{title}</h2>
      <div className="space-y-2 px-4">
        {children}
      </div>
    </div>
  )
}

function SettingCard({ children }) {
  return (
    <div className="bg-dark-surface rounded-plate-lg overflow-hidden shadow-plate">
      {children}
    </div>
  )
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-14 h-8 rounded-full transition-colors relative flex-shrink-0 ${
        checked ? 'bg-plate-red' : 'bg-dark-bg border border-dark-border'
      }`}
    >
      <div className={`absolute top-1 w-6 h-6 bg-text-primary rounded-full transition-transform shadow-plate ${
        checked ? 'translate-x-7' : 'translate-x-1'
      }`} />
    </button>
  )
}
