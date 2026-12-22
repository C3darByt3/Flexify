import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useToastStore } from "@/stores/useToastStore";
import { useLogWorkoutMutation, useWorkoutSessionsQuery } from "@/hooks/queries/useSessions";
import { useTheme } from "@/theme/ThemeProvider";
import {
  computePersonalRecords,
  formatDuration,
  formatVolume,
} from "@/utils/analytics";
import { Button, Card, ConfirmDialog, EmptyState, Screen } from "@/components/ui";
import {
  ExerciseDetailData,
  ExerciseDetailModal,
} from "@/components/routines/ExerciseDetailModal";

export default function ActiveWorkoutScreen() {
  const { colors, typography, radius } = useTheme();
  const weightUnit = usePreferencesStore((s) => s.weightUnit);
  const showToast = useToastStore((s) => s.showToast);

  const activeWorkout = useActiveWorkoutStore((s) => s.activeWorkout);
  const restTimerEndAt = useActiveWorkoutStore((s) => s.restTimerEndAt);
  const addSet = useActiveWorkoutStore((s) => s.addSet);
  const removeSet = useActiveWorkoutStore((s) => s.removeSet);
  const updateSet = useActiveWorkoutStore((s) => s.updateSet);
  const toggleSetComplete = useActiveWorkoutStore((s) => s.toggleSetComplete);
  const removeExerciseFromWorkout = useActiveWorkoutStore((s) => s.removeExerciseFromWorkout);
  const updateWorkoutMeta = useActiveWorkoutStore((s) => s.updateWorkoutMeta);
  const adjustRestTimer = useActiveWorkoutStore((s) => s.adjustRestTimer);
  const clearRestTimer = useActiveWorkoutStore((s) => s.clearRestTimer);
  const discardWorkout = useActiveWorkoutStore((s) => s.discardWorkout);

  const logWorkoutMutation = useLogWorkoutMutation();
  const { data: pastSessions = [] } = useWorkoutSessionsQuery();

  const [elapsedSec, setElapsedSec] = useState(0);
  const [restRemainingSec, setRestRemainingSec] = useState(0);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [detailEx, setDetailEx] = useState<ExerciseDetailData | null>(null);
  const [summary, setSummary] = useState<{
    durationSeconds: number;
    setsCompleted: number;
    totalVolume: number;
    newPRs: number;
  } | null>(null);

  useEffect(() => {
    if (!activeWorkout) return;
    const tick = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - activeWorkout.startedAt) / 1000)));
      if (restTimerEndAt) {
        const rem = Math.ceil((restTimerEndAt - Date.now()) / 1000);
        if (rem <= 0) {
          setRestRemainingSec(0);
          clearRestTimer();
        } else {
          setRestRemainingSec(rem);
        }
      } else {
        setRestRemainingSec(0);
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [activeWorkout, restTimerEndAt, clearRestTimer]);

  const liveStats = useMemo(() => {
    if (!activeWorkout) return { completedSets: 0, totalSets: 0, volume: 0 };
    let completedSets = 0;
    let totalSets = 0;
    let volume = 0;
    for (const ex of activeWorkout.exercises) {
      for (const s of ex.sets) {
        totalSets += 1;
        if (s.completed) {
          completedSets += 1;
          volume += (Number(s.weight) || 0) * (Number(s.reps) || 0);
        }
      }
    }
    return { completedSets, totalSets, volume };
  }, [activeWorkout]);

  const handleFinish = async () => {
    if (!activeWorkout) return;
    if (activeWorkout.exercises.length === 0) {
      showToast("Add at least one exercise before finishing.", "warning");
      return;
    }

    // Count PRs beaten vs past history
    const oldPRs = new Map(
      computePersonalRecords(pastSessions).map((pr) => [pr.exerciseName.toLowerCase(), pr.maxWeight])
    );
    let newPRs = 0;
    for (const ex of activeWorkout.exercises) {
      const prevMax = oldPRs.get(ex.name.toLowerCase()) ?? 0;
      const bestToday = Math.max(
        0,
        ...ex.sets.filter((s) => s.completed).map((s) => Number(s.weight) || 0)
      );
      if (bestToday > prevMax && bestToday > 0) {
        newPRs += 1;
      }
    }

    try {
      const res = await logWorkoutMutation.mutateAsync(activeWorkout);
      setSummary({
        durationSeconds: res.durationSeconds,
        setsCompleted: liveStats.completedSets || liveStats.totalSets,
        totalVolume: liveStats.volume,
        newPRs,
      });
      discardWorkout();
    } catch (e: any) {
      showToast(e?.message || "Failed to save workout", "error");
    }
  };

  if (!activeWorkout && !summary) {
    return (
      <Screen edges={["top", "bottom"]} contentContainerStyle={styles.emptyWrap}>
        <EmptyState
          icon="barbell-outline"
          title="No active workout"
          description="Start a workout from your routines or begin an empty quick session."
          actionLabel="Go to Routines"
          onAction={() => router.replace("/(app)/user/(home)/routines")}
        />
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "bottom"]} padded={false}>
      {activeWorkout ? (
        <>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Ionicons name="chevron-down" size={22} color={colors.text} />
            </Pressable>

            <View style={styles.timerCenter}>
              <Text style={[typography.mono, { color: colors.primary, fontSize: 18 }]}>
                {formatDuration(elapsedSec)}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {liveStats.completedSets}/{liveStats.totalSets} sets •{" "}
                {formatVolume(liveStats.volume, weightUnit)}
              </Text>
            </View>

            <Button
              title="Finish"
              size="sm"
              loading={logWorkoutMutation.isPending}
              onPress={handleFinish}
            />
          </View>

          {restRemainingSec > 0 ? (
            <View
              style={[
                styles.restBanner,
                { backgroundColor: colors.primarySoft, borderBottomColor: colors.primary },
              ]}
            >
              <View style={styles.restLeft}>
                <Ionicons name="timer-outline" size={20} color={colors.primary} />
                <Text style={[typography.bodyMedium, { color: colors.text }]}>Rest Timer</Text>
                <Text style={[typography.mono, { color: colors.primary, fontSize: 17 }]}>
                  {formatDuration(restRemainingSec)}
                </Text>
              </View>
              <View style={styles.restActions}>
                <Pressable
                  onPress={() => adjustRestTimer(-15)}
                  style={[styles.restPill, { backgroundColor: colors.surface }]}
                >
                  <Text style={[styles.restPillTxt, { color: colors.text }]}>-15s</Text>
                </Pressable>
                <Pressable
                  onPress={() => adjustRestTimer(15)}
                  style={[styles.restPill, { backgroundColor: colors.surface }]}
                >
                  <Text style={[styles.restPillTxt, { color: colors.text }]}>+15s</Text>
                </Pressable>
                <Pressable
                  onPress={clearRestTimer}
                  style={[styles.restPill, { backgroundColor: colors.primary }]}
                >
                  <Text style={[styles.restPillTxt, { color: "#FFFFFF" }]}>Skip</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <ScrollView
            contentContainerStyle={styles.scrollBody}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <TextInput
              value={activeWorkout.routineName}
              onChangeText={(text) => updateWorkoutMeta({ routineName: text })}
              placeholder="Workout Name"
              placeholderTextColor={colors.textMuted}
              style={[typography.h1, { color: colors.text }]}
            />

            <TextInput
              value={activeWorkout.notes}
              onChangeText={(text) => updateWorkoutMeta({ notes: text })}
              placeholder="Add workout notes (energy, form cues, etc.)..."
              placeholderTextColor={colors.textMuted}
              style={[
                styles.notesInput,
                {
                  color: colors.text,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}
            />

            {activeWorkout.exercises.length === 0 ? (
              <EmptyState
                icon="add-circle-outline"
                title="Add your first exercise"
                description="Pick exercises from the library to start logging sets."
                actionLabel="Add Exercise"
                onAction={() => router.push("/(app)/user/modal?mode=workout")}
              />
            ) : (
              activeWorkout.exercises.map((ex) => (
                <Card key={ex.id} style={styles.exCard}>
                  <View style={styles.exHeader}>
                    <Pressable
                      onPress={() =>
                        setDetailEx({
                          name: ex.name,
                          gifUrl: ex.gifUrl,
                          bodyPart: ex.bodyPart,
                          targetMuscle: ex.targetMuscle,
                          instructions: ex.instructions ? ex.instructions.split("\n") : [],
                        })
                      }
                      style={styles.exTitleBtn}
                    >
                      <Text style={[styles.exName, { color: colors.primary }]} numberOfLines={2}>
                        {ex.name}
                      </Text>
                      <Ionicons
                        name="information-circle-outline"
                        size={18}
                        color={colors.textMuted}
                      />
                    </Pressable>

                    <Pressable
                      onPress={() => removeExerciseFromWorkout(ex.id)}
                      hitSlop={8}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>

                  <View style={styles.tableHeader}>
                    <Text style={[styles.colSet, styles.th, { color: colors.textMuted }]}>SET</Text>
                    <Text style={[styles.colPrev, styles.th, { color: colors.textMuted }]}>
                      TARGET
                    </Text>
                    <Text style={[styles.colNum, styles.th, { color: colors.textMuted }]}>
                      {weightUnit.toUpperCase()}
                    </Text>
                    <Text style={[styles.colNum, styles.th, { color: colors.textMuted }]}>
                      REPS
                    </Text>
                    <Text style={[styles.colCheck, styles.th, { color: colors.textMuted }]}>✓</Text>
                  </View>

                  {ex.sets.map((s, idx) => (
                    <View
                      key={s.id}
                      style={[
                        styles.setRow,
                        {
                          backgroundColor: s.completed ? colors.successSoft : colors.surfaceMuted,
                          borderRadius: radius.sm,
                        },
                      ]}
                    >
                      <Pressable
                        onLongPress={() => removeSet(ex.id, s.id)}
                        style={styles.colSet}
                      >
                        <Text style={[styles.setNum, { color: colors.text }]}>{idx + 1}</Text>
                      </Pressable>

                      <Text
                        style={[styles.colPrev, styles.prevTxt, { color: colors.textMuted }]}
                        numberOfLines={1}
                      >
                        {s.previous || "—"}
                      </Text>

                      <TextInput
                        value={s.weight}
                        onChangeText={(val) => updateSet(ex.id, s.id, { weight: val })}
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={colors.textMuted}
                        style={[
                          styles.colNum,
                          styles.numInput,
                          {
                            color: colors.text,
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                          },
                        ]}
                      />

                      <TextInput
                        value={s.reps}
                        onChangeText={(val) => updateSet(ex.id, s.id, { reps: val })}
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={colors.textMuted}
                        style={[
                          styles.colNum,
                          styles.numInput,
                          {
                            color: colors.text,
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                          },
                        ]}
                      />

                      <Pressable
                        onPress={() => toggleSetComplete(ex.id, s.id)}
                        style={[
                          styles.checkBox,
                          {
                            backgroundColor: s.completed ? colors.success : colors.surface,
                            borderColor: s.completed ? colors.success : colors.borderStrong,
                          },
                        ]}
                      >
                        <Ionicons
                          name="checkmark"
                          size={16}
                          color={s.completed ? "#FFFFFF" : colors.textMuted}
                        />
                      </Pressable>
                    </View>
                  ))}

                  <Button
                    title="+ Add Set"
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onPress={() => addSet(ex.id)}
                  />
                </Card>
              ))
            )}

            <Button
              title="Add Exercise"
              variant="outline"
              fullWidth
              onPress={() => router.push("/(app)/user/modal?mode=workout")}
              leftIcon={<Ionicons name="add" size={18} color={colors.text} />}
            />

            <Button
              title="Discard Workout"
              variant="ghost"
              fullWidth
              onPress={() => setDiscardOpen(true)}
              textStyle={{ color: colors.danger }}
            />
          </ScrollView>
        </>
      ) : null}

      <ExerciseDetailModal exercise={detailEx} onClose={() => setDetailEx(null)} />

      <ConfirmDialog
        visible={discardOpen}
        title="Discard Workout?"
        message="All logged sets in this active session will be lost."
        confirmLabel="Discard"
        destructive
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          discardWorkout();
          setDiscardOpen(false);
          router.replace("/(app)/user/(home)");
        }}
      />

      <Modal visible={!!summary} transparent animationType="fade">
        <View style={[styles.summaryBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.xl,
              },
            ]}
          >
            <View style={[styles.trophyCircle, { backgroundColor: colors.successSoft }]}>
              <Ionicons name="trophy" size={34} color={colors.success} />
            </View>
            <Text style={[typography.h1, { color: colors.text, textAlign: "center" }]}>
              Workout Complete!
            </Text>
            <Text style={[typography.bodySmall, { color: colors.textSecondary, textAlign: "center" }]}>
              Great work — your session has been saved to your calendar & analytics.
            </Text>

            {summary ? (
              <View style={styles.summaryGrid}>
                <View style={[styles.sumTile, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    {formatDuration(summary.durationSeconds)}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>Duration</Text>
                </View>
                <View style={[styles.sumTile, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    {summary.setsCompleted}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>Sets</Text>
                </View>
                <View style={[styles.sumTile, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    {formatVolume(summary.totalVolume, weightUnit)}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>Volume</Text>
                </View>
                <View style={[styles.sumTile, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
                  <Text style={[typography.h3, { color: colors.warning }]}>{summary.newPRs}</Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>New PRs</Text>
                </View>
              </View>
            ) : null}

            <Button
              title="Back to Home"
              size="lg"
              fullWidth
              onPress={() => {
                setSummary(null);
                router.replace("/(app)/user/(home)");
              }}
            />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  timerCenter: {
    alignItems: "center",
  },
  restBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  restLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  restActions: {
    flexDirection: "row",
    gap: 6,
  },
  restPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  restPillTxt: {
    fontSize: 12,
    fontWeight: "700",
  },
  scrollBody: {
    padding: 16,
    gap: 14,
    paddingBottom: 40,
  },
  notesInput: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  exCard: {
    gap: 10,
  },
  exHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  exTitleBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  exName: {
    fontSize: 16,
    fontWeight: "800",
    textTransform: "capitalize",
    flexShrink: 1,
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    gap: 8,
  },
  th: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 7,
    gap: 8,
  },
  colSet: {
    width: 32,
    alignItems: "center",
  },
  colPrev: {
    flex: 1,
    textAlign: "center",
  },
  colNum: {
    width: 68,
  },
  colCheck: {
    width: 36,
  },
  setNum: {
    fontSize: 13,
    fontWeight: "800",
  },
  prevTxt: {
    fontSize: 12,
    fontWeight: "600",
  },
  numInput: {
    height: 36,
    borderWidth: 1,
    borderRadius: 8,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "700",
    paddingVertical: 4,
  },
  checkBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  summaryCard: {
    width: "100%",
    maxWidth: 380,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  trophyCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    width: "100%",
    marginVertical: 4,
  },
  sumTile: {
    width: "47%",
    flexGrow: 1,
    padding: 12,
    alignItems: "center",
    gap: 2,
  },
});
