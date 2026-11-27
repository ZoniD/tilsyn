import { Text, View } from 'react-native'

export default function MapView({ style }) {
  return (
    <View style={[style, { backgroundColor: '#e5e7eb', alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: '#6b7280' }}>Kortet vises kun på telefonen</Text>
    </View>
  )
}

export function Marker() {
  return null
}
