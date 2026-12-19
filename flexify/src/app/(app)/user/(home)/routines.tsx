import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  useDeleteRoutineMutation,
  useDuplicateRoutineMutation,
  useRoutinesQuery,
} from "@/hooks/queries/useRoutines";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useToastStore } from "@/stores/useToastStore";
import { useTheme } from "@/theme/ThemeProvider";
import { RoutinePlan } from "@/types/models";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Screen,
  Skeleton,
} from "@/components/ui";

function formatLastPerformed(iso: string | null) {
  if (!iso) return "Never performed";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Never performed";
  return `Last done ${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

export default function RoutinesScreen() {
  const { colors, typography } = useTheme();
  const defaultRestSeconds = usePreferencesStore((s) => s.defaultRestSeconds);
  const activeWorkout = useActiveWorkoutStore((s) => s.activeWorkout);
  const startFromRoutine = useActiveWorkoutStore((s) => s.startFromRoutine);
  const showToast = useToastStore((s) => s.showToast);

  const { data: routines = [], isLoading } = useRoutinesQuery();
  const deleteRoutine = useDeleteRoutineMutation();
  const duplicateRoutine = useDuplicateRoutineMutation();

  const [selectedSplit, setSelectedSplit] = useState<string>("All");
  const [deleteTarget, setDeleteTarget] = useState<RoutinePlan | null>(null);

  const splitTabs = useMemo(() => {
    const unique = Array.from(
      new Set(routines.map((r) => r.split_type || "Custom"))
    );
    return ["All", ...unique];
  }, [routines]);

  const filtered = useMemo(() => {
    if (selectedSplit === "All") return routines;
    return routines.filter((r) => (r.split_type || "Custom") === selectedSplit);
  }, [routines, selectedSplit]);

  const handleStart = (routine: RoutinePlan) => {
    if (routine.exercises.length === 0) {
      showToast("Add exercises to this routine first.", "warning");
      router.push(`/(app)/user/${routine.id}`);
      return;
    }
    startFromRoutine(routine, defaultRestSeconds);
    router.push("/(app)/user/active-workout");
  };

  const handleDuplicate = async (routine: RoutinePlan) => {
    try {
      await duplicateRoutine.mutateAsync(routine);
      showToast(`Duplicated "${routine.name}"`, "success");
    } catch (e: any) {
      showToast(e?.message || "Failed to duplicate routine", "error");
    }
  };

  return (
    <Screen
      scroll
      edges={["top"]}
      contentContainerStyle={[
        styles.content,
        activeWorkout ? { paddingBottom: 110 } : undefined,
      ]}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[typography.h1, { color: colors.text }]}>Routines</Text>
          <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
            {routines.length} workout template{routines.length === 1 ? "" : "s"}
          </Text>
        </View>

        <View style={styles.headerBtns}>
          <Button
            title="Smart Split"
            variant="secondary"
            size="sm"
            onPress={() => router.push("/(app)/user/generate-split")}
            leftIcon={<Ionicons name="sparkles" size={14} color={colors.primary} />}
          />
          <Button
            title="New"
            size="sm"
            onPress={() => router.push("/(app)/user/add")}
            leftIcon={<Ionicons name="add" size={16} color="#FFFFFF" />}
          />
        </View>
      </View>

      {splitTabs.length > 2 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterStrip}
        >
          {splitTabs.map((tab) => (
            <Badge
              key={tab}
              label={tab}
              selected={selectedSplit === tab}
              onPress={() => setSelectedSplit(tab)}
            />
          ))}
        </ScrollView>
      ) : null}

      {isLoading ? (
        <View style={styles.list}>
          <Skeleton height={150} borderRadius={16} />
          <Skeleton height={150} borderRadius={16} />
        </View>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="barbell-outline"
          title="No routines yet"
          description="Auto-generate a proven workout split or build a custom routine from 1,500+ exercises."
          actionLabel="Auto-Generate Split"
          onAction={() => router.push("/(app)/user/generate-split")}
          secondaryLabel="Create Custom"
          onSecondaryAction={() => router.push("/(app)/user/add")}
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((routine) => {
            const musclePreview = Array.from(
              new Set(
                routine.exercises
                  .map((e) => e.target_muscle || e.body_part)
                  .filter(Boolean)
              )
            ).slice(0, 3);

            return (
              <Card
                key={routine.id}
                onPress={() => router.push(`/(app)/user/${routine.id}`)}
                style={styles.routineCard}
              >
                <View style={styles.cardTop}>
                  <Badge label={routine.split_type || "Custom"} tone="primary" />
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    {formatLastPerformed(routine.last_performed_at)}
                  </Text>
                </View>

                <View style={styles.titleBlock}>
                  <Text style={[typography.h2, { color: colors.text }]} numberOfLines={1}>
                    {routine.name}
                  </Text>
                  {routine.description ? (
                    <Text
                      style={[typography.bodySmall, { color: colors.textSecondary }]}
                      numberOfLines={2}
                    >
                      {routine.description}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.metaStrip}>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {routine.exercises.length} exercise
                    {routine.exercises.length === 1 ? "" : "s"}
                  </Text>
                  {musclePreview.length > 0 ? (
                    <Text
                      style={[typography.caption, { color: colors.textMuted, flex: 1 }]}
                      numberOfLines={1}
                    >
                      • {musclePreview.join(", ")}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.cardActions}>
                  <Button
                    title="Start Workout"
                    size="sm"
                    onPress={() => handleStart(routine)}
                    leftIcon={<Ionicons name="play" size={14} color="#FFFFFF" />}
                    style={{ flex: 1 }}
                  />
                  <Pressable
                    onPress={() => router.push(`/(app)/user/${routine.id}`)}
                    hitSlop={6}
                    style={[styles.actionIcon, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Ionicons name="create-outline" size={18} color={colors.text} />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDuplicate(routine)}
                    hitSlop={6}
                    style={[styles.actionIcon, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Ionicons name="copy-outline" size={18} color={colors.text} />
                  </Pressable>
                  <Pressable
                    onPress={() => setDeleteTarget(routine)}
                    hitSlop={6}
                    style={[styles.actionIcon, { backgroundColor: colors.dangerSoft }]}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </Pressable>
                </View>
              </Card>
            );
          })}
        </View>
      )}

      <ConfirmDialog
        visible={!!deleteTarget}
        title="Delete Routine?"
        message={`Delete "${deleteTarget?.name}"? Your past workout history will be preserved.`}
        confirmLabel="Delete"
        destructive
        loading={deleteRoutine.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await deleteRoutine.mutateAsync(deleteTarget.id);
            showToast("Routine deleted", "info");
            setDeleteTarget(null);
          } catch (e: any) {
            showToast(e?.message || "Failed to delete routine", "error");
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerBtns: {
    flexDirection: "row",
    gap: 8,
  },
  filterStrip: {
    gap: 8,
  },
  list: {
    gap: 12,
  },
  routineCard: {
    gap: 10,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleBlock: {
    gap: 3,
  },
  metaStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
