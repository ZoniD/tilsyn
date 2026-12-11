import { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { arrayRemove, arrayUnion, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { database } from '../firebase'
import { useAuth } from '../AuthContext'
import { confirmAction } from '../message'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors, shadow } from '../theme'
import Avatar from '../components/Avatar'
import InviteField from '../components/InviteField'

export default function MembersScreen({ route }) {
  const { caseId } = route.params
  const { user } = useAuth()
  const [caseData, setCaseData] = useState(null)

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(database, 'cases', caseId), (snapshot) => {
      if (snapshot.exists()) {
        setCaseData(snapshot.data())
      }
    })
    return unsubscribe
  }, [caseId])

  if (!caseData) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.primary} />
  }

  const members = caseData.members || []
  const isAdmin = caseData.createdBy === user.email

  function inviteMember(email) {
    updateDoc(doc(database, 'cases', caseId), { members: arrayUnion(email) })
  }

  function removeMember(email) {
    confirmAction('Fjern deltager', 'Skal ' + email + ' fjernes fra sagen?', () =>
      updateDoc(doc(database, 'cases', caseId), { members: arrayRemove(email) })
    )
  }

  return (
    <View style={styles.container}>
      {isAdmin ? (
        <View style={styles.inviteCard}>
          <Text style={styles.title}>Inviter en kollega</Text>
          <InviteField members={members} onInvite={inviteMember} />
          <Text style={styles.hint}>Den inviterede ser sagen, når de logger ind med samme e-mail.</Text>
        </View>
      ) : (
        <View style={styles.infoBox}>
          <Ionicons name="shield-checkmark" size={18} color={colors.primary} />
          <Text style={styles.infoText}>Kun admin ({caseData.createdBy}) kan invitere og fjerne deltagere.</Text>
        </View>
      )}

      <Text style={styles.listTitle}>{members.length} deltagere</Text>
      <FlatList
        data={members}
        keyExtractor={(item) => item}
        renderItem={({ item }) => (
          <View style={styles.member}>
            <Avatar email={item} size={40} color={colors.primaryLight} textColor={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.memberEmail} numberOfLines={1}>{item}</Text>
              {item === user.email && <Text style={styles.role}>Dig</Text>}
            </View>
            {item === caseData.createdBy && (
              <View style={styles.adminBadge}>
                <Ionicons name="shield-checkmark" size={14} color={colors.accent} />
                <Text style={styles.adminText}>Admin</Text>
              </View>
            )}
            {isAdmin && item !== caseData.createdBy && (
              <Pressable onPress={() => removeMember(item)}>
                <Ionicons name="trash-outline" size={20} color={colors.defect} />
              </Pressable>
            )}
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    gap: 10,
  },
  inviteCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    ...shadow,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
  },
  hint: {
    color: colors.muted,
    fontSize: 13,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 12,
  },
  infoText: {
    flex: 1,
    color: colors.primary,
  },
  listTitle: {
    color: colors.muted,
    fontWeight: 'bold',
    marginTop: 8,
  },
  member: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    ...shadow,
  },
  memberEmail: {
    fontSize: 16,
    color: colors.text,
  },
  role: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  adminText: {
    color: colors.accent,
    fontWeight: 'bold',
    fontSize: 12,
  },
})
