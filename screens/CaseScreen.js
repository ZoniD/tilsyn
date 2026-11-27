import { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import MapView, { Marker } from '../components/Maps'
import { collection, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore'
import { database } from '../firebase'
import { categoryColor, colors } from '../theme'
import ObservationCard from '../components/ObservationCard'
import SwipeRow from '../components/SwipeRow'

export default function CaseScreen({ navigation, route }) {
  const { caseId } = route.params
  const [caseData, setCaseData] = useState(null)
  const [observations, setObservations] = useState([])
  const [showFixed, setShowFixed] = useState(false)

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(database, 'cases', caseId), (snapshot) => {
      if (snapshot.exists()) {
        setCaseData({ id: snapshot.id, ...snapshot.data() })
        navigation.setOptions({ title: snapshot.data().name })
      }
    })
    return unsubscribe
  }, [caseId])

  useEffect(() => {
    const observationsQuery = query(collection(database, 'observations'), where('caseId', '==', caseId))
    const unsubscribe = onSnapshot(observationsQuery, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      list.sort((a, b) => b.createdAt - a.createdAt)
      setObservations(list)
    })
    return unsubscribe
  }, [caseId])

  async function markAsFixed(observation) {
    await updateDoc(doc(database, 'observations', observation.id), {
      fixed: true,
      fixedAt: Date.now(),
    })
  }

  async function toggleStatus() {
    await updateDoc(doc(database, 'cases', caseId), {
      status: caseData.status === 'aktiv' ? 'afsluttet' : 'aktiv',
    })
  }

  if (!caseData) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.primary} />
  }

  const openList = observations.filter((o) => !o.fixed)
  const defectCount = openList.filter((o) => o.category === 'mangel').length
  const noteCount = openList.length - defectCount
  const fixedCount = observations.length - openList.length
  const visibleObservations = showFixed ? observations.filter((o) => o.fixed) : openList

  const header = (
    <View style={styles.header}>
      <Text style={styles.address}>{caseData.address}</Text>
      <Text style={styles.client}>Bygherre: {caseData.client || '-'}</Text>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: caseData.latitude,
          longitude: caseData.longitude,
          latitudeDelta: 0.004,
          longitudeDelta: 0.004,
        }}
      >
        <Marker
          coordinate={{ latitude: caseData.latitude, longitude: caseData.longitude }}
          pinColor={colors.accent}
          title={caseData.name}
        />
        {openList.map((o) => (
          <Marker
            key={o.id}
            coordinate={{ latitude: o.latitude, longitude: o.longitude }}
            pinColor={categoryColor(o.category)}
            title={o.title}
            onCalloutPress={() => navigation.navigate('Observation', { observationId: o.id })}
          />
        ))}
      </MapView>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statNumber, { color: colors.defect }]}>{defectCount}</Text>
          <Text style={styles.statLabel}>Mangler</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNumber, { color: colors.note }]}>{noteCount}</Text>
          <Text style={styles.statLabel}>Bemærkninger</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNumber, { color: colors.fixed }]}>{fixedCount}</Text>
          <Text style={styles.statLabel}>Udbedret</Text>
        </View>
      </View>

      <Pressable style={styles.statusButton} onPress={toggleStatus}>
        <Text style={styles.statusText}>
          {caseData.status === 'aktiv' ? 'Afslut sag' : 'Genåbn sag'}
        </Text>
      </Pressable>

      <View style={styles.filterRow}>
        <Pressable
          style={[styles.filterButton, !showFixed && styles.filterActive]}
          onPress={() => setShowFixed(false)}
        >
          <Text style={[styles.filterText, !showFixed && styles.filterTextActive]}>Åbne</Text>
        </Pressable>
        <Pressable
          style={[styles.filterButton, showFixed && styles.filterActive]}
          onPress={() => setShowFixed(true)}
        >
          <Text style={[styles.filterText, showFixed && styles.filterTextActive]}>Udbedrede</Text>
        </Pressable>
      </View>
      {!showFixed && openList.length > 0 && (
        <Text style={styles.hint}>Swipe en observation til siden, når den er udbedret</Text>
      )}
    </View>
  )

  return (
    <View style={styles.container}>
      <FlatList
        data={visibleObservations}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={<Text style={styles.empty}>Ingen observationer</Text>}
        renderItem={({ item }) => (
          <SwipeRow enabled={!item.fixed} onSwipe={() => markAsFixed(item)}>
            <ObservationCard
              item={item}
              onPress={() => navigation.navigate('Observation', { observationId: item.id })}
            />
          </SwipeRow>
        )}
      />
      {caseData.status === 'aktiv' && (
        <Pressable
          style={styles.addButton}
          onPress={() =>
            navigation.navigate('NyObservation', {
              caseId: caseId,
              caseRegion: {
                latitude: caseData.latitude,
                longitude: caseData.longitude,
                latitudeDelta: 0.004,
                longitudeDelta: 0.004,
              },
            })
          }
        >
          <Text style={styles.addText}>+ Ny observation</Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 12,
    gap: 10,
  },
  address: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  client: {
    color: colors.muted,
  },
  map: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    color: colors.muted,
  },
  statusButton: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
  },
  statusText: {
    color: colors.primary,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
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
  },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: 20,
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  addText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})
