import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import MapView, { Marker } from '../components/Maps'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { database } from '../firebase'
import { colors, defaultRegion } from '../theme'

export default function MapScreen({ navigation }) {
  const [cases, setCases] = useState([])

  useEffect(() => {
    const casesQuery = query(collection(database, 'cases'), where('status', '==', 'aktiv'))
    const unsubscribe = onSnapshot(casesQuery, (snapshot) => {
      setCases(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [])

  function addCaseHere(event) {
    navigation.navigate('NySag', { coordinate: event.nativeEvent.coordinate })
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={defaultRegion}
        showsUserLocation
        onLongPress={addCaseHere}
      >
        {cases.map((item) => (
          <Marker
            key={item.id}
            coordinate={{ latitude: item.latitude, longitude: item.longitude }}
            pinColor={colors.accent}
            title={item.name}
            description={item.address}
            onCalloutPress={() => navigation.navigate('Sag', { caseId: item.id })}
          />
        ))}
      </MapView>
      <View style={styles.info}>
        <Text style={styles.infoText}>
          Tryk på en sag for at åbne den.{'\n'}Hold fingeren på kortet for at oprette en ny sag.
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  info: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
  },
  infoText: {
    textAlign: 'center',
    color: colors.text,
  },
})
