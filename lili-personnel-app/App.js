import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './src/screens/HomeScreen';
import AddPersonScreen from './src/screens/AddPersonScreen';
import PersonListScreen from './src/screens/PersonListScreen';
import PersonDetailScreen from './src/screens/PersonDetailScreen';
import SearchScreen from './src/screens/SearchScreen';
import DocumentsScreen from './src/screens/DocumentsScreen';
import MissingDocsScreen from './src/screens/MissingDocsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { colors } from './src/theme/colors';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.primaryDark,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Lili Personnel' }} />
        <Stack.Screen name="AddPerson" component={AddPersonScreen} options={{ title: 'Ajouter une personne' }} />
        <Stack.Screen name="PersonList" component={PersonListScreen} options={{ title: 'Personnel' }} />
        <Stack.Screen name="PersonDetail" component={PersonDetailScreen} options={{ title: 'Fiche' }} />
        <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Rechercher' }} />
        <Stack.Screen name="Documents" component={DocumentsScreen} options={{ title: 'Documents' }} />
        <Stack.Screen name="MissingDocs" component={MissingDocsScreen} options={{ title: 'Documents manquants' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Paramètres' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
