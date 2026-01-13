import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../../constants/appColors';

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  if (!state) {
    return null;
  }

  const isFocused = (index: number) => state.index === index;
  const navigateTo = (screenName: string) => navigation.navigate(screenName);

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <View style={styles.tabBarContainer}>
        <TouchableOpacity onPress={() => navigateTo('scan')} style={styles.scanButton}>
          <MaterialCommunityIcons name="camera-iris" size={32} color={AppColors.white} />
        </TouchableOpacity>

        <View style={styles.tabBar}>
        <TouchableOpacity onPress={() => navigateTo('index')} style={styles.tabItem}>
          <MaterialCommunityIcons name={isFocused(0) ? 'home' : 'home-outline'} size={28} color={isFocused(0) ? AppColors.primary : AppColors.secondary} />
          <Text style={{ color: isFocused(0) ? AppColors.primary : AppColors.secondary, fontSize: 10 }}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigateTo('ingredientes')} style={styles.tabItem}>
          <MaterialCommunityIcons name={isFocused(1) ? 'format-list-bulleted-square' : 'format-list-bulleted'} size={28} color={isFocused(1) ? AppColors.primary : AppColors.secondary} />
          <Text style={{ color: isFocused(1) ? AppColors.primary : AppColors.secondary, fontSize: 10 }}>Ingredientes</Text>
        </TouchableOpacity>

        <View style={styles.tabItem} />

        <TouchableOpacity onPress={() => navigateTo('geladeira')} style={styles.tabItem}>
          <MaterialCommunityIcons name={isFocused(3) ? 'fridge' : 'fridge-outline'} size={28} color={isFocused(3) ? AppColors.primary : AppColors.secondary} />
          <Text style={{ color: isFocused(3) ? AppColors.primary : AppColors.secondary, fontSize: 10 }}>Geladeira</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigateTo('shop')} style={styles.tabItem}>
          <MaterialCommunityIcons name={isFocused(4) ? 'cart' : 'cart-outline'} size={28} color={isFocused(4) ? AppColors.primary : AppColors.secondary} />
          <Text style={{ color: isFocused(4) ? AppColors.primary : AppColors.secondary, fontSize: 10 }}>Loja</Text>
        </TouchableOpacity>
      </View>
    </View>
    </SafeAreaView>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: AppColors.text },
        headerTintColor: AppColors.white,
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="ingredientes" options={{ title: 'Ingredientes' }} />
      <Tabs.Screen name="scan" options={{ title: 'Scan' }} />
      <Tabs.Screen name="geladeira" options={{ title: 'Geladeira' }} />
      <Tabs.Screen name="shop" options={{ title: 'Loja' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: AppColors.text,
  },
  tabBarContainer: {
    position: 'relative',
    width: '100%',
    alignItems: 'center',
    paddingBottom: 8,
  },
  scanButton: {
    position: 'absolute',
    top: -15,
    zIndex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: AppColors.primary,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  tabBar: {
    flexDirection: 'row',
    width: '100%',
    height: 60,
    backgroundColor: AppColors.text,
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});