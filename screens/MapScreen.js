import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import MapView, { Marker } from 'react-native-maps'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { database } from '../firebase'
import { campusRegion, colors, typeColor, typeLabel } from '../theme'

export default function MapScreen({ navigation }) {
  const [items, setItems] = useState([])

  useEffect(() => {
    const itemsQuery = query(collection(database, 'items'), where('resolved', '==', false))
    const unsubscribe = onSnapshot(itemsQuery, (snapshot) => {
      setItems(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [])

  function addItemHere(event) {
    navigation.navigate('NyMelding', { coordinate: event.nativeEvent.coordinate })
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={campusRegion}
        showsUserLocation
        onLongPress={addItemHere}
      >
        {items.map((item) => (
          <Marker
            key={item.id}
            coordinate={{ latitude: item.latitude, longitude: item.longitude }}
            pinColor={typeColor(item.type)}
            title={`${typeLabel(item.type)}: ${item.title}`}
            description="Tryk for at se detaljer"
            onCalloutPress={() => navigation.navigate('Detalje', { item: item })}
          />
        ))}
      </MapView>
      <View style={styles.info}>
        <Text style={styles.infoText}>
          <Text style={{ color: colors.lost }}>● Tabt</Text>   <Text style={{ color: colors.found }}>● Fundet</Text>
          {'\n'}Hold fingeren på kortet for at lave en ny melding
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
