import { StyleSheet, Text, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { colors } from '../theme'

const SWIPE_LIMIT = 120

export default function SwipeRow({ children, enabled, label, onSwipe }) {
  const translateX = useSharedValue(0)

  const pan = usePanGesture({
    enabled: enabled,
    activeOffsetX: [-15, 15],
    failOffsetY: [-10, 10],
    onUpdate: (event) => {
      'worklet'
      translateX.value = event.translationX
    },
    onDeactivate: () => {
      'worklet'
      if (Math.abs(translateX.value) > SWIPE_LIMIT) {
        const target = translateX.value > 0 ? 500 : -500
        translateX.value = withTiming(target, { duration: 200 }, () => {
          scheduleOnRN(onSwipe)
        })
      } else {
        translateX.value = withSpring(0)
      }
    },
  })

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: 1 - Math.min(Math.abs(translateX.value) / 400, 0.7),
  }))

  return (
    <View style={styles.wrapper}>
      <View style={styles.background}>
        <Text style={styles.backgroundText}>✓ {label}</Text>
        <Text style={styles.backgroundText}>✓ {label}</Text>
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View style={animatedStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginVertical: 6,
  },
  background: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.fixed,
    borderRadius: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backgroundText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
})
