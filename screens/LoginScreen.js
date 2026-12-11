import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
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
      <View style={styles.logo}>
        <Ionicons name="construct" size={40} color="#fff" />
      </View>
      <Text style={styles.title}>Tilsyn</Text>
      <Text style={styles.subtitle}>Mangelregistrering på byggepladsen</Text>

      <View style={styles.form}>
        <View style={styles.inputRow}>
          <Ionicons name="mail-outline" size={20} color={colors.muted} />
          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor={colors.muted}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>
        <View style={styles.inputRow}>
          <Ionicons name="lock-closed-outline" size={20} color={colors.muted} />
          <TextInput
            style={styles.input}
            placeholder="Adgangskode (mindst 6 tegn)"
            placeholderTextColor={colors.muted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>
        {error !== '' && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={colors.defect} />
            <Text style={styles.error}>{error}</Text>
          </View>
        )}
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
  logo: {
    alignSelf: 'center',
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#C7D2FE',
    textAlign: 'center',
    marginBottom: 32,
  },
  form: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 20,
    gap: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.defectLight,
    borderRadius: 12,
    padding: 10,
  },
  error: {
    flex: 1,
    color: colors.defect,
    fontWeight: '600',
  },
  button: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondary: {
    backgroundColor: colors.primaryLight,
  },
  secondaryText: {
    color: colors.primary,
  },
})
