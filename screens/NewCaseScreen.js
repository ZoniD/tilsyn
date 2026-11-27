import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native'
import * as Location from 'expo-location'
import { addDoc, collection } from 'firebase/firestore'
import { database } from '../firebase'
import { showMessage } from '../message'
import { useAuth } from '../AuthContext'
import { colors } from '../theme'
import PositionPicker from '../components/PositionPicker'

export default function NewCaseScreen({ navigation, route }) {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [client, setClient] = useState('')
  const [coordinate, setCoordinate] = useState(route.params?.coordinate ?? null)
  const [saving, setSaving] = useState(false)

  async function findAddress() {
    if (!address.trim()) {
      return
    }
    await Location.requestForegroundPermissionsAsync()
    const results = await Location.geocodeAsync(address)
    if (results.length > 0) {
      setCoordinate({ latitude: results[0].latitude, longitude: results[0].longitude })
    } else {
      showMessage('Ikke fundet', 'Adressen kunne ikke findes. Sæt positionen på kortet i stedet.')
    }
  }

  async function save() {
    if (!name.trim() || !address.trim() || !coordinate) {
      showMessage('Mangler noget', 'Udfyld sagsnavn og adresse, og sæt en position på kortet.')
      return
    }
    setSaving(true)
    try {
      await addDoc(collection(database, 'cases'), {
        name: name.trim(),
        address: address.trim(),
        client: client.trim(),
        status: 'aktiv',
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        createdBy: user.email,
        createdAt: Date.now(),
      })
      navigation.goBack()
    } catch (error) {
      showMessage('Fejl', 'Sagen kunne ikke gemmes: ' + error.message)
    }
    setSaving(false)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <TextInput
        style={styles.input}
        placeholder="Sagsnavn (fx Renovering af tag)"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Adresse"
        value={address}
        onChangeText={setAddress}
      />
      <Pressable style={styles.smallButton} onPress={findAddress}>
        <Text style={styles.smallButtonText}>Find adressen på kortet</Text>
      </Pressable>
      <TextInput
        style={styles.input}
        placeholder="Bygherre (fx Andelsboligforeningen Solgården)"
        value={client}
        onChangeText={setClient}
      />

      <PositionPicker coordinate={coordinate} onChange={setCoordinate} color={colors.accent} />

      <Pressable style={styles.saveButton} onPress={save} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Opret sag</Text>}
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  smallButton: {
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
