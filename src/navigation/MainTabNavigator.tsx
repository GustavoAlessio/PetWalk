import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../theme';

import DashboardScreen from '../screens/dashboard/DashboardScreen';
import WalkScreen from '../screens/walk/WalkScreen';
import WalkSummaryScreen from '../screens/walk/WalkSummaryScreen';
import FeedScreen from '../screens/feed/FeedScreen';
import CreatePostScreen from '../screens/feed/CreatePostScreen';
import RemindersScreen from '../screens/reminders/RemindersScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import RankingScreen from '../screens/ranking/RankingScreen';
import PremiumScreen from '../screens/premium/PremiumScreen';

export type MainTabParamList = {
  Dashboard: undefined;
  WalkStack: undefined;
  FeedStack: undefined;
  Reminders: undefined;
  Profile: undefined;
};

export type WalkStackParamList = {
  Walk: undefined;
  WalkSummary: {
    walkId: string;
    distance: number;
    duration: number;
    coordinates: Array<{ latitude: number; longitude: number }>;
  };
};

export type FeedStackParamList = {
  Feed: undefined;
  CreatePost: { walkData?: any };
  UserProfile: { userId: string };
  Ranking: undefined;
  Premium: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const WalkStack = createNativeStackNavigator<WalkStackParamList>();
const FeedStack = createNativeStackNavigator<FeedStackParamList>();

function WalkStackNavigator() {
  return (
    <WalkStack.Navigator screenOptions={{ headerShown: false }}>
      <WalkStack.Screen name="Walk" component={WalkScreen} />
      <WalkStack.Screen name="WalkSummary" component={WalkSummaryScreen} />
    </WalkStack.Navigator>
  );
}

function FeedStackNavigator() {
  return (
    <FeedStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Colors.surface },
        headerTintColor: Colors.text.primary,
        headerTitleStyle: {
          fontWeight: Typography.weights.bold,
          fontSize: Typography.sizes.lg,
        },
      }}
    >
      <FeedStack.Screen
        name="Feed"
        component={FeedScreen}
        options={{ headerShown: false }}
      />
      <FeedStack.Screen
        name="CreatePost"
        component={CreatePostScreen}
        options={{ title: 'Nova Publicação' }}
      />
      <FeedStack.Screen
        name="UserProfile"
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
      <FeedStack.Screen
        name="Ranking"
        component={RankingScreen}
        options={{ title: 'Ranking' }}
      />
      <FeedStack.Screen
        name="Premium"
        component={PremiumScreen}
        options={{ title: 'Premium' }}
      />
    </FeedStack.Navigator>
  );
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.text.secondary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'WalkStack':
              iconName = focused ? 'paw' : 'paw-outline';
              break;
            case 'FeedStack':
              iconName = focused ? 'camera' : 'camera-outline';
              break;
            case 'Reminders':
              iconName = focused ? 'notifications' : 'notifications-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'home-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarLabel: 'Início' }}
      />
      <Tab.Screen
        name="WalkStack"
        component={WalkStackNavigator}
        options={{ tabBarLabel: 'Passeio' }}
      />
      <Tab.Screen
        name="FeedStack"
        component={FeedStackNavigator}
        options={{ tabBarLabel: 'Feed' }}
      />
      <Tab.Screen
        name="Reminders"
        component={RemindersScreen}
        options={{ tabBarLabel: 'Lembretes' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm,
    height: 60,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
    marginTop: 2,
  },
});
