import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

// Import Context
import { AuthProvider, AuthContext } from './src/context/AuthContext';

// Import Screens
import HomeScreen from './src/screens/HomeScreen';
import AddDoctorScreen from './src/screens/AddDoctorScreen';
import TourPlanScreen from './src/screens/TourPlanScreen';
import LogVisitScreen from './src/screens/LogVisitScreen';
import LoginScreen from './src/screens/LoginScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import FollowUpsScreen from './src/screens/FollowUpsScreen';
import DailyReportScreen from './src/screens/DailyReportScreen';

const Tab = createBottomTabNavigator();

function MrTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Dashboard') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Add Doctor') {
            iconName = focused ? 'person-add' : 'person-add-outline';
          } else if (route.name === 'Tour Plan') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Log Visit') {
            iconName = focused ? 'checkmark-circle' : 'checkmark-circle-outline';
          } else if (route.name === 'Follow-ups') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Daily Report') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#0ea5e9',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.05,
          shadowRadius: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        }
      })}
    >
      <Tab.Screen name="Dashboard" component={HomeScreen} options={{ title: 'Directory' }} />
      <Tab.Screen name="Add Doctor" component={AddDoctorScreen} />
      <Tab.Screen name="Tour Plan" component={TourPlanScreen} />
      <Tab.Screen name="Log Visit" component={LogVisitScreen} />
      <Tab.Screen name="Follow-ups" component={FollowUpsScreen} />
      <Tab.Screen name="Daily Report" component={DailyReportScreen} />
    </Tab.Navigator>
  );
}

function AdminTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#0ea5e9',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: {}
      })}
    >
      <Tab.Screen name="Admin Dash" component={AdminDashboardScreen} options={{ title: 'Dashboard' }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { user, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return null; // or a splash screen
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      {!user ? (
        <LoginScreen />
      ) : user.role === 'admin' ? (
        <AdminTabNavigator />
      ) : (
        <MrTabNavigator />
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
