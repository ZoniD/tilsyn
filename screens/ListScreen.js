import { useEffect, useLayoutEffect, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore'
import { signOut } from 'firebase/auth'
import { auth, database } from '../firebase'
import { useAuth } from '../AuthContext'
import { colors } from '../theme'
import ItemCard from '../components/ItemCard'
import SwipeRow from '../components/SwipeRow'

const filters = [
  { key: 'alle', label: 'Alle' },
  { key: 'tabt', label: 'Tabt' },
  { key: 'fundet', label: 'Fundet' },
]

export default function ListScreen({ navigation }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('alle')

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
    const itemsQuery = query(collection(database, 'items'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(itemsQuery, (snapshot) => {
      setItems(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [])

  async function markAsResolved(item) {
    await updateDoc(doc(database, 'items', item.id), { resolved: true })
  }

  const visibleItems = items.filter(
    (item) => !item.resolved && (filter === 'alle' || item.type === filter)
  )

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {filters.map((f) => (
          <Pressable
            key={f.key}
            style={[styles.filterButton, filter === f.key && styles.filterActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.hint}>Swipe dine egne meldinger til siden, når de er løst</Text>

      <FlatList
        data={visibleItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={<Text style={styles.empty}>Ingen meldinger endnu</Text>}
        renderItem={({ item }) => (
          <SwipeRow enabled={item.userId === user.uid} onSwipe={() => markAsResolved(item)}>
            <ItemCard
              item={item}
              isMine={item.userId === user.uid}
              onPress={() => navigation.navigate('Detalje', { item: item })}
            />
          </SwipeRow>
        )}
      />

      <View style={styles.bottomBar}>
        <Pressable style={[styles.bottomButton, styles.mapButton]} onPress={() => navigation.navigate('Kort')}>
          <Text style={styles.mapButtonText}>Kort</Text>
        </Pressable>
        <Pressable style={styles.bottomButton} onPress={() => navigation.navigate('NyMelding')}>
          <Text style={styles.bottomButtonText}>+ Ny melding</Text>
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
  hint: {
    color: colors.muted,
    fontSize: 13,
    marginHorizontal: 14,
    marginBottom: 4,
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
