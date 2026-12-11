import { useEffect, useState } from 'react'
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { File } from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import { addDoc, collection } from 'firebase/firestore'
import { database } from '../firebase'
import { showMessage } from '../message'
import { supabase } from '../supabase'
import { useAuth } from '../AuthContext'
import { categoryColor, categoryLabel, colors, shadow } from '../theme'
import PositionPicker, { getMyPosition } from '../components/PositionPicker'
import ImageViewer from '../components/ImageViewer'

export default function NewObservationScreen({ navigation, route }) {
  const { caseId, caseRegion } = route.params
  const { user } = useAuth()
  const [category, setCategory] = useState('mangel')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUri, setImageUri] = useState(null)
  const [coordinate, setCoordinate] = useState(null)
  const [saving, setSaving] = useState(false)
  const [showImage, setShowImage] = useState(false)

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

  async function readImage() {
    if (Platform.OS === 'web') {
      const response = await fetch(imageUri)
      if (!response.ok) {
        throw new Error('Billedet kunne ikke læses')
      }
      return response.arrayBuffer()
    }
    return new File(imageUri).arrayBuffer()
  }

  async function uploadImage() {
    const arrayBuffer = await readImage()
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
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Hvad har du fundet?</Text>
        <View style={styles.row}>
          {['mangel', 'bemaerkning'].map((c) => (
            <Pressable
              key={c}
              style={[styles.typeButton, category === c && { backgroundColor: categoryColor(c), borderColor: categoryColor(c) }]}
              onPress={() => setCategory(c)}
            >
              <Ionicons
                name={c === 'mangel' ? 'alert-circle' : 'chatbubble-ellipses-outline'}
                size={20}
                color={category === c ? '#fff' : categoryColor(c)}
              />
              <Text style={[styles.typeText, category === c && { color: '#fff' }]}>{categoryLabel(c)}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={styles.input}
          placeholder="Titel (fx Revne i puds ved vindue)"
          placeholderTextColor={colors.muted}
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.input, { height: 90 }]}
          placeholder="Beskrivelse (placering, omfang, hvem skal udbedre)"
          placeholderTextColor={colors.muted}
          value={description}
          onChangeText={setDescription}
          multiline
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Foto</Text>
        {imageUri ? (
          <Pressable onPress={() => setShowImage(true)}>
            <Image style={styles.image} source={{ uri: imageUri }} />
            <View style={styles.expandHint}>
              <Ionicons name="expand-outline" size={16} color="#fff" />
            </View>
          </Pressable>
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="camera-outline" size={36} color={colors.muted} />
            <Text style={styles.placeholderText}>Intet billede endnu</Text>
          </View>
        )}
        <ImageViewer uri={imageUri} visible={showImage} onClose={() => setShowImage(false)} />
        <View style={styles.row}>
          <Pressable style={styles.photoButton} onPress={takePhoto}>
            <Ionicons name="camera-outline" size={20} color={colors.primary} />
            <Text style={styles.photoButtonText}>Tag billede</Text>
          </Pressable>
          <Pressable style={styles.photoButton} onPress={pickImage}>
            <Ionicons name="images-outline" size={20} color={colors.primary} />
            <Text style={styles.photoButtonText}>Album</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Placering</Text>
        <PositionPicker
          coordinate={coordinate}
          onChange={setCoordinate}
          color={categoryColor(category)}
          startRegion={caseRegion}
        />
      </View>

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
  section: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    ...shadow,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
  },
  typeText: {
    fontWeight: 'bold',
    color: colors.text,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 13,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'top',
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: 14,
  },
  expandHint: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 8,
    padding: 6,
  },
  imagePlaceholder: {
    height: 140,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  placeholderText: {
    color: colors.muted,
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
  },
  photoButtonText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: colors.accent,
    padding: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 30,
    ...shadow,
  },
  saveText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
})
