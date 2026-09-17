import React, { useState, useCallback } from 'react'
import {
  Dumbbell,
  Plus,
  Check,
  Edit3,
  Trash2,
  MapPin,
  X
} from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import { GymBadge } from './ui/Plate'
import { getPlateColorKey, getPlateHex } from '../utils/plateColors'

/**
 * Composant pour gérer les salles de sport
 * Permet de créer, modifier, supprimer et choisir une salle active
 */
export default function GymSelector({ gyms, currentGym, onSelectGym, onUpdateGyms }) {
  const [showAddGym, setShowAddGym] = useState(false)
  const [editingGym, setEditingGym] = useState(null)
  
  const handleAddGym = useCallback((gymData) => {
    const newGym = {
      id: uuidv4(),
      ...gymData,
      createdAt: new Date().toISOString()
    }
    onUpdateGyms([...gyms, newGym])
    setShowAddGym(false)
  }, [gyms, onUpdateGyms])
  
  const handleUpdateGym = useCallback((gymId, updates) => {
    onUpdateGyms(gyms.map(g => g.id === gymId ? { ...g, ...updates } : g))
    setEditingGym(null)
  }, [gyms, onUpdateGyms])
  
  const handleDeleteGym = useCallback((gymId) => {
    onUpdateGyms(gyms.filter(g => g.id !== gymId))
    if (currentGym === gymId) {
      onSelectGym(null)
    }
  }, [gyms, currentGym, onUpdateGyms, onSelectGym])
  
  return (
    <div className="space-y-4">
      {/* Sélecteur rapide */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {/* Option "Aucune salle" */}
        <button
          onClick={() => onSelectGym(null)}
          className={`flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-plate font-medium transition-all animate-tap min-h-touch ${
            !currentGym
              ? 'bg-dark-elevated text-text-primary border border-text-tertiary'
              : 'bg-dark-elevated text-text-secondary border border-transparent hover:border-dark-border'
          }`}
        >
          <MapPin size={16} />
          Aucune salle
        </button>

        {gyms.map(gym => {
          const hex = getPlateHex(gym.id, gyms)
          const isActive = currentGym === gym.id
          return (
            <button
              key={gym.id}
              onClick={() => onSelectGym(gym.id)}
              className="flex-shrink-0 animate-tap"
            >
              <GymBadge
                name={gym.name}
                color={getPlateColorKey(gym.id, gyms)}
                active={isActive}
              />
            </button>
          )
        })}

        {/* Bouton ajouter */}
        <button
          onClick={() => setShowAddGym(true)}
          className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-plate bg-dark-elevated text-plate-red border border-transparent hover:border-dark-border transition-all animate-tap min-h-touch"
        >
          <Plus size={16} />
          Ajouter
        </button>
      </div>
      
      {/* Liste complète des salles (avec gestion) */}
      {gyms.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-text-secondary">Mes salles</h3>
          <div className="space-y-2">
            {gyms.map(gym => (
              <GymCard
                key={gym.id}
                gym={gym}
                gyms={gyms}
                isActive={currentGym === gym.id}
                onSelect={() => onSelectGym(gym.id)}
                onEdit={() => setEditingGym(gym)}
                onDelete={() => handleDeleteGym(gym.id)}
              />
            ))}
          </div>
        </div>
      )}
      
      {/* Modal ajouter salle */}
      {showAddGym && (
        <GymFormModal
          onSubmit={handleAddGym}
          onClose={() => setShowAddGym(false)}
        />
      )}
      
      {/* Modal éditer salle */}
      {editingGym && (
        <GymFormModal
          gym={editingGym}
          onSubmit={(data) => handleUpdateGym(editingGym.id, data)}
          onClose={() => setEditingGym(null)}
        />
      )}
    </div>
  )
}

// Carte de salle
function GymCard({ gym, gyms, isActive, onSelect, onEdit, onDelete }) {
  const hex = getPlateHex(gym.id, gyms)

  return (
    <div
      className={`p-3 rounded-plate-lg bg-dark-elevated border transition-all ${
        isActive ? '' : 'border-dark-border'
      }`}
      style={isActive ? { borderColor: hex, boxShadow: `0 0 0 1px ${hex}` } : undefined}
    >
      <div className="flex items-center justify-between">
        <button
          onClick={onSelect}
          className="flex-1 flex items-center gap-3 text-left min-h-touch"
        >
          <div
            className="w-10 h-10 rounded-plate flex items-center justify-center flex-shrink-0 border"
            style={{ borderColor: hex, backgroundColor: isActive ? `${hex}22` : 'transparent' }}
          >
            <Dumbbell size={18} style={{ color: hex }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{gym.name}</p>
            {gym.address && (
              <p className="text-xs text-text-secondary truncate">{gym.address}</p>
            )}
          </div>
          {isActive && <Check size={20} style={{ color: hex }} className="flex-shrink-0" />}
        </button>

        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={onEdit}
            className="p-2 text-text-secondary hover:text-text-primary rounded-plate transition-colors animate-tap"
            aria-label="Modifier la salle"
          >
            <Edit3 size={16} />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-text-secondary hover:text-plate-red rounded-plate transition-colors animate-tap"
            aria-label="Supprimer la salle"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {gym.notes && (
        <p className="mt-2 text-sm text-text-secondary">{gym.notes}</p>
      )}
    </div>
  )
}

// Modal formulaire salle
function GymFormModal({ gym, onSubmit, onClose }) {
  const [name, setName] = useState(gym?.name || '')
  const [address, setAddress] = useState(gym?.address || '')
  const [notes, setNotes] = useState(gym?.notes || '')
  
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    
    onSubmit({
      name: name.trim(),
      address: address.trim(),
      notes: notes.trim()
    })
  }
  
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/65 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-dark-surface rounded-t-plate-xl safe-area-bottom animate-slide-up shadow-plate-lg border-t border-dark-border">
        <div className="w-12 h-1 bg-dark-border rounded-full mx-auto mt-3" />

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-text-primary">
              {gym ? 'Modifier la salle' : 'Nouvelle salle'}
            </h3>
            <button type="button" onClick={onClose} className="p-1 -m-1 text-text-secondary hover:text-text-primary transition-colors animate-tap">
              <X size={24} />
            </button>
          </div>

          {/* Nom */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">
              Nom de la salle *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Basic Fit, Keep Cool, etc."
              required
              autoFocus
              className="w-full px-4 py-3 bg-dark-elevated rounded-plate text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-plate-red"
            />
          </div>

          {/* Adresse */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">
              Adresse (optionnel)
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 rue de la musculation"
              className="w-full px-4 py-3 bg-dark-elevated rounded-plate text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-plate-red"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">
              Notes (optionnel)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Équipements spécifiques, horaires, etc."
              rows={3}
              className="w-full px-4 py-3 bg-dark-elevated rounded-plate text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-plate-red resize-none"
            />
          </div>

          {/* Boutons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-dark-elevated text-text-secondary rounded-plate font-medium animate-tap min-h-touch"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 py-3 bg-plate-red text-dark-bg rounded-plate font-semibold shadow-plate-glow-red disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:bg-dark-elevated disabled:text-text-tertiary animate-tap min-h-touch"
            >
              {gym ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
