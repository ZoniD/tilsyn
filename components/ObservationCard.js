import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { categoryColor, categoryLabel, colors, formatDate } from '../theme'

export default function ObservationCard({ item, onPress }) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Image style={styles.image} source={{ uri: item.imageUrl }} />
      <View style={styles.info}>
        <View style={[styles.badge, { backgroundColor: item.fixed ? colors.fixed : categoryColor(item.category) }]}>
          <Text style={styles.badgeText}>
            {item.fixed ? 'Udbedret' : categoryLabel(item.category)}
          </Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.meta}>{formatDate(item.createdAt)} · {item.createdBy}</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    gap: 12,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 10,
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
    borderRadius: 6,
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
