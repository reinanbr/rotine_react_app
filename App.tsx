/**
 * Componente principal da aplicação Weekly Routine
 * Gerencia navegação, tema e estrutura base da aplicação
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';

// Contexto e providers
import { AppProvider, useApp } from './src/contexts/AppContext';

// Telas
import HomeScreen from './src/screens/HomeScreen';
import TaskListScreen from './src/screens/TaskListScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Tipos
import { RootStackParamList } from './src/types';

// Configuração de temas personalizados
const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6200EA',
    primaryContainer: '#EADDFF',
    secondary: '#03DAC6',
    secondaryContainer: '#B2DFDB',
    tertiary: '#FF6B35',
    surface: '#FFFFFF',
    surfaceVariant: '#F5F5F5',
    background: '#FAFAFA',
    error: '#F44336',
    errorContainer: '#FFEBEE',
    onPrimary: '#FFFFFF',
    onSecondary: '#000000',
    onSurface: '#1C1B1F',
    onBackground: '#1C1B1F',
    outline: '#79747E',
  },
};

const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#BB86FC',
    primaryContainer: '#3700B3',
    secondary: '#03DAC6',
    secondaryContainer: '#00695C',
    tertiary: '#FF6B35',
    surface: '#121212',
    surfaceVariant: '#1E1E1E',
    background: '#121212',
    error: '#CF6679',
    errorContainer: '#B00020',
    onPrimary: '#000000',
    onSecondary: '#000000',
    onSurface: '#FFFFFF',
    onBackground: '#FFFFFF',
    outline: '#938F94',
  },
};

// Criação do navegador de tabs
const Tab = createBottomTabNavigator<RootStackParamList>();

// Componente de navegação principal
const AppNavigator: React.FC = () => {
  const { state } = useApp();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home';
              break;
            case 'TaskList':
              iconName = focused ? 'assignment' : 'assignment';
              break;
            case 'Statistics':
              iconName = focused ? 'analytics' : 'analytics';
              break;
            case 'Settings':
              iconName = focused ? 'settings' : 'settings';
              break;
            default:
              iconName = 'help';
          }

          return <MaterialIcons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6200EA',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          backgroundColor: state.settings?.theme === 'dark' ? '#1E1E1E' : '#FFFFFF',
          borderTopColor: state.settings?.theme === 'dark' ? '#333' : '#E0E0E0',
          elevation: 8,
          shadowOpacity: 0.1,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: -2 },
        },
        headerStyle: {
          backgroundColor: state.settings?.theme === 'dark' ? '#1E1E1E' : '#6200EA',
          elevation: 4,
          shadowOpacity: 0.1,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ 
          title: 'Início',
          headerTitle: 'Weekly Routine'
        }} 
      />
      <Tab.Screen 
        name="TaskList" 
        component={TaskListScreen}
        options={{ 
          title: 'Tarefas',
          headerTitle: 'Minhas Tarefas'
        }} 
      />
      <Tab.Screen 
        name="Statistics" 
        component={StatisticsScreen}
        options={{ 
          title: 'Estatísticas',
          headerTitle: 'Meu Progresso'
        }} 
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ 
          title: 'Configurações',
          headerTitle: 'Configurações'
        }} 
      />
    </Tab.Navigator>
  );
};

// Componente de loading durante inicialização
const LoadingScreen: React.FC = () => (
  <SafeAreaProvider style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <MaterialIcons name="schedule" size={64} color="#6200EA" />
    <Text style={{ fontSize: 18, marginTop: 16, color: '#666' }}>
      Inicializando Weekly Routine...
    </Text>
  </SafeAreaProvider>
);

// Componente de erro
const ErrorScreen: React.FC<{ error: string }> = ({ error }) => (
  <SafeAreaProvider style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
    <MaterialIcons name="error" size={64} color="#F44336" />
    <Text style={{ fontSize: 18, marginTop: 16, color: '#333', textAlign: 'center' }}>
      Ops! Algo deu errado
    </Text>
    <Text style={{ fontSize: 14, marginTop: 8, color: '#666', textAlign: 'center' }}>
      {error}
    </Text>
  </SafeAreaProvider>
);

// Componente principal da aplicação
const AppContent: React.FC = () => {
  const { state } = useApp();

  // Determina qual tema usar
  const getCurrentTheme = () => {
    if (!state.settings) return lightTheme;
    
    switch (state.settings.theme) {
      case 'dark':
        return darkTheme;
      case 'light':
        return lightTheme;
      case 'auto':
      default:
        // Aqui poderia usar Appearance.getColorScheme() para detectar tema do sistema
        return lightTheme;
    }
  };

  // Estados de loading e erro
  if (!state.isInitialized && state.loading) {
    return <LoadingScreen />;
  }

  if (state.error && !state.isInitialized) {
    return <ErrorScreen error={state.error} />;
  }

  return (
    <PaperProvider theme={getCurrentTheme()}>
      <SafeAreaProvider>
        <NavigationContainer>
          <AppNavigator />
          <StatusBar 
            style={state.settings?.theme === 'dark' ? 'light' : 'dark'} 
            backgroundColor={state.settings?.theme === 'dark' ? '#1E1E1E' : '#6200EA'}
          />
        </NavigationContainer>
      </SafeAreaProvider>
    </PaperProvider>
  );
};

// Componente raiz da aplicação
const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
