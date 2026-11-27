export const colors = {
  primary: '#1f3a5f',
  background: '#f4f6f9',
  card: '#ffffff',
  text: '#1c1c1e',
  muted: '#6b7280',
  lost: '#d9534f',
  found: '#2e8b57',
  border: '#dde1e7',
}

export const campusRegion = {
  latitude: 55.6913,
  longitude: 12.5543,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
}

export function typeColor(type) {
  return type === 'tabt' ? colors.lost : colors.found
}

export function typeLabel(type) {
  return type === 'tabt' ? 'Tabt' : 'Fundet'
}
