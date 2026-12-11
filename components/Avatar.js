import { StyleSheet, Text, View } from 'react-native'

export default function Avatar({ email, size = 40, color, textColor = '#fff' }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.letter, { fontSize: size * 0.42, color: textColor }]}>
        {email ? email[0].toUpperCase() : '?'}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    fontWeight: 'bold',
  },
})
