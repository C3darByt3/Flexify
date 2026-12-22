import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  useCreateRoutineMutation,
  useDeleteExerciseMutation,
  useReorderExercisesMutation,
  useRoutinesQuery,
  useUpdateExerciseMutation,
  useUpdateRoutineMutation,
} from "@/hooks/queries/useRoutines";
import { RoutineExercise, SplitType } from "@/types/models";
import { useTheme } from "@/theme/ThemeProvider";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { useToastStore } from "@/stores/useToastStore";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Screen,
} from "@/components/ui";
import {
  ExerciseDetailData,
  ExerciseDetailModal,
} from "@/components/routines/ExerciseDetailModal";

const SPLIT_TYPES: SplitType[] = [
  "Push",
  "Pull",
  "Legs",
  "Upper",
  "Lower",
  "Full Body",
  "Cardio",
  "Custom",
];

export default function RoutineDetailScreen() {
  const { routineItem } = useLocalSearchParams<{ routineItem: string }>();
  const isAddMode = routineItem === "add";

  const { colors, typography, radius } = useTheme();
  const weightUnit = usePreferencesStore((s) => s.weightUnit);
  const defaultRestSeconds = usePreferencesStore((s) => s.defaultRestSeconds);
  const startFromRoutine = useActiveWorkoutStore((s) => s.startFromRoutine);
  const showToast = useToastStore((s) => s.showToast);

  const { data: routines = [], isLoading } = useRoutinesQuery();
  const createRoutine = useCreateRoutineMutation();
  const updateRoutine = useUpdateRoutineMutation();
  const updateExercise = useUpdateExerciseMutation();
  const deleteExercise = useDeleteExerciseMutation();
  const reorderExercises = useReorderExercisesMutation();

  const routine = useMemo(
    () => (isAddMode ? null : routines.find((r) => r.id === routineItem) ?? null),
    [isAddMode, routines, routineItem]
  );

  // Create / edit metadata form
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [splitType, setSplitType] = useState<SplitType>("Custom");
  const [editingMeta, setEditingMeta] = useState(false);

  // Exercise edit modal
  const [editingEx, setEditingEx] = useState<RoutineExercise | null>(null);
  const [exSets, setExSets] = useState("");
  const [exReps, setExReps] = useState("");
  const [exWeight, setExWeight] = useState("");
  const [exRest, setExRest] = useState("");

  // Form guide modal & delete confirm
  const [detailEx, setDetailEx] = useState<ExerciseDetailData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoutineExercise | null>(null);

  useEffect(() => {
    if (routine) {
      setName(routine.name);
      setDescription(routine.description);
      setSplitType((routine.split_type as SplitType) || "Custom");
    }
  }, [routine]);

  const handleCreateRoutine = async () => {
    if (!name.trim()) {
      showToast("Give your routine a name first.", "warning");
      return;
    }
    try {
      const id = await createRoutine.mutateAsync({
        name: name.trim(),
        description: description.trim(),
        split_type: splitType,
      });
      showToast("Routine created!", "success");
      router.replace(`/(app)/user/${id}`);
    } catch (e: any) {
      showToast(e?.message || "Failed to create routine", "error");
    }
  };

  const handleSaveMeta = async () => {
    if (!routine) return;
    if (!name.trim()) {
      showToast("Routine name cannot be empty.", "warning");
      return;
    }
    try {
      await updateRoutine.mutateAsync({
        id: routine.id,
        name: name.trim(),
        description: description.trim(),
        split_type: splitType,
      });
      showToast("Routine updated", "success");
      setEditingMeta(false);
    } catch (e: any) {
      showToast(e?.message || "Failed to update routine", "error");
    }
  };

  const openEditExercise = (ex: RoutineExercise) => {
    setEditingEx(ex);
    setExSets(String(ex.sets));
    setExReps(String(ex.reps));
    setExWeight(String(ex.weight));
    setExRest(String(ex.rest_seconds || defaultRestSeconds));
  };

  const handleSaveExercise = async () => {
    if (!editingEx) return;
    try {
      await updateExercise.mutateAsync({
        id: editingEx.id,
        sets: Math.max(1, Number(exSets) || 3),
        reps: Math.max(1, Number(exReps) || 10),
        weight: Math.max(0, Number(exWeight) || 0),
        rest_seconds: Math.max(15, Number(exRest) || defaultRestSeconds),
      });
      showToast("Exercise targets saved", "success");
      setEditingEx(null);
    } catch (e: any) {
      showToast(e?.message || "Failed to update exercise", "error");
    }
  };

  const handleMoveExercise = async (index: number, direction: -1 | 1) => {
    if (!routine) return;
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= routine.exercises.length) return;
    const list = [...routine.exercises];
    const [moved] = list.splice(index, 1);
    list.splice(nextIdx, 0, moved);
    await reorderExercises.mutateAsync(list.map((e) => e.id));
  };

  const handleStartWorkout = () => {
    if (!routine) return;
    if (routine.exercises.length === 0) {
      showToast("Add at least one exercise before starting.", "warning");
      return;
    }
    startFromRoutine(routine, defaultRestSeconds);
    router.push("/(app)/user/active-workout");
  };

  // Create New Routine Mode
  if (isAddMode) {
    return (
      <Screen scroll edges={["top", "bottom"]} contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>
          <Text style={[typography.h2, { color: colors.text }]}>New Routine</Text>
          <View style={{ width: 42 }} />
        </View>

        <Card style={styles.formCard}>
          <Input
            label="Routine Name"
            placeholder="e.g. Push Day — Chest & Shoulders"
            value={name}
            onChangeText={setName}
            autoFocus
          />
          <Input
            label="Description / Focus (optional)"
            placeholder="e.g. Heavy incline press + lateral raises"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View style={styles.sectionBlock}>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              SPLIT CATEGORY
            </Text>
            <View style={styles.chipRow}>
              {SPLIT_TYPES.map((st) => (
                <Badge
                  key={st}
                  label={st}
                  selected={splitType === st}
                  onPress={() => setSplitType(st)}
                />
              ))}
            </View>
          </View>

          <Button
            title="Create Routine"
            size="lg"
            fullWidth
            loading={createRoutine.isPending}
            onPress={handleCreateRoutine}
            rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
          />
        </Card>
      </Screen>
    );
  }

  if (!isLoading && !routine) {
    return (
      <Screen edges={["top", "bottom"]} contentContainerStyle={styles.content}>
        <EmptyState
          icon="alert-circle-outline"
          title="Routine not found"
          description="This routine may have been deleted."
          actionLabel="Back to Routines"
          onAction={() => router.replace("/(app)/user/(home)/routines")}
        />
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "bottom"]} padded={false}>
      <View style={[styles.headerRow, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={[typography.h3, { color: colors.text }]} numberOfLines={1}>
            {routine?.name || "Routine"}
          </Text>
          {routine?.split_type ? (
            <Text style={[typography.caption, { color: colors.primary }]}>
              {routine.split_type} • {routine.exercises.length} exercises
            </Text>
          ) : null}
        </View>

        <Pressable
          onPress={() => setEditingMeta((v) => !v)}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="create-outline" size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        {editingMeta ? (
          <Card style={styles.formCard}>
            <Input label="Routine Name" value={name} onChangeText={setName} />
            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              multiline
            />
            <View style={styles.chipRow}>
              {SPLIT_TYPES.map((st) => (
                <Badge
                  key={st}
                  label={st}
                  selected={splitType === st}
                  onPress={() => setSplitType(st)}
                />
              ))}
            </View>
            <View style={styles.metaActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setEditingMeta(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="Save"
                loading={updateRoutine.isPending}
                onPress={handleSaveMeta}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        ) : routine?.description ? (
          <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
            {routine.description}
          </Text>
        ) : null}

        {routine && routine.exercises.length === 0 ? (
          <EmptyState
            icon="barbell-outline"
            title="No exercises yet"
            description="Browse the 1,500+ exercise library to add movements with form GIFs and target sets."
            actionLabel="Add Exercise"
            onAction={() =>
              router.push(`/(app)/user/modal?mode=routine&routineId=${routine.id}`)
            }
          />
        ) : (
          routine?.exercises.map((ex, index) => (
            <Card key={ex.id} style={styles.exerciseCard}>
              <View style={styles.exTopRow}>
                <Pressable
                  onPress={() =>
                    setDetailEx({
                      name: ex.name,
                      gifUrl: ex.gif_url,
                      bodyPart: ex.body_part,
                      targetMuscle: ex.target_muscle,
                      secondaryMuscles: ex.secondary_muscles,
                      equipment: ex.equipment,
                      instructions: ex.instructions ? ex.instructions.split("\n") : [],
                    })
                  }
                  style={[styles.thumbBox, { backgroundColor: "#FFFFFF", borderRadius: radius.md }]}
                >
                  {ex.gif_url ? (
                    <Image source={{ uri: ex.gif_url }} style={styles.thumb} resizeMode="contain" />
                  ) : (
                    <Ionicons name="barbell-outline" size={24} color="#334155" />
                  )}
                </Pressable>

                <View style={styles.exMeta}>
                  <Text style={[styles.exName, { color: colors.text }]} numberOfLines={2}>
                    {index + 1}. {ex.name}
                  </Text>
                  <View style={styles.chipRow}>
                    {ex.target_muscle ? <Badge label={ex.target_muscle} tone="primary" /> : null}
                    {ex.equipment ? <Badge label={ex.equipment} tone="neutral" /> : null}
                  </View>
                </View>

                <View style={styles.reorderCol}>
                  <Pressable
                    onPress={() => handleMoveExercise(index, -1)}
                    disabled={index === 0}
                    hitSlop={6}
                    style={{ opacity: index === 0 ? 0.25 : 1 }}
                  >
                    <Ionicons name="chevron-up" size={20} color={colors.textSecondary} />
                  </Pressable>
                  <Pressable
                    onPress={() => handleMoveExercise(index, 1)}
                    disabled={index === routine.exercises.length - 1}
                    hitSlop={6}
                    style={{ opacity: index === routine.exercises.length - 1 ? 0.25 : 1 }}
                  >
                    <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
                  </Pressable>
                </View>
              </View>

              <View style={[styles.statRow, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
                <View style={styles.statCell}>
                  <Text style={[styles.statVal, { color: colors.text }]}>{ex.sets}</Text>
                  <Text style={[styles.statLbl, { color: colors.textMuted }]}>Sets</Text>
                </View>
                <View style={styles.statCell}>
                  <Text style={[styles.statVal, { color: colors.text }]}>{ex.reps}</Text>
                  <Text style={[styles.statLbl, { color: colors.textMuted }]}>Reps</Text>
                </View>
                <View style={styles.statCell}>
                  <Text style={[styles.statVal, { color: colors.text }]}>
                    {ex.weight} {weightUnit}
                  </Text>
                  <Text style={[styles.statLbl, { color: colors.textMuted }]}>Weight</Text>
                </View>
                <View style={styles.statCell}>
                  <Text style={[styles.statVal, { color: colors.text }]}>{ex.rest_seconds}s</Text>
                  <Text style={[styles.statLbl, { color: colors.textMuted }]}>Rest</Text>
                </View>
              </View>

              <View style={styles.exActionRow}>
                <Pressable
                  onPress={() =>
                    setDetailEx({
                      name: ex.name,
                      gifUrl: ex.gif_url,
                      bodyPart: ex.body_part,
                      targetMuscle: ex.target_muscle,
                      secondaryMuscles: ex.secondary_muscles,
                      equipment: ex.equipment,
                      instructions: ex.instructions ? ex.instructions.split("\n") : [],
                    })
                  }
                  style={styles.textAction}
                >
                  <Ionicons name="play-circle-outline" size={16} color={colors.info} />
                  <Text style={[styles.actionTxt, { color: colors.info }]}>Form Guide</Text>
                </Pressable>

                <Pressable onPress={() => openEditExercise(ex)} style={styles.textAction}>
                  <Ionicons name="options-outline" size={16} color={colors.textSecondary} />
                  <Text style={[styles.actionTxt, { color: colors.textSecondary }]}>Edit</Text>
                </Pressable>

                <Pressable onPress={() => setDeleteTarget(ex)} style={styles.textAction}>
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  <Text style={[styles.actionTxt, { color: colors.danger }]}>Remove</Text>
                </Pressable>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      {routine ? (
        <View
          style={[
            styles.bottomBar,
            { backgroundColor: colors.surface, borderTopColor: colors.border },
          ]}
        >
          <Button
            title="Add Exercise"
            variant="outline"
            onPress={() =>
              router.push(`/(app)/user/modal?mode=routine&routineId=${routine.id}`)
            }
            leftIcon={<Ionicons name="add" size={18} color={colors.text} />}
            style={{ flex: 1 }}
          />
          <Button
            title="Start Workout"
            onPress={handleStartWorkout}
            leftIcon={<Ionicons name="play" size={16} color="#FFFFFF" />}
            style={{ flex: 1.2 }}
          />
        </View>
      ) : null}

      <ExerciseDetailModal exercise={detailEx} onClose={() => setDetailEx(null)} />

      <ConfirmDialog
        visible={!!deleteTarget}
        title="Remove Exercise?"
        message={`Remove "${deleteTarget?.name}" from this routine?`}
        confirmLabel="Remove"
        destructive
        loading={deleteExercise.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await deleteExercise.mutateAsync(deleteTarget.id);
            showToast("Exercise removed", "info");
            setDeleteTarget(null);
          } catch (e: any) {
            showToast(e?.message || "Failed to remove", "error");
          }
        }}
      />

      <Modal
        visible={!!editingEx}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingEx(null)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setEditingEx(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderTopLeftRadius: radius.xl,
                borderTopRightRadius: radius.xl,
              },
            ]}
          >
            <Text style={[typography.h2, { color: colors.text, textTransform: "capitalize" }]}>
              Edit {editingEx?.name}
            </Text>
            <View style={styles.metaActions}>
              <View style={{ flex: 1 }}>
                <Input label="Sets" keyboardType="numeric" value={exSets} onChangeText={setExSets} />
              </View>
              <View style={{ flex: 1 }}>
                <Input label="Reps" keyboardType="numeric" value={exReps} onChangeText={setExReps} />
              </View>
            </View>
            <View style={styles.metaActions}>
              <View style={{ flex: 1 }}>
                <Input
                  label={`Weight (${weightUnit})`}
                  keyboardType="numeric"
                  value={exWeight}
                  onChangeText={setExWeight}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Rest (sec)"
                  keyboardType="numeric"
                  value={exRest}
                  onChangeText={setExRest}
                />
              </View>
            </View>
            <View style={styles.metaActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setEditingEx(null)}
                style={{ flex: 1 }}
              />
              <Button
                title="Save Changes"
                loading={updateExercise.isPending}
                onPress={handleSaveExercise}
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
    gap: 18,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerCenter: {
    flex: 1,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollBody: {
    padding: 16,
    gap: 12,
    paddingBottom: 32,
  },
  formCard: {
    gap: 14,
  },
  sectionBlock: {
    gap: 8,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metaActions: {
    flexDirection: "row",
    gap: 10,
  },
  exerciseCard: {
    gap: 12,
  },
  exTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  thumbBox: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  thumb: {
    width: 54,
    height: 54,
  },
  exMeta: {
    flex: 1,
    gap: 6,
  },
  exName: {
    fontSize: 15,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  reorderCol: {
    alignItems: "center",
    gap: 4,
  },
  statRow: {
    flexDirection: "row",
    paddingVertical: 10,
  },
  statCell: {
    flex: 1,
    alignItems: "center",
  },
  statVal: {
    fontSize: 14,
    fontWeight: "800",
  },
  statLbl: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  exActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 2,
  },
  textAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 4,
  },
  actionTxt: {
    fontSize: 13,
    fontWeight: "700",
  },
  bottomBar: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopWidth: 1,
    padding: 20,
    gap: 14,
  },
});
