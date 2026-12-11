import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { showMessage } from '../message'
import { colors } from '../theme'

export default function InviteField({ members, onInvite }) {
  const [email, setEmail] = useState('')

  function invite() {
    const newEmail = email.trim().toLowerCase()
    if (!newEmail.includes('@')) {
      showMessage('Ugyldig e-mail', 'Skriv e-mailen på den person, du vil invitere.')
      return
    }
    if (members.includes(newEmail)) {
      showMessage('Allerede med', newEmail + ' er allerede med på sagen.')
      return
    }
    onInvite(newEmail)
    setEmail('')
  }

  return (
    <View style={styles.row}>
      <TextInput
        style={styles.input}
        placeholder="E-mail på kollega"
        placeholderTextColor={colors.muted}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        onSubmitEditing={invite}
      />
      <Pressable style={styles.button} onPress={invite}>
        <Text style={styles.buttonText}>Inviter</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 13,
    fontSize: 16,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
})
