export const colors = {
  primary: '#22313f',
  accent: '#e8a33d',
  background: '#f3f4f6',
  card: '#ffffff',
  text: '#1c1c1e',
  muted: '#6b7280',
  defect: '#d9534f',
  note: '#3b82c4',
  fixed: '#2e8b57',
  border: '#dde1e7',
}

export const defaultRegion = {
  latitude: 55.6761,
  longitude: 12.5683,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
}

export function categoryColor(category) {
  return category === 'mangel' ? colors.defect : colors.note
}

export function categoryLabel(category) {
  return category === 'mangel' ? 'Mangel' : 'Bemærkning'
}

export function formatDate(time) {
  return new Date(time).toLocaleDateString('da-DK')
}
