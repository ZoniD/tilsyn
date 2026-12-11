import { StatusBar } from 'expo-status-bar'
import { ActivityIndicator, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { AuthProvider, useAuth } from './AuthContext'
import { colors } from './theme'
import LoginScreen from './screens/LoginScreen'
import CaseListScreen from './screens/CaseListScreen'
import NewCaseScreen from './screens/NewCaseScreen'
import CaseScreen from './screens/CaseScreen'
import NewObservationScreen from './screens/NewObservationScreen'
import ObservationScreen from './screens/ObservationScreen'
import MapScreen from './screens/MapScreen'
import MembersScreen from './screens/MembersScreen'

const Stack = createNativeStackNavigator()

function Navigation() {
  const { user, loading } = useAuth()
  const insets = useSafeAreaInsets()

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background, paddingBottom: insets.bottom },
      }}
    >
      {user ? (
        <>
          <Stack.Screen name="Sager" component={CaseListScreen} options={{ title: 'Tilsyn' }} />
          <Stack.Screen name="NySag" component={NewCaseScreen} options={{ title: 'Ny sag' }} />
          <Stack.Screen name="Sag" component={CaseScreen} options={{ title: 'Sag' }} />
          <Stack.Screen name="NyObservation" component={NewObservationScreen} options={{ title: 'Ny observation' }} />
          <Stack.Screen name="Observation" component={ObservationScreen} options={{ title: 'Observation' }} />
          <Stack.Screen name="Kort" component={MapScreen} options={{ title: 'Kort over sager' }} />
          <Stack.Screen name="Deltagere" component={MembersScreen} options={{ title: 'Deltagere' }} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AuthProvider>
          <NavigationContainer>
            <Navigation />
          </NavigationContainer>
        </AuthProvider>
        <StatusBar style="light" />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  )
}
