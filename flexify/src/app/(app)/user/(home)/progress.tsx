import React, { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useWorkoutSessionsQuery } from "@/hooks/queries/useSessions";
import {
  useBodyMetricsQuery,
  useLogBodyWeightMutation,
} from "@/hooks/queries/useBodyMetrics";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { useToastStore } from "@/stores/useToastStore";
import { useTheme } from "@/theme/ThemeProvider";
import {
  computeDayStreak,
  computeMuscleSplit,
  computePersonalRecords,
  computeWeeklyBars,
  formatVolume,
  groupWorkoutSessions,
} from "@/utils/analytics";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Screen,
  Skeleton,
} from "@/components/ui";
import { SvgBarChart } from "@/components/charts/SvgBarChart";
import { SvgLineChart } from "@/components/charts/SvgLineChart";

export default function ProgressScreen() {
  const { colors, typography, radius } = useTheme();
  const weightUnit = usePreferencesStore((s) => s.weightUnit);
  const activeWorkout = useActiveWorkoutStore((s) => s.activeWorkout);
  const showToast = useToastStore((s) => s.showToast);

  const { data: sessionRows = [], isLoading: sessionsLoading } = useWorkoutSessionsQuery();
  const { data: bodyMetrics = [] } = useBodyMetricsQuery();
  const logBodyWeight = useLogBodyWeightMutation();

  const [chartMode, setChartMode] = useState<"workouts" | "volume">("workouts");
  const [prSearch, setPrSearch] = useState("");
  const [weightModalOpen, setWeightModalOpen] = useState(false);
  const [weightInput, setWeightInput] = useState("");

  const groupedWorkouts = useMemo(
    () => groupWorkoutSessions(sessionRows),
    [sessionRows]
  );

  const totalVolume = useMemo(
    () => groupedWorkouts.reduce((sum, w) => sum + w.totalVolume, 0),
    [groupedWorkouts]
  );

  const { bestStreak } = useMemo(
    () => computeDayStreak(groupedWorkouts),
    [groupedWorkouts]
  );

  const weeklyBars = useMemo(
    () => computeWeeklyBars(groupedWorkouts, 8),
    [groupedWorkouts]
  );

  const muscleSplit = useMemo(
    () => computeMuscleSplit(sessionRows, 30),
    [sessionRows]
  );

  const allPRs = useMemo(
    () => computePersonalRecords(sessionRows),
    [sessionRows]
  );

  const filteredPRs = useMemo(() => {
    const q = prSearch.trim().toLowerCase();
    if (!q) return allPRs.slice(0, 12);
    return allPRs.filter((pr) => pr.exerciseName.toLowerCase().includes(q));
  }, [allPRs, prSearch]);

  const weightSeries = useMemo(
    () =>
      bodyMetrics.slice(-12).map((m) => {
        const d = new Date(m.recorded_at);
        return {
          label: `${d.getMonth() + 1}/${d.getDate()}`,
          value: m.weight,
        };
      }),
    [bodyMetrics]
  );

  const handleLogWeight = async () => {
    const num = Number(weightInput);
    if (!num || num <= 0) {
      showToast("Enter a valid weight.", "warning");
      return;
    }
    try {
      await logBodyWeight.mutateAsync(num);
      showToast(`Logged ${num} ${weightUnit}`, "success");
      setWeightInput("");
      setWeightModalOpen(false);
    } catch (e: any) {
      showToast(e?.message || "Failed to log bodyweight", "error");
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
        <Text style={[typography.h1, { color: colors.text }]}>Progress</Text>
        <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
          Track consistency, lifting volume, muscle balance, and PRs.
        </Text>
      </View>

      {/* Top KPI Row */}
      <View style={styles.kpiRow}>
        <Card style={styles.kpiCard}>
          <Ionicons name="checkmark-done-circle" size={20} color={colors.primary} />
          <Text style={[typography.h2, { color: colors.text }]}>
            {groupedWorkouts.length}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>Workouts</Text>
        </Card>

        <Card style={styles.kpiCard}>
          <Ionicons name="barbell" size={20} color={colors.info} />
          <Text style={[typography.h2, { color: colors.text }]} numberOfLines={1}>
            {formatVolume(totalVolume, weightUnit)}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>Total Volume</Text>
        </Card>

        <Card style={styles.kpiCard}>
          <Ionicons name="flame" size={20} color={colors.warning} />
          <Text style={[typography.h2, { color: colors.text }]}>{bestStreak}d</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>Best Streak</Text>
        </Card>
      </View>

      {/* Weekly Activity Bar Chart */}
      <Card style={styles.cardGap}>
        <View style={styles.cardHeader}>
          <Text style={[typography.h3, { color: colors.text }]}>Last 8 Weeks</Text>
          <View style={styles.toggleRow}>
            <Badge
              label="Workouts"
              selected={chartMode === "workouts"}
              onPress={() => setChartMode("workouts")}
            />
            <Badge
              label="Volume"
              selected={chartMode === "volume"}
              onPress={() => setChartMode("volume")}
            />
          </View>
        </View>

        {sessionsLoading ? (
          <Skeleton height={175} borderRadius={12} />
        ) : (
          <SvgBarChart
            data={weeklyBars.map((b) => ({
              label: b.label,
              value: chartMode === "workouts" ? b.workouts : b.volume,
            }))}
            barColor={chartMode === "workouts" ? colors.primary : colors.info}
            valueFormatter={(v) =>
              chartMode === "workouts"
                ? String(v)
                : v >= 1000
                ? `${(v / 1000).toFixed(1)}k`
                : String(v)
            }
          />
        )}
      </Card>

      {/* 30-Day Muscle Group Balance */}
      <Card style={styles.cardGap}>
        <Text style={[typography.h3, { color: colors.text }]}>
          30-Day Muscle Balance
        </Text>
        {muscleSplit.length === 0 ? (
          <Text style={[typography.bodySmall, { color: colors.textMuted }]}>
            Complete workouts to visualize which muscle groups you train most.
          </Text>
        ) : (
          <View style={styles.muscleList}>
            {muscleSplit.map((m) => (
              <View key={m.muscle} style={styles.muscleRow}>
                <View style={styles.muscleLabelRow}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]}>
                    {m.muscle}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {m.sets} sets ({m.percentage}%)
                  </Text>
                </View>
                <View
                  style={[
                    styles.barTrack,
                    { backgroundColor: colors.surfaceMuted, borderRadius: radius.full },
                  ]}
                >
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${Math.max(6, m.percentage)}%`,
                        backgroundColor: colors.primary,
                        borderRadius: radius.full,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>

      {/* Bodyweight Tracker */}
      <Card style={styles.cardGap}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[typography.h3, { color: colors.text }]}>Bodyweight</Text>
            {bodyMetrics.length > 0 ? (
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Latest: {bodyMetrics[bodyMetrics.length - 1].weight} {weightUnit}
              </Text>
            ) : null}
          </View>
          <Button
            title="+ Log"
            size="sm"
            variant="secondary"
            onPress={() => setWeightModalOpen(true)}
          />
        </View>
        <SvgLineChart data={weightSeries} unit={weightUnit} />
      </Card>

      {/* Personal Records */}
      <View style={styles.prSection}>
        <Text style={[typography.h3, { color: colors.text }]}>Personal Records</Text>
        <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
          Est 1RM is an estimate based on your logged sets (Epley formula), not a tested max.
        </Text>
        {allPRs.length > 4 ? (
          <Input
            placeholder="Filter exercises..."
            leftIcon="search-outline"
            value={prSearch}
            onChangeText={setPrSearch}
          />
        ) : null}

        {filteredPRs.length === 0 ? (
          <EmptyState
            icon="trophy-outline"
            title="No PRs recorded yet"
            description="Complete a workout session with weighted sets and your best lifts & estimated 1RMs will appear here."
          />
        ) : (
          filteredPRs.map((pr) => (
            <Card key={pr.exerciseName} style={styles.prCard}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={[typography.bodyMedium, { color: colors.text, textTransform: "capitalize" }]}
                  numberOfLines={1}
                >
                  {pr.exerciseName}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  Logged {pr.timesLogged}× • Best: {pr.maxWeight} {weightUnit} × {pr.bestReps}
                </Text>
              </View>
              <View style={[styles.e1rmBox, { backgroundColor: colors.warningSoft, borderRadius: radius.md }]}>
                <Text style={[styles.e1rmVal, { color: colors.warning }]}>
                  {pr.estimated1RM > 0 ? `${pr.estimated1RM}` : "BW"}
                </Text>
                <Text style={[styles.e1rmLbl, { color: colors.warning }]}>
                  {pr.estimated1RM > 0 ? `Est 1RM` : "Bodywt"}
                </Text>
              </View>
            </Card>
          ))
        )}
      </View>

      <Modal
        visible={weightModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setWeightModalOpen(false)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setWeightModalOpen(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalBox,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.xl },
            ]}
          >
            <Text style={[typography.h2, { color: colors.text }]}>Log Bodyweight</Text>
            <Input
              label={`Weight (${weightUnit})`}
              placeholder={weightUnit === "lbs" ? "175.5" : "79.5"}
              keyboardType="numeric"
              value={weightInput}
              onChangeText={setWeightInput}
              autoFocus
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setWeightModalOpen(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="Save"
                loading={logBodyWeight.isPending}
                onPress={handleLogWeight}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
    gap: 16,
  },
  header: {
    gap: 3,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  cardGap: {
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 6,
  },
  muscleList: {
    gap: 10,
  },
  muscleRow: {
    gap: 5,
  },
  muscleLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  barTrack: {
    height: 8,
    width: "100%",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
  },
  prSection: {
    gap: 10,
  },
  prCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  e1rmBox: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 68,
  },
  e1rmVal: {
    fontSize: 15,
    fontWeight: "800",
  },
  e1rmLbl: {
    fontSize: 10,
    fontWeight: "700",
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalBox: {
    width: "100%",
    maxWidth: 360,
    borderWidth: 1,
    padding: 22,
    gap: 14,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
});
