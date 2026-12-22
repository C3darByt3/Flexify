import React from "react";
import { StyleSheet, View } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { ActiveWorkoutBar } from "@/components/workout/ActiveWorkoutBar";

export default function HomeTabsLayout() {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "700",
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "home" : "home-outline"}
                size={22}
                color={typeof color === "string" ? color : focused ? colors.primary : colors.textMuted}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="routines"
          options={{
            title: "Routines",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "barbell" : "barbell-outline"}
                size={23}
                color={typeof color === "string" ? color : focused ? colors.primary : colors.textMuted}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="progress"
          options={{
            title: "Progress",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "stats-chart" : "stats-chart-outline"}
                size={21}
                color={typeof color === "string" ? color : focused ? colors.primary : colors.textMuted}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "person" : "person-outline"}
                size={22}
                color={typeof color === "string" ? color : focused ? colors.primary : colors.textMuted}
              />
            ),
          }}
        />
      </Tabs>
      <View pointerEvents="box-none" style={styles.floatingBarWrap}>
        <ActiveWorkoutBar />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  floatingBarWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 66,
  },
});
