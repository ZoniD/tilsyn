import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import * as Location from 'expo-location'
import MapView, { Marker } from './Maps'
import { colors, defaultRegion } from '../theme'
import { showMessage } from '../message'

export async function getMyPosition() {
  const { status } = await Location.requestForegroundPermissionsAsync()
  if (status !== 'granted') {
    return null
  }
  try {
    const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
    return { latitude: location.coords.latitude, longitude: location.coords.longitude }
  } catch (error) {
    const lastKnown = await Location.getLastKnownPositionAsync()
    if (lastKnown) {
      return { latitude: lastKnown.coords.latitude, longitude: lastKnown.coords.longitude }
    }
    return null
  }
}

export default function PositionPicker({ coordinate, onChange, color, startRegion }) {
  const [region, setRegion] = useState(startRegion ?? defaultRegion)

  useEffect(() => {
    if (coordinate) {
      setRegion({ ...coordinate, latitudeDelta: 0.005, longitudeDelta: 0.005 })
    }
  }, [coordinate])

  async function goToMyPosition() {
    const position = await getMyPosition()
    if (position) {
      onChange(position)
    } else {
      showMessage('Ingen position', 'Din position kunne ikke findes. Tryk på kortet i stedet.')
    }
  }

  return (
    <View style={{ gap: 10 }}>
      <Text style={styles.label}>Tryk på kortet for at sætte positionen</Text>
      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion}
        onPress={(event) => onChange(event.nativeEvent.coordinate)}
      >
        {coordinate && <Marker coordinate={coordinate} pinColor={color} />}
      </MapView>
      <Pressable style={styles.button} onPress={goToMyPosition}>
        <Text style={styles.buttonText}>Brug min position</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  label: {
    color: colors.muted,
  },
  map: {
    width: '100%',
    height: 220,
    borderRadius: 12,
  },
  button: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  buttonText: {
    color: colors.primary,
    fontWeight: '600',
  },
})
