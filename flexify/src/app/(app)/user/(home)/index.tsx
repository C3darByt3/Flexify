import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Calendar } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/providers/AuthProvider";
import { useProfileQuery } from "@/hooks/queries/useProfile";
import { useRoutinesQuery } from "@/hooks/queries/useRoutines";
import { useWorkoutSessionsQuery } from "@/hooks/queries/useSessions";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { useTheme } from "@/theme/ThemeProvider";
import {
  computeDayStreak,
  computeWeeklyStats,
  formatDuration,
  formatVolume,
  groupWorkoutSessions,
  toLocalDateKey,
} from "@/utils/analytics";
import { Badge, Button, Card, EmptyState, Screen, Skeleton } from "@/components/ui";
import { ProgressRing } from "@/components/charts/ProgressRing";

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 18) return "Good afternoon";
  return "Good evening";
}

function getInitials(name?: string | null, email?: string) {
  const src = (name || email || "F").trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export default function HomeDashboardScreen() {
  const { user } = useAuth();
  const { colors, isDark, typography, radius } = useTheme();
  const weightUnit = usePreferencesStore((s) => s.weightUnit);
  const defaultRestSeconds = usePreferencesStore((s) => s.defaultRestSeconds);
  const activeWorkout = useActiveWorkoutStore((s) => s.activeWorkout);
  const startFromRoutine = useActiveWorkoutStore((s) => s.startFromRoutine);
  const startEmptyWorkout = useActiveWorkoutStore((s) => s.startEmptyWorkout);

  const { data: profile } = useProfileQuery();
  const { data: routines = [], isLoading: routinesLoading } = useRoutinesQuery();
  const { data: sessionRows = [], isLoading: sessionsLoading } = useWorkoutSessionsQuery();

  const todayKey = toLocalDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);

  const groupedWorkouts = useMemo(
    () => groupWorkoutSessions(sessionRows),
    [sessionRows]
  );

  const weeklyStats = useMemo(
    () => computeWeeklyStats(groupedWorkouts),
    [groupedWorkouts]
  );

  const { currentStreak } = useMemo(
    () => computeDayStreak(groupedWorkouts),
    [groupedWorkouts]
  );

  const weeklyGoal = Math.max(1, profile?.weekly_workout_goal ?? 4);

  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};
    for (const w of groupedWorkouts) {
      marks[w.dateKey] = {
        marked: true,
        dotColor: colors.primary,
      };
    }
    marks[selectedDate] = {
      ...(marks[selectedDate] ?? {}),
      selected: true,
      selectedColor: colors.primary,
      selectedTextColor: "#FFFFFF",
    };
    return marks;
  }, [groupedWorkouts, selectedDate, colors.primary]);

  const selectedDayWorkouts = useMemo(
    () => groupedWorkouts.filter((w) => w.dateKey === selectedDate),
    [groupedWorkouts, selectedDate]
  );

  const displayName = profile?.full_name || user?.user_metadata?.full_name || "Athlete";

  const handleQuickEmptyWorkout = () => {
    if (activeWorkout) {
      router.push("/(app)/user/active-workout");
      return;
    }
    startEmptyWorkout("Quick Workout");
    router.push("/(app)/user/active-workout");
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
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.push("/(app)/user/(home)/profile")}
          style={[
            styles.avatar,
            { backgroundColor: colors.primarySoft, borderColor: colors.primary },
          ]}
        >
          {profile?.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={styles.avatarImg} />
          ) : (
            <Text style={[styles.initials, { color: colors.primary }]}>
              {getInitials(displayName, user?.email)}
            </Text>
          )}
        </Pressable>

        <View style={styles.headerText}>
          <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
            {getGreeting()}
          </Text>
          <Text style={[typography.h2, { color: colors.text }]} numberOfLines={1}>
            {displayName}
          </Text>
        </View>

        <View
          style={[
            styles.streakPill,
            { backgroundColor: colors.warningSoft, borderRadius: radius.full },
          ]}
        >
          <Ionicons name="flame" size={16} color={colors.warning} />
          <Text style={[styles.streakTxt, { color: colors.warning }]}>
            {currentStreak}d
          </Text>
        </View>
      </View>

      {/* Weekly Progress Card */}
      <Card style={styles.weeklyCard}>
        <ProgressRing
          progress={weeklyStats.count / weeklyGoal}
          centerLabel={`${weeklyStats.count}/${weeklyGoal}`}
          centerSublabel="This Week"
        />

        <View style={styles.weeklyMeta}>
          <Text style={[typography.h3, { color: colors.text }]}>Weekly Goal</Text>
          <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
            {weeklyStats.count >= weeklyGoal
              ? "Target hit! Keep the momentum rolling."
              : `${weeklyGoal - weeklyStats.count} more workout${
                  weeklyGoal - weeklyStats.count === 1 ? "" : "s"
                } to reach your target.`}
          </Text>

          <View style={styles.miniStatsRow}>
            <View style={[styles.miniStat, { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm }]}>
              <Text style={[styles.miniStatVal, { color: colors.text }]}>
                {formatVolume(weeklyStats.volume, weightUnit)}
              </Text>
              <Text style={[styles.miniStatLbl, { color: colors.textMuted }]}>Volume</Text>
            </View>
            <View style={[styles.miniStat, { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm }]}>
              <Text style={[styles.miniStatVal, { color: colors.text }]}>
                {weeklyStats.durationMinutes}m
              </Text>
              <Text style={[styles.miniStatLbl, { color: colors.textMuted }]}>Active</Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Quick Start Routines */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[typography.h3, { color: colors.text }]}>Quick Start</Text>
          <Pressable onPress={() => router.push("/(app)/user/(home)/routines")}>
            <Text style={[typography.caption, { color: colors.primary }]}>See All</Text>
          </Pressable>
        </View>

        {routinesLoading ? (
          <View style={styles.skeletonRow}>
            <Skeleton width={190} height={116} borderRadius={16} />
            <Skeleton width={190} height={116} borderRadius={16} />
          </View>
        ) : routines.length === 0 ? (
          <EmptyState
            icon="sparkles-outline"
            title="Build your workout plan"
            description="Generate a customized PPL, Upper/Lower, or Full Body split in seconds."
            actionLabel="Smart Split Builder"
            onAction={() => router.push("/(app)/user/generate-split")}
            secondaryLabel="Quick Workout"
            onSecondaryAction={handleQuickEmptyWorkout}
          />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickStrip}
          >
            {routines.slice(0, 5).map((r) => (
              <Card key={r.id} style={styles.quickCard}>
                <Badge label={r.split_type || "Custom"} tone="primary" />
                <Text style={[typography.h3, { color: colors.text }]} numberOfLines={1}>
                  {r.name}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {r.exercises.length} exercise{r.exercises.length === 1 ? "" : "s"}
                </Text>
                <Button
                  title="Start"
                  size="sm"
                  fullWidth
                  onPress={() => {
                    if (r.exercises.length === 0) {
                      router.push(`/(app)/user/${r.id}`);
                      return;
                    }
                    startFromRoutine(r, defaultRestSeconds);
                    router.push("/(app)/user/active-workout");
                  }}
                  leftIcon={<Ionicons name="play" size={14} color="#FFFFFF" />}
                />
              </Card>
            ))}

            <Card onPress={handleQuickEmptyWorkout} style={styles.emptyQuickCard}>
              <View style={[styles.plusCircle, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="flash-outline" size={24} color={colors.primary} />
              </View>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>
                Empty Workout
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted, textAlign: "center" }]}>
                Freestyle session
              </Text>
            </Card>
          </ScrollView>
        )}
      </View>

      {/* Interactive Calendar */}
      <View style={styles.section}>
        <Text style={[typography.h3, { color: colors.text }]}>Training Calendar</Text>
        <Card padded={false} style={{ overflow: "hidden" }}>
          <Calendar
            key={isDark ? "dark-cal" : "light-cal"}
            current={selectedDate}
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={markedDates}
            theme={{
              backgroundColor: colors.surface,
              calendarBackground: colors.surface,
              textSectionTitleColor: colors.textMuted,
              selectedDayBackgroundColor: colors.primary,
              selectedDayTextColor: "#FFFFFF",
              todayTextColor: colors.primary,
              dayTextColor: colors.text,
              textDisabledColor: colors.borderStrong,
              dotColor: colors.primary,
              selectedDotColor: "#FFFFFF",
              arrowColor: colors.primary,
              monthTextColor: colors.text,
              textDayFontWeight: "600",
              textMonthFontWeight: "800",
              textDayHeaderFontWeight: "700",
            }}
          />
        </Card>
      </View>

      {/* Selected Day Activity */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[typography.h3, { color: colors.text }]}>
            {selectedDate === todayKey ? "Today's Activity" : `Sessions on ${selectedDate}`}
          </Text>
          {selectedDayWorkouts.length > 0 ? (
            <Badge
              label={`${selectedDayWorkouts.length} logged`}
              tone="success"
            />
          ) : null}
        </View>

        {sessionsLoading ? (
          <Skeleton height={84} borderRadius={16} />
        ) : selectedDayWorkouts.length === 0 ? (
          <Card style={styles.noSessionCard}>
            <Ionicons name="calendar-outline" size={22} color={colors.textMuted} />
            <Text style={[typography.bodySmall, { color: colors.textSecondary, flex: 1 }]}>
              No workouts logged for {selectedDate}.
            </Text>
            {selectedDate === todayKey ? (
              <Button title="Start" size="sm" onPress={handleQuickEmptyWorkout} />
            ) : null}
          </Card>
        ) : (
          selectedDayWorkouts.map((session) => (
            <Card key={session.groupId} style={styles.sessionCard}>
              <View style={styles.sessionTop}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    {session.routineName}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {session.totalSets} sets • {formatVolume(session.totalVolume, weightUnit)}
                    {session.durationSeconds > 0
                      ? ` • ${formatDuration(session.durationSeconds)}`
                      : ""}
                  </Text>
                </View>
                <Badge label="Completed" tone="success" />
              </View>

              <View style={styles.sessionExList}>
                {session.exercises.map((ex, idx) => (
                  <View
                    key={`${ex.id}-${idx}`}
                    style={[
                      styles.sessionExRow,
                      { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
                    ]}
                  >
                    <Text
                      style={[styles.sessionExName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {ex.name}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>
                      {ex.sets}×{ex.reps}
                      {ex.weight > 0 ? ` @ ${ex.weight} ${weightUnit}` : ""}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
    gap: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  initials: {
    fontSize: 16,
    fontWeight: "800",
  },
  headerText: {
    flex: 1,
  },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  streakTxt: {
    fontSize: 13,
    fontWeight: "800",
  },
  weeklyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  weeklyMeta: {
    flex: 1,
    gap: 6,
  },
  miniStatsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  miniStat: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  miniStatVal: {
    fontSize: 14,
    fontWeight: "800",
  },
  miniStatLbl: {
    fontSize: 11,
    fontWeight: "600",
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  skeletonRow: {
    flexDirection: "row",
    gap: 12,
  },
  quickStrip: {
    gap: 12,
    paddingRight: 8,
  },
  quickCard: {
    width: 196,
    gap: 8,
  },
  emptyQuickCard: {
    width: 150,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  plusCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  noSessionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sessionCard: {
    gap: 10,
  },
  sessionTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sessionExList: {
    gap: 6,
  },
  sessionExRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  sessionExName: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },
});
