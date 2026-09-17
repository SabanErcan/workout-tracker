import React from 'react'
import { PLATE_HEX, PLATE_KG } from '../../utils/plateColors'

/**
 * Primitives visuelles du système "Disques colorés".
 * La couleur porte toujours une donnée réelle (poids, salle, état) —
 * jamais de décoration. Voir .impeccable/surfaces/app-shell.md
 */

const SIZES = {
  sm: { box: 32, stroke: 2.5, font: 'text-[10px]' },
  md: { box: 44, stroke: 3, font: 'text-xs' },
  lg: { box: 64, stroke: 3.5, font: 'text-sm' },
  xl: { box: 96, stroke: 4, font: 'text-lg' },
}

// Anneau de disque — jamais un disque plein (évite l'effet "pastille générique")
export function PlateRing({ color = 'white', size = 'md', children, className = '' }) {
  const hex = PLATE_HEX[color] || PLATE_HEX.white
  const { box, stroke } = SIZES[size]
  return (
    <div
      className={`relative flex-shrink-0 flex items-center justify-center ${className}`}
      style={{ width: box, height: box }}
    >
      <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} className="absolute inset-0">
        <circle
          cx={box / 2}
          cy={box / 2}
          r={box / 2 - stroke / 2 - 1}
          fill="none"
          stroke={hex}
          strokeWidth={stroke}
          opacity={color === 'white' ? 0.9 : 1}
        />
      </svg>
      <div className="relative flex items-center justify-center w-full h-full">
        {children}
      </div>
    </div>
  )
}

// Badge salle : anneau + nom, teinte = identité de la salle
export function GymBadge({ name, color = 'white', size = 'md', active = false }) {
  const hex = PLATE_HEX[color] || PLATE_HEX.white
  return (
    <div
      className={`inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border transition-colors ${
        active ? 'bg-dark-elevated' : 'bg-transparent'
      }`}
      style={{ borderColor: active ? hex : '#2A2824' }}
    >
      <span
        className="w-3 h-3 rounded-full flex-shrink-0"
        style={{ backgroundColor: hex, boxShadow: active ? `0 0 0 3px ${hex}33` : 'none' }}
      />
      <span className={`text-sm font-medium truncate max-w-[10rem] ${active ? 'text-text-primary' : 'text-text-secondary'}`}>
        {name}
      </span>
    </div>
  )
}

// Bouton d'action primaire — le disque coloré comme CTA
export function PlateButton({
  color = 'red',
  size = 'md',
  onClick,
  children,
  className = '',
  disabled = false,
  type = 'button',
}) {
  const hex = PLATE_HEX[color] || PLATE_HEX.red
  const glow = {
    red: 'shadow-plate-glow-red',
    blue: 'shadow-plate-glow-blue',
    yellow: 'shadow-plate-glow-yellow',
    green: 'shadow-plate-glow-green',
    white: 'shadow-plate',
  }[color]

  const paddings = { sm: 'px-4 py-2 text-sm', md: 'px-5 py-3.5 text-base', lg: 'px-6 py-4 text-lg' }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`animate-tap font-semibold rounded-plate transition-all flex items-center justify-center gap-2 min-h-touch ${
        paddings[size]
      } ${disabled ? 'bg-dark-elevated text-text-tertiary cursor-not-allowed' : `${glow} text-dark-bg`} ${className}`}
      style={disabled ? undefined : { backgroundColor: color === 'white' ? '#F5F3EF' : hex }}
    >
      {children}
    </button>
  )
}

// Poids affiché comme un chiffre frappé sur plaque, en Barlow Condensed
export function PlateWeight({ value, unit = 'kg', size = 'lg', color = 'red', className = '' }) {
  const hex = PLATE_HEX[color] || PLATE_HEX.red
  const sizes = { sm: 'text-2xl', md: 'text-4xl', lg: 'text-6xl', xl: 'text-7xl' }
  return (
    <div className={`font-display font-bold leading-none ${sizes[size]} ${className}`} style={{ color: hex }}>
      {value}
      <span className="text-[0.4em] font-semibold ml-1 opacity-70">{unit}</span>
    </div>
  )
}

// Valeur fantôme — pour comparer d'autres salles derrière la valeur active (raise venu de operate-b-struck-cathode-gauze)
export function GhostValue({ children, className = '' }) {
  return <span className={`ghost-value ${className}`}>{children}</span>
}

export function plateKg(color) {
  return PLATE_KG[color]
}
