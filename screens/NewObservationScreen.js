import { useEffect, useState } from 'react'
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { addDoc, collection } from 'firebase/firestore'
import { database } from '../firebase'
import { showMessage } from '../message'
import { supabase } from '../supabase'
import { useAuth } from '../AuthContext'
import { categoryColor, colors } from '../theme'
import PositionPicker, { getMyPosition } from '../components/PositionPicker'

export default function NewObservationScreen({ navigation, route }) {
  const { caseId, caseRegion } = route.params
  const { user } = useAuth()
  const [category, setCategory] = useState('mangel')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUri, setImageUri] = useState(null)
  const [coordinate, setCoordinate] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getMyPosition().then((position) => {
      if (position) {
        setCoordinate(position)
      }
    })
  }, [])

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (!permission.granted) {
      showMessage('Ingen adgang', 'Appen skal have adgang til kameraet.')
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
    const arrayBuffer = await response.arrayBuffer()
    const imagePath = `${caseId}/${Date.now()}.jpg`
    const { error } = await supabase.storage
      .from('observations')
      .upload(imagePath, arrayBuffer, { contentType: 'image/jpeg' })
    if (error) {
      throw error
    }
    const { data } = supabase.storage.from('observations').getPublicUrl(imagePath)
    return { imagePath, imageUrl: data.publicUrl }
  }

  async function save() {
    if (!title.trim() || !imageUri || !coordinate) {
      showMessage('Mangler noget', 'Udfyld titel, tag et billede og sæt en position.')
      return
    }
    setSaving(true)
    try {
      const { imagePath, imageUrl } = await uploadImage()
      await addDoc(collection(database, 'observations'), {
        caseId: caseId,
        category: category,
        title: title.trim(),
        description: description.trim(),
        imagePath: imagePath,
        imageUrl: imageUrl,
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        createdBy: user.email,
        createdAt: Date.now(),
        fixed: false,
      })
      navigation.goBack()
    } catch (error) {
      showMessage('Fejl', 'Observationen kunne ikke gemmes: ' + error.message)
    }
    setSaving(false)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <View style={styles.row}>
        {['mangel', 'bemaerkning'].map((c) => (
          <Pressable
            key={c}
            style={[styles.typeButton, category === c && { backgroundColor: categoryColor(c), borderColor: categoryColor(c) }]}
            onPress={() => setCategory(c)}
          >
            <Text style={[styles.typeText, category === c && { color: '#fff' }]}>
              {c === 'mangel' ? 'Mangel' : 'Bemærkning'}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Titel (fx Revne i puds ved vindue)"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={[styles.input, { height: 90 }]}
        placeholder="Beskrivelse (placering, omfang, hvem skal udbedre)"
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

      <PositionPicker
        coordinate={coordinate}
        onChange={setCoordinate}
        color={categoryColor(category)}
        startRegion={caseRegion}
      />

      <Pressable style={styles.saveButton} onPress={save} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Gem observation</Text>}
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  row: {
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
