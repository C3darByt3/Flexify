import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import {
  COMMON_EQUIPMENTS,
  fetchBodyParts,
  fetchExercisesPage,
} from "@/services/exerciseDbApi";
import { ExerciseDbItem } from "@/types/models";
import { useTheme } from "@/theme/ThemeProvider";
import { Badge, Button, Card, EmptyState, Input, Screen } from "@/components/ui";
import {
  ExerciseDetailData,
  ExerciseDetailModal,
} from "@/components/routines/ExerciseDetailModal";
import { useAddExerciseMutation, useRoutinesQuery } from "@/hooks/queries/useRoutines";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useToastStore } from "@/stores/useToastStore";

export default function ExercisePickerModal() {
  const params = useLocalSearchParams<{ mode?: string; routineId?: string }>();
  const mode = params.mode === "workout" ? "workout" : "routine";
  const routineId = typeof params.routineId === "string" ? params.routineId : "";

  const { colors, typography, radius } = useTheme();
  const weightUnit = usePreferencesStore((s) => s.weightUnit);
  const defaultRestSeconds = usePreferencesStore((s) => s.defaultRestSeconds);
  const showToast = useToastStore((s) => s.showToast);

  const { data: routines } = useRoutinesQuery();
  const addExerciseMutation = useAddExerciseMutation();
  const addExerciseToWorkout = useActiveWorkoutStore((s) => s.addExerciseToWorkout);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedBodyPart, setSelectedBodyPart] = useState<string>("all");
  const [selectedEquipment, setSelectedEquipment] = useState<string>("all");

  const [previewExercise, setPreviewExercise] = useState<ExerciseDetailData | null>(null);
  const [configTarget, setConfigTarget] = useState<ExerciseDbItem | null>(null);
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [weight, setWeight] = useState("0");
  const [restSeconds, setRestSeconds] = useState(String(defaultRestSeconds));

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data: bodyParts = [] } = useQuery({
    queryKey: ["exerciseDbBodyParts"],
    queryFn: fetchBodyParts,
    staleTime: 1000 * 60 * 60,
  });

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["exerciseDb", debouncedSearch, selectedBodyPart, selectedEquipment],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      fetchExercisesPage({
        name: debouncedSearch || undefined,
        bodyPart: selectedBodyPart,
        equipment: selectedEquipment,
        limit: 20,
        after: pageParam,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.hasNextPage ? lastPage.nextCursor : undefined,
  });

  const exercises = useMemo(
    () => data?.pages.flatMap((p) => p.items) ?? [],
    [data]
  );
  const totalCount = data?.pages[0]?.total ?? exercises.length;

  const currentRoutine = useMemo(
    () => routines?.find((r) => r.id === routineId),
    [routines, routineId]
  );

  const handleSelectForAdd = (item: ExerciseDbItem) => {
    if (mode === "workout") {
      addExerciseToWorkout(item, defaultRestSeconds);
      showToast(`Added ${item.name} to workout`, "success");
      router.back();
      return;
    }

    setSets("3");
    setReps("10");
    setWeight("0");
    setRestSeconds(String(defaultRestSeconds));
    setConfigTarget(item);
  };

  const handleConfirmAddToRoutine = async () => {
    if (!configTarget || !routineId) return;
    try {
      await addExerciseMutation.mutateAsync({
        routineId,
        exercise: configTarget,
        sets: Math.max(1, Number(sets) || 3),
        reps: Math.max(1, Number(reps) || 10),
        weight: Math.max(0, Number(weight) || 0),
        restSeconds: Math.max(15, Number(restSeconds) || defaultRestSeconds),
        sortOrder: currentRoutine?.exercises.length ?? 0,
      });
      showToast(`Added ${configTarget.name}`, "success");
      setConfigTarget(null);
      router.back();
    } catch (e: any) {
      showToast(e?.message || "Failed to add exercise", "error");
    }
  };

  return (
    <Screen edges={["top", "bottom"]} padded={false}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={[typography.bodyMedium, { color: colors.primary }]}>Close</Text>
        </Pressable>
        <Text style={[typography.h3, { color: colors.text }]}>Exercise Library</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {totalCount} found
        </Text>
      </View>

      <View style={styles.controls}>
        <Input
          placeholder="Search exercises (e.g. bench, squat, curl)..."
          leftIcon="search-outline"
          value={searchInput}
          onChangeText={setSearchInput}
          autoCapitalize="none"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipStrip}
        >
          <Badge
            label="All Body Parts"
            selected={selectedBodyPart === "all"}
            onPress={() => setSelectedBodyPart("all")}
          />
          {bodyParts.map((bp) => (
            <Badge
              key={bp}
              label={bp}
              selected={selectedBodyPart === bp}
              onPress={() => setSelectedBodyPart(bp)}
            />
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipStrip}
        >
          <Badge
            label="All Equipment"
            selected={selectedEquipment === "all"}
            onPress={() => setSelectedEquipment("all")}
          />
          {COMMON_EQUIPMENTS.map((eq) => (
            <Badge
              key={eq}
              label={eq}
              selected={selectedEquipment === eq}
              onPress={() => setSelectedEquipment(eq)}
            />
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.textSecondary, marginTop: 10 }}>
            Loading exercises...
          </Text>
        </View>
      ) : isError ? (
        <View style={styles.padded}>
          <EmptyState
            icon="cloud-offline-outline"
            title="Could not load exercises"
            description="Check your internet connection and try again."
            actionLabel="Retry"
            onAction={() => refetch()}
          />
        </View>
      ) : (
        <FlatList
          data={exercises}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No matching exercises"
              description="Try clearing your search or choosing a different body part or equipment filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchInput("");
                setSelectedBodyPart("all");
                setSelectedEquipment("all");
              }}
            />
          }
          renderItem={({ item }) => (
            <Card style={styles.exerciseCard}>
              <Pressable
                onPress={() =>
                  setPreviewExercise({
                    name: item.name,
                    gifUrl: item.gifUrl,
                    bodyPart: item.bodyPart,
                    targetMuscle: item.targetMuscle,
                    secondaryMuscles: item.secondaryMuscles,
                    equipment: item.equipment,
                    instructions: item.instructions,
                  })
                }
                style={[styles.thumbBox, { backgroundColor: "#FFFFFF", borderRadius: radius.md }]}
              >
                {item.gifUrl ? (
                  <Image source={{ uri: item.gifUrl }} style={styles.thumb} resizeMode="contain" />
                ) : (
                  <Ionicons name="barbell-outline" size={26} color="#334155" />
                )}
              </Pressable>

              <View style={styles.cardInfo}>
                <Text style={[styles.exName, { color: colors.text }]} numberOfLines={2}>
                  {item.name}
                </Text>
                <View style={styles.metaRow}>
                  {item.targetMuscle ? <Badge label={item.targetMuscle} tone="primary" /> : null}
                  {item.equipment ? <Badge label={item.equipment} tone="neutral" /> : null}
                </View>
              </View>

              <View style={styles.cardActions}>
                <Pressable
                  onPress={() =>
                    setPreviewExercise({
                      name: item.name,
                      gifUrl: item.gifUrl,
                      bodyPart: item.bodyPart,
                      targetMuscle: item.targetMuscle,
                      secondaryMuscles: item.secondaryMuscles,
                      equipment: item.equipment,
                      instructions: item.instructions,
                    })
                  }
                  hitSlop={8}
                  style={[styles.iconBtn, { backgroundColor: colors.surfaceMuted }]}
                >
                  <Ionicons name="information-circle-outline" size={20} color={colors.textSecondary} />
                </Pressable>
                <Pressable
                  onPress={() => handleSelectForAdd(item)}
                  hitSlop={8}
                  style={[styles.iconBtn, { backgroundColor: colors.primary }]}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                </Pressable>
              </View>
            </Card>
          )}
          ListFooterComponent={
            hasNextPage ? (
              <Button
                title={isFetchingNextPage ? "Loading more..." : "Load More Exercises"}
                variant="outline"
                loading={isFetchingNextPage}
                onPress={() => fetchNextPage()}
                style={{ marginTop: 6 }}
              />
            ) : undefined
          }
        />
      )}

      <ExerciseDetailModal
        exercise={previewExercise}
        onClose={() => setPreviewExercise(null)}
      />

      <Modal
        visible={!!configTarget}
        transparent
        animationType="slide"
        onRequestClose={() => setConfigTarget(null)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setConfigTarget(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.configSheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderTopLeftRadius: radius.xl,
                borderTopRightRadius: radius.xl,
              },
            ]}
          >
            <Text style={[typography.h2, { color: colors.text, textTransform: "capitalize" }]}>
              {configTarget?.name}
            </Text>
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              Set your starting targets (you can adjust anytime during a workout).
            </Text>

            <View style={styles.configGrid}>
              <View style={styles.configCol}>
                <Input label="Sets" keyboardType="numeric" value={sets} onChangeText={setSets} />
              </View>
              <View style={styles.configCol}>
                <Input label="Reps" keyboardType="numeric" value={reps} onChangeText={setReps} />
              </View>
            </View>

            <View style={styles.configGrid}>
              <View style={styles.configCol}>
                <Input
                  label={`Weight (${weightUnit})`}
                  keyboardType="numeric"
                  value={weight}
                  onChangeText={setWeight}
                />
              </View>
              <View style={styles.configCol}>
                <Input
                  label="Rest (sec)"
                  keyboardType="numeric"
                  value={restSeconds}
                  onChangeText={setRestSeconds}
                />
              </View>
            </View>

            <View style={styles.configActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setConfigTarget(null)}
                style={{ flex: 1 }}
              />
              <Button
                title="Add to Routine"
                loading={addExerciseMutation.isPending}
                onPress={handleConfirmAddToRoutine}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  controls: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 10,
  },
  chipStrip: {
    gap: 8,
    paddingRight: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  padded: {
    padding: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 10,
  },
  exerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
  },
  thumbBox: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  thumb: {
    width: 58,
    height: 58,
  },
  cardInfo: {
    flex: 1,
    gap: 6,
  },
  exName: {
    fontSize: 15,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  configSheet: {
    borderTopWidth: 1,
    padding: 20,
    gap: 14,
  },
  configGrid: {
    flexDirection: "row",
    gap: 12,
  },
  configCol: {
    flex: 1,
  },
  configActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
});
