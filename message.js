import { Alert, Platform } from 'react-native'

export function showMessage(title, text) {
  if (Platform.OS === 'web') {
    window.alert(title + '\n\n' + text)
  } else {
    Alert.alert(title, text)
  }
}

export function confirmAction(title, text, onConfirm) {
  if (Platform.OS === 'web') {
    if (window.confirm(title + '\n\n' + text)) {
      onConfirm()
    }
  } else {
    Alert.alert(title, text, [
      { text: 'Annuller', style: 'cancel' },
      { text: 'OK', style: 'destructive', onPress: onConfirm },
    ])
  }
}
