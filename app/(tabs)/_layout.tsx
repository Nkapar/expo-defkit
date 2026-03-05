import React from 'react';
import { Tabs } from 'expo-router';
import { useColorScheme, Platform, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

export default function TabLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#044f89', // İstediğin turuncu tonu
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: '#FFF',
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 90 : 70,
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          borderRadius: 30,
          marginHorizontal: 15,
          bottom: 15,
          elevation: 10,
          shadowColor: '#000',
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
      }}>

      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={28} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="video" // video.tsx dosyan buraya bağlanır
        options={{
          title: 'Video',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'videocam' : 'videocam-outline'} size={28} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="create"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <View style={styles.createButtonContainer}>
              <Ionicons name="add" size={35} color="#FFF" />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="notes"
        options={{
          title: 'Defter',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'journal' : 'journal-outline'} size={28} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="library"
        options={{
          title: 'Kitaplık',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'library' : 'library-outline'} size={28} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  createButtonContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2a0663',
    justifyContent: 'center',
    alignItems: 'center',
    top: Platform.OS === 'ios' ? -10 : -20, // Ortadaki artı butonunu yukarı taşır
    elevation: 8,
    shadowColor: '#db853a',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    borderWidth: 4,
    borderColor: '#4d8d04',
  },
});