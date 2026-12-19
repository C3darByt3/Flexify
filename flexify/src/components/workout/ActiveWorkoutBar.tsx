import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDuration } from "@/utils/analytics";

export const ActiveWorkoutBar: React.FC = () => {
  const activeWorkout = useActiveWorkoutStore((s) => s.activeWorkout);
  const { colors, radius, typography } = useTheme();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!activeWorkout) return;
    const tick = () =>
      setElapsed(Math.max(0, Math.floor((Date.now() - activeWorkout.startedAt) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [activeWorkout]);

  if (!activeWorkout) return null;

  const totalSets = activeWorkout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const completedSets = activeWorkout.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );

  return (
    <Pressable
      onPress={() => router.push("/(app)/user/active-workout")}
      style={({ pressed }) => [
        styles.bar,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.primary,
          borderRadius: radius.lg,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={[styles.pulseDot, { backgroundColor: colors.success }]} />
      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
          {activeWorkout.routineName}
        </Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          {completedSets}/{totalSets} sets done
        </Text>
      </View>
      <Text style={[typography.mono, { color: colors.primary, marginRight: 6 }]}>
        {formatDuration(elapsed)}
      </Text>
      <View style={[styles.resumePill, { backgroundColor: colors.primary }]}>
        <Ionicons name="play" size={14} color="#FFFFFF" />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1.5,
    gap: 10,
    elevation: 6,
  },
  pulseDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
  },
  meta: {
    fontSize: 12,
  },
  resumePill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
});
