import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'
import { colors } from '../theme'

function errorText(code) {
  if (code === 'auth/invalid-email') return 'E-mailen er ikke gyldig.'
  if (code === 'auth/missing-password') return 'Skriv en adgangskode.'
  if (code === 'auth/weak-password') return 'Adgangskoden skal være mindst 6 tegn.'
  if (code === 'auth/email-already-in-use') return 'Der findes allerede en bruger med den e-mail. Log ind i stedet.'
  if (code === 'auth/invalid-credential') return 'Forkert e-mail eller adgangskode.'
  if (code === 'auth/too-many-requests') return 'For mange forsøg. Vent lidt og prøv igen.'
  if (code === 'auth/network-request-failed') return 'Ingen internetforbindelse.'
  return 'Noget gik galt: ' + code
}

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function login() {
    setError('')
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (e) {
      setError(errorText(e.code))
    }
  }

  async function signUp() {
    setError('')
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password)
    } catch (e) {
      setError(errorText(e.code))
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>Tilsyn</Text>
      <Text style={styles.subtitle}>Mangelregistrering på byggepladsen</Text>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Adgangskode (mindst 6 tegn)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <Pressable style={styles.button} onPress={login}>
          <Text style={styles.buttonText}>Log ind</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.secondary]} onPress={signUp}>
          <Text style={[styles.buttonText, styles.secondaryText]}>Opret bruger</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#cfd8e3',
    textAlign: 'center',
    marginBottom: 32,
  },
  form: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  error: {
    color: colors.defect,
    fontWeight: '600',
  },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  secondaryText: {
    color: colors.primary,
  },
})
