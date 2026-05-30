import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from '../theme/colors';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import WatchlistScreen from '../screens/WatchlistScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export const TabNavigator = ({ route }: any) => {
  const insets = useSafeAreaInsets(); 

  const user = route.params?.user;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { 
          backgroundColor: Colors.background, 
          borderTopWidth: 1,
          borderTopColor: Colors.border,
          height: 100,
          paddingBottom: 25,
          position: 'absolute',
          elevation: 0,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarIcon: ({ color, size }: { color: string; size: number }) => {
          let iconName: any;
          if (route.name === 'Home') iconName = 'home-outline';
          else if (route.name === 'Search') iconName = 'search-outline';
          else if (route.name === 'Watchlist') iconName = 'bookmark-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';

          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        initialParams={{ user }} 
      />
      <Tab.Screen 
        name="Search" 
        component={SearchScreen} 
        initialParams={{ user }}
      />
      <Tab.Screen 
        name="Watchlist" 
        component={WatchlistScreen} 
        initialParams={{ user }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        initialParams={{ user }}
      />
    </Tab.Navigator>
  );
};