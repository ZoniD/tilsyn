import { useEffect, useState } from 'react'
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import MapView, { Marker } from '../components/Maps'
import { collection, deleteDoc, doc, getDocs, onSnapshot, updateDoc } from 'firebase/firestore'
import { database } from '../firebase'
import { useAuth } from '../AuthContext'
import { confirmAction } from '../message'
import { supabase } from '../supabase'
import { categoryColor, categoryLabel, colors, fixedLabel, formatDate, shadow } from '../theme'
import Comments from '../components/Comments'
import ImageViewer from '../components/ImageViewer'

export default function ObservationScreen({ navigation, route }) {
  const { observationId } = route.params
  const { user } = useAuth()
  const [observation, setObservation] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [showImage, setShowImage] = useState(false)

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
    confirmAction('Slet observation', 'Er du sikker?', deleteObservation)
  }

  async function deleteObservation() {
    navigation.goBack()
    const comments = await getDocs(collection(database, 'observations', observationId, 'comments'))
    for (const comment of comments.docs) {
      await deleteDoc(comment.ref)
    }
    await deleteDoc(doc(database, 'observations', observationId))
    await supabase.storage.from('observations').remove([observation.imagePath])
  }

  if (!observation) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.primary} />
  }

  const position = { latitude: observation.latitude, longitude: observation.longitude }
  const isOwner = observation.createdBy === user.email
  const doneLabel = fixedLabel(observation.category)

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 16, gap: 16 }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Pressable onPress={() => setShowImage(true)}>
        <Image style={styles.image} source={{ uri: observation.imageUrl }} />
        <View style={styles.expandHint}>
          <Ionicons name="expand-outline" size={16} color="#fff" />
          <Text style={styles.expandText}>Tryk for at forstørre</Text>
        </View>
      </Pressable>
      <ImageViewer uri={observation.imageUrl} visible={showImage} onClose={() => setShowImage(false)} />

      <View style={styles.section}>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: categoryColor(observation.category) }]}>
            <Text style={styles.badgeText}>{categoryLabel(observation.category)}</Text>
          </View>
          {observation.fixed && (
            <View style={[styles.badge, { backgroundColor: colors.fixed }]}>
              <Text style={styles.badgeText}>{doneLabel} {formatDate(observation.fixedAt)}</Text>
            </View>
          )}
        </View>

        {isOwner ? (
          <>
            <TextInput style={styles.input} value={title} onChangeText={setTitle} />
            <TextInput
              style={[styles.input, { height: 90 }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Beskrivelse"
              placeholderTextColor={colors.muted}
              multiline
            />
          </>
        ) : (
          <>
            <Text style={styles.title}>{observation.title}</Text>
            <Text style={styles.description}>{observation.description || 'Ingen beskrivelse'}</Text>
          </>
        )}
        <Text style={styles.meta}>
          Registreret {formatDate(observation.createdAt)} af {observation.createdBy}
        </Text>
        {isOwner && (
          <Pressable style={styles.saveButton} onPress={saveChanges}>
            <Ionicons name="save-outline" size={18} color={colors.primary} />
            <Text style={styles.saveText}>Gem ændringer</Text>
          </Pressable>
        )}
      </View>

      <Comments observationId={observationId} />

      <MapView
        style={styles.map}
        initialRegion={{ ...position, latitudeDelta: 0.003, longitudeDelta: 0.003 }}
        scrollEnabled={false}
      >
        <Marker coordinate={position} pinColor={categoryColor(observation.category)} />
      </MapView>

      {isOwner ? (
        <>
          <Pressable
            style={[styles.button, { backgroundColor: observation.fixed ? colors.muted : colors.fixed }]}
            onPress={toggleFixed}
          >
            <Ionicons name={observation.fixed ? 'refresh' : 'checkmark-circle'} size={20} color="#fff" />
            <Text style={styles.buttonText}>
              {observation.fixed ? 'Genåbn observation' : 'Markér som ' + doneLabel.toLowerCase()}
            </Text>
          </Pressable>
          <Pressable style={styles.deleteButton} onPress={confirmDelete}>
            <Ionicons name="trash-outline" size={18} color={colors.defect} />
            <Text style={styles.deleteText}>Slet observation</Text>
          </Pressable>
        </>
      ) : (
        <View style={styles.infoBox}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
          <Text style={styles.infoText}>
            Kun {observation.createdBy} kan redigere, markere som {doneLabel.toLowerCase()} eller slette.
          </Text>
        </View>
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
    height: 280,
    borderRadius: 18,
    backgroundColor: colors.border,
  },
  expandHint: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  expandText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    ...shadow,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 13,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'top',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  description: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 22,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 12,
    marginBottom: 30,
  },
  infoText: {
    flex: 1,
    color: colors.primary,
  },
  saveButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    padding: 13,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
  },
  saveText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  map: {
    width: '100%',
    height: 180,
    borderRadius: 18,
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 16,
    ...shadow,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.defectLight,
    marginBottom: 30,
  },
  deleteText: {
    color: colors.defect,
    fontSize: 16,
    fontWeight: 'bold',
  },
})
