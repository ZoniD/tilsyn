import { useEffect, useLayoutEffect, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore'
import { signOut } from 'firebase/auth'
import { auth, database } from '../firebase'
import { colors } from '../theme'
import CaseCard from '../components/CaseCard'

export default function CaseListScreen({ navigation }) {
  const [cases, setCases] = useState([])
  const [openObservations, setOpenObservations] = useState([])
  const [search, setSearch] = useState('')
  const [showClosed, setShowClosed] = useState(false)

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => signOut(auth)}>
          <Text style={styles.logout}>Log ud</Text>
        </Pressable>
      ),
    })
  }, [navigation])

  useEffect(() => {
    const casesQuery = query(collection(database, 'cases'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(casesQuery, (snapshot) => {
      setCases(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [])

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

  const visibleCases = cases.filter((c) => {
    const statusMatch = showClosed ? c.status === 'afsluttet' : c.status === 'aktiv'
    const text = (c.name + ' ' + c.address + ' ' + c.client).toLowerCase()
    return statusMatch && text.includes(search.toLowerCase())
  })

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Søg på sag, adresse eller bygherre"
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterRow}>
        <Pressable
          style={[styles.filterButton, !showClosed && styles.filterActive]}
          onPress={() => setShowClosed(false)}
        >
          <Text style={[styles.filterText, !showClosed && styles.filterTextActive]}>Aktive</Text>
        </Pressable>
        <Pressable
          style={[styles.filterButton, showClosed && styles.filterActive]}
          onPress={() => setShowClosed(true)}
        >
          <Text style={[styles.filterText, showClosed && styles.filterTextActive]}>Afsluttede</Text>
        </Pressable>
      </View>

      <FlatList
        data={visibleCases}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={<Text style={styles.empty}>Ingen sager</Text>}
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
          <Text style={styles.mapButtonText}>Kort</Text>
        </Pressable>
        <Pressable style={styles.bottomButton} onPress={() => navigation.navigate('NySag')}>
          <Text style={styles.bottomButtonText}>+ Ny sag</Text>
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
  logout: {
    color: '#fff',
    fontSize: 16,
  },
  search: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    margin: 12,
    marginBottom: 0,
    fontSize: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.text,
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: 40,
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
    flex: 2,
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  bottomButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mapButton: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  mapButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
})
