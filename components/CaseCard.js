import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'

export default function CaseCard({ item, openDefects, onPress }) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
        <Text style={styles.client} numberOfLines={1}>Bygherre: {item.client}</Text>
      </View>
      <View style={[styles.count, { backgroundColor: openDefects > 0 ? colors.defect : colors.fixed }]}>
        <Text style={styles.countNumber}>{openDefects}</Text>
        <Text style={styles.countText}>mangler</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 12,
    marginVertical: 6,
    gap: 12,
  },
  name: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
  },
  address: {
    color: colors.text,
  },
  client: {
    color: colors.muted,
    fontSize: 13,
  },
  count: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countNumber: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  countText: {
    color: '#fff',
    fontSize: 11,
  },
})
