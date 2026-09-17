// Code couleur des disques olympiques : chaque salle porte une teinte,
// exactement comme un disque bumper porte son poids. Voir .impeccable/surfaces/app-shell.md

export const PLATE_COLORS = ['red', 'blue', 'yellow', 'green', 'white']

export const PLATE_HEX = {
  red: '#E5484D',
  blue: '#3B82C4',
  yellow: '#E8B93B',
  green: '#3FA66B',
  white: '#EDE9E3',
}

export const PLATE_KG = {
  red: 25,
  blue: 20,
  yellow: 15,
  green: 10,
  white: 5,
}

// Attribution stable : un même gymId retombe toujours sur la même couleur.
export function getPlateColorKey(gymId, gyms = []) {
  if (!gymId) return 'white'
  const index = gyms.findIndex((g) => g.id === gymId)
  if (index === -1) {
    // fallback déterministe basé sur l'id si la salle n'est pas trouvée
    const hash = String(gymId).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
    return PLATE_COLORS[hash % PLATE_COLORS.length]
  }
  return PLATE_COLORS[index % PLATE_COLORS.length]
}

export function getPlateHex(gymId, gyms = []) {
  return PLATE_HEX[getPlateColorKey(gymId, gyms)]
}
