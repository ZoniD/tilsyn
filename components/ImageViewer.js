import { Image, Modal, Pressable, StyleSheet, Text } from 'react-native'

export default function ImageViewer({ uri, visible, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.background} onPress={onClose}>
        <Image style={styles.image} source={{ uri: uri }} resizeMode="contain" />
        <Text style={styles.closeText}>Tryk for at lukke</Text>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '80%',
  },
  closeText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 15,
  },
})
