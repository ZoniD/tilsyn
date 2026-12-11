import { Pressable, StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors, shadow } from '../theme'

export default function CaseCard({ item, openDefects, onPress }) {
  const hasDefects = openDefects > 0

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.icon}>
        <Ionicons name="business-outline" size={24} color={colors.primary} />
      </View>

      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <View style={styles.row}>
          <Ionicons name="location-outline" size={14} color={colors.muted} />
          <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: hasDefects ? colors.defectLight : colors.fixedLight }]}>
          <Text style={[styles.badgeText, { color: hasDefects ? colors.defect : colors.fixed }]}>
            {openDefects === 1 ? '1 åben mangel' : hasDefects ? `${openDefects} åbne mangler` : 'Ingen åbne mangler'}
          </Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    gap: 14,
    ...shadow,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  address: {
    flex: 1,
    color: colors.muted,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 2,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
})
