import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import * as Location from 'expo-location'
import { addDoc, collection } from 'firebase/firestore'
import { database } from '../firebase'
import { showMessage } from '../message'
import { useAuth } from '../AuthContext'
import { colors, shadow } from '../theme'
import Avatar from '../components/Avatar'
import PositionPicker from '../components/PositionPicker'
import InviteField from '../components/InviteField'

export default function NewCaseScreen({ navigation, route }) {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [client, setClient] = useState('')
  const [coordinate, setCoordinate] = useState(route.params?.coordinate ?? null)
  const [saving, setSaving] = useState(false)
  const [invited, setInvited] = useState([])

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
        members: [user.email, ...invited],
        createdAt: Date.now(),
      })
      navigation.goBack()
    } catch (error) {
      showMessage('Fejl', 'Sagen kunne ikke gemmes: ' + error.message)
    }
    setSaving(false)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Om sagen</Text>
        <TextInput
          style={styles.input}
          placeholder="Sagsnavn (fx Renovering af tag)"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
        />
        <View style={styles.addressRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Adresse"
            placeholderTextColor={colors.muted}
            value={address}
            onChangeText={setAddress}
            onSubmitEditing={findAddress}
          />
          <Pressable style={styles.findButton} onPress={findAddress}>
            <Ionicons name="search" size={20} color="#fff" />
          </Pressable>
        </View>
        <TextInput
          style={styles.input}
          placeholder="Bygherre (fx Andelsboligforeningen Solgården)"
          placeholderTextColor={colors.muted}
          value={client}
          onChangeText={setClient}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Placering</Text>
        <PositionPicker coordinate={coordinate} onChange={setCoordinate} color={colors.accent} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Inviter deltagere</Text>
        <Text style={styles.hint}>Du bliver selv admin på sagen.</Text>
        <InviteField members={[user.email, ...invited]} onInvite={(email) => setInvited([...invited, email])} />
        {invited.map((email) => (
          <View key={email} style={styles.invitedRow}>
            <Avatar email={email} size={32} color={colors.primaryLight} textColor={colors.primary} />
            <Text style={styles.invitedEmail} numberOfLines={1}>{email}</Text>
            <Pressable onPress={() => setInvited(invited.filter((e) => e !== email))}>
              <Ionicons name="close-circle" size={22} color={colors.muted} />
            </Pressable>
          </View>
        ))}
      </View>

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
  hint: {
    color: colors.muted,
    fontSize: 13,
    marginTop: -6,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 13,
    fontSize: 16,
    color: colors.text,
  },
  addressRow: {
    flexDirection: 'row',
    gap: 10,
  },
  findButton: {
    width: 50,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  invitedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  invitedEmail: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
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
