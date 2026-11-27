import { StatusBar } from 'expo-status-bar'
import { ActivityIndicator, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { AuthProvider, useAuth } from './AuthContext'
import { colors } from './theme'
import LoginScreen from './screens/LoginScreen'
import ListScreen from './screens/ListScreen'
import NewItemScreen from './screens/NewItemScreen'
import DetailScreen from './screens/DetailScreen'
import MapScreen from './screens/MapScreen'

const Stack = createNativeStackNavigator()

function Navigation() {
  const { user, loading } = useAuth()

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
      }}
    >
      {user ? (
        <>
          <Stack.Screen name="Liste" component={ListScreen} options={{ title: 'Hittegods' }} />
          <Stack.Screen name="NyMelding" component={NewItemScreen} options={{ title: 'Ny melding' }} />
          <Stack.Screen name="Detalje" component={DetailScreen} options={{ title: 'Detaljer' }} />
          <Stack.Screen name="Kort" component={MapScreen} options={{ title: 'Kort over campus' }} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  )
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <NavigationContainer>
          <Navigation />
        </NavigationContainer>
      </AuthProvider>
      <StatusBar style="light" />
    </GestureHandlerRootView>
  )
}
