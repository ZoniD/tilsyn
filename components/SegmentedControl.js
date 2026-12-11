import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'

export default function SegmentedControl({ options, selected, onChange }) {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          style={[styles.segment, selected === option.value && styles.active]}
          onPress={() => onChange(option.value)}
        >
          <Text style={[styles.text, selected === option.value && styles.activeText]}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.border,
    borderRadius: 12,
    padding: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  active: {
    backgroundColor: colors.card,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
  text: {
    color: colors.muted,
    fontWeight: '600',
  },
  activeText: {
    color: colors.primary,
  },
})
