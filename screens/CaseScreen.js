import { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import MapView, { Marker } from '../components/Maps'
import { collection, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore'
import { database } from '../firebase'
import { useAuth } from '../AuthContext'
import { categoryColor, colors, fixedLabel, shadow } from '../theme'
import ObservationCard from '../components/ObservationCard'
import SegmentedControl from '../components/SegmentedControl'
import SwipeRow from '../components/SwipeRow'

export default function CaseScreen({ navigation, route }) {
  const { caseId } = route.params
  const { user } = useAuth()
  const [caseData, setCaseData] = useState(null)
  const [observations, setObservations] = useState([])
  const [filter, setFilter] = useState('open')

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

  const isActive = caseData.status === 'aktiv'
  const openList = observations.filter((o) => !o.fixed)
  const defectCount = openList.filter((o) => o.category === 'mangel').length
  const noteCount = openList.length - defectCount
  const fixedCount = observations.length - openList.length
  const visibleObservations = filter === 'fixed' ? observations.filter((o) => o.fixed) : openList

  const stats = [
    { label: 'Mangler', value: defectCount, color: colors.defect, background: colors.defectLight },
    { label: 'Bemærkninger', value: noteCount, color: colors.note, background: colors.noteLight },
    { label: 'Løst', value: fixedCount, color: colors.fixed, background: colors.fixedLight },
  ]

  const header = (
    <View style={styles.header}>
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={18} color={colors.primary} />
          <Text style={styles.address}>{caseData.address}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="business-outline" size={18} color={colors.primary} />
          <Text style={styles.client}>Bygherre: {caseData.client || '-'}</Text>
        </View>
        {!isActive && (
          <View style={styles.closedBadge}>
            <Text style={styles.closedText}>Afsluttet sag</Text>
          </View>
        )}
      </View>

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
        {stats.map((stat) => (
          <View key={stat.label} style={[styles.stat, { backgroundColor: stat.background }]}>
            <Text style={[styles.statNumber, { color: stat.color }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: stat.color }]}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.buttonRow}>
        <Pressable style={styles.actionButton} onPress={() => navigation.navigate('Deltagere', { caseId: caseId })}>
          <Ionicons name="people-outline" size={18} color={colors.primary} />
          <Text style={styles.actionText}>Deltagere ({(caseData.members || []).length})</Text>
        </Pressable>
        <Pressable style={styles.actionButton} onPress={toggleStatus}>
          <Ionicons name={isActive ? 'archive-outline' : 'refresh'} size={18} color={colors.primary} />
          <Text style={styles.actionText}>{isActive ? 'Afslut sag' : 'Genåbn sag'}</Text>
        </Pressable>
      </View>

      <SegmentedControl
        options={[
          { value: 'open', label: `Åbne (${openList.length})` },
          { value: 'fixed', label: `Løste (${fixedCount})` },
        ]}
        selected={filter}
        onChange={setFilter}
      />
      {filter === 'open' && openList.length > 0 && (
        <Text style={styles.hint}>Swipe dine egne observationer til siden, når de er løst</Text>
      )}
    </View>
  )

  return (
    <View style={styles.container}>
      <FlatList
        data={visibleObservations}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: 110 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkmark-done-outline" size={44} color={colors.border} />
            <Text style={styles.emptyText}>
              {filter === 'open' ? 'Ingen åbne observationer' : 'Ingen løste observationer endnu'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <SwipeRow
            enabled={!item.fixed && item.createdBy === user.email}
            label={fixedLabel(item.category)}
            onSwipe={() => markAsFixed(item)}
          >
            <ObservationCard
              item={item}
              onPress={() => navigation.navigate('Observation', { observationId: item.id })}
            />
          </SwipeRow>
        )}
      />
      {isActive && (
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
          <Ionicons name="camera-outline" size={22} color="#fff" />
          <Text style={styles.addText}>Ny observation</Text>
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
    padding: 16,
    gap: 12,
  },
  infoCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    gap: 8,
    ...shadow,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  address: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  client: {
    flex: 1,
    color: colors.muted,
  },
  closedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  closedText: {
    color: colors.muted,
    fontWeight: 'bold',
    fontSize: 12,
  },
  map: {
    width: '100%',
    height: 200,
    borderRadius: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
  },
  actionText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  hint: {
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    marginTop: 20,
    gap: 6,
  },
  emptyText: {
    color: colors.muted,
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 16,
    ...shadow,
  },
  addText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})
