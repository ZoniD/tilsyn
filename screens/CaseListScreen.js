import { useEffect, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { signOut } from 'firebase/auth'
import { auth, database } from '../firebase'
import { useAuth } from '../AuthContext'
import { confirmAction } from '../message'
import { colors, shadow } from '../theme'
import Avatar from '../components/Avatar'
import CaseCard from '../components/CaseCard'
import SegmentedControl from '../components/SegmentedControl'

export default function CaseListScreen({ navigation }) {
  const { user } = useAuth()
  const [cases, setCases] = useState([])
  const [openObservations, setOpenObservations] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('aktiv')

  useEffect(() => {
    const casesQuery = query(collection(database, 'cases'), where('members', 'array-contains', user.email))
    const unsubscribe = onSnapshot(casesQuery, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      list.sort((a, b) => b.createdAt - a.createdAt)
      setCases(list)
    })
    return unsubscribe
  }, [user])

  useEffect(() => {
    const openQuery = query(collection(database, 'observations'), where('fixed', '==', false))
    const unsubscribe = onSnapshot(openQuery, (snapshot) => {
      setOpenObservations(snapshot.docs.map((d) => d.data()))
    })
    return unsubscribe
  }, [])

  function countOpenDefects(caseId) {
    return openObservations.filter((o) => o.caseId === caseId && o.category === 'mangel').length
  }

  function logout() {
    confirmAction('Log ud', 'Vil du logge ud af Tilsyn?', () => signOut(auth))
  }

  const activeCount = cases.filter((c) => c.status === 'aktiv').length
  const closedCount = cases.length - activeCount

  const visibleCases = cases.filter((c) => {
    const text = (c.name + ' ' + c.address + ' ' + c.client).toLowerCase()
    return c.status === status && text.includes(search.toLowerCase())
  })

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.profile}>
          <Avatar email={user.email} size={44} color="rgba(255, 255, 255, 0.2)" />
          <View style={{ flex: 1 }}>
            <Text style={styles.profileLabel}>Logget ind som</Text>
            <Text style={styles.profileEmail} numberOfLines={1}>{user.email}</Text>
          </View>
          <Pressable style={styles.logoutButton} onPress={logout}>
            <Ionicons name="log-out-outline" size={22} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Søg på sag, adresse eller bygherre"
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <View style={styles.filter}>
        <SegmentedControl
          options={[
            { value: 'aktiv', label: `Aktive (${activeCount})` },
            { value: 'afsluttet', label: `Afsluttede (${closedCount})` },
          ]}
          selected={status}
          onChange={setStatus}
        />
      </View>

      <FlatList
        data={visibleCases}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 110 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="business-outline" size={48} color={colors.border} />
            <Text style={styles.emptyTitle}>Ingen sager her</Text>
            <Text style={styles.emptyText}>
              {status === 'aktiv' ? 'Tryk på "Ny sag" for at komme i gang.' : 'Afsluttede sager vises her.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CaseCard
            item={item}
            openDefects={countOpenDefects(item.id)}
            onPress={() => navigation.navigate('Sag', { caseId: item.id })}
          />
        )}
      />

      <View style={styles.bottomBar}>
        <Pressable style={[styles.bottomButton, styles.mapButton]} onPress={() => navigation.navigate('Kort')}>
          <Ionicons name="map-outline" size={20} color={colors.primary} />
          <Text style={styles.mapButtonText}>Kort</Text>
        </Pressable>
        <Pressable style={[styles.bottomButton, styles.addButton]} onPress={() => navigation.navigate('NySag')}>
          <Ionicons name="add" size={22} color="#fff" />
          <Text style={styles.addButtonText}>Ny sag</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: 16,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileLabel: {
    color: '#C7D2FE',
    fontSize: 13,
  },
  profileEmail: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  filter: {
    padding: 16,
    paddingBottom: 6,
  },
  empty: {
    alignItems: 'center',
    marginTop: 50,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
  },
  emptyText: {
    color: colors.muted,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 12,
  },
  bottomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 16,
    borderRadius: 16,
    ...shadow,
  },
  mapButton: {
    flex: 1,
    backgroundColor: colors.card,
  },
  mapButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  addButton: {
    flex: 2,
    backgroundColor: colors.accent,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})
