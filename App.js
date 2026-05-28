// ============================================================
// App.js — Robot Trieur App
// React Native + Expo
// Interface moderne & navigation améliorée
// ============================================================

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './screens/HomeScreen';
import BluetoothScreen from './screens/BluetoothScreen';
import ControlScreen from './screens/ControlScreen';
import HistoryScreen from './screens/HistoryScreen';

import { BluetoothProvider } from './utils/BluetoothContext';
import { COLORS } from './utils/theme';

// ── SVG ─────────────────────────────────────────────────────
import Svg, { Path, Polyline, Circle } from 'react-native-svg';

// ============================================================
// Icônes
// ============================================================

const IconHome = ({ color, size = 22 }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <Polyline points="9 22 9 12 15 12 15 22" />
  </Svg>
);

const IconBluetooth = ({ color, size = 22 }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Polyline points="6.5 6.5 17.5 17.5" />
    <Polyline points="17.5 6.5 12 12 17.5 17.5" />
    <Polyline points="6.5 17.5 12 12" />
  </Svg>
);

const IconControl = ({ color, size = 22 }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Circle cx="12" cy="12" r="3" />
    <Path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
  </Svg>
);

const IconHistory = ({ color, size = 22 }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Circle cx="12" cy="12" r="10" />
    <Polyline points="12 6 12 12 16 14" />
  </Svg>
);

// ============================================================
// Navigation
// ============================================================

const Tab = createBottomTabNavigator();

const AppTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.bg,
    card: COLORS.bg2,
    border: COLORS.border,
    text: COLORS.text,
    primary: COLORS.accent,
  },
};

// ============================================================
// App
// ============================================================

export default function App() {
  return (
    <BluetoothProvider>
      <NavigationContainer theme={AppTheme}>
        <StatusBar style="light" backgroundColor={COLORS.bg} />

        <Tab.Navigator
          initialRouteName="Accueil"
          screenOptions={({ route }) => ({
            headerShown: false,

            tabBarHideOnKeyboard: true,

            tabBarStyle: styles.tabBar,

            tabBarActiveTintColor: COLORS.accent,
            tabBarInactiveTintColor: COLORS.textMuted,

            tabBarLabelStyle: styles.tabLabel,

            tabBarIconStyle: {
              marginTop: 2,
            },

            tabBarIcon: ({ color, size, focused }) => {
              const iconSize = focused ? size + 2 : size;

              switch (route.name) {
                case 'Accueil':
                  return (
                    <View style={focused ? styles.activeIcon : null}>
                      <IconHome color={color} size={iconSize} />
                    </View>
                  );

                case 'Bluetooth':
                  return (
                    <View style={focused ? styles.activeIcon : null}>
                      <IconBluetooth color={color} size={iconSize} />
                    </View>
                  );

                case 'Contrôle':
                  return (
                    <View style={focused ? styles.activeIcon : null}>
                      <IconControl color={color} size={iconSize} />
                    </View>
                  );

                case 'Historique':
                  return (
                    <View style={focused ? styles.activeIcon : null}>
                      <IconHistory color={color} size={iconSize} />
                    </View>
                  );

                default:
                  return null;
              }
            },
          })}
        >
          <Tab.Screen
            name="Accueil"
            component={HomeScreen}
          />

          <Tab.Screen
            name="Bluetooth"
            component={BluetoothScreen}
          />

          <Tab.Screen
            name="Contrôle"
            component={ControlScreen}
          />

          <Tab.Screen
            name="Historique"
            component={HistoryScreen}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </BluetoothProvider>
  );
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,

    height: 68,

    borderRadius: 22,

    backgroundColor: COLORS.bg2,

    borderTopWidth: 1,
    borderColor: COLORS.border,

    paddingTop: 8,
    paddingBottom: 8,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.18,
    shadowRadius: 18,

    elevation: 10,
  },

  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.4,
    marginBottom: 2,
  },

  activeIcon: {
    transform: [{ scale: 1.08 }],
  },
});