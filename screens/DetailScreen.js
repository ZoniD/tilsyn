import { useState } from 'react'
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import MapView, { Marker } from 'react-native-maps'
import { deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { deleteObject, ref } from 'firebase/storage'
import { database, storage } from '../firebase'
import { useAuth } from '../AuthContext'
import { colors, typeColor, typeLabel } from '../theme'

export default function DetailScreen({ navigation, route }) {
  const { item } = route.params
  const { user } = useAuth()
  const isMine = item.userId === user.uid
  const [title, setTitle] = useState(item.title)
  const [description, setDescription] = useState(item.description)

  const position = { latitude: item.latitude, longitude: item.longitude }

  async function saveChanges() {
    await updateDoc(doc(database, 'items', item.id), {
      title: title.trim(),
      description: description.trim(),
    })
    navigation.goBack()
  }

  async function markAsResolved() {
    await updateDoc(doc(database, 'items', item.id), { resolved: true })
    navigation.goBack()
  }

  function confirmDelete() {
    Alert.alert('Slet melding', 'Er du sikker?', [
      { text: 'Annuller', style: 'cancel' },
      { text: 'Slet', style: 'destructive', onPress: deleteItem },
    ])
  }

  async function deleteItem() {
    await deleteDoc(doc(database, 'items', item.id))
    await deleteObject(ref(storage, item.imagePath)).catch(() => {})
    navigation.goBack()
  }

  function contactOwner() {
    Linking.openURL(`mailto:${item.userEmail}?subject=Hittegods: ${item.title}`)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Image style={styles.image} source={{ uri: item.imageUrl }} />

      <View style={[styles.badge, { backgroundColor: typeColor(item.type) }]}>
        <Text style={styles.badgeText}>{typeLabel(item.type)}</Text>
      </View>

      {isMine ? (
        <>
          <TextInput style={styles.input} value={title} onChangeText={setTitle} />
          <TextInput
            style={[styles.input, { height: 90 }]}
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </>
      ) : (
        <>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description || 'Ingen beskrivelse'}</Text>
        </>
      )}

      <Text style={styles.meta}>
        Meldt {new Date(item.createdAt).toLocaleDateString('da-DK')} af {item.userEmail}
      </Text>

      <MapView
        style={styles.map}
        initialRegion={{ ...position, latitudeDelta: 0.004, longitudeDelta: 0.004 }}
        scrollEnabled={false}
      >
        <Marker coordinate={position} pinColor={typeColor(item.type)} />
      </MapView>

      {isMine ? (
        <>
          <Pressable style={styles.button} onPress={saveChanges}>
            <Text style={styles.buttonText}>Gem ændringer</Text>
          </Pressable>
          <Pressable style={[styles.button, { backgroundColor: colors.found }]} onPress={markAsResolved}>
            <Text style={styles.buttonText}>Markér som løst</Text>
          </Pressable>
          <Pressable style={[styles.button, { backgroundColor: colors.lost }]} onPress={confirmDelete}>
            <Text style={styles.buttonText}>Slet melding</Text>
          </Pressable>
        </>
      ) : (
        <Pressable style={styles.button} onPress={contactOwner}>
          <Text style={styles.buttonText}>Kontakt via e-mail</Text>
        </Pressable>
      )}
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
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  description: {
    fontSize: 16,
    color: colors.text,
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
