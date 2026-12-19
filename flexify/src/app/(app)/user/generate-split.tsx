import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  EquipmentAccess,
  GeneratedRoutineDraft,
  generateSplitDrafts,
  SPLIT_PRESETS,
  SplitPresetId,
} from "@/services/splitGenerator";
import { ExperienceLevel, FitnessGoal } from "@/types/models";
import { useProfileQuery } from "@/hooks/queries/useProfile";
import { useBulkCreateRoutinesMutation } from "@/hooks/queries/useRoutines";
import { useTheme } from "@/theme/ThemeProvider";
import { useToastStore } from "@/stores/useToastStore";
import { Badge, Button, Card, Screen } from "@/components/ui";
import {
  ExerciseDetailData,
  ExerciseDetailModal,
} from "@/components/routines/ExerciseDetailModal";

const EQUIPMENT_OPTIONS: Array<{ id: EquipmentAccess; label: string }> = [
  { id: "full_gym", label: "Full Gym" },
  { id: "dumbbells", label: "Dumbbells Only" },
  { id: "bodyweight", label: "Bodyweight" },
];

const GOALS: Array<{ id: FitnessGoal; label: string }> = [
  { id: "hypertrophy", label: "Build Muscle" },
  { id: "strength", label: "Strength" },
  { id: "fat_loss", label: "Lean Out" },
  { id: "general", label: "General Fitness" },
];

const LEVELS: Array<{ id: ExperienceLevel; label: string }> = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

export default function GenerateSplitScreen() {
  const { colors, typography, radius } = useTheme();
  const { data: profile } = useProfileQuery();
  const bulkCreate = useBulkCreateRoutinesMutation();
  const showToast = useToastStore((s) => s.showToast);

  const [presetId, setPresetId] = useState<SplitPresetId>("ppl");
  const [goal, setGoal] = useState<FitnessGoal>(profile?.fitness_goal ?? "hypertrophy");
  const [level, setLevel] = useState<ExperienceLevel>(
    profile?.experience_level ?? "intermediate"
  );
  const [equipment, setEquipment] = useState<EquipmentAccess>("full_gym");

  const [generating, setGenerating] = useState(false);
  const [drafts, setDrafts] = useState<GeneratedRoutineDraft[] | null>(null);
  const [detailEx, setDetailEx] = useState<ExerciseDetailData | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await generateSplitDrafts({ presetId, goal, level, equipment });
      setDrafts(result);
    } catch (e: any) {
      showToast(e?.message || "Failed to generate split", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveSplit = async () => {
    if (!drafts || drafts.length === 0) return;
    try {
      await bulkCreate.mutateAsync(drafts);
      showToast(`Saved ${drafts.length} routines to your plan!`, "success");
      router.replace("/(app)/user/(home)/routines");
    } catch (e: any) {
      showToast(e?.message || "Could not save routines", "error");
    }
  };

  return (
    <Screen scroll edges={["top", "bottom"]} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (drafts ? setDrafts(null) : router.back())}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={[typography.h2, { color: colors.text }]}>Smart Split Builder</Text>
        <View style={{ width: 42 }} />
      </View>

      {!drafts ? (
        <>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            Choose a training split and your available gear. Flexify will auto-generate balanced
            routines with form GIFs and tailored set/rep prescriptions.
          </Text>

          <View style={styles.section}>
            <Text style={[typography.h3, { color: colors.text }]}>1. Pick Your Split</Text>
            {SPLIT_PRESETS.map((preset) => {
              const selected = presetId === preset.id;
              return (
                <Card
                  key={preset.id}
                  onPress={() => setPresetId(preset.id)}
                  style={{
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? colors.primarySoft : colors.surface,
                  }}
                >
                  <View style={styles.presetHeader}>
                    <Text style={[typography.h3, { color: colors.text }]}>{preset.title}</Text>
                    <Badge
                      label={preset.badge}
                      tone={selected ? "primary" : "neutral"}
                    />
                  </View>
                  <Text
                    style={[
                      typography.bodySmall,
                      { color: colors.textSecondary, marginTop: 4 },
                    ]}
                  >
                    {preset.subtitle}
                  </Text>
                </Card>
              );
            })}
          </View>

          <Card style={styles.optionsCard}>
            <View style={styles.section}>
              <Text style={[typography.h3, { color: colors.text }]}>2. Equipment Access</Text>
              <View style={styles.chipRow}>
                {EQUIPMENT_OPTIONS.map((eq) => (
                  <Badge
                    key={eq.id}
                    label={eq.label}
                    selected={equipment === eq.id}
                    onPress={() => setEquipment(eq.id)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[typography.h3, { color: colors.text }]}>3. Training Goal</Text>
              <View style={styles.chipRow}>
                {GOALS.map((g) => (
                  <Badge
                    key={g.id}
                    label={g.label}
                    selected={goal === g.id}
                    onPress={() => setGoal(g.id)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[typography.h3, { color: colors.text }]}>4. Experience</Text>
              <View style={styles.chipRow}>
                {LEVELS.map((lv) => (
                  <Badge
                    key={lv.id}
                    label={lv.label}
                    selected={level === lv.id}
                    onPress={() => setLevel(lv.id)}
                  />
                ))}
              </View>
            </View>
          </Card>

          <Button
            title="Generate My Split"
            size="lg"
            fullWidth
            loading={generating}
            onPress={handleGenerate}
            leftIcon={<Ionicons name="sparkles" size={18} color="#FFFFFF" />}
          />
        </>
      ) : (
        <>
          <View style={styles.previewBanner}>
            <Text style={[typography.h3, { color: colors.text }]}>
              Generated {drafts.length} Routines
            </Text>
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              Tap any exercise to inspect its animation and form cues before saving.
            </Text>
          </View>

          {drafts.map((day, idx) => (
            <Card key={`${day.name}-${idx}`} style={styles.dayCard}>
              <View style={styles.presetHeader}>
                <Text style={[typography.h3, { color: colors.text }]}>{day.name}</Text>
                <Badge label={day.splitType} tone="primary" />
              </View>
              <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
                {day.description}
              </Text>

              <View style={styles.exList}>
                {day.exercises.map((item) => (
                  <Pressable
                    key={item.exercise.id}
                    onPress={() =>
                      setDetailEx({
                        name: item.exercise.name,
                        gifUrl: item.exercise.gifUrl,
                        bodyPart: item.exercise.bodyPart,
                        targetMuscle: item.exercise.targetMuscle,
                        secondaryMuscles: item.exercise.secondaryMuscles,
                        equipment: item.exercise.equipment,
                        instructions: item.exercise.instructions,
                      })
                    }
                    style={[
                      styles.exRow,
                      {
                        backgroundColor: colors.surfaceMuted,
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.exTitle, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {item.exercise.name}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        {item.sets} sets × {item.reps} reps • {item.restSeconds}s rest
                      </Text>
                    </View>
                    <Ionicons
                      name="information-circle-outline"
                      size={18}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                ))}
              </View>
            </Card>
          ))}

          <View style={styles.previewActions}>
            <Button
              title="Back"
              variant="outline"
              onPress={() => setDrafts(null)}
              style={{ flex: 1 }}
            />
            <Button
              title="Save All Routines"
              loading={bulkCreate.isPending}
              onPress={handleSaveSplit}
              style={{ flex: 1.6 }}
            />
          </View>
        </>
      )}

      <ExerciseDetailModal exercise={detailEx} onClose={() => setDetailEx(null)} />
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
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    gap: 10,
  },
  optionsCard: {
    gap: 18,
  },
  presetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  previewBanner: {
    gap: 4,
  },
  dayCard: {
    gap: 10,
  },
  exList: {
    gap: 8,
    marginTop: 4,
  },
  exRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  exTitle: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  previewActions: {
    flexDirection: "row",
    gap: 10,
  },
});
