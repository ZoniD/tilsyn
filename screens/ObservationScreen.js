import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import MapView, { Marker } from 'react-native-maps'
import { deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { deleteObject, ref } from 'firebase/storage'
import { database, storage } from '../firebase'
import { categoryColor, categoryLabel, colors, formatDate } from '../theme'

export default function ObservationScreen({ navigation, route }) {
  const { observationId } = route.params
  const [observation, setObservation] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(database, 'observations', observationId), (snapshot) => {
      if (snapshot.exists()) {
        const data = { id: snapshot.id, ...snapshot.data() }
        setObservation(data)
        setTitle(data.title)
        setDescription(data.description)
      }
    })
    return unsubscribe
  }, [observationId])

  async function saveChanges() {
    await updateDoc(doc(database, 'observations', observationId), {
      title: title.trim(),
      description: description.trim(),
    })
    navigation.goBack()
  }

  async function toggleFixed() {
    await updateDoc(doc(database, 'observations', observationId), {
      fixed: !observation.fixed,
      fixedAt: observation.fixed ? null : Date.now(),
    })
  }

  function confirmDelete() {
    Alert.alert('Slet observation', 'Er du sikker?', [
      { text: 'Annuller', style: 'cancel' },
      { text: 'Slet', style: 'destructive', onPress: deleteObservation },
    ])
  }

  async function deleteObservation() {
    navigation.goBack()
    await deleteDoc(doc(database, 'observations', observationId))
    await deleteObject(ref(storage, observation.imagePath)).catch(() => {})
  }

  if (!observation) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.primary} />
  }

  const position = { latitude: observation.latitude, longitude: observation.longitude }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Image style={styles.image} source={{ uri: observation.imageUrl }} />

      <View style={styles.badgeRow}>
        <View style={[styles.badge, { backgroundColor: categoryColor(observation.category) }]}>
          <Text style={styles.badgeText}>{categoryLabel(observation.category)}</Text>
        </View>
        {observation.fixed && (
          <View style={[styles.badge, { backgroundColor: colors.fixed }]}>
            <Text style={styles.badgeText}>Udbedret {formatDate(observation.fixedAt)}</Text>
          </View>
        )}
      </View>

      <TextInput style={styles.input} value={title} onChangeText={setTitle} />
      <TextInput
        style={[styles.input, { height: 90 }]}
        value={description}
        onChangeText={setDescription}
        placeholder="Beskrivelse"
        multiline
      />

      <Text style={styles.meta}>
        Registreret {formatDate(observation.createdAt)} af {observation.createdBy}
      </Text>

      <MapView
        style={styles.map}
        initialRegion={{ ...position, latitudeDelta: 0.003, longitudeDelta: 0.003 }}
        scrollEnabled={false}
      >
        <Marker coordinate={position} pinColor={categoryColor(observation.category)} />
      </MapView>

      <Pressable style={styles.button} onPress={saveChanges}>
        <Text style={styles.buttonText}>Gem ændringer</Text>
      </Pressable>
      <Pressable
        style={[styles.button, { backgroundColor: observation.fixed ? colors.muted : colors.fixed }]}
        onPress={toggleFixed}
      >
        <Text style={styles.buttonText}>
          {observation.fixed ? 'Genåbn observation' : 'Markér som udbedret'}
        </Text>
      </Pressable>
      <Pressable style={[styles.button, { backgroundColor: colors.defect }]} onPress={confirmDelete}>
        <Text style={styles.buttonText}>Slet observation</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  image: {
    width: '100%',
    height: 260,
    borderRadius: 14,
    backgroundColor: colors.border,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  meta: {
    color: colors.muted,
  },
  map: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})
