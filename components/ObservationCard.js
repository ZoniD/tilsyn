import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { categoryColor, categoryLabel, colors, fixedLabel, formatDate, shadow } from '../theme'

export default function ObservationCard({ item, onPress }) {
  const badgeColor = item.fixed ? colors.fixed : categoryColor(item.category)

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Image style={styles.image} source={{ uri: item.imageUrl }} />
      <View style={styles.info}>
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={styles.badgeText}>{item.fixed ? fixedLabel(item.category) : categoryLabel(item.category)}</Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.meta} numberOfLines={1}>{formatDate(item.createdAt)} · {item.createdBy}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 10,
    paddingRight: 14,
    alignItems: 'center',
    gap: 12,
    ...shadow,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: colors.border,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  meta: {
    fontSize: 12,
    color: colors.muted,
  },
})
