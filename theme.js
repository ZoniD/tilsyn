export const colors = {
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#EEF2FF',
  accent: '#F97316',
  background: '#F5F7FB',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  defect: '#EF4444',
  defectLight: '#FEF2F2',
  note: '#0EA5E9',
  noteLight: '#F0F9FF',
  fixed: '#10B981',
  fixedLight: '#ECFDF5',
  border: '#E5E7EB',
}

export const shadow = {
  boxShadow: '0px 4px 14px rgba(30, 27, 75, 0.08)',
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

export function fixedLabel(category) {
  return category === 'mangel' ? 'Udbedret' : 'Afklaret'
}

export function formatDate(time) {
  return new Date(time).toLocaleDateString('da-DK')
}
