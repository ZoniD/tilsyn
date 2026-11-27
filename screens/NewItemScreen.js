import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import * as Location from 'expo-location'
import MapView, { Marker } from 'react-native-maps'
import { addDoc, collection } from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { database, storage } from '../firebase'
import { useAuth } from '../AuthContext'
import { campusRegion, colors, typeColor } from '../theme'

export default function NewItemScreen({ navigation, route }) {
  const { user } = useAuth()
  const [type, setType] = useState('fundet')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUri, setImageUri] = useState(null)
  const [coordinate, setCoordinate] = useState(route.params?.coordinate ?? null)
  const [region, setRegion] = useState(
    route.params?.coordinate
      ? { ...route.params.coordinate, latitudeDelta: 0.005, longitudeDelta: 0.005 }
      : campusRegion
  )
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!route.params?.coordinate) {
      getMyLocation()
    }
  }, [])

  async function getMyLocation() {
    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== 'granted') {
      return
    }
    const location = await Location.getCurrentPositionAsync({})
    const position = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    }
    setCoordinate(position)
    setRegion({ ...position, latitudeDelta: 0.005, longitudeDelta: 0.005 })
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (!permission.granted) {
      Alert.alert('Ingen adgang', 'Appen skal have adgang til kameraet.')
      return
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.5,
    })
    if (!result.canceled) {
      setImageUri(result.assets[0].uri)
    }
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.5,
    })
    if (!result.canceled) {
      setImageUri(result.assets[0].uri)
    }
  }

  async function uploadImage() {
    const response = await fetch(imageUri)
    const blob = await response.blob()
    const imagePath = `images/${user.uid}_${Date.now()}.jpg`
    await uploadBytes(ref(storage, imagePath), blob)
    const imageUrl = await getDownloadURL(ref(storage, imagePath))
    return { imagePath, imageUrl }
  }

  async function save() {
    if (!title.trim() || !imageUri || !coordinate) {
      Alert.alert('Mangler noget', 'Udfyld titel, vælg et billede og sæt en position på kortet.')
      return
    }
    setSaving(true)
    try {
      const { imagePath, imageUrl } = await uploadImage()
      await addDoc(collection(database, 'items'), {
        type: type,
        title: title.trim(),
        description: description.trim(),
        imagePath: imagePath,
        imageUrl: imageUrl,
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        userId: user.uid,
        userEmail: user.email,
        createdAt: Date.now(),
        resolved: false,
      })
      navigation.goBack()
    } catch (error) {
      Alert.alert('Fejl', 'Meldingen kunne ikke gemmes: ' + error.message)
    }
    setSaving(false)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <View style={styles.typeRow}>
        {['tabt', 'fundet'].map((t) => (
          <Pressable
            key={t}
            style={[styles.typeButton, type === t && { backgroundColor: typeColor(t), borderColor: typeColor(t) }]}
            onPress={() => setType(t)}
          >
            <Text style={[styles.typeText, type === t && { color: '#fff' }]}>
              {t === 'tabt' ? 'Jeg har tabt' : 'Jeg har fundet'}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Hvad er det? (fx Sort pung)"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={[styles.input, { height: 90 }]}
        placeholder="Beskrivelse (farve, mærke, hvor præcist...)"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      {imageUri && <Image style={styles.image} source={{ uri: imageUri }} />}
      <View style={styles.row}>
        <Pressable style={styles.smallButton} onPress={takePhoto}>
          <Text style={styles.smallButtonText}>Tag billede</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={pickImage}>
          <Text style={styles.smallButtonText}>Vælg fra album</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Tryk på kortet for at sætte positionen</Text>
      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion}
        onPress={(event) => setCoordinate(event.nativeEvent.coordinate)}
      >
        {coordinate && <Marker coordinate={coordinate} pinColor={typeColor(type)} />}
      </MapView>
      <Pressable style={styles.smallButton} onPress={getMyLocation}>
        <Text style={styles.smallButtonText}>Brug min position</Text>
      </Pressable>

      <Pressable style={styles.saveButton} onPress={save} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Gem melding</Text>}
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
  },
  typeText: {
    fontWeight: '600',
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
  image: {
    width: '100%',
    height: 220,
    borderRadius: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  smallButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  smallButtonText: {
    color: colors.primary,
    fontWeight: '600',
  },
  label: {
    color: colors.muted,
  },
  map: {
    width: '100%',
    height: 220,
    borderRadius: 12,
  },
  saveButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30,
  },
  saveText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
})
